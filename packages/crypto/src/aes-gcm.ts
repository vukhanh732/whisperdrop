import { CRYPTO_CONFIG, EncryptedChunk } from '@whisperdrop/shared';

/**
 * AES-GCM encryption and decryption utilities
 */
export class AESGCM {
  private readonly algorithm = 'AES-GCM';
  private readonly keyLength = CRYPTO_CONFIG.KEY_SIZE;
  private readonly nonceLength = CRYPTO_CONFIG.NONCE_SIZE;
  private readonly tagLength = CRYPTO_CONFIG.TAG_SIZE;

  /**
   * Import a raw key for AES-GCM operations
   */
  private async importKey(key: Uint8Array): Promise<CryptoKey> {
    return crypto.subtle.importKey(
      'raw',
      key,
      { name: this.algorithm, length: this.keyLength },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Encrypt data using AES-GCM
   */
  async encrypt(
    data: Uint8Array,
    key: Uint8Array,
    nonce: Uint8Array,
    additionalData?: Uint8Array
  ): Promise<{ ciphertext: Uint8Array; tag: Uint8Array }> {
    if (nonce.length !== this.nonceLength) {
      throw new Error(`Invalid nonce length: expected ${this.nonceLength}, got ${nonce.length}`);
    }

    const cryptoKey = await this.importKey(key);
    const algorithm = {
      name: this.algorithm,
      iv: nonce,
      additionalData,
      tagLength: this.tagLength * 8, // WebCrypto expects bits
    };

    const encrypted = await crypto.subtle.encrypt(algorithm, cryptoKey, data);
    const encryptedArray = new Uint8Array(encrypted);

    // Split ciphertext and tag
    const ciphertext = encryptedArray.slice(0, -this.tagLength);
    const tag = encryptedArray.slice(-this.tagLength);

    return { ciphertext, tag };
  }

  /**
   * Decrypt data using AES-GCM
   */
  async decrypt(
    ciphertext: Uint8Array,
    tag: Uint8Array,
    key: Uint8Array,
    nonce: Uint8Array,
    additionalData?: Uint8Array
  ): Promise<Uint8Array> {
    if (nonce.length !== this.nonceLength) {
      throw new Error(`Invalid nonce length: expected ${this.nonceLength}, got ${nonce.length}`);
    }

    if (tag.length !== this.tagLength) {
      throw new Error(`Invalid tag length: expected ${this.tagLength}, got ${tag.length}`);
    }

    const cryptoKey = await this.importKey(key);
    const algorithm = {
      name: this.algorithm,
      iv: nonce,
      additionalData,
      tagLength: this.tagLength * 8, // WebCrypto expects bits
    };

    // Combine ciphertext and tag
    const encrypted = new Uint8Array(ciphertext.length + tag.length);
    encrypted.set(ciphertext);
    encrypted.set(tag, ciphertext.length);

    const decrypted = await crypto.subtle.decrypt(algorithm, cryptoKey, encrypted);
    return new Uint8Array(decrypted);
  }

  /**
   * Encrypt a chunk with metadata
   */
  async encryptChunk(
    data: Uint8Array,
    key: Uint8Array,
    nonce: Uint8Array,
    chunkIndex: number
  ): Promise<EncryptedChunk> {
    // Include chunk index as additional authenticated data
    const additionalData = new TextEncoder().encode(`chunk:${chunkIndex}`);

    const { ciphertext, tag } = await this.encrypt(data, key, nonce, additionalData);

    return {
      ciphertext,
      tag,
      nonce,
      index: chunkIndex,
    };
  }

  /**
   * Decrypt a chunk with metadata
   */
  async decryptChunk(
    encryptedChunk: EncryptedChunk,
    key: Uint8Array
  ): Promise<Uint8Array> {
    const additionalData = new TextEncoder().encode(`chunk:${encryptedChunk.index}`);

    return this.decrypt(
      encryptedChunk.ciphertext,
      encryptedChunk.tag,
      key,
      encryptedChunk.nonce,
      additionalData
    );
  }

  /**
   * Generate a random nonce for AES-GCM
   */
  generateNonce(): Uint8Array {
    const nonce = new Uint8Array(this.nonceLength);
    crypto.getRandomValues(nonce);
    return nonce;
  }

  /**
   * Validate nonce format
   */
  validateNonce(nonce: Uint8Array): boolean {
    return nonce.length === this.nonceLength;
  }

  /**
   * Validate tag format
   */
  validateTag(tag: Uint8Array): boolean {
    return tag.length === this.tagLength;
  }
}

/**
 * Create a new AES-GCM instance
 */
export function createAESGCM(): AESGCM {
  return new AESGCM();
}

/**
 * Generate a random nonce
 */
export function generateNonce(): Uint8Array {
  const aes = createAESGCM();
  return aes.generateNonce();
}

/**
 * Encrypt data with a random nonce
 */
export async function encryptWithRandomNonce(
  data: Uint8Array,
  key: Uint8Array,
  additionalData?: Uint8Array
): Promise<{ ciphertext: Uint8Array; tag: Uint8Array; nonce: Uint8Array }> {
  const aes = createAESGCM();
  const nonce = aes.generateNonce();
  const { ciphertext, tag } = await aes.encrypt(data, key, nonce, additionalData);
  return { ciphertext, tag, nonce };
}

/**
 * Decrypt data with provided nonce
 */
export async function decryptWithNonce(
  ciphertext: Uint8Array,
  tag: Uint8Array,
  key: Uint8Array,
  nonce: Uint8Array,
  additionalData?: Uint8Array
): Promise<Uint8Array> {
  const aes = createAESGCM();
  return aes.decrypt(ciphertext, tag, key, nonce, additionalData);
}
