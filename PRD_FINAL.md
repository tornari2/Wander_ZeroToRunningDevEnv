# Zero-to-Running Developer Environment (Docker Compose Edition)
**Organization:** Wander  
**Project ID:** 3MCcAvCyK7F77BpbXUSI_1762376408364  
**Version:** PRD v2.0 (Final - Technical Decisions Confirmed)  
**Status:** Ready for Implementation

---

## 1. Executive Summary

The **Zero-to-Running Developer Environment** provides a frictionless onboarding experience for Wander engineers. With a single command (`make dev`), developers can launch a fully functional local environment powered by Docker Compose. This environment includes:

- **Frontend:** React + TypeScript + Tailwind CSS (Vite)
- **Backend API:** Node.js + Express.js + TypeScript
- **PostgreSQL Database:** Version 16 with Prisma ORM
- **Redis Cache:** Version 7

This project eliminates manual environment setup, reduces onboarding time, and ensures every engineer develops against an identical, reproducible environment.

**Key Value Proposition:** Clone the repository, run `make dev`, and start coding in under 10 minutes.

---

## 2. Problem Statement

New developers joining Wander typically lose hours or days installing and configuring:
- Node.js and package managers
- PostgreSQL database
- Redis cache
- Environment variables
- Database migrations
- Hot reload configurations

These inconsistencies cause "works on my machine" issues, slow onboarding, and increase support overhead. By containerizing everything and orchestrating services with Docker Compose, we provide a fully consistent, instantly reproducible environment that works identically across macOS, Linux, and WSL2.

---

## 3. Goals & Success Metrics

### Goals
- Enable any developer to start the full stack with **one command** (`make dev`)
- Reduce onboarding time to **minutes, not hours or days**
- Eliminate environment drift and reduce support overhead by 90%+
- Provide a reusable starter template for new Wander projects

### Success Metrics
| Metric | Target |
|--------|--------|
| Time to first successful run | < 10 minutes |
| Developers onboarding without help | > 90% |
| Reduction in environment issues | > 90% |
| Coding time vs setup time | 80%+ coding |
| Cross-platform compatibility | macOS, Linux, WSL2 |

---

## 4. Target Users & Personas

### Target Users
- **New engineers** joining Wander and setting up their first project
- **Existing engineers** switching repositories or setting up new projects
- **Fullstack engineers** needing both frontend and backend running locally
- **Backend engineers** who want consistent database/cache environments

### Personas
- **Alex (New Hire):** Wants an effortless setup without installing Postgres/Redis manually. Needs clear documentation.
- **Jamie (Senior Engineer):** Prefers config-driven environments, wants everything in Docker. Values consistency.
- **Taylor (Fullstack):** Needs hot reload for frontend and backend. Wants fast feedback loops while coding.

---

## 5. User Stories

1. **As a new developer**, I want to clone the repository and run `make dev` to start all services so that I can begin coding immediately.
2. **As a developer**, I want hot reload for both frontend and backend so that my changes are reflected instantly without manual restarts.
3. **As a new hire**, I want to avoid installing Postgres/Redis manually so that I can focus on learning the codebase instead of fighting with setup.
4. **As a developer**, I want a single command (`make down`) to tear everything down cleanly so that I can reset my environment quickly.
5. **As an ops-savvy developer**, I want configuration in `.env` files so that I can customize ports, database names, and other settings.
6. **As a developer**, I want health checks to verify all services are working so that I know the environment is ready for development.

---

## 6. Functional Requirements

### P0: Must-Have (MVP)

#### Core Commands
- ✅ `make dev` - Launch full multi-service stack with proper startup ordering
- ✅ `make down` - Stop all services and clean up containers/networks
- ✅ `make logs` - View logs from all services (optional: `make logs service=backend`)

#### Services & Infrastructure
- ✅ **Frontend Service**
  - React 18+ with TypeScript
  - Vite for build tooling and dev server
  - Tailwind CSS for styling
  - Hot reload enabled (Vite HMR)
  - Accessible at `localhost:3000`

