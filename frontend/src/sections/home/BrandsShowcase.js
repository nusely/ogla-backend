import React from 'react';
import { motion } from 'framer-motion';
import BrandCard from '../../components/BrandCard';
import { BrandCardSkeleton } from '../../components/LoadingSkeleton';

const BrandsShowcase = ({ brands = [], loading = false }) => {
  const safeBrands = Array.isArray(brands) ? brands : [];

  return (
    <section className="section-padding bg-white">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-10 max-w-3xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-golden-600">
            Discover Our Brands
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-gray-900 sm:text-4xl">
            Three Pillars of Ghanaian Craftsmanship
          </h2>
          <p className="mt-4 text-base text-gray-600">
            Each brand celebrates a distinct aspect of Ghana’s heritage: natural beauty,
            traditional textiles, and premium agricultural exports.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
                <motion.div
                  key={`brand-skeleton-${index}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <BrandCardSkeleton />
                </motion.div>
              ))
            : safeBrands.map((brand, index) => (
                <motion.div
                  key={brand._id || brand.id || brand.slug || index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <BrandCard brand={brand} />
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default BrandsShowcase;

