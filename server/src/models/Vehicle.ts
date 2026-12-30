import mongoose, { Schema, type Document, type Types } from 'mongoose';

/**
 * Customer-registered vehicle (two-wheeler or basic car).
 */
export interface VehicleDocument extends Document {
  ownerId: Types.ObjectId;
  type: 'motorcycle' | 'scooter' | 'ev_scooter' | 'car';
  brand: string;
  modelName: string;
  year: number;
  plateNumber: string;
  odometerKm: number;
  documentExpiry?: Date;
}

const vehicleSchema = new Schema<VehicleDocument>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['motorcycle', 'scooter', 'ev_scooter', 'car'],
      required: true,
    },
    brand: { type: String, required: true, trim: true },
    modelName: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    plateNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    odometerKm: { type: Number, default: 0 },
    documentExpiry: { type: Date },
  },
  { timestamps: true },
);

export const VehicleModel = mongoose.model<VehicleDocument>('Vehicle', vehicleSchema);
