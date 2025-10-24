const { sequelize } = require('../config/database');

// Import models
const User = require('./User');
const Equipment = require('./Equipment');
const MaintenanceRecord = require('./MaintenanceRecord');
const MaintenanceSchedule = require('./MaintenanceSchedule');
const MaintenanceType = require('./MaintenanceType');
const MaintenanceStatus = require('./MaintenanceStatus');
const Part = require('./Part');
const WorkOrder = require('./WorkOrder');
const Notification = require('./Notification');

// Define associations
const defineAssociations = () => {
  // User associations
  User.hasMany(MaintenanceRecord, { foreignKey: 'assignedTo', as: 'maintenanceRecords' });
  User.hasMany(WorkOrder, { foreignKey: 'createdBy', as: 'createdWorkOrders' });
  User.hasMany(WorkOrder, { foreignKey: 'assignedTo', as: 'assignedWorkOrders' });

  // Equipment associations
  Equipment.hasMany(MaintenanceRecord, { foreignKey: 'equipmentId', as: 'maintenanceRecords' });
  Equipment.hasMany(MaintenanceSchedule, { foreignKey: 'equipmentId', as: 'maintenanceSchedules' });
  Equipment.hasMany(WorkOrder, { foreignKey: 'equipmentId', as: 'workOrders' });
  Equipment.belongsToMany(Part, { through: 'EquipmentParts', as: 'parts' });

  // MaintenanceRecord associations
  MaintenanceRecord.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
  MaintenanceRecord.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignedUser' });
  MaintenanceRecord.belongsTo(MaintenanceType, { foreignKey: 'typeId', as: 'type' });
  MaintenanceRecord.belongsTo(MaintenanceStatus, { foreignKey: 'statusId', as: 'status' });
  MaintenanceRecord.belongsTo(WorkOrder, { foreignKey: 'workOrderId', as: 'workOrder' });

  // MaintenanceSchedule associations
  MaintenanceSchedule.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
  MaintenanceSchedule.belongsTo(MaintenanceType, { foreignKey: 'typeId', as: 'type' });

  // WorkOrder associations
  WorkOrder.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
  WorkOrder.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
  WorkOrder.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignedUser' });
  WorkOrder.hasMany(MaintenanceRecord, { foreignKey: 'workOrderId', as: 'maintenanceRecords' });

  // Part associations
  Part.belongsToMany(Equipment, { through: 'EquipmentParts', as: 'equipment' });

  // Notification associations
  Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
};

// Initialize database
const initDatabase = async () => {
  try {
    defineAssociations();
    await sequelize.sync({ alter: true });
    console.log('✅ مدل‌های پایگاه داده همگام‌سازی شدند');
  } catch (error) {
    console.error('❌ خطا در همگام‌سازی پایگاه داده:', error.message);
  }
};

module.exports = {
  sequelize,
  User,
  Equipment,
  MaintenanceRecord,
  MaintenanceSchedule,
  MaintenanceType,
  MaintenanceStatus,
  Part,
  WorkOrder,
  Notification,
  initDatabase
};