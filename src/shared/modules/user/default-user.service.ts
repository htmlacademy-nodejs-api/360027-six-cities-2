import { randomBytes, scrypt } from 'node:crypto';
import { inject, injectable } from 'inversify';
import { HydratedDocument, Model } from 'mongoose';
import { Logger } from '../../libs/logger/index.js';
import { Component } from '../../types/index.js';
import { UserEntity } from './user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UserService } from './user-service.interface.js';

const SALT_LENGTH = 16;
const KEY_LENGTH = 64;
const PasswordLength = { Min: 6, Max: 12 } as const;
const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 } as const;

async function hashPassword(password: string, salt: string): Promise<string> {
  if (password.length < PasswordLength.Min || password.length > PasswordLength.Max || !salt.trim()) {
    throw new Error('Invalid user password or salt');
  }

  const randomSalt = randomBytes(SALT_LENGTH).toString('hex');
  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, `${salt}:${randomSalt}`, KEY_LENGTH, SCRYPT_OPTIONS, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
  return `scrypt$${randomSalt}$${key.toString('hex')}`;
}

@injectable()
export class DefaultUserService implements UserService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.UserModel) private readonly userModel: Model<UserEntity>,
  ) {}

  public async create(dto: CreateUserDto, salt: string): Promise<HydratedDocument<UserEntity>> {
    const { password, ...user } = dto;
    const passwordHash = await hashPassword(password, salt);
    await this.userModel.init();
    const document = await this.userModel.create({ ...user, passwordHash });
    this.logger.info('User created');
    return document;
  }

  public async findById(userId: string): Promise<HydratedDocument<UserEntity> | null> {
    return this.userModel.findById(userId).exec();
  }

  public async findByEmail(email: string): Promise<HydratedDocument<UserEntity> | null> {
    return this.userModel.findOne({ email }).exec();
  }

  public async findOrCreate(dto: CreateUserDto, salt: string): Promise<HydratedDocument<UserEntity>> {
    const user = await this.findByEmail(dto.email);
    return user ?? this.create(dto, salt);
  }
}
