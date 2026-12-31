use crate::pages::DefaultLayoutData;
use askama::Template;
use askama_web::WebTemplate;
use axum::{
    Extension,
    extract::Path,
    response::{IntoResponse, Redirect, Response},
};
use axum_extra::TypedHeader;
use headers::Referer;
use http::{StatusCode, header};
use rustical_store::{Calendar, CalendarShare, CalendarShareStore, CalendarStore, auth::Principal};
use std::sync::Arc;
use tower_sessions::Session;

#[derive(Template, WebTemplate)]
#[template(path = "pages/calendar.html")]
struct CalendarPage {
    calendar: Calendar,
    user: Principal,
    shares: Vec<CalendarShare>,
    can_manage_shares: bool,
    csrf_token: String,
    share_path: String,
}

impl DefaultLayoutData for CalendarPage {
    fn get_user(&self) -> Option<&Principal> {
        Some(&self.user)
    }
}

pub async fn route_calendar<C: CalendarStore, S: CalendarShareStore>(
    Path((owner, cal_id)): Path<(String, String)>,
    Extension(store): Extension<Arc<C>>,
    Extension(share_store): Extension<Arc<S>>,
    user: Principal,
    session: Session,
) -> Result<Response, rustical_store::Error> {
    if !user.is_principal(&owner) {
        return Ok(StatusCode::UNAUTHORIZED.into_response());
    }
    let calendar = store.get_calendar(&owner, &cal_id, true).await?;
    let can_manage_shares = user.id == owner && calendar.deleted_at.is_none();
    let shares = if can_manage_shares {
        share_store.list_shares(&owner, &cal_id).await?
    } else {
        Vec::new()
    };
    let csrf_token = if can_manage_shares {
        super::share::csrf_token(&session).await?
    } else {
        String::new()
    };
    let share_path = format!(
        "/frontend/user/{}/calendar/{}/share",
        rustical_dav::rfc_3986_percent_encode(&owner),
        rustical_dav::rfc_3986_percent_encode(&cal_id)
    );
    let mut response = CalendarPage {
        calendar,
        user,
        shares,
        can_manage_shares,
        csrf_token,
        share_path,
    }
    .into_response();
    response
        .headers_mut()
        .insert(header::CACHE_CONTROL, "no-store".parse().unwrap());
    Ok(response)
}

pub async fn route_calendar_restore<CS: CalendarStore>(
    Path((owner, cal_id)): Path<(String, String)>,
    Extension(store): Extension<Arc<CS>>,
    user: Principal,
    referer: Option<TypedHeader<Referer>>,
) -> Result<Response, rustical_store::Error> {
    if !user.is_principal(&owner) {
        return Ok(StatusCode::UNAUTHORIZED.into_response());
    }
    store.restore_calendar(&owner, &cal_id).await?;
    Ok(referer.map_or_else(
        || (StatusCode::CREATED, "Restored").into_response(),
        |referer| Redirect::to(&referer.to_string()).into_response(),
    ))
}
