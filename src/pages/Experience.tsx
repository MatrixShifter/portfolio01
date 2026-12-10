import React from 'react';
import { GeometricBackground } from '../components/GeometricBackground';
import { SectionHeading } from '../components/SectionHeading';
import { TimelineItem } from '../components/TimelineItem';
import { EXPERIENCE_ITEMS } from '../data/experience';

export const Experience: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-black pt-[70px]">
      <GeometricBackground variant="experience" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <SectionHeading eyebrow="EXPERIENCE" title="My Journey So Far." />

        <div className="mt-12 max-w-[820px] space-y-6">
          {EXPERIENCE_ITEMS.map((item, index) => (
            <TimelineItem
              key={item.id}
              item={item}
              index={index}
              isLast={index === EXPERIENCE_ITEMS.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
