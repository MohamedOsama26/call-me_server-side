const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const {requireAuth} = require('../middleware/auth.middleware');
const {validateLogin} = require("../utils/validators");
// const { authorize } = require('../middleware/role.middleware');


/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User login
 *     responses:
 *       200:
 *         description: Successful login
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: User registration
 *     responses:
 *       201:
 *         description: Successful registration
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh authentication token
 *     responses:
 *       200:
 *         description: Token refreshed
 */
router.post('/refresh', authController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   delete:
 *     summary: User logout
 *     responses:
 *       200:
 *         description: Successful logout
 */
router.delete('/logout', authController.logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get authenticated user details
 *     responses:
 *       200:
 *         description: User details
 */
router.get('/me', requireAuth, authController.me);

/**
 * @swagger
 * /auth/google-login:
 *   post:
 *     summary: User login with Google
 *     responses:
 *       200:
 *         description: Successful Google login
 */
router.post('/google-login', authController.googleLogin);

module.exports = router;