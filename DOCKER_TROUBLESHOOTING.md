# Docker Testing - Troubleshooting & Solutions

## Problem: Port Already in Use

### Error Message
```
Error response from daemon: failed to bind host port 0.0.0.0:3306/tcp: address already in use
Error response from daemon: failed to bind host port 0.0.0.0:6379/tcp: address already in use
```

### Root Cause
System services (MySQL, Redis) are running on the same ports that Docker containers are trying to use.

### Solution

#### Step 1: Stop System Services

```bash
# Stop MySQL system service
sudo systemctl stop mysql

# Stop Redis system service
sudo systemctl stop redis-server

# Verify they're stopped
ps aux | grep -E "mysqld|redis-server" | grep -v grep
```

#### Step 2: Remove Existing Containers

```bash
# Clean everything
docker-compose down -v

# Wait a moment
sleep 2

# Verify everything is removed
docker ps -a
```

#### Step 3: Start Fresh

```bash
cd /home/den/Desktop/Den/nestjs-task-management

# Start the stack
docker-compose up -d

# Wait for services to initialize
sleep 20

# Check status
docker-compose ps
```

---

## Problem: Application Cannot Connect to Database

### Error Messages
```
ERROR [TypeOrmModule] Unable to connect to the database (main_repo). Retrying...
Error: connect ECONNREFUSED 127.0.0.1:3306
```

### Root Cause
The application is trying to connect to `localhost` or `127.0.0.1` instead of the Docker container hostname `mysql`.

### Solution

#### Check Environment Configuration

The `.env.stage.docker` file must have uncommented values:

```bash
# View current file
cat .env.stage.docker
```

**Expected content (NOT commented out):**
```
STAGE=docker
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=task_management
JWT_SECRET=qCCEzwsFHTaROi5LPX5fSIMmD4XdjyR5xepuGimHqkxQqJynRz
REDIS_HOST=redis
REDIS_PORT=6379
```

#### Fix if Commented Out

```bash
# Edit the file and uncomment all lines
nano .env.stage.docker
```

Or use this one-liner to fix it:

```bash
cat > .env.stage.docker << 'EOF'
STAGE=docker
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=task_management
JWT_SECRET=qCCEzwsFHTaROi5LPX5fSIMmD4XdjyR5xepuGimHqkxQqJynRz
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=
EOF
```

#### Restart Application

```bash
docker-compose restart app

# Wait for restart
sleep 10

# Check logs
docker-compose logs app --tail 50
```

---

## Problem: Config Server Connection Failed

### Error Message
```
ERROR [Configuration] Error fetching configuration from server
CONFIG_SERVER_URI is not set
```

### Root Cause
The application is configured to fetch configuration from a remote server on startup. This is in `src/main.ts`:

```typescript
await fetchConfig(); // This tries to reach a config server
```

### Current Status
- The application attempts to fetch config from: `https://domain-config-server.onrender.com`
- If the config server is unavailable, the app may fail to start
- Environment variables from `.env.stage.docker` are used as fallback

### Workaround Options

#### Option 1: Use Local Environment Only (Recommended for Testing)

If the app continues to fail, it may require the remote config server to be running. For pure local testing without the remote config server, the application code would need to be modified to skip remote config fetching when in certain environments.

**Current behavior:**
- Dev mode: Tries to reach external config server at `https://domain-config-server.onrender.com/task-m-dev/main/dev`
- Docker mode: Tries to reach `CONFIG_SERVER_URI` environment variable if set

#### Option 2: Set Config Server URI

If you have access to the config server, set the URI:

```bash
# Edit docker-compose.yml to add:
environment:
  - CONFIG_SERVER_URI=https://your-config-server/path
  - CONFIG_SERVER_USERNAME=your-username
  - CONFIG_SERVER_PASSWORD=your-password
```

---

## Full Docker Restart Procedure

If you're experiencing multiple issues, use this complete reset:

```bash
# 1. Stop all system services that might conflict
sudo systemctl stop mysql
sudo systemctl stop redis-server

# 2. Kill any processes using the ports
lsof -i :3000 -i :3306 -i :6379 | grep -v COMMAND | awk '{print $2}' | xargs kill -9 2>/dev/null || true

# 3. Navigate to project
cd /home/den/Desktop/Den/nestjs-task-management

# 4. Clean up Docker completely
docker-compose down -v
sleep 2

# 5. Remove all related images (optional, to rebuild)
docker rmi nestjs-task-management-app 2>/dev/null || true

# 6. Verify environment file is correct
cat .env.stage.docker

# 7. Start fresh
docker-compose up -d

# 8. Wait for initialization
sleep 20

# 9. Check status
docker-compose ps

# 10. View logs
docker-compose logs app --tail 50
```

