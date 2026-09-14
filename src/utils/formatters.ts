import { CartItem, OrderConfirmation, Product } from '../types';

export const STORE_PHONE_DISPLAY = '+92 314 7766953';
export const STORE_PHONE_RAW = '923147766953'; // WhatsApp format without +
export const STORE_EMAIL = 'support@hmcomputer.pk';
export const STORE_LOCATION = 'Online Store | Dispatching from Karachi, Pakistan';

/**
 * Format numbers into Pakistani Rupee style (e.g. Rs. 12,500)
 */
export function formatPKR(amount: number): string {
  const formatted = new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `Rs. ${formatted}`;
}

/**
 * Calculate discount percentage
 */
export function getDiscountPercentage(current: number, original?: number): number {
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
}

/**
 * WhatsApp direct order URL for a single product
 */
export function generateProductWhatsAppUrl(product: Product): string {
  const text = `Salam HM Computer! 👋\n\nI want to order the following product via Cash on Delivery (COD):\n\n📦 *Product:* ${product.name}\n💰 *Price:* ${formatPKR(product.price)}\n🏷️ *Specs:* ${product.shortSpecs}\n🛡️ *Warranty:* ${product.warranty}\n\nPlease confirm availability and delivery timeframe to my city. Shukriya!`;
  return `https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent(text)}`;
}

/**
 * WhatsApp order message for Cart items
 */
export function generateCartWhatsAppUrl(
  items: CartItem[],
  subtotal: number,
  shippingFee: number,
  total: number
): string {
  const itemsText = items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.product.name}*\n   • Qty: ${item.quantity} × ${formatPKR(item.product.price)}\n   • Item Total: ${formatPKR(item.product.price * item.quantity)}`
    )
    .join('\n\n');

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const text = `Salam HM Computer! 🛒\n\nI want to order the following items from your online store:\n\n━━━━━━━━━━━━━━━━━━━━\n📦 *CART ITEMS (${totalItemsCount} Total Items):*\n━━━━━━━━━━━━━━━━━━━━\n${itemsText}\n\n━━━━━━━━━━━━━━━━━━━━\n💵 *Subtotal:* ${formatPKR(subtotal)}\n🚚 *Shipping (COD):* ${shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}\n💰 *Total Payable on Delivery:* ${formatPKR(total)}\n━━━━━━━━━━━━━━━━━━━━\n\n💳 *Payment Terms:* Cash on Delivery\n📍 *Dispatch:* Karachi, Pakistan\n\nPlease confirm availability and delivery to my city. Shukriya!`;

  return `https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent(text)}`;
}

/**
 * WhatsApp message after COD checkout form submission
 */
export function generateOrderConfirmationWhatsAppUrl(order: OrderConfirmation): string {
  const itemsList = order.items
    .map((item, idx) => {
      const lineTotal = item.product.price * item.quantity;
      return `${idx + 1}. *${item.product.name}*\n   • Qty: ${item.quantity} × ${formatPKR(item.product.price)}\n   • Item Total: ${formatPKR(lineTotal)}`;
    })
    .join('\n\n');

  const totalQty = order.items.reduce((acc, i) => acc + i.quantity, 0);

  const text = `Salam HM Computer! 🛒\n\n*NEW CASH ON DELIVERY ORDER CONFIRMATION*\n\n📋 *Order ID:* #${order.orderId}\n📅 *Booking Time:* ${order.timestamp}\n\n👤 *Customer Name:* ${order.customer.fullName}\n📱 *Mobile / WhatsApp:* ${order.customer.phone}${order.customer.alternatePhone ? `\n📞 *Alternate Phone:* ${order.customer.alternatePhone}` : ''}\n📍 *Destination City:* ${order.customer.city}\n🏠 *Delivery Address:* ${order.customer.deliveryAddress}${order.customer.orderNotes ? `\n📝 *Delivery Notes:* ${order.customer.orderNotes}` : ''}\n\n━━━━━━━━━━━━━━━━━━━━\n📦 *ORDER SLIP (${totalQty} Items):*\n━━━━━━━━━━━━━━━━━━━━\n${itemsList}\n\n━━━━━━━━━━━━━━━━━━━━\n💵 *Items Subtotal:* ${formatPKR(order.subtotal)}\n🚚 *Shipping (COD):* ${order.shippingFee === 0 ? 'FREE' : formatPKR(order.shippingFee)}${order.discount > 0 ? `\n🏷️ *Discount Applied:* -${formatPKR(order.discount)}` : ''}\n💰 *TOTAL PAYABLE ON DELIVERY:* ${formatPKR(order.total)}\n━━━━━━━━━━━━━━━━━━━━\n\n💳 *Payment Terms:* Cash on Delivery at Doorstep\n🏢 *Store:* HM Computer (Online Store | Dispatching from Karachi)\n\nPlease verify and dispatch this order. Shukriya!`;

  return `https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent(text)}`;
}
