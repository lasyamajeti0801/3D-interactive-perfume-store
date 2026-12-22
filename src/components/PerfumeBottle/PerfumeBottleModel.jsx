import React, { Component, Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getBottleLabelTexture } from '../../utils/textures';

// ErrorBoundary for optional drop-in custom GLB replacement
class GlbErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function CustomGlbBottle({ url, scale = 1 }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={scale} />;
}

const bottleGeometryCache = new Map();

/**
 * Generates and caches shared lathe / extruded Three.js geometries per bottle silhouette
 * so all 44 showroom bottles reuse geometry buffers with zero duplicate allocation.
 */
function useBottleGeometries(bodyShape) {
  return useMemo(() => {
    if (bottleGeometryCache.has(bodyShape)) {
      return bottleGeometryCache.get(bodyShape);
    }
    let bodyGeo;
    let liquidGeo;
    let labelZ = 0.088;
    let labelY = 0.14;
    let labelWidth = 0.125;
    let labelHeight = 0.095;
    let neckY = 0.285;

    switch (bodyShape) {
      case 'amphora': {
        const pts = [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.072, 0),
          new THREE.Vector2(0.095, 0.08),
          new THREE.Vector2(0.088, 0.17),
          new THREE.Vector2(0.056, 0.24),
          new THREE.Vector2(0.036, 0.28),
          new THREE.Vector2(0.001, 0.28),
        ];
        bodyGeo = new THREE.LatheGeometry(pts, 36);
        liquidGeo = new THREE.LatheGeometry(
          pts.map((p) => new THREE.Vector2(p.x * 0.84, p.y * 0.86 + 0.014)),
          28
        );
        labelZ = 0.091;
        labelY = 0.135;
        neckY = 0.28;
        break;
      }

      case 'teardrop': {
        const pts = [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.082, 0.01),
          new THREE.Vector2(0.105, 0.08),
          new THREE.Vector2(0.085, 0.17),
          new THREE.Vector2(0.045, 0.24),
          new THREE.Vector2(0.03, 0.285),
          new THREE.Vector2(0.001, 0.285),
        ];
        bodyGeo = new THREE.LatheGeometry(pts, 36);
        liquidGeo = new THREE.LatheGeometry(
          pts.map((p) => new THREE.Vector2(p.x * 0.84, p.y * 0.84 + 0.015)),
          28
        );
        labelZ = 0.096;
        labelY = 0.115;
        neckY = 0.285;
        break;
      }

      case 'lotus-bud': {
        const pts = [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.068, 0.01),
          new THREE.Vector2(0.106, 0.1),
          new THREE.Vector2(0.096, 0.19),
          new THREE.Vector2(0.048, 0.265),
          new THREE.Vector2(0.032, 0.285),
          new THREE.Vector2(0.001, 0.285),
        ];
        bodyGeo = new THREE.LatheGeometry(pts, 12); // 12 sculpted petal ribs
        liquidGeo = new THREE.LatheGeometry(
          pts.map((p) => new THREE.Vector2(p.x * 0.83, p.y * 0.84 + 0.015)),
          12
        );
        labelZ = 0.102;
        labelY = 0.135;
        neckY = 0.285;
        break;
      }

      case 'sphere-orb': {
        bodyGeo = new THREE.SphereGeometry(0.118, 36, 28);
        bodyGeo.translate(0, 0.135, 0);
        liquidGeo = new THREE.SphereGeometry(0.096, 28, 22);
        liquidGeo.translate(0, 0.132, 0);
        labelZ = 0.118;
        labelY = 0.135;
        labelWidth = 0.11;
        labelHeight = 0.082;
        neckY = 0.252;
        break;
      }

      case 'diamond-prism': {
        bodyGeo = new THREE.CylinderGeometry(0.068, 0.086, 0.26, 6);
        bodyGeo.translate(0, 0.135, 0);
        liquidGeo = new THREE.CylinderGeometry(0.056, 0.072, 0.21, 6);
        liquidGeo.translate(0, 0.125, 0);
        labelZ = 0.078;
        labelY = 0.135;
        labelWidth = 0.095;
        neckY = 0.265;
        break;
      }

      case 'emerald-cut': {
        const w = 0.095;
        const h = 0.26;
        const c = 0.028;
        const shape = new THREE.Shape();
        shape.moveTo(-w + c, 0);
        shape.lineTo(w - c, 0);
        shape.lineTo(w, c);
        shape.lineTo(w, h - c);
        shape.lineTo(w - c, h);
        shape.lineTo(-w + c, h);
        shape.lineTo(-w, h - c);
        shape.lineTo(-w, c);
        shape.closePath();

        bodyGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.11,
          bevelEnabled: true,
          bevelThickness: 0.014,
          bevelSize: 0.012,
          bevelSegments: 2,
        });
        bodyGeo.translate(0, 0.01, -0.055);
        liquidGeo = new THREE.BoxGeometry(0.155, 0.2, 0.082);
        liquidGeo.translate(0, 0.125, 0);
        labelZ = 0.07;
        labelY = 0.14;
        neckY = 0.28;
        break;
      }

      case 'arch-medallion': {
        const w = 0.095;
        const h = 0.18;
        const shape = new THREE.Shape();
        shape.moveTo(-w, 0);
        shape.lineTo(w, 0);
        shape.lineTo(w, h);
        shape.absarc(0, h, w, 0, Math.PI, false);
        shape.closePath();

        bodyGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.095,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.01,
          bevelSegments: 3,
          curveSegments: 28,
        });
        bodyGeo.translate(0, 0.01, -0.0475);
        liquidGeo = new THREE.CylinderGeometry(0.076, 0.076, 0.19, 24);
        liquidGeo.scale(1.0, 1.0, 0.52);
        liquidGeo.translate(0, 0.12, 0);
        labelZ = 0.061;
        labelY = 0.135;
        neckY = 0.285;
        break;
      }

      case 'oval-cabochon': {
        bodyGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.25, 36);
        bodyGeo.scale(1.15, 1, 0.62);
        bodyGeo.translate(0, 0.135, 0);
        liquidGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.2, 28);
        liquidGeo.scale(1.14, 1, 0.6);
        liquidGeo.translate(0, 0.125, 0);
        labelZ = 0.061;
        labelY = 0.135;
        neckY = 0.265;
        break;
      }

      case 'tapered-obelisk': {
        bodyGeo = new THREE.CylinderGeometry(0.058, 0.098, 0.28, 4);
        bodyGeo.rotateY(Math.PI / 4);
        bodyGeo.translate(0, 0.145, 0);
        liquidGeo = new THREE.CylinderGeometry(0.048, 0.082, 0.22, 4);
        liquidGeo.rotateY(Math.PI / 4);
        liquidGeo.translate(0, 0.13, 0);
        labelZ = 0.062;
        labelY = 0.13;
        labelWidth = 0.09;
        neckY = 0.285;
        break;
      }

      case 'twist-spire': {
        bodyGeo = new THREE.CylinderGeometry(0.068, 0.092, 0.275, 8);
        bodyGeo.translate(0, 0.14, 0);
        liquidGeo = new THREE.CylinderGeometry(0.055, 0.076, 0.215, 8);
        liquidGeo.translate(0, 0.13, 0);
        labelZ = 0.079;
        labelY = 0.135;
        labelWidth = 0.095;
        neckY = 0.28;
        break;
      }

      case 'fluted-column': {
        bodyGeo = new THREE.CylinderGeometry(0.086, 0.086, 0.27, 20);
        bodyGeo.translate(0, 0.14, 0);
        liquidGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.22, 20);
        liquidGeo.translate(0, 0.13, 0);
        labelZ = 0.087;
        labelY = 0.14;
        neckY = 0.278;
        break;
      }

      case 'double-step': {
        bodyGeo = new THREE.BoxGeometry(0.165, 0.25, 0.105);
        bodyGeo.translate(0, 0.13, 0);
        liquidGeo = new THREE.BoxGeometry(0.138, 0.2, 0.082);
        liquidGeo.translate(0, 0.125, 0);
        labelZ = 0.054;
        labelY = 0.135;
        neckY = 0.265;
        break;
      }

      case 'chalice-crest': {
        const pts = [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.072, 0),
          new THREE.Vector2(0.066, 0.05),
          new THREE.Vector2(0.104, 0.19),
          new THREE.Vector2(0.095, 0.255),
          new THREE.Vector2(0.036, 0.28),
          new THREE.Vector2(0.001, 0.28),
        ];
        bodyGeo = new THREE.LatheGeometry(pts, 32);
        liquidGeo = new THREE.LatheGeometry(
          pts.map((p) => new THREE.Vector2(p.x * 0.84, p.y * 0.84 + 0.015)),
          24
        );
        labelZ = 0.092;
        labelY = 0.15;
        neckY = 0.28;
        break;
      }

      case 'crown-decanter': {
        bodyGeo = new THREE.CylinderGeometry(0.105, 0.086, 0.25, 10);
        bodyGeo.translate(0, 0.135, 0);
        liquidGeo = new THREE.CylinderGeometry(0.088, 0.072, 0.2, 10);
        liquidGeo.translate(0, 0.125, 0);
        labelZ = 0.094;
        labelY = 0.135;
        neckY = 0.265;
        break;
      }

      case 'pillow-flask':
      default: {
        const w = 0.098;
        const h = 0.23;
        const r = 0.036;
        const shape = new THREE.Shape();
        shape.moveTo(-w + r, 0);
        shape.lineTo(w - r, 0);
        shape.quadraticCurveTo(w, 0, w, r);
        shape.lineTo(w, h - r);
        shape.quadraticCurveTo(w, h, w - r, h);
        shape.lineTo(-w + r, h);
        shape.quadraticCurveTo(-w, h, -w, h - r);
        shape.lineTo(-w, r);
        shape.quadraticCurveTo(-w, 0, -w + r, 0);

        bodyGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.095,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.014,
          bevelSegments: 3,
        });
        bodyGeo.translate(0, 0.015, -0.0475);
        liquidGeo = new THREE.BoxGeometry(0.16, 0.18, 0.078);
        liquidGeo.translate(0, 0.125, 0);
        labelZ = 0.067;
        labelY = 0.135;
        neckY = 0.265;
        break;
      }
    }

    const result = {
      bodyGeo,
      liquidGeo,
      labelZ,
      labelY,
      labelWidth,
      labelHeight,
      neckY,
    };
    bottleGeometryCache.set(bodyShape, result);
    return result;
  }, [bodyShape]);
}

