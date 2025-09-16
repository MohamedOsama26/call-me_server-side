const mongoose = require('mongoose');
const {generateBookingSerial} = require('../utils/ids');

const BookingSchema = new mongoose.Schema({
    serialNumber: {
        type: String,
        required: true,
        unique: true,
        index: true,
        immutable: true,
        match: /^BK-[A-Z0-9]{8,}$/
    },
    userId: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true,},
    analyses: [{type: mongoose.Schema.Types.ObjectId, ref: 'Analysis', required: true}],
    prescriptions: [String],
    visitType: {
        type: String,
        enum: ['labVisit', 'homeVisit'],
        default: 'labVisit'
    },
    homeAddress: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Address',
        required: function () {
            return this.visitType === 'homeVisit';
        }
    },
    branchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Branch',
        required: function () {
            return this.visitType === 'lab-visit';
        }
    },
    scheduledDateTime: {type: Date, required: true},
    notes: {type: String, maxlength: 500},
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending'
    },
    isArchived: {type: Boolean, default: false},
}, {timestamps: true});

BookingSchema.pre('validate', function (next) {
    if (!this.serialNumber) this.serialNumber = generateBookingSerial();
    next();
});

module.exports = mongoose.model('Booking', BookingSchema);