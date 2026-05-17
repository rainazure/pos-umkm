import { readFileSync } from 'fs';
import { resolve } from 'path';

export const config = {
  port: parseInt(process.env.PORT || '8080'),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    url: process.env.DATABASE_URL || './kasirumkm.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    expiresIn: '7d',
  },
  midtrans: {
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
    env: process.env.MIDTRANS_ENV || 'sandbox',
    get baseUrl() {
      return this.env === 'sandbox'
        ? 'https://app.sandbox.midtrans.com'
        : 'https://api.midtrans.com';
    },
  },
  kirim: {
    apiUrl: process.env.KIRIM_API_URL || 'https://kirim.ruangide.org',
    apiKey: process.env.KIRIM_API_KEY || '',
  },
  upload: {
    maxSize: 5 * 1024 * 1024, // 5MB
    dir: process.env.UPLOAD_DIR || './uploads',
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@kasirumkm.id',
    password: process.env.ADMIN_PASSWORD || 'changeme',
  },
};
