export interface IApiError extends Error {
  code: string;
  status?: number;
  details?: unknown;
}
