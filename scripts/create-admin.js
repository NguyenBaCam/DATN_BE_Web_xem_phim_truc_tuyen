// Script tạo tài khoản admin
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vaphim_db',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('\n' + '='.repeat(80));
    console.log('TẠO TÀI KHOẢN ADMIN');
    console.log('='.repeat(80) + '\n');

    const adminEmail = 'admin@vaphim.com';
    const adminPassword = 'Nbc123456.';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Kiểm tra tài khoản đã tồn tại chưa
    const [existing] = await connection.query(
      'SELECT MaNguoiDung, Email, VaiTro FROM nguoidung WHERE Email = ?',
      [adminEmail]
    );

    if (existing.length > 0) {
      // Cập nhật mật khẩu và vai trò
      await connection.query(
        'UPDATE nguoidung SET MatKhau = ?, VaiTro = ?, TrangThaiHoatDong = 1, HoTen = ? WHERE Email = ?',
        [hashedPassword, 'admin', 'Quản Trị Viên', adminEmail]
      );
      console.log(`✅ Đã cập nhật tài khoản: ${adminEmail}`);
    } else {
      // Tạo mới
      await connection.query(
        `INSERT INTO nguoidung (Email, MatKhau, HoTen, VaiTro, TrangThaiHoatDong, EmailDaXacThuc, NgayTao, NgayCapNhat) 
         VALUES (?, ?, ?, ?, 1, 1, NOW(), NOW())`,
        [adminEmail, hashedPassword, 'Quản Trị Viên', 'admin']
      );
      console.log(`✅ Đã tạo mới tài khoản: ${adminEmail}`);
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ HOÀN TẤT!');
    console.log('='.repeat(80));
    console.log('\n📝 Thông tin đăng nhập:\n');
    console.log(`👑 Email: ${adminEmail}`);
    console.log(`   Mật khẩu: ${adminPassword}`);
    console.log(`   Vai trò: admin`);
    console.log('\n💡 Bạn có thể đăng nhập vào hệ thống với thông tin trên!\n');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await connection.end();
  }
}

createAdmin();
