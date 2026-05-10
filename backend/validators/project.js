const { body } = require('express-validator');

const projectValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 10, max: 200 }).withMessage('Title must be between 10 and 200 characters'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 100 }).withMessage('Description must be at least 100 characters'),
  body('category').notEmpty().withMessage('Category is required').isIn(['web_development', 'mobile_development', 'design', 'writing', 'marketing', 'data_science', 'other']).withMessage('Invalid category'),
  body('budget_type').notEmpty().withMessage('Budget type is required').isIn(['fixed', 'hourly']).withMessage('Budget type must be fixed or hourly'),
  body('budget_min').notEmpty().withMessage('Minimum budget is required').isFloat({ min: 1 }).withMessage('Minimum budget must be at least $1'),
  body('budget_max').notEmpty().withMessage('Maximum budget is required').isFloat({ min: 1 }).withMessage('Maximum budget must be at least $1'),
  body('deadline').notEmpty().withMessage('Deadline is required').isDate().withMessage('Must be a valid date'),
  body('required_skills').optional().isArray().withMessage('Skills must be an array'),
  body('experience_level').optional().isIn(['beginner', 'intermediate', 'expert']).withMessage('Invalid experience level'),
];

module.exports = { projectValidator };