- ✅ **Backend Service**
  - Node.js 20 LTS
  - Express.js framework
  - TypeScript
  - Hot reload via `tsx watch` (no process restart overhead)
  - Accessible at `localhost:4000`
  - Health endpoint: `GET /health` that checks DB and Redis connections

- ✅ **PostgreSQL Database**
  - PostgreSQL 16 (official Docker image)
  - Persistent volume for data
  - Accessible at `localhost:5432`
  - Health check: connection test query

- ✅ **Redis Cache**
  - Redis 7 (official Docker image)
  - Accessible at `localhost:6379`
  - Health check: PING command

#### Configuration & Environment
- ✅ `.env.example` file with all required variables documented
- ✅ Auto-generate `.env` from `.env.example` if missing (Makefile target)
- ✅ Environment variables for:
  - Database connection (host, port, name, user, password)
  - Redis connection (host, port)
  - Backend port
  - Frontend port
  - Node environment (development)

#### Health Checks & Dependencies
- ✅ Deep health checks for all services:
  - Backend: Verifies Express server responds AND DB connection works AND Redis connection works
  - Frontend: Verifies Vite dev server responds
  - PostgreSQL: Connection test query
  - Redis: PING command
- ✅ Service dependency ordering in Docker Compose:
  - Frontend depends on Backend
  - Backend depends on PostgreSQL and Redis
  - Services wait for dependencies to be healthy before starting

#### Developer Experience
- ✅ Comprehensive README with:
  - Prerequisites (Docker, Make, Git)
  - Step-by-step onboarding instructions
  - All service URLs
  - Troubleshooting section
  - Architecture overview
- ✅ Color-coded startup logs (green for success, yellow for warnings, red for errors)
- ✅ Clear success message when all services are ready
- ✅ Graceful error handling for:
  - Missing Docker
  - Missing Make
  - Port conflicts (with helpful error messages)

#### Database Setup
- ✅ Prisma ORM configured
- ✅ Minimal schema example (1-2 tables for demonstration)
- ✅ Database seed script executable via `make seed`
- ✅ Prisma migrations directory structure

---

### P1: Should-Have (Enhanced DX)

#### Enhanced Logging & Feedback
- ✅ Startup progress indicator showing which services are starting
- ✅ Colored output (using Docker Compose labels or log formatting)
- ✅ Clear separation of logs per service
- ✅ Friendly success message: "✅ All services ready! Frontend: http://localhost:3000, Backend: http://localhost:4000"

#### Port Conflict Handling
- ✅ Warning message if ports are already in use
- ✅ Documentation on how to change ports in `.env`
- ✅ Fallback port suggestions in error messages

#### Makefile Targets
- ✅ `make seed` - Run database seed script
- ✅ `make clean` - Remove all containers, volumes, and networks (fresh start)
- ✅ `make restart` - Restart all services
- ✅ `make shell service=<name>` - Open shell in specified container

#### Configuration Enhancements
- ✅ Auto-copy `.env.example` to `.env` if `.env` doesn't exist (via Makefile)
- ✅ Clear documentation of each environment variable in `.env.example`
- ✅ Comments in `.env.example` explaining what each variable does

#### Code Examples
- ✅ Backend health endpoint that demonstrates DB + Redis connectivity
- ✅ Minimal frontend component that calls backend health endpoint
- ✅ Example Prisma query in backend code
- ✅ Example Redis usage in backend code

---

### P2: Nice-to-Have (Out of Scope for MVP)

The following features are **explicitly out of scope** for the initial version:

- ❌ Docker Compose profiles (`minimal`, `full`)
- ❌ Local HTTPS for frontend
- ❌ Pre-commit hooks (lint, typecheck)
- ❌ Migration or seeding auto-watcher
- ❌ Performance hints (CPU/memory) in logs
- ❌ Docker resource limits configuration
- ❌ Integration test suite
- ❌ CI/CD pipeline configuration

These may be added in future iterations based on user feedback.

---

