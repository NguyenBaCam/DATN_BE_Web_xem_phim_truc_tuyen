// Script xóa dữ liệu test
require('dotenv').config();
const mysql = require('mysql2/promise');

async function cleanupTestData() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vaphim_db',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('\n' + '='.repeat(80));
    console.log('XÓA DỮ LIỆU TEST');
    console.log('='.repeat(80) + '\n');

    await connection.beginTransaction();

    // Xóa subscriptions (đăng ký gói)
    const [subscriptions] = await connection.query('SELECT COUNT(*) as count FROM DANGKYGOI');
    if (subscriptions[0].count > 0) {
      await connection.query('DELETE FROM DANGKYGOI');
      console.log(`✅ Đã xóa ${subscriptions[0].count} bản ghi ĐĂNG KÝ GÓI`);
    }

    // Xóa payments (thanh toán)
    const [payments] = await connection.query('SELECT COUNT(*) as count FROM THANHTOAN');
    if (payments[0].count > 0) {
      await connection.query('DELETE FROM THANHTOAN');
      console.log(`✅ Đã xóa ${payments[0].count} bản ghi THANH TOÁN`);
    }

    // Xóa comments (bình luận)
    const [comments] = await connection.query('SELECT COUNT(*) as count FROM BINHLUAN');
    if (comments[0].count > 0) {
      await connection.query('DELETE FROM BINHLUAN');
      console.log(`✅ Đã xóa ${comments[0].count} bản ghi BÌNH LUẬN`);
    }

    // Xóa ratings (đánh giá)
    const [ratings] = await connection.query('SELECT COUNT(*) as count FROM DANHGIA');
    if (ratings[0].count > 0) {
      await connection.query('DELETE FROM DANHGIA');
      console.log(`✅ Đã xóa ${ratings[0].count} bản ghi ĐÁNH GIÁ`);
    }

    // Xóa watch history (lịch sử xem)
    const [watchHistory] = await connection.query('SELECT COUNT(*) as count FROM LICHSUXEM');
    if (watchHistory[0].count > 0) {
      await connection.query('DELETE FROM LICHSUXEM');
      console.log(`✅ Đã xóa ${watchHistory[0].count} bản ghi LỊCH SỬ XEM`);
    }

    // Xóa favorites (yêu thích)
    const [favorites] = await connection.query('SELECT COUNT(*) as count FROM YEUTHICH');
    if (favorites[0].count > 0) {
      await connection.query('DELETE FROM YEUTHICH');
      console.log(`✅ Đã xóa ${favorites[0].count} bản ghi YÊU THÍCH`);
    }

    // Xóa watch later (xem sau)
    const [watchLater] = await connection.query('SELECT COUNT(*) as count FROM XEMSAU');
    if (watchLater[0].count > 0) {
      await connection.query('DELETE FROM XEMSAU');
      console.log(`✅ Đã xóa ${watchLater[0].count} bản ghi XEM SAU`);
    }

    // Xóa notifications (thông báo)
    const [notifications] = await connection.query('SELECT COUNT(*) as count FROM THONGBAO');
    if (notifications[0].count > 0) {
      await connection.query('DELETE FROM THONGBAO');
      console.log(`✅ Đã xóa ${notifications[0].count} bản ghi THÔNG BÁO`);
    }

    // Xóa users test (trừ admin)
    const [users] = await connection.query(
      "SELECT COUNT(*) as count FROM NGUOIDUNG WHERE Email NOT LIKE '%admin%'"
    );
    if (users[0].count > 0) {
      await connection.query(
        "DELETE FROM NGUOIDUNG WHERE Email NOT LIKE '%admin%'"
      );
      console.log(`✅ Đã xóa ${users[0].count} tài khoản USER (giữ lại admin)`);
    }

    await connection.commit();

    console.log('\n' + '='.repeat(80));
    console.log('✅ HOÀN TẤT XÓA DỮ LIỆU TEST!');
    console.log('='.repeat(80));
    console.log('\n💡 Database đã được làm sạch, chỉ giữ lại tài khoản admin.\n');

  } catch (error) {
    await connection.rollback();
    console.error('❌ Lỗi:', error.message);
  } finally {
    await connection.end();
  }
}

cleanupTestData();
