#!/bin/bash

# Complete Docker cleanup script for MagicGallery

echo "🧹 Stopping all containers..."
docker-compose down -v

echo "🗑️  Removing mr-photos images..."
docker image rm mr-photos-app:latest 2>/dev/null || true
docker image rm magicgallery-app:latest 2>/dev/null || true

echo "🧹 Pruning unused Docker resources..."
docker system prune -f

echo "✅ Cleanup complete! Now run:"
echo "   docker-compose up --build"
