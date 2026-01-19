const { Payment, Subscription, User } = require('../models');
const crypto = require('crypto');
const moment = require('moment');
const subscriptionService = require('./subscriptionService');

const PLANS = {
  '1_month': { name: '1 Tháng', duration: 1, price: 70000 },
  '3_months': { name: '3 Tháng', duration: 3, price: 180000 },
  '6_months': { name: '6 Tháng', duration: 6, price: 300000 }
};

// Helper: Map Payment to English
const mapPayment = (payment) => {
  if (!payment) return null;
  const data = payment.toJSON ? payment.toJSON() : payment;
  return {
    id: data.MaThanhToan,
    userId: data.MaNguoiDung,
    subscriptionId: data.MaDangKy,
    transactionId: data.MaGiaoDich,
    planName: data.TenGoiDichVu,
    planType: data.LoaiGoi,
    amount: data.SoTien,
    currency: data.DonViTien,
    paymentMethod: data.PhuongThucThanhToan,
    status: data.TrangThai,
    paymentDate: data.NgayThanhToan,
    gatewayResponse: data.TraLoiCongThanhToan,
    ipAddress: data.DiaChiIP,
    userAgent: data.ThongTinTrinh,
    refundAmount: data.SoTienHoanTra,
    refundReason: data.LyDoHoanTra,
    refundDate: data.NgayHoanTra,
    notes: data.GhiChu,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};

/**
 * TẠO THANH TOÁN MỚI
 * ⚠️ QUAN TRỌNG: Luồng tạo thanh toán và tạo URL cổng thanh toán
 * 
 * LUỒNG XỬ LÝ:
 * 1. Validate plan type từ PLANS constant
 * 2. Xác thực user tồn tại
 * 3. Validate giá gói để ngăn chặn thao tác
 * 4. Áp dụng mã giảm giá (nếu có)
 * 5. Tạo bản ghi payment với status='pending'
 * 6. Tạo URL cổng thanh toán tương ứng (VNPay/Momo/ZaloPay)
 * 7. Trả về payment info và paymentUrl
 * 
 * CẤU TRÚC PLANS:
 * - '1_month': 70,000 VND (1 tháng)
 * - '3_months': 180,000 VND (3 tháng) 
 * - '6_months': 300,000 VND (6 tháng)
 * 
 * PAYMENT STATUS FLOW:
 * pending → completed (khi xác nhận thành công)
 * pending → failed (khi thanh toán thất bại)
 * pending → cancelled (khi user huỷ)
 * completed → refunded (khi hoàn tiền)
 * 
 * TRACKING FIELDS:
 * - DiaChiIP: IP address của user khi tạo payment
 * - ThongTinTrinh: User agent của browser
 * - MaGiaoDich: Transaction ID unique cho mỗi payment
 * - GhiChu: Chứa thông tin coupon và giảm giá
 * 
 * LƯU Ý:
 * - expectedPrice QUAN TRỌNG để ngăn chặn frontend gửi giá sai
 * - MaGiaoDich phải unique cho mỗi giao dịch
 * - paymentUrl khác nhau tùy vào paymentMethod
 * - Transaction ID format: VNPAY_YYYYMMDD_HHMMSS_RANDOM
 */
exports.createPayment = async ({ MaNguoiDung, planType, paymentMethod, ipAddress, userAgent, couponCode }) => {
  // Bước 1: Validate plan type
  const plan = PLANS[planType];
  if (!plan) {
    throw new Error('Gói không hợp lệ');
  }
  
  // Bước 2: Xác thực user
  const user = await User.findByPk(MaNguoiDung);
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }

  // Bước 3: Xác định giá chính thức (ngăn chặn thao tác từ frontend)
  const expectedPrice = plan.price;
  let finalAmount = expectedPrice;
  let discountAmount = 0;
  
  // Bước 4: Áp dụng mã giảm giá (nếu có)
  if (couponCode) {
    // TODO: Xác thực coupon và tính giảm giá
    // discountAmount = calculateDiscount(couponCode, expectedPrice);
    // finalAmount = expectedPrice - discountAmount;
  }
  
  // Bước 5: Tạo bản ghi payment với tracking fields
  const payment = await Payment.create({
    MaNguoiDung: MaNguoiDung,
    LoaiGoi: planType,
    TenGoiDichVu: plan.name,
    SoTien: finalAmount,
    DonViTien: 'VND',
    PhuongThucThanhToan: paymentMethod,
    TrangThai: 'pending',
    MaGiaoDich: this.generateTransactionId(),
    GhiChu: couponCode ? `Coupon: ${couponCode}, Original: ${expectedPrice}, Discount: ${discountAmount}` : null,
    DiaChiIP: ipAddress,
    ThongTinTrinh: userAgent
  });
  
  // Tạo URL thanh toán theo phương thức
  let paymentUrl = null;
  
  if (paymentMethod === 'vnpay') {
    paymentUrl = this.generateVNPayUrl({
      amount: finalAmount,
      transactionId: payment.MaGiaoDich,
      orderInfo: `Thanh toán ${plan.name} - VaPhim`,
      planType
    });
  } else if (paymentMethod === 'momo') {
    paymentUrl = this.generateMomoUrl({
      amount: finalAmount,
      transactionId: payment.MaGiaoDich,
      orderInfo: `Thanh toán ${plan.name} - VaPhim`
    });
  } else if (paymentMethod === 'zalopay') {
    paymentUrl = this.generateZaloPayUrl({
      amount: finalAmount,
      transactionId: payment.MaGiaoDich,
      orderInfo: `Thanh toán ${plan.name} - VaPhim`
    });
  }
  
  return {
    payment: mapPayment(payment),
    paymentUrl,
    planType,
    planName: plan.name,
    amount: finalAmount,
    originalAmount: expectedPrice,
    discountAmount
  };
};

