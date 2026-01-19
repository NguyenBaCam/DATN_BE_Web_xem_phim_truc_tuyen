// Reset mật khẩu cho tài khoản
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function resetPassword() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vaphim_db',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('\n' + '='.repeat(80));
    console.log('RESET MẬT KHẨU TÀI KHOẢN');
    console.log('='.repeat(80) + '\n');

    // Hiển thị danh sách tài khoản
    const [users] = await connection.query(`
      SELECT MaNguoiDung, Email, HoTen, VaiTro 
      FROM nguoidung 
      ORDER BY VaiTro DESC, Email
      LIMIT 20
    `);

    console.log('📋 Danh sách tài khoản:\n');
    users.forEach((user, index) => {
      const roleIcon = user.VaiTro === 'admin' ? '👑' : '👤';
      console.log(`${index + 1}. ${roleIcon} ${user.Email} (${user.VaiTro}) - ${user.HoTen || 'Chưa có tên'}`);
    });

    console.log('\n' + '─'.repeat(80) + '\n');

    // Chọn tài khoản
    const choice = await question('Chọn số thứ tự tài khoản (hoặc nhập email): ');
    
    let selectedUser;
    if (/^\d+$/.test(choice)) {
      const index = parseInt(choice) - 1;
      if (index >= 0 && index < users.length) {
        selectedUser = users[index];
      }
    } else {
      selectedUser = users.find(u => u.Email.toLowerCase() === choice.toLowerCase());
    }

    if (!selectedUser) {
      console.log('❌ Tài khoản không hợp lệ!');
      rl.close();
      await connection.end();
      return;
    }

    console.log(`\n✅ Đã chọn: ${selectedUser.Email}`);

    // Nhập mật khẩu mới
    const newPassword = await question('\n🔑 Nhập mật khẩu mới (để trống = "admin123"): ');
    const password = newPassword.trim() || 'admin123';

    if (password.length < 6) {
      console.log('❌ Mật khẩu phải có ít nhất 6 ký tự!');
      rl.close();
      await connection.end();
      return;
    }

    // Mã hóa và cập nhật
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await connection.query(
      'UPDATE nguoidung SET MatKhau = ? WHERE MaNguoiDung = ?',
      [hashedPassword, selectedUser.MaNguoiDung]
    );

    console.log('\n' + '='.repeat(80));
    console.log('✅ ĐÃ CẬP NHẬT MẬT KHẨU THÀNH CÔNG!');
    console.log('='.repeat(80));
    console.log('\n📝 Thông tin đăng nhập:');
    console.log(`   Email: ${selectedUser.Email}`);
    console.log(`   Mật khẩu: ${password}`);
    console.log(`   Vai trò: ${selectedUser.VaiTro}`);
    console.log('\n💡 Bây giờ bạn có thể đăng nhập với thông tin trên!\n');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    rl.close();
    await connection.end();
  }
}

resetPassword();
