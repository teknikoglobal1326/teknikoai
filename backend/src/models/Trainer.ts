import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITrainer extends Document {
  userId?: Types.ObjectId;
  name: string;
  photo: string;
  email: string;
  phone: string;
  qualification: string;
  experience: string;
  designation: string;
  skills: string[];
  assignedCourses: Types.ObjectId[];
  bio: string;
  socialLinks: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    website?: string;
  };
  status: 'Active' | 'Inactive';
}

const trainerSchema = new Schema<ITrainer>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    photo: { type: String, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    phone: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    experience: { type: String, required: true, trim: true },
    designation: { type: String, default: 'Senior Technical Trainer' },
    skills: [{ type: String }],
    assignedCourses: [{ type: Schema.Types.ObjectId, ref: 'Course' }],
    bio: { type: String, default: '' },
    socialLinks: {
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      twitter: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active', index: true },
  },
  { timestamps: true }
);

export const Trainer = mongoose.model<ITrainer>('Trainer', trainerSchema);
