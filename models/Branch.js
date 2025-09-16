const mongoose = require('mongoose');

const BranchSchema = new mongoose.Schema({
    name: {type: String, required: true, trim: true, maxlength: 120},
    address: {type: String, required: true, trim: true, maxlength: 255},
    phone: {type: String, trim: true, maxlength: 20},
    email: {type: String, trim: true, maxlength: 120, lowercase: true},
    latitude: {type: Number, required: true},
    longitude: {type: Number, required: true},
}, {
    timestamps: true,
});

module.exports = mongoose.model('Branch', BranchSchema);