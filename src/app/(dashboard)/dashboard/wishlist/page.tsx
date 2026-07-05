'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Trash2, Loader2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useCartStore } from '@/store/cart-store';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  price: number;
}

interface WishlistItem {
  id: string;
  product_id: string;
  product: Product;
}

export default function WishlistPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  const supabase = createClient();

  const fetchWishlist = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('wishlists')
        .select('*, product:products(*, variants:product_variants(*), images:product_images(*))')
        .eq('user_id', user.id);

      if (!error && data) {
        // Format to map correct price, variant & images
        const formatted: WishlistItem[] = data.map((w) => {
          const p = w.product;
          const primaryImg = p.images?.find((img: { is_primary: boolean }) => img.is_primary)?.url || p.images?.[0]?.url || '/images/oil-bottle.jpeg';
          const primaryVar = p.variants?.find((v: { size: string }) => v.size === '1L') || p.variants?.[0];
          return {
            id: w.id,
            product_id: w.product_id,
            product: {
              id: p.id,
              name: p.name,
              slug: p.slug,
              description: p.short_description || p.description || '',
              image: primaryImg,
              price: primaryVar?.price || 420,
            },
          };
        });
        setItems(formatted);
      }
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemove = async (wishlistId: string) => {
    try {
      const { error } = await supabase.from('wishlists').delete().eq('id', wishlistId);
      if (!error) {
        setItems(items.filter((item) => item.id !== wishlistId));
        toast.success('Product removed from wishlist');
      }
    } catch {
      toast.error('Failed to remove product');
    }
  };

  const handleAddToCart = (product: Product) => {
    addItem({
      product_id: product.id,
      variant_id: product.id, // Simplification for wishlist add to cart
      product_name: product.name,
      product_slug: product.slug,
      variant_size: '1L',
      price: product.price,
      mrp: product.price + 100, // Simplification
      quantity: 1,
      image_url: product.image,
    });
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">My Wishlist</h2>
        <p className="text-gray-500 font-sans text-xs">Products you saved for future cooking.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : items.length === 0 ? (
        <Card className="bg-white p-12 text-center rounded-3xl border-none shadow-sm space-y-4 max-w-md mx-auto">
          <Heart className="w-12 h-12 text-[#1a3c2a]/10 mx-auto" />
          <h3 className="text-lg font-serif font-black text-[#1a3c2a]">Your Wishlist is Empty</h3>
          <p className="text-gray-500 font-sans text-xs">
            Save pure organic wooden gana oils to buy them easily whenever you need.
          </p>
          <Link href="/shop" className="inline-block mt-2">
            <Button className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl">
              Shop Now
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {items.map((item) => (
            <Card key={item.id} className="bg-white border-none rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
              {/* Product Info */}
              <div className="flex gap-4 p-5">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    className="object-cover object-center"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <Link href={`/product/${item.product.slug}`}>
                    <h4 className="font-serif font-black text-[#1a3c2a] text-base truncate hover:text-[#2d5016]">
                      {item.product.name}
                    </h4>
                  </Link>
                  <p className="text-gray-500 text-xs font-sans line-clamp-2 leading-relaxed">
                    {item.product.description}
                  </p>
                  <p className="text-sm font-bold font-sans text-gray-900 pt-1">₹{item.product.price}</p>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="px-5 pb-5 pt-3 border-t border-gray-100 flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleRemove(item.id)}
                  className="border-gray-200 hover:bg-red-50 hover:text-red-600 rounded-xl h-10 px-3 text-gray-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => handleAddToCart(item.product)}
                  className="flex-grow bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold h-10 rounded-xl text-xs gap-1.5 shadow-sm"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Add to Cart
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
