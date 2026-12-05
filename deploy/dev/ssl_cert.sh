#!/usr/bin/env bash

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

