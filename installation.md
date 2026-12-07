# Development installation

This guide starts the frontend and Go API on the host, then runs the Nginx TLS proxy in
`deploy/dev/run_docker.sh`. The proxy forwards traffic to the host on ports `4000` and `4001`.

## Prerequisites

- Docker Engine or Docker Desktop
- Go `1.27.4` or newer (see `backend/go.mod`)
- Node.js `22` and pnpm (see `frontend/.mise.toml`)
- PostgreSQL and `psql`
- Certbot, and DNS for `enebadev.alwiz.tech` pointing to this machine
- Inbound TCP ports `80` and `443`, and UDP port `443`, available to the machine

The dev Nginx config and certificate helper use the hostname `enebadev.alwiz.tech`. If you
use a different hostname, update the hostname in `deploy/dev/ssl_cert.sh`,
`deploy/dev/Dockerfile`, and `deploy/dev/conf/nginx.conf` as well as the frontend API URL.

## 1. Initialize PostgreSQL

Start PostgreSQL, then create the development database and roles from the project root:

```bash
PGHOST=localhost PGPORT=5432 PGUSER=postgres PGDATABASE=postgres ./backend/db_init.sh
```

`backend/db_init.sh` creates the `eneba` database and its owner, read-write, and read-only
roles. `database/migrations/init.sql` currently assigns a development password in SQL; change
that value before using this setup outside a private development machine.

Apply the numbered schema SQL files from `database/migrations/` to the `eneba` database in
version order. For example:

```bash
psql -h localhost -U eneba_owner -d eneba -v ON_ERROR_STOP=1 \
  -f database/migrations/V1_1__create_category_table.sql
```

There is no migration runner in the repository yet, so apply each migration file individually.
The seed migrations are optional for a blank catalog.

## 2. Create the development TLS certificate

The certificate helper uses Certbot standalone mode. The hostname must resolve to this machine,
and port `80` must be reachable from the internet while Certbot completes its challenge. Stop
any service currently using port `80` first. From the project root, run:

```bash
sudo ./deploy/dev/ssl_cert.sh new
```

Certbot writes the certificate under `deploy/dev/cert/live/enebadev.alwiz.tech/`. The Docker
image expects `cert.pem`, `privkey.pem`, and `fullchain.pem` in that directory. The `cert/`
directory is ignored by Git; do not commit the private key.

To renew later, run `sudo ./deploy/dev/ssl_cert.sh renew`, then rerun the Docker script to rebuild
the image with the renewed certificate:

```bash
./deploy/dev/run_docker.sh
```

## 3. Configure and run the API

Create the API environment file beside the binary. The API loads `<binary-name>.env` from the
binary's directory:

```bash
mkdir -p backend/bin
cp backend/cmd/eneba-api/env/.env-example backend/bin/eneba-api.env
```

Edit `backend/bin/eneba-api.env`. Set the database name, host, and read-write/read-only
credentials to match the database setup. For local PostgreSQL, the host is usually `localhost`.
Set the Stripe server key and webhook signing secret to enable Stripe payments and webhooks.
Set `API_DIGITAL_KEY_ENCRYPTION_SECRET` to a Base64-encoded 32-byte key; one can be generated
with `openssl rand -base64 32`.

Build and run the API from the project root:

```bash
(cd backend && go build -o bin/eneba-api ./cmd/eneba-api)
./backend/bin/eneba-api
```

The API listens on port `4001`.

## 4. Configure and run the frontend

Create the Vite environment file:

```bash
cp frontend/.env.example frontend/.env
```

For the dev proxy setup, keep `VITE_API_BASE_URL` set to
`https://enebadev.alwiz.tech/api/v1`. The image CDN base URL and Stripe publishable key are
also configured in this file. Vite embeds `VITE_` values into the browser bundle, so do not put
server secrets there.

Install dependencies and start Vite:

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm dev --host 0.0.0.0 --port 4000
```

Vite listens on port `4000` for the Nginx container to reach.

## 5. Start the HTTPS proxy

With PostgreSQL, the API, and Vite running, return to the project root and run:

```bash
./deploy/dev/run_docker.sh
```

The script builds the dev Nginx image, replaces the existing `eneba` container, and publishes
ports `80` and `443` (including HTTP/3 on UDP `443`). Open
`https://enebadev.alwiz.tech`. The Docker host must resolve `host.docker.internal` to the host;
the script adds the Docker `host-gateway` mapping for this.

Stop the proxy with:

```bash
docker stop eneba
```

## Development setup notes

- The dev Docker image is an Nginx reverse proxy; it does not start PostgreSQL, the API, or Vite.
- Database creation and schema migrations are separate steps. There is no root-level Compose
  file or migration runner currently.
- `deploy/dev/cert/` is intentionally local and ignored by Git. Each machine needs its own
  certificate files before building the dev image.
- This guide uses the dev Nginx configuration and should not be treated as production
  deployment instructions.
