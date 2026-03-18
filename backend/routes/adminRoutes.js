const express = require('express');
const router = express.Router();
const { getUsers, deleteUser, getScores, resetLeaderboard, getStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.delete('/user/:id', deleteUser);
router.get('/scores', getScores);
router.delete('/reset-leaderboard', resetLeaderboard);
router.get('/stats', getStats);

module.exports = router;
