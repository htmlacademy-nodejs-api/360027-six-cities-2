import { HydratedDocument } from 'mongoose';
import { UserEntity } from './user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';

export interface UserService {
  create(dto: CreateUserDto, salt: string): Promise<HydratedDocument<UserEntity>>;
  findById(userId: string): Promise<HydratedDocument<UserEntity> | null>;
  findByEmail(email: string): Promise<HydratedDocument<UserEntity> | null>;
  findOrCreate(dto: CreateUserDto, salt: string): Promise<HydratedDocument<UserEntity>>;
}
