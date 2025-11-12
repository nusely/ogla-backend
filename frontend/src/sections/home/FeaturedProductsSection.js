import React from 'react';
import { motion } from 'framer-motion';
import ProductCard from '../../components/ProductCard';
import { ProductCardSkeleton } from '../../components/LoadingSkeleton';

const FeaturedProductsSection = ({ products = [], loading = false }) => {
  const safeProducts = Array.isArray(products) ? products : [];

  return (
    <section className="section-padding bg-gray-50">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-10 max-w-3xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-golden-600">
            Featured Products
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-gray-900 sm:text-4xl">
            Best Sellers Across Our Brands
          </h2>
          <p className="mt-4 text-base text-gray-600">
            Explore our most loved shea butter blends, textiles, and agricultural products—curated
            to showcase Ghanaian excellence.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {loading
            ? Array.from({ length: 6 }).map((_, index) => (
                <motion.div
                  key={`product-skeleton-${index}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
                >
                  <ProductCardSkeleton />
                </motion.div>
              ))
            : safeProducts.map((product, index) => (
                <motion.div
                  key={product._id || product.id || product.slug || index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProductsSection;

