const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const { taskValidator } = require('../validators/task');
const tc = require('../controllers/taskController');

router.get('/project/:projectId', isAuth, tc.getProjectTasks);
router.post('/project/:projectId', isAuth, taskValidator, tc.createTask);
router.put('/:id', isAuth, tc.updateTask);
router.put('/:id/status', isAuth, tc.updateTaskStatus);
router.put('/:id/reorder', isAuth, tc.reorderTask);
router.delete('/:id', isAuth, tc.deleteTask);

module.exports = router;
