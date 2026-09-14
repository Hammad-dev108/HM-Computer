export type CategoryId =
  | 'all'
  | 'batteries'
  | 'storage'
  | 'portable'
  | 'ram'
  | 'peripherals'
  | 'headphones';

export interface Category {
  id: CategoryId;
  name: string;
  iconName: string;
  badge?: string;
  itemCount: number;
  description: string;
}

export type ProductBadge = 'In Stock' | 'Best Seller' | 'Sale' | 'New Arrival' | 'Hot Deal';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  brand: string;
  price: number; // in PKR
  originalPrice?: number; // in PKR for strikethrough
  image: string;
  shortSpecs: string;
  specs: string[];
  inStock: boolean;
  stockCount: number;
  badge?: ProductBadge;
  rating: number;
  reviewsCount: number;
  warranty: string;
  codAvailable: boolean;
  featured?: boolean;
  description: string;
  compatibilityNote?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  alternatePhone?: string;
  city: string;
  deliveryAddress: string;
  orderNotes?: string;
}

export interface OrderConfirmation {
  orderId: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  customer: CheckoutFormData;
  timestamp: string;
  paymentMethod: 'Cash on Delivery (COD)';
}
