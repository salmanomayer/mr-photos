# MagicGallery - Intelligent Personal Photo Gallery

An intelligent personal photo gallery system with multi-provider AI vision integration for automatic photo categorization, object detection, text recognition (OCR), and EXIF metadata extraction. Features a responsive web application with an admin management panel and a public photo gallery with masonry layout, dynamic category filtering, and visual category organization.

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Docker Setup](#docker-setup)
- [Database Setup](#database-setup)
- [Environment Variables](#environment-variables)
- [Admin Credentials](#admin-credentials)
- [API Endpoints](#api-endpoints)
- [Commands Reference](#commands-reference)
- [Features](#features)
- [Troubleshooting](#troubleshooting)

## Overview

MagicGallery is a fullstack JavaScript application that provides:

- **Intelligent Photo Management**: AI-powered automatic categorization and analysis
- **Dual Interfaces**: Public gallery and admin management panel
- **Multi-Provider AI**: Support for Google Vision API, Clarifai, and Azure AI Vision
- **Metadata Extraction**: EXIF data including date, camera, location
- **Text Recognition**: OCR for extracting text from images
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Masonry Layout**: Beautiful image grid with dynamic filtering

## Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- React Query (TanStack Query v5)
- Wouter (lightweight routing)
- shadcn/ui components
- Tailwind CSS
- Framer Motion

### Backend
- Node.js
- Express.js
- PostgreSQL
- Drizzle ORM
- Prisma ORM (available alongside Drizzle)
- Multer (file uploads)
- exifr (EXIF extraction)
- bcryptjs (password hashing)

### DevOps
- Docker & Docker Compose
- PostgreSQL 15

## Project Structure

```
MagicGallery/
├── client/                      # React frontend
│   ├── src/
│   │   ├── pages/              # Page components
│   │   ├── components/         # UI components
│   │   ├── lib/                # Utilities and query client
│   │   ├── hooks/              # Custom hooks
│   │   ├── App.tsx             # Main app component
│   │   └── index.css           # Global styles
│   └── public/                 # Static assets
├── server/                      # Express backend
│   ├── routes.ts               # API routes
│   ├── storage.ts              # Storage interface
│   ├── vite.ts                 # Vite dev server config
│   └── index.ts                # Express server entry
├── shared/                      # Shared code
│   └── schema.ts               # Zod schemas and types
├── prisma/                      # Prisma ORM
│   └── schema.prisma           # Prisma schema
├── docker/                      # Docker files
│   ├── init.sql                # Database initialization
│   └── Dockerfile              # Docker build file
├── uploads/                     # User uploaded images
├── docker-compose.yml          # Docker compose config
├── vite.config.ts              # Vite configuration
├── drizzle.config.ts           # Drizzle ORM config
├── tsconfig.json               # TypeScript configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (for Docker setup)
- PostgreSQL 15+ (for local setup)

### Local Development (Without Docker)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Configure your database and API keys in `.env.local`

3. **Set up the database:**
   ```bash
   # Using Drizzle
   npm run db:push

   # Or generate Prisma client
   npx prisma generate
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   The application will be available at http://localhost:5000

## Docker Setup

### Docker Prerequisites
- Docker >= 20.10
- Docker Compose >= 2.0

### Running with Docker

1. **Build and start all services:**
   ```bash
   docker-compose up --build
   ```
   This will start:
   - PostgreSQL database on port 5432
   - Express backend + Vite frontend on port 5000

2. **Access the application:**
   - Public Gallery: http://localhost:5000
   - Admin Panel: http://localhost:5000/login

3. **Stop the services:**
   ```bash
   docker-compose down
   ```

4. **Stop and remove all data (reset database):**
   ```bash
   docker-compose down -v
   ```

### Docker Compose Configuration

The `docker-compose.yml` includes:

```yaml
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_USER: magicgallery
      POSTGRES_PASSWORD: magicgallery_password
      POSTGRES_DB: magicgallery_db
    ports:
      - "5432:5432"
    volumes:
      - ./docker/init.sql:/docker-entrypoint-initdb.d/init.sql
      - postgres_data:/var/lib/postgresql/data

  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      DATABASE_URL: postgresql://magicgallery:magicgallery_password@db:5432/magicgallery_db
    depends_on:
      - db
    volumes:
      - ./uploads:/app/uploads
```

### Docker Database Credentials
- **Username**: magicgallery
- **Password**: magicgallery_password
- **Database**: magicgallery_db
- **Host**: db (inside Docker), localhost (from host machine)
- **Port**: 5432

## Database Setup

### Database Schema

The database includes the following tables:

- **users**: Admin user authentication
- **sessions**: Session management
- **categories**: Photo categories (12 defaults provided)
- **images**: Photo metadata and AI analysis results
- **api_settings**: AI provider API configurations
- **site_settings**: Global site configuration
- **banners**: Homepage banner management

### Default Categories

1. Nature
2. Urban
3. Wildlife
4. Portrait
5. Travel
6. Food
7. Architecture
8. Abstract
9. Macro
10. Sports
11. Events
12. Other

### Using Drizzle ORM

**Push schema to database:**
```bash
npm run db:push
```

**Force push (if conflicts occur):**
```bash
npm run db:push --force
```

**Generate Drizzle types:**
```bash
npm run db:generate
```

**Open Drizzle Studio (GUI):**
```bash
npm run db:studio
```

### Using Prisma ORM

**Generate Prisma Client:**
```bash
npx prisma generate
```

**Push schema to database:**
```bash
npx prisma db push
```

**Reset database (caution - deletes all data):**
```bash
npx prisma db push --force-reset
```

**Open Prisma Studio (GUI):**
```bash
npx prisma studio
```

**Create a migration:**
```bash
npx prisma migrate dev --name add_new_field
```

**Apply migrations:**
```bash
npx prisma migrate deploy
```

**Validate schema:**
```bash
npx prisma validate
```

## Environment Variables

### Required Variables

Create `.env.local` file in the root directory:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/magicgallery_db

# Session Secret (generate a random string)
SESSION_SECRET=your-super-secret-key-change-this

# Google Vision API (for AI categorization)
GOOGLE_VISION_API_KEY=your-google-vision-api-key

# Optional: AI Provider API Keys
CLARIFAI_API_KEY=your-clarifai-api-key
AZURE_VISION_API_KEY=your-azure-vision-api-key

# Optional: Site Configuration
VITE_SITE_NAME=MagicGallery
VITE_SITE_DESCRIPTION=Intelligent Personal Photo Gallery
```

### Frontend Variables (must be prefixed with VITE_)

Frontend environment variables accessed via `import.meta.env.VITE_*`:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_SITE_NAME=MagicGallery
VITE_SITE_DESCRIPTION=Intelligent Personal Photo Gallery
```

## Admin Credentials

### Default Admin User

After the database is initialized, use these credentials:

- **Email**: admin@example.com
- **Password**: Admin123!

**⚠️ Important**: Change these credentials immediately after first login!

## API Endpoints

### Authentication

- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/logout` - Logout current session
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/reset-password` - Request password reset

### Images (Admin Only)

- `GET /api/images` - List all images (paginated)
- `POST /api/images` - Upload new image with AI analysis
- `GET /api/images/:id` - Get image details
- `PATCH /api/images/:id` - Update image metadata
- `DELETE /api/images/:id` - Delete image
- `PATCH /api/images/:id/publish` - Publish/unpublish image

### Gallery (Public)

- `GET /api/gallery/images` - List published images (paginated)
- `GET /api/gallery/images/:id` - Get published image details
- `GET /api/gallery/categories` - List categories with image counts

### Site Settings

- `GET /api/site-settings` - Get site configuration
- `PATCH /api/site-settings` - Update site settings (admin only)

### Categories

- `GET /api/categories` - List all categories
- `POST /api/categories` - Create new category (admin only)
- `PATCH /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

## Commands Reference

### Development

```bash
# Install dependencies
npm install

# Start development server (frontend + backend)
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Type checking
npm run type-check
```

### Database (Drizzle)

```bash
# Push schema to database
npm run db:push

# Force push (if conflicts)
npm run db:push --force

# Generate types
npm run db:generate

# Open Drizzle Studio
npm run db:studio
```

### Database (Prisma)

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio
npx prisma studio

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

### Docker

```bash
# Build and start services
docker-compose up --build

# Start services (without rebuild)
docker-compose up

# Stop services
docker-compose down

# Stop and remove all data
docker-compose down -v

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f app
docker-compose logs -f db

# Rebuild image
docker-compose build --no-cache
```

## Features

### Admin Panel Features

- ✅ User authentication with session management
- ✅ Image upload with drag-and-drop
- ✅ AI-powered automatic categorization
- ✅ Multi-category tagging support
- ✅ EXIF metadata extraction
- ✅ Text recognition (OCR)
- ✅ Image editing and metadata management
- ✅ Publish/unpublish images for gallery
- ✅ Category management
- ✅ Dashboard with statistics
- ✅ API settings configuration

### Public Gallery Features

- ✅ Responsive masonry layout
- ✅ Dynamic category filtering
- ✅ Image search functionality
- ✅ Full image detail view
- ✅ EXIF data display
- ✅ Extracted text display
- ✅ Category organization
- ✅ Mobile-friendly design

### Technical Features

- ✅ Docker containerization
- ✅ Dual ORM support (Drizzle + Prisma)
- ✅ Type-safe API with TypeScript
- ✅ Responsive design with Tailwind CSS
- ✅ Real-time data with React Query
- ✅ Server-side pagination
- ✅ Secure file uploads
- ✅ Session-based authentication

## Troubleshooting

### Docker Issues

**Database won't start:**
```bash
# Remove old containers and volumes
docker-compose down -v

# Rebuild and start fresh
docker-compose up --build
```

**Port already in use:**
```bash
# Change ports in docker-compose.yml or use different ports:
docker run -p 5001:5000 magicgallery
```

**Database connection refused:**
- Ensure database service is running: `docker-compose ps`
- Check logs: `docker-compose logs db`
- Verify DATABASE_URL in environment variables

### Database Issues

**"Table already exists" error:**
```bash
# Using Drizzle
npm run db:push --force

# Using Prisma
npx prisma migrate reset
```

**Cannot connect to database:**
- Check if PostgreSQL is running
- Verify DATABASE_URL environment variable
- Ensure database credentials are correct

**Prisma Client not generated:**
```bash
npx prisma generate
```

### Application Issues

**Blank admin page:**
- Clear browser cache
- Check browser console for errors
- Verify API is running: `npm run dev`

**Images not uploading:**
- Check `uploads/` directory permissions
- Verify Google Vision API key is set
- Check server logs for upload errors

**Login not working:**
- Verify admin user exists in database
- Check SESSION_SECRET is set
- Clear browser cookies and try again

## Development Notes

### Both ORMs Active

The project supports both **Drizzle** and **Prisma** simultaneously:

- **Drizzle**: Used in `server/storage.ts` for main data operations
- **Prisma**: Available for new features or gradual migration

You can use whichever ORM you prefer for different parts of the application.

### Adding New Models

**With Drizzle:**
1. Add table definition in `shared/schema.ts`
2. Create Zod schemas (insert and select)
3. Update storage interface in `server/storage.ts`
4. Run `npm run db:push`

**With Prisma:**
1. Add model in `prisma/schema.prisma`
2. Run `npx prisma generate`
3. Run `npx prisma db push`

### File Upload Location

Uploaded images are stored in the `uploads/` directory:
- Docker: Mounted volume for persistence
- Local: Direct file system storage

## Support & Documentation

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [shadcn/ui Docs](https://ui.shadcn.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

## License

Private Project - All rights reserved

## Contributing

This is a personal project. For modifications, please work on your own fork.

---

**Last Updated**: December 2024
**Version**: 1.0.0
