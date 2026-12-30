#![warn(clippy::all, clippy::pedantic, clippy::nursery)]
use axum::{Extension, Router, extract::Request, response::Redirect, routing::get};
use http::Uri;
use rustical_csrf::add_csrf_token;
use rustical_oidc::{OidcConfig, OidcServiceConfig, oidc_router};
use rustical_store::auth::{AuthenticationProvider, middleware::AuthenticationLayer};
use std::sync::Arc;
use tower::{Service, service_fn};

mod assets;
mod config;
mod oidc_user_store;
mod security;

pub use config::FrontendConfig;
use oidc_user_store::OidcUserStore;

use crate::security::InstallSecurityHeaders;

pub fn frontend_router<AP: AuthenticationProvider>(
    prefix: &'static str,
    auth_provider: Arc<AP>,
    frontend_config: FrontendConfig,
    oidc_config: Option<OidcConfig>,
) -> Router {
    let mut router = Router::new();

    if let Some(oidc_config) = oidc_config.clone() {
        router = router.nest(
            "/login/oidc",
            oidc_router(
                oidc_config,
                OidcServiceConfig {
                    default_redirect_path: "/frontend/user",
                    session_key_user_id: "user",
                    callback_path: "/frontend/login/oidc/callback",
                },
                OidcUserStore(auth_provider.clone()),
            ),
        );
    }

    let index_service = tower_http::services::ServeDir::with_backend("/", crate::assets::Assets);
    let asset_service = tower_http::services::ServeDir::with_backend("/", crate::assets::Assets)
        // Dumb workaround because we cannot create a ServeFile with a custom backend
        .not_found_service(service_fn(move |mut req: Request| {
            let mut index_service = index_service.clone();
            async move {
                *req.uri_mut() = Uri::from_static("/index.html");
                index_service.call(req).await
            }
        }));

    router = router
        .layer(axum::middleware::from_fn(add_csrf_token))
        .fallback_service(asset_service)
        .layer(AuthenticationLayer::new(auth_provider.clone()))
        .layer(Extension(auth_provider))
        .layer(Extension(frontend_config))
        .layer(Extension(oidc_config))
        .install_security_layers();

    Router::new()
        .nest(prefix, router)
        .route("/", get(async || Redirect::to(prefix)))
}
