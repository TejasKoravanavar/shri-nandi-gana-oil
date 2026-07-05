'use client';

import { useState } from 'react';
import { User, ShieldAlert, KeyRound, Loader2, Save } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, profile, fetchProfile } = useAuth();
  const { language, setLanguage } = useLanguageStore();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [prefLang, setPrefLang] = useState<'en' | 'kn'>(profile?.language || 'en');
  const [isSaving, setIsSaving] = useState(false);

  // Password Update Fields
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPassSaving, setIsPassSaving] = useState(false);

  const supabase = createClient();

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName) {
      toast.error('Name is required');
      return;
    }
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone || null,
          language: prefLang,
        })
        .eq('id', user?.id);

      if (!error) {
        setLanguage(prefLang);
        await fetchProfile(user?.id || '');
        toast.success('Profile updated successfully!');
      } else {
        toast.error(error.message);
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setIsPassSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (!error) {
        setPassword('');
        setConfirmPassword('');
        toast.success('Password updated successfully!');
      } else {
        toast.error(error.message);
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsPassSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">My Profile</h2>
        <p className="text-gray-500 font-sans text-xs">Manage personal details and password settings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Profile Card */}
        <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-[#1a3c2a] mb-2">
            <User className="w-5 h-5 text-amber-500" />
            <h3 className="font-serif font-black text-sm uppercase tracking-wider">Account Details</h3>
          </div>
          <form onSubmit={handleUpdateProfile} className="space-y-4 font-sans text-xs text-gray-700">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prefLang">Language Preference</Label>
              <Select onValueChange={(val) => setPrefLang(val as 'en' | 'kn')} defaultValue={prefLang}>
                <SelectTrigger className="bg-white h-10 rounded-xl">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent className="bg-white rounded-xl">
                  <SelectItem value="en" className="cursor-pointer">English</SelectItem>
                  <SelectItem value="kn" className="cursor-pointer">ಕನ್ನಡ (Kannada)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={isSaving} className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white h-11 rounded-xl font-bold mt-2 gap-1.5 shadow-sm">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />}
              Save Changes
            </Button>
          </form>
        </Card>

        {/* Password Card */}
        <Card className="bg-white border-none rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-[#1a3c2a] mb-2">
            <KeyRound className="w-5 h-5 text-amber-500" />
            <h3 className="font-serif font-black text-sm uppercase tracking-wider">Change Password</h3>
          </div>
          <form onSubmit={handleUpdatePassword} className="space-y-4 font-sans text-xs text-gray-700">
            <div className="space-y-1.5">
              <Label htmlFor="pass">New Password</Label>
              <Input
                id="pass"
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPass">Confirm Password</Label>
              <Input
                id="confirmPass"
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={isPassSaving} className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white h-11 rounded-xl font-bold mt-2 gap-1.5 shadow-sm">
              {isPassSaving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <KeyRound className="w-4 h-4" />}
              Update Password
            </Button>
          </form>
        </Card>
      </div>

      {/* Danger Zone */}
      <Card className="bg-red-500/[0.02] border border-red-500/10 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="space-y-1 text-left font-sans text-xs text-gray-500">
            <h4 className="font-bold text-gray-900 text-sm">Delete Account</h4>
            <p className="max-w-md leading-normal">
              Once you delete your account, all order history, saved addresses, wishlists, and reward points will be permanently deleted and cannot be recovered.
            </p>
          </div>
        </div>
        <Button variant="ghost" className="text-red-500 hover:bg-red-50 font-bold h-10 px-4 rounded-xl border border-red-200">
          Delete My Account
        </Button>
      </Card>
    </div>
  );
}
