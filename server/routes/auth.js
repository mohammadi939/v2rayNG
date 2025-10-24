const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', [
  body('username').isLength({ min: 3 }).withMessage('نام کاربری باید حداقل 3 کاراکتر باشد'),
  body('email').isEmail().withMessage('ایمیل معتبر نیست'),
  body('password').isLength({ min: 6 }).withMessage('رمز عبور باید حداقل 6 کاراکتر باشد'),
  body('firstName').isLength({ min: 2 }).withMessage('نام باید حداقل 2 کاراکتر باشد'),
  body('lastName').isLength({ min: 2 }).withMessage('نام خانوادگی باید حداقل 2 کاراکتر باشد'),
  body('role').isIn(['admin', 'supervisor', 'technician', 'operator']).withMessage('نقش نامعتبر است')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const { username, email, password, firstName, lastName, role, department, phoneNumber } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        $or: [{ email }, { username }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: 'کاربری با این ایمیل یا نام کاربری قبلاً ثبت شده است' 
      });
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      role,
      department,
      phoneNumber
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'کاربر با موفقیت ثبت شد',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'خطا در ثبت کاربر' 
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().withMessage('ایمیل معتبر نیست'),
  body('password').notEmpty().withMessage('رمز عبور الزامی است')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ 
        message: 'ایمیل یا رمز عبور اشتباه است' 
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ 
        message: 'حساب کاربری شما غیرفعال است' 
      });
    }

    // Validate password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ 
        message: 'ایمیل یا رمز عبور اشتباه است' 
      });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'ورود موفقیت‌آمیز',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'خطا در ورود' 
    });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user.toJSON()
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت اطلاعات کاربر' 
    });
  }
});

// Update profile
router.put('/profile', authenticateToken, [
  body('firstName').optional().isLength({ min: 2 }).withMessage('نام باید حداقل 2 کاراکتر باشد'),
  body('lastName').optional().isLength({ min: 2 }).withMessage('نام خانوادگی باید حداقل 2 کاراکتر باشد'),
  body('phoneNumber').optional().isLength({ min: 10 }).withMessage('شماره تلفن نامعتبر است')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const { firstName, lastName, phoneNumber, department } = req.body;
    const updateData = {};

    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phoneNumber) updateData.phoneNumber = phoneNumber;
    if (department) updateData.department = department;

    await req.user.update(updateData);

    res.json({
      message: 'پروفایل با موفقیت به‌روزرسانی شد',
      user: req.user.toJSON()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      message: 'خطا در به‌روزرسانی پروفایل' 
    });
  }
});

// Change password
router.put('/change-password', authenticateToken, [
  body('currentPassword').notEmpty().withMessage('رمز عبور فعلی الزامی است'),
  body('newPassword').isLength({ min: 6 }).withMessage('رمز عبور جدید باید حداقل 6 کاراکتر باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Validate current password
    const isValidPassword = await req.user.validatePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(400).json({ 
        message: 'رمز عبور فعلی اشتباه است' 
      });
    }

    // Update password
    await req.user.update({ password: newPassword });

    res.json({
      message: 'رمز عبور با موفقیت تغییر کرد'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      message: 'خطا در تغییر رمز عبور' 
    });
  }
});

module.exports = router;