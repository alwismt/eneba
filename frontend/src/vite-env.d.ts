/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_IMAGE_BASE_URL?: string;
  readonly VITE_USE_BACKEND_STORE?: string;
  readonly VITE_USE_MOCK_API?: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY?: string;
}