## 7. Non-Functional Requirements

### Performance
- **Startup Time:** All services healthy and ready within 10 minutes on first run (includes image pulls)
- **Subsequent Starts:** All services ready within 2 minutes (cached images)
- **Hot Reload Latency:** < 1 second for code changes

### Security
- **No Real Secrets:** All credentials are development-only mock values
- **Environment Isolation:** Each service runs in its own container
- **Network Isolation:** Services communicate via Docker internal network
- **Volume Permissions:** Database volumes use appropriate user permissions

### Scalability
- **Extensible Architecture:** Easy to add new services (e.g., worker, message queue)
- **Configuration-Driven:** New services can be added via docker-compose.yml
- **Template Structure:** Clear separation allows teams to customize without breaking core functionality

### Developer Experience (DX)
- **Cross-Platform:** Works identically on macOS, Linux, and WSL2
- **Simple Commands:** Single-word Make targets (`dev`, `down`, `logs`)
- **Clear Errors:** Helpful error messages guide developers to solutions
- **Minimal Prerequisites:** Only requires Docker, Make, and Git
- **Documentation:** README answers 90% of common questions

### Maintainability
- **Well-Documented:** Every file has clear purpose and usage
- **Standard Patterns:** Follows Docker and Docker Compose best practices
- **Version Pinning:** All Docker images and dependencies are version-pinned

---

## 8. User Experience & Design Considerations

### Command-Line UX

**Startup Experience:**
```
$ make dev

🐳 Starting Docker Compose services...
📦 Pulling images (first time only)...
🔄 Starting PostgreSQL... ✅
🔄 Starting Redis... ✅
🔄 Starting Backend... ⏳ (waiting for DB)
✅ Backend healthy (DB & Redis connected)
🔄 Starting Frontend... ✅

🎉 All services ready!

Frontend:  http://localhost:3000
Backend:   http://localhost:4000
PostgreSQL: localhost:5432
Redis:     localhost:6379

Happy coding! 🚀
```

**Error Handling:**
- Port conflict: "⚠️  Port 3000 is already in use. Change FRONTEND_PORT in .env"
- Missing Docker: "❌ Docker not found. Please install Docker Desktop: https://docker.com"
- Missing .env: "⚠️  .env not found. Creating from .env.example..."

### Documentation Structure

The README should include:

1. **Quick Start** (30-second overview)
   - Install Docker
   - Clone repo
   - Run `make dev`

2. **Prerequisites** (detailed)
   - Docker Desktop/Engine installation
   - Make installation (if needed)
   - Git

3. **Getting Started** (step-by-step)
   - Clone repository
   - Copy `.env.example` to `.env`
   - Run `make dev`
   - Verify services are running

4. **Service URLs**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000
   - Backend Health: http://localhost:4000/health
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

5. **Available Commands**
   - `make dev` - Start all services
   - `make down` - Stop all services
   - `make logs` - View logs
   - `make seed` - Seed database
   - `make clean` - Remove everything
   - `make shell service=<name>` - Open shell

6. **Architecture Overview**
   - Service diagram
   - Data flow
   - Technology stack

7. **Troubleshooting**
   - Common issues and solutions
   - Port conflicts
   - Database connection issues
   - Docker permission errors

8. **Customization**
   - How to change ports
   - How to add new services
   - How to modify database schema

---

## 9. Technical Requirements

### Architecture

**Local Development Architecture:**
```
┌─────────────┐
│   Frontend  │  React + Vite + Tailwind
│  (Port 3000)│
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────┐
│   Backend   │  Node.js + Express + TypeScript
│  (Port 4000)│
└───┬──────┬──┘
    │      │
    │      │
    ▼      ▼
┌────────┐  ┌────────┐
│Postgres│  │ Redis  │
│ :5432  │  │ :6379  │
└────────┘  └────────┘
```

**Container Orchestration:**
- Docker Compose for service orchestration
- Internal Docker network for service communication
- Named volumes for persistent data (PostgreSQL)

---

### Technology Stack (Confirmed)

