import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

type Axis = 'x' | 'y' | 'z';
type Layer = -1 | 0 | 1;
type Direction = 1 | -1;

interface Move {
  axis: Axis;
  layer: Layer;
  dir: Direction;
}

interface CubieState {
  id: number;
  grid: [number, number, number];
  variant: 'dark' | 'light' | 'silver';
}

const CUBIE_SIZE = 0.92;
const CUBIE_STEP = 1.02;
const SCRAMBLE_LENGTH = 7;

function createRoundedBoxGeometry(
  size: number,
  radius: number,
  smoothness: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const eps = 0.00001;
  const r = radius - eps;
  const half = size / 2 - radius;

  shape.absarc(-half, -half, r, Math.PI, Math.PI * 1.5, false);
  shape.absarc(half, -half, r, Math.PI * 1.5, Math.PI * 2, false);
  shape.absarc(half, half, r, 0, Math.PI * 0.5, false);
  shape.absarc(-half, half, r, Math.PI * 0.5, Math.PI, false);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: size - radius * 2,
    bevelEnabled: true,
    bevelSegments: smoothness * 2,
    steps: 1,
    bevelSize: r,
    bevelThickness: radius,
    curveSegments: smoothness,
  });

  geometry.center();
  return geometry;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function axisVector(axis: Axis): THREE.Vector3 {
  if (axis === 'x') return new THREE.Vector3(1, 0, 0);
  if (axis === 'y') return new THREE.Vector3(0, 1, 0);
  return new THREE.Vector3(0, 0, 1);
}

function pickRandomMove(lastMove: Move | null): Move {
  const axes: Axis[] = ['x', 'y', 'z'];
  const layers: Layer[] = [-1, 0, 1];
  const dirs: Direction[] = [1, -1];

  let candidate: Move;
  do {
    candidate = {
      axis: axes[Math.floor(Math.random() * axes.length)],
      layer: layers[Math.floor(Math.random() * layers.length)],
      dir: dirs[Math.floor(Math.random() * dirs.length)],
    };
  } while (
    lastMove &&
    candidate.axis === lastMove.axis &&
    candidate.layer === lastMove.layer &&
    candidate.dir === -lastMove.dir
  );

  return candidate;
}

interface RubiksPuzzleProps {
  isInteracting: boolean;
  prefersReducedMotion: boolean;
}

