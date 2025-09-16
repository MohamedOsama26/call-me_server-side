const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['labVisit', 'homeVisit'],
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['normal', 'abnormal', 'critical'],
        required: true
    },
    pdfUrl: {
        type: String,
        required: true,
        trim: true
    },
}, {timestamps: true});

module.exports = mongoose.model('Result', resultSchema);