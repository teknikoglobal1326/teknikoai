import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

import authRoutes from './routes/auth.routes';
import { categoryRouter, courseRouter } from './routes/course.routes';
import studentRoutes from './routes/student.routes';
import admissionRoutes from './routes/admission.routes';
import enquiryRoutes from './routes/enquiry.routes';
import { attendanceRouter, batchRouter } from './routes/academic.routes';
import { certificateRouter, feeRouter, paymentRouter, placementRouter } from './routes/finance.routes';
import {
  bannerRouter,
  blogRouter,
  contactRouter,
  eventRouter,
  galleryRouter,
  newsletterRouter,
  notificationRouter,
  pageRouter,
  settingsRouter,
  testimonialRouter,
  trainerRouter,
} from './routes/cms.routes';
import { dashboardRouter, userRouter } from './routes/admin.routes';
import uploadRoutes from './routes/upload.routes';
import chatbotRoutes from './chatbot/routes';

const app = express();

// Security & Parsing Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: [...env.frontendUrls, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts, try again later.' },
});

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);

// Serve uploaded media
app.use('/uploads', express.static(path.resolve(process.cwd(), 'src', 'uploads')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRouter);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/trainers', trainerRouter);
app.use('/api/admissions', admissionRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/batches', batchRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/fees', feeRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/certificates', certificateRouter);
app.use('/api/placements', placementRouter);
app.use('/api/testimonials', testimonialRouter);
app.use('/api/gallery', galleryRouter);
app.use('/api/blogs', blogRouter);
app.use('/api/events', eventRouter);
app.use('/api/banners', bannerRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/pages', pageRouter);
app.use('/api/contact', contactRouter);
app.use('/api/newsletter', newsletterRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/uploads', uploadRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
