import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/projects';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
}

const ProjectThumbnail: React.FC<{ variant: ProjectItem['thumbnailVariant'] }> = ({
  variant,
}) => {
  if (variant === 'triphubz') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#232323] via-[#121212] to-[#080808] p-5">
        {/* Stylized monochrome mountain/route silhouette */}
        <svg
          viewBox="0 0 320 160"
          className="absolute inset-0 h-full w-full opacity-35"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 130 Q 80 85 160 110 T 320 90 L 320 160 L 0 160 Z"
            fill="rgba(255,255,255,0.08)"
          />
          <path
            d="M0 142 Q 110 105 210 128 T 320 115"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        </svg>
        <div className="relative z-10 text-center">
          <p className="text-[22px] font-bold tracking-tight text-white">
            TripHubz
          </p>
          <p className="mt-1 text-[10.5px] font-medium tracking-wide text-[#BDBDBD]">
            Smart Budget Travel Planner
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'rtr') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#101010] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-[11px] font-semibold tracking-tight text-white">
            RTR Management
          </span>
          <span className="h-1.5 w-8 rounded-full bg-white/20" />
        </div>
        <div className="my-auto grid grid-cols-3 gap-2 pt-2">
          <div className="col-span-1 space-y-1.5">
            <div className="h-2 w-full rounded bg-white/15" />
            <div className="h-2 w-4/5 rounded bg-white/10" />
            <div className="h-2 w-3/4 rounded bg-white/10" />
            <div className="h-2 w-full rounded bg-white/10" />
          </div>
          <div className="col-span-2 flex flex-col justify-end rounded border border-white/10 bg-white/[0.03] p-2">
            <svg viewBox="0 0 140 50" className="h-12 w-full" fill="none">
              <path
                d="M0 42 C 25 38, 40 20, 65 25 C 90 30, 110 10, 140 14 L 140 50 L 0 50 Z"
                fill="rgba(255,255,255,0.12)"
              />
              <path
                d="M0 42 C 25 38, 40 20, 65 25 C 90 30, 110 10, 140 14"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-between overflow-hidden bg-gradient-to-br from-[#181818] via-[#0d0d0d] to-[#050505] px-5 py-4">
      <div className="z-10 max-w-[58%]">
        <p className="text-[16px] font-bold tracking-tight text-white">
          Happiee-Cakez
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-[#999999]">
          Custom Bakery Storefront &amp; Order Flow
        </p>
        <div className="mt-2.5 inline-block rounded border border-white/20 px-2 py-0.5 text-[9px] text-white/80">
          Order Now
        </div>
      </div>
      {/* Minimal monochrome cake/tier geometric illustration */}
      <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none">
          <rect
            x="14"
            y="34"
            width="36"
            height="16"
            rx="3"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.4"
          />
          <rect
            x="20"
            y="22"
            width="24"
            height="12"
            rx="2.5"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.4"
          />
          <line
            x1="32"
            y1="14"
            x2="32"
            y2="22"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="1.4"
          />
          <circle cx="32" cy="12" r="2" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, index }) => {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className="group flex flex-col justify-between rounded-xl border border-white/[0.14] bg-[#080808] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/35 hover:bg-[#0C0C0C]"
    >
      <div>
        {/* Thumbnail */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-white/10 bg-black">
          <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
            <ProjectThumbnail variant={project.thumbnailVariant} />
          </div>

          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title}`}
            className="absolute right-2.5 top-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white backdrop-blur-sm transition-all duration-200 group-hover:border-white group-hover:bg-white group-hover:text-black"
          >
            <ArrowUpRight size={14} strokeWidth={2.2} />
          </a>
        </div>

        {/* Title + Arrow */}
        <div className="mt-4 flex items-center gap-1.5">
          <h2 className="text-[17px] font-semibold tracking-tight text-white">
            {project.title}
          </h2>
          <ArrowUpRight
            size={15}
            className="text-[#888888] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
          />
        </div>

        {/* Description */}
        <p className="mt-1.5 text-[13px] leading-[1.6] text-[#9A9A9A]">
          {project.description}
        </p>
      </div>

      {/* Technology Tags */}
      <div className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-white/[0.12] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#BDBDBD]"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.article>
  );
};
