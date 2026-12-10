import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBatch extends Document {
  name: string;
  code: string;
  course: Types.ObjectId;
  trainer: Types.ObjectId;
  startDate: Date;
  endDate: Date;
  classTiming: string;
  weekdays: string[];
  maxStudents: number;
  room: string;
  mode: 'Online' | 'Offline' | 'Hybrid';
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

const batchSchema = new Schema<IBatch>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    trainer: { type: Schema.Types.ObjectId, ref: 'Trainer', required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    classTiming: { type: String, required: true },
    weekdays: [{ type: String }],
    maxStudents: { type: Number, default: 30, min: 1 },
    room: { type: String, default: 'Lab 01' },
    mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Offline' },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'],
      default: 'Upcoming',
      index: true,
    },
  },
  { timestamps: true }
);

export const Batch = mongoose.model<IBatch>('Batch', batchSchema);
