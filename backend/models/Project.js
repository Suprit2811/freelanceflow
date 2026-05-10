const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Project title is required' },
      len: { args: [5, 200], msg: 'Title must be between 5 and 200 characters' },
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Project description is required' },
    },
  },
  client_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  category: {
    type: DataTypes.ENUM(
      'web_development',
      'mobile_development',
      'design',
      'writing',
      'marketing',
      'data_science',
      'other'
    ),
    allowNull: false,
  },
  budget_type: {
    type: DataTypes.ENUM('fixed', 'hourly'),
    allowNull: false,
  },
  budget_min: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  budget_max: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  deadline: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('open', 'in_progress', 'completed', 'cancelled'),
    defaultValue: 'open',
  },
  required_skills: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  experience_level: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'expert'),
    allowNull: false,
    defaultValue: 'intermediate',
  },
  assigned_freelancer_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
}, {
  tableName: 'projects',
  timestamps: true,
  underscored: true,
});

module.exports = Project;
