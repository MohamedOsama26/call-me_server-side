// -------------------- Module Imports --------------------
const express = require('express'); // Express framework
const cors = require('cors'); // Cross-Origin Resource Sharing
const helmet = require('helmet'); // Security headers
const morgan = require('morgan'); // HTTP request logger
const compression = require('compression'); // Gzip compression
const rateLimit = require("express-rate-limit"); // Rate limiting
const path = require('path'); // Path utilities
const { globalErrorHandler } = require('./middleware/error.handler'); // Global error handler
require('dotenv').config(); // Load environment variables

// -------------------- Route Imports ---------------------
const authRoutes = require('./routes/auth.routes');
// TODO: Import other route modules as needed
// const bookingRoutes = require('./routes/booking.routes');
// const labInfoRoutes = require('./routes/labInfo.routes');
// const resultsRoutes = require('./routes/results.routes');
// const adminRoutes = require('./routes/admin.routes');
// const userRoutes = require('./routes/user.routes');
// const homeRoutes = require('./routes/home.routes');
// const feedbackRoutes = require('./routes/feedback.routes');

// -------------------- App Initialization ----------------
const app = express();

// -------------------- Middleware Setup ------------------

/**
 * Sets security-related HTTP headers using Helmet.
 * Disables 'x-powered-by' to hide Express usage.
 * Enables gzip compression for responses.
 * Sets up HTTP request logging with Morgan.
 */
app.set('trust proxy', 1); // Trust first proxy (remove if not behind a reverse proxy)
app.disable('x-powered-by');
app.use(helmet());
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

/**
 * Configures CORS (Cross-Origin Resource Sharing) to allow requests
 * only from specified origins defined in the environment variable.
 */
const allowList = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

const corsOptions = {
    origin: allowList.length
        ? function (origin, cb) {
            // Allow non-browser clients (no Origin header)
            if (!origin) return cb(null, true);
            return allowList.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'));
        }
        : false, // Block all if no origins specified
    credentials: !!allowList.length,
    methods: ['GET', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};
app.use(cors(corsOptions));

/**
 * Parses incoming JSON and URL-encoded payloads with size limits.
 */
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

/**
 * Serves static files from the 'uploads' directory.
 * Sets cache control headers for immutability and max age.
 */
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    immutable: true,
    maxAge: '1d',
    dotfiles: 'ignore',
}));

// -------------------- Health Check Endpoint -------------

/**
 * Health check endpoint to verify server status.
 * Returns environment and current server time.
 */
app.get('/healthz', (req, res) => {
    res.status(200).json({
        status: 'ok',
        env: process.env.NODE_ENV || 'dev',
        time: new Date().toISOString(),
    });
});

// -------------------- Rate Limiting ---------------------

/**
 * Applies rate limiting to authentication routes to prevent brute-force attacks.
 */
const authLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 100 });
app.use('/api/v1/auth', authLimiter);

// -------------------- API Routes ------------------------

/**
 * Mounts all API route modules under their respective paths.
 * Each route module should handle its own endpoints and logic.
 */
app.use('/api/v1/auth', authRoutes);
// app.use('/api/v1/bookings', bookingRoutes);
// app.use('/api/v1/lab-info', labInfoRoutes);
// app.use('/api/v1/results', resultsRoutes);
// app.use('/api/v1/admin', adminRoutes);
// app.use('/api/v1/users', userRoutes);
// app.use('/api/v1/home', homeRoutes);
// app.use('/api/v1/feedback', feedbackRoutes);

// -------------------- Swagger Documentation -------------

/**
 * Serves Swagger API documentation at /api/docs.
 */
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * Serves the raw OpenAPI JSON at /api/swagger.json for Postman import.
 * You can import this URL directly in Postman ("Import" > "Link").
 */
app.get('/api/swagger.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// -------------------- 404 Not Found Handler --------------

/**
 * Handles requests to unknown endpoints with a 404 response.
 */
app.use((req, res) => {
    res.status(404).json({
        status: 'fail',
        message: 'Not Found',
        path: req.originalUrl,
    });
});

// -------------------- Global Error Handler ---------------

/**
 * Handles all uncaught errors and sends a standardized error response.
 */
app.use(globalErrorHandler);

// -------------------- Export App -------------------------
module.exports = app;