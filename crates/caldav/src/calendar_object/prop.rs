use rustical_dav::extensions::CommonPropertiesProp;
use rustical_ical::UtcDateTime;
use rustical_xml::{EnumVariants, PropName, Unparsed, XmlDeserialize, XmlSerialize};

#[derive(Debug, XmlDeserialize, XmlSerialize, PartialEq, Eq, Clone, EnumVariants, PropName)]
#[xml(unit_variants_ident = "CalendarObjectPropName")]
pub enum CalendarObjectProp {
    // WebDAV (RFC 2518)
    #[xml(ns = "rustical_dav::namespace::NS_DAV")]
    Getetag(String),
    #[xml(ns = "rustical_dav::namespace::NS_DAV", skip_deserializing)]
    Getcontenttype(&'static str),

    // CalDAV (RFC 4791)
    #[xml(ns = "rustical_dav::namespace::NS_CALDAV")]
    #[xml(prop = "CalendarData")]
    CalendarData(String),
}

#[derive(Debug, XmlDeserialize, XmlSerialize, PartialEq, Eq, Clone, EnumVariants, PropName)]
#[xml(unit_variants_ident = "CalendarObjectPropWrapperName", untagged)]
pub enum CalendarObjectPropWrapper {
    CalendarObject(CalendarObjectProp),
    Common(CommonPropertiesProp),
}

#[derive(XmlDeserialize, Clone, Debug, PartialEq, Eq, Hash)]
pub struct ExpandElement {
    #[xml(ty = "attr")]
    pub(crate) start: UtcDateTime,
    #[xml(ty = "attr")]
    pub(crate) end: UtcDateTime,
}

const DEFAULT_CONTENT_TYPE: &str = "text/calendar";
const DEFAULT_VERSION: &str = "2.0";

fn default_content_type() -> String {
    DEFAULT_CONTENT_TYPE.to_owned()
}

fn default_version() -> String {
    DEFAULT_VERSION.to_owned()
}

#[derive(XmlDeserialize, Clone, Debug, PartialEq, Eq, Hash)]
pub struct CalendarData {
    #[xml(ns = "rustical_dav::namespace::NS_CALDAV")]
    pub(crate) comp: Option<Unparsed>,
    #[xml(ns = "rustical_dav::namespace::NS_CALDAV")]
    pub(crate) prop: Option<Unparsed>,
    #[xml(ns = "rustical_dav::namespace::NS_CALDAV")]
    pub(crate) expand: Option<ExpandElement>,
    #[xml(ns = "rustical_dav::namespace::NS_CALDAV")]
    pub(crate) limit_recurrence_set: Option<()>,
    #[xml(ns = "rustical_dav::namespace::NS_CALDAV")]
    pub(crate) limit_freebusy_set: Option<()>,
    #[xml(ty = "attr", default = "default_content_type")]
    pub content_type: String,
    #[xml(ty = "attr", default = "default_version")]
    pub version: String,
}

impl Default for CalendarData {
    fn default() -> Self {
        Self {
            content_type: default_content_type(),
            version: default_version(),
            comp: None,
            prop: None,
            expand: None,
            limit_recurrence_set: None,
            limit_freebusy_set: None,
        }
    }
}
