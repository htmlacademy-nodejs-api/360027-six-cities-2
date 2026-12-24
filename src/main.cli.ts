#!/usr/bin/env node
import 'reflect-metadata';
import { CLIApplication, GenerateCommand, HelpCommand, ImportCommand, VersionCommand } from './cli/index.js';
import { MongoDatabaseClient } from './shared/libs/database-client/index.js';
import { PinoLogger } from './shared/libs/logger/index.js';
import { DefaultUserService, UserModel } from './shared/modules/user/index.js';
import { DefaultOfferService, OfferModel } from './shared/modules/offer/index.js';

async function bootstrap(): Promise<void> {
  const logger = new PinoLogger();
  const databaseClient = new MongoDatabaseClient(logger);
  const userService = new DefaultUserService(logger, UserModel);
  const offerService = new DefaultOfferService(logger, OfferModel);
  const cliApplication = new CLIApplication();
  cliApplication.registerCommands([
    new HelpCommand(),
    new VersionCommand(),
    new ImportCommand(databaseClient, userService, offerService),
    new GenerateCommand(),
  ]);

  await cliApplication.processCommand(process.argv);
}

try {
  await bootstrap();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unknown CLI error');
  process.exitCode = 1;
}
