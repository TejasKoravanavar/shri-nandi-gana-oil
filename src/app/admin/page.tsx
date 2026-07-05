'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, ShoppingCart, Calendar, Users, Star, ArrowUpRight, TrendingUp, AlertTriangle, ArrowRight, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { ORDER_STATUSES, BOOKING_STATUSES } from '@/lib/constants';

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  status: keyof typeof ORDER_STATUSES;
  created_at: string;
}

interface Booking {
  id: string;
  booking_number: string;
  full_name: string;
  seed_type: string;
  quantity_kg: number;
  status: keyof typeof BOOKING_STATUSES;
  created_at: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    revenue: 0,
    orders: 0,
    customers: 0,
    bookings: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        // Fetch counters
        const { count: ordersCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
        const { count: customersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        const { count: bookingsCount } = await supabase.from('bookings').select('*', { count: 'exact', head: true });

        // Sum revenue
        const { data: revenueData } = await supabase
          .from('orders')
          .select('total_amount')
          .eq('payment_status', 'paid');
        const sumRevenue = revenueData?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0;

        setStats({
          revenue: Math.round(sumRevenue),
          orders: ordersCount || 0,
          customers: customersCount || 0,
          bookings: bookingsCount || 0,
        });

        // Fetch recent Orders
        const { data: orders } = await supabase
          .from('orders')
          .select('id, order_number, total_amount, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5);
        if (orders) setRecentOrders(orders as Order[]);

        // Fetch recent Bookings
        const { data: bookings } = await supabase
          .from('bookings')
          .select('id, booking_number, full_name, seed_type, quantity_kg, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5);
        if (bookings) setRecentBookings(bookings as Booking[]);
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [supabase]);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1 text-left">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Dashboard</h2>
        <p className="text-gray-500 font-sans text-xs">Real-time metrics, order status, and bookings.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : (
        <>
          {/* Stats Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-sans text-xs text-gray-500">
            {/* Revenue */}
            <Card className="bg-white border-none shadow-sm p-6 rounded-3xl flex justify-between items-center">
              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider">Total Revenue</p>
                <h3 className="text-2xl font-black text-gray-900 leading-none">₹{stats.revenue}</h3>
                <p className="text-[10px] text-green-600 flex items-center gap-1 font-bold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +12.4% this month
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-500/10 text-green-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </Card>

            {/* Orders */}
            <Card className="bg-white border-none shadow-sm p-6 rounded-3xl flex justify-between items-center">
              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider">Total Orders</p>
                <h3 className="text-2xl font-black text-gray-900 leading-none">{stats.orders}</h3>
                <p className="text-[10px] text-gray-400 font-medium">Accumulated transactions</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center">
                <ShoppingCart className="w-6 h-6" />
              </div>
            </Card>

            {/* Bookings */}
            <Card className="bg-white border-none shadow-sm p-6 rounded-3xl flex justify-between items-center">
              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider">Cold Press Bookings</p>
                <h3 className="text-2xl font-black text-gray-900 leading-none">{stats.bookings}</h3>
                <p className="text-[10px] text-amber-600 flex items-center gap-1 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Pending verification
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-400/10 text-amber-700 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
            </Card>

            {/* Customers */}
            <Card className="bg-white border-none shadow-sm p-6 rounded-3xl flex justify-between items-center">
              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider">Total Customers</p>
                <h3 className="text-2xl font-black text-gray-900 leading-none">{stats.customers}</h3>
                <p className="text-[10px] text-gray-400 font-medium">Registered user profiles</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </Card>
          </div>

          {/* Recent lists grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Orders */}
            <Card className="bg-white border-none rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-serif font-black text-base text-[#1a3c2a]">Recent Orders</h3>
                <Link href="/admin/orders">
                  <Button variant="ghost" size="sm" className="text-xs font-bold text-[#1a3c2a] h-8 rounded-lg">
                    Manage Orders
                    <ArrowUpRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              <div className="divide-y divide-gray-100 font-sans text-xs">
                {recentOrders.map((order) => {
                  const statusConfig = ORDER_STATUSES[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' };
                  return (
                    <div key={order.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-gray-800">Order #{order.order_number}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {new Date(order.created_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gray-900">₹{order.total_amount}</span>
                        <Badge className={`${statusConfig.color} border-none font-bold rounded-lg text-[9px] px-2 py-0.5 shadow-sm`}>
                          {statusConfig.label}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Recent Bookings */}
            <Card className="bg-white border-none rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-serif font-black text-base text-[#1a3c2a]">Recent Bookings</h3>
                <Link href="/admin/bookings">
                  <Button variant="ghost" size="sm" className="text-xs font-bold text-[#1a3c2a] h-8 rounded-lg">
                    Manage Bookings
                    <ArrowUpRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              <div className="divide-y divide-gray-100 font-sans text-xs">
                {recentBookings.map((b) => {
                  const statusConfig = BOOKING_STATUSES[b.status] || { label: b.status, color: 'bg-gray-100 text-gray-800' };
                  return (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-gray-800 capitalize">
                          {b.full_name} ({b.seed_type})
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          Qty: {b.quantity_kg}kg • {new Date(b.created_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <Badge className={`${statusConfig.color} border-none font-bold rounded-lg text-[9px] px-2 py-0.5 shadow-sm`}>
                        {statusConfig.label}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
