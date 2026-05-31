/**
 * Generic typed API response envelope.
 * All Route Handlers return one of these shapes.
 */

// Success response
export type ApiSuccess<T> = {
  data: T;
  error: null;
};

// Error response
export type ApiError = {
  data: null;
  error: {
    message: string;
    code?: string;
    field?: string;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// Paginated list response
export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  error: null;
};

// ── Factory helpers (used in Route Handlers) ─────────────────

export function ok<T>(data: T): ApiSuccess<T> {
  return { data, error: null };
}

export function err(message: string, code?: string, field?: string): ApiError {
  return { data: null, error: { message, code, field } };
}

export function paginated<T>(
  data: T[],
  total: number,
  limit: number,
  offset: number
): PaginatedResponse<T> {
  return { data, total, limit, offset, error: null };
}
