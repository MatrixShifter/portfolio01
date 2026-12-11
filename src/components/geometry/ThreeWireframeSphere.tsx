/**
 * Official Three.js Wireframe Sphere (SphereGeometry + WireframeGeometry + LineSegments)
 */
import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

interface ThreeWireframeSphereProps {
  className?: string;
}

export const ThreeWireframeSphere: React.FC<ThreeWireframeSphereProps> = ({
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 4.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const sphereGeo = new THREE.SphereGeometry(1.45, 20, 14);
    const wireframeGeo = new THREE.WireframeGeometry(sphereGeo);
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
    });
    const sphere = new THREE.LineSegments(wireframeGeo, mat);
    sphere.rotation.set(0.32, 0.2, 0.18);
    scene.add(sphere);

    let rafId = 0;
    let lastTime = performance.now();

    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      const animate = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        sphere.rotation.y += 0.12 * dt;
        sphere.rotation.x += 0.04 * dt;
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      sphereGeo.dispose();
      wireframeGeo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
