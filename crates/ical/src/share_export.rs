use std::collections::BTreeMap;

use caldata::{
    CalendarInnerData, IcalCalendarObject, IcalEvent, IcalJournal, IcalTimeZone, IcalTodo,
    parser::{ContentLine, ContentLineParams},
    property::{IcalDTENDProperty, IcalDTSTARTProperty, IcalSUMMARYProperty, RecurIdRange},
    rrule::RRuleSet,
    types::{CalDate, CalDateOrDateTime, DateOrDateTimeOrPeriod, Tz as CalTz},
};
use chrono::{DateTime, Duration, TimeZone, Utc};
use chrono_tz::Tz;
use sha2::{Digest, Sha256};

use crate::{CalendarObject, ShareWindow, ShareWindowError};

#[derive(Debug, thiserror::Error)]
pub enum ShareExportError {
    #[error(transparent)]
    Window(#[from] ShareWindowError),
    #[error("calendar object uses an unsupported recurrence or timezone")]
    Unsupported,
    #[error("calendar recurrence could not be evaluated completely")]
    RecurrenceLimit,
}

fn resolve(value: CalDateOrDateTime, timezone: Tz) -> Result<DateTime<Utc>, ShareExportError> {
    let local = match value {
        CalDateOrDateTime::Date(CalDate(date)) => date
            .and_hms_opt(0, 0, 0)
            .ok_or(ShareExportError::Unsupported)?,
        CalDateOrDateTime::DateTime(datetime) => {
            if !matches!(datetime.timezone(), CalTz::Local) {
                return Ok(datetime.utc());
            }
            datetime.utc().naive_utc()
        }
    };
    timezone
        .from_local_datetime(&local)
        .single()
        .map(|value| value.to_utc())
        .ok_or(ShareExportError::Unsupported)
}

fn event_interval(
    event: &IcalEvent,
    timezone: Tz,
) -> Result<(DateTime<Utc>, DateTime<Utc>), ShareExportError> {
    let start = resolve(event.dtstart.0, timezone)?;
    let end = if let Some(end) = &event.dtend {
        resolve(end.0, timezone)?
    } else if let Some(duration) = &event.duration {
        if let CalDateOrDateTime::Date(CalDate(day)) = event.dtstart.0 {
            if duration.0.num_seconds() % Duration::days(1).num_seconds() != 0 {
                return Err(ShareExportError::Unsupported);
            }
            let end_day = day
                .checked_add_signed(Duration::days(duration.0.num_days()))
                .ok_or(ShareExportError::Unsupported)?;
            resolve(CalDateOrDateTime::Date(CalDate(end_day)), timezone)?
        } else {
            if duration.0 >= Duration::days(1)
                && let CalDateOrDateTime::DateTime(datetime) = event.dtstart.0
                && match datetime.timezone() {
                    CalTz::Local => timezone != chrono_tz::UTC,
                    zone => zone != CalTz::UTC,
                }
            {
                return Err(ShareExportError::Unsupported);
            }
            start
                .checked_add_signed(duration.0)
                .ok_or(ShareExportError::Unsupported)?
        }
    } else if let CalDateOrDateTime::Date(CalDate(date)) = event.dtstart.0 {
        let next = date.succ_opt().ok_or(ShareExportError::Unsupported)?;
        resolve(CalDateOrDateTime::Date(CalDate(next)), timezone)?
    } else {
        start
    };
    Ok((start, end))
}

fn status(event: &IcalEvent, name: &str, value: &str) -> bool {
    event
        .other_properties
        .iter()
        .any(|prop| prop.name.eq_ignore_ascii_case(name) && prop.value.eq_ignore_ascii_case(value))
}

fn transparent(event: &IcalEvent) -> Result<Option<bool>, ShareExportError> {
    let mut result = None;
    for prop in &event.other_properties {
        if prop.name.eq_ignore_ascii_case("TRANSP") {
            let value = if prop.value.eq_ignore_ascii_case("TRANSPARENT") {
                true
            } else if prop.value.eq_ignore_ascii_case("OPAQUE") {
                false
            } else {
                return Err(ShareExportError::Unsupported);
            };
            if result.replace(value).is_some() {
                return Err(ShareExportError::Unsupported);
            }
        }
    }
    Ok(result)
}

fn event_matches(
    event: &IcalEvent,
    overrides: &[IcalEvent],
    window: &ShareWindow,
    timezone: Tz,
) -> Result<bool, ShareExportError> {
    if window.start.is_none() && window.end.is_none() {
        return Ok(true);
    }
    if overrides.iter().any(|e| {
        e.recurid
            .as_ref()
            .is_some_and(|id| id.2 == RecurIdRange::ThisAndFuture)
    }) || event.rdate.iter().any(|dates| {
        dates
            .0
            .iter()
            .any(|date| matches!(date, DateOrDateTimeOrPeriod::Period(_)))
    }) {
        return Err(ShareExportError::Unsupported);
    }

    for over in overrides {
        if !status(over, "STATUS", "CANCELLED") {
            let (start, end) = event_interval(over, timezone)?;
            if window.overlaps(start, end)? {
                return Ok(true);
            }
        }
    }

    let Some(set) = &event.rruleset else {
        if !event.exrule.is_empty() {
            return Err(ShareExportError::Unsupported);
        }
        if event
            .exdate
            .iter()
            .any(|dates| dates.0.contains(&event.dtstart.0))
        {
            return Ok(false);
        }
        if overrides.iter().any(|over| {
            over.recurid
                .as_ref()
                .is_some_and(|id| id.0 == event.dtstart.0)
        }) {
            return Ok(false);
        }
        if status(event, "STATUS", "CANCELLED") {
            return Ok(false);
        }
        let (start, end) = event_interval(event, timezone)?;
        return Ok(window.overlaps(start, end)?);
    };
    let (first_start, first_end) = event_interval(event, timezone)?;
    let duration = first_end.signed_duration_since(first_start);
    if duration < Duration::zero() {
        return Err(ShareWindowError::InvalidInterval.into());
    }
    let mut set = set.clone();
    if let Some(start) = window.start {
        let start = start
            .checked_sub_signed(duration)
            .and_then(|date| date.checked_sub_signed(Duration::days(2)))
            .ok_or(ShareExportError::Unsupported)?;
        set = set.after(start.with_timezone(&CalTz::UTC));
    }
    if let Some(end) = window.end {
        let end = end
            .checked_add_signed(Duration::days(2))
            .ok_or(ShareExportError::Unsupported)?;
        set = set.before(end.with_timezone(&CalTz::UTC));
    }
    let result = set.all(4096);
    for recurrence in result.dates {
        let occurrence = if event.dtstart.0.is_date() {
            CalDateOrDateTime::Date(CalDate(recurrence.date_naive()))
        } else {
            CalDateOrDateTime::from(recurrence)
        };
        if overrides
            .iter()
            .any(|over| over.recurid.as_ref().is_some_and(|id| id.0 == occurrence))
        {
            continue;
        }
        if status(event, "STATUS", "CANCELLED") {
            continue;
        }
        let start = resolve(occurrence, timezone)?;
        let end = if let (CalDateOrDateTime::Date(CalDate(first)), Some(dtend)) =
            (event.dtstart.0, &event.dtend)
        {
            if let (CalDateOrDateTime::Date(CalDate(last)), CalDateOrDateTime::Date(CalDate(day))) =
                (dtend.0, occurrence)
            {
                let end_day = day
                    .checked_add_signed(last.signed_duration_since(first))
                    .ok_or(ShareExportError::Unsupported)?;
                resolve(CalDateOrDateTime::Date(CalDate(end_day)), timezone)?
            } else {
                return Err(ShareExportError::Unsupported);
            }
        } else if event.dtstart.0.is_date() && event.dtend.is_none() {
            let CalDateOrDateTime::Date(CalDate(day)) = occurrence else {
                return Err(ShareExportError::Unsupported);
            };
            let days = if let Some(duration) = &event.duration {
                if duration.0.num_seconds() % Duration::days(1).num_seconds() != 0 {
                    return Err(ShareExportError::Unsupported);
                }
                duration.0.num_days()
            } else {
                1
            };
            let end_day = day
                .checked_add_signed(Duration::days(days))
                .ok_or(ShareExportError::Unsupported)?;
            resolve(CalDateOrDateTime::Date(CalDate(end_day)), timezone)?
        } else {
            start
                .checked_add_signed(duration)
                .ok_or(ShareExportError::Unsupported)?
        };
        if window.overlaps(start, end)? {
            return Ok(true);
        }
    }
    if result.limited {
        return Err(ShareExportError::RecurrenceLimit);
    }
    Ok(false)
}

fn safe_params(params: &mut ContentLineParams) -> Result<(), ShareExportError> {
    let tzid = params.get_tzid().map(str::to_owned);
    let value = params.get_value_type().map(str::to_owned);
    *params = ContentLineParams::default();
    if let Some(tzid) = tzid {
        if tzid.parse::<Tz>().is_err() || IcalTimeZone::from_tzid(&tzid).is_none() {
            return Err(ShareExportError::Unsupported);
        }
        params.replace_param("TZID".into(), tzid);
    }
    if let Some(value) = value {
        if !matches!(value.as_str(), "DATE" | "DATE-TIME" | "PERIOD") {
            return Err(ShareExportError::Unsupported);
        }
        params.replace_param("VALUE".into(), value);
    }
    Ok(())
}

fn redact_event(event: &mut IcalEvent, uid: &str) -> Result<(), ShareExportError> {
    event.uid.0 = uid.to_owned();
    event.uid.1 = ContentLineParams::default();
    event.dtstamp.0 = DateTime::UNIX_EPOCH.into();
    event.dtstamp.1 = ContentLineParams::default();
    safe_params(&mut event.dtstart.1)?;
    if let Some(end) = &mut event.dtend {
        safe_params(&mut end.1)?;
    }
    if let Some(duration) = &mut event.duration {
        duration.1 = ContentLineParams::default();
    }
    if let Some(id) = &mut event.recurid {
        if id.2 == RecurIdRange::ThisAndFuture {
            return Err(ShareExportError::Unsupported);
        }
        safe_params(&mut id.1)?;
    }
    for prop in &mut event.rrule {
        prop.1 = ContentLineParams::default();
    }
    for prop in &mut event.exrule {
        prop.1 = ContentLineParams::default();
    }
    for prop in &mut event.rdate {
        if prop
            .0
            .iter()
            .any(|date| matches!(date, DateOrDateTimeOrPeriod::Period(_)))
        {
            return Err(ShareExportError::Unsupported);
        }
        safe_params(&mut prop.1)?;
    }
    for prop in &mut event.exdate {
        safe_params(&mut prop.1)?;
    }
    event.summary = Some(IcalSUMMARYProperty(
        "Busy".into(),
        ContentLineParams::default(),
    ));
    event.alarms.clear();
    event.other_properties = event
        .other_properties
        .iter()
        .filter_map(|prop| {
            let name = prop.name.to_ascii_uppercase();
            let value = prop.value.to_ascii_uppercase();
            let allowed = matches!(
                (name.as_str(), value.as_str()),
                ("TRANSP", "OPAQUE" | "TRANSPARENT")
                    | ("STATUS", "CANCELLED" | "CONFIRMED" | "TENTATIVE")
            );
            allowed.then(|| ContentLine {
                name,
                value,
                params: ContentLineParams::default(),
            })
        })
        .collect();
    Ok(())
}

fn todo_as_event(todo: &IcalTodo) -> Option<IcalEvent> {
    let start = todo.dtstart.clone().or_else(|| {
        todo.due
            .as_ref()
            .map(|due| IcalDTSTARTProperty(due.0, due.1.clone()))
    })?;
    let end = if todo.dtstart.is_some() {
        todo.due
            .as_ref()
            .map(|due| IcalDTENDProperty(due.0, due.1.clone()))
    } else {
        None
    };
    Some(IcalEvent {
        uid: todo.uid.clone(),
        dtstamp: todo.dtstamp.clone(),
        dtstart: start,
        rdate: todo.rdate.clone(),
        rrule: todo.rrule.clone(),
        exdate: todo.exdate.clone(),
        exrule: todo.exrule.clone(),
        duration: todo.duration.clone(),
        dtend: end,
        recurid: todo.recurid.clone(),
        summary: None,
        alarms: Vec::new(),
        other_properties: todo.other_properties.clone(),
        rruleset: todo.rruleset.clone(),
    })
}

fn journal_as_event(journal: &IcalJournal) -> Result<Option<IcalEvent>, ShareExportError> {
    let Some(start) = journal.dtstart.clone() else {
        return Ok(None);
    };
    if journal.rdate.iter().any(|dates| {
        dates
            .0
            .iter()
            .any(|date| matches!(date, DateOrDateTimeOrPeriod::Period(_)))
    }) {
        return Err(ShareExportError::Unsupported);
    }
    let rruleset = if !journal.rrule.is_empty() || !journal.rdate.is_empty() {
        let beginning = start.0.as_datetime_floor();
        let rrules = journal
            .rrule
            .iter()
            .map(|rule| rule.0.clone().validate(beginning))
            .collect::<Result<Vec<_>, _>>()
            .map_err(|_| ShareExportError::Unsupported)?;
        let exrules = journal
            .exrule
            .iter()
            .map(|rule| rule.0.clone().validate(beginning))
            .collect::<Result<Vec<_>, _>>()
            .map_err(|_| ShareExportError::Unsupported)?;
        Some(
            RRuleSet::new(beginning)
                .set_rrules(rrules)
                .set_exrules(exrules)
                .set_rdates(
                    journal
                        .rdate
                        .iter()
                        .flat_map(|dates| {
                            dates
                                .0
                                .iter()
                                .map(|date| date.clone().start().as_datetime_floor())
                        })
                        .collect(),
                )
                .set_exdates(
                    journal
                        .exdate
                        .iter()
                        .flat_map(|dates| dates.0.iter().map(|date| date.as_datetime_floor()))
                        .collect(),
                ),
        )
    } else {
        None
    };
    Ok(Some(IcalEvent {
        uid: journal.uid.clone(),
        dtstamp: journal.dtstamp.clone(),
        dtstart: start,
        rdate: journal.rdate.clone(),
        rrule: journal.rrule.clone(),
        exdate: journal.exdate.clone(),
        exrule: journal.exrule.clone(),
        duration: None,
        dtend: None,
        recurid: journal.recurid.clone(),
        summary: None,
        alarms: Vec::new(),
        other_properties: journal.other_properties.clone(),
        rruleset,
    }))
}

pub fn prepare_share_object(
    object: CalendarObject,
    window: &ShareWindow,
    timezone: Tz,
    free_busy: bool,
    share_id: &str,
) -> Result<Option<IcalCalendarObject>, ShareExportError> {
    let mut object: IcalCalendarObject = object.into();
    let include = match &object.inner {
        CalendarInnerData::Event(main, overrides) => {
            event_matches(main, overrides, window, timezone)?
        }
        CalendarInnerData::Todo(main, overrides) => {
            if free_busy {
                false
            } else if window.start.is_none() && window.end.is_none() {
                true
            } else if let Some(event) = todo_as_event(main) {
                let overrides = overrides
                    .iter()
                    .map(todo_as_event)
                    .collect::<Option<Vec<_>>>()
                    .ok_or(ShareExportError::Unsupported)?;
                event_matches(&event, &overrides, window, timezone)?
            } else {
                true
            }
        }
        CalendarInnerData::Journal(main, overrides) => {
            if free_busy {
                false
            } else if window.start.is_none() && window.end.is_none() {
                true
            } else if let Some(event) = journal_as_event(main)? {
                let mut events = Vec::new();
                for over in overrides {
                    events.push(journal_as_event(over)?.ok_or(ShareExportError::Unsupported)?);
                }
                event_matches(&event, &events, window, timezone)?
            } else {
                true
            }
        }
    };
    if !include {
        return Ok(None);
    }
    if free_busy {
        let CalendarInnerData::Event(main, overrides) = &mut object.inner else {
            return Ok(None);
        };
        let is_transparent = transparent(main)?.unwrap_or(false);
        for event in overrides.iter() {
            if !status(event, "STATUS", "CANCELLED")
                && transparent(event)?.unwrap_or(is_transparent) != is_transparent
            {
                return Err(ShareExportError::Unsupported);
            }
        }
        if is_transparent || (status(main, "STATUS", "CANCELLED") && overrides.is_empty()) {
            return Ok(None);
        }
        let mut digest = Sha256::new();
        digest.update(share_id.as_bytes());
        digest.update([0]);
        digest.update(main.uid.0.as_bytes());
        let uid = format!("{}@rustical", hex::encode(digest.finalize()));
        redact_event(main, &uid)?;
        for event in overrides {
            redact_event(event, &uid)?;
        }
        let mut zones = BTreeMap::new();
        for tzid in object.vtimezones.keys() {
            if tzid.parse::<Tz>().is_err() {
                return Err(ShareExportError::Unsupported);
            }
            zones.insert(
                tzid.clone(),
                IcalTimeZone::from_tzid(tzid)
                    .ok_or(ShareExportError::Unsupported)?
                    .clone(),
            );
        }
        object.vtimezones = zones;
        object.other_properties.clear();
    }
    Ok(Some(object))
}

#[cfg(test)]
mod tests {
    use super::*;
    use caldata::generator::Emitter;

