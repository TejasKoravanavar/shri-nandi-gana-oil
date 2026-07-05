'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, ChevronDown, ChevronUp, Loader2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useLanguageStore } from '@/store/language-store';
import { ORDER_STATUSES } from '@/lib/constants';

interface OrderItem {
  id: string;
  product_name: string;
  variant_size: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: keyof typeof ORDER_STATUSES;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_items: OrderItem[];
}

export default function MyOrdersPage() {
  const { user } = useAuth();
  const { language } = useLanguageStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data) {
          setOrders(data as Order[]);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, [user, supabase]);

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">My Orders</h2>
        <p className="text-gray-500 font-sans text-xs">Track status, shipping details, and buy history.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : orders.length === 0 ? (
        <Card className="bg-white p-12 text-center rounded-3xl border-none shadow-sm space-y-4 max-w-md mx-auto">
          <Package className="w-12 h-12 text-[#1a3c2a]/10 mx-auto" />
          <h3 className="text-lg font-serif font-black text-[#1a3c2a]">No Orders Placed Yet</h3>
          <p className="text-gray-500 font-sans text-xs">
            Start cooking healthy meals today by buying traditional wooden gana oils.
          </p>
          <Link href="/shop" className="inline-block mt-2">
            <Button className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl">
              Shop Now
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            const statusConfig = ORDER_STATUSES[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' };
            const formattedDate = new Date(order.created_at).toLocaleDateString('en-IN', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <Card key={order.id} className="bg-white border-none rounded-3xl overflow-hidden shadow-sm">
                {/* Header Summary Row */}
                <div
                  onClick={() => toggleExpand(order.id)}
                  className="p-6 cursor-pointer hover:bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm font-sans">
                        Order #{order.order_number}
                      </p>
                      <p className="text-xs text-gray-400 font-sans">Placed on {formattedDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-left sm:text-right">
                      <p className="font-bold text-gray-900 font-sans text-sm">₹{order.total_amount}</p>
                      <p className="text-[10px] text-gray-400 font-sans uppercase font-bold tracking-wider mt-0.5">
                        {order.order_items?.length || 0} Items
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge className={`${statusConfig.color} border-none font-bold rounded-lg text-[10px] font-sans px-2.5 py-1`}>
                        {statusConfig.label}
                      </Badge>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details Row */}
                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-gray-100 pt-6 space-y-4 bg-gray-50/20">
                    <h4 className="font-serif font-black text-sm text-[#1a3c2a] uppercase tracking-wider">Ordered Items</h4>
                    <div className="divide-y divide-gray-100 border border-gray-100 bg-white rounded-2xl p-4 shadow-inner">
                      {order.order_items?.map((item) => (
                        <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs font-sans text-gray-600">
                          <div>
                            <p className="font-bold text-gray-800">{item.product_name}</p>
                            <p className="text-[10px] text-[#c8a45e] font-bold mt-0.5 uppercase tracking-wider">
                              Size: {item.variant_size} x {item.quantity}
                            </p>
                          </div>
                          <span className="font-bold text-gray-900">₹{item.total_price}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#faf7f0] border border-gray-100 rounded-2xl p-4 text-xs font-sans text-gray-500">
                      <div>
                        <span className="font-bold text-gray-700">Payment:</span>{' '}
                        {order.payment_method.toUpperCase()} ({order.payment_status.toUpperCase()})
                      </div>
                      <Link href={`/shop`}>
                        <Button variant="ghost" size="sm" className="text-[#1a3c2a] font-bold h-8 rounded-lg">
                          Buy Again
                          <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
