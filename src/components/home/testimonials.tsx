'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useLanguageStore } from '@/store/language-store';

interface Testimonial {
  name: string;
  location: string;
  rating: number;
  text: string;
  textKn: string;
}

const testimonials: Testimonial[] = [
  {
    name: 'Ramesh K.',
    location: 'Gadag',
    rating: 5,
    text: 'Best quality groundnut oil I have ever used. You can taste the purity and authentic aroma in every dish.',
    textKn: 'ನಾನು ಬಳಸಿದ ಅತ್ಯುತ್ತಮ ಗುಣಮಟ್ಟದ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ ಇದು. ಪ್ರತಿ ಅಡುಗೆಯಲ್ಲೂ ಇದರ ಶುದ್ಧತೆ ಮತ್ತು ಪರಿಮಳವನ್ನು ತಿಳಿಯಬಹುದು.',
  },
  {
    name: 'Lakshmi S.',
    location: 'Hubli',
    rating: 5,
    text: 'I bring my own groundnuts and get fresh oil pressed right in front of me. Amazing service and complete transparency!',
    textKn: 'ನನ್ನ ಸ್ವಂತ ಕಡಲೆಕಾಯಿಯನ್ನು ತಂದು ನನ್ನ ಕಣ್ಣೆದುರಲ್ಲೇ ತಾಜಾ ಎಣ್ಣೆಯನ್ನು ಹಿಂಡಿಸಿಕೊಳ್ಳುತ್ತೇನೆ. ಅದ್ಭುತ ಸೇವೆ ಮತ್ತು ಪಾರದರ್ಶಕತೆ!',
  },
  {
    name: 'Prakash M.',
    location: 'Dharwad',
    rating: 5,
    text: 'Pure, natural, and so much better than store-bought refined oils. My family has seen health benefits within months.',
    textKn: 'ಅಂಗಡಿಯಲ್ಲಿ ಕೊಳ್ಳುವ ರಿಫೈನ್ಡ್ ಎಣ್ಣೆಗಳಿಗಿಂತ ಇದು ಎಷ್ಟೋ ಪಟ್ಟು ಉತ್ತಮ. ನನ್ನ ಕುಟುಂಬದವರ ಆರೋಗ್ಯದಲ್ಲಿ ಸಾಕಷ್ಟು ಸುಧಾರಣೆಯಾಗಿದೆ.',
  },
  {
    name: 'Savita R.',
    location: 'Bangalore',
    rating: 5,
    text: 'Ordered online and received fresh cold pressed coconut oil. The aroma is divine and skin benefits are wonderful.',
    textKn: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ ತಾಜಾ ಮರದ ಘಾಣಿ ಕೊಬ್ಬರಿ ಎಣ್ಣೆ ಪಡೆದೆ. ಇದರ ಸುವಾಸನೆ ಅದ್ಭುತವಾಗಿದೆ.',
  },
  {
    name: 'Manjunath H.',
    location: 'Haveri',
    rating: 5,
    text: 'Traditional method, honest business, and extremely friendly owners. Been buying from Shri Nandi for over 3 years.',
    textKn: 'ಸಾಂಪ್ರದಾಯಿಕ ವಿಧಾನ, ಪ್ರಾಮಾಣಿಕ ವ್ಯವಹಾರ ಮತ್ತು ಅತ್ಯಂತ ಸ್ನೇಹಪರ ಮಾಲೀಕರು. ಕಳೆದ 3 ವರ್ಷಗಳಿಂದ ಇಲ್ಲಿಂದಲೇ ಖರೀದಿಸುತ್ತಿದ್ದೇನೆ.',
  },
  {
    name: 'Anita P.',
    location: 'Belgaum',
    rating: 5,
    text: 'The safflower oil is excellent for heart health. Light for cooking and very authentic taste. Highly recommended.',
    textKn: 'ಕುಸುಬೆ ಎಣ್ಣೆಯು ಹೃದಯದ ಆರೋಗ್ಯಕ್ಕೆ ತುಂಬಾ ಒಳ್ಳೆಯದು. ಹಗುರವಾದ ಅಡುಗೆಗೆ ಮತ್ತು ನೈಜ ರುಚಿಗೆ ಇದು ಅತ್ಯುತ್ತಮ.',
  },
];

export default function Testimonials() {
  const { language } = useLanguageStore();
  const [activeIndex, setActiveIndex] = useState(0);

  const nextTestimonial = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  }, []);

  const prevTestimonial = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextTestimonial, 6000);
    return () => clearInterval(interval);
  }, [nextTestimonial]);

  return (
    <section className="py-24 px-4 bg-[#faf7f0]">
      <div className="container mx-auto max-w-4xl space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-serif text-[#1a3c2a] font-black">
            {language === 'en' ? 'What Our Customers Say' : 'ಗ್ರಾಹಕರ ವಿಮರ್ಶೆಗಳು'}
          </h2>
          <div className="w-16 h-[3px] bg-amber-400 mx-auto rounded-full" />
        </div>

        {/* Carousel Container */}
        <div className="relative min-h-[300px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="w-full"
            >
              <Card className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-6">
                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: testimonials[activeIndex].rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Review Text */}
                <blockquote className="text-gray-700 font-serif italic text-lg sm:text-xl max-w-2xl leading-relaxed">
                  &ldquo;
                  {language === 'en'
                    ? testimonials[activeIndex].text
                    : testimonials[activeIndex].textKn}
                  &rdquo;
                </blockquote>

                {/* Customer Details */}
                <div className="space-y-1">
                  <h4 className="font-serif font-black text-[#1a3c2a] text-lg leading-none">
                    {testimonials[activeIndex].name}
                  </h4>
                  <p className="text-xs text-gray-400 font-sans">
                    {testimonials[activeIndex].location}, Karnataka
                  </p>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Left Arrow */}
          <button
            onClick={prevTestimonial}
            className="absolute left-0 md:-left-12 top-1/2 -translate-y-1/2 bg-white hover:bg-[#1a3c2a] text-gray-500 hover:text-white border border-gray-100 p-2.5 rounded-full shadow-md hover:scale-105 active:scale-95 transition-all z-10"
            aria-label="Previous Testimonial"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={nextTestimonial}
            className="absolute right-0 md:-right-12 top-1/2 -translate-y-1/2 bg-white hover:bg-[#1a3c2a] text-gray-500 hover:text-white border border-gray-100 p-2.5 rounded-full shadow-md hover:scale-105 active:scale-95 transition-all z-10"
            aria-label="Next Testimonial"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Carousel Dots */}
        <div className="flex justify-center gap-2 pt-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === activeIndex ? 'w-8 bg-[#1a3c2a]' : 'w-2.5 bg-gray-300'
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