#### Frontend
- **Framework:** React 18+
- **Language:** TypeScript 5.x
- **Build Tool:** Vite 5.x
- **Styling:** Tailwind CSS 3.x
- **Package Manager:** npm (included with Node.js)

#### Backend
- **Runtime:** Node.js 20 LTS
- **Framework:** Express.js 4.x
- **Language:** TypeScript 5.x
- **Hot Reload:** `tsx` with `--watch` flag
- **Database ORM:** Prisma 5.x
- **Database Driver:** PostgreSQL client (via Prisma)
- **Cache Client:** `ioredis` 5.x
- **Package Manager:** npm

#### Infrastructure
- **Containerization:** Docker Engine 24+ or Docker Desktop
- **Orchestration:** Docker Compose 2.x
- **Database:** PostgreSQL 16 (official image)
- **Cache:** Redis 7 (official image)

#### Tooling
- **Command Wrapper:** Make (GNU Make or compatible)
- **Version Control:** Git

---

### Container Specifications

#### Frontend Container
- **Base Image:** `node:20-alpine`
- **Working Directory:** `/app`
- **Ports:** `3000:3000`
- **Volume Mounts:** 
  - Source code for hot reload
  - `node_modules` volume (performance)
- **Health Check:** HTTP GET `http://localhost:3000`
- **Startup Command:** `npm run dev`
- **Environment Variables:**
  - `VITE_API_URL` (backend URL)

#### Backend Container
- **Base Image:** `node:20-alpine`
- **Working Directory:** `/app`
- **Ports:** `4000:4000`
- **Volume Mounts:**
  - Source code for hot reload
  - `node_modules` volume (performance)
- **Health Check:** HTTP GET `http://localhost:4000/health` (must return 200)
  - Health endpoint must verify:
    - Express server is responding
    - PostgreSQL connection works
    - Redis connection works
- **Startup Command:** `npm run dev` (runs `tsx watch src/index.ts`)
- **Environment Variables:**
  - `DATABASE_URL` (PostgreSQL connection string)
  - `REDIS_HOST`
  - `REDIS_PORT`
  - `PORT` (default: 4000)
  - `NODE_ENV` (development)

#### PostgreSQL Container
- **Base Image:** `postgres:16-alpine`
- **Ports:** `5432:5432`
- **Volumes:**
  - Named volume for persistent data
- **Health Check:** `pg_isready -U postgres`
- **Environment Variables:**
  - `POSTGRES_USER`
  - `POSTGRES_PASSWORD`
  - `POSTGRES_DB`

#### Redis Container
- **Base Image:** `redis:7-alpine`
- **Ports:** `6379:6379`
- **Volumes:**
  - Optional: Redis data persistence
- **Health Check:** `redis-cli ping` (should return "PONG")
- **No authentication** (local dev only)

---

### Default Ports

| Service | Port | Environment Variable |
|---------|------|---------------------|
| Frontend | 3000 | `FRONTEND_PORT` |
| Backend | 4000 | `BACKEND_PORT` |
| PostgreSQL | 5432 | `POSTGRES_PORT` |
| Redis | 6379 | `REDIS_PORT` |

All ports should be configurable via `.env` file.

---

### File Structure

```
.
├── README.md                 # Comprehensive onboarding guide
├── Makefile                  # Command wrapper (dev, down, logs, seed, etc.)
├── docker-compose.yml        # Service orchestration
├── .env.example              # Environment variable template
├── .env                      # Local environment (gitignored)
├── .gitignore                # Git ignore rules
│
├── frontend/
│   ├── Dockerfile            # Frontend container definition
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx          # Entry point
│       ├── App.tsx           # Main component (calls /health)
│       └── ...
│
├── backend/
│   ├── Dockerfile            # Backend container definition
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── migrations/       # Migration files
│   └── src/
│       ├── index.ts          # Entry point (Express server)
│       ├── routes/
│       │   └── health.ts     # Health check endpoint
│       ├── db/
│       │   └── prisma.ts     # Prisma client
│       ├── cache/
│       │   └── redis.ts      # Redis client
│       └── ...
│
└── docs/                     # Optional: Additional documentation
```

