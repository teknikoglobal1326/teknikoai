import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IInstallment {
  title: string;
  amount: number;
  dueDate: Date;
  status: 'Pending' | 'Paid';
}

export interface IFee extends Document {
  student: Types.ObjectId;
  course: Types.ObjectId;
  batch?: Types.ObjectId;
  courseFee: number;
  discount: number;
  totalPayable: number;
  paidAmount: number;
  remainingBalance: number;
  status: 'Pending' | 'Partial' | 'Paid';
  installments: IInstallment[];
}

const feeSchema = new Schema<IFee>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    courseFee: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    totalPayable: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    remainingBalance: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Pending', 'Partial', 'Paid'], default: 'Pending', index: true },
    installments: [
      {
        title: { type: String, required: true },
        amount: { type: Number, required: true, min: 0 },
        dueDate: { type: Date, required: true },
        status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
      },
    ],
  },
  { timestamps: true }
);

feeSchema.pre('validate', function (next) {
  this.totalPayable = Math.max(0, (this.courseFee || 0) - (this.discount || 0));
  this.remainingBalance = Math.max(0, this.totalPayable - (this.paidAmount || 0));
  if (this.remainingBalance === 0 && this.totalPayable > 0) {
    this.status = 'Paid';
  } else if ((this.paidAmount || 0) > 0) {
    this.status = 'Partial';
  } else {
    this.status = 'Pending';
  }
  next();
});

export const Fee = mongoose.model<IFee>('Fee', feeSchema);
