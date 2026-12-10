import mongoose, { Document, Schema, Types } from 'mongoose';

export type AttendanceStatus = 'Present' | 'Absent' | 'Leave';

export interface IAttendanceRecord {
  student: Types.ObjectId;
  status: AttendanceStatus;
  remarks?: string;
}

export interface IAttendance extends Document {
  batch: Types.ObjectId;
  course: Types.ObjectId;
  date: Date;
  markedBy: Types.ObjectId;
  records: IAttendanceRecord[];
}

const attendanceSchema = new Schema<IAttendance>(
  {
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    date: { type: Date, required: true, index: true },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    records: [
      {
        student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
        status: { type: String, enum: ['Present', 'Absent', 'Leave'], required: true },
        remarks: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

attendanceSchema.index({ batch: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model<IAttendance>('Attendance', attendanceSchema);
