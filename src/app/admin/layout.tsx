'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Calendar,
  Users,
  Star,
  BookOpen,
  Image as ImageIcon,
  Ticket,
  Mail,
  Settings,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import toast from 'react-hot-toast';

const adminMenuItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
  { href: '/admin/blogs', label: 'Blogs', icon: BookOpen },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, isLoading, signOut, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push('/login?redirect=' + pathname);
      } else if (!isAdmin) {
        router.push('/dashboard');
        toast.error('Unauthorized access to Admin area');
      }
    }
  }, [user, isLoading, isAdmin, router, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#faf7f0] flex items-center justify-center">
        <span className="animate-spin text-2xl text-[#1a3c2a]">⟳</span>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Admin Top Bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[#0f2419] text-white flex items-center justify-between px-6 z-40 shadow-md">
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
          <Link href="/admin" className="flex items-center gap-2">
            <h1 className="text-base font-serif font-black tracking-wide leading-none">Shri Nandi</h1>
            <span className="text-[9px] bg-amber-400 text-emerald-950 font-sans font-black uppercase px-2 py-0.5 rounded shadow-sm">
              Admin Control
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/" target="_blank">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 h-8 rounded-lg text-xs">
              View Website
            </Button>
          </Link>
          <span className="text-xs font-sans text-white/50 hidden sm:inline">
            Active: <strong className="text-white">{profile?.full_name}</strong>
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

      {/* Main Layout Container */}
      <div className="flex-grow flex pt-16 min-h-screen">
        {/* Admin Sidebar */}
        <aside
          className={`bg-[#102419] text-white/80 border-r border-[#0f2419] transition-all duration-300 z-30 shrink-0 ${
            isSidebarOpen ? 'w-[240px]' : 'w-0 -translate-x-[240px]'
          } lg:relative fixed top-16 bottom-0`}
        >
          {/* User Card */}
          <div className="p-5 border-b border-[#0f2419] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-sm shadow">
              {profile?.full_name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="truncate">
              <p className="font-bold text-white text-xs truncate leading-tight">
                {profile?.full_name || 'Admin'}
              </p>
              <span className="inline-flex items-center gap-1 text-[8px] font-black uppercase text-amber-400 tracking-wider mt-0.5">
                <ShieldCheck className="w-3 h-3" />
                Super Admin
              </span>
            </div>
          </div>

          {/* Nav links */}
          <nav className="p-3 space-y-1 font-sans text-xs uppercase font-bold tracking-wider">
            {adminMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 py-2.5 px-4 rounded-xl transition-all ${
                    isActive
                      ? 'bg-amber-400 text-emerald-950 shadow shadow-amber-400/20'
                      : 'hover:bg-white/5 text-white/80 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content Panel */}
        <main className="flex-grow p-6 md:p-8 bg-gray-50 min-w-0">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
