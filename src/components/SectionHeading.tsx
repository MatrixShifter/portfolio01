import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
        / {eyebrow}
      </p>
      <h1 className="text-[34px] font-bold leading-[1.12] tracking-[-0.025em] text-white sm:text-[42px] lg:text-[46px]">
        {title}
      </h1>
    </motion.div>
  );
};
