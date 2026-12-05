Eneba React + Vite + Tailwind CSS project.

## Development Server

A Vite development server is **already running** on `$PORT` (3000).

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This is the canonical project structure. Start with the task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

```text
.
├── AGENTS.md
├── index.html
├── package.json
├── public/
│   └── favicon.png
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── routes.tsx
│   ├── api/
│   │   ├── README.md
│   │   ├── authToken.ts
│   │   ├── client.ts
│   │   ├── config.ts
│   │   └── errors.ts
│   ├── assets/
│   │   └── images/
│   ├── components/
│   │   ├── common/
│   │   ├── footer/
│   │   ├── header/
│   │   ├── menu/
│   │   ├── navigation/
│   │   ├── product/
│   │   ├── search/
│   │   └── sections/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── mappers/
│   ├── pages/
│   │   ├── Auth/
│   │   ├── Cart/
│   │   ├── Checkout/
│   │   ├── Home/
│   │   ├── OrderConfirmation/
│   │   ├── Product/
│   │   └── Store/
│   ├── services/
│   ├── styles/
│   ├── types/
│   └── utils/
├── tsconfig.json
└── vite.config.ts
```

### Application entry and routing

- `src/main.tsx` - React entrypoint. It imports `src/styles/app.css` and mounts `src/App.tsx` into `#root`.
- `src/App.tsx` - Top-level application component. It renders React Router's `RouterProvider`.
- `src/routes.tsx` - Central route registry. Add new page routes here and import their page components.
- `index.html` - Vite HTML shell containing the `#root` mount element.

### Components

- `src/components/common/` - Small reusable primitives:
  - `AsyncState.tsx` provides shared loading, error, empty-state, and retry UI.
  - `Icon.tsx` contains the app's inline SVG icon system and the `IconName` type. Reuse or extend it instead of adding isolated icon libraries.
  - `Logo.tsx` contains the reusable linked Eneba logo.
- `src/components/header/Header.tsx` - Shared desktop/mobile header, account/cart actions, category navigation, and search trigger.
- `src/components/footer/Footer.tsx` - Shared responsive footer.
- `src/components/menu/HamburgerMenu.tsx` - Left marketplace drawer and its category submenu behavior.
- `src/components/navigation/CategoryNavigation.tsx` - Home-page category shortcuts.
- `src/components/product/` - Shared product listing UI. `ProductCard.tsx` renders one product and `ProductSection.tsx` renders titled product groups.
- `src/components/search/SearchBox.tsx` - Desktop and mobile search field, backdrop, trending searches, and live product suggestions.
- `src/components/sections/` - Reusable home/marketplace sections:
  - `Benefits.tsx` - marketplace benefit row
  - `HeroBanner.tsx` - responsive promotional hero
  - `PopularGiftCards.tsx` - gift-card promotional section

### Pages and layouts

- `src/pages/Home/HomePage.tsx` - Marketplace landing page.
- `src/pages/Store/StorePage.tsx` - Product catalog, filters, sort controls, and category-query destination.
- `src/pages/Product/ProductDetailsPage.tsx` - Dynamic product detail page.
- `src/pages/Cart/CartPage.tsx` - Cart selection, quantity, totals, and checkout entry.
- `src/pages/Checkout/CheckoutPage.tsx` - Payment form and payment-processing transition.
- `src/pages/OrderConfirmation/OrderConfirmationPage.tsx` - Completed-order summary, digital keys, copy, and download actions.
- `src/pages/Auth/` - Authentication flow pages and shared auth-only UI:
  - `AuthLayout.tsx`, `AuthField.tsx`, `AuthBackLink.tsx`, and `AuthIllustration.tsx` are shared by the auth pages.
  - Page files implement login, registration, forgot/reset password, check-email, and email-verification states.
- `src/layouts/MainLayout.tsx` - Standard page shell that composes Header, page content, Footer, and HamburgerMenu.
- `src/layouts/MobileLayout.tsx` - Lightweight wrapper used for responsive composition.
- `src/hooks/useApiResource.ts` - Shared asynchronous resource state with loading, error, retry, and optional initial mock data.
- `src/hooks/useApiAction.ts` - Shared state for API-backed form submissions and mutations.
- `src/hooks/useHomeData.ts`, `useCatalog.ts`, `useSearch.ts`, `useCart.ts`, `useOrder.ts`, `useAuthentication.ts`, and `useCheckout.ts` - Domain hooks used by pages and components. Keep request orchestration in these hooks rather than in UI components.
- `src/hooks/useBodyScrollLock.ts` - Locks document scrolling while an overlay menu is open.

### Data, assets, types, utilities, and styles

- `src/data/marketplace.ts` - Base static marketplace products, categories, benefits, and footer content.
- `src/data/mockApi.ts` - Central mock API repository for home, catalog, product details, search, cart, checkout, user, and order data. Keep mock domain fixtures here instead of in pages.
- `src/types/api.ts` - Shared API response, error, pagination, and request option interfaces.
- `src/types/apiContracts.ts` - Backend request and response DTOs. Do not use these transport types as component props or page models.
- `src/types/auth.ts`, `cart.ts`, `catalog.ts`, `checkout.ts`, `home.ts`, `marketplace.ts`, and `order.ts` - Domain request, response, and data-model interfaces. Keep API/domain types separate from UI components.
- `src/mappers/apiMappers.ts` - Converts backend DTOs to frontend models and frontend service inputs to request DTOs.
- `src/utils/productRoutes.ts` - Converts product data/titles into product-detail URLs. Use `getProductPath` for product links.
- `src/assets/images/` - Product artwork, hero/promotional images, category artwork, and retained visual references.
- `src/styles/app.css` - Global Tailwind import, design tokens, all shared component/page styles, responsive rules, and animations. This is the active CSS entrypoint.

