const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB using Mongoose.
 * Retries the connection up to the specified number of times if it fails.
 * @param {number} retries - Number of connection retry attempts (default: 5)
 * @returns {Promise<mongoose.Connection>} The mongoose connection instance
 */
const connectDB = async (retries = 5) => {
    try {
        // Connection options for Mongoose
        const options = {
            maxPoolSize: 10, // Maintain up to 10 socket connections
            serverSelectionTimeoutMS: 5000, // Try to connect for 5 seconds
            socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
            family: 4, // Use IPv4
            bufferCommands: false, // Disable mongoose buffering
        };

        // Attempt to connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGO_URI, options);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Event listeners for connection status
        mongoose.connection.on('connected', () => {
            console.log('📡 Mongoose connected to MongoDB');
        });

        mongoose.connection.on('error', (err) => {
            console.error(`❌ Mongoose connection error: ${err}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('📴 Mongoose disconnected from MongoDB');
        });

        return conn;

    } catch (error) {
        // Log connection error and retry if attempts remain
        console.error(`❌ MongoDB Connection Error: ${error.message}`);

        if (retries > 0) {
            console.log(`🔄 Retrying connection... (${retries} attempts left)`);
            await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds before retry
            return connectDB(retries - 1);
        }

        // Exit process if all retries are exhausted
        console.error('💥 Max retries reached. Exiting...');
        process.exit(1);
    }
};

/**
 * Gracefully closes the MongoDB connection on application termination.
 */
const gracefulShutdown = async () => {
    try {
        await mongoose.connection.close();
        console.log('🔌 MongoDB connection closed through app termination');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during graceful shutdown:', error);
        process.exit(1);
    }
};

// Listen for termination signals and close the connection gracefully
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Export the connectDB function for use in the application
module.exports = connectDB;