const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roles');
const ac = require('../controllers/adminController');

router.use(isAuth, isAdmin);

router.get('/stats', ac.getStats);
router.get('/users', ac.getUsers);
router.put('/users/:id/toggle', ac.toggleUser);
router.delete('/users/:id', ac.deleteUser);
router.get('/projects', ac.getAdminProjects);
router.put('/projects/:id/status', ac.updateProjectStatus);
router.get('/bids', ac.getAdminBids);
router.get('/reviews', ac.getAdminReviews);

module.exports = router;
