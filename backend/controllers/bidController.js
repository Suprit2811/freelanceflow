const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Bid, Project, User, Review, Notification } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// @desc    Get all bids by logged-in freelancer
// @route   GET /api/bids/my
const getMyBids = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    const where = { freelancer_id: req.user.id };
    if (status && status !== 'all') {
      where.status = status;
    }

    const { count, rows: bids } = await Bid.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'title', 'category', 'budget_min', 'budget_max', 'status', 'deadline', 'assigned_freelancer_id'],
          include: [
            {
              model: User,
              as: 'client',
              attributes: ['id', 'full_name', 'avatar_url'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset,
    });

    res.status(200).json({
      success: true,
      message: 'Your bids fetched successfully',
      data: {
        bids,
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

// @desc    Submit a bid
// @route   POST /api/bids/:projectId
const createBid = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const project = await Project.findByPk(req.params.projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.status !== 'open') {
      throw new AppError('Cannot bid on a project that is not open', 400);
    }

    if (project.client_id === req.user.id) {
      throw new AppError('Cannot bid on your own project', 400);
    }

    // Check for existing bid
    const existingBid = await Bid.findOne({
      where: {
        project_id: req.params.projectId,
        freelancer_id: req.user.id,
      },
    });

    if (existingBid) {
      throw new AppError('You have already submitted a bid for this project', 409);
    }

    const { bid_amount, delivery_days, cover_letter } = req.body;

    // Warn if bid is outside budget range (but don't block)
    let warning = null;
    const budgetMin = parseFloat(project.budget_min);
    const budgetMax = parseFloat(project.budget_max);
    if (bid_amount < budgetMin || bid_amount > budgetMax) {
      warning = `Your bid amount is outside the project budget range ($${budgetMin} - $${budgetMax})`;
    }

    const bid = await Bid.create({
      project_id: req.params.projectId,
      freelancer_id: req.user.id,
      bid_amount,
      delivery_days,
      cover_letter,
    });

    // Notify client
    await Notification.create({
      user_id: project.client_id,
      title: 'New Bid Received',
      message: `${req.user.full_name} submitted a bid of $${bid_amount} on "${project.title}"`,
      type: 'bid_received',
      reference_id: bid.id,
    });

    const fullBid = await Bid.findByPk(bid.id, {
      include: [
        {
          model: User,
          as: 'freelancer',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'title'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Bid submitted successfully',
      data: { bid: fullBid, warning },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update bid
// @route   PUT /api/bids/:id
const updateBid = async (req, res, next) => {
  try {
    const bid = await Bid.findByPk(req.params.id);

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    if (bid.freelancer_id !== req.user.id) {
      throw new AppError('You can only edit your own bids', 403);
    }

    if (bid.status !== 'pending') {
      throw new AppError('Can only edit pending bids', 400);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { bid_amount, delivery_days, cover_letter } = req.body;
    const updates = {};
    if (bid_amount !== undefined) updates.bid_amount = bid_amount;
    if (delivery_days !== undefined) updates.delivery_days = delivery_days;
    if (cover_letter !== undefined) updates.cover_letter = cover_letter;

    await bid.update(updates);

    res.status(200).json({
      success: true,
      message: 'Bid updated successfully',
      data: { bid },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Withdraw bid
// @route   DELETE /api/bids/:id
const deleteBid = async (req, res, next) => {
  try {
    const bid = await Bid.findByPk(req.params.id);

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    if (bid.freelancer_id !== req.user.id) {
      throw new AppError('You can only withdraw your own bids', 403);
    }

    if (bid.status !== 'pending') {
      throw new AppError('Can only withdraw pending bids', 400);
    }

    await bid.destroy();

    res.status(200).json({
      success: true,
      message: 'Bid withdrawn successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept a bid
// @route   POST /api/bids/:id/accept
const acceptBid = async (req, res, next) => {
  try {
    const bid = await Bid.findByPk(req.params.id, {
      include: [
        {
          model: Project,
          as: 'project',
        },
        {
          model: User,
          as: 'freelancer',
          attributes: ['id', 'full_name'],
        },
      ],
    });

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    if (bid.project.client_id !== req.user.id) {
      throw new AppError('Only the project owner can accept bids', 403);
    }

    if (bid.status !== 'pending') {
      throw new AppError('This bid has already been actioned', 400);
    }

    if (bid.project.status !== 'open') {
      throw new AppError('Cannot accept bids on a project that is not open', 400);
    }

    // Accept this bid
    await bid.update({ status: 'accepted' });

    // Reject all other bids
    const rejectedBids = await Bid.findAll({
      where: {
        project_id: bid.project_id,
        id: { [Op.ne]: bid.id },
        status: 'pending',
      },
    });

    await Bid.update(
      { status: 'rejected' },
      {
        where: {
          project_id: bid.project_id,
          id: { [Op.ne]: bid.id },
          status: 'pending',
        },
      }
    );

    // Update project status
    await bid.project.update({
      status: 'in_progress',
      assigned_freelancer_id: bid.freelancer_id,
    });

    // Notify accepted freelancer
    await Notification.create({
      user_id: bid.freelancer_id,
      title: 'Bid Accepted!',
      message: `Your bid on "${bid.project.title}" has been accepted! You can now start working.`,
      type: 'bid_accepted',
      reference_id: bid.id,
    });

    // Notify rejected freelancers
    for (const rejectedBid of rejectedBids) {
      await Notification.create({
        user_id: rejectedBid.freelancer_id,
        title: 'Bid Not Selected',
        message: `Another freelancer was selected for "${bid.project.title}". Keep bidding!`,
        type: 'bid_rejected',
        reference_id: rejectedBid.id,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Bid accepted successfully',
      data: { bid },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a bid
// @route   POST /api/bids/:id/reject
const rejectBid = async (req, res, next) => {
  try {
    const bid = await Bid.findByPk(req.params.id, {
      include: [{ model: Project, as: 'project' }],
    });

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    if (bid.project.client_id !== req.user.id) {
      throw new AppError('Only the project owner can reject bids', 403);
    }

    if (bid.status !== 'pending') {
      throw new AppError('This bid has already been actioned', 400);
    }

    await bid.update({ status: 'rejected' });

    // Notify freelancer
    await Notification.create({
      user_id: bid.freelancer_id,
      title: 'Bid Rejected',
      message: `Your bid on "${bid.project.title}" was not selected.`,
      type: 'bid_rejected',
      reference_id: bid.id,
    });

    res.status(200).json({
      success: true,
      message: 'Bid rejected',
      data: { bid },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyBids,
  createBid,
  updateBid,
  deleteBid,
  acceptBid,
  rejectBid,
};
