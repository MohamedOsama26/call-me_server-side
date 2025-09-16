const Result = require('../models/Result');

const allResults = async (req, res) => {
    try {
        const userId = req.user._id || req.user.sub;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User authentication failed - no user ID found'
            });
        }

        const [results, total] = await Promise.all([
            Result.find({ userId })
                .select('_id title type date status pdfUrl createdAt')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Result.countDocuments({ userId })
        ]);

        res.status(200).json({
            success: true,
            data: results,
            pagination: {
                page,
                limit,
                total,
                hasNextPage: page * limit < total,
            },
        });
    } catch (error) {
        console.error('Error fetching results:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch results',
            error: error.message
        });
    }
}

module.exports = { allResults };
