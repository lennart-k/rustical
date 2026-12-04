use async_trait::async_trait;
use sha2::{Digest, Sha256};

use crate::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CalendarShare {
    pub id: String,
    pub principal: String,
    pub calendar_id: String,
    pub name: String,
    pub free_busy: bool,
    pub past_days: Option<i64>,
    pub future_days: Option<i64>,
}

#[must_use]
pub fn hash_share_token(token: &str) -> Vec<u8> {
    Sha256::digest(token.as_bytes()).to_vec()
}

#[async_trait]
pub trait CalendarShareStore: Send + Sync + 'static {
    async fn create_share(&self, share: &CalendarShare, token_hash: &[u8]) -> Result<(), Error>;
    async fn get_share(&self, token_hash: &[u8]) -> Result<CalendarShare, Error>;
    async fn list_shares(
        &self,
        principal: &str,
        calendar_id: &str,
    ) -> Result<Vec<CalendarShare>, Error>;
    async fn delete_share(&self, principal: &str, calendar_id: &str, id: &str)
    -> Result<(), Error>;
}
