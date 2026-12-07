#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

ACTION="${1:-}"

COMMON_ARGS=(
  --config-dir ./cert
  --work-dir ./cert/work
  --logs-dir ./cert/logs
)

case "$ACTION" in
  new)
    certbot certonly \
      --standalone \
      -d enebadev.alwiz.tech \
      "${COMMON_ARGS[@]}"
    ;;

  renew)
    certbot renew "${COMMON_ARGS[@]}"
    ;;

  *)
    echo "Usage: $0 {new|renew}"
    exit 1
    ;;
esac

