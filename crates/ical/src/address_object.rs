use crate::{CalendarObject, Error};
use caldata::{
    IcalAlarmBuilder, IcalCalendarObjectBuilder, IcalEventBuilder, VcardParser,
    component::{ComponentMut, vcard::VcardContact},
    generator::Emitter,
    parser::{ContentLine, ParserOptions},
    property::{
        Calscale, IcalCALSCALEProperty, IcalDTENDProperty, IcalDTSTAMPProperty,
        IcalDTSTARTProperty, IcalPRODIDProperty, IcalRRULEProperty, IcalSUMMARYProperty,
        IcalUIDProperty, IcalVERSIONProperty, IcalVersion, VcardANNIVERSARYProperty,
        VcardBDAYProperty, VcardFNProperty, VcardVersion,
    },
    types::{CalDate, CalDateOrDateTime, PartialDate},
};
use chrono::{DateTime, NaiveDate, NaiveDateTime, Utc};
use hex::ToHex;
use sha2::{Digest, Sha256};
use std::str::FromStr;
use std::sync::OnceLock;

#[derive(Debug, Clone)]
pub struct AddressObject {
    inner: VcardContact,
    vcf: OnceLock<String>,
}

impl From<VcardContact> for AddressObject {
    fn from(vcard: VcardContact) -> Self {
        Self {
            inner: vcard,
            vcf: OnceLock::new(),
        }
    }
}

impl AddressObject {
    pub fn from_vcf(vcf: String) -> Result<Self, Error> {
        let parser = VcardParser::from_slice(vcf.as_bytes());
        let vcard = parser.expect_one()?;
        Ok(Self {
            inner: vcard,
            vcf: vcf.into(),
        })
    }

    #[must_use]
    pub fn get_etag(&self) -> String {
        let mut hasher = Sha256::new();
        hasher.update(self.get_vcf());
        format!(
            "\"{}\"",
            hasher.finalize().as_slice().encode_hex::<String>()
        )
    }

    #[must_use]
    pub fn serialise(&self, content_type: &str, version: &str) -> String {
        // TODO: Make nice
        // Try to convert to the wanted version.
        // For now just fallback to existing data when things go wrong
        match (content_type, version) {
            ("text/vcard", "4.0") => self
                .inner
                .clone()
                .to_version(&VcardVersion::Version4_0)
                .map_or_else(
                    |_| self.get_vcf().to_owned(),
                    |vcard| vcard.generate_string(),
                ),
            ("text/vcard", "3.0") => self
                .inner
                .clone()
                .to_version(&VcardVersion::Version3_0)
                .map_or_else(
                    |_| self.get_vcf().to_owned(),
                    |vcard| vcard.generate_string(),
                ),
            // While we sort this out use the existing data as fallback
            _ => self.get_vcf().to_owned(),
        }
    }

    #[must_use]
    pub fn get_vcf(&self) -> &str {
        self.vcf.get_or_init(|| self.inner.generate_string())
    }

    /// DTSTAMP for a generated significant-date event.
    ///
    /// This must not be the current time: the event is regenerated on every
    /// request, so a `now` timestamp changes the etag on every sync and
    /// clients re-download the whole birthday calendar each time. Use the
    /// contact's REV when present so the stamp only moves when the contact
    /// does, and fall back to a fixed value otherwise.
    fn significant_date_dtstamp(&self) -> DateTime<Utc> {
        self.inner
            .other_properties
            .iter()
            .find(|prop| prop.name.eq_ignore_ascii_case("REV"))
            .and_then(|prop| {
                let value = prop.value.trim();
                DateTime::parse_from_rfc3339(value)
                    .map(|dt| dt.with_timezone(&Utc))
                    .ok()
                    .or_else(|| {
                        NaiveDateTime::parse_from_str(value, "%Y%m%dT%H%M%SZ")
                            .or_else(|_| NaiveDateTime::parse_from_str(value, "%Y%m%dT%H%M%S"))
                            .ok()
                            .map(|dt| dt.and_utc())
                    })
            })
            .unwrap_or_else(|| DateTime::from_timestamp(0, 0).expect("epoch is valid"))
    }

