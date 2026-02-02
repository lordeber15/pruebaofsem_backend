const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Task = sequelize.define('Task', {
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
  task_responsible_id: {
    type: DataTypes.INTEGER,
    allowNull: true, // Initially nullable to avoid breakage, but UI will enforce
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  progress: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 1 // Internal storage as 0-1
    }
  },
  observations: {
    type: DataTypes.TEXT,
  },
  // Virtual fields for State & DE Calculation
  state: {
    type: DataTypes.VIRTUAL,
    get() {
      const today = new Date();
      // Normalize today to avoid time issues when comparing with DATEONLY
      today.setHours(0,0,0,0);
      
      const start = new Date(this.start_date);
      const end = new Date(this.end_date);
      // Fix timezone offset issues usually present with DATEONLY strings -> Date objects
      // (Simple approach for now: treating string comparison or strict Date handling)
      // Implementation logic:
      // If start > today -> Por empezar
      // If start <= today <= end AND progress < 1 -> En Proceso
      // If end < today AND progress < 1 -> En Retraso
      // Else -> Culminado
      
      // Note: Data coming from DB is string yyyy-mm-dd usually for DATEONLY
      const s = new Date(this.start_date + 'T00:00:00'); 
      const e = new Date(this.end_date + 'T00:00:00');
      
      if (s > today) return 'Por empezar';
      if (this.progress < 1) {
          if (s <= today && today <= e) return 'En Proceso';
          if (e < today) return 'En Retraso';
      }
      return 'Culminado';
    }
  },
  de_bid: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.weight_bid * this.progress;
    }
  },
  de_ofsem: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.weight_ofsem * this.progress;
    }
  }
});

module.exports = Task;
