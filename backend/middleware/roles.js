const { AppError } = require('./errorHandler');

const isClient = (req, res, next) => {
  if (req.user.role !== 'client') {
    return next(new AppError('Access denied. Client role required.', 403));
  }
  next();
};

const isFreelancer = (req, res, next) => {
  if (req.user.role !== 'freelancer') {
    return next(new AppError('Access denied. Freelancer role required.', 403));
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return next(new AppError('Access denied. Admin role required.', 403));
  }
  next();
};

const isClientOrAdmin = (req, res, next) => {
  if (req.user.role !== 'client' && req.user.role !== 'admin') {
    return next(new AppError('Access denied. Client or Admin role required.', 403));
  }
  next();
};

module.exports = { isClient, isFreelancer, isAdmin, isClientOrAdmin };
