'use client';

import { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { CONTACT } from '@/lib/constants';

export default function WhatsappButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 200) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <a
      href={`https://wa.me/${CONTACT.whatsapp.replace('+', '')}?text=Hi!%20I'm%20interested%20in%20Shri%20Nandi%20Cold%20Press%20Oils.`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-3.5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 group flex items-center justify-center"
      aria-label="Contact on WhatsApp"
    >
      {/* Pulse ring effect */}
      <span className="absolute inset-0 rounded-full bg-[#25D366]/30 animate-ping group-hover:animate-none" />
      <MessageCircle className="w-7 h-7 relative z-10" />
    </a>
  );
}
