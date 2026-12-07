╔════════════════════════════════════════════════════════════════╗
║          TERMINAL TEST COMMANDS FOR PORT 3000                  ║
╚════════════════════════════════════════════════════════════════╝

Your NestJS application is running on PORT 3000

📋 QUICK TEST (Copy & Paste These Commands)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1️⃣  CHECK CONTAINER STATUS
────────────────────────────────────────────────────────────────
docker-compose ps

Expected: Container should show "Up" status


2️⃣  TEST HEALTH ENDPOINT
────────────────────────────────────────────────────────────────
curl http://localhost:3000/health

Expected: JSON response with health status


3️⃣  VIEW REAL-TIME LOGS
────────────────────────────────────────────────────────────────
docker-compose logs -f app

(Press Ctrl+C to exit)


4️⃣  RUN UNIT TESTS
────────────────────────────────────────────────────────────────
docker-compose exec app npm test

Expected: Tests run successfully


5️⃣  RUN ALL TESTS WITH COVERAGE
────────────────────────────────────────────────────────────────
docker-compose exec app npm test:cov

Expected: Coverage report generated


6️⃣  RUN E2E TESTS
────────────────────────────────────────────────────────────────
docker-compose exec app npm run test:e2e

Expected: E2E tests pass


7️⃣  CHECK LOGS (LAST 50 LINES)
────────────────────────────────────────────────────────────────
docker-compose logs app --tail 50

Expected: Shows last 50 lines of logs


8️⃣  MONITOR CONTAINER RESOURCES
────────────────────────────────────────────────────────────────
docker stats nestjs-task-management

Shows: CPU, Memory, Network I/O usage
(Press Ctrl+C to exit)


9️⃣  VERIFY PORT 3000 IS LISTENING
────────────────────────────────────────────────────────────────
netstat -tuln | grep 3000

Or:

lsof -i :3000

Expected: Shows port 3000 listening


🔟  STOP APPLICATION
────────────────────────────────────────────────────────────────
docker-compose down

Expected: Container stopped and removed


╔════════════════════════════════════════════════════════════════╗
║              DATABASE/REDIS CONNECTIVITY TEST                  ║
╚════════════════════════════════════════════════════════════════╝

TEST MYSQL CONNECTION
────────────────────────────────────────────────────────────────
docker-compose exec app mysql -h localhost -u root -ppassword -e "SELECT 1;"

Expected: Returns "1" in table format


TEST REDIS CONNECTION
────────────────────────────────────────────────────────────────
docker-compose exec app redis-cli -h localhost PING

Expected: Returns "PONG"


╔════════════════════════════════════════════════════════════════╗
║                   ADVANCED COMMANDS                            ║
╚════════════════════════════════════════════════════════════════╝

RESTART APPLICATION
────────────────────────────────────────────────────────────────
docker-compose restart

RESTART SPECIFIC SERVICE
────────────────────────────────────────────────────────────────
docker-compose restart app

ACCESS CONTAINER SHELL
────────────────────────────────────────────────────────────────
docker-compose exec app sh

(Inside shell, run: exit to exit)

RUN LINTING
────────────────────────────────────────────────────────────────
docker-compose exec app npm run lint

FORMAT CODE
────────────────────────────────────────────────────────────────
docker-compose exec app npm run format

BUILD APPLICATION
────────────────────────────────────────────────────────────────
docker-compose exec app npm run build

VIEW SWAGGER API DOCS
────────────────────────────────────────────────────────────────
curl http://localhost:3000/api

Or open in browser: http://localhost:3000/api


╔════════════════════════════════════════════════════════════════╗
║                TROUBLESHOOTING COMMANDS                        ║
╚════════════════════════════════════════════════════════════════╝

IF APPLICATION IS NOT RESPONDING
────────────────────────────────────────────────────────────────
# Check if container is running
docker-compose ps

# If not running, start it
docker-compose up -d

# Wait 10 seconds for initialization
sleep 10

# Try again
curl http://localhost:3000/health


IF YOU SEE REDIS/MYSQL CONNECTION ERRORS
────────────────────────────────────────────────────────────────
# This is normal if Redis/MySQL are not running
# Edit .env.stage.docker with your database host/port
nano .env.stage.docker

# Or provide your credentials
cat > .env.stage.docker << 'EOL'
STAGE=docker
DB_HOST=your_mysql_host
DB_PORT=3306
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=task_management
JWT_SECRET=qCCEzwsFHTaROi5LPX5fSIMmD4XdjyR5xepuGimHqkxQqJynRz
REDIS_HOST=your_redis_host
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=
EOL

# Restart application
docker-compose restart app


IF PORT 3000 IS ALREADY IN USE
────────────────────────────────────────────────────────────────
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Restart docker-compose
docker-compose down && docker-compose up -d


╔════════════════════════════════════════════════════════════════╗
║                    COMPLETE TEST WORKFLOW                      ║
╚════════════════════════════════════════════════════════════════╝

Run these commands in order:

cd /home/den/Desktop/Den/nestjs-task-management

# 1. Check status
docker-compose ps

# 2. Test health
curl http://localhost:3000/health

# 3. View logs
docker-compose logs app --tail 20

# 4. Run tests
docker-compose exec app npm test

# 5. When done, stop
docker-compose down


╔════════════════════════════════════════════════════════════════╗
║                  IMPORTANT NOTES                               ║
╚════════════════════════════════════════════════════════════════╝

✓ Application runs on PORT 3000
✓ All commands start with: docker-compose
✓ Make sure you're in: /home/den/Desktop/Den/nestjs-task-management
✓ Check logs for errors: docker-compose logs app
✓ Exit logs with: Ctrl+C
✓ For database issues: Configure .env.stage.docker

