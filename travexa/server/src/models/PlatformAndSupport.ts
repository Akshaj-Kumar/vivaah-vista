import mongoose, { Schema, Document } from 'mongoose';

export interface IPartner extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  partnerType: 'Hotel' | 'Travel Agency' | 'Cab Operator' | 'Activity Provider' | 'Tour Operator' | 'Bus Operator';
  registrationNumber: string;
  gstin?: string;
  panNumber?: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  city: string;
  country: string;
  description: string;
  documents: Array<{ name: string; url: string; verified: boolean }>;
  verificationStatus: 'pending' | 'under_review' | 'approved' | 'rejected';
  commissionPercent: number;
  totalEarnings: number;
  pendingSettlement: number;
  bankDetails?: {
    accountHolder: string;
    bankName: string;
    ifscOrSwift: string;
    accountLast4: string;
  };
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
}

const partnerSchema = new Schema<IPartner>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    businessName: { type: String, required: true, index: true },
    partnerType: {
      type: String,
      enum: ['Hotel', 'Travel Agency', 'Cab Operator', 'Activity Provider', 'Tour Operator', 'Bus Operator'],
      required: true,
    },
    registrationNumber: { type: String, required: true },
    gstin: { type: String },
    panNumber: { type: String },
    contactPerson: { type: String, required: true },
    contactEmail: { type: String, required: true },
    contactPhone: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, default: 'India' },
    description: { type: String, default: '' },
    documents: [{ name: String, url: String, verified: { type: Boolean, default: false } }],
    verificationStatus: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    commissionPercent: { type: Number, default: 12 },
    totalEarnings: { type: Number, default: 0 },
    pendingSettlement: { type: Number, default: 0 },
    bankDetails: {
      accountHolder: String,
      bankName: String,
      ifscOrSwift: String,
      accountLast4: String,
    },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
  },
  { timestamps: true }
);

export const Partner = mongoose.model<IPartner>('Partner', partnerSchema);

export interface IPartnerService extends Document {
  partnerId: mongoose.Types.ObjectId;
  serviceType: 'hotel' | 'cab' | 'activity' | 'package' | 'bus';
  title: string;
  city: string;
  price: number;
  availabilityCount: number;
  description: string;
  images: string[];
  approvalStatus: 'pending' | 'approved' | 'rejected';
  isActive: boolean;
}

const partnerServiceSchema = new Schema<IPartnerService>(
  {
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner', required: true, index: true },
    serviceType: { type: String, enum: ['hotel', 'cab', 'activity', 'package', 'bus'], required: true },
    title: { type: String, required: true },
    city: { type: String, required: true },
    price: { type: Number, required: true },
    availabilityCount: { type: Number, default: 10 },
    description: { type: String, default: '' },
    images: [{ type: String }],
    approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PartnerService = mongoose.model<IPartnerService>('PartnerService', partnerServiceSchema);

export interface IReview extends Document {
  userId: mongoose.Types.ObjectId;
  userName: string;
  serviceType: string;
  serviceRefId: mongoose.Types.ObjectId;
  serviceTitle: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedBooking: boolean;
  status: 'published' | 'hidden';
}

const reviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userName: { type: String, required: true },
    serviceType: { type: String, required: true, index: true },
    serviceRefId: { type: Schema.Types.ObjectId, required: true, index: true },
    serviceTitle: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: { type: String, required: true },
    comment: { type: String, required: true },
    isVerifiedBooking: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'hidden'], default: 'published' },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>('Review', reviewSchema);

export interface IWishlist extends Document {
  userId: mongoose.Types.ObjectId;
  itemType: 'hotel' | 'package' | 'activity' | 'destination' | 'cruise';
  itemRefId?: mongoose.Types.ObjectId;
  slug?: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  price?: number;
}

const wishlistSchema = new Schema<IWishlist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    itemType: { type: String, enum: ['hotel', 'package', 'activity', 'destination', 'cruise'], required: true },
    itemRefId: { type: Schema.Types.ObjectId },
    slug: { type: String },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    price: { type: Number },
  },
  { timestamps: true }
);

