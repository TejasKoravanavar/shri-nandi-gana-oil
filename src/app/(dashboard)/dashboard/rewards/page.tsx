'use client';

import { useState, useEffect } from 'react';
import { Star, Gift, Ticket, Copy, CheckCircle, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

interface PointsHistory {
  id: string;
  points: number;
  type: 'earned' | 'redeemed' | 'expired' | 'referral';
  description: string;
  created_at: string;
}

export default function RewardPointsPage() {
  const { user, profile } = useAuth();
  const { language } = useLanguageStore();
  const [history, setHistory] = useState<PointsHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('reward_points_history')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data) {
          setHistory(data as PointsHistory[]);
        }
      } catch (err) {
        console.error('Error fetching points history:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [user, supabase]);

  const handleCopyReferral = () => {
    const refCode = profile?.referral_code || 'REF-NANDI';
    const referralLink = `${window.location.origin}/register?ref=${refCode}`;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success('Referral link copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Reward Points</h2>
        <p className="text-gray-500 font-sans text-xs">Earn points on every buy and referral.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Points Balance Card */}
        <Card className="bg-gradient-to-br from-[#1a3c2a] to-[#2d5016] text-white p-6 rounded-3xl flex flex-col justify-between h-[180px] shadow-sm relative overflow-hidden md:col-span-1 border-none">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#c8a45e_1px,transparent_1px)] [background-size:12px_12px]" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs uppercase font-sans font-bold tracking-wider text-white/70">
              Points Balance
            </span>
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          </div>
          <div className="relative z-10">
            <h3 className="text-4xl font-sans font-black leading-none text-amber-400">
              {profile?.reward_points || 0}
            </h3>
            <p className="text-[10px] text-white/60 font-sans mt-2">
              1 Reward Point = ₹1 discount on checkout
            </p>
          </div>
        </Card>

        {/* Referral Card */}
        <Card className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-[180px] md:col-span-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#1a3c2a]">
              <Gift className="w-5 h-5 text-amber-500" />
              <h4 className="font-serif font-black text-sm uppercase tracking-wider">Refer a Friend</h4>
            </div>
            <p className="text-gray-500 font-sans text-xs leading-normal">
              Share your referral link. When they register and place their first order, you both receive{' '}
              <strong className="text-gray-800">50 Reward Points (₹50)</strong>.
            </p>
          </div>

          {/* Copy input row */}
          <div className="flex items-center border border-gray-100 bg-[#faf7f0] rounded-xl overflow-hidden h-11 px-3 justify-between gap-4 font-sans text-xs mt-2">
            <span className="text-gray-600 font-semibold truncate select-all">
              {profile?.referral_code || 'REF-NANDI'}
            </span>
            <button
              onClick={handleCopyReferral}
              className="text-[#1a3c2a] hover:text-amber-500 font-bold flex items-center gap-1.5 shrink-0"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </Card>
      </div>

      {/* History */}
      <Card className="bg-white border-none rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-[#1a3c2a] mb-2">
          <Ticket className="w-5 h-5 text-amber-500" />
          <h4 className="font-serif font-black text-sm uppercase tracking-wider">Points History</h4>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-[#1a3c2a]" />
          </div>
        ) : history.length === 0 ? (
          <p className="text-gray-400 font-sans text-xs text-center py-6">No points history transactions yet.</p>
        ) : (
          <div className="border border-gray-100 rounded-2xl overflow-hidden font-sans text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#faf7f0] border-b border-gray-100 font-bold text-[#1a3c2a] text-center sm:text-left">
                  <th className="p-3">Date</th>
                  <th className="p-3">Transaction</th>
                  <th className="p-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {history.map((h) => {
                  const formattedDate = new Date(h.created_at).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });
                  const isEarned = h.type === 'earned' || h.type === 'referral';

                  return (
                    <tr key={h.id}>
                      <td className="p-3">{formattedDate}</td>
                      <td className="p-3">{h.description}</td>
                      <td className={`p-3 text-right font-black ${isEarned ? 'text-green-600' : 'text-red-500'}`}>
                        {isEarned ? `+${h.points}` : `-${h.points}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
