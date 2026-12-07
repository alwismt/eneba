#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

CONTAINER=eneba
IMAGETAG=eneba:$CONTAINER

docker build -t "$IMAGETAG" .

docker rm -f "$CONTAINER" >/dev/null 2>&1 || true

docker run -d --name "$CONTAINER" \
  --add-host=host.docker.internal:host-gateway \
  -p 80:80 -p 443:443 -p 443:443/udp \
  --net=bridge -i "$IMAGETAG"
