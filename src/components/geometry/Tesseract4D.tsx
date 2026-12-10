import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Tesseract4DProps {
  className?: string;
  size?: number;
}

interface Vec4 {
  x: number;
  y: number;
  z: number;
  w: number;
}

// 16 vertices of a 4D hypercube: (±1, ±1, ±1, ±1)
const VERTICES: Vec4[] = Array.from({ length: 16 }, (_, i) => ({
  x: i & 1 ? 1 : -1,
  y: i & 2 ? 1 : -1,
  z: i & 4 ? 1 : -1,
  w: i & 8 ? 1 : -1,
}));

// 32 edges: pairs differing by exactly 1 bit
const EDGES: [number, number][] = [];
for (let i = 0; i < 16; i++) {
  for (let bit = 0; bit < 4; bit++) {
    const j = i ^ (1 << bit);
    if (i < j) {
      EDGES.push([i, j]);
    }
  }
}

export const Tesseract4D: React.FC<Tesseract4DProps> = ({
  className = '',
  size = 380,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const linesRef = useRef<(SVGLineElement | null)[]>([]);
  const dotsRef = useRef<(SVGCircleElement | null)[]>([]);
  const pointerRef = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 });

  useEffect(() => {
    const isDesktop =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDesktop || prefersReducedMotion) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerRef.current.targetX = nx * 0.22;
      pointerRef.current.targetY = ny * 0.22;
    };

    if (isDesktop && !prefersReducedMotion) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    let frameId = 0;
    let angleXW = 0.45;
    let angleYW = 0.25;
    let angleXZ = 0.55;
    let angleYZ = 0.3;

    const projectAndDraw = () => {
      const p = pointerRef.current;
      p.currentX += (p.targetX - p.currentX) * 0.04;
      p.currentY += (p.targetY - p.currentY) * 0.04;

      const axw = angleXW;
      const ayw = angleYW;
      const axz = angleXZ + p.currentX;
      const ayz = angleYZ + p.currentY;

      const cosXW = Math.cos(axw);
      const sinXW = Math.sin(axw);
      const cosYW = Math.cos(ayw);
      const sinYW = Math.sin(ayw);
      const cosXZ = Math.cos(axz);
      const sinXZ = Math.sin(axz);
      const cosYZ = Math.cos(ayz);
      const sinYZ = Math.sin(ayz);

      const center = size / 2;
      const scale = size * 0.34;

      const projected = VERTICES.map((v) => {
        // 4D rotation in XW plane
        const x1 = v.x * cosXW - v.w * sinXW;
        const w1 = v.x * sinXW + v.w * cosXW;

        // 4D rotation in YW plane
        const y1 = v.y * cosYW - w1 * sinYW;
        const w2 = v.y * sinYW + w1 * cosYW;

        // 4D -> 3D perspective projection
        const dist4D = 3.1;
        const factor4D = 1 / (dist4D - w2);
        const x3 = x1 * factor4D;
        const y3 = y1 * factor4D;
        const z3 = v.z * factor4D;

        // 3D rotation in XZ plane
        const x4 = x3 * cosXZ - z3 * sinXZ;
        const z4 = x3 * sinXZ + z3 * cosXZ;

        // 3D rotation in YZ plane
        const y4 = y3 * cosYZ - z4 * sinYZ;
        const z5 = y3 * sinYZ + z4 * cosYZ;

        // 3D -> 2D perspective projection
        const dist3D = 2.6;
        const factor3D = 1 / (dist3D - z5);

        return {
          x: center + x4 * factor3D * scale * 2.2,
          y: center + y4 * factor3D * scale * 2.2,
          depth: z5 + w2 * 0.5,
        };
      });

      EDGES.forEach(([a, b], idx) => {
        const line = linesRef.current[idx];
        if (!line) return;
        const pa = projected[a];
        const pb = projected[b];
        line.setAttribute('x1', pa.x.toFixed(2));
        line.setAttribute('y1', pa.y.toFixed(2));
        line.setAttribute('x2', pb.x.toFixed(2));
        line.setAttribute('y2', pb.y.toFixed(2));

        const avgDepth = (pa.depth + pb.depth) / 2;
        const alpha = Math.min(0.62, Math.max(0.12, 0.34 + avgDepth * 0.2));
        line.setAttribute('stroke-opacity', alpha.toFixed(2));
      });

      projected.forEach((pt, idx) => {
        const dot = dotsRef.current[idx];
        if (!dot) return;
        dot.setAttribute('cx', pt.x.toFixed(2));
        dot.setAttribute('cy', pt.y.toFixed(2));
        const alpha = Math.min(0.85, Math.max(0.2, 0.45 + pt.depth * 0.25));
        dot.setAttribute('fill-opacity', alpha.toFixed(2));
      });
    };

    // Initial render
    projectAndDraw();

    if (!prefersReducedMotion) {
      const tick = () => {
        angleXW += 0.0024;
        angleYW += 0.0016;
        angleXZ += 0.0018;
        angleYZ += 0.0011;
        projectAndDraw();
        frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [prefersReducedMotion, size]);

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${size} ${size}`}
      className={`pointer-events-none select-none ${className}`}
      fill="none"
    >
      {EDGES.map((_, idx) => (
        <line
          key={`edge-${idx}`}
          ref={(el) => {
            linesRef.current[idx] = el;
          }}
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.3"
        />
      ))}
      {VERTICES.map((_, idx) => (
        <circle
          key={`vert-${idx}`}
          ref={(el) => {
            dotsRef.current[idx] = el;
          }}
          r="2"
          fill="#FFFFFF"
          fillOpacity="0.5"
        />
      ))}
    </svg>
  );
};
