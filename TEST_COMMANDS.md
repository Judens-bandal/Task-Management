# How to Test NestJS Application via Terminal

Your application is now running on **port 3000**!

---

## Quick Test Commands

### 1. Test Health Endpoint

```bash
curl http://localhost:3000/health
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

---

### 2. View Application Logs (Real-time)

```bash
docker-compose logs -f app
```

**Press Ctrl+C to exit logs**

---

### 3. View Last 50 Lines of Logs

```bash
docker-compose logs app --tail 50
```

---

### 4. Check API Documentation (Swagger)

```bash
curl http://localhost:3000/api
```

Or open in browser:
```
http://localhost:3000/api
```

---

### 5. Run Unit Tests

```bash
docker-compose exec app npm test
```

---

### 6. Run Unit Tests with Coverage

```bash
docker-compose exec app npm test:cov
```

---

### 7. Run E2E Tests

```bash
docker-compose exec app npm run test:e2e
```

---

### 8. Test Specific API Endpoint (Example)

```bash
# GET request
curl -X GET http://localhost:3000/api/tasks

# POST request with data
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"My Task","description":"Test task"}'
```

---

### 9. Run Linting

```bash
docker-compose exec app npm run lint
```

---

### 10. Format Code

```bash
docker-compose exec app npm run format
```

---

## Container Management Commands

### Check Container Status

```bash
docker-compose ps
```

**Output Example:**
```
NAME                     IMAGE                     STATUS
nestjs-task-management   nestjs-task-management-app   Up 10 seconds   0.0.0.0:3000->3000/tcp
```

---

### Stop Application

```bash
docker-compose down
```

---

### Stop Application and Remove Volumes

```bash
docker-compose down -v
```

---

### Restart Application

```bash
docker-compose restart
```

---

### Restart Specific Service

```bash
docker-compose restart app
```

---

## Database Testing

### Test MySQL Connection from Container

```bash
docker-compose exec app mysql -h localhost -u root -ppassword -e "SELECT 1;"
```

**Expected Output:**
```
+---+
| 1 |
+---+
| 1 |
+---+
```

---

### Test Redis Connection from Container

```bash
docker-compose exec app redis-cli -h localhost PING
```

**Expected Output:**
```
PONG
```

---

## Terminal Testing Workflow

Here's a complete workflow to test everything:

```bash
# Step 1: Check if container is running
docker-compose ps

# Step 2: View real-time logs
docker-compose logs -f app &

# Step 3: Wait 5 seconds
sleep 5

# Step 4: Test health endpoint
echo "Testing health endpoint..."
curl http://localhost:3000/health
echo ""

# Step 5: Run tests
echo "Running unit tests..."
docker-compose exec app npm test

# Step 6: Check database connection
echo "Testing database connection..."
docker-compose exec app mysql -h localhost -u root -ppassword -e "SELECT 1;"

# Step 7: Check Redis connection
echo "Testing Redis connection..."
docker-compose exec app redis-cli -h localhost PING
```

---

## Useful Terminal Shortcuts

### Copy Command to Test

```bash
# Simple curl test
curl -s http://localhost:3000/health | jq .

# With formatted output (requires jq)
curl http://localhost:3000/health | jq . -C
```

---

### Monitor Container CPU & Memory

```bash
docker stats nestjs-task-management
```

**Press Ctrl+C to exit**

---

### View Container Details

```bash
docker inspect nestjs-task-management
```

---

### Access Container Shell

```bash
docker-compose exec app sh
```

**Inside container shell, you can run:**
```bash
npm test
npm run build
node dist/main.js
redis-cli -h localhost PING
mysql -h localhost -u root -ppassword
```

**Exit shell:**
```bash
exit
```

---

## Common Test Scenarios

### Test 1: Verify Application Started Successfully

```bash
# View startup logs
docker-compose logs app | grep -i "nest\|started\|listening"

