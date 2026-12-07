# Docker Build and Push Guide

This guide provides step-by-step instructions for building and pushing the NestJS Task Management application Docker image to Docker Hub.

## Prerequisites

Before starting, ensure you have:
- **Docker** installed on your system ([Install Docker](https://docs.docker.com/get-docker/))
- **Docker Hub account** ([Create account](https://hub.docker.com/signup))
- **Docker CLI** logged into your Docker Hub account
- **Node.js 22+** (for local development, optional for Docker builds)
- **Git** (for version control)

## Step 1: Verify Docker Installation

```bash
docker --version
docker run hello-world
```

**Expected Output:**
- Docker version information
- Hello from Docker! message confirming the installation works

## Step 2: Prepare Your Credentials

### Get Your Docker Hub Credentials

1. Go to [Docker Hub](https://hub.docker.com/)
2. Log in with your account
3. Navigate to **Account Settings → Security**
4. Create a new **Personal Access Token** (recommended over password)
5. Copy the token and save it securely

### Log In to Docker Hub via CLI

```bash
docker login
```

**Input Required:**
- **Username:** Your Docker Hub username
- **Password/Token:** Your Docker Hub password or Personal Access Token

**Success Indicator:** Message saying "Login Succeeded"

## Step 3: Prepare Image Naming

Before building, establish your Docker Hub repository naming convention:

```
docker.io/username/repository:tag
```

**Example:**
```
docker.io/juden/task-management:v1.0.0
```

**Components:**
- `username` - Your Docker Hub username
- `repository` - Repository name (e.g., `task-management`)
- `tag` - Version tag (e.g., `v1.0.0`, `latest`)

## Step 4: Build the Docker Image

Navigate to the project root directory (where the `Dockerfile` is located):

```bash
cd /home/den/Desktop/Den/nestjs-task-management
```

### Build with Single Tag

```bash
docker build -t username/task-management:v1.0.0 .
```

**Replace `username` with your Docker Hub username**

**Example:**
```bash
docker build -t juden/task-management:v1.0.0 .
```

### Build with Multiple Tags (Recommended)

Build with both a version tag and `latest` tag:

```bash
docker build -t username/task-management:v1.0.0 -t username/task-management:latest .
```

**Example:**
```bash
docker build -t juden/task-management:v1.0.0 -t juden/task-management:latest .
```

### Build with Full Namespace (Optional)

```bash
docker build -t docker.io/username/task-management:v1.0.0 .
```

**Build Options (Optional):**
```bash
# Build with build context (default is current directory)
docker build -t username/task-management:v1.0.0 .

# Build with no cache (rebuilds all layers)
docker build --no-cache -t username/task-management:v1.0.0 .

# Build with build arguments
docker build --build-arg NODE_ENV=production -t username/task-management:v1.0.0 .
```

**Expected Output:**
```
[+] Building 45.2s (11/11) FINISHED
 => [internal] load build definition from Dockerfile
 => => transferring dockerfile: 290B
 => [internal] load .dockerignore
 ...
 => => naming to docker.io/username/task-management:v1.0.0
```

## Step 5: Verify the Built Image

```bash
docker images | grep task-management
```

**Expected Output:**
```
REPOSITORY                           TAG       IMAGE ID       CREATED         SIZE
username/task-management             latest    abc123def456   2 minutes ago   156MB
username/task-management             v1.0.0    abc123def456   2 minutes ago   156MB
```

### Test the Image Locally (Optional)

```bash
docker run --rm -p 3000:3000 username/task-management:v1.0.0
```

Expected: Application starts on `http://localhost:3000`

## Step 6: Push the Image to Docker Hub

### Push Single Tag

```bash
docker push username/task-management:v1.0.0
```

### Push Multiple Tags

```bash
docker push username/task-management:v1.0.0
docker push username/task-management:latest
```

**Example:**
```bash
docker push juden/task-management:v1.0.0
docker push juden/task-management:latest
```

**Expected Output:**
```
The push refers to repository [docker.io/username/task-management]
v1.0.0: Pushing
...
v1.0.0: Pushed
Digest: sha256:abc123...def456
Status: Pushed
```

**Push Options:**
```bash
# Push with verbose output
docker push -v username/task-management:v1.0.0

# Push all tags
docker push -a username/task-management
```

## Step 7: Verify the Push

### Check Docker Hub Web Interface

1. Go to [Docker Hub](https://hub.docker.com)
2. Click on **Repositories**
3. Find `task-management` repository
4. Verify tags are listed (v1.0.0, latest)
5. Check the image details and layers

### Verify via CLI

```bash
docker pull username/task-management:v1.0.0
```

**Expected Output:**
```
v1.0.0: Pulling from username/task-management
Digest: sha256:abc123...def456
Status: Downloaded newer image for username/task-management:v1.0.0
```

## Step 8: Clean Up Local Images (Optional)

After successful push, clean up local images to free space:

```bash
# Remove specific image
docker rmi username/task-management:v1.0.0

# Remove image by ID
docker rmi abc123def456

# Remove all unused images
docker image prune -a
```

## Full Workflow - Quick Reference

```bash
# 1. Login
docker login

# 2. Navigate to project
cd /home/den/Desktop/Den/nestjs-task-management

# 3. Build with tags
docker build -t username/task-management:v1.0.0 -t username/task-management:latest .

# 4. Verify build
docker images | grep task-management

# 5. Push images
docker push username/task-management:v1.0.0
docker push username/task-management:latest

# 6. Verify push
docker pull username/task-management:v1.0.0
```

## Dockerfile Overview

The project uses a multi-stage build:

**Stage 1 - Builder:**
- Uses `node:22-alpine`
- Installs all dependencies (npm ci)
- Builds the application (npm run build)
- Creates `/app/dist` with compiled code

**Stage 2 - Runner:**
- Uses `node:22-alpine`
- Sets `NODE_ENV=production`
- Copies only necessary files from builder
- Installs production dependencies only (--omit=dev)
- Exposes port `3000`
- Starts with `node dist/main.js`

**Benefits:**
- Reduced final image size (only prod dependencies)
- Faster deployment
- Secure (excludes dev dependencies)

## Environment Variables

When running the container, set environment variables:

```bash
docker run -e NODE_ENV=production -e PORT=3000 username/task-management:v1.0.0
```

## Troubleshooting

### "denied: requested access to the resource is denied"
- **Cause:** Not logged in or wrong credentials
- **Solution:** Run `docker login` and verify credentials

### "no basic auth credentials"
- **Cause:** Docker session expired
- **Solution:** Run `docker logout` then `docker login`

### Image too large
- **Cause:** Dev dependencies or unnecessary files included
- **Solution:** Verify `.dockerignore` excludes `node_modules`, `.git`, etc.

### Port already in use
- **Cause:** Port 3000 already in use
- **Solution:** Use different port: `docker run -p 8080:3000 image:tag`

### Build fails
- **Cause:** Missing dependencies or build issues
- **Solution:** 
  ```bash
  # Rebuild without cache
  docker build --no-cache -t username/task-management:v1.0.0 .
  ```

## Security Best Practices

1. **Use Personal Access Tokens** instead of passwords
2. **Keep images updated** - Rebuild with latest Node.js Alpine base
3. **Use specific version tags** - Avoid `latest` in production when possible
4. **Scan images** for vulnerabilities:
   ```bash
   docker scan username/task-management:v1.0.0
   ```
5. **Don't include secrets** in images
6. **Use `.dockerignore`** to exclude unnecessary files

## Additional Resources

- [Docker Official Documentation](https://docs.docker.com/)
- [Docker Hub](https://hub.docker.com)
- [Node.js Alpine Images](https://hub.docker.com/_/node)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
