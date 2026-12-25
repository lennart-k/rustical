# Client Setup

## Common

Following resources are available.

```
/.well-known/caldav
# CalDAV root
/caldav
# Principal home
/caldav/principal/<user_id>
# Calendar home
/caldav/principal/<user_id>/<calendar_id>
/caldav/principal/<user_id>/_birthdays_<addressbook_id>

# CalDAV root
/caldav-compat
/caldav-compat/principal...
```

```
/.well-known/carddav
# CardDAV root
/carddav
# Principal home
/carddav/principal/<user_id>
# Addressbook home
/carddav/principal/<user_id>/<addressbook_id>
```

### Authentication

Authenticate with HTTP Basic authentication using your user id and a generated app token.

Note that the user id is not allowed to contain a colon (`:`) character.
Furthermore, the dollar (`$`) character is also forbidden.

#### Principal impersonation

If a user (e.g. alice) is member of a group (i.e. group.amazing) a client can authenticate as the group by specifying the username
`alice$group.amazing`.
This only applies for the caldav/carddav endpoints and is an unfortunate workaround since Apple does not properly adhere to their own spec and ignores its own configuration options. :(

## `/caldav` vs `/caldav-compat` (relevant for group sharing)

To discover shared calendars the `calendar-home-set` property is used to list all principals the user has access to.
However, some clients don't support `calendar-home-set` containing multiple paths (e.g. Apple Calendar).

As a workaround `/caldav-compat` offers the same endpoints as `/caldav` with the only difference being that it does not return all calendar homes in `calendar-home-set`.
This means that clients under this path will probably not auto-discover group calendars so you can instead add them one-by-one using the principal path `/caldav-compat/principal/<principal_id>`.

## DAVx5

You can set up DAVx5 through the Nextcloud login flow. Collections including group collections will automatically be discovered.

## Apple Calendar

You can download a configuration profile from the frontend in the app token section. This will include CalDAV profiles for all groups the user is a member of.

When the memberships of a user change the user is required to download a new configuration profile from the frontend.

This is because Apple does not properly adhere to the CalDAV specification (which they authored).

**Note**: Since Apple Calendar does not properly support the `calendar-home-set` property the `/caldav-compat` endpoints should be used.
That also means that Apple Calendar is not able to automatically discover group collections so in that case you'll have to manually add all principals with `/caldav-compat/principal/<principal_id>`.

## Evolution

Set up a collection account in the account settings.
Evolution correctly uses all calendar homes so group collections work properly.

## Home Assistant CalDAV integration

The underlying library `python-caldav` does not support multiple calendar homes so you should use the `/caldav-compat` endpoints.

As URL specify

```
https://<your-host>/caldav-compat
```

For group collections set the user to `<user>$<group>` as described in the `Principal impersonation` section.

## Thunderbird

- Go to `New Account -> Calendar -> On The Network`
- Specify the root path of RustiCal
- Thunderbird will properly discover group calendars

## Calendar subscriptions (including Outlook for Windows)

Open the calendar in the RustiCal frontend and create a calendar share. Give the
share a name and choose full details or busy times only. Copy the HTTPS URL
immediately using the Copy button or by selecting the link: it is shown once
and cannot be recovered later. Add it in Outlook
as an internet calendar subscription. Each calendar, including a birthday
calendar, can have multiple independently revocable shares.

The link is a secret: anyone who knows it can read and forward the calendar.
Use HTTPS, protect database backups and configure reverse proxies and access
logs not to record the `/calendar-share/` URL. RustiCal does not log the share
token in its own request traces. Revoke a share on the calendar page if its
link is exposed. Deleting a calendar or its underlying addressbook permanently
revokes its shares, even when it is later restored. Revocation cannot erase
data already saved by a subscriber.

The past and future limits are independent numbers of calendar days; leave a
field empty for no limit. Zero means today. The calendar's timezone determines
the day boundaries, or UTC if it has no timezone. Overlapping individual
events are included in full. A recurring series is included in full if any
occurrence overlaps, so it can also reveal occurrences outside the window.
Undated tasks and journals are included even with a limit. Busy-only shares
contain no task or journal details.

Each request reads the current calendar; Outlook determines its own refresh
interval and may show older data between refreshes. Unsupported or overly
complex recurrence and timezone cases fail the request rather than returning
an incomplete or potentially disclosing export. For example, `THISANDFUTURE`
recurrence overrides and period-valued `RDATE` are not currently supported
when filtering. Filtering also rejects timed events with durations of at least
one day in a non-UTC timezone, since nominal and exact day durations cannot
be distinguished reliably across daylight-saving changes. Busy-only shares
reject mixed transparent/opaque series.

## KDE Kontact / Merkuro

- Open Kontakt and go to `Settings -> Configure Kontact... -> Calendar -> General -> Calendars -> Add...`
- Add a `DAV groupware resource` and insert your user id and a generated app token
- Select `Configure the resource manually` and click `Finish`
- Insert a display name and click `Add` next to the server configuration
- For calendar: select CalDAV, insert `https://<hour-host>/caldav` into the `remote URL` field, click `Fetch` and `OK`
- For contacts: click `Add` again, select CardDAV, insert `https://<hour-host>/carddav` into the `remote URL` field, click `Fetch` and `OK`
- Click OK
- The calendars and contact should sync now. Make sure to enable them in the Kontact Calender view for them to show up (in Kontact itself and also necessary for Merkuro)
