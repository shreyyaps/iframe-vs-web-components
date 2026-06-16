import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { App } from './app/app';
import { appConfig } from './app/app.config';

/**
 * Instead of bootstrapApplication(App) into <app-root>, we:
 *   1. create a standalone Angular application environment (no root component)
 *   2. wrap the root <App> component as a browser-native custom element
 *   3. register it as <marketplace-widget>
 *
 * The whole Angular app now lives behind that single tag. No routes are
 * exposed to the outside world; the entire UI renders inside the element.
 */
(async () => {
  const app = await createApplication(appConfig);

  const MarketplaceElement = createCustomElement(App, { injector: app.injector });

  if (!customElements.get('marketplace-widget')) {
    customElements.define('marketplace-widget', MarketplaceElement);
  }
})().catch((err) => console.error('[marketplace-widget] failed to bootstrap', err));
