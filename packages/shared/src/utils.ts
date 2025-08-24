import { ShareIdSchema, validateShareId } from './schemas';

/**
 * Generate a cryptographically secure random share ID
 */
export function generateShareId(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a cryptographically secure random salt for password derivation
 */
export function generateSalt(): Uint8Array {
  const salt = new Uint8Array(32); // 256 bits
  crypto.getRandomValues(salt);
  return salt;
}

/**
 * Convert Uint8Array to base64 string
 */
export function arrayToBase64(array: Uint8Array): string {
  return btoa(String.fromCharCode(...array));
}

/**
 * Convert base64 string to Uint8Array
 */
export function base64ToArray(base64: string): Uint8Array {
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return array;
}

/**
 * Convert Uint8Array to base58url string (URL-safe base58)
 */
export function arrayToBase58Url(array: Uint8Array): string {
  // Simple base58url implementation - in production, use a proper library
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let num = BigInt('0x' + Array.from(array, byte => byte.toString(16).padStart(2, '0')).join(''));
  let str = '';
  
  while (num > 0) {
    str = alphabet[Number(num % BigInt(58))] + str;
    num = num / BigInt(58);
  }
  
  // Add leading zeros
  for (let i = 0; i < array.length && array[i] === 0; i++) {
    str = '1' + str;
  }
  
  return str;
}

/**
 * Convert base58url string to Uint8Array
 */
export function base58UrlToArray(str: string): Uint8Array {
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let num = BigInt(0);
  
  for (let i = 0; i < str.length; i++) {
    num = num * BigInt(58) + BigInt(alphabet.indexOf(str[i]));
  }
  
  const hex = num.toString(16);
  const array = new Uint8Array(Math.ceil(hex.length / 2));
  
  for (let i = 0; i < array.length; i++) {
    const start = Math.max(0, hex.length - (array.length - i) * 2);
    const end = start + 2;
    array[i] = parseInt(hex.slice(start, end), 16);
  }
  
  return array;
}

/**
 * Calculate chunk count for a given file size
 */
export function calculateChunkCount(fileSize: number, chunkSize: number): number {
  return Math.ceil(fileSize / chunkSize);
}

/**
 * Generate chunk indices for a given file size
 */
export function generateChunkIndices(fileSize: number, chunkSize: number): number[] {
  const count = calculateChunkCount(fileSize, chunkSize);
  return Array.from({ length: count }, (_, i) => i);
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

/**
 * Format time duration in human readable format
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  } else if (seconds < 3600) {
    return `${Math.round(seconds / 60)}m`;
  } else {
    return `${Math.round(seconds / 3600)}h`;
  }
}

/**
 * Generate a trace ID for request tracking
 */
export function generateTraceId(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash an IP address with a pepper for privacy
 */
export async function hashIpAddress(ip: string, pepper: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(ip + pepper);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return arrayToBase64(new Uint8Array(hash));
}

/**
 * Validate and sanitize a share ID
 */
export function sanitizeShareId(shareId: string): string | null {
  if (!validateShareId(shareId)) {
    return null;
  }
  return shareId.replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Create a URL with fragment for sharing
 */
export function createShareUrl(baseUrl: string, shareId: string, fragment: string): string {
  const url = new URL(baseUrl);
  url.pathname = `/share/${shareId}`;
  url.hash = fragment;
  return url.toString();
}

/**
 * Parse a share URL and extract components
 */
export function parseShareUrl(url: string): { shareId: string; fragment: string } | null {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const shareId = pathParts[pathParts.length - 1];
    
    if (!validateShareId(shareId)) {
      return null;
    }
    
    return {
      shareId,
      fragment: urlObj.hash.slice(1), // Remove the leading #
    };
  } catch {
    return null;
  }
}

/**
 * Debounce function for rate limiting
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function for rate limiting
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Check if the current environment supports WebCrypto
 */
export function supportsWebCrypto(): boolean {
  return typeof crypto !== 'undefined' && crypto.subtle !== undefined;
}

/**
 * Check if the current environment supports Service Workers
 */
export function supportsServiceWorkers(): boolean {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
}

/**
 * Check if the current environment supports WebRTC
 */
export function supportsWebRTC(): boolean {
  return typeof RTCPeerConnection !== 'undefined';
}

/**
 * Check if the current environment supports IndexedDB
 */
export function supportsIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}
