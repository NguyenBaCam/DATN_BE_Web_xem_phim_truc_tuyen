# VaPhim Database Migrations

## Tổng quan

File này chứa tất cả các migrations đã được áp dụng cho database VaPhim.

## Cấu trúc Database

### 1. ActivityLogs Table

**Mục đích**: Tracking hoạt động của admin và user cho auditing

**Columns chính**:

- `id` (INT, PK, AUTO_INCREMENT)
- `userId` (INT, FK → users.id)
- `action` (ENUM): LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, BAN, UNBAN, VIEW, EXPORT, v.v.
- `module` (ENUM): USERS, MOVIES, EPISODES, COMMENTS, SUBSCRIPTIONS, PLANS, PAYMENTS, v.v.
- `details` (JSON): Chi tiết hành động
- `metadata` (JSON): Metadata bổ sung (IP, userAgent, location)
- `url` (VARCHAR): URL khi hoạt động xảy ra
- `createdAt` (DATETIME)

**Indexes**:

- idx_userId
- idx_action
- idx_module
- idx_createdAt
- idx_userId_createdAt

### 2. Movies Table Updates

**Columns mới thêm**:

- `link_embed` (VARCHAR 1000): Embed link cho phim đơn lẻ
- `stream_url` (VARCHAR 1000): Direct stream URL
- `m3u8_url` (VARCHAR 1000): M3U8 streaming URL

**Use case**: Hỗ trợ streaming cho phim đơn lẻ (type='single')

### 3. Notifications Table Updates

**Columns mới thêm**:

- `description` (TEXT): Mô tả chi tiết thông báo
- `related_type` (ENUM): USER, MOVIE, SUBSCRIPTION, PAYMENT, COMMENT, EPISODE, REPORT, SYSTEM
- `related_id` (VARCHAR 255): ID của resource liên quan
- `icon` (VARCHAR 50): Icon name từ lucide-react
- `color` (VARCHAR 50): Màu hiển thị (red, orange, yellow, green, blue, purple, gray)
- `action_url` (VARCHAR 255): URL để navigate khi click
- `status` (ENUM): draft, scheduled, sent, failed
- `scheduled_at` (DATETIME): Thời gian schedule gửi
- `sent_at` (DATETIME): Thời gian đã gửi

**Type ENUM được update**:

- SYSTEM, USER_ACTION, CONTENT_UPDATE, SUBSCRIPTION, PAYMENT, SECURITY, ALERT, INFO

### 4. Comments Table Updates

**Columns mới thêm**:

- `status` (ENUM): pending, approved, rejected - Cho comment moderation
- `rating` (TINYINT): Đánh giá kèm bình luận (1-10)

**Use case**: Admin có thể duyệt/từ chối comment trước khi hiển thị

## Cách sử dụng

### Chạy toàn bộ migrations:

```bash
mysql -u root -p vaphim_db < complete_database_migration.sql
```

### Hoặc từ MySQL client:

```sql
USE vaphim_db;
SOURCE complete_database_migration.sql;
```

### Với PowerShell:

```powershell
Get-Content "complete_database_migration.sql" | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p123456 vaphim_db
```

## Migrations đã áp dụng

1. ✅ `create_activity_logs_table.sql` - Tạo bảng ActivityLogs
2. ✅ `add_streaming_fields_to_movies.sql` - Thêm streaming fields vào movies
3. ✅ `update_notifications_table.sql` - Update notifications với extended fields
4. ✅ `add_notification_status_fields.sql` - Thêm status tracking cho notifications
5. ✅ `add_status_rating_to_comments.sql` - Thêm moderation cho comments

## Lưu ý

- Tất cả migrations sử dụng prepared statements với `IF NOT EXISTS` logic
- Safe để chạy nhiều lần (idempotent)
- Không làm mất dữ liệu hiện có
- Auto-backup khuyến nghị trước khi chạy:
  ```bash
  mysqldump -u root -p vaphim_db > backup_$(date +%Y%m%d).sql
  ```

## Rollback (Nếu cần)

Để rollback các thay đổi:

```sql
-- Rollback ActivityLogs
DROP TABLE IF EXISTS ActivityLogs;

-- Rollback movies streaming fields
ALTER TABLE movies
  DROP COLUMN IF EXISTS link_embed,
  DROP COLUMN IF EXISTS stream_url,
  DROP COLUMN IF EXISTS m3u8_url;

-- Rollback notifications extended fields
ALTER TABLE notifications
  DROP COLUMN IF EXISTS description,
  DROP COLUMN IF EXISTS related_type,
  DROP COLUMN IF EXISTS related_id,
  DROP COLUMN IF EXISTS icon,
  DROP COLUMN IF EXISTS color,
  DROP COLUMN IF EXISTS action_url,
  DROP COLUMN IF EXISTS status,
  DROP COLUMN IF EXISTS scheduled_at,
  DROP COLUMN IF EXISTS sent_at;

-- Rollback comments moderation fields
ALTER TABLE comments
  DROP COLUMN IF EXISTS status,
  DROP COLUMN IF EXISTS rating;
```

## Changelog

### 2025-12-30

- Initial comprehensive migration file created
- Combined all individual migrations into single file
- Added verification queries
- Added detailed documentation

## Contact

Nếu có vấn đề với migrations, kiểm tra:

1. MySQL version >= 8.0
2. User có đủ quyền ALTER TABLE
3. Database encoding: utf8mb4
4. Check error logs: `SHOW WARNINGS;`
