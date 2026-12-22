use std::collections::HashSet;

use rstest::rstest;
use rustical_ical::AddressObject;
use rustical_store::{Addressbook, AddressbookReadStore, AddressbookWriteStore};

use crate::addressbook_store::SqliteAddressbookStore;
use crate::tests::{TestDbFile, TestStoreContext, test_store_context};

#[rstest]
#[tokio::test]
async fn test_sync_full(
    #[from(test_store_context)]
    #[future]
    context: TestStoreContext,
) {
    let addr_store = context.await.addr_store;

    let principal = "user".to_string();
    let addr_id = "addr".to_string();

    let addressbook = Addressbook {
        id: addr_id.clone(),
        principal: principal.clone(),
        displayname: None,
        description: None,
        deleted_at: None,
        synctoken: 0,
        push_topic: "alskdj".to_string(),
    };
    addr_store.insert_addressbook(addressbook).await.unwrap();

    let object = AddressObject::example_minimal();
    let id1 = "53fe5a9f-df12-478c-9ed2-1a01d83e4975";
    let id2 = "d3008843-1204-4b7e-98b8-f038328431fe";
    let id3 = "688a2ebf-fe3b-40f1-a67b-1a137552a831";
    let id4 = "61022a0d-b478-4116-98bc-a06da19dc568";

    // A list of operations where objects get removed that never existed and objects get recreated
    // https://github.com/lennart-k/rustical/issues/251
    let operations = [
        (true, id1, 1),
        (true, id2, 2),
        (false, id1, 3),
        (true, id1, 4),
        (true, id3, 5),
        (false, id4, 6),
    ];

    for (add, id, synctoken_after) in operations {
        if add {
            addr_store
                .put_object(&principal, &addr_id, id, object.clone(), true)
                .await
                .unwrap();
        } else {
            addr_store
                .delete_object(&principal, &addr_id, id, false)
                .await
                .unwrap();
        }

        // Check that sync token gets incremented after every operation
        assert_eq!(
            addr_store
                .get_addressbook(&principal, &addr_id, false)
                .await
                .unwrap()
                .synctoken,
            synctoken_after
        );

        for synctoken in 0..=synctoken_after {
            let (added, removed, newtoken) = addr_store
                .sync_changes(&principal, &addr_id, synctoken)
                .await
                .unwrap();

            let total_ids: Vec<&str> = added
                .iter()
                .map(|(id, _)| id.as_str())
                .chain(removed.iter().map(String::as_str))
                .collect();
            let unique_ids: HashSet<&str> = total_ids.clone().into_iter().collect();
            assert_eq!(
                total_ids.len(),
                unique_ids.len(),
                "Entries must all be unique"
            );
            assert_eq!(
                newtoken, synctoken_after,
                "since we're not doing syncs in batches the new synctoken must match the collection's synctoken"
            );
        }
    }
}

/// A sync reads the change log, the addressbook's token and the objects. A write committed while
/// it runs must either be in its answer or not be covered by the token it returns: else a client
/// syncing on from that token never gets the object.
#[tokio::test]
async fn test_sync_changes_misses_no_concurrent_write() {
    let file = TestDbFile::new().await;
    let db = &file.db;
    let (send, _recv) = tokio::sync::mpsc::channel(8);
    let addr_store = SqliteAddressbookStore::new(db.clone(), send, false);
    addr_store
        .insert_addressbook(Addressbook {
            id: "addr".to_owned(),
            principal: "user".to_owned(),
            displayname: None,
            description: None,
            deleted_at: None,
            synctoken: 0,
            push_topic: "topic".to_owned(),
        })
        .await
        .unwrap();
    let object = |id: &str| {
        AddressObject::from_vcf(format!(
            "BEGIN:VCARD\r\nVERSION:4.0\r\nUID:{id}\r\nFN:{id}\r\nEND:VCARD\r\n"
        ))
        .unwrap()
    };
    addr_store
        .put_object("user", "addr", "a", object("a"), false)
        .await
        .unwrap();

    // Every point at which the sync's connection makes progress, one after the other: there it
    // waits until another connection has committed a new object
    let mut reader = db.acquire().await.unwrap();
    let mut token = 1;
    let mut step = 0;
    loop {
        step += 1;
        let id = format!("b{step}");
        let (request_write, mut write_requested) = tokio::sync::mpsc::unbounded_channel();
        let (written, wait_written) = std::sync::mpsc::channel();
        let mut calls = 0;
        reader
            .lock_handle()
            .await
            .unwrap()
            .set_progress_handler(1, move || {
                calls += 1;
                if calls == step {
                    request_write.send(()).unwrap();
                    wait_written.recv().unwrap();
                }
                true
            });
        let writer = tokio::spawn({
            let addr_store = addr_store.clone();
            let id = id.clone();
            async move {
                // None: the handler is gone without reaching this step
                write_requested.recv().await?;
                addr_store
                    .put_object("user", "addr", &id, object(&id), false)
                    .await
                    .unwrap();
                written.send(()).unwrap();
                Some(())
            }
        });

        let (changed, _, new_token) =
            SqliteAddressbookStore::sync_changes_impl(&mut *reader, "user", "addr", token)
                .await
                .unwrap();
        reader
            .lock_handle()
            .await
            .unwrap()
            .remove_progress_handler();
        if writer.await.unwrap().is_none() {
            break;
        }

        // What the returned token covers, a client syncing on from it never gets again
        let (later, _, later_token) = addr_store
            .sync_changes("user", "addr", new_token)
            .await
            .unwrap();
        assert!(
            changed
                .iter()
                .chain(&later)
                .any(|(changed, _)| changed == &id),
            "an object written at step {step} of the sync is lost"
        );
        token = later_token;
    }
    assert!(step > 1, "the sync never made progress");
    drop(reader);
}

