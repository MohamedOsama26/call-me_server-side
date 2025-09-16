const Booking = require('../models/Booking');
const Result = require('../models/Result');
const {AppError} = require("../middleware/error.handler");

const getBookingPageData = async (req, res) => {

    const userId = req.user._id || req.user.sub;

    const upcomingBookings = await Promise.all([
        Booking.find({userId, isArchived: false, status: {$in: ['pending', 'confirmed']}})
            .populate({
                path: 'analyses',
                select: 'name',
                options: {limit: 2}
            })

            .select('_id visitType scheduledDateTime status analyses')
            .sort({scheduledDateTime: -1})
            .limit(2)
            .lean(),
        Booking.countDocuments({userId})
    ]);

    // Format response to include only first 2 test names
    const formattedBookings = upcomingBookings[0].map(booking => ({
        id: booking._id,
        testNames: booking.analyses ? booking.analyses.slice(0, 2).map(analysis => analysis.name) : [],
        visitType: booking.visitType,
        dateTime: booking.scheduledDateTime,
        status: booking.status
    }));

    console.log(formattedBookings);
    res.status(200).json({
        success: true,
        data: formattedBookings,
    });


}

const getRecentReports = async (req, res) => {
    const userId = req.user._id || req.user.sub;
    console.log(userId);
    const recentReports = await Result.find({user: userId}).sort('-date').limit(2);
    res.json({
        success: true,
        data: recentReports,
    });
}

module.exports = {
    getBookingPageData,
    getRecentReports
};