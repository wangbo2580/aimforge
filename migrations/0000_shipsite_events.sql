-- Site measurement ledger backing POST /api/_site/events.
-- One row per reported event: page_view plus the plan's key actions, written at the moment each happens.
-- id is "evt_" + 16 hex; props holds the JSON payload; occurred_at is an ISO-8601 timestamp.

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY CHECK (length(id) = 20 AND substr(id, 1, 4) = 'evt_'),
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(props)),
  occurred_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred_idx
  ON shipsite_events (name, occurred_at DESC);

CREATE INDEX IF NOT EXISTS shipsite_events_occurred_idx
  ON shipsite_events (occurred_at DESC);
