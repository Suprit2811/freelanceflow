const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const { reviewValidator } = require('../validators/review');
const rc = require('../controllers/reviewController');

router.post('/', isAuth, reviewValidator, rc.createReview);
router.get('/user/:userId', rc.getUserReviews);
router.get('/project/:id', rc.getProjectReviews);

module.exports = router;
