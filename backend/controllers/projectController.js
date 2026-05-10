const { Op, fn, col, literal } = require('sequelize');
const { validationResult } = require('express-validator');
const { Project, User, Bid, Task, Review, Notification } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// @desc    List all open projects (public, paginated)
// @route   GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      budget_min,
      budget_max,
      experience_level,
      skills,
      status = 'open',
      search,
      sort = 'newest',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (category) {
      where.category = category;
    }

    if (budget_min || budget_max) {
      where.budget_max = {};
      if (budget_min) where.budget_max[Op.gte] = parseFloat(budget_min);
      if (budget_max) where.budget_max[Op.lte] = parseFloat(budget_max);
    }

    if (experience_level) {
      where.experience_level = experience_level;
    }

    if (skills) {
      const skillArr = skills.split(',').map((s) => s.trim());
      where.required_skills = { [Op.overlap]: skillArr };
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    // Build order clause
    let order;
    switch (sort) {
      case 'oldest':
        order = [['created_at', 'ASC']];
        break;
      case 'budget_high':
        order = [['budget_max', 'DESC']];
        break;
      case 'budget_low':
        order = [['budget_min', 'ASC']];
        break;
      case 'deadline_soon':
        order = [['deadline', 'ASC']];
        break;
      default:
        order = [['created_at', 'DESC']];
    }

    const { count, rows: projects } = await Project.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'full_name', 'avatar_url'],
          include: [
            {
              model: Review,
              as: 'receivedReviews',
              attributes: ['rating'],
            },
          ],
        },
      ],
      order,
      limit: limitNum,
      offset,
      distinct: true,
    });

    // Get bid counts
    const projectIds = projects.map((p) => p.id);
    const bidCounts = await Bid.findAll({
      attributes: ['project_id', [fn('COUNT', col('id')), 'bid_count']],
      where: { project_id: { [Op.in]: projectIds } },
      group: ['project_id'],
      raw: true,
    });

    const bidCountMap = {};
    bidCounts.forEach((b) => {
      bidCountMap[b.project_id] = parseInt(b.bid_count);
    });

    const result = projects.map((p) => {
      const project = p.toJSON();
      const reviews = project.client?.receivedReviews || [];
      const avgRating =
        reviews.length > 0
          ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
          : null;

      const daysRemaining = Math.ceil(
        (new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24)
      );

      return {
        ...project,
        bid_count: bidCountMap[project.id] || 0,
        days_remaining: daysRemaining,
        client: {
          ...project.client,
          avg_rating: avgRating ? parseFloat(avgRating) : null,
          receivedReviews: undefined,
        },
      };
    });

    res.status(200).json({
      success: true,
      message: 'Projects fetched successfully',
      data: {
        projects: result,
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

// @desc    Get single project with bids count, client info
// @route   GET /api/projects/:id
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'full_name', 'avatar_url', 'location', 'created_at'],
          include: [
            {
              model: Review,
              as: 'receivedReviews',
              attributes: ['rating'],
            },
          ],
        },
        {
          model: User,
          as: 'assignedFreelancer',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
    });

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const bidCount = await Bid.count({ where: { project_id: project.id } });
    const clientProjects = await Project.count({ where: { client_id: project.client_id } });

    const reviews = project.client?.receivedReviews || [];
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : null;

    const daysRemaining = Math.ceil(
      (new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24)
    );

    const result = project.toJSON();
    result.bid_count = bidCount;
    result.days_remaining = daysRemaining;
    result.client = {
      ...result.client,
      avg_rating: avgRating ? parseFloat(avgRating) : null,
      projects_posted: clientProjects,
      receivedReviews: undefined,
    };

    res.status(200).json({
      success: true,
      message: 'Project fetched successfully',
      data: { project: result },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in client's projects
// @route   GET /api/projects/my
const getMyProjects = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    const where = { client_id: req.user.id };

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }

    const { count, rows: projects } = await Project.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'assignedFreelancer',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset,
      distinct: true,
    });

    // Get bid counts and top bidders
    const projectIds = projects.map((p) => p.id);
    const bids = await Bid.findAll({
      where: { project_id: { [Op.in]: projectIds } },
      include: [
        {
          model: User,
          as: 'freelancer',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    const bidDataMap = {};
    bids.forEach((b) => {
      if (!bidDataMap[b.project_id]) {
        bidDataMap[b.project_id] = { count: 0, bidders: [] };
      }
      bidDataMap[b.project_id].count += 1;
      if (bidDataMap[b.project_id].bidders.length < 3) {
        bidDataMap[b.project_id].bidders.push(b.freelancer);
      }
    });

    const result = projects.map((p) => {
      const project = p.toJSON();
      const bidData = bidDataMap[project.id] || { count: 0, bidders: [] };
      const daysRemaining = Math.ceil(
        (new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24)
      );
      return {
        ...project,
        bid_count: bidData.count,
        top_bidders: bidData.bidders,
        days_remaining: daysRemaining,
      };
    });

    res.status(200).json({
      success: true,
      message: 'Your projects fetched successfully',
      data: {
        projects: result,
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

// @desc    Create new project
// @route   POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const {
      title,
      description,
      category,
      budget_type,
      budget_min,
      budget_max,
      deadline,
      required_skills,
      experience_level,
    } = req.body;

    const project = await Project.create({
      title,
      description,
      category,
      budget_type,
      budget_min,
      budget_max,
      deadline,
      required_skills: required_skills || [],
      experience_level: experience_level || 'intermediate',
      client_id: req.user.id,
    });

    const fullProject = await Project.findByPk(project.id, {
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project: fullProject },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.client_id !== req.user.id) {
      throw new AppError('You can only edit your own projects', 403);
    }

    if (project.status !== 'open') {
      throw new AppError('Cannot edit project once it is in progress', 400);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'budget_type',
      'budget_min',
      'budget_max',
      'deadline',
      'required_skills',
      'experience_level',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    await project.update(updates);

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.client_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to delete this project', 403);
    }

    if (project.status !== 'open') {
      throw new AppError('Can only delete projects with open status', 400);
    }

    // Delete related bids
    await Bid.destroy({ where: { project_id: project.id } });
    await project.destroy();

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bids for a project
// @route   GET /api/projects/:id/bids
const getProjectBids = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.client_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Only the project owner can view bids', 403);
    }

    const { sort = 'newest' } = req.query;

    let order;
    switch (sort) {
      case 'lowest':
        order = [['bid_amount', 'ASC']];
        break;
      case 'highest_rated':
        order = [['created_at', 'DESC']]; // Will re-sort after fetching
        break;
      default:
        order = [['created_at', 'DESC']];
    }

    const bids = await Bid.findAll({
      where: { project_id: req.params.id },
      include: [
        {
          model: User,
          as: 'freelancer',
          attributes: ['id', 'full_name', 'avatar_url', 'location', 'skills', 'hourly_rate'],
          include: [
            {
              model: Review,
              as: 'receivedReviews',
              attributes: ['rating'],
            },
          ],
        },
      ],
      order,
    });

    const result = bids.map((b) => {
      const bid = b.toJSON();
      const reviews = bid.freelancer?.receivedReviews || [];
      const avgRating =
        reviews.length > 0
          ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
          : null;
      return {
        ...bid,
        freelancer: {
          ...bid.freelancer,
          avg_rating: avgRating ? parseFloat(avgRating) : null,
          receivedReviews: undefined,
        },
      };
    });

    // Sort by rating if requested
    if (sort === 'highest_rated') {
      result.sort((a, b) => (b.freelancer?.avg_rating || 0) - (a.freelancer?.avg_rating || 0));
    }

    res.status(200).json({
      success: true,
      message: 'Bids fetched successfully',
      data: {
        project: {
          id: project.id,
          title: project.title,
          budget_min: project.budget_min,
          budget_max: project.budget_max,
          deadline: project.deadline,
          status: project.status,
        },
        bids: result,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks for a project
// @route   GET /api/projects/:id/tasks
const getProjectTasks = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    // Only client or assigned freelancer can view tasks
    const isClient = project.client_id === req.user.id;
    const isFreelancer = project.assigned_freelancer_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isFreelancer && !isAdmin) {
      throw new AppError('Not authorized to view tasks for this project', 403);
    }

    const tasks = await Task.findAll({
      where: { project_id: req.params.id },
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
      order: [
        ['status', 'ASC'],
        ['order_index', 'ASC'],
      ],
    });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const allCompleted = totalTasks > 0 && completedTasks === totalTasks;

    res.status(200).json({
      success: true,
      message: 'Tasks fetched successfully',
      data: {
        tasks,
        summary: {
          total: totalTasks,
          completed: completedTasks,
          all_completed: allCompleted,
          suggest_complete: allCompleted && project.status === 'in_progress',
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark project as completed
// @route   POST /api/projects/:id/complete
const completeProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.client_id !== req.user.id) {
      throw new AppError('Only the project owner can mark it as completed', 403);
    }

    if (project.status !== 'in_progress') {
      throw new AppError('Only in-progress projects can be marked as completed', 400);
    }

    await project.update({ status: 'completed' });

    // Notify freelancer
    if (project.assigned_freelancer_id) {
      await Notification.create({
        user_id: project.assigned_freelancer_id,
        title: 'Project Completed',
        message: `The project "${project.title}" has been marked as completed.`,
        type: 'project_completed',
        reference_id: project.id,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project marked as completed',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel project
// @route   POST /api/projects/:id/cancel
const cancelProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.client_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to cancel this project', 403);
    }

    if (project.status === 'completed' || project.status === 'cancelled') {
      throw new AppError('Cannot cancel a completed or already cancelled project', 400);
    }

    await project.update({ status: 'cancelled' });

    // Notify freelancer if assigned
    if (project.assigned_freelancer_id) {
      await Notification.create({
        user_id: project.assigned_freelancer_id,
        title: 'Project Cancelled',
        message: `The project "${project.title}" has been cancelled.`,
        type: 'project_completed',
        reference_id: project.id,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project cancelled successfully',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  getProject,
  getMyProjects,
  createProject,
  updateProject,
  deleteProject,
  getProjectBids,
  getProjectTasks,
  completeProject,
  cancelProject,
};
