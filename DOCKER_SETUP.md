# MagicGallery - Docker Setup Guide

This guide explains how to run MagicGallery using Docker and Docker Compose.

## Prerequisites

- Docker and Docker Compose installed on your system
- Git (to clone the repository)

## Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd magicgallery
```

### 2. Configure Environment Variables

Copy the example environment file and update it with your values:

```bash
cp .env.example .env
```

Edit `.env` file and set your configuration:
- Database credentials
- Google Vision API key (if you want AI features)
- Session secret (change to a strong random value)

### 3. Build and Start Services

```bash
docker-compose up --build
```

The application will be available at `http://localhost:5000`

## Services

### PostgreSQL Database
- **Container**: magicgallery-db
- **Port**: 5432 (default)
- **Default Credentials**:
  - User: `magicgallery`
  - Password: `magicgallery_password`
  - Database: `magicgallery_db`

### Node.js Application
- **Container**: magicgallery-app
- **Port**: 5000
- **Health Check**: Enabled

## Useful Docker Commands

### Start Services
```bash
docker-compose up
```

### Start Services in Background
```bash
docker-compose up -d
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f postgres
```

### Stop Services
```bash
docker-compose stop
```

### Stop and Remove Containers
```bash
docker-compose down
```

### Remove Everything (including data)
```bash
docker-compose down -v
```

### Access Database CLI
```bash
docker exec -it magicgallery-db psql -U magicgallery -d magicgallery_db
```

### Rebuild Images
```bash
docker-compose build --no-cache
```

## Initial Setup

The database is automatically initialized with:
- Default admin user: `admin@example.com`
- Default admin password: `Admin123!`
- 12 default photo categories (Nature, Urban, Wildlife, Portrait, Travel, Food, Architecture, Abstract, Macro, Sports, Events, Other)
- Site settings tables

### Change Default Password

After first login, update your admin password through the application's settings panel.

## Database Persistence

The PostgreSQL data is stored in a Docker volume named `magicgallery_postgres_data`. This persists data even when containers are stopped or removed (unless you use `docker-compose down -v`).

## Network

All services communicate through a Docker network called `magicgallery-network`. The app container can reach the database using the hostname `postgres`.

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs app

# Rebuild everything
docker-compose down
docker-compose up --build
```

### Database connection failed
```bash
# Check if PostgreSQL is healthy
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Port already in use
Change the port in `.env`:
```bash
APP_PORT=3000
POSTGRES_PORT=5433
```

### Reset Database
```bash
# Delete volume and restart
docker-compose down -v
docker-compose up
```

## Production Deployment

For production use:

1. Update `.env` with strong credentials
2. Change `SESSION_SECRET` to a secure random value
3. Set `NODE_ENV=production`
4. Add proper environment variables for API keys
5. Consider using a reverse proxy (nginx) in front of the app
6. Set up proper SSL/TLS certificates
7. Use a managed database service instead of containerized PostgreSQL

Example production `.env`:
```bash
NODE_ENV=production
POSTGRES_USER=secure_user
POSTGRES_PASSWORD=very_strong_password_here
SESSION_SECRET=random_secure_string_from_openssl
GOOGLE_VISION_API_KEY=your_key_here
```

Generate a secure session secret:
```bash
openssl rand -base64 32
```

## File Structure

```
magicgallery/
├── docker-compose.yml          # Docker Compose configuration
├── Dockerfile                  # Application Dockerfile
├── .dockerignore               # Docker build exclusions
├── docker/
│   └── init.sql               # Database initialization script
├── .env.example               # Environment variables template
├── server/                    # Backend code
├── client/                    # Frontend code
└── shared/                    # Shared types and schemas
```

## Support

For issues or questions:
1. Check the logs: `docker-compose logs`
2. Ensure `.env` is properly configured
3. Verify Docker and Docker Compose versions
4. Check system requirements

## Additional Resources

- Docker Compose Documentation: https://docs.docker.com/compose/
- PostgreSQL Docker Image: https://hub.docker.com/_/postgres
- Node.js Docker Best Practices: https://nodejs.org/en/docs/guides/nodejs-docker-webapp/
