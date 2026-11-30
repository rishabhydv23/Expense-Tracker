import mongoose from "mongoose";

const nodeEnv = process.env.NODE_ENV || 'development';
const cached = globalThis._mongooseCache || (globalThis._mongooseCache = { conn: null, promise: null });

export const connectDB = async () => {
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
        }).then((db) => {
            if (nodeEnv === 'development') {
                console.log("Connected to MongoDB");
            }
            return db;
        }).catch((error) => {
            cached.promise = null;
            console.error("Failed to connect to MongoDB:", error.message);
            if (!process.env.VERCEL) {
                process.exit(1);
            }
            throw error;
        });
    }

    cached.conn = await cached.promise;
    return cached.conn;
};