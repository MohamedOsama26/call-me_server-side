const Booking = require('../models/Booking');
const Analysis = require('../models/Analysis');
const Branch = require('../models/Branch');
const Address = require('../models/Address');
const {AppError} = require('../middleware/error.handler');

const escapeRegex = (s = '') => {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Get all bookings
const bookings = async (req, res) => {
    // try {
        console.log('getting bookings for user:', req.user);
        const userId = req.user._id || req.user.sub;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

        if (!userId) {
            throw new AppError('User authentication failed - no user ID found', 401);
        }

        const [bookings, total] = await Promise.all([
            Booking.find({userId, isArchived: false})
                .populate({
                    path: 'analyses',
                    select: 'name',
                    options: {limit: 2}
                })

                .select('_id visitType scheduledDateTime status analyses')
                .sort({scheduledDateTime: -1})
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Booking.countDocuments({userId})
        ]);

        // Format response to include only first 2 test names
        const formattedBookings = bookings.map(booking => ({
            id: booking._id,
            testNames: booking.analyses ? booking.analyses.slice(0, 2).map(analysis => analysis.name) : [],
            visitType: booking.visitType,
            dateTime: booking.scheduledDateTime,
            status: booking.status
        }));

        res.status(200).json({
            success: true,
            data: formattedBookings,
            pagination: {
                page,
                limit,
                total,
                hasNextPage: page * limit < total,
            },
        });
}

// Book a lab visit
const bookLabVisit = async (req, res) => {
    try {
        const {
            branchId,
            analyses,
            scheduledDateTime,
            notes,
        } = req.body;

        // Handle uploaded prescription files
        const prescriptionPaths = req.files ? req.files.map(file => {
            // Return relative path from uploads folder
            return `/uploads/prescriptions/${file.filename}`;
        }) : [];

        if (scheduledDateTime === undefined || !scheduledDateTime) {
            return res.status(400).json({
                success: false,
                message: 'Scheduled date and time is required',
            });
        }

        if (branchId === undefined || branchId === '') {
            return res.status(400).json({
                success: false,
                message: 'Branch ID is required',
            });
        }

        if ((!analyses || analyses.length === 0) && prescriptionPaths.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one test or prescription is required',
            });
        }

        console.log(req.user);
        const booking = new Booking({
            userId: req.user.sub,
            branchId,
            analyses: analyses || [],
            prescriptions: prescriptionPaths,
            scheduledDateTime,
            notes: notes || '',
            visitType: 'labVisit',
        });

        await booking.save();
        res.status(200).json({
            success: true,
            message: 'Lab visit booked successfully',
            data: booking,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error booking lab visit',
            error: error.message,
        });
    }
}

// Book a home visit
const bookHomeVisit = async (req, res) => {
    try {
        const userId = req.user._id || req.user.sub;

        // Handle uploaded prescription files
        const prescriptionPaths = req.files ? req.files.map(file => {
            return `/uploads/prescriptions/${file.filename}`;
        }) : [];

        console.log('User object:', req.user);
        console.log('Extracted userId:', userId);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User authentication failed - no user ID found'
            });
        }


        const {
            homeAddress,
            analyses,
            scheduledDateTime,
            notes,
        } = req.body;

        if (!homeAddress || !homeAddress.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Home address is required'
            });
        }

        if (scheduledDateTime === undefined || !scheduledDateTime) {
            return res.status(400).json({
                success: false,
                message: 'Scheduled date and time is required',
            });
        }

        if ((!analyses || !Array.isArray(analyses) || analyses.length === 0) && prescriptionPaths.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one test or prescription is required',
            });
        }

        const booking = new Booking({
            userId,
            homeAddress,
            visitType: 'homeVisit',
            analyses: analyses || [],
            prescriptions: prescriptionPaths,
            scheduledDateTime,
            notes: notes || '',
        });

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Home visit booked successfully',
            data: booking,
        });

    } catch (error) {
        res.status(500).json({message: 'Error booking home visit', error});
    }
}

// Cancel a booking
const cancelBooking = async (req, res) => {
    try {
        console.log(req);
        const userId = req.user._id || req.user.sub;
        const {bookingId} = req.params;
        console.log(bookingId);
        const booking = await Booking.findById(bookingId);
        if (!booking || booking.userId.toString() !== userId) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking already cancelled'
            });
        }
        booking.status = 'cancelled';
        await booking.save();
        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: booking,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error cancelling booking',
            error: error.message,
        });
    }
}

// Get booking details
const bookingDetails = async (req, res) => {
    try {
        const {bookingId} = req.params;
        const userId = req.user._id || req.user.sub;
        console.log(bookingId);
        console.log(req.user);
        const booking = await Booking.findById(bookingId).populate({
            path: 'analyses',
            select: '_id name testType price'
        }).populate({path: 'branchId', select: '_id name address phone'});
        console.log(booking);
        if (!booking || booking.userId.toString() !== userId) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Booking details fetched successfully',
            data: booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error fetching booking details',
            error: error.message,
        });
    }
}

