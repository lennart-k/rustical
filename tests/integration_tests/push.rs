use super::caldav::calendar::mkcalendar_template;
use super::carddav::addressbook::mkcol_template;
use crate::integration_tests::get_app;
use axum::body::Body;
use axum::extract::Request;
use headers::{Authorization, HeaderMapExt};
use http::{StatusCode, header};
use rstest::rstest;
use rustical_dav_push::MAX_SUBSCRIPTION_LIFETIME;
use rustical_store::CalendarMetadata;
use rustical_store_sqlite::tests::{TestStoreContext, test_store_context};
use tower::ServiceExt;

fn push_register(expires: &str) -> String {
    format!(
        r#"<?xml version="1.0" encoding="utf-8" ?>
<push-register xmlns="https://bitfire.at/webdav-push">
    <subscription>
        <web-push-subscription>
            <push-resource>https://up.example.net/yohd4yai5Phiz1wi</push-resource>
            <subscription-public-key type="p256dh">BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4</subscription-public-key>
            <auth-secret>BTBZMqHH6r4Tts7J_aSIgg</auth-secret>
        </web-push-subscription>
    </subscription>
    <expires>{expires}</expires>
</push-register>"#
    )
}

/// A collection to register push subscriptions on
#[derive(Clone, Copy)]
enum Collection {
    Calendar,
    Addressbook,
}

impl Collection {
    const fn url(self) -> &'static str {
        match self {
            Self::Calendar => "/caldav/principal/user/calendar",
            Self::Addressbook => "/carddav/principal/user/contacts",
        }
    }

    async fn create(self, app: &axum::Router) {
        let (method, body) = match self {
            Self::Calendar => (
                "MKCALENDAR",
                mkcalendar_template(&CalendarMetadata::default()),
            ),
            Self::Addressbook => ("MKCOL", mkcol_template("Contacts", "")),
        };
        let mut request = Request::builder()
            .method(method)
            .uri(self.url())
            .body(Body::from(body))
            .unwrap();
        request
            .headers_mut()
            .typed_insert(Authorization::basic("user", "pass"));
        let response = app.clone().oneshot(request).await.unwrap();
        assert_eq!(response.status(), StatusCode::CREATED);
    }

    async fn register(self, app: &axum::Router, expires: &str) -> http::Response<Body> {
        let mut request = Request::builder()
            .method("POST")
            .uri(self.url())
            .body(Body::from(push_register(expires)))
            .unwrap();
        request
            .headers_mut()
            .typed_insert(Authorization::basic("user", "pass"));
        let response = app.clone().oneshot(request).await.unwrap();
        assert_eq!(response.status(), StatusCode::CREATED);
        response
    }
}

#[rstest]
#[case::calendar(Collection::Calendar)]
#[case::addressbook(Collection::Addressbook)]
#[tokio::test]
async fn test_push_register_caps_expiration(
    #[from(test_store_context)]
    #[future]
    context: TestStoreContext,
    #[case] collection: Collection,
) {
    let app = get_app(context.await);
    collection.create(&app).await;

    let before = chrono::Utc::now();
    let response = collection
        .register(&app, "Tue, 01 Jan 2036 00:00:00 GMT")
        .await;

    let expires = response.headers()[header::EXPIRES].to_str().unwrap();
    assert!(expires.ends_with(" GMT"), "not IMF-fixdate: {expires}");
    let expires = chrono::DateTime::parse_from_rfc2822(expires)
        .unwrap()
        .to_utc();
    // The header has no sub-second part
    let max = before + MAX_SUBSCRIPTION_LIFETIME;
    assert!(expires <= max + chrono::TimeDelta::seconds(1));
    assert!(expires >= max - chrono::TimeDelta::minutes(1));
}
