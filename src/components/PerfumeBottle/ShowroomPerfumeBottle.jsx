import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useShowroomStore } from '../../store/showroomStore';
import { PRICING_CONFIG } from '../../data/perfumes';
import { PerfumeBottleModel } from './PerfumeBottleModel';

/**
 * Interactive showroom bottle instance.
 * Placed on left/right illuminated shelves, central circular island,
 * pedestals, and rear hero niches.
 */
export function ShowroomPerfumeBottle({
  perfume,
  position,
  rotation = [0, 0, 0],
  scaleMultiplier = 1,
}) {
  const groupRef = useRef();
  const pointerDownPos = useRef(null);
  const [localHover, setLocalHover] = useState(false);

  const selectPerfume = useShowroomStore((s) => s.selectPerfume);
  const setHoveredPerfumeId = useShowroomStore((s) => s.setHoveredPerfumeId);
  const selectedPerfumeId = useShowroomStore((s) => s.selectedPerfumeId);

  const isSelected = selectedPerfumeId === perfume.id;
  const isHighlighted = localHover || isSelected;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetY = isHighlighted
      ? 0.045 + Math.sin(state.clock.elapsedTime * 3.2) * 0.012
      : 0;
    groupRef.current.position.y +=
      (targetY - groupRef.current.position.y) * Math.min(1, delta * 10);

    const targetScale = isHighlighted ? scaleMultiplier * 1.1 : scaleMultiplier;
    const cur = groupRef.current.scale.x;
    const next = cur + (targetScale - cur) * Math.min(1, delta * 10);
    groupRef.current.scale.set(next, next, next);
  });

  const handlePointerOver = (e) => {
    e.stopPropagation();
    setLocalHover(true);
    setHoveredPerfumeId(perfume.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    e.stopPropagation();
    setLocalHover(false);
    setHoveredPerfumeId(null);
    document.body.style.cursor = 'auto';
  };

  const handlePointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e) => {
    e.stopPropagation();
    // Ignore accidental click if user dragged camera to look around
    if (pointerDownPos.current) {
      const dx = e.clientX - pointerDownPos.current.x;
      const dy = e.clientY - pointerDownPos.current.y;
      if (Math.hypot(dx, dy) > 8) return;
    }
    document.body.style.cursor = 'auto';
    selectPerfume(perfume.id);
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Subtle golden glow disc underneath bottle */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.095, 0.125, 28]} />
        <meshStandardMaterial
          color="#E5C77D"
          emissive="#FFD78E"
          emissiveIntensity={isHighlighted ? 2.2 : 0.45}
          transparent
          opacity={isHighlighted ? 0.95 : 0.35}
        />
      </mesh>

      <group ref={groupRef} scale={scaleMultiplier}>
        <PerfumeBottleModel perfume={perfume} highDetail={false} />

        {/* Generous invisible hit cylinder for effortless mouse & touch selection */}
        <mesh
          position={[0, 0.19, 0]}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          <cylinderGeometry args={[0.145, 0.145, 0.42, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Luxury floating tooltip when hovering a bottle */}
      {localHover && !selectedPerfumeId && (
        <Html
          position={[0, 0.48 * scaleMultiplier, 0]}
          center
          distanceFactor={5.5}
          style={{ pointerEvents: 'none' }}
        >
          <div className="glass-dark-luxury px-3.5 py-2 rounded-xl shadow-luxury text-center whitespace-nowrap border border-[#DFBE7E]/60 animate-fade-in">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#DFBE7E] font-medium">
              {perfume.collection}
            </p>
            <p className="font-display text-base font-semibold text-[#FFFDF9] leading-tight">
              {perfume.name}
            </p>
            <p className="text-[11px] text-[#EED9AE] mt-0.5">
              {PRICING_CONFIG.symbol}
              {perfume.price50ml.toLocaleString('en-IN')} · Click to inspect 360°
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}
