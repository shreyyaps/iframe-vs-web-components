import { Injectable, computed, signal } from '@angular/core';
import { faker } from '@faker-js/faker';
import { Product } from '../models/product';

/**
 * Catalog size. Deliberately large so the app is HEAVY: a big dataset to
 * generate, a big tree to render, and a meaningful memory footprint. This is
 * what makes the Web-Component-vs-iframe performance difference visible — every
 * iframe re-generates and re-renders this entire catalog in its own runtime,
 * while Web Components share one runtime.
 */
const CATALOG_SIZE = 400;

const EMOJIS = ['🔊', '🎧', '📷', '⌨️', '🖱️', '🍶', '☕', '⌚', '📻', '📚', '🍳', '🔋', '💡', '🎮', '🖥️', '📱'];
const ACCENTS = [
  'from-sky-500 to-indigo-600',
  'from-fuchsia-500 to-purple-700',
  'from-rose-500 to-red-700',
  'from-emerald-500 to-teal-700',
  'from-amber-500 to-orange-700',
  'from-cyan-500 to-blue-700',
  'from-yellow-600 to-amber-800',
  'from-lime-500 to-green-700',
  'from-violet-500 to-indigo-700',
  'from-orange-500 to-rose-700',
  'from-slate-500 to-gray-700',
  'from-teal-500 to-emerald-700',
];
const CATEGORIES = ['Electronics', 'Computers', 'Home', 'Grocery', 'Books', 'Toys', 'Sports', 'Beauty'];

function buildCatalog(): Product[] {
  // Deterministic so every instance/iframe renders the same heavy catalog.
  faker.seed(42);
  const products: Product[] = [];
  for (let i = 0; i < CATALOG_SIZE; i++) {
    const price = Number(faker.commerce.price({ min: 5, max: 600 }));
    const priceHistory = Array.from({ length: 14 }, () =>
      Math.round(price * faker.number.float({ min: 0.7, max: 1.3 })),
    );
    products.push({
      id: i + 1,
      title: `${faker.commerce.productAdjective()} ${faker.commerce.product()} ${faker.commerce.productMaterial()}`,
      brand: faker.company.name(),
      description: faker.commerce.productDescription(),
      category: faker.helpers.arrayElement(CATEGORIES),
      price,
      oldPrice: Math.round(price * faker.number.float({ min: 1.05, max: 1.6 })),
      rating: faker.number.float({ min: 3, max: 5, fractionDigits: 1 }),
      reviews: faker.number.int({ min: 12, max: 99000 }),
      emoji: faker.helpers.arrayElement(EMOJIS),
      accent: faker.helpers.arrayElement(ACCENTS),
      prime: faker.datatype.boolean(0.7),
      priceHistory,
    });
  }
  return products;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  /** Search text driven by the search bar. */
  readonly query = signal('');

  // Generated eagerly at construction — this is part of the per-runtime cost.
  private readonly _products = signal<Product[]>(buildCatalog());

  /** All products, unfiltered. */
  readonly products = this._products.asReadonly();

  readonly catalogSize = computed(() => this._products().length);

  /** Products filtered by the current search query. */
  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this._products();
    return this._products().filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  });

  setQuery(value: string): void {
    this.query.set(value);
  }
}
