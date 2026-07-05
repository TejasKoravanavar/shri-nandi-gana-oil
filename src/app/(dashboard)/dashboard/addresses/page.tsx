'use client';

import { useState, useEffect, useCallback } from 'react';
import { MapPin, Plus, Trash2, Home, Sparkles, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { INDIAN_STATES } from '@/lib/constants';
import toast from 'react-hot-toast';

interface Address {
  id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export default function MyAddressesPage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form Fields
  const [label, setLabel] = useState('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('');

  const supabase = createClient();

  const fetchAddresses = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false });

      if (!error && data) {
        setAddresses(data as Address[]);
      }
    } catch (err) {
      console.error('Error fetching addresses:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('addresses')
        .insert({
          user_id: user?.id,
          label,
          full_name: fullName,
          phone,
          address_line1: addressLine1,
          address_line2: addressLine2 || null,
          city,
          state,
          pincode,
          is_default: addresses.length === 0, // default if first address
        })
        .select()
        .single();

      if (!error && data) {
        setAddresses([data as Address, ...addresses]);
        setIsDialogOpen(false);
        toast.success('Address saved successfully!');
        // Reset fields
        setLabel('Home');
        setFullName('');
        setPhone('');
        setAddressLine1('');
        setAddressLine2('');
        setCity('');
        setPincode('');
      } else {
        toast.error(error?.message || 'Failed to save address');
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('addresses').delete().eq('id', id);
      if (!error) {
        setAddresses(addresses.filter((a) => a.id !== id));
        toast.success('Address deleted successfully!');
      }
    } catch {
      toast.error('Failed to delete address');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Addresses</h2>
          <p className="text-gray-500 font-sans text-xs">Save shipping addresses for quick checkout.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center font-sans font-bold text-xs bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl gap-1.5 h-10 px-4 cursor-pointer select-none">
            <Plus className="w-4 h-4" />
            Add New
          </DialogTrigger>
          <DialogContent className="bg-white rounded-3xl p-6 md:p-8 max-w-lg border-none shadow-xl">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg font-bold text-[#1a3c2a]">
                Add Shipping Address
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveAddress} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="label">Address Type (e.g. Home, Office)</Label>
                  <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="line1">Address Line 1</Label>
                  <Input id="line1" value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} required />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="line2">Address Line 2</Label>
                  <Input id="line2" value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">State</Label>
                  <Select onValueChange={(val) => setState(val || 'Karnataka')} defaultValue="Karnataka">
                    <SelectTrigger className="bg-white h-10 rounded-xl">
                      <SelectValue placeholder="State" />
                    </SelectTrigger>
                    <SelectContent className="bg-white rounded-xl">
                      {INDIAN_STATES.map((s) => (
                        <SelectItem key={s} value={s} className="cursor-pointer">
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pincode">Pincode</Label>
                  <Input id="pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white h-11 rounded-xl font-bold mt-2">
                Save Address
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : addresses.length === 0 ? (
        <Card className="bg-white p-12 text-center rounded-3xl border-none shadow-sm space-y-4 max-w-md mx-auto">
          <MapPin className="w-12 h-12 text-[#1a3c2a]/10 mx-auto" />
          <h3 className="text-lg font-serif font-black text-[#1a3c2a]">No Saved Addresses</h3>
          <p className="text-gray-500 font-sans text-xs">
            Save shipping addresses to checkout fast next time you buy oils.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 font-sans text-xs text-gray-600">
          {addresses.map((a) => (
            <Card key={a.id} className="bg-white border-none rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-gray-800 text-sm flex items-center gap-1.5 capitalize">
                    {a.label === 'Home' ? <Home className="w-4 h-4 text-emerald-800 shrink-0" /> : <Sparkles className="w-4 h-4 text-[#c8a45e] shrink-0" />}
                    {a.label}
                  </span>
                  {a.is_default && (
                    <Badge className="bg-emerald-900/10 text-emerald-950 font-bold border-none rounded-lg text-[9px] px-2 py-0.5 shadow-sm">
                      Default
                    </Badge>
                  )}
                </div>
                <div className="space-y-0.5 leading-relaxed pt-1">
                  <p className="font-bold text-gray-800 text-xs">{a.full_name}</p>
                  <p>{a.address_line1}, {a.address_line2}</p>
                  <p>{a.city}, {a.state} - {a.pincode}</p>
                  <p className="mt-1">Phone: {a.phone}</p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3 flex justify-end">
                <Button
                  variant="ghost"
                  onClick={() => handleDelete(a.id)}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 px-3 rounded-lg text-xs"
                >
                  <Trash2 className="w-4 h-4 mr-1.5" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
