use async_trait::async_trait;
use rustical_store::{CalendarShare, CalendarShareStore, Error};
use sqlx::{FromRow, SqlitePool};

#[derive(Debug, Clone)]
pub struct SqliteCalendarShareStore {
    db: SqlitePool,
}

impl SqliteCalendarShareStore {
    #[must_use]
    pub const fn new(db: SqlitePool) -> Self {
        Self { db }
    }
}

#[derive(FromRow)]
struct ShareRow {
    id: String,
    principal: String,
    calendar_id: String,
    name: String,
    free_busy: bool,
    past_days: Option<i64>,
    future_days: Option<i64>,
}

impl From<ShareRow> for CalendarShare {
    fn from(row: ShareRow) -> Self {
        Self {
            id: row.id,
            principal: row.principal,
            calendar_id: row.calendar_id,
            name: row.name,
            free_busy: row.free_busy,
            past_days: row.past_days,
            future_days: row.future_days,
        }
    }
}

#[async_trait]
impl CalendarShareStore for SqliteCalendarShareStore {
    async fn create_share(&self, share: &CalendarShare, token_hash: &[u8]) -> Result<(), Error> {
        let result = sqlx::query(
            r"INSERT INTO calendar_shares
                (id, principal, calendar_id, name, token_hash, free_busy, past_days, future_days)
              SELECT ?, ?, ?, ?, ?, ?, ?, ?
              WHERE EXISTS (
                  SELECT 1 FROM calendars
                  WHERE principal = ? AND id = ? AND deleted_at IS NULL
                    AND substr(id, 1, 11) <> '_birthdays_'
              ) OR EXISTS (
                  SELECT 1 FROM birthday_calendars b
                  JOIN addressbooks a ON a.principal = b.principal AND a.id = b.id
                  WHERE b.principal = ? AND '_birthdays_' || b.id = ?
                    AND b.deleted_at IS NULL AND a.deleted_at IS NULL
              )",
        )
        .bind(&share.id)
        .bind(&share.principal)
        .bind(&share.calendar_id)
        .bind(&share.name)
        .bind(token_hash)
        .bind(share.free_busy)
        .bind(share.past_days)
        .bind(share.future_days)
        .bind(&share.principal)
        .bind(&share.calendar_id)
        .bind(&share.principal)
        .bind(&share.calendar_id)
        .execute(&self.db)
        .await
        .map_err(crate::Error::from)?;
        if result.rows_affected() == 0 {
            return Err(Error::NotFound);
        }

        Ok(())
    }

    async fn get_share(&self, token_hash: &[u8]) -> Result<CalendarShare, Error> {
        let row = sqlx::query_as::<_, ShareRow>(
            "SELECT id, principal, calendar_id, name, free_busy, past_days, future_days FROM calendar_shares WHERE token_hash = ?",
        )
        .bind(token_hash)
        .fetch_one(&self.db)
        .await
        .map_err(crate::Error::from)?;
        Ok(row.into())
    }

    async fn list_shares(
        &self,
        principal: &str,
        calendar_id: &str,
    ) -> Result<Vec<CalendarShare>, Error> {
        let rows = sqlx::query_as::<_, ShareRow>(
            "SELECT id, principal, calendar_id, name, free_busy, past_days, future_days FROM calendar_shares WHERE principal = ? AND calendar_id = ? ORDER BY name, id",
        )
        .bind(principal)
        .bind(calendar_id)
        .fetch_all(&self.db)
        .await
        .map_err(crate::Error::from)?;
        Ok(rows.into_iter().map(Into::into).collect())
    }

