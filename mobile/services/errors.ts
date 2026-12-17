import { API_ERROR_CODES, type ApiErrorCode } from '@app/shared';

export class ApiError extends Error {
  constructor(readonly code: ApiErrorCode) {
    super(code);
    this.name = 'ApiError';
  }
}

export function errorCode(error: unknown): ApiErrorCode {
  return error instanceof ApiError && API_ERROR_CODES.includes(error.code) ? error.code : 'unknown';
}
