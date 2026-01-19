-- MySQL 5.7 safe migration: add missing payment columns without IF NOT EXISTS
SET @db := DATABASE();
-- plan_name
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'plan_name'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN plan_name VARCHAR(255) AFTER subscription_id;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- plan_type
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'plan_type'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN plan_type VARCHAR(50) AFTER plan_name;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- original_amount
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'original_amount'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN original_amount DECIMAL(10, 2) AFTER plan_type;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- discount_amount
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'discount_amount'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0 AFTER original_amount;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- coupon_code
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'coupon_code'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN coupon_code VARCHAR(100) NULL AFTER discount_amount;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- ip_address
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'ip_address'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN ip_address VARCHAR(45) NULL AFTER coupon_code;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- user_agent
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'user_agent'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN user_agent TEXT NULL AFTER ip_address;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- note
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'note'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN note TEXT NULL AFTER user_agent;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- refund_reason
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'refund_reason'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN refund_reason TEXT NULL AFTER note;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- refund_date
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND COLUMN_NAME = 'refund_date'
        ) = 0,
        'ALTER TABLE payments ADD COLUMN refund_date DATETIME NULL AFTER refund_reason;',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- status enum
SET @stmt := 'ALTER TABLE payments MODIFY COLUMN status ENUM(\'pending\',\'processing\',\'completed\',\'failed\',\'refunded\',\'cancelled\') DEFAULT \'pending\';';
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- payment_method enum
SET @stmt := 'ALTER TABLE payments MODIFY COLUMN payment_method ENUM(\'vnpay\',\'momo\',\'zalopay\',\'bank_transfer\',\'credit_card\') NOT NULL;';
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;
-- transaction_id index
SET @stmt := IF(
        (
            SELECT COUNT(*)
            FROM INFORMATION_SCHEMA.STATISTICS
            WHERE TABLE_SCHEMA = @db
                AND TABLE_NAME = 'payments'
                AND INDEX_NAME = 'idx_transaction_id'
        ) = 0,
        'ALTER TABLE payments ADD INDEX idx_transaction_id (transaction_id);',
        'SELECT 1;'
    );
PREPARE s
FROM @stmt;
EXECUTE s;
DEALLOCATE PREPARE s;