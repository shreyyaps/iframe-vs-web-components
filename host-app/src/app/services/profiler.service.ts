import { Injectable, inject } from '@angular/core';
import { MarketplaceLoaderService } from './marketplace-loader.service';

export interface PerfStep {
  label: string;
  ms: number | null;
}

export interface PerfMetrics {
  approach: string;
  instances: number;
  steps: PerfStep[];
  totalMs: number;
  /** Average wall-clock cost to bring up ONE additional instance. */
  perInstanceMs: number;
  /** DOM nodes added to / reachable from the HOST document. */
  hostDomNodes: number;
  /** usedJSHeapSize delta in the HOST context (Chrome only; null otherwise). */
  hostHeapDeltaMB: number | null;
  bundleKB: number | null;
  notes: string[];
}

const MARKETPLACE_ORIGIN = 'http://localhost:4300';
const IFRAME_SRC = `${MARKETPLACE_ORIGIN}/`;
const BUNDLE_URL = `${MARKETPLACE_ORIGIN}/main.js`;

@Injectable({ providedIn: 'root' })
export class ProfilerService {
  private readonly loader = inject(MarketplaceLoaderService);

  /** Mount `count` Angular-Elements custom elements and time the batch. */
  async profileWebComponent(container: HTMLElement, count: number): Promise<PerfMetrics> {
    container.replaceChildren();
    const heap0 = this.heap();
    const t0 = performance.now();

    const alreadyDefined = !!customElements.get('marketplace-widget');

    const tScript0 = performance.now();
    await this.loader.loadMarketplaceScript(); // loads :4300/main.js ONCE for all instances
    const tScript1 = performance.now();

    const els: HTMLElement[] = [];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('marketplace-widget');
      el.setAttribute('theme', 'dark');
      el.setAttribute('customer-id', `PERF-WC-${i + 1}`);
      el.style.display = 'block';
      el.style.height = '420px';
      container.appendChild(el);
      els.push(el);
    }

    // Wait until every instance has rendered inside its shadow root.
    await this.waitFor(() =>
      els.every((el) => {
        const sr = (el as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot;
        return !!sr && !!sr.querySelector('app-product-card');
      }),
    );
    const tRender = performance.now();

    const hostDomNodes = els.reduce((sum, el) => {
      const sr = (el as HTMLElement & { shadowRoot: ShadowRoot }).shadowRoot;
      return sum + sr.querySelectorAll('*').length;
    }, 0);

    return {
      approach: 'Web Component (Angular Elements)',
      instances: count,
      steps: [
        {
          label: alreadyDefined
            ? 'Load runtime (cached + already defined) ×1'
            : 'Load runtime + customElements.define ×1',
          ms: round(tScript1 - tScript0),
        },
        { label: `Mount + render ${count} instance(s)`, ms: round(tRender - tScript1) },
      ],
      totalMs: round(tRender - t0),
      perInstanceMs: round((tRender - tScript1) / count),
      hostDomNodes,
      hostHeapDeltaMB: this.deltaMB(heap0, this.heap()),
      bundleKB: this.bundleKB(),
      notes: [
        'ONE Angular runtime + ONE catalog generation, shared by every instance.',
        'Extra instances only pay for rendering — the framework is already warm.',
        'All DOM lives in the host (node count is high), but memory/CPU are shared.',
      ],
    };
  }

  /** Mount `count` <iframe>s and time the batch. */
  async profileIframe(container: HTMLElement, count: number): Promise<PerfMetrics> {
    container.replaceChildren();
    const heap0 = this.heap();
    const t0 = performance.now();

    let readyCount = 0;
    let resolveReady: (t: number) => void;
    const allReady = new Promise<number>((resolve) => (resolveReady = resolve));
    const onMessage = (e: MessageEvent) => {
      if (e.origin === MARKETPLACE_ORIGIN && e.data?.type === 'marketplace:ready') {
        readyCount++;
        if (readyCount >= count) {
          window.removeEventListener('message', onMessage);
          resolveReady(performance.now());
        }
      }
    };
    window.addEventListener('message', onMessage);

    const loadPromises: Promise<number>[] = [];
    for (let i = 0; i < count; i++) {
      const iframe = document.createElement('iframe');
      iframe.title = `marketplace (iframe ${i + 1})`;
      iframe.style.width = '100%';
      iframe.style.height = '420px';
      iframe.style.border = '0';
      iframe.style.display = 'block';
      loadPromises.push(
        new Promise<number>((resolve) =>
          iframe.addEventListener('load', () => resolve(performance.now()), { once: true }),
        ),
      );
      iframe.src = IFRAME_SRC;
      container.appendChild(iframe);
    }

    const loadTimes = await Promise.all(loadPromises);
    const tLoad = Math.max(...loadTimes);

    let tRendered: number;
    try {
      tRendered = await Promise.race([allReady, this.timeoutAfter(20000)]);
    } catch {
      window.removeEventListener('message', onMessage);
      tRendered = tLoad; // fall back to load event if pings didn't all arrive
    }

    return {
      approach: 'iframe (separate document)',
      instances: count,
      steps: [
        { label: `${count} iframe "load" event(s)`, ms: round(tLoad - t0) },
        { label: `${count} marketplace(s) rendered (postMessage)`, ms: round(tRendered - t0) },
      ],
      totalMs: round(tRendered - t0),
      perInstanceMs: round((tRendered - t0) / count),
      hostDomNodes: count, // from the host's view: just N <iframe> nodes
      hostHeapDeltaMB: this.deltaMB(heap0, this.heap()),
      bundleKB: null, // host cannot read a cross-origin iframe's sub-resources
      notes: [
        'EACH iframe boots a FULL duplicate Angular runtime + regenerates the catalog.',
        'Cost scales (almost) linearly with the number of embeds.',
        'Their memory lives in separate renderers, so it is invisible to the host heap.',
        'Host cannot read their DOM (cross-origin); only postMessage crosses the boundary.',
      ],
    };
  }

  // ---- helpers -------------------------------------------------------------

  private heap(): number | null {
    const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    return mem ? mem.usedJSHeapSize : null;
  }

  private deltaMB(a: number | null, b: number | null): number | null {
    if (a == null || b == null) return null;
    return round((b - a) / (1024 * 1024));
  }

  private bundleKB(): number | null {
    const entry = performance.getEntriesByName(BUNDLE_URL).at(-1) as
      | PerformanceResourceTiming
      | undefined;
    if (!entry) return null;
    const bytes = entry.transferSize || entry.encodedBodySize || 0;
    return bytes ? round(bytes / 1024) : null;
  }

  private waitFor(cond: () => boolean, timeoutMs = 20000): Promise<void> {
    return new Promise((resolve, reject) => {
      const start = performance.now();
      const tick = () => {
        if (cond()) return resolve();
        if (performance.now() - start > timeoutMs) return reject(new Error('render timeout'));
        requestAnimationFrame(tick);
      };
      tick();
    });
  }

  private timeoutAfter(ms: number): Promise<never> {
    return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
  }
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}
