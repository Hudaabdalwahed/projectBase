const apiUrl = import.meta.env.VITE_API_URL?.trim();
const url = new URL(apiUrl || '/', 'http://localhost');

if (url.protocol !== 'http:' && url.protocol !== 'https:') {
  throw new Error('VITE_API_URL must use HTTP or HTTPS');
}

export const env = { apiUrl };
