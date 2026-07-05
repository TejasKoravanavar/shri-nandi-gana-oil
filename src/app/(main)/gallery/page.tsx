'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, PlayCircle } from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import { createClient } from '@/lib/supabase/client';
import { useLanguageStore } from '@/store/language-store';

interface GalleryItem {
  id: string;
  url: string;
  caption: string | null;
  caption_kn: string | null;
  category: string;
}

const fallbackGallery: GalleryItem[] = [
  {
    id: '1',
    url: '/images/hero-mill.jpeg',
    caption: 'Our mill workers cold pressing groundnut oil using wooden gana machinery.',
    caption_kn: 'ನಮ್ಮ ಮಿಲ್ ಕಾರ್ಮಿಕರು ಮರದ ಘಾಣಿ ಬಳಸಿ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ ಹಿಂಡುತ್ತಿರುವುದು.',
    category: 'mill',
  },
  {
    id: '2',
    url: '/images/ghani-machine.jpeg',
    caption: 'Close-up look at our traditional wooden mortar and pestle gana machinery.',
    caption_kn: 'ನಮ್ಮ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಯಂತ್ರದ ಹತ್ತಿರದ ನೋಟ.',
    category: 'machinery',
  },
  {
    id: '3',
    url: '/images/oil-filtering.jpeg',
    caption: 'Fresh pure groundnut oil filtering naturally from the wooden gana press.',
    caption_kn: 'ಮರದ ಘಾಣಿಯಿಂದ ಹಿಂಡಿ ಹೊರಬರುವ ತಾಜಾ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ ಸೋಸುವ ಪ್ರಕ್ರಿಯೆ.',
    category: 'mill',
  },
  {
    id: '4',
    url: '/images/oil-bottle.jpeg',
    caption: 'Freshly bottled pure groundnut oil ready for delivery.',
    caption_kn: 'ಬಾಟಲಿಯಲ್ಲಿ ತುಂಬಿ ಡೆಲಿವರಿಗೆ ಸಿದ್ಧವಾಗಿರುವ ಶುದ್ಧ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ.',
    category: 'products',
  },
];

export default function GalleryPage() {
  const { language } = useLanguageStore();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedCaption, setSelectedCaption] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const supabase = createClient();

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const { data } = await supabase
          .from('gallery')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (data && data.length > 0) {
          setItems(data as GalleryItem[]);
        } else {
          setItems(fallbackGallery);
        }
      } catch {
        setItems(fallbackGallery);
      }
    };
    fetchGallery();
  }, [supabase]);

  const filteredItems =
    activeFilter === 'all'
      ? items
      : items.filter((item) => item.category === activeFilter);

  const openLightbox = (url: string, caption: string | null) => {
    setSelectedImage(url);
    setSelectedCaption(caption);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
    setSelectedCaption(null);
  };

  return (
    <div className="space-y-16 pb-24 bg-[#faf7f0]">
      <PageHeader
        title="Photo Gallery"
        subtitle="Pure • Traditional • Natural"
        breadcrumbs={[{ label: 'Gallery', href: '/gallery' }]}
      />

      <section className="container mx-auto max-w-6xl px-4 space-y-8">
        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-2 font-sans text-xs uppercase font-bold tracking-wider">
          {['all', 'mill', 'machinery', 'products'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2.5 rounded-full border transition-all ${
                activeFilter === filter
                  ? 'bg-[#1a3c2a] border-[#1a3c2a] text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {filter === 'all' ? (language === 'en' ? 'All Photos' : 'ಎಲ್ಲಾ ಫೋಟೋಗಳು') : filter}
            </button>
          ))}
        </div>

        {/* Masonry Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const captionText = language === 'en' ? item.caption : item.caption_kn || item.caption;

            return (
              <div
                key={item.id}
                onClick={() => openLightbox(item.url, captionText)}
                className="group relative cursor-zoom-in rounded-3xl overflow-hidden shadow-sm border border-gray-100/50 bg-white aspect-[4/3] sm:aspect-square md:aspect-[4/3]"
              >
                <Image
                  src={item.url}
                  alt={captionText || 'Oil Mill Gallery Image'}
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                {/* Overlay hover details */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 text-white space-y-1">
                  <span className="text-[10px] text-amber-400 font-sans font-bold uppercase tracking-widest">
                    {item.category}
                  </span>
                  {captionText && (
                    <p className="text-xs font-serif leading-relaxed line-clamp-2">
                      {captionText}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4"
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-all"
            aria-label="Close Lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Lightbox Content Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center gap-4 text-center"
          >
            {/* Image */}
            <div className="relative aspect-[4/3] w-full max-h-[70vh] rounded-3xl overflow-hidden shadow-2xl border border-white/5 bg-gray-900">
              <Image
                src={selectedImage}
                alt={selectedCaption || 'Gallery Zoom'}
                fill
                className="object-contain"
              />
            </div>

            {/* Caption */}
            {selectedCaption && (
              <p className="text-white/80 font-serif italic text-sm sm:text-base max-w-2xl px-4">
                {selectedCaption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
