[![license](https://img.shields.io/github/license/lennart-k/rustical)](https://raw.githubusercontent.com/lennart-k/rustical/main/LICENSE)
[![Coverage Status](https://coveralls.io/repos/github/lennart-k/rustical/badge.svg?branch=main)](https://coveralls.io/github/lennart-k/rustical?branch=main)

# RustiCal

a CalDAV/CardDAV server

> [!WARNING]
  RustiCal is under **active development**!
  While I've been successfully using RustiCal productively for more than half a year now and there seems to be a growing user base,
  you might still encounter bugs and rough edges.
  If you still want to use it in its current state, absolutely feel free to do so and to open up an issue if something is not working. :)

## Features

- easy to backup, everything saved in one SQLite database
  - also export feature in the frontend
- Import your existing calendars in the frontend
- **[WebDAV Push](https://github.com/bitfireAT/webdav-push/)** support, so near-instant synchronisation to DAVx5
- lightweight (the container image contains only one binary)
- adequately fast (I'd love to say blazingly fast™ :fire: but I don't have any benchmarks)
- deleted calendars are recoverable
- Nextcloud login flow (In DAVx5 you can login through the Nextcloud flow and automatically generate an app token)
- Apple configuration profiles (skip copy-pasting passwords and instead generate the configuration in the frontend)
- **OpenID Connect** support (with option to disable password login)
- Group-based **sharing**
- Partial [RFC 7809](https://datatracker.ietf.org/doc/html/rfc7809) support. RustiCal will accept timezones by reference and handle omitted timezones in objects.

## Getting Started

- Check out the [documentation](https://lennart-k.github.io/rustical/installation/)

## Tested Clients

- [DAVx5](https://www.davx5.com)
- [Tasks.org](https://tasks.org)
- GNOME Accounts, [GNOME Calendar](https://apps.gnome.org/Calendar/), [GNOME Contacts](https://apps.gnome.org/Contacts/)
- [Evolution](https://flathub.org/en/apps/org.gnome.Evolution)
- Apple Calendar
- [Home Assistant integration](https://www.home-assistant.io/integrations/caldav/)
- [Thunderbird](https://www.thunderbird.net)
- [Chiri](https://github.com/SapphoSys/chiri) (tested by @SapphoSys)
- [Deckloud Calendar](https://deckloud.com/calendar/)

## Contributing

If you want to contribute bug fixes, tests, or new features, feel free to create a PR. :)
For larger changes I recommend to open up an issue first to discuss it.

Please don't submit code that was fully AI-authored without a human in the loop.
