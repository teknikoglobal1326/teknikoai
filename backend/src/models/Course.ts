import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICourseModule {
  title: string;
  duration?: string;
  topics: string[];
}

export interface ICourse extends Document {
  name: string;
  slug: string;
  thumbnail: string;
  shortDescription: string;
  fullDescription: string;
  category: Types.ObjectId;
  duration: string;
  fees: number;
  discountedFees: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  mode: 'Online' | 'Offline' | 'Hybrid';
  syllabus: string[];
  modules: ICourseModule[];
  learningOutcomes: string[];
  eligibility: string;
  certificationInfo: string;
  trainer?: Types.ObjectId;
  demoVideo: string;
  gallery: string[];
  isFeatured: boolean;
  isActive: boolean;
  seoTitle: string;
  seoDescription: string;
}

const courseSchema = new Schema<ICourse>(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    thumbnail: { type: String, default: '' },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: 'CourseCategory', required: true, index: true },
    duration: { type: String, required: true, trim: true },
    fees: { type: Number, required: true, min: 0 },
    discountedFees: { type: Number, default: 0, min: 0 },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
      default: 'Beginner',
    },
    mode: {
      type: String,
      enum: ['Online', 'Offline', 'Hybrid'],
      default: 'Hybrid',
    },
    syllabus: [{ type: String }],
    modules: [
      {
        title: { type: String, required: true },
        duration: { type: String, default: '' },
        topics: [{ type: String }],
      },
    ],
    learningOutcomes: [{ type: String }],
    eligibility: { type: String, default: 'Basic computer literacy / 10th or 12th pass' },
    certificationInfo: { type: String, default: 'Industry-recognized completion certificate upon project evaluation' },
    trainer: { type: Schema.Types.ObjectId, ref: 'Trainer' },
    demoVideo: { type: String, default: '' },
    gallery: [{ type: String }],
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

courseSchema.index({ name: 'text', shortDescription: 'text', fullDescription: 'text' });

export const Course = mongoose.model<ICourse>('Course', courseSchema);
