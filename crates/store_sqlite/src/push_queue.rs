use rustical_store::CollectionOperation;
use std::sync::atomic::{AtomicI64, AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};
use tokio::sync::mpsc::Sender;
use tokio::sync::mpsc::error::TrySendError;
use tracing::warn;

/// Seconds between two warnings while the queue stays full
const FULL_WARNING_INTERVAL_SECS: i64 = 60;

static LAST_FULL_WARNING: AtomicI64 = AtomicI64::new(i64::MIN);
/// Notifications dropped since the queue last accepted one
static DROPPED: AtomicU64 = AtomicU64::new(0);

/// Queues a DAV Push notification without blocking the write that caused it.
///
/// A full queue drops the notification. That is logged at most once a minute while it lasts,
/// and once more with the total when the queue accepts notifications again.
pub fn queue_push_notification(
    sender: &Sender<CollectionOperation>,
    operation: CollectionOperation,
) {
    match sender.try_send(operation) {
        Ok(()) => {
            if DROPPED.load(Ordering::Relaxed) > 0 {
                let dropped = DROPPED.swap(0, Ordering::Relaxed);
                if dropped > 0 {
                    warn!("DAV Push queue has room again, dropped {dropped} notifications");
                }
            }
        }
        // Closed means DAV Push is disabled and nothing reads the queue
        Err(TrySendError::Closed(_)) => {}
        Err(TrySendError::Full(_)) => {
            let dropped = DROPPED.fetch_add(1, Ordering::Relaxed) + 1;
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map_or(0, |d| i64::try_from(d.as_secs()).unwrap_or(i64::MAX));
            let last = LAST_FULL_WARNING.load(Ordering::Relaxed);
            if now.saturating_sub(last) >= FULL_WARNING_INTERVAL_SECS
                && LAST_FULL_WARNING
                    .compare_exchange(last, now, Ordering::Relaxed, Ordering::Relaxed)
                    .is_ok()
            {
                warn!("DAV Push queue is full, dropping notifications ({dropped} so far)");
            }
        }
    }
}
