const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        message: 'دسترسی غیرمجاز - لطفاً وارد شوید' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findByPk(decoded.userId);
    
    if (!user || !user.isActive) {
      return res.status(401).json({ 
        message: 'کاربر یافت نشد یا غیرفعال است' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ 
      message: 'توکن نامعتبر است' 
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'دسترسی غیرمجاز' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'شما مجوز دسترسی به این بخش را ندارید' 
      });
    }

    next();
  };
};

module.exports = { authenticateToken, authorize };