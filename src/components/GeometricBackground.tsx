import React from 'react';
import { DotGrid } from './geometry/DotGrid';

export type GeometricVariant =
  | 'hero'
  | 'about'
  | 'projects'
  | 'experience'
  | 'now'
  | 'contact';

interface GeometricBackgroundProps {
  variant: GeometricVariant;
}

const RADIAL_SOFT_MASK: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 58%, transparent 85%)',
  WebkitMaskImage:
    'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 58%, transparent 85%)',
};

export const GeometricBackground: React.FC<GeometricBackgroundProps> = ({
  variant,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* HERO: Subtle dot grid with soft radial fade */}
      {variant === 'hero' && (
        <div className="bg-pattern-dots absolute inset-0 opacity-75" style={RADIAL_SOFT_MASK} />
      )}

      {/* ABOUT: Fine line grid + subtle corner geometry */}
      {variant === 'about' && (
        <>
          <div
            className="bg-pattern-fine-grid absolute inset-0 opacity-90"
            style={RADIAL_SOFT_MASK}
          />
          <svg
            viewBox="0 0 120 120"
            className="absolute right-8 top-12 h-20 w-20 opacity-20"
            fill="none"
          >
            <path d="M 10 0 L 10 36 L 46 36" stroke="#FFFFFF" strokeWidth="0.8" />
            <circle cx="10" cy="36" r="2" fill="#FFFFFF" />
          </svg>
        </>
      )}

      {/* PROJECTS: Very light cross grid (keeps project cards dominant) */}
      {variant === 'projects' && (
        <svg
          width="100%"
          height="100%"
          className="absolute inset-0 opacity-[0.07]"
          style={RADIAL_SOFT_MASK}
        >
          <defs>
            <pattern
              id="projects-cross-grid"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 20 V 28 M 20 24 H 28"
                stroke="#FFFFFF"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#projects-cross-grid)" />
        </svg>
      )}

      {/* EXPERIENCE: Subtle vertical lines complementing the timeline */}
      {variant === 'experience' && (
        <>
          <div
            className="bg-pattern-vertical-lines absolute inset-0 opacity-90"
            style={RADIAL_SOFT_MASK}
          />
          <div className="absolute right-6 top-16 h-[180px] w-[220px] opacity-40">
            <DotGrid id="exp-dots-tr" opacity={0.14} spacing={24} />
          </div>
        </>
      )}

      {/* NOW: Diagonal lines + minimal geometric wireframe corner */}
      {variant === 'now' && (
        <>
          <div
            className="bg-pattern-diagonal-lines absolute inset-0 opacity-85"
            style={RADIAL_SOFT_MASK}
          />
          <svg
            viewBox="0 0 220 220"
            className="absolute right-6 top-16 hidden h-44 w-44 opacity-[0.09] md:block"
            fill="none"
          >
            <polygon
              points="110,16 198,66 198,154 110,204 22,154 22,66"
              stroke="#FFFFFF"
              strokeWidth="0.8"
            />
            <polygon
              points="110,48 168,82 168,138 110,172 52,138 52,82"
              stroke="#FFFFFF"
              strokeWidth="0.6"
            />
          </svg>
        </>
      )}

      {/* CONTACT: Subtle concentric circles + corner geometry */}
      {variant === 'contact' && (
        <>
          <div className="absolute right-6 top-16 h-[180px] w-[220px] opacity-45">
            <DotGrid id="contact-dots-tr" opacity={0.14} spacing={24} />
          </div>
          <svg
            viewBox="0 0 520 520"
            className="absolute -bottom-32 -left-28 h-[380px] w-[380px] opacity-[0.08]"
            fill="none"
          >
            <circle cx="260" cy="260" r="110" stroke="#FFFFFF" strokeWidth="0.8" />
            <circle cx="260" cy="260" r="175" stroke="#FFFFFF" strokeWidth="0.7" />
            <circle cx="260" cy="260" r="240" stroke="#FFFFFF" strokeWidth="0.6" />
          </svg>
        </>
      )}
    </div>
  );
};
