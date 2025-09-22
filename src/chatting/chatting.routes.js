const express = require('express');
const router = express.Router();

const chattingController = require('./chatting.controller');
const { requireAuth} = require('../../middleware/auth.middleware');
const {asyncHandler} = require('../../middleware/async.handler');

/**
 * @swagger
 * tags:
 *   name: Chatting
 *   description: Chatting endpoints
 */

/**
 * @swagger
 * /chatting/conversations:
 *   get:
 *     summary: Get all conversations for the authenticated user
 *     tags: [Chatting]
 *     responses:
 *       200:
 *         description: List of conversations
 */
router.get('/conversations', requireAuth, asyncHandler(chattingController.getConversations));

/**
 * @swagger
 * /chatting/conversation/{userId}:
 *   get:
 *     summary: Get conversation with a specific user
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to get the conversation with
 *     responses:
 *       200:
 *         description: Conversation details
    */
router.get('/conversation/:userId', requireAuth, asyncHandler(chattingController.getConversationWithUser));

/**
 * @swagger
 * /chatting/message:
 *   post:
 *     summary: Send a message to a user
 *     tags: [Chatting]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               recipientId:
 *                 type: string
 *                 example: "60d0fe4f5311236168a109ca"
 *               content:
 *                 type: string
 *                 example: "Hello, how are you?"
 *     responses:
 *       201:
 *         description: Message sent
 */
router.post('/message', requireAuth, asyncHandler(chattingController.sendMessage));

/**
 * @swagger
 * /chatting/messages/{conversationId}:
 *   get:
 *     summary: Get messages in a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to get messages from
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of messages per page
 *     responses:
 *       200:
 *         description: List of messages in the conversation
 */
router.get('/messages/:conversationId', requireAuth, asyncHandler(chattingController.getMessagesInConversation

));

/** *
 *  @swagger
 * /chatting/deleteConversation/{conversationId}:
 *   delete:
 *   summary: Delete a conversation
 *   tags: [Chatting]
 *   parameters:
 *   - in: path
 *   name: conversationId
 *   required: true
 *   schema:
 *   type: string
 *   description: ID of the conversation to delete
 *   responses:
 *   200:
 *   description: Conversation deleted
 *  */
router.delete('/deleteConversation/:conversationId', requireAuth, asyncHandler(chattingController.deleteConversation));

/**
 * @swagger
 * /chatting/deleteMessage/{messageId}:
 *   delete:
 *     summary: Delete a message
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *       name: messageId
 *         required: true
 */
router.delete('/deleteMessage/:messageId', requireAuth, asyncHandler(chattingController.deleteMessage));

/**
 * @swagger
 * /chatting/unreadCount:
 *   get:
 *     summary: Get count of unread messages
 *     tags: [Chatting]
 *     responses:
 *       200:
 *         description: Unread messages count
 */
router.get('/unreadCount', requireAuth, asyncHandler(chattingController.getUnreadMessagesCount));

/**
 * @swagger
 * /chatting/markAsRead/{conversationId}:
 *   patch:
 *     summary: Mark messages in a conversation as read
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to mark messages as read
 *     responses:
 *       200:
 *         description: Messages marked as read
 */
router.patch('/markAsRead/:conversationId', requireAuth, asyncHandler(chattingController.markMessagesAsRead));

/**
 * @swagger
 * /chatting/searchUsers:
 *   get:
 *     summary: Search users to start a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query (name or email)
 *     responses:
 *       200:
 *         description: List of users matching the search query
 */
router.get('/searchUsers', requireAuth, asyncHandler(chattingController.searchUsers));

/**
 * @swagger
 * /chatting/deleteAllMessages/{conversationId}:
 *   delete:
 *     summary: Delete all messages in a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to delete all messages from
 *     responses:
 *       200:
 *         description: All messages in the conversation deleted
 */
router.delete('/deleteAllMessages/:conversationId', requireAuth, asyncHandler(chattingController.deleteAllMessagesInConversation));

/**
 * @swagger
 * /chatting/editMessage/{messageId}:
 *   patch:
 *     summary: Edit a sent message
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the message to edit
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *                 example: "Updated message content"
 *     responses:
 *       200:
 *         description: Message edited successfully
 */
