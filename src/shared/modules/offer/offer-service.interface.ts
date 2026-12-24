import { HydratedDocument } from 'mongoose';
import { OfferEntity } from './offer.entity.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';

export interface OfferService {
  create(dto: CreateOfferDto): Promise<HydratedDocument<OfferEntity>>;
  findById(offerId: string): Promise<HydratedDocument<OfferEntity> | null>;
}
