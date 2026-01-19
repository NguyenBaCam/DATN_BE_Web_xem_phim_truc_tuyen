-- Migration: Add extended fields to notifications table
-- Date: 08/01/2026
-- Description: Add priority, read_at, status, scheduled_at, sent_at, related fields
USE vaphim_db;
-- Check if columns exist before adding
SET @dbname = DATABASE();
SET @tablename = 'notifications';
-- Add priority column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'priority'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN priority ENUM(''low'', ''normal'', ''high'') DEFAULT ''normal'' AFTER is_read',
        'SELECT ''Column priority already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add read_at column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'read_at'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN read_at DATETIME NULL AFTER priority',
        'SELECT ''Column read_at already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add status column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'status'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN status ENUM(''draft'', ''scheduled'', ''sent'', ''failed'') DEFAULT ''sent'' AFTER read_at',
        'SELECT ''Column status already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add scheduled_at column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'scheduled_at'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN scheduled_at DATETIME NULL AFTER status COMMENT ''When the notification should be sent''',
        'SELECT ''Column scheduled_at already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add sent_at column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'sent_at'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN sent_at DATETIME NULL AFTER scheduled_at COMMENT ''When the notification was actually sent''',
        'SELECT ''Column sent_at already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add related_type column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'related_type'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN related_type ENUM(''USER'', ''MOVIE'', ''SUBSCRIPTION'', ''PAYMENT'', ''COMMENT'', ''EPISODE'', ''REPORT'', ''SYSTEM'') NULL AFTER sent_at',
        'SELECT ''Column related_type already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add related_id column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'related_id'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN related_id VARCHAR(255) NULL AFTER related_type COMMENT ''ID of related resource''',
        'SELECT ''Column related_id already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add icon column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'icon'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN icon VARCHAR(50) NULL DEFAULT ''Bell'' AFTER related_id COMMENT ''Icon name from lucide-react''',
        'SELECT ''Column icon already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add color column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'color'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN color VARCHAR(50) NULL DEFAULT ''blue'' AFTER icon COMMENT ''Color: red, orange, yellow, green, blue, purple, gray''',
        'SELECT ''Column color already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add action_url column if not exists
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'action_url'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN action_url VARCHAR(255) NULL AFTER color COMMENT ''URL to navigate when clicking notification''',
        'SELECT ''Column action_url already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add description column if not exists (some installs may not have it)
SET @col_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND COLUMN_NAME = 'description'
    );
SET @query = IF(
        @col_exists = 0,
        'ALTER TABLE notifications ADD COLUMN description TEXT NULL AFTER message',
        'SELECT ''Column description already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
-- Add index on priority
SET @index_exists = (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = @dbname
            AND TABLE_NAME = @tablename
            AND INDEX_NAME = 'idx_priority'
    );
SET @query = IF(
        @index_exists = 0,
        'ALTER TABLE notifications ADD INDEX idx_priority (priority)',
        'SELECT ''Index idx_priority already exists'' AS info'
    );
PREPARE stmt
FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SELECT 'Migration completed successfully!' AS result;