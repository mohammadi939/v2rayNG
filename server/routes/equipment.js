const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Equipment, MaintenanceRecord, MaintenanceSchedule } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all equipment with pagination and filters
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 1 }).withMessage('شماره صفحه باید عدد مثبت باشد'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('تعداد آیتم‌ها باید بین 1 تا 100 باشد'),
  query('search').optional().isLength({ min: 1 }).withMessage('جستجو نمی‌تواند خالی باشد'),
  query('category').optional().isIn(['excavator', 'truck', 'drill', 'crusher', 'conveyor', 'generator', 'pump', 'other']).withMessage('دسته‌بندی نامعتبر است'),
  query('status').optional().isIn(['operational', 'maintenance', 'out_of_service', 'retired']).withMessage('وضعیت نامعتبر است'),
  query('criticality').optional().isIn(['low', 'medium', 'high', 'critical']).withMessage('اولویت نامعتبر است')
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
    
    if (req.query.search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${req.query.search}%` } },
        { code: { [Op.iLike]: `%${req.query.search}%` } },
        { manufacturer: { [Op.iLike]: `%${req.query.search}%` } },
        { model: { [Op.iLike]: `%${req.query.search}%` } }
      ];
    }
    
    if (req.query.category) whereClause.category = req.query.category;
    if (req.query.status) whereClause.status = req.query.status;
    if (req.query.criticality) whereClause.criticality = req.query.criticality;

    const { count, rows: equipment } = await Equipment.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: MaintenanceRecord,
          as: 'maintenanceRecords',
          limit: 1,
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    res.json({
      equipment,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت لیست تجهیزات' 
    });
  }
});

// Get equipment by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id, {
      include: [
        {
          model: MaintenanceRecord,
          as: 'maintenanceRecords',
          limit: 10,
          order: [['createdAt', 'DESC']]
        },
        {
          model: MaintenanceSchedule,
          as: 'maintenanceSchedules'
        }
      ]
    });

    if (!equipment) {
      return res.status(404).json({ 
        message: 'تجهیزات یافت نشد' 
      });
    }

    res.json(equipment);
  } catch (error) {
    console.error('Get equipment by ID error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت اطلاعات تجهیزات' 
    });
  }
});

// Create new equipment
router.post('/', authenticateToken, authorize('admin', 'supervisor'), [
  body('name').isLength({ min: 2 }).withMessage('نام تجهیزات باید حداقل 2 کاراکتر باشد'),
  body('code').isLength({ min: 2 }).withMessage('کد تجهیزات باید حداقل 2 کاراکتر باشد'),
  body('category').isIn(['excavator', 'truck', 'drill', 'crusher', 'conveyor', 'generator', 'pump', 'other']).withMessage('دسته‌بندی نامعتبر است'),
  body('criticality').isIn(['low', 'medium', 'high', 'critical']).withMessage('اولویت نامعتبر است'),
  body('yearOfManufacture').optional().isInt({ min: 1900, max: new Date().getFullYear() + 1 }).withMessage('سال تولید نامعتبر است'),
  body('operatingHours').optional().isInt({ min: 0 }).withMessage('ساعات کارکرد باید عدد مثبت باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const equipmentData = req.body;
    equipmentData.createdBy = req.user.id;

    const equipment = await Equipment.create(equipmentData);

    res.status(201).json({
      message: 'تجهیزات با موفقیت اضافه شد',
      equipment
    });
  } catch (error) {
    console.error('Create equipment error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        message: 'کد یا شماره سریال تجهیزات تکراری است' 
      });
    }
    res.status(500).json({ 
      message: 'خطا در اضافه کردن تجهیزات' 
    });
  }
});

// Update equipment
router.put('/:id', authenticateToken, authorize('admin', 'supervisor'), [
  body('name').optional().isLength({ min: 2 }).withMessage('نام تجهیزات باید حداقل 2 کاراکتر باشد'),
  body('category').optional().isIn(['excavator', 'truck', 'drill', 'crusher', 'conveyor', 'generator', 'pump', 'other']).withMessage('دسته‌بندی نامعتبر است'),
  body('criticality').optional().isIn(['low', 'medium', 'high', 'critical']).withMessage('اولویت نامعتبر است'),
  body('status').optional().isIn(['operational', 'maintenance', 'out_of_service', 'retired']).withMessage('وضعیت نامعتبر است'),
  body('operatingHours').optional().isInt({ min: 0 }).withMessage('ساعات کارکرد باید عدد مثبت باشد')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'اطلاعات ورودی نامعتبر است',
        errors: errors.array()
      });
    }

    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) {
      return res.status(404).json({ 
        message: 'تجهیزات یافت نشد' 
      });
    }

    await equipment.update(req.body);

    res.json({
      message: 'تجهیزات با موفقیت به‌روزرسانی شد',
      equipment
    });
  } catch (error) {
    console.error('Update equipment error:', error);
    res.status(500).json({ 
      message: 'خطا در به‌روزرسانی تجهیزات' 
    });
  }
});

// Delete equipment
router.delete('/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) {
      return res.status(404).json({ 
        message: 'تجهیزات یافت نشد' 
      });
    }

    // Check if equipment has maintenance records
    const maintenanceCount = await MaintenanceRecord.count({
      where: { equipmentId: req.params.id }
    });

    if (maintenanceCount > 0) {
      return res.status(400).json({ 
        message: 'نمی‌توان تجهیزاتی که سابقه تعمیراتی دارد را حذف کرد' 
      });
    }

    await equipment.destroy();

    res.json({
      message: 'تجهیزات با موفقیت حذف شد'
    });
  } catch (error) {
    console.error('Delete equipment error:', error);
    res.status(500).json({ 
      message: 'خطا در حذف تجهیزات' 
    });
  }
});

// Get equipment maintenance history
router.get('/:id/maintenance', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: maintenanceRecords } = await MaintenanceRecord.findAndCountAll({
      where: { equipmentId: req.params.id },
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'firstName', 'lastName', 'username']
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
    console.error('Get equipment maintenance error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت سابقه تعمیرات' 
    });
  }
});

// Get equipment statistics
router.get('/:id/statistics', authenticateToken, async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) {
      return res.status(404).json({ 
        message: 'تجهیزات یافت نشد' 
      });
    }

    const totalMaintenance = await MaintenanceRecord.count({
      where: { equipmentId: req.params.id }
    });

    const completedMaintenance = await MaintenanceRecord.count({
      where: { 
        equipmentId: req.params.id,
        statusId: 3 // completed
      }
    });

    const overdueMaintenance = await MaintenanceRecord.count({
      where: { 
        equipmentId: req.params.id,
        scheduledDate: { [Op.lt]: new Date() },
        statusId: { [Op.ne]: 3 } // not completed
      }
    });

    const totalCost = await MaintenanceRecord.sum('cost', {
      where: { equipmentId: req.params.id }
    });

    const avgDuration = await MaintenanceRecord.avg('actualDuration', {
      where: { 
        equipmentId: req.params.id,
        actualDuration: { [Op.ne]: null }
      }
    });

    res.json({
      totalMaintenance,
      completedMaintenance,
      overdueMaintenance,
      totalCost: totalCost || 0,
      avgDuration: Math.round(avgDuration || 0),
      uptime: equipment.operatingHours,
      age: equipment.getAge(),
      maintenanceStatus: equipment.getMaintenanceStatus()
    });
  } catch (error) {
    console.error('Get equipment statistics error:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت آمار تجهیزات' 
    });
  }
});

module.exports = router;