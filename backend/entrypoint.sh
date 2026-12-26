#!/bin/sh
set -e

echo "--> Chạy migration/setup DB..."
npm run db:up

echo "--> Khởi động ứng dụng..."
exec "$@"