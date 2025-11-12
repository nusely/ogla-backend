import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const HeroSection = ({ slides = [], interval = 8000, primaryCta, secondaryCta }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const slideCount = slides.length;

  useEffect(() => {
    if (slideCount === 0) return undefined;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, interval);

    return () => clearInterval(timer);
  }, [interval, slideCount]);

  const currentSlide = useMemo(() => slides[activeIndex] || null, [slides, activeIndex]);

  if (!currentSlide) {
    return null;
  }

  const goTo = (index) => {
    if (slideCount === 0) return;
    setActiveIndex((index + slideCount) % slideCount);
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <img
            src={currentSlide.image}
            alt={currentSlide.alt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/20" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex min-h-screen min-h-[640px] items-center py-16 sm:py-20 lg:py-24">
        <div className="container">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr),minmax(0,0.9fr)]">
            <motion.div
              key={`content-${currentSlide.id}`}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl text-white"
            >
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-golden-300/90 animate-fadeIn">
                Authentic Ghanaian Excellence
              </p>
              <h1 className="text-balance font-serif text-4xl leading-tight sm:text-5xl lg:text-[4rem] xl:text-[4.5rem] drop-shadow-2xl">
                {currentSlide.title}{' '}
                <span className="text-golden-300 bg-gradient-to-r from-golden-300 to-golden-400 bg-clip-text text-transparent">{currentSlide.accent}</span>
              </h1>
              <p className="mt-6 text-lg text-gray-100/95 sm:text-xl leading-relaxed drop-shadow-lg">
                {currentSlide.description}
              </p>

              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                {primaryCta && (
                  <Link
                    to={primaryCta.to}
                    className="btn btn-xl bg-gradient-to-r from-golden-500 to-golden-600 text-white transition-all duration-300 hover:from-golden-600 hover:to-golden-700 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 rounded-xl font-semibold"
                  >
                    {primaryCta.label}
                    <FiArrowRight className="ml-3 group-hover:translate-x-1 transition-transform" />
                  </Link>
                )}
                {secondaryCta && (
                  <Link
                    to={secondaryCta.to}
                    className="btn btn-xl border-2 border-white/90 text-white transition-all duration-300 hover:bg-white hover:text-gray-900 shadow-lg hover:shadow-xl transform hover:-translate-y-1 rounded-xl font-semibold backdrop-blur-sm bg-white/10"
                  >
                    {secondaryCta.label}
                  </Link>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="hidden h-full w-full max-w-md rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl lg:flex lg:flex-col lg:justify-between p-8 hover:bg-white/15 transition-all duration-500"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-golden-200/80">
                  Trusted by global partners
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-white">
                  Celebrating Culture, Craft, and Community
                </h3>
                <p className="mt-4 text-sm text-gray-200">
                  We bridge tradition and modern lifestyles with curated products from
                  La Veeda, AfriSmocks, and OgriBusiness. Each brand contributes to community
                  empowerment and sustainable growth.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 text-center">
                {[
                  { label: 'Women Empowered', value: '300+' },
                  { label: 'Product Lines', value: '120+' },
                  { label: 'Exports', value: '12 Countries' },
                  { label: 'Since', value: '2010' }
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-white/10 p-4">
                    <p className="text-sm text-gray-200">{item.label}</p>
                    <p className="mt-2 text-xl font-semibold text-golden-200">{item.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {slideCount > 1 && (
        <div className="absolute bottom-6 sm:bottom-10 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4 bg-black/30 px-4 py-3 backdrop-blur-md sm:gap-6 sm:rounded-full">
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            className="rounded-full bg-white/20 p-2 text-white transition hover:bg-white/40"
            aria-label="Previous slide"
          >
            <FiChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
          <div className="flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(index)}
                className={`h-2 w-2 rounded-full transition-all sm:h-3 sm:w-3 ${
                  index === activeIndex ? 'bg-golden-300 scale-125' : 'bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            className="rounded-full bg-white/20 p-2 text-white transition hover:bg-white/40"
            aria-label="Next slide"
          >
            <FiChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>
      )}
    </section>
  );
};

export default HeroSection;

