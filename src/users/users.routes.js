const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const {requireAuth} = require('../middleware/auth.middleware');

const {asyncHandler} = require('../middleware/async.handler')

/**
 * @swagger
 * /users/all:
 *   get:
 *     summary: Get all users
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/all', requireAuth, asyncHandler(userController.getAllUsers));

/**
 * @swagger
 * /users/create:
 *   post:
 *     summary: Create a new user
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/create', requireAuth, asyncHandler(userController.createUser));


/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     responses:
 *       200:
 *         description: User details
 */
router.get('/:id', requireAuth, asyncHandler(userController.getUserById));

/**
 * @swagger
 * /users/search:
 *   get:
 *     summary: Search users
 *     responses:
 *       200:
 *         description: List of users matching search criteria
 */
router.get('/search', requireAuth, asyncHandler(userController.searchUsers));

module.exports = router;