-- Adds missing payment columns to match Sequelize model
ALTER TABLE payments
ADD COLUMN IF NOT EXISTS plan_name VARCHAR(255)
AFTER subscription_id,
    ADD COLUMN IF NOT EXISTS plan_type VARCHAR(50)
AFTER plan_name,
    ADD COLUMN IF NOT EXISTS original_amount DECIMAL(10, 2)
AFTER plan_type,
    ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0
AFTER original_amount,
    ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(100) NULL
AFTER discount_amount,
    ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45) NULL
AFTER coupon_code,
    ADD COLUMN IF NOT EXISTS user_agent TEXT NULL
AFTER ip_address,
    ADD COLUMN IF NOT EXISTS note TEXT NULL
AFTER user_agent,
    ADD COLUMN IF NOT EXISTS refund_reason TEXT NULL
AFTER note,
    ADD COLUMN IF NOT EXISTS refund_date DATETIME NULL
AFTER refund_reason;
-- Align status and payment method enums
ALTER TABLE payments
MODIFY COLUMN status ENUM(
        'pending',
        'processing',
        'completed',
        'failed',
        'refunded',
        'cancelled'
    ) DEFAULT 'pending',
    MODIFY COLUMN payment_method ENUM(
        'vnpay',
        'momo',
        'zalopay',
        'bank_transfer',
        'credit_card'
    ) NOT NULL;
-- Keep existing indexes intact; add index for transaction_id if missing
ALTER TABLE payments
ADD INDEX IF NOT EXISTS idx_transaction_id (transaction_id);