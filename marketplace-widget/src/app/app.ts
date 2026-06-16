import {
  ChangeDetectionStrategy,
  Component,
  Input,
  ViewEncapsulation,
  afterNextRender,
  computed,
  signal,
} from '@angular/core';
import { CartComponent } from './components/cart/cart';
import { HeaderComponent } from './components/header/header';
import { ProductGridComponent } from './components/product-grid/product-grid';

@Component({
  selector: 'app-root',
  // ShadowDom moves the whole app into a shadow root, so host-app styles
  // can never leak in and the marketplace styles can never leak out.
  encapsulation: ViewEncapsulation.ShadowDom,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderComponent, ProductGridComponent, CartComponent],
  styleUrl: './app.css',
  template: `
    <div [class]="rootClasses()">
      <app-header [theme]="theme()" [customerId]="customerId()" />

      <!-- Scroll region: the widget owns its own scroll so the cart drawer
           (absolutely positioned) is always contained inside the component. -->
      <div class="relative flex-1 overflow-y-auto">
        <app-product-grid />

        <footer class="mt-8 border-t border-gray-700 bg-[#131921] px-4 py-6 text-center text-xs text-gray-400">
          marketplace-widget — a standalone Angular app shipped as a Web Component
          &lt;marketplace-widget&gt;. Rendered inside Shadow DOM.
        </footer>
      </div>

      <!-- Cart drawer lives at the widget root and is positioned against it. -->
      <app-cart />
    </div>
  `,
})
export class App {
  // Backing signals so the OnPush / zoneless tree reacts when the host
  // changes the <marketplace-widget> attributes at runtime.
  protected readonly theme = signal('dark');
  protected readonly customerId = signal('');

  /** Attribute: theme="dark" | "light" */
  @Input('theme')
  set themeInput(value: string) {
    this.theme.set(value || 'dark');
  }

  /** Attribute: customer-id="123" */
  @Input('customer-id')
  set customerIdInput(value: string) {
    this.customerId.set(value ?? '');
  }

  constructor() {
    // When this app runs inside an <iframe> (i.e. NOT embedded as a Web
    // Component in the top document), tell the parent the moment we've
    // rendered so the host can profile iframe time-to-render.
    afterNextRender(() => {
      if (window.parent !== window) {
        window.parent.postMessage({ type: 'marketplace:ready' }, '*');
      }
    });
  }

  protected readonly rootClasses = computed(() => {
    // `relative` + `overflow-hidden` make this the positioning/clipping context
    // for the cart drawer; `h-screen` + flex column give the widget its own
    // scroll area so nothing escapes into the host page.
    const base = 'relative flex h-screen flex-col overflow-hidden font-sans antialiased';
    return this.theme() === 'light'
      ? `${base} bg-gray-100 text-gray-900`
      : `${base} bg-[#0f1620] text-gray-100`;
  });
}
