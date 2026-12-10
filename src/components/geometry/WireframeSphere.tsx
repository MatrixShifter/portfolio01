import React from 'react';
import { motion } from 'framer-motion';

interface WireframeSphereProps {
  className?: string;
}

export const WireframeSphere: React.FC<WireframeSphereProps> = ({
  className = '',
}) => {
  const latitudes = [0.35, 0.65, 0.88];
  const longitudes = [0.22, 0.52, 0.78];

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 320 320"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      animate={{ rotate: 360 }}
      transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
    >
      <g transform="translate(160, 160)">
        {/* Outer sphere contour */}
        <circle
          r="128"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />

        {/* Equator */}
        <ellipse
          rx="128"
          ry="34"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />

        {/* Latitudes */}
        {latitudes.map((factor, idx) => {
          const yOffset = 128 * (1 - factor * 0.85);
          const rx = Math.sqrt(Math.max(0, 128 * 128 - yOffset * yOffset));
          const ry = rx * 0.26;
          return (
            <React.Fragment key={`lat-${idx}`}>
              <ellipse
                cy={-yOffset}
                rx={rx}
                ry={ry}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="0.9"
              />
              <ellipse
                cy={yOffset}
                rx={rx}
                ry={ry}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="0.9"
              />
            </React.Fragment>
          );
        })}

        {/* Longitudes */}
        {longitudes.map((factor, idx) => (
          <ellipse
            key={`lon-${idx}`}
            rx={128 * factor}
            ry="128"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.9"
          />
        ))}

        {/* Axis line */}
        <line
          x1="0"
          y1="-142"
          x2="0"
          y2="142"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="0.8"
          strokeDasharray="3 4"
        />
      </g>
    </motion.svg>
  );
};
