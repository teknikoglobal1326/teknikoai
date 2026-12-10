import mongoose, { Document, Schema } from 'mongoose';

export interface IBanner extends Document {
  title: string;
  heading: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  badgeText: string;
  order: number;
  isActive: boolean;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true, trim: true },
    heading: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    desktopImage: { type: String, default: '' },
    mobileImage: { type: String, default: '' },
    ctaText: { type: String, default: 'Explore Courses' },
    ctaUrl: { type: String, default: '/courses' },
    secondaryCtaText: { type: String, default: 'Apply for Admission' },
    secondaryCtaUrl: { type: String, default: '/admission' },
    badgeText: { type: String, default: 'Admissions Open 2026' },
    order: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Banner = mongoose.model<IBanner>('Banner', bannerSchema);