---

### Health Check Implementation

#### Backend Health Endpoint (`GET /health`)

Should return JSON:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00Z",
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

**Implementation:**
1. Check Express server is running (trivial)
2. Check PostgreSQL: Run `SELECT 1` query via Prisma
3. Check Redis: Run `PING` command via ioredis
4. Return 200 if all healthy, 503 if any service down

**Docker Health Check:**
- Command: `wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1`
- Interval: 10s
- Timeout: 5s
- Retries: 3
- Start period: 40s (allows for initial startup)

---

### Service Dependencies & Startup Order

Docker Compose dependency chain:
```
PostgreSQL (no deps)
    ↓
Redis (no deps)
    ↓
Backend (depends on: PostgreSQL health + Redis health)
    ↓
Frontend (depends on: Backend health)
```

**Implementation:**
- Use `depends_on` with `condition: service_healthy`
- Each service has explicit healthcheck
- Frontend waits for backend to be healthy before starting

---

## 10. Dependencies & Assumptions

### Dependencies

**Required Software:**
- **Docker Desktop** (macOS/Windows) or **Docker Engine** (Linux)
  - Minimum version: Docker 24.0+
  - Docker Compose: Included in Docker Desktop, or standalone v2.0+
- **Make** (GNU Make or compatible)
  - macOS: Pre-installed
  - Linux: Usually pre-installed
  - Windows: Use WSL2 or install via Chocolatey
- **Git**
  - For cloning the repository

**Not Required:**
- ❌ Node.js (installed in containers)
- ❌ PostgreSQL (runs in container)
- ❌ Redis (runs in container)
- ❌ npm/yarn/pnpm globally (runs in containers)

### Assumptions

1. **Developer Experience:**
   - Developer has basic CLI familiarity (can run commands in terminal)
   - Developer can install Docker Desktop if needed
   - Developer has Git installed

2. **System Requirements:**
   - 8GB+ RAM available for Docker
   - 10GB+ disk space for Docker images and volumes
   - Internet connection for first-time image pulls

3. **Codebase:**
   - Frontend and backend code will be scaffolded from scratch
   - Minimal "Hello World" functionality is sufficient
   - Code serves as a template/demo, not production application

4. **Database:**
   - Minimal schema (1-2 example tables)
   - Seed script provides sample data
   - Prisma will handle migrations

5. **Network:**
   - Ports 3000, 4000, 5432, 6379 are available by default
   - Developers can change ports via `.env` if conflicts occur

---

## 11. Out of Scope

The following are **explicitly out of scope** for this project:

- ❌ **Kubernetes** - This is Docker Compose only
- ❌ **Cloud deployments** (GKE, ECS, etc.)
- ❌ **CI/CD pipelines** - This is local dev environment only
- ❌ **Production secrets management** - Only development mock secrets
- ❌ **Production routing, load balancing, or reverse proxy**
- ❌ **Observability tools** (Prometheus, Grafana, etc.)
- ❌ **Local HTTPS** - HTTP only for simplicity
- ❌ **Docker Compose profiles** - Single configuration
- ❌ **Pre-commit hooks** - Can be added by teams using the template
- ❌ **Testing infrastructure** - Focus is on environment setup
- ❌ **Migration auto-watcher** - Manual migration runs
- ❌ **Performance monitoring** - Not needed for local dev

These may be addressed in future versions or by teams customizing the template.

---

## 12. Deliverables

### Core Files

1. **`docker-compose.yml`**
   - All 4 services defined (frontend, backend, postgres, redis)
   - Health checks for all services
   - Service dependencies (startup ordering)
   - Named volumes for persistence
   - Internal networking configuration
   - Environment variable references

2. **`frontend/Dockerfile`**
   - Multi-stage build (optional optimization)
   - Node 20 Alpine base image
   - Volume mounts for hot reload
   - Proper working directory
   - Non-root user (security best practice)

