import { z } from 'zod';

// Re-export schemas from types for convenience
export * from './types';

// Additional schemas for API validation
export const IdempotencyKeySchema = z.string().min(1).max(255);

export const ShareIdSchema = z.string().regex(/^[a-zA-Z0-9_-]{32,64}$/);

export const FileSizeSchema = z.number().positive().max(10 * 1024 * 1024 * 1024); // 10GB max

export const ChunkIndexSchema = z.number().int().min(0);

export const PresignedUrlSchema = z.object({
  index: ChunkIndexSchema,
  url: z.string().url(),
  expiresAt: z.date(),
});

export const CreateShareRequestSchema = z.object({
  policy: z.object({
    expiresAt: z.date().optional(),
    burnAfterRead: z.boolean(),
    maxReads: z.number().positive().optional(),
    passwordProtected: z.boolean(),
  }),
  sizeBytes: FileSizeSchema,
  chunkCount: z.number().int().positive(),
});

export const CreateShareResponseSchema = z.object({
  shareId: ShareIdSchema,
  policy: z.object({
    expiresAt: z.date().optional(),
    burnAfterRead: z.boolean(),
    maxReads: z.number().positive().optional(),
    passwordProtected: z.boolean(),
  }),
  presignedUrls: z.array(PresignedUrlSchema),
});

export const FinalizeShareRequestSchema = z.object({
  chunkCount: z.number().int().positive(),
  sizeBytes: FileSizeSchema,
});

export const RevokeShareResponseSchema = z.object({
  ok: z.boolean(),
});

export const HealthResponseSchema = z.object({
  status: z.enum(['healthy', 'degraded', 'unhealthy']),
  timestamp: z.date(),
  version: z.string(),
  uptime: z.number(),
});

export const MetricsResponseSchema = z.object({
  sharesCreated: z.number(),
  sharesAccessed: z.number(),
  totalBytesTransferred: z.number(),
  activeConnections: z.number(),
});

// Error response schema
export const ErrorResponseSchema = z.object({
  type: z.string().url(),
  title: z.string(),
  status: z.number(),
  detail: z.string(),
  traceId: z.string().optional(),
});

// WebRTC signaling schemas
export const SignalingOfferSchema = z.object({
  type: z.literal('offer'),
  shareId: ShareIdSchema,
  sdp: z.string(),
});

export const SignalingAnswerSchema = z.object({
  type: z.literal('answer'),
  shareId: ShareIdSchema,
  sdp: z.string(),
});

export const SignalingIceCandidateSchema = z.object({
  type: z.literal('ice-candidate'),
  shareId: ShareIdSchema,
  candidate: z.string(),
});

export const SignalingMessageSchema = z.union([
  SignalingOfferSchema,
  SignalingAnswerSchema,
  SignalingIceCandidateSchema,
]);

// Password protection schemas
export const PasswordDerivationSchema = z.object({
  password: z.string().min(1),
  salt: z.string().length(32), // base64 encoded 256-bit salt
  iterations: z.number().int().min(1000).max(100000),
  memory: z.number().int().min(1024).max(65536), // KB
  parallelism: z.number().int().min(1).max(8),
});

// Rate limiting schemas
export const RateLimitHeadersSchema = z.object({
  'X-RateLimit-Limit': z.string(),
  'X-RateLimit-Remaining': z.string(),
  'X-RateLimit-Reset': z.string(),
});

// Utility functions for schema validation
export const validateShareId = (shareId: string): boolean => {
  return ShareIdSchema.safeParse(shareId).success;
};

export const validateFileSize = (size: number): boolean => {
  return FileSizeSchema.safeParse(size).success;
};

export const validateUrlFragment = (fragment: unknown) => {
  return z.object({
    v: z.number(),
    alg: z.string(),
    k: z.string(),
    salt: z.string().optional(),
    shareId: ShareIdSchema,
    policy: z.object({
      expiresAt: z.date().optional(),
      burnAfterRead: z.boolean(),
      maxReads: z.number().positive().optional(),
      passwordProtected: z.boolean(),
    }),
  }).safeParse(fragment);
};
