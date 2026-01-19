# Database Structure - VaPhim

## ⚠️ Important Notes

### Table Names

- **Schema files show**: UPPERCASE (e.g., `NGUOIDUNG`, `QUOCGIA`) for clarity
- **Actual MySQL tables**: lowercase (e.g., `nguoidung`, `quocgia`) - MySQL automatically converts on Windows/Mac
- **Models use**: UPPERCASE in `tableName` property, MySQL handles conversion automatically

### Column Names

- All columns use **PascalCase Vietnamese without accents**
- Examples: `MaNguoiDung`, `HoTen`, `TenTheLoai`, `NgayTao`

## Current Tables (All Vietnamese)

✅ **All tables use Vietnamese names (lowercase in MySQL)**

| Schema Name    | Actual Table     | Description        | Records |
| -------------- | ---------------- | ------------------ | ------- |
| NGUOIDUNG      | `nguoidung`      | Users              | 5       |
| QUOCGIA        | `quocgia`        | Countries          | 15      |
| THELOAI        | `theloai`        | Genres             | 18      |
| DAODIEN        | `daodien`        | Directors          | 0       |
| DIENVIEN       | `dienvien`       | Actors             | 0       |
| PHIM           | `phim`           | Movies             | 17      |
| TAPPHIM        | `tapphim`        | Episodes           | 6       |
| GOIDICHVU      | `goidichvu`      | Subscription Plans | 5       |
| DANGKYGOI      | `dangkygoi`      | Subscriptions      | 4       |
| THANHTOAN      | `thanhtoan`      | Payments           | 4       |
| BINHLUAN       | `binhluan`       | Comments           | 6       |
| DANHMUC        | `danhmuc`        | Categories         | 8       |
| DANHGIA        | `danhgia`        | Ratings            | -       |
| YEUTHICH       | `yeuthich`       | Favorites          | -       |
| XEMSAU         | `xemsau`         | Watch Later        | -       |
| LICHSUXEM      | `lichsuxem`      | Watch History      | -       |
| NHATKIHOATDONG | `nhatkihoatdong` | Activity Logs      | -       |
| THONGBAO       | `thongbao`       | Notifications      | -       |

## ❌ Removed Tables

The following English-named tables have been **removed** (January 15, 2026):

- ❌ `actors` → Use `dienvien` instead
- ❌ `countries` → Use `quocgia` instead
- ❌ `directors` → Use `daodien` instead
- ❌ `genres` → Use `theloai` instead
- ❌ `phim_daodien` → Use proper associations
- ❌ `phim_dienvien` → Use proper associations
- ❌ `phim_quocgia` → Use proper associations
- ❌ `phim_theloai` → Use proper associations

## File Structure

```
database/
├── schema_final_english.sql     # Main schema (shows UPPERCASE, stores lowercase)
├── seed_data.sql               # Initial data
├── migrations/                 # Database migrations
│   ├── 20260115_remove_english_tables.sql
│   └── ...
└── README.md                   # This file
```

## Scripts

### Remove English Tables

```bash
node scripts/remove-english-tables.js
```

### Run Migrations

```bash
node database/run-migrations.js
```

## Models (Sequelize)

All models use UPPERCASE in `tableName` property:

```javascript
// Example: User.js
const User = sequelize.define(
  "User",
  {
    MaNguoiDung: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      field: "MaNguoiDung",
    },
    // ...
  },
  {
    tableName: "NGUOIDUNG", // MySQL will convert to lowercase
    timestamps: true,
  }
);
```

## Why Mixed Case?

1. **Schema clarity**: UPPERCASE makes documentation clear
2. **MySQL behavior**: Automatically converts to lowercase on Windows/Mac
3. **Linux compatibility**: Would need `lower_case_table_names=1` setting
4. **No impact**: Sequelize handles conversion transparently

## Verification

To verify table structure:

```sql
-- Show all tables
SHOW TABLES;

-- Show specific table structure
DESCRIBE nguoidung;
DESCRIBE dangkygoi;
DESCRIBE thanhtoan;
```

## Last Updated

- **Date**: January 15, 2026
- **Version**: 6.0
- **Changes**: Removed all English-named tables, clarified naming conventions
