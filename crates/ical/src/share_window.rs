use chrono::{DateTime, Days, NaiveDate, TimeZone, Utc};
use chrono_tz::Tz;

#[derive(Debug, thiserror::Error)]
pub enum ShareWindowError {
    #[error("invalid number of days in calendar share")]
    InvalidDays,
    #[error("calendar share date is outside the supported range")]
    DateOutOfRange,
    #[error("calendar share day boundary is ambiguous or does not exist")]
    InvalidDayBoundary,
    #[error("calendar object ends before it starts")]
    InvalidInterval,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ShareWindow {
    pub start: Option<DateTime<Utc>>,
    pub end: Option<DateTime<Utc>>,
}

impl ShareWindow {
    pub fn new(
        now: DateTime<Utc>,
        timezone: Tz,
        past_days: Option<i64>,
        future_days: Option<i64>,
    ) -> Result<Self, ShareWindowError> {
        let today = now.with_timezone(&timezone).date_naive();
        let start = past_days
            .map(|days| shift_date(today, days, false))
            .transpose()?
            .map(|date| day_boundary(timezone, date))
            .transpose()?;
        let end = future_days
            .map(|days| {
                let date = shift_date(today, days, true)?;
                date.succ_opt().ok_or(ShareWindowError::DateOutOfRange)
            })
            .transpose()?
            .map(|date| day_boundary(timezone, date))
            .transpose()?;
        Ok(Self { start, end })
    }

    pub fn overlaps(
        &self,
        start: DateTime<Utc>,
        end: DateTime<Utc>,
    ) -> Result<bool, ShareWindowError> {
        if end < start {
            return Err(ShareWindowError::InvalidInterval);
        }
        if end == start {
            return Ok(self.start.is_none_or(|bound| start >= bound)
                && self.end.is_none_or(|bound| start < bound));
        }
        Ok(
            self.start.is_none_or(|bound| end > bound)
                && self.end.is_none_or(|bound| start < bound),
        )
    }
}

fn shift_date(date: NaiveDate, days: i64, forward: bool) -> Result<NaiveDate, ShareWindowError> {
    let days = u64::try_from(days).map_err(|_| ShareWindowError::InvalidDays)?;
    let result = if forward {
        date.checked_add_days(Days::new(days))
    } else {
        date.checked_sub_days(Days::new(days))
    };
    result.ok_or(ShareWindowError::DateOutOfRange)
}

fn day_boundary(timezone: Tz, date: NaiveDate) -> Result<DateTime<Utc>, ShareWindowError> {
    let midnight = date
        .and_hms_opt(0, 0, 0)
        .ok_or(ShareWindowError::DateOutOfRange)?;
    timezone
        .from_local_datetime(&midnight)
        .single()
        .map(|datetime| datetime.with_timezone(&Utc))
        .ok_or(ShareWindowError::InvalidDayBoundary)
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::TimeZone;

    #[test]
    fn zero_days_cover_today_in_calendar_timezone_across_dst() {
        let now = Utc.with_ymd_and_hms(2026, 3, 29, 12, 0, 0).unwrap();
        let window = ShareWindow::new(now, chrono_tz::Europe::Berlin, Some(0), Some(0)).unwrap();
        assert_eq!(
            window.start,
            Some(Utc.with_ymd_and_hms(2026, 3, 28, 23, 0, 0).unwrap())
        );
        assert_eq!(
            window.end,
            Some(Utc.with_ymd_and_hms(2026, 3, 29, 22, 0, 0).unwrap())
        );
        let start = window.start.unwrap();
        let end = window.end.unwrap();
        assert!(
            window
                .overlaps(
                    start - chrono::Duration::minutes(1),
                    start + chrono::Duration::minutes(1)
                )
                .unwrap()
        );
        assert!(
            !window
                .overlaps(start - chrono::Duration::hours(1), start)
                .unwrap()
        );
        assert!(window.overlaps(start, start).unwrap());
        assert!(!window.overlaps(end, end).unwrap());
        assert!(window.overlaps(end, start).is_err());
    }

    #[test]
    fn boundaries_are_independent_and_invalid_days_fail() {
        let now = Utc.with_ymd_and_hms(2026, 1, 1, 12, 0, 0).unwrap();
        let window = ShareWindow::new(now, chrono_tz::UTC, None, Some(1)).unwrap();
        assert_eq!(window.start, None);
        assert_eq!(
            window.end,
            Some(Utc.with_ymd_and_hms(2026, 1, 3, 0, 0, 0).unwrap())
        );
        assert!(matches!(
            ShareWindow::new(now, chrono_tz::UTC, Some(-1), None),
            Err(ShareWindowError::InvalidDays)
        ));
    }
}
