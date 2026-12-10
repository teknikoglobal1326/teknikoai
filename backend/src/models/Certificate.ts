import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICertificate extends Document {
  certificateNumber: string;
  student: Types.ObjectId;
  studentName: string;
  course: Types.ObjectId;
  courseName: string;
  completionDate: Date;
  issueDate: Date;
  grade: string;
  templateName: string;
  templateConfig: {
    title?: string;
    subtitle?: string;
    signatoryName?: string;
    signatoryTitle?: string;
    accentColor?: string;
  };
  status: 'Active' | 'Revoked';
  issuedBy?: Types.ObjectId;
}

const certificateSchema = new Schema<ICertificate>(
  {
    certificateNumber: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    studentName: { type: String, required: true, trim: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    courseName: { type: String, required: true, trim: true },
    completionDate: { type: Date, required: true },
    issueDate: { type: Date, default: Date.now },
    grade: { type: String, default: 'A+' },
    templateName: { type: String, default: 'Classic Navy Gold' },
    templateConfig: {
      title: { type: String, default: 'Certificate of Completion' },
      subtitle: { type: String, default: 'This is to proudly certify that' },
      signatoryName: { type: String, default: 'Dr. Rajesh Sharma' },
      signatoryTitle: { type: String, default: 'Director & Principal' },
      accentColor: { type: String, default: '#f97316' },
    },
    status: { type: String, enum: ['Active', 'Revoked'], default: 'Active', index: true },
    issuedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Certificate = mongoose.model<ICertificate>('Certificate', certificateSchema);
