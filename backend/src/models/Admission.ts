import mongoose, { Document, Schema, Types } from 'mongoose';

export type AdmissionStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Enrolled';

export interface IAdmission extends Document {
  applicationNumber: string;
  studentName: string;
  email: string;
  phone: string;
  address: string;
  qualification: string;
  course: Types.ObjectId;
  preferredBatch?: Types.ObjectId;
  courseMode: 'Online' | 'Offline' | 'Hybrid';
  message: string;
  documents: { name: string; url: string }[];
  status: AdmissionStatus;
  internalNotes: string;
  assignedBatch?: Types.ObjectId;
  enrollmentId?: string;
  convertedStudentId?: Types.ObjectId;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
}

const admissionSchema = new Schema<IAdmission>(
  {
    applicationNumber: { type: String, required: true, unique: true, index: true },
    studentName: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    preferredBatch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    courseMode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Offline' },
    message: { type: String, default: '' },
    documents: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Enrolled'],
      default: 'Pending',
      index: true,
    },
    internalNotes: { type: String, default: '' },
    assignedBatch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    enrollmentId: { type: String },
    convertedStudentId: { type: Schema.Types.ObjectId, ref: 'Student' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const Admission = mongoose.model<IAdmission>('Admission', admissionSchema);
