import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Briefcase, Layers } from 'lucide-react';
import type { ProjectItem } from '../data/projects';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
}

const ProjectFallbackPreview: React.FC<{ project: ProjectItem }> = ({
  project,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1e1e1e] via-[#131313] to-[#0b0b0b] p-5 text-center">
    <p className="text-[20px] font-bold tracking-tight text-white">
      {project.title}
    </p>
    <p className="mt-1 text-[11.5px] font-medium text-[#BDBDBD]">
      {project.subtitle}
    </p>
  </div>
);

function getResponsiveProjectSrcSet(src?: string): string | undefined {
  if (!src) return undefined;
  if (
    src === '/assets/projects/crimpston.webp' ||
    src === '/assets/projects/happiee-cakez.webp' ||
    src === '/assets/projects/lachimolala.webp'
  ) {
    const base = src.replace(/\.webp$/, '');
    return `${base}-480w.webp 480w, ${src} 800w`;
  }
  return undefined;
}

export const ProjectCard: React.FC<ProjectCardProps> = React.memo(({ project, index }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const showImage = Boolean(project.image && !imgError);
  const srcSet = showImage ? getResponsiveProjectSrcSet(project.image) : undefined;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.05, 0.15), ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col justify-between rounded-2xl border border-white/[0.12] bg-[#0e0e0e] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-[#121212]"
    >
      <div>
        {/* 16:10 Project Preview */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.1] bg-[#141414]">
          {showImage ? (
            <>
              {!imgLoaded && (
                <div
                  aria-hidden="true"
                  className="skeleton-shimmer absolute inset-0 bg-[#141414]"
                />
              )}
              <img
                src={project.image}
                srcSet={srcSet}
                sizes={srcSet ? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw' : undefined}
                alt={`${project.title} preview`}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
                className={`h-full w-full object-cover object-center transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.04] ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          ) : (
            <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
              <ProjectFallbackPreview project={project} />
            </div>
          )}

          {/* Subtle gradient vignette for badge/icon contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25"
          />

          {/* Top-left category badge */}
          <span
            style={{
              background: 'rgba(15, 15, 15, 0.72)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
            className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-[10.5px] font-medium text-[#E5E5E5]"
          >
            {project.category === 'Products' ? (
              <Layers size={11} strokeWidth={1.8} />
            ) : (
              <Briefcase size={11} strokeWidth={1.8} />
            )}
            <span>{project.category}</span>
          </span>

          {/* Top-right external link icon */}
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title}`}
            style={{
              background: 'rgba(15, 15, 15, 0.72)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
            className="absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-white transition-all duration-200 hover:border-white hover:bg-white hover:text-black"
          >
            <ArrowUpRight size={14} strokeWidth={2} />
          </a>
        </div>

        {/* Title */}
        <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-white">
          {project.title}
        </h3>

        {/* Description */}
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.6] text-[#9A9A9A]">
          {project.description}
        </p>
      </div>

      {/* Bottom Row: Tech Stack Tags + Action Arrow */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#BDBDBD]"
            >
              {tag}
            </span>
          ))}
        </div>

        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${project.title} details`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-black transition-all duration-200 hover:bg-[#E5E5E5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          <ArrowUpRight size={15} strokeWidth={2.2} />
        </a>
      </div>
    </motion.article>
  );
});
