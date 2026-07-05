'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const supabase = createClient();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/api/auth/callback?type=recovery`,
      });
      if (error) {
        toast.error(error.message);
      } else {
        setIsSent(true);
        toast.success('Password reset link sent to your email');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f0] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10">
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-4">
              <h1 className="text-2xl font-serif text-[#1a3c2a] font-bold">
                Shri Nandi
              </h1>
              <p className="text-xs text-[#c8a45e] tracking-widest uppercase">
                Cold Press Oil
              </p>
            </Link>
            <h2 className="text-2xl font-serif text-[#1a3c2a] mt-4">
              Reset Password
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Enter your email to receive a reset link
            </p>
          </div>

          {isSent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-[#1a3c2a]">
                Check Your Email
              </h3>
              <p className="text-gray-500 text-sm">
                We&apos;ve sent a password reset link to{' '}
                <span className="font-medium text-gray-700">{email}</span>.
                Please check your inbox and click the link to reset your
                password.
              </p>
              <Link href="/login">
                <Button
                  variant="outline"
                  className="mt-4 rounded-xl border-[#1a3c2a] text-[#1a3c2a] hover:bg-[#1a3c2a] hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 rounded-xl border-gray-200 focus:border-[#1a3c2a] focus:ring-[#1a3c2a]"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-medium text-base"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="animate-spin mr-2">⟳</span>
                ) : null}
                Send Reset Link
              </Button>

              <Link
                href="/login"
                className="flex items-center justify-center text-sm text-gray-500 hover:text-[#1a3c2a] mt-4"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Login
              </Link>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
