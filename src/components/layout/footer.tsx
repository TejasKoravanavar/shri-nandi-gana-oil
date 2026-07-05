'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, MessageSquare, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CONTACT, BUSINESS_HOURS } from '@/lib/constants';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

export default function Footer() {
  const { language } = useLanguageStore();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        toast.success(language === 'en' ? 'Subscribed successfully!' : 'ಯಶಸ್ವಿಯಾಗಿ ಸೇರ್ಪಡೆಯಾಗಿದ್ದೀರಿ!');
        setEmail('');
      } else {
        toast.error('Failed to subscribe. Please try again.');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-[#102419] text-[#f5f0e8] border-t border-emerald-950 pt-20 pb-10">
      <div className="container mx-auto px-4">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Info */}
          <div className="space-y-6">
            <Link href="/" className="inline-block">
              <h2 className="text-2xl font-serif text-amber-400 font-bold leading-none tracking-wide">
                Shri Nandi
              </h2>
              <p className="text-[10px] text-white/50 tracking-widest uppercase font-sans mt-1.5">
                Cold Press Oil
              </p>
            </Link>
            <p className="text-sm text-[#f5f0e8]/80 leading-relaxed font-sans max-w-sm">
              {language === 'en'
                ? 'Traditional wooden gana cold pressed oils. 100% natural, nutrient-rich, chemical-free. Experience purity and trust since generations.'
                : 'ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಎಣ್ಣೆಗಳು. 100% ನೈಸರ್ಗಿಕ, ಪೌಷ್ಟಿಕಾಂಶ ಭರಿತ, ರಾಸಾಯನಿಕ ಮುಕ್ತ. ತಲೆಮಾರುಗಳಿಂದ ಬಂದ ವಿಶ್ವಾಸಾರ್ಹತೆ.'}
            </p>
            <div className="inline-flex items-center gap-3 bg-emerald-950/40 border border-emerald-800/40 rounded-xl px-4 py-2 text-xs">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>
                FSSAI License:{' '}
                <strong className="text-amber-400">{CONTACT.fssai}</strong>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-serif text-amber-400 mb-6 font-bold tracking-wide">
              {language === 'en' ? 'Quick Links' : 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು'}
            </h3>
            <ul className="space-y-4 font-sans text-sm text-[#f5f0e8]/85">
              <li>
                <Link href="/shop" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Shop Online' : 'ಅಂಗಡಿ'}
                </Link>
              </li>
              <li>
                <Link
                  href="/bring-your-own-seeds"
                  className="hover:text-amber-400 transition-colors"
                >
                  {language === 'en' ? 'Bring Your Own Grains' : 'ನಿಮ್ಮ ಬೀಜಗಳನ್ನು ತನ್ನಿ'}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'About Our Story' : 'ನಮ್ಮ ಬಗ್ಗೆ'}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Photo Gallery' : 'ಗ್ಯಾಲರಿ'}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Health Blog' : 'ಬ್ಲಾಗ್'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Policy Links */}
          <div>
            <h3 className="text-lg font-serif text-amber-400 mb-6 font-bold tracking-wide">
              {language === 'en' ? 'Policies' : 'ನಿಯಮಾವಳಿಗಳು'}
            </h3>
            <ul className="space-y-4 font-sans text-sm text-[#f5f0e8]/85">
              <li>
                <Link href="/policies/shipping" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Shipping Policy' : 'ಶಿಪ್ಪಿಂಗ್ ಪಾಲಿಸಿ'}
                </Link>
              </li>
              <li>
                <Link href="/policies/refund" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Refund Policy' : 'ರಿಫಂಡ್ ಪಾಲಿಸಿ'}
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Privacy Policy' : 'ಗೌಪ್ಯತೆ ಪಾಲಿಸಿ'}
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-amber-400 transition-colors">
                  {language === 'en' ? 'Terms & Conditions' : 'ಷರತ್ತುಗಳು ಮತ್ತು ನಿಯಮಗಳು'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-lg font-serif text-amber-400 mb-6 font-bold tracking-wide">
              {language === 'en' ? 'Contact Details' : 'ಸಂಪರ್ಕಿಸಿ'}
            </h3>
            <ul className="space-y-4 font-sans text-sm text-[#f5f0e8]/85">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {CONTACT.address.line1}, {CONTACT.address.city},<br />
                  Dist: {CONTACT.address.district},<br />
                  {CONTACT.address.state} - {CONTACT.address.pincode}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-amber-400" />
                <a href={`tel:${CONTACT.phone}`} className="hover:text-amber-400">
                  {CONTACT.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-amber-400" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-amber-400 truncate max-w-[200px]">
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-amber-400" />
                <a
                  href={`https://wa.me/${CONTACT.whatsapp.replace('+', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400"
                >
                  WhatsApp Direct
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter & Sub-footer */}
        <div className="border-t border-emerald-950/60 pt-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Newsletter Form */}
          <div className="w-full lg:max-w-md">
            <h4 className="text-base font-serif font-bold mb-2">
              {language === 'en' ? 'Subscribe to our newsletter' : 'ನಮ್ಮ ಸುದ್ದಿಪತ್ರಕ್ಕೆ ಸೇರ್ಪಡೆಯಾಗಿ'}
            </h4>
            <p className="text-xs text-white/50 font-sans mb-4">
              {language === 'en'
                ? 'Get updates on new batches, offers, and healthy living tips.'
                : 'ತಾಜಾ ಅಪ್‌ಡೇಟ್, ಹೊಸ ಬ್ಯಾಚ್ ಮತ್ತು ಕೊಡುಗೆಗಳ ಮಾಹಿತಿ ಪಡೆಯಿರಿ.'}
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                placeholder={language === 'en' ? 'Your email address' : 'ಇಮೇಲ್ ವಿಳಾಸ'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-emerald-950/30 border-emerald-800/40 h-11 rounded-xl text-white placeholder-white/30 focus-visible:ring-amber-400"
                required
              />
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold rounded-xl h-11 px-6 shadow-md shadow-amber-400/10"
              >
                {isLoading ? '...' : language === 'en' ? 'Subscribe' : 'ಸೇರಿ'}
              </Button>
            </form>
          </div>

          {/* Social Links & Copyright */}
          <div className="text-center lg:text-right space-y-4 font-sans text-xs text-white/50">
            <p>
              {language === 'en'
                ? `© ${new Date().getFullYear()} Shri Nandi Cold Press Oil. All rights reserved.`
                : `© ${new Date().getFullYear()} ಶ್ರೀ ನಂದಿ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ ಆಯಿಲ್. ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.`}
            </p>
            <p className="text-[10px]">
              Pure • Traditional • Natural | Manufacturing wooden gana cold pressed oils in small batches.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
