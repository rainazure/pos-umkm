import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

/**
 * Utilitas enkripsi AES-256-GCM untuk data sensitif.
 * Digunakan untuk menyimpan kunci payment gateway per tenant,
 * kunci API WhatsApp, dan data sensitif lainnya.
 *
 * Format ciphertext: base64(iv + authTag + encrypted)
 */
export class EncryptionUtil {
  private static getKey(): Buffer {
    const key = process.env.ENCRYPTION_KEY;
    if (!key) {
      throw new Error('ENCRYPTION_KEY belum dikonfigurasi');
    }

    // Key harus 32 bytes untuk AES-256
    const keyBuffer = Buffer.from(key, 'utf8');
    if (keyBuffer.length < 32) {
      // Pad key jika kurang dari 32 bytes (tidak ideal, tapi tidak akan crash)
      return crypto.createHash('sha256').update(key).digest();
    }
    return keyBuffer.slice(0, 32);
  }

  /**
   * Enkripsi plaintext menjadi ciphertext (base64)
   */
  static encrypt(plaintext: string): string {
    const key = this.getKey();
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(plaintext, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    const authTag = cipher.getAuthTag();

    // Gabungkan iv + authTag + encrypted, lalu encode base64
    const combined = Buffer.concat([iv, authTag, encrypted]);
    return combined.toString('base64');
  }

  /**
   * Dekripsi ciphertext (base64) menjadi plaintext
   */
  static decrypt(ciphertext: string): string {
    const key = this.getKey();
    const combined = Buffer.from(ciphertext, 'base64');

    // Extract iv, authTag, dan encrypted data
    const iv = combined.slice(0, IV_LENGTH);
    const authTag = combined.slice(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const encrypted = combined.slice(IV_LENGTH + AUTH_TAG_LENGTH);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf8');
  }

  /**
   * Cek apakah encryption key sudah dikonfigurasi
   */
  static isConfigured(): boolean {
    return !!process.env.ENCRYPTION_KEY;
  }

  /**
   * Generate random encryption key (32 bytes, hex encoded)
   */
  static generateKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}
