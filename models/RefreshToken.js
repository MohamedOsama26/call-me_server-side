const mongoose = require("mongoose");

const RefreshTokenSchema = new mongoose.Schema({
    tokenHash: { type: String, required: true, index: true },
    deviceInfo: { type: String },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
}, { _id: false });

module.exports = mongoose.model('RefreshToken', RefreshTokenSchema);