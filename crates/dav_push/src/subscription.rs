use chrono::{DateTime, TimeDelta, TimeZone, Utc};
use web_push::SubscriptionKeys;

/// Lifetime of a subscription when the client doesn't request an expiration
pub const DEFAULT_SUBSCRIPTION_LIFETIME: TimeDelta = TimeDelta::weeks(1);
/// Longest lifetime a client can get, requests beyond that are shortened.
/// The spec asks servers to allow at least three days.
pub const MAX_SUBSCRIPTION_LIFETIME: TimeDelta = TimeDelta::days(30);

/// Returns the expiration to store for a subscription, given what the client asked for.
///
/// The server may shorten it and tells the client through the `Expires` header.
/// A date in the past (e.g. from a wrong client clock) gets the default lifetime.
#[must_use]
pub fn subscription_expiration(
    requested: Option<DateTime<Utc>>,
    now: DateTime<Utc>,
) -> DateTime<Utc> {
    match requested {
        Some(requested) if requested > now => requested.min(now + MAX_SUBSCRIPTION_LIFETIME),
        _ => now + DEFAULT_SUBSCRIPTION_LIFETIME,
    }
}

/// Parses the `expires` a client sent.
///
/// Something unparsable counts as no request: the server then picks the expiration
/// and reports it in `Expires`, instead of failing the registration.
#[must_use]
pub fn parse_requested_expiration(expires: Option<&str>) -> Option<DateTime<Utc>> {
    let expires = expires?;
    match DateTime::parse_from_rfc2822(expires) {
        Ok(date) => Some(date.to_utc()),
        Err(err) => {
            tracing::debug!("Ignoring unparsable push subscription expiration {expires:?}: {err}");
            None
        }
    }
}

/// Formats a date as IMF-fixdate (RFC 9110, section 5.6.7), which the spec requires for `Expires`
#[must_use]
pub fn format_http_date(date: &DateTime<Utc>) -> String {
    date.format("%a, %d %b %Y %H:%M:%S GMT").to_string()
}

// Represents a DAV Push subscription in the database
pub struct Subscription {
    pub id: String,
    pub topic: String,
    // Naive because sqlite has no concept of timezones
    // In reality, this is UTC
    pub expiration: DateTime<Utc>,
    // The endpoint where the push message is sent to
    pub push_resource: String,
    // The public key from the client, currently only p256dh
    /// Base64-encoded, URL-safe alphabet, no padding.
    pub public_key: String,
    // Currently, only p256dh
    pub public_key_type: String,
    /// Authentication secret. Base64-encoded, URL-safe alphabet, no padding.
    pub auth_secret: String,
}

impl Subscription {
    #[must_use]
    pub fn is_expired(&self, now: &DateTime<impl TimeZone>) -> bool {
        &self.expiration < now
    }
}

impl From<Subscription> for web_push::SubscriptionInfo {
    fn from(value: Subscription) -> Self {
        Self {
            endpoint: value.push_resource,
            keys: SubscriptionKeys {
                p256dh: value.public_key,
                auth: value.auth_secret,
            },
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn now() -> DateTime<Utc> {
        Utc.with_ymd_and_hms(2026, 1, 1, 0, 0, 0).unwrap()
    }

    #[test]
    fn test_expiration_default() {
        assert_eq!(
            subscription_expiration(None, now()),
            now() + DEFAULT_SUBSCRIPTION_LIFETIME
        );
    }

    #[test]
    fn test_expiration_requested_within_limit() {
        let requested = now() + TimeDelta::days(3);
        assert_eq!(subscription_expiration(Some(requested), now()), requested);
    }

    #[test]
    fn test_expiration_requested_in_past() {
        let requested = now() - TimeDelta::days(1);
        assert_eq!(
            subscription_expiration(Some(requested), now()),
            now() + DEFAULT_SUBSCRIPTION_LIFETIME
        );
    }

    #[test]
    fn test_parse_requested_expiration() {
        assert_eq!(
            parse_requested_expiration(Some("Wed, 02 Oct 2024 07:28:00 GMT")),
            Some(Utc.with_ymd_and_hms(2024, 10, 2, 7, 28, 0).unwrap())
        );
        assert_eq!(
            parse_requested_expiration(Some("Sunday, 06-Nov-94 08:49:37 GMT")),
            None
        );
        assert_eq!(parse_requested_expiration(None), None);
    }

    #[test]
    fn test_format_http_date() {
        let date = Utc.with_ymd_and_hms(2024, 10, 2, 7, 28, 0).unwrap();
        assert_eq!(format_http_date(&date), "Wed, 02 Oct 2024 07:28:00 GMT");
    }

    #[test]
    fn test_expiration_requested_too_far() {
        let requested = Utc.with_ymd_and_hms(2036, 1, 1, 0, 0, 0).unwrap();
        assert_eq!(
            subscription_expiration(Some(requested), now()),
            now() + MAX_SUBSCRIPTION_LIFETIME
        );
    }
}
