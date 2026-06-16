import { Injectable } from '@angular/core';

/**
 * Loads the marketplace-widget's JavaScript bundle from its own dev/prod server
 * (http://localhost:4300/main.js) at runtime and injects it into the page once.
 *
 * Once the bundle runs, it calls customElements.define('marketplace-widget', ...),
 * after which any <marketplace-widget> tag already in the DOM upgrades and boots
 * the entire Angular marketplace app inside it. No iframe, no Module Federation,
 * no shared build — just a script tag and a custom element.
 */
@Injectable({ providedIn: 'root' })
export class MarketplaceLoaderService {
  private static readonly SRC = 'http://localhost:4300/main.js';
  private loadPromise?: Promise<void>;

  loadMarketplaceScript(): Promise<void> {
    // 1. Already defined (e.g. navigated back to Home) -> nothing to do.
    if (customElements.get('marketplace-widget')) {
      return Promise.resolve();
    }

    // 2. Load in flight or already done -> reuse the same promise (load once).
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise<void>((resolve, reject) => {
      // Guard against a tag that already exists from a previous attempt.
      const existing = document.querySelector<HTMLScriptElement>(
        `script[src="${MarketplaceLoaderService.SRC}"]`,
      );
      if (existing) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = MarketplaceLoaderService.SRC;
      script.type = 'module';
      script.onload = () => resolve();
      script.onerror = () =>
        reject(
          new Error(
            'Failed to load marketplace-widget bundle. Is it running on http://localhost:4300?',
          ),
        );
      document.body.appendChild(script);
    });

    return this.loadPromise;
  }
}
