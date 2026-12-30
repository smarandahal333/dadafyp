import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { BookingModel } from '../models/Booking.js';
import { ComplaintModel } from '../models/Complaint.js';
import { ProviderModel } from '../models/Provider.js';
import { RefreshTokenModel } from '../models/RefreshToken.js';
import { ServiceCatalogueModel } from '../models/ServiceCatalogue.js';
import { UserModel } from '../models/User.js';
import { VehicleModel } from '../models/Vehicle.js';

const STARTER_SERVICES = [
  {
    name: 'Routine service',
    vehicleType: 'motorcycle',
    basePriceNpr: 1200,
    estimatedMinutes: 50,
    defaultParts: [{ name: 'Engine oil', priceNpr: 450 }],
    active: true,
  },
  {
    name: 'Oil change',
    vehicleType: 'motorcycle',
    basePriceNpr: 800,
    estimatedMinutes: 30,
    defaultParts: [{ name: 'Engine oil', priceNpr: 450 }],
    active: true,
  },
  {
    name: 'Safety check',
    vehicleType: 'motorcycle',
    basePriceNpr: 650,
    estimatedMinutes: 25,
    defaultParts: [],
    active: true,
  },
  {
    name: 'Battery check',
    vehicleType: 'scooter',
    basePriceNpr: 500,
    estimatedMinutes: 25,
    defaultParts: [],
    active: true,
  },
] as const;

async function initDb(): Promise<void> {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  await mongoose.connect(env.MONGODB_URI);

  const models = [
    UserModel,
    RefreshTokenModel,
    ProviderModel,
    VehicleModel,
    ServiceCatalogueModel,
    BookingModel,
    ComplaintModel,
  ];

  // Create collections and sync all schema indexes (including 2dsphere and unique indexes)
  for (const model of models) {
    await model.createCollection();
    await model.syncIndexes();
  }

  // Insert basic starter service catalogue items only if the collection is empty
  const existingCount = await ServiceCatalogueModel.countDocuments();
  if (existingCount === 0) {
    await ServiceCatalogueModel.insertMany(STARTER_SERVICES);
  }

  const collections = await mongoose.connection.db!.listCollections().toArray();
  console.log(
    'Initialized collections:',
    collections.map((c) => c.name).sort().join(', '),
  );
  console.log('Service catalogue count:', await ServiceCatalogueModel.countDocuments());

  await mongoose.disconnect();
}

initDb().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
