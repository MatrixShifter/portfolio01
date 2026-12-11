import React from 'react';

export type GeometricVariant = 'about' | 'experience' | 'contact';

interface GeometricBackgroundProps {
  variant: GeometricVariant;
}

const RADIAL_SOFT_MASK: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.68) 66%, transparent 95%)',
  WebkitMaskImage:
    'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.68) 66%, transparent 95%)',
};

const SLATE_BLUE = '#94A3B8';
const ELECTRIC_BLUE = '#3B82F6';
const SOFT_ELECTRIC_BLUE = '#60A5FA';

export const GeometricBackground: React.FC<GeometricBackgroundProps> = React.memo(({
  variant,
}) => {
  return (
    <div
      aria-hidden="true"
      className="bg-mask-section-fade pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* ABOUT: Visible dot grid + subtle navy ambient depth */}
      {variant === 'about' && (
        <>
          <div className="bg-ambient-navy animate-ambient-breathe absolute -right-[10%] top-[8%] h-[72%] w-[62%] rounded-full opacity-60" />
          <div className="absolute inset-0" style={RADIAL_SOFT_MASK}>
            <div className="bg-pattern-dots absolute inset-0 opacity-100" />
          </div>
          <svg
            viewBox="0 0 140 140"
            className="animate-float-slow absolute right-4 top-8 h-20 w-20 opacity-25 sm:right-8 sm:top-12 sm:h-24 sm:w-24"
            fill="none"
          >
            <path d="M 18 8 L 18 50 L 60 50" stroke={SLATE_BLUE} strokeWidth="0.9" />
            <path
              d="M 30 8 L 30 38 L 60 38"
              stroke={ELECTRIC_BLUE}
              strokeWidth="0.75"
              opacity="0.45"
            />
            <circle cx="18" cy="50" r="2.2" fill={SLATE_BLUE} />
            <circle cx="30" cy="38" r="1.8" fill={SOFT_ELECTRIC_BLUE} />
          </svg>
        </>
      )}

      {/* EXPERIENCE: Fine line grid + subtle electric-blue ambient glow */}
      {variant === 'experience' && (
        <>
          <div className="bg-ambient-electric animate-ambient-breathe absolute left-[8%] top-[12%] h-[66%] w-[54%] rounded-full opacity-75" />
          <div className="absolute inset-0" style={RADIAL_SOFT_MASK}>
            <div className="bg-pattern-fine-grid absolute inset-0 opacity-100" />
          </div>
          <svg
            viewBox="0 0 100 100"
            className="absolute left-6 top-10 hidden h-14 w-14 opacity-30 lg:block"
            fill="none"
          >
            <path d="M 8 30 V 8 H 30" stroke={SLATE_BLUE} strokeWidth="0.9" />
            <circle cx="8" cy="8" r="1.8" fill={ELECTRIC_BLUE} />
          </svg>
        </>
      )}

      {/* CONTACT: Subtle diagonal pattern + navy ambient depth */}
      {variant === 'contact' && (
        <>
          <div className="bg-ambient-navy absolute -left-[12%] bottom-[4%] h-[68%] w-[58%] rounded-full opacity-75" />
          <div className="absolute inset-0" style={RADIAL_SOFT_MASK}>
            <div className="bg-pattern-diagonal-lines absolute inset-0 opacity-100" />
          </div>
          <svg
            viewBox="0 0 520 520"
            className="animate-spin-very-slow absolute -bottom-28 -left-24 h-[300px] w-[300px] opacity-[0.12] sm:-bottom-32 sm:-left-28 sm:h-[400px] sm:w-[400px]"
            fill="none"
          >
            <circle cx="260" cy="260" r="105" stroke={SLATE_BLUE} strokeWidth="0.95" />
            <circle
              cx="260"
              cy="260"
              r="170"
              stroke={ELECTRIC_BLUE}
              strokeWidth="0.8"
              strokeDasharray="6 10"
              opacity="0.7"
            />
            <circle cx="260" cy="260" r="238" stroke={SLATE_BLUE} strokeWidth="0.75" />
            <circle cx="260" cy="90" r="2.4" fill={SOFT_ELECTRIC_BLUE} />
          </svg>
        </>
      )}
    </div>
  );
});