exports.generateTransactionId = () => {
  // Tạo UUID dạng hex (16 ký tự) - gọn nhẹ và duy nhất
  // Định dạng: 16 ký tự hex
  const { v4: uuidv4 } = require('uuid');
  const uuid = uuidv4().replace(/-/g, '').substring(0, 16).toUpperCase();
  return uuid;
};

exports.generateVNPayUrl = ({ amount, transactionId, orderInfo }) => {
  const vnpUrl = process.env.VNPAY_URL;
  const tmnCode = process.env.VNPAY_TMN_CODE;
  const secretKey = process.env.VNPAY_HASH_SECRET;
  const returnUrl = `${process.env.BACKEND_URL}/api/v1/payments/vnpay/callback`;
  
  const createDate = moment().format('YYYYMMDDHHmmss');
  const orderId = transactionId;
  
  let vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Amount: amount * 100, // VNPay yêu cầu số tiền ở đơn vị nhỏ nhất
    vnp_CreateDate: createDate,
    vnp_CurrCode: 'VND',
    vnp_IpAddr: '127.0.0.1',
    vnp_Locale: 'vn',
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_ReturnUrl: returnUrl,
    vnp_TxnRef: orderId
  };
  
  // Sắp xếp tham số
  vnpParams = this.sortObject(vnpParams);
  
  // Tạo chuỗi query
  const signData = new URLSearchParams(vnpParams).toString();
  const hmac = crypto.createHmac('sha512', secretKey);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
  vnpParams.vnp_SecureHash = signed;
  
  return vnpUrl + '?' + new URLSearchParams(vnpParams).toString();
};

exports.handleVNPayCallback = async (vnpParams) => {
  const secureHash = vnpParams.vnp_SecureHash;
  delete vnpParams.vnp_SecureHash;
  delete vnpParams.vnp_SecureHashType;
  
  vnpParams = this.sortObject(vnpParams);
  
  const secretKey = process.env.VNPAY_HASH_SECRET;
  const signData = new URLSearchParams(vnpParams).toString();
  const hmac = crypto.createHmac('sha512', secretKey);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
  
  // Xác thực chữ ký
  if (secureHash !== signed) {
    console.error('❌ VNPay signature verification failed');
    return { success: false, message: 'Invalid signature' };
  }
  
  const transactionId = vnpParams.vnp_TxnRef;
  const responseCode = vnpParams.vnp_ResponseCode;
  const amount = parseInt(vnpParams.vnp_Amount, 10) / 100;
  
  const payment = await Payment.findOne({ where: { MaGiaoDich: transactionId } });
  
  if (!payment) {
    console.error('❌ Payment not found:', transactionId);
    return { success: false, message: 'Payment not found' };
  }
  
  // Kiểm tra số tiền khớp
  if (Math.abs(Number(payment.SoTien) - Number(amount)) > 1) {
    console.error('❌ Amount mismatch:', { expected: payment.SoTien, received: amount });
    await payment.update({ TrangThai: 'failed', GhiChu: 'Amount mismatch' });
    return { success: false, message: 'Amount mismatch' };
  }
  
  if (responseCode === '00') {
    // Thanh toán thành công
    await payment.update({
      TrangThai: 'completed',
      NgayThanhToan: new Date(),
      GhiChu: 'Payment completed successfully via VNPay'
    });
    
    // Tạo/gia hạn gói đăng ký
    const plan = exports.getPlanByPayment(payment);
    await subscriptionService.createOrExtendSubscription(payment.MaNguoiDung, plan.planType, payment.MaThanhToan);
    
    return { success: true, transactionId, planType: plan.planType, planName: plan.name, amount: payment.SoTien, message: 'Payment successful' };
  } else {
    // Thanh toán thất bại
    const failureReason = this.getVNPayResponseMessage(responseCode);
    await payment.update({ 
      TrangThai: 'failed',
      GhiChu: `Payment failed: ${failureReason}`
    });
    return { success: false, planType: payment.LoaiGoi, planName: payment.TenGoiDichVu, amount: payment.SoTien, message: failureReason };
  }
};

