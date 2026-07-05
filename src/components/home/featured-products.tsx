import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/server';

interface LocalProduct {
  id: string;
  name: string;
  name_kn: string;
  slug: string;
  price: number;
  mrp: number;
  size: string;
  description: string;
  image: string;
  benefits: string[];
}

const fallbackProducts: LocalProduct[] = [
  {
    id: '1',
    name: 'Pure Groundnut Oil',
    name_kn: 'ಶುದ್ಧ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ',
    slug: 'pure-groundnut-oil',
    price: 420,
    mrp: 520,
    size: '1L',
    description: 'Rich in MUFA & PUFA, perfect for daily cooking, deep frying, and traditional Indian recipes.',
    image: '/images/groundnut-oil.jpeg',
    benefits: ['Heart Healthy', 'High Smoke Point', 'Rich in Vitamin E'],
  },
  {
    id: '2',
    name: 'Pure Coconut Oil',
    name_kn: 'ಶುದ್ಧ ತೆಂಗಿನಕಾಯಿ ಎಣ್ಣೆ',
    slug: 'pure-coconut-oil',
    price: 360,
    mrp: 450,
    size: '1L',
    description: 'Rich in Lauric Acid, excellent for hair growth, skin moisturizing, and traditional South Indian dishes.',
    image: '/images/coconut-oil.jpeg',
    benefits: ['Boosts Immunity', 'Hair & Skin Care', 'Antibacterial'],
  },
  {
    id: '3',
    name: 'Pure Sunflower Oil',
    name_kn: 'ಶುದ್ಧ ಸೂರ್ಯಕಾಂತಿ ಎಣ್ಣೆ',
    slug: 'pure-sunflower-oil',
    price: 320,
    mrp: 400,
    size: '1L',
    description: 'Light in flavor and loaded with Vitamin E. Ideal for shallow frying and salad dressings.',
    image: '/images/sunflower-oil.jpeg',
    benefits: ['Light Flavour', 'Vitamin E Rich', 'Versatile Cooking'],
  },
  {
    id: '4',
    name: 'Pure Safflower Oil',
    name_kn: 'ಶುದ್ಧ ಕುಸುಬೆ ಎಣ್ಣೆ',
    slug: 'pure-safflower-oil',
    price: 380,
    mrp: 480,
    size: '1L',
    description: 'High in Omega-6 and PUFA, helpful for weight management and maintaining healthy heart function.',
    image: '/images/safflower-oil.jpeg',
    benefits: ['Heart Healthy', 'Weight Management', 'Omega-6 Rich'],
  },
];

export default async function FeaturedProducts() {
  let products: LocalProduct[] = [];

  try {
    const supabase = await createClient();
    const { data: dbProducts } = await supabase
      .from('products')
      .select('*, variants:product_variants(*), images:product_images(*)')
      .eq('is_featured', true)
      .eq('is_active', true)
      .limit(4);

    if (dbProducts && dbProducts.length > 0) {
      products = dbProducts.map((p) => {
        const primaryImg = p.images?.find((img: { is_primary: boolean }) => img.is_primary)?.url || p.images?.[0]?.url || '/images/oil-bottle.jpeg';
        const primaryVar = p.variants?.find((v: { size: string }) => v.size === '1L') || p.variants?.[0];
        return {
          id: p.id,
          name: p.name,
          name_kn: p.name_kn || p.name,
          slug: p.slug,
          price: primaryVar?.price || 420,
          mrp: primaryVar?.mrp || 520,
          size: primaryVar?.size || '1L',
          description: p.short_description || p.description || '',
          image: primaryImg,
          benefits: p.benefits?.slice(0, 3) || [],
        };
      });
    }
  } catch (err) {
    console.error('Error fetching featured products:', err);
  }

  // Fallback to static data if no database products are returned
  if (products.length === 0) {
    products = fallbackProducts;
  }

  return (
    <section className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-6xl space-y-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-4 text-center md:text-left">
            <h2 className="text-3xl md:text-5xl font-serif text-[#1a3c2a] font-black">
              Our Premium Oils
            </h2>
            <div className="w-16 h-[3px] bg-amber-400 rounded-full mx-auto md:mx-0" />
            <p className="text-gray-500 font-serif italic text-base">
              Pure, cold pressed wooden gana oils for healthy cooking.
            </p>
          </div>
          <Link href="/shop" className="mx-auto md:mx-0 shrink-0">
            <Button
              variant="outline"
              className="border-[#1a3c2a] text-[#1a3c2a] hover:bg-[#1a3c2a] hover:text-white rounded-xl h-11 px-5 group"
            >
              View All Products
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((p) => {
            const discount = Math.round(((p.mrp - p.price) / p.mrp) * 100);

            return (
              <Card
                key={p.id}
                className="bg-[#faf7f0] border-none rounded-3xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
              >
                {/* Image Section */}
                <Link href={`/product/${p.slug}`} className="block relative aspect-square overflow-hidden bg-gray-200">
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  {discount > 0 && (
                    <Badge className="absolute top-4 left-4 bg-red-600 hover:bg-red-700 text-white rounded-lg px-2.5 py-1 text-xs font-sans font-bold border-none shadow-md">
                      {discount}% OFF
                    </Badge>
                  )}
                  <div className="absolute top-4 right-4 bg-white/80 hover:bg-white text-gray-500 hover:text-red-500 p-2 rounded-xl transition-all shadow-sm">
                    <Heart className="w-4 h-4" />
                  </div>
                </Link>

                {/* Content Section */}
                <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    {/* Size Badge */}
                    <span className="text-[10px] uppercase tracking-wider text-[#c8a45e] font-sans font-bold">
                      {p.size} Pack
                    </span>

                    {/* Name */}
                    <Link href={`/product/${p.slug}`}>
                      <h3 className="text-lg font-serif font-black text-[#1a3c2a] leading-snug group-hover:text-[#2d5016] transition-colors">
                        {p.name}
                      </h3>
                    </Link>

                    {/* Description */}
                    <p className="text-gray-500 text-xs font-sans line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  {/* Benefits tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {p.benefits.map((b, idx) => (
                      <span
                        key={idx}
                        className="bg-emerald-950/5 text-[#1a3c2a] text-[10px] font-sans font-medium px-2 py-0.5 rounded-lg"
                      >
                        {b}
                      </span>
                    ))}
                  </div>

                  {/* Pricing and Button */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200/50">
                    <div>
                      <p className="text-lg font-bold font-sans text-gray-900 leading-none">
                        ₹{p.price}
                      </p>
                      <p className="text-xs text-gray-400 line-through font-sans mt-0.5">
                        ₹{p.mrp}
                      </p>
                    </div>

                    <Link href={`/product/${p.slug}`}>
                      <Button
                        size="sm"
                        className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold rounded-xl h-9 px-4 font-sans text-xs gap-1.5 shadow"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