3. **`backend/Dockerfile`**
   - Multi-stage build (optional optimization)
   - Node 20 Alpine base image
   - Volume mounts for hot reload
   - Proper working directory
   - Non-root user (security best practice)

4. **`Makefile`**
   - `make dev` - Start all services
   - `make down` - Stop all services
   - `make logs` - View logs (all services or specific service)
   - `make seed` - Run database seed script
   - `make clean` - Remove all containers, volumes, networks
   - `make restart` - Restart all services
   - `make shell service=<name>` - Open shell in container
   - Helper targets (auto-generate .env from .env.example)

5. **`.env.example`**
   - All required environment variables
   - Clear documentation/comments for each variable
   - Sensible defaults
   - Sections: Database, Redis, Backend, Frontend

6. **`.gitignore`**
   - `.env` file
   - `node_modules/`
   - Docker volumes data (if applicable)
   - IDE files
   - OS files

### Frontend Code

7. **`frontend/package.json`**
   - React, TypeScript, Vite dependencies
   - Tailwind CSS configuration
   - Scripts: `dev`, `build`, `preview`

8. **`frontend/src/`**
   - Minimal React app
   - Component that calls backend `/health` endpoint
   - Tailwind styling
   - TypeScript configuration

9. **`frontend/vite.config.ts`**
   - Configured for Docker networking
   - Hot module replacement enabled

10. **`frontend/tailwind.config.js`**
    - Basic Tailwind setup

### Backend Code

11. **`backend/package.json`**
    - Express, TypeScript, tsx dependencies
    - Prisma dependencies
    - ioredis dependency
    - Scripts: `dev`, `build`, `prisma:generate`, `prisma:migrate`, `prisma:seed`

12. **`backend/src/index.ts`**
    - Express server setup
    - Health endpoint implementation
    - Database and Redis connection initialization
    - Graceful error handling

13. **`backend/src/routes/health.ts`**
    - Health check endpoint
    - Database connectivity test
    - Redis connectivity test
    - Returns structured JSON response

14. **`backend/prisma/schema.prisma`**
    - Minimal schema (1-2 example tables)
    - Example: User table with id, name, email
    - Proper Prisma configuration

15. **`backend/prisma/seed.ts`**
    - Database seed script
    - Creates sample data
    - Executable via `npm run prisma:seed`

16. **Database Migration Files**
    - Initial migration from Prisma schema
    - Located in `backend/prisma/migrations/`

### Documentation

17. **`README.md`**
    - Executive summary
    - Prerequisites
    - Quick start guide
    - Step-by-step setup instructions
    - Service URLs
    - Available Make commands
    - Architecture diagram
    - Troubleshooting section
    - Customization guide
    - Technology stack overview

18. **`docs/` (Optional)**
    - Architecture deep-dive
    - Adding new services guide
    - Common customization patterns

---

## 13. Implementation Phases

### Phase 1: Foundation (P0 Core)
- Docker Compose file with all services
- Basic Dockerfiles for frontend and backend
- Minimal code scaffolding (Hello World)
- Basic health checks
- Makefile with `dev` and `down` commands
- `.env.example` file

### Phase 2: Enhanced Functionality (P0 Complete)
- Deep health checks (DB + Redis connectivity)
- Service dependency ordering
- Frontend calling backend health endpoint
- Prisma setup with minimal schema
- Database seed script
- Auto-generate `.env` from `.env.example`
- Comprehensive README

### Phase 3: Developer Experience (P1)
- Enhanced logging with colors
- Startup progress indicators
- Port conflict warnings
- Additional Makefile targets (`logs`, `seed`, `clean`, `restart`, `shell`)
- Improved error messages
- Documentation refinements

---

## 14. Future Enhancements

The following enhancements are planned for future iterations (not in MVP):

- **Docker Compose Profiles**
  - `minimal` profile (frontend + backend only, no DB/cache)
  - `full` profile (all services + optional tools)

