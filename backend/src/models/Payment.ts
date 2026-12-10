import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPayment extends Document {
  fee: Types.ObjectId;
  student: Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentMode: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Cheque' | 'Online';
  transactionRef: string;
  receiptNumber: string;
  notes: string;
  recordedBy?: Types.ObjectId;
}

const paymentSchema = new Schema<IPayment>(
  {
    fee: { type: Schema.Types.ObjectId, ref: 'Fee', required: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    paymentDate: { type: Date, default: Date.now, index: true },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque', 'Online'],
      default: 'Cash',
    },
    transactionRef: { type: String, default: '' },
    receiptNumber: { type: String, required: true, unique: true, index: true },
    notes: { type: String, default: '' },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
