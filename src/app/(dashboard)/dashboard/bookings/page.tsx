'use client';

import { useState, useEffect } from 'react';
import { Calendar, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { BOOKING_STATUSES } from '@/lib/constants';

interface Booking {
  id: string;
  booking_number: string;
  booking_date: string;
  booking_time: string;
  seed_type: string;
  quantity_kg: number;
  status: keyof typeof BOOKING_STATUSES;
  created_at: string;
}

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data) {
          setBookings(data as Booking[]);
        }
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookings();
  }, [user, supabase]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">My Bookings</h2>
        <p className="text-gray-500 font-sans text-xs">Track appointments for pressing your own seeds.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : bookings.length === 0 ? (
        <Card className="bg-white p-12 text-center rounded-3xl border-none shadow-sm space-y-4 max-w-md mx-auto">
          <Calendar className="w-12 h-12 text-[#1a3c2a]/10 mx-auto" />
          <h3 className="text-lg font-serif font-black text-[#1a3c2a]">No Bookings Yet</h3>
          <p className="text-gray-500 font-sans text-xs">
            Bring your own groundnut, coconut, sesame, safflower, etc. seeds and we will press them for you.
          </p>
          <Link href="/bring-your-own-seeds#booking" className="inline-block mt-2">
            <Button className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl">
              Book Cold Press Slot
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {bookings.map((booking) => {
            const statusConfig = BOOKING_STATUSES[booking.status] || { label: booking.status, color: 'bg-gray-100 text-gray-800' };
            const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-IN', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <Card key={booking.id} className="bg-white border-none rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] text-gray-400 font-sans uppercase font-bold tracking-wider">
                      Booking #{booking.booking_number}
                    </span>
                    <Badge className={`${statusConfig.color} border-none font-bold rounded-lg text-[9px] font-sans px-2.5 py-0.5 shadow-sm`}>
                      {statusConfig.label}
                    </Badge>
                  </div>

                  <div className="space-y-1 pt-1 font-sans text-xs text-gray-600">
                    <p className="text-sm font-serif font-black text-[#1a3c2a] capitalize">
                      {booking.seed_type} Extraction
                    </p>
                    <p>Quantity: <strong className="text-gray-800">{booking.quantity_kg} kg</strong></p>
                    <p>Date: <strong className="text-gray-800">{formattedDate}</strong></p>
                    <p>Time slot: <strong className="text-gray-800">{booking.booking_time}</strong></p>
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-gray-100">
                  <Link href="/bring-your-own-seeds">
                    <Button variant="ghost" size="sm" className="text-[#1a3c2a] font-bold h-8 rounded-lg text-xs">
                      Reschedule / Book New
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
