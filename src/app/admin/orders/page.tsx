'use client';

import { useState, useEffect, useCallback } from 'react';
import { ShoppingCart, Loader2, ArrowUpRight, Search, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { ORDER_STATUSES } from '@/lib/constants';
import toast from 'react-hot-toast';

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: keyof typeof ORDER_STATUSES;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  shipping_address: { full_name: string; phone: string; city: string };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const supabase = createClient();

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setOrders(data as Order[]);
        setFilteredOrders(data as Order[]);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Search & Filter
  useEffect(() => {
    let result = [...orders];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.order_number.toLowerCase().includes(searchLower) ||
          o.shipping_address?.full_name?.toLowerCase().includes(searchLower)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((o) => o.status === statusFilter);
    }

    setFilteredOrders(result);
  }, [orders, search, statusFilter]);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (!error) {
        toast.success(`Order status updated to ${newStatus}`);
        fetchOrders();
      } else {
        toast.error(error.message);
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleExportCSV = () => {
    if (filteredOrders.length === 0) return;
    const headers = ['Order Number', 'Date', 'Customer', 'City', 'Amount', 'Payment', 'Status'];
    const rows = filteredOrders.map((o) => [
      o.order_number,
      new Date(o.created_at).toLocaleDateString('en-IN'),
      o.shipping_address?.full_name || '',
      o.shipping_address?.city || '',
      o.total_amount,
      o.payment_method,
      o.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `shri-nandi-orders-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Manage Orders</h2>
          <p className="text-gray-500 font-sans text-xs">Manage statuses, print invoices, and view order details.</p>
        </div>
        <Button
          onClick={handleExportCSV}
          className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl gap-1.5 h-10 px-4"
        >
          <FileText className="w-4 h-4" />
          Export Orders (CSV)
        </Button>
      </div>

      {/* Filters Grid */}
      <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans text-xs">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search order or customer..."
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
            <SelectItem value="all" className="cursor-pointer">All Statuses</SelectItem>
            {Object.entries(ORDER_STATUSES).map(([key, value]) => (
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
                <TableHead className="font-bold text-[#1a3c2a]">Order #</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Date</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Customer</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Total</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Payment</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Status</TableHead>
                <TableHead className="font-bold text-[#1a3c2a] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 text-gray-600">
              {filteredOrders.map((o) => {
                const statusConfig = ORDER_STATUSES[o.status] || { label: o.status, color: 'bg-gray-100 text-gray-800' };
                return (
                  <TableRow key={o.id}>
                    <TableCell className="font-bold text-gray-800">#{o.order_number}</TableCell>
                    <TableCell>{new Date(o.created_at).toLocaleDateString('en-IN')}</TableCell>
                    <TableCell className="font-semibold text-gray-700">
                      {o.shipping_address?.full_name || 'Customer'}
                    </TableCell>
                    <TableCell className="font-bold text-gray-800">₹{o.total_amount}</TableCell>
                    <TableCell className="uppercase">{o.payment_method}</TableCell>
                    <TableCell>
                      <Badge className={`${statusConfig.color} border-none font-bold rounded-lg text-[9px] px-2.5 py-0.5 shadow-sm`}>
                        {statusConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Select
                        onValueChange={(val) => handleUpdateStatus(o.id, val || '')}
                        defaultValue={o.status}
                      >
                        <SelectTrigger className="w-[120px] h-8 rounded-lg border-gray-200 bg-white inline-flex text-[10px]">
                          <SelectValue placeholder="Update" />
                        </SelectTrigger>
                        <SelectContent className="bg-white rounded-xl">
                          {Object.entries(ORDER_STATUSES).map(([key, val]) => (
                            <SelectItem key={key} value={key} className="cursor-pointer text-[10px]">
                              {val.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
