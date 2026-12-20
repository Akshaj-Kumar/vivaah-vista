import mongoose, { Document, Schema } from 'mongoose';

export interface IAvailabilitySlot extends Document {
  providerId: mongoose.Types.ObjectId;
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  startTime: string; // e.g. "09:00"
  endTime: string; // e.g. "18:00"
  slotLabels: string[];
  isBlocked: boolean;
  specificDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySlotSchema = new Schema<IAvailabilitySlot>(
  {
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', required: true, index: true },
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    slotLabels: [{ type: String }],
    isBlocked: { type: Boolean, default: false },
    specificDate: Date,
  },
  { timestamps: true, collection: 'AvailabilitySlots' }
);

export const AvailabilitySlot = mongoose.model<IAvailabilitySlot>('AvailabilitySlot', AvailabilitySlotSchema);