    fn object(event: &str) -> CalendarObject {
        CalendarObject::from_ics(format!(
            "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:test\r\n{event}\r\nEND:VCALENDAR\r\n"
        ))
        .unwrap()
    }

    fn day(day: u32) -> ShareWindow {
        let start = Utc.with_ymd_and_hms(2026, 1, day, 0, 0, 0).unwrap();
        ShareWindow {
            start: Some(start),
            end: Some(start + Duration::days(1)),
        }
    }

    #[test]
    fn recurrence_filters_actual_occurrences_and_exceptions() {
        let event = "BEGIN:VEVENT\r\nUID:secret-id\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nDTEND:20260101T110000Z\r\nRRULE:FREQ=WEEKLY;COUNT=4\r\nEXDATE:20260108T100000Z\r\nSUMMARY:private\r\nEND:VEVENT";
        assert!(
            prepare_share_object(object(event), &day(2), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_none()
        );
        assert!(
            prepare_share_object(object(event), &day(8), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_none()
        );
        assert!(
            prepare_share_object(object(event), &day(15), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_some()
        );
    }

    #[test]
    fn filtering_rejects_ambiguous_day_durations_in_local_time() {
        let event = "BEGIN:VEVENT\r\nUID:duration\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260328T120000\r\nDURATION:P1D\r\nEND:VEVENT";
        assert!(matches!(
            prepare_share_object(
                object(event),
                &day(1),
                chrono_tz::Europe::Berlin,
                false,
                "share"
            ),
            Err(ShareExportError::Unsupported)
        ));
        let utc = event.replace("DTSTART:20260328T120000", "DTSTART:20260328T120000Z");
        assert!(
            prepare_share_object(object(&utc), &day(1), chrono_tz::UTC, false, "share").is_ok()
        );
    }

    #[test]
    fn busy_output_discards_details_and_transparent_events() {
        let event = "BEGIN:VEVENT\r\nUID:secret-id\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nDTEND:20260101T110000Z\r\nSUMMARY:Secret title\r\nDESCRIPTION:Secret description\r\nLOCATION:Secret location\r\nATTENDEE:mailto:secret@example.com\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:-PT15M\r\nDESCRIPTION:Secret alarm\r\nEND:VALARM\r\nEND:VEVENT";
        let redacted = prepare_share_object(object(event), &day(1), chrono_tz::UTC, true, "share")
            .unwrap()
            .unwrap()
            .generate_string();
        for secret in [
            "secret-id",
            "Secret title",
            "Secret description",
            "Secret location",
            "secret@example.com",
            "VALARM",
        ] {
            assert!(!redacted.contains(secret), "leaked {secret}: {redacted}");
        }
        assert!(redacted.contains("SUMMARY:Busy"));
        let free = event.replace(
            "SUMMARY:Secret title",
            "TRANSP:TRANSPARENT\r\nSUMMARY:Secret title",
        );
        assert!(
            prepare_share_object(object(&free), &day(1), chrono_tz::UTC, true, "share")
                .unwrap()
                .is_none()
        );
    }

    #[test]
    fn moved_override_is_included_and_cancelled_occurrence_is_not() {
        let master = "BEGIN:VEVENT\r\nUID:id\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nDTEND:20260101T110000Z\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\nEND:VEVENT";
        let moved = "BEGIN:VEVENT\r\nUID:id\r\nDTSTAMP:20260101T000000Z\r\nRECURRENCE-ID:20260108T100000Z\r\nDTSTART:20260109T100000Z\r\nDTEND:20260109T110000Z\r\nEND:VEVENT";
        let both = format!("{master}\r\n{moved}");
        assert!(
            prepare_share_object(object(&both), &day(8), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_none()
        );
        assert!(
            prepare_share_object(object(&both), &day(9), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_some()
        );
        let cancelled = moved
            .replace(
                "DTSTART:20260109T100000Z",
                "STATUS:CANCELLED\r\nDTSTART:20260108T100000Z",
            )
            .replace("DTEND:20260109T110000Z", "DTEND:20260108T110000Z");
        assert!(
            prepare_share_object(
                object(&format!("{master}\r\n{cancelled}")),
                &day(8),
                chrono_tz::UTC,
                false,
                "share"
            )
            .unwrap()
            .is_none()
        );
    }

    #[test]
    fn recurring_tasks_journals_and_undated_tasks() {
        let task = "BEGIN:VTODO\r\nUID:task\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nDUE:20260101T110000Z\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\nEND:VTODO";
        let journal = "BEGIN:VJOURNAL\r\nUID:journal\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\nEND:VJOURNAL";
        for component in [task, journal] {
            assert!(
                prepare_share_object(object(component), &day(2), chrono_tz::UTC, false, "share")
                    .unwrap()
                    .is_none()
            );
            assert!(
                prepare_share_object(object(component), &day(8), chrono_tz::UTC, false, "share")
                    .unwrap()
                    .is_some()
            );
            assert!(
                prepare_share_object(object(component), &day(8), chrono_tz::UTC, true, "share")
                    .unwrap()
                    .is_none()
            );
        }
        let undated =
            "BEGIN:VTODO\r\nUID:undated\r\nDTSTAMP:20260101T000000Z\r\nSUMMARY:task\r\nEND:VTODO";
        assert!(
            prepare_share_object(object(undated), &day(2), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_some()
        );
    }

    #[test]
    fn excluded_start_and_all_day_duration_across_dst() {
        let excluded = "BEGIN:VEVENT\r\nUID:id\r\nDTSTAMP:20260101T000000Z\r\nDTSTART:20260101T100000Z\r\nEXDATE:20260101T100000Z\r\nEND:VEVENT";
        assert!(
            prepare_share_object(object(excluded), &day(1), chrono_tz::UTC, false, "share")
                .unwrap()
                .is_none()
        );
        let all_day = "BEGIN:VEVENT\r\nUID:id\r\nDTSTAMP:20260101T000000Z\r\nDTSTART;VALUE=DATE:20260329\r\nDURATION:P1D\r\nEND:VEVENT";
        let start = Utc.with_ymd_and_hms(2026, 3, 29, 22, 0, 0).unwrap();
        let next_day = ShareWindow {
            start: Some(start),
            end: Some(start + Duration::days(1)),
        };
        assert!(
            prepare_share_object(
                object(all_day),
                &next_day,
                chrono_tz::Europe::Berlin,
                false,
                "share"
            )
            .unwrap()
            .is_none()
        );
    }
}
