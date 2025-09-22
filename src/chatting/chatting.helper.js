/**
 * Generates unique message ID (replace with proper UUID in production)
 * @returns {string} Unique message identifier
 */
const generateMessageId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
};