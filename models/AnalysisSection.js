const mongoose = require('mongoose');

const AnalysisSectionSchema = new mongoose.Schema(
    {
        subtitle: { type: String, required: true, trim: true, maxlength: 120 },
        description: { type: String, required: true, trim: true, maxlength: 500 },
        order: { type: Number, default: 0, min: 0 },
        icon: { type: String, trim: true, maxlength: 80 },
        isActive: { type: Boolean, default: true },
    },
    { _id: false }
);

module.exports = { AnalysisSectionSchema };