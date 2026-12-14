import { PaymentMethodId } from '../data/products';

export interface CartItem {
  key: string; // `${productId}::${variantId}`
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  priceEgp: number;
  quantity: number;
  photoUrl?: string;
  spritePos?: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentMeta?: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  codFeeEgp: number;
  totalEgp: number;
  status: string;
}
