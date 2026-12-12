-- Site measurement ledger backing POST /api/_site/events.
-- One row per reported event: page_view plus the plan's key actions, written at the moment each happens.
-- IDs use evt_ for browser events or evs_ for server events, followed by 16 lowercase hex digits.

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT NOT NULL PRIMARY KEY CHECK (
    length(id) = 20 AND length(CAST(id AS BLOB)) = 20
    AND substr(id, 1, 4) IN ('evt_', 'evs_')
    AND substr(id, 5) NOT GLOB '*[^0-9a-f]*'
  ),
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(props)),
  occurred_at TEXT NOT NULL,
  sid TEXT
);

CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred_idx
  ON shipsite_events (name, occurred_at DESC);

CREATE INDEX IF NOT EXISTS shipsite_events_occurred_idx
  ON shipsite_events (occurred_at DESC);
