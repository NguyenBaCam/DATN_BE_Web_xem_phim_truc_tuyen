-- ==========================================================================================================
-- MIGRATION: Add Episode and Season Count Fields Back to PHIM Table
-- Purpose: Restore number_of_episodes and number_of_seasons fields that were removed in schema normalization
-- These fields are needed to store total episode/season counts from TMDB for series
-- Run on: vaphim_db
-- Date: 2026-01-15
-- ==========================================================================================================
USE vaphim_db;
-- Add TongSoTap (Total number of episodes) field
ALTER TABLE PHIM
ADD COLUMN IF NOT EXISTS TongSoTap INT DEFAULT 0 COMMENT 'Total number of episodes for series'
AFTER LoaiPhim;
-- Add TongSoMua (Total number of seasons) field
ALTER TABLE PHIM
ADD COLUMN IF NOT EXISTS TongSoMua INT DEFAULT 0 COMMENT 'Total number of seasons for series'
AFTER TongSoTap;
-- Add index for better query performance
ALTER TABLE PHIM
ADD INDEX IF NOT EXISTS idx_TongSoTap (TongSoTap);
ALTER TABLE PHIM
ADD INDEX IF NOT EXISTS idx_TongSoMua (TongSoMua);
SELECT 'Migration completed: Added TongSoTap and TongSoMua fields to PHIM table' AS status;