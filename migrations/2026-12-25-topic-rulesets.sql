-- Windillion · Additive, idempotent migration for immutable topic prompt rulesets.
-- Safe to run multiple times; does not modify existing settings or questions.
CREATE TABLE IF NOT EXISTS topic_rulesets206 (
  hash TEXT PRIMARY KEY,
  created INTEGER NOT NULL,
  data TEXT NOT NULL
);
