const { body } = require('express-validator');

const bidValidator = [
  body('bid_amount').notEmpty().withMessage('Bid amount is required').isFloat({ min: 1 }).withMessage('Bid must be at least $1'),
  body('delivery_days').notEmpty().withMessage('Delivery days required').isInt({ min: 1 }).withMessage('Delivery days must be at least 1'),
  body('cover_letter').trim().notEmpty().withMessage('Cover letter is required').isLength({ min: 100, max: 5000 }).withMessage('Cover letter must be between 100 and 5000 characters'),
];

module.exports = { bidValidator };
