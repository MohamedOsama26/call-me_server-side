const mongoose = require('mongoose');
const { AnalysisSectionSchema } = require('./AnalysisSection');

const AnalysisSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        testType: { type: String, required: true, enum: ['blood', 'urine', 'imaging', 'other'] },
        price: { type: Number, min: 0 },
        durationInDays: { type: Number, required: true, min: 0 },
        isActive: { type: Boolean, default: true },
        sections: {
            type: [AnalysisSectionSchema],
            default: [],
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.every(s => s.subtitle && s.description),
                message: 'Each section must include subtitle and description.',
            },
        },
    },
    { timestamps: true }
);

// Optional helper to sort/filter sections when sending to clients
AnalysisSchema.methods.toSafeJSON = function () {
    const obj = this.toObject({ versionKey: false });
    if (Array.isArray(obj.sections)) {
        obj.sections = obj.sections
            .filter(s => s.isActive !== false)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
    return obj;
};

// Helpful indexes (optional)
AnalysisSchema.index({ name: 1 }, { unique: false });
AnalysisSchema.index({ testType: 1, isActive: 1 });

module.exports = mongoose.model('Analysis', AnalysisSchema);