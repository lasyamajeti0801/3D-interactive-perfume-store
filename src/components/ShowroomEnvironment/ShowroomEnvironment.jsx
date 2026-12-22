import React, { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { getBrandWallTexture, getMarbleTexture } from '../../utils/textures';
import {
  BoutiqueTree,
  CrystalChandelier,
  FloralArrangement,
} from './ChandelierAndDecor';

/**
 * VELORA PERFUMES — Luxury Ivory & Champagne-Gold 3D Showroom Architecture
 * Designed to visually match the supplied Google Flow reference videos & images.
 */
export function ShowroomEnvironment({ isLowPerf = false }) {
  const floorMarble = useMemo(() => getMarbleTexture('floor'), []);
  const islandMarble = useMemo(() => getMarbleTexture('island'), []);
  const brandWallTex = useMemo(() => getBrandWallTexture(), []);

  const islandFlutes = useMemo(() => {
    const count = 36;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return {
        x: Math.cos(a) * 2.13,
        z: Math.sin(a) * 2.13,
        rotY: -a,
        key: i,
      };
    });
  }, []);

  const sconcePositions = [
    [-7.82, 2.35, -2.7],
    [-7.82, 2.35, 2.3],
    [7.82, 2.35, -2.7],
    [7.82, 2.35, 2.3],
  ];

  const pedestalPositions = [
    [-4.85, 0, -2.7, true],
    [-4.85, 0, 2.3, true],
    [4.85, 0, -2.7, true],
    [4.85, 0, 2.3, true],
  ];

  return (
    <group>
      {/* ===================== LIGHTING RIG ===================== */}
      <ambientLight intensity={0.72} color="#FFF3DF" />
      <hemisphereLight args={['#FFF8EE', '#D8C2A3', 0.65]} />

      {/* Warm overhead gallery key light */}
      <directionalLight
        position={[3, 8, 4]}
        intensity={1.15}
        color="#FFF1D6"
        castShadow={!isLowPerf}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />

      {/* Accent fill lights along left/right galleries and rear branding wall */}
      <pointLight position={[-4.5, 3.6, 0]} intensity={2.2} distance={14} decay={1.6} color="#FFE7C2" />
      <pointLight position={[4.5, 3.6, 0]} intensity={2.2} distance={14} decay={1.6} color="#FFE7C2" />
      <pointLight position={[0, 3.8, -7.2]} intensity={3.0} distance={13} decay={1.6} color="#FFE9C7" />
      <pointLight position={[0, 3.5, 7.2]} intensity={2.0} distance={13} decay={1.6} color="#FFE8C4" />

      {/* ===================== GLOSSY CREAM MARBLE FLOOR ===================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[17.2, 22]} />
        {isLowPerf ? (
          <meshStandardMaterial
            map={floorMarble}
            roughness={0.14}
            metalness={0.08}
          />
        ) : (
          <MeshReflectorMaterial
            map={floorMarble}
            blur={[260, 90]}
            resolution={512}
            mixBlur={0.78}
            mixStrength={0.42}
            roughness={0.18}
            depthScale={0.5}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#FAF2E4"
            metalness={0.08}
            mirror={0.38}
          />
        )}
      </mesh>

      {/* Subtle gold inlay border on the marble floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, -0.2]}>
        <ringGeometry args={[2.95, 3.02, 64]} />
        <meshStandardMaterial color="#C9A256" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* ===================== IVORY WALLS & MOULDING ===================== */}
      {/* Left Wall */}
      <mesh position={[-8.05, 2.75, 0.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22, 5.6]} />
        <meshStandardMaterial color="#F2E7D6" roughness={0.55} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[8.05, 2.75, 0.2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22, 5.6]} />
        <meshStandardMaterial color="#F2E7D6" roughness={0.55} />
      </mesh>
      {/* Rear Wall */}
      <mesh position={[0, 2.75, -10.2]} receiveShadow>
        <planeGeometry args={[16.5, 5.6]} />
        <meshStandardMaterial color="#EFE3D0" roughness={0.55} />
      </mesh>

      {/* Wall Baseboard Trim (Gold & Ivory) */}
      {[
        { pos: [-7.98, 0.1, 0.2], rot: [0, Math.PI / 2, 0], w: 22 },
        { pos: [7.98, 0.1, 0.2], rot: [0, -Math.PI / 2, 0], w: 22 },
        { pos: [0, 0.1, -10.15], rot: [0, 0, 0], w: 16.5 },
      ].map((b, i) => (
        <mesh key={i} position={b.pos} rotation={b.rot}>
          <boxGeometry args={[b.w, 0.2, 0.08]} />
          <meshStandardMaterial color="#C9A256" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}

      {/* ===================== COFFERED DOME CEILING & COVE LIGHTING ===================== */}
      <mesh position={[0, 5.45, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[17.2, 22]} />
        <meshStandardMaterial color="#F7EFE2" roughness={0.6} />
      </mesh>

      {/* Recessed Concentric Cove Rings over Central Island */}
      {[3.8, 2.75, 1.9].map((radius, idx) => (
        <group key={radius} position={[0, 5.38 - idx * 0.07, -0.2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius, 0.08, 16, 64]} />
            <meshStandardMaterial color="#EDE0CB" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius - 0.06, 0.025, 10, 64]} />
            <meshStandardMaterial
              color="#FFF2D6"
              emissive="#FFDFA3"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Crystal Chandelier */}
      <CrystalChandelier position={[0, 5.32, -0.2]} />

      {/* ===================== CENTRAL CIRCULAR MARBLE ISLAND ===================== */}
      <group position={[0, 0, -0.2]}>
        {/* Floor warm LED kickplate glow */}
        <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.14, 0.028, 10, 64]} />
          <meshStandardMaterial
            color="#FFE8BD"
            emissive="#FFD78E"
            emissiveIntensity={2.0}
          />
        </mesh>

        {/* Base plinth */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[2.16, 2.18, 0.12, 48]} />
          <meshStandardMaterial color="#C9A256" metalness={0.82} roughness={0.25} />
        </mesh>

        {/* Main fluted cream drum */}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.12, 2.12, 0.78, 48]} />
          <meshStandardMaterial map={islandMarble} color="#F7EFE2" roughness={0.35} />
        </mesh>

        {/* Vertical fluted ribs */}
        {islandFlutes.map((f) => (
          <mesh
            key={f.key}
            position={[f.x, 0.5, f.z]}
            rotation={[0, f.rotY, 0]}
          >
            <cylinderGeometry args={[0.045, 0.045, 0.76, 10]} />
            <meshStandardMaterial color="#EFE3D0" roughness={0.4} />
          </mesh>
        ))}

        {/* Champagne-gold top trim bezel */}
        <mesh position={[0, 0.91, 0]}>
          <cylinderGeometry args={[2.22, 2.16, 0.05, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.22} />
        </mesh>

        {/* Glossy marble tabletop */}
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.24, 2.24, 0.06, 64]} />
          <meshStandardMaterial
            map={islandMarble}
            color="#FFFDF8"
            roughness={0.14}
            metalness={0.05}
          />
        </mesh>

        {/* Stepped central display risers */}
        <mesh position={[0, 1.03, 0]} receiveShadow>
          <cylinderGeometry args={[1.38, 1.42, 0.08, 48]} />
          <meshStandardMaterial map={islandMarble} color="#FAF3E6" roughness={0.18} />
        </mesh>
        <mesh position={[0, 1.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.015, 10, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Inner crown riser */}
        <mesh position={[0, 1.13, 0]} receiveShadow>
          <cylinderGeometry args={[0.42, 0.46, 0.14, 36]} />
          <meshStandardMaterial color="#FBF5EA" roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.13, 0.92]} receiveShadow>
          <cylinderGeometry args={[0.26, 0.28, 0.11, 28]} />
          <meshStandardMaterial color="#FBF5EA" roughness={0.2} />
        </mesh>
      </group>

      {/* ===================== REAR VELORA PERFUMES BRANDING WALL ===================== */}
      <group position={[0, 0, -10.05]}>
        {/* Subtle champagne-gold architectural frame behind dark plaque */}
        <mesh position={[0, 2.65, 0.01]}>
          <boxGeometry args={[4.52, 3.42, 0.04]} />
          <meshStandardMaterial color="#C9A256" metalness={0.85} roughness={0.24} />
        </mesh>

        {/* Grand central dark-luxury illuminated branding plaque */}
        <mesh position={[0, 2.65, 0.035]}>
          <planeGeometry args={[4.4, 3.3]} />
          <meshStandardMaterial
            map={brandWallTex}
            emissive="#FFE7B8"
            emissiveMap={brandWallTex}
            emissiveIntensity={0.45}
            roughness={0.28}
            metalness={0.12}
          />
        </mesh>

        {/* Gold arch frame around VELORA sign */}
        <mesh position={[0, 2.65, 0.04]}>
          <ringGeometry args={[2.32, 2.4, 48, 1, 0, Math.PI]} />
          <meshStandardMaterial
            color="#E5C77D"
            metalness={0.86}
            roughness={0.2}
            emissive="#FFE1A6"
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Fluted gold vertical accent columns flanking the VELORA arch */}
        {[-2.85, -2.55, 2.55, 2.85].map((cx, i) => (
          <mesh key={i} position={[cx, 2.7, 0.05]}>
            <boxGeometry args={[0.14, 5.2, 0.12]} />
            <meshStandardMaterial color="#D4B26A" metalness={0.78} roughness={0.28} />
          </mesh>
        ))}

        {/* Two Rear Hero Arch Vitrine Showcases (x = ±4.55) */}
        {[-4.55, 4.55].map((hx, idx) => (
          <group key={idx} position={[hx, 0, 0.45]}>
            {/* Backlit cream arch backing */}
            <mesh position={[0, 2.45, -0.3]}>
              <planeGeometry args={[1.9, 3.8]} />
              <meshStandardMaterial
                color="#FFF5E4"
                emissive="#FFE6BC"
                emissiveIntensity={0.38}
                roughness={0.4}
              />
            </mesh>
            {/* Gold frame */}
            <mesh position={[0, 2.45, -0.28]}>
              <boxGeometry args={[2.04, 3.92, 0.04]} />
              <meshStandardMaterial color="#C9A256" metalness={0.82} roughness={0.26} wireframe={false} transparent opacity={0.12} />
            </mesh>
            {/* Marble showcase console */}
            <mesh position={[0, 0.58, 0.35]} castShadow receiveShadow>
              <boxGeometry args={[1.7, 1.16, 0.85]} />
              <meshStandardMaterial map={islandMarble} color="#F7EFE2" roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.18, 0.35]}>
              <boxGeometry args={[1.76, 0.05, 0.9]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
            </mesh>
            <pointLight position={[0, 2.1, 0.5]} intensity={1.1} distance={4} color="#FFE4B5" />
          </group>
        ))}
      </group>

      {/* Sculpted Boutique Trees flanking the VELORA Logo */}
      <BoutiqueTree position={[-2.85, 0, -8.7]} />
      <BoutiqueTree position={[2.85, 0, -8.7]} />

      {/* ===================== SIDE PILASTER SCONCES ===================== */}
      {sconcePositions.map(([sx, sy, sz], i) => (
        <group key={i} position={[sx, sy, sz]}>
          <mesh>
            <boxGeometry args={[0.12, 0.85, 0.16]} />
            <meshStandardMaterial
              color="#FFF2D6"
              emissive="#FFDFA3"
              emissiveIntensity={1.4}
            />
          </mesh>
          <mesh position={[sx < 0 ? 0.04 : -0.04, 0, 0]}>
            <boxGeometry args={[0.04, 0.92, 0.22]} />
            <meshStandardMaterial color="#C9A256" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* ===================== MARBLE DISPLAY PEDESTALS & BLUSH ROSE URNS ===================== */}
      {pedestalPositions.map(([px, py, pz, hasFlowers], i) => (
        <group key={i} position={[px, py, pz]}>
          {/* Floor LED halo */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[1.08, 0.03, 1.08]} />
            <meshStandardMaterial
              color="#FFE6B5"
              emissive="#FFD78E"
              emissiveIntensity={1.5}
            />
          </mesh>
          {/* Marble body */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 0.88, 1.0]} />
            <meshStandardMaterial map={islandMarble} color="#FBF4E8" roughness={0.2} />
          </mesh>
          {/* Champagne gold countertop collar */}
          <mesh position={[0, 0.91, 0]}>
            <boxGeometry args={[1.06, 0.06, 1.06]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.22} />
          </mesh>
          {hasFlowers && (
            <FloralArrangement
              position={[px < 0 ? -0.24 : 0.24, 0.94, 0.22]}
              scale={0.78}
            />
          )}
        </group>
      ))}

      {/* ===================== GRAND GLASS ENTRANCE DOORS (z = +10.5) ===================== */}
      <group position={[0, 0, 10.45]}>
        {/* Left & Right entrance walls */}
        <mesh position={[-5.35, 2.75, 0]}>
          <boxGeometry args={[5.5, 5.5, 0.25]} />
          <meshStandardMaterial color="#EFE3D0" roughness={0.5} />
        </mesh>
        <mesh position={[5.35, 2.75, 0]}>
          <boxGeometry args={[5.5, 5.5, 0.25]} />
          <meshStandardMaterial color="#EFE3D0" roughness={0.5} />
        </mesh>
        {/* Header lintel */}
        <mesh position={[0, 4.75, 0]}>
          <boxGeometry args={[5.2, 1.5, 0.25]} />
          <meshStandardMaterial color="#EFE3D0" roughness={0.5} />
        </mesh>

        {/* Gold entrance portal frame */}
        <mesh position={[-2.55, 2.1, 0]}>
          <boxGeometry args={[0.14, 4.2, 0.28]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[2.55, 2.1, 0]}>
          <boxGeometry args={[0.14, 4.2, 0.28]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 4.08, 0]}>
          <boxGeometry args={[5.25, 0.14, 0.28]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>

        {/* Double Glass Doors (slightly invitingly angled) */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 2.45, 2.0, 0]}
            rotation={[0, side * -0.22, 0]}
          >
            <mesh position={[-side * 1.18, 0, 0]}>
              <boxGeometry args={[2.3, 3.95, 0.05]} />
              <meshPhysicalMaterial
                color="#FFF9EE"
                transparent
                opacity={0.28}
                roughness={0.08}
                metalness={0.1}
                ior={1.5}
              />
            </mesh>
            {/* Gold outer stiles & brass push handle */}
            <mesh position={[-side * 2.28, 0, 0]}>
              <boxGeometry args={[0.08, 3.98, 0.09]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[-side * 2.05, -0.1, -0.09]}>
              <cylinderGeometry args={[0.022, 0.022, 1.35, 16]} />
              <meshStandardMaterial color="#E5C77D" metalness={0.92} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* Warm dusk exterior backdrop visible outside glass entrance */}
        <mesh position={[0, 2.5, 2.2]}>
          <planeGeometry args={[14, 7]} />
          <meshBasicMaterial color="#3A281A" />
        </mesh>
      </group>
    </group>
  );
}
