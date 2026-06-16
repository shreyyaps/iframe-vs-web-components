import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';

/**
 * Zoneless change detection (stable in Angular 20) means we don't ship zone.js.
 * That lets the production build emit a single, self-contained `main.js` with
 * no separate `polyfills.js` — exactly what we want to drop into a host page.
 */
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection()],
};
