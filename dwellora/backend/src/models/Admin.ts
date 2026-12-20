import mongoose, { Document, Schema } from 'mongoose';

export interface IAdmin extends Document {
  userId: mongoose.Types.ObjectId;
  adminRole: 'super_admin' | 'operations_manager' | 'verification_officer' | 'finance_admin' | 'support_lead';
  permissions: string[];
  department: string;
  lastActionAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    adminRole: {
      type: String,
      enum: ['super_admin', 'operations_manager', 'verification_officer', 'finance_admin', 'support_lead'],
      default: 'super_admin',
    },
    permissions: [{ type: String }],
    department: { type: String, default: 'Platform Operations' },
    lastActionAt: Date,
  },
  { timestamps: true, collection: 'Admins' }
);

export const Admin = mongoose.model<IAdmin>('Admin', AdminSchema);
