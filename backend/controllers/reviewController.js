const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Review, Project, User } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// @desc    Submit review
// @route   POST /api/reviews
const createReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { project_id, rating, comment } = req.body;

    const project = await Project.findByPk(project_id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.status !== 'completed') {
      throw new AppError('Reviews can only be submitted for completed projects', 400);
    }

    const isClient = project.client_id === req.user.id;
    const isFreelancer = project.assigned_freelancer_id === req.user.id;

    if (!isClient && !isFreelancer) {
      throw new AppError('You are not part of this project', 403);
    }

    // Determine reviewee
    let reviewee_id;
    if (isClient) {
      reviewee_id = project.assigned_freelancer_id;
    } else {
      reviewee_id = project.client_id;
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      where: {
        project_id,
        reviewer_id: req.user.id,
      },
    });

    if (existingReview) {
      throw new AppError('You have already reviewed this project', 409);
    }

    const review = await Review.create({
      project_id,
      reviewer_id: req.user.id,
      reviewee_id,
      rating,
      comment: comment || null,
    });

    const fullReview = await Review.findByPk(review.id, {
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
        {
          model: User,
          as: 'reviewee',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'title'],
        },
      ],
    });

    // Notify reviewee
    const { Notification } = require('../models');
    await Notification.create({
      user_id: reviewee_id,
      title: 'New Review',
      message: `${req.user.full_name} left you a ${rating}-star review on "${project.title}"`,
      type: 'new_review',
      reference_id: review.id,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review: fullReview },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a user
// @route   GET /api/reviews/user/:userId
const getUserReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    const { count, rows: reviews } = await Review.findAndCountAll({
      where: { reviewee_id: req.params.userId },
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'title'],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset,
    });

    // Calculate average rating
    const allReviews = await Review.findAll({
      where: { reviewee_id: req.params.userId },
      attributes: ['rating'],
    });

    const avgRating =
      allReviews.length > 0
        ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1)
        : null;

    res.status(200).json({
      success: true,
      message: 'Reviews fetched successfully',
      data: {
        reviews,
        avg_rating: avgRating ? parseFloat(avgRating) : null,
        total_reviews: count,
        pagination: {
          total: count,
          page: pageNum,
          limit: limitNum,
          total_pages: Math.ceil(count / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a project
// @route   GET /api/reviews/project/:id
const getProjectReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { project_id: req.params.id },
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'full_name', 'avatar_url', 'role'],
        },
        {
          model: User,
          as: 'reviewee',
          attributes: ['id', 'full_name', 'avatar_url', 'role'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({
      success: true,
      message: 'Project reviews fetched successfully',
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
  getProjectReviews,
};
