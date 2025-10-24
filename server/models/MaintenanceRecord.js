const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MaintenanceRecord = sequelize.define('MaintenanceRecord', {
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
  statusId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'MaintenanceStatus',
      key: 'id'
    }
  },
  assignedTo: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'User',
      key: 'id'
    }
  },
  workOrderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'WorkOrder',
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
  scheduledDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  actualDuration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true,
    validate: {
      min: 0
    }
  },
  estimatedDuration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true,
    validate: {
      min: 0
    }
  },
  cost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  partsUsed: {
    type: DataTypes.JSON,
    allowNull: true
  },
  laborHours: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    allowNull: false,
    defaultValue: 'medium'
  },
  cause: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  solution: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  recommendations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  attachments: {
    type: DataTypes.JSON,
    allowNull: true
  },
  isEmergency: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  downtime: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true,
    validate: {
      min: 0
    }
  }
}, {
  tableName: 'maintenance_records',
  timestamps: true
});

// Instance methods
MaintenanceRecord.prototype.getDuration = function() {
  if (this.startDate && this.endDate) {
    return Math.round((new Date(this.endDate) - new Date(this.startDate)) / (1000 * 60));
  }
  return this.actualDuration || 0;
};

MaintenanceRecord.prototype.isOverdue = function() {
  if (!this.scheduledDate) return false;
  return new Date() > new Date(this.scheduledDate) && this.statusId !== 3; // 3 = completed
};

MaintenanceRecord.prototype.getStatusText = function() {
  const statusMap = {
    1: 'برنامه‌ریزی شده',
    2: 'در حال انجام',
    3: 'تکمیل شده',
    4: 'لغو شده',
    5: 'در انتظار قطعات'
  };
  return statusMap[this.statusId] || 'نامشخص';
};

module.exports = MaintenanceRecord;