    async fn delete_share(
        &self,
        principal: &str,
        calendar_id: &str,
        id: &str,
    ) -> Result<(), Error> {
        let result = sqlx::query(
            "DELETE FROM calendar_shares WHERE principal = ? AND calendar_id = ? AND id = ?",
        )
        .bind(principal)
        .bind(calendar_id)
        .bind(id)
        .execute(&self.db)
        .await
        .map_err(crate::Error::from)?;
        if result.rows_affected() == 0 {
            return Err(Error::NotFound);
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::tests::{TestStoreContext, test_store_context};
    use rstest::rstest;
    use rustical_store::{
        Addressbook, AddressbookWriteStore, Calendar, CalendarWriteStore, hash_share_token,
    };

    fn share(calendar_id: &str, id: &str) -> CalendarShare {
        CalendarShare {
            id: id.into(),
            principal: "user".into(),
            calendar_id: calendar_id.into(),
            name: "Outlook".into(),
            free_busy: false,
            past_days: Some(0),
            future_days: None,
        }
    }

    #[rstest]
    #[tokio::test]
    async fn revocation_and_calendar_lifecycle(
        #[from(test_store_context)]
        #[future]
        context: TestStoreContext,
    ) {
        let context = context.await;
        let store = SqliteCalendarShareStore::new(context.db.clone());
        context
            .cal_store
            .insert_calendar(Calendar {
                principal: "user".into(),
                id: "cal".into(),
                push_topic: "cal-topic".into(),
                ..Default::default()
            })
            .await
            .unwrap();
        let first = share("cal", "first");
        let second = share("cal", "second");
        let first_hash = hash_share_token("first secret");
        let second_hash = hash_share_token("second secret");
        store.create_share(&first, &first_hash).await.unwrap();
        store.create_share(&second, &second_hash).await.unwrap();
        let stored_hash: Vec<u8> =
            sqlx::query_scalar("SELECT token_hash FROM calendar_shares WHERE id = 'first'")
                .fetch_one(&context.db)
                .await
                .unwrap();
        assert_eq!(stored_hash, first_hash);
        assert_ne!(stored_hash, b"first secret");
        assert_eq!(store.get_share(&first_hash).await.unwrap(), first);
        assert_eq!(store.list_shares("user", "cal").await.unwrap().len(), 2);
        assert!(
            store
                .delete_share("another-user", "cal", "first")
                .await
                .is_err()
        );
        store.delete_share("user", "cal", "first").await.unwrap();
        assert!(store.get_share(&first_hash).await.is_err());
        assert_eq!(store.get_share(&second_hash).await.unwrap(), second);
        context
            .cal_store
            .delete_calendar("user", "cal", true)
            .await
            .unwrap();
        context
            .cal_store
            .restore_calendar("user", "cal")
            .await
            .unwrap();
        assert!(store.get_share(&second_hash).await.is_err());
        assert!(
            store
                .create_share(&share("missing", "missing"), &second_hash)
                .await
                .is_err()
        );
    }

    #[rstest]
    #[tokio::test]
    async fn addressbook_deletion_revokes_birthday_share(
        #[from(test_store_context)]
        #[future]
        context: TestStoreContext,
    ) {
        let context = context.await;
        let store = SqliteCalendarShareStore::new(context.db.clone());
        context
            .addr_store
            .insert_addressbook(Addressbook {
                id: "addressbook".into(),
                principal: "user".into(),
                displayname: None,
                description: None,
                deleted_at: None,
                synctoken: 0,
                push_topic: "addressbook-topic".into(),
            })
            .await
            .unwrap();
        let hash = hash_share_token("birthday secret");
        store
            .create_share(&share("_birthdays_addressbook", "birthday"), &hash)
            .await
            .unwrap();
        context
            .addr_store
            .delete_addressbook("user", "addressbook", true)
            .await
            .unwrap();
        context
            .addr_store
            .restore_addressbook("user", "addressbook")
            .await
            .unwrap();
        assert!(store.get_share(&hash).await.is_err());

        store
            .create_share(&share("_birthdays_addressbook", "birthday-2"), &hash)
            .await
            .unwrap();
        context
            .addr_store
            .delete_calendar("user", "_birthdays_addressbook", true)
            .await
            .unwrap();
        context
            .addr_store
            .restore_calendar("user", "_birthdays_addressbook")
            .await
            .unwrap();
        assert!(store.get_share(&hash).await.is_err());
    }
}
