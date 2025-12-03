-- MagicGallery Database Schema

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  sid VARCHAR PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMP NOT NULL
);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  color TEXT DEFAULT '#6366f1',
  image_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create images table
CREATE TABLE IF NOT EXISTS images (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  title TEXT,
  description TEXT,
  category_ids JSONB DEFAULT '[]'::jsonb,
  ai_labels JSONB DEFAULT '[]'::jsonb,
  ai_description TEXT,
  extracted_text TEXT,
  exif_data JSONB,
  location TEXT,
  date_taken TEXT,
  camera TEXT,
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  mime_type TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  uploaded_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create api_settings table
CREATE TABLE IF NOT EXISTS api_settings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  provider TEXT NOT NULL,
  api_key TEXT NOT NULL,
  additional_config JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create site_settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id SERIAL PRIMARY KEY,
  site_name TEXT DEFAULT 'MagicGallery',
  logo_filename TEXT,
  footer_text TEXT,
  footer_links JSONB DEFAULT '[]'::jsonb,
  header_nav JSONB DEFAULT '[]'::jsonb,
  site_description TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create banners table (if needed)
CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_filename TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add missing columns to existing tables (migrations)
ALTER TABLE banners ADD COLUMN IF NOT EXISTS subtitle TEXT;
ALTER TABLE banners ALTER COLUMN image_filename SET NOT NULL;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_images_is_published ON images(is_published);
CREATE INDEX IF NOT EXISTS idx_images_uploaded_by ON images(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_sessions_expire ON sessions(expire);

-- Insert default admin user (email: admin@example.com, password: Admin123!)
-- Password hash for "Admin123!" using bcryptjs
INSERT INTO users (email, password, name, role) 
VALUES ('admin@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36DY5dJe', 'Admin', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert default site settings
INSERT INTO site_settings (site_name, site_description, footer_text)
VALUES ('MagicGallery', 'Intelligent photo gallery with AI-powered organization and beautiful layouts.', '© 2024 MagicGallery. All rights reserved.')
ON CONFLICT DO NOTHING;

-- Insert default categories
INSERT INTO categories (name, description, color) VALUES
('Nature', 'Landscape and nature photographs', '#10b981'),
('Urban', 'City and street photography', '#3b82f6'),
('Wildlife', 'Animal and wildlife photography', '#f59e0b'),
('Portrait', 'Portrait and people photography', '#ec4899'),
('Travel', 'Travel and destination photography', '#06b6d4'),
('Food', 'Food and culinary photography', '#f97316'),
('Architecture', 'Buildings and architectural photography', '#8b5cf6'),
('Abstract', 'Abstract and artistic photography', '#6366f1'),
('Macro', 'Close-up and macro photography', '#14b8a6'),
('Sports', 'Sports and action photography', '#ef4444'),
('Events', 'Event and celebration photography', '#d946ef'),
('Other', 'Miscellaneous photographs', '#6b7280')
ON CONFLICT (name) DO NOTHING;
