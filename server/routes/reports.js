const express = require('express');
const { query, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { MaintenanceRecord, Equipment, User, MaintenanceType } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get maintenance reports
router.get('/maintenance', authenticateToken, [
  query('dateFrom').optional().isISO8601().withMessage('تاریخ شروع نامعتبر است'),
  query('dateTo').optional().isISO8601().withMessage('تاریخ پایان نامعتبر است'),
  query('equipmentId').optional().isInt().withMessage('شناسه تجهیزات نامعتبر است'),
  query('typeId').optional().isInt().withMessage('شناسه نوع تعمیرات نامعتبر است')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'پارامترهای گزارش نامعتبر است',
        errors: errors.array()
      });
    }

    const whereClause = {};
    
    if (req.query.dateFrom || req.query.dateTo) {
      whereClause.scheduledDate = {};
      if (req.query.dateFrom) whereClause.scheduledDate[Op.gte] = new Date(req.query.dateFrom);
      if (req.query.dateTo) whereClause.scheduledDate[Op.lte] = new Date(req.query.dateTo);
    }
    
    if (req.query.equipmentId) whereClause.equipmentId = req.query.equipmentId;
    if (req.query.typeId) whereClause.typeId = req.query.typeId;

    const maintenanceRecords = await MaintenanceRecord.findAll({
      where: whereClause,
      include: [
        {
          model: Equipment,
          as: 'equipment',
          attributes: ['id', 'name', 'code', 'category']
        },
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'firstName', 'lastName']
        },
        {
          model: MaintenanceType,
          as: 'type',
          attributes: ['id', 'name', 'category']
        }
      ],
      order: [['scheduledDate', 'DESC']]
    });

    // Calculate statistics
    const totalRecords = maintenanceRecords.length;
    const completedRecords = maintenanceRecords.filter(r => r.statusId === 3).length;
    const totalCost = maintenanceRecords.reduce((sum, r) => sum + (r.cost || 0), 0);
    const totalDuration = maintenanceRecords.reduce((sum, r) => sum + (r.actualDuration || 0), 0);

    res.json({
      maintenanceRecords,
      statistics: {
        totalRecords,
        completedRecords,
        completionRate: totalRecords > 0 ? (completedRecords / totalRecords * 100).toFixed(2) : 0,
        totalCost,
        totalDuration,
        avgCost: totalRecords > 0 ? (totalCost / totalRecords).toFixed(2) : 0,
        avgDuration: totalRecords > 0 ? Math.round(totalDuration / totalRecords) : 0
      }
    });
  } catch (error) {
    console.error('Get maintenance reports error:', error);
    res.status(500).json({ 
      message: 'خطا در تولید گزارش تعمیرات' 
    });
  }
});

// Get equipment performance report
router.get('/equipment-performance', authenticateToken, async (req, res) => {
  try {
    const equipment = await Equipment.findAll({
      include: [
        {
          model: MaintenanceRecord,
          as: 'maintenanceRecords',
          where: { statusId: 3 }, // completed
          required: false
        }
      ]
    });

    const performanceData = equipment.map(eq => {
      const maintenanceCount = eq.maintenanceRecords.length;
      const totalCost = eq.maintenanceRecords.reduce((sum, r) => sum + (r.cost || 0), 0);
      const totalDowntime = eq.maintenanceRecords.reduce((sum, r) => sum + (r.downtime || 0), 0);
      
      return {
        id: eq.id,
        name: eq.name,
        code: eq.code,
        category: eq.category,
        operatingHours: eq.operatingHours,
        maintenanceCount,
        totalCost,
        totalDowntime,
        avgCostPerMaintenance: maintenanceCount > 0 ? (totalCost / maintenanceCount).toFixed(2) : 0,
        uptime: eq.operatingHours > 0 ? ((eq.operatingHours - totalDowntime) / eq.operatingHours * 100).toFixed(2) : 100
      };
    });

    res.json(performanceData);
  } catch (error) {
    console.error('Get equipment performance report error:', error);
    res.status(500).json({ 
      message: 'خطا در تولید گزارش عملکرد تجهیزات' 
    });
  }
});

module.exports = router;