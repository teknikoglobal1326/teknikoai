import mongoose, { Document, Schema, Types } from 'mongoose';

export type RoleName =
  | 'Super Admin'
  | 'Admin'
  | 'Manager'
  | 'Admission Staff'
  | 'Trainer'
  | 'Student';

export interface IRole extends Document {
  name: RoleName;
  description: string;
  permissions: string[];
  permissionRefs: Types.ObjectId[];
  isSystem: boolean;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['Super Admin', 'Admin', 'Manager', 'Admission Staff', 'Trainer', 'Student'],
    },
    description: { type: String, default: '' },
    permissions: [{ type: String }],
    permissionRefs: [{ type: Schema.Types.ObjectId, ref: 'Permission' }],
    isSystem: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Role = mongoose.model<IRole>('Role', roleSchema);
