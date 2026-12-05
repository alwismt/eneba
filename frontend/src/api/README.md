# API integration boundary

The marketplace runs in mock mode by default. UI code consumes domain hooks, hooks consume
services, and services choose between `src/data/mockApi.ts` and the dormant HTTP client.

## Switching to a backend

1. Define `VITE_API_BASE_URL`.
2. Set `VITE_USE_MOCK_API=false`.
3. Replace the placeholder paths in `config.ts` with the backend's agreed paths.
4. Adapt each service response to the frontend models if the backend contract differs.

Do not expose secrets in `VITE_` variables; Vite embeds them in the browser bundle.

`client.ts` provides GET, QUERY, POST, PUT, PATCH, and DELETE helpers and centralizes JSON
parsing, authorization headers, request cancellation, and errors. QUERY support still depends on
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
