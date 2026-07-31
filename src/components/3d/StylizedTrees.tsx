import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Seeded random helper for consistent variations
function seededRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

// Common props for wind sway
interface TreeProps {
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  type?: 'mango' | 'jackfruit' | 'rain' | 'banyan' | 'bamboo' | 'banana' | 'coconut';
}

/* =========================================================================
   1. MANGO TREE (Aam Gach)
   Thick natural trunk with 3 branching limbs, lush multi-sphere canopy,
   floating leaf accents, and base rocks/grass.
   ========================================================================= */
export const MangoTree: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const foliageRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (foliageRef.current) {
      const t = state.clock.getElapsedTime();
      foliageRef.current.rotation.z = Math.sin(t * 1.2 + position[0]) * 0.03;
      foliageRef.current.rotation.x = Math.cos(t * 1.0 + position[2]) * 0.02;
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      {/* Base Grass & Rocks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[1.8, 10]} />
        <meshStandardMaterial color="#15803d" roughness={0.9} />
      </mesh>
      {[-1.2, 1.1, -0.8].map((x, i) => (
        <mesh key={i} position={[x, 0.2, (i % 2 === 0 ? 0.9 : -0.9)]}>
          <dodecahedronGeometry args={[0.3 + (i % 2) * 0.15, 0]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.8} />
        </mesh>
      ))}

      {/* Trunk - Main twisted stem */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.75, 3.6, 8]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>

      {/* Main Branches splitting off */}
      <mesh position={[-0.6, 3.4, 0.3]} rotation={[0.4, 0, 0.6]} castShadow>
        <cylinderGeometry args={[0.28, 0.4, 1.8, 7]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0.7, 3.3, -0.4]} rotation={[-0.3, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.25, 0.38, 1.9, 7]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0.2, 3.6, 0.7]} rotation={[0.5, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.22, 0.32, 1.6, 7]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>

      {/* Dense Leafy Canopy Clouds (Multi-layered Low-Poly Foliage) */}
      <group ref={foliageRef} position={[0, 4.8, 0]}>
        {/* Central Crown */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <dodecahedronGeometry args={[2.2, 1]} />
          <meshStandardMaterial color="#16a34a" roughness={0.7} />
        </mesh>
        {/* Branch Clusters */}
        <mesh position={[-1.3, 0.2, 0.6]} castShadow>
          <dodecahedronGeometry args={[1.7, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.75} />
        </mesh>
        <mesh position={[1.4, 0.3, -0.7]} castShadow>
          <dodecahedronGeometry args={[1.6, 1]} />
          <meshStandardMaterial color="#22c55e" roughness={0.7} />
        </mesh>
        <mesh position={[0.4, 0.1, 1.4]} castShadow>
          <dodecahedronGeometry args={[1.5, 1]} />
          <meshStandardMaterial color="#166534" roughness={0.8} />
        </mesh>
        <mesh position={[-0.5, 0.5, -1.3]} castShadow>
          <dodecahedronGeometry args={[1.6, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.72} />
        </mesh>

        {/* Small Yellow Mango Fruit Accents */}
        {[
          [-1.1, -0.8, 0.9], [1.2, -0.6, -0.8], [0.3, -0.9, 1.2], [-0.4, -0.7, -1.1]
        ].map((mPos, idx) => (
          <mesh key={idx} position={mPos as [number, number, number]}>
            <sphereGeometry args={[0.18, 6, 6]} />
            <meshStandardMaterial color="#facc15" roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* =========================================================================
   2. JACKFRUIT TREE (Kathal Gach)
   Broad sturdy trunk with heavy dark green canopy clouds and jackfruit bumps.
   ========================================================================= */
export const JackfruitTree: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const foliageRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (foliageRef.current) {
      const t = state.clock.getElapsedTime();
      foliageRef.current.rotation.z = Math.sin(t * 0.9 + position[0]) * 0.02;
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      {/* Base Mounded Soil */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
        <circleGeometry args={[2.0, 10]} />
        <meshStandardMaterial color="#14532d" roughness={0.95} />
      </mesh>

      {/* Thick Broad Trunk */}
      <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.9, 4.0, 8]} />
        <meshStandardMaterial color="#381b0a" roughness={0.9} />
      </mesh>

      {/* Jackfruit Bumps growing directly on trunk */}
      {[
        [0.45, 1.5, 0.2], [-0.5, 2.2, -0.1], [0.1, 2.8, 0.45]
      ].map((jfPos, idx) => (
        <mesh key={idx} position={jfPos as [number, number, number]}>
          <capsuleGeometry args={[0.22, 0.35, 6, 8]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.8} />
        </mesh>
      ))}

      {/* Main Branches */}
      <mesh position={[-0.8, 3.8, 0]} rotation={[0.2, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.3, 0.45, 2.2, 7]} />
        <meshStandardMaterial color="#381b0a" roughness={0.9} />
      </mesh>
      <mesh position={[0.8, 3.7, 0]} rotation={[-0.2, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.28, 0.42, 2.2, 7]} />
        <meshStandardMaterial color="#381b0a" roughness={0.9} />
      </mesh>

      {/* Dark Dense Canopy */}
      <group ref={foliageRef} position={[0, 5.2, 0]}>
        <mesh position={[0, 0.8, 0]} castShadow>
          <dodecahedronGeometry args={[2.5, 1]} />
          <meshStandardMaterial color="#14532d" roughness={0.8} />
        </mesh>
        <mesh position={[-1.5, 0, 0.5]} castShadow>
          <dodecahedronGeometry args={[1.8, 1]} />
          <meshStandardMaterial color="#166534" roughness={0.82} />
        </mesh>
        <mesh position={[1.5, 0.1, -0.4]} castShadow>
          <dodecahedronGeometry args={[1.7, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.78} />
        </mesh>
      </group>
    </group>
  );
};

/* =========================================================================
   3. COCONUT & DATE PALM TREE (Narikel & Khejur Gach)
   Tall curved ringed trunk, arched lush fan fronds & coconuts.
   ========================================================================= */
export const CoconutPalmTree: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const crownRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (crownRef.current) {
      const t = state.clock.getElapsedTime();
      crownRef.current.rotation.z = Math.sin(t * 1.4 + position[0]) * 0.04;
      crownRef.current.rotation.x = Math.cos(t * 1.1 + position[2]) * 0.03;
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      {/* Ringed Segmented Curved Trunk */}
      <group>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((seg) => {
          const y = seg * 1.05 + 0.5;
          const curveX = Math.sin(seg * 0.25) * 0.25;
          const curveZ = Math.cos(seg * 0.2) * 0.2;
          const rad = 0.45 - seg * 0.03;
          return (
            <mesh key={seg} position={[curveX, y, curveZ]} rotation={[0.04, 0, 0.04]} castShadow receiveShadow>
              <cylinderGeometry args={[rad * 0.9, rad, 1.1, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.85} />
            </mesh>
          );
        })}
      </group>

      {/* Palm Canopy Crown at top */}
      <group ref={crownRef} position={[0.8, 8.6, 0.6]}>
        {/* Coconuts Cluster */}
        {[-0.2, 0.2, 0].map((cx, i) => (
          <mesh key={i} position={[cx, -0.3, (i % 2 === 0 ? 0.2 : -0.2)]}>
            <sphereGeometry args={[0.25, 8, 8]} />
            <meshStandardMaterial color="#a16207" roughness={0.6} />
          </mesh>
        ))}

        {/* 8 Arching Fronds */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
          const radAngle = (angle * Math.PI) / 180;
          return (
            <group key={idx} rotation={[0, radAngle, 0]}>
              <mesh position={[1.5, -0.3, 0]} rotation={[0, 0, -0.35]} castShadow>
                <boxGeometry args={[3.2, 0.06, 0.5]} />
                <meshStandardMaterial color="#16a34a" roughness={0.6} side={THREE.DoubleSide} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/* =========================================================================
   4. GIANT BANYAN TREE (Bot Gach - Landmark)
   Sprawling multi-trunk tree with hanging prop roots and immense shade canopy.
   ========================================================================= */
export const BanyanTree: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const canopyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (canopyRef.current) {
      const t = state.clock.getElapsedTime();
      canopyRef.current.rotation.z = Math.sin(t * 0.6 + position[0]) * 0.015;
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      {/* Brick Circular Plinth (Bot Tola) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]}>
        <cylinderGeometry args={[5.2, 5.5, 0.3, 16]} />
        <meshStandardMaterial color="#9a3412" roughness={0.8} />
      </mesh>

      {/* Massive Central Trunk Cluster */}
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.4, 2.2, 5.0, 10]} />
        <meshStandardMaterial color="#291205" roughness={0.92} />
      </mesh>

      {/* Hanging Aerial Prop Roots */}
      {[-2.2, 2.2, -1.8, 1.8].map((rx, idx) => {
        const rz = idx % 2 === 0 ? 1.9 : -1.9;
        return (
          <group key={idx}>
            <mesh position={[rx, 2.0, rz]} castShadow>
              <cylinderGeometry args={[0.15, 0.22, 4.0, 6]} />
              <meshStandardMaterial color="#451a03" roughness={0.95} />
            </mesh>
            {/* Sprawling Limb */}
            <mesh position={[rx * 0.5, 4.2, rz * 0.5]} rotation={[0.3, 0, rx * 0.2]} castShadow>
              <cylinderGeometry args={[0.4, 0.7, 3.2, 7]} />
              <meshStandardMaterial color="#291205" roughness={0.9} />
            </mesh>
          </group>
        );
      })}

      {/* Massive Canopy Clouds (Spans 14 units wide!) */}
      <group ref={canopyRef} position={[0, 6.2, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <dodecahedronGeometry args={[4.2, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.75} />
        </mesh>
        <mesh position={[-3.2, 0.2, 1.5]} castShadow>
          <dodecahedronGeometry args={[3.2, 1]} />
          <meshStandardMaterial color="#166534" roughness={0.8} />
        </mesh>
        <mesh position={[3.5, 0.3, -1.8]} castShadow>
          <dodecahedronGeometry args={[3.0, 1]} />
          <meshStandardMaterial color="#14532d" roughness={0.82} />
        </mesh>
        <mesh position={[1.8, 0.5, 3.2]} castShadow>
          <dodecahedronGeometry args={[2.8, 1]} />
          <meshStandardMaterial color="#22c55e" roughness={0.7} />
        </mesh>
        <mesh position={[-2.2, 0.4, -3.0]} castShadow>
          <dodecahedronGeometry args={[2.9, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.78} />
        </mesh>
      </group>
    </group>
  );
};

/* =========================================================================
   5. BAMBOO CLUSTER (Bansh Bagan)
   Dense cluster of tall thin green stalks with feathery swaying tops.
   ========================================================================= */
export const BambooCluster: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.children.forEach((stalk, idx) => {
        stalk.rotation.z = Math.sin(t * 1.8 + idx + position[0]) * 0.05;
      });
    }
  });

  const stalks = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let i = 0; i < 12; i++) {
      const x = (seededRandom(i * 11) - 0.5) * 2.2;
      const z = (seededRandom(i * 13) - 0.5) * 2.2;
      const h = 5.5 + seededRandom(i * 17) * 2.5;
      list.push([x, h, z]);
    }
    return list;
  }, []);

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      <group ref={groupRef}>
        {stalks.map((st, idx) => (
          <group key={idx} position={[st[0], 0, st[2]]}>
            {/* Stalk */}
            <mesh position={[0, st[1] / 2, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.12, st[1], 6]} />
              <meshStandardMaterial color="#84cc16" roughness={0.5} />
            </mesh>
            {/* Feathery Top Foliage */}
            <mesh position={[0, st[1], 0]} castShadow>
              <dodecahedronGeometry args={[0.8, 1]} />
              <meshStandardMaterial color="#a3e635" roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/* =========================================================================
   6. BANANA TREE (Kela Gach)
   Broad paddle leaf fronds with hanging purple banana blossom.
   ========================================================================= */
export const BananaTree: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const frondsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (frondsRef.current) {
      const t = state.clock.getElapsedTime();
      frondsRef.current.rotation.z = Math.sin(t * 1.5 + position[0]) * 0.03;
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      {/* Soft Stem */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.32, 3.2, 8]} />
        <meshStandardMaterial color="#65a30d" roughness={0.6} />
      </mesh>

      {/* Large Broad Paddle Leaves */}
      <group ref={frondsRef} position={[0, 3.1, 0]}>
        {[0, 60, 120, 180, 240, 300].map((angle, idx) => {
          const rad = (angle * Math.PI) / 180;
          return (
            <group key={idx} rotation={[0, rad, 0]}>
              <mesh position={[1.2, 0, 0]} rotation={[0.2, 0, -0.3]} castShadow>
                <boxGeometry args={[2.2, 0.04, 0.8]} />
                <meshStandardMaterial color="#4d7c0f" roughness={0.5} side={THREE.DoubleSide} />
              </mesh>
            </group>
          );
        })}

        {/* Purple Blossom Pod hanging down */}
        <mesh position={[0, -0.5, 0.4]}>
          <coneGeometry args={[0.18, 0.4, 8]} />
          <meshStandardMaterial color="#701a75" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/* =========================================================================
   7. RAIN TREE / KRISHNACHURA (Umbrella Blossom Canopy)
   ========================================================================= */
export const RainTree: React.FC<TreeProps> = ({ position, scale = 1, rotationY = 0 }) => {
  const canopyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (canopyRef.current) {
      const t = state.clock.getElapsedTime();
      canopyRef.current.rotation.z = Math.sin(t * 0.8 + position[0]) * 0.02;
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.7, 4.4, 8]} />
        <meshStandardMaterial color="#3f2305" roughness={0.9} />
      </mesh>

      {/* Wide Spreading Branches */}
      <mesh position={[-1.2, 4.2, 0]} rotation={[0.2, 0, 0.7]} castShadow>
        <cylinderGeometry args={[0.25, 0.4, 2.6, 7]} />
        <meshStandardMaterial color="#3f2305" roughness={0.9} />
      </mesh>
      <mesh position={[1.2, 4.2, 0]} rotation={[-0.2, 0, -0.7]} castShadow>
        <cylinderGeometry args={[0.25, 0.4, 2.6, 7]} />
        <meshStandardMaterial color="#3f2305" roughness={0.9} />
      </mesh>

      {/* Umbrella Canopy with Red/Orange Blossom Highlights */}
      <group ref={canopyRef} position={[0, 5.6, 0]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <dodecahedronGeometry args={[3.2, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.7} />
        </mesh>

        {/* Blossom Accents */}
        {[
          [-1.5, 0.8, 1.0], [1.8, 0.6, -1.2], [0.2, 1.2, 1.5], [-1.0, 0.4, -1.8]
        ].map((bPos, idx) => (
          <mesh key={idx} position={bPos as [number, number, number]}>
            <sphereGeometry args={[0.7, 6, 6]} />
            <meshStandardMaterial color="#ef4444" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
