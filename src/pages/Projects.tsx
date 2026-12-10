import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectCard } from '../components/ProjectCard';
import {
  PROJECTS,
  PROJECT_FILTERS,
  type ProjectCategory,
} from '../data/projects';

export const Projects: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('All');

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PROJECTS;
    return PROJECTS.filter((project) => project.category === activeFilter);
  }, [activeFilter]);

  return (
    <section className="relative min-h-screen overflow-hidden bg-black pt-[70px]">
      <GeometricBackground variant="projects" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <SectionHeading eyebrow="PROJECTS" title="Things I've Built." />

        {/* Filters & View All Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-7 flex flex-wrap items-center justify-between gap-4"
        >
          <div
            role="tablist"
            aria-label="Project category filters"
            className="flex flex-wrap items-center gap-2.5"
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
                  className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all duration-200 ${
                    isSelected
                      ? 'bg-white text-black'
                      : 'border border-white/15 bg-black/60 text-[#BDBDBD] hover:border-white/40 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveFilter('All')}
            className="group inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#BDBDBD] transition-colors hover:text-white"
          >
            <span>View All Projects</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
        </motion.div>

        {/* Project Grid */}
        <div className="mt-9">
          <AnimatePresence mode="wait">
            {filteredProjects.length > 0 ? (
              <motion.div
                key={activeFilter}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {filteredProjects.map((project, index) => (
                  <ProjectCard key={project.id} project={project} index={index} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/15 bg-[#080808] p-8 sm:flex-row sm:items-center"
              >
                <div>
                  <h2 className="text-[16px] font-semibold text-white">
                    No {activeFilter.toLowerCase()} entries listed yet.
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#8A8A8A]">
                    View all featured products and client builds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveFilter('All')}
                  className="rounded-md bg-white px-4 py-2 text-[12.5px] font-semibold text-black transition-colors hover:bg-[#E5E5E5]"
                >
                  Show All Projects
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
