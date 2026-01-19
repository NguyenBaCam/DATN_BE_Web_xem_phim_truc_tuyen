/**
 * Remove English-named tables from database
 * Run: node scripts/remove-english-tables.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function removeEnglishTables() {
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
    
    // Read migration file
    const migrationPath = path.join(__dirname, '../database/migrations/20260115_remove_english_tables.sql');
    const sql = await fs.readFile(migrationPath, 'utf8');
    
    console.log('\n📋 Checking for English-named tables...');
    
    // Get list of tables before
    const [tablesBefore] = await connection.query('SHOW TABLES');
    const tableNamesBefore = tablesBefore.map(row => Object.values(row)[0]);
    
    console.log('\n📊 Tables before cleanup:');
    tableNamesBefore.forEach(table => {
      const isEnglish = ['actors', 'countries', 'directors', 'genres'].includes(table);
      const isJunction = ['phim_daodien', 'phim_dienvien', 'phim_quocgia', 'phim_theloai'].includes(table);
      if (isEnglish) {
        console.log(`  ❌ ${table} (will be removed)`);
      } else if (isJunction) {
        console.log(`  🔗 ${table} (junction - keep)`);
      } else {
        console.log(`  ✓ ${table}`);
      }
    });
    
    // Execute migration
    console.log('\n🗑️  Removing English-named tables...');
    await connection.query(sql);
    
    // Get list of tables after
    const [tablesAfter] = await connection.query('SHOW TABLES');
    const tableNamesAfter = tablesAfter.map(row => Object.values(row)[0]);
    
    console.log('\n✅ Cleanup completed!');
    console.log('\n📊 Remaining tables:');
    tableNamesAfter.forEach(table => {
      console.log(`  ✓ ${table}`);
    });
    
    // Verify Vietnamese tables exist
    console.log('\n🔍 Verifying Vietnamese tables...');
    const requiredTables = [
      'nguoidung',
      'quocgia',
      'theloai',
      'daodien',
      'dienvien',
      'phim',
      'tapphim',
      'goidichvu',
      'dangkygoi',
      'thanhtoan',
      'binhluan',
      'danhmuc'
    ];
    
    let allTablesExist = true;
    for (const table of requiredTables) {
      if (tableNamesAfter.includes(table)) {
        const [[{ count }]] = await connection.query(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(`  ✓ ${table} (${count} records)`);
      } else {
        console.log(`  ❌ ${table} (MISSING)`);
        allTablesExist = false;
      }
    }
    
    if (allTablesExist) {
      console.log('\n✅ All Vietnamese tables exist and are ready to use!');
    } else {
      console.log('\n⚠️  Some Vietnamese tables are missing. Run schema migration first.');
    }
    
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
removeEnglishTables();
