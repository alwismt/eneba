export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiErrorBody {
  message?: string;
  code?: string;
  details?: unknown;
}

export interface RequestOptions<TBody = unknown> {
  body?: TBody;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export interface ServiceOptions {
  signal?: AbortSignal;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
