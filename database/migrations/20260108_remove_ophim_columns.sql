-- Migration: Remove legacy OPhim columns from movies and episodes
-- Safe for MySQL 5.7 using conditional ALTER with prepared statements
USE vaphim_db;
SET @db := DATABASE();
-- Drop movies.ophim_slug if it exists
SET @sql := IF(
        EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = @db
                AND table_name = 'movies'
                AND column_name = 'ophim_slug'
        ),
        'ALTER TABLE movies DROP COLUMN ophim_slug',
        'SELECT "movies.ophim_slug already removed" AS info'
    );
PREPARE stmt
FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Drop episodes.ophim_video_url if it exists
SET @sql := IF(
        EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = @db
                AND table_name = 'episodes'
                AND column_name = 'ophim_video_url'
        ),
        'ALTER TABLE episodes DROP COLUMN ophim_video_url',
        'SELECT "episodes.ophim_video_url already removed" AS info'
    );
PREPARE stmt
FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SELECT 'Legacy OPhim columns removed if present' AS status;