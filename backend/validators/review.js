const { body } = require('express-validator');

const reviewValidator = [
  body('project_id').notEmpty().withMessage('Project ID is required').isUUID().withMessage('Invalid project ID'),
  body('rating').notEmpty().withMessage('Rating is required').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('comment').optional().trim().isLength({ max: 2000 }).withMessage('Comment must be under 2000 characters'),
];

module.exports = { reviewValidator };
