#!/bin/sh
set -e
npx prisma generate
npx prisma migrate deploy || npx prisma db push
node prisma/seed.js || true
node src/index.js
