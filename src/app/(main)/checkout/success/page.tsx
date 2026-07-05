'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/shared/page-header';
import { useLanguageStore } from '@/store/language-store';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order') || 'SN-MOCKORDER';
  const { language } = useLanguageStore();

  return (
    <div className="space-y-12 pb-24 bg-[#faf7f0]">
      <PageHeader
        title={language === 'en' ? 'Order Success' : 'ಆರ್ಡರ್ ಯಶಸ್ವಿಯಾಗಿದೆ'}
        subtitle={language === 'en' ? 'Thank you for buying pure oils!' : 'ಖರೀದಿಗೆ ಧನ್ಯವಾದಗಳು!'}
      />

      <div className="container mx-auto px-4 max-w-lg">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 text-center space-y-6">
          {/* Animated checkmark circle */}
          <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/20 text-green-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">
              {language === 'en' ? 'Order Confirmed!' : 'ಆರ್ಡರ್ ಯಶಸ್ವಿಯಾಗಿದೆ!'}
            </h2>
            <p className="text-gray-500 font-sans text-xs">
              {language === 'en'
                ? 'Your order has been recorded. We will email you the receipt and shipping updates soon.'
                : 'ನಿಮ್ಮ ಆರ್ಡರ್ ಸ್ವೀಕರಿಸಲಾಗಿದೆ. ನಾವು ಶೀಘ್ರದಲ್ಲೇ ನಿಮಗೆ ದೃಢೀಕರಣ ಇಮೇಲ್ ಕಳುಹಿಸುತ್ತೇವೆ.'}
            </p>
          </div>

          {/* Order Details Panel */}
          <div className="bg-[#faf7f0] border border-gray-100 rounded-2xl p-4 font-sans text-xs flex justify-between items-center text-left">
            <div>
              <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Order Number</p>
              <p className="text-gray-900 font-black text-sm">{orderNumber}</p>
            </div>
            <span className="bg-green-600/10 text-[#134e2a] font-black uppercase text-[10px] px-2.5 py-1 rounded-full border border-green-600/20 shadow-sm">
              Confirmed
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link href="/dashboard" className="w-full sm:w-auto flex-grow">
              <Button
                variant="outline"
                className="w-full h-11 border-gray-300 rounded-xl font-sans text-sm"
              >
                <ShoppingBag className="w-4 h-4 mr-2 text-gray-500" />
                View My Account
              </Button>
            </Link>
            <Link href="/shop" className="w-full sm:w-auto flex-grow">
              <Button className="w-full h-11 bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold rounded-xl font-sans text-sm gap-1.5 shadow">
                Continue Shopping
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#faf7f0] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
      </div>
    }>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
