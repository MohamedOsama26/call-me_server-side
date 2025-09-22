const typingUsers = new Map(); // roomId -> Set of userIds
const connectedUsers = new Map(); // userId -> socket
const userSockets = new Map(); // socketId -> userId

const joinRoom = (socket, roomId) => {
    if (socket.currentRoom && socket.currentRoom !== roomId) {
        leaveRoom(socket, socket.currentRoom);
    }

    socket.join(roomId);
    socket.currentRoom = roomId;

    // Notify other users in the room that this user is online
    socket.to(roomId).emit('userOnline', {
        userId: socket.userId,
        userData: socket.userData,
        timestamp: new Date().toISOString()
    });

    console.log(`User ${socket.userId} joined room ${roomId}`);
};

const leaveRoom = (socket, roomId) => {
    socket.leave(roomId);

    if (typingUsers.has(roomId)) {
        typingUsers.get(roomId).delete(socket.userId);
        if (typingUsers.get(roomId).size === 0) {
            typingUsers.delete(roomId);
        }
    }

    socket.to(roomId).emit('userOffline', {
        userId: socket.userId,
        timestamp: new Date().toISOString()
    });

    console.log(`User ${socket.userId} left room ${roomId}`);
};

const sendMessage = (socket, messageData) => {
    try {
        const {
            roomId,
            recipientId,
            content,
            type = 'text',
            replyTo = null,
        } = messageData;

        if (!content || !content.trim()) {
            socket.emit('error', {
                success: false,
                message: 'Message content is required'
            });
            return;
        }

        // Create message object
        const message = {
            id: generateMessageId(),
            senderId: socket.userId,
            senderData: socket.userData,
            recipientId,
            roomId,
            content: content.trim(),
            type,
            replyTo,
            timestamp: new Date().toISOString(),
            status: 'sent',
            readBy: []
        };

        // TODO: Save message to database
        // await Message.create(message);

        // Send to recipient(s)
        if (roomId) {
            // Room/group message
            socket.to(roomId).emit('newMessage', message);
        } else if (recipientId) {
            // Direct message
            socket.to(recipientId).emit('newMessage', message);
        }

        // Confirm to sender
        socket.emit('messageSent', {
            success: true,
            tempId: messageData.tempId,
            message
        });

        console.log(`Message sent from ${socket.userId} to ${recipientId || roomId}`);

    } catch (error) {
        console.error('Error sending message:',{
            success: false,
            error: error.message

        });
        socket.emit('messageError', {
            success: false,
            tempId: messageData.tempId,
            error: 'Failed to send message'
        });
    }
}

const typing = (socket, typingData) => {
    const {
        roomId,
        isTyping,
        recipientId,
    } = typingData;

    if (roomId) {
        if(!typingUsers.has(roomId)) {
            typingUsers.set(roomId, new Set());
        }

        if (isTyping) {
            typingUsers.get(roomId).add(socket.userId);
        } else {
            typingUsers.get(roomId).delete(socket.userId);
            if (typingUsers.get(roomId).size === 0) {
                typingUsers.delete(roomId);
            }
        }

        // Notify others in the room
        socket.to(roomId).emit('typingStatus', {
            userId: socket.userId,
            isTyping,
            typingUsers: Array.from(typingUsers.get(roomId) || []),
            timestamp: new Date().toISOString()
        });
    }
    else if (recipientId) {
        socket.to(recipientId).emit('typingStatus', {
            userId: socket.userId,
            isTyping,
            timestamp: new Date().toISOString()
        });
    }
};

const messageRead = (socket, readData) => {
    const {
        messageId,
        senderId,
    } = readData;

    // TODO: Update message read status in database

    if(connectedUsers.has(senderId)) {
        const senderSocketId = connectedUsers.get(senderId);
        socket.to(senderSocketId).emit('messageRead', {
            messageId,
            readerId: socket.userId,
            timestamp: new Date().toISOString()
        });
    }
};

const onlineUsersInRoom = async (socket, roomId, io) => {
    const sockets = await io.in(roomId).fetchSockets();
    return sockets.map(socket => ({
        userId: socket.userId,
        userData: socket.userData,
        socketId: socket.id,
    }));
};

const updateStatus = (socket, statusData) => {
    const {
        status,
        message,
    } = statusData;

    socket.rooms.forEach((roomId) => {
        if(roomId !== socket.id) { // Skip socket's own room
            socket.to(roomId).emit('userStatusUpdate', {
                userId: socket.userId,
                status,
                message,
                timestamp: new Date().toISOString()
            });
        }
    });
};

const error = (socket, error) => {
    console.error(`Error on socket ${socket.id}:`, error);
    socket.emit('error', {
        success: false,
        message: error.message || 'An unknown error occurred'
    });
};

const appStateChange = (socket, stateData) => {
    const { state } = stateData;
    console.log(`User ${socket.userId} changed app state to: ${state}`);

    socket.userData.appState = state;

    if (state === 'background') {
        socket.conn.pingTimeoutMS = 120 * 1000; // 2 minutes
    } else if (state === 'background') {
        socket.conn.pingTimeoutMS = 60 * 1000; // 1 minute
    }
}

const reconnectRequest = (socket) => {
    console.log(`User ${socket.userId} requested reconnection`);
    socket.emit('reconnectApproved', {
        success: true,
        approved: true,
        message: 'Reconnection initiated',
        userData: socket.userData,
        timestamp: new Date().toISOString()
    });
};

const disconnect = (socket,reason) => {
    console.log(`User ${socket.userId} disconnected: ${reason}`);

    //TODO: Cleanup user data from sets
    connectedUsers.delete(socket.userId);

    typingUsers.forEach((typingSet,roomId) => {
        if(typingSet.has(socket.userId)) {
            typingSet.delete(socket.userId);
            if(typingSet.size === 0) {
                typingUsers.delete(roomId);
            }
        }
    });

    socket.rooms.forEach((roomId) => {
        if(roomId !== socket.id) { // Skip socket's own room
            socket.to(roomId).emit('userOffline', {
                success: true,
                userId: socket.userId,
                timestamp: new Date().toISOString()
            });
        }
    });
}

module.exports = {
    sendMessage,
    joinRoom,
    leaveRoom,
    typing,
    messageRead,
    onlineUsersInRoom,
    updateStatus,
    error,
    appStateChange,
    reconnectRequest,
    disconnect
};