CREATE TABLE calendar_shares (
    id TEXT PRIMARY KEY NOT NULL,
    principal TEXT NOT NULL,
    calendar_id TEXT NOT NULL,
    name TEXT NOT NULL,
    token_hash BLOB UNIQUE NOT NULL,
    free_busy BOOLEAN NOT NULL,
    past_days INTEGER CHECK (past_days IS NULL OR past_days >= 0),
    future_days INTEGER CHECK (future_days IS NULL OR future_days >= 0),
    FOREIGN KEY (principal) REFERENCES principals (id) ON DELETE CASCADE
);

CREATE INDEX idx_calendar_shares_calendar ON calendar_shares (principal, calendar_id);

CREATE TRIGGER revoke_calendar_shares_on_delete
AFTER DELETE ON calendars BEGIN
    DELETE FROM calendar_shares WHERE principal = OLD.principal AND calendar_id = OLD.id;
END;

CREATE TRIGGER revoke_calendar_shares_on_trash
AFTER UPDATE OF deleted_at ON calendars WHEN NEW.deleted_at IS NOT NULL BEGIN
    DELETE FROM calendar_shares WHERE principal = NEW.principal AND calendar_id = NEW.id;
END;

CREATE TRIGGER revoke_birthday_shares_on_delete
AFTER DELETE ON birthday_calendars BEGIN
    DELETE FROM calendar_shares WHERE principal = OLD.principal AND calendar_id = '_birthdays_' || OLD.id;
END;

CREATE TRIGGER revoke_birthday_shares_on_trash
AFTER UPDATE OF deleted_at ON birthday_calendars WHEN NEW.deleted_at IS NOT NULL BEGIN
    DELETE FROM calendar_shares WHERE principal = NEW.principal AND calendar_id = '_birthdays_' || NEW.id;
END;

CREATE TRIGGER revoke_birthday_shares_on_addressbook_delete
AFTER DELETE ON addressbooks BEGIN
    DELETE FROM calendar_shares WHERE principal = OLD.principal AND calendar_id = '_birthdays_' || OLD.id;
END;

CREATE TRIGGER revoke_birthday_shares_on_addressbook_trash
AFTER UPDATE OF deleted_at ON addressbooks WHEN NEW.deleted_at IS NOT NULL BEGIN
    DELETE FROM calendar_shares WHERE principal = NEW.principal AND calendar_id = '_birthdays_' || NEW.id;
END;
