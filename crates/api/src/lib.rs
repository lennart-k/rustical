#![warn(clippy::all, clippy::pedantic, clippy::nursery)]
use axum::{
    Extension, Json, Router,
    response::{IntoResponse, Response},
};
use http::StatusCode;
use rustical_oidc::OidcConfig;
use rustical_store::{
    AddressbookStore, CalendarStore, PrefixedCalendarStore,
    auth::{AuthenticationProvider, Principal, PrincipalType, middleware::AuthenticationLayer},
};
use serde::Deserialize;
use std::sync::Arc;
use tower_sessions::Session;
use tracing::warn;
use utoipa::{
    OpenApi, ToSchema,
    openapi::{Object, ObjectBuilder, Type},
};
use utoipa_axum::{router::OpenApiRouter, routes};

#[utoipa::path(
    get,
    path = "/openapi.json",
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
struct OidcOptions {
    name: String,
    redirect_url: String,
}

#[derive(utoipa::ToSchema, serde::Serialize)]
struct AuthOptions {
    oidc: Option<OidcOptions>,
}

#[utoipa::path(get, path = "/options", responses((status = OK, body = AuthOptions)))]
async fn get_auth_options(
    Extension(oidc_config): Extension<Option<OidcConfig>>,
) -> Json<AuthOptions> {
    Json(AuthOptions {
        oidc: oidc_config.map(|config| OidcOptions {
            name: config.name,
            redirect_url: "/frontend/login/oidc".to_owned(),
        }),
    })
}

#[derive(Deserialize, ToSchema)]
struct PostLoginForm {
    username: String,
    password: String,
}

#[utoipa::path(
    post,
    path = "/login",
    request_body(content = PostLoginForm, content_type = "application/json"),
    responses((status = NO_CONTENT), (status = UNAUTHORIZED)))]
async fn post_login<AP: AuthenticationProvider>(
    Extension(auth_provider): Extension<Arc<AP>>,
    session: Session,
    Json(PostLoginForm { username, password }): Json<PostLoginForm>,
) -> Response {
    if let Ok(Some(user)) = auth_provider.validate_password(&username, &password).await {
        session.insert("user", user.id).await.unwrap();
        StatusCode::NO_CONTENT.into_response()
    } else {
        warn!("Failed password login attempt as {username}");
        StatusCode::UNAUTHORIZED.into_response()
    }
}

#[utoipa::path(post, path = "/logout", responses((status = NO_CONTENT)))]
async fn post_logout(session: Session) -> Response {
    session.remove_value("user").await.unwrap();
    StatusCode::NO_CONTENT.into_response()
}

fn principal_type() -> Object {
    ObjectBuilder::new().schema_type(Type::String).build()
}

#[derive(utoipa::ToSchema, serde::Serialize)]
struct PrincipalInfo {
    id: String,
    displayname: Option<String>,
    memberships: Vec<String>,
    #[schema(schema_with = principal_type)]
    principal_type: PrincipalType,
}

#[utoipa::path(get, path = "", responses((status = OK, body = PrincipalInfo)))]
async fn get_user(principal: Principal) -> Json<PrincipalInfo> {
    Json(PrincipalInfo {
        id: principal.id,
        displayname: principal.displayname,
        memberships: principal.memberships,
        principal_type: principal.principal_type,
    })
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
    #[derive(OpenApi)]
    struct ApiDoc;

    let post_login = post_login::<AP>;

    let auth_router = OpenApiRouter::new()
        .routes(routes!(get_auth_options))
        .routes(routes!(post_login))
        .routes(routes!(post_logout));
    let user_router = OpenApiRouter::new().routes(routes!(get_user));

    let (router, api) = OpenApiRouter::new()
        .routes(routes!(get_openapi))
        .nest("/auth", auth_router)
        .nest("/user", user_router)
        .split_for_parts();

    let api = ApiDoc::openapi().nest(prefix, api);

    let router = router
        .layer(AuthenticationLayer::new(auth_provider.clone()))
        .layer(Extension(auth_provider))
        .layer(Extension(cal_store))
        .layer(Extension(addr_store))
        .layer(Extension(api))
        .layer(Extension(oidc_config));

    Router::new().nest(prefix, router)
}
