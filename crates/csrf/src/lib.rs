use axum::{
    extract::{FromRequestParts, Request},
    middleware::Next,
    response::Response,
};
use http::{HeaderName, HeaderValue};
use rand::RngExt;
use rustical_store::auth::UnauthorizedError;
use serde::{Deserialize, Serialize};
use tower_sessions::Session;

const TOKEN_KEY: &str = "csrf_token";

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct CsrfToken(pub String);

impl<S: Send + Sync + Clone> FromRequestParts<S> for CsrfToken {
    type Rejection = UnauthorizedError;

    fn from_request_parts(
        parts: &mut http::request::Parts,
        _state: &S,
    ) -> impl Future<Output = Result<Self, Self::Rejection>> {
        std::future::ready(
            parts
                .extensions
                .get::<Self>()
                .cloned()
                .ok_or(UnauthorizedError)
                .inspect_err(|_| tracing::warn!("No csrf token found in request extensions")),
        )
    }
}

impl CsrfToken {
    fn generate() -> Self {
        let bytes: [u8; 32] = rand::rng().random();
        Self(hex::encode(bytes))
    }

    async fn get_or_create(session: &Session) -> Result<Self, tower_sessions::session::Error> {
        if let Some(token) = session
            .get::<CsrfToken>(TOKEN_KEY)
            .await
            .inspect_err(|e| tracing::warn!("Error getting csrf token from session: {e}"))?
        {
            return Ok(token);
        };
        let token = Self::generate();
        session.insert(TOKEN_KEY, token.clone()).await?;
        Ok(token)
    }
}

pub async fn add_csrf_token(mut req: Request, next: Next) -> Response {
    let token = if let Some(session) = req.extensions().get::<Session>().cloned()
        && let Ok(token) = CsrfToken::get_or_create(&session)
            .await
            .inspect_err(|e| tracing::warn!("Error getting csrf token: {e}"))
    {
        req.extensions_mut().insert(token.clone());
        Some(token)
    } else {
        None
    };
    let mut response = next.run(req).await;
    if let Some(token) = token
        && let Ok(value) = HeaderValue::from_str(&token.0)
    {
        response
            .headers_mut()
            .insert(HeaderName::from_static("x-csrf-token"), value);
    }
    response
}

#[cfg(test)]
mod tests {
    use crate::CsrfToken;

    #[test]
    fn test_deserialize_token() {
        let token: CsrfToken = serde_json::from_str("\"asd\"").unwrap();
        assert_eq!(token, CsrfToken("asd".to_string()));
    }

    #[test]
    fn test_serialize_token() {
        let token = CsrfToken("asd".to_string());
        assert_eq!(serde_json::to_string(&token).unwrap(), "\"asd\"");
    }

    #[test]
    fn test_generate() {
        assert_eq!(CsrfToken::generate().0.len(), 64);
    }
}