function PerfumeCap({ capStyle, capColor, metalFinish, y }) {
  switch (capStyle) {
    case 'sphere-gem':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.055, 0]} castShadow>
            <sphereGeometry args={[0.052, 28, 24]} />
            <meshStandardMaterial color={capColor} metalness={0.86} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.036, 0.04, 0.016, 24]} />
            <meshStandardMaterial color={metalFinish} metalness={0.9} roughness={0.16} />
          </mesh>
        </group>
      );

    case 'crown-filigree':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.038, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.04, 0.076, 12]} />
            <meshStandardMaterial color={capColor} metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.088, 0]} castShadow>
            <octahedronGeometry args={[0.032, 0]} />
            <meshPhysicalMaterial
              color="#FFF9EB"
              roughness={0.05}
              metalness={0.15}
              transmission={0.7}
              ior={1.65}
            />
          </mesh>
        </group>
      );

    case 'faceted-crystal':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <dodecahedronGeometry args={[0.052, 0]} />
            <meshPhysicalMaterial
              color={capColor}
              roughness={0.06}
              metalness={0.1}
              transmission={0.75}
              thickness={0.18}
              ior={1.62}
            />
          </mesh>
        </group>
      );

    case 'tall-cylinder':
      return (
        <mesh position={[0, y + 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.034, 0.036, 0.11, 28]} />
          <meshStandardMaterial color={capColor} metalness={0.88} roughness={0.2} />
        </mesh>
      );

    case 'flat-disc':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.062, 0.056, 0.046, 32]} />
            <meshStandardMaterial color={capColor} metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.008, 28]} />
            <meshStandardMaterial color={metalFinish} metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      );

    case 'beveled-cube':
      return (
        <mesh position={[0, y + 0.045, 0]} castShadow>
          <boxGeometry args={[0.082, 0.088, 0.082]} />
          <meshStandardMaterial color={capColor} metalness={0.62} roughness={0.26} />
        </mesh>
      );

    case 'tapered-cone':
      return (
        <mesh position={[0, y + 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.048, 0.11, 24]} />
          <meshStandardMaterial color={capColor} metalness={0.86} roughness={0.22} />
        </mesh>
      );

    case 'ring-halo':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.055, 0]} castShadow>
            <torusGeometry args={[0.042, 0.014, 14, 32]} />
            <meshStandardMaterial color={capColor} metalness={0.92} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.055, 0]}>
            <sphereGeometry args={[0.022, 18, 18]} />
            <meshStandardMaterial color="#FFF8EA" roughness={0.18} metalness={0.2} />
          </mesh>
        </group>
      );

    case 'stepped-pagoda':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.022, 0]} castShadow>
            <boxGeometry args={[0.086, 0.04, 0.07]} />
            <meshStandardMaterial color={capColor} metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.058, 0]} castShadow>
            <boxGeometry args={[0.062, 0.036, 0.052]} />
            <meshStandardMaterial color={metalFinish} metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      );

    case 'sculpted-petal':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.046, 0]} scale={[1.15, 0.85, 0.85]} castShadow>
            <dodecahedronGeometry args={[0.048, 1]} />
            <meshStandardMaterial color={capColor} metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      );

    case 'baroque-crest':
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.026, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.042, 0.05, 16]} />
            <meshStandardMaterial color={capColor} metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.068, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
            <octahedronGeometry args={[0.038, 0]} />
            <meshStandardMaterial color={metalFinish} metalness={0.94} roughness={0.14} />
          </mesh>
        </group>
      );

    case 'dome-pearl':
    default:
      return (
        <mesh position={[0, y + 0.042, 0]} castShadow>
          <sphereGeometry args={[0.046, 28, 24]} />
          <meshPhysicalMaterial
            color={capColor}
            roughness={0.16}
            metalness={0.12}
            clearcoat={0.9}
          />
        </mesh>
      );
  }
}

