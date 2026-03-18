const express = require('express');
const router = express.Router();
const { submitScore, getLeaderboard, getUserScores } = require('../controllers/scoreController');
const { protect } = require('../middleware/authMiddleware');

router.post('/submit', protect, submitScore);
router.get('/leaderboard', getLeaderboard);
router.get('/user', protect, getUserScores);

module.exports = router;
