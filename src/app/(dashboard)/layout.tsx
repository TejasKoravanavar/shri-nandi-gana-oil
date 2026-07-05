'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Package,
  Calendar,
  Heart,
  MapPin,
  Star,
  User,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { useLanguageStore } from '@/store/language-store';

const menuItems = [
  { href: '/dashboard/orders', label: 'My Orders', labelKn: 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು', icon: Package },
  { href: '/dashboard/bookings', label: 'My Bookings', labelKn: 'ನನ್ನ ಬುಕಿಂಗ್‌ಗಳು', icon: Calendar },
  { href: '/dashboard/wishlist', label: 'My Wishlist', labelKn: 'ನನ್ನ ವಿಶ್‌ಲಿಸ್ಟ್', icon: Heart },
  { href: '/dashboard/addresses', label: 'Addresses', labelKn: 'ನನ್ನ ವಿಳಾಸಗಳು', icon: MapPin },
  { href: '/dashboard/rewards', label: 'Reward Points', labelKn: 'ರಿವಾರ್ಡ್ ಪಾಯಿಂಟ್ಸ್', icon: Star },
  { href: '/dashboard/profile', label: 'My Profile', labelKn: 'ಪ್ರೊಫೈಲ್', icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, isLoading, signOut } = useAuth();
  const { language } = useLanguageStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#faf7f0] flex items-center justify-center">
        <span className="animate-spin text-2xl text-[#1a3c2a]">⟳</span>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#faf7f0] flex flex-col">
      {/* Top Header Bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[#1a3c2a] text-white flex items-center justify-between px-6 z-40 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hover:bg-white/10 p-1.5 rounded-lg focus:outline-none transition-colors lg:block hidden"
          >
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hover:bg-white/10 p-1.5 rounded-lg focus:outline-none transition-colors lg:hidden block"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-1.5">
            <h1 className="text-lg font-serif font-black tracking-wide leading-none">Shri Nandi</h1>
            <span className="text-[8px] text-amber-400 font-sans tracking-widest uppercase mt-0.5 border border-amber-400/20 px-1 rounded">
              Mill
            </span>
          </Link>
        </div>

        {/* Right User Actions */}
        <div className="flex items-center gap-4">
          <span className="text-xs font-sans text-white/70 hidden sm:inline">
            Logged in as <strong className="text-white">{profile?.full_name || 'User'}</strong>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            className="text-white hover:bg-white/10 h-8 rounded-lg"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-grow flex pt-16 min-h-screen">
        {/* Sidebar Panel */}
        <aside
          className={`bg-white border-r border-gray-100/60 transition-all duration-300 z-30 shrink-0 ${
            isSidebarOpen ? 'w-[250px]' : 'w-0 -translate-x-[250px]'
          } lg:relative fixed top-16 bottom-0`}
        >
          {/* User Meta Card */}
          <div className="p-6 border-b border-gray-100 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#1a3c2a] text-white flex items-center justify-center font-bold text-base shadow-sm">
              {profile?.full_name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="truncate">
              <p className="font-bold text-gray-800 text-sm truncate">
                {profile?.full_name || 'Customer'}
              </p>
              {profile?.role === 'admin' && (
                <span className="inline-flex items-center gap-1 bg-amber-400/10 text-amber-700 text-[9px] font-black uppercase px-2 py-0.5 rounded border border-amber-400/20 mt-0.5">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              )}
            </div>
          </div>

          {/* Links navigation list */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 text-sm font-medium py-2.5 px-4 rounded-xl transition-all ${
                    isActive
                      ? 'bg-[#1a3c2a] text-white shadow shadow-emerald-950/10'
                      : 'text-gray-600 hover:bg-emerald-950/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{language === 'en' ? item.label : item.labelKn}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content Wrapper */}
        <main className="flex-grow p-6 md:p-8 bg-[#faf7f0] min-w-0">
          <div className="max-w-4xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
