import { Schema, Types, model } from 'mongoose';
import { Amenity, City, HousingType, Location, Offer } from '../../types/index.js';
import { UserModel } from '../user/user.entity.js';

export type OfferEntity = Omit<Offer, 'author'> & {
  author: Types.ObjectId;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
};

const locationSchema = new Schema<Location>({
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
}, { _id: false });

const offerSchema = new Schema<OfferEntity>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  postDate: { type: Date, required: true },
  city: { type: String, enum: Object.values(City), required: true },
  previewImage: { type: String, required: true },
  images: { type: [String], required: true },
  isPremium: { type: Boolean, required: true },
  isFavorite: { type: Boolean, required: true },
  rating: { type: Number, required: true },
  type: { type: String, enum: Object.values(HousingType), required: true },
  bedrooms: { type: Number, required: true },
  maxAdults: { type: Number, required: true },
  price: { type: Number, required: true },
  amenities: { type: [String], enum: Object.values(Amenity), required: true },
  author: { type: Schema.Types.ObjectId, ref: UserModel.modelName, required: true },
  commentCount: { type: Number, default: 0 },
  location: { type: locationSchema, required: true },
}, { collection: 'offers', timestamps: true });

export const OfferModel = model<OfferEntity>('Offer', offerSchema);