const RubiksPuzzle: React.FC<RubiksPuzzleProps> = ({
  isInteracting,
  prefersReducedMotion,
}) => {
  const rootGroupRef = useRef<THREE.Group>(null!);
  const pivotRef = useRef<THREE.Group>(null!);
  const cubieRefs = useRef<(THREE.Group | null)[]>([]);
  const hoveredRef = useRef(false);

  // Build initial 27 cubies in a 3x3x3 grid
  const initialCubies = useMemo<CubieState[]>(() => {
    const list: CubieState[] = [];
    let id = 0;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const parity = Math.abs(x + y + z) % 3;
          const variant: CubieState['variant'] =
            parity === 0 ? 'light' : parity === 1 ? 'dark' : 'silver';
          list.push({ id: id++, grid: [x, y, z], variant });
        }
      }
    }
    return list;
  }, []);

  // Shared geometries, materials, and reusable math vectors (zero per-frame allocations)
  const { cubieGeometry, edgeGeometry, materials, edgeMaterial, tempScaleVec, tempGridVec } = useMemo(() => {
    const cubieGeo = createRoundedBoxGeometry(CUBIE_SIZE, 0.075, 4);
    const tempEdgeBox = new THREE.BoxGeometry(CUBIE_SIZE + 0.004, CUBIE_SIZE + 0.004, CUBIE_SIZE + 0.004);
    const edgeGeo = new THREE.EdgesGeometry(tempEdgeBox, 28);
    tempEdgeBox.dispose();

    const darkMat = new THREE.MeshStandardMaterial({
      color: '#121212',
      roughness: 0.28,
      metalness: 0.55,
    });

    const lightMat = new THREE.MeshStandardMaterial({
      color: '#e5e5e5',
      roughness: 0.22,
      metalness: 0.35,
    });

    const silverMat = new THREE.MeshStandardMaterial({
      color: '#8e8e8e',
      roughness: 0.25,
      metalness: 0.72,
    });

    const edgeMat = new THREE.LineBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.28,
    });

    return {
      cubieGeometry: cubieGeo,
      edgeGeometry: edgeGeo,
      materials: { dark: darkMat, light: lightMat, silver: silverMat },
      edgeMaterial: edgeMat,
      tempScaleVec: new THREE.Vector3(0.86, 0.86, 0.86),
      tempGridVec: new THREE.Vector3(),
    };
  }, []);

  useEffect(() => {
    return () => {
      cubieGeometry.dispose();
      edgeGeometry.dispose();
      materials.dark.dispose();
      materials.light.dispose();
      materials.silver.dispose();
      edgeMaterial.dispose();
    };
  }, [cubieGeometry, edgeGeometry, materials, edgeMaterial]);

  // Mutable animation state (no React state updates per frame)
  const animState = useRef<{
    cubieGrids: [number, number, number][];
    mode: 'idle' | 'turning';
    phase: 'scrambling' | 'solving';
    moveHistory: Move[];
    currentMove: Move | null;
    activeIndices: number[];
    elapsed: number;
    pauseTimer: number;
    turnDuration: number;
  }>({
    cubieGrids: initialCubies.map((c) => [...c.grid] as [number, number, number]),
    mode: 'idle',
    phase: 'scrambling',
    moveHistory: [],
    currentMove: null,
    activeIndices: [],
    elapsed: 0,
    pauseTimer: 0.9,
    turnDuration: 0.68,
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const root = rootGroupRef.current;
    const pivot = pivotRef.current;
    if (!root || !pivot) return;

    const BASE_SCALE = 0.86;

    // Subtle hover scale response around 0.86 base scale (~14% smaller)
    const targetScale = hoveredRef.current ? BASE_SCALE * 1.03 : BASE_SCALE;
    tempScaleVec.setScalar(targetScale);
    root.scale.lerp(tempScaleVec, 0.08);

    if (prefersReducedMotion) return;

    // Slow whole-cube rotation when not dragging
    if (!isInteracting) {
      root.rotation.y += dt * 0.14;
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, 0.36, 0.02);
    }

    const state = animState.current;

    if (state.mode === 'idle') {
      if (isInteracting) return;

      state.pauseTimer -= dt;
      if (state.pauseTimer > 0) return;

      let nextMove: Move;
      if (state.phase === 'scrambling') {
        if (state.moveHistory.length >= SCRAMBLE_LENGTH) {
          state.phase = 'solving';
          const last = state.moveHistory.pop()!;
          nextMove = { axis: last.axis, layer: last.layer, dir: (last.dir * -1) as Direction };
        } else {
          const prev = state.moveHistory[state.moveHistory.length - 1] ?? null;
          nextMove = pickRandomMove(prev);
          state.moveHistory.push(nextMove);
        }
      } else {
        if (state.moveHistory.length === 0) {
          state.phase = 'scrambling';
          state.pauseTimer = 1.4;
          return;
        }
        const last = state.moveHistory.pop()!;
        nextMove = { axis: last.axis, layer: last.layer, dir: (last.dir * -1) as Direction };
      }

      // Attach the 9 cubies in the target layer to the pivot group
      const axisIdx = nextMove.axis === 'x' ? 0 : nextMove.axis === 'y' ? 1 : 2;
      const indices: number[] = [];
      pivot.rotation.set(0, 0, 0);
      pivot.updateMatrixWorld();

      state.cubieGrids.forEach((grid, idx) => {
        if (grid[axisIdx] === nextMove.layer) {
          const cubieObj = cubieRefs.current[idx];
          if (cubieObj) {
            pivot.attach(cubieObj);
            indices.push(idx);
          }
        }
      });

      state.currentMove = nextMove;
      state.activeIndices = indices;
      state.elapsed = 0;
      state.mode = 'turning';
    } else if (state.mode === 'turning' && state.currentMove) {
      state.elapsed += dt;
      const progress = Math.min(state.elapsed / state.turnDuration, 1);
      const eased = easeInOutCubic(progress);
      const angle = eased * state.currentMove.dir * (Math.PI / 2);

      pivot.rotation.set(
        state.currentMove.axis === 'x' ? angle : 0,
        state.currentMove.axis === 'y' ? angle : 0,
        state.currentMove.axis === 'z' ? angle : 0,
      );

      if (progress >= 1) {
        pivot.updateMatrixWorld();
        const rotVec = axisVector(state.currentMove.axis);
        const turnAngle = state.currentMove.dir * (Math.PI / 2);

        state.activeIndices.forEach((idx) => {
          const cubieObj = cubieRefs.current[idx];
          if (!cubieObj) return;

          // Detach back to root group preserving world transform
          root.attach(cubieObj);

          // Update integer grid coordinates & snap position to eliminate float drift
          const g = state.cubieGrids[idx];
          const v = tempGridVec.set(g[0], g[1], g[2]).applyAxisAngle(
            rotVec,
            turnAngle,
          );
          const nx = Math.round(v.x);
          const ny = Math.round(v.y);
          const nz = Math.round(v.z);
          state.cubieGrids[idx] = [nx, ny, nz];
          cubieObj.position.set(
            nx * CUBIE_STEP,
            ny * CUBIE_STEP,
            nz * CUBIE_STEP,
          );
        });

        pivot.rotation.set(0, 0, 0);
        state.currentMove = null;
        state.activeIndices = [];
        state.mode = 'idle';
        state.pauseTimer = state.phase === 'solving' && state.moveHistory.length === 0 ? 1.4 : 0.35;
      }
    }
  });

  return (
    <group
      ref={rootGroupRef}
      scale={[0.86, 0.86, 0.86]}
      rotation={[0.36, -0.58, 0.08]}
      onPointerOver={() => {
        hoveredRef.current = true;
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
      }}
    >
      <group ref={pivotRef} />

      {initialCubies.map((cubie, idx) => (
        <group
          key={cubie.id}
          ref={(el) => {
            cubieRefs.current[idx] = el;
          }}
          position={[
            cubie.grid[0] * CUBIE_STEP,
            cubie.grid[1] * CUBIE_STEP,
            cubie.grid[2] * CUBIE_STEP,
          ]}
        >
          <mesh
            geometry={cubieGeometry}
            material={materials[cubie.variant]}
          />
          <lineSegments geometry={edgeGeometry} material={edgeMaterial} />
        </group>
      ))}
    </group>
  );
};

