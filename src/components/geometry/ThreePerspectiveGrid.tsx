/**
 * Official Three.js Perspective Grid (THREE.GridHelper)
 */
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreePerspectiveGridProps {
  className?: string;
}

export const ThreePerspectiveGrid: React.FC<ThreePerspectiveGridProps> = ({
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 580;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(2.5, 3.2, 6.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(16, 16, 0x444444, 0x222222);
    const gridMat = grid.material as THREE.Material | THREE.Material[];
    if (Array.isArray(gridMat)) {
      gridMat.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.55;
      });
    } else {
      gridMat.transparent = true;
      gridMat.opacity = 0.55;
    }
    scene.add(grid);
    renderer.render(scene, camera);

    return () => {
      grid.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        maskImage:
          'radial-gradient(ellipse at 65% 75%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 55%, transparent 82%)',
        WebkitMaskImage:
          'radial-gradient(ellipse at 65% 75%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 55%, transparent 82%)',
      }}
    />
  );
};
