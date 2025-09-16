const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    fcmToken: {
        type: String,
        index: true,
        unique: true,
        trim: true
    },
    platform: {
        type: String,
        enum: ['android', 'ios', 'web'],
    }, //OS type(android, ios, web)
    deviceId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    }, //Unique identifier for the device(e.g.UUID)
    model: {
        type: String,
        trim: true
    }, // Device model(e.g.iPhone 13, Samsung S21 etc.)
    osVersion: {
        type: String,
        trim: true,
    }, //Operating system version
    deviceManufacturer: {
        type: String,
        trim: true,
    }, // Device manufacturer(e.g.Apple, Samsung etc.)
    appVersion: {
        type: String,
        trim: true,
    }, // Version of the app installed on the device
    lastSeen: {
        type: Date,
        default: Date.now,
    }, // Last active timestamp
    location: {
        type: {
            type: String,
            enum: ['Point'], // 'Point' for GeoJSON
            default: 'Point',
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            index: '2dsphere', // Enable geospatial queries
        },
        default: [0, 0], // Default coordinates (longitude, latitude)
    }, // Last known location (latitude, longitude)
}, {timestamps: true});

// Index for efficient queries
deviceSchema.index({ userId: 1, fcmToken: 1 });
deviceSchema.index({ lastSeen: 1 });

module.exports = mongoose.model('Device', deviceSchema);
