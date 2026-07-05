'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, User, Menu, LogOut, LayoutDashboard, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { NAV_LINKS } from '@/lib/constants';
import { useLanguageStore } from '@/store/language-store';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';
import LanguageSwitcher from './language-switcher';
import MobileNav from './mobile-nav';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const pathname = usePathname();
  const { language } = useLanguageStore();
  const { user, profile, signOut, isAdmin } = useAuth();
  const { getItemCount } = useCart();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHomepage = pathname === '/';
  const showSolidHeader = !isHomepage || isScrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        showSolidHeader
          ? 'bg-[#1a3c2a] shadow-lg backdrop-blur-md py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-full border border-amber-400 flex items-center justify-center bg-emerald-950 text-amber-400 font-serif font-bold text-lg shadow-inner group-hover:scale-105 transition-transform">
            N
          </div>
          <div>
            <h1 className="text-xl font-serif text-white font-bold leading-none tracking-wide">
              Shri Nandi
            </h1>
            <p className="text-[9px] text-amber-400 tracking-widest uppercase font-sans mt-0.5">
              Cold Press Oil
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold tracking-wide uppercase transition-colors relative pb-1 ${
                  isActive
                    ? 'text-amber-400'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {language === 'en' ? link.label : link.labelKn}
                <span
                  className={`absolute bottom-0 left-0 w-full h-[2px] bg-amber-400 origin-left transition-transform duration-300 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-6">
          <LanguageSwitcher />

          {/* Cart Icon */}
          <Link href="/cart" className="relative group">
            <ShoppingCart className="w-6 h-6 text-white group-hover:text-amber-400 transition-colors" />
            {mounted && getItemCount() > 0 && (
              <span className="absolute -top-2 -right-2 bg-amber-400 text-emerald-950 font-sans text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                {getItemCount()}
              </span>
            )}
          </Link>

          {/* User Menu */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center focus:outline-none cursor-pointer">
                <div className="w-9 h-9 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-sm shadow hover:scale-105 transition-transform border border-white/20">
                  {profile?.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white rounded-2xl p-2 w-56 shadow-xl border-gray-100" align="end">
                <DropdownMenuLabel className="font-serif text-[#1a3c2a] text-base px-3 py-2">
                  {profile?.full_name || 'My Account'}
                  <p className="text-xs text-gray-500 font-sans font-normal truncate mt-0.5">
                    {user.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-100" />
                <DropdownMenuItem className="rounded-xl hover:bg-emerald-50 focus:bg-emerald-50 focus:text-emerald-950 cursor-pointer p-0">
                  <Link href="/dashboard" className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-gray-700">
                    <LayoutDashboard className="w-4 h-4 mr-3 text-emerald-800" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem className="rounded-xl hover:bg-emerald-50 focus:bg-emerald-50 focus:text-emerald-950 cursor-pointer p-0">
                    <Link href="/admin" className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-amber-600">
                      <LayoutDashboard className="w-4 h-4 mr-3 text-amber-500" />
                      Admin Control
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-gray-100" />
                <DropdownMenuItem
                  onClick={signOut}
                  className="rounded-xl hover:bg-red-50 focus:bg-red-50 text-red-600 focus:text-red-700 cursor-pointer"
                >
                  <div className="flex items-center w-full px-3 py-2 text-sm font-medium">
                    <LogOut className="w-4 h-4 mr-3" />
                    Logout
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button className="rounded-xl bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold border-none h-10 px-5 shadow-lg shadow-amber-400/20 hover:scale-105 transition-transform duration-200">
                <User className="w-4 h-4 mr-2" />
                {language === 'en' ? 'Login' : 'ಲಾಗಿನ್'}
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-4 lg:hidden">
          <Link href="/cart" className="relative group">
            <ShoppingCart className="w-6 h-6 text-white" />
            {mounted && getItemCount() > 0 && (
              <span className="absolute -top-2 -right-2 bg-amber-400 text-emerald-950 font-sans text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                {getItemCount()}
              </span>
            )}
          </Link>

          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger className="text-white hover:bg-white/10 h-10 w-10 rounded-xl flex items-center justify-center cursor-pointer select-none focus:outline-none">
              <Menu className="w-6 h-6" />
            </SheetTrigger>
            <MobileNav onClose={() => setIsMobileOpen(false)} />
          </Sheet>
        </div>
      </div>
    </header>
  );
}