router.patch('/editMessage/:messageId', requireAuth, asyncHandler(chattingController.editMessage));

/**
 * @swagger
 * /chatting/pinMessage/{messageId}:
 *   patch:
 *     summary: Pin a message in a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the message to pin
 *     responses:
 *       200:
 *         description: Message pinned successfully
 */
router.patch('/pinMessage/:messageId', requireAuth, asyncHandler(chattingController.pinMessage));

/**
 * @swagger
 * /chatting/unpinMessage/{messageId}:
 *   patch:
 *     summary: Unpin a message in a conversation
 *     tags: [Chatting]
 *     parameters:
 *     - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the message to unpin
 *     responses:
 *       200:
 *         description: Message unpinned successfully
 */
router.patch('/unpinMessage/:messageId', requireAuth, asyncHandler(chattingController.unpinMessage));

/**
 * @swagger
 * /chatting/pinnedMessages/{conversationId}:
 *   get:
 *     summary: Get all pinned messages in a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to get pinned messages from
 *     responses:
 *       200:
 *         description: List of pinned messages in the conversation
 */
router.get('/pinnedMessages/:conversationId', requireAuth, asyncHandler(chattingController.getPinnedMessagesInConversation));

/**
 * @swagger
 * /chatting/clearChatHistory/{conversationId}:
 *   delete:
 *     summary: Clear chat history in a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to clear chat history from
 *     responses:
 *       200:
 *         description: Chat history cleared successfully
 */
router.delete('/clearChatHistory/:conversationId', requireAuth, asyncHandler(chattingController.clearChatHistoryInConversation));

/**
 * @swagger
 * /chatting/archiveConversation/{conversationId}:
 *   patch:
 *     summary: Archive a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to archive
 *     responses:
 *       200:
 *         description: Conversation archived successfully
 */
router.patch('/archiveConversation/:conversationId', requireAuth, asyncHandler(chattingController.archiveConversation));

/**
 * @swagger
 * /chatting/unarchiveConversation/{conversationId}:
 *   patch:
 *     summary: Unarchive a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *       name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to unarchive
 *     responses:
 *       200:
 *         description: Conversation unarchived successfully
 */
router.patch('/unarchiveConversation/:conversationId', requireAuth, asyncHandler(chattingController.unarchiveConversation));

/**
 * @swagger
 * /chatting/muteConversation/{conversationId}:
 *   patch:
 *     summary: Mute a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to mute
 *     responses:
 *       200:
 *         description: Conversation muted successfully
 */
router.patch('/muteConversation/:conversationId', requireAuth, asyncHandler(chattingController.muteConversation));

/**
 * @swagger
 * /chatting/unmuteConversation/{conversationId}:
 *   patch:
 *     summary: Unmute a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to unmute
 *     responses:
 *       200:
 *         description: Conversation unmuted successfully
 */
router.patch('/unmuteConversation/:conversationId', requireAuth, asyncHandler(chattingController.unmuteConversation));

/**
 * @swagger
 * /chatting/conversationDetails/{conversationId}:
 *   get:
 *     summary: Get details of a specific conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to get details for
 *     responses:
 *       200:
 *         description: Conversation details
 */
router.get('/conversationDetails/:conversationId', requireAuth, asyncHandler(chattingController.getConversationDetails));

/**
 * @swagger
 * /chatting/messageStatus/{messageId}:
 *   get:
 *     summary: Get the status of a specific message (sent, delivered, read)
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the message to get status for
 *     responses:
 *       200:
 *         description: Message status
 */
router.get('/messageStatus/:messageId', requireAuth, asyncHandler(chattingController.getMessageStatus));

/**
 * @swagger
 * /chatting/typingStatus/{conversationId}:
 *   post:
 *     summary: Update typing status in a conversation
 *     tags: [Chatting]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the conversation to update typing status for
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isTyping:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Typing status updated
 */
router.post('/typingStatus/:conversationId', requireAuth, asyncHandler(chattingController.updateTypingStatus));

/**
 * @swagger
 */