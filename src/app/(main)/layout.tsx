'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import WhatsappButton from '@/components/shared/whatsapp-button';
import ScrollToTop from '@/components/shared/scroll-to-top';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHomepage = pathname === '/';

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className={`flex-grow bg-[#faf7f0] ${isHomepage ? 'pt-0' : 'pt-[72px] lg:pt-[88px]'}`}>
        {children}
      </main>
      <Footer />
      <WhatsappButton />
      <ScrollToTop />
    </div>
  );
}
