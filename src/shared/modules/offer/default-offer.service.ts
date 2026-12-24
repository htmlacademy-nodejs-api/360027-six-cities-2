import { inject, injectable } from 'inversify';
import { HydratedDocument, Model } from 'mongoose';
import { Logger } from '../../libs/logger/index.js';
import { Component } from '../../types/index.js';
import { OfferEntity } from './offer.entity.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { OfferService } from './offer-service.interface.js';

@injectable()
export class DefaultOfferService implements OfferService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.OfferModel) private readonly offerModel: Model<OfferEntity>,
  ) {}

  public async create(dto: CreateOfferDto): Promise<HydratedDocument<OfferEntity>> {
    const document = await this.offerModel.create(dto);
    this.logger.info('Offer created');
    return document;
  }

  public async findById(offerId: string): Promise<HydratedDocument<OfferEntity> | null> {
    return this.offerModel.findById(offerId).exec();
  }
}
