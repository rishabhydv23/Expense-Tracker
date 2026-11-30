# TrackExpense

A full-stack expense tracker application with a React + Vite frontend and an Express + MongoDB backend.

## Features

- User authentication and registration
- Income and expense tracking
- High-performance Redis caching for dashboard aggregations and transactions
- Observability and monitoring with Prometheus and Grafana
- Dashboard analytics and charts
- Export support via Excel/XLSX libraries
- Responsive React UI with Tailwind CSS and Recharts
- Secure backend with Helmet, CORS, JWT, and rate limiting

## Repository Structure

- `backend/` - Express API server
- `frontend/` - React + Vite web application

## Prerequisites

- Node.js 18+ or later
- npm
- MongoDB connection URI
- Redis (optional for local dev: if unavailable, app gracefully falls back to querying MongoDB directly)

## Backend Setup

1. Open a terminal and go to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with the following values:
   ```env
   MONGO_URI=your_mongo_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=4000
   CORS_ORIGIN=http://localhost:5173
   TRUST_PROXY=0
   REDIS_URL=redis://127.0.0.1:6379
   ```
4. Start the backend server:
   ```bash
   npm start
   ```

The backend default port is `4000` and the API root is `http://localhost:4000/api`.

## Frontend Setup

1. Open a terminal and go to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend runs on Vite, typically at `http://localhost:5173`.

## Configuration

The frontend uses the environment variable `VITE_API_URL` if provided. Default API base URL:

```js
http://localhost:4000/api
```

Example `.env` in `frontend/` if you want to override the API URL:

```env
VITE_API_URL=http://localhost:4000/api
```

## Running with Docker (Recommended)

You can run the entire full-stack application (Frontend, Backend, MongoDB, and Redis) with a single command using Docker Compose:

1. (Optional) Copy `.env.example` to `.env` in the root folder and configure your secrets:
   ```bash
   cp .env.example .env
   ```
   *(If not set, default development values and the containerized MongoDB and Redis services will be used automatically).*

2. Build and start all containers:
   ```bash
   docker-compose up --build
   ```
   Or in detached background mode:
   ```bash
   docker-compose up -d --build
   ```

3. Access the application:
   - **Frontend**: [http://localhost:5173](http://localhost:5173)
   - **Backend API**: [http://localhost:4000/api](http://localhost:4000/api)
   - **Prometheus**: [http://localhost:9090](http://localhost:9090)
   - **Grafana**: [http://localhost:3000](http://localhost:3000) (Default login: `admin` / `admin`)
   - **MongoDB**: `localhost:27017`
   - **Redis**: `localhost:6379`

4. Stop the containers:
   ```bash
   docker-compose down
   ```
   To also remove the database volume:
   ```bash
   docker-compose down -v
   ```

## Available Scripts

### Backend
- `npm start` — start the Express server with nodemon

### Frontend
- `npm run dev` — start the Vite development server
- `npm run build` — build the production app
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint checks

## Notes

- Ensure both backend and frontend are running while testing the app.
- If you use a different backend host or port, update the frontend `VITE_API_URL` accordingly.
- The backend requires `MONGO_URI` and `JWT_SECRET` to be set before starting.

## License

This project is released under the ISC license.
