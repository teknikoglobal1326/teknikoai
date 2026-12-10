import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITestimonial extends Document {
  studentName: string;
  studentPhoto: string;
  courseName: string;
  course?: Types.ObjectId;
  rating: number;
  quote: string;
  company: string;
  designation: string;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
}

const testimonialSchema = new Schema<ITestimonial>(
  {
    studentName: { type: String, required: true, trim: true },
    studentPhoto: { type: String, default: '' },
    courseName: { type: String, default: '' },
    course: { type: Schema.Types.ObjectId, ref: 'Course' },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true },
    company: { type: String, default: '' },
    designation: { type: String, default: '' },
    isFeatured: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial = mongoose.model<ITestimonial>('Testimonial', testimonialSchema);
