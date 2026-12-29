#![warn(clippy::all, clippy::pedantic, clippy::nursery)]
use axum::{Extension, Json, Router};
use rustical_oidc::OidcConfig;
use rustical_store::{
    AddressbookStore, CalendarStore, PrefixedCalendarStore,
    auth::{AuthenticationProvider, middleware::AuthenticationLayer},
};
use std::sync::Arc;
use utoipa::OpenApi;
use utoipa_axum::{router::OpenApiRouter, routes};

#[derive(OpenApi)]
#[openapi(paths(get_openapi))]
struct ApiDoc;

#[utoipa::path(
    get,
    path = "/api-docs/openapi.json",
    responses(
        (status = 200, description = "JSON file", body = ())
    )
)]
async fn get_openapi(
    Extension(api): Extension<utoipa::openapi::OpenApi>,
) -> Json<utoipa::openapi::OpenApi> {
    Json(api)
}

#[derive(utoipa::ToSchema, serde::Serialize)]
struct User {
    id: i32,
}

#[utoipa::path(get, path = "", responses((status = OK, body = User)))]
async fn get_user() -> Json<User> {
    Json(User { id: 1 })
}

pub fn api_router<
    AP: AuthenticationProvider,
    CS: CalendarStore,
    AS: AddressbookStore + PrefixedCalendarStore,
>(
    prefix: &'static str,
    auth_provider: Arc<AP>,
    cal_store: Arc<CS>,
    addr_store: Arc<AS>,
    oidc_config: Option<OidcConfig>,
) -> Router {
    let user_router = OpenApiRouter::new().routes(routes!(get_user));

    let (router, api) = OpenApiRouter::with_openapi(ApiDoc::openapi())
        .routes(routes!(get_openapi))
        .nest("/user", user_router)
        .split_for_parts();

    let router = router
        .layer(AuthenticationLayer::new(auth_provider.clone()))
        .layer(Extension(auth_provider))
        .layer(Extension(cal_store))
        .layer(Extension(addr_store))
        .layer(Extension(api))
        .layer(Extension(oidc_config));

    Router::new().nest(prefix, router)
}
