# Zero-to-Running Developer Environment

A frictionless onboarding experience for Wander engineers. With a single command (`make dev`), developers can launch a fully functional local environment powered by Docker Compose.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd Wander_ZeroToRunningDevEnv

# Start all services
make dev
```

That's it! In under 10 minutes, you'll have:
- Frontend running at http://localhost:3000
- Backend API running at http://localhost:4000
- PostgreSQL database at localhost:5432
- Redis cache at localhost:6379

## 📋 Prerequisites

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Make** (for convenience commands)

### Verify Prerequisites

```bash
docker --version
docker-compose --version
make --version
```

## 🏗️ Architecture

### System Components

- **Frontend Container**: React 18+ with TypeScript, Vite, Tailwind CSS
- **Backend Container**: Node.js 20 LTS, Express.js, TypeScript
- **PostgreSQL Container**: PostgreSQL 16 (Alpine)
- **Redis Container**: Redis 7 (Alpine)

### Technology Stack

- **Frontend**: React 18+, TypeScript 5.x, Vite 5.x, Tailwind CSS 3.x
- **Backend**: Node.js 20 LTS, Express.js 4.x, TypeScript 5.x, tsx (hot reload)
- **Database**: PostgreSQL 16 with Prisma 5.x ORM
- **Cache**: Redis 7 with ioredis 5.x
- **Infrastructure**: Docker Compose 2.x

## 📖 Make Commands

| Command | Description |
|---------|-------------|
| `make dev` | Start all services with progress indicators and show logs |
| `make dev-detached` | Start all services in background with progress indicators |
| `make down` | Stop all services and remove containers |
| `make logs` | Show service logs (usage: `make logs SERVICE=backend`) |
| `make seed` | Seed the database |
| `make clean` | Remove containers and temporary files |
| `make restart` | Restart all services |
| `make shell` | Open shell in service (usage: `make shell SERVICE=backend`) |
| `make help` | Show available commands |

## 🔗 Service URLs

Once services are running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Health Check**: http://localhost:4000/health
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 🛠️ Development

### Hot Reload

Both frontend and backend support hot reload:
- **Frontend**: Vite HMR (Hot Module Replacement)
- **Backend**: tsx watch (module reload without process restart)

Changes to source code are automatically reflected without manual restarts.

### Database Migrations

```bash
# Run migrations (from backend container)
docker-compose exec backend npx prisma migrate dev

# Seed the database
docker-compose exec backend npx prisma db seed
```

### Accessing Services

```bash
# Open a shell in the backend container
docker-compose exec backend sh

# Open a shell in the frontend container
docker-compose exec frontend sh

# View logs
docker-compose logs -f [service-name]
```

## 🔍 Health Checks

The backend provides a comprehensive health check endpoint at `/health` that verifies:
- Express server status
- PostgreSQL connection (via Prisma)
- Redis connection (via ioredis)

Example response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "express": "ok",
    "postgresql": "ok",
    "redis": "ok"
  }
}
```

## 📊 Enhanced Logging

The development environment includes enhanced logging with colored output and startup progress indicators.

### Startup Progress Indicators

When you run `make dev`, you'll see real-time progress indicators showing:
- ✅ PostgreSQL starting up
- ✅ Redis starting up
- ✅ Backend initializing
- ✅ Frontend starting

Once all services are ready, you'll see a success message with all service URLs:

```
✨ All services are ready! ✨

Services available at:
  • Frontend: http://localhost:3000
  • Backend: http://localhost:4001
  • Backend Health: http://localhost:4001/health
  • PostgreSQL: localhost:5433
  • Redis: localhost:6379
```

### Colored Backend Logs

The backend uses colored logging with different log levels:

- **ℹ INFO** (blue) - General information messages
- **✓ SUCCESS** (green) - Successful operations and service initialization
- **⚠ WARN** (yellow) - Warning messages
- **✖ ERROR** (red) - Error messages
- **🔍 DEBUG** (magenta) - Debug messages (only in development mode)

Example log output:
```
[2025-11-29T03:39:24.479Z] ℹ INFO Initializing Express server...
[2025-11-29T03:39:24.485Z] ✓ SUCCESS Server is running on port 4000
[2025-11-29T03:39:24.562Z] ✓ SUCCESS PostgreSQL connection established
[2025-11-29T03:39:24.562Z] ✓ SUCCESS Redis connection established
[2025-11-29T03:39:24.562Z] ℹ INFO All services initialized and ready!
```

All logs include timestamps and are color-coded for easy scanning.

## 🐛 Troubleshooting

### Docker is not running

**Error**: `Error: Docker is not running. Please start Docker first.`

**Solution**: Start Docker Desktop or your Docker daemon.

### Port already in use

**Error**: `Error: bind: address already in use`

**Solution**: Either stop the service using the port, or change the port in `.env` file:
```bash
FRONTEND_PORT=3001
BACKEND_PORT=4001
```

### Database connection errors

**Error**: `PostgreSQL health check failed`

**Solution**: 
1. Ensure PostgreSQL container is running: `docker-compose ps`
2. Check database credentials in `.env` file
3. Verify DATABASE_URL format: `postgresql://user:password@postgres:5432/dbname`

### Services won't start

**Error**: Services fail to start or crash immediately

**Solution**:
1. Check logs: `docker-compose logs [service-name]`
2. Verify all environment variables are set correctly
3. Ensure Docker has enough resources allocated
4. Try rebuilding: `docker-compose build --no-cache`

### Frontend can't connect to backend

**Error**: CORS errors or connection refused

**Solution**:
1. Verify `VITE_API_URL` is set correctly in frontend environment
2. Ensure backend is running and accessible
3. Check that services are on the same Docker network

## 📁 Project Structure

```
.
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── backend/          # Express + TypeScript
│   ├── src/
│   ├── prisma/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml # Service orchestration
├── Makefile          # Convenience commands
└── README.md         # This file
```

## 🔐 Environment Variables

Create a `.env` file in the project root (or copy from `.env.example` if available):

```env
# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=wander_db
POSTGRES_PORT=5432

# Redis
REDIS_PORT=6379

# Backend
BACKEND_PORT=4000
NODE_ENV=development

# Frontend
FRONTEND_PORT=3000
VITE_API_URL=http://localhost:4000
```

## 📚 Additional Resources

### Memory Bank

This project uses a **Memory Bank** system to maintain context across Cursor sessions. The Memory Bank is located in the `memory-bank/` directory and contains comprehensive project documentation.

#### Core Files

- `memory-bank/projectbrief.md` - Project foundation and requirements
- `memory-bank/productContext.md` - Product vision and user experience
- `memory-bank/activeContext.md` - Current work and next steps
- `memory-bank/systemPatterns.md` - Architecture and design patterns
- `memory-bank/techContext.md` - Technologies and setup
- `memory-bank/progress.md` - Project status and progress

See `memory-bank/README.md` for more details.

## 🤝 Contributing

1. Clone the repository
2. Create a feature branch
3. Make your changes
4. Test with `make dev`
5. Submit a pull request

## 📝 License

[Add your license here]
