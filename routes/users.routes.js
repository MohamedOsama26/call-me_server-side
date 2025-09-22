const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const {requireAuth} = require('../middleware/auth.middleware');

const {asyncHandler} = require('../middleware/async.handler')

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get current user profile
 *     responses:
 *       200:
 *         description: User profile data
 */
router.get('/me', requireAuth, asyncHandler(userController.getCurrentUserProfile));

/**
 * @swagger
 * /users/me:
 *   put:
 *     summary: Update current user profile
 *     responses:
 *       200:
 *         description: Updated user profile data
 */
router.put('/me', requireAuth, asyncHandler(userController.updateCurrentUserProfile));

/**
 * @swagger
 * /users/change-password:
 *   post:
 *     summary: Change user password
 *     responses:
 *       200:
 *         description: Password changed successfully
 */
router.post('/change-password', requireAuth, asyncHandler(userController.changePassword));

/**
 * @swagger
 * /users/photos:
 *   post:
 *     summary: Upload user photos
 *     responses:
 *       200:
 *         description: Photos uploaded successfully
 */
router.post('/photos', requireAuth, asyncHandler(userController.uploadUserPhotos));

/**
 * @swagger
 * /users/notifications:
 *   get:
 *     summary: Get user notifications
 *     responses:
 *       200:
 *         description: List of user notifications
 */
router.get('/notifications', requireAuth, asyncHandler(userController.getUserNotifications));

/**
 * @swagger
 * /users/notifications/read:
 *   post:
 *     summary: Mark notifications as read
 *     responses:
 *       200:
 *         description: Notifications marked as read
 */
router.post('/notifications/read', requireAuth, asyncHandler(userController.markNotificationsAsRead));

/**
 * @swagger
 * /users/appointments:
 *   get:
 *     summary: Get user appointments
 *     responses:
 *       200:
 *         description: List of user appointments
 */
router.get('/appointments', requireAuth, asyncHandler(userController.getUserAppointments));

/**
 * @swagger
 * /users/appointments/cancel:
 *   post:
 *     summary: Cancel an appointment
 *     responses:
 *       200:
 *         description: Appointment cancelled successfully
 */
router.post('/appointments/cancel', requireAuth, asyncHandler(userController.cancelAppointment));

/**
 * @swagger
 * /users/reports:
 *   get:
 *     summary: Get user reports
 *     responses:
 *       200:
 *         description: List of user reports
 */
router.get('/reports', requireAuth, asyncHandler(userController.getUserReports));

/**
 * @swagger
 * /users/profile/${userId}:
 *   get:
 *     summary: Get user profile by ID
 *     responses:
 *       200:
 *         description: User profile data
 */
router.get('/profile/:userId', requireAuth, asyncHandler(userController.getUserProfileById));


/**
 * @swagger
 * /users/delete-account:
 *   delete:
 *     summary: Delete user account
 *     responses:
 *       200:
 *         description: User account deleted successfully
 */
router.delete('/delete-account', requireAuth, asyncHandler(userController.deleteUserAccount));

/**
 * @swagger
 * /users/preferences:
 *   get:
 *     summary: Get user preferences
 *     responses:
 *       200:
 *         description: User preferences data
 */
router.get('/preferences', requireAuth, asyncHandler(userController.getUserPreferences));

/**
 * @swagger
 * /users/profile-picture:
 *   post:
 *     summary: Upload user profile picture
 *     responses:
 *       200:
 *         description: Profile picture uploaded successfully
 */
router.post('/profile-picture', requireAuth, asyncHandler(userController.uploadProfilePicture));

/**
 * @swagger
 * /users/activity-log:
 *   get:
 *     summary: Get user activity log
 *     responses:
 *       200:
 *         description: List of user activities
 */
router.get('/activity-log', requireAuth, asyncHandler(userController.getUserActivityLog));

/**
 * @swagger
 * /users/two-factor-auth:
 *   post:
 *     summary: Enable two-factor authentication
 *     responses:
 *       200:
 *         description: Two-factor authentication enabled
 */
router.post('/two-factor-auth', requireAuth, asyncHandler(userController.enableTwoFactorAuth));

/**
 * @swagger
 * /users/two-factor-auth/disable:
 *   post:
 *     summary: Disable two-factor authentication
 *     responses:
 *       200:
 *         description: Two-factor authentication disabled
 */
router.post('/two-factor-auth/disable', requireAuth, asyncHandler(userController.disableTwoFactorAuth));

