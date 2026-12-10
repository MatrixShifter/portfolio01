import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Layers, TrendingUp, BrainCircuit } from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { SectionHeading } from '../components/SectionHeading';

interface Capability {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const CAPABILITIES: Capability[] = [
  {
    title: 'Full-Stack Development',
    description: 'React, Node.js, Python.',
    icon: <Code2 size={20} strokeWidth={1.6} />,
  },
  {
    title: 'Product Building',
    description: 'Ideation → Development → Launch.',
    icon: <Layers size={20} strokeWidth={1.6} />,
  },
  {
    title: 'Business & Growth',
    description: 'Marketing, Sales, Positioning.',
    icon: <TrendingUp size={20} strokeWidth={1.6} />,
  },
  {
    title: 'Continuous Learning',
    description: 'AI/ML, Systems, Product, Psychology.',
    icon: <BrainCircuit size={20} strokeWidth={1.6} />,
  },
];

export const About: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-black pt-[70px]">
      <GeometricBackground variant="about" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="max-w-[680px]">
          <SectionHeading eyebrow="ABOUT ME" title="A bit about me." />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-[580px] text-[15.5px] leading-[1.72] text-[#BDBDBD] sm:text-[16.5px]"
          >
            I&apos;m Vinoth V, a Computer Science Engineering student, developer
            and entrepreneur. I enjoy building products, solving real-world
            problems and exploring the intersection of technology, business and
            human behavior.
          </motion.p>

          {/* 4 Capability Blocks in 2-Column Layout */}
          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
            {CAPABILITIES.map((cap, index) => (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: 0.18 + index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex items-start gap-4"
              >
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-[#E5E5E5] transition-colors duration-200 group-hover:border-white/40 group-hover:text-white">
                  {cap.icon}
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold tracking-tight text-white">
                    {cap.title}
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#8A8A8A]">
                    {cap.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
