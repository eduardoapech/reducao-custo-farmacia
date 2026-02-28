const { DataTypes } = require('sequelize');
const { sequelize } = require('../shared/db');

const Purchase = sequelize.define(
  'Purchase',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true
    },
    medicine_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    unit_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    total_cost: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    purchased_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    document_key: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    document_url: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    tableName: 'purchases',
    timestamps: false
  }
);

module.exports = { Purchase };