// Alias để tương thích ngược
exports.handleVNPayResponse = exports.handleVNPayCallback;

exports.sortObject = (obj) => {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach(key => {
    sorted[key] = obj[key];
  });
  return sorted;
};

exports.getPlanTypeFromAmount = (amount) => {
  for (const [type, plan] of Object.entries(PLANS)) {
    if (plan.price === amount) {
      return type;
    }
  }
  return '1_month';
};

exports.getPlanByPayment = (payment) => {
  if (payment.LoaiGoi && PLANS[payment.LoaiGoi]) {
    return { ...PLANS[payment.LoaiGoi], planType: payment.LoaiGoi };
  }
  if (payment.TenGoiDichVu) {
    const entry = Object.entries(PLANS).find(([, plan]) => plan.name === payment.TenGoiDichVu);
    if (entry) return { ...entry[1], planType: entry[0] };
  }
  const inferred = exports.getPlanTypeFromAmount(Number(payment.SoTien));
  return { ...PLANS[inferred], planType: inferred };
};

// Get all payments with filters (for admin)
exports.getAllPayments = async ({ page = 1, limit = 20, status, paymentMethod }) => {
  const { Op } = require('sequelize');
  const offset = (page - 1) * limit;
  
  const where = {};
  if (status) where.TrangThai = status;
  if (paymentMethod) where.PhuongThucThanhToan = paymentMethod;
  
  const { rows, count } = await Payment.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'NguoiDung',
        attributes: ['MaNguoiDung', 'Email', 'HoTen']
      },
      {
        model: Subscription,
        as: 'DangKyGoi',
        attributes: ['MaDangKy', 'LoaiGoi', 'NgayBatDau', 'NgayKetThuc']
      }
    ],
    order: [['NgayTao', 'DESC']],
    limit: parseInt(limit),
    offset
  });
  
  return {
    payments: rows.map(p => mapPayment(p)),
    pagination: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / parseInt(limit))
    }
  };
};

