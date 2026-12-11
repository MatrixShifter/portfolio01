import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { scrollToSection } from '../data/navigation';
import { DEFAULT_NOW_CONTENT, useCmsData } from '../contexts/CmsDataContext';
import { renderCmsIcon } from '../utils/cmsIcons';

export const Now: React.FC = () => {
  const { nowContent, nowActivities, nowCards } = useCmsData();
  const content = nowContent ?? DEFAULT_NOW_CONTENT;
  const mainFocusLogo = content.main_focus_logo_url || '/assets/brand/crimpston-logo.png';
  const mainFocusTags = content.main_focus_tags ?? [];
  const mainFocusLink = content.main_focus_link || '#projects';
  return (
    <section
      id="now"
      className="relative flex min-h-[calc(100vh-70px)] scroll-mt-[96px] items-center overflow-hidden border-t border-white/[0.06] bg-black py-16 sm:py-24"
    >
      <GeometricBackground variant="now" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 sm:px-8 lg:px-12">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-6 bg-white/45" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#BDBDBD]">
              {content.eyebrow}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[42px] lg:text-[46px]">
              {content.heading_prefix}{' '}
              <span className="inline-block bg-white px-3 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                {content.heading_highlight}
              </span>{' '}
              {content.heading_suffix}
            </h2>

            <p className="max-w-[360px] border-l border-white/20 pl-4 text-[13.5px] leading-[1.65] text-[#9A9A9A] sm:text-[14px]">
              {content.subtitle}
            </p>
          </div>
        </motion.div>

        {/* Main 2-Column Content */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN — MAIN FOCUS CARD */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.68, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background:
                'radial-gradient(circle at 86% 62%, rgba(59, 130, 246, 0.16) 0%, rgba(16, 16, 16, 0.88) 58%)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.14] p-6 transition-all duration-300 hover:border-white/30 sm:p-8 lg:col-span-6"
          >
            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-[340px]">
                {/* Status Badge */}
                <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.05] px-3 py-1 text-[11.5px] font-medium text-[#E5E5E5]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  {content.main_focus_badge}
                </span>

                <h3 className="mt-5 text-[28px] font-bold tracking-tight text-white sm:text-[32px]">
                  {content.main_focus_title}
                </h3>

                <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#BDBDBD]">
                  {content.main_focus_description}
                </p>
              </div>

              {/* Crimpston Brand Artwork */}
              <div className="relative mx-auto flex h-32 w-32 shrink-0 items-center justify-center sm:mx-0 sm:h-36 sm:w-36">
                <img
                  src={mainFocusLogo}
                  alt={content.main_focus_title}
                  className="h-full w-full rounded-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Bottom Row: Tags + Action Arrow */}
            <div className="relative z-10 mt-7 flex items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {mainFocusTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/[0.14] bg-white/[0.04] px-3.5 py-1 text-[11.5px] font-medium text-[#BDBDBD]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <a
                href={mainFocusLink}
                onClick={(e) => {
                  if (mainFocusLink.startsWith('#')) {
                    e.preventDefault();
                    scrollToSection(mainFocusLink.slice(1));
                  }
                }}
                aria-label={`View ${content.main_focus_title}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-black transition-transform duration-200 hover:bg-[#E5E5E5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <ArrowUpRight size={15} strokeWidth={2.2} />
              </a>
            </div>
          </motion.div>

          {/* RIGHT COLUMN — THREE STACKED CURRENT ACTIVITIES */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            {nowActivities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.65,
                  delay: 0.1 + index * 0.11,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  background: 'rgba(18, 18, 18, 0.72)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                }}
                className="group flex items-center justify-between gap-4 rounded-[18px] border border-white/[0.13] px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white transition-colors duration-200 group-hover:border-white/30">
                    {renderCmsIcon(activity.icon_name, 18, 1.7)}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-tight text-white">
                      {activity.title}
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-[#9A9A9A]">
                      {activity.description}
                    </p>
                  </div>
                </div>

                {/* Ongoing Status Indicator */}
                <div className="hidden shrink-0 items-center gap-2 text-[11.5px] font-medium text-[#BDBDBD] sm:flex">
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white/25 border-t-white animate-spin" />
                  <span>{activity.activity_status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ALSO WORKING ON */}
        <div className="mt-10">
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-6 bg-white/45" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#BDBDBD]">
              {content.secondary_section_label}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {nowCards.map((card, index) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.65,
                  delay: 0.12 + index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  background: 'rgba(18, 18, 18, 0.68)',
                  backdropFilter: 'blur(14px)',
                  WebkitBackdropFilter: 'blur(14px)',
                }}
                className="group relative flex flex-col justify-between rounded-[18px] border border-white/[0.12] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30"
              >
                <div>
                  <span className="inline-flex text-[#E5E5E5] transition-colors group-hover:text-white">
                    {renderCmsIcon(card.icon_name, 18, 1.6)}
                  </span>
                  <h3 className="mt-3.5 text-[14.5px] font-semibold tracking-tight text-white">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#8E8E8E]">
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
    </section>
  );
};
