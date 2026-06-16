import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { SearchComponent } from '../search/search';

@Component({
  selector: 'app-header',
  imports: [SearchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="sticky top-0 z-20 bg-[#131921] text-white">
      <!-- top row -->
      <div class="flex items-center gap-3 px-4 py-2">
        <!-- logo -->
        <div class="flex items-baseline gap-0.5 rounded px-2 py-1 ring-1 ring-transparent hover:ring-white/40">
          <span class="text-2xl font-bold tracking-tight">marketplace</span>
          <span class="text-2xl font-bold text-amber-400">.</span>
        </div>

        <!-- deliver to / customer -->
        <div class="hidden flex-col leading-tight md:flex">
          <span class="text-xs text-gray-300">Hello,</span>
          <span class="text-sm font-semibold">Customer #{{ customerId || 'guest' }}</span>
        </div>

        <!-- search -->
        <div class="flex-1 px-2">
          <app-search />
        </div>

        <!-- attribute badges (proof the host attributes reached Angular) -->
        <div class="hidden items-center gap-2 lg:flex">
          <span class="rounded-full bg-white/10 px-3 py-1 text-xs">
            theme: <span class="font-semibold text-amber-400">{{ theme }}</span>
          </span>
          <span class="rounded-full bg-white/10 px-3 py-1 text-xs">
            customer-id: <span class="font-semibold text-sky-400">{{ customerId || '—' }}</span>
          </span>
        </div>

        <!-- cart -->
        <button
          type="button"
          (click)="cart.toggle()"
          class="relative flex items-center gap-1 rounded px-3 py-2 ring-1 ring-transparent hover:ring-white/40"
          aria-label="Open cart">
          <span class="text-2xl">🛒</span>
          <span class="hidden text-sm font-semibold sm:inline">Cart</span>
          <span
            class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-xs font-bold text-gray-900">
            {{ cart.count() }}
          </span>
        </button>
      </div>

      <!-- bottom nav row -->
      <nav class="flex items-center gap-4 bg-[#232f3e] px-4 py-1.5 text-sm">
        <span class="font-semibold">☰ All</span>
        <span class="cursor-pointer hover:text-amber-400">Today's Deals</span>
        <span class="cursor-pointer hover:text-amber-400">Electronics</span>
        <span class="cursor-pointer hover:text-amber-400">Books</span>
        <span class="cursor-pointer hover:text-amber-400">Home</span>
        <span class="ml-auto text-amber-400">Embedded as a Web Component • no iframe</span>
      </nav>
    </header>
  `,
})
export class HeaderComponent {
  @Input() theme = 'dark';
  @Input() customerId = '';

  protected readonly cart = inject(CartService);
}
