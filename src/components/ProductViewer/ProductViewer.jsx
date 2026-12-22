import React, { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { RotateCcw, Pause, Play, Move3d } from 'lucide-react';
import { PerfumeBottleModel } from '../PerfumeBottle/PerfumeBottleModel';

const DEFAULT_CAM_POS = [0, 0.34, 1.02];
const DEFAULT_TARGET = [0, 0.18, 0];

function StudioStage({ perfume, controlsRef, autoRotate }) {
  return (
    <>
      <color attach="background" args={['#F5EDE0']} />
      <Environment resolution={64} frames={1} environmentIntensity={0.85}>
        <color attach="background" args={['#F7EFE2']} />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFF5E1"
          position={[0, 4, 2]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#FFE5BA"
          position={[-3, 1.5, 1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#FFFDF8"
          position={[3, 1.5, -1]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 4, 1]}
        />
      </Environment>

      <ambientLight intensity={0.75} color="#FFF7EA" />
      <spotLight
        position={[2.2, 3.2, 2.5]}
        angle={0.45}
        penumbra={0.8}
        intensity={2.8}
        color="#FFF2D6"
        castShadow
      />
      <spotLight
        position={[-2.2, 2.4, -1.8]}
        angle={0.5}
        penumbra={0.9}
        intensity={1.8}
        color="#FFDFA3"
      />
      <pointLight position={[0, 1.2, -1.6]} intensity={1.1} color="#FFE9C2" />

      {/* Bottle centered on a miniature ivory & gold pedestal */}
      <group position={[0, 0, 0]}>
        <PerfumeBottleModel perfume={perfume} highDetail={true} scale={1.15} />

        {/* Miniature marble & champagne-gold presentation plinth */}
        <mesh position={[0, -0.025, 0]} receiveShadow>
          <cylinderGeometry args={[0.25, 0.27, 0.045, 48]} />
          <meshStandardMaterial color="#FAF3E6" roughness={0.2} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.006, 10, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      <ContactShadows
        position={[0, -0.05, 0]}
        opacity={0.36}
        scale={2.4}
        blur={2.2}
        far={1.5}
        color="#4A3928"
      />

      <OrbitControls
        ref={controlsRef}
        target={DEFAULT_TARGET}
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        enableDamping={true}
        dampingFactor={0.065}
        rotateSpeed={0.85}
        zoomSpeed={0.85}
        minDistance={0.55}
        maxDistance={2.1}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI - 0.2}
        autoRotate={autoRotate}
        autoRotateSpeed={1.35}
      />
    </>
  );
}

/**
 * True 360-Degree Interactive 3D Perfume Bottle Inspector.
 * Supports mouse drag, mobile touch swipe, scroll/pinch zoom,
 * turntable auto-rotate toggle, and instant camera view reset.
 */
export function ProductViewer({ perfume }) {
  const controlsRef = useRef();
  const [autoRotate, setAutoRotate] = useState(true);

  const handleResetView = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(...DEFAULT_CAM_POS);
    controls.target.set(...DEFAULT_TARGET);
    controls.update();
  };

  return (
    <div className="relative w-full h-[44vh] lg:h-full bg-gradient-to-br from-[#FFFDF9] via-[#F6ECDC] to-[#EADBC2] overflow-hidden select-none">
      {/* Subtle architectural arch aura behind bottle */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-72 h-96 sm:w-96 sm:h-[28rem] rounded-t-full border border-[#C9A256]/30 bg-gradient-to-b from-[#FFFDF9]/65 to-transparent" />
      </div>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 40, near: 0.05, far: 20, position: DEFAULT_CAM_POS }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <StudioStage
            perfume={perfume}
            controlsRef={controlsRef}
            autoRotate={autoRotate}
          />
        </Suspense>
      </Canvas>

      {/* Top-left 360° Interaction Badge */}
      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full glass-luxury text-[11px] tracking-[0.16em] uppercase text-[#4A3928] font-medium pointer-events-none">
        <Move3d className="w-4 h-4 text-[#B08738]" />
        <span>360° Interactive View · Drag &amp; Zoom</span>
      </div>

      {/* Bottom viewer toolbar: Auto-Rotate + Reset Camera */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-luxury text-xs font-medium text-[#2E2217] hover:border-[#B08738] transition shadow-sm"
        >
          {autoRotate ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[#B08738]" />
              <span>Pause Spin</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[#B08738]" />
              <span>Auto Spin</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-luxury text-xs font-medium text-[#2E2217] hover:border-[#B08738] transition shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#B08738]" />
          <span>Reset View</span>
        </button>
      </div>
    </div>
  );
}
