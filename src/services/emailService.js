const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

exports.sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"VaPhim" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    
    console.log('Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

exports.sendWelcomeEmail = async (user) => {
  const userName = user.HoTen || user.fullName || user.Email;
  const html = `
    <h1>Chào mừng bạn đến với VaPhim!</h1>
    <p>Xin chào ${userName},</p>
    <p>Cảm ơn bạn đã đăng ký tài khoản tại VaPhim.</p>
    <p>Bạn có thể bắt đầu khám phá hàng ngàn bộ phim chất lượng cao ngay bây giờ!</p>
    <a href="${process.env.FRONTEND_URL}" style="background-color: #e50914; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Khám phá ngay</a>
  `;
  
  return this.sendEmail({
    to: user.Email,
    subject: 'Chào mừng đến với VaPhim',
    html
  });
};

exports.sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-MatKhau?token=${resetToken}`;
  const userName = user.HoTen || user.fullName || user.Email;
  
  const html = `
    <h1>Đặt lại mật khẩu</h1>
    <p>Xin chào ${userName},</p>
    <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản VaPhim của mình.</p>
    <p>Vui lòng click vào link bên dưới để đặt lại mật khẩu:</p>
    <a href="${resetUrl}" style="background-color: #e50914; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Đặt lại mật khẩu</a>
    <p>Link này sẽ hết hạn sau 1 giờ.</p>
    <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
  `;
  
  return this.sendEmail({
    to: user.Email,
    subject: 'Đặt lại mật khẩu VaPhim',
    html
  });
};

exports.sendSubscriptionConfirmationEmail = async (user, subscription) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #e50914; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { background-color: #e50914; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px; }
        .info-box { background-color: white; padding: 15px; border-left: 4px solid #e50914; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Xác nhận đăng ký gói</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${user.HoTen || user.Email}</strong>,</p>
          <p>Cảm ơn bạn đã đăng ký gói ${subscription.planType}!</p>
          
          <div class="info-box">
            <h3>📋 Thông tin gói đăng ký:</h3>
            <ul>
              <li><strong>Loại gói:</strong> ${subscription.planType}</li>
              <li><strong>Giá:</strong> ${subscription.price.toLocaleString('vi-VN')} VNĐ</li>
              <li><strong>Ngày bắt đầu:</strong> ${new Date(subscription.startDate).toLocaleDateString('vi-VN')}</li>
              <li><strong>Ngày kết thúc:</strong> ${new Date(subscription.endDate).toLocaleDateString('vi-VN')}</li>
            </ul>
          </div>
          
          <p>🎉 Bây giờ bạn có thể thưởng thức tất cả nội dung premium!</p>
          <a href="${process.env.FRONTEND_URL}" class="button">Bắt đầu xem phim</a>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} VaPhim. All rights reserved.</p>
          <p>Email này được gửi tự động, vui lòng không trả lời.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return this.sendEmail({
    to: user.Email,
    subject: 'Xác nhận đăng ký gói VaPhim',
    html
  });
};

exports.sendSubscriptionRenewalEmail = async (user, subscription) => {
  const daysLeft = Math.ceil((new Date(subscription.endDate) - new Date()) / (1000 * 60 * 60 * 24));
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #ff9800; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { background-color: #e50914; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px; }
        .warning-box { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ff9800; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Thông báo gia hạn gói</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${user.HoTen || user.Email}</strong>,</p>
          
          <div class="warning-box">
            <h3>⚠️ Gói đăng ký của bạn sắp hết hạn!</h3>
            <p>Gói <strong>${subscription.planType}</strong> của bạn sẽ hết hạn sau <strong>${daysLeft} ngày</strong>.</p>
            <p>Ngày hết hạn: <strong>${new Date(subscription.endDate).toLocaleDateString('vi-VN')}</strong></p>
          </div>
          
          <p>Gia hạn ngay để tiếp tục trải nghiệm hàng ngàn bộ phim chất lượng cao!</p>
          <a href="${process.env.FRONTEND_URL}/subscription" class="button">Gia hạn ngay</a>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} VaPhim. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return this.sendEmail({
    to: user.Email,
    subject: `⏰ Gói đăng ký VaPhim sắp hết hạn (còn ${daysLeft} ngày)`,
    html
  });
};

exports.sendPaymentConfirmationEmail = async (user, payment) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4caf50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .info-box { background-color: white; padding: 15px; border-left: 4px solid #4caf50; margin: 15px 0; }
        .total { font-size: 24px; color: #4caf50; font-weight: bold; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Thanh toán thành công</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${user.HoTen || user.Email}</strong>,</p>
          <p>Chúng tôi đã nhận được thanh toán của bạn.</p>
          
          <div class="info-box">
            <h3>💳 Chi tiết thanh toán:</h3>
            <ul>
              <li><strong>Mã giao dịch:</strong> ${payment.MaGiaoDich || 'N/A'}</li>
              <li><strong>Phương thức:</strong> ${payment.PhuongThucThanhToan}</li>
              <li><strong>Ngày thanh toán:</strong> ${new Date(payment.NgayThanhToan).toLocaleString('vi-VN')}</li>
              <li><strong>Trạng thái:</strong> Thành công</li>
            </ul>
            <p class="total">Tổng tiền: ${payment.SoTien.toLocaleString('vi-VN')} ${payment.DonViTien}</p>
          </div>
          
          <p>Cảm ơn bạn đã tin tưởng sử dụng dịch vụ VaPhim!</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} VaPhim. All rights reserved.</p>
          <p>Nếu có bất kỳ thắc mắc nào, vui lòng liên hệ: support@vaphim.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return this.sendEmail({
    to: user.Email,
    subject: '✅ Xác nhận thanh toán VaPhim',
    html
  });
};

exports.sendEmailVerification = async (user, verificationToken) => {
  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2196F3; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📧 Xác thực Email</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${user.HoTen || user.Email}</strong>,</p>
          <p>Vui lòng click vào nút bên dưới để xác thực địa chỉ email của bạn:</p>
          <a href="${verifyUrl}" class="button">Xác thực Email</a>
          <p style="margin-top: 20px;">Hoặc copy link sau vào trình duyệt:</p>
          <p style="word-break: break-all; background: #f0f0f0; padding: 10px;">${verifyUrl}</p>
          <p>Link này sẽ hết hạn sau 24 giờ.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} VaPhim. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return this.sendEmail({
    to: user.Email,
    subject: '📧 Xác thực email VaPhim',
    html
  });
};

exports.sendOtpEmail = async (user, otp) => {
  const html = `
    <h1>Mã OTP đăng nhập</h1>
    <p>Xin chào ${user.HoTen || user.Email},</p>
    <p>Mã OTP của bạn là: <strong style="font-size: 20px;">${otp}</strong></p>
    <p>Mã có hiệu lực trong thời gian ngắn cho mục đích demo.</p>
  `;

  return this.sendEmail({
    to: user.Email,
    subject: 'VaPhim - Mã OTP đăng nhập',
    html
  });
};