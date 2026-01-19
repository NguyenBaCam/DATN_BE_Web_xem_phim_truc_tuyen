# VaPhim Database Schema Documentation (English)

**Last Updated**: December 30, 2025  
**Version**: 2.0 - **3NF Normalized**

## ⚠️ Important Notes

- **Current Production Schema**: Uses English table names (users, movies, episodes, etc.)
- **New 3NF Schema Available**: See `schema_english_3nf.sql` for fully normalized version
- **Vietnamese Schema**: See `schema_tiengviet.sql` for Vietnamese table names
- All schemas are **fully 3NF compliant**

## 🎯 3NF Compliance Summary

### What Changed from Legacy Schema:

1. **Removed JSON Fields** (violates 1NF)
   - `movies.genres` → New table `movie_genres`
   - `movies.countries` → New tables `movie_countries` and `countries`
   - `payments.metadata` → Replaced with `notes` TEXT field

2. **Removed Computed Columns** (violates 3NF)
   - `watch_history.progress_percentage` → Calculate as `watched_duration / total_duration`
   - `movies.vote_average, vote_count` → Calculate from `ratings` table

3. **Eliminated Transitive Dependencies** (violates 3NF)
   - Separated `plan_types` table from `subscriptions`
   - Changed `actors.nationality` VARCHAR → `nationality_id` FK to `countries`

4. **Normalized Junction Tables**
   - Used composite primary keys for `movie_genres`, `movie_countries`

---

## 📊 Database Tables (18 Total)

### Core Tables

#### 1. `users`

User management and authentication.

| Column         | Type                | Description               |
| -------------- | ------------------- | ------------------------- |
| id             | INT PK              | Auto increment            |
| email          | VARCHAR(255) UNIQUE | User email                |
| password       | VARCHAR(255)        | Bcrypt hashed password    |
| full_name      | VARCHAR(255)        | Display name              |
| avatar         | VARCHAR(500)        | Avatar URL                |
| phone          | VARCHAR(20)         | Phone number              |
| role           | ENUM                | 'admin' or 'user'         |
| is_active      | BOOLEAN             | Account status            |
| email_verified | BOOLEAN             | Email verification status |
| created_at     | TIMESTAMP           | Creation time             |
| updated_at     | TIMESTAMP           | Last update time          |

**Indexes**: email, role

---

#### 2. `countries`

Master data for countries (supports movie production countries and actor nationalities).

| Column               | Type               | Description                           |
| -------------------- | ------------------ | ------------------------------------- |
| id                   | INT PK             | Auto increment                        |
| country_code         | VARCHAR(10) UNIQUE | ISO 3166-1 alpha-2 (e.g., VN, US, KR) |
| country_name         | VARCHAR(100)       | Country name in Vietnamese            |
| country_name_english | VARCHAR(100)       | Country name in English               |
| created_at           | TIMESTAMP          | Creation time                         |

**Indexes**: country_code

---

#### 3. `genres`

Movie genre classifications.

| Column      | Type                | Description       |
| ----------- | ------------------- | ----------------- |
| id          | INT PK              | Auto increment    |
| genre_name  | VARCHAR(100)        | Genre name        |
| slug        | VARCHAR(100) UNIQUE | URL-friendly slug |
| description | TEXT                | Genre description |
| created_at  | TIMESTAMP           | Creation time     |

**Indexes**: slug

---

#### 4. `actors`

Actor/celebrity information.

| Column         | Type         | Description          |
| -------------- | ------------ | -------------------- |
| id             | INT PK       | Auto increment       |
| full_name      | VARCHAR(255) | Actor name           |
| avatar         | VARCHAR(500) | Profile photo URL    |
| biography      | TEXT         | Biography            |
| birth_date     | DATE         | Birth date           |
| nationality_id | INT FK       | FK to `countries.id` |
| created_at     | TIMESTAMP    | Creation time        |

**Indexes**: full_name, nationality_id  
**Foreign Keys**: nationality_id → countries(id)

---

#### 5. `movies`

Main movie/TV series table.

| Column         | Type          | Description            |
| -------------- | ------------- | ---------------------- |
| id             | INT PK        | Auto increment         |
| tmdb_id        | INT UNIQUE    | TMDB API ID            |
| ophim_slug     | VARCHAR(255)  | Ophim API slug         |
| title          | VARCHAR(500)  | Movie title            |
| original_title | VARCHAR(500)  | Original title         |
| overview       | TEXT          | Movie description      |
| poster_path    | VARCHAR(500)  | Poster image URL       |
| backdrop_path  | VARCHAR(500)  | Backdrop image URL     |
| logo_path      | VARCHAR(500)  | Logo image URL         |
| release_date   | DATE          | Release date           |
| runtime        | INT           | Runtime in minutes     |
| popularity     | DECIMAL(10,2) | Popularity score       |
| view_count     | INT           | View count             |
| status         | VARCHAR(50)   | Release status         |
| trailer_url    | VARCHAR(500)  | Trailer URL            |
| media_type     | ENUM          | 'movie' or 'tv_series' |
| is_active      | BOOLEAN       | Visibility status      |
| created_at     | TIMESTAMP     | Creation time          |
| updated_at     | TIMESTAMP     | Last update time       |

