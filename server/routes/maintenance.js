const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Op } = require('sequelize');
const { MaintenanceRecord, Equipment, User, MaintenanceType, MaintenanceStatus, WorkOrder } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all maintenance records with pagination and filters
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 1 }).withMessage('شماره صفحه باید عدد مثبت باشد'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('تعداد آیتم‌ها باید بین 1 تا 100 باشد'),
  query('status').optional().isInt().withMessage('وضعیت نامعتبر است'),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('اولویت نامعتبر است'),
  query('equipmentId').optional().isInt().withMessage('شناسه تجهیزات نامعتبر است'),
  query('assignedTo').optional().isInt().withMessage('شناسه کاربر نامعتبر است'),
  query('dateFrom').optional().isISO8601().withMessage('تاریخ شروع نامعتبر است'),
  query('dateTo').optional().isISO8601().withMessage('تاریخ پایان نامعتبر است')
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
    
    if (req.query.status) whereClause.statusId = req.query.status;
    if (req.query.priority) whereClause.priority = req.query.priority;
    if (req.query.equipmentId) whereClause.equipmentId = req.query.equipmentId;
    if (req.query.assignedTo) whereClause.assignedTo = req.query.assignedTo;
    
    if (req.query.dateFrom || req.query.dateTo) {
      whereClause.scheduledDate = {};
      if (req.query.dateFrom) whereClause.scheduledDate[Op.gte] = new Date(req.query.dateFrom);
      if (req.query.dateTo) whereClause.scheduledDate[Op.lte] = new Date(req.query.dateTo);
    }

    const { count, rows: maintenanceRecords } = await MaintenanceRecord.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Equipment,
          as: 'equipment',
          attributes: ['id', 'name', 'code', 'category']
        },
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'firstName', 'lastName', 'username']
        },
        {
          model: MaintenanceType,
          as: 'type',
          attributes: ['id', 'name', 'category']
        },
        {
          model: MaintenanceStatus,
          as: 'status',
          attributes: ['id', 'name', 'color']
        },
        {
          model: WorkOrder,
          as: 'workOrder',
          attributes: ['id', 'workOrderNumber', 'title']
        }
      ]
    });

    res.json({
      maintenanceRecords,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get maintenance records error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت لیست تعمیرات' 
    });
  }
});

// Get maintenance record by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const maintenanceRecord = await MaintenanceRecord.findByPk(req.params.id, {
      include: [
        {
          model: Equipment,
          as: 'equipment'
        },
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'firstName', 'lastName', 'username', 'email', 'phoneNumber']
        },
        {
          model: MaintenanceType,
          as: 'type'
        },
        {
          model: MaintenanceStatus,
          as: 'status'
        },
        {
          model: WorkOrder,
          as: 'workOrder'
        }
      ]
    });

    if (!maintenanceRecord) {
      return res.status(404).json({ 
        message: 'سابقه تعمیرات یافت نشد' 
      });
    }

    res.json(maintenanceRecord);
  } catch (error) {
    console.error('Get maintenance record by ID error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت اطلاعات تعمیرات' 
    });
  }
});

// Create new maintenance record
router.post('/', authenticateToken, authorize('admin', 'supervisor', 'technician'), [
  body('equipmentId').isInt().withMessage('شناسه تجهیزات الزامی است'),
  body('typeId').isInt().withMessage('نوع تعمیرات الزامی است'),
  body('title').isLength({ min: 5 }).withMessage('عنوان باید حداقل 5 کاراکتر باشد'),
  body('priority').isIn(['low', 'medium', 'high', 'urgent']).withMessage('اولویت نامعتبر است'),
  body('scheduledDate').optional().isISO8601().withMessage('تاریخ برنامه‌ریزی نامعتبر است'),
  body('estimatedDuration').optional().isInt({ min: 0 }).withMessage('مدت زمان تخمینی باید عدد مثبت باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const maintenanceData = {
      ...req.body,
      statusId: 1, // planned
      createdBy: req.user.id
    };

    const maintenanceRecord = await MaintenanceRecord.create(maintenanceData);

    // Update equipment status if needed
    if (req.body.isEmergency) {
      await Equipment.update(
        { status: 'maintenance' },
        { where: { id: req.body.equipmentId } }
      );
    }

    res.status(201).json({
      message: 'سابقه تعمیرات با موفقیت ایجاد شد',
      maintenanceRecord
    });
  } catch (error) {
    console.error('Create maintenance record error:', error);
    res.status(500).json({ 
      message: 'خطا در ایجاد سابقه تعمیرات' 
    });
  }
});

