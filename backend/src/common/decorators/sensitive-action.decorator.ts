import { SetMetadata } from '@nestjs/common';

export const SENSITIVE_ACTION_KEY = 'sensitive_action';

/**
 * Decorator untuk menandai endpoint yang membutuhkan re-autentikasi.
 * Endpoint dengan decorator ini memerlukan header `x-confirm-password`
 * yang berisi password user saat ini untuk konfirmasi.
 *
 * Digunakan untuk aksi kritis: refund, void, hapus produk, penyesuaian stok, transfer uang.
 */
export const SensitiveAction = (description?: string) =>
  SetMetadata(SENSITIVE_ACTION_KEY, description || 'Aksi sensitif memerlukan konfirmasi password');
