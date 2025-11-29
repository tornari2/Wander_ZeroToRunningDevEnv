# Project Brief

## Overview

The **Zero-to-Running Developer Environment** is a Docker Compose-based starter template that provides a frictionless onboarding experience for Wander engineers. With a single command (`make dev`), developers can launch a fully functional local environment with frontend, backend, PostgreSQL database, and Redis cache - all containerized and orchestrated.

This project eliminates manual environment setup, reduces onboarding time from hours/days to minutes, and ensures every engineer develops against an identical, reproducible environment.

## Project Goals

### Primary Goals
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

## Core Requirements

### P0: Must-Have (MVP)
- `make dev` - Launch full multi-service stack with proper startup ordering
- `make down` - Stop all services cleanly
- `make logs` - View logs from all services
- Four services: Frontend (React), Backend (Express), PostgreSQL, Redis
- Deep health checks (DB + Redis connectivity verified)
- Service dependency ordering (wait for dependencies to be healthy)
- Hot reload for frontend (Vite HMR) and backend (tsx watch)
- Comprehensive README with onboarding instructions
- Prisma ORM configured with minimal schema
- Database seed script via `make seed`

### P1: Should-Have (Enhanced DX)
- Enhanced logging with colors and progress indicators
- Port conflict warnings with helpful messages
- Additional Makefile targets (`clean`, `restart`, `shell`)
- Auto-generate `.env` from `.env.example` if missing
- Clear documentation of all environment variables
- Code examples (health endpoint, frontend calling backend)

### P2: Nice-to-Have (Out of Scope)
- Docker Compose profiles
- Local HTTPS
- Pre-commit hooks
- Migration auto-watcher
- Performance hints

## Scope

### In Scope
- Docker Compose orchestration for local development
- Multi-service architecture (frontend, backend, database, cache)
- Health checks and service dependencies
- Developer experience optimizations (hot reload, clear errors)
- Comprehensive documentation
- Cross-platform support (macOS, Linux, WSL2)

### Out of Scope
- Kubernetes deployment
- Cloud deployments (GKE, ECS, etc.)
- CI/CD pipelines
- Production secrets management
- Production routing, load balancing, reverse proxy
- Observability tools (Prometheus, Grafana, etc.)
- Local HTTPS
- Testing infrastructure (focus is on environment setup only)

## Success Criteria

The project is considered complete when:

- ✅ A new developer can clone the repo and run `make dev` successfully in under 10 minutes
- ✅ All 4 services (frontend, backend, postgres, redis) start and pass health checks
- ✅ Frontend is accessible at http://localhost:3001
- ✅ Backend is accessible at http://localhost:4001
- ✅ Backend `/health` endpoint returns 200 with DB and Redis status
- ✅ Hot reload works for both frontend and backend code changes
- ✅ `make down` stops all services cleanly
- ✅ Database persists data between `make down` and `make dev` cycles
- ✅ README provides clear instructions for onboarding
- ✅ All P0 requirements are implemented and tested
- ✅ All P1 requirements are implemented and tested
- ✅ Enhanced logging with colors and progress indicators
- ✅ Startup monitoring with success messages
- ✅ Project works on macOS, Linux, and WSL2

---

**Project Type:** Starter Template / Developer Tool  
**Organization:** Wander  
**Status:** ✅ PROJECT COMPLETE - All Requirements Met  
**Last Updated:** November 29, 2025
