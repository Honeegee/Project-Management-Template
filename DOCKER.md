# Docker Setup for Pililokal MVP

This guide shows you how to run the Pililokal MVP using Docker for both development and production.

## Prerequisites

- Docker installed ([Get Docker](https://docs.docker.com/get-docker/))
- Docker Compose installed (included with Docker Desktop)

---

## Quick Start with Docker

### Option 1: Development Mode (Hot Reload)

For active development with hot-reload:

```bash
# 1. Start development containers
docker-compose --profile dev up

# Or run in detached mode (background)
docker-compose --profile dev up -d
```

Access the app at [http://localhost:3000](http://localhost:3000)

**What this does:**
- Starts PostgreSQL database container
- Starts Next.js development container with hot reload
- Automatically runs database migrations with Prisma
- Mounts your local code for instant updates

### Option 2: Production Mode

For production-like environment:

```bash
# 1. Build and start production container
docker-compose up --build

# Or run in detached mode (background)
docker-compose up -d --build
```

Access the app at [http://localhost:3000](http://localhost:3000)

**Features:**
- Optimized production build
- Smaller image size
- Better performance
- PostgreSQL database included

---

## Docker Commands Cheat Sheet

### Building

```bash
# Build all services
docker-compose build

# Build without cache (fresh build)
docker-compose build --no-cache

# Build development services
docker-compose --profile dev build
```

### Running

```bash
# Start all containers
docker-compose up

# Start in background (detached)
docker-compose up -d

# Start development containers with hot reload
docker-compose --profile dev up

# Start and rebuild if needed
docker-compose up --build
```

### Stopping

```bash
# Stop all containers
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Stop specific service
docker-compose stop app-dev
```

### Viewing Logs

```bash
# View all logs
docker-compose logs

# Follow logs (live)
docker-compose logs -f

# View last 100 lines
docker-compose logs --tail=100

# View specific service logs
docker-compose logs app-dev
```

### Debugging

```bash
# Execute command in running container
docker-compose exec app-dev sh

# Check container status
docker-compose ps

# Inspect container
docker inspect pililokal-mvp-app-dev-1
```

---

## Environment Variables

Docker Compose automatically sets the required environment variables. You can customize them in `docker-compose.yml`:

```yaml
environment:
  - NODE_ENV=development
  - DATABASE_URL=postgresql://pililokal:pililokal_password@postgres:5432/pililokal_db
  - NEXTAUTH_SECRET=development-secret-change-in-production
  - NEXTAUTH_URL=http://localhost:3000
  - NEXT_PUBLIC_SENTRY_DISABLED=true
```

For production, create a `.env.production` file or set environment variables in your deployment platform.

**Important:** Never commit sensitive credentials to version control!

---

## Docker Architecture

### Services Overview

1. **PostgreSQL Database** (`postgres`):
   - PostgreSQL 16 with Alpine Linux
   - Pre-configured database `pililokal_db`
   - Health checks for reliable startup
   - Data persistence with Docker volumes

2. **Development Application** (`app-dev`):
   - Node.js 20 with bookworm-slim
   - Volume mounting for hot reload
   - Automatic dependency installation
   - Prisma database migrations
   - Next.js development server

### Multi-Stage Build (Production)

The Dockerfile uses a multi-stage build for optimal image size:

1. **Stage 1 (deps)**: Install dependencies only
2. **Stage 2 (builder)**: Build the Next.js application
3. **Stage 3 (runner)**: Create minimal runtime image

**Benefits:**
- Smaller final image (~200MB vs ~1GB)
- Faster deployments
- Better security (no build tools in production)

### Development Setup

Development mode uses volume mounting:

```yaml
volumes:
  - .:/app              # Mount source code
  - node_modules:/app/node_modules   # Persistent node_modules
```

**Benefits:**
- Instant hot reload
- No rebuild needed for code changes
- Same as local development experience

---

## Production Deployment

### Deploy to Your Server

1. **Copy files to server:**
```bash
scp -r . user@server:/path/to/pililokal-mvp
```

2. **SSH into server:**
```bash
ssh user@server
cd /path/to/pililokal-mvp
```

3. **Start the application:**
```bash
docker-compose up -d --build
```

4. **Check logs:**
```bash
docker-compose logs -f
```

### Deploy to Cloud Platforms

#### Docker Hub

```bash
# Build and tag image
docker build -t your-username/pililokal-mvp:latest .

# Push to Docker Hub
docker push your-username/pililokal-mvp:latest

# Pull and run on server
docker pull your-username/pililokal-mvp:latest
docker run -p 3000:3000 -e DATABASE_URL=your_database_url your-username/pililokal-mvp:latest
```

#### AWS ECS / Azure Container Instances / Google Cloud Run

All support Docker images. Push your image to their container registries and deploy.

**Note:** For cloud deployments, you'll need to:
1. Use a managed PostgreSQL service (AWS RDS, Azure Database, etc.)
2. Update the `DATABASE_URL` environment variable
3. Configure proper networking and security groups

---

## Troubleshooting

### Issue: Container exits immediately

**Solution:** Check logs:
```bash
docker-compose logs
```

Common causes:
- Database connection issues
- Build errors
- Port already in use

### Issue: Changes not reflecting (dev mode)

**Solution:**
1. Check if volume is mounted correctly
2. Restart the container:
```bash
docker-compose --profile dev restart app-dev
```

### Issue: "Port 3000 already in use"

**Solution:** Stop existing process or change port:
```bash
# Change port in docker-compose.yml
ports:
  - "3001:3000"
```

### Issue: Build fails with "not enough memory"

**Solution:** Increase Docker memory:
- Docker Desktop → Settings → Resources → Memory
- Allocate at least 4GB

### Issue: Database connection errors

**Solution:**
1. Check if PostgreSQL container is running:
```bash
docker-compose ps
```

2. Check PostgreSQL logs:
```bash
docker-compose logs postgres
```

3. Wait for health check to pass (app-dev depends on postgres being healthy)

### Issue: Prisma migration errors

**Solution:**
1. Reset the database:
```bash
docker-compose down -v
docker-compose up
```

2. Manually run Prisma commands:
```bash
docker-compose exec app-dev npx prisma db push
```

---

## Performance Optimization

### Reduce Image Size

The production image is already optimized, but you can further reduce it:

1. Use Alpine Linux (already done ✓)
2. Multi-stage builds (already done ✓)
3. `.dockerignore` file (already done ✓)

Current production image size: ~200-250MB

### Speed Up Builds

1. **Use Docker layer caching:**
```bash
docker-compose build --build-arg BUILDKIT_INLINE_CACHE=1
```

2. **Leverage build cache:**
- Dependencies are cached separately
- Only rebuilds when package.json changes

---

## Monitoring

### Health Checks

The PostgreSQL service includes health checks:

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U pililokal -d pililokal_db"]
  interval: 10s
  timeout: 5s
  retries: 5
```

### Resource Limits

Add to `docker-compose.yml` for production:

```yaml
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 2G
    reservations:
      cpus: '1'
      memory: 1G
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build Docker image
        run: docker build -t pililokal-mvp .

      - name: Push to registry
        run: docker push your-registry/pililokal-mvp
```

---

## Next Steps

1. **Local Development:** Use `docker-compose --profile dev up`
2. **Production Testing:** Use `docker-compose up --build`
3. **Deploy:** Push to your server or cloud platform

For non-Docker setup, see [SETUP.md](./SETUP.md)

---

**Need Help?**
- Docker Docs: https://docs.docker.com
- Next.js Docker: https://nextjs.org/docs/deployment#docker-image
- Prisma Docs: https://www.prisma.io/docs
- PostgreSQL Docs: https://www.postgresql.org/docs/
