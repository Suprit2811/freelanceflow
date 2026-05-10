const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const { isFreelancer, isClient } = require('../middleware/roles');
const { bidValidator } = require('../validators/bid');
const bc = require('../controllers/bidController');

router.get('/my', isAuth, isFreelancer, bc.getMyBids);
router.post('/:projectId', isAuth, isFreelancer, bidValidator, bc.createBid);
router.put('/:id', isAuth, isFreelancer, bc.updateBid);
router.delete('/:id', isAuth, isFreelancer, bc.deleteBid);
router.post('/:id/accept', isAuth, isClient, bc.acceptBid);
router.post('/:id/reject', isAuth, isClient, bc.rejectBid);

module.exports = router;
