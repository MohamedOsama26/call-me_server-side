const Feedback = require('../models/Feedback');

/**
 * Submit user feedback
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const submitFeedback = async (req, res) => {
    const {userId, message, rating} = req.body;

    if (!userId || !message) {
        return res.status(400).json({error: 'User ID and message are required'});
    }

    try {
        const feedback = new Feedback({
            userId,
            message,
            rating
        });

        await feedback.save();
        res.status(200).json({message: 'Feedback submitted successfully', feedback});
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({error: 'Internal server error'});
    }
};

module.exports = {
    submitFeedback
};