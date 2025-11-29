.PHONY: help dev dev-detached down logs seed clean restart shell check-docker check-make

# Default target
help:
	@echo "Available commands:"
	@echo "  make dev          - Start all services with progress indicators and show logs"
	@echo "  make dev-detached - Start all services in background with progress indicators"
	@echo "  make down         - Stop all services"
	@echo "  make logs         - Show service logs (usage: make logs [SERVICE=service])"
	@echo "  make seed         - Seed the database"
	@echo "  make clean        - Remove containers and temporary files"
	@echo "  make restart      - Restart all services"
	@echo "  make shell        - Open shell in service (usage: make shell SERVICE=backend)"

# Check if Docker is installed and running
check-docker:
	@command -v docker >/dev/null 2>&1 || { echo "Error: Docker is not installed. Please install Docker first."; exit 1; }
	@docker info >/dev/null 2>&1 || { echo "Error: Docker is not running. Please start Docker first."; exit 1; }

# Check if Make is available
check-make:
	@command -v make >/dev/null 2>&1 || { echo "Error: Make is not installed. Please install Make first."; exit 1; }

# Start all services with progress indicators
dev: check-docker
	@echo "🚀 Starting Wander Development Environment..."
	@docker-compose up -d
	@node scripts/startup-monitor.js
	@echo ""
	@echo "📋 Attaching to service logs (Ctrl+C to detach)..."
	@docker-compose logs -f

# Start all services in detached mode with progress indicators
dev-detached: check-docker
	@echo "🚀 Starting Wander Development Environment..."
	@docker-compose up -d
	@node scripts/startup-monitor.js

# Stop all services
down: check-docker
	docker-compose down

# Show logs (optionally filtered by service)
logs: check-docker
	@if [ -z "$(SERVICE)" ]; then \
		docker-compose logs -f; \
	else \
		docker-compose logs -f $(SERVICE); \
	fi

# Seed the database
seed: check-docker
	docker-compose exec backend npx prisma db seed || { echo "Error: Failed to seed database. Ensure services are running."; exit 1; }

# Clean up containers and temporary files
clean: check-docker
	docker-compose down -v || true
	docker-compose rm -f || true

# Restart all services
restart: check-docker
	docker-compose restart || { echo "Warning: Some services may not be running. Starting services..."; docker-compose up -d; }

# Open shell in a service container
shell: check-docker
	@if [ -z "$(SERVICE)" ]; then \
		echo "Error: SERVICE is required. Usage: make shell SERVICE=backend"; \
		exit 1; \
	fi
	@docker-compose exec $(SERVICE) sh || { echo "Error: Service '$(SERVICE)' is not running or does not exist."; exit 1; }
