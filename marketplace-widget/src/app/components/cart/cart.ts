import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (cart.isOpen()) {
      <!-- backdrop -->
      <div
        class="absolute inset-0 z-30 bg-black/60"
        (click)="cart.close()"
        aria-hidden="true"></div>
    }

    <!-- drawer.
         NOTE: the slide uses an inline transform, not Tailwind's translate-x-*
         utilities. Tailwind v4 builds those on @property-registered CSS vars,
         which Chrome does not apply to elements inside a Shadow DOM, so the
         utility silently resolves to no translation. An inline transform is a
         plain property value and works everywhere. -->
    <aside
      class="absolute right-0 top-0 z-40 flex h-full w-full max-w-sm flex-col bg-[#1a232e] text-gray-100 shadow-2xl transition-transform duration-300"
      [style.transform]="cart.isOpen() ? 'translateX(0)' : 'translateX(100%)'"
      role="dialog"
      aria-label="Shopping cart">
      <div class="flex items-center justify-between border-b border-gray-700 px-4 py-4">
        <h2 class="text-lg font-semibold">
          Your Cart
          <span class="ml-1 text-sm text-amber-400">({{ cart.count() }})</span>
        </h2>
        <button type="button" (click)="cart.close()" class="rounded p-1 text-2xl hover:bg-white/10" aria-label="Close">
          ✕
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-4 py-2">
        @for (item of cart.items(); track item.product.id) {
          <div class="flex gap-3 border-b border-gray-700/60 py-3">
            <div
              class="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-3xl"
              [class]="item.product.accent">
              {{ item.product.emoji }}
            </div>
            <div class="min-w-0 flex-1">
              <p class="line-clamp-2 text-sm">{{ item.product.title }}</p>
              <p class="mt-1 text-sm font-semibold text-amber-400">
                \${{ item.product.price | number: '1.2-2' }}
              </p>
              <div class="mt-1 flex items-center gap-2">
                <button (click)="cart.decrement(item.product.id)" class="h-6 w-6 rounded bg-white/10 hover:bg-white/20">−</button>
                <span class="w-6 text-center text-sm">{{ item.quantity }}</span>
                <button (click)="cart.increment(item.product.id)" class="h-6 w-6 rounded bg-white/10 hover:bg-white/20">+</button>
                <button (click)="cart.remove(item.product.id)" class="ml-auto text-xs text-rose-400 hover:underline">Remove</button>
              </div>
            </div>
          </div>
        } @empty {
          <div class="flex h-full flex-col items-center justify-center text-center text-gray-400">
            <span class="text-5xl">🛒</span>
            <p class="mt-3 text-sm">Your cart is empty.</p>
          </div>
        }
      </div>

      @if (cart.count()) {
        <div class="border-t border-gray-700 px-4 py-4">
          <div class="mb-3 flex items-center justify-between text-base">
            <span>Subtotal</span>
            <span class="font-bold text-amber-400">\${{ cart.total() | number: '1.2-2' }}</span>
          </div>
          <button class="w-full rounded-full bg-amber-400 py-2.5 text-sm font-semibold text-gray-900 hover:bg-amber-300">
            Proceed to Checkout
          </button>
          <button (click)="cart.clear()" class="mt-2 w-full text-xs text-gray-400 hover:text-rose-400">
            Clear cart
          </button>
        </div>
      }
    </aside>
  `,
})
export class CartComponent {
  protected readonly cart = inject(CartService);
}
