// Import winston logging library and daily rotate file transport
const winston = require('winston');
require('winston-daily-rotate-file');

/**
 * Defines the log format:
 * - Adds a timestamp to each log entry
 * - Includes error stack traces if available
 * - Formats logs as JSON for easier parsing and analysis
 */
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

/**
 * Creates and configures the logger instance:
 * - Sets the log level from environment variable or defaults to 'info'
 * - Applies the defined log format
 * - Adds default metadata (service name)
 * - Configures transports for log output:
 *    - DailyRotateFile: Writes logs to a file, rotating daily, with size and retention limits
 *    - Console: Outputs logs to the console with colorization and simple formatting for readability
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'call-me-server' },
  transports: [
    // File transport: rotates logs daily, keeps logs for 14 days, max file size 20MB
    new winston.transports.DailyRotateFile({
      filename: process.env.LOG_FILE || 'logs/app-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d'
    }),
    // Console transport: colorized and simplified output for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

/**
 * Exports the configured logger instance for use throughout the application.
 * Usage: const logger = require('./config/logger');
 * logger.info('message');
 */
module.exports = logger;