# Expected output:
# [Nest] 1 - 12/07/2026 ... LOG [NestFactory] Starting Nest application...
# [Nest] 1 - 12/07/2026 ... LOG [NestApplication] Nest application successfully started
```

---

### Test 2: Check for Errors

```bash
# View only error logs
docker-compose logs app | grep -i "error"

# If no output, there are no errors!
```

---

### Test 3: Test API Response Time

```bash
# Using curl with timing info
time curl http://localhost:3000/health

# Or with curl's built-in timing
curl -w "\nTime: %{time_total}s\n" http://localhost:3000/health
```

---

### Test 4: Run All Tests with Coverage

```bash
docker-compose exec app npm test:cov

# View coverage report
docker-compose exec app cat coverage/lcov-report/index.html
```

---

### Test 5: Verify Port is Accessible

```bash
# Check if port 3000 is listening
netstat -tuln | grep 3000

# Or using lsof
lsof -i :3000
```

---

## Full Testing Script

Create a file `test.sh`:

```bash
#!/bin/bash

echo "Starting tests..."
echo ""

echo "1. Checking container status..."
docker-compose ps
echo ""

echo "2. Testing health endpoint..."
curl http://localhost:3000/health
echo ""
echo ""

echo "3. Checking for errors in logs..."
docker-compose logs app | grep -i "error" || echo "No errors found ✓"
echo ""

echo "4. Running unit tests..."
docker-compose exec app npm test
echo ""

echo "5. Testing database connection..."
docker-compose exec app mysql -h localhost -u root -ppassword -e "SELECT 1;" || echo "Database connection failed"
echo ""

echo "6. Testing Redis connection..."
docker-compose exec app redis-cli -h localhost PING || echo "Redis connection failed"
echo ""

echo "✓ All tests completed!"
```

**Run the script:**
```bash
bash test.sh
```

---

## Troubleshooting Terminal Tests

### "Connection refused"

```bash
# 1. Verify container is running
docker-compose ps

# 2. If not running, start it
docker-compose up -d

# 3. Wait for app to initialize
sleep 10

# 4. Try again
curl http://localhost:3000/health
```

---

### "No such command"

```bash
# Make sure you're in the project directory
cd /home/den/Desktop/Den/nestjs-task-management

# Verify docker-compose.yml exists
ls -la docker-compose.yml
```

---

### "Container is not running"

```bash
# Check status
docker-compose ps

# View startup errors
docker-compose logs app

# Restart
docker-compose down && docker-compose up -d
```

---

## Testing Port 3000 Specifically

### Method 1: Using curl

```bash
curl http://localhost:3000/health
```

---

### Method 2: Using netcat

```bash
nc -zv localhost 3000
```

**Expected output:**
```
Connection to localhost port 3000 [tcp/*] succeeded!
```

---

### Method 3: Using telnet

```bash
telnet localhost 3000
```

**Expected:** Connection established (you'll see a prompt)
**To exit:** Press Ctrl+] then type `quit`

---

### Method 4: Using wget

```bash
wget -O - http://localhost:3000/health
```

---

## Continuous Testing

Watch logs while running tests:

```bash
# Terminal 1: Watch logs
docker-compose logs -f app

# Terminal 2: Run tests
docker-compose exec app npm test

# Terminal 3: Monitor stats
docker stats
```

---

## Summary

| Command | Purpose |
|---------|---------|
| `docker-compose ps` | Check container status |
| `docker-compose logs -f app` | View real-time logs |
| `curl http://localhost:3000/health` | Test health endpoint |
| `docker-compose exec app npm test` | Run unit tests |
| `docker-compose exec app npm run test:e2e` | Run E2E tests |
| `docker-compose down` | Stop application |
| `docker-compose restart` | Restart application |
| `docker stats` | Monitor CPU/memory |

---

## Next Steps

1. ✓ Application is running on port 3000
2. Test with: `curl http://localhost:3000/health`
3. View logs: `docker-compose logs -f app`
4. Run tests: `docker-compose exec app npm test`
5. When ready to push: See `DOCKER_BUILD_GUIDE.md`

