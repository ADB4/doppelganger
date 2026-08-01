# Doppelganger

A full-stack CRUD + fuzzy-search application for learning PostgreSQL search techniques (pg_trgm, ILIKE, full-text search, accent normalization). Uses a 32,768-row dataset with deliberately planted patterns for exploring search behavior.

## Tech Stack

- **Backend:** Java 21, Spring Boot 4.1.0, Spring Data JPA, Hibernate 7, Flyway, PostgreSQL 16
- **Frontend:** React 19, TypeScript, MUI v9, DataGrid, React Hook Form, Yup, Axios
- **Infrastructure:** Docker Compose (PostgreSQL)

## Quick Start

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Generate and place the dataset

```bash
python3 gen_person_csv.py
cp person_32768.csv backend/src/main/resources/data/
```

The CSV is produced by a deterministic script using `random.Random(32768)`.
SHA-256: `624b767843988bd00b1105faa110c0125caf07ad5ab786670b9222644c9c5732`

### 3. Start the backend

```bash
cd backend
./gradlew bootRun
```

The backend runs on `http://localhost:8080`. On first startup, Flyway runs the schema migrations and the CSV loader inserts all 32,768 rows via batch insert.

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/persons` | Paginated list (`page`, `size`, `sort`) |
| GET | `/api/persons/{id}` | Get by ID |
| POST | `/api/persons` | Create |
| PUT | `/api/persons/{id}` | Update |
| DELETE | `/api/persons/{id}` | Delete |
| GET | `/api/persons/search` | Fuzzy search (see params below) |
| GET | `/api/persons/stats` | Dashboard stats |

### Search Parameters

| Param | Type | Description |
|-------|------|-------------|
| `q` | string | Fuzzy query against `search_token` (trigram similarity) |
| `firstName` | string | ILIKE match on first_name |
| `lastName` | string | ILIKE match on last_name |
| `email` | string | ILIKE match on email |
| `country` | string | Exact match |
| `bioQuery` | string | Full-text search on bio (`plainto_tsquery`) |
| `phone` | string | Digits-only match (strips formatting) |
| `dobFrom` / `dobTo` | date | Date of birth range |
| `minSimilarity` | float | Trigram threshold (default 0.3) |

## Search Examples

**Fuzzy name search** — trigram similarity ranks variants:
```
GET /api/persons/search?q=Smith&minSimilarity=0.2
```
Returns: Smith, Schmidt, Smyth, Smithson, Smythe, Smid ranked by similarity score.

**Accent-insensitive search** — `unaccent` normalization:
```
GET /api/persons/search?q=Francois
```
Returns rows with "François" via the immutable unaccent wrapper.

**Full-text bio search** — PostgreSQL `ts_rank`:
```
GET /api/persons/search?bioQuery=blacksmith
```
Returns bios containing "blacksmith" ranked by relevance.

**Phone digit search** — strips formatting:
```
GET /api/persons/search?phone=5125550143
```
Finds both `(512) 555-0143` and `512.555.0143`.

## Dataset Characteristics

- **Surname clusters:** Smith(512), Johnson(384), Schmidt(96), Smyth(64), Smithson(48)...
- **First-name clusters:** John(256), Jonathan(96), Juan(80), Katherine(64)...
- **Accented names:** 2,048 rows (François, Müller, García, José...)
- **Phone pairs:** 64 pairs with same digits, different formatting
- **Bio keywords:** "blacksmith"(96), "locksmith"(32), "animal shelter"(128)
- **NULLs:** middle_name(20,480), phone(1,024), bio(512), dob(256), country(128)

## Architecture

```
backend/
  entity/Person.java          # JPA entity with generated search_token column
  repository/PersonRepository # Native queries: fuzzy, FTS, ILIKE, phone digit match
  service/PersonService       # CRUD + search orchestration, entity<->DTO mapping
  controller/PersonController # REST endpoints
  config/CsvDataLoader        # Batch CSV import via JdbcTemplate
  config/WebConfig            # CORS for Vite dev server

frontend/
  components/PersonTable      # MUI DataGrid, server-side pagination
  components/PersonSearch     # Fuzzy search + advanced filters panel
  components/PersonForm       # React Hook Form + Yup validation dialog
  components/PersonDetail     # View detail dialog with edit/delete
  components/Layout           # AppBar, dark/light toggle, notifications
```

### Key PostgreSQL Features

- **pg_trgm extension:** GIN indexes on `first_name`, `last_name`, `email`, `search_token` for trigram similarity matching
- **unaccent extension:** Immutable wrapper function for use in generated columns and queries
- **Generated column (`search_token`):** Pre-computed normalized search text combining name + email local-part
- **Full-text search:** GIN index on `to_tsvector('english', bio)` with `ts_rank` ordering
- **ILIKE:** Pattern matching for individual field searches
- **Digit-only phone matching:** `regexp_replace(phone, '[^0-9]', '', 'g')` for format-agnostic comparison
