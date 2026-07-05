'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from './use-auth';
import type { WishlistItem } from '@/types/database';

export function useWishlist() {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setIsLoading(true);
    const { data } = await supabase
      .from('wishlists')
      .select('*')
      .eq('user_id', user.id);
    setItems((data as WishlistItem[]) || []);
    setIsLoading(false);
  }, [user, supabase]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async (productId: string) => {
    if (!user) return false;

    const existing = items.find((item) => item.product_id === productId);
    if (existing) {
      await supabase.from('wishlists').delete().eq('id', existing.id);
      setItems(items.filter((item) => item.id !== existing.id));
      return false;
    } else {
      const { data } = await supabase
        .from('wishlists')
        .insert({ user_id: user.id, product_id: productId })
        .select()
        .single();
      if (data) setItems([...items, data as WishlistItem]);
      return true;
    }
  };

  const isWishlisted = (productId: string) => {
    return items.some((item) => item.product_id === productId);
  };

  return { items, isLoading, toggleWishlist, isWishlisted };
}
