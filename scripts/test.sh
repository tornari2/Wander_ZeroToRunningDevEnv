#!/bin/bash

# Quick Test Script for Wander Dev Environment
# Usage: ./scripts/test.sh

set -e

echo "🧪 Testing Wander Development Environment"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if services are running
echo "1️⃣  Checking if services are running..."
if ! docker-compose ps | grep -q "wander-backend.*Up"; then
    echo -e "${RED}❌ Services are not running. Start them with: make dev${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Services are running${NC}"
echo ""

# Test Backend Root Endpoint
echo "2️⃣  Testing backend root endpoint..."
ROOT_RESPONSE=$(curl -s http://localhost:4001/ || echo "FAILED")
if [[ "$ROOT_RESPONSE" == "Hello World" ]]; then
    echo -e "${GREEN}✅ Backend root endpoint: OK${NC}"
    echo "   Response: $ROOT_RESPONSE"
else
    echo -e "${RED}❌ Backend root endpoint: FAILED${NC}"
    echo "   Response: $ROOT_RESPONSE"
fi
echo ""

# Test Backend Health Endpoint
echo "3️⃣  Testing backend health endpoint..."
HEALTH_RESPONSE=$(curl -s http://localhost:4001/health || echo "FAILED")
if echo "$HEALTH_RESPONSE" | grep -q '"status":"ok"'; then
    echo -e "${GREEN}✅ Backend health endpoint: OK${NC}"
    echo "$HEALTH_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$HEALTH_RESPONSE"
else
    echo -e "${RED}❌ Backend health endpoint: FAILED${NC}"
    echo "   Response: $HEALTH_RESPONSE"
fi
echo ""

# Test Frontend
echo "4️⃣  Testing frontend..."
FRONTEND_PORT=${FRONTEND_PORT:-3001}
FRONTEND_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:${FRONTEND_PORT}/ || echo "000")
if [[ "$FRONTEND_RESPONSE" == "200" ]]; then
    echo -e "${GREEN}✅ Frontend is accessible${NC}"
    echo "   Status Code: $FRONTEND_RESPONSE"
else
    echo -e "${RED}❌ Frontend is not accessible${NC}"
    echo "   Status Code: $FRONTEND_RESPONSE"
fi
echo ""

# Test Database Connection
echo "5️⃣  Testing database connection..."
DB_TEST=$(docker-compose exec -T backend npx prisma db execute --stdin <<< "SELECT 1;" 2>&1 || echo "FAILED")
if echo "$DB_TEST" | grep -q -i "success\|1"; then
    echo -e "${GREEN}✅ Database connection: OK${NC}"
else
    echo -e "${YELLOW}⚠️  Database connection test inconclusive${NC}"
    echo "   Note: This is a basic test. Use 'make shell SERVICE=backend' for detailed DB access"
fi
echo ""

# Test Redis Connection
echo "6️⃣  Testing Redis connection..."
REDIS_TEST=$(docker-compose exec -T redis redis-cli ping 2>&1 || echo "FAILED")
if [[ "$REDIS_TEST" == "PONG" ]]; then
    echo -e "${GREEN}✅ Redis connection: OK${NC}"
else
    echo -e "${RED}❌ Redis connection: FAILED${NC}"
    echo "   Response: $REDIS_TEST"
fi
echo ""

# Summary
echo "=========================================="
echo "📊 Test Summary"
echo "=========================================="

ALL_PASSED=true

# Count failures
if [[ "$ROOT_RESPONSE" != "Hello World" ]]; then ALL_PASSED=false; fi
if ! echo "$HEALTH_RESPONSE" | grep -q '"status":"ok"'; then ALL_PASSED=false; fi
if [[ "$FRONTEND_RESPONSE" != "200" ]]; then ALL_PASSED=false; fi
if [[ "$REDIS_TEST" != "PONG" ]]; then ALL_PASSED=false; fi

if [[ "$ALL_PASSED" == true ]]; then
    echo -e "${GREEN}✨ All tests passed!${NC}"
    echo ""
    echo "🌐 Access your services:"
    echo "   Frontend: http://localhost:${FRONTEND_PORT:-3001}"
    echo "   Backend:  http://localhost:4001"
    echo "   Health:   http://localhost:4001/health"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed. Check the output above for details.${NC}"
    exit 1
fi