export const Wishlist = mongoose.model<IWishlist>('Wishlist', wishlistSchema);

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  category: 'booking' | 'payment' | 'refund' | 'promo' | 'support' | 'system';
  isRead: boolean;
  link?: string;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: {
      type: String,
      enum: ['booking', 'payment', 'refund', 'promo', 'support', 'system'],
      default: 'system',
    },
    isRead: { type: Boolean, default: false, index: true },
    link: { type: String },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);

export interface ISupportTicket extends Document {
  ticketNumber: string;
  userId?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  category: 'Booking Assistance' | 'Cancellation' | 'Refund' | 'Complaint' | 'Technical' | 'Partner Inquiry' | 'General';
  bookingReference?: string;
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  replies: Array<{
    senderName: string;
    senderRole: 'customer' | 'support' | 'admin';
    message: string;
    createdAt: Date;
  }>;
}

const supportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    category: {
      type: String,
      enum: ['Booking Assistance', 'Cancellation', 'Refund', 'Complaint', 'Technical', 'Partner Inquiry', 'General'],
      default: 'General',
    },
    bookingReference: { type: String },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open', index: true },
    replies: [
      {
        senderName: String,
        senderRole: { type: String, enum: ['customer', 'support', 'admin'] },
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const SupportTicket = mongoose.model<ISupportTicket>('SupportTicket', supportTicketSchema);

export interface IAuditLog extends Document {
  actorId?: mongoose.Types.ObjectId;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  details?: Record<string, unknown>;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    actorEmail: { type: String },
    actorRole: { type: String },
    action: { type: String, required: true, index: true },
    resourceType: { type: String, required: true },
    resourceId: { type: String },
    ipAddress: { type: String },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);

export interface IDestinationGuide extends Document {
  name: string;
  slug: string;
  country: string;
  regionType: 'Domestic' | 'International';
  tagline: string;
  bestSeason: string;
  bestTimeToVisit: string;
  estimatedDailyBudgetINR: number;
  isPopular: boolean;
  isTrending: boolean;
  coverImage: string;
  gallery: string[];
  placesToVisit: Array<{ name: string; description: string }>;
  thingsToDo: string[];
  localTransportation: string;
  foodRecommendations: string[];
  travelTips: string[];
  blogArticles: Array<{ title: string; summary: string; readTime: string; author: string }>;
}

const destinationGuideSchema = new Schema<IDestinationGuide>(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    country: { type: String, required: true, index: true },
    regionType: { type: String, enum: ['Domestic', 'International'], required: true, index: true },
    tagline: { type: String, required: true },
    bestSeason: { type: String, required: true, index: true },
    bestTimeToVisit: { type: String, required: true },
    estimatedDailyBudgetINR: { type: Number, required: true },
    isPopular: { type: Boolean, default: true },
    isTrending: { type: Boolean, default: false },
    coverImage: { type: String, required: true },
    gallery: [{ type: String }],
    placesToVisit: [{ name: String, description: String }],
    thingsToDo: [{ type: String }],
    localTransportation: { type: String, required: true },
    foodRecommendations: [{ type: String }],
    travelTips: [{ type: String }],
    blogArticles: [{ title: String, summary: String, readTime: String, author: String }],
  },
  { timestamps: true }
);

export const DestinationGuide = mongoose.model<IDestinationGuide>('DestinationGuide', destinationGuideSchema);

export interface ISiteContent extends Document {
  key: string;
  section: 'banner' | 'blog' | 'faq' | 'setting' | 'newsletter';
  title: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
  meta?: Record<string, unknown>;
  isActive: boolean;
}

const siteContentSchema = new Schema<ISiteContent>(
  {
    key: { type: String, required: true, unique: true },
    section: { type: String, enum: ['banner', 'blog', 'faq', 'setting', 'newsletter'], required: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    body: { type: String },
    imageUrl: { type: String },
    ctaLabel: { type: String },
    ctaLink: { type: String },
    meta: { type: Schema.Types.Mixed, default: {} },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteContent = mongoose.model<ISiteContent>('SiteContent', siteContentSchema);
