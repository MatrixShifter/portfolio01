import React, { Suspense, lazy, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { HERO_SECTION_INDICATORS, scrollToSection } from '../data/navigation';
import { ErrorBoundary } from '../components/states/ErrorBoundary';
import { LoadingIndicator } from '../components/states/Skeleton';
import { DEFAULT_HOME_CONTENT, useCmsData } from '../contexts/CmsDataContext';

const RubiksCubeScene = lazy(
  () => import('../components/hero/RubiksCubeScene'),
);

interface HomeProps {
  activeSection?: string;
  introActive?: boolean;
}

export const Home: React.FC<HomeProps> = ({
  activeSection = 'home',
  introActive = false,
}) => {
  const { homeContent } = useCmsData();
  const content = homeContent ?? DEFAULT_HOME_CONTENT;
  const headlineLines = content.headline_prefix.split('\n');
  const [hadIntro] = useState(introActive);
  const heroEase = [0.22, 1, 0.36, 1] as const;
  const heroDuration = hadIntro ? 1.15 : 0.65;
  const heroBaseDelay = hadIntro ? 0.32 : 0;

  const handleCtaClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    url: string,
  ) => {
    if (url.startsWith('#')) {
      e.preventDefault();
      scrollToSection(url.slice(1));
    }
  };

  const handleScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    e.preventDefault();
    scrollToSection(sectionId);
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen scroll-mt-[70px] items-center overflow-hidden bg-black pt-[70px]"
    >
      <div className="relative z-10 mx-auto flex w-full max-w-[1220px] flex-col justify-between px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Hero Typography & CTAs */}
          <div className="max-w-[660px] lg:col-span-6">
            {/* Eyebrow */}
            <motion.p
              initial={{ opacity: 0, y: -14 }}
              animate={introActive ? { opacity: 0, y: -14 } : { opacity: 1, y: 0 }}
              transition={{
                duration: heroDuration,
                delay: introActive ? 0 : heroBaseDelay,
                ease: heroEase,
              }}
              className="mb-7 text-[11px] font-medium uppercase tracking-[0.22em] text-[#888888]"
            >
              {content.eyebrow}
            </motion.p>

            {/* Headline with left vertical white accent bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={introActive ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
              transition={{
                duration: heroDuration,
                delay: introActive ? 0 : heroBaseDelay + 0.1,
                ease: heroEase,
              }}
              className="relative border-l-[2px] border-white/75 pl-5 sm:pl-7"
            >
              <h1 className="text-[38px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[50px] lg:text-[56px]">
                {headlineLines.map((line, idx) => (
                  <React.Fragment key={idx}>
                    {line}
                    {idx < headlineLines.length - 1 ? <br /> : ' '}
                  </React.Fragment>
                ))}
                <span className="mt-1 inline-block bg-white px-2.5 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                  {content.headline_highlight}
                </span>
              </h1>
            </motion.div>

            {/* Supporting Description */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={introActive ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
              transition={{
                duration: heroDuration,
                delay: introActive ? 0 : heroBaseDelay + 0.2,
                ease: heroEase,
              }}
              className="mt-7 max-w-[490px] text-[15px] leading-[1.68] text-[#A3A3A3] sm:text-[16px]"
            >
              {content.description}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={introActive ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
              transition={{
                duration: heroDuration,
                delay: introActive ? 0 : heroBaseDelay + 0.3,
                ease: heroEase,
              }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href={content.primary_cta_url}
                onClick={(e) => handleCtaClick(e, content.primary_cta_url)}
                className="group inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-[13px] font-semibold tracking-tight text-black transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.98]"
              >
                <span>{content.primary_cta_label}</span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={2.2}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>

              <a
                href={content.secondary_cta_url}
                onClick={(e) => handleCtaClick(e, content.secondary_cta_url)}
                className="inline-flex items-center justify-center rounded-md border border-white/25 bg-black/50 px-5 py-3 text-[13px] font-medium tracking-tight text-white transition-all duration-200 hover:border-white/60 hover:bg-white/[0.06] active:scale-[0.98]"
              >
                {content.secondary_cta_label}
              </a>
            </motion.div>
          </div>

          {/* Right Interactive 3D Rubik's Cube */}
          <div className="relative h-[340px] w-full sm:h-[420px] lg:col-span-6 lg:h-[520px]">
            <ErrorBoundary
              fallback={
                <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#0a0a0a] p-6 text-center">
                  <p className="text-[13px] text-[#8E8E8E]">
                    Interactive 3D view unavailable on this device.
                  </p>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center">
                    <LoadingIndicator label="Loading 3D scene" />
                  </div>
                }
              >
                <RubiksCubeScene />
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-10 flex items-center gap-3 lg:mt-8"
        >
          <a
            href="#about"
            onClick={(e) => handleScroll(e, 'about')}
            className="group flex items-center gap-3 text-[11.5px] font-medium text-[#777777] transition-colors hover:text-white"
          >
            <span className="flex h-5 w-3.5 items-start justify-center rounded-full border border-[#666666] p-1 group-hover:border-white">
              <span className="h-1 w-0.5 rounded-full bg-[#BDBDBD] group-hover:bg-white" />
            </span>
            <span>{content.scroll_label}</span>
            <span className="h-[1px] w-14 bg-[#444444] transition-all duration-300 group-hover:w-20 group-hover:bg-white/60" />
          </a>
        </motion.div>
      </div>

      {/* Right Edge Vertical Section Indicators */}
      <aside
        aria-label="Section indicators"
        className="fixed right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3.5 lg:flex xl:right-10"
      >
        {HERO_SECTION_INDICATORS.map((item) => {
          const isActive = activeSection === item.sectionId;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => handleScroll(e, item.sectionId)}
              aria-label={`Go to ${item.label}`}
              className="flex flex-col items-center gap-2 text-[11px] font-medium tracking-wider transition-colors"
            >
              <span className={isActive ? 'text-white' : 'text-[#555555] hover:text-[#BDBDBD]'}>
                {item.id}
              </span>
              {isActive && <span className="h-7 w-[1px] bg-white/75" />}
            </a>
          );
        })}
      </aside>
    </section>
  );
};
