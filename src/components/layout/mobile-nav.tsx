'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingBag, Sprout, Info, Image, BookOpen, Phone, LogIn, LayoutDashboard, ShoppingCart, LogOut } from 'lucide-react';
import { SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { NAV_LINKS } from '@/lib/constants';
import { useLanguageStore } from '@/store/language-store';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';
import LanguageSwitcher from './language-switcher';

const icons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  '/': Home,
  '/shop': ShoppingBag,
  '/bring-your-own-seeds': Sprout,
  '/about': Info,
  '/gallery': Image,
  '/blog': BookOpen,
  '/contact': Phone,
};

interface MobileNavProps {
  onClose: () => void;
}

export default function MobileNav({ onClose }: MobileNavProps) {
  const pathname = usePathname();
  const { language } = useLanguageStore();
  const { user, profile, signOut } = useAuth();
  const { getItemCount } = useCart();

  const handleLinkClick = () => {
    onClose();
  };

  return (
    <SheetContent side="left" className="bg-[#faf7f0] border-r-gray-200 w-[300px] flex flex-col justify-between p-6">
      <div className="space-y-6">
        <SheetHeader className="text-left">
          <SheetTitle>
            <Link href="/" className="inline-block" onClick={handleLinkClick}>
              <h1 className="text-xl font-serif text-[#1a3c2a] font-bold">Shri Nandi</h1>
              <p className="text-[10px] text-[#c8a45e] tracking-widest uppercase">Cold Press Oil</p>
            </Link>
          </SheetTitle>
        </SheetHeader>

        <Separator />

        {/* Navigation Links */}
        <nav className="flex flex-col gap-4">
          {NAV_LINKS.map((link) => {
            const Icon = icons[link.href] || Sprout;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className={`flex items-center gap-3 text-base font-medium py-2 px-3 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[#1a3c2a] text-white'
                    : 'text-gray-700 hover:bg-emerald-950/5'
                }`}
              >
                <Icon className="w-5 h-5" />
                {language === 'en' ? link.label : link.labelKn}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4">
        <Separator />

        {/* Cart Info */}
        <Link
          href="/cart"
          onClick={handleLinkClick}
          className="flex items-center justify-between text-gray-700 font-medium py-2 px-3 hover:bg-emerald-950/5 rounded-xl"
        >
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-5 h-5" />
            <span>{language === 'en' ? 'Cart' : 'ಕಾರ್ಟ್'}</span>
          </div>
          <span className="bg-[#1a3c2a] text-white text-xs px-2.5 py-1 rounded-full font-bold">
            {getItemCount()}
          </span>
        </Link>

        {/* Language switcher */}
        <div className="flex items-center justify-between px-3">
          <span className="text-sm font-medium text-gray-500">
            {language === 'en' ? 'Language' : 'ಭಾಷೆ'}
          </span>
          <LanguageSwitcher />
        </div>

        <Separator />

        {/* Auth status */}
        {user ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3 px-3 py-1">
              <div className="w-10 h-10 rounded-full bg-[#1a3c2a] text-white flex items-center justify-center font-bold text-base">
                {profile?.full_name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="truncate">
                <p className="font-semibold text-gray-800 text-sm truncate">
                  {profile?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>

            <Link
              href="/dashboard"
              onClick={handleLinkClick}
              className="flex items-center gap-3 text-gray-700 font-medium py-2 px-3 hover:bg-emerald-950/5 rounded-xl"
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>{language === 'en' ? 'My Account' : 'ನನ್ನ ಖಾತೆ'}</span>
            </Link>

            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 h-12 rounded-xl px-3"
              onClick={() => {
                signOut();
                handleLinkClick();
              }}
            >
              <LogOut className="w-5 h-5 mr-3" />
              {language === 'en' ? 'Logout' : 'ಲಾಗ್ ಔಟ್'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link href="/login" onClick={handleLinkClick}>
              <Button variant="outline" className="w-full h-11 rounded-xl border-gray-300">
                <LogIn className="w-4 h-4 mr-2" />
                {language === 'en' ? 'Login' : 'ಲಾಗಿನ್'}
              </Button>
            </Link>
            <Link href="/register" onClick={handleLinkClick}>
              <Button className="w-full h-11 rounded-xl bg-[#1a3c2a] hover:bg-[#2d5016]">
                {language === 'en' ? 'Register' : 'ನೋಂದಣಿ'}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </SheetContent>
  );
}
