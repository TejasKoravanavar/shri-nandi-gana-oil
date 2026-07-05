'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ChevronDown, Leaf, Shield, Sparkles, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguageStore } from '@/store/language-store';

export default function HeroSection() {
  const { language } = useLanguageStore();

  const handleScrollDown = () => {
    window.scrollTo({
      top: window.innerHeight - 80,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center text-white overflow-hidden bg-[#102419]">
      {/* Background Image with Dark Green Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-mill.jpeg"
          alt="Traditional Wooden Ghani Oil Press Mill"
          fill
          priority
          className="object-cover object-center opacity-30 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#faf7f0] via-[#102419]/80 to-[#102419]" />
      </div>

      <div className="container mx-auto px-4 relative z-10 py-20 text-center space-y-8 max-w-4xl">
        {/* Top Badges / Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs tracking-widest uppercase font-semibold font-sans mx-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Pure • Traditional • Natural</span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-serif font-black tracking-wide leading-[1.1] text-white"
        >
          {language === 'en' ? 'Pure Traditional' : 'ಶುದ್ಧ ಸಾಂಪ್ರದಾಯಿಕ'}{' '}
          <span className="text-amber-400">
            {language === 'en' ? 'Wooden Gana' : 'ಮರದ ಘಾಣಿ'}
          </span>{' '}
          {language === 'en' ? 'Oils' : 'ಎಣ್ಣೆಗಳು'}
        </motion.h1>

        {/* Subtitle / Key Features */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-white/80 font-serif italic text-base sm:text-lg max-w-2xl mx-auto"
        >
          {language === 'en'
            ? 'Freshly pressed in small batches, retaining 100% natural nutrition without chemicals, refining or preservatives.'
            : 'ರಾಸಾಯನಿಕ ಅಥವಾ ಸಂರಕ್ಷಕಗಳಿಲ್ಲದೆ ಸಣ್ಣ ಬ್ಯಾಚ್‌ಗಳಲ್ಲಿ ತಯಾರಿಸಿದ ಶುದ್ಧ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಎಣ್ಣೆಗಳು.'}
        </motion.p>

        {/* Feature Badges Row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-4 font-sans text-xs tracking-wider uppercase font-semibold text-white/90"
        >
          <div className="flex items-center gap-2.5 justify-center bg-white/5 border border-white/10 rounded-2xl py-3.5 px-4 backdrop-blur-sm">
            <Leaf className="w-4 h-4 text-amber-400" />
            <span>{language === 'en' ? '100% Natural' : '100% ನೈಸರ್ಗಿಕ'}</span>
          </div>
          <div className="flex items-center gap-2.5 justify-center bg-white/5 border border-white/10 rounded-2xl py-3.5 px-4 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{language === 'en' ? 'Wooden Gana' : 'ಮರದ ಘಾಣಿ'}</span>
          </div>
          <div className="flex items-center gap-2.5 justify-center bg-white/5 border border-white/10 rounded-2xl py-3.5 px-4 backdrop-blur-sm">
            <Shield className="w-4 h-4 text-amber-400" />
            <span>{language === 'en' ? 'Chemical Free' : 'ರಾಸಾಯನಿಕ ಮುಕ್ತ'}</span>
          </div>
          <div className="flex items-center gap-2.5 justify-center bg-white/5 border border-white/10 rounded-2xl py-3.5 px-4 backdrop-blur-sm">
            <Heart className="w-4 h-4 text-amber-400" />
            <span>{language === 'en' ? 'Rich Nutrition' : 'ಸಮೃದ್ಧ ಪೌಷ್ಟಿಕಾಂಶ'}</span>
          </div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <Link href="/shop" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold text-base h-12 px-8 rounded-xl shadow-lg shadow-amber-400/20 hover:scale-105 active:scale-95 transition-all">
              {language === 'en' ? 'Buy Oils Online' : 'ಈಗಲೇ ಖರೀದಿಸಿ'}
            </Button>
          </Link>
          <Link href="/bring-your-own-seeds" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 font-bold text-base h-12 px-8 rounded-xl backdrop-blur-sm hover:scale-105 active:scale-95 transition-all"
            >
              {language === 'en' ? 'Bring Your Own Grains' : 'ನಿಮ್ಮ ಬೀಜಗಳನ್ನು ತನ್ನಿ'}
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Floating Scroll Indicator */}
      <motion.button
        onClick={handleScrollDown}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/50 hover:text-amber-400 transition-colors"
      >
        <span className="text-[10px] tracking-widest uppercase font-sans">
          {language === 'en' ? 'Scroll' : 'ಸ್ಕ್ರೋಲ್'}
        </span>
        <ChevronDown className="w-5 h-5 animate-bounce" />
      </motion.button>
    </section>
  );
}
