import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Briefcase, Code2, GraduationCap } from 'lucide-react';
import type { ExperienceItem } from '../data/experience';
import { scrollToSection } from '../data/navigation';

interface TimelineItemProps {
  item: ExperienceItem;
  index: number;
}

export const TimelineItem: React.FC<TimelineItemProps> = ({ item, index }) => {
  const renderIcon = () => {
    if (item.iconType === 'briefcase') {
      return <Briefcase size={20} strokeWidth={1.6} className="text-white" />;
    }
    if (item.iconType === 'code') {
      return <Code2 size={20} strokeWidth={1.6} className="text-white" />;
    }
    return <GraduationCap size={20} strokeWidth={1.6} className="text-white" />;
  };

  const targetId = (item.link || '#projects').replace(/^#/, '');

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.65,
        delay: 0.08 + index * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative grid grid-cols-[24px_1fr] items-start gap-4 md:grid-cols-[160px_48px_1fr] md:items-center md:gap-0"
    >
      {/* DESKTOP LEFT: Date Pill */}
      <div className="hidden md:flex md:justify-end md:pr-4">
        <span className="inline-flex items-center rounded-full border border-white/[0.18] bg-white/[0.03] px-4 py-1.5 text-[12px] font-medium tracking-tight text-[#E5E5E5] whitespace-nowrap">
          {item.period}
        </span>
      </div>

      {/* CENTER (or MOBILE LEFT): Circular Timeline Indicator */}
      <div className="relative z-10 flex justify-center pt-5 md:pt-0">
        <motion.span
          initial={{ scale: 0.5, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, delay: 0.12 + index * 0.1 }}
          className="flex h-3 w-3 items-center justify-center rounded-full bg-white ring-4 ring-white/15 shadow-[0_0_14px_rgba(255,255,255,0.55)]"
        />
      </div>

      {/* RIGHT: Experience Glass Card (with mobile date pill above) */}
      <div className="flex flex-col gap-2.5">
        <div className="md:hidden">
          <span className="inline-flex items-center rounded-full border border-white/[0.18] bg-white/[0.03] px-3.5 py-1 text-[11.5px] font-medium tracking-tight text-[#E5E5E5]">
            {item.period}
          </span>
        </div>

        <a
          href={`#${targetId}`}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection(targetId);
          }}
          style={{
            background:
              'linear-gradient(135deg, rgba(26, 26, 26, 0.72) 0%, rgba(10, 10, 10, 0.85) 100%)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          className="group relative flex flex-col gap-4 rounded-[18px] border border-white/[0.14] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/35 sm:flex-row sm:items-center sm:gap-6 sm:p-6 lg:p-7"
        >
          {/* Left Icon Container */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] transition-colors duration-200 group-hover:border-white/30">
            {renderIcon()}
          </div>

          {/* Thin Vertical Separator */}
          <div
            aria-hidden="true"
            className="hidden h-14 w-[1px] shrink-0 bg-white/[0.12] sm:block"
          />

          {/* Text Content */}
          <div className="pr-6">
            <h3 className="text-[16px] font-bold tracking-tight text-white sm:text-[17px]">
              {item.title}
            </h3>
            <p className="mt-0.5 text-[13px] font-medium text-[#8E8E8E]">
              {item.organization}
            </p>
            <p className="mt-2.5 text-[13px] leading-[1.65] text-[#BDBDBD] sm:text-[13.5px]">
              {item.description}
            </p>
          </div>

          {/* Top-right Diagonal Arrow */}
          <ArrowUpRight
            size={15}
            className="absolute right-5 top-5 text-[#777777] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
          />
        </a>
      </div>
    </motion.div>
  );
};
