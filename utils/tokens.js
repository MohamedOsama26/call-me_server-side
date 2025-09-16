const crypto = require('crypto');
const jwt = require('jsonwebtoken');

/**
 * Signs and returns a JWT access token for the given payload.
 * @param {Object} payload - Data to encode in the token
 * @returns {string} JWT access token
 */
function signAccessToken(payload) {
    return jwt.sign(
        payload,
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
    );
}

/**
 * Verifies a JWT access token and returns the decoded payload.
 * Throws if the token is invalid or expired.
 * @param {string} token - JWT access token
 * @returns {Object} Decoded payload
 */
function verifyAccessToken(token) {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

/**
 * Generates a cryptographically secure random string for use as a refresh token.
 * The raw token is returned; only its hash should be stored in the database.
 * @returns {string} Opaque refresh token
 */
function generateRefreshToken() {
    return crypto.randomBytes(48).toString('base64url');
}

/**
 * Hashes a token using SHA-256 for secure storage and comparison.
 * @param {string} token - The token to hash
 * @returns {string} SHA-256 hash of the token
 */
function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Calculates the expiry date for a refresh token based on environment configuration.
 * @returns {Date} Expiry date in UTC
 */
function refreshExpiryDate() {
    const days = parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || '30', 10);
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000); // always adds ms in UTC
}

// Export token utility functions for use in authentication flows
module.exports = {
    signAccessToken,
    verifyAccessToken,
    generateRefreshToken,
    hashToken,
    refreshExpiryDate,
};