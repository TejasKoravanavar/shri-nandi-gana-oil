'use client';

import { useState, useEffect } from 'react';
import { Users, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { createClient } from '@/lib/supabase/client';

interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  reward_points: number;
  created_at: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const fetchCustomers = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          setCustomers(data as Profile[]);
        }
      } catch (err) {
        console.error('Error fetching customers:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCustomers();
  }, [supabase]);

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-left">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Manage Customers</h2>
        <p className="text-gray-500 font-sans text-xs">View registered profiles, phone numbers, and points.</p>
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
                <TableHead className="font-bold text-[#1a3c2a]">Name</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Phone</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Role</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Points</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Joined Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 text-gray-600">
              {customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-semibold text-gray-800">{c.full_name || 'Anonymous'}</TableCell>
                  <TableCell>{c.phone || '-'}</TableCell>
                  <TableCell className="capitalize">{c.role}</TableCell>
                  <TableCell className="font-bold">{c.reward_points} pts</TableCell>
                  <TableCell>{new Date(c.created_at).toLocaleDateString('en-IN')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