    fn get_significant_date_object(
        &self,
        date: &PartialDate,
        summary_prefix: &str,
        suffix: &str,
    ) -> Result<Option<CalendarObject>, Error> {
        let Some(uid) = self.inner.get_uid() else {
            return Ok(None);
        };
        let uid = format!("{uid}{suffix}");
        let year = date
            .get_year()
            // Apple use year 1604 as a placeholder for an empty year
            .filter(|&year| year != 1604);
        let year_suffix = year.map_or_default(|year| format!(" {year}"));
        let Some(month) = date.get_month() else {
            return Ok(None);
        };
        let Some(day) = date.get_day() else {
            return Ok(None);
        };
        // 1904 is chosen because we need a leap year
        let Some(dtstart) = NaiveDate::from_ymd_opt(year.unwrap_or(1904), month, day) else {
            return Ok(None);
        };
        let Some(end_date) = dtstart.succ_opt() else {
            // start_date is MAX_DATE, this should never happen but FAPP also not raise an error
            return Ok(None);
        };
        let Some(VcardFNProperty(fullname, _)) = self.inner.full_name.first() else {
            return Ok(None);
        };
        let summary = format!("{summary_prefix} {fullname}{year_suffix}");

        let event = IcalEventBuilder {
            content_lines: vec![
                IcalDTSTAMPProperty(self.significant_date_dtstamp().into(), vec![].into()).into(),
                IcalDTSTARTProperty(
                    CalDateOrDateTime::Date(CalDate(dtstart)),
                    vec![("VALUE".to_owned(), vec!["DATE".to_owned()])].into(),
                )
                .into(),
                IcalDTENDProperty(
                    CalDateOrDateTime::Date(CalDate(end_date)),
                    vec![("VALUE".to_owned(), vec!["DATE".to_owned()])].into(),
                )
                .into(),
                IcalUIDProperty(uid, vec![].into()).into(),
                IcalRRULEProperty(
                    caldata::rrule::RRule::from_str("FREQ=YEARLY").unwrap(),
                    vec![].into(),
                )
                .into(),
                IcalSUMMARYProperty(summary.clone(), vec![].into()).into(),
                ContentLine {
                    name: "TRANSP".to_owned(),
                    value: "TRANSPARENT".to_owned(),
                    ..Default::default()
                },
            ],
            alarms: vec![IcalAlarmBuilder {
                content_lines: vec![
                    ContentLine {
                        name: "TRIGGER".to_owned(),
                        value: "-PT0M".to_owned(),
                        params: vec![("VALUE".to_owned(), vec!["DURATION".to_owned()])].into(),
                    },
                    ContentLine {
                        name: "ACTION".to_owned(),
                        value: "DISPLAY".to_owned(),
                        ..Default::default()
                    },
                    ContentLine {
                        name: "DESCRIPTION".to_owned(),
                        value: summary,
                        ..Default::default()
                    },
                ],
            }],
        };

        Ok(Some(
            IcalCalendarObjectBuilder {
                content_lines: vec![
                    IcalVERSIONProperty(IcalVersion::Version2_0, vec![].into()).into(),
                    IcalCALSCALEProperty(Calscale::Gregorian, vec![].into()).into(),
                    IcalPRODIDProperty(
                        "-//github.com/lennart-k/rustical birthday calendar//EN".to_owned(),
                        vec![].into(),
                    )
                    .into(),
                ],
                inner: Some(caldata::CalendarInnerDataBuilder::Event(vec![event])),
                vtimezones: Vec::new(),
            }
            .build(&ParserOptions::default(), None)?
            .into(),
        ))
    }

    pub fn get_anniversary_object(&self) -> Result<Option<CalendarObject>, Error> {
        let Some(VcardANNIVERSARYProperty(anniversary, _)) = &self.inner.anniversary else {
            return Ok(None);
        };
        let Some(date) = &anniversary.date else {
            return Ok(None);
        };

        self.get_significant_date_object(date, "💍", "-anniversary")
    }

    pub fn get_birthday_object(&self) -> Result<Option<CalendarObject>, Error> {
        let Some(VcardBDAYProperty(bday, _)) = &self.inner.bday else {
            return Ok(None);
        };
        let Some(date) = &bday.date else {
            return Ok(None);
        };

        self.get_significant_date_object(date, "🎂", "-birthday")
    }

    #[must_use]
    pub const fn get_vcard(&self) -> &VcardContact {
        &self.inner
    }
}

#[cfg(any(test, feature = "test"))]
impl AddressObject {
    #[must_use]
    pub fn example_minimal() -> Self {
        Self::from_vcf(
            "BEGIN:VCARD
VERSION:4.0
FN:Jon Doe
N:Doe;Jon;;;
END:VCARD"
                .to_string(),
        )
        .unwrap()
    }
}

#[cfg(test)]
mod tests {
    use crate::AddressObject;

    #[test]
    pub fn test_birthday_anniversary() {
        let vcard = AddressObject::from_vcf(
            r"BEGIN:VCARD
VERSION:4.0
FN:John Doe
N:Doe;John;;;,
BDAY:--0203
ANNIVERSARY:--0303
GENDER:M
UID:amazing-uid
END:VCARD"
                .to_string(),
        )
        .unwrap();

        let _anniversary = vcard.get_anniversary_object().unwrap().unwrap();
        let _bday = vcard.get_birthday_object().unwrap().unwrap();
    }

    #[test]
    pub fn test_birthday_dtstamp_uses_contact_rev() {
        let vcf = r"BEGIN:VCARD
VERSION:4.0
FN:John Doe
BDAY:--0203
REV:20140301T221110Z
UID:amazing-uid
END:VCARD";
        let vcard = AddressObject::from_vcf(vcf.to_string()).unwrap();
        let bday = vcard.get_birthday_object().unwrap().unwrap();
        assert!(
            bday.get_ics().contains("DTSTAMP:20140301T221110Z"),
            "generated birthday event should carry the contact REV as DTSTAMP, got:\n{}",
            bday.get_ics()
        );

        // Regenerating from the same contact must yield the same etag,
        // otherwise clients re-download the event on every sync.
        let vcard = AddressObject::from_vcf(vcf.to_string()).unwrap();
        let bday_again = vcard.get_birthday_object().unwrap().unwrap();
        assert_eq!(bday.get_etag(), bday_again.get_etag());
    }
}
