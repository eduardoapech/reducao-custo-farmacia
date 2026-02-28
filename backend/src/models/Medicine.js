const { DataTypes } = require('sequelize');
const { sequelize } = require('../shared/db');

const Medicine = sequelize.define(
  'Medicine',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    supplier_name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    purchase_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    sale_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    expiry_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    tableName: 'medicines',
    timestamps: false
  }
);

module.exports = { Medicine };
