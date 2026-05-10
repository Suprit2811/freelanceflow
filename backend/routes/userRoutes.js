const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const uc = require('../controllers/userController');

router.get('/profile/:id', uc.getUserProfile);
router.put('/profile', isAuth, uc.updateProfile);
router.put('/avatar', isAuth, uc.updateAvatar);
router.get('/freelancers', uc.getFreelancers);

module.exports = router;
