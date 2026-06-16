import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>([]);

  /** Whether the side cart drawer is open. */
  readonly isOpen = signal(false);

  readonly items = this._items.asReadonly();

  /** Total number of units in the cart (drives the badge). */
  readonly count = computed(() => this._items().reduce((n, i) => n + i.quantity, 0));

  /** Total price of everything in the cart. */
  readonly total = computed(() =>
    this._items().reduce((sum, i) => sum + i.product.price * i.quantity, 0),
  );

  add(product: Product): void {
    this._items.update((items) => {
      const existing = items.find((i) => i.product.id === product.id);
      if (existing) {
        return items.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...items, { product, quantity: 1 }];
    });
    this.isOpen.set(true);
  }

  increment(id: number): void {
    this._items.update((items) =>
      items.map((i) => (i.product.id === id ? { ...i, quantity: i.quantity + 1 } : i)),
    );
  }

  decrement(id: number): void {
    this._items.update((items) =>
      items
        .map((i) => (i.product.id === id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0),
    );
  }

  remove(id: number): void {
    this._items.update((items) => items.filter((i) => i.product.id !== id));
  }

  clear(): void {
    this._items.set([]);
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
