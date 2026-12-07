# Quick Reference - Terminal Testing Commands

## 🚀 START APPLICATION
```bash
cd /home/den/Desktop/Den/nestjs-task-management
docker-compose up -d
```

## 🧪 TEST ON PORT 3000

### 1. Check Container Status
```bash
docker-compose ps
```
Expected: Container shows "Up" and port "0.0.0.0:3000->3000/tcp"

### 2. Test Health Endpoint
```bash
curl http://localhost:3000/health
```

### 3. View Real-Time Logs
```bash
docker-compose logs -f app
```
(Press Ctrl+C to exit)

### 4. Run Unit Tests
```bash
docker-compose exec app npm test
```

### 5. Run Tests with Coverage
```bash
docker-compose exec app npm test:cov
```

### 6. Monitor CPU/Memory
```bash
docker stats
```
(Press Ctrl+C to exit)

## 🛑 STOP APPLICATION
```bash
docker-compose down
```

## ⚠️ DATABASE CONNECTION ERRORS?

Update `.env.stage.docker` with your actual database credentials:

```bash
cat > .env.stage.docker << 'EOF'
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
EOF
```

Then restart:
```bash
docker-compose restart app
```

## 📄 Documentation Files Created

| File | Purpose |
|------|---------|
| [DOCKER_BUILD_GUIDE.md](./DOCKER_BUILD_GUIDE.md) | Build & push to Docker Hub |
| [DOCKER_TEST_GUIDE.md](./DOCKER_TEST_GUIDE.md) | Comprehensive testing guide |
| [HOW_TO_RUN.md](./HOW_TO_RUN.md) | How to run the app |
| [TEST_COMMANDS.md](./TEST_COMMANDS.md) | All test commands reference |
| [DOCKER_TROUBLESHOOTING.md](./DOCKER_TROUBLESHOOTING.md) | Fix common issues |
| [TERMINAL_TEST_COMMANDS.txt](./TERMINAL_TEST_COMMANDS.txt) | Quick copy-paste commands |
| [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) | This file |

## ✅ Verification Checklist

- [ ] Application running on port 3000
  ```bash
  docker-compose ps
  ```

- [ ] Health endpoint responds
  ```bash
  curl http://localhost:3000/health
  ```

- [ ] No critical errors in logs
  ```bash
  docker-compose logs app | grep -i error
  ```

- [ ] Tests pass
  ```bash
  docker-compose exec app npm test
  ```

---

**More detailed info?** Check the documentation files above!

