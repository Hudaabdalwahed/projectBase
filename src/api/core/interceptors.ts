import { apiClient } from './axios';
import { normalizeApiError } from './error';

apiClient.interceptors.response.use(undefined, (cause: unknown) => {
  throw normalizeApiError(cause);
});
