const mongoose = require('mongoose');
const ensureAdmin = require('../utils/ensureAdmin');

exports.connectDB = async () => {
    if (mongoose.connection.readyState >= 1) {
        return;
    }
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log(`MongoDB Connected`);
        await ensureAdmin();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};