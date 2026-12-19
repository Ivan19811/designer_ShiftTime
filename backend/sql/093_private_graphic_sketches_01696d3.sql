BEGIN;
CREATE TABLE IF NOT EXISTS graphic_design_drafts_01696d3 (
 user_id text NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 scope_key text NOT NULL,
 template text NOT NULL CHECK(template IN ('black','steel','case','custom')),
 design jsonb NOT NULL,
 revision integer NOT NULL DEFAULT 1 CHECK(revision>0),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,scope_key,template)
);
CREATE TABLE IF NOT EXISTS graphic_design_sketches_01696d3 (
 user_id text NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 scope_key text NOT NULL,
 id text NOT NULL,
 name text NOT NULL CHECK(char_length(name) BETWEEN 1 AND 160),
 template text NOT NULL CHECK(template IN ('black','steel','case','custom')),
 design jsonb NOT NULL,
 size_bytes integer NOT NULL CHECK(size_bytes BETWEEN 1 AND 8388608),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,scope_key,id)
);
CREATE INDEX IF NOT EXISTS graphic_design_sketches_owner_date_01696d3
 ON graphic_design_sketches_01696d3(user_id,scope_key,created_at DESC);
COMMIT;
