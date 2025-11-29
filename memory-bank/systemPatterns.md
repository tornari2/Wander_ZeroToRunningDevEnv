# System Patterns

## System Architecture

### High-Level Architecture

The system uses a **microservices-style local development architecture** with Docker Compose orchestration:

```
Developer Machine
  └── Docker Compose Network (wander-dev)
      ├── Frontend Container (React + Vite)
      ├── Backend Container (Express + Node.js)
      ├── PostgreSQL Container
      └── Redis Container
```

### Service Communication

1. **Frontend → Backend:** HTTP requests (localhost:4001, backend port 4000 in container)
2. **Backend → PostgreSQL:** SQL queries via Prisma ORM with adapter pattern
3. **Backend → Redis:** Cache operations via ioredis client
4. **All Services:** Communicate via Docker internal network

### Container Architecture

- **Isolation:** Each service runs in its own isolated container
- **Networking:** Services communicate via Docker's internal bridge network
- **Port Mapping:** Services exposed to host via mapped ports (3000, 4000, 5432, 6379)
- **Volume Mounts:** Source code mounted for hot reload, volumes for persistent data
- **Health Checks:** Deep health checks verify all dependencies are working

## Key Technical Decisions

### 1. Docker Compose Over Kubernetes
**Decision:** Use Docker Compose for local development
**Rationale:** 
- Simpler, lighter-weight for local dev
- No Kubernetes cluster required
- Faster startup times
- Easier for developers to understand and debug

### 2. Service Dependency Ordering
**Decision:** Use `depends_on` with `condition: service_healthy`
**Rationale:**
- Ensures services start in correct order
- Prevents connection errors during startup
- Clear dependency chain: PostgreSQL/Redis → Backend → Frontend

### 3. Deep Health Checks
**Decision:** Backend health endpoint verifies DB + Redis connections, not just HTTP response
**Rationale:**
- Catches configuration errors early
- Ensures all dependencies are actually working
- Better developer experience (know immediately if something is wrong)

### 4. Hot Reload Strategy
**Decision:** 
- Frontend: Vite HMR (Hot Module Replacement)
- Backend: tsx watch (module reload, not process restart)
**Rationale:**
- Faster feedback loops
- No process restart overhead for backend
- Industry-standard tools

### 5. Prisma Over Raw SQL
**Decision:** Use Prisma 7.x ORM with adapter pattern instead of raw `pg` client
**Rationale:**
- Type safety and autocomplete
- Built-in migrations
- Better developer experience
- Industry standard for TypeScript projects
- **Implementation:** Prisma 7 requires `@prisma/adapter-pg` with `pg` pool
- **Note:** Prisma 7 uses `prisma.config.ts` for database URL configuration
- Prisma Client generation handled at container startup via entrypoint script
- Client output configured to `src/generated/prisma` directory

### 6. npm Over pnpm/yarn
**Decision:** Use npm as default package manager
**Rationale:**
- Zero installation required (ships with Node.js)
- Universal - every developer has it
- Aligns with "zero-to-running" philosophy

### 7. Node 20 LTS
**Decision:** Use Node.js 20 LTS
**Rationale:**
- Current LTS (supported until 2026)
- Modern features
- Good balance of stability and modernity

### 8. Express.js Framework
**Decision:** Use Express.js for backend
**Rationale:**
- Most familiar to Node.js developers
- Minimal, flexible
- Huge ecosystem
- Perfect for starter templates

## Design Patterns in Use

### 1. Container Pattern
- Each service is containerized for isolation and consistency
- Uses official Docker images where possible (postgres, redis, node)

### 2. Dependency Injection
- Services receive configuration via environment variables
- Database and Redis connections injected via env vars
- Makes services testable and configurable

### 3. Health Check Pattern
- Each service exposes a health endpoint or health check command
- Docker Compose uses health checks to determine service readiness
- Prevents cascading failures during startup

### 4. Volume Mount Pattern
- Source code mounted as volumes for hot reload
- `node_modules` as named volumes for performance
- Database data as named volumes for persistence

### 5. Environment Configuration Pattern
- `.env.example` provides template
- `.env` (gitignored) provides local overrides
- All configuration externalized, no hardcoded values

### 6. Makefile Pattern
- Simple command wrapper around Docker Compose
- Provides intuitive interface (`make dev` vs `docker compose up`)
- Can add pre-flight checks and helpful messages
- Includes startup monitoring with progress indicators
- Enhanced with `dev-detached` option for background operation

### 7. Enhanced Logging Pattern
- Colored log output using chalk library
- Log levels: info (blue), success (green), warn (yellow), error (red), debug (magenta)
- Timestamps on all log messages
- Startup progress indicators using ora library
- Success messages when all services are ready
- Custom logger utility for consistent formatting

## Component Relationships

### Startup Dependency Chain
```
PostgreSQL (no dependencies)
    ↓
Redis (no dependencies)
    ↓
Backend (depends on: PostgreSQL health + Redis health)
    ↓
Frontend (depends on: Backend health)
```

### Data Flow
1. **User Request:** Browser → Frontend (port 3001 on host, 3000 in container)
2. **API Call:** Frontend → Backend (port 4001 on host, 4000 in container)
3. **Data Retrieval:** Backend → PostgreSQL (port 5433 on host, 5432 in container)
4. **Cache Check:** Backend → Redis (port 6379)
5. **Response:** Backend → Frontend → Browser

**Note:** Port mappings:
- Host ports may differ from container ports to avoid conflicts
- Internal Docker networking uses container ports
- External access uses host ports

### Code Change Flow
1. **Developer edits code** → File saved
2. **Volume mount detects change** → Triggers hot reload
3. **Frontend:** Vite HMR updates browser
4. **Backend:** tsx watch reloads module
5. **No container restart needed**

## Data Flow

### Request Flow
```
User Browser
  ↓ HTTP Request
Frontend (React + Vite)
  ↓ API Call (HTTP)
Backend (Express)
  ↓ Query/Cache
PostgreSQL / Redis
  ↓ Response
Backend
  ↓ JSON Response
Frontend
  ↓ Rendered HTML
User Browser
```

### Development Flow
```
Developer edits code
  ↓ File saved
Volume mount detects change
  ↓ Triggers hot reload
Frontend: Vite HMR → Browser updates
Backend: tsx watch → Module reloads
  ↓ Changes reflected instantly
Developer sees results immediately
```

## Security Patterns

### Development Environment Security
- **No Real Secrets:** All credentials are development-only mock values
- **Network Isolation:** Services communicate via Docker internal network
- **No Authentication:** Redis and PostgreSQL don't require auth (local dev only)
- **Volume Permissions:** Containers run as non-root users where possible

### Container Security
- Use Alpine Linux base images (smaller attack surface)
- Non-root users in containers
- Only necessary ports exposed
- No production secrets in codebase

### Environment Variables
- Sensitive values in `.env` file (gitignored)
- `.env.example` contains placeholders only
- Clear documentation about what each variable does

---

**Architecture Type:** Microservices (local development)  
**Orchestration:** Docker Compose  
**Pattern:** Container-based development environment
