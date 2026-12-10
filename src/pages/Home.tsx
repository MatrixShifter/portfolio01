import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { HERO_SECTION_INDICATORS } from '../data/navigation';

export const Home: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-black pt-[70px]">
      <GeometricBackground variant="hero" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1220px] flex-col justify-between px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="max-w-[660px]">
          {/* Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-7 text-[11px] font-medium uppercase tracking-[0.22em] text-[#888888]"
          >
            DEVELOPER / ENTREPRENEUR / PRODUCT BUILDER
          </motion.p>

          {/* Headline with left vertical white accent bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative border-l-[2px] border-white/75 pl-5 sm:pl-7"
          >
            <h1 className="text-[38px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[52px] lg:text-[60px]">
              I build digital
              <br />
              products that
              <br />
              solve{' '}
              <span className="mt-1 inline-block bg-white px-2.5 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                real problems.
              </span>
            </h1>
          </motion.div>

          {/* Supporting Description */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 max-w-[490px] text-[15px] leading-[1.68] text-[#A3A3A3] sm:text-[16px]"
          >
            Computer Science Engineer, Full-Stack Developer and Founder of
            Crimpston. I turn ideas into practical products from travel
            platforms to business management tools.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-[13px] font-semibold tracking-tight text-black transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.98]"
            >
              <span>View My Work</span>
              <ArrowUpRight
                size={15}
                strokeWidth={2.2}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center justify-center rounded-md border border-white/25 bg-black/50 px-5 py-3 text-[13px] font-medium tracking-tight text-white transition-all duration-200 hover:border-white/60 hover:bg-white/[0.06] active:scale-[0.98]"
            >
              About Me
            </Link>
          </motion.div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-16 flex items-center gap-3 sm:mt-24"
        >
          <Link
            to="/about"
            className="group flex items-center gap-3 text-[11.5px] font-medium text-[#777777] transition-colors hover:text-white"
          >
            <span className="flex h-5 w-3.5 items-start justify-center rounded-full border border-[#666666] p-1 group-hover:border-white">
              <span className="h-1 w-0.5 rounded-full bg-[#BDBDBD] group-hover:bg-white" />
            </span>
            <span>Scroll to explore</span>
            <span className="h-[1px] w-14 bg-[#444444] transition-all duration-300 group-hover:w-20 group-hover:bg-white/60" />
          </Link>
        </motion.div>
      </div>

      {/* Right Edge Vertical Section Indicators */}
      <aside
        aria-label="Section indicators"
        className="fixed right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3.5 lg:flex xl:right-10"
      >
        {HERO_SECTION_INDICATORS.map((item, idx) => {
          const isActive = idx === 0;
          return (
            <Link
              key={item.id}
              to={item.path}
              aria-label={`Go to ${item.label}`}
              className="flex flex-col items-center gap-2 text-[11px] font-medium tracking-wider transition-colors"
            >
              <span className={isActive ? 'text-white' : 'text-[#555555] hover:text-[#BDBDBD]'}>
                {item.id}
              </span>
              {isActive && <span className="h-7 w-[1px] bg-white/75" />}
            </Link>
          );
        })}
      </aside>
    </section>
  );
};
