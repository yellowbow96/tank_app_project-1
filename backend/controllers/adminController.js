const User = require('../models/User');
const Score = require('../models/Score');

exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        await User.findByIdAndDelete(req.params.id);
        // Also delete their scores
        await Score.deleteMany({ userId: req.params.id });

        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getScores = async (req, res) => {
    try {
        const scores = await Score.find().populate('userId', 'username email');
        res.json({ success: true, data: scores });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.resetLeaderboard = async (req, res) => {
    try {
        await Score.deleteMany({});
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalGamesPlayed = await Score.countDocuments();
        const highestScoreDoc = await Score.findOne().sort({ score: -1 });

        res.json({
            success: true,
            data: {
                totalUsers,
                totalGamesPlayed,
                highestScore: highestScoreDoc ? highestScoreDoc.score : 0
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
