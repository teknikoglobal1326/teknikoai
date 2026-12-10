import mongoose, { Document, Schema, Types } from 'mongoose';

export type EnquiryStatus = 'New' | 'Contacted' | 'Follow-up' | 'Converted' | 'Closed';

export interface IEnquiryHistory {
  status: EnquiryStatus;
  note: string;
  updatedBy?: Types.ObjectId;
  updatedAt: Date;
}

export interface IEnquiry extends Document {
  name: string;
  phone: string;
  email: string;
  interestedCourse?: Types.ObjectId;
  courseNameFallback?: string;
  message: string;
  status: EnquiryStatus;
  assignedStaff?: Types.ObjectId;
  followUpDate?: Date;
  notes: string;
  source: string;
  history: IEnquiryHistory[];
}

const enquirySchema = new Schema<IEnquiry>(
  {
    name: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    interestedCourse: { type: Schema.Types.ObjectId, ref: 'Course' },
    courseNameFallback: { type: String, default: '' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Follow-up', 'Converted', 'Closed'],
      default: 'New',
      index: true,
    },
    assignedStaff: { type: Schema.Types.ObjectId, ref: 'User' },
    followUpDate: { type: Date },
    notes: { type: String, default: '' },
    source: { type: String, default: 'Website' },
    history: [
      {
        status: { type: String, required: true },
        note: { type: String, default: '' },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Enquiry = mongoose.model<IEnquiry>('Enquiry', enquirySchema);
