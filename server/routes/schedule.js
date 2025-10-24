const express = require('express');
const { body, validationResult } = require('express-validator');
const { MaintenanceSchedule, Equipment, MaintenanceType } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all maintenance schedules
router.get('/', authenticateToken, async (req, res) => {
  try {
    const schedules = await MaintenanceSchedule.findAll({
      where: { isActive: true },
      include: [
        {
          model: Equipment,
          as: 'equipment',
          attributes: ['id', 'name', 'code', 'category']
        },
        {
          model: MaintenanceType,
          as: 'type',
          attributes: ['id', 'name', 'category']
        }
      ],
      order: [['nextMaintenanceDate', 'ASC']]
    });

    res.json(schedules);
  } catch (error) {
    console.error('Get maintenance schedules error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت برنامه‌های تعمیرات' 
    });
  }
});

// Create maintenance schedule
router.post('/', authenticateToken, authorize('admin', 'supervisor'), [
  body('equipmentId').isInt().withMessage('شناسه تجهیزات الزامی است'),
  body('typeId').isInt().withMessage('نوع تعمیرات الزامی است'),
  body('title').isLength({ min: 5 }).withMessage('عنوان باید حداقل 5 کاراکتر باشد'),
  body('intervalType').isIn(['hours', 'days', 'weeks', 'months']).withMessage('نوع بازه نامعتبر است'),
  body('intervalValue').isInt({ min: 1 }).withMessage('مقدار بازه باید عدد مثبت باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const scheduleData = {
      ...req.body,
      nextMaintenanceDate: new Date()
    };

    const schedule = await MaintenanceSchedule.create(scheduleData);

    res.status(201).json({
      message: 'برنامه تعمیرات با موفقیت ایجاد شد',
      schedule
    });
  } catch (error) {
    console.error('Create maintenance schedule error:', error);
    res.status(500).json({ 
      message: 'خطا در ایجاد برنامه تعمیرات' 
    });
  }
});

module.exports = router;