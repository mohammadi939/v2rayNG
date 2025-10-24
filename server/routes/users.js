const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { User } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all users
router.get('/', authenticateToken, authorize('admin', 'supervisor'), [
  query('page').optional().isInt({ min: 1 }).withMessage('شماره صفحه باید عدد مثبت باشد'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('تعداد آیتم‌ها باید بین 1 تا 100 باشد'),
  query('role').optional().isIn(['admin', 'supervisor', 'technician', 'operator']).withMessage('نقش نامعتبر است'),
  query('search').optional().isLength({ min: 1 }).withMessage('جستجو نمی‌تواند خالی باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'پارامترهای جستجو نامعتبر است',
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (req.query.role) whereClause.role = req.query.role;
    if (req.query.search) {
      whereClause[Op.or] = [
        { firstName: { [Op.iLike]: `%${req.query.search}%` } },
        { lastName: { [Op.iLike]: `%${req.query.search}%` } },
        { username: { [Op.iLike]: `%${req.query.search}%` } },
        { email: { [Op.iLike]: `%${req.query.search}%` } }
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['password'] }
    });

    res.json({
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت لیست کاربران' 
    });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ 
        message: 'کاربر یافت نشد' 
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت اطلاعات کاربر' 
    });
  }
});

// Update user
router.put('/:id', authenticateToken, authorize('admin', 'supervisor'), [
  body('firstName').optional().isLength({ min: 2 }).withMessage('نام باید حداقل 2 کاراکتر باشد'),
  body('lastName').optional().isLength({ min: 2 }).withMessage('نام خانوادگی باید حداقل 2 کاراکتر باشد'),
  body('role').optional().isIn(['admin', 'supervisor', 'technician', 'operator']).withMessage('نقش نامعتبر است'),
  body('isActive').optional().isBoolean().withMessage('وضعیت فعال بودن باید true یا false باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        message: 'کاربر یافت نشد' 
      });
    }

    await user.update(req.body);

    res.json({
      message: 'کاربر با موفقیت به‌روزرسانی شد',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ 
      message: 'خطا در به‌روزرسانی کاربر' 
    });
  }
});

// Delete user
router.delete('/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        message: 'کاربر یافت نشد' 
      });
    }

    // Prevent self-deletion
    if (user.id === req.user.id) {
      return res.status(400).json({ 
        message: 'نمی‌توانید حساب کاربری خود را حذف کنید' 
      });
    }

    await user.destroy();

    res.json({
      message: 'کاربر با موفقیت حذف شد'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      message: 'خطا در حذف کاربر' 
    });
  }
});

module.exports = router;