const morgan = require('morgan');
const logger = require('./logger');

// Chuỗi định dạng morgan để log request chi tiết
const morganFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - :response-time ms';

// Tạo stream morgan ghi vào Winston logger
const stream = {
  write: (message) => {
    logger.info(message.trim());
  }
};

// Middleware log request/response kèm trích body
exports.requestLogger = morgan(morganFormat, { stream });

// Log request chi tiết kèm body (phục vụ debug)
exports.detailedRequestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log chi tiết request
  const requestLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    userId: req.user?.MaNguoiDung || 'anonymous',
    // Chỉ log body với request không phải GET và không upload file
    ...(req.method !== 'GET' && !req.is('multipart/form-data') && {
      body: JSON.stringify(req.body).substring(0, 500) // Giới hạn 500 ký tự
    })
  };
  
  logger.debug('Incoming Request', requestLog);
  
  // Ghi nhận chi tiết response
  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - startTime;
    
    logger.debug('Outgoing Response', {
      timestamp: new Date().toISOString(),
      statusCode: res.statusCode,
      method: req.method,
      url: req.url,
      duration: `${duration}ms`,
      userId: req.user?.MaNguoiDung || 'anonymous',
      // Chỉ log dữ liệu phản hồi ở môi trường development
      ...(process.env.NODE_ENV === 'development' && {
        responseSize: JSON.stringify(data).length,
        responseSample: JSON.stringify(data).substring(0, 200)
      })
    });
    
    return originalJson.call(this, data);
  };
  
  next();
};

// Log hiệu năng request
exports.performanceLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();
  
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const duration = Number(endTime - startTime) / 1000000; // Đổi sang ms
    
    // Cảnh báo request chậm (> 1000ms)
    if (duration > 1000) {
      logger.warn('Slow Request', {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        duration: `${duration.toFixed(2)}ms`,
        userId: req.user?.MaNguoiDung || 'anonymous'
      });
    }
  });
  
  next();
};
