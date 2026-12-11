import React from 'react';
import { motion } from 'framer-motion';
import { GeometricBackground } from '../components/GeometricBackground';
import { TimelineItem } from '../components/TimelineItem';
import type { ExperienceItem } from '../data/experience';
import { useCmsData } from '../contexts/CmsDataContext';

export const Experience: React.FC = () => {
  const { experiences } = useCmsData();

  const items: ExperienceItem[] = experiences.map((exp) => ({
    id: exp.id,
    period: exp.period_label,
    title: exp.role_title,
    organization: exp.organization,
    description: exp.description,
    iconType: exp.icon_type,
    link: exp.external_link ?? undefined,
  }));
  return (
    <section
      id="experience"
      className="relative flex min-h-[calc(100vh-70px)] scroll-mt-[96px] items-center overflow-hidden border-t border-white/[0.06] bg-black py-16 sm:py-24"
    >
      <GeometricBackground variant="experience" />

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
              EXPERIENCE
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-[36px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[44px] lg:text-[48px]">
              My{' '}
              <span className="inline-block bg-white px-3 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                Journey
              </span>{' '}
              So Far.
            </h2>

            <p className="max-w-[390px] border-l border-white/20 pl-4 text-[13.5px] leading-[1.65] text-[#9A9A9A] sm:text-[14px]">
              Every project, challenge and experience has shaped the way I build
              products today.
            </p>
          </div>
        </motion.div>

        {/* Timeline Stack */}
        <div className="relative mt-12 space-y-6">
          {/* Continuous Vertical Timeline Line */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{ originY: 0 }}
            className="absolute bottom-6 left-[11.5px] top-6 w-[1px] bg-gradient-to-b from-white/30 via-white/20 to-transparent md:left-[183.5px]"
          />

          {items.map((item, index) => (
            <TimelineItem key={item.id} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};
