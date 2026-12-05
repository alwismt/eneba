import { API_BASE_URL } from "./config";
import { authToken } from "./authToken";
import { ApiError } from "./errors";
import type { ApiErrorBody, RequestOptions } from "../types/api";

async function request<TResponse, TBody = unknown>(
  method: string,
  path: string,
  options: RequestOptions<TBody> = {},
): Promise<TResponse> {
  if (!API_BASE_URL) {
    throw new ApiError("API_BASE_URL is not configured.", 0);
  }

  const token = authToken.get();
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL.replace(/\/+$/, "")}${path}`, {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  const payload = await readResponseBody(response);

  if (!response.ok) {
    const errorBody = payload as ApiErrorBody | undefined;
    throw new ApiError(
      errorBody?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      errorBody,
    );
  }

  return payload as TResponse;
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined;

  const text = await response.text();
  if (!text.trim()) return undefined;

  const contentType = response.headers.get("content-type");
  return contentType?.includes("application/json") ? JSON.parse(text) : text;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, options),
  query: <T, B = unknown>(path: string, body?: B, options?: RequestOptions<B>) =>
    request<T, B>("QUERY", path, { ...options, body }),
  post: <T, B = unknown>(path: string, body?: B, options?: RequestOptions<B>) =>
    request<T, B>("POST", path, { ...options, body }),
  put: <T, B = unknown>(path: string, body?: B, options?: RequestOptions<B>) =>
    request<T, B>("PUT", path, { ...options, body }),
  patch: <T, B = unknown>(path: string, body?: B, options?: RequestOptions<B>) =>
    request<T, B>("PATCH", path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
};
