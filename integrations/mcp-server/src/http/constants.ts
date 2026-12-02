const BYTES_PER_KIBIBYTE = 1024,
  MILLISECONDS_PER_MINUTE = 60_000,
  SESSION_IDLE_TIMEOUT_MINUTES = 30,
  SESSION_SWEEP_INTERVAL_MINUTES = 5;

export const MAX_REQUEST_BODY_BYTES = BYTES_PER_KIBIBYTE * BYTES_PER_KIBIBYTE; // 1 MB
export const SESSION_IDLE_TIMEOUT_MS =
  SESSION_IDLE_TIMEOUT_MINUTES * MILLISECONDS_PER_MINUTE;
export const SESSION_SWEEP_INTERVAL_MS =
  SESSION_SWEEP_INTERVAL_MINUTES * MILLISECONDS_PER_MINUTE;
export const MAX_CONCURRENT_HTTP_SESSIONS = 500;
export const MAX_HTTP_SESSIONS_PER_CLIENT = 10;

export const HTTP_REQUEST_TIMEOUT_MS = 30_000;
export const HTTP_HEADERS_TIMEOUT_MS = 15_000;
export const HTTP_KEEP_ALIVE_TIMEOUT_MS = 5_000;

export const MAX_SESSION_ID_LENGTH = 128;
export const SESSION_ID_PATTERN = /^[A-Za-z0-9._:-]+$/;

// Simple in-memory per-IP token-bucket rate limiting. This does not
// replace a real edge/reverse-proxy rate limiter for internet-facing
// deployments, but it stops a single misbehaving client from
// monopolizing the server when no such proxy is in front of it.
export const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
export const RATE_LIMIT_MAX_REQUESTS_PER_WINDOW = 120;

// Additional per-process ceiling across ALL client IPs. The per-IP limit
// is trivially bypassed by spreading requests across many source IPs
// (botnets, NAT, proxy rotation), so this bounds the total request rate
// the process will handle per window regardless of how many distinct
// "clients" are hitting it. Generous enough to not affect legitimate
// use: roughly one request per 30ms sustained.
export const RATE_LIMIT_MAX_GLOBAL_REQUESTS_PER_WINDOW = 2000;
