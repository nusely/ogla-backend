import React from 'react';
import { motion } from 'framer-motion';

const ParallaxHighlightSection = ({ highlight }) => {
  if (!highlight) return null;

  const { image, title, description } = highlight;

  return (
    <section className="relative h-[22rem] overflow-hidden">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative z-10 flex h-full items-center justify-center px-6 text-center text-white">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-gray-100 sm:text-xl">{description}</p>
        </motion.div>
      </div>
    </section>
  );
};

export default ParallaxHighlightSection;