export interface RubiksCubeSceneProps {
  className?: string;
}

export const RubiksCubeScene: React.FC<RubiksCubeSceneProps> = ({
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isInteracting, setIsInteracting] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const resumeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibility = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const handleInteractionStart = () => {
    if (resumeTimeoutRef.current) {
      window.clearTimeout(resumeTimeoutRef.current);
      resumeTimeoutRef.current = null;
    }
    setIsInteracting(true);
  };

  const handleInteractionEnd = () => {
    if (resumeTimeoutRef.current) {
      window.clearTimeout(resumeTimeoutRef.current);
    }
    resumeTimeoutRef.current = window.setTimeout(() => {
      setIsInteracting(false);
    }, 1800);
  };

  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) {
        window.clearTimeout(resumeTimeoutRef.current);
      }
    };
  }, []);

  const frameloopMode = isVisible && isTabActive ? 'always' : 'demand';

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      <Canvas
        frameloop={frameloopMode}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.55, 6.8], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        className="touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Soft studio lighting for monochrome reflections */}
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 8, 6]} intensity={2.2} color="#ffffff" />
        <directionalLight position={[-6, -3, -4]} intensity={0.9} color="#cfcfcf" />
        <pointLight position={[0, 4, 3]} intensity={1.4} color="#ffffff" />

        <RubiksPuzzle
          isInteracting={isInteracting}
          prefersReducedMotion={prefersReducedMotion}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.65}
          onStart={handleInteractionStart}
          onEnd={handleInteractionEnd}
        />
      </Canvas>
    </div>
  );
};

export default RubiksCubeScene;
