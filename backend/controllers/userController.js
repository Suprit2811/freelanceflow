const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { User, Review, Project } = require('../models');
const { AppError } = require('../middleware/errorHandler');

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) throw new AppError('User not found', 404);

    const reviews = await Review.findAll({ where: { reviewee_id: user.id }, attributes: ['rating'] });
    const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

    let completedProjects = 0;
    if (user.role === 'freelancer') {
      completedProjects = await Project.count({ where: { assigned_freelancer_id: user.id, status: 'completed' } });
    } else if (user.role === 'client') {
      completedProjects = await Project.count({ where: { client_id: user.id, status: 'completed' } });
    }

    const profileData = user.toJSON();
    profileData.avg_rating = avgRating ? parseFloat(avgRating) : null;
    profileData.total_reviews = reviews.length;
    profileData.completed_projects = completedProjects;

    res.status(200).json({ success: true, data: { user: profileData } });
  } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) throw new AppError('User not found', 404);

    const { full_name, bio, skills, hourly_rate, location } = req.body;
    const updates = {};
    if (full_name !== undefined) updates.full_name = full_name;
    if (bio !== undefined) updates.bio = bio;
    if (skills !== undefined) updates.skills = skills;
    if (hourly_rate !== undefined) updates.hourly_rate = hourly_rate;
    if (location !== undefined) updates.location = location;

    await user.update(updates);
    res.status(200).json({ success: true, message: 'Profile updated', data: { user: user.toJSON() } });
  } catch (error) { next(error); }
};

const updateAvatar = async (req, res, next) => {
  try {
    const { avatar_url } = req.body;
    if (!avatar_url) throw new AppError('Avatar URL is required', 400);
    const user = await User.findByPk(req.user.id);
    await user.update({ avatar_url });
    res.status(200).json({ success: true, data: { user: user.toJSON() } });
  } catch (error) { next(error); }
};

const getFreelancers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, skills, hourly_rate_min, hourly_rate_max, location, min_rating, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    const where = { role: 'freelancer', is_active: true };
    if (skills) where.skills = { [Op.overlap]: skills.split(',').map(s => s.trim()) };
    if (hourly_rate_min || hourly_rate_max) {
      where.hourly_rate = {};
      if (hourly_rate_min) where.hourly_rate[Op.gte] = parseFloat(hourly_rate_min);
      if (hourly_rate_max) where.hourly_rate[Op.lte] = parseFloat(hourly_rate_max);
    }
    if (location) where.location = { [Op.iLike]: `%${location}%` };
    if (search) where[Op.or] = [{ full_name: { [Op.iLike]: `%${search}%` } }, { bio: { [Op.iLike]: `%${search}%` } }];

    const { count, rows } = await User.findAndCountAll({
      where, attributes: { exclude: ['password_hash'] },
      include: [{ model: Review, as: 'receivedReviews', attributes: ['rating'] }],
      order: [['created_at', 'DESC']], limit: limitNum, offset, distinct: true,
    });

    let result = rows.map(f => {
      const d = f.toJSON();
      const revs = d.receivedReviews || [];
      const avg = revs.length > 0 ? (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1) : null;
      return { ...d, avg_rating: avg ? parseFloat(avg) : null, total_reviews: revs.length, receivedReviews: undefined };
    });

    if (min_rating) result = result.filter(f => f.avg_rating !== null && f.avg_rating >= parseFloat(min_rating));

    res.status(200).json({
      success: true, data: {
        freelancers: result,
        pagination: { total: count, page: pageNum, limit: limitNum, total_pages: Math.ceil(count / limitNum) },
      },
    });
  } catch (error) { next(error); }
};

module.exports = { getUserProfile, updateProfile, updateAvatar, getFreelancers };