// Search tests
const searchTests = async (req, res) => {
    try {
        const q = (req.query.query || '').trim();
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 50);

        const filter = {isActive: true};

        let items = [];
        let total = 0;

        if (q) {
            // Fast regex fallback (case-insensitive)
            const rx = new RegExp(escapeRegex(q), 'i');

            // Two-stage: prefix first, then contains (without duplicates)
            const prefix = await Analysis.find({
                ...filter,
                name: {$regex: new RegExp(`^${escapeRegex(q)}`, 'i')}
            }, {name: 1, testType: 1, price: 1})
                .sort({name: 1})
                .limit(limit)
                .lean();

            const remaining = Math.max(limit - prefix.length, 0);
            let contains = [];
            if (remaining > 0) {
                contains = await Analysis.find({...filter, name: rx, id: {$nin: prefix.map(x => x.id)}}, {
                    name: 1,
                    testType: 1,
                    price: 1
                })
                    .sort({name: 1})
                    .limit(remaining)
                    .lean();
            }

            items = [...prefix, ...contains];

            // For accurate pagination with regex, also compute total:
            total = await Analysis.countDocuments({...filter, name: rx});

        } else {
            // No query → return popular/default suggestions (define your own sort)
            items = await Analysis.find(filter, {name: 1, testType: 1, price: 1})
                .sort({ /* popularity: -1, */ name: 1})
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            total = await Analysis.countDocuments(filter);
        }

        res.status(200).json({
            success: true, data: items, pagination: {
                page, limit, total, hasNextPage: page * limit < total,
            },
        });
    } catch (error) {
        console.error('Error searching analyses:', error);
        res.status(500).json({success: false, message: 'Error searching analyses'});
    }
}

// Search branches
const searchBranches = async (req, res) => {
    try {
        const {q} = req.query;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

        let query = {};

        // If search query exists, create search filter
        if (q && q.trim()) {
            const searchRegex = new RegExp(escapeRegex(q.trim()), 'i');
            query = {
                $or: [
                    {name: searchRegex},
                    {address: searchRegex},
                    {phone: searchRegex},
                    {email: searchRegex}
                ]
            };
        }
        // If no query, return all branches (empty query object)

        const [branches, total] = await Promise.all([
            Branch.find(query)
                .select('-createdAt -updatedAt -__v') // Exclude unnecessary fields
                .sort({name: 1})
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Branch.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            data: branches,
            pagination: {
                page,
                limit,
                total,
                hasNextPage: page * limit < total,
            },
        });
    } catch (error) {
        console.error('Error searching branches:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to search branches',
            error: error.message
        });
    }
};

// Search addresses
const searchAddresses = async (req, res) => {
    try {
        const userId = req.user._id; // set by auth middleware
        const q = (req.query.query || '').trim();
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 50);

        const filter = {userId}; // scope to current user only
        if (q) {
            const rx = new RegExp(escapeRegex(q), 'i');
            filter.$or = [{label: rx},        // "Home", "Work", optional
                {line1: rx},        // full address line
                {area: rx}, {city: rx},];
        }

        const projection = {label: 1, line1: 1, area: 1, city: 1, isDefault: 1};
        const [items, total] = await Promise.all([Address.find(filter, projection)
            .sort({isDefault: -1, updatedAt: -1})
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(), Address.countDocuments(filter),]);

        res.status(200).json({
            success: true, data: items, pagination: {page, limit, total, hasNextPage: page * limit < total},
        });
    } catch (err) {
        console.error('searchAddresses error', err);
        res.status(500).json({success: false, message: 'Error searching addresses'});
    }
}

const archiveBooking = async (req, res) => {
    try {
        const userId = req.user._id || req.user.sub;
        const {bookingId} = req.params;

        const booking = await Booking.findById(bookingId);
        if (!booking || booking.userId.toString() !== userId) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        if (booking.isArchived) {
            return res.status(400).json({
                success: false,
                message: 'Booking already archived'
            });
        }
        booking.isArchived = true;
        await booking.save();
        res.status(200).json({
            success: true,
            message: 'Booking archived successfully',
            data: booking,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error archiving booking',
            error: error.message,
        });
    }
}

const addAddress = async (req, res) => {
    try {
        // Use consistent user ID extraction like other functions
        const userId = req.user._id || req.user.sub;

        console.log('User object:', req.user);
        console.log('Extracted userId:', userId);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User authentication failed - no user ID found'
            });
        }

        const {label, line1, line2, isDefault} = req.body;

        if (!label || !label.trim()) {
            return res.status(400).json({success: false, message: 'Label is required'});
        }

        if (!line1 || !line1.trim()) {
            return res.status(400).json({success: false, message: 'Address line is required'});
        }

        const address = await Address.create({
            userId,
            label: label.trim(),
            line1: line1.trim(),
            line2: line2?.trim(),
            isDefault: !!isDefault,
        });

        // If set as default, unset others
        if (address.isDefault) {
            await Address.updateMany({userId, _id: {$ne: address._id}}, {$set: {isDefault: false}});
        }

        res.status(201).json({success: true, data: address});
    } catch (err) {
        console.error('addAddress error', err);
        res.status(500).json({success: false, message: 'Failed to add address'});
    }
}

module.exports = {
    bookings,
    bookLabVisit,
    bookHomeVisit,
    cancelBooking,
    bookingDetails,
    searchTests,
    searchBranches,
    searchAddresses,
    addAddress,
    archiveBooking
};