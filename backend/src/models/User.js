const { DataTypes } = require('sequelize');
const { sequelize } = require('../shared/db');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true
    },
    username: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true
    },
    password_hash: {
      type: DataTypes.STRING(120),
      allowNull: false
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    tableName: 'users',
    timestamps: false
  }
);

module.exports = { User };
