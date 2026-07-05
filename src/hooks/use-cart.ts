'use client';

import { useCartStore } from '@/store/cart-store';
import { GST_PERCENTAGE, FREE_SHIPPING_ABOVE, SHIPPING_CHARGE } from '@/lib/constants';

export function useCart() {
  const store = useCartStore();

  const subtotal = store.getSubtotal();
  const gst = Math.round(subtotal * (GST_PERCENTAGE / 100));
  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : subtotal > 0 ? SHIPPING_CHARGE : 0;
  const total = subtotal + gst + shipping;

  return {
    ...store,
    subtotal,
    gst,
    shipping,
    total,
    freeShippingThreshold: FREE_SHIPPING_ABOVE,
    gstPercentage: GST_PERCENTAGE,
  };
}
