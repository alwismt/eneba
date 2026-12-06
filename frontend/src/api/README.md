# API integration boundary

The marketplace uses mock data for most domains. The store catalog uses the backend by default;
set `VITE_USE_BACKEND_STORE=false` to use local mock catalog data instead. Authentication uses the
backend whenever `VITE_API_BASE_URL` is configured, unless `VITE_USE_MOCK_API=true` explicitly
selects mock authentication.

Copy `env.example` to `.env` to use the local API and CDN defaults during development.

## Switching to a backend

1. Define `VITE_API_BASE_URL` and `VITE_IMAGE_BASE_URL`.
2. Set `VITE_USE_MOCK_API=false`.
3. Use the existing backend route paths in `config.ts` for supported domains and replace remaining
   placeholders only after their backend contracts are agreed.
4. Adapt each service response to the frontend models if the backend contract differs.

For the store catalog only, keep the rest of the app in mock mode and set:

```env
VITE_API_BASE_URL=https://enebadev.alwiz.tech/api/v1
VITE_IMAGE_BASE_URL=https://eneba-cdn.alwiz.tech
```

The store catalog uses the existing product, category, platform, and region routes. Its product
list uses the backend's `QUERY` method; no backend route is added by this frontend integration.

Do not expose secrets in `VITE_` variables; Vite embeds them in the browser bundle.

`client.ts` provides GET, QUERY, POST, PUT, PATCH, and DELETE helpers and centralizes JSON
parsing, browser-managed cookies, request cancellation, and errors. Requests include credentials;
authentication does not use browser token storage or bearer headers. QUERY support still depends on
the backend, CORS policy, and intermediary infrastructure accepting that HTTP method.

The domain services are the only layer that should know backend paths or wire formats.

## Request flow

```text
Page → domain hook → domain service → API client → backend
```

- Pages and components do not import services or construct URLs.
- `config.ts` owns all endpoint paths, including nested resource paths.
- `types/apiContracts.ts` contains backend transport contracts.
- `mappers/apiMappers.ts` converts transport contracts to and from frontend models.
- Resource hooks pass `AbortSignal` values through services to `client.ts`.
- Mock branches return the same frontend models as mapped backend branches.
