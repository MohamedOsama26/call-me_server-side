const mongoose = require('mongoose');
const {refreshTokenSchema} = require('./RefreshToken'); // Adjust the path as necessary
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({

    name: {type: String, required: true, trim: true, maxlength: 120},
    email: {type: String, required: true, unique: true, lowercase: true, index: true},
    phone: {type: String, index: true},
    provider: {type: String, enum: ['local', 'google', 'facebook'], default: 'local'},
    providerId: {type: String, unique: true, sparse: true},
    passwordHash: {type: String, select: false, required: function() { return this.provider === 'local'; }},
    roles: {type: [String], default: ['patient']},
    refreshTokens: {type: [refreshTokenSchema], default: []},
    profilePicture: {type: String, default: null},
}, {timestamps: true});

UserSchema.methods.setPassword = async function (password) {
    const rounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10);
    this.passwordHash = await bcrypt.hash(password, rounds);
};

UserSchema.methods.validatePassword = async function (password) {
    return bcrypt.compare(password, this.passwordHash);
};

UserSchema.methods.toSafeJSON = function () {
    const obj = this.toObject({getters: true, virtuals: false});
    delete obj.passwordHash;
    delete obj.refreshTokens;
    return obj;
};

module.exports = mongoose.model('User', UserSchema);