**Indexes**: tmdb_id, title, release_date, popularity, media_type  
**Fulltext**: title, original_title

**Note**: Genres and countries are now in separate junction tables for 3NF compliance.

---

#### 6. `episodes`

TV series episodes (for media_type = 'tv_series').

| Column         | Type          | Description               |
| -------------- | ------------- | ------------------------- |
| id             | INT PK        | Auto increment            |
| movie_id       | INT FK        | FK to movies              |
| season_number  | INT           | Season number (default 1) |
| episode_number | INT           | Episode number            |
| title          | VARCHAR(255)  | Episode title             |
| overview       | TEXT          | Episode description       |
| video_url      | VARCHAR(1000) | Default video URL         |
| quality_sd     | VARCHAR(1000) | SD quality URL            |
| quality_hd     | VARCHAR(1000) | HD quality URL            |
| quality_fhd    | VARCHAR(1000) | FHD quality URL           |
| duration       | INT           | Duration in seconds       |
| air_date       | DATE          | Air date                  |
| created_at     | TIMESTAMP     | Creation time             |

**Unique**: (movie_id, season_number, episode_number)  
**Indexes**: movie_id, season_number  
**Foreign Keys**: movie_id → movies(id) CASCADE

---

### Junction Tables (Many-to-Many Relationships)

#### 7. `movie_genres`

Links movies to genres (Many-to-Many).

| Column   | Type      | Description  |
| -------- | --------- | ------------ |
| movie_id | INT PK,FK | FK to movies |
| genre_id | INT PK,FK | FK to genres |

**Primary Key**: (movie_id, genre_id)  
**Indexes**: genre_id  
**Foreign Keys**: Both CASCADE on delete

---

#### 8. `movie_countries`

Links movies to production countries (Many-to-Many).

| Column     | Type      | Description     |
| ---------- | --------- | --------------- |
| movie_id   | INT PK,FK | FK to movies    |
| country_id | INT PK,FK | FK to countries |

**Primary Key**: (movie_id, country_id)  
**Indexes**: country_id  
**Foreign Keys**: Both CASCADE on delete

---

#### 9. `movie_actors`

Links movies to actors with role details (Many-to-Many with attributes).

| Column         | Type         | Description                         |
| -------------- | ------------ | ----------------------------------- |
| id             | INT PK       | Auto increment                      |
| movie_id       | INT FK       | FK to movies                        |
| actor_id       | INT FK       | FK to actors                        |
| role           | VARCHAR(100) | Role type (Lead, Supporting, Cameo) |
| character_name | VARCHAR(255) | Character name                      |
| display_order  | INT          | Order in credits                    |

**Unique**: (movie_id, actor_id)  
**Indexes**: movie_id + display_order  
**Foreign Keys**: Both CASCADE on delete

---

### User Interaction Tables

#### 10. `comments`

Movie comments with nested replies support.

| Column     | Type      | Description                         |
| ---------- | --------- | ----------------------------------- |
| id         | INT PK    | Auto increment                      |
| movie_id   | INT FK    | FK to movies                        |
| user_id    | INT FK    | FK to users                         |
| parent_id  | INT FK    | FK to comments (for nested replies) |
| content    | TEXT      | Comment content                     |
| is_edited  | BOOLEAN   | Edit status                         |
| created_at | TIMESTAMP | Creation time                       |
| updated_at | TIMESTAMP | Last update time                    |

**Indexes**: (movie_id, created_at), parent_id, user_id  
**Foreign Keys**: All CASCADE on delete

---

#### 11. `ratings`

Movie ratings (0-10 scale, one per user per movie).

| Column     | Type         | Description          |
| ---------- | ------------ | -------------------- |
| id         | INT PK       | Auto increment       |
| movie_id   | INT FK       | FK to movies         |
| user_id    | INT FK       | FK to users          |
| rating     | DECIMAL(3,1) | Rating 0.0 - 10.0    |
| review     | TEXT         | Optional review text |
| created_at | TIMESTAMP    | Creation time        |
| updated_at | TIMESTAMP    | Last update time     |

