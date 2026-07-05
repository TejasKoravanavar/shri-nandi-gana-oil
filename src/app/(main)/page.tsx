import HeroSection from '@/components/home/hero-section';
import WhyChooseUs from '@/components/home/why-choose-us';
import FeaturedProducts from '@/components/home/featured-products';
import ProcessSection from '@/components/home/process-section';
import CtaSection from '@/components/home/cta-section';
import Testimonials from '@/components/home/testimonials';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <WhyChooseUs />
      <FeaturedProducts />
      <ProcessSection />
      <CtaSection />
      <Testimonials />
    </>
  );
}
