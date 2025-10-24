const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WorkOrder = sequelize.define('WorkOrder', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  workOrderNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 50]
    }
  },
  equipmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Equipment',
      key: 'id'
    }
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'User',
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
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    allowNull: false,
    defaultValue: 'medium'
  },
  status: {
    type: DataTypes.ENUM('open', 'assigned', 'in_progress', 'completed', 'cancelled', 'on_hold'),
    allowNull: false,
    defaultValue: 'open'
  },
  requestedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  scheduledDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completedDate: {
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
  actualDuration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true,
    validate: {
      min: 0
    }
  },
  estimatedCost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  actualCost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  notes: {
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
  }
}, {
  tableName: 'work_orders',
  timestamps: true
});

// Instance methods
WorkOrder.prototype.getDuration = function() {
  if (this.startDate && this.completedDate) {
    return Math.round((new Date(this.completedDate) - new Date(this.startDate)) / (1000 * 60));
  }
  return this.actualDuration || 0;
};

WorkOrder.prototype.isOverdue = function() {
  if (!this.scheduledDate) return false;
  return new Date() > new Date(this.scheduledDate) && !['completed', 'cancelled'].includes(this.status);
};

WorkOrder.prototype.getStatusText = function() {
  const statusMap = {
    'open': 'باز',
    'assigned': 'تخصیص داده شده',
    'in_progress': 'در حال انجام',
    'completed': 'تکمیل شده',
    'cancelled': 'لغو شده',
    'on_hold': 'در انتظار'
  };
  return statusMap[this.status] || 'نامشخص';
};

module.exports = WorkOrder;