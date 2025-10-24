const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MaintenanceType = sequelize.define('MaintenanceType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      len: [2, 100]
    }
  },
  nameEn: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM('preventive', 'corrective', 'predictive', 'emergency'),
    allowNull: false
  },
  defaultDuration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true,
    validate: {
      min: 1
    }
  },
  defaultInterval: {
    type: DataTypes.INTEGER, // in hours
    allowNull: true,
    validate: {
      min: 1
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  color: {
    type: DataTypes.STRING(7), // hex color code
    allowNull: true,
    validate: {
      is: /^#[0-9A-F]{6}$/i
    }
  },
  icon: {
    type: DataTypes.STRING(50),
    allowNull: true
  }
}, {
  tableName: 'maintenance_types',
  timestamps: true
});

module.exports = MaintenanceType;