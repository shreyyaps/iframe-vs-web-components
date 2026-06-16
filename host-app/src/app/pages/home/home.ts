import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { HeroComponent } from '../../components/hero/hero';
import { TestimonialsComponent } from '../../components/testimonials/testimonials';
import { MarketplaceLoaderService } from '../../services/marketplace-loader.service';

@Component({
  selector: 'app-home',
  imports: [HeroComponent, TestimonialsComponent],
  // Tell Angular that <marketplace-widget> is a custom element it shouldn't
  // try to resolve as an Angular component.
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero />

    <section class="bg-slate-100 py-20">
      <div class="mx-auto max-w-6xl px-6">
        <div class="mb-8 text-center">
          <h2 class="text-3xl font-bold text-blue-900">Featured Marketplace</h2>
          <p class="mx-auto mt-2 max-w-2xl text-slate-500">
            The storefront below is a <strong>completely separate Angular application</strong>
            running on <code class="rounded bg-slate-200 px-1">localhost:4300</code>, embedded here
            as a Web Component &mdash; no iframe, no Module Federation.
          </p>
        </div>

        @switch (status()) {
          @case ('loading') {
            <div class="rounded-xl border border-blue-200 bg-white py-16 text-center text-slate-500">
              Loading marketplace bundle from localhost:4300&hellip;
            </div>
          }
          @case ('error') {
            <div class="rounded-xl border border-rose-300 bg-rose-50 p-6 text-center text-rose-700">
              <p class="font-semibold">Could not load the marketplace bundle.</p>
              <p class="mt-1 text-sm">
                Start it with <code class="rounded bg-rose-100 px-1">npm run serve:elements</code>
                in the <code>marketplace-widget</code> project (serves on port 4300), then refresh.
              </p>
            </div>
          }
        }

        <!--
          THE EMBED. This is the entire marketplace Angular app.
          theme + customer-id attributes are read inside Angular and shown in
          the widget's own header. Kept mounted across states so the custom
          element upgrades in place once the bundle defines it.
        -->
        <div
          class="overflow-hidden rounded-xl shadow-2xl ring-1 ring-black/5"
          [class.hidden]="status() !== 'ready'">
          <marketplace-widget theme="dark" customer-id="123"></marketplace-widget>
        </div>
      </div>
    </section>

    <app-testimonials />
  `,
})
export class HomeComponent implements OnInit {
  private readonly loader = inject(MarketplaceLoaderService);
  protected readonly status = signal<'loading' | 'ready' | 'error'>('loading');

  ngOnInit(): void {
    this.loader
      .loadMarketplaceScript()
      .then(() => this.status.set('ready'))
      .catch((err) => {
        console.error(err);
        this.status.set('error');
      });
  }
}
