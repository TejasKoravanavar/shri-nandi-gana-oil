'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, MapPin, CreditCard, Banknote, ClipboardCheck, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import PageHeader from '@/components/shared/page-header';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { useLanguageStore } from '@/store/language-store';
import { INDIAN_STATES } from '@/lib/constants';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const { language } = useLanguageStore();
  const { user, profile } = useAuth();
  const { items, subtotal, gst, shipping, total, clearCart } = useCart();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayItems = mounted ? items : [];
  const displaySubtotal = mounted ? subtotal : 0;
  const displayGst = mounted ? gst : 0;
  const displayShipping = mounted ? shipping : 0;
  const displayTotal = mounted ? total : 0;

  // Address Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('');

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('cod');

  useEffect(() => {
    // Redirect if cart is empty
    if (items.length === 0 && !isLoading) {
      router.push('/cart');
    }
  }, [items, router, isLoading]);

  // Load Razorpay SDK Script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
      toast.error('Please fill in all required fields');
      return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setIsLoading(true);
    try {
      const dbAddress = {
        full_name: fullName,
        phone,
        address_line1: addressLine1,
        address_line2: addressLine2 || null,
        city,
        state,
        pincode,
      };

      // Mock order creation if no actual API order table is bound to the endpoint yet.
      // We will implement order creation in Supabase via API call.
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          shippingAddress: dbAddress,
          paymentMethod,
          subtotal,
          gstAmount: gst,
          shippingAmount: shipping,
          totalAmount: total,
        }),
      });

      const orderData = await response.json();

      if (!response.ok) {
        toast.error(orderData.error || 'Failed to place order');
        setIsLoading(false);
        return;
      }

      if (paymentMethod === 'cod') {
        clearCart();
        toast.success('Order placed successfully!');
        router.push(`/checkout/success?order=${orderData.order.order_number}`);
      } else {
        // Trigger Razorpay payment gateway
        const resPayment = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: total,
            orderId: orderData.order.id,
          }),
        });

        const rzpOrder = await resPayment.json();

        if (!resPayment.ok) {
          toast.error(rzpOrder.error || 'Failed to initialize payment gateway');
          setIsLoading(false);
          return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mockKey',
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: 'Shri Nandi Cold Press Oil',
          description: 'Pure Traditional Wooden Gana Oil Purchase',
          order_id: rzpOrder.orderId,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          handler: async (response: any) => {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: orderData.order.id,
              }),
            });

            if (verifyRes.ok) {
              clearCart();
              toast.success('Payment verified successfully!');
              router.push(`/checkout/success?order=${orderData.order.order_number}`);
            } else {
              toast.error('Payment verification failed');
            }
          },
          prefill: {
            name: fullName,
            contact: phone,
            email: user?.email || '',
          },
          theme: {
            color: '#1a3c2a',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setIsLoading(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-12 pb-24 bg-[#faf7f0]">
      <PageHeader
        title="Checkout"
        subtitle="Secure Checkout • Pure Organic Taste"
        breadcrumbs={[
          { label: 'Cart', href: '/cart' },
          { label: 'Checkout', href: '/checkout' },
        ]}
      />

      <div className="container mx-auto max-w-5xl px-4">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-center gap-4 mb-8 font-sans text-xs uppercase font-bold tracking-wider text-gray-400">
          <span className={step >= 1 ? 'text-[#1a3c2a]' : ''}>1. Address</span>
          <span className="h-[2px] w-8 bg-gray-200" />
          <span className={step >= 2 ? 'text-[#1a3c2a]' : ''}>2. Payment</span>
          <span className="h-[2px] w-8 bg-gray-200" />
          <span className={step >= 3 ? 'text-[#1a3c2a]' : ''}>3. Review</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form Area */}
          <div className="lg:col-span-8">
            {step === 1 && (
              /* Step 1 Form */
              <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm">
                <h3 className="text-lg font-serif font-black text-[#1a3c2a] mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-500" />
                  Shipping Address
                </h3>
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        placeholder="Enter full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-11 rounded-xl"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="10-digit phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="h-11 rounded-xl"
                        maxLength={10}
                        required
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="addressLine1">Address Line 1 *</Label>
                      <Input
                        id="addressLine1"
                        placeholder="House no, Building, Street name"
                        value={addressLine1}
                        onChange={(e) => setAddressLine1(e.target.value)}
                        className="h-11 rounded-xl"
                        required
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="addressLine2">Address Line 2</Label>
                      <Input
                        id="addressLine2"
                        placeholder="Landmark, Area, Village"
                        value={addressLine2}
                        onChange={(e) => setAddressLine2(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City / Town *</Label>
                      <Input
                        id="city"
                        placeholder="Enter city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="h-11 rounded-xl"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Select onValueChange={(val) => setState(val || 'Karnataka')} defaultValue="Karnataka">
                        <SelectTrigger className="h-11 rounded-xl bg-white">
                          <SelectValue placeholder="Choose State" />
                        </SelectTrigger>
                        <SelectContent className="bg-white rounded-xl">
                          {INDIAN_STATES.map((s) => (
                            <SelectItem key={s} value={s} className="cursor-pointer">
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pincode">Pincode *</Label>
                      <Input
                        id="pincode"
                        placeholder="6-digit pincode"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="h-11 rounded-xl"
                        maxLength={6}
                        required
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-12 rounded-xl text-sm mt-4 gap-1.5"
                  >
                    Continue to Payment
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </form>
              </Card>
            )}

            {step === 2 && (
              /* Step 2 Form */
              <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-serif font-black text-[#1a3c2a] mb-2 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-500" />
                  Payment Method
                </h3>
                <RadioGroup
                  defaultValue="cod"
                  value={paymentMethod}
                  onValueChange={(val) => setPaymentMethod(val as 'razorpay' | 'cod')}
                  className="space-y-3"
                >
                  {/* COD */}
                  <label className="flex items-start gap-4 p-4 bg-[#faf7f0] rounded-2xl border border-gray-100 hover:border-gray-200 cursor-pointer transition-all">
                    <RadioGroupItem value="cod" id="cod" className="mt-1" />
                    <div className="space-y-1">
                      <p className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                        <Banknote className="w-4 h-4 text-emerald-800" />
                        Cash on Delivery
                      </p>
                      <p className="text-xs text-gray-500">
                        Pay cash directly to the courier agent when your pure oils arrive.
                      </p>
                    </div>
                  </label>

                  {/* Online */}
                  <label className="flex items-start gap-4 p-4 bg-[#faf7f0] rounded-2xl border border-gray-100 hover:border-gray-200 cursor-pointer transition-all">
                    <RadioGroupItem value="razorpay" id="razorpay" className="mt-1" />
                    <div className="space-y-1">
                      <p className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-amber-600" />
                        Pay Online (Razorpay)
                      </p>
                      <p className="text-xs text-gray-500">
                        Pay securely using UPI, Credit Cards, Debit Cards, Net Banking, or Mobile Wallets.
                      </p>
                    </div>
                  </label>
                </RadioGroup>

                <div className="flex gap-4 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="border-gray-300 rounded-xl h-12 w-1/3 text-gray-700"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep(3)}
                    className="flex-grow bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-12 rounded-xl text-sm gap-1.5"
                  >
                    Continue to Review
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            )}

            {step === 3 && (
              /* Step 3 Form */
              <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-serif font-black text-[#1a3c2a] mb-2 flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-amber-500" />
                  Order Review
                </h3>

                {/* Info Review Panels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans text-xs text-gray-600">
                  <div className="bg-[#faf7f0] rounded-2xl p-4 space-y-1 border border-gray-100/50">
                    <h4 className="font-bold text-gray-900 text-sm mb-1 uppercase tracking-wider">Shipping Address</h4>
                    <p className="font-semibold text-gray-800">{fullName}</p>
                    <p>{addressLine1}, {addressLine2}</p>
                    <p>{city}, {state} - {pincode}</p>
                    <p>Phone: {phone}</p>
                  </div>
                  <div className="bg-[#faf7f0] rounded-2xl p-4 space-y-1 border border-gray-100/50">
                    <h4 className="font-bold text-gray-900 text-sm mb-1 uppercase tracking-wider">Payment Method</h4>
                    <p className="font-semibold text-gray-800">
                      {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pay Online (Razorpay)'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setStep(2)}
                    disabled={isLoading}
                    className="border-gray-300 rounded-xl h-12 w-1/3 text-gray-700"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={handlePlaceOrder}
                    disabled={isLoading}
                    className="flex-grow bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-12 rounded-xl text-base shadow shadow-emerald-950/15 gap-2"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-1 text-white" />
                    ) : null}
                    Confirm and Place Order
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Checkout Right Summary Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-[110px]">
            <Card className="bg-white border-none rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif font-black text-lg text-[#1a3c2a]">Cart Items</h3>
              <Separator />

              <div className="divide-y divide-gray-100 max-h-[250px] overflow-y-auto pr-1">
                {displayItems.map((item) => (
                  <div key={item.variant_id} className="py-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                    <div className="truncate space-y-0.5">
                      <p className="font-bold text-gray-800 truncate">{item.product_name}</p>
                      <p className="text-[9px] text-[#c8a45e] uppercase font-bold font-sans">
                        Size: {item.variant_size} x {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-gray-900 shrink-0">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Price list */}
              <div className="space-y-2.5 font-sans text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">₹{displaySubtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span className="font-semibold text-gray-800">₹{displayGst}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-gray-800">
                    {displayShipping === 0 ? <span className="text-green-600 font-extrabold">FREE</span> : `₹${displayShipping}`}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-sans text-sm font-black text-gray-900">
                <span>Total Payable</span>
                <span>₹{displayTotal}</span>
              </div>

              <div className="bg-[#faf7f0] border border-gray-100 rounded-2xl p-4 text-[10px] font-sans text-gray-400 leading-normal flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Your personal data and payments are secured with SSL 256-bit encryption.</span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
