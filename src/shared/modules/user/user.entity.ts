import { Schema, model } from 'mongoose';
import { User, UserType } from '../../types/index.js';

export type UserEntity = User & {
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

const userSchema = new Schema<UserEntity>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatarPath: { type: String },
  type: { type: String, required: true, enum: Object.values(UserType) },
  passwordHash: { type: String, required: true, select: false },
}, { collection: 'users', timestamps: true });

export const UserModel = model<UserEntity>('User', userSchema);