/**
 * @swagger
 * /users/privacy-settings:
 *   get:
 *     summary: Get user privacy settings
 *     responses:
 *       200:
 *         description: User privacy settings data
 */
router.get('/privacy-settings', requireAuth, asyncHandler(userController.getUserPrivacySettings));

/**
 * @swagger
 * /users/privacy-settings:
 *   put:
 *     summary: Update user privacy settings
 *     responses:
 *       200:
 *         description: User privacy settings updated successfully
 */
router.put('/privacy-settings', requireAuth, asyncHandler(userController.updateUserPrivacySettings));

/**
 * @swagger
 * /users/block:
 *   post:
 *     summary: Block a user
 *     responses:
 *       200:
 *         description: User blocked successfully
 */
router.post('/block', requireAuth, asyncHandler(userController.blockUser));

/**
 * @swagger
 * /users/unblock:
 *   post:
 *     summary: Unblock a user
 *     responses:
 *       200:
 *         description: User unblocked successfully
 */
router.post('/unblock', requireAuth, asyncHandler(userController.unblockUser));

/**
 * @swagger
 * /users/blocked-users:
 *   get:
 *     summary: Get list of blocked users
 *     responses:
 *       200:
 *         description: List of blocked users
 */
router.get('/blocked-users', requireAuth, asyncHandler(userController.getBlockedUsers));

/**
 * @swagger
 * /users/subscriptions:
 *   get:
 *     summary: Get user subscriptions
 *     responses:
 *       200:
 *         description: List of user subscriptions
 */
router.get('/subscriptions', requireAuth, asyncHandler(userController.getUserSubscriptions));

/**
 * @swagger
 * /users/subscriptions/cancel:
 *   post:
 *     summary: Cancel a subscription
 *     responses:
 *       200:
 *         description: Subscription cancelled successfully
 */
router.post('/subscriptions/cancel', requireAuth, asyncHandler(userController.cancelSubscription));

/**
 * @swagger
 * /users/contact-preferences:
 *   get:
 *     summary: Get user contact preferences
 *     responses:
 *       200:
 *         description: User contact preferences data
 */
router.get('/contact-preferences', requireAuth, asyncHandler(userController.getUserContactPreferences));

/**
 * @swagger
 * /users/contact-preferences:
 *   put:
 *     summary: Update user contact preferences
 *     responses:
 *       200:
 *         description: User contact preferences updated successfully
 */
router.put('/contact-preferences', requireAuth, asyncHandler(userController.updateUserContactPreferences));

/**
 * @swagger
 * /users/feedback:
 *   post:
 *     summary: Submit user feedback
 *     responses:
 *       200:
 *         description: Feedback submitted successfully
 */
router.post('/feedback', requireAuth, asyncHandler(userController.submitUserFeedback));

/**
 * @swagger
 * /users/help:
 *   get:
 *     summary: Get help articles
 *     responses:
 *       200:
 *         description: List of help articles
 */
router.get('/help', requireAuth, asyncHandler(userController.getHelpArticles));

/**
 * @swagger
 * /users/help/search:
 *   get:
 *     summary: Search help articles
 *     responses:
 *       200:
 *         description: List of help articles matching search criteria
 */
router.get('/help/search', requireAuth, asyncHandler(userController.searchHelpArticles));

/**
 * @swagger
 * /users/help/{articleId}:
 *   get:
 *     summary: Get help article by ID
 *     responses:
 *       200:
 *         description: Help article data
 */
router.get('/help/:articleId', requireAuth, asyncHandler(userController.getHelpArticleById));

/**
 * @swagger
 * /users/delete-data:
 *   delete:
 *     summary: Delete all user data
 *     responses:
 *       200:
 *         description: All user data deleted successfully
 */
router.delete('/delete-data', requireAuth, asyncHandler(userController.deleteAllUserData));

/**
 * @swagger
 * /users/export-data:
 *   get:
 *     summary: Export user data
 *     responses:
 *       200:
 *         description: User data exported successfully
 */
router.get('/export-data', requireAuth, asyncHandler(userController.exportUserData));

/**
 * @swagger
 * /users/friends:
 *   get:
 *     summary: Get user friends list
 *     responses:
 *       200:
 *         description: List of user friends
 */
router.get('/friends', requireAuth, asyncHandler(userController.getUserFriends));

/**
 * @swagger
 * /users/friends/add:
 *   post:
 *     summary: Add a friend
 *     responses:
 *       200:
 *         description: Friend added successfully
 */
