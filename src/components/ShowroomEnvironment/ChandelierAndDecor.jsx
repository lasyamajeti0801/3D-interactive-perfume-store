import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Multi-tiered crystal chandelier hanging above the central circular marble island,
 * matching the reference videos & luxury boutique photos.
 */
export function CrystalChandelier({ position = [0, 5.4, -0.2] }) {
  const groupRef = useRef();

  const crystals = useMemo(() => {
    const items = [];
    const tiers = [
      { radius: 1.55, count: 28, yOffset: -0.45, length: 0.55 },
      { radius: 1.15, count: 22, yOffset: -0.82, length: 0.65 },
      { radius: 0.75, count: 16, yOffset: -1.18, length: 0.62 },
      { radius: 0.36, count: 10, yOffset: -1.48, length: 0.52 },
    ];
    tiers.forEach((tier, tIdx) => {
      for (let i = 0; i < tier.count; i++) {
        const angle = (i / tier.count) * Math.PI * 2 + tIdx * 0.2;
        items.push({
          x: Math.cos(angle) * tier.radius,
          z: Math.sin(angle) * tier.radius,
          y: tier.yOffset - (i % 2) * 0.12,
          length: tier.length + (i % 3) * 0.08,
          key: `${tIdx}-${i}`,
        });
      }
    });
    return items;
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    <group position={position} ref={groupRef}>
      {/* Ceiling brass medallion */}
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[1.75, 1.75, 0.08, 48]} />
        <meshStandardMaterial color="#DFBE7E" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Concentric champagne-gold suspension rings */}
      {[1.55, 1.15, 0.75, 0.36].map((r, idx) => (
        <mesh
          key={r}
          position={[0, -0.18 - idx * 0.34, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[r, 0.025, 12, 48]} />
          <meshStandardMaterial
            color="#E5C77D"
            metalness={0.9}
            roughness={0.18}
            emissive="#FFE4A0"
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}

      {/* Warm internal chandelier glow */}
      <pointLight
        position={[0, -1.0, 0]}
        intensity={4.2}
        distance={14}
        decay={1.6}
        color="#FFE3B3"
      />

      {/* Hanging crystal prisms (zero-pass reflective crystal material for 60fps showroom) */}
      {crystals.map((c) => (
        <mesh key={c.key} position={[c.x, c.y, c.z]}>
          <octahedronGeometry args={[0.048, 0]} />
          <meshPhysicalMaterial
            color="#FFFDF8"
            emissive="#FFE7BA"
            emissiveIntensity={0.4}
            roughness={0.05}
            metalness={0.28}
            transparent
            opacity={0.78}
            clearcoat={1}
            clearcoatRoughness={0.04}
          />
        </mesh>
      ))}

      {/* Central finial crystal */}
      <mesh position={[0, -1.85, 0]} scale={[1, 2.2, 1]}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshPhysicalMaterial
          color="#FFFDF8"
          emissive="#FFE3A8"
          emissiveIntensity={0.45}
          roughness={0.05}
          metalness={0.2}
        />
      </mesh>
    </group>
  );
}

/**
 * Gold urn with blush pink roses, matching the reference photos & videos.
 */
export function FloralArrangement({ position = [0, 0, 0], scale = 1 }) {
  const roseOffsets = useMemo(
    () => [
      [0, 0.48, 0, '#F4BAC3'],
      [0.14, 0.44, 0.08, '#EFA4B0'],
      [-0.14, 0.44, 0.09, '#F7CBD2'],
      [0.09, 0.43, -0.14, '#E895A4'],
      [-0.12, 0.42, -0.11, '#F6C2CA'],
      [0.2, 0.36, -0.02, '#F2B2BC'],
      [-0.2, 0.37, 0.02, '#EBA0AD'],
      [0.0, 0.37, 0.2, '#F9D6DC'],
      [0.02, 0.36, -0.2, '#E895A4'],
    ],
    []
  );

  return (
    <group position={position} scale={scale}>
      {/* Champagne gold pedestal vase */}
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.11, 0.28, 24]} />
        <meshStandardMaterial color="#C9A256" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <torusGeometry args={[0.16, 0.018, 10, 28]} />
        <meshStandardMaterial color="#E5C77D" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Foliage base */}
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.21, 14, 12]} />
        <meshStandardMaterial color="#4C6444" roughness={0.75} />
      </mesh>
      {/* Blush pink roses */}
      {roseOffsets.map(([rx, ry, rz, color], idx) => (
        <mesh key={idx} position={[rx, ry, rz]} castShadow>
          <dodecahedronGeometry args={[0.088, 1]} />
          <meshStandardMaterial color={color} roughness={0.48} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Indoor decorative boutique tree in a brushed champagne-gold planter,
 * flanking the VELORA PERFUMES rear branding wall.
 */
export function BoutiqueTree({ position = [0, 0, 0] }) {
  const canopies = useMemo(
    () => [
      [0, 2.35, 0, 0.42],
      [0.24, 2.15, 0.16, 0.32],
      [-0.25, 2.2, 0.12, 0.34],
      [0.12, 2.08, -0.24, 0.31],
      [-0.18, 2.05, -0.2, 0.29],
      [0, 2.65, 0.05, 0.28],
    ],
    []
  );

  return (
    <group position={position}>
      {/* Planter pot */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.34, 0.64, 28]} />
        <meshStandardMaterial color="#C8A96E" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.63, 0]}>
        <cylinderGeometry args={[0.39, 0.39, 0.03, 28]} />
        <meshStandardMaterial color="#3B2B1E" roughness={0.9} />
      </mesh>
      {/* Sculpted trunk */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.08, 1.5, 12]} />
        <meshStandardMaterial color="#4B3828" roughness={0.85} />
      </mesh>
      {/* Lush deep-olive foliage clusters */}
      {canopies.map(([cx, cy, cz, r], i) => (
        <mesh key={i} position={[cx, cy, cz]} castShadow>
          <dodecahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color="#2C422B" roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
}
