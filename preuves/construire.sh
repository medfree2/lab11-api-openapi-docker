#!/usr/bin/env bash
# Compilation unique de Java sur le runner, puis construction du JRE et des autres API.
set -euo pipefail
success=0
for attempt in 1 2 3; do
  if mvn -U -B -f spring-api/pom.xml package -DskipTests; then success=1; break; fi
  sleep $((attempt * 20))
done
[[ "$success" == 1 ]]
sed -i '/^target$/d' spring-api/.dockerignore
cp preuves/Dockerfile.spring-runtime spring-api/Dockerfile.capture
docker build -f spring-api/Dockerfile.capture -t backend-lab/spring:local spring-api
docker compose build express-api laravel-api laravel-php
docker compose up -d --no-build --wait --wait-timeout 300
