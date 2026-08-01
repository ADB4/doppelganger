CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE OR REPLACE FUNCTION immutable_unaccent(text)
RETURNS text AS $$
    SELECT public.unaccent('public.unaccent', $1)
$$ LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT;

CREATE INDEX idx_person_first_trgm ON person USING gin (first_name gin_trgm_ops);
CREATE INDEX idx_person_last_trgm ON person USING gin (last_name gin_trgm_ops);
CREATE INDEX idx_person_email_trgm ON person USING gin (email gin_trgm_ops);

CREATE INDEX idx_person_bio_fts ON person USING gin (to_tsvector('english', COALESCE(bio, '')));

ALTER TABLE person ADD COLUMN search_token TEXT
    GENERATED ALWAYS AS (
        lower(immutable_unaccent(first_name))
        || ' ' || lower(immutable_unaccent(COALESCE(middle_name, '')))
        || ' ' || lower(immutable_unaccent(last_name))
        || ' ' || lower(split_part(email, '@', 1))
    ) STORED;

CREATE INDEX idx_person_search_token_trgm ON person USING gin (search_token gin_trgm_ops);
