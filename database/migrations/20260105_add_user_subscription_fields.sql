-- Add subscription tracking fields to users table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS subscription_status ENUM('free', 'basic', 'premium') NOT NULL DEFAULT 'free'
AFTER is_active,
    ADD COLUMN IF NOT EXISTS subscription_end_date DATETIME NULL
AFTER subscription_status,
    ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT false
AFTER subscription_end_date;