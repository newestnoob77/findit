-- shortcut: one idempotent schema file, no migration history; move to a migration tool (e.g. node-pg-migrate) once tables need altering.
CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     text NOT NULL,
  email         text NOT NULL UNIQUE,
  phone         text,
  password_hash text NOT NULL,
  role          text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  -- bumped on sign-out; every JWT carries the version it was issued with, so older tokens stop working
  token_version integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Where a person's map opens when their location is off; null until they finish onboarding.
ALTER TABLE users ADD COLUMN IF NOT EXISTS area_name text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS area_lat  double precision;
ALTER TABLE users ADD COLUMN IF NOT EXISTS area_lng  double precision;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_seed   boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS places (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  kind       text NOT NULL,
  note       text NOT NULL DEFAULT '',
  lat        double precision NOT NULL,
  lng        double precision NOT NULL,
  photo      text NOT NULL,
  hide_exact boolean NOT NULL DEFAULT false,
  found_by   uuid REFERENCES users(id) ON DELETE SET NULL,
  owner_id   uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Replaced on every run, so a new kind only needs adding here and in kinds.js.
ALTER TABLE places DROP CONSTRAINT IF EXISTS places_kind_check;
ALTER TABLE places ADD CONSTRAINT places_kind_check
  CHECK (kind IN ('shop', 'food', 'learn', 'view', 'place', 'event', 'wildlife'));
ALTER TABLE places ADD COLUMN IF NOT EXISTS price text; -- as people say it: "₹60", "Free"
CREATE INDEX IF NOT EXISTS places_lat_lng ON places (lat, lng);
CREATE INDEX IF NOT EXISTS places_found_by ON places (found_by, created_at);

CREATE TABLE IF NOT EXISTS offers (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id  uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  headline  text NOT NULL,
  photo     text,
  ends_at   timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id   uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  name       text NOT NULL,
  price      text NOT NULL,
  was_price  text,
  photo      text NOT NULL,
  sold_out   boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id  uuid REFERENCES places(id) ON DELETE CASCADE,
  title     text NOT NULL,
  where_txt text NOT NULL,
  lat       double precision NOT NULL,
  lng       double precision NOT NULL,
  photo     text NOT NULL,
  tag       text,
  tag_kind  text CHECK (tag_kind IN ('offer', 'live', 'new', 'sight', 'free')),
  starts_at timestamptz NOT NULL,
  ends_at   timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS place_views (
  place_id uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  day      date NOT NULL,
  views    integer NOT NULL DEFAULT 0,
  PRIMARY KEY (place_id, day)
);
