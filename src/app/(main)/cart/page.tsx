'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import PageHeader from '@/components/shared/page-header';
import { useCart } from '@/hooks/use-cart';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { language } = useLanguageStore();
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    gst,
    shipping,
    total,
    freeShippingThreshold,
    gstPercentage,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState('');

  const handleApplyCoupon = async () => {
    if (!couponCode) return;

    // Direct mock for development/quick launch if database is empty
    if (couponCode.toUpperCase() === 'WELCOME10') {
      const discount = Math.round(subtotal * 0.1);
      setAppliedDiscount(discount);
      setAppliedCode('WELCOME10');
      setCouponCode('');
      toast.success('10% discount applied successfully!');
      return;
    }

    try {
      const response = await fetch(`/api/coupons/validate?code=${couponCode}&amount=${subtotal}`);
      const data = await response.json();
      if (response.ok && data.valid) {
        setAppliedDiscount(data.discount);
        setAppliedCode(couponCode.toUpperCase());
        setCouponCode('');
        toast.success('Coupon applied successfully!');
      } else {
        toast.error(data.error || 'Invalid coupon code');
      }
    } catch {
      toast.error('Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedDiscount(0);
    setAppliedCode('');
    toast.success('Coupon code removed');
  };

  const finalTotal = Math.max(0, total - appliedDiscount);
  const distanceToFreeShipping = freeShippingThreshold - subtotal;

  return (
    <div className="space-y-16 pb-24 bg-[#faf7f0]">
      <PageHeader
        title={language === 'en' ? 'Shopping Cart' : 'ನಿಮ್ಮ ಕಾರ್ಟ್'}
        subtitle={language === 'en' ? 'Review your pure wooden gana oils' : 'ನಿಮ್ಮ ಆರ್ಡರ್ ಪರಿಶೀಲಿಸಿ'}
        breadcrumbs={[{ label: 'Cart', href: '/cart' }]}
      />

      <section className="container mx-auto max-w-5xl px-4">
        {items.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-6 max-w-md mx-auto">
            <div className="w-20 h-20 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-serif font-black text-[#1a3c2a]">Your Cart is Empty</h3>
              <p className="text-gray-500 font-sans text-xs max-w-xs mx-auto">
                Pure wooden gana cold pressed oils are just a click away from healthy cooking.
              </p>
            </div>
            <Link href="/shop">
              <Button className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl h-11 px-6 font-bold font-sans text-sm mt-2">
                Continue Shopping
              </Button>
            </Link>
          </div>
        ) : (
          /* Cart Listing */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items Column */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free Shipping Alert */}
              {distanceToFreeShipping > 0 ? (
                <div className="bg-amber-400/10 border border-amber-400/20 text-[#855c0a] rounded-2xl p-4 text-xs font-sans font-bold flex items-center justify-between">
                  <span>Add ₹{distanceToFreeShipping} more to unlock FREE shipping!</span>
                  <Link href="/shop" className="underline hover:text-emerald-950">
                    Add Items
                  </Link>
                </div>
              ) : (
                <div className="bg-green-600/10 border border-green-600/20 text-[#134e2a] rounded-2xl p-4 text-xs font-sans font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
                  <span>Congratulations! Your order qualifies for FREE shipping.</span>
                </div>
              )}

              {/* Items Card List */}
              <Card className="bg-white border-none rounded-3xl p-6 shadow-sm divide-y divide-gray-100">
                {items.map((item) => (
                  <div key={item.variant_id} className="py-6 first:pt-0 last:pb-0 flex items-start gap-4">
                    {/* Image */}
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                      <Image
                        src={item.image_url}
                        alt={item.product_name}
                        fill
                        className="object-cover object-center"
                      />
                    </div>

                    {/* Mid description */}
                    <div className="flex-grow min-w-0 space-y-1">
                      <Link href={`/product/${item.product_slug}`}>
                        <h4 className="font-serif font-black text-[#1a3c2a] text-base truncate hover:text-[#2d5016]">
                          {item.product_name}
                        </h4>
                      </Link>
                      <p className="text-[10px] text-[#c8a45e] font-sans font-bold uppercase tracking-wider">
                        Size: {item.variant_size}
                      </p>
                      <p className="text-sm font-sans font-bold text-gray-900 pt-0.5">
                        ₹{item.price}{' '}
                        <span className="text-[10px] text-gray-400 font-normal">
                          x {item.quantity}
                        </span>
                      </p>
                    </div>

                    {/* Quantity controls & Remove */}
                    <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                      <button
                        onClick={() => {
                          removeItem(item.variant_id);
                          toast.success('Product removed from cart');
                        }}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* - Qty + */}
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden h-8 bg-white font-sans text-xs">
                        <button
                          onClick={() => updateQuantity(item.variant_id, item.quantity - 1)}
                          className="px-2.5 hover:bg-gray-50 text-gray-500 font-bold"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold text-gray-900">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                          className="px-2.5 hover:bg-gray-50 text-gray-500 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </Card>
            </div>

            {/* Summary Column */}
            <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-[110px]">
              {/* Promo code */}
              <Card className="bg-white border-none rounded-3xl p-6 shadow-sm space-y-3">
                <Label className="text-xs font-sans font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Ticket className="w-4 h-4 text-amber-500" />
                  Have a Promo Coupon?
                </Label>
                {appliedCode ? (
                  <div className="flex items-center justify-between bg-green-500/10 border border-green-500/20 text-[#1e4620] rounded-xl px-3 py-2 text-xs font-sans font-bold">
                    <span>Applied: {appliedCode}</span>
                    <button onClick={handleRemoveCoupon} className="underline text-red-600 hover:text-red-700">
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. WELCOME10"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="h-10 rounded-xl border-gray-200 uppercase"
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl h-10 px-4"
                    >
                      Apply
                    </Button>
                  </div>
                )}
              </Card>

              {/* Price Breakdown */}
              <Card className="bg-white border-none rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="font-serif font-black text-lg text-[#1a3c2a]">Order Summary</h3>
                <Separator />

                <div className="space-y-2.5 font-sans text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-gray-900">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST ({gstPercentage}%)</span>
                    <span className="font-bold text-gray-900">₹{gst}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping Charges</span>
                    <span className="font-bold text-gray-900">
                      {shipping === 0 ? <span className="text-green-600 font-extrabold">FREE</span> : `₹${shipping}`}
                    </span>
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-green-600 font-bold">
                      <span>Discount</span>
                      <span>-₹{appliedDiscount}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between font-sans text-base font-black text-gray-900">
                  <span>Total Amount</span>
                  <span>₹{finalTotal}</span>
                </div>

                <Link href="/checkout" className="block pt-2">
                  <Button className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-12 rounded-xl text-base shadow shadow-emerald-950/10 gap-2 group">
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </Card>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
