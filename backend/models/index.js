const User = require('./User');
const Project = require('./Project');
const Bid = require('./Bid');
const Task = require('./Task');
const Review = require('./Review');
const Notification = require('./Notification');

// ── User <-> Project associations ──
User.hasMany(Project, { foreignKey: 'client_id', as: 'clientProjects' });
Project.belongsTo(User, { foreignKey: 'client_id', as: 'client' });

User.hasMany(Project, { foreignKey: 'assigned_freelancer_id', as: 'freelancerProjects' });
Project.belongsTo(User, { foreignKey: 'assigned_freelancer_id', as: 'assignedFreelancer' });

// ── Project <-> Bid associations ──
Project.hasMany(Bid, { foreignKey: 'project_id', as: 'bids' });
Bid.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(Bid, { foreignKey: 'freelancer_id', as: 'bids' });
Bid.belongsTo(User, { foreignKey: 'freelancer_id', as: 'freelancer' });

// ── Project <-> Task associations ──
Project.hasMany(Task, { foreignKey: 'project_id', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(Task, { foreignKey: 'assigned_to', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

// ── Review associations ──
Project.hasMany(Review, { foreignKey: 'project_id', as: 'reviews' });
Review.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(Review, { foreignKey: 'reviewer_id', as: 'givenReviews' });
Review.belongsTo(User, { foreignKey: 'reviewer_id', as: 'reviewer' });

User.hasMany(Review, { foreignKey: 'reviewee_id', as: 'receivedReviews' });
Review.belongsTo(User, { foreignKey: 'reviewee_id', as: 'reviewee' });

// ── Notification associations ──
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  Project,
  Bid,
  Task,
  Review,
  Notification,
};
