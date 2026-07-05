import Image from 'next/image';
import PageHeader from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Leaf, History, ShieldCheck, Heart } from 'lucide-react';

export const metadata = {
  title: 'About Our Story',
  description: 'Learn about the family legacy, wooden gana technology, and our village mill in Hombal, Gadag, Karnataka.',
};

export default function AboutPage() {
  return (
    <div className="space-y-16 pb-24 bg-[#faf7f0]">
      <PageHeader
        title="About Us"
        subtitle="Pure • Traditional • Natural"
        breadcrumbs={[{ label: 'About Us', href: '/about' }]}
      />

      {/* Story Section */}
      <section className="container mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Text */}
          <div className="space-y-6">
            <span className="text-xs tracking-widest uppercase font-bold text-[#c8a45e] font-sans">
              Our Legacy
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-[#1a3c2a] font-black leading-tight">
              A Family Tradition of Purity in Hombal
            </h2>
            <p className="text-gray-600 font-sans text-sm md:text-base leading-relaxed">
              Shri Nandi Cold Press Oil is a family-owned business rooted in the agricultural heartland of Hombal, Gadag District, Karnataka. For generations, our family has farmed seeds and pressed fresh oils for the village. Our mission is to keep the traditional wood gana extraction methods alive in a world full of highly refined, bleached, and deodorized oils.
            </p>
            <p className="text-gray-600 font-sans text-sm md:text-base leading-relaxed">
              We extract our oils slowly at room temperature using a large wooden pestle (wooden gana). This ancient technique does not exceed 40°C, ensuring that vitamins, enzymes, and antioxidants remain completely unaltered. We add no chemicals, colorings, fragrance, or stabilizers. It is simply pure, raw oil just as nature intended.
            </p>
          </div>

          {/* Right Image Banner */}
          <div className="relative h-[350px] lg:h-[450px] rounded-3xl overflow-hidden shadow-xl border border-gray-100 bg-[#102419]">
            <Image
              src="/images/hero-mill.jpeg"
              alt="Family cold press oil mill workers in Hombal"
              fill
              className="object-cover object-center opacity-90 scale-105"
            />
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="bg-white py-20 px-4">
        <div className="container mx-auto max-w-5xl space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-serif text-[#1a3c2a] font-black">
              Our Core Principles
            </h2>
            <div className="w-16 h-[3px] bg-amber-400 mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 bg-[#faf7f0] border-none shadow-sm rounded-3xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center mx-auto">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-black text-lg text-[#1a3c2a]">
                100% Raw
              </h3>
              <p className="text-gray-500 font-sans text-xs leading-relaxed">
                Oils are unrefined, unbleached, and completely chemical-free.
              </p>
            </Card>

            <Card className="p-6 bg-[#faf7f0] border-none shadow-sm rounded-3xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center mx-auto">
                <History className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-black text-lg text-[#1a3c2a]">
                Wood Gana
              </h3>
              <p className="text-gray-500 font-sans text-xs leading-relaxed">
                Extracted using traditional slow-moving wooden mortar and pestle.
              </p>
            </Card>

            <Card className="p-6 bg-[#faf7f0] border-none shadow-sm rounded-3xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-black text-lg text-[#1a3c2a]">
                Clean & Safe
              </h3>
              <p className="text-gray-500 font-sans text-xs leading-relaxed">
                Hygienic small-batch production with strict quality controls.
              </p>
            </Card>

            <Card className="p-6 bg-[#faf7f0] border-none shadow-sm rounded-3xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center mx-auto">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-black text-lg text-[#1a3c2a]">
                Community
              </h3>
              <p className="text-gray-500 font-sans text-xs leading-relaxed">
                Directly supporting local organic farmers and village markets.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Village Section */}
      <section className="container mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Image */}
          <div className="relative h-[300px] lg:h-[400px] rounded-3xl overflow-hidden shadow-xl order-last lg:order-first border border-gray-100 bg-[#102419]">
            <Image
              src="/images/ghani-machine.jpeg"
              alt="Traditional wooden gana machine closer look"
              fill
              className="object-cover object-center opacity-90"
            />
          </div>

          {/* Right Text */}
          <div className="space-y-6">
            <span className="text-xs tracking-widest uppercase font-bold text-[#c8a45e] font-sans">
              Our Process
            </span>
            <h2 className="text-2xl md:text-3xl font-serif text-[#1a3c2a] font-black leading-tight">
              Small Batches for Big Benefits
            </h2>
            <p className="text-gray-600 font-sans text-sm leading-relaxed">
              We choose quality over quantity. Unlike large industries that produce millions of liters of oil daily using heavy heat and solvent chemicals, our village mill operates in small, carefully monitored batches.
            </p>
            <p className="text-gray-600 font-sans text-sm leading-relaxed">
              We source only high-grade seeds directly from local farms. The resulting cake is used to feed local village cattle, making our manufacturing process fully circular, eco-friendly, and natural.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
