import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/computer_training_institute',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',

  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret_change_in_prod',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_change_in_prod',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  frontendUrls: (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
  backendUrl: process.env.BACKEND_URL || 'http://localhost:5000',

  storageProvider: (process.env.STORAGE_PROVIDER || 'local') as 'local' | 'cloudinary',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    fromName: process.env.SMTP_FROM_NAME || 'ApexTech Computer Institute',
    fromEmail: process.env.SMTP_FROM_EMAIL || 'noreply@apextech.edu',
  },

  paymentGateway: {
    enabled: process.env.PAYMENT_GATEWAY_ENABLED === 'true',
    provider: process.env.PAYMENT_GATEWAY_PROVIDER || 'razorpay',
    keyId: process.env.PAYMENT_GATEWAY_KEY_ID || '',
    keySecret: process.env.PAYMENT_GATEWAY_KEY_SECRET || '',
  },
};
