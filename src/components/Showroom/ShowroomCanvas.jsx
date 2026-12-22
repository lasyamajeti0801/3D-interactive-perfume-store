import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { ShowroomEnvironment } from '../ShowroomEnvironment/ShowroomEnvironment';
import { PerfumeShelves } from '../PerfumeShelf/PerfumeShelf';
import { ShowroomPerfumeBottle } from '../PerfumeBottle/ShowroomPerfumeBottle';
import { PlayerControls } from '../PlayerControls/PlayerControls';
import {
  getFeaturedDisplayPlacements,
  getShelfPerfumePlacements,
} from '../../utils/perfumeLayout';
import { useShowroomStore } from '../../store/showroomStore';

function ShowroomSceneContent({ isLowPerf, onWarmedUp }) {
  const shelfPlacements = useMemo(() => getShelfPerfumePlacements(), []);
  const featuredPlacements = useMemo(() => getFeaturedDisplayPlacements(), []);
  const setShowroomReady = useShowroomStore((s) => s.setShowroomReady);
  const warmupFramesRef = useRef(0);
  const warmedRef = useRef(false);

  useEffect(() => {
    setShowroomReady(true);
  }, [setShowroomReady]);

  // Allow 2 initial frames so shaders & reflector targets compile before pausing render loop during video
  useFrame(() => {
    if (warmedRef.current) return;
    warmupFramesRef.current += 1;
    if (warmupFramesRef.current >= 2) {
      warmedRef.current = true;
      onWarmedUp();
    }
  });

  return (
    <>
      <color attach="background" args={['#EFE3D0']} />
      <fog attach="fog" args={['#F2E6D4', 18, 36]} />

      {/* Instant zero-network warm studio reflection environment for crystal glass & champagne gold */}
      <Environment resolution={64} frames={1} environmentIntensity={0.65}>
        <color attach="background" args={['#F4E6D0']} />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFF3DC"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 18, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#FFE3B3"
          position={[-7, 2.5, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[16, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#FFE3B3"
          position={[7, 2.5, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[16, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#FFF6E3"
          position={[0, 2.5, -9]}
          scale={[5, 5, 1]}
        />
      </Environment>

      <PlayerControls />
      <ShowroomEnvironment isLowPerf={isLowPerf} />
      <PerfumeShelves />

      {/* All 30 Unique Perfumes: 15 Left Wall + 15 Right Wall */}
      {shelfPlacements.map((item) => (
        <ShowroomPerfumeBottle
          key={item.key}
          perfume={item.perfume}
          position={item.position}
          rotation={item.rotation}
          scaleMultiplier={1.15}
        />
      ))}

      {/* Featured Interactive Hero Bottles on Center Island, Pedestals & Rear Niches */}
      {featuredPlacements.map((item) => (
        <ShowroomPerfumeBottle
          key={item.key}
          perfume={item.perfume}
          position={item.position}
          rotation={item.rotation}
          scaleMultiplier={item.scaleMultiplier}
        />
      ))}
    </>
  );
}

/**
 * Main Real-Time Interactive 3D Showroom Canvas.
 * Pre-warms shaders & textures on mount, then yields GPU/CPU during Clip 1
 * autoplay (`frameloop="demand"`) so the video runs at a locked, smooth frame rate,
 * and resumes continuous rendering seamlessly before the entrance cross-dissolve.
 */
export function ShowroomCanvas() {
  const [isLowPerf, setIsLowPerf] = useState(false);
  const [warmedUp, setWarmedUp] = useState(false);

  const phase = useShowroomStore((s) => s.phase);
  const introTransitioning = useShowroomStore((s) => s.introTransitioning);

  useEffect(() => {
    const mobile = window.innerWidth < 768 || navigator.hardwareConcurrency <= 4;
    setIsLowPerf(mobile);
  }, []);

  const shouldRenderContinuously =
    phase === 'showroom' || introTransitioning || !warmedUp;

  return (
    <div className="fixed inset-0 w-full h-full z-10">
      <Canvas
        frameloop={shouldRenderContinuously ? 'always' : 'demand'}
        shadows={!isLowPerf}
        dpr={isLowPerf ? [1, 1.4] : [1, 2]}
        camera={{ fov: 56, near: 0.1, far: 60, position: [0, 1.65, 8.6] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <ShowroomSceneContent
            isLowPerf={isLowPerf}
            onWarmedUp={() => setWarmedUp(true)}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
