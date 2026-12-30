import mongoose, { Schema, type Document } from 'mongoose';

/**
 * Service and parts catalogue priced in NPR by vehicle type.
 */
export interface ServiceCatalogueDocument extends Document {
  name: string;
  vehicleType: 'motorcycle' | 'scooter' | 'ev_scooter' | 'car';
  basePriceNpr: number;
  estimatedMinutes: number;
  defaultParts: { name: string; priceNpr: number }[];
  active: boolean;
}

const serviceCatalogueSchema = new Schema<ServiceCatalogueDocument>(
  {
    name: { type: String, required: true, trim: true },
    vehicleType: {
      type: String,
      enum: ['motorcycle', 'scooter', 'ev_scooter', 'car'],
      required: true,
    },
    basePriceNpr: { type: Number, required: true, min: 0 },
    estimatedMinutes: { type: Number, required: true, min: 5 },
    defaultParts: [
      {
        name: { type: String, required: true },
        priceNpr: { type: Number, required: true, min: 0 },
      },
    ],
    active: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'service_catalogue' },
);

serviceCatalogueSchema.index({ vehicleType: 1, active: 1 });

export const ServiceCatalogueModel = mongoose.model<ServiceCatalogueDocument>(
  'ServiceCatalogue',
  serviceCatalogueSchema,
);
