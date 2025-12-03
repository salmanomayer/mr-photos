-- Migration: Add subtitle column to banners table
-- Run this with: docker exec -i magicgallery-db psql -U magicgallery -d magicgallery < docker/migrate-add-subtitle.sql

ALTER TABLE banners ADD COLUMN IF NOT EXISTS subtitle TEXT;

