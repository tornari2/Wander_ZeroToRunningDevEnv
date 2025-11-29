#!/bin/sh
set -e

# Always generate Prisma Client at startup (needed for volume mounts)
echo "Generating Prisma Client..."
npx prisma generate || true

# Run migrations (optional - comment out if you don't want auto-migrations)
# npx prisma migrate deploy || true

# Start the application
exec "$@"

