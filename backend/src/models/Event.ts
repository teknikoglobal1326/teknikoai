import mongoose, { Document, Schema } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  eventDate: Date;
  endDate?: Date;
  venue: string;
  image: string;
  registrationLink: string;
  category: string;
  status: 'Active' | 'Completed' | 'Cancelled';
}

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    eventDate: { type: Date, required: true, index: true },
    endDate: { type: Date },
    venue: { type: String, required: true },
    image: { type: String, default: '' },
    registrationLink: { type: String, default: '/admission' },
    category: { type: String, default: 'Workshop' },
    status: { type: String, enum: ['Active', 'Completed', 'Cancelled'], default: 'Active', index: true },
  },
  { timestamps: true }
);

export const Event = mongoose.model<IEvent>('Event', eventSchema);
