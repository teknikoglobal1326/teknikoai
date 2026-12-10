import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INotification extends Document {
  recipientUser?: Types.ObjectId;
  recipientRole?: string;
  isBroadcastToStudents: boolean;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'announcement';
  link?: string;
  readBy: Types.ObjectId[];
}

const notificationSchema = new Schema<INotification>(
  {
    recipientUser: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    recipientRole: { type: String, index: true },
    isBroadcastToStudents: { type: Boolean, default: false, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'success', 'warning', 'announcement'], default: 'info' },
    link: { type: String, default: '' },
    readBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
