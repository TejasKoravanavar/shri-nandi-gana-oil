'use client';

import { useState, useEffect, useCallback } from 'react';
import { Calendar, Loader2, Search, Check, X, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { BOOKING_STATUSES } from '@/lib/constants';
import toast from 'react-hot-toast';

interface Booking {
  id: string;
  booking_number: string;
  full_name: string;
  phone: string;
  booking_date: string;
  booking_time: string;
  seed_type: string;
  quantity_kg: number;
  status: keyof typeof BOOKING_STATUSES;
  created_at: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const supabase = createClient();

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setBookings(data as Booking[]);
        setFilteredBookings(data as Booking[]);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Search & Filter
  useEffect(() => {
    let result = [...bookings];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.booking_number.toLowerCase().includes(searchLower) ||
          b.full_name.toLowerCase().includes(searchLower)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((b) => b.status === statusFilter);
    }

    setFilteredBookings(result);
  }, [bookings, search, statusFilter]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', id);

      if (!error) {
        toast.success(`Booking updated to ${newStatus}`);
        fetchBookings();
      } else {
        toast.error(error.message);
      }
    } catch {
      toast.error('Failed to update booking status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="space-y-1 text-left">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Manage Bookings</h2>
        <p className="text-gray-500 font-sans text-xs">Approve or reject cold press slot requests from customers.</p>
      </div>

      {/* Filters Grid */}
      <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans text-xs">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search booking # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 rounded-xl border-gray-200"
          />
        </div>

        {/* Status */}
        <Select onValueChange={(val) => setStatusFilter(val || 'all')} value={statusFilter}>
          <SelectTrigger className="h-10 rounded-xl bg-white border-gray-200">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent className="bg-white rounded-xl">
            <SelectItem value="all" className="cursor-pointer">All Bookings</SelectItem>
            {Object.entries(BOOKING_STATUSES).map(([key, value]) => (
              <SelectItem key={key} value={key} className="cursor-pointer">
                {value.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : (
        <Card className="bg-white border-none rounded-3xl overflow-hidden shadow-sm">
          <Table className="font-sans text-xs">
            <TableHeader className="bg-gray-50 border-b border-gray-100">
              <TableRow>
                <TableHead className="font-bold text-[#1a3c2a]">Booking #</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Customer</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Mobile</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Date & Time</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Seed & Qty</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Status</TableHead>
                <TableHead className="font-bold text-[#1a3c2a] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 text-gray-600">
              {filteredBookings.map((b) => {
                const statusConfig = BOOKING_STATUSES[b.status] || { label: b.status, color: 'bg-gray-100 text-gray-800' };
                const formattedDate = new Date(b.booking_date).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                });
                return (
                  <TableRow key={b.id}>
                    <TableCell className="font-bold text-gray-800">#{b.booking_number}</TableCell>
                    <TableCell className="font-semibold text-gray-700">{b.full_name}</TableCell>
                    <TableCell>{b.phone}</TableCell>
                    <TableCell>
                      {formattedDate} <span className="text-[10px] text-gray-400 block">{b.booking_time}</span>
                    </TableCell>
                    <TableCell className="capitalize">
                      {b.seed_type}{' '}
                      <span className="text-[10px] text-[#c8a45e] block font-bold font-sans">
                        {b.quantity_kg} kg
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${statusConfig.color} border-none font-bold rounded-lg text-[9px] px-2.5 py-0.5 shadow-sm`}>
                        {statusConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1 shrink-0 min-w-[150px]">
                      {b.status === 'pending' && (
                        <>
                          <Button
                            onClick={() => handleUpdateStatus(b.id, 'approved')}
                            size="icon"
                            className="bg-green-600 hover:bg-green-700 text-white rounded-lg h-7 w-7"
                            title="Approve"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            onClick={() => handleUpdateStatus(b.id, 'rejected')}
                            size="icon"
                            className="bg-red-500 hover:bg-red-600 text-white rounded-lg h-7 w-7"
                            title="Reject"
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                      <a href={`tel:${b.phone}`} className="inline-block">
                        <Button
                          variant="outline"
                          size="icon"
                          className="border-gray-200 hover:bg-gray-50 rounded-lg h-7 w-7"
                          title="Call Customer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-gray-500" />
                        </Button>
                      </a>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
