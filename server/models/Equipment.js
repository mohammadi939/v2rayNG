const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Equipment = sequelize.define('Equipment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [2, 100]
    }
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      len: [2, 50]
    }
  },
  category: {
    type: DataTypes.ENUM('excavator', 'truck', 'drill', 'crusher', 'conveyor', 'generator', 'pump', 'other'),
    allowNull: false
  },
  manufacturer: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  model: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  serialNumber: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  yearOfManufacture: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1900,
      max: new Date().getFullYear() + 1
    }
  },
  location: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('operational', 'maintenance', 'out_of_service', 'retired'),
    allowNull: false,
    defaultValue: 'operational'
  },
  criticality: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    allowNull: false,
    defaultValue: 'medium'
  },
  purchaseDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  warrantyExpiry: {
    type: DataTypes.DATE,
    allowNull: true
  },
  operatingHours: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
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
  maintenanceInterval: {
    type: DataTypes.INTEGER, // in hours
    allowNull: true,
    validate: {
      min: 1
    }
  },
  specifications: {
    type: DataTypes.JSON,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'equipment',
  timestamps: true
});

// Instance methods
Equipment.prototype.getAge = function() {
  if (this.yearOfManufacture) {
    return new Date().getFullYear() - this.yearOfManufacture;
  }
  return null;
};

Equipment.prototype.isOverdueForMaintenance = function() {
  if (!this.nextMaintenanceDate) return false;
  return new Date() > new Date(this.nextMaintenanceDate);
};

Equipment.prototype.getMaintenanceStatus = function() {
  if (this.status === 'maintenance') return 'در حال تعمیر';
  if (this.status === 'out_of_service') return 'خارج از سرویس';
  if (this.status === 'retired') return 'بازنشسته';
  if (this.isOverdueForMaintenance()) return 'نیاز به تعمیر';
  return 'عملیاتی';
};

module.exports = Equipment;