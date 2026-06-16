import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { ProductCardComponent } from '../product-card/product-card';

@Component({
  selector: 'app-product-grid',
  imports: [ProductCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="mx-auto max-w-7xl px-4 py-6">
      <div class="mb-4 flex items-baseline justify-between">
        <h2 class="text-lg font-semibold text-gray-100">
          @if (products.query()) {
            Results for "<span class="text-amber-400">{{ products.query() }}</span>"
          } @else {
            Today's Deals
          }
        </h2>
        <span class="text-sm text-gray-400">{{ products.filtered().length }} items</span>
      </div>

      @if (products.filtered().length) {
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          @for (product of products.filtered(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      } @else {
        <div class="rounded-lg border border-dashed border-gray-600 py-16 text-center text-gray-400">
          No products match your search.
        </div>
      }
    </section>
  `,
})
export class ProductGridComponent {
  protected readonly products = inject(ProductService);
}