/// Writers and syncing clients at the same time, on an in-memory database (shared cache: table
/// locks) and on a file (WAL): no write fails, and every client ends with every object
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn test_sync_changes_alongside_writes() {
    let file = TestDbFile::new().await;
    for db in [test_store_context().await.db, file.db.clone()] {
        let (send, _recv) = tokio::sync::mpsc::channel(1);
        let addr_store = SqliteAddressbookStore::new(db, send, false);
        addr_store
            .insert_addressbook(Addressbook {
                id: "addr".to_owned(),
                principal: "user".to_owned(),
                displayname: None,
                description: None,
                deleted_at: None,
                synctoken: 0,
                push_topic: "topic".to_owned(),
            })
            .await
            .unwrap();

        let writers: Vec<_> = (0..4)
            .map(|writer| {
                let addr_store = addr_store.clone();
                tokio::spawn(async move {
                    for i in 0..50 {
                        let id = format!("w{writer}-{i}");
                        let object = AddressObject::from_vcf(format!(
                            "BEGIN:VCARD\r\nVERSION:4.0\r\nUID:{id}\r\nFN:{id}\r\nEND:VCARD\r\n"
                        ))
                        .unwrap();
                        addr_store
                            .put_object("user", "addr", &id, object, false)
                            .await
                            .unwrap();
                    }
                })
            })
            .collect();
        let syncers: Vec<_> = (0..4)
            .map(|_| {
                let addr_store = addr_store.clone();
                tokio::spawn(async move {
                    let mut ids = HashSet::new();
                    let mut token = 0;
                    for _ in 0..50 {
                        let (changed, _, new_token) = addr_store
                            .sync_changes("user", "addr", token)
                            .await
                            .unwrap();
                        ids.extend(changed.into_iter().map(|(id, _)| id));
                        token = new_token;
                    }
                    (ids, token)
                })
            })
            .collect();
        for writer in writers {
            writer.await.unwrap();
        }
        for syncer in syncers {
            let (mut ids, token) = syncer.await.unwrap();
            let (changed, _, _) = addr_store
                .sync_changes("user", "addr", token)
                .await
                .unwrap();
            ids.extend(changed.into_iter().map(|(id, _)| id));
            assert_eq!(ids.len(), 200);
        }
    }
}

#[rstest]
#[tokio::test]
async fn test_sync_squash_operations(
    #[from(test_store_context)]
    #[future]
    context: TestStoreContext,
) {
    let addr_store = context.await.addr_store;

    let principal = "user".to_string();
    let addr_id = "addr".to_string();

    let addressbook = Addressbook {
        id: addr_id.clone(),
        principal: principal.clone(),
        displayname: None,
        description: None,
        deleted_at: None,
        synctoken: 0,
        push_topic: "alskdj".to_string(),
    };
    addr_store.insert_addressbook(addressbook).await.unwrap();

    let object = AddressObject::example_minimal();
    let id = "53fe5a9f-df12-478c-9ed2-1a01d83e4975".to_string();

    assert_eq!(
        (vec![], vec![], 0),
        addr_store
            .sync_changes(&principal, &addr_id, 0)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );

    addr_store
        .put_object(&principal, &addr_id, &id, object.clone(), true)
        .await
        .unwrap();

    assert_eq!(
        (vec![id.clone()], vec![], 1),
        addr_store
            .sync_changes(&principal, &addr_id, 0)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );

    addr_store
        .delete_object(&principal, &addr_id, &id, true)
        .await
        .unwrap();

    assert_eq!(
        (vec![], vec![id.clone()], 2),
        addr_store
            .sync_changes(&principal, &addr_id, 0)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );

    addr_store
        .put_object(&principal, &addr_id, &id, object.clone(), true)
        .await
        .unwrap();

    assert_eq!(
        (vec![id.clone()], vec![], 3),
        addr_store
            .sync_changes(&principal, &addr_id, 0)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );
}

#[rstest]
#[tokio::test]
async fn test_sync_no_changes_token(
    #[from(test_store_context)]
    #[future]
    context: TestStoreContext,
) {
    let addr_store = context.await.addr_store;

    let principal = "user".to_string();
    let addr_id = "addr".to_string();

    let addressbook = Addressbook {
        id: addr_id.clone(),
        principal: principal.clone(),
        displayname: None,
        description: None,
        deleted_at: None,
        synctoken: 0,
        push_topic: "alskdj".to_string(),
    };
    addr_store.insert_addressbook(addressbook).await.unwrap();

    let object = AddressObject::example_minimal();
    let id = "53fe5a9f-df12-478c-9ed2-1a01d83e4975".to_string();

    assert_eq!(
        (vec![], vec![], 0),
        addr_store
            .sync_changes(&principal, &addr_id, 0)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );

    addr_store
        .put_object(&principal, &addr_id, &id, object.clone(), true)
        .await
        .unwrap();

    assert_eq!(
        (vec![id.clone()], vec![], 1),
        addr_store
            .sync_changes(&principal, &addr_id, 0)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );

    assert_eq!(
        (vec![], vec![], 1),
        addr_store
            .sync_changes(&principal, &addr_id, 1)
            .await
            .map(|(added, deleted, token)| (
                added.into_iter().map(|(id, _)| id).collect(),
                deleted,
                token
            ))
            .unwrap(),
    );
}
