import mongoose, { Document, Schema } from 'mongoose';

export interface ICourseCategory extends Document {
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string;
  order: number;
  isActive: boolean;
}

const courseCategorySchema = new Schema<ICourseCategory>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Monitor' },
    image: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const CourseCategory = mongoose.model<ICourseCategory>('CourseCategory', courseCategorySchema);
