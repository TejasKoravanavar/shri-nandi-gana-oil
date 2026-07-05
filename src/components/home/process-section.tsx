'use client';

import { motion } from 'framer-motion';
import { Sparkles, Cog, Filter, Droplets, Wheat } from 'lucide-react';
import Image from 'next/image';
import { useLanguageStore } from '@/store/language-store';

const steps = [
  {
    key: 'bring',
    icon: Wheat,
  },
  {
    key: 'clean',
    icon: Sparkles,
  },
  {
    key: 'press',
    icon: Cog,
  },
  {
    key: 'filter',
    icon: Filter,
  },
  {
    key: 'collect',
    icon: Droplets,
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const stepVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
};

export default function ProcessSection() {
  const { t } = useLanguageStore();

  return (
    <section className="py-24 px-4 bg-[#102419] text-white overflow-hidden relative">
      {/* Background Decorative Pattern */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#c8a45e_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="container mx-auto max-w-6xl space-y-16 relative z-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-serif font-black tracking-wide">
            {t('about.process_title')}
          </h2>
          <div className="w-16 h-[3px] bg-amber-400 mx-auto rounded-full" />
          <p className="text-white/60 font-serif italic text-base max-w-xl mx-auto">
            Traditional wood pressing preserves the rich nutrients, aroma, and authentic taste of seeds.
          </p>
        </div>

        {/* Horizontal Timeline (Desktop) / Vertical (Mobile) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="relative grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-4 lg:gap-8 pt-8"
        >
          {/* Connection Line (Desktop) */}
          <div className="hidden md:block absolute top-[52px] left-[10%] right-[10%] h-[2px] bg-amber-400/20 z-0" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.key}
                variants={stepVariants}
                className="flex flex-col items-center text-center space-y-4 relative z-10"
              >
                {/* Circle Icon Wrapper */}
                <div className="w-24 h-24 rounded-full border-2 border-amber-400/30 bg-[#102419] flex items-center justify-center text-amber-400 shadow-xl group hover:border-amber-400 transition-all duration-300">
                  <div className="w-20 h-20 rounded-full border border-amber-400/10 flex flex-col items-center justify-center bg-[#1a3c2a] group-hover:bg-amber-400 group-hover:text-emerald-950 transition-all duration-300">
                    <span className="text-[10px] font-sans font-black opacity-45 group-hover:text-emerald-950">
                      0{index + 1}
                    </span>
                    <Icon className="w-7 h-7 mt-0.5" />
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold font-serif text-amber-400">
                  {t(`booking.steps.${step.key}.title`)}
                </h3>

                {/* Description */}
                <p className="text-white/70 text-xs font-sans max-w-[180px] mx-auto leading-relaxed">
                  {t(`booking.steps.${step.key}.desc`)}
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Mill Image Overlay Banner */}
        <div className="relative h-[300px] md:h-[400px] rounded-3xl overflow-hidden shadow-2xl border border-white/10 mt-12 max-w-4xl mx-auto">
          <Image
            src="/images/ghani-machine.jpeg"
            alt="Traditional wooden gana oil machine"
            fill
            className="object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102419] via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-center md:text-left space-y-2">
            <h4 className="text-2xl font-serif text-amber-400 font-bold">
              Wood Gana Pressing
            </h4>
            <p className="text-white/80 font-sans text-sm max-w-xl">
              Our traditional wooden pestle spins slowly at a low speed, keeping temperatures below 40°C. This ensures that natural fatty acids and minerals remain completely unaltered.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
