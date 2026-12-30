import mongoose, { Schema, type Document, type Types } from 'mongoose';

/**
 * Core booking & job-verification document.
 * Quote, extra-work requests, arrival code, photos, event log, and invoice are embedded
 * so each booking is read and updated as one consistent unit.
 */
export interface BookingDocument extends Document {
  jobCode: string;
  customerId: Types.ObjectId;
  providerId?: Types.ObjectId;
  vehicleId: Types.ObjectId;
  serviceLocation: {
    address: string;
    coordinates: [number, number]; // [longitude, latitude]
  };
  scheduledSlot: {
    date: string;
    window: string;
  };
  lockedQuote: {
    items: { label: string; amountNpr: number }[];
    totalNpr: number;
    sha256Hash: string;
  };
  extraWorkRequests: {
    title: string;
    reason: string;
    amountNpr: number;
    photoUrl: string;
    status: 'pending' | 'approved' | 'declined';
  }[];
  arrivalCode?: {
    codeHash: string;
    expiresAt: Date;
    usedAt?: Date;
  };
  photos: {
    stage: 'before' | 'after' | 'extra';
    url: string;
    pHash?: string;
    capturedAt: Date;
  }[];
  eventLog: {
    status: string;
    actorRole: 'customer' | 'provider' | 'admin' | 'system';
    timestamp: Date;
    prevHash: string;
    hmacSha256: string;
  }[];
  verificationResult?: {
    status: 'verified' | 'verified_with_flag' | 'needs_review';
    reasons: string[];
  };
  invoice?: {
    lines: { label: string; amountNpr: number }[];
    totalNpr: number;
    paymentMethod: 'khalti' | 'esewa' | 'cash';
    paymentStatus: 'unpaid' | 'paid';
  };
  status:
    | 'requested'
    | 'matching'
    | 'assigned'
    | 'on_my_way'
    | 'arrived'
    | 'working'
    | 'completed'
    | 'cancelled';
}

const bookingSchema = new Schema<BookingDocument>(
  {
    jobCode: { type: String, required: true, unique: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider' },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    serviceLocation: {
      address: { type: String, required: true },
      coordinates: { type: [Number], required: true },
    },
    scheduledSlot: {
      date: { type: String, required: true },
      window: { type: String, required: true },
    },
    lockedQuote: {
      items: [{ label: String, amountNpr: Number }],
      totalNpr: { type: Number, required: true },
      sha256Hash: { type: String, required: true },
    },
    extraWorkRequests: [
      {
        title: String,
        reason: String,
        amountNpr: Number,
        photoUrl: String,
        status: { type: String, enum: ['pending', 'approved', 'declined'], default: 'pending' },
      },
    ],
    arrivalCode: {
      codeHash: String,
      expiresAt: Date,
      usedAt: Date,
    },
    photos: [
      {
        stage: { type: String, enum: ['before', 'after', 'extra'] },
        url: String,
        pHash: String,
        capturedAt: Date,
      },
    ],
    eventLog: [
      {
        status: String,
        actorRole: { type: String, enum: ['customer', 'provider', 'admin', 'system'] },
        timestamp: Date,
        prevHash: String,
        hmacSha256: String,
      },
    ],
    verificationResult: {
      status: { type: String, enum: ['verified', 'verified_with_flag', 'needs_review'] },
      reasons: [String],
    },
    invoice: {
      lines: [{ label: String, amountNpr: Number }],
      totalNpr: Number,
      paymentMethod: { type: String, enum: ['khalti', 'esewa', 'cash'] },
      paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    },
    status: {
      type: String,
      enum: [
        'requested',
        'matching',
        'assigned',
        'on_my_way',
        'arrived',
        'working',
        'completed',
        'cancelled',
      ],
      default: 'requested',
    },
  },
  { timestamps: true },
);

bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ providerId: 1, status: 1 });

export const BookingModel = mongoose.model<BookingDocument>('Booking', bookingSchema);
