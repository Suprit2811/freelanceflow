const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const { isClient, isClientOrAdmin } = require('../middleware/roles');
const { projectValidator } = require('../validators/project');
const pc = require('../controllers/projectController');

router.get('/', pc.getProjects);
router.get('/my', isAuth, pc.getMyProjects);
router.get('/:id', pc.getProject);
router.post('/', isAuth, isClient, projectValidator, pc.createProject);
router.put('/:id', isAuth, isClient, pc.updateProject);
router.delete('/:id', isAuth, isClientOrAdmin, pc.deleteProject);
router.get('/:id/bids', isAuth, pc.getProjectBids);
router.get('/:id/tasks', isAuth, pc.getProjectTasks);
router.post('/:id/complete', isAuth, isClient, pc.completeProject);
router.post('/:id/cancel', isAuth, isClientOrAdmin, pc.cancelProject);

module.exports = router;
