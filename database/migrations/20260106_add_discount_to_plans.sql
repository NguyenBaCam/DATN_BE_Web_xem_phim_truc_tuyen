-- Migration: Add discount fields to GOIDICHVU table
-- Date: 2026-01-06
-- Description: Thêm cột GiaGoc (giá gốc) và PhanTramGiam (phần trăm giảm giá) vào bảng GOIDICHVU
ALTER TABLE GOIDICHVU
ADD COLUMN GiaGoc DECIMAL(10, 2) NULL COMMENT 'Giá gốc trước khi giảm giá';
ALTER TABLE GOIDICHVU
ADD COLUMN PhanTramGiam INT DEFAULT 0 COMMENT 'Phần trăm giảm giá (0-100)';
-- Update existing records: GiaGoc = GiaTien (nếu chưa có discount)
UPDATE GOIDICHVU
SET GiaGoc = GiaTien
WHERE GiaGoc IS NULL;