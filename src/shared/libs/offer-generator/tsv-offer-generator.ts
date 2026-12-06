import { TSVSeparator } from '../../constants/tsv-separator.constant.js';
import { Amenity, City, HousingType, Location, MockServerData } from '../../types/index.js';

const IMAGES_COUNT = 6;
const MAX_POST_AGE_DAYS = 7;
const MS_IN_DAY = 24 * 60 * 60 * 1000;
const LOCATION_OFFSET = 0.02;
const COORDINATE_DIGITS = 6;
const MIN_AMENITIES_COUNT = 1;
const AMENITIES = Object.values(Amenity);

const Rating = {
  Min: 0,
  Max: 5,
  Digits: 1,
} as const;

const Bedrooms = {
  Min: 1,
  Max: 8,
} as const;

const Adults = {
  Min: 1,
  Max: 10,
} as const;

const Price = {
  Min: 100,
  Max: 100000,
} as const;

const CityLocation: Record<City, Location> = {
  [City.Paris]: { latitude: 48.85661, longitude: 2.351499 },
  [City.Cologne]: { latitude: 50.938361, longitude: 6.959974 },
  [City.Brussels]: { latitude: 50.846557, longitude: 4.351697 },
  [City.Amsterdam]: { latitude: 52.370216, longitude: 4.895168 },
  [City.Hamburg]: { latitude: 53.550341, longitude: 10.000654 },
  [City.Dusseldorf]: { latitude: 51.225402, longitude: 6.776314 },
};

function getRandomNumber(min: number, max: number, digits = 0): number {
  return Number((Math.random() * (max - min) + min).toFixed(digits));
}

function getRandomItem<T>(items: T[]): T {
  return items[getRandomNumber(0, items.length - 1)];
}

function getRandomItems<T>(items: T[], count: number): T[] {
  return [...items]
    .sort(() => getRandomNumber(-1, 1))
    .slice(0, count);
}

function getRandomCoordinate(center: number): number {
  return getRandomNumber(center - LOCATION_OFFSET, center + LOCATION_OFFSET, COORDINATE_DIGITS);
}

export class TSVOfferGenerator {
  constructor(
    private readonly mockData: MockServerData
  ) {}

  public generate(): string {
    const title = getRandomItem(this.mockData.titles);
    const description = getRandomItem(this.mockData.descriptions);
    const daysAgo = getRandomNumber(0, MAX_POST_AGE_DAYS);
    const postDate = new Date(Date.now() - daysAgo * MS_IN_DAY).toISOString();
    const city = getRandomItem(Object.values(City));
    const previewImage = getRandomItem(this.mockData.images);
    const images = getRandomItems(this.mockData.images, IMAGES_COUNT).join(TSVSeparator.List);
    const isPremium = getRandomItem([true, false]);
    const isFavorite = getRandomItem([true, false]);
    const rating = getRandomNumber(Rating.Min, Rating.Max, Rating.Digits);
    const type = getRandomItem(Object.values(HousingType));
    const bedrooms = getRandomNumber(Bedrooms.Min, Bedrooms.Max);
    const maxAdults = getRandomNumber(Adults.Min, Adults.Max);
    const price = getRandomNumber(Price.Min, Price.Max);
    const amenitiesCount = getRandomNumber(MIN_AMENITIES_COUNT, AMENITIES.length);
    const amenities = getRandomItems(AMENITIES, amenitiesCount).join(TSVSeparator.List);
    const author = getRandomItem(this.mockData.users);
    const latitude = getRandomCoordinate(CityLocation[city].latitude);
    const longitude = getRandomCoordinate(CityLocation[city].longitude);

    return [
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
      author.name,
      author.email,
      author.avatarPath ?? '',
      author.type,
      latitude,
      longitude,
    ].join(TSVSeparator.Column);
  }
}
