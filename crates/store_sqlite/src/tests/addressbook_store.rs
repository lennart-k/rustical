#[cfg(test)]
mod tests {
    use crate::SqliteAddressbookStore;
    use crate::tests::{TestStoreContext, test_store_context};
    use rstest::rstest;
    use rustical_ical::AddressObject;
    use rustical_store::{
        Addressbook, AddressbookReadStore, AddressbookWriteStore, CollectionOperationInfo,
    };

    #[rstest]
    #[tokio::test]
    async fn test_addressbook_store(
        #[from(test_store_context)]
        #[future]
        context: TestStoreContext,
    ) {
        let addr_store = context.await.addr_store;

        let cal = Addressbook {
            id: "addr".to_string(),
            principal: "fake-user".to_string(),
            displayname: None,
            description: None,
            deleted_at: None,
            synctoken: 0,
            push_topic: "alskdj".to_string(),
        };

        assert!(
            addr_store.insert_addressbook(cal).await.is_err(),
            "This should fail due to the user not existing "
        );

        let addr = Addressbook {
            id: "addr".to_string(),
            principal: "user".to_string(),
            displayname: None,
            description: None,
            deleted_at: None,
            synctoken: 0,
            push_topic: "alskdj".to_string(),
        };

        addr_store.insert_addressbook(addr.clone()).await.unwrap();

        assert_eq!(
            addr_store
                .get_addressbook("user", "addr", false)
                .await
                .unwrap(),
            addr
        );

        addr_store
            .delete_addressbook("user", "addr", true)
            .await
            .unwrap();

        let Err(err) = addr_store.get_addressbook("user", "addr", false).await else {
            panic!()
        };
        assert!(err.is_not_found());

        addr_store
            .get_addressbook("user", "addr", true)
            .await
            .unwrap();

        addr_store
            .restore_addressbook("user", "addr")
            .await
            .unwrap();

        addr_store
            .delete_addressbook("user", "addr", false)
            .await
            .unwrap();

        let Err(err) = addr_store.get_addressbook("user", "addr", true).await else {
            panic!()
        };
        assert!(err.is_not_found());
    }

    /// The owner still writes into an address book in the trash bin (the DAV routes resolve it
    /// with `show_deleted`): each write is stored, succeeds and notifies the push topic
    #[rstest]
    #[tokio::test]
    async fn test_object_writes_in_trashed_addressbook(
        #[from(test_store_context)]
        #[future]
        context: TestStoreContext,
    ) {
        let (send, mut recv) = tokio::sync::mpsc::channel(8);
        let addr_store = SqliteAddressbookStore::new(context.await.db, send, false);
        addr_store
            .insert_addressbook(Addressbook {
                id: "addr".to_string(),
                principal: "user".to_string(),
                displayname: None,
                description: None,
                deleted_at: None,
                synctoken: 0,
                push_topic: "topic".to_string(),
            })
            .await
            .unwrap();
        addr_store
            .delete_addressbook("user", "addr", true)
            .await
            .unwrap();
        assert!(matches!(
            recv.try_recv().unwrap().data,
            CollectionOperationInfo::Delete
        ));
        let mut notified = || {
            let operation = recv.try_recv().unwrap();
            assert_eq!(operation.topic, "topic");
            assert!(matches!(
                operation.data,
                CollectionOperationInfo::Content { .. }
            ));
        };

        let card = AddressObject::from_vcf(
            "BEGIN:VCARD\r\nVERSION:4.0\r\nUID:card\r\nFN:Card\r\nEND:VCARD\r\n".to_owned(),
        )
        .unwrap();
        addr_store
            .put_object("user", "addr", "card", card, false)
            .await
            .unwrap();
        notified();
        addr_store
            .get_object("user", "addr", "card", false)
            .await
            .unwrap();

        addr_store
            .delete_object("user", "addr", "card", true)
            .await
            .unwrap();
        notified();
        assert!(
            addr_store
                .get_object("user", "addr", "card", false)
                .await
                .unwrap_err()
                .is_not_found()
        );

        addr_store
            .restore_object("user", "addr", "card")
            .await
            .unwrap();
        notified();
        addr_store
            .get_object("user", "addr", "card", false)
            .await
            .unwrap();
    }
}
