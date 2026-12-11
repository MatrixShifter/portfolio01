import React from 'react';

interface DotGridProps {
  className?: string;
  opacity?: number;
  spacing?: number;
  dotRadius?: number;
  color?: string;
  id?: string;
}

export const DotGrid: React.FC<DotGridProps> = ({
  className = '',
  opacity = 0.25,
  spacing = 24,
  dotRadius = 1.2,
  color = '#BACEE8',
  id = 'dot-grid-pattern',
}) => {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
      width="100%"
      height="100%"
    >
      <defs>
        <pattern
          id={id}
          width={spacing}
          height={spacing}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={spacing / 2} cy={spacing / 2} r={dotRadius} fill={color} />
        </pattern>
        <radialGradient id={`${id}-mask-grad`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="70%" stopColor="white" stopOpacity="0.45" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="100%" height="100%" fill={`url(#${id}-mask-grad)`} />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${id})`}
        mask={`url(#${id}-mask)`}
      />
    </svg>
  );
};
