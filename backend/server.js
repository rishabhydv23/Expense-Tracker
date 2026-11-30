import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import 'dotenv/config';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { errorHandler } from './utils/errorHandler.js';
import { metricsMiddleware, register } from './utils/metrics.js';

import userRouter from './routes/userRoute.js';
import incomeRouter from './routes/incomeRoute.js';
import expenseRouter from './routes/expenseRoute.js';
import dashboardRouter from './routes/dashboardRoute.js';

const app = express();
const port = process.env.PORT || 4000;
const rawOrigins = process.env.CORS_ORIGIN || 'http://localhost:5173';
const allowedOrigins = rawOrigins.split(',').map(o => o.trim().replace(/\/$/, ''));
const nodeEnv = process.env.NODE_ENV || 'development';

if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is required');
    process.exit(1);
}
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is required');
    process.exit(1);
}

if (process.env.TRUST_PROXY === '1' || process.env.VERCEL) {
    app.set('trust proxy', 1);
}

app.use(helmet());
app.use(cors({
    origin: (origin, callback) => {
        // allow server-to-server or tools with no origin
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, '');
        if (allowedOrigins.includes(normalized) || allowedOrigins.includes('*') || normalized.endsWith('.vercel.app')) {
            return callback(null, true);
        }
        callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(metricsMiddleware);

app.get('/metrics', async (req, res) => {
    try {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    } catch (err) {
        res.status(500).end(err.message || 'Metrics collection error');
    }
});

app.get('/', (req, res) => {
    res.send('API Working!');
});

if (!process.env.VERCEL) {
    connectDB();
}
connectRedis();

app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        next(err);
    }
});

app.use("/api/user", userRouter);
app.use("/api/income", incomeRouter);
app.use("/api/expense", expenseRouter);
app.use("/api/dashboard", dashboardRouter);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

app.use(errorHandler);

if (!process.env.VERCEL) {
    app.listen(port, () => {
        if (nodeEnv === 'development') {
            console.log(`Server running on port ${port}`);
        }
    });
}

export default app;
