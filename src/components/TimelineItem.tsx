import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Code2, GraduationCap } from 'lucide-react';
import type { ExperienceItem } from '../data/experience';

interface TimelineItemProps {
  item: ExperienceItem;
  index: number;
  isLast: boolean;
}

export const TimelineItem: React.FC<TimelineItemProps> = ({
  item,
  index,
  isLast,
}) => {
  const renderIcon = () => {
    if (item.iconType === 'crimpston') {
      return (
        <span className="text-[15px] font-extrabold tracking-tight text-white">
          C
        </span>
      );
    }
    if (item.iconType === 'code') {
      return <Code2 size={17} strokeWidth={1.8} className="text-white" />;
    }
    return <GraduationCap size={17} strokeWidth={1.8} className="text-white" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 + index * 0.12 }}
      className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8"
    >
      {/* Left Timeline Node & Line */}
      <div className="flex items-center gap-4 sm:w-[170px] sm:shrink-0">
        <div className="relative flex flex-col items-center">
          {/* Vertical connector line */}
          {!isLast && (
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-4 left-1/2 h-[108px] w-[1px] -translate-x-1/2 bg-white/20"
            />
          )}
          <span className="relative z-10 flex h-3 w-3 items-center justify-center rounded-full bg-white ring-4 ring-white/10" />
        </div>
        <span className="text-[12.5px] font-medium tracking-tight text-[#BDBDBD]">
          {item.period}
        </span>
      </div>

      {/* Right Information Card */}
      <Link
        to={item.link || '/projects'}
        className="group flex flex-1 items-center justify-between gap-4 rounded-xl border border-white/[0.15] bg-[#080808] px-5 py-4 transition-all duration-200 hover:border-white/40 hover:bg-[#0E0E0E]"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04]">
            {renderIcon()}
          </div>
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-white sm:text-[16px]">
              {item.title}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#9A9A9A]">
              {item.description}
            </p>
          </div>
        </div>

        <ArrowUpRight
          size={17}
          className="shrink-0 text-[#777777] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
        />
      </Link>
    </motion.div>
  );
};
