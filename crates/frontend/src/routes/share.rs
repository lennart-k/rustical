use std::sync::Arc;

use askama::Template;
use askama_web::WebTemplate;
use axum::{
    Extension, Form, Router,
    extract::{Path, State},
    response::{IntoResponse, Redirect, Response},
    routing::get,
};
use caldata::{IcalCalendar, generator::Emitter, parser::ContentLine};
use chrono::Utc;
use http::{Method, StatusCode, header};
use rustical_ical::{ShareWindow, prepare_share_object};
use rustical_store::{
    CalendarShare, CalendarShareStore, CalendarStore, Error, auth::Principal, hash_share_token,
};
use serde::Deserialize;
use tower_sessions::Session;

use crate::{pages::DefaultLayoutData, routes::app_token::generate_app_token};

const CSRF_KEY: &str = "calendar_share_csrf";

pub async fn csrf_token(session: &Session) -> Result<String, Error> {
    if let Some(token) = session
        .get::<String>(CSRF_KEY)
        .await
        .map_err(|e| Error::Other(e.into()))?
    {
        return Ok(token);
    }
    let token = generate_app_token();
    session
        .insert(CSRF_KEY, &token)
        .await
        .map_err(|e| Error::Other(e.into()))?;
    Ok(token)
}

async fn verify_csrf(session: &Session, token: &str) -> Result<bool, Error> {
    Ok(session
        .get::<String>(CSRF_KEY)
        .await
        .map_err(|e| Error::Other(e.into()))?
        .is_some_and(|expected| expected == token))
}

#[derive(Deserialize)]
pub struct CreateShareForm {
    csrf: String,
    name: String,
    mode: String,
    past_days: Option<String>,
    future_days: Option<String>,
}

#[derive(Deserialize)]
pub struct DeleteShareForm {
    csrf: String,
}

#[derive(Template, WebTemplate)]
#[template(path = "pages/share_created.html")]
struct ShareCreated {
    user: Principal,
    path: String,
    return_path: String,
}

impl DefaultLayoutData for ShareCreated {
    fn get_user(&self) -> Option<&Principal> {
        Some(&self.user)
    }
}

fn parse_days(value: Option<&str>) -> Result<Option<i64>, ()> {
    match value {
        None | Some("") => Ok(None),
        Some(value) => {
            let days = value.parse::<i64>().map_err(|_| ())?;
            if !(0..=365_000).contains(&days) {
                return Err(());
            }
            Ok(Some(days))
        }
    }
}

pub async fn create_share<S: CalendarShareStore>(
    Path((owner, calendar_id)): Path<(String, String)>,
    Extension(store): Extension<Arc<S>>,
    user: Principal,
    session: Session,
    Form(form): Form<CreateShareForm>,
) -> Result<Response, Error> {
    if user.id != owner || !verify_csrf(&session, &form.csrf).await? {
        return Ok(StatusCode::FORBIDDEN.into_response());
    }
    let name = form.name.trim();
    let (Ok(past_days), Ok(future_days)) = (
        parse_days(form.past_days.as_deref()),
        parse_days(form.future_days.as_deref()),
    ) else {
        return Ok((StatusCode::BAD_REQUEST, "Invalid day limit").into_response());
    };
    if name.is_empty()
        || name.chars().count() > 100
        || !matches!(form.mode.as_str(), "full" | "busy")
    {
        return Ok((StatusCode::BAD_REQUEST, "Invalid share settings").into_response());
    }
    let token = generate_app_token();
    let share = CalendarShare {
        id: uuid::Uuid::new_v4().to_string(),
        principal: owner.clone(),
        calendar_id: calendar_id.clone(),
        name: name.to_owned(),
        free_busy: form.mode == "busy",
        past_days,
        future_days,
    };
    store
        .create_share(&share, &hash_share_token(&token))
        .await?;
    let return_path = format!(
        "/frontend/user/{}/calendar/{}",
        rustical_dav::rfc_3986_percent_encode(&owner),
        rustical_dav::rfc_3986_percent_encode(&calendar_id)
    );
    let mut response = ShareCreated {
        user,
        path: format!("/calendar-share/{token}.ics"),
        return_path,
    }
    .into_response();
    response
        .headers_mut()
        .insert(header::CACHE_CONTROL, "no-store".parse().unwrap());
    response
        .headers_mut()
        .insert(header::REFERRER_POLICY, "no-referrer".parse().unwrap());
    Ok(response)
}

