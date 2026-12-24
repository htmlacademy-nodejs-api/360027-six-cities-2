import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { TSVSeparator } from '../../constants/tsv-separator.constant.js';
import { Amenity, City, HousingType, Offer, UserType } from '../../types/index.js';
import { FileReader } from './file-reader.interface.js';

function parseOffer(row: string): Offer {
  const [
    title,
    description,
    postDate,
    city,
    previewImage,
    images,
    isPremium,
    isFavorite,
    rating,
    type,
    bedrooms,
    maxAdults,
    price,
    amenities,
    authorName,
    authorEmail,
    authorAvatarPath,
    authorType,
    latitude,
    longitude,
  ] = row.split(TSVSeparator.Column);

  return {
    title,
    description,
    postDate: new Date(postDate),
    city: city as City,
    previewImage,
    images: images.split(TSVSeparator.List),
    isPremium: isPremium === 'true',
    isFavorite: isFavorite === 'true',
    rating: Number.parseFloat(rating),
    type: type as HousingType,
    bedrooms: Number.parseInt(bedrooms, 10),
    maxAdults: Number.parseInt(maxAdults, 10),
    price: Number.parseInt(price, 10),
    amenities: amenities.split(TSVSeparator.List) as Amenity[],
    author: {
      name: authorName,
      email: authorEmail,
      avatarPath: authorAvatarPath || undefined,
      type: authorType as UserType,
    },
    location: {
      latitude: Number.parseFloat(latitude),
      longitude: Number.parseFloat(longitude),
    },
  };
}

export class TSVFileReader implements FileReader {
  constructor(
    private readonly filename: string
  ) {}

  public async *read(): AsyncGenerator<Offer> {
    const input = createReadStream(this.filename);
    const lines = createInterface({ input, crlfDelay: Infinity });

    try {
      for await (const line of lines) {
        if (line.trim()) {
          yield parseOffer(line);
        }
      }
    } finally {
      lines.close();
      input.destroy();
    }
  }
}
