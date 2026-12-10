import React from 'react';

interface PerspectiveGridProps {
  className?: string;
}

export const PerspectiveGrid: React.FC<PerspectiveGridProps> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      style={{ perspective: 700 }}
    >
      <div
        className="h-full w-full"
        style={{
          transform: 'rotateX(62deg) rotateZ(-12deg) scale(1.35)',
          transformOrigin: 'center bottom',
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage:
            'radial-gradient(ellipse at 65% 75%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 55%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse at 65% 75%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 55%, transparent 82%)',
        }}
      />
    </div>
  );
};