exports.getPaymentHistory = async (MaNguoiDung, page, limit) => {
  const offset = (page - 1) * limit;
  
  const { rows, count } = await Payment.findAndCountAll({
    where: { MaNguoiDung: MaNguoiDung },
    include: [{
      model: Subscription,
      as: 'DangKyGoi',
      attributes: ['LoaiGoi', 'NgayBatDau', 'NgayKetThuc']
    }],
    order: [['NgayTao', 'DESC']],
    limit,
    offset
  });
  
  return {
    payments: rows.map(p => mapPayment(p)),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getPaymentById = async (MaThanhToan, MaNguoiDung) => {
  const payment = await Payment.findOne({
    where: { MaThanhToan: MaThanhToan, MaNguoiDung: MaNguoiDung },
    include: [{
      model: Subscription,
      as: 'DangKyGoi'
    }]
  });
  
  if (!payment) {
    throw new Error('Không tìm thấy thanh toán');
  }
  
  return mapPayment(payment);
};

exports.getPaymentByTransactionId = async (MaGiaoDich) => {
  return Payment.findOne({ where: { MaGiaoDich: MaGiaoDich } });
};

// ✅ MOMO Payment Service - Full Implementation
exports.generateMomoUrl = ({ amount, transactionId, orderInfo }) => {
  const momoUrl = process.env.MOMO_ENDPOINT || 'https://test-payment.momo.vn/v3/gateway/api/create';
  const momoAccessKey = process.env.MOMO_ACCESS_KEY;
  const momoSecretKey = process.env.MOMO_SECRET_KEY;
  const returnUrl = `${process.env.BACKEND_URL}/api/payments/momo/callback`;
  const notifyUrl = `${process.env.BACKEND_URL}/api/payments/momo/notify`;

  // Tạo body request
  const requestBody = {
    partnerCode: process.env.MOMO_PARTNER_CODE || 'MOMO',
    partnerName: 'VaPhim',
    storeId: process.env.MOMO_STORE_ID || 'VAPHIM',
    requestId: transactionId,
    amount: parseInt(amount),
    orderId: transactionId,
    orderInfo: orderInfo,
    redirectUrl: returnUrl,
    ipnUrl: notifyUrl,
    requestType: 'captureWallet',
    autoCapture: true,
    lang: 'vi'
  };

  // Tạo chữ ký
  const hmac = require('crypto').createHmac('sha256', momoSecretKey || 'test-secret');
  const signature = hmac
    .update(`accessKey=${momoAccessKey}&amount=${requestBody.amount}&extraData=&ipnUrl=${notifyUrl}&orderId=${transactionId}&orderInfo=${orderInfo}&partnerCode=${requestBody.partnerCode}&partnerName=${requestBody.partnerName}&redirectUrl=${returnUrl}&requestId=${transactionId}&requestType=${requestBody.requestType}&storeId=${requestBody.storeId}`)
    .digest('hex');

  requestBody.signature = signature;

  // Trả về object Momo cho frontend xử lý
  return {
    endpoint: momoUrl,
    payload: requestBody,
    method: 'POST'
  };
};

// ✅ ZALOPAY Payment Service - Full Implementation
exports.generateZaloPayUrl = ({ amount, transactionId, orderInfo }) => {
  const zaloEndpoint = process.env.ZALOPAY_ENDPOINT || 'https://sb-openapi.zalopay.vn/v2/create';
  const zaloAppId = process.env.ZALOPAY_APP_ID;
  const zaloKeyOne = process.env.ZALOPAY_KEY1;
  const returnUrl = `${process.env.BACKEND_URL}/api/payments/zalopay/callback`;

  // Tạo body request
  const requestBody = {
    app_id: parseInt(zaloAppId) || 2553,
    app_trans_id: `${Math.floor(Date.now() / 1000)}_${transactionId}`,
    app_user: 'user123',
    app_time: Math.floor(Date.now() / 1000) * 1000,
    amount: parseInt(amount),
    app_data: '',
    embed_data: JSON.stringify({
      redirect_url: returnUrl
    }),
    item: JSON.stringify([
      {
        itemid: 'vaphim_sub',
        itemname: 'VaPhim Subscription',
        itemprice: parseInt(amount),
        itemquantity: 1
      }
    ]),
    description: orderInfo,
    bank_code: 'zalopayapp',
    callback_url: `${process.env.BACKEND_URL}/api/payments/zalopay/callback`
  };

  // Tạo MAC (chữ ký)
  const mac = require('crypto')
    .createHmac('sha256', zaloKeyOne || 'test-key1')
    .update(
      `${requestBody.app_id}|${requestBody.app_trans_id}|${requestBody.app_user}|${requestBody.amount}|${requestBody.app_time}|${requestBody.embed_data}|${requestBody.item}`
    )
    .digest('hex');

  requestBody.mac = mac;

  // Trả về object ZaloPay cho frontend xử lý
  return {
    endpoint: zaloEndpoint,
    payload: requestBody,
    method: 'POST'
  };
};

// Thông báo mã phản hồi VNPay
exports.getVNPayResponseMessage = (code) => {
  const messages = {
    '00': 'Giao dịch thành công',
    '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ',
    '09': 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng chưa đăng ký dịch vụ InternetBanking',
    '10': 'Giao dịch không thành công do: Khách hàng xác thực thông tin thẻ/tài khoản không đúng quá 3 lần',
    '11': 'Giao dịch không thành công do: Đã hết hạn chờ thanh toán',
    '12': 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng bị khóa',
    '13': 'Giao dịch không thành công do Quý khách nhập sai mật khẩu xác thực giao dịch (OTP)',
    '24': 'Giao dịch không thành công do: Khách hàng hủy giao dịch',
    '51': 'Giao dịch không thành công do: Tài khoản của quý khách không đủ số dư',
    '65': 'Giao dịch không thành công do: Tài khoản của Quý khách đã vượt quá hạn mức giao dịch trong ngày',
    '75': 'Ngân hàng thanh toán đang bảo trì',
    '79': 'Giao dịch không thành công do: KH nhập sai mật khẩu thanh toán quá số lần quy định',
    '99': 'Các lỗi khác'
  };
  return messages[code] || 'Lỗi không xác định';
};

// Lấy thống kê thanh toán cho admin
exports.getPaymentStats = async (startDate, endDate) => {
  const { Op } = require('sequelize');
  const sequelize = require('../config/database');
  
  const stats = await Payment.findAll({
    where: {
      NgayThanhToan: {
        [Op.between]: [startDate, endDate]
      },
      TrangThai: 'completed'
    },
    attributes: [
      [sequelize.fn('COUNT', sequelize.col('MaThanhToan')), 'totalTransactions'],
      [sequelize.fn('SUM', sequelize.col('SoTien')), 'totalRevenue'],
      [sequelize.fn('AVG', sequelize.col('SoTien')), 'avgTransactionValue'],
      'PhuongThucThanhToan'
    ],
    group: ['PhuongThucThanhToan']
  });
  
  return stats;
};

// Hoàn tiền thanh toán
exports.refundPayment = async (MaThanhToan, reason, MaNguoiDung) => {
  const payment = await Payment.findByPk(MaThanhToan);
  
  if (!payment) {
    throw new Error('Không tìm thấy thanh toán');
  }
  
  if (payment.TrangThai !== 'completed') {
    throw new Error('Chỉ có thể hoàn tiền cho giao dịch đã hoàn thành');
  }
  
  await payment.update({
    TrangThai: 'refunded',
    LyDoHoanTra: reason,
    NgayHoanTra: new Date(),
    GhiChu: `${payment.GhiChu || ''}\nRefunded by admin ${MaNguoiDung}: ${reason}`
  });
  
  // Vô hiệu hoá gói đăng ký nếu có
  if (payment.MaDangKy) {
    const subscription = await Subscription.findByPk(payment.MaDangKy);
    if (subscription) {
      await subscription.update({ TrangThai: 'cancelled' });
    }
  }
  
  return mapPayment(payment);
};

// ✅ Xử lý Callback Momo (Chế độ Demo)
exports.handleMomoCallback = async (momoData) => {
  /**
   * Chế độ Demo: Chỉ cập nhật trạng thái thanh toán thành công
   * Trong sản xuất: Xác thực chữ ký và kiểm tra số tiền
   */
  
  try {
    const { orderId, order_id, transId, resultCode, result_code, message, amount } = momoData;
    const resolvedOrderId = orderId || order_id;
    const resolvedResultCode = typeof resultCode !== 'undefined' ? resultCode : result_code;
    
    console.log('📱 Momo Callback:', {
      orderId: resolvedOrderId,
      transId,
      resultCode: resolvedResultCode,
      message,
      amount
    });

    // Tìm thanh toán theo mã giao dịch
    const payment = await Payment.findOne({ where: { MaGiaoDich: resolvedOrderId } });
    
    if (!payment) {
      console.error('❌ Payment not found:', orderId);
      return {
        success: false,
        message: 'Không tìm thấy thanh toán'
      };
    }

    // Kiểm tra số tiền nếu có
    if (amount && Math.abs(Number(payment.SoTien) - Number(amount)) > 1) {
      await payment.update({ TrangThai: 'failed', GhiChu: 'Momo amount mismatch' });
      return {
        success: false,
        message: 'Số tiền không khớp'
      };
    }

    // Mã kết quả 0 = thành công
    if (Number(resolvedResultCode) === 0) {
      // Cập nhật trạng thái thanh toán
      await payment.update({
        TrangThai: 'completed',
        NgayThanhToan: new Date(),
        GhiChu: `${payment.GhiChu || ''}\nMomo Transaction: ${transId}`
      });

      // Create subscription
      if (payment.MaDangKy === null) {
        const plan = exports.getPlanByPayment(payment);
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + plan.duration);

        const subscription = await Subscription.create({
          MaNguoiDung: payment.MaNguoiDung,
          LoaiGoi: plan.planType,
          NgayBatDau: new Date(),
          NgayKetThuc: endDate,
          TrangThai: 'active',
          TuDongGiaHan: false
        });

        await payment.update({ MaDangKy: subscription.MaDangKy });
      }

      // Cập nhật trạng thái gói người dùng
      await User.update(
        { TrangThaiDangKy: 'premium', NgayKetThucDangKy: new Date(new Date().setMonth(new Date().getMonth() + (exports.getPlanByPayment(payment).duration || 1))) },
        { where: { MaNguoiDung: payment.MaNguoiDung } }
      );

      const plan = exports.getPlanByPayment(payment);
      console.log('✅ Momo payment completed:', resolvedOrderId);
      return {
        success: true,
        message: 'Thanh toán thành công',
        paymentId: payment.MaThanhToan,
        transactionId: resolvedOrderId,
        planType: plan.planType,
        planName: plan.name,
        amount: payment.SoTien
      };
    } else {
      // Payment failed
      await payment.update({
        TrangThai: 'failed',
        GhiChu: `${payment.GhiChu || ''}\nMomo Error: ${message}`
      });

      console.log('❌ Momo payment failed:', resolvedOrderId, message);
      return {
        success: false,
        message: `Thanh toán thất bại: ${message}`,
        planType: payment.LoaiGoi,
        planName: payment.TenGoiDichVu,
        amount: payment.SoTien
      };
    }
  } catch (error) {
    console.error('❌ Error handling Momo callback:', error);
    return {
      success: false,
      message: 'Lỗi xử lý callback'
    };
  }
};

// ✅ Xử lý Callback ZaloPay (Chế độ Demo)
exports.handleZaloPayCallback = async (zaloData) => {
  /**
   * Chế độ Demo: Chỉ cập nhật trạng thái thanh toán thành công
   * Trong sản xuất: Xác thực MAC và kiểm tra số tiền
   */

  try {
    const { app_trans_id, zp_trans_id, return_code, return_message, amount } = zaloData;
    
    console.log('💳 ZaloPay Callback:', {
      app_trans_id,
      zp_trans_id,
      return_code,
      return_message,
      amount
    });

    // Trích xuất mã giao dịch từ app_trans_id (định dạng: timestamp_transactionId)
    const transactionId = (app_trans_id || '').split('_').pop();
    
    // Tìm thanh toán
    const payment = await Payment.findOne({ where: { MaGiaoDich: transactionId } });
    
    if (!payment) {
      console.error('❌ Payment not found:', transactionId);
      return {
        success: false,
        message: 'Không tìm thấy thanh toán'
      };
    }

    // Kiểm tra số tiền nếu có
    if (amount && Math.abs(Number(payment.SoTien) - Number(amount)) > 1) {
      await payment.update({ TrangThai: 'failed', GhiChu: 'ZaloPay amount mismatch' });
      return {
        success: false,
        message: 'Số tiền không khớp'
      };
    }

    // return_code 1 = thành công
    if (Number(return_code) === 1) {
      // Cập nhật trạng thái thanh toán
      await payment.update({
        TrangThai: 'completed',
        NgayThanhToan: new Date(),
        GhiChu: `${payment.GhiChu || ''}\nZaloPay Transaction: ${zp_trans_id}`
      });

      // Create subscription
      if (payment.MaDangKy === null) {
        const plan = exports.getPlanByPayment(payment);
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + plan.duration);

        const subscription = await Subscription.create({
          MaNguoiDung: payment.MaNguoiDung,
          LoaiGoi: plan.planType,
          NgayBatDau: new Date(),
          NgayKetThuc: endDate,
          TrangThai: 'active',
          TuDongGiaHan: false
        });

        await payment.update({ MaDangKy: subscription.MaDangKy });
      }

      // Update user subscription status
      await User.update(
        { TrangThaiDangKy: 'premium', NgayKetThucDangKy: new Date(new Date().setMonth(new Date().getMonth() + (exports.getPlanByPayment(payment).duration || 1))) },
        { where: { MaNguoiDung: payment.MaNguoiDung } }
      );

      const plan = exports.getPlanByPayment(payment);
      console.log('✅ ZaloPay payment completed:', transactionId);
      return {
        success: true,
        message: 'Thanh toán thành công',
        paymentId: payment.MaThanhToan,
        transactionId,
        planType: plan.planType,
        planName: plan.name,
        amount: payment.SoTien
      };
    } else {
      // Payment failed
      await payment.update({
        TrangThai: 'failed',
        GhiChu: `${payment.GhiChu || ''}\nZaloPay Error: ${return_message}`
      });

      console.log('❌ ZaloPay payment failed:', transactionId, return_message);
      return {
        success: false,
        message: `Thanh toán thất bại: ${return_message}`,
        planType: payment.LoaiGoi,
        planName: payment.TenGoiDichVu,
        amount: payment.SoTien
      };
    }
  } catch (error) {
    console.error('❌ Error handling ZaloPay callback:', error);
    return {
      success: false,
      message: 'Lỗi xử lý callback'
    };
  }
};
