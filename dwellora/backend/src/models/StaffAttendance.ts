import mongoose, { Document, Schema } from 'mongoose';

export interface IStaffAttendance extends Document {
  agencyId: mongoose.Types.ObjectId;
  personnelId: mongoose.Types.ObjectId;
  contractId: mongoose.Types.ObjectId;
  date: Date;
  shift: 'day' | 'night' | '12_hour' | '24_hour';
  checkInTime?: Date;
  checkOutTime?: Date;
  status: 'present' | 'absent' | 'late' | 'replaced' | 'on_leave';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StaffAttendanceSchema = new Schema<IStaffAttendance>(
  {
    agencyId: { type: Schema.Types.ObjectId, ref: 'Agency', required: true, index: true },
    personnelId: { type: Schema.Types.ObjectId, ref: 'SecurityPersonnel', required: true, index: true },
    contractId: { type: Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
    date: { type: Date, required: true, index: true },
    shift: { type: String, enum: ['day', 'night', '12_hour', '24_hour'], default: '12_hour' },
    checkInTime: Date,
    checkOutTime: Date,
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'replaced', 'on_leave'],
      default: 'present',
    },
    notes: String,
  },
  { timestamps: true, collection: 'StaffAttendance' }
);

export const StaffAttendance = mongoose.model<IStaffAttendance>('StaffAttendance', StaffAttendanceSchema);
