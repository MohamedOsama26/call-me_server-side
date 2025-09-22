const controller = require("./chatting.controller");


const chattingSocketConnect = (io) => {

    // Middleware to authenticate and attach user data to socket
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            const userId = socket.handshake.auth.userId;
            const userName = socket.handshake.auth.userName;
            const userAvatar = socket.handshake.auth.userAvatar;
            const deviceInfo = socket.handshake.auth.deviceInfo;
            console.log('📱 Flutter client connecting:', {
                userId,
                userName,
                deviceInfo,
                userAgent: socket.handshake.headers['user-agent']
            });

            const mockUser = {
                id: userId || "mock-user",
                name: userName || "Mock User",
                avatar: userAvatar || "https://i.pravatar.cc/150?u=mock-user",
                deviceInfo: deviceInfo || "Unknown Device"
            };

            socket.userId = mockUser.id; // Attach user ID to socket
            socket.userData = mockUser; // Attach full user data to socket

            // For real implementation, uncomment below and implement token validation
            /**
             Example: Extract token from query parameters or headers
             const token = socket.handshake.auth.token;
             If using headers:
             const token = socket.handshake.headers['authorization']?.split(' ')[1];
             */

            next();
        } catch (error) {
            console.error("Socket authentication error:", error);
            next(new Error("Authentication error"));
        }
    });

    // Handle new socket connections
    io.on("connection", (socket) => {
        console.log(`🟢 New client connected: ${socket.id}`);

        socket.emit("connected", {
            success: true,
            userData: socket.userData,
            socketId: socket.id,
            serverTime: new Date().toISOString(),
            // Useful for Flutter clients
            connectionInfo: {
                transport: socket.conn.transport.name,
                upgraded: socket.conn.upgraded,
                readyState: socket.conn.readyState
            }
        });

        //TODO: Store connected users


        //TODO: Handle all socket events
        socket.on('joinRoom', (room) => controller.joinRoom(socket, room));
        socket.on('leaveRoom', (room) => controller.leaveRoom(socket, room));
        socket.on('sendMessage', (message) => controller.sendMessage(socket, message));
        socket.on('typing', (data) => controller.typing(socket, data));
        socket.on('messageRead', (data) => controller.messageRead(socket, data));
        socket.on('getOnlineUsers', (roomId) => controller.onlineUsersInRoom(socket, roomId, io));
        socket.on('updateStatus', (status) => controller.updateStatus(socket, status));
        socket.on('error', (error) => controller.error(socket, error));
        socket.on('appStateChange', (state) => controller.appStateChange(socket, state));
        socket.on('reconnectRequest', () => controller.reconnectRequest(socket));
        socket.on('disconnect', (reason) => controller.disconnect(socket, reason));
    });
}

module.exports = {
    chattingSocketConnect
};