# API integration

Frontend services require the configured backend API. No local sample product datasets or API substitutes are included.
Copy `env.example` to `.env` to configure the API and CDN base URLs:

```env
VITE_API_BASE_URL=https://enebadev.alwiz.tech/api/v1
VITE_IMAGE_BASE_URL=https://eneba-cdn-s3.alwiz.tech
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
