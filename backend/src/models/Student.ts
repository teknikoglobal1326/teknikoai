import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IStudent extends Document {
  userId?: Types.ObjectId;
  enrollmentId: string;
  fullName: string;
  email: string;
  phone: string;
  photo: string;
  dob?: Date;
  address: string;
  qualification: string;
  course?: Types.ObjectId;
  batch?: Types.ObjectId;
  admissionDate: Date;
  status: 'Active' | 'Completed' | 'Suspended' | 'Archived';
  guardianName?: string;
  guardianPhone?: string;
  notes?: string;
}

const studentSchema = new Schema<IStudent>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    enrollmentId: { type: String, required: true, unique: true, trim: true, index: true },
    fullName: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    photo: { type: String, default: '' },
    dob: { type: Date },
    address: { type: String, default: '' },
    qualification: { type: String, default: '' },
    course: { type: Schema.Types.ObjectId, ref: 'Course', index: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', index: true },
    admissionDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Suspended', 'Archived'],
      default: 'Active',
      index: true,
    },
    guardianName: { type: String, default: '' },
    guardianPhone: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Student = mongoose.model<IStudent>('Student', studentSchema);
