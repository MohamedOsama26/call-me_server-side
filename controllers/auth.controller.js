const {OAuth2Client} = require('google-auth-library');
const User = require('../models/User');
const {signAccessToken, generateRefreshToken, hashToken, refreshExpiryDate} = require('../utils/tokens');
const googleClient = new OAuth2Client();
/**
 * Register a new user
 */
const register = async (req, res) => {
    try {
        const {name, email, phone, password, deviceInfo} = req.body;

        // Validate required fields
        if (!name || (!email && !phone) || !password) {
            return res.status(400).json({
                success: false,
                error: 'Name, email/phone, and password are required'
            });
        }

        // Check for existing user (fix: use proper query structure)
        const existingUser = await User.findOne({
            $or: [
                ...(email ? [{email}] : []),
                ...(phone ? [{phone}] : [])
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: 'Email or phone already exists'
            });
        }

        // Create new user
        const user = new User({name, email, phone, roles: ['patient']});
        await user.setPassword(password);

        // Generate tokens
        const refreshToken = generateRefreshToken();
        const hashedToken = hashToken(refreshToken);

        user.refreshTokens.push({
            token: hashedToken,
            deviceInfo,
            expiresAt: refreshExpiryDate() // Fix: use consistent property name
        });

        await user.save();

        const accessToken = signAccessToken({
            sub: user._id,
            name: user.name,
            email: user.email,
            roles: user.roles,
            profilePicture: user.profilePicture,
        });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                accessToken,
                refreshToken,
                user: user.toSafeJSON()
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Registration failed'
        });
    }
};

/**
 * Login user
 */
const login = async (req, res) => {
    try {
        const {emailOrPhone, password, deviceInfo} = req.body;

        if (!emailOrPhone || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email/phone and password are required'
            });
        }

        // Find user by email or phone
        const user = await User.findOne({
            $or: [
                {email: emailOrPhone.toLowerCase()},
                {phone: emailOrPhone}
            ]
        }).select('+passwordHash');

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Validate password
        const isValidPassword = await user.validatePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Clean expired refresh tokens and generate new one
        const refreshToken = generateRefreshToken();
        const tokenHash = hashToken(refreshToken);

        user.refreshTokens = user.refreshTokens.filter(
            rt => rt.expiresAt > new Date()
        );

        user.refreshTokens.push({
            token: tokenHash,
            deviceInfo,
            expiresAt: refreshExpiryDate()
        });

        await user.save();

        const accessToken = signAccessToken({
            sub: user._id,
            name: user.name,
            email: user.email,
            roles: user.roles,
            profilePicture: user.profilePicture,
        });

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                accessToken,
                refreshToken,
                user: user.toSafeJSON()
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: 'Login failed'
        });
    }
};

/**
 * Refresh access token
 */
const refresh = async (req, res) => {
    try {

        const {refreshToken, deviceInfo} = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                error: 'Refresh token is required'
            });
        }

        const tokenHash = hashToken(refreshToken);

        const user = await User.findOne(
            {refreshTokens: {$elemMatch: {token: tokenHash, expiresAt: {$gt: new Date()}}}},
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid or expired refresh token'
            });
        }

        // Remove old token and add new one
        user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== tokenHash);

        const newRefreshToken = generateRefreshToken();
        user.refreshTokens.push({
            token: hashToken(newRefreshToken),
            deviceInfo,
            expiresAt: refreshExpiryDate()
        });

        await user.save();

        const accessToken = signAccessToken({
            sub: user._id,
            name: user.name,
            email: user.email,
            profilePicture: user.profilePicture,
            roles: user.roles
        });

        res.json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                accessToken,
                refreshToken: newRefreshToken,
                user: user.toSafeJSON()
            }
        });

    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(500).json({
            success: false,
            error: 'Token refresh failed'
        });
    }
};

/**
 * Logout user
 */
const logout = async (req, res) => {
    try {
        const {refreshToken} = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                error: 'Refresh token is required'
            });
        }

        const tokenHash = hashToken(refreshToken);

        // Fix: use correct property name in query
        const user = await User.findOne({
            'refreshTokens.token': tokenHash
        });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: 'User already logged out'
            });
        }

        // Remove the refresh token
        user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== tokenHash);
        await user.save();

        res.status(200).json({
            success: true,
            message: 'User logged out successfully'
        });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            error: 'Logout failed'
        });
    }
};

/**
 * Login by Google
 */
const googleLogin = async (req, res) => {
    try {
        const {idToken, deviceInfo} = req.body;

        const ticket = await googleClient.verifyIdToken({
            idToken,
            audience: [
                process.env.GOOGLE_WEB_CLIENT_ID,
                process.env.GOOGLE_ANDROID_CLIENT_ID,
            ],
        });

        const payload = ticket.getPayload();
        if (!payload.email || !payload.email_verified) {
            return res.status(400).json({
                success: false,
                error: 'Email is required and must be verified by Google'
            });
        }
        // find or create user
        let user = await User.findOne({email: payload.email.toLowerCase()});

        if (!user) {
            user = new User({
                name: payload.name,
                email: payload.email.toLowerCase(),
                provider: 'google',
                providerId: payload.sub,
                profilePicture: payload.picture,
                roles: ['patient']
            });
        } else if (!user.providerId) {
            // Link if the email-password account exists
            // user.googleId = p.sub;
            user.emailVerified = true;
            await user.save();
        }

        // Generate tokens
        const accessToken = signAccessToken({
            sub: user._id,
            name: user.name,
            email: user.email,
            roles: user.roles,
            profilePicture: user.profilePicture,
        });

        const refreshToken = generateRefreshToken();
        const tokenHash = hashToken(refreshToken);
        user.refreshTokens.push({
            token: tokenHash,
            deviceInfo,
            expiresAt: refreshExpiryDate()
        });
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Google login successful',
            data: {
                accessToken,
                refreshToken,
                user: user.toSafeJSON()
            }
        });

    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({
            success: false,
            error: 'Google login failed'
        });
    }
}

/**
 * Get current user profile
 */
const me = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: 'Profile data fetched successfully',
            data: {
                user: req.user
            }
        });

    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch user data'
        });
    }
};

module.exports = {
    register,
    login,
    googleLogin,
    refresh,
    logout,
    me
};
