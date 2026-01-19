// Kiểm tra tài khoản và mật khẩu trong database
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function checkAccounts() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vaphim_db',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('\n' + '='.repeat(80));
    console.log('KIỂM TRA TÀI KHOẢN TRONG DATABASE');
    console.log('='.repeat(80) + '\n');

    // Lấy tất cả users
    const [users] = await connection.query(`
      SELECT MaNguoiDung, Email, MatKhau, HoTen, VaiTro, TrangThaiHoatDong, EmailDaXacThuc 
      FROM nguoidung 
      LIMIT 10
    `);

    if (users.length === 0) {
      console.log('❌ KHÔNG CÓ TÀI KHOẢN NÀO TRONG DATABASE!');
      console.log('\n💡 Cần tạo tài khoản mới? (Y/n)');
      return;
    }

    console.log(`✅ Tìm thấy ${users.length} tài khoản:\n`);

    for (const user of users) {
      console.log('─'.repeat(80));
      console.log(`📧 Email: ${user.Email}`);
      console.log(`👤 Họ tên: ${user.HoTen || 'Chưa có'}`);
      console.log(`🔑 Vai trò: ${user.VaiTro}`);
      console.log(`📌 Trạng thái: ${user.TrangThaiHoatDong ? '✅ Hoạt động' : '❌ Bị khóa'}`);
      console.log(`📧 Email xác thực: ${user.EmailDaXacThuc ? '✅ Đã xác thực' : '⚠️ Chưa xác thực'}`);
      console.log(`🔐 Mật khẩu đã mã hóa: ${user.MatKhau.substring(0, 30)}...`);
      
      // Kiểm tra một số mật khẩu phổ biến
      const commonPasswords = ['admin123', 'Test123456', '123456', 'password'];
      let foundPassword = null;
      
      for (const pwd of commonPasswords) {
        const isMatch = await bcrypt.compare(pwd, user.MatKhau);
        if (isMatch) {
          foundPassword = pwd;
          break;
        }
      }
      
      if (foundPassword) {
        console.log(`✅ MẬT KHẨU: "${foundPassword}"`);
      } else {
        console.log(`⚠️ MẬT KHẨU: Không phải các mật khẩu phổ biến`);
      }
      console.log('');
    }

    console.log('='.repeat(80));
    console.log('💡 THÔNG TIN ĐĂNG NHẬP');
    console.log('='.repeat(80));
    
    const mainUser = users.find(u => u.VaiTro === 'admin') || users[0];
    console.log('\n🎯 Tài khoản khuyến nghị sử dụng:');
    console.log(`   Email: ${mainUser.Email}`);
    console.log(`   Vai trò: ${mainUser.VaiTro}`);
    console.log('\n💡 Nếu không biết mật khẩu, chạy script tạo mật khẩu mới:');
    console.log('   node scripts/reset-password.js\n');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await connection.end();
  }
}

checkAccounts();
