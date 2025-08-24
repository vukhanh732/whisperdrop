import { CRYPTO_CONFIG } from '@whisperdrop/shared';

/**
 * HMAC-based Key Derivation Function (HKDF) implementation
 * Based on RFC 5869
 */
export class HKDF {
  private readonly hashAlgorithm = 'SHA-256';
  private readonly hashLength = 32; // SHA-256 output length

  /**
   * Extract phase of HKDF
   */
  private async extract(salt: Uint8Array, inputKeyMaterial: Uint8Array): Promise<Uint8Array> {
    const hmacKey = await crypto.subtle.importKey(
      'raw',
      salt,
      { name: 'HMAC', hash: this.hashAlgorithm },
      false,
      ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', hmacKey, inputKeyMaterial);
    return new Uint8Array(signature);
  }

  /**
   * Expand phase of HKDF
   */
  private async expand(prk: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
    const hmacKey = await crypto.subtle.importKey(
      'raw',
      prk,
      { name: 'HMAC', hash: this.hashAlgorithm },
      false,
      ['sign']
    );

    const result = new Uint8Array(length);
    let offset = 0;
    let counter = 1;
    let previous: Uint8Array | null = null;

    while (offset < length) {
      const input = new Uint8Array(
        (previous ? previous.length : 0) + info.length + 1
      );
      let inputOffset = 0;

      if (previous) {
        input.set(previous, inputOffset);
        inputOffset += previous.length;
      }

      input.set(info, inputOffset);
      inputOffset += info.length;
      input[inputOffset] = counter;

      const signature = await crypto.subtle.sign('HMAC', hmacKey, input);
      previous = new Uint8Array(signature);

      const copyLength = Math.min(previous.length, length - offset);
      result.set(previous.slice(0, copyLength), offset);
      offset += copyLength;
      counter++;
    }

    return result;
  }

  /**
   * Derive a key using HKDF
   */
  async derive(
    inputKeyMaterial: Uint8Array,
    salt: Uint8Array,
    info: Uint8Array,
    length: number
  ): Promise<Uint8Array> {
    if (length > 255 * this.hashLength) {
      throw new Error(`Output length ${length} exceeds maximum allowed length`);
    }

    const prk = await this.extract(salt, inputKeyMaterial);
    return this.expand(prk, info, length);
  }

  /**
   * Derive a key for a specific chunk
   */
  async deriveChunkKey(
    masterKey: Uint8Array,
    chunkIndex: number,
    salt: Uint8Array
  ): Promise<{ key: Uint8Array; nonce: Uint8Array }> {
    const info = new TextEncoder().encode(`${CRYPTO_CONFIG.HKDF_INFO_PREFIX}${chunkIndex}`);
    const derived = await this.derive(
      masterKey,
      salt,
      info,
      CRYPTO_CONFIG.KEY_SIZE / 8 + CRYPTO_CONFIG.NONCE_SIZE
    );

    return {
      key: derived.slice(0, CRYPTO_CONFIG.KEY_SIZE / 8),
      nonce: derived.slice(CRYPTO_CONFIG.KEY_SIZE / 8),
    };
  }

  /**
   * Derive multiple chunk keys efficiently
   */
  async deriveChunkKeys(
    masterKey: Uint8Array,
    chunkIndices: number[],
    salt: Uint8Array
  ): Promise<Map<number, { key: Uint8Array; nonce: Uint8Array }>> {
    const results = new Map<number, { key: Uint8Array; nonce: Uint8Array }>();

    // Process chunks in parallel for better performance
    const promises = chunkIndices.map(async (index) => {
      const result = await this.deriveChunkKey(masterKey, index, salt);
      return { index, result };
    });

    const resolved = await Promise.all(promises);
    resolved.forEach(({ index, result }) => {
      results.set(index, result);
    });

    return results;
  }
}

/**
 * Create a new HKDF instance
 */
export function createHKDF(): HKDF {
  return new HKDF();
}

/**
 * Generate a random salt for HKDF
 */
export function generateHKDFSalt(): Uint8Array {
  const salt = new Uint8Array(CRYPTO_CONFIG.SALT_SIZE);
  crypto.getRandomValues(salt);
  return salt;
}
