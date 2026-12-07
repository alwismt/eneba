# Eneba Marketplace

A digital marketplace application with a React and TypeScript frontend, a Go API, and a
PostgreSQL database.

## Project layout

- `frontend/` — Vite frontend and API client
- `backend/` — Go HTTP API and service/repository layers
- `database/migrations/` — database initialization and SQL migrations
- `deploy/dev/` — development Nginx proxy and TLS certificate scripts
- `deploy/prod/` — production Nginx image configuration

## Run the development application

The development Nginx container provides HTTPS and proxies to the frontend on port `4000`
and the API on port `4001`. PostgreSQL, the frontend, and the API run separately on the host.
The dev TLS certificate is not stored in the repository; generate it before building the
proxy image.

Follow [installation.md](installation.md) for prerequisites, database setup, environment
configuration, certificate creation, and startup commands.

## Configuration and security

Use the frontend and backend example environment files as templates. Keep populated
environment files, database credentials, Stripe secrets, and TLS private keys out of Git.
The dev Nginx configuration is for local development and is not a production deployment
configuration.

## License

See [LICENSE](LICENSE).
