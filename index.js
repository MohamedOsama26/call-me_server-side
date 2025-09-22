const app = require('./app');
const connectDB = require('./config/db');
const {createServer} = require('http');
const {Server} = require('socket.io');
const {chattingSocketConnect} = require('./src/chatting/chatting.socket');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Create HTTP server and Socket.IO instance
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", //process.env.CORS_ORIGINS?.split(',') ||
        methods: ["GET", "POST"],
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization"]
    },
    // Mobile-friendly settings for Flutter clients
    transports: ['websocket', 'polling'], // Allow both transports for mobile
    allowEIO3: true, // Support older Engine.IO versions if needed
    pingTimeout: 60000,
    pingInterval: 25000,
    // Connection timeout for mobile networks
    connectTimeout: 45000,
    // Allow upgrade from polling to websocket
    upgradeTimeout: 30000,
    // Mobile-specific settings
    maxHttpBufferSize: 1e6, // 1MB for file uploads via socket
    httpCompression: true,
    perMessageDeflate: true
});

// Global error handling for Socket.IO
io.engine.on("connection_error", (err) => {
    console.log('❌ Socket.IO connection error:', {
        req: err.req?.url,
        code: err.code,
        message: err.message,
        context: err.context,
        type: err.type
    });
});

// Connect chat socket functionality
// connectChattingSocket(io);
chattingSocketConnect(io);
// Graceful shutdown handling
process.on('SIGTERM', () => {
    console.log('📴 SIGTERM received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('📴 SIGINT received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

connectDB()
    .then(() => {
        console.log('✅ DB Connected');
        server.listen(PORT, HOST, error => {
            if (error) throw error;
            console.log(`🚀 Server is running on ${HOST}:${PORT}`);
            console.log(`💬 Socket.IO is ready for chat connections`);
            console.log(`📱 Mobile clients can connect to: ws://${HOST}:${PORT}`);
            console.log(`🔗 REST API available at: http://${HOST}:${PORT}/api`);
        });
    })
    .catch(err => {
        console.error('❌ Failed to connect to DB:', err);
        process.exit(1);
    });