router.post('/friends/add', requireAuth, asyncHandler(userController.addFriend));

/**
 * @swagger
 * /users/friends/remove:
 *   post:
 *     summary: Remove a friend
 *     responses:
 *       200:
 *         description: Friend removed successfully
 */
router.post('/friends/remove', requireAuth, asyncHandler(userController.removeFriend));

/**
 * @swagger
 * /users/friends/requests:
 *   get:
 *     summary: Get friend requests
 *     responses:
 *       200:
 *         description: List of friend requests
 */
router.get('/friends/requests', requireAuth, asyncHandler(userController.getFriendRequests));

/**
 * @swagger
 * /users/friends/requests/respond:
 *  post:
 *     summary: Respond to a friend request
 *     responses:
 *       200:
 *         description: Friend request responded successfully
 */
router.post('/friends/requests/respond', requireAuth, asyncHandler(userController.respondToFriendRequest));

/**
 * @swagger
 * /users/contact-requests:
 *   get:
 *     summary: Get contact requests
 *     responses:
 *       200:
 *         description: List of contact requests
 */
router.get('/contact-requests', requireAuth, asyncHandler(userController.getContactRequests));

/**
 * @swagger
 * /users/contact-requests/respond:
 *  post:
 *     summary: Respond to a contact request
 *     responses:
 *       200:
 *         description: Contact request responded successfully
 */
router.post('/contact-requests/respond', requireAuth, asyncHandler(userController.respondToContactRequest));

/**
 * @swagger
 * /users/blocked-contacts:
 *   get:
 *     summary: Get blocked contacts
 *     responses:
 *       200:
 *         description: List of blocked contacts
 */
router.get('/blocked-contacts', requireAuth, asyncHandler(userController.getBlockedContacts));

/**
 * @swagger
 * /users/block-contact:
 *   post:
 *     summary: Block a contact
 *     responses:
 *       200:
 *         description: Contact blocked successfully
 */
router.post('/block-contact', requireAuth, asyncHandler(userController.blockContact));

/**
 * @swagger
 * /users/unblock-contact:
 *   post:
 *     summary: Unblock a contact
 *     responses:
 *       200:
 *         description: Contact unblocked successfully
 */
router.post('/unblock-contact', requireAuth, asyncHandler(userController.unblockContact));

/**
 * @swagger
 * /users/contacts:
 *   get:
 *     summary: Get user contacts list
 *     responses:
 *       200:
 *         description: List of user contacts
 */
router.get('/contacts', requireAuth, asyncHandler(userController.getUserContacts));

/**
 * @swagger
 * /users/contacts/add:
 *   post:
 *     summary: Add a contact
 *     responses:
 *       200:
 *         description: Contact added successfully
 */
router.post('/contacts/add', requireAuth, asyncHandler(userController.addContact));

/**
 * @swagger
 * /users/contacts/remove:
 *   post:
 *     summary: Remove a contact
 *     responses:
 *       200:
 *         description: Contact removed successfully
 */
router.post('/contacts/remove', requireAuth, asyncHandler(userController.removeContact));

/**
 * @swagger
 * /users/contacts/search:
 *   get:
 *     summary: Search contacts
 *     responses:
 *       200:
 *         description: List of contacts matching search criteria
 */
router.get('/contacts/search', requireAuth, asyncHandler(userController.searchContacts));

/**
 * @swagger
 * /users/contacts/import:
 *   post:
 *     summary: Import contacts
 *     responses:
 *       200:
 *         description: Contacts imported successfully
 */
router.post('/contacts/import', requireAuth, asyncHandler(userController.importContacts));

/**
 * @swagger
 * /users/contacts/export:
 *   get:
 *     summary: Export contacts
 *     responses:
 *       200:
 *         description: Contacts exported successfully
 */
router.get('/contacts/export', requireAuth, asyncHandler(userController.exportContacts));

/**
 * @swagger
 * /users/contacts/favorites:
 *   get:
 *     summary: Get favorite contacts
 *     responses:
 *       200:
 *         description: List of favorite contacts
 */
router.get('/contacts/favorites', requireAuth, asyncHandler(userController.getFavoriteContacts));

/**
 * @swagger
 * /users/contacts/favorites/add:
 *   post:
 *     summary: Add a favorite contact
 *     responses:
 *       200:
 *         description: Favorite contact added successfully
 */
