/**
 * Official Three.js Wireframe Cube (BoxGeometry + EdgesGeometry + LineSegments)
 */
import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

interface ThreeWireframeCubeProps {
  className?: string;
  nested?: boolean;
}

export const ThreeWireframeCube: React.FC<ThreeWireframeCubeProps> = ({
  className = '',
  nested = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 160;
    const height = container.clientHeight || 160;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.z = 4.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const outerBox = new THREE.BoxGeometry(1.75, 1.75, 1.75);
    const outerEdges = new THREE.EdgesGeometry(outerBox);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.36,
    });
    const outerMesh = new THREE.LineSegments(outerEdges, outerMat);
    outerMesh.rotation.set(0.45, 0.6, 0.1);
    scene.add(outerMesh);

    let innerBox: THREE.BoxGeometry | null = null;
    let innerEdges: THREE.EdgesGeometry | null = null;
    let innerMat: THREE.LineBasicMaterial | null = null;
    let innerMesh: THREE.LineSegments | null = null;

    if (nested) {
      innerBox = new THREE.BoxGeometry(0.95, 0.95, 0.95);
      innerEdges = new THREE.EdgesGeometry(innerBox);
      innerMat = new THREE.LineBasicMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.5,
      });
      innerMesh = new THREE.LineSegments(innerEdges, innerMat);
      innerMesh.rotation.set(0.2, 0.4, 0.3);
      scene.add(innerMesh);
    }

    let rafId = 0;
    let lastTime = performance.now();

    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      const animate = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        outerMesh.rotation.x += 0.14 * dt;
        outerMesh.rotation.y += 0.18 * dt;
        if (innerMesh) {
          innerMesh.rotation.x -= 0.2 * dt;
          innerMesh.rotation.y += 0.24 * dt;
        }
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      outerBox.dispose();
      outerEdges.dispose();
      outerMat.dispose();
      if (innerBox) innerBox.dispose();
      if (innerEdges) innerEdges.dispose();
      if (innerMat) innerMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [nested, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
