# Docker Testing Guide - NestJS Task Management

This guide covers how to run, test, and validate the Docker image before pushing to Docker Hub.

---

## Table of Contents

1. [Quick Start - Run with Docker Compose](#quick-start)
2. [Build and Run Locally](#build-and-run-locally)
3. [Run Tests](#run-tests)
4. [Push to Docker Hub](#push-to-docker-hub)
5. [Troubleshooting](#troubleshooting)

---

## Quick Start - Run with Docker Compose

The easiest way to run the entire stack (app + MySQL + Redis) with one command:

### Step 1: Verify Prerequisites

```bash
# Check Docker is installed
docker --version

# Check Docker Compose is installed
docker-compose --version
```

### Step 2: Prepare Environment File

The docker-compose uses `.env.stage.docker`. Check if it exists:

```bash
ls -la .env.stage.docker
```

If it doesn't exist, create it:

```bash
cat > .env.stage.docker << 'EOF'
NODE_ENV=production
PORT=3000
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=task_management
REDIS_HOST=redis
REDIS_PORT=6379
STAGE=docker
EOF
```

### Step 3: Start All Services

```bash
docker-compose up -d
```

**Expected Output:**
```
Creating task-mysql ... done
Creating task-redis ... done
Creating nestjs-task-management ... done
```

### Step 4: Verify Services are Running

```bash
docker-compose ps
```

**Expected Output:**
```
NAME                      STATUS
nestjs-task-management    Up (healthy)
task-mysql                Up (healthy)
task-redis                Up (healthy)
```

### Step 5: Check Application Logs

```bash
docker-compose logs -f app
```

**Expected Output - Application Started:**
```
nestjs-task-management  | [Nest] 1  - 12/07/2026, 1:00:00 PM     LOG [NestFactory] Starting Nest application...
nestjs-task-management  | [Nest] 1  - 12/07/2026, 1:00:05 PM     LOG [InstanceLoader] ...
nestjs-task-management  | [Nest] 1  - 12/07/2026, 1:00:10 PM     LOG [NestApplication] Nest application successfully started
```

Press `Ctrl+C` to exit logs.

### Step 6: Test the Application

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test API (replace with actual endpoint)
curl http://localhost:3000/api/tasks
```

---

## Build and Run Locally (Without Compose)

### Option 1: Build and Run New Image

```bash
# 1. Build the image
docker build -t nestjs-task-management:test .

# 2. Create a network
docker network create app-network

# 3. Start MySQL
docker run -d \
  --name mysql-test \
  --network app-network \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=task_management \
  -p 3306:3306 \
  mysql:8

# 4. Start Redis
docker run -d \
  --name redis-test \
  --network app-network \
  -p 6379:6379 \
  redis:7-alpine

# 5. Start the application
docker run -d \
  --name app-test \
  --network app-network \
  -e NODE_ENV=production \
  -e DB_HOST=mysql-test \
  -e DB_PORT=3306 \
  -e DB_USERNAME=root \
  -e DB_PASSWORD=password \
  -e DB_DATABASE=task_management \
  -e REDIS_HOST=redis-test \
  -e REDIS_PORT=6379 \
  -p 3000:3000 \
  nestjs-task-management:test
```

### Option 2: Run Pre-built Image from Docker Hub

```bash
# 1. Pull image
docker pull username/task-management:v1.0.0

# 2. Set up network and databases (Steps 2-4 from above)
docker network create app-network

docker run -d \
  --name mysql-test \
  --network app-network \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=task_management \
  -p 3306:3306 \
  mysql:8

docker run -d \
  --name redis-test \
  --network app-network \
  -p 6379:6379 \
  redis:7-alpine

# 3. Run the application
docker run -d \
  --name app-test \
  --network app-network \
  -e NODE_ENV=production \
  -e DB_HOST=mysql-test \
  -e DB_PORT=3306 \
  -e DB_USERNAME=root \
  -e DB_PASSWORD=password \
  -e DB_DATABASE=task_management \
  -e REDIS_HOST=redis-test \
  -e REDIS_PORT=6379 \
  -p 3000:3000 \
  username/task-management:v1.0.0
```

### Verify Standalone Containers

```bash
# Check all containers running
docker ps

# Check logs
docker logs -f app-test

# Test application
curl http://localhost:3000/health
```

### Stop and Clean Up Standalone

```bash
# Stop containers
docker stop app-test mysql-test redis-test

# Remove containers
docker rm app-test mysql-test redis-test

# Remove network
docker network rm app-network
```

---

## Run Tests

### Run Unit Tests Locally (Before Docker)

```bash
# Install dependencies (if not already installed)
npm install

# Run tests
npm test

# Run tests with coverage
npm test:cov

# Run tests in watch mode
npm test:watch
```

### Run E2E Tests Locally (Before Docker)

```bash
npm run test:e2e
```

### Run Tests Inside Docker Container

#### Option 1: Run Tests with Docker Compose

```bash
# Start services
docker-compose up -d

# Wait for MySQL to be ready (usually 10-15 seconds)
sleep 15

# Run tests inside container
docker-compose exec app npm test

# Run E2E tests
docker-compose exec app npm run test:e2e

# Stop services
docker-compose down
```

#### Option 2: Run Tests in New Container

```bash
# Build image
docker build -t nestjs-task-management:test .

# Run tests
docker run --rm nestjs-task-management:test npm test

# Run with coverage
docker run --rm nestjs-task-management:test npm test:cov
```

---

## Validate the Docker Image

### 1. Check Image Size

```bash
docker images | grep task-management
```

**Expected:** Image size should be ~150-200MB (depending on dependencies)

### 2. Inspect Image Layers

```bash
docker history nestjs-task-management:test
```

**Expected:** Shows builder and runner stages

### 3. Verify Entry Point

```bash
docker inspect nestjs-task-management:test | grep -A 2 "Cmd"
```

**Expected:**
```
"Cmd": [
    "node",
    "dist/main.js"
]
```

### 4. Test Application Endpoints

Once running, test various endpoints:

```bash
# Health check
curl -X GET http://localhost:3000/health

# Check API documentation (Swagger if enabled)
curl -X GET http://localhost:3000/api

# Example: Get tasks
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. Check Environment Variables

```bash
docker inspect app-test | grep -A 20 "Env"
```

**Expected:** Should show all environment variables passed to container

### 6. Monitor Resource Usage

```bash
# Real-time stats
docker stats nestjs-task-management

# Press Ctrl+C to exit
```

**Expected:** Monitor CPU, memory, network I/O usage

---

## Push to Docker Hub

### After Testing Passes:

```bash
# 1. Login to Docker Hub
docker login

# 2. Tag the image (if not already tagged)
docker tag nestjs-task-management:test username/task-management:v1.0.0
docker tag nestjs-task-management:test username/task-management:latest

# 3. Push to Docker Hub
docker push username/task-management:v1.0.0
docker push username/task-management:latest

# 4. Verify on Docker Hub (open in browser)
# https://hub.docker.com/r/username/task-management
```

---

## Full Testing Workflow

### Quick Test Workflow (5-10 minutes)

```bash
# 1. Build the image
docker build -t nestjs-task-management:test .

# 2. Start with docker-compose
docker-compose up -d

# 3. Wait for services
sleep 15

# 4. Check health
curl http://localhost:3000/health

# 5. Run tests
docker-compose exec app npm test

# 6. Check logs for errors
docker-compose logs app

# 7. Stop everything
docker-compose down
```

### Complete Test Workflow (15-30 minutes)

```bash
# 1. Run local tests first
npm install
npm test
npm test:cov

# 2. Build Docker image
docker build -t nestjs-task-management:test .

# 3. Verify image
docker images | grep task-management
docker history nestjs-task-management:test

# 4. Start services
docker-compose up -d

# 5. Wait and check health
sleep 20
curl http://localhost:3000/health

# 6. Run tests in container
docker-compose exec app npm test
docker-compose exec app npm run test:e2e

# 7. Monitor resources
docker stats

# 8. Test API endpoints
curl http://localhost:3000/api/tasks

# 9. Check logs
docker-compose logs app

# 10. Cleanup
docker-compose down

# 11. Push to Docker Hub (after all tests pass)
docker login
docker tag nestjs-task-management:test username/task-management:v1.0.0
docker push username/task-management:v1.0.0
```

---

## Troubleshooting

### "Connection refused" on localhost:3000

```bash
# Check if container is running
docker ps

# Check container logs
docker logs nestjs-task-management

# Verify port mapping
docker port nestjs-task-management
```

### "Cannot connect to MySQL"

```bash
# Check MySQL container
docker ps | grep mysql

# Check MySQL logs
docker logs task-mysql

# Verify MySQL is healthy
docker-compose ps

# Wait longer for MySQL to initialize
sleep 30
```

### "Cannot connect to Redis"

```bash
# Check Redis container
docker ps | grep redis

# Test Redis connection
docker exec task-redis redis-cli ping

# Should return: PONG
```

### "Port 3000 already in use"

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port
docker run -p 8080:3000 nestjs-task-management:test
```

### "Database migrations failed"

```bash
# Check database logs
docker logs task-mysql

# Run migrations manually
docker-compose exec app npm run typeorm migration:run

# Or rebuild database
docker-compose down -v
docker-compose up -d
```

### "Out of disk space"

```bash
# Clean up Docker images
docker image prune -a

# Clean up volumes
docker volume prune

# Clean up containers
docker container prune
```

### "Build fails - npm ci fails"

```bash
# Rebuild without cache
docker build --no-cache -t nestjs-task-management:test .

# Check package-lock.json exists
ls -la package-lock.json
```

---

## Health Checks

### Application Health Endpoint

```bash
curl -X GET http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "details": {
    "database": "ok",
    "redis": "ok"
  }
}
```

### Database Health

```bash
docker exec task-mysql mysqladmin ping -h localhost -u root -ppassword
```

**Expected:** `mysqld is alive`

### Redis Health

```bash
docker exec task-redis redis-cli ping
```

**Expected:** `PONG`

---

## Common Issues Checklist

- [ ] Docker installed and running
- [ ] `docker-compose` available
- [ ] `.env.stage.docker` file exists
- [ ] Port 3000, 3306, 6379 not in use
- [ ] Sufficient disk space (at least 2GB)
- [ ] Network connectivity working
- [ ] MySQL initialized (wait 15-30 seconds)
- [ ] All tests passing locally before Docker build
- [ ] No build errors during Docker image creation
- [ ] Application logs show successful startup

---

## Next Steps

After successful testing:

1. ✅ All local tests passing
2. ✅ Docker image builds without errors
3. ✅ Docker Compose stack runs successfully
4. ✅ Application responds to health checks
5. ✅ Database and Redis connections working
6. ✅ E2E tests passing in container

**Then proceed to:** See `DOCKER_BUILD_GUIDE.md` for pushing to Docker Hub

