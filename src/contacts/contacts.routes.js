const express = require('express');
const router = express.Router();

const contactsController= require('./contacts.controller');
const { requireAuth} = require('../../middleware/auth.middleware');
const {asyncHandler} = require('../../middleware/async.handler');

/**
 * @swagger
 * tags:
 *   name: Contacts
 *   description: Contact management endpoints
 */

/**
 * @swagger
 * /contacts/requests:
    *   get:
    *     summary: Get all contact requests
    *     tags: [Contacts]
    *     responses:
    *       200:
    *         description: List of contact requests
    */
router.get('/requests', requireAuth, asyncHandler(contactsController.getContactRequests));

/**
 * @swagger
 * /contacts/requests/respond:
 *   post:
 *     summary: Respond to a contact request
 *     tags: [Contacts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               requestId:
 *                 type: string
 *                 example: "request123"
 *               action:
 *                 type: string
 *                 enum: [accept, reject]
 *                 example: "accept"
 *     responses:
 *       200:
 *         description: Contact request responded
 */
router.post('/requests/respond', requireAuth, asyncHandler(contactsController.respondToContactRequest));

/**
 * @swagger
 * /contacts/blocked:
 *   get:
 *     summary: Get all blocked contacts
 *     tags: [Contacts]
 *     responses:
 *       200:
 *         description: List of blocked contacts
 */
router.get('/blocked', requireAuth, asyncHandler(contactsController.getBlockedContacts));

/**
 * @swagger
 * /contacts/blocked/{contactId}:
 *   post:
 *     summary: Block a contact
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to block
 *     responses:
 *       200:
 *         description: Contact blocked
 */
router.post('/blocked/:contactId', requireAuth, asyncHandler(contactsController.blockContact));

/**
 * @swagger
 * /contacts/blocked/{contactId}:
 *   delete:
 *     summary: Unblock a contact
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to unblock
 *     responses:
 *       200:
 *         description: Contact unblocked
 */
router.delete('/blocked/:contactId', requireAuth, asyncHandler(contactsController.unblockContact));

/**
 * @swagger
 * /contacts:
 *   get:
 *     summary: Get all user contacts
 *     tags: [Contacts]
 *     responses:
 *       200:
 *         description: List of user contacts
 */
router.get('/', requireAuth, asyncHandler(contactsController.getUserContacts));

/**
 * @swagger
 * /contacts:
 *   post:
 *     summary: Add a new contact
 *     tags: [Contacts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               contactId:
 *                 type: string
 *                 example: "user123"
 *     responses:
 *       201:
 *         description: Contact added
 */
router.post('/', requireAuth, asyncHandler(contactsController.addContact));

/**
 * @swagger
 * /contacts/{contactId}:
 *   delete:
 *     summary: Remove a contact
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to remove
 *     responses:
 *       200:
 *         description: Contact removed
 */
router.delete('/:contactId', requireAuth, asyncHandler(contactsController.removeContact));

/**
 * @swagger
 * /contacts/search:
 *   get:
 *     summary: Search contacts by name or email
 *     tags: [Contacts]
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: The search query (name or email)
 *     responses:
 *       200:
 *         description: Search results
 */
router.get('/search', requireAuth, asyncHandler(contactsController.searchContacts));

/**
 * @swagger
 * /contacts/import:
 *   post:
 *     summary: Import contacts from a file
 *     tags: [Contacts]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Contacts imported
 */
router.post('/import', requireAuth, asyncHandler(contactsController.importContacts));

/**
 * @swagger
 * /contacts/export:
 *   get:
 *     summary: Export contacts to a file
 *     tags: [Contacts]
 *     responses:
 *       200:
 *         description: Contacts exported
 */
router.get('/export', requireAuth, asyncHandler(contactsController.exportContacts));

/**
 * @swagger
 * /contacts/favorites:
 *   get:
 *     summary: Get all favorite contacts
 *     tags: [Contacts]
 *     responses:
 *       200:
 *         description: List of favorite contacts
 */
router.get('/favorites', requireAuth, asyncHandler(contactsController.getFavoriteContacts));

/**
 * @swagger
 * /contacts/favorites/{contactId}:
 *   post:
 *     summary: Add a contact to favorites
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to add to favorites
 *     responses:
 *       200:
 *         description: Contact added to favorites
 */
router.post('/favorites/:contactId', requireAuth, asyncHandler(contactsController.addFavoriteContact));

/**
 * @swagger
 * /contacts/favorites/{contactId}:
 *   delete:
 *     summary: Remove a contact from favorites
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to remove from favorites
 *     responses:
 *       200:
 *         description: Contact removed from favorites
 */
router.delete('/favorites/:contactId', requireAuth, asyncHandler(contactsController.removeFavoriteContact));

/**
 * @swagger
 * /contacts/groups:
 *   get:
 *     summary: Get all contact groups
 *     tags: [Contacts]
 *     responses:
 *       200:
 *         description: List of contact groups
 */
router.get('/groups', requireAuth, asyncHandler(contactsController.getContactGroups));

/**
 * @swagger
 * /contacts/groups:
 *   post:
 *     summary: Create a new contact group
 *     tags: [Contacts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               groupName:
 *                 type: string
 *                 example: "Friends"
 *     responses:
 *       201:
 *         description: Contact group created
 */
router.post('/groups', requireAuth, asyncHandler(contactsController.createContactGroup));

/**
 * @swagger
 * /contacts/groups/{groupId}:
 *   delete:
 *     summary: Delete a contact group
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the group to delete
 *     responses:
 *       200:
 *         description: Contact group deleted
 */
router.delete('/groups/:groupId', requireAuth, asyncHandler(contactsController.deleteContactGroup));

/**
 * @swagger
 * /contacts/groups/{groupId}/contacts/{contactId}:
 *   post:
 *     summary: Add a contact to a group
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the group
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to add
 *     responses:
 *       200:
 *         description: Contact added to group
 */
router.post('/groups/:groupId/contacts/:contactId', requireAuth, asyncHandler(contactsController.addContactToGroup));

/**
 * @swagger
 * /contacts/groups/{groupId}/contacts/{contactId}:
 *   delete:
 *     summary: Remove a contact from a group
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the group
 *       - in: path
 *         name: contactId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the contact to remove
 *     responses:
 *       200:
 *         description: Contact removed from group
 */
router.delete('/groups/:groupId/contacts/:contactId', requireAuth, asyncHandler(contactsController.removeContactFromGroup));

/**
 * @swagger
 * /contacts/groups/{groupId}:
 *   patch:
 *     summary: Rename a contact group
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the group to rename
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               newName:
 *                 type: string
 *                 example: "Close Friends"
 *     responses:
 *       200:
 *         description: Contact group renamed
 */
router.patch('/groups/:groupId', requireAuth, asyncHandler(contactsController.renameContactGroup));

/**
 * @swagger
 * /contacts/groups/{groupId}/contacts:
 *   get:
 *     summary: Get all contacts in a group
 *     tags: [Contacts]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the group
 *     responses:
 *       200:
 *         description: List of contacts in the group
 */
router.get('/groups/:groupId/contacts', requireAuth, asyncHandler(contactsController.getContactsInGroup));

module.exports = router;