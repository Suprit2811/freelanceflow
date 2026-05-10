const { body } = require('express-validator');

const taskValidator = [
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ min: 2, max: 200 }).withMessage('Title must be between 2 and 200 characters'),
  body('description').optional().trim(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('due_date').optional().isDate().withMessage('Must be a valid date'),
];

module.exports = { taskValidator };
