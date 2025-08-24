// Crypto constants
export const CRYPTO_CONFIG = {
  DEFAULT_ALGORITHM: 'AES-GCM' as const,
  KEY_SIZE: 256,
  CHUNK_SIZE: 4 * 1024 * 1024, // 4MB chunks
  NONCE_SIZE: 12, // 96 bits for AES-GCM
  TAG_SIZE: 16, // 128 bits for AES-GCM
  SALT_SIZE: 32, // 256 bits for Argon2id
  HKDF_INFO_PREFIX: 'whisperdrop-chunk:',
} as const;

// API constants
export const API_CONFIG = {
  VERSION: 'v1',
  BASE_PATH: '/api/v1',
  MAX_FILE_SIZE: 10 * 1024 * 1024 * 1024, // 10GB
  MAX_CHUNK_SIZE: 100 * 1024 * 1024, // 100MB per chunk
  PRESIGNED_URL_EXPIRY: 15 * 60, // 15 minutes
  RATE_LIMIT_WINDOW: 60, // 1 minute
  RATE_LIMIT_MAX_REQUESTS: 100,
} as const;

// URL fragment constants
export const URL_FRAGMENT_CONFIG = {
  VERSION: 1,
  ALGORITHM: 'AES-GCM',
  ENCODING: 'base58url',
} as const;

// PWA constants
export const PWA_CONFIG = {
  NAME: 'WhisperDrop',
  SHORT_NAME: 'WhisperDrop',
  DESCRIPTION: 'Secure, end-to-end encrypted file sharing',
  THEME_COLOR: '#1a1a1a',
  BACKGROUND_COLOR: '#ffffff',
  DISPLAY: 'standalone' as const,
  ICON_SIZES: [192, 512],
} as const;

// WebRTC constants
export const WEBRTC_CONFIG = {
  ICE_SERVERS: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
  DATA_CHANNEL_CONFIG: {
    ordered: true,
    maxRetransmits: 3,
  },
  SIGNALING_TIMEOUT: 30000, // 30 seconds
} as const;

// Error types
export const ERROR_TYPES = {
  RATE_LIMITED: 'https://whisperdrop.dev/errors/rate-limited',
  INVALID_REQUEST: 'https://whisperdrop.dev/errors/invalid-request',
  NOT_FOUND: 'https://whisperdrop.dev/errors/not-found',
  UNAUTHORIZED: 'https://whisperdrop.dev/errors/unauthorized',
  FORBIDDEN: 'https://whisperdrop.dev/errors/forbidden',
  INTERNAL_ERROR: 'https://whisperdrop.dev/errors/internal-error',
  SHARE_EXPIRED: 'https://whisperdrop.dev/errors/share-expired',
  SHARE_REVOKED: 'https://whisperdrop.dev/errors/share-revoked',
  SHARE_BURNED: 'https://whisperdrop.dev/errors/share-burned',
} as const;

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Content types
export const CONTENT_TYPES = {
  JSON: 'application/json',
  OCTET_STREAM: 'application/octet-stream',
  PROBLEM_JSON: 'application/problem+json',
} as const;

// Headers
export const HEADERS = {
  IDEMPOTENCY_KEY: 'Idempotency-Key',
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  USER_AGENT: 'User-Agent',
  X_TRACE_ID: 'X-Trace-Id',
} as const;
