/**
 * Utilitas validasi file upload.
 * Memeriksa magic bytes untuk memastikan file benar-benar gambar,
 * bukan hanya berdasarkan ekstensi/MIME type yang bisa dipalsukan.
 */

// Magic bytes untuk format gambar yang diizinkan
const IMAGE_SIGNATURES: { type: string; magic: number[] }[] = [
  // JPEG: FF D8 FF
  { type: 'jpeg', magic: [0xff, 0xd8, 0xff] },
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  { type: 'png', magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  // WebP: 52 49 46 46 ... 57 45 42 50
  { type: 'webp', magic: [0x52, 0x49, 0x46, 0x46] },
];

const MAX_FILENAME_LENGTH = 100;

/**
 * Validasi file gambar berdasarkan magic bytes
 * @param buffer - Buffer file yang diupload
 * @returns true jika file adalah gambar yang valid (JPEG, PNG, atau WebP)
 */
export function validateImageFile(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 8) {
    return false;
  }

  for (const sig of IMAGE_SIGNATURES) {
    if (sig.type === 'webp') {
      // WebP: cek RIFF header dan WEBP di offset 8
      if (buffer.length >= 12) {
        const isRiff = sig.magic.every((byte, i) => buffer[i] === byte);
        const isWebp =
          buffer[8] === 0x57 &&
          buffer[9] === 0x45 &&
          buffer[10] === 0x42 &&
          buffer[11] === 0x50;
        if (isRiff && isWebp) return true;
      }
    } else {
      const matches = sig.magic.every((byte, i) => buffer[i] === byte);
      if (matches) return true;
    }
  }

  return false;
}

/**
 * Validasi nama file
 * - Cek panjang maksimum
 * - Cek karakter berbahaya
 * - Cek ekstensi yang diizinkan
 */
export function validateFilename(filename: string): { valid: boolean; reason?: string } {
  if (!filename) {
    return { valid: false, reason: 'Nama file kosong' };
  }

  if (filename.length > MAX_FILENAME_LENGTH) {
    return { valid: false, reason: `Nama file terlalu panjang (maks ${MAX_FILENAME_LENGTH} karakter)` };
  }

  // Cek path traversal
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return { valid: false, reason: 'Nama file mengandung karakter berbahaya' };
  }

  // Cek ekstensi yang diizinkan untuk gambar
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  if (!allowedExtensions.includes(ext)) {
    return { valid: false, reason: `Ekstensi file tidak diizinkan. Gunakan: ${allowedExtensions.join(', ')}` };
  }

  return { valid: true };
}

/**
 * Scan buffer untuk mendeteksi embedded script dalam gambar
 * (misalnya: JavaScript di EXIF atau comment section)
 */
export function scanForEmbeddedScripts(buffer: Buffer): boolean {
  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 50000));

  const dangerousPatterns = [
    /<script/i,
    /javascript:/i,
    /on(load|error|click|mouse)=/i,
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /eval\s*\(/i,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(content)) {
      console.warn('[KEAMANAN] Script berbahaya terdeteksi dalam file upload');
      return true;
    }
  }

  return false;
}
