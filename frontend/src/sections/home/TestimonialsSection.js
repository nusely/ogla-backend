import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi';

const TestimonialsSection = ({ testimonials = [], stats = [] }) => {
  const safeTestimonials = useMemo(
    () => (Array.isArray(testimonials) ? testimonials : []),
    [testimonials]
  );
  const testimonialCount = safeTestimonials.length;

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (testimonialCount === 0) return undefined;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonialCount);
    }, 6000);

    return () => clearInterval(timer);
  }, [testimonialCount]);

  useEffect(() => {
    setActiveIndex(0);
  }, [testimonialCount]);

  const groupedTestimonials = useMemo(() => {
    if (testimonialCount === 0) return [];
    const groups = [];
    for (let i = 0; i < testimonialCount; i += 3) {
      groups.push(safeTestimonials.slice(i, i + 3));
    }
    return groups;
  }, [safeTestimonials, testimonialCount]);

  if (testimonialCount === 0) {
    return null;
  }

  const goTo = (index) => {
    if (testimonialCount === 0) return;
    setActiveIndex((index + testimonialCount) % testimonialCount);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-black py-20 sm:py-24">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 h-48 w-48 rounded-full bg-golden-600/10 blur-3xl sm:h-72 sm:w-72" />
        <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-golden-400/10 blur-3xl sm:h-72 sm:w-72" />
      </div>

      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-golden-600/20 backdrop-blur">
            <FiStar className="h-8 w-8 text-golden-300" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-golden-400">
            Voices From Our Community
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
            Trusted By Artisans, Farmers, and Innovators
          </h2>
          <p className="mt-4 text-base text-gray-300">
            Hear how our products and partnerships are transforming businesses and empowering
            communities across Ghana and beyond.
          </p>
        </motion.div>

        <div className="hidden lg:block">
          <div className="relative overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${Math.floor(activeIndex / 3) * 100}%)`
              }}
            >
              {groupedTestimonials.map((group, groupIndex) => (
                <div key={`group-${groupIndex}`} className="flex w-full flex-none gap-6">
                  {group.map((item) => (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="group relative flex w-1/3 flex-none flex-col rounded-3xl border border-white/10 bg-white/5 p-8 text-white shadow-lg backdrop-blur-xl"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-16 rounded-full border-2 border-golden-400 object-cover"
                            loading="lazy"
                          />
                          <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-golden-500">
                            <FiStar className="h-3 w-3 text-white" />
                          </div>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{item.name}</h3>
                          <p className="text-sm text-golden-200">{item.title}</p>
                        </div>
                      </div>

                      <div className="mt-6 flex gap-1 text-golden-300">
                        {[...Array(5)].map((_, index) => (
                          <FiStar key={index} className="h-5 w-5" />
                        ))}
                      </div>

                      <p className="mt-4 text-base text-gray-200">&ldquo;{item.quote}&rdquo;</p>
                    </motion.article>
                  ))}
                  {group.length < 3 &&
                    Array.from({ length: 3 - group.length }).map((_, fillerIndex) => (
                      <div key={`filler-${groupIndex}-${fillerIndex}`} className="w-1/3" />
                    ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              className="rounded-full bg-white/20 p-3 text-white transition hover:bg-white/30"
              aria-label="Previous testimonial"
            >
              <FiChevronLeft className="h-6 w-6" />
            </button>

            <div className="flex items-center gap-2">
              {groupedTestimonials.map((_, index) => (
                <button
                  key={`dot-${index}`}
                  type="button"
                  onClick={() => goTo(index * 3)}
                  className={`h-3 w-3 rounded-full transition ${
                    Math.floor(activeIndex / 3) === index
                      ? 'bg-golden-300 scale-125'
                      : 'bg-white/50 hover:bg-white/70'
                  }`}
                  aria-label={`Go to testimonial group ${index + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              className="rounded-full bg-white/20 p-3 text-white transition hover:bg-white/30"
              aria-label="Next testimonial"
            >
              <FiChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="lg:hidden">
          <div className="relative overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {safeTestimonials.map((item) => (
                <article
                  key={item.id}
                  className="w-full flex-none rounded-3xl border border-white/10 bg-white/5 p-8 text-white shadow-lg backdrop-blur-xl"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-full border-2 border-golden-400 object-cover"
                        loading="lazy"
                      />
                      <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-golden-500">
                        <FiStar className="h-3 w-3 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{item.name}</h3>
                      <p className="text-sm text-golden-200">{item.title}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex gap-1 text-golden-300">
                    {[...Array(5)].map((_, index) => (
                      <FiStar key={index} className="h-5 w-5" />
                    ))}
                  </div>
                  <p className="mt-4 text-base text-gray-200">&ldquo;{item.quote}&rdquo;</p>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 text-white transition hover:bg-white/30"
              aria-label="Previous testimonial"
            >
              <FiChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 text-white transition hover:bg-white/30"
              aria-label="Next testimonial"
            >
              <FiChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 flex justify-center gap-2">
            {safeTestimonials.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(index)}
                className={`h-2 w-2 rounded-full transition ${
                  index === activeIndex ? 'bg-golden-300 scale-125' : 'bg-white/50 hover:bg-white/70'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {stats.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-16 grid grid-cols-2 gap-4 text-center text-white sm:grid-cols-4"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/10 p-5 shadow-lg backdrop-blur-lg"
              >
                <p className="text-3xl font-semibold text-golden-300">{stat.value}</p>
                <p className="mt-1 text-sm text-gray-200">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default TestimonialsSection;

