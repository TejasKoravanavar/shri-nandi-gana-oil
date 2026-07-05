'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Phone, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACT } from '@/lib/constants';
import { useLanguageStore } from '@/store/language-store';

export default function CtaSection() {
  const { language } = useLanguageStore();

  return (
    <section className="py-24 px-4 bg-white overflow-hidden">
      <div className="container mx-auto max-w-6xl">
        <div className="bg-[#faf7f0] rounded-3xl overflow-hidden shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-2">
          {/* Left Text Content */}
          <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <span className="text-xs tracking-widest uppercase font-bold text-[#c8a45e] font-sans">
              {language === 'en' ? 'Unique Service' : 'ವಿಶೇಷ ಸೇವೆ'}
            </span>

            <h2 className="text-3xl md:text-5xl font-serif text-[#1a3c2a] font-black leading-tight">
              {language === 'en' ? 'Bring Your Own Seeds' : 'ನಿಮ್ಮ ಸ್ವಂತ ಬೀಜಗಳನ್ನು ತನ್ನಿ'}
            </h2>

            <p className="text-gray-600 font-sans text-sm md:text-base leading-relaxed">
              {language === 'en'
                ? 'We offer a customized cold pressing service. Customers can bring their own seeds—such as Groundnut, Coconut, Safflower, Sesame, Mustard, or Safflower—and watch as we press them in our traditional wooden gana. Receive 100% pure, freshly pressed, unadulterated oil immediately.'
                : 'ನಾವು ಕಸ್ಟಮೈಸ್ ಮಾಡಿದ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ ಸೇವೆ ನೀಡುತ್ತೇವೆ. ಗ್ರಾಹಕರು ತಮ್ಮದೇ ಆದ ಕಡಲೆಕಾಯಿ, ಕೊಬ್ಬರಿ, ಕುಸುಬೆ, ಎಳ್ಳು ಇತ್ಯಾದಿ ಬೀಜಗಳನ್ನು ತರಬಹುದು. ನಮ್ಮ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿಯಲ್ಲಿ ನಿಮ್ಮ ಕಣ್ಣೆದುರಲ್ಲೇ ಹಿಂಡಿ ತಕ್ಷಣವೇ ಎಣ್ಣೆಯನ್ನು ನೀಡಲಾಗುವುದು.'}
            </p>

            {/* Checklist */}
            <div className="space-y-3 font-sans text-sm text-gray-700">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{language === 'en' ? 'Watch extraction live at our mill' : 'ಮಿಲ್‌ನಲ್ಲಿ ಲೈವ್ ಆಗಿ ಎಣ್ಣೆ ಹಿಂಡುವುದನ್ನು ನೋಡಿ'}</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{language === 'en' ? 'Take home 100% pure oil from your own seeds' : 'ನಿಮ್ಮ ಬೀಜಗಳಿಂದ ತಯಾರಿಸಿದ 100% ಶುದ್ಧ ಎಣ್ಣೆ ಪಡೆಯಿರಿ'}</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{language === 'en' ? 'Fresh, raw, and highly aromatic' : 'ತಾಜಾ, ನೈಸರ್ಗಿಕ ಮತ್ತು ಸುವಾಸನೆಯುಕ್ತ'}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link href="/bring-your-own-seeds" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-12 px-6 rounded-xl shadow group">
                  Book Slot Online
                  <Calendar className="w-4 h-4 ml-2 group-hover:scale-105 transition-transform" />
                </Button>
              </Link>

              <a href={`tel:${CONTACT.phone}`} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto border-gray-300 text-gray-700 hover:bg-gray-50 h-12 px-6 rounded-xl"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call: {CONTACT.phoneDisplay}
                </Button>
              </a>
            </div>
          </div>

          {/* Right Image/Banner Section */}
          <div className="relative min-h-[350px] lg:min-h-full overflow-hidden bg-emerald-950">
            <Image
              src="/images/oil-filtering.jpeg"
              alt="Freshly pressed oil being filtered"
              fill
              className="object-cover object-center scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#102419]/70 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
