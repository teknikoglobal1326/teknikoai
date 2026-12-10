import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(7, 'Phone number is required'),
  qualification: z.string().optional().default(''),
  address: z.string().optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const admissionSchema = z.object({
  studentName: z.string().min(2, 'Student name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Phone number is required'),
  address: z.string().min(3, 'Address is required'),
  qualification: z.string().min(2, 'Qualification is required'),
  course: z.string().min(1, 'Course selection is required'),
  preferredBatch: z.string().optional(),
  courseMode: z.enum(['Online', 'Offline', 'Hybrid']).default('Offline'),
  message: z.string().optional().default(''),
  documents: z
    .array(z.object({ name: z.string(), url: z.string() }))
    .optional()
    .default([]),
});

export const enquirySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(7, 'Phone is required'),
  email: z.string().email('Valid email is required'),
  interestedCourse: z.string().optional(),
  courseNameFallback: z.string().optional(),
  message: z.string().optional().default(''),
  source: z.string().optional().default('Website'),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional().default(''),
  subject: z.string().min(2, 'Subject is required'),
  message: z.string().min(5, 'Message is required'),
});

export const newsletterSchema = z.object({
  email: z.string().email('Valid email is required'),
  name: z.string().optional().default(''),
});
