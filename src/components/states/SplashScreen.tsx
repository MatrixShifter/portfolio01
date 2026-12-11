import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface SplashScreenProps {
  visible: boolean;
  onComplete: () => void;
}

const LINE_ONE = Array.from("VINOTH'S");
const LINE_TWO = Array.from('PORTFOLIO');
const RISE_EASE = [0.22, 1, 0.36, 1] as const;
const EXIT_EASE = [0.76, 0, 0.24, 1] as const;

// Timing constants:
// 300ms initial black -> 800ms VINOTH'S rise (0.3s..1.1s) -> 700ms PORTFOLIO rise overlapping (0.72s..1.42s)
// -> 600ms hold (2020ms) -> 1450ms upward splash-to-hero transition
const INITIAL_BLACK_S = 0.3;
const LINE1_STAGGER_S = 0.032;
const LINE1_CHAR_DURATION_S = 0.576;
const LINE2_DELAY_S = 0.72;
const LINE2_STAGGER_S = 0.028;
const LINE2_CHAR_DURATION_S = 0.476;
const HOLD_END_MS = 2020;
const EXIT_DURATION_S = 1.45;
const REDUCED_HOLD_MS = 700;

export const SplashScreen: React.FC<SplashScreenProps> = ({
  visible,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;

    const holdMs = prefersReducedMotion ? REDUCED_HOLD_MS : HOLD_END_MS;
    const timer = window.setTimeout(() => {
      onComplete();
    }, holdMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [visible, prefersReducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Vinoth's Portfolio intro"
          initial={{ y: 0, opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { y: '-100%' }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : EXIT_DURATION_S,
            ease: EXIT_EASE,
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#000000] px-4 sm:px-8 select-none will-change-transform"
        >
          <motion.div
            initial={{ y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { y: -28 }}
            transition={{
              duration: prefersReducedMotion ? 0.25 : EXIT_DURATION_S,
              ease: EXIT_EASE,
            }}
            className="flex max-w-full flex-col items-center justify-center gap-2 text-center sm:gap-3 will-change-transform"
          >
            <h1
              aria-label="VINOTH'S PORTFOLIO"
              className="flex max-w-full flex-col items-center justify-center gap-2 sm:gap-3"
            >
              {/* Line 1: VINOTH'S */}
              <span className="inline-flex items-center justify-center overflow-hidden py-1 pl-[0.06em] text-[clamp(2.625rem,8.2vw,7.75rem)] font-bold uppercase leading-[0.95] tracking-[0.06em] text-[#FFFFFF] whitespace-nowrap sm:pl-[0.09em] sm:tracking-[0.09em]">
                {LINE_ONE.map((char, idx) =>
                  prefersReducedMotion ? (
                    <span key={`l1-${idx}`} className="inline-block">
                      {char}
                    </span>
                  ) : (
                    <motion.span
                      key={`l1-${idx}`}
                      initial={{ opacity: 0, y: 26 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: INITIAL_BLACK_S + idx * LINE1_STAGGER_S,
                        duration: LINE1_CHAR_DURATION_S,
                        ease: RISE_EASE,
                      }}
                      className="inline-block will-change-transform"
                    >
                      {char}
                    </motion.span>
                  ),
                )}
              </span>

              {/* Line 2: PORTFOLIO */}
              <span className="inline-flex items-center justify-center overflow-hidden py-1 pl-[0.06em] text-[clamp(2.625rem,8.2vw,7.75rem)] font-bold uppercase leading-[0.95] tracking-[0.06em] text-[#FFFFFF] whitespace-nowrap sm:pl-[0.09em] sm:tracking-[0.09em]">
                {LINE_TWO.map((char, idx) =>
                  prefersReducedMotion ? (
                    <span key={`l2-${idx}`} className="inline-block">
                      {char}
                    </span>
                  ) : (
                    <motion.span
                      key={`l2-${idx}`}
                      initial={{ opacity: 0, y: 26 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: LINE2_DELAY_S + idx * LINE2_STAGGER_S,
                        duration: LINE2_CHAR_DURATION_S,
                        ease: RISE_EASE,
                      }}
                      className="inline-block will-change-transform"
                    >
                      {char}
                    </motion.span>
                  ),
                )}
              </span>
            </h1>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
