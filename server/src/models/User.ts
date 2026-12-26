import mongoose, { Schema, type Document } from 'mongoose';
import type { UserRole } from '../types/auth.js';

export interface UserDocument extends Document {
  phone: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  phoneVerified: boolean;
  createdAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    phone: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
      default: 'customer',
      required: true,
    },
    passwordHash: { type: String, required: true },
    phoneVerified: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: true } },
);

export const UserModel = mongoose.model<UserDocument>('User', userSchema);
