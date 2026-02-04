# Docker Quick Start Guide

This guide helps you run the backend using Docker.

## Prerequisites

1. **Docker Desktop** installed
   - Windows/Mac: [Download Docker Desktop](https://www.docker.com/products/docker-desktop/)
   - Linux: Install Docker Engine and Docker Compose

2. **Ollama** running on host machine:
   ```bash
   ollama serve
   ollama pull llama3
   ```

3. **Pinecone account** with API key

## Setup Steps

### 1. Create Environment File

```bash
# Copy the template
copy .env.docker.example .env  # Windows
# cp .env.docker.example .env  # macOS/Linux
```

### 2. Edit `.env` file

Update with your actual credentials:
```env
SECRET_KEY=your-super-secret-random-key-here
PINECONE_API_KEY=your-pinecone-api-key-from-dashboard
PINECONE_ENVIRONMENT=gcp-starter
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3
```

**Note for Linux users**: Replace `host.docker.internal` with your actual host IP address:
```bash
# Find your host IP
ip addr show docker0 | grep inet

# Use that IP in .env
OLLAMA_BASE_URL=http://172.17.0.1:11434
```

### 3. Start the Backend

```bash
docker-compose up -d
```

This will:
- Build the Docker image (first time only, ~2-3 minutes)
- Start the backend container
- Expose API on http://localhost:8000

### 4. Verify It's Running

```bash
# Check container status
docker-compose ps

# View logs
docker-compose logs -f backend

# Test health endpoint
curl http://localhost:8000/health
```

### 5. Start the Frontend

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```

Visit: http://localhost:5173

## Common Commands

### View Logs
```bash
docker-compose logs -f backend
```

### Restart Backend
```bash
docker-compose restart backend
```

### Stop Services
```bash
docker-compose down
```

### Rebuild After Code Changes
```bash
docker-compose up --build -d
```

### Access Container Shell
```bash
docker-compose exec backend /bin/bash
```

### Clean Everything
```bash
# Stop and remove containers, networks
docker-compose down

# Also remove volumes (deletes database!)
docker-compose down -v
```

## Troubleshooting

### Can't Connect to Ollama

**Error**: "Unable to connect to Ollama"

**Solutions**:

1. **Verify Ollama is running**:
   ```bash
   curl http://localhost:11434/api/version
   ```

2. **Check Ollama URL in `.env`**:
   - Windows/Mac: `http://host.docker.internal:11434`
   - Linux: `http://172.17.0.1:11434` (or your docker0 IP)

3. **On Linux, allow Docker to access host**:
   ```bash
   # Find Docker bridge IP
   ip addr show docker0

   # Update .env with that IP
   ```

### Database Errors

**Error**: "Database locked" or permission issues

**Solution**:
```bash
# Stop containers
docker-compose down

# Remove data directory
rm -rf backend/data

# Start fresh
docker-compose up -d
```

### Port Already in Use

**Error**: "Port 8000 is already allocated"

**Solution**:
```bash
# Find process using port 8000
netstat -ano | findstr :8000  # Windows
# lsof -i :8000  # macOS/Linux

# Kill that process, or change port in docker-compose.yml
ports:
  - "8001:8000"  # Use 8001 instead
```

### Build Fails

**Error**: Build errors or dependency issues

**Solution**:
```bash
# Clean build cache
docker-compose build --no-cache

# Or rebuild from scratch
docker-compose down
docker system prune -a
docker-compose up --build
```

## Development Workflow

### Hot Reload in Docker

1. Edit `docker-compose.yml`, uncomment this line:
   ```yaml
   volumes:
     - ./backend:/app  # Uncomment for hot reload
   ```

2. Restart:
   ```bash
   docker-compose up --build
   ```

3. Now code changes will auto-reload!

### Accessing Database

```bash
# Copy database out of container
docker cp jarvis-backend:/app/data/jarvis.db ./jarvis.db

# Or access directly
docker-compose exec backend sqlite3 /app/data/jarvis.db
```

## Production Deployment

### Using Docker Compose in Production

1. **Set proper environment variables**
2. **Use Docker secrets** for sensitive data
3. **Add reverse proxy** (Nginx/Traefik)
4. **Enable SSL/TLS**
5. **Set up monitoring**

### Deploy to Cloud

**Docker Hub**:
```bash
# Build and tag
docker build -t yourusername/jarvis-backend:latest ./backend

# Push
docker push yourusername/jarvis-backend:latest
```

**Deploy to any cloud supporting Docker**:
- AWS ECS
- Google Cloud Run
- Azure Container Instances
- DigitalOcean App Platform
- Render.com

## Database Persistence

Your database is stored in `backend/data/jarvis.db` and persists across container restarts.

**Backup**:
```bash
# Copy database file
docker cp jarvis-backend:/app/data/jarvis.db ./backup-$(date +%Y%m%d).db
```

**Restore**:
```bash
# Copy backup into container
docker cp ./backup.db jarvis-backend:/app/data/jarvis.db
docker-compose restart backend
```

## Health Checks

Docker automatically monitors the backend health:

```bash
# Check health status
docker inspect jarvis-backend | grep Health -A 10
```

Healthy container shows `"Status": "healthy"`

---

**Need Help?** Check the main README.md or container logs!
