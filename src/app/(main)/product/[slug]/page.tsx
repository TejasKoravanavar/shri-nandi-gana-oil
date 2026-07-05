'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, Share2, Shield, HeartHandshake, Undo2, Award, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/shared/page-header';
import { createClient } from '@/lib/supabase/client';
import { useCartStore } from '@/store/cart-store';
import { useLanguageStore } from '@/store/language-store';
import { useAuth } from '@/hooks/use-auth';
import toast from 'react-hot-toast';

interface ProductVariant {
  id: string;
  size: string;
  price: number;
  mrp: number;
  stock: number;
}

interface ProductDetails {
  id: string;
  name: string;
  name_kn: string;
  slug: string;
  description: string;
  description_kn: string;
  short_description: string;
  benefits: string[];
  benefits_kn: string[];
  ingredients: string;
  ingredients_kn: string;
  nutrition_facts: Record<string, string>;
  image: string;
  variants: ProductVariant[];
  faqs: { question: string; answer: string; question_kn?: string; answer_kn?: string }[];
}

const fallbackProducts: Record<string, ProductDetails> = {
  'pure-groundnut-oil': {
    id: '1',
    name: 'Pure Groundnut Oil',
    name_kn: 'ಶುದ್ಧ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ',
    slug: 'pure-groundnut-oil',
    description: 'Our Groundnut Oil is extracted from premium grade seeds using a traditional wooden gana. Crushed slowly without high heat, this unrefined oil retains its natural Vitamin E, aroma, and rich monounsaturated (MUFA) fats, making it ideal for high-heat Indian deep frying, seasoning, and baking.',
    description_kn: 'ನಮ್ಮ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆಯನ್ನು ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಬಳಸಿ ಕಡಲೆಕಾಯಿ ಬೀಜಗಳಿಂದ ಹಿಂಡಲಾಗಿದೆ.',
    short_description: 'Traditional wood-pressed groundnut oil. 100% natural, chemical-free.',
    benefits: [
      'Rich in MUFA & PUFA for a healthy heart',
      'Helps manage cholesterol balance',
      'High smoke point - excellent for deep frying',
      'Loaded with natural Vitamin E antioxidants',
    ],
    benefits_kn: [
      'ಹೃದಯದ ಆರೋಗ್ಯಕ್ಕೆ MUFA ಮತ್ತು PUFA ಸಮೃದ್ಧವಾಗಿದೆ',
      'ಕೊಲೆಸ್ಟ್ರಾಲ್ ನಿಯಂತ್ರಣಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ',
      'ಹೆಚ್ಚಿನ ಹೊಗೆ ಬಿಂದು - ಆಳವಾದ ಕರಿಯಲು ಉತ್ತಮ',
    ],
    ingredients: '100% Raw Groundnut Seeds',
    ingredients_kn: '100% ನೈಸರ್ಗಿಕ ಕಡಲೆಕಾಯಿ ಬೀಜಗಳು',
    nutrition_facts: {
      'Energy': '900 Kcal',
      'Total Fat': '100g',
      'Saturated Fat': '20g',
      'MUFA': '48g',
      'PUFA': '32g',
      'Cholesterol': 'NIL',
      'Trans Fat': 'NIL',
    },
    image: '/images/groundnut-oil.jpeg',
    variants: [
      { id: 'g1', size: '250ml', price: 120, mrp: 150, stock: 50 },
      { id: 'g2', size: '500ml', price: 220, mrp: 280, stock: 50 },
      { id: 'g3', size: '1L', price: 420, mrp: 520, stock: 100 },
      { id: 'g4', size: '2L', price: 800, mrp: 1000, stock: 25 },
      { id: 'g5', size: '5L', price: 1700, mrp: 2200, stock: 10 },
    ],
    faqs: [
      { question: 'Is this groundnut oil filtered?', answer: 'It is naturally settled and single-filtered through cheesecloth to keep it pure and rich. No chemical refining is done.' },
      { question: 'Can I use this oil for deep frying?', answer: 'Yes, wood-pressed groundnut oil has a high smoke point (approx 220°C), making it excellent and safe for deep frying.' },
    ],
  },
  'pure-coconut-oil': {
    id: '2',
    name: 'Pure Coconut Oil',
    name_kn: 'ಶುದ್ಧ ತೆಂಗಿನಕಾಯಿ ಎಣ್ಣೆ',
    slug: 'pure-coconut-oil',
    description: 'Extracted from premium sun-dried copra (coconuts) in wooden gana, our pure coconut oil is completely raw and aromatic. Perfect for traditional South Indian curries, stir-fries, baking, as well as cosmetic hair and skin nourishment.',
    description_kn: 'ತಾಜಾ ಒಣ ಕೊಬ್ಬರಿಯಿಂದ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಬಳಸಿ ಹಿಂಡಿದ ಶುದ್ಧ ತೆಂಗಿನಕಾಯಿ ಎಣ್ಣೆ.',
    short_description: 'Pure multi-purpose wooden gana coconut oil. Real aroma, chemical-free.',
    benefits: [
      'Rich in Lauric Acid for immune support',
      'Contains healthy Medium Chain Triglycerides (MCTs)',
      'Superb for deep hair conditioning and skin care',
      'Natural antibacterial and antifungal properties',
    ],
    benefits_kn: [
      'ರೋಗನಿರೋಧಕ ಶಕ್ತಿಗಾಗಿ ಲಾರಿಕ್ ಆಮ್ಲ ಸಮೃದ್ಧ',
      'ಕೂದಲು ಮತ್ತು ಚರ್ಮದ ಪೋಷಣೆಗೆ ಅತ್ಯುತ್ತಮ',
    ],
    ingredients: '100% Sun-dried Copra (Coconuts)',
    ingredients_kn: '100% ಶುದ್ಧ ಒಣ ಕೊಬ್ಬರಿ',
    nutrition_facts: {
      'Energy': '900 Kcal',
      'Total Fat': '99g',
      'Saturated Fat': '86g',
      'MUFA': '6g',
      'PUFA': '2g',
      'Cholesterol': 'NIL',
      'Trans Fat': 'NIL',
    },
    image: '/images/coconut-oil.jpeg',
    variants: [
      { id: 'c1', size: '250ml', price: 100, mrp: 130, stock: 50 },
      { id: 'c2', size: '500ml', price: 190, mrp: 240, stock: 50 },
      { id: 'c3', size: '1L', price: 360, mrp: 450, stock: 100 },
      { id: 'c4', size: '2L', price: 680, mrp: 850, stock: 25 },
      { id: 'c5', size: '5L', price: 1500, mrp: 1900, stock: 10 },
    ],
    faqs: [
      { question: 'Does this coconut oil freeze in winters?', answer: 'Yes, pure coconut oil naturally solidifies below 24°C. This is a primary sign of its raw purity.' },
    ],
  },
  'pure-sunflower-oil': {
    id: '3',
    name: 'Pure Sunflower Oil',
    name_kn: 'ಶುದ್ಧ ಸೂರ್ಯಕಾಂತಿ ಎಣ್ಣೆ',
    slug: 'pure-sunflower-oil',
    description: 'Extracted slowly from premium sunflower seeds. It provides a light color and neutral flavor with a high smoke point, ideal for versatile everyday cooking without changing the core taste of your culinary dishes.',
    description_kn: 'ಉತ್ತಮ ಸೂರ್ಯಕಾಂತಿ ಬೀಜಗಳಿಂದ ಸಾಂಪ್ರದಾಯಿಕವಾಗಿ ತಯಾರಿಸಿದ ಎಣ್ಣೆ.',
    short_description: 'Light and nutrient-dense sunflower oil. Rich in Vitamin E.',
    benefits: [
      'Excellent source of Vitamin E antioxidants',
      'Light, neutral flavor for versatile cooking',
      'High in healthy polyunsaturated fats (PUFA)',
    ],
    benefits_kn: [
      'ವಿಟಮಿನ್ E ಆಂಟಿಆಕ್ಸಿಡೆಂಟ್ ಸಮೃದ್ಧ',
      'ದೈನಂದಿನ ಅಡುಗೆಗೆ ಹಗುರವಾದ ಎಣ್ಣೆ',
    ],
    ingredients: '100% Sunflower Seeds',
    ingredients_kn: '100% ಸೂರ್ಯಕಾಂತಿ ಬೀಜಗಳು',
    nutrition_facts: {
      'Energy': '884 Kcal',
      'Total Fat': '100g',
      'Saturated Fat': '12g',
      'MUFA': '46g',
      'PUFA': '36g',
      'Cholesterol': 'NIL',
    },
    image: '/images/sunflower-oil.jpeg',
    variants: [
      { id: 's1', size: '250ml', price: 90, mrp: 120, stock: 50 },
      { id: 's2', size: '500ml', price: 170, mrp: 220, stock: 50 },
      { id: 's3', size: '1L', price: 320, mrp: 400, stock: 100 },
      { id: 's4', size: '2L', price: 600, mrp: 760, stock: 25 },
      { id: 's5', size: '5L', price: 1400, mrp: 1700, stock: 10 },
    ],
    faqs: [
      { question: 'Is this bleached?', answer: 'No, our sunflower oil retains its natural light golden color and has not been subjected to chemical bleaching clays.' },
    ],
  },
  'pure-safflower-oil': {
    id: '4',
    name: 'Pure Safflower Oil',
    name_kn: 'ಶುದ್ಧ ಕುಸುಬೆ ಎಣ್ಣೆ',
    slug: 'pure-safflower-oil',
    description: 'Pressed from quality safflower seeds in wooden gana mortar. It contains high amounts of Omega-6 fatty acids which help support a healthy circulatory system and blood sugar balance.',
    description_kn: 'ಗುಣಮಟ್ಟದ ಕುಸುಬೆ ಬೀಜಗಳಿಂದ ತಯಾರಿಸಿದ ಶುದ್ಧ ಎಣ್ಣೆ.',
    short_description: 'Heart-healthy safflower oil. Extracted using traditional wooden gana.',
    benefits: [
      'High in heart-healthy unsaturated fats',
      'Rich in Omega-6 fatty acids',
      'Helps maintain blood sugar balance',
    ],
    benefits_kn: [
      'ಒಮೆಗಾ-6 ಕೊಬ್ಬಿನಾಮ್ಲಗಳಿಂದ ಸಮೃದ್ಧವಾಗಿದೆ',
      'ಹೃದಯದ ಆರೋಗ್ಯಕ್ಕೆ ಒಳ್ಳೆಯದು',
    ],
    ingredients: '100% Safflower Seeds',
    ingredients_kn: '100% ಕುಸುಬೆ ಬೀಜಗಳು',
    nutrition_facts: {
      'Energy': '884 Kcal',
      'Total Fat': '100g',
      'Saturated Fat': '8g',
      'MUFA': '15g',
      'PUFA': '75g',
      'Cholesterol': 'NIL',
    },
    image: '/images/safflower-oil.jpeg',
    variants: [
      { id: 'saf1', size: '250ml', price: 110, mrp: 140, stock: 50 },
      { id: 'saf2', size: '500ml', price: 200, mrp: 260, stock: 50 },
      { id: 'saf3', size: '1L', price: 380, mrp: 480, stock: 100 },
      { id: 'saf4', size: '2L', price: 720, mrp: 900, stock: 25 },
      { id: 'saf5', size: '5L', price: 1600, mrp: 2000, stock: 10 },
    ],
    faqs: [
      { question: 'What is Safflower?', answer: 'Safflower (Kusube in Kannada) is a traditional oilseed crop known for producing very light, healthy, and unsaturated oil.' },
    ],
  },
};

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { language } = useLanguageStore();
  const { user } = useAuth();
  const addItem = useCartStore((state) => state.addItem);

  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const { data: p } = await supabase
          .from('products')
          .select('*, variants:product_variants(*), images:product_images(*), faqs:product_faqs(*)')
          .eq('slug', slug)
          .single();

        if (p) {
          const primaryImg = p.images?.find((img: { is_primary: boolean }) => img.is_primary)?.url || p.images?.[0]?.url || '/images/oil-bottle.jpeg';
          const formatted: ProductDetails = {
            id: p.id,
            name: p.name,
            name_kn: p.name_kn || p.name,
            slug: p.slug,
            description: p.description || '',
            description_kn: p.description_kn || p.description || '',
            short_description: p.short_description || '',
            benefits: p.benefits || [],
            benefits_kn: p.benefits_kn || p.benefits || [],
            ingredients: p.ingredients || '',
            ingredients_kn: p.ingredients_kn || p.ingredients || '',
            nutrition_facts: p.nutrition_facts || {},
            image: primaryImg,
            variants: p.variants || [],
            faqs: p.faqs || [],
          };
          setProduct(formatted);
          const defaultVar = formatted.variants.find((v) => v.size === '1L') || formatted.variants[0];
          setSelectedVariant(defaultVar || null);
        } else {
          const fallback = fallbackProducts[slug];
          setProduct(fallback || null);
          if (fallback) {
            setSelectedVariant(fallback.variants.find((v) => v.size === '1L') || fallback.variants[0]);
          }
        }
      } catch {
        const fallback = fallbackProducts[slug];
        setProduct(fallback || null);
        if (fallback) {
          setSelectedVariant(fallback.variants.find((v) => v.size === '1L') || fallback.variants[0]);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [slug, supabase]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <span className="animate-spin text-2xl">⟳</span>
      </div>
    );
  }

  if (!product || !selectedVariant) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-serif font-black text-[#1a3c2a]">Product Not Found</h2>
        <Link href="/shop">
          <Button className="bg-[#1a3c2a]">Back to Shop</Button>
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      variant_id: selectedVariant.id,
      product_name: product.name,
      product_slug: product.slug,
      variant_size: selectedVariant.size,
      price: selectedVariant.price,
      mrp: selectedVariant.mrp,
      quantity,
      image_url: product.image,
    });
    toast.success(`${product.name} (${selectedVariant.size}) added to cart!`);
  };

  const discount = Math.round(((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100);

  return (
    <div className="space-y-12 pb-24 bg-[#faf7f0]">
      <PageHeader
        title={language === 'en' ? product.name : product.name_kn}
        subtitle={product.short_description}
        breadcrumbs={[
          { label: 'Shop', href: '/shop' },
          { label: product.name, href: `/product/${product.slug}` },
        ]}
      />

      <div className="container mx-auto max-w-5xl px-4">
        {/* Core Product Info */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100/50">
          {/* Left Gallery Image */}
          <div className="md:col-span-6 relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover object-center"
            />
          </div>

          {/* Right Core Details */}
          <div className="md:col-span-6 space-y-6">
            <div className="space-y-2">
              <Badge className="bg-[#1a3c2a]/10 hover:bg-[#1a3c2a]/10 text-[#1a3c2a] border-none font-sans font-bold text-[10px] tracking-wider uppercase rounded-lg px-2.5 py-1">
                Wooden Gana Cold Pressed
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#1a3c2a]">
                {language === 'en' ? product.name : product.name_kn}
              </h2>
              <p className="text-gray-500 text-xs font-sans">
                FSSAI License: 21222081000457
              </p>
            </div>

            {/* Price Display */}
            <div className="flex items-baseline gap-4 pt-2 border-t border-gray-100">
              <span className="text-3xl font-black font-sans text-gray-900">
                ₹{selectedVariant.price}
              </span>
              {selectedVariant.mrp > selectedVariant.price && (
                <>
                  <span className="text-sm text-gray-400 line-through font-sans">
                    ₹{selectedVariant.mrp}
                  </span>
                  <Badge className="bg-red-600 text-white font-sans font-bold text-xs border-none rounded-lg px-2 py-0.5 shadow">
                    {discount}% OFF
                  </Badge>
                </>
              )}
            </div>

            {/* Size Variants Pills */}
            <div className="space-y-3">
              <Label className="text-xs font-sans font-bold text-gray-700 uppercase tracking-wider">
                Select Available Size
              </Label>
              <div className="flex flex-wrap gap-2.5 font-sans text-sm">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQuantity(1);
                    }}
                    className={`px-4 py-2 rounded-xl border-2 font-bold transition-all ${
                      selectedVariant.id === v.id
                        ? 'border-[#1a3c2a] bg-[#1a3c2a] text-white'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>

            {/* Add to Cart Layout */}
            <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden h-12 bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 hover:bg-gray-50 text-gray-500 font-sans font-bold"
                >
                  -
                </button>
                <span className="px-4 font-sans font-bold text-gray-900">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-4 hover:bg-gray-50 text-gray-500 font-sans font-bold"
                >
                  +
                </button>
              </div>

              <Button
                onClick={handleAddToCart}
                className="flex-grow bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-12 rounded-xl text-base shadow-lg shadow-emerald-950/10 gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </Button>
            </div>

            {/* Share / Details */}
            <div className="flex items-center gap-6 pt-2 text-xs font-sans text-gray-500">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Product page link copied to clipboard!');
                }}
                className="flex items-center gap-1.5 hover:text-amber-500 transition-colors"
              >
                <Share2 className="w-4 h-4 text-amber-500" />
                Share Link
              </button>
            </div>
          </div>
        </div>

        {/* Details and Nutrition Tabs */}
        <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100/50 mt-8">
          <Tabs defaultValue="benefits" className="space-y-6">
            <TabsList className="bg-[#faf7f0] rounded-xl p-1 gap-1 flex overflow-x-auto w-full md:w-auto h-auto shrink-0 justify-start">
              <TabsTrigger
                value="benefits"
                className="rounded-lg h-9 font-sans font-bold text-xs uppercase tracking-wider data-[state=active]:bg-[#1a3c2a] data-[state=active]:text-white cursor-pointer"
              >
                Benefits
              </TabsTrigger>
              <TabsTrigger
                value="nutrition"
                className="rounded-lg h-9 font-sans font-bold text-xs uppercase tracking-wider data-[state=active]:bg-[#1a3c2a] data-[state=active]:text-white cursor-pointer"
              >
                Nutrition Facts
              </TabsTrigger>
              <TabsTrigger
                value="ingredients"
                className="rounded-lg h-9 font-sans font-bold text-xs uppercase tracking-wider data-[state=active]:bg-[#1a3c2a] data-[state=active]:text-white cursor-pointer"
              >
                Ingredients
              </TabsTrigger>
            </TabsList>

            {/* Health Benefits */}
            <TabsContent value="benefits" className="space-y-4">
              <h3 className="text-lg font-serif font-black text-[#1a3c2a]">
                Why is it good for your health?
              </h3>
              <p className="text-gray-600 font-sans text-sm leading-relaxed">
                {language === 'en' ? product.description : product.description_kn}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 font-sans text-sm text-gray-700">
                {(language === 'en' ? product.benefits : product.benefits_kn).map((b, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 bg-[#faf7f0] rounded-xl px-4 py-3 border border-gray-100/50">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Nutrition Table */}
            <TabsContent value="nutrition" className="space-y-4">
              <h3 className="text-lg font-serif font-black text-[#1a3c2a]">Nutrition Information</h3>
              <p className="text-xs text-gray-400 font-sans mb-4">Values measured per 100 grams of raw product.</p>
              <div className="border border-gray-100 rounded-2xl overflow-hidden max-w-md">
                <table className="w-full text-left font-sans text-sm">
                  <thead>
                    <tr className="bg-[#faf7f0] border-b border-gray-100 font-bold text-[#1a3c2a]">
                      <th className="p-3">Nutrients</th>
                      <th className="p-3 text-right">Value per 100g</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    {Object.entries(product.nutrition_facts).map(([key, val]) => (
                      <tr key={key}>
                        <td className="p-3 font-semibold text-gray-700">{key}</td>
                        <td className="p-3 text-right">{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Ingredients */}
            <TabsContent value="ingredients" className="space-y-4">
              <h3 className="text-lg font-serif font-black text-[#1a3c2a]">Ingredients Used</h3>
              <p className="text-gray-600 font-sans text-sm leading-relaxed">
                {language === 'en' ? product.ingredients : product.ingredients_kn}
              </p>
            </TabsContent>
          </Tabs>
        </div>

        {/* FAQs Section */}
        {product.faqs && product.faqs.length > 0 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100/50 mt-8">
            <h3 className="text-lg font-serif font-black text-[#1a3c2a] mb-6">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {product.faqs.map((faq, idx) => (
                <details key={idx} className="group bg-[#faf7f0] rounded-2xl p-5 border border-gray-100/50 cursor-pointer transition-all">
                  <summary className="font-sans font-bold text-sm text-gray-800 flex items-center justify-between list-none focus:outline-none">
                    <span>{language === 'en' ? faq.question : faq.question_kn || faq.question}</span>
                    <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p className="font-sans text-xs text-gray-500 leading-relaxed pt-3 border-t border-gray-200/40 mt-3">
                    {language === 'en' ? faq.answer : faq.answer_kn || faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
