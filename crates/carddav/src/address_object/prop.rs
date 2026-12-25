use rustical_dav::extensions::CommonPropertiesProp;
use rustical_xml::{EnumVariants, PropName, Unparsed, XmlDeserialize, XmlSerialize};

#[derive(XmlDeserialize, XmlSerialize, PartialEq, Eq, Clone, EnumVariants, PropName)]
#[xml(unit_variants_ident = "AddressObjectPropName")]
pub enum AddressObjectProp {
    // WebDAV (RFC 2518)
    #[xml(ns = "rustical_dav::namespace::NS_DAV")]
    Getetag(String),
    #[xml(ns = "rustical_dav::namespace::NS_DAV", skip_deserializing)]
    Getcontenttype(&'static str),

    // CalDAV (RFC 4791)
    #[xml(ns = "rustical_dav::namespace::NS_CARDDAV")]
    #[xml(prop = "AddressData")]
    AddressData(String),
}

#[derive(XmlDeserialize, XmlSerialize, PartialEq, Eq, Clone, EnumVariants, PropName)]
#[xml(unit_variants_ident = "AddressObjectPropWrapperName", untagged)]
pub enum AddressObjectPropWrapper {
    AddressObject(AddressObjectProp),
    Common(CommonPropertiesProp),
}

const DEFAULT_CONTENT_TYPE: &str = "text/vcard";
const DEFAULT_VERSION: &str = "3.0";

fn default_content_type() -> String {
    DEFAULT_CONTENT_TYPE.to_owned()
}

fn default_version() -> String {
    DEFAULT_VERSION.to_owned()
}

// https://www.rfc-editor.org/info/rfc6352/#section-10.4
#[derive(XmlDeserialize, Clone, Debug, PartialEq, Eq, Hash)]
pub struct AddressData {
    #[xml(ty = "attr", default = "default_content_type")]
    pub content_type: String,
    #[xml(ty = "attr", default = "default_version")]
    pub version: String,
    #[xml(ns = "rustical_dav::namespace::NS_CARDDAV")]
    pub(crate) prop: Option<Unparsed>,
}

impl Default for AddressData {
    fn default() -> Self {
        Self {
            content_type: default_content_type(),
            version: default_version(),
            prop: None,
        }
    }
}