### Root configuration

- `package.json` - Dependencies and the `dev`, `build`, `preview`, and `format` scripts.
- `vite.config.ts` - Vite configuration for React, Tailwind CSS v4 and the `@` alias for `src`.
- `tsconfig.json` - TypeScript compiler configuration.
- `.mise.toml` - Node.js and pnpm toolchain versions.

## API architecture

The frontend is prepared for REST integration but runs entirely against local mock data by default. The dependency direction is:

```text
pages/components → domain hooks → domain services → mock repository or HTTP client
```

### API core

- `src/api/config.ts` centralizes `API_BASE_URL`, mock-mode selection, endpoint placeholders, resource paths, and query serialization.
- `src/api/client.ts` is the only direct `fetch` wrapper. It provides GET, QUERY, POST, PUT, PATCH, and DELETE helpers, JSON handling (including empty responses), authorization headers, cancellation, and normalized API errors.
- `src/api/authToken.ts` owns browser authentication-token storage.
- `src/api/errors.ts` defines `ApiError` and user-facing error normalization.
- `src/api/README.md` documents the backend-switch procedure.

### Services

`src/services/` contains one boundary per backend domain:

- `home.service.ts`
- `products.service.ts`
- `categories.service.ts`
- `search.service.ts`
- `authentication.service.ts`
- `cart.service.ts`
- `checkout.service.ts`
- `orders.service.ts`
- `userProfiles.service.ts`

Pages and components must not call `fetch`, construct API URLs, or know backend wire formats. Add or change network behavior in the relevant service, then expose it through a domain hook when UI state is involved.

Services accept optional `ServiceOptions` and must forward its `AbortSignal` to `apiClient`. Real API branches use DTOs from `src/types/apiContracts.ts` and map them to frontend models before returning. Mock and real branches must expose the same service return type.

### Mock and real modes

- Mock mode is the default and must continue to support the full preview without a backend.
- `VITE_API_BASE_URL` configures the future backend base URL.
- `VITE_USE_MOCK_API=false` opts into the dormant HTTP path after endpoint and response contracts are agreed.
- Endpoint values in `src/api/config.ts` are placeholders, not live backend URLs.
- When a real backend contract differs from frontend models, adapt responses inside services rather than leaking wire-format types into pages.
- Never put private secrets in `VITE_` variables because Vite embeds them in the browser bundle.
- Preserve mock data when adding real integration so local development and fallback states remain available.

### Page data ownership

- Home content comes from `useHomeData`.
- Store products, filters, sort, pagination, category queries, and search queries flow through `useProducts`.
- Product details, seller offers, gallery, and related products come from `useProduct`.
- Search suggestions and trending terms come from `useSearch`.
- Cart state and optimistic cart mutations use `useCart` and `useCartActions`.
- Authentication and checkout pages use `useAuthentication` and `useCheckout`; those domain hooks compose `useApiAction` with their services.
- Order details and digital keys come from `useOrder`.
- Use `AsyncState` for resource loading, error, empty, and retry states.

## Routes

Routes are defined in `src/routes.tsx`.

| Path                     | Page                    | Purpose                                                                    |
| ------------------------ | ----------------------- | -------------------------------------------------------------------------- |
| `/`                      | `HomePage`              | Marketplace home page                                                      |
| `/store`                 | `StorePage`             | Product catalog and filtering                                              |
| `/store?category=<slug>` | `StorePage`             | Category-menu destination; the category slug is stored in the query string |
| `/product/:productSlug`  | `ProductDetailsPage`    | Dynamic product detail page                                                |
| `/cart`                  | `CartPage`              | Shopping cart                                                              |
| `/checkout`              | `CheckoutPage`          | Payment step                                                               |
| `/order-confirmation`    | `OrderConfirmationPage` | Completed-order details and digital keys                                   |
| `/login`                 | `LoginPage`             | Sign-in screen                                                             |
| `/register`              | `RegisterPage`          | Account registration                                                       |
| `/forgot-password`       | `ForgotPasswordPage`    | Password recovery request                                                  |
| `/check-email`           | `CheckEmailPage`        | Recovery email sent state                                                  |
| `/reset-password`        | `ResetPasswordPage`     | New-password form                                                          |
| `/verify-email`          | `EmailVerificationPage` | Email verification state                                                   |

Routing conventions:

- Use `Link` for normal in-app links and `useNavigate` for action-driven navigation.
- Product links should use `getProductPath` from `src/utils/productRoutes.ts`.
- Category drawer destinations use `/store?category=<slug>`.
- Add every new route to `src/routes.tsx`; keep page implementations under the matching `src/pages/` feature folder.

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/styles/app.css` imports Tailwind with `@import "tailwindcss";`. Use existing class patterns in JSX and put global CSS or Tailwind v4 theme customization in `src/styles/app.css`. This project does not need a Tailwind config file or PostCSS config.

`src/main.tsx` imports `src/styles/app.css`, so global font wiring belongs in that file. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

Tailwind emits utility classes in `@layer utilities`, and CSS outside any cascade layer overrides every layer regardless of specificity. Put global element styles, such as resets and defaults for `body`, headings, `button`, or `input`, inside `@layer base { ... }` so utility classes on those elements still apply. Tailwind's Preflight already applies `box-sizing: border-box`, removes default margins, and sets `font: inherit` on form controls, so do not repeat those rules.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
