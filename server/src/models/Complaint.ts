import mongoose, { Schema, type Document, type Types } from 'mongoose';

/**
 * Customer complaint linked to a booking for admin review.
 */
export interface ComplaintDocument extends Document {
  caseCode: string;
  bookingId: Types.ObjectId;
  customerId: Types.ObjectId;
  category: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved' | 'escalated';
}

const complaintSchema = new Schema<ComplaintDocument>(
  {
    caseCode: { type: String, required: true, unique: true, trim: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['open', 'in_review', 'resolved', 'escalated'],
      default: 'open',
    },
  },
  { timestamps: true },
);

export const ComplaintModel = mongoose.model<ComplaintDocument>('Complaint', complaintSchema);
