export default () => ({
  app: {
    port: parseInt(process.env.APP_PORT || '3000', 10),
    env: process.env.APP_ENV || 'development',
    domain: process.env.APP_DOMAIN || 'ruangkasir.id',
  },
  database: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/ruangkasir',
  },
  jwt: {
    secret: process.env.JWT_SECRET || (process.env.APP_ENV === 'development' ? 'dev-only-secret-not-for-production' : ''),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  whatsapp: {
    apiKey: process.env.KIRIM_API_KEY || '',
    apiUrl: process.env.KIRIM_API_URL || 'https://kirim.ruangide.org',
  },
  midtrans: {
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  },
  duitku: {
    merchantCode: process.env.DUITKU_MERCHANT_CODE || '',
    merchantKey: process.env.DUITKU_MERCHANT_KEY || '',
    callbackUrl: process.env.DUITKU_CALLBACK_URL || '',
    env: process.env.DUITKU_ENV || 'sandbox',
  },
  security: {
    allowedOrigins: process.env.ALLOWED_ORIGINS || 'http://localhost:3001',
    encryptionKey: process.env.ENCRYPTION_KEY || '',
    webhookAllowedIps: process.env.WEBHOOK_ALLOWED_IPS || '',
    rateLimitTtl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
});
