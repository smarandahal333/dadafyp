import mongoose, { Schema, type Document, type Types } from 'mongoose';

/**
 * Service provider (mechanic) profile linked to a User account.
 * Includes a 2dsphere index on currentLocation for nearest-provider dispatch.
 */
export interface ProviderDocument extends Document {
  userId: Types.ObjectId;
  approvalStatus: 'pending' | 'approved' | 'suspended';
  currentLocation: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  serviceRadiusKm: number;
  skills: string[];
  ratingAvg: number;
  ratingCount: number;
  acceptanceRate: number;
  dailyJobCap: number;
  isOnline: boolean;
}

const providerSchema = new Schema<ProviderDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'suspended'],
      default: 'pending',
    },
    currentLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [85.324, 27.7172] }, // Kathmandu default
    },
    serviceRadiusKm: { type: Number, default: 10 },
    skills: { type: [String], default: [] },
    ratingAvg: { type: Number, default: 5.0 },
    ratingCount: { type: Number, default: 0 },
    acceptanceRate: { type: Number, default: 1.0 },
    dailyJobCap: { type: Number, default: 6 },
    isOnline: { type: Boolean, default: false },
  },
  { timestamps: true },
);

providerSchema.index({ currentLocation: '2dsphere' });
providerSchema.index({ approvalStatus: 1, isOnline: 1 });

export const ProviderModel = mongoose.model<ProviderDocument>('Provider', providerSchema);
