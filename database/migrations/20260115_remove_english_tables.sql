-- ==========================================================================================================
-- MIGRATION: Remove English-named tables
-- Created: January 15, 2026
-- Description: Drop ONLY English-named tables (actors, countries, directors, genres)
-- DO NOT remove junction tables (phim_daodien, phim_dienvien, phim_quocgia, phim_theloai)
-- ==========================================================================================================
USE vaphim_db;
-- Drop only English-named tables if they exist
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS actors;
DROP TABLE IF EXISTS countries;
DROP TABLE IF EXISTS directors;
DROP TABLE IF EXISTS genres;
-- DO NOT DROP junction tables - they are Vietnamese and needed!
-- phim_daodien, phim_dienvien, phim_quocgia, phim_theloai are REQUIRED
SET FOREIGN_KEY_CHECKS = 1;
-- Show confirmation
SELECT 'English tables removed (junction tables preserved)' AS status;