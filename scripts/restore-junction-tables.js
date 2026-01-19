/**
 * Restore junction tables that were accidentally deleted
 * Run: node scripts/restore-junction-tables.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function restoreJunctionTables() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'vaphim_db',
      multipleStatements: true
    });
    
    console.log('✅ Connected to database');
    
    // Check current tables
    const [tablesBefore] = await connection.query('SHOW TABLES');
    const tableNamesBefore = tablesBefore.map(row => Object.values(row)[0]);
    
    console.log('\n📋 Current tables:');
    tableNamesBefore.forEach(table => console.log(`  ✓ ${table}`));
    
    // Check if junction tables exist
    const junctionTables = ['phim_theloai', 'phim_quocgia', 'phim_dienvien', 'phim_daodien'];
    const missingTables = junctionTables.filter(table => !tableNamesBefore.includes(table));
    
    if (missingTables.length === 0) {
      console.log('\n✅ All junction tables already exist!');
      return;
    }
    
    console.log('\n⚠️  Missing junction tables:');
    missingTables.forEach(table => console.log(`  ❌ ${table}`));
    
    console.log('\n🔧 Creating junction tables...');
    
    // Create PHIM_THELOAI
    if (missingTables.includes('phim_theloai')) {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS PHIM_THELOAI (
          MaPhim INT NOT NULL COMMENT 'Movie ID',
          MaTheLoai INT NOT NULL COMMENT 'Genre ID',
          PRIMARY KEY (MaPhim, MaTheLoai),
          FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
          FOREIGN KEY (MaTheLoai) REFERENCES THELOAI(MaTheLoai) ON DELETE CASCADE
        ) ENGINE = InnoDB COMMENT = 'Movie-Genre junction table (many-to-many)'
      `);
      console.log('  ✅ Created PHIM_THELOAI');
    }
    
    // Create PHIM_QUOCGIA
    if (missingTables.includes('phim_quocgia')) {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS PHIM_QUOCGIA (
          MaPhim INT NOT NULL COMMENT 'Movie ID',
          MaQuocGia INT NOT NULL COMMENT 'Country ID',
          PRIMARY KEY (MaPhim, MaQuocGia),
          FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
          FOREIGN KEY (MaQuocGia) REFERENCES QUOCGIA(MaQuocGia) ON DELETE CASCADE
        ) ENGINE = InnoDB COMMENT = 'Movie-Country junction table (many-to-many)'
      `);
      console.log('  ✅ Created PHIM_QUOCGIA');
    }
    
    // Create PHIM_DIENVIEN
    if (missingTables.includes('phim_dienvien')) {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS PHIM_DIENVIEN (
          MaPhim INT NOT NULL COMMENT 'Movie ID',
          MaDienVien INT NOT NULL COMMENT 'Actor ID',
          VaiTro VARCHAR(255) COMMENT 'Character/Role name',
          ThuTu INT DEFAULT 0 COMMENT 'Display order',
          PRIMARY KEY (MaPhim, MaDienVien),
          FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
          FOREIGN KEY (MaDienVien) REFERENCES DIENVIEN(MaDienVien) ON DELETE CASCADE,
          INDEX idx_ThuTu (ThuTu)
        ) ENGINE = InnoDB COMMENT = 'Movie-Actor junction table (many-to-many)'
      `);
      console.log('  ✅ Created PHIM_DIENVIEN');
    }
    
    // Create PHIM_DAODIEN
    if (missingTables.includes('phim_daodien')) {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS PHIM_DAODIEN (
          MaPhim INT NOT NULL COMMENT 'Movie ID',
          MaDaoDien INT NOT NULL COMMENT 'Director ID',
          PRIMARY KEY (MaPhim, MaDaoDien),
          FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim) ON DELETE CASCADE,
          FOREIGN KEY (MaDaoDien) REFERENCES DAODIEN(MaDaoDien) ON DELETE CASCADE
        ) ENGINE = InnoDB COMMENT = 'Movie-Director junction table (many-to-many)'
      `);
      console.log('  ✅ Created PHIM_DAODIEN');
    }
    
    // Verify
    const [tablesAfter] = await connection.query('SHOW TABLES');
    const tableNamesAfter = tablesAfter.map(row => Object.values(row)[0]);
    
    console.log('\n✅ Junction tables restored successfully!');
    console.log('\n📊 Current tables:');
    tableNamesAfter.forEach(table => {
      const isJunction = junctionTables.includes(table);
      console.log(isJunction ? `  🔗 ${table} (junction)` : `  ✓ ${table}`);
    });
    
    console.log('\n✅ All junction tables are ready!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n👋 Database connection closed');
    }
  }
}

// Run
restoreJunctionTables();
