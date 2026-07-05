import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href: string }[];
}

export default function PageHeader({ title, subtitle, breadcrumbs }: PageHeaderProps) {
  return (
    <section className="relative w-full bg-gradient-to-r from-[#102419] via-[#1a3c2a] to-[#2d5016] py-16 md:py-24 text-white overflow-hidden">
      {/* Decorative background overlay */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#c8a45e_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="container mx-auto px-4 relative z-10 text-center">
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center justify-center gap-2 mb-4 font-sans text-xs tracking-wider uppercase text-white/60">
            <Link href="/" className="hover:text-amber-400 transition-colors">
              Home
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="flex items-center gap-2">
                <ChevronRight className="w-3.5 h-3.5" />
                {idx === breadcrumbs.length - 1 ? (
                  <span className="text-amber-400 font-bold">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-amber-400 transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        )}

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-serif font-black tracking-wide mb-4">
          {title}
        </h1>

        {/* Decorative Golden Line */}
        <div className="w-20 h-[3px] bg-amber-400 mx-auto rounded-full mb-4" />

        {/* Subtitle */}
        {subtitle && (
          <p className="text-base md:text-lg text-white/80 font-serif italic max-w-xl mx-auto">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
