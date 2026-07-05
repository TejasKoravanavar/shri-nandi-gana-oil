'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, Search, SlidersHorizontal, Grid3X3, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/shared/page-header';
import { createClient } from '@/lib/supabase/client';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  name_kn: string;
  slug: string;
  price: number;
  mrp: number;
  size: string;
  description: string;
  image: string;
  category: string;
  benefits: string[];
}

const fallbackProducts: Product[] = [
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
    category: 'cold-pressed-oils',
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
    category: 'cold-pressed-oils',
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
    category: 'cooking-oils',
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
    category: 'cooking-oils',
    benefits: ['Heart Healthy', 'Weight Management', 'Omega-6 Rich'],
  },
];

export default function ShopPage() {
  const { language } = useLanguageStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('popularity');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const { data: dbProducts } = await supabase
          .from('products')
          .select('*, variants:product_variants(*), images:product_images(*), category:categories(*)');

        if (dbProducts && dbProducts.length > 0) {
          const formatted: Product[] = dbProducts.map((p) => {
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
              category: p.category?.slug || 'cold-pressed-oils',
              benefits: p.benefits?.slice(0, 3) || [],
            };
          });
          setProducts(formatted);
          setFilteredProducts(formatted);
        } else {
          setProducts(fallbackProducts);
          setFilteredProducts(fallbackProducts);
        }
      } catch {
        setProducts(fallbackProducts);
        setFilteredProducts(fallbackProducts);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [supabase]);

  // Filter and Sort Handler
  useEffect(() => {
    let result = [...products];

    // Search Filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.name_kn.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower)
      );
    }

    // Category Filter
    if (activeCategory !== 'all') {
      result = result.filter((p) => p.category === activeCategory);
    }

    // Sort By
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      result.reverse(); // Simplified newest sort
    }

    setFilteredProducts(result);
  }, [products, search, activeCategory, sortBy]);

  return (
    <div className="space-y-16 pb-24 bg-[#faf7f0]">
      <PageHeader
        title={language === 'en' ? 'Shop Our Oils' : 'ನಮ್ಮ ಉತ್ಪನ್ನಗಳು'}
        subtitle={language === 'en' ? 'Buy 100% pure cold pressed wooden gana oils online' : 'ಮರದ ಘಾಣಿ ಎಣ್ಣೆಗಳನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಖರೀದಿಸಿ'}
        breadcrumbs={[{ label: 'Shop', href: '/shop' }]}
      />

      <section className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search Bar */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-3">
              <Label className="text-sm font-sans font-bold text-gray-700">Search Products</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search oils..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-11 rounded-xl border-gray-200"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-gray-700">
                <SlidersHorizontal className="w-4 h-4" />
                <span className="text-sm font-sans font-bold">Categories</span>
              </div>
              <Separator />
              <div className="flex flex-col gap-2 font-sans text-xs uppercase font-bold tracking-wider">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`text-left px-4 py-2.5 rounded-xl transition-all ${
                    activeCategory === 'all'
                      ? 'bg-[#1a3c2a] text-white'
                      : 'text-gray-600 hover:bg-emerald-950/5'
                  }`}
                >
                  All Oils
                </button>
                <button
                  onClick={() => setActiveCategory('cold-pressed-oils')}
                  className={`text-left px-4 py-2.5 rounded-xl transition-all ${
                    activeCategory === 'cold-pressed-oils'
                      ? 'bg-[#1a3c2a] text-white'
                      : 'text-gray-600 hover:bg-emerald-950/5'
                  }`}
                >
                  Cold Pressed Oils
                </button>
                <button
                  onClick={() => setActiveCategory('cooking-oils')}
                  className={`text-left px-4 py-2.5 rounded-xl transition-all ${
                    activeCategory === 'cooking-oils'
                      ? 'bg-[#1a3c2a] text-white'
                      : 'text-gray-600 hover:bg-emerald-950/5'
                  }`}
                >
                  Cooking Oils
                </button>
              </div>
            </div>
          </div>

          {/* Product Listing Section */}
          <div className="lg:col-span-3 space-y-6">
            {/* Header Controls */}
            <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-gray-500 font-sans text-xs">
                <Grid3X3 className="w-4 h-4 text-amber-500" />
                <span>Showing {filteredProducts.length} Products</span>
              </div>

              {/* Sorting */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-sans text-gray-400 shrink-0">Sort By:</span>
                <Select onValueChange={(val) => setSortBy(val || 'popularity')} value={sortBy}>
                  <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200 bg-white font-sans text-xs">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent className="bg-white rounded-xl">
                    <SelectItem value="popularity" className="cursor-pointer">Popularity</SelectItem>
                    <SelectItem value="price-low" className="cursor-pointer">Price: Low to High</SelectItem>
                    <SelectItem value="price-high" className="cursor-pointer">Price: High to Low</SelectItem>
                    <SelectItem value="newest" className="cursor-pointer">Newest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-[#1a3c2a]" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-4">
                <p className="text-gray-500 font-sans">No products found matching your filters.</p>
                <Button
                  onClick={() => {
                    setSearch('');
                    setActiveCategory('all');
                  }}
                  className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => {
                  const discount = Math.round(((p.mrp - p.price) / p.mrp) * 100);

                  return (
                    <Card
                      key={p.id}
                      className="bg-white border border-gray-100/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                    >
                      {/* Image */}
                      <Link href={`/product/${p.slug}`} className="block relative aspect-square bg-[#faf7f0] overflow-hidden">
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                        {discount > 0 && (
                          <Badge className="absolute top-4 left-4 bg-red-600 text-white border-none font-bold rounded-lg text-xs px-2.5 py-1">
                            {discount}% OFF
                          </Badge>
                        )}
                      </Link>

                      {/* Content */}
                      <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <span className="text-[10px] text-[#c8a45e] uppercase tracking-wider font-bold">
                            {p.size} Pack
                          </span>
                          <Link href={`/product/${p.slug}`}>
                            <h3 className="text-base font-serif font-black text-[#1a3c2a] leading-tight group-hover:text-[#2d5016]">
                              {p.name}
                            </h3>
                          </Link>
                          <p className="text-gray-500 text-xs font-sans line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>
                        </div>

                        {/* Price & Action */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <div>
                            <p className="text-base font-bold font-sans text-gray-900 leading-none">
                              ₹{p.price}
                            </p>
                            <p className="text-[10px] text-gray-400 line-through font-sans mt-0.5">
                              ₹{p.mrp}
                            </p>
                          </div>
                          <Link href={`/product/${p.slug}`}>
                            <Button
                              size="sm"
                              className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-9 px-4 rounded-xl text-xs gap-1.5"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                              View
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
