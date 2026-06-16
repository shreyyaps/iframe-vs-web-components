export interface Product {
  id: number;
  title: string;
  brand: string;
  description: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number; // 0 - 5
  reviews: number;
  emoji: string; // used as the product image so the demo needs no network
  accent: string; // tailwind gradient classes for the image tile
  prime: boolean;
  /** Synthetic 14-point price history (drives the mini sparkline on each card). */
  priceHistory: number[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}