pub async fn delete_share<S: CalendarShareStore>(
    Path((owner, calendar_id, id)): Path<(String, String, String)>,
    Extension(store): Extension<Arc<S>>,
    user: Principal,
    session: Session,
    Form(form): Form<DeleteShareForm>,
) -> Result<Response, Error> {
    if user.id != owner || !verify_csrf(&session, &form.csrf).await? {
        return Ok(StatusCode::FORBIDDEN.into_response());
    }
    store.delete_share(&owner, &calendar_id, &id).await?;
    Ok(Redirect::to(&format!(
        "/frontend/user/{}/calendar/{}",
        rustical_dav::rfc_3986_percent_encode(&owner),
        rustical_dav::rfc_3986_percent_encode(&calendar_id)
    ))
    .into_response())
}

pub fn share_router<C: CalendarStore, S: CalendarShareStore>(
    calendar_store: Arc<C>,
    share_store: Arc<S>,
) -> Router {
    Router::new()
        .route("/calendar-share/{filename}", get(get_share::<C, S>))
        .with_state((calendar_store, share_store))
}

async fn get_share<C: CalendarStore, S: CalendarShareStore>(
    State((calendar_store, share_store)): State<(Arc<C>, Arc<S>)>,
    Path(filename): Path<String>,
    method: Method,
) -> Result<Response, Error> {
    let token = filename.strip_suffix(".ics").ok_or(Error::NotFound)?;
    if token.len() != 64 || !token.bytes().all(|b| b.is_ascii_alphanumeric()) {
        return Err(Error::NotFound);
    }
    let share = share_store.get_share(&hash_share_token(token)).await?;
    let calendar = calendar_store
        .get_calendar(&share.principal, &share.calendar_id, false)
        .await?;
    let timezone = match &calendar.timezone_id {
        Some(id) => id
            .parse::<chrono_tz::Tz>()
            .map_err(|_| Error::Other(std::io::Error::other("Invalid calendar timezone").into()))?,
        None => chrono_tz::UTC,
    };
    let window = ShareWindow::new(Utc::now(), timezone, share.past_days, share.future_days)
        .map_err(|error| Error::Other(error.into()))?;
    let objects = calendar_store
        .get_objects(&share.principal, &share.calendar_id)
        .await?;
    let mut exported = Vec::new();
    for (_, object) in objects {
        if let Some(object) =
            prepare_share_object(object, &window, timezone, share.free_busy, &share.id)
                .map_err(|error| Error::Other(error.into()))?
        {
            exported.push(object);
        }
    }
    let mut props = Vec::new();
    if !share.free_busy {
        if let Some(name) = calendar.meta.displayname {
            props.push(ContentLine {
                name: "X-WR-CALNAME".into(),
                value: name,
                params: Default::default(),
            });
        }
        if let Some(description) = calendar.meta.description {
            props.push(ContentLine {
                name: "X-WR-CALDESC".into(),
                value: description,
                params: Default::default(),
            });
        }
        if let Some(timezone_id) = calendar.timezone_id {
            props.push(ContentLine {
                name: "X-WR-TIMEZONE".into(),
                value: timezone_id,
                params: Default::default(),
            });
        }
    }
    let body =
        IcalCalendar::from_objects("RustiCal Share".into(), exported, props).generate_string();
    Ok((
        StatusCode::OK,
        [
            (header::CONTENT_TYPE, "text/calendar; charset=utf-8"),
            (header::CACHE_CONTROL, "no-store"),
            (header::REFERRER_POLICY, "no-referrer"),
            (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
        ],
        if method == Method::HEAD {
            String::new()
        } else {
            body
        },
    )
        .into_response())
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{body::Body, extract::Request};
    use rustical_ical::CalendarObject;
    use rustical_store::{
        Addressbook, AddressbookWriteStore, Calendar, CalendarWriteStore, CombinedCalendarStore,
        auth::{AuthenticationProvider, Principal, PrincipalType},
    };
    use rustical_store_sqlite::{SqliteCalendarShareStore, tests::test_store_context};
    use tower::ServiceExt;
    use tower_sessions::{MemoryStore, SessionManagerLayer};

    fn request(
        method: &str,
        uri: &str,
        body: &str,
        cookie: Option<&str>,
        auth: Option<&str>,
    ) -> Request {
        let mut builder = Request::builder().method(method).uri(uri);
        if let Some(cookie) = cookie {
            builder = builder.header(header::COOKIE, cookie);
        }
        if let Some(auth) = auth {
            builder = builder.header(header::AUTHORIZATION, auth);
        }
        if method == "POST" {
            builder = builder.header(header::CONTENT_TYPE, "application/x-www-form-urlencoded");
        }
        builder.body(Body::from(body.to_owned())).unwrap()
    }

    async fn text(response: Response) -> String {
        String::from_utf8(
            axum::body::to_bytes(response.into_body(), usize::MAX)
                .await
                .unwrap()
                .to_vec(),
        )
        .unwrap()
    }

    #[tokio::test]
    async fn create_live_subscription_and_revoke() {
        let context = test_store_context().await;
        context
            .principal_store
            .insert_principal(
                Principal {
                    id: "other".into(),
                    displayname: None,
                    memberships: vec![],
                    password: None,
                    principal_type: PrincipalType::Individual,
                },
                false,
            )
            .await
            .unwrap();
        context
            .principal_store
            .add_app_token("other", "test".into(), "pass".into())
            .await
            .unwrap();
        context
            .cal_store
            .insert_calendar(Calendar {
                principal: "user".into(),
                id: "cal".into(),
                push_topic: "cal-share-test".into(),
                ..Default::default()
            })
            .await
            .unwrap();
        let store = Arc::new(
            CombinedCalendarStore::new(Arc::new(context.cal_store.clone()))
                .with_store(Arc::new(context.addr_store.clone())),
        );
        let shares = Arc::new(SqliteCalendarShareStore::new(context.db.clone()));
        let app = Router::new()
            .merge(share_router(store.clone(), shares.clone()))
            .merge(crate::frontend_router(
                "/frontend",
                Arc::new(context.principal_store),
                store,
                Arc::new(context.addr_store),
                shares.clone(),
                crate::FrontendConfig::default(),
                None,
            ))
            .layer(SessionManagerLayer::new(MemoryStore::default()).with_secure(false));
        let auth = "Basic dXNlcjpwYXNz";
        let page = app
            .clone()
            .oneshot(request(
                "GET",
                "/frontend/user/user/calendar/cal",
                "",
                None,
                Some(auth),
            ))
            .await
            .unwrap();
        assert_eq!(page.status(), StatusCode::OK);
        let cookie = page
            .headers()
            .get(header::SET_COOKIE)
            .unwrap()
            .to_str()
            .unwrap()
            .split(';')
            .next()
            .unwrap()
            .to_owned();
        let page = text(page).await;
        assert!(page.contains("Existing shares"));
        assert!(page.contains("No shares created yet."));
        assert!(page.contains("Create a new share"));
        assert!(!page.contains("Outlook controls when it refreshes."));
        let csrf = page
            .split("name=\"csrf\" value=\"")
            .nth(1)
            .unwrap()
            .split('"')
            .next()
            .unwrap()
            .to_owned();
        let bad = app
            .clone()
            .oneshot(request(
                "POST",
                "/frontend/user/user/calendar/cal/share",
                "csrf=wrong&name=test&mode=full",
                Some(&cookie),
                Some(auth),
            ))
            .await
            .unwrap();
        assert_eq!(bad.status(), StatusCode::FORBIDDEN);
        let other = app
            .clone()
            .oneshot(request(
                "POST",
                "/frontend/user/user/calendar/cal/share",
                &format!("csrf={csrf}&name=attacker&mode=full"),
                Some(&cookie),
                Some("Basic b3RoZXI6cGFzcw=="),
            ))
            .await
            .unwrap();
        assert_eq!(other.status(), StatusCode::FORBIDDEN);
        let invalid = app
            .clone()
            .oneshot(request(
                "POST",
                "/frontend/user/user/calendar/cal/share",
                &format!("csrf={csrf}&name=test&mode=full&past_days=-1"),
                Some(&cookie),
                Some(auth),
            ))
            .await
            .unwrap();
        assert_eq!(invalid.status(), StatusCode::BAD_REQUEST);
        let form = format!("csrf={csrf}&name=Outlook&mode=busy&past_days=&future_days=");
        let created = app
            .clone()
            .oneshot(request(
                "POST",
                "/frontend/user/user/calendar/cal/share",
                &form,
                Some(&cookie),
                Some(auth),
            ))
            .await
            .unwrap();
        assert_eq!(created.status(), StatusCode::OK);
        assert_eq!(created.headers()[header::CACHE_CONTROL], "no-store");
        let page = text(created).await;
        let path = page
            .split("<code id=\"share-url\" class=\"share-url\">")
            .nth(1)
            .unwrap()
            .split("</code>")
            .next()
            .unwrap()
            .to_owned();
        let second = app
            .clone()
            .oneshot(request(
                "POST",
                "/frontend/user/user/calendar/cal/share",
                &format!("csrf={csrf}&name=Full&mode=full&past_days=&future_days="),
                Some(&cookie),
                Some(auth),
            ))
            .await
            .unwrap();
        assert_eq!(second.status(), StatusCode::OK);
        let second_page = text(second).await;
        let second_path = second_page
            .split("<code id=\"share-url\" class=\"share-url\">")
            .nth(1)
            .unwrap()
            .split("</code>")
            .next()
            .unwrap()
            .to_owned();
        assert_ne!(path, second_path);
        let initial = app
            .clone()
            .oneshot(request("GET", &path, "", None, None))
            .await
            .unwrap();
        assert_eq!(initial.status(), StatusCode::OK);
        assert!(text(initial).await.contains("BEGIN:VCALENDAR"));
        let event = CalendarObject::from_ics("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:test\r\nBEGIN:VEVENT\r\nUID:id\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nSUMMARY:private text\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n".into()).unwrap();
        context
            .cal_store
            .put_object("user", "cal", "event", event, false)
            .await
            .unwrap();
        let updated = app
            .clone()
            .oneshot(request("GET", &path, "", None, None))
            .await
            .unwrap();
        let updated = text(updated).await;
        assert!(updated.contains("SUMMARY:Busy"));
        assert!(!updated.contains("private text"));
        let full = app
            .clone()
            .oneshot(request("GET", &second_path, "", None, None))
            .await
            .unwrap();
        assert!(text(full).await.contains("private text"));
        let head = app
            .clone()
            .oneshot(request("HEAD", &path, "", None, None))
            .await
            .unwrap();
        assert_eq!(head.status(), StatusCode::OK);
        assert!(text(head).await.is_empty());
        let listed = app
            .clone()
            .oneshot(request(
                "GET",
                "/frontend/user/user/calendar/cal",
                "",
                Some(&cookie),
                Some(auth),
            ))
            .await
            .unwrap();
        let listed = text(listed).await;
        assert!(listed.contains("Outlook"));
        assert!(listed.contains("Existing shares"));
        assert!(!listed.contains("No shares created yet."));
        assert!(!listed.contains(&path));
        let id = shares
            .list_shares("user", "cal")
            .await
            .unwrap()
            .into_iter()
            .find(|share| share.name == "Outlook")
            .unwrap()
            .id;
        let deleted = app
            .clone()
            .oneshot(request(
                "POST",
                &format!("/frontend/user/user/calendar/cal/share/{id}/delete"),
                &format!("csrf={csrf}"),
                Some(&cookie),
                Some(auth),
            ))
            .await
            .unwrap();
        assert_eq!(deleted.status(), StatusCode::SEE_OTHER);
        let revoked = app
            .clone()
            .oneshot(request("GET", &path, "", None, None))
            .await
            .unwrap();
        assert_eq!(revoked.status(), StatusCode::NOT_FOUND);
        let still_valid = app
            .clone()
            .oneshot(request("GET", &second_path, "", None, None))
            .await
            .unwrap();
        assert_eq!(still_valid.status(), StatusCode::OK);
        let now = Utc::now();
        for (id, when) in [("today", now), ("old", now - chrono::Duration::days(30))] {
            let ics = format!(
                "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:test\r\nBEGIN:VEVENT\r\nUID:{id}\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:{}\r\nSUMMARY:{id}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n",
                when.format("%Y%m%dT%H%M%SZ")
            );
            context
                .cal_store
                .put_object(
                    "user",
                    "cal",
                    id,
                    CalendarObject::from_ics(ics).unwrap(),
                    false,
                )
                .await
                .unwrap();
        }
        let token = "c".repeat(64);
        shares
            .create_share(
                &CalendarShare {
                    id: "window".into(),
                    principal: "user".into(),
                    calendar_id: "cal".into(),
                    name: "Window".into(),
                    free_busy: false,
                    past_days: Some(0),
                    future_days: Some(0),
                },
                &hash_share_token(&token),
            )
            .await
            .unwrap();
        let filtered = app
            .oneshot(request(
                "GET",
                &format!("/calendar-share/{token}.ics"),
                "",
                None,
                None,
            ))
            .await
            .unwrap();
        let filtered = text(filtered).await;
        assert!(filtered.contains("SUMMARY:today"));
        assert!(!filtered.contains("SUMMARY:old"));
    }

    #[tokio::test]
    async fn birthday_calendar_share_is_revoked_with_addressbook() {
        let context = test_store_context().await;
        context
            .addr_store
            .insert_addressbook(Addressbook {
                id: "contacts".into(),
                principal: "user".into(),
                displayname: None,
                description: None,
                deleted_at: None,
                synctoken: 0,
                push_topic: "contacts-share".into(),
            })
            .await
            .unwrap();
        let shares = Arc::new(SqliteCalendarShareStore::new(context.db.clone()));
        let token = "b".repeat(64);
        shares
            .create_share(
                &CalendarShare {
                    id: "birthday-share".into(),
                    principal: "user".into(),
                    calendar_id: "_birthdays_contacts".into(),
                    name: "Birthdays".into(),
                    free_busy: false,
                    past_days: None,
                    future_days: None,
                },
                &hash_share_token(&token),
            )
            .await
            .unwrap();
        let store = Arc::new(
            CombinedCalendarStore::new(Arc::new(context.cal_store))
                .with_store(Arc::new(context.addr_store.clone())),
        );
        let app = share_router(store, shares);
        let path = format!("/calendar-share/{token}.ics");
        let response = app
            .clone()
            .oneshot(request("GET", &path, "", None, None))
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert!(text(response).await.contains("BEGIN:VCALENDAR"));
        context
            .addr_store
            .delete_addressbook("user", "contacts", true)
            .await
            .unwrap();
        context
            .addr_store
            .restore_addressbook("user", "contacts")
            .await
            .unwrap();
        let revoked = app
            .oneshot(request("GET", &path, "", None, None))
            .await
            .unwrap();
        assert_eq!(revoked.status(), StatusCode::NOT_FOUND);
    }
}
