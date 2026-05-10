const { Op, fn, col, literal } = require('sequelize');
const { sequelize } = require('../config/database');
const { User, Project, Bid, Review, Notification } = require('../models');
const { AppError } = require('../middleware/errorHandler');

const getStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalUsers, totalClients, totalFreelancers, totalProjects, openProjects, inProgressProjects, completedProjects, totalBids, totalReviews] = await Promise.all([
      User.count(), User.count({ where: { role: 'client' } }), User.count({ where: { role: 'freelancer' } }),
      Project.count(), Project.count({ where: { status: 'open' } }), Project.count({ where: { status: 'in_progress' } }),
      Project.count({ where: { status: 'completed' } }), Bid.count(), Review.count(),
    ]);

    const avgRatingResult = await Review.findOne({ attributes: [[fn('AVG', col('rating')), 'avg']], raw: true });
    const avg_platform_rating = avgRatingResult?.avg ? parseFloat(parseFloat(avgRatingResult.avg).toFixed(1)) : 0;

    const new_users_this_month = await User.count({ where: { created_at: { [Op.gte]: startOfMonth } } });
    const new_projects_this_month = await Project.count({ where: { created_at: { [Op.gte]: startOfMonth } } });

    const topCategoriesRaw = await Project.findAll({
      attributes: ['category', [fn('COUNT', col('id')), 'count']],
      group: ['category'], order: [[fn('COUNT', col('id')), 'DESC']], limit: 5, raw: true,
    });

    const topFreelancersRaw = await Review.findAll({
      attributes: ['reviewee_id', [fn('AVG', col('rating')), 'avg_rating'], [fn('COUNT', col('Review.id')), 'review_count']],
      include: [{ model: User, as: 'reviewee', attributes: ['id', 'full_name', 'avatar_url'], where: { role: 'freelancer' } }],
      group: ['reviewee_id', 'reviewee.id'], order: [[fn('AVG', col('rating')), 'DESC']], limit: 5,
    });

    res.status(200).json({
      success: true, data: {
        total_users: totalUsers, total_clients: totalClients, total_freelancers: totalFreelancers,
        total_projects: totalProjects, open_projects: openProjects, in_progress_projects: inProgressProjects,
        completed_projects: completedProjects, total_bids: totalBids, total_reviews: totalReviews,
        avg_platform_rating, new_users_this_month, new_projects_this_month,
        top_categories: topCategoriesRaw, top_freelancers: topFreelancersRaw,
      },
    });
  } catch (error) { next(error); }
};

const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, is_active, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;
    const where = {};
    if (role) where.role = role;
    if (is_active !== undefined) where.is_active = is_active === 'true';
    if (search) where[Op.or] = [{ full_name: { [Op.iLike]: `%${search}%` } }, { email: { [Op.iLike]: `%${search}%` } }];

    const { count, rows } = await User.findAndCountAll({
      where, attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']], limit: limitNum, offset,
    });
    res.status(200).json({ success: true, data: { users: rows, pagination: { total: count, page: pageNum, limit: limitNum, total_pages: Math.ceil(count / limitNum) } } });
  } catch (error) { next(error); }
};

const toggleUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    await user.update({ is_active: !user.is_active });
    res.status(200).json({ success: true, message: `User ${user.is_active ? 'activated' : 'deactivated'}`, data: { user: user.toJSON() } });
  } catch (error) { next(error); }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    await user.update({ is_active: false });
    res.status(200).json({ success: true, message: 'User soft deleted', data: null });
  } catch (error) { next(error); }
};

const getAdminProjects = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, category, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;
    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (search) where.title = { [Op.iLike]: `%${search}%` };

    const { count, rows } = await Project.findAndCountAll({
      where, include: [
        { model: User, as: 'client', attributes: ['id', 'full_name', 'avatar_url'] },
        { model: User, as: 'assignedFreelancer', attributes: ['id', 'full_name', 'avatar_url'] },
      ],
      order: [['created_at', 'DESC']], limit: limitNum, offset, distinct: true,
    });

    const projectIds = rows.map(p => p.id);
    const bidCounts = await Bid.findAll({
      attributes: ['project_id', [fn('COUNT', col('id')), 'bid_count']],
      where: { project_id: { [Op.in]: projectIds } }, group: ['project_id'], raw: true,
    });
    const bidMap = {};
    bidCounts.forEach(b => { bidMap[b.project_id] = parseInt(b.bid_count); });

    const result = rows.map(p => ({ ...p.toJSON(), bid_count: bidMap[p.id] || 0 }));
    res.status(200).json({ success: true, data: { projects: result, pagination: { total: count, page: pageNum, limit: limitNum, total_pages: Math.ceil(count / limitNum) } } });
  } catch (error) { next(error); }
};

const updateProjectStatus = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) throw new AppError('Project not found', 404);
    const { status } = req.body;
    if (!['open', 'in_progress', 'completed', 'cancelled'].includes(status)) throw new AppError('Invalid status', 400);
    await project.update({ status });
    res.status(200).json({ success: true, message: 'Project status updated', data: { project } });
  } catch (error) { next(error); }
};

const getAdminBids = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const { count, rows } = await Bid.findAndCountAll({
      include: [
        { model: Project, as: 'project', attributes: ['id', 'title', 'status'] },
        { model: User, as: 'freelancer', attributes: ['id', 'full_name', 'avatar_url'] },
      ],
      order: [['created_at', 'DESC']], limit: limitNum, offset: (pageNum - 1) * limitNum,
    });
    res.status(200).json({ success: true, data: { bids: rows, pagination: { total: count, page: pageNum, limit: limitNum, total_pages: Math.ceil(count / limitNum) } } });
  } catch (error) { next(error); }
};

const getAdminReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const { count, rows } = await Review.findAndCountAll({
      include: [
        { model: User, as: 'reviewer', attributes: ['id', 'full_name', 'avatar_url'] },
        { model: User, as: 'reviewee', attributes: ['id', 'full_name', 'avatar_url'] },
        { model: Project, as: 'project', attributes: ['id', 'title'] },
      ],
      order: [['created_at', 'DESC']], limit: limitNum, offset: (pageNum - 1) * limitNum,
    });
    res.status(200).json({ success: true, data: { reviews: rows, pagination: { total: count, page: pageNum, limit: limitNum, total_pages: Math.ceil(count / limitNum) } } });
  } catch (error) { next(error); }
};

module.exports = { getStats, getUsers, toggleUser, deleteUser, getAdminProjects, updateProjectStatus, getAdminBids, getAdminReviews };
