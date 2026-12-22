import React, { useMemo } from 'react';
import * as THREE from 'three';
import { COLLECTIONS } from '../../data/collections';
import { getCollectionSignTexture, getMarbleTexture } from '../../utils/textures';

/**
 * Illuminated arched perfume display alcoves lining the left and right walls.
 * Left wall: Floral, Woody, Fresh (15 perfumes total).
 * Right wall: Luxury, Signature, Exclusive (15 perfumes total).
 */
export function PerfumeShelves() {
  const marbleTex = useMemo(() => getMarbleTexture('island'), []);

  // Custom arched molding frame geometry
  const archShape = useMemo(() => {
    const outerW = 1.65;
    const innerW = 1.48;
    const straightH = 2.6;

    const shape = new THREE.Shape();
    shape.moveTo(-outerW, 0);
    shape.lineTo(-outerW, straightH);
    shape.absarc(0, straightH, outerW, Math.PI, 0, true);
    shape.lineTo(outerW, 0);
    shape.lineTo(innerW, 0);
    shape.lineTo(innerW, straightH);
    shape.absarc(0, straightH, innerW, 0, Math.PI, false);
    shape.lineTo(-innerW, 0);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 32,
    });
  }, []);

  const archBackShape = useMemo(() => {
    const w = 1.5;
    const straightH = 2.6;
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    s.lineTo(-w, straightH);
    s.absarc(0, straightH, w, Math.PI, 0, true);
    s.lineTo(w, 0);
    s.closePath();
    return new THREE.ShapeGeometry(s, 32);
  }, []);

  return (
    <group>
      {COLLECTIONS.map((col) => {
        const isLeft = col.side === 'left';
        const wallX = isLeft ? -7.95 : 7.95;
        const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
        const signTex = getCollectionSignTexture(col);

        return (
          <group
            key={col.id}
            position={[wallX, 0, col.zCenter]}
            rotation={[0, rotY, 0]}
          >
            {/* Warm backlit recessed ivory arch backdrop */}
            <mesh position={[0, 0.72, 0.04]} geometry={archBackShape}>
              <meshStandardMaterial
                color="#FFF6E8"
                emissive="#FFE4B8"
                emissiveIntensity={0.42}
                roughness={0.38}
              />
            </mesh>

            {/* Champagne-gold arched frame molding */}
            <mesh position={[0, 0.72, 0.02]} geometry={archShape}>
              <meshStandardMaterial
                color="#D4AF37"
                metalness={0.86}
                roughness={0.22}
              />
            </mesh>

            {/* Base ivory & gold console cabinet */}
            <mesh position={[0, 0.36, 0.42]} castShadow receiveShadow>
              <boxGeometry args={[3.25, 0.72, 0.86]} />
              <meshStandardMaterial
                map={marbleTex}
                color="#F6EDE0"
                roughness={0.28}
              />
            </mesh>
            {/* Cabinet gold trim */}
            <mesh position={[0, 0.73, 0.42]}>
              <boxGeometry args={[3.32, 0.05, 0.92]} />
              <meshStandardMaterial
                color="#C9A256"
                metalness={0.85}
                roughness={0.24}
              />
            </mesh>

            {/* Lower eye-level illuminated shelf (y = 1.21 -> bottle base at 1.24) */}
            <group position={[0, 1.21, 0.56]}>
              <mesh receiveShadow>
                <boxGeometry args={[2.92, 0.055, 0.58]} />
                <meshStandardMaterial
                  color="#FFF9EE"
                  roughness={0.18}
                  metalness={0.12}
                />
              </mesh>
              {/* Front gold edge */}
              <mesh position={[0, 0, 0.295]}>
                <boxGeometry args={[2.94, 0.058, 0.02]} />
                <meshStandardMaterial
                  color="#D4AF37"
                  metalness={0.9}
                  roughness={0.18}
                />
              </mesh>
              {/* Under-shelf warm LED light bar */}
              <mesh position={[0, -0.032, 0]}>
                <boxGeometry args={[2.75, 0.014, 0.06]} />
                <meshStandardMaterial
                  color="#FFF2D6"
                  emissive="#FFD893"
                  emissiveIntensity={2.0}
                />
              </mesh>
            </group>

            {/* Upper featured illuminated shelf (y = 1.95 -> bottle base at 1.98) */}
            <group position={[0, 1.95, 0.56]}>
              <mesh receiveShadow>
                <boxGeometry args={[2.52, 0.055, 0.55]} />
                <meshStandardMaterial
                  color="#FFF9EE"
                  roughness={0.18}
                  metalness={0.12}
                />
              </mesh>
              <mesh position={[0, 0, 0.28]}>
                <boxGeometry args={[2.54, 0.058, 0.02]} />
                <meshStandardMaterial
                  color="#D4AF37"
                  metalness={0.9}
                  roughness={0.18}
                />
              </mesh>
              <mesh position={[0, -0.032, 0]}>
                <boxGeometry args={[2.35, 0.014, 0.06]} />
                <meshStandardMaterial
                  color="#FFF2D6"
                  emissive="#FFD893"
                  emissiveIntensity={2.0}
                />
              </mesh>
            </group>

            {/* Collection Signage Plaque at Arch Crown */}
            <group position={[0, 2.95, 0.14]}>
              <mesh>
                <boxGeometry args={[1.98, 0.52, 0.05]} />
                <meshStandardMaterial
                  color="#C9A256"
                  metalness={0.85}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[1.9, 0.45]} />
                <meshStandardMaterial
                  map={signTex}
                  emissive="#FFF3DC"
                  emissiveMap={signTex}
                  emissiveIntensity={0.24}
                  roughness={0.35}
                />
              </mesh>
            </group>

            {/* Soft alcove spotlight */}
            <pointLight
              position={[0, 2.7, 1.15]}
              intensity={1.3}
              distance={5.5}
              decay={1.8}
              color="#FFE5BA"
            />
          </group>
        );
      })}
    </group>
  );
}
