import mongoose, { Document, Schema } from 'mongoose';

export interface IReview extends Document {
  bookingId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  agencyId?: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  isVerifiedBooking: boolean;
  isPublished: boolean;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', index: true },
    agencyId: { type: Schema.Types.ObjectId, ref: 'Agency', index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 1200 },
    isVerifiedBooking: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Reviews' }
);

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
