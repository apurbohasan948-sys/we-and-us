import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BenchConfig } from '../../types';

// Preset Resting Benches across the 3 Large Bangladeshi Village Regions
export const VILLAGE_BENCHES: BenchConfig[] = [
  { id: 'bench_river', name: 'Padma River Dock Bench', position: [-82, 0, 68], rotation: Math.PI / 4 },
  { id: 'bench_tea_tong', name: 'River Bazaar Tea Stall Bench', position: [-78, 0, 76], rotation: -Math.PI / 3 },
  { id: 'bench_paddy', name: 'Mustard Field Pavilion Bench', position: [-20, 0, -82], rotation: 0 },
  { id: 'bench_school', name: 'Gram School Courtyard Bench', position: [-10, 0, -78], rotation: Math.PI / 2 },
  { id: 'bench_hill', name: 'Srimangal Hill Gazebo Bench', position: [94, 0, 48], rotation: -Math.PI / 4 },
  { id: 'bench_banyan', name: 'Ancient Bot Gach Shade Bench', position: [85, 0, 38], rotation: Math.PI / 6 },
];

interface TerrainAndRiverProps {
  onSelectBench?: (bench: BenchConfig) => void;
  playerPos: THREE.Vector3;
}

export const TerrainAndRiver: React.FC<TerrainAndRiverProps> = ({ onSelectBench, playerPos }) => {
  const riverMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lakeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Water ripple animation
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (riverMatRef.current) {
      riverMatRef.current.roughness = 0.12 + Math.sin(t * 1.8) * 0.04;
    }
    if (lakeMatRef.current) {
      lakeMatRef.current.roughness = 0.15 + Math.cos(t * 1.5) * 0.05;
    }
  });

  // 🌾 Instanced Paddy Field Crops (Green Rice Stalks)
  const paddyInstances = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let x = -45; x <= 15; x += 1.8) {
      for (let z = -115; z <= -65; z += 1.8) {
        dummy.position.set(x + (Math.random() - 0.5) * 0.5, 0.4, z + (Math.random() - 0.5) * 0.5);
        dummy.scale.set(0.7 + Math.random() * 0.3, 0.8 + Math.random() * 0.4, 0.7 + Math.random() * 0.3);
        dummy.rotation.y = Math.random() * Math.PI;
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
      }
    }
    return matrices;
  }, []);

  // 🌼 Instanced Mustard Fields (Yellow Flowers)
  const mustardInstances = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let x = -75; x <= -48; x += 1.6) {
      for (let z = -110; z <= -70; z += 1.6) {
        dummy.position.set(x + (Math.random() - 0.5) * 0.4, 0.45, z + (Math.random() - 0.5) * 0.4);
        dummy.scale.set(0.8, 0.7 + Math.random() * 0.3, 0.8);
        dummy.rotation.y = Math.random() * Math.PI;
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
      }
    }
    return matrices;
  }, []);

  // 🍃 Instanced Tea Bushes on Srimangal Slopes
  const teaBushInstances = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let x = 65; x <= 115; x += 2.2) {
      for (let z = 20; z <= 75; z += 2.2) {
        const hillY = Math.sin((x - 65) * 0.15) * 3 + Math.cos((z - 20) * 0.15) * 2;
        dummy.position.set(x + (Math.random() - 0.5) * 0.4, hillY + 0.6, z + (Math.random() - 0.5) * 0.4);
        dummy.scale.set(1.2, 0.8, 1.2);
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
      }
    }
    return matrices;
  }, []);

  // 🌴 Instanced Coconut & Date Trees
  const palmTreeInstances = useMemo(() => {
    const positions: [number, number, number][] = [
      [-95, 0, 50], [-70, 0, 90], [-60, 0, 40], [-85, 0, 95],
      [-30, 0, -100], [-5, 0, -110], [10, 0, -70], [-40, 0, -60],
      [70, 0, 10], [110, 0, 15], [80, 0, 85], [105, 0, 90],
      [0, 0, 20], [-20, 0, 30], [25, 0, -20], [-10, 0, -30],
    ];
    return positions;
  }, []);

  return (
    <group>
      {/* 1. Expansive 280x280 Terrestrial Open World Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[280, 280, 128, 128]} />
        <meshStandardMaterial color="#365d2c" roughness={0.88} metalness={0.04} />
      </mesh>

      {/* 2. Meandering Padma River (South-West Region to Central Lake) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-90, 0.01, 40]}>
        <planeGeometry args={[28, 200]} />
        <meshStandardMaterial
          ref={riverMatRef}
          color="#1d4ed8"
          roughness={0.12}
          metalness={0.85}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* 3. Lotus Lake / Shapla Dighi in Srimangal Region @ [85, 0.02, 65] */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[85, 0.02, 65]}>
        <circleGeometry args={[22, 32]} />
        <meshStandardMaterial
          ref={lakeMatRef}
          color="#0284c7"
          roughness={0.15}
          metalness={0.8}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Water Lilies / Shapla Pink Flowers */}
      {[
        [80, 0.04, 60], [88, 0.04, 68], [75, 0.04, 70], [92, 0.04, 62], [84, 0.04, 74],
      ].map((pos, idx) => (
        <group key={`shapla_${idx}`} position={pos as [number, number, number]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.7, 12]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <coneGeometry args={[0.3, 0.45, 8]} />
            <meshStandardMaterial color="#f43f5e" emissive="#fb7185" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      {/* 4. REALISTIC BANGLADESHI ROADS NETWORK */}
      {/* 🛣️ Main Asphalt Pitch Highway connecting River Bazaar to Srimangal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 20]}>
        <planeGeometry args={[10, 260]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      {/* Yellow Center Divider Line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 20]}>
        <planeGeometry args={[0.4, 260]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>

      {/* 🧱 Herringbone Red Brick Road branching to Paddy Village */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[-45, 0.018, -45]}>
        <planeGeometry args={[8, 140]} />
        <meshStandardMaterial color="#b45309" roughness={0.85} />
      </mesh>

      {/* 🌾 Village Dirt Walking Paths */}
      <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 4]} position={[-60, 0.012, 40]}>
        <planeGeometry args={[5, 120]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 3]} position={[45, 0.012, 35]}>
        <planeGeometry args={[5, 110]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>

      {/* 5. BRIDGES & CULVERTS */}
      {/* Concrete Highway Bridge over Padma River @ [-90, 0.5, 20] */}
      <group position={[-90, 0.5, 20]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[32, 0.8, 10]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        {/* Railings */}
        <mesh position={[0, 1.2, 4.8]}>
          <boxGeometry args={[32, 1.0, 0.3]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0, 1.2, -4.8]}>
          <boxGeometry args={[32, 1.0, 0.3]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      </group>

      {/* Bamboo Sanko Footbridge @ [68, 0.4, 65] */}
      <group position={[68, 0.4, 65]}>
        {[-1.2, -0.6, 0, 0.6, 1.2].map((offset, i) => (
          <mesh key={i} position={[0, 0, offset]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 14]} />
            <meshStandardMaterial color="#a16207" roughness={0.9} />
          </mesh>
        ))}
        {/* Support Stilts */}
        <mesh position={[-4, -1.0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 2.5]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[4, -1.0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 2.5]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>

      {/* 6. INSTANCED CROP FIELDS */}
      {/* Paddy Crops */}
      <instancedMesh
        args={[undefined, undefined, paddyInstances.length]}
        onUpdate={(self) => {
          paddyInstances.forEach((mat, idx) => self.setMatrixAt(idx, mat));
          self.instanceMatrix.needsUpdate = true;
        }}
      >
        <coneGeometry args={[0.3, 1.0, 4]} />
        <meshStandardMaterial color="#84cc16" roughness={0.7} />
      </instancedMesh>

      {/* Mustard Fields (Yellow Flowers) */}
      <instancedMesh
        args={[undefined, undefined, mustardInstances.length]}
        onUpdate={(self) => {
          mustardInstances.forEach((mat, idx) => self.setMatrixAt(idx, mat));
          self.instanceMatrix.needsUpdate = true;
        }}
      >
        <sphereGeometry args={[0.4, 6, 6]} />
        <meshStandardMaterial color="#eab308" roughness={0.8} />
      </instancedMesh>

      {/* Srimangal Tea Bushes */}
      <instancedMesh
        args={[undefined, undefined, teaBushInstances.length]}
        onUpdate={(self) => {
          teaBushInstances.forEach((mat, idx) => self.setMatrixAt(idx, mat));
          self.instanceMatrix.needsUpdate = true;
        }}
      >
        <sphereGeometry args={[1.0, 8, 8]} />
        <meshStandardMaterial color="#15803d" roughness={0.8} />
      </instancedMesh>

      {/* 7. Coconut & Date Trees (Khejur & Narikel Gach) */}
      {palmTreeInstances.map((pos, i) => (
        <group key={`palm_${i}`} position={pos}>
          {/* Curved Trunk */}
          <mesh position={[0, 4.0, 0]} rotation={[0.05, 0, 0.05]}>
            <cylinderGeometry args={[0.35, 0.5, 8.0, 8]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          {/* Palm Fronds Canopy */}
          <group position={[0, 8.0, 0]}>
            {[0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3].map((rot, rIdx) => (
              <mesh key={rIdx} rotation={[0.4, rot, 0]} position={[0, 0, 0]}>
                <boxGeometry args={[0.4, 0.08, 4.0]} />
                <meshStandardMaterial color="#16a34a" />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* 8. Bangladeshi Fishing Boats (Nao) along Padma River */}
      {[
        [-92, 0.2, 85, 0.2],
        [-84, 0.2, 35, -0.5],
        [-95, 0.2, -25, 0.7],
        [-88, 0.2, -70, -0.3],
      ].map((boat, idx) => (
        <group key={`boat_${idx}`} position={[boat[0], boat[1], boat[2]]} rotation={[0, boat[3], 0]}>
          <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.7, 0.35, 5.5, 6]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.8, 0.8, 2.6, 8, 1, true, 0, Math.PI]} />
            <meshStandardMaterial color="#ca8a04" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* 9. RESTING BENCHES across all 3 Village Regions */}
      {VILLAGE_BENCHES.map((bench) => {
        const isNear = playerPos.distanceToSquared(new THREE.Vector3(...bench.position)) < 25;
        return (
          <group
            key={bench.id}
            position={bench.position}
            rotation={[0, bench.rotation, 0]}
            onClick={(e) => {
              e.stopPropagation();
              if (onSelectBench) onSelectBench(bench);
            }}
          >
            <mesh position={[-0.8, 0.3, 0]}>
              <boxGeometry args={[0.12, 0.6, 0.6]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[0.8, 0.3, 0]}>
              <boxGeometry args={[0.12, 0.6, 0.6]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[0, 0.6, 0]}>
              <boxGeometry args={[1.8, 0.09, 0.6]} />
              <meshStandardMaterial color="#a16207" roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.0, -0.26]}>
              <boxGeometry args={[1.8, 0.6, 0.09]} />
              <meshStandardMaterial color="#a16207" roughness={0.7} />
            </mesh>

            {isNear && (
              <pointLight color="#fef08a" intensity={3.0} distance={4} position={[0, 1.0, 0]} />
            )}
          </group>
        );
      })}

      {/* 10. Outer Boundary Hills & Bamboo Forests */}
      {[-138, 138].map((edgeX, idx) => (
        <group key={`edgeX_${idx}`} position={[edgeX, 0, 0]}>
          <mesh position={[0, 8, 0]}>
            <boxGeometry args={[6, 16, 280]} />
            <meshStandardMaterial color="#14532d" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {[-138, 138].map((edgeZ, idx) => (
        <group key={`edgeZ_${idx}`} position={[0, 0, edgeZ]}>
          <mesh position={[0, 8, 0]}>
            <boxGeometry args={[280, 16, 6]} />
            <meshStandardMaterial color="#14532d" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
