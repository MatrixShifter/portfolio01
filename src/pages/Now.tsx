import React from 'react';
import { motion } from 'framer-motion';
import { Target, LayoutGrid, BarChart3 } from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { SectionHeading } from '../components/SectionHeading';

interface FocusColumn {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const FOCUS_COLUMNS: FocusColumn[] = [
  {
    number: '01',
    title: 'Product Building',
    description: 'Building and growing Crimpston and other real products.',
    icon: <Target size={22} strokeWidth={1.6} />,
  },
  {
    number: '02',
    title: 'AI / ML',
    description: 'Learning ML, LLMs and building practical AI applications.',
    icon: <LayoutGrid size={22} strokeWidth={1.6} />,
  },
  {
    number: '03',
    title: 'Placements & Growth',
    description:
      'Strengthening DSA, system design and preparing for IT placements.',
    icon: <BarChart3 size={22} strokeWidth={1.6} />,
  },
];

export const Now: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-black pt-[70px]">
      <GeometricBackground variant="now" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <SectionHeading eyebrow="NOW" title="What I'm Focused On." />

        <div className="mt-14 grid max-w-[860px] grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
          {FOCUS_COLUMNS.map((col, index) => (
            <motion.div
              key={col.number}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.1 + index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`flex flex-col justify-between ${
                index > 0
                  ? 'border-t border-white/[0.12] pt-8 md:border-t-0 md:border-l md:pl-8 md:pt-0'
                  : ''
              } ${index < FOCUS_COLUMNS.length - 1 ? 'md:pr-8' : ''}`}
            >
              <div>
                <div className="mb-5 flex items-center justify-between text-[#E5E5E5]">
                  <span>{col.icon}</span>
                  <span className="text-[11px] font-medium tracking-widest text-[#555555]">
                    {col.number}
                  </span>
                </div>

                <h2 className="text-[17px] font-semibold tracking-tight text-white">
                  {col.title}
                </h2>
                <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#9A9A9A]">
                  {col.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
