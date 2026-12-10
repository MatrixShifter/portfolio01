import React from 'react';
import { motion } from 'framer-motion';

interface WireframeCubeProps {
  size?: number;
  className?: string;
  nested?: boolean;
  duration?: number;
}

const CubeFaces: React.FC<{ size: number; borderClass: string }> = ({
  size,
  borderClass,
}) => {
  const half = size / 2;
  const faceStyle: React.CSSProperties = {
    position: 'absolute',
    width: size,
    height: size,
  };

  return (
    <>
      <div
        className={borderClass}
        style={{ ...faceStyle, transform: `translateZ(${half}px)` }}
      />
      <div
        className={borderClass}
        style={{ ...faceStyle, transform: `rotateY(180deg) translateZ(${half}px)` }}
      />
      <div
        className={borderClass}
        style={{ ...faceStyle, transform: `rotateY(90deg) translateZ(${half}px)` }}
      />
      <div
        className={borderClass}
        style={{ ...faceStyle, transform: `rotateY(-90deg) translateZ(${half}px)` }}
      />
      <div
        className={borderClass}
        style={{ ...faceStyle, transform: `rotateX(90deg) translateZ(${half}px)` }}
      />
      <div
        className={borderClass}
        style={{ ...faceStyle, transform: `rotateX(-90deg) translateZ(${half}px)` }}
      />
    </>
  );
};

export const WireframeCube: React.FC<WireframeCubeProps> = ({
  size = 120,
  className = '',
  nested = true,
  duration = 36,
}) => {
  const innerSize = Math.round(size * 0.54);
  const innerOffset = (size - innerSize) / 2;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ perspective: 900, width: size, height: size }}
    >
      <motion.div
        animate={{ rotateX: [18, 378], rotateY: [24, 384] }}
        transition={{ duration, repeat: Infinity, ease: 'linear' }}
        style={{
          width: size,
          height: size,
          position: 'relative',
          transformStyle: 'preserve-3d',
        }}
      >
        <CubeFaces
          size={size}
          borderClass="border border-white/25 bg-white/[0.015]"
        />

        {nested && (
          <motion.div
            animate={{ rotateX: [0, -360], rotateY: [0, 360] }}
            transition={{ duration: duration * 0.75, repeat: Infinity, ease: 'linear' }}
            style={{
              position: 'absolute',
              top: innerOffset,
              left: innerOffset,
              width: innerSize,
              height: innerSize,
              transformStyle: 'preserve-3d',
            }}
          >
            <CubeFaces
              size={innerSize}
              borderClass="border border-white/35 bg-white/[0.02]"
            />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
