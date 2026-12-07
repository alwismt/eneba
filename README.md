# Eneba Marketplace

A digital marketplace application with a React and TypeScript frontend, a Go API, and a
PostgreSQL database.

## Live Demo

Visit the application at [https://eneba.alwiz.tech/](https://eneba.alwiz.tech/).

## Architecture

The application is split into a browser frontend, a Go backend, and PostgreSQL:

- **Frontend (`frontend/`)** — React and TypeScript pages and components, built with Vite.
  TanStack Query fetches and caches backend data; Zustand holds client-side authentication and
  other shared UI state.
- **Backend (`backend/`)** — Go HTTP API. Chi routes requests to controllers, controllers
  validate requests and call services, and services apply application rules through repository
  interfaces.
- **Database (`database/`)** — PostgreSQL tables and SQL files used to initialize the database
  and apply schema changes. The backend accesses PostgreSQL through its repository layer.
- **Deployment (`deploy/`)** — Nginx configuration and Dockerfiles. The development Nginx
  container provides HTTPS and proxies browser traffic to the frontend and API processes.

### How requests flow

```text
Browser page/component
  → frontend hook
  → frontend service and API client
  → Go route and controller
  → application service
  → repository
  → PostgreSQL
```

The frontend API client uses `VITE_API_BASE_URL` to build API requests. The Go API serves its
routes under `/api/v1`. Frontend services translate between backend JSON and frontend models;
authentication requests use browser-managed cookies.

### Main application flow

1. The frontend loads product, category, platform, and region data from the Go API.
2. A signed-in customer can add an offer to the cart or start a Buy Now order for one offer.
3. During checkout, the backend validates the order, calculates its price from the offer data,
   and reserves the required digital keys in a database transaction.
4. The frontend uses Stripe Elements to confirm payment with a Stripe PaymentIntent created by
   the backend. Stripe webhook events update the payment and order status.
5. After successful payment, the customer can view the order confirmation and digital items.

### Test Payments

During checkout, use Stripe test card details to simulate payments. Refer to the official Stripe
documentation for available test cards:

[Stripe test cards](https://docs.stripe.com/testing?testing-method=card-numbers#cards)

This is a test environment. Do not use real card details.

## Project layout

- `frontend/` — Vite frontend, routes, shared components, API hooks, services, and mappers
- `backend/` — Go API, organized into routers, controllers, services, repositories, and models
- `database/migrations/` — database initialization and SQL migrations
- `deploy/dev/` — development Nginx proxy and TLS certificate scripts
- `deploy/prod/` — production Nginx image configuration

## Development setup

The development Nginx container provides HTTPS and proxies to the frontend on port `4000` and
the API on port `4001`. PostgreSQL, the frontend, and the API run separately on the host. The
dev TLS certificate is not stored in the repository; generate it before building the proxy
image.

See [installation.md](installation.md) for prerequisites, database setup, environment
configuration, certificate creation, and startup steps.

## Configuration and security

Use the frontend and backend example environment files as templates. Keep populated environment
files, database credentials, Stripe secrets, and TLS private keys out of Git. The development
Nginx configuration is for local development and is not a production deployment configuration.

## License

See [LICENSE](LICENSE).
