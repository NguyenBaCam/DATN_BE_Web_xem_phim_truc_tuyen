-- ==========================================================================================================
-- VAPHIM DATABASE SCHEMA - FINAL VERSION
-- ⚠️  IMPORTANT: MySQL stores table names in LOWERCASE on Windows/Mac
-- Schema shows UPPERCASE for clarity, but actual tables are: nguoidung, quocgia, theloai, etc.
-- All column names: PascalCase Vietnamese without accents (e.g., MaNguoiDung, HoTen)
-- Fully compliant with 3NF: Removed transitive dependencies and redundant data
-- Version: 6.0 - Updated: January 15, 2026
-- Note: English-named tables (actors, countries, directors, genres) have been removed
-- ==========================================================================================================
-- ==================== DROP AND CREATE DATABASE ====================
DROP DATABASE IF EXISTS vaphim_db;
CREATE DATABASE vaphim_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vaphim_db;
-- ==================== 1. USERS TABLE (nguoidung) ====================
-- Actual table name: nguoidung (lowercase)
CREATE TABLE NGUOIDUNG (
    MaNguoiDung INT PRIMARY KEY AUTO_INCREMENT COMMENT 'User ID',
    Email VARCHAR(255) UNIQUE NOT NULL COMMENT 'Email address',
    MatKhau VARCHAR(255) NOT NULL COMMENT 'Hashed password',
    HoTen VARCHAR(255) COMMENT 'Full name',
    AnhDaiDien VARCHAR(500) COMMENT 'Avatar URL',
    SoDienThoai VARCHAR(20) COMMENT 'Phone number',
    VaiTro ENUM('admin', 'user') DEFAULT 'user' COMMENT 'User role',
    TrangThaiHoatDong BOOLEAN DEFAULT true COMMENT 'Account active status',
    TrangThaiDangKy ENUM('free', 'basic', 'premium') DEFAULT 'free' COMMENT 'Subscription status',
    NgayKetThucDangKy DATETIME COMMENT 'Subscription end date',
    MaGoiDichVu INT COMMENT 'Current plan ID',
    NgayBatDauDangKy DATETIME COMMENT 'Subscription start date',
    EmailDaXacThuc BOOLEAN DEFAULT false COMMENT 'Email verified',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_Email (Email),
    INDEX idx_VaiTro (VaiTro),
    INDEX idx_TrangThaiDangKy (TrangThaiDangKy)
) ENGINE = InnoDB COMMENT = 'User management table';
-- ==================== 2. COUNTRIES TABLE (QUOCGIA) ====================
CREATE TABLE QUOCGIA (
    MaQuocGia INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Country ID',
    MaISO VARCHAR(10) UNIQUE NOT NULL COMMENT 'ISO 3166-1 alpha-2 code',
    TenQuocGia VARCHAR(100) NOT NULL COMMENT 'Country name (Vietnamese)',
    TenTiengAnh VARCHAR(100) COMMENT 'Country name (English)',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    INDEX idx_MaISO (MaISO)
) ENGINE = InnoDB COMMENT = 'Countries master data';
-- ==================== 3. GENRES TABLE (THELOAI) ====================
CREATE TABLE THELOAI (
    MaTheLoai INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Genre ID',
    TenTheLoai VARCHAR(100) NOT NULL COMMENT 'Genre name',
    Slug VARCHAR(100) UNIQUE NOT NULL COMMENT 'URL-friendly slug',
    MoTa TEXT COMMENT 'Description',
    MaTMDB INT COMMENT 'TMDB genre ID',
    TrangThaiHoatDong BOOLEAN DEFAULT true COMMENT 'Active status',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_Slug (Slug),
    INDEX idx_TrangThaiHoatDong (TrangThaiHoatDong)
) ENGINE = InnoDB COMMENT = 'Movie genres classification';
-- ==================== 4. ACTORS TABLE (DIENVIEN) ====================
CREATE TABLE DIENVIEN (
    MaDienVien INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Actor ID',
    HoTen VARCHAR(255) NOT NULL COMMENT 'Full name',
    Slug VARCHAR(255) COMMENT 'URL-friendly slug',
    AnhDaiDien VARCHAR(500) COMMENT 'Profile image URL',
    MaQuocGia INT COMMENT 'Country ID',
    TieuSu TEXT COMMENT 'Biography',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_Slug (Slug),
    FOREIGN KEY (MaQuocGia) REFERENCES QUOCGIA(MaQuocGia) ON DELETE
    SET NULL
) ENGINE = InnoDB COMMENT = 'Actors list';
-- ==================== 5. DIRECTORS TABLE (DAODIEN) ====================
CREATE TABLE DAODIEN (
    MaDaoDien INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Director ID',
    HoTen VARCHAR(255) NOT NULL COMMENT 'Full name',
    Slug VARCHAR(255) COMMENT 'URL-friendly slug',
    AnhDaiDien VARCHAR(500) COMMENT 'Profile image URL',
    MaQuocGia INT COMMENT 'Country ID',
    TieuSu TEXT COMMENT 'Biography',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_Slug (Slug),
    FOREIGN KEY (MaQuocGia) REFERENCES QUOCGIA(MaQuocGia) ON DELETE
    SET NULL
) ENGINE = InnoDB COMMENT = 'Directors list';
-- ==================== 6. CATEGORIES TABLE (DANHMUC) ====================
CREATE TABLE DANHMUC (
    MaDanhMuc INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Category ID',
    TenDanhMuc VARCHAR(100) NOT NULL COMMENT 'Category name',
    Slug VARCHAR(100) UNIQUE NOT NULL COMMENT 'URL-friendly slug',
    MoTa TEXT COMMENT 'Description',
    TrangThaiHoatDong BOOLEAN DEFAULT true COMMENT 'Active status',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_Slug (Slug),
    INDEX idx_TrangThaiHoatDong (TrangThaiHoatDong)
) ENGINE = InnoDB COMMENT = 'Movie categories (movies, series, TV shows...)';
-- ==================== 7. MOVIES TABLE (PHIM) ====================
CREATE TABLE PHIM (
    MaPhim INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Movie ID',
    MaTMDB VARCHAR(50) UNIQUE COMMENT 'TMDB ID',
    TieuDe VARCHAR(255) NOT NULL COMMENT 'Title',
    TieuDeGoc VARCHAR(255) COMMENT 'Original title',
    Slug VARCHAR(255) UNIQUE NOT NULL COMMENT 'URL-friendly slug',
    TomTat TEXT COMMENT 'Overview/Summary',
    DuongDanPoster VARCHAR(500) COMMENT 'Poster image path',
    DuongDanBackdrop VARCHAR(500) COMMENT 'Backdrop image path',
    DuongDanTrailer VARCHAR(500) COMMENT 'Trailer URL',
    NgayPhatHanh DATE COMMENT 'Release date',
    ThoiLuong INT COMMENT 'Runtime in minutes',
    DiemDanhGia DECIMAL(3, 1) DEFAULT 0.0 COMMENT 'Average rating',
    SoLuotDanhGia INT DEFAULT 0 COMMENT 'Number of ratings',
    DoPhoBien DECIMAL(10, 2) DEFAULT 0.0 COMMENT 'Popularity score',
    SoLuotXem INT DEFAULT 0 COMMENT 'View count',
    LoaiPhim ENUM('single', 'series') DEFAULT 'single' COMMENT 'Movie type',
    TrangThai VARCHAR(50) COMMENT 'Status',
    NgonNgu VARCHAR(10) COMMENT 'Language code',
    TrangThaiHoatDong BOOLEAN DEFAULT true COMMENT 'Active status',
    LinkEmbed TEXT COMMENT 'Embed link for single movies',
    LinkM3U8 TEXT COMMENT 'M3U8 stream URL',
    ChatLuong VARCHAR(50) COMMENT 'Quality',
    TenServer VARCHAR(100) COMMENT 'Server name',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_Slug (Slug),
    INDEX idx_MaTMDB (MaTMDB),
    INDEX idx_LoaiPhim (LoaiPhim),
    INDEX idx_TrangThaiHoatDong (TrangThaiHoatDong),
    INDEX idx_NgayPhatHanh (NgayPhatHanh),
    INDEX idx_DiemDanhGia (DiemDanhGia),
    INDEX idx_DoPhoBien (DoPhoBien)
) ENGINE = InnoDB COMMENT = 'Movies information table';
-- ==================== 8. EPISODES TABLE (TAPPHIM) ====================
CREATE TABLE TAPPHIM (
    MaTapPhim INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Episode ID',
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    SoTapPhim INT NOT NULL COMMENT 'Episode number',
    SoMua INT DEFAULT 1 COMMENT 'Season number',
    TieuDe VARCHAR(255) COMMENT 'Episode title',
    TomTat TEXT COMMENT 'Episode overview',
    LinkEmbed TEXT COMMENT 'Embed link',
    LinkM3U8 TEXT COMMENT 'M3U8 stream URL',
    ThoiLuong INT COMMENT 'Runtime in minutes',
    NgayPhatSong DATE COMMENT 'Air date',
    DuongDanAnh VARCHAR(500) COMMENT 'Still image path',
    TrangThaiHoatDong BOOLEAN DEFAULT true COMMENT 'Active status',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    INDEX idx_MaPhim (MaPhim),
    INDEX idx_SoMua_SoTapPhim (SoMua, SoTapPhim),
    UNIQUE KEY unique_episode (MaPhim, SoMua, SoTapPhim)
) ENGINE = InnoDB COMMENT = 'Episodes management for series';
-- ==================== 9. MOVIE-GENRE JUNCTION (PHIM_THELOAI) ====================
CREATE TABLE PHIM_THELOAI (
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaTheLoai INT NOT NULL COMMENT 'Genre ID',
    PRIMARY KEY (MaPhim, MaTheLoai),
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaTheLoai) REFERENCES THELOAI(MaTheLoai) ON DELETE CASCADE
) ENGINE = InnoDB COMMENT = 'Movie-Genre junction table (many-to-many)';
-- ==================== 10. MOVIE-COUNTRY JUNCTION (PHIM_QUOCGIA) ====================
CREATE TABLE PHIM_QUOCGIA (
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaQuocGia INT NOT NULL COMMENT 'Country ID',
    PRIMARY KEY (MaPhim, MaQuocGia),
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaQuocGia) REFERENCES QUOCGIA(MaQuocGia) ON DELETE CASCADE
) ENGINE = InnoDB COMMENT = 'Movie-Country junction table (many-to-many)';
-- ==================== 11. MOVIE-ACTOR JUNCTION (PHIM_DIENVIEN) ====================
CREATE TABLE PHIM_DIENVIEN (
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaDienVien INT NOT NULL COMMENT 'Actor ID',
    VaiTro VARCHAR(255) COMMENT 'Character/Role name',
    ThuTu INT DEFAULT 0 COMMENT 'Display order',
    PRIMARY KEY (MaPhim, MaDienVien),
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaDienVien) REFERENCES DIENVIEN(MaDienVien) ON DELETE CASCADE,
    INDEX idx_ThuTu (ThuTu)
) ENGINE = InnoDB COMMENT = 'Movie-Actor junction table (many-to-many)';
-- ==================== 12. MOVIE-DIRECTOR JUNCTION (PHIM_DAODIEN) ====================
CREATE TABLE PHIM_DAODIEN (
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaDaoDien INT NOT NULL COMMENT 'Director ID',
    PRIMARY KEY (MaPhim, MaDaoDien),
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaDaoDien) REFERENCES DAODIEN(MaDaoDien) ON DELETE CASCADE
) ENGINE = InnoDB COMMENT = 'Movie-Director junction table (many-to-many)';
-- ==================== 13. COMMENTS TABLE (BINHLUAN) ====================
CREATE TABLE BINHLUAN (
    MaBinhLuan INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Comment ID',
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    MaBinhLuanCha INT COMMENT 'Parent comment ID for replies',
    NoiDung TEXT NOT NULL COMMENT 'Comment content',
    DiemDanhGia DECIMAL(2, 1) COMMENT 'Rating score 1-10',
    DaChinhSua BOOLEAN DEFAULT false COMMENT 'Is edited',
    TrangThai ENUM('active', 'hidden', 'deleted') DEFAULT 'active' COMMENT 'Status',
    SoLuotThich INT DEFAULT 0 COMMENT 'Like count',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    FOREIGN KEY (MaBinhLuanCha) REFERENCES BINHLUAN(MaBinhLuan) ON DELETE CASCADE,
    INDEX idx_MaPhim (MaPhim),
    INDEX idx_MaNguoiDung (MaNguoiDung),
    INDEX idx_MaBinhLuanCha (MaBinhLuanCha),
    INDEX idx_TrangThai (TrangThai),
    INDEX idx_NgayTao (NgayTao)
) ENGINE = InnoDB COMMENT = 'Comments and reviews table';
-- ==================== 14. RATINGS TABLE (DANHGIA) ====================
CREATE TABLE DANHGIA (
    MaDanhGia INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Rating ID',
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    DiemDanhGia DECIMAL(2, 1) NOT NULL COMMENT 'Rating score 1-10',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    UNIQUE KEY unique_rating (MaPhim, MaNguoiDung),
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    INDEX idx_MaPhim (MaPhim),
    INDEX idx_MaNguoiDung (MaNguoiDung)
) ENGINE = InnoDB COMMENT = 'User movie ratings table';
-- ==================== 15. WATCH HISTORY TABLE (LICHSUXEM) ====================
CREATE TABLE LICHSUXEM (
    MaLichSu INT PRIMARY KEY AUTO_INCREMENT COMMENT 'History ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    MaTapPhim INT COMMENT 'Episode ID (for series)',
    ThoiGianDaXem INT DEFAULT 0 COMMENT 'Watched time in seconds',
    TongThoiLuong INT DEFAULT 0 COMMENT 'Total duration in seconds',
    PhanTramTienDo DECIMAL(5, 2) DEFAULT 0.00 COMMENT 'Progress percentage',
    LanXemCuoi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last watched at',
    DaXemXong BOOLEAN DEFAULT false COMMENT 'Is completed',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    UNIQUE KEY unique_watch (MaNguoiDung, MaPhim, MaTapPhim),
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    FOREIGN KEY (MaTapPhim) REFERENCES TAPPHIM(MaTapPhim) ON DELETE CASCADE,
    INDEX idx_MaNguoiDung (MaNguoiDung),
    INDEX idx_MaPhim (MaPhim),
    INDEX idx_LanXemCuoi (LanXemCuoi),
    INDEX idx_DaXemXong (DaXemXong)
) ENGINE = InnoDB COMMENT = 'User watch history tracking';
-- ==================== 16. FAVORITES TABLE (YEUTHICH) ====================
CREATE TABLE YEUTHICH (
    MaYeuThich INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Favorite ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    UNIQUE KEY unique_favorite (MaNguoiDung, MaPhim),
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    INDEX idx_MaNguoiDung (MaNguoiDung),
    INDEX idx_MaPhim (MaPhim),
    INDEX idx_NgayTao (NgayTao)
) ENGINE = InnoDB COMMENT = 'User favorite movies list';
-- ==================== 17. WATCH LATER TABLE (XEMSAU) ====================
CREATE TABLE XEMSAU (
    MaXemSau INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Watch later ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    MaPhim INT NOT NULL COMMENT 'Movie ID',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    UNIQUE KEY unique_watch_later (MaNguoiDung, MaPhim),
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
    INDEX idx_MaNguoiDung (MaNguoiDung),
    INDEX idx_MaPhim (MaPhim),
    INDEX idx_NgayTao (NgayTao)
) ENGINE = InnoDB COMMENT = 'User watch later list';
-- ==================== 18. SUBSCRIPTION PLANS TABLE (GOIDICHVU) ====================
CREATE TABLE GOIDICHVU (
    MaGoiDichVu INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Plan ID',
    LoaiGoi VARCHAR(50) NOT NULL UNIQUE COMMENT 'Plan type (basic, premium...)',
    TenGoi VARCHAR(100) NOT NULL COMMENT 'Plan name',
    MoTa TEXT COMMENT 'Description',
    GiaTien DECIMAL(10, 2) NOT NULL COMMENT 'Price',
    ThoiHan INT NOT NULL COMMENT 'Duration in days',
    TinhNang JSON COMMENT 'Features list in JSON',
    TrangThaiHoatDong BOOLEAN DEFAULT true COMMENT 'Active status',
    ThuTuHienThi INT DEFAULT 0 COMMENT 'Display order',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    INDEX idx_LoaiGoi (LoaiGoi),
    INDEX idx_TrangThaiHoatDong (TrangThaiHoatDong),
    INDEX idx_ThuTuHienThi (ThuTuHienThi)
) ENGINE = InnoDB COMMENT = 'Subscription plans management';
-- ==================== 19. USER SUBSCRIPTIONS TABLE (DANGKYGOI) ====================
CREATE TABLE DANGKYGOI (
    MaDangKy INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Subscription ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    MaGoiDichVu INT NOT NULL COMMENT 'Plan ID',
    LoaiGoi VARCHAR(50) NOT NULL COMMENT 'Plan type',
    NgayBatDau DATETIME NOT NULL COMMENT 'Start date',
    NgayKetThuc DATETIME NOT NULL COMMENT 'End date',
    TrangThai ENUM('active', 'expired', 'cancelled') DEFAULT 'active' COMMENT 'Status',
    TuDongGiaHan BOOLEAN DEFAULT false COMMENT 'Auto-renew',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    FOREIGN KEY (MaGoiDichVu) REFERENCES GOIDICHVU(MaGoiDichVu) ON DELETE RESTRICT,
    INDEX idx_MaNguoiDung (MaNguoiDung),
    INDEX idx_TrangThai (TrangThai),
    INDEX idx_NgayKetThuc (NgayKetThuc)
) ENGINE = InnoDB COMMENT = 'User subscriptions tracking';
-- ==================== 20. PAYMENTS TABLE (THANHTOAN) ====================
CREATE TABLE THANHTOAN (
    MaThanhToan INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Payment ID',
    MaNguoiDung INT NOT NULL COMMENT 'User ID',
    MaDangKy INT COMMENT 'Subscription ID',
    MaGiaoDich VARCHAR(255) UNIQUE NOT NULL COMMENT 'Transaction ID',
    TenGoiDichVu VARCHAR(100) COMMENT 'Plan name',
    LoaiGoi VARCHAR(50) COMMENT 'Plan type',
    SoTien DECIMAL(10, 2) NOT NULL COMMENT 'Amount',
    DonViTien VARCHAR(10) DEFAULT 'VND' COMMENT 'Currency',
    PhuongThucThanhToan VARCHAR(50) NOT NULL COMMENT 'Payment method',
    TrangThai ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending' COMMENT 'Status',
    NgayThanhToan DATETIME COMMENT 'Payment date',
    TraLoiCongThanhToan TEXT COMMENT 'Gateway response',
    DiaChiIP VARCHAR(45) COMMENT 'IP address',
    ThongTinTrinh TEXT COMMENT 'User agent',
    SoTienHoanTra DECIMAL(10, 2) COMMENT 'Refund amount',
    LyDoHoanTra TEXT COMMENT 'Refund reason',
    NgayHoanTra DATETIME COMMENT 'Refund date',
    GhiChu TEXT COMMENT 'Notes',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    FOREIGN KEY (MaDangKy) REFERENCES DANGKYGOI(MaDangKy) ON DELETE
    SET NULL,
        INDEX idx_MaNguoiDung (MaNguoiDung),
        INDEX idx_MaGiaoDich (MaGiaoDich),
        INDEX idx_TrangThai (TrangThai),
        INDEX idx_NgayThanhToan (NgayThanhToan)
) ENGINE = InnoDB COMMENT = 'Payment transactions management';
-- ==================== 21. NOTIFICATIONS TABLE (THONGBAO) ====================
CREATE TABLE THONGBAO (
    MaThongBao INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Notification ID',
    MaNguoiDung INT COMMENT 'User ID',
    TieuDe VARCHAR(255) NOT NULL COMMENT 'Title',
    NoiDung TEXT NOT NULL COMMENT 'Content',
    MoTa TEXT COMMENT 'Description',
    LoaiThongBao ENUM(
        'system',
        'payment',
        'subscription',
        'movie',
        'comment',
        'promotion'
    ) DEFAULT 'system' COMMENT 'Type',
    TrangThai ENUM('draft', 'scheduled', 'sent') DEFAULT 'draft' COMMENT 'Status',
    ThoiGianHenGui DATETIME COMMENT 'Scheduled time',
    ThoiGianGui DATETIME COMMENT 'Sent time',
    DuLieuBoSung JSON COMMENT 'Additional metadata',
    DaDoc BOOLEAN DEFAULT false COMMENT 'Is read',
    NgayDoc DATETIME COMMENT 'Read at',
    DoUuTien ENUM('low', 'normal', 'high') DEFAULT 'normal' COMMENT 'Priority',
    LoaiLienQuan VARCHAR(50) COMMENT 'Related entity type',
    MaLienQuan INT COMMENT 'Related entity ID',
    BieuTuong VARCHAR(50) COMMENT 'Icon',
    Mau VARCHAR(50) COMMENT 'Color',
    DuongDanHanhDong VARCHAR(500) COMMENT 'Action URL',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    NgayCapNhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated at',
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE CASCADE,
    INDEX idx_MaNguoiDung (MaNguoiDung),
    INDEX idx_LoaiThongBao (LoaiThongBao),
    INDEX idx_TrangThai (TrangThai),
    INDEX idx_DaDoc (DaDoc),
    INDEX idx_NgayTao (NgayTao)
) ENGINE = InnoDB COMMENT = 'User notifications management';
-- ==================== 22. ACTIVITY LOG TABLE (NHATKIHOATDONG) ====================
CREATE TABLE NHATKIHOATDONG (
    MaNhatKi INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Log ID',
    MaNguoiDung INT COMMENT 'User ID',
    HanhDong VARCHAR(100) NOT NULL COMMENT 'Action',
    LoaiDoiTuong VARCHAR(50) COMMENT 'Entity type',
    MaDoiTuong INT COMMENT 'Entity ID',
    MoTa TEXT COMMENT 'Description',
    DiaChiIP VARCHAR(45) COMMENT 'IP address',
    ThongTinTrinh TEXT COMMENT 'User agent',
    DuLieuBoSung JSON COMMENT 'Additional data',
    NgayTao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created at',
    FOREIGN KEY (MaNguoiDung) REFERENCES NGUOIDUNG(MaNguoiDung) ON DELETE
    SET NULL,
        INDEX idx_MaNguoiDung (MaNguoiDung),
        INDEX idx_HanhDong (HanhDong),
        INDEX idx_LoaiDoiTuong (LoaiDoiTuong),
        INDEX idx_NgayTao (NgayTao)
) ENGINE = InnoDB COMMENT = 'System activity log';
-- ==========================================================================================================
-- END OF SCHEMA
-- All tables created with proper constraints and indexes
-- ==========================================================================================================