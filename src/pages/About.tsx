import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  GraduationCap,
  Rocket,
  Target,
  ArrowUpRight,
} from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { DEFAULT_ABOUT_CONTENT, useCmsData } from '../contexts/CmsDataContext';
import { renderCmsIcon } from '../utils/cmsIcons';

const DummyPortraitPlaceholder: React.FC = () => (
  <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-[#2a2a2a] via-[#1a1a1a] to-[#0a0a0a]">
    <svg
      viewBox="0 0 320 400"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="portraitGlow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <rect width="320" height="400" fill="url(#portraitGlow)" />
      {/* Subtle monochrome silhouette */}
      <circle cx="160" cy="142" r="52" fill="#3a3a3a" />
      <path
        d="M52 400 C56 292, 102 246, 160 246 C218 246, 264 292, 268 400 Z"
        fill="#242424"
      />
    </svg>
    <span className="absolute top-4 right-4 rounded-md border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase text-[#BDBDBD]">
      Portrait
    </span>
  </div>
);

export const About: React.FC = () => {
  const { aboutContent, aboutCards } = useCmsData();
  const content = aboutContent ?? DEFAULT_ABOUT_CONTENT;
  const portraitSrc = content.portrait_url || '/assets/about/portrait.jpg';
  const [portraitAvailable, setPortraitAvailable] = useState(true);

  useEffect(() => {
    setPortraitAvailable(true);
  }, [portraitSrc]);

  const infoBlocks = [
    {
      title: content.info_education_title,
      subtitle: content.info_education_subtitle,
      icon: <GraduationCap size={19} strokeWidth={1.6} />,
    },
    {
      title: content.info_builder_title,
      subtitle: content.info_builder_subtitle,
      icon: <Rocket size={19} strokeWidth={1.6} />,
    },
    {
      title: content.info_goal_title,
      subtitle: content.info_goal_subtitle,
      icon: <Target size={19} strokeWidth={1.6} />,
    },
  ];

  return (
    <section
      id="about"
      className="relative flex min-h-[calc(100vh-70px)] scroll-mt-[96px] items-center overflow-hidden border-t border-white/[0.06] bg-black py-16 sm:py-24"
    >
      <GeometricBackground variant="about" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* LEFT COLUMN — PERSONAL PORTRAIT (~38-40% width) */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[360px] lg:col-span-5 lg:mx-0 lg:max-w-[400px]"
          >
            {/* Thin decorative geometric outline behind portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 -rotate-3 rounded-[26px] border border-white/[0.12]"
            />

            {/* Vertical Rectangular Portrait Frame */}
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/[0.18] bg-[#141414]">
              {portraitAvailable ? (
                <img
                  src={portraitSrc}
                  alt={content.portrait_alt || content.name}
                  onError={() => setPortraitAvailable(false)}
                  className={`h-full w-full object-cover ${content.portrait_position || 'object-center'} grayscale contrast-110`}
                />
              ) : (
                <DummyPortraitPlaceholder />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent"
              />
            </div>

            {/* Small floating developer icon card on the left side */}
            <div
              aria-hidden="true"
              style={{
                background: 'rgba(20, 20, 20, 0.78)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
              className="absolute -left-3 top-[38%] flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 text-white shadow-lg sm:-left-5"
            >
              <Code2 size={18} strokeWidth={1.8} />
            </div>

            {/* Small floating status card near lower-left */}
            <div
              style={{
                background: 'rgba(18, 18, 18, 0.82)',
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
              }}
              className="absolute -left-2 bottom-6 rounded-xl border border-white/[0.18] px-4 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)] sm:-left-6"
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[11.5px] font-medium text-[#BDBDBD]">
                  {content.status_badge_label}
                </span>
              </div>
              <p className="mt-1 text-[12.5px] font-medium tracking-tight text-white">
                {content.status_badge_subtext}
              </p>
            </div>
          </motion.div>

          {/* RIGHT COLUMN — ABOUT CONTENT */}
          <div className="lg:col-span-7">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3"
            >
              <span className="h-[1px] w-6 bg-white/45" />
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#BDBDBD]">
                {content.eyebrow}
              </span>
            </motion.div>

            {/* Main Heading with white italic highlight */}
            <motion.h2
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 text-[36px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[44px] lg:text-[48px]"
            >
              {content.heading_prefix}{' '}
              <span className="inline-block bg-white px-3 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                {content.heading_highlight}
              </span>
            </motion.h2>

            {/* Introduction */}
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-[600px] text-[15px] leading-[1.72] text-[#A3A3A3] sm:text-[16px]"
            >
              {content.intro_text}
            </motion.p>
            {content.biography && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 max-w-[600px] text-[14px] leading-[1.7] text-[#8E8E8E]"
              >
                {content.biography}
              </motion.p>
            )}

            {/* Personal Information Strip (3 horizontally aligned blocks) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-0"
            >
              {infoBlocks.map((block, index) => (
                <div
                  key={block.title}
                  className={`flex items-start gap-3 ${
                    index > 0
                      ? 'sm:border-l sm:border-white/[0.12] sm:pl-5'
                      : ''
                  } ${index < infoBlocks.length - 1 ? 'sm:pr-4' : ''}`}
                >
                  <span className="mt-0.5 text-[#E5E5E5]">{block.icon}</span>
                  <div>
                    <p className="text-[14px] font-semibold tracking-tight text-white">
                      {block.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#888888]">
                      {block.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Four Glass Feature Cards (2x2 Grid) */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {aboutCards.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.18 + index * 0.11,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.035)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                  }}
                  className="group relative flex items-start gap-3.5 rounded-2xl border border-white/[0.12] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.06] sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white transition-colors duration-200 group-hover:border-white/30">
                    {renderCmsIcon(card.icon_name, 18, 1.7)}
                  </div>

                  <div className="pr-5">
                    <h3 className="text-[14.5px] font-semibold tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-[1.55] text-[#8E8E8E]">
                      {card.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={14}
                    className="absolute right-4 top-4 text-[#777777] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