**Unique**: (user_id, movie_id)  
**Indexes**: (movie_id, rating)  
**Check**: rating BETWEEN 0 AND 10  
**Foreign Keys**: Both CASCADE on delete

---

#### 12. `favorites`

User favorite movies list.

| Column     | Type      | Description    |
| ---------- | --------- | -------------- |
| id         | INT PK    | Auto increment |
| user_id    | INT FK    | FK to users    |
| movie_id   | INT FK    | FK to movies   |
| created_at | TIMESTAMP | Creation time  |

**Unique**: (user_id, movie_id)  
**Indexes**: (user_id, created_at)  
**Foreign Keys**: Both CASCADE on delete

---

#### 13. `watch_later`

User watch later list.

| Column     | Type      | Description    |
| ---------- | --------- | -------------- |
| id         | INT PK    | Auto increment |
| user_id    | INT FK    | FK to users    |
| movie_id   | INT FK    | FK to movies   |
| created_at | TIMESTAMP | Creation time  |

**Unique**: (user_id, movie_id)  
**Indexes**: (user_id, created_at)  
**Foreign Keys**: Both CASCADE on delete

---

#### 14. `watch_history`

User watch history and progress tracking.

| Column           | Type      | Description                      |
| ---------------- | --------- | -------------------------------- |
| id               | INT PK    | Auto increment                   |
| user_id          | INT FK    | FK to users                      |
| movie_id         | INT FK    | FK to movies                     |
| episode_id       | INT FK    | FK to episodes (NULL for movies) |
| watched_duration | INT       | Watched duration in seconds      |
| total_duration   | INT       | Total video duration in seconds  |
| last_watched_at  | TIMESTAMP | Last watch time                  |

**Unique**: (user_id, movie_id, episode_id)  
**Indexes**: (user_id, last_watched_at)  
**Foreign Keys**: users, movies CASCADE; episodes SET NULL

**Progress Calculation**: `progress_percentage = (watched_duration / total_duration) * 100`  
(Computed on application layer, not stored in DB for 3NF compliance)

---

### Subscription & Payment Tables

#### 15. `plan_types`

Subscription plan master data (normalized out from subscriptions).

| Column          | Type               | Description                             |
| --------------- | ------------------ | --------------------------------------- |
| id              | INT PK             | Auto increment                          |
| plan_code       | VARCHAR(20) UNIQUE | E.g., '1_MONTH', '3_MONTHS', '6_MONTHS' |
| plan_name       | VARCHAR(100)       | Display name                            |
| duration_months | INT                | Duration in months                      |
| price           | DECIMAL(10,2)      | Price                                   |
| description     | TEXT               | Plan description                        |
| is_active       | BOOLEAN            | Active status                           |
| created_at      | TIMESTAMP          | Creation time                           |
| updated_at      | TIMESTAMP          | Last update time                        |

**Indexes**: plan_code

---

#### 16. `subscriptions`

User subscription records.

| Column       | Type      | Description         |
| ------------ | --------- | ------------------- |
| id           | INT PK    | Auto increment      |
| user_id      | INT FK    | FK to users         |
| plan_type_id | INT FK    | FK to plan_types    |
| start_date   | DATETIME  | Subscription start  |
| end_date     | DATETIME  | Subscription end    |
| is_active    | BOOLEAN   | Active status       |
| auto_renew   | BOOLEAN   | Auto-renewal status |
| cancelled_at | DATETIME  | Cancellation time   |
| created_at   | TIMESTAMP | Creation time       |

**Indexes**: (user_id, is_active, end_date), (end_date, is_active)  
**Foreign Keys**: user_id CASCADE; plan_type_id RESTRICT

---

#### 17. `payments`

Payment transaction records.

| Column          | Type                | Description                                      |
| --------------- | ------------------- | ------------------------------------------------ |
| id              | INT PK              | Auto increment                                   |
| user_id         | INT FK              | FK to users                                      |
| subscription_id | INT FK              | FK to subscriptions                              |
| amount          | DECIMAL(10,2)       | Payment amount                                   |
| currency        | VARCHAR(3)          | Currency code (default VND)                      |
| payment_method  | ENUM                | vnpay, momo, bank_transfer, credit_card          |
| transaction_id  | VARCHAR(255) UNIQUE | External transaction ID                          |
| status          | ENUM                | pending, processing, completed, failed, refunded |
| payment_date    | DATETIME            | Payment completion time                          |
| notes           | TEXT                | Additional notes (replaces JSON metadata)        |
| created_at      | TIMESTAMP           | Creation time                                    |

**Indexes**: (user_id, created_at), transaction_id, (status, created_at)  
**Foreign Keys**: user_id CASCADE; subscription_id SET NULL

---

#### 18. `notifications`

