export const BASE_URL =
  typeof window !== 'undefined' && window.location.port === '3001'
    ? window.location.origin
    : 'http://localhost:3001';
