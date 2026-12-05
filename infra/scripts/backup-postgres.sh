#!/usr/bin/env bash
set -euo pipefail
STAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p backups
pg_dump "$DATABASE_URL" | gzip > "backups/gci_db_${STAMP}.sql.gz"
echo "Backup saved: backups/gci_db_${STAMP}.sql.gz"
