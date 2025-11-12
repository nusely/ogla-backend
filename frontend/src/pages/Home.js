import React from 'react';
import AdvancedSEO from '../components/AdvancedSEO';
import { useProducts } from '../hooks/useProducts';
import { generateLocalBusinessStructuredData } from '../utils/seoUtils';
import {
  BrandsShowcase,
  FeaturedProductsSection,
  HeroSection,
  ImpactStorySection,
  ParallaxHighlightSection,
  TestimonialsSection
} from '../sections';
import CTASection from '../sections/shared/CTASection';
import {
  floatingStats,
  heroConfig,
  homepageCta,
  impactStory,
  parallaxHighlight,
  testimonials
} from '../data/homeContent';

const Home = () => {
  const { brands, getFeaturedProducts, loading } = useProducts();
  const featuredProducts = getFeaturedProducts();

  return (
    <div className="min-h-screen bg-white">
      <AdvancedSEO 
        title="Premium African Products - Shea Butter, Textiles & Business Solutions"
        description="Discover premium shea butter products, authentic African textiles, and innovative business solutions from Ghana. La Veeda skincare, AfriSmocks fashion, and OgriBusiness solutions."
        keywords="shea butter, African textiles, B2B trading, La Veeda, AfriSmocks, OgriBusiness, Ghana, African products, wholesale, business solutions, premium quality, natural skincare, traditional crafts, sustainable sourcing"
        image="/images/ogla-hero.jpg"
        type="website"
        structuredData={generateLocalBusinessStructuredData()}
        breadcrumbs={[{ name: 'Home', url: '/' }]}
      />

      <HeroSection
        slides={heroConfig.slides}
        interval={heroConfig.interval}
        primaryCta={heroConfig.primaryCta}
        secondaryCta={heroConfig.secondaryCta}
      />

      <BrandsShowcase brands={brands} loading={loading} />

      <FeaturedProductsSection products={featuredProducts} loading={loading} />

      <ImpactStorySection story={impactStory} />

      <TestimonialsSection testimonials={testimonials} stats={floatingStats} />

      <ParallaxHighlightSection highlight={parallaxHighlight} />

      <CTASection
        title={homepageCta.title}
        description={homepageCta.description}
        primaryButton={homepageCta.primaryButton}
        secondaryButton={homepageCta.secondaryButton}
        background={homepageCta.background}
      />
    </div>
  );
};

export default Home;