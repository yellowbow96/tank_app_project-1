const Score = require('../models/Score');

exports.submitScore = async (req, res) => {
    try {
        const { score, mode } = req.body;

        if (score === undefined || !mode) {
            return res.status(400).json({ success: false, error: 'Please provide score and mode' });
        }

        const newScore = new Score({
            userId: req.user.id,
            score,
            mode
        });

        await newScore.save();

        res.status(201).json({
            success: true,
            data: newScore
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getLeaderboard = async (req, res) => {
    try {
        const scores = await Score.find()
            .sort({ score: -1 })
            .limit(10)
            .populate('userId', 'username');

        res.json({
            success: true,
            data: scores
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getUserScores = async (req, res) => {
    try {
        const scores = await Score.find({ userId: req.user.id }).sort({ date: -1 });

        res.json({
            success: true,
            data: scores
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
