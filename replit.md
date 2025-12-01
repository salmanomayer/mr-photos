# MagicGallery - Intelligent Personal Photo Gallery

## Overview
MagicGallery is a fullstack JavaScript application for intelligent photo management with Google Gemini AI integration. Features automatic photo categorization, EXIF extraction, text recognition, and dual public/admin interfaces.

## Current Architecture

### Backend (Node.js + Express)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with bcrypt password hashing
- **Image Analysis**: Google Gemini AI integration for auto-categorization
- **File Storage**: Disk-based uploads with multer
- **EXIF Extraction**: exifr library for metadata

### Frontend (React + Vite)
- **Framework**: React 18 with React Query for data fetching
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui with Tailwind CSS
- **Admin**: Protected routes with session authentication
- **Gallery**: Public-facing image browser

## Database Schema
- **users**: Admin authentication (id: serial, email, hashed_password)
- **sessions**: Session management via connect-pg-simple
- **categories**: 12 default categories (Nature, Urban, Wildlife, Portrait, Travel, Food, Architecture, Abstract, Macro, Sports, Events, Other)
- **images**: Uploaded images with AI analysis, EXIF data, and metadata

## Admin Credentials
- Email: `salmanom@gmail.com`
- Password: `Admin123!`

## Key Features Implemented
1. **Authentication System**: Login with session persistence
2. **Image Analysis Workflow**: Upload → Analyze with AI → Categorize → Save to database
3. **Database Persistence**: All images, categories, and user data stored in PostgreSQL
4. **Protected Admin Routes**: All admin pages require authentication
5. **AI-Powered Auto-categorization**: Gemini API analyzes images and suggests categories
6. **Metadata Extraction**: EXIF data extraction for date, camera, location
7. **Full-Width Hero Slider**: 4-slide carousel with image backgrounds on public gallery

## Remaining Tasks
- Publish/unpublish images for gallery visibility
- Admin dashboard stats (currently mock data)
- Image search and filtering on public gallery
- User management (currently single admin only)

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui, React Query, Wouter
- **Backend**: Node.js, Express, Drizzle ORM, PostgreSQL
- **AI**: Google Gemini 2.5 Flash
- **File Handling**: multer, exifr
- **Auth**: bcryptjs, express-session, connect-pg-simple
