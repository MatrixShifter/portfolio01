import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type RevealDirection =
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'fade';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealDirection;
  delay?: number;
  duration?: number;
  className?: string;
}

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

function getInitialOffset(variant: RevealDirection): { x: number; y: number } {
  switch (variant) {
    case 'fade-up':
      return { x: 0, y: 12 };
    case 'fade-down':
      return { x: 0, y: -12 };
    case 'fade-left':
      return { x: 14, y: 0 };
    case 'fade-right':
      return { x: -14, y: 0 };
    case 'fade':
    default:
      return { x: 0, y: 0 };
  }
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 0.42,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = getInitialOffset(variant);

  return (
    <motion.div
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration,
        delay,
        ease: EASE_PREMIUM,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
