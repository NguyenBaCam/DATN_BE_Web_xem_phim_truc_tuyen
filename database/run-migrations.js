/**
 * Migration Runner Script
 * Chạy các SQL migration files để chuẩn hóa database
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'vaphim_db',
  multipleStatements: true
};

const migrations = [
  {
    name: 'Add Payment Columns',
    file: '20260105_add_payment_columns.sql',
    description: 'Thêm các cột payment tracking cho bảng payments'
  },
  {
    name: 'Add User Subscription Fields',
    file: '20260105_add_user_subscription_fields.sql',
    description: 'Thêm các trường subscription cho bảng users'
  },
  {
    name: 'Add Discount to Plans',
    file: '20260106_add_discount_to_plans.sql',
    description: 'Thêm trường discount vào bảng plans'
  },
  {
    name: 'Fix Payments Columns (MySQL 5.7)',
    file: '20260106_fix_payments_columns_mysql57.sql',
    description: 'Fix các cột payments cho MySQL 5.7'
  },
  {
    name: 'Add Created/Updated Timestamps',
    file: '20260107_add_created_updated_timestamps.sql',
    description: 'Thêm timestamps cho movies và episodes'
  },
  {
    name: 'Add Notification Extended Fields',
    file: '20260108_add_notification_extended_fields.sql',
    description: 'Thêm các trường mở rộng cho notifications'
  },
  {
    name: 'Remove OPhim Columns',
    file: '20260108_remove_ophim_columns.sql',
    description: 'Xóa các cột OPhim legacy'
  },
  {
    name: 'Add Episode Season Count',
    file: '20260115_add_episode_season_count.sql',
    description: 'Thêm số lượng episodes và seasons'
  },
  {
    name: 'Remove English Tables',
    file: '20260115_remove_english_tables.sql',
    description: 'Xóa các bảng English cũ (actors, countries, directors, genres)'
  }
];

async function runMigration(connection, migration) {
  console.log('\n' + '='.repeat(80));
  console.log(`📦 Migration: ${migration.name}`);
  console.log(`📄 File: ${migration.file}`);
  console.log(`📝 Description: ${migration.description}`);
  console.log('='.repeat(80));

  const filePath = path.join(__dirname, 'migrations', migration.file);
  
  try {
    const sql = await fs.readFile(filePath, 'utf8');
    
    console.log(`⏳ Executing ${migration.file}...`);
    const [results] = await connection.query(sql);
    
    console.log(`✅ ${migration.name} completed successfully!`);
    
    // Log any SELECT results
    if (Array.isArray(results)) {
      results.forEach((result, index) => {
        if (result && typeof result === 'object' && !Array.isArray(result)) {
          console.log(`   Result ${index + 1}:`, result);
        } else if (Array.isArray(result) && result.length > 0) {
          console.log(`   Result ${index + 1}:`, result[0]);
        }
      });
    }
    
    return true;
  } catch (error) {
    console.error(`❌ Error in ${migration.name}:`);
    console.error(`   ${error.message}`);
    if (error.sql) {
      console.error(`   SQL: ${error.sql.substring(0, 200)}...`);
    }
    return false;
  }
}

async function verifyDatabase(connection) {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 VERIFICATION: Checking database structure...');
  console.log('='.repeat(80));

  try {
    // Check Vietnamese tables
    const tables = ['nguoidung', 'phim', 'tapphim', 'goidichvu', 'dangkygoi', 
                   'thanhtoan', 'binhluan', 'theloai', 'quocgia', 'daodien', 
                   'dienvien', 'danhmuc', 'nhatkihoatdong', 'thongbao'];
    
    console.log('\n📋 Vietnamese Tables:');
    for (const table of tables) {
      try {
        const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(`   ✅ ${table}: ${rows[0].count} records`);
      } catch (err) {
        console.log(`   ❌ ${table}: NOT FOUND or ERROR`);
      }
    }

    console.log('\n✅ Database verification completed!');
    return true;
  } catch (error) {
    console.error('\n❌ Verification failed:', error.message);
    return false;
  }
}

async function main() {
  console.log('╔' + '═'.repeat(78) + '╗');
  console.log('║' + ' '.repeat(20) + 'DATABASE MIGRATION RUNNER' + ' '.repeat(33) + '║');
  console.log('╚' + '═'.repeat(78) + '╝');
  
  console.log(`\n🔗 Connecting to database: ${dbConfig.database}@${dbConfig.host}:${dbConfig.port}`);
  
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connected successfully!\n');

    let successCount = 0;
    let failCount = 0;

    for (const migration of migrations) {
      const success = await runMigration(connection, migration);
      if (success) {
        successCount++;
      } else {
        failCount++;
      }
    }

    // Verify database structure
    await verifyDatabase(connection);

    console.log('\n' + '='.repeat(80));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(80));
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed: ${failCount}`);
    console.log(`📦 Total: ${migrations.length}`);
    console.log('='.repeat(80));

    if (failCount === 0) {
      console.log('\n🎉 All migrations completed successfully!');
      console.log('👉 Next step: Restart backend server to load new models');
    } else {
      console.log('\n⚠️  Some migrations failed. Please check errors above.');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ Database connection failed:');
    console.error(`   ${error.message}`);
    console.error('\n💡 Tips:');
    console.error('   - Check if MySQL server is running');
    console.error('   - Verify database credentials in .env file');
    console.error('   - Ensure database exists: CREATE DATABASE vaphim_db;');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed.');
    }
  }
}

main();
