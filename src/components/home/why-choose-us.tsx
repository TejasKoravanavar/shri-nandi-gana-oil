'use client';

import { motion } from 'framer-motion';
import { Leaf, ShieldCheck, Droplets, Cog, History, Heart, Package } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useLanguageStore } from '@/store/language-store';

const chooseItems = [
  {
    key: 'natural',
    icon: Leaf,
  },
  {
    key: 'ghani',
    icon: Cog,
  },
  {
    key: 'fresh',
    icon: Droplets,
  },
  {
    key: 'chemical_free',
    icon: ShieldCheck,
  },
  {
    key: 'traditional',
    icon: History,
  },
  {
    key: 'nutrition',
    icon: Heart,
  },
  {
    key: 'small_batch',
    icon: Package,
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
};

export default function WhyChooseUs() {
  const { t } = useLanguageStore();

  return (
    <section className="py-24 px-4 bg-[#faf7f0]">
      <div className="container mx-auto max-w-6xl space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-serif text-[#1a3c2a] font-black">
            {t('why_choose.title')}
          </h2>
          <div className="w-16 h-[3px] bg-amber-400 mx-auto rounded-full" />
        </div>

        {/* Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {chooseItems.map((item, index) => {
            const Icon = item.icon;
            // Center the last item on large screens if grid is 4 columns
            const isLastItem = index === chooseItems.length - 1;

            return (
              <motion.div
                key={item.key}
                variants={itemVariants}
                className={isLastItem ? 'lg:col-span-3 xl:col-span-1' : ''}
              >
                <Card className="bg-white border border-gray-100 hover:border-amber-400 p-8 rounded-3xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col items-center text-center h-full">
                  {/* Icon Circle */}
                  <div className="w-16 h-16 rounded-full bg-[#1a3c2a]/5 text-[#1a3c2a] flex items-center justify-center group-hover:bg-[#1a3c2a] group-hover:text-amber-400 transition-colors duration-300">
                    <Icon className="w-8 h-8" />
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold font-serif text-[#1a3c2a] mt-6">
                    {t(`why_choose.items.${item.key}.title`)}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-500 text-sm mt-3 leading-relaxed font-sans">
                    {t(`why_choose.items.${item.key}.desc`)}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
