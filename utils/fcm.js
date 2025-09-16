const admin = require('firebase-admin');
const serviceAccount = require('../secrets/g-lab-0-firebase-adminsdk-vhne4-9d7d9d2cc2.json');

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}

const fcm = admin.messaging();

const sendNotification = async (fcmToken, title, body, data = {}) => {
    try {
        const message = {
            notification: {
                title: title,
                body: body,
            },
            data: {
                ...data,
                click_action: 'FLUTTER_NOTIFICATION_CLICK'
            },
            token: fcmToken,
            android: {
                priority: 'high',
                notification: {
                    channelId: 'call-me_default'
                }
            }
        };

        const response = await fcm.send(message);
        console.log('Successfully sent message:', response);
        return {success: true, response};
    } catch (error) {
        console.error('Error sending message:', error);
        return {success: false, error: error.message};
    }
};

const sendBulkNotifications = async (tokens, title, body, data = {}) => {
    try {
        const message = {
            notification: {
                title: title,
                body: body,
            },
            data: {
                ...data,
                click_action: 'FLUTTER_NOTIFICATION_CLICK'
            },
            tokens: tokens,
            android: {
                priority: 'high',
                notification: {
                    channelId: 'call-me_default'
                }
            }
        };

        const response = await fcm.sendEachForMulticast(message);
        console.log('Bulk notification sent:', response);
        return {
            success: true,
            successCount: response.successCount,
            failureCount: response.failureCount,
            responses: response.responses
        };
    } catch (error) {
        console.error('Error sending bulk notifications:', error);
        return {success: false, error: error.message};
    }
};

module.exports = {
    fcm,
    sendNotification,
    sendBulkNotifications
};
