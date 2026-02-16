# Task Manager - Full Stack Application

A scalable REST API with JWT authentication, role-based access control, and a React frontend for task management.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Frontend:** React.js (Vite)
- **Authentication:** JWT (access + refresh tokens), bcryptjs
- **Documentation:** Swagger/OpenAPI 3.0
- **Deployment:** Docker + docker-compose

## Features

- User registration and login with password hashing
- JWT-based authentication (access token + refresh token)
- Role-based access control (user vs admin)
- Full CRUD operations on tasks
- Pagination, filtering, and sorting
- Input validation and sanitization
- Rate limiting and security headers
- Swagger API documentation
- Responsive React frontend
- Docker deployment ready

## Project Structure

```
backend project/
├── server/
│   └── src/
│       ├── config/         # DB, env, swagger configuration
│       ├── controllers/    # Route handlers (auth, task, admin)
│       ├── middlewares/    # Auth, error, rate limiting, role
│       ├── models/         # Mongoose schemas (User, Task)
│       ├── routes/v1/      # Versioned API routes
│       ├── validators/     # Input validation rules
│       ├── utils/          # JWT helpers, error/response classes
│       └── app.js          # Express app entry point
├── client/
│   └── src/
│       ├── components/     # ProtectedRoute, Navbar, TaskCard, TaskForm
│       ├── pages/          # Login, Register, Dashboard
│       ├── services/       # Axios API client
│       └── context/        # Auth context provider
├── docker-compose.yml
├── Dockerfile
└── SCALABILITY.md
```

## Prerequisites

- Node.js 20+
- MongoDB (local or Docker)
- npm or yarn

## Quick Start (Local Development)

### 1. Clone and configure

```bash
cd server
cp .env.example .env
# Edit .env with your settings (update JWT secrets for production)
```

### 2. Install dependencies and start backend

```bash
cd server
npm install
npm run dev
```

The server starts at `http://localhost:5000`.

### 3. Install dependencies and start frontend

```bash
cd client
npm install
npm run dev
```

The React app starts at `http://localhost:5173` with API proxy to port 5000.

### 4. View API documentation

Open `http://localhost:5000/api-docs` in your browser for Swagger UI.

## Docker Deployment

```bash
# Start everything (MongoDB + App)
docker-compose up --build

# The app will be available at http://localhost:5000
```

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | No | Register a new user |
| POST | `/api/v1/auth/login` | No | Login and receive JWT |
| GET | `/api/v1/auth/me` | Yes | Get current user profile |
| POST | `/api/v1/auth/refresh` | No | Refresh access token |
| POST | `/api/v1/auth/logout` | No | Logout (clears cookies) |

### Tasks (Protected)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/tasks` | Yes | List tasks (paginated, filterable) |
| POST | `/api/v1/tasks` | Yes | Create a new task |
| GET | `/api/v1/tasks/:id` | Yes | Get task by ID |
| PUT | `/api/v1/tasks/:id` | Yes | Update a task |
| DELETE | `/api/v1/tasks/:id` | Yes | Delete a task |

**Query parameters for GET /tasks:** `page`, `limit`, `status`, `priority`, `sortBy`, `order`

### Admin (Admin Role Required)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/admin/users` | Admin | List all users |
| DELETE | `/api/v1/admin/users/:id` | Admin | Delete user and their tasks |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Environment mode |
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/taskmanager` | MongoDB connection string |
| `JWT_SECRET` | - | Secret key for access tokens |
| `JWT_EXPIRE` | `15m` | Access token expiry |
| `JWT_REFRESH_SECRET` | - | Secret key for refresh tokens |
| `JWT_REFRESH_EXPIRE` | `7d` | Refresh token expiry |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

## Database Schema

### User
- `name` (String, required, max 50 chars)
- `email` (String, required, unique)
- `password` (String, hashed with bcrypt, 12 salt rounds)
- `role` (String: user | admin, default: user)
- `createdAt`, `updatedAt` (auto-generated)

### Task
- `title` (String, required, max 100 chars)
- `description` (String, optional, max 500 chars)
- `status` (String: pending | in-progress | completed)
- `priority` (String: low | medium | high)
- `dueDate` (Date, optional)
- `createdBy` (ObjectId, ref: User)
- `createdAt`, `updatedAt` (auto-generated)

## Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT access tokens (15min) + refresh tokens (7d)
- httpOnly cookie support alongside Bearer token
- Rate limiting: 100 req/15min general, 20 req/15min for auth
- Helmet security headers
- Input validation with express-validator
- CORS configuration
- Field whitelisting on updates (prevents mass assignment)
- Non-root Docker user
