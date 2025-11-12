import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';

const ImpactStorySection = ({ story }) => {
  if (!story) return null;

  const { image, headline, title, body = [], metrics = [], cta } = story;

  return (
    <section className="section-padding bg-white">
      <div className="container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.9fr),minmax(0,1fr)]">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <img
              src={image}
              alt={headline}
              className="h-full w-full rounded-3xl object-cover shadow-xl"
              loading="lazy"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-2xl"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-golden-600">
              {headline}
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-gray-900 sm:text-4xl">{title}</h2>
            {body.map((paragraph, index) => (
              <p key={index} className="mt-4 text-base text-gray-600">
                {paragraph}
              </p>
            ))}

            {metrics.length > 0 && (
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-golden-100 bg-golden-50/60 p-4 text-center"
                  >
                    <p className="text-2xl font-semibold text-golden-700">{metric.value}</p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-golden-800/80">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {cta && (
              <Link
                to={cta.to}
                className="btn btn-lg btn-primary mt-10 inline-flex items-center"
              >
                {cta.label}
                <FiArrowRight className="ml-2" />
              </Link>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ImpactStorySection;

