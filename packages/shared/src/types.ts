import { z } from 'zod';

// Share policy types
export interface SharePolicy {
  expiresAt?: Date;
  burnAfterRead: boolean;
  maxReads?: number;
  passwordProtected: boolean;
}

// Share metadata
export interface ShareMetadata {
  shareId: string;
  createdAt: Date;
  expiresAt?: Date;
  sizeBytes: number;
  chunkCount: number;
  readCount: number;
  revokedAt?: Date;
  policy: SharePolicy;
}

// Chunk information
export interface ChunkInfo {
  shareId: string;
  index: number;
  size: number;
  etag: string;
}

// URL fragment payload (encrypted key data)
export interface UrlFragment {
  v: number; // version
  alg: string; // algorithm
  k: string; // encrypted key
  salt?: string; // for password protection
  shareId: string;
  policy: SharePolicy;
}

// API response types
export interface CreateShareResponse {
  shareId: string;
  policy: SharePolicy;
  presignedUrls: PresignedUrl[];
}

export interface PresignedUrl {
  index: number;
  url: string;
  expiresAt: Date;
}

export interface ShareMetaResponse {
  expiresAt?: Date;
  chunkCount: number;
  sizeBytes: number;
  policy: SharePolicy;
}

// Error types
export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail: string;
  traceId?: string;
}

// Crypto types
export interface CryptoConfig {
  algorithm: 'AES-GCM' | 'XChaCha20-Poly1305';
  keySize: number;
  chunkSize: number;
  nonceSize: number;
}

export interface EncryptedChunk {
  ciphertext: Uint8Array;
  tag: Uint8Array;
  nonce: Uint8Array;
  index: number;
}

// WebRTC types
export interface PeerConnection {
  peerId: string;
  connection: RTCPeerConnection;
  dataChannel?: RTCDataChannel;
}

// PWA types
export interface PWAConfig {
  name: string;
  shortName: string;
  description: string;
  themeColor: string;
  backgroundColor: string;
  display: 'standalone' | 'fullscreen' | 'minimal-ui' | 'browser';
}

// Zod schemas for runtime validation
export const SharePolicySchema = z.object({
  expiresAt: z.date().optional(),
  burnAfterRead: z.boolean(),
  maxReads: z.number().positive().optional(),
  passwordProtected: z.boolean(),
});

export const UrlFragmentSchema = z.object({
  v: z.number(),
  alg: z.string(),
  k: z.string(),
  salt: z.string().optional(),
  shareId: z.string(),
  policy: SharePolicySchema,
});

export const CreateShareRequestSchema = z.object({
  policy: SharePolicySchema,
  sizeBytes: z.number().positive(),
  chunkCount: z.number().positive(),
});

export const ShareMetaResponseSchema = z.object({
  expiresAt: z.date().optional(),
  chunkCount: z.number(),
  sizeBytes: z.number(),
  policy: SharePolicySchema,
});

// Type guards
export const isSharePolicy = (obj: unknown): obj is SharePolicy => {
  return SharePolicySchema.safeParse(obj).success;
};

export const isUrlFragment = (obj: unknown): obj is UrlFragment => {
  return UrlFragmentSchema.safeParse(obj).success;
};
