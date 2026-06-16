import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full items-stretch overflow-hidden rounded-md shadow-sm">
      <select
        class="hidden shrink-0 rounded-l-md border-r border-gray-300 bg-gray-100 px-3 text-sm text-gray-700 sm:block">
        <option>All</option>
      </select>
      <input
        type="text"
        [value]="products.query()"
        (input)="onSearch($event)"
        placeholder="Search Marketplace"
        class="w-full border-0 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none"
        aria-label="Search products" />
      <button
        type="button"
        class="flex items-center justify-center bg-amber-400 px-5 text-gray-900 transition hover:bg-amber-300"
        aria-label="Search">
        🔍
      </button>
    </div>
  `,
})
export class SearchComponent {
  protected readonly products = inject(ProductService);

  onSearch(event: Event): void {
    this.products.setQuery((event.target as HTMLInputElement).value);
  }
}
