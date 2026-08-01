CREATE TABLE person (
    id              BIGSERIAL PRIMARY KEY,
    first_name      TEXT        NOT NULL,
    middle_name     TEXT,
    last_name       TEXT        NOT NULL,
    email           TEXT        NOT NULL,
    country         TEXT,
    date_of_birth   DATE,
    phone           TEXT,
    bio             TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_person_email ON person (email);
CREATE INDEX idx_person_country ON person (country);
CREATE INDEX idx_person_dob ON person (date_of_birth);
