import 'reflect-metadata';
import { Container } from 'inversify';
import { RestApplication } from './rest/index.js';
import { createRestApplicationContainer } from './rest/rest.container.js';
import { createUserContainer } from './shared/modules/user/index.js';
import { createOfferContainer } from './shared/modules/offer/index.js';
import { Component } from './shared/types/index.js';

async function bootstrap(): Promise<void> {
  const container = Container.merge(
    createRestApplicationContainer(),
    createUserContainer(),
    createOfferContainer(),
  );
  const application = container.get<RestApplication>(Component.RestApplication);
  await application.init();
}

try {
  await bootstrap();
} catch (error) {
  console.error('Application initialization failed:', error instanceof Error ? error.message : 'Unknown error');
  process.exitCode = 1;
}
