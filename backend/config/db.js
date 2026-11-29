import mongoose from "mongoose";

const nodeEnv = process.env.NODE_ENV || 'development';
let isConnected = false;

export const connectDB = async () => {
    if (isConnected || mongoose.connection.readyState === 1) {
        return;
    }
    try {
        const db = await mongoose.connect(process.env.MONGO_URI);
        isConnected = db.connections[0].readyState === 1;
        if (nodeEnv === 'development') {
            console.log("Connected to MongoDB");
        }
    } catch (error) {
        console.error("Failed to connect to MongoDB:", error.message);
        if (!process.env.VERCEL) {
            process.exit(1);
        }
    }
};