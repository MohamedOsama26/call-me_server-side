const Device = require('../models/Device');
const User = require('../models/User');
const { sendNotification, sendBulkNotifications } = require('../utils/fcm');

// Register device for notifications
const registerDevice = async (req, res) => {
    try {
        const {
            fcmToken,
            platform,
            deviceId,
            model,
            osVersion,
            deviceManufacturer,
            appVersion,
            location
        } = req.body;

        if (!fcmToken || !deviceId) {
            return res.status(400).json({
                success: false,
                error: 'FCM token and device ID are required'
            });
        }

        const deviceData = {
            userId: req.user._id,
            fcmToken: fcmToken.trim(),
            platform,
            deviceId: deviceId.trim(),
            model,
            osVersion,
            deviceManufacturer,
            appVersion,
            lastSeen: new Date()
        };

        if (location && location.coordinates) {
            deviceData.location = location;
        }

        // Update or create device
        await Device.updateOne(
            { deviceId: deviceId.trim() },
            deviceData,
            { upsert: true }
        );

        res.status(200).json({
            success: true,
            message: 'Device registered successfully'
        });

    } catch (error) {
        console.error('Device registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to register device'
        });
    }
};

// Unregister device
const unregisterDevice = async (req, res) => {
    try {
        const { deviceId, fcmToken } = req.body;

        if (!deviceId && !fcmToken) {
            return res.status(400).json({
                success: false,
                error: 'Device ID or FCM token is required'
            });
        }

        const query = {
            userId: req.user._id,
            ...(deviceId && { deviceId }),
            ...(fcmToken && { fcmToken })
        };

        const result = await Device.deleteOne(query);

        res.status(200).json({
            success: true,
            message: 'Device unregistered successfully',
            deletedCount: result.deletedCount
        });

    } catch (error) {
        console.error('Device unregistration error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to unregister device'
        });
    }
};

// Admin: Send notification to specific user
const sendNotificationToUser = async (req, res) => {
    try {
        const { userId, title, body, data } = req.body;

        if (!userId || !title || !body) {
            return res.status(400).json({
                success: false,
                error: 'User ID, title, and body are required'
            });
        }

        // Get user devices
        const devices = await Device.find({ userId }).select('fcmToken');
        const tokens = devices.map(device => device.fcmToken).filter(Boolean);

        if (tokens.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No registered devices found for this user'
            });
        }

        // Send notifications
        const result = await sendBulkNotifications(tokens, title, body, data);

        res.status(200).json({
            success: true,
            message: 'Notifications sent successfully',
            sent: result.successCount,
            failed: result.failureCount,
            totalDevices: tokens.length
        });

    } catch (error) {
        console.error('Send notification error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to send notification'
        });
    }
};

// Admin: Send notification to all patients
const sendNotificationToAllPatients = async (req, res) => {
    try {
        const { title, body, data } = req.body;

        if (!title || !body) {
            return res.status(400).json({
                success: false,
                error: 'Title and body are required'
            });
        }

        // Get all patient users
        const patients = await User.find({ roles: 'patient' }).select('_id');
        const patientIds = patients.map(patient => patient._id);

        if (patientIds.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No patients found'
            });
        }

        // Get devices for all patients
        const devices = await Device.find({
            userId: { $in: patientIds }
        }).select('fcmToken');

        const tokens = devices.map(device => device.fcmToken).filter(Boolean);

        if (tokens.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No registered devices found for patients'
            });
        }

        // Send notifications in batches (FCM has a limit of 500 tokens per request)
        const batchSize = 500;
        let totalSent = 0;
        let totalFailed = 0;

        for (let i = 0; i < tokens.length; i += batchSize) {
            const batch = tokens.slice(i, i + batchSize);
            const result = await sendBulkNotifications(batch, title, body, data);
            totalSent += result.successCount || 0;
            totalFailed += result.failureCount || 0;
        }

        res.status(200).json({
            success: true,
            message: 'Bulk notifications sent successfully',
            sent: totalSent,
            failed: totalFailed,
            totalDevices: tokens.length,
            totalPatients: patientIds.length
        });

    } catch (error) {
        console.error('Send bulk notification error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to send bulk notification'
        });
    }
};

// Admin: Get notification statistics
const getNotificationStats = async (req, res) => {
    try {
        const totalPatients = await User.countDocuments({ roles: 'patient' });
        const totalDevices = await Device.countDocuments();
        const activeDevices = await Device.countDocuments({
            lastSeen: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
        });

        const platformStats = await Device.aggregate([
            {
                $group: {
                    _id: '$platform',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalPatients,
                totalDevices,
                activeDevices,
                platformStats
            }
        });

    } catch (error) {
        console.error('Get notification stats error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get notification statistics'
        });
    }
};

module.exports = {
    registerDevice,
    unregisterDevice,
    sendNotificationToUser,
    sendNotificationToAllPatients,
    getNotificationStats
};

