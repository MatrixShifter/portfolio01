import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface SplashScreenProps {
  visible: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ visible }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading portfolio"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black px-6 text-center"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
            className="flex flex-col items-center"
          >
            <span className="text-[42px] font-extrabold tracking-tighter text-white">
              V.
            </span>
            <p className="mt-2 text-[14px] font-semibold tracking-[0.26em] text-white">
              VINOTH V.
            </p>
            <p className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#777777]">
              DEVELOPER / PRODUCT BUILDER
            </p>

            {/* Minimal progress indicator */}
            <div className="mt-7 h-[1.5px] w-36 overflow-hidden rounded-full bg-white/10">
              {prefersReducedMotion ? (
                <div className="h-full w-full bg-white/70" />
              ) : (
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="h-full w-1/2 bg-white/80"
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
