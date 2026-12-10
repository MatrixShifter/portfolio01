import React from 'react';
import { motion } from 'framer-motion';
import { Tesseract4D } from './geometry/Tesseract4D';
import { DotGrid } from './geometry/DotGrid';
import { WireframeCube } from './geometry/WireframeCube';
import { WireframeSphere } from './geometry/WireframeSphere';
import { PerspectiveGrid } from './geometry/PerspectiveGrid';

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

export const GeometricBackground: React.FC<GeometricBackgroundProps> = ({
  variant,
}) => {
  if (variant === 'now') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Subtle dot-grid background */}
        <DotGrid
          id="now-dots"
          opacity={0.14}
          spacing={28}
          className="absolute inset-0"
        />

        {/* Fine mathematical grid lines on the right */}
        <div
          className="absolute right-0 top-[70px] hidden h-[420px] w-[420px] opacity-25 md:block"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage:
              'radial-gradient(circle at 65% 45%, white 0%, transparent 70%)',
            WebkitMaskImage:
              'radial-gradient(circle at 65% 45%, white 0%, transparent 70%)',
          }}
        />

        {/* Subtle bottom-left diagonal shard */}
        <div
          className="absolute -bottom-24 -left-20 h-72 w-72 border border-white/[0.08] bg-gradient-to-tr from-white/[0.04] to-transparent"
          style={{ clipPath: 'polygon(0 15%, 100% 60%, 35% 100%, 0 100%)' }}
        />

        {/* Wireframe Sphere in unused upper-right space */}
        <div className="absolute right-6 top-20 hidden h-[220px] w-[220px] opacity-55 lg:right-16 lg:top-24 lg:block lg:h-[260px] lg:w-[260px]">
          <WireframeSphere className="h-full w-full" />
        </div>

        {/* Large concentric circular geometric structure on the right */}
        <motion.svg
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          viewBox="0 0 700 700"
          className="absolute -right-28 bottom-[-180px] h-[460px] w-[460px] sm:-right-20 sm:bottom-[-160px] sm:h-[620px] sm:w-[620px] lg:right-[-60px] lg:bottom-[-140px] lg:h-[720px] lg:w-[720px]"
          fill="none"
        >
          <defs>
            <radialGradient id="nowCircleGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="65%" stopColor="rgba(255,255,255,0.02)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
            <linearGradient id="arcStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.03)" />
            </linearGradient>
          </defs>

          <circle cx="380" cy="380" r="310" fill="url(#nowCircleGrad)" />

          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '380px', originY: '380px' }}
          >
            <circle
              cx="380"
              cy="380"
              r="300"
              stroke="url(#arcStroke)"
              strokeWidth="1"
            />
            <circle
              cx="380"
              cy="380"
              r="225"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <circle
              cx="380"
              cy="380"
              r="150"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <circle
              cx="380"
              cy="380"
              r="85"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            {/* Orbital dot */}
            <circle cx="168" cy="168" r="4.5" fill="#FFFFFF" />
            <circle
              cx="168"
              cy="168"
              r="10"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
            />
          </motion.g>
        </motion.svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Ambient radial vignette for depth without color */}
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === 'hero'
              ? 'radial-gradient(circle at 72% 48%, rgba(255,255,255,0.055) 0%, rgba(0,0,0,0) 58%)'
              : 'radial-gradient(circle at 82% 50%, rgba(255,255,255,0.035) 0%, rgba(0,0,0,0) 55%)',
        }}
      />

      {/* Page-specific Dot Grids */}
      {variant === 'hero' && (
        <div className="absolute right-0 top-[70px] h-[520px] w-[520px] opacity-90 lg:right-12 lg:top-24 lg:h-[580px] lg:w-[580px]">
          <DotGrid id="hero-dots" opacity={0.22} spacing={22} />
        </div>
      )}

      {variant === 'about' && (
        <div className="absolute right-0 top-20 h-[440px] w-[440px] opacity-80">
          <DotGrid id="about-dots" opacity={0.18} spacing={24} />
        </div>
      )}

      {variant === 'projects' && (
        <DotGrid
          id="projects-dots"
          opacity={0.08}
          spacing={30}
          className="absolute inset-0"
        />
      )}

      {variant === 'experience' && (
        <div className="absolute bottom-0 right-0 h-[360px] w-[620px] opacity-85">
          <PerspectiveGrid className="h-full w-full" />
        </div>
      )}

      {variant === 'contact' && (
        <div className="absolute bottom-0 right-0 h-[380px] w-[420px] opacity-80">
          <DotGrid id="contact-dots" opacity={0.16} spacing={24} />
        </div>
      )}

      {/* Hero Signature 4D Tesseract */}
      {variant === 'hero' && (
        <div className="absolute right-[-60px] top-1/2 hidden -translate-y-1/2 sm:block md:right-6 lg:right-20 xl:right-28">
          <Tesseract4D
            size={400}
            className="h-[300px] w-[300px] opacity-85 md:h-[360px] md:w-[360px] lg:h-[420px] lg:w-[420px]"
          />
        </div>
      )}

      {/* About: Subtle Wireframe Cube */}
      {variant === 'about' && (
        <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 md:block lg:right-24">
          <WireframeCube size={130} duration={42} nested />
        </div>
      )}

      {/* Experience: Subtle Wireframe Cube in unused top-right corner */}
      {variant === 'experience' && (
        <div className="absolute right-12 top-28 hidden opacity-70 lg:block">
          <WireframeCube size={96} duration={48} nested={false} />
        </div>
      )}

      {/* Contact: Angular 3D Wireframe Cube in unused bottom-right space */}
      {variant === 'contact' && (
        <div className="absolute bottom-14 right-10 hidden opacity-70 lg:block">
          <WireframeCube size={108} duration={44} nested />
        </div>
      )}

      {/* Architectural Glass Polygons SVG */}
      <motion.svg
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient id="glassPaneA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
          </linearGradient>
          <linearGradient id="glassPaneB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.09)" />
            <stop offset="60%" stopColor="rgba(255,255,255,0.015)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
          </linearGradient>
          <linearGradient id="edgeHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
          </linearGradient>
        </defs>

        {variant === 'hero' && (
          <g className="opacity-75 md:opacity-95">
            {/* Large background tilted plane */}
            <motion.polygon
              points="760,180 1240,60 1340,740 820,860"
              fill="url(#glassPaneB)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Primary overlapping diagonal shard */}
            <motion.polygon
              points="890,260 1290,420 1210,820 830,680"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Crisp foreground architectural prism */}
            <polygon
              points="780,350 1110,230 1110,730 780,610"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
            />
            {/* Specular highlight lines */}
            <line
              x1="780"
              y1="350"
              x2="1110"
              y2="230"
              stroke="url(#edgeHighlight)"
              strokeWidth="1.5"
            />
            <line
              x1="890"
              y1="260"
              x2="830"
              y2="680"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="1"
            />
            {/* Bottom-left subtle architectural triangle */}
            <polygon
              points="0,640 280,900 0,900"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            {/* Crosshair accents */}
            <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.2">
              <line x1="705" y1="220" x2="721" y2="220" />
              <line x1="713" y1="212" x2="713" y2="228" />
              <line x1="1265" y1="535" x2="1279" y2="535" />
              <line x1="1272" y1="528" x2="1272" y2="542" />
            </g>
          </g>
        )}

        {variant === 'about' && (
          <g className="opacity-70 md:opacity-100">
            <motion.polygon
              points="940,180 1320,300 1240,760 880,620"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            />
            <polygon
              points="830,360 1160,240 1220,690 870,820"
              fill="url(#glassPaneB)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            {/* Thin geometric connecting lines */}
            <line
              x1="940"
              y1="180"
              x2="1320"
              y2="300"
              stroke="url(#edgeHighlight)"
              strokeWidth="1.2"
            />
            <line
              x1="830"
              y1="360"
              x2="1320"
              y2="300"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.9"
              strokeDasharray="4 5"
            />
            <circle cx="940" cy="180" r="2.5" fill="rgba(255,255,255,0.45)" />
            <circle cx="830" cy="360" r="2" fill="rgba(255,255,255,0.35)" />
            <g stroke="rgba(255,255,255,0.4)" strokeWidth="1.2">
              <line x1="1305" y1="455" x2="1319" y2="455" />
              <line x1="1312" y1="448" x2="1312" y2="462" />
            </g>
          </g>
        )}

        {variant === 'projects' && (
          <g className="opacity-55 md:opacity-80">
            {/* Minimal corner decorations only — zero interference with cards */}
            <polygon
              points="0,560 220,900 0,900"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <polygon
              points="1180,0 1440,0 1440,360 1090,180"
              fill="url(#glassPaneB)"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
            {/* Minimal wireframe corner brackets */}
            <path
              d="M 48 840 L 48 860 L 68 860"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
            <path
              d="M 1392 120 L 1392 100 L 1372 100"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
          </g>
        )}

        {variant === 'experience' && (
          <g className="opacity-65 md:opacity-95">
            <motion.polygon
              points="1020,160 1420,80 1440,760 1080,680"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <polygon
              points="960,440 1320,310 1390,820 1010,900"
              fill="url(#glassPaneB)"
              stroke="rgba(255,255,255,0.11)"
              strokeWidth="1"
            />
            {/* Small geometric nodes & connecting lines */}
            <line
              x1="1020"
              y1="160"
              x2="960"
              y2="440"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <circle cx="1020" cy="160" r="3" fill="rgba(255,255,255,0.5)" />
            <circle cx="960" cy="440" r="2.5" fill="rgba(255,255,255,0.4)" />
            <polygon
              points="0,680 190,900 0,900"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
          </g>
        )}

        {variant === 'contact' && (
          <g className="opacity-70 md:opacity-95">
            <motion.polygon
              points="880,460 1360,290 1440,860 940,900"
              fill="url(#glassPaneA)"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
            <polygon
              points="0,620 260,900 0,900"
              fill="url(#glassPaneB)"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
            {/* Subtle wireframe polygon */}
            <polygon
              points="1080,140 1240,190 1190,330 1030,270"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <line
              x1="880"
              y1="460"
              x2="1360"
              y2="290"
              stroke="url(#edgeHighlight)"
              strokeWidth="1.2"
            />
          </g>
        )}
      </motion.svg>
    </div>
  );
};
