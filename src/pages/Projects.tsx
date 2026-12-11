import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { ProjectCard } from '../components/ProjectCard';
import { EmptyState } from '../components/states/EmptyState';
import {
  PROJECT_FILTERS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects';
import { useCmsData } from '../contexts/CmsDataContext';

export const Projects: React.FC = () => {
  const { projects } = useCmsData();
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('All');

  const mappedProjects = useMemo<ProjectItem[]>(() => {
    return projects.map((p) => {
      const slugLower = p.slug.toLowerCase();
      let variant: ProjectItem['thumbnailVariant'] = 'crimpston';
      if (slugLower.includes('trip')) variant = 'triphubz';
      else if (slugLower.includes('rtr')) variant = 'rtr';
      else if (slugLower.includes('happiee')) variant = 'happiee';
      else if (slugLower.includes('lachi')) variant = 'lachimolala';

      return {
        id: p.id,
        title: p.title,
        subtitle: p.subtitle,
        description: p.short_description,
        category: p.category,
        tags: p.technologies ?? [],
        url: p.live_demo_url || p.github_url || p.case_study_url || '#projects',
        image: p.cover_image_url ?? undefined,
        thumbnailVariant: variant,
      };
    });
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return mappedProjects;
    return mappedProjects.filter((project) => project.category === activeFilter);
  }, [activeFilter, mappedProjects]);

  return (
    <section
      id="projects"
      className="relative min-h-[calc(100vh-70px)] scroll-mt-[96px] overflow-hidden border-t border-white/[0.06] bg-black py-16 sm:py-24"
    >
      <GeometricBackground variant="projects" />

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
              / PROJECTS
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-[36px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[44px] lg:text-[48px]">
              Things{' '}
              <span className="inline-block bg-white px-3 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                I&apos;ve Built.
              </span>
            </h2>

            <p className="max-w-[390px] border-l border-white/20 pl-4 text-[13.5px] leading-[1.65] text-[#9A9A9A] sm:text-[14px]">
              Selected products, experiments and solutions I&apos;ve built to
              solve real-world problems.
            </p>
          </div>
        </motion.div>

        {/* Horizontal Filter Navigation */}
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div
            role="tablist"
            aria-label="Project category filters"
            className="flex min-w-max items-center gap-2.5"
          >
            {PROJECT_FILTERS.map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filter)}
                  className={`relative rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                    isSelected
                      ? 'bg-white text-black'
                      : 'border border-white/[0.16] bg-transparent text-[#A3A3A3] hover:border-white/40 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 3-Column Project Grid */}
        <div className="mt-8">
          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState
              preset="projects"
              actionLabel="Show All Projects"
              onAction={() => setActiveFilter('All')}
            />
          )}
        </div>

        {/* Bottom View All Projects CTA */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setActiveFilter('All')}
            className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.18] bg-white/[0.03] px-5 py-2.5 text-[12.5px] font-medium text-[#E5E5E5] transition-all duration-200 hover:border-white/45 hover:bg-white/[0.08] hover:text-white"
          >
            <span>View All Projects</span>
            <ArrowUpRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>
    </section>
  );
};