function ProceduralPerfumeBottle({ perfume, highDetail = false }) {
  const { design } = perfume;
  const {
    bodyGeo,
    liquidGeo,
    labelZ,
    labelY,
    labelWidth,
    labelHeight,
    neckY,
  } = useBottleGeometries(design.bodyShape);

  const labelTex = useMemo(() => getBottleLabelTexture(perfume), [perfume]);

  return (
    <group scale={design.scale || [1, 1, 1]}>
      {/* Heavy crystal glass base plinth */}
      <mesh position={[0, 0.008, 0]}>
        <cylinderGeometry args={[0.072, 0.076, 0.016, 24]} />
        <meshStandardMaterial
          color={design.metalFinish}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Inner colored perfume liquid core */}
      <mesh geometry={liquidGeo} renderOrder={1}>
        {highDetail ? (
          <meshPhysicalMaterial
            color={design.liquidColor}
            roughness={0.14}
            metalness={0.05}
            transparent
            opacity={0.86}
            clearcoat={0.7}
          />
        ) : (
          <meshStandardMaterial
            color={design.liquidColor}
            roughness={0.16}
            metalness={0.1}
            transparent
            opacity={0.86}
          />
        )}
      </mesh>

      {/* Internal gold atomizer dip tube */}
      <mesh position={[0, neckY * 0.5, 0]}>
        <cylinderGeometry args={[0.003, 0.003, neckY * 0.88, 8]} />
        <meshStandardMaterial color="#E5C77D" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Outer translucent sculpted glass bottle */}
      <mesh geometry={bodyGeo} castShadow={highDetail} renderOrder={2}>
        {highDetail ? (
          <meshPhysicalMaterial
            color={design.glassTint}
            roughness={0.06}
            metalness={0.05}
            transmission={0.62}
            thickness={0.18}
            ior={1.52}
            transparent
            opacity={0.92}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        ) : (
          <meshStandardMaterial
            color={design.glassTint}
            roughness={0.09}
            metalness={0.18}
            transparent
            opacity={0.48}
          />
        )}
      </mesh>

      {/* Metallic atomizer neck collar */}
      <mesh position={[0, neckY + 0.02, 0]}>
        <cylinderGeometry args={[0.032, 0.038, 0.044, 24]} />
        <meshStandardMaterial
          color={design.metalFinish}
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>

      {/* Sculpted bottle cap */}
      <PerfumeCap
        capStyle={design.capStyle}
        capColor={design.capColor}
        metalFinish={design.metalFinish}
        y={neckY + 0.042}
      />

      {/* Embossed Gold-Foiled Front Label */}
      <mesh position={[0, labelY, labelZ]}>
        <planeGeometry args={[labelWidth, labelHeight]} />
        <meshStandardMaterial
          map={labelTex}
          roughness={0.32}
          metalness={0.12}
        />
      </mesh>

      {/* Gold rear medallion crest so 360° back inspection looks refined */}
      <mesh position={[0, labelY, -labelZ]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.026, 20]} />
        <meshStandardMaterial
          color={design.metalFinish}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/**
 * Unified perfume bottle component.
 * Uses custom GLB automatically if `perfume.hasCustomGlb` is enabled and present,
 * otherwise renders the bespoke procedural Three.js bottle architecture.
 */
export function PerfumeBottleModel({
  perfume,
  highDetail = false,
  scale = 1,
}) {
  const procedural = (
    <ProceduralPerfumeBottle perfume={perfume} highDetail={highDetail} />
  );

  if (perfume.hasCustomGlb && perfume.modelPath) {
    return (
      <group scale={scale}>
        <GlbErrorBoundary fallback={procedural}>
          <Suspense fallback={procedural}>
            <CustomGlbBottle url={perfume.modelPath} />
          </Suspense>
        </GlbErrorBoundary>
      </group>
    );
  }

  return <group scale={scale}>{procedural}</group>;
}
