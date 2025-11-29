# Testing Guide

This guide will help you test the Zero-to-Running Developer Environment setup.

## Prerequisites Check

First, verify you have the required tools:

```bash
# Check Docker
docker --version
docker-compose --version

# Check Make
make --version

# Verify Docker is running
docker info
```

## Step 1: Prepare Environment (Optional)

The setup works with default values, but you can create a `.env` file for customization:

```bash
# Copy the example (optional - defaults will work)
cp .env.example .env
# Edit .env if you want to change ports or credentials
```

## Step 2: Start All Services

```bash
# Start all services
make dev
```

**What to expect:**
- You'll see logs from all services starting
- PostgreSQL and Redis will start first (they have health checks)
- Backend will wait for PostgreSQL and Redis to be healthy
- Frontend will wait for backend to start
- Services will show "healthy" status when ready

**Watch for:**
- ✅ All services showing as "healthy" or "started"
- ✅ No error messages about connections
- ✅ Backend showing "Server is running on port 4000"

## Step 3: Verify Services Are Running

In a new terminal window:

```bash
# Check running containers
docker-compose ps

# You should see all 4 services:
# - wander-postgres (healthy)
# - wander-redis (healthy)
# - wander-backend (running)
# - wander-frontend (running)
```

## Step 4: Test Backend Endpoints

### Test Basic Endpoint

```bash
# Test the root endpoint
curl http://localhost:4000/

# Expected response: "Hello World"
```

### Test Health Endpoint

```bash
# Test the health endpoint
curl http://localhost:4000/health

# Expected response (JSON):
# {
#   "status": "ok",
#   "timestamp": "2024-...",
#   "services": {
#     "express": "ok",
#     "postgresql": "ok",
#     "redis": "ok"
#   }
# }
```

**If health check fails:**
- Check that PostgreSQL and Redis containers are healthy
- Verify DATABASE_URL and REDIS_URL in docker-compose.yml
- Check backend logs: `make logs SERVICE=backend`

## Step 5: Test Frontend

1. Open your browser and navigate to: http://localhost:3000

2. **Expected behavior:**
   - You should see "Hello World" heading
   - Below it, you should see a "System Health Status" section
   - Health status should show all services as "ok" (green)
   - Status updates every 5 seconds

3. **If frontend doesn't load:**
   - Check frontend logs: `make logs SERVICE=frontend`
   - Verify VITE_API_URL is set correctly
   - Check browser console for errors

## Step 6: Test Database Connection

```bash
# Open a shell in the backend container
make shell SERVICE=backend

# Inside the container, test Prisma connection
npx prisma db pull

# Or check if you can query
npx prisma studio
# This will open Prisma Studio in your browser
```

## Step 7: Run Database Migrations

```bash
# Run migrations (from host, not inside container)
docker-compose exec backend npx prisma migrate dev

# Or use the make command
make shell SERVICE=backend
# Then inside: npx prisma migrate dev
```

## Step 8: Seed the Database

```bash
# Seed the database
make seed

# Or manually:
docker-compose exec backend npx prisma db seed
```

## Step 9: Test Hot Reload

### Frontend Hot Reload

1. Edit `frontend/src/App.tsx`
2. Change "Hello World" to "Hello from Wander!"
3. Save the file
4. **Expected:** Browser should automatically refresh with the change

### Backend Hot Reload

1. Edit `backend/src/index.ts`
2. Change the root route response from "Hello World" to "Hello from Backend!"
3. Save the file
4. **Expected:** Backend should reload automatically (check logs)
5. Test: `curl http://localhost:4000/` should show the new message

## Step 10: View Logs

```bash
# View all logs
make logs

# View specific service logs
make logs SERVICE=backend
make logs SERVICE=frontend
make logs SERVICE=postgres
make logs SERVICE=redis
```

## Step 11: Test Service Communication

### Test Internal Networking

```bash
# Test backend can reach PostgreSQL
docker-compose exec backend ping postgres

# Test backend can reach Redis
docker-compose exec backend ping redis

# Test frontend can reach backend (from browser console)
# Open http://localhost:3000
# Open browser DevTools → Console
# Run: fetch('http://localhost:4000/health').then(r => r.json()).then(console.log)
```

## Step 12: Clean Shutdown

```bash
# Stop all services gracefully
make down

# Verify containers are stopped
docker-compose ps
```

## Troubleshooting Common Issues

### Port Already in Use

**Error:** `bind: address already in use`

**Solution:**
```bash
# Find what's using the port
lsof -i :3000  # or :4000, :5432, :6379

# Kill the process or change ports in .env
```

### Services Won't Start

**Error:** Containers exit immediately

**Solution:**
```bash
# Check logs
make logs

# Rebuild containers
docker-compose build --no-cache

# Try starting again
make dev
```

### Database Connection Errors

**Error:** `PostgreSQL health check failed`

**Solution:**
```bash
# Check PostgreSQL is healthy
docker-compose ps postgres

# Check backend can reach postgres
docker-compose exec backend ping postgres

# Verify DATABASE_URL in docker-compose.yml
```

### Frontend Can't Connect to Backend

**Error:** CORS errors or connection refused

**Solution:**
- Verify `VITE_API_URL` in frontend environment
- Check backend is running: `curl http://localhost:4000/health`
- Check browser console for specific errors

### Prisma Migration Errors

**Error:** Migration fails

**Solution:**
```bash
# Ensure database is running and healthy
docker-compose ps postgres

# Reset database (WARNING: deletes all data)
docker-compose exec backend npx prisma migrate reset

# Or create fresh migration
docker-compose exec backend npx prisma migrate dev
```

## Quick Test Checklist

- [ ] Docker is running
- [ ] `make dev` starts all services
- [ ] All containers show as running/healthy
- [ ] `curl http://localhost:4000/` returns "Hello World"
- [ ] `curl http://localhost:4000/health` returns JSON with all services "ok"
- [ ] Frontend loads at http://localhost:3000
- [ ] Health status component displays correctly
- [ ] Hot reload works for frontend
- [ ] Hot reload works for backend
- [ ] Database migrations run successfully
- [ ] Database seed works
- [ ] `make down` stops all services

## Next Steps

Once everything is working:

1. **Run migrations:** `docker-compose exec backend npx prisma migrate dev`
2. **Seed database:** `make seed`
3. **Start developing:** Make changes and see them hot-reload!

