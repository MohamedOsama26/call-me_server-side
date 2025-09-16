const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

connectDB()
    .then(() => {
        console.log('✅ DB Connected');
        app.listen(PORT, HOST,error => {
            if (error) throw error;
            console.log(`🚀 Server is running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ Failed to connect to DB:', err);
        process.exit(1);
    });
