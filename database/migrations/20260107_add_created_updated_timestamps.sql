-- Migration: Ensure created_at/updated_at columns exist on movies and episodes
-- Safe for MySQL 5.7 (uses conditional ALTER)
USE vaphim_db;
SET @db := DATABASE();
-- Helper to add a column if missing
-- movies.created_at
SET @sql := IF(
        EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = @db
                AND table_name = 'movies'
                AND column_name = 'created_at'
        ),
        'SELECT "movies.created_at exists" AS info',
        'ALTER TABLE movies ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP'
    );
PREPARE stmt
FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- movies.updated_at
SET @sql := IF(
        EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = @db
                AND table_name = 'movies'
                AND column_name = 'updated_at'
        ),
        'SELECT "movies.updated_at exists" AS info',
        'ALTER TABLE movies ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
    );
PREPARE stmt
FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- episodes.created_at
SET @sql := IF(
        EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = @db
                AND table_name = 'episodes'
                AND column_name = 'created_at'
        ),
        'SELECT "episodes.created_at exists" AS info',
        'ALTER TABLE episodes ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP'
    );
PREPARE stmt
FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- episodes.updated_at
SET @sql := IF(
        EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = @db
                AND table_name = 'episodes'
                AND column_name = 'updated_at'
        ),
        'SELECT "episodes.updated_at exists" AS info',
        'ALTER TABLE episodes ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
    );
PREPARE stmt
FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SELECT 'Timestamp columns ensured on movies and episodes' AS status;