router.post('/contacts/favorites/add', requireAuth, asyncHandler(userController.addFavoriteContact));

/**
 * @swagger
 * /users/contacts/favorites/remove:
 *   post:
 *     summary: Remove a favorite contact
 *     responses:
 *       200:
 *         description: Favorite contact removed successfully
 */
router.post('/contacts/favorites/remove', requireAuth, asyncHandler(userController.removeFavoriteContact));

/**
 * @swagger
 * /users/contacts/groups:
 *   get:
 *     summary: Get contact groups
 *     responses:
 *       200:
 *         description: List of contact groups
 */
router.get('/contacts/groups', requireAuth, asyncHandler(userController.getContactGroups));

/**
 * @swagger
 * /users/contacts/groups/create:
 *   post:
 *     summary: Create a contact group
 *     responses:
 *       200:
 *         description: Contact group created successfully
 */
router.post('/contacts/groups/create', requireAuth, asyncHandler(userController.createContactGroup));

/**
 * @swagger
 * /users/contacts/groups/delete:
 *   post:
 *     summary: Delete a contact group
 *     responses:
 *       200:
 *         description: Contact group deleted successfully
 */
router.post('/contacts/groups/delete', requireAuth, asyncHandler(userController.deleteContactGroup));

/**
 * @swagger
 * /users/contacts/groups/{groupId}/add:
 *   post:
 *     summary: Add a contact to a group
 *     responses:
 *       200:
 *         description: Contact added to group successfully
 */
router.post('/contacts/groups/:groupId/add', requireAuth, asyncHandler(userController.addContactToGroup));

/**
 * @swagger
 * /users/contacts/groups/{groupId}/remove:
 *   post:
 *     summary: Remove a contact from a group
 *     responses:
 *       200:
 *         description: Contact removed from group successfully
 */
router.post('/contacts/groups/:groupId/remove', requireAuth, asyncHandler(userController.removeContactFromGroup));

/**
 * @swagger
 * /users/contacts/groups/{groupId}/rename:
 *  post:
 *     summary: Rename a contact group
 *     responses:
 *       200:
 *         description: Contact group renamed successfully
 */
router.post('/contacts/groups/:groupId/rename', requireAuth, asyncHandler(userController.renameContactGroup));

/**
 * @swagger
 * /users/contacts/groups/{groupId}/contacts:
 *   get:
 *     summary: Get contacts in a group
 *     responses:
 *       200:
 *         description: List of contacts in the group
 */
router.get('/contacts/groups/:groupId/contacts', requireAuth, asyncHandler(userController.getContactsInGroup));

/**
 * @swagger
 * /users/calls/history:
 *  get:
 *     summary: Get user call history
 *     responses:
 *       200:
 *         description: List of user call history
 */
router.get('/calls/history', requireAuth, asyncHandler(userController.getUserCallHistory));

/**
 * @swagger
 * /users/calls/missed:
 *   get:
 *     summary: Get user missed calls
 *     responses:
 *       200:
 *         description: List of user missed calls
 */
router.get('/calls/missed', requireAuth, asyncHandler(userController.getUserMissedCalls));

/**
 * @swagger
 * /users/calls/all:
 *   get:
 *     summary: Get all user calls
 *     responses:
 *       200:
 *         description: List of all user calls
 */
router.get('/calls/all', requireAuth, asyncHandler(userController.getAllUserCalls));

/**
 * @swagger
 * /users/calls/make:
 *   post:
 *     summary: Make a call
 *     responses:
 *       200:
 *         description: Call initiated successfully
 */
router.post('/calls/make', requireAuth, asyncHandler(userController.makeCall));

/**
 * @swagger
 * /users/calls/end:
 *   post:
 *     summary: End a call
 *     responses:
 *       200:
 *         description: Call ended successfully
 */
router.post('/calls/end', requireAuth, asyncHandler(userController.endCall));

/**
 * @swagger
 * /users/calls/recordings:
 *   get:
 *     summary: Get call recordings
 *     responses:
 *       200:
 *         description: List of call recordings
 */
router.get('/calls/recordings', requireAuth, asyncHandler(userController.getCallRecordings));

/**
 * @swagger
 * /users/calls/recordings/download:
 *  get:
 *     summary: Download a call recording
 *     responses:
 *       200:
 *         description: Call recording downloaded successfully
 */
router.get('/calls/recordings/download', requireAuth, asyncHandler(userController.downloadCallRecording));


module.exports = router;