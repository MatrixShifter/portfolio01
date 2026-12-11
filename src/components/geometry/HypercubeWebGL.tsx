/**
 * 4D Hypercube (Tesseract) WebGL Renderer
 * Geometry, 4D plane rotation, and perspective projection adapted from:
 * https://github.com/ThibaultBrun/hypercube (src/hypercube/{geometry,projection,rotation}.ts)
 */
import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { buildNCube, buildCells } from '../../hypercube/geometry';
import { planesFor, rotatePoint } from '../../hypercube/rotation';
import { projectTo3D, depthValue } from '../../hypercube/projection';

interface HypercubeWebGLProps {
  className?: string;
}

const CUBE_QUADS: [number, number, number, number][] = [
  [0, 2, 6, 4],
  [1, 5, 7, 3],
  [0, 4, 5, 1],
  [2, 3, 7, 6],
  [0, 1, 3, 2],
  [4, 6, 7, 5],
];

export const HypercubeWebGL: React.FC<HypercubeWebGLProps> = ({
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.scale.set(1.22, 1.22, 1.22);
    scene.add(group);

    // Build 4D Tesseract using ThibaultBrun/hypercube geometry
    const cube = buildNCube(4);
    const planes = planesFor(4);
    const cells = buildCells(4);

    const positions = new Float32Array(cube.edges.length * 6);
    const colors = new Float32Array(cube.edges.length * 6);
    const vertexPositions = new Float32Array(cube.vertices.length * 3);

    // Edges
    const edgeGeom = new THREE.BufferGeometry();
    edgeGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    edgeGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
    });
    const lineSegments = new THREE.LineSegments(edgeGeom, edgeMat);
    lineSegments.renderOrder = 1;
    group.add(lineSegments);

    // Vertices
    const pointGeom = new THREE.BufferGeometry();
    pointGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(vertexPositions, 3),
    );
    const pointMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.055,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      toneMapped: false,
    });
    const points = new THREE.Points(pointGeom, pointMat);
    points.renderOrder = 2;
    group.add(points);

    // Subtle transparent cubic cells
    const vertsPerCell = 8;
    const trisPerCell = 12;
    const cellPositions = new Float32Array(cells.length * vertsPerCell * 3);
    const cellIndices = new Uint32Array(cells.length * trisPerCell * 3);
    let idxWrite = 0;
    for (let ci = 0; ci < cells.length; ci++) {
      const base = ci * vertsPerCell;
      for (const [a, b, c, d] of CUBE_QUADS) {
        cellIndices[idxWrite++] = base + a;
        cellIndices[idxWrite++] = base + b;
        cellIndices[idxWrite++] = base + c;
        cellIndices[idxWrite++] = base + a;
        cellIndices[idxWrite++] = base + c;
        cellIndices[idxWrite++] = base + d;
      }
    }
    const cellGeom = new THREE.BufferGeometry();
    cellGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(cellPositions, 3),
    );
    cellGeom.setIndex(new THREE.BufferAttribute(cellIndices, 1));
    const cellMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.028,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const cellMesh = new THREE.Mesh(cellGeom, cellMat);
    cellMesh.renderOrder = -1;
    group.add(cellMesh);

    // Rotation angles (4D + 3D planes)
    const angles: Record<string, number> = {
      XY: 0.35,
      XZ: 0.55,
      XW: 0.48,
      YZ: 0.25,
      YW: 0.32,
      ZW: 0.15,
    };

    const speeds: Record<string, number> = {
      XY: 0.08,
      XZ: 0.12,
      XW: 0.18,
      YZ: 0.06,
      YW: 0.14,
      ZW: 0.07,
    };

    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    const isDesktop = window.matchMedia('(pointer: fine)').matches;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDesktop || prefersReducedMotion) return;
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.35;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };

    if (isDesktop && !prefersReducedMotion) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const colorA = new THREE.Color('#ffffff');
    const colorB = new THREE.Color('#555555');
    const tmpColor = new THREE.Color();

    const updateGeometry = (dt: number) => {
      if (!prefersReducedMotion) {
        for (const p of planes) {
          angles[p.key] += (speeds[p.key] ?? 0) * dt;
        }
      }

      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.04;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.04;
      group.rotation.y = pointer.currentX;
      group.rotation.x = pointer.currentY;

      const activeRotations = planes.map((p) => ({
        i: p.i,
        j: p.j,
        angle: angles[p.key] ?? 0,
      }));

      const projected3D: [number, number, number][] = [];
      const depths: number[] = [];

      for (let vi = 0; vi < cube.vertices.length; vi++) {
        const rotated = rotatePoint(cube.vertices[vi], activeRotations);
        const p3 = projectTo3D(rotated, 'perspective', [3.4]);
        projected3D.push(p3);
        depths.push(depthValue(rotated));

        vertexPositions[vi * 3] = p3[0];
        vertexPositions[vi * 3 + 1] = p3[1];
        vertexPositions[vi * 3 + 2] = p3[2];
      }

      for (let ei = 0; ei < cube.edges.length; ei++) {
        const [a, b] = cube.edges[ei];
        const pa = projected3D[a];
        const pb = projected3D[b];

        positions[ei * 6] = pa[0];
        positions[ei * 6 + 1] = pa[1];
        positions[ei * 6 + 2] = pa[2];
        positions[ei * 6 + 3] = pb[0];
        positions[ei * 6 + 4] = pb[1];
        positions[ei * 6 + 5] = pb[2];

        // Depth-aware monochromatic coloring (white -> neutral gray)
        const ta = THREE.MathUtils.clamp((depths[a] + 1.2) / 2.4, 0, 1);
        const tb = THREE.MathUtils.clamp((depths[b] + 1.2) / 2.4, 0, 1);

        tmpColor.copy(colorB).lerp(colorA, ta);
        colors[ei * 6] = tmpColor.r;
        colors[ei * 6 + 1] = tmpColor.g;
        colors[ei * 6 + 2] = tmpColor.b;

        tmpColor.copy(colorB).lerp(colorA, tb);
        colors[ei * 6 + 3] = tmpColor.r;
        colors[ei * 6 + 4] = tmpColor.g;
        colors[ei * 6 + 5] = tmpColor.b;
      }

      for (let ci = 0; ci < cells.length; ci++) {
        const cell = cells[ci];
        for (let k = 0; k < cell.vertices.length; k++) {
          const p3 = projected3D[cell.vertices[k]];
          const offset = (ci * vertsPerCell + k) * 3;
          cellPositions[offset] = p3[0];
          cellPositions[offset + 1] = p3[1];
          cellPositions[offset + 2] = p3[2];
        }
      }

      (edgeGeom.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
        true;
      (edgeGeom.getAttribute('color') as THREE.BufferAttribute).needsUpdate =
        true;
      (pointGeom.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
        true;
      (cellGeom.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
        true;
    };

    let rafId = 0;
    let lastTime = performance.now();

    // Render initial frame
    updateGeometry(0);
    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      const animate = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        updateGeometry(dt);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      edgeGeom.dispose();
      edgeMat.dispose();
      pointGeom.dispose();
      pointMat.dispose();
      cellGeom.dispose();
      cellMat.dispose();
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
