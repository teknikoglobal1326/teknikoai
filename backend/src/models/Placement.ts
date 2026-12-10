import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPlacementApplication {
  student: Types.ObjectId;
  status: 'Applied' | 'Shortlisted' | 'Interviewing' | 'Selected' | 'Rejected';
  appliedAt: Date;
  notes?: string;
}

export interface IPlacedStudent {
  student?: Types.ObjectId;
  studentName: string;
  photo?: string;
  role: string;
  package: string;
  placedDate: Date;
  testimonial?: string;
}

export interface IPlacement extends Document {
  companyName: string;
  companyLogo: string;
  jobTitle: string;
  jobDescription: string;
  eligibility: string;
  salaryDetails: string;
  location: string;
  deadline?: Date;
  status: 'Open' | 'Closed';
  applications: IPlacementApplication[];
  placedStudents: IPlacedStudent[];
}

const placementSchema = new Schema<IPlacement>(
  {
    companyName: { type: String, required: true, trim: true },
    companyLogo: { type: String, default: '' },
    jobTitle: { type: String, required: true, trim: true },
    jobDescription: { type: String, required: true },
    eligibility: { type: String, default: 'Course completion & project clearance' },
    salaryDetails: { type: String, default: 'Competitive' },
    location: { type: String, default: 'On-site / Hybrid' },
    deadline: { type: Date },
    status: { type: String, enum: ['Open', 'Closed'], default: 'Open', index: true },
    applications: [
      {
        student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
        status: {
          type: String,
          enum: ['Applied', 'Shortlisted', 'Interviewing', 'Selected', 'Rejected'],
          default: 'Applied',
        },
        appliedAt: { type: Date, default: Date.now },
        notes: { type: String, default: '' },
      },
    ],
    placedStudents: [
      {
        student: { type: Schema.Types.ObjectId, ref: 'Student' },
        studentName: { type: String, required: true },
        photo: { type: String, default: '' },
        role: { type: String, required: true },
        package: { type: String, default: '' },
        placedDate: { type: Date, default: Date.now },
        testimonial: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

export const Placement = mongoose.model<IPlacement>('Placement', placementSchema);
