#!/bin/bash
# ===================================
# DATABASE BACKUP SCRIPT
# ===================================
# Usage: ./scripts/backup-db.sh

set -e

BACKUP_DIR="./backups/postgres"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Get container name and credentials
CONTAINER="fluxai-postgres"
DB_USER="${POSTGRES_USER:-fluxai}"
DB_NAME="${POSTGRES_DB:-fluxai_unified}"

echo "🔄 Starting database backup..."
echo "📁 Backup file: $BACKUP_FILE"

# Create backup
docker exec $CONTAINER pg_dump -U $DB_USER $DB_NAME > "$BACKUP_FILE"

# Compress backup
gzip "$BACKUP_FILE"

echo "✅ Backup completed: ${BACKUP_FILE}.gz"

# Remove backups older than 7 days
find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +7 -delete

echo "🧹 Old backups cleaned up"
