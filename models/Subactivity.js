const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Subactivity = sequelize.define('Subactivity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  code: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  weight_bid: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  weight_ofsem: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
});

module.exports = Subactivity;
