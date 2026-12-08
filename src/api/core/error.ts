import { isAxiosError } from 'axios';
import { ZodError } from 'zod';
import type { IApiError } from '@/types/api/error';

const statusCodes: Partial<Record<number, string>> = {
  400: 'VALIDATION',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  422: 'VALIDATION',
};

class ApiError extends Error implements IApiError {
  readonly code: string;
  readonly status?: number;
  readonly details?: unknown;

  constructor(message: string, code: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function normalizeApiError(cause: unknown): IApiError {
  if (cause instanceof ApiError) return cause;
  if (
    typeof cause === 'object' &&
    cause !== null &&
    'name' in cause &&
    cause.name === 'AbortError'
  ) {
    return new ApiError('Request canceled', 'CANCELED');
  }
  if (cause instanceof ZodError) {
    return new ApiError('Invalid API data', 'VALIDATION', undefined, cause.issues);
  }
  if (isAxiosError(cause)) {
    const status = cause.response?.status;
    let code = 'UNKNOWN';
    if (cause.code === 'ERR_CANCELED') code = 'CANCELED';
    else if (cause.code === 'ECONNABORTED' || cause.code === 'ETIMEDOUT') code = 'TIMEOUT';
    else if (!cause.response && (cause.request || cause.code === 'ERR_NETWORK')) code = 'NETWORK';
    else if (status) code = statusCodes[status] ?? (status >= 500 ? 'SERVER' : 'UNKNOWN');
    return new ApiError(cause.message, code, status, cause.response?.data);
  }
  return new ApiError(cause instanceof Error ? cause.message : 'Unexpected error', 'UNKNOWN');
}
