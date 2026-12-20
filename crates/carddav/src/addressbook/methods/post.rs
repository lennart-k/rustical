use crate::Error;
use crate::addressbook::AddressbookResourceService;
use crate::addressbook::resource::AddressbookResource;
use axum::extract::{Path, State};
use axum::response::{IntoResponse, Response};
use axum_extra::TypedHeader;
use axum_extra::headers::Host;
use http::{HeaderMap, HeaderValue, StatusCode, header};
use rustical_dav::privileges::UserPrivilege;
use rustical_dav::resource::Resource;
use rustical_dav_push::register::PushRegister;
use rustical_dav_push::{DavPushStore, Subscription};
use rustical_store::AddressbookStore;
use rustical_store::auth::Principal;
use rustical_xml::XmlDocument;
use tracing::instrument;

#[instrument(skip(resource_service))]
pub async fn route_post<AS: AddressbookStore, DP: DavPushStore>(
    Path((principal, addr_id)): Path<(String, String)>,
    user: Principal,
    host: Option<TypedHeader<Host>>,
    State(resource_service): State<AddressbookResourceService<AS, DP>>,
    body: String,
) -> Result<Response, Error> {
    if !user.is_principal(&principal) {
        return Err(Error::Unauthorized);
    }

    let addressbook = resource_service
        .addr_store
        .get_addressbook(&principal, &addr_id, false)
        .await?;
    let vapid_pubkey = resource_service
        .dav_push_store
        .get_vapid_pubkey_b64()
        .await?
        .clone();
    let addressbook_resource = AddressbookResource {
        addressbook,
        vapid_pubkey,
    };
    if !addressbook_resource
        .get_user_privileges(&user)?
        .has(&UserPrivilege::Read)
    {
        return Err(Error::Unauthorized);
    }

    let request = PushRegister::parse_str(&body)?;
    let sub_id = uuid::Uuid::new_v4().to_string();

    let expires = if let Some(expires) = request.expires {
        chrono::DateTime::parse_from_rfc2822(&expires)
            .map_err(Error::from)?
            .to_utc()
    } else {
        chrono::Utc::now() + chrono::Duration::weeks(1)
    };

    let subscription = Subscription {
        id: sub_id.clone(),
        push_resource: request
            .subscription
            .web_push_subscription
            .push_resource
            .clone(),
        topic: addressbook_resource.addressbook.push_topic,
        expiration: expires,
        public_key: request
            .subscription
            .web_push_subscription
            .subscription_public_key
            .key,
        public_key_type: request
            .subscription
            .web_push_subscription
            .subscription_public_key
            .ty,
        auth_secret: request.subscription.web_push_subscription.auth_secret,
    };
    resource_service
        .dav_push_store
        .upsert_subscription(subscription)
        .await?;

    // Send an absolute URL since DAVx5 does not resolve a relative Location against the request URL
    let location = match host {
        Some(TypedHeader(host)) => format!("https://{host}/push_subscription/{sub_id}"),
        None => format!("/push_subscription/{sub_id}"),
    };
    Ok((
        StatusCode::CREATED,
        HeaderMap::from_iter([
            (header::LOCATION, HeaderValue::from_str(&location).unwrap()),
            (
                header::EXPIRES,
                HeaderValue::from_str(&expires.to_rfc2822()).unwrap(),
            ),
        ]),
    )
        .into_response())
}