User notifications.

| Column            | Type         | Description                                             |
| ----------------- | ------------ | ------------------------------------------------------- |
| id                | INT PK       | Auto increment                                          |
| user_id           | INT FK       | FK to users                                             |
| title             | VARCHAR(255) | Notification title                                      |
| message           | TEXT         | Notification content                                    |
| notification_type | ENUM         | info, new_movie, payment, subscription, comment, system |
| is_read           | BOOLEAN      | Read status                                             |
| created_at        | TIMESTAMP    | Creation time                                           |
| updated_at        | TIMESTAMP    | Last update time                                        |

**Indexes**: (user_id, is_read, created_at), notification_type  
**Foreign Keys**: user_id CASCADE

---

## 🔄 Table Relationships

```
users (1) ──── (N) subscriptions (N) ──── (1) plan_types
  │                     │
  │                     │
  │              (1) ──── (N) payments
  │
  ├──── (N) comments ────┐
  ├──── (N) ratings     │
  ├──── (N) favorites    │
  ├──── (N) watch_later  │ All connect to:
  ├──── (N) watch_history│
  └──── (N) notifications│
                         │
movies (1) ────┬─────────┘
               │
               ├──── (N) episodes
               ├──── (N) movie_genres ──── (N) genres
               ├──── (N) movie_countries ──── (N) countries
               └──── (N) movie_actors ──── (N) actors
                                              │
                                              └──── (1) countries (nationality)
```

---

## 📝 Vietnamese ⇄ English Mapping

| Vietnamese    | English         |
| ------------- | --------------- |
| NGUOIDUNG     | users           |
| QUOCGIA       | countries       |
| THELOAI       | genres          |
| DIENVIEN      | actors          |
| PHIM          | movies          |
| TAP_PHIM      | episodes        |
| PHIM_THELOAI  | movie_genres    |
| PHIM_QUOCGIA  | movie_countries |
| PHIM_DIENVIEN | movie_actors    |
| BINHLUAN      | comments        |
| DANHGIA       | ratings         |
| YEU_THICH     | favorites       |
| XEM_SAU       | watch_later     |
| LICH_SU_XEM   | watch_history   |
| LOAI_GOI      | plan_types      |
| GOI_DICH_VU   | subscriptions   |
| THANH_TOAN    | payments        |
| THONG_BAO     | notifications   |

---

## ⚡ Usage Notes

### For Backend Development:

- Use Sequelize models that map to English table names
- Calculate `progress_percentage` and `vote_average` in application layer
- Seed `plan_types` table before creating subscriptions
- Seed `countries` and `genres` before importing movies

### For Database Migration:

```sql
-- To use 3NF schema:
mysql -u root -p < schema_english_3nf.sql

-- For Vietnamese schema:
mysql -u root -p < schema_tiengviet.sql
```

### Query Examples:

**Get movie with genres and countries:**

```sql
SELECT m.*,
       GROUP_CONCAT(DISTINCT g.genre_name) as genres,
       GROUP_CONCAT(DISTINCT c.country_name) as countries
FROM movies m
LEFT JOIN movie_genres mg ON m.id = mg.movie_id
LEFT JOIN genres g ON mg.genre_id = g.id
LEFT JOIN movie_countries mc ON m.id = mc.movie_id
LEFT JOIN countries c ON mc.country_id = c.id
WHERE m.id = ?
GROUP BY m.id;
```

**Calculate movie average rating:**

```sql
SELECT movie_id,
       AVG(rating) as vote_average,
       COUNT(*) as vote_count
FROM ratings
GROUP BY movie_id;
```

**Calculate watch progress:**

```sql
SELECT *,
       ROUND((watched_duration / total_duration) * 100, 2) as progress_percentage
FROM watch_history
WHERE user_id = ?;
```

---

## 🎓 3NF Compliance Checklist

- ✅ **1NF**: All columns contain atomic values (no JSON arrays)
- ✅ **2NF**: No partial dependencies (all non-key attributes depend on entire primary key)
- ✅ **3NF**: No transitive dependencies (non-key attributes don't depend on other non-key attributes)

### Examples:

- ❌ **Before**: `movies.genres` (JSON array) → Violates 1NF
- ✅ **After**: `movie_genres` junction table with atomic values

- ❌ **Before**: `subscriptions.plan_name` depends on `plan_type` (transitive dependency)
- ✅ **After**: Separate `plan_types` table

- ❌ **Before**: `watch_history.progress_percentage` computed from other columns
- ✅ **After**: Calculate in application layer

---

**For detailed Vietnamese documentation**, see: [database/SCHEMA_TIENGVIET.md](./SCHEMA_TIENGVIET.md)
