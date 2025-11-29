# Architecture

## System Overview

The Zero-to-Running Developer Environment is a containerized local development setup using Docker Compose to orchestrate four services: Frontend, Backend, PostgreSQL, and Redis.

## Service Architecture

### Service Ports (Host → Container)
- **Frontend:** `3000:3000` (React + Vite)
- **Backend:** `4001:4000` (Express + Node.js)
- **PostgreSQL:** `5433:5432` (Database)
- **Redis:** `6379:6379` (Cache)

**Note:** Backend and PostgreSQL use different host ports (4001, 5433) to avoid conflicts with existing services.

### Service Dependencies

```
PostgreSQL (no dependencies)
    ↓ (health check)
Redis (no dependencies)
    ↓ (health check)
Backend (waits for PostgreSQL + Redis healthy)
    ↓ (service_started)
Frontend (waits for Backend started)
```

## Container Configuration

### Frontend Container
- **Base Image:** `node:20-alpine`
- **Build Tool:** Vite 5.x
- **Hot Reload:** Vite HMR
- **Volume Mounts:**
  - `./frontend:/app` (source code)
  - `/app/node_modules` (named volume for performance)

### Backend Container
- **Base Image:** `node:20-alpine`
- **Runtime:** Node.js 20 LTS
- **Hot Reload:** tsx watch
- **Entrypoint:** `docker-entrypoint.sh` (generates Prisma Client)
- **Volume Mounts:**
  - `./backend:/app` (source code)
  - `/app/node_modules` (named volume for performance)

### PostgreSQL Container
- **Base Image:** `postgres:16-alpine`
- **Data Persistence:** Named volume `postgres_data`
- **Health Check:** `pg_isready`

### Redis Container
- **Base Image:** `redis:7-alpine`
- **Health Check:** `redis-cli ping`

## Network Architecture

### Docker Network
- **Network Name:** `wander-network`
- **Type:** Bridge network
- **Purpose:** Internal service communication

### Service Communication
- **Internal:** Services communicate via service names (e.g., `postgres:5432`, `redis:6379`)
- **External:** Services exposed to host via port mappings
- **Frontend → Backend:** `http://localhost:4001` (or via Docker network)

## Database Architecture

### Prisma 7 Configuration
- **Schema Location:** `backend/prisma/schema.prisma`
- **Config Location:** `backend/prisma.config.ts` (database URL)
- **Client Generation:** At container startup via entrypoint script
- **Migrations:** `backend/prisma/migrations/`

### Database Models
- **User:** id, email, name, posts, timestamps
- **Post:** id, title, content, published, authorId, timestamps

## Health Check Architecture

### Backend Health Endpoint
- **Endpoint:** `GET /health`
- **Checks:**
  1. Express server (always OK if endpoint responds)
  2. PostgreSQL connection (via Prisma `$queryRaw`)
  3. Redis connection (via ioredis `ping`)
- **Response Format:**
  ```json
  {
    "status": "ok" | "degraded",
    "timestamp": "ISO 8601",
    "services": {
      "express": "ok" | "error",
      "postgresql": "ok" | "error",
      "redis": "ok" | "error"
    }
  }
  ```

### Docker Health Checks
- **PostgreSQL:** `pg_isready -U postgres`
- **Redis:** `redis-cli ping`
- **Backend/Frontend:** No Docker health checks (rely on application-level)

## Development Workflow

### Startup Sequence
1. Docker Compose starts PostgreSQL and Redis
2. Health checks verify PostgreSQL and Redis are ready
3. Backend starts (entrypoint generates Prisma Client)
4. Backend waits for PostgreSQL and Redis health checks
5. Frontend starts after backend is running
6. All services ready

### Hot Reload Flow
1. Developer saves file change
2. Volume mount detects change
3. **Frontend:** Vite HMR updates browser
4. **Backend:** tsx watch reloads module
5. No container restart needed

### Database Workflow
1. Developer creates/modifies Prisma schema
2. Run migration: `docker-compose exec backend npx prisma migrate dev`
3. Prisma generates migration files
4. Migration applied to database
5. Prisma Client regenerated automatically

## File Structure

```
.
├── docker-compose.yml          # Service orchestration
├── Makefile                    # Convenience commands
├── .env.example                # Environment template
├── frontend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── components/
│   │       └── HealthStatus.tsx
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── Dockerfile
│   ├── docker-entrypoint.sh    # Prisma Client generation
│   ├── src/
│   │   ├── index.ts
│   │   └── lib/
│   │       ├── prisma.ts
│   │       └── redis.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── config.ts
│   │   └── seed.ts
│   └── package.json
└── memory-bank/                # Project documentation
```

## Security Considerations

### Development Only
- No authentication required for PostgreSQL or Redis
- HTTP only (no HTTPS)
- All services exposed to localhost
- Not suitable for production deployment

### Best Practices
- Use environment variables for all configuration
- No secrets in code or docker-compose.yml
- `.env` file gitignored
- Named volumes for data persistence

---

**Last Updated:** Implementation Phase  
**Status:** Core architecture complete, testing in progress
