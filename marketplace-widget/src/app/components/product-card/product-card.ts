import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-product-card',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-700 bg-[#232f3e] p-3 transition hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/10">
      <!-- "image" -->
      <div
        class="relative mb-3 flex aspect-square items-center justify-center rounded-md bg-gradient-to-br text-6xl"
        [class]="product.accent">
        <span>{{ product.emoji }}</span>
        @if (discount() > 0) {
          <span class="absolute left-2 top-2 rounded bg-rose-600 px-1.5 py-0.5 text-xs font-bold text-white">
            -{{ discount() }}%
          </span>
        }
      </div>

      <div class="text-[11px] uppercase tracking-wide text-gray-400">{{ product.brand }}</div>
      <h3 class="line-clamp-2 text-sm font-medium text-gray-100">{{ product.title }}</h3>
      <p class="mt-1 line-clamp-2 text-xs text-gray-400">{{ product.description }}</p>

      <!-- rating -->
      <div class="mt-1 flex items-center gap-1 text-xs">
        <span class="text-amber-400">{{ stars() }}</span>
        <span class="text-gray-300">{{ product.rating }}</span>
        <span class="text-sky-400">({{ product.reviews | number }})</span>
      </div>

      <!-- 14-point price-history sparkline (lots of nodes on purpose) -->
      <div class="mt-2 flex h-8 items-end gap-0.5" aria-hidden="true">
        @for (h of bars(); track $index) {
          <span class="flex-1 rounded-sm bg-sky-500/40" [style.height.%]="h"></span>
        }
      </div>

      <!-- price -->
      <div class="mt-2 flex items-baseline gap-2 text-gray-100">
        <span class="text-xs">$</span>
        <span class="text-2xl font-semibold">{{ whole() }}</span>
        <span class="text-xs">{{ cents() }}</span>
        @if (discount() > 0) {
          <span class="text-xs text-gray-500 line-through">\${{ product.oldPrice }}</span>
        }
      </div>

      @if (product.prime) {
        <div class="mt-1 text-xs font-semibold text-sky-400">✓ prime FREE delivery</div>
      }

      <button
        type="button"
        (click)="cart.add(product)"
        class="mt-auto w-full rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-gray-900 transition hover:bg-amber-300 active:scale-[0.98]">
        Add to Cart
      </button>
    </article>
  `,
})
export class ProductCardComponent {
  private readonly _product = signal<Product | null>(null);

  @Input({ required: true })
  set product(value: Product) {
    this._product.set(value);
  }
  get product(): Product {
    return this._product()!;
  }

  protected readonly cart = inject(CartService);

  protected readonly stars = computed(() => {
    const full = Math.round(this.product.rating);
    return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
  });

  protected readonly whole = computed(() => Math.floor(this.product.price).toString());

  protected readonly cents = computed(() =>
    Math.round((this.product.price % 1) * 100)
      .toString()
      .padStart(2, '0'),
  );

  protected readonly discount = computed(() => {
    const p = this.product;
    if (!p.oldPrice || p.oldPrice <= p.price) return 0;
    return Math.round((1 - p.price / p.oldPrice) * 100);
  });

  // Normalise the price history into 0-100% bar heights.
  protected readonly bars = computed(() => {
    const h = this.product.priceHistory;
    const max = Math.max(...h, 1);
    return h.map((v) => Math.max(8, Math.round((v / max) * 100)));
  });
}
