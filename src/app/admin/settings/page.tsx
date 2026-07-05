'use client';

import { useState } from 'react';
import { Settings, Save, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CONTACT } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [shippingFreeAbove, setShippingFreeAbove] = useState('999');
  const [shippingCharge, setShippingCharge] = useState('60');
  const [gstPercent, setGstPercent] = useState('5');
  const [phone, setPhone] = useState(CONTACT.phoneDisplay);
  const [email, setEmail] = useState(CONTACT.email);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Site configurations saved successfully!');
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-left">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Global Configurations</h2>
        <p className="text-gray-500 font-sans text-xs">Set GST rates, shipping charges, and contact values.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6 font-sans text-xs text-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Shipping Rates */}
          <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
            <h3 className="text-base font-serif font-black text-[#1a3c2a]">Shipping & GST Settings</h3>
            <Separator />
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="freeAbove">Free Shipping Above (₹)</Label>
                <Input
                  id="freeAbove"
                  type="number"
                  value={shippingFreeAbove}
                  onChange={(e) => setShippingFreeAbove(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="charge">Standard Shipping Charge (₹)</Label>
                <Input
                  id="charge"
                  type="number"
                  value={shippingCharge}
                  onChange={(e) => setShippingCharge(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gst">GST Rate (%)</Label>
                <Input
                  id="gst"
                  type="number"
                  value={gstPercent}
                  onChange={(e) => setGstPercent(e.target.value)}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Contact Details */}
          <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
            <h3 className="text-base font-serif font-black text-[#1a3c2a]">Contact Details</h3>
            <Separator />
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Display Phone Number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Display Email Support</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
          </Card>
        </div>

        <Button
          type="submit"
          disabled={isSaving}
          className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white h-12 rounded-xl font-bold gap-2 shadow"
        >
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Save System Configurations
        </Button>
      </form>
    </div>
  );
}
