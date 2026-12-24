import { setTimeout } from 'node:timers/promises';
import { inject, injectable } from 'inversify';
import mongoose from 'mongoose';
import { Component } from '../../types/index.js';
import { Logger } from '../logger/index.js';
import { DatabaseClient } from './database-client.interface.js';

const RETRY_COUNT = 5;
const RETRY_DELAY = 1000;
const SELECTION_TIMEOUT = 3000;

@injectable()
export class MongoDatabaseClient implements DatabaseClient {
  constructor(@inject(Component.Logger) private readonly logger: Logger) {}

  public async connect(uri: string): Promise<void> {
    if (mongoose.connection.readyState !== mongoose.ConnectionStates.disconnected) {
      throw new Error('MongoDB client is already connected or busy');
    }

    for (let attempt = 1; attempt <= RETRY_COUNT; attempt++) {
      this.logger.info(`Trying to connect to MongoDB. Attempt ${attempt}/${RETRY_COUNT}`);
      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: SELECTION_TIMEOUT });
        this.logger.info('Database connection established');
        return;
      } catch {
        this.logger.warn(`Failed to connect to MongoDB. Attempt ${attempt}/${RETRY_COUNT}`);
        if (attempt < RETRY_COUNT) {
          await setTimeout(RETRY_DELAY);
        }
      }
    }

    throw new Error('Unable to establish database connection');
  }

  public async disconnect(): Promise<void> {
    if (mongoose.connection.readyState === mongoose.ConnectionStates.disconnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.logger.info('Database connection closed');
    } catch {
      throw new Error('Unable to close database connection');
    }
  }
}