- **Local HTTPS**
  - Self-signed certificates
  - HTTPS for frontend and backend

- **Testing Infrastructure**
  - Unit test examples
  - Integration test setup
  - E2E test framework

- **Pre-commit Hooks**
  - ESLint checks
  - TypeScript type checking
  - Formatting (Prettier)

- **CI/CD Examples**
  - GitHub Actions workflow
  - Docker image building
  - Test running

- **Observability**
  - Local metrics collection
  - Request logging
  - Performance monitoring

- **Advanced Features**
  - Migration auto-watcher
  - Hot reload for database migrations
  - Resource usage hints (CPU/memory)

---

## 15. Acceptance Criteria

The project is considered complete when:

- ✅ A new developer can clone the repo and run `make dev` successfully in under 10 minutes
- ✅ All 4 services (frontend, backend, postgres, redis) start and pass health checks
- ✅ Frontend is accessible at http://localhost:3000
- ✅ Backend is accessible at http://localhost:4000
- ✅ Backend `/health` endpoint returns 200 with DB and Redis status
- ✅ Hot reload works for both frontend and backend code changes
- ✅ `make down` stops all services cleanly
- ✅ Database persists data between `make down` and `make dev` cycles
- ✅ README provides clear instructions for onboarding
- ✅ All P0 requirements are implemented
- ✅ All P1 requirements are implemented
- ✅ Project works on macOS, Linux, and WSL2

---

## 16. Technical Decisions Log

### Confirmed Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Node.js Version | 20 LTS | Current LTS, supported until 2026, modern features |
| Package Manager | npm | Zero installation required (ships with Node.js) |
| Backend Framework | Express.js | Most familiar, minimal, flexible |
| Hot Reload | tsx --watch | Faster than nodemon, simpler setup |
| Database ORM | Prisma | Type-safe, great DX, built-in migrations |
| Frontend Build Tool | Vite | Fast, modern, excellent HMR |
| Styling | Tailwind CSS | Utility-first, fast development |
| PostgreSQL Version | 16 | Latest stable, official image |
| Redis Version | 7 | Latest stable, official image |

---

## 17. Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Port conflicts on developer machines | Medium | Clear error messages, `.env` configuration, documentation |
| Docker not installed | High | Clear prerequisites in README, helpful error messages |
| Slow startup on first run | Low | Set expectations in README, show progress indicators |
| Cross-platform differences | Medium | Test on macOS, Linux, WSL2; use platform-agnostic Docker |
| Developer confusion | Medium | Comprehensive README, clear error messages, troubleshooting guide |

---

## 18. Success Metrics Tracking

After launch, track:

1. **Onboarding Time**
   - Measure time from clone to first successful `make dev`
   - Target: < 10 minutes

2. **Support Requests**
   - Track environment-related support tickets
   - Target: > 90% reduction

3. **Adoption Rate**
   - Percentage of new projects using this template
   - Target: > 80% of new Wander projects

4. **Developer Satisfaction**
   - Survey developers on setup experience
   - Target: > 4.5/5 rating

---

## 19. Change Log

### Version 2.0 (Current - Final)
- **Date:** 2024-01-XX
- **Changes:**
  - Confirmed technology stack (Node 20, Express, Prisma, tsx, npm)
  - Clarified "Node/Dora" → Node.js + Express.js
  - Specified deep health checks (DB + Redis connectivity)
  - Added P1 requirements (enhanced logging, additional Make targets)
  - Clarified template/starter repo purpose
  - Added comprehensive file structure
  - Detailed health check implementation
  - Expanded acceptance criteria

### Version 1.0 (Original)
- Initial PRD draft
- Core requirements and goals
- Basic technology choices

---

## 20. Approval & Sign-off

**Status:** ✅ Ready for Implementation

**Next Steps:**
1. Review and approve this PRD
2. Convert PRD to implementation tasks
3. Begin Phase 1: Foundation

---

**Document Owner:** Wander Engineering  
**Last Updated:** 2024-01-XX  
**Next Review:** After MVP completion

