import client from 'prom-client';

// Collect default Node.js system and process metrics
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ register: client.register });

// Histogram for HTTP request duration
export const httpRequestDurationSeconds = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 1.5, 2, 5]
});

// Counter for total HTTP requests
export const httpRequestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code']
});

// Helper to normalize routes and avoid high cardinality from IDs
const normalizeRoute = (req) => {
    if (req.route && req.route.path) {
        return (req.baseUrl || '') + req.route.path;
    }
    // Fallback: replace UUIDs and MongoDB ObjectIds with :id
    const path = req.baseUrl ? req.baseUrl + req.path : req.path;
    return path
        .replace(/[0-9a-fA-F]{24}/g, ':id')
        .replace(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g, ':id');
};

// Express middleware to measure request duration and count
export const metricsMiddleware = (req, res, next) => {
    // Avoid tracking metrics on /metrics endpoint itself
    if (req.path === '/metrics') {
        return next();
    }

    const start = process.hrtime();

    res.on('finish', () => {
        const duration = process.hrtime(start);
        const durationInSeconds = duration[0] + duration[1] / 1e9;
        const route = normalizeRoute(req);
        const statusCode = res.statusCode;

        httpRequestDurationSeconds
            .labels(req.method, route, statusCode)
            .observe(durationInSeconds);

        httpRequestsTotal
            .labels(req.method, route, statusCode)
            .inc();
    });

    next();
};

export const register = client.register;