---

## Verification Checklist

After starting Docker Compose:

- [ ] All 3 containers show "Up" status
  ```bash
  docker-compose ps
  ```

- [ ] MySQL shows healthy status
  ```bash
  docker exec task-mysql mysqladmin ping -h localhost -u root -ppassword
  ```

- [ ] Redis shows healthy status
  ```bash
  docker exec task-redis redis-cli ping
  ```

- [ ] Application logs don't show ECONNREFUSED errors
  ```bash
  docker-compose logs app | grep -i "error\|refused\|connected"
  ```

- [ ] Application is listening on port 3000
  ```bash
  curl -v http://localhost:3000/health 2>&1 | head -20
  ```

---

## Useful Commands

### View Real-time Logs
```bash
# All containers
docker-compose logs -f

# Just the app
docker-compose logs -f app

# Last 50 lines
docker-compose logs app --tail 50

# Show logs since specific time
docker-compose logs --since 2026-12-07T13:00:00Z
```

### Execute Commands in Containers
```bash
# Run command in app container
docker-compose exec app npm test

# Run command in MySQL container
docker-compose exec mysql mysql -u root -ppassword -e "SHOW DATABASES;"

# Run command in Redis container
docker-compose exec redis redis-cli PING
```

### Monitor Resources
```bash
# Real-time stats
docker stats

# Stats for specific container
docker stats nestjs-task-management

# Stop monitoring with Ctrl+C
```

### Database Connection Test
```bash
# Test MySQL connectivity
docker exec task-mysql mysql -u root -ppassword -e "SELECT 1;"

# Test Redis connectivity
docker exec task-redis redis-cli PING
```

### Restart Containers
```bash
# Restart specific container
docker-compose restart app

# Restart all containers
docker-compose restart

# Restart with logs
docker-compose restart app && sleep 5 && docker-compose logs app --tail 20
```

### Volume & Network Inspection
```bash
# List volumes
docker volume ls

# Inspect network
docker network inspect nestjs-task-management_task-network

# Clean up unused volumes
docker volume prune
```

---

## Port Conflicts Reference

| Service | Port | Process |
|---------|------|---------|
| Application | 3000 | NestJS app |
| MySQL | 3306 | Database |
| Redis | 6379 | Cache |

### Check if Port is in Use
```bash
# Check specific port
lsof -i :3000
lsof -i :3306
lsof -i :6379

# Kill process on port (replace 3000 with actual port)
kill -9 $(lsof -t -i :3000)
```

---

## Common Scenarios & Quick Fixes

### Scenario 1: "Docker containers start but app crashes"
```bash
# 1. Check app logs
docker-compose logs app --tail 100

# 2. Verify environment file is correct
cat .env.stage.docker

# 3. If config server error, that's expected for now
# The app may be waiting for remote config
```

### Scenario 2: "Cannot connect to MySQL from container"
```bash
# 1. Check MySQL is running
docker-compose ps mysql

# 2. Test MySQL from app container
docker-compose exec app mysql -h mysql -u root -ppassword -e "SELECT 1;"

# 3. Check network
docker network inspect nestjs-task-management_task-network
```

### Scenario 3: "Container keeps restarting"
```bash
# 1. Check the restart policy in docker-compose
grep -A 2 "restart:" docker-compose.yml

# 2. View full error logs
docker-compose logs app --tail 200 | grep -i error

# 3. Try running without restart
docker-compose up -d --no-restart app
```

### Scenario 4: "Port still in use after stopping containers"
```bash
# 1. Find the PID
lsof -i :6379  # or :3000 or :3306

# 2. Kill the process
sudo kill -9 <PID>

# 3. Verify port is free
lsof -i :6379

# 4. Try again
docker-compose up -d
```

---

## Support Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Docker Networking](https://docs.docker.com/engine/reference/commandline/network/)
- [MySQL Official Image](https://hub.docker.com/_/mysql)
- [Redis Official Image](https://hub.docker.com/_/redis)
- [NestJS Documentation](https://docs.nestjs.com/)

