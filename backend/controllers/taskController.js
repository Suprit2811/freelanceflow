const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Task, Project, User } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// @desc    Get all tasks for a project
// @route   GET /api/tasks/project/:projectId
const getProjectTasks = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const isClient = project.client_id === req.user.id;
    const isFreelancer = project.assigned_freelancer_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isFreelancer && !isAdmin) {
      throw new AppError('Not authorized to view tasks', 403);
    }

    const tasks = await Task.findAll({
      where: { project_id: req.params.projectId },
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
      order: [
        ['order_index', 'ASC'],
        ['created_at', 'ASC'],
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
        project: {
          id: project.id,
          title: project.title,
          status: project.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/tasks/project/:projectId
const createTask = async (req, res, next) => {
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

    if (project.client_id !== req.user.id) {
      throw new AppError('Only the project owner can create tasks', 403);
    }

    if (project.status !== 'in_progress') {
      throw new AppError('Tasks can only be created on in-progress projects', 400);
    }

    // Get the next order_index
    const maxOrder = await Task.max('order_index', {
      where: { project_id: req.params.projectId },
    });

    const { title, description, priority, due_date } = req.body;

    const task = await Task.create({
      project_id: req.params.projectId,
      title,
      description: description || null,
      priority: priority || 'medium',
      due_date: due_date || null,
      assigned_to: project.assigned_freelancer_id,
      order_index: (maxOrder || 0) + 1,
    });

    const fullTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task: fullTask },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task details
// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Project, as: 'project' }],
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    const isClient = task.project.client_id === req.user.id;
    const isFreelancer = task.assigned_to === req.user.id;

    if (!isClient && !isFreelancer) {
      throw new AppError('Not authorized to update this task', 403);
    }

    const { title, description, priority, due_date } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (due_date !== undefined) updates.due_date = due_date;

    await task.update(updates);

    const fullTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: { task: fullTask },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status
// @route   PUT /api/tasks/:id/status
const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Project, as: 'project' }],
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    const { status } = req.body;
    const isClient = task.project.client_id === req.user.id;
    const isFreelancer = task.assigned_to === req.user.id;

    if (!isClient && !isFreelancer) {
      throw new AppError('Not authorized to update this task status', 403);
    }

    // Validate status transitions
    if (status === 'in_review' && !isFreelancer) {
      throw new AppError('Only the assigned freelancer can move task to in_review', 403);
    }

    if (status === 'completed' && task.status === 'in_review' && !isClient) {
      throw new AppError('Only the client can approve and complete a task', 403);
    }

    await task.update({ status });

    // Check if all tasks are completed
    const allTasks = await Task.findAll({
      where: { project_id: task.project_id },
    });

    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter((t) => t.status === 'completed').length;
    const allCompleted = totalTasks > 0 && completedTasks === totalTasks;

    const fullTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'full_name', 'avatar_url'],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'Task status updated',
      data: {
        task: fullTask,
        summary: {
          total: totalTasks,
          completed: completedTasks,
          all_completed: allCompleted,
          suggest_complete: allCompleted && task.project.status === 'in_progress',
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reorder tasks
// @route   PUT /api/tasks/:id/reorder
const reorderTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Project, as: 'project' }],
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.project.client_id !== req.user.id) {
      throw new AppError('Only the project owner can reorder tasks', 403);
    }

    const { order_index } = req.body;
    await task.update({ order_index });

    res.status(200).json({
      success: true,
      message: 'Task reordered',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Project, as: 'project' }],
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.project.client_id !== req.user.id) {
      throw new AppError('Only the project owner can delete tasks', 403);
    }

    await task.destroy();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjectTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  reorderTask,
  deleteTask,
};
