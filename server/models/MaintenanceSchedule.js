const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MaintenanceSchedule = sequelize.define('MaintenanceSchedule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  equipmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Equipment',
      key: 'id'
    }
  },
  typeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'MaintenanceType',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      len: [5, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  intervalType: {
    type: DataTypes.ENUM('hours', 'days', 'weeks', 'months'),
    allowNull: false,
    defaultValue: 'hours'
  },
  intervalValue: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  lastMaintenanceDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  nextMaintenanceDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  estimatedDuration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true,
    validate: {
      min: 0
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  autoCreate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  reminderDays: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'maintenance_schedules',
  timestamps: true
});

// Instance methods
MaintenanceSchedule.prototype.calculateNextMaintenance = function() {
  if (!this.lastMaintenanceDate) return null;
  
  const lastDate = new Date(this.lastMaintenanceDate);
  let nextDate = new Date(lastDate);
  
  switch (this.intervalType) {
    case 'hours':
      nextDate.setHours(nextDate.getHours() + this.intervalValue);
      break;
    case 'days':
      nextDate.setDate(nextDate.getDate() + this.intervalValue);
      break;
    case 'weeks':
      nextDate.setDate(nextDate.getDate() + (this.intervalValue * 7));
      break;
    case 'months':
      nextDate.setMonth(nextDate.getMonth() + this.intervalValue);
      break;
  }
  
  return nextDate;
};

MaintenanceSchedule.prototype.isOverdue = function() {
  if (!this.nextMaintenanceDate) return false;
  return new Date() > new Date(this.nextMaintenanceDate);
};

MaintenanceSchedule.prototype.getDaysUntilMaintenance = function() {
  if (!this.nextMaintenanceDate) return null;
  const now = new Date();
  const nextDate = new Date(this.nextMaintenanceDate);
  const diffTime = nextDate - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

module.exports = MaintenanceSchedule;