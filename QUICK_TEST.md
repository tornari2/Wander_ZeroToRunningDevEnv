# Quick Testing Guide

## 🚀 Automated Testing

### Run All Tests
```bash
./scripts/test.sh
```

This script automatically checks:
- ✅ Service availability
- ✅ Backend root endpoint (`/`)
- ✅ Backend health endpoint (`/health`)
- ✅ Frontend accessibility
- ✅ Database connection
- ✅ Redis connection

## 🧪 Manual Testing

### 1. Quick Health Check

```bash
# Check all services are running
docker-compose ps

# Test backend
curl http://localhost:4001/

# Test health endpoint (formatted)
curl http://localhost:4001/health | jq .

# Test frontend
curl -I http://localhost:3000
```

### 2. Browser Testing

**Open in your browser:**
- Frontend: http://localhost:3000
- Backend Health API: http://localhost:4001/health

**Expected results:**
- Frontend shows "Hello World" and health status component
- Health status shows all services as "ok" (green)
- Status updates every 5 seconds automatically

### 3. Test Individual Services

#### Backend API Tests
```bash
# Root endpoint
curl http://localhost:4001/
# Expected: "Hello World"

# Health check
curl http://localhost:4001/health
# Expected: JSON with all services "ok"
```

#### Database Tests
```bash
# Open shell in backend container
make shell SERVICE=backend

# Inside container - test Prisma
npx prisma db execute --stdin <<< "SELECT 1;"

# Or open Prisma Studio (web UI)
npx prisma studio
# Then open http://localhost:5555 in your browser
```

#### Redis Tests
```bash
# Test Redis from container
docker-compose exec redis redis-cli ping
# Expected: PONG

# Set and get a value
docker-compose exec redis redis-cli SET test "Hello Redis"
docker-compose exec redis redis-cli GET test
# Expected: "Hello Redis"
```

### 4. Test Hot Reload

#### Frontend Hot Reload
1. Edit `frontend/src/App.tsx`
2. Change "Hello World" to something else
3. Save the file
4. Browser should auto-refresh with changes

#### Backend Hot Reload
1. Edit `backend/src/index.ts`
2. Change the root route response
3. Save the file
4. Test: `curl http://localhost:4001/` should show new response

### 5. Test Service Communication

```bash
# Test backend can reach PostgreSQL
docker-compose exec backend ping -c 2 postgres

# Test backend can reach Redis
docker-compose exec backend ping -c 2 redis

# Test frontend can call backend (from browser console)
# Open http://localhost:3000
# Open DevTools → Console
# Run: fetch('http://localhost:4001/health').then(r => r.json()).then(console.log)
```

## 📋 Testing Checklist

- [ ] All services are running (`docker-compose ps`)
- [ ] Backend root endpoint returns "Hello World"
- [ ] Health endpoint shows all services "ok"
- [ ] Frontend loads in browser
- [ ] Health status component displays correctly
- [ ] Database connection works
- [ ] Redis connection works
- [ ] Hot reload works (frontend)
- [ ] Hot reload works (backend)

## 🔍 Debugging Tests

### View Logs
```bash
# All services
make logs

# Specific service
make logs SERVICE=backend
make logs SERVICE=frontend
```

### Check Service Status
```bash
# Detailed container info
docker-compose ps

# Container logs
docker logs wander-backend
docker logs wander-frontend
```

### Restart Services
```bash
# Restart all
make restart

# Restart specific service
docker-compose restart backend
```

## 📚 More Information

For detailed testing instructions, see [TESTING_GUIDE.md](./TESTING_GUIDE.md)