// Update maintenance record
router.put('/:id', authenticateToken, [
  body('title').optional().isLength({ min: 5 }).withMessage('عنوان باید حداقل 5 کاراکتر باشد'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('اولویت نامعتبر است'),
  body('statusId').optional().isInt().withMessage('وضعیت نامعتبر است'),
  body('estimatedDuration').optional().isInt({ min: 0 }).withMessage('مدت زمان تخمینی باید عدد مثبت باشد'),
  body('actualDuration').optional().isInt({ min: 0 }).withMessage('مدت زمان واقعی باید عدد مثبت باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const maintenanceRecord = await MaintenanceRecord.findByPk(req.params.id);
    if (!maintenanceRecord) {
      return res.status(404).json({ 
        message: 'سابقه تعمیرات یافت نشد' 
      });
    }

    // Check permissions
    if (req.user.role === 'technician' && maintenanceRecord.assignedTo !== req.user.id) {
      return res.status(403).json({ 
        message: 'شما مجوز ویرایش این تعمیرات را ندارید' 
      });
    }

    const updateData = { ...req.body };

    // If starting maintenance
    if (req.body.statusId === 2 && !maintenanceRecord.startDate) {
      updateData.startDate = new Date();
    }

    // If completing maintenance
    if (req.body.statusId === 3 && !maintenanceRecord.endDate) {
      updateData.endDate = new Date();
      if (updateData.actualDuration) {
        updateData.actualDuration = updateData.actualDuration;
      } else {
        updateData.actualDuration = maintenanceRecord.getDuration();
      }
    }

    await maintenanceRecord.update(updateData);

    // Update equipment status if maintenance is completed
    if (req.body.statusId === 3) {
      await Equipment.update(
        { 
          status: 'operational',
          lastMaintenanceDate: new Date()
        },
        { where: { id: maintenanceRecord.equipmentId } }
      );
    }

    res.json({
      message: 'سابقه تعمیرات با موفقیت به‌روزرسانی شد',
      maintenanceRecord
    });
  } catch (error) {
    console.error('Update maintenance record error:', error);
    res.status(500).json({ 
      message: 'خطا در به‌روزرسانی سابقه تعمیرات' 
    });
  }
});

// Delete maintenance record
router.delete('/:id', authenticateToken, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const maintenanceRecord = await MaintenanceRecord.findByPk(req.params.id);
    if (!maintenanceRecord) {
      return res.status(404).json({ 
        message: 'سابقه تعمیرات یافت نشد' 
      });
    }

    // Only allow deletion of planned maintenance
    if (maintenanceRecord.statusId !== 1) {
      return res.status(400).json({ 
        message: 'نمی‌توان تعمیرات در حال انجام یا تکمیل شده را حذف کرد' 
      });
    }

    await maintenanceRecord.destroy();

    res.json({
      message: 'سابقه تعمیرات با موفقیت حذف شد'
    });
  } catch (error) {
    console.error('Delete maintenance record error:', error);
    res.status(500).json({ 
      message: 'خطا در حذف سابقه تعمیرات' 
    });
  }
});

// Get maintenance statistics
router.get('/statistics/overview', authenticateToken, async (req, res) => {
  try {
    const totalMaintenance = await MaintenanceRecord.count();
    const completedMaintenance = await MaintenanceRecord.count({
      where: { statusId: 3 }
    });
    const inProgressMaintenance = await MaintenanceRecord.count({
      where: { statusId: 2 }
    });
    const overdueMaintenance = await MaintenanceRecord.count({
      where: {
        scheduledDate: { [Op.lt]: new Date() },
        statusId: { [Op.ne]: 3 }
      }
    });

    const totalCost = await MaintenanceRecord.sum('cost');
    const avgDuration = await MaintenanceRecord.avg('actualDuration', {
      where: { actualDuration: { [Op.ne]: null } }
    });

    const maintenanceByType = await MaintenanceRecord.findAll({
      attributes: [
        'typeId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      include: [{
        model: MaintenanceType,
        as: 'type',
        attributes: ['name']
      }],
      group: ['typeId', 'type.id'],
      raw: true
    });

    res.json({
      totalMaintenance,
      completedMaintenance,
      inProgressMaintenance,
      overdueMaintenance,
      totalCost: totalCost || 0,
      avgDuration: Math.round(avgDuration || 0),
      maintenanceByType
    });
  } catch (error) {
    console.error('Get maintenance statistics error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت آمار تعمیرات' 
    });
  }
});

module.exports = router;