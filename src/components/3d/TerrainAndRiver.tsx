import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BenchConfig } from '../../types';

// Preset Resting Benches across the Bangladeshi Villages
export const VILLAGE_BENCHES: BenchConfig[] = [
  { id: 'bench_river', name: 'Padma Riverside Bench', position: [-32, 0, 18], rotation: Math.PI / 4 },
  { id: 'bench_paddy', name: 'Paddy Field Pavilion Bench', position: [-18, 0, -32], rotation: 0 },
  { id: 'bench_banyan', name: 'Bot Gach Shade Bench', position: [38, 0, -22], rotation: -Math.PI / 3 },
  { id: 'bench_tea', name: 'Lake Tea Stall Bench', position: [12, 0, -42], rotation: Math.PI / 2 },
  { id: 'bench_hill', name: 'Srimangal Hill Gazebo Bench', position: [44, 0, 16], rotation: -Math.PI / 4 },
  { id: 'bench_flower', name: 'Krishnachura Blossom Bench', position: [23, 0, 28], rotation: Math.PI / 6 },
];

interface TerrainAndRiverProps {
  onSelectBench?: (bench: BenchConfig) => void;
  playerPos: THREE.Vector3;
}

export const TerrainAndRiver: React.FC<TerrainAndRiverProps> = ({ onSelectBench, playerPos }) => {
  const riverMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lakeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Animate gentle water ripples
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (riverMatRef.current) {
      riverMatRef.current.roughness = 0.12 + Math.sin(t * 1.8) * 0.04;
    }
    if (lakeMatRef.current) {
      lakeMatRef.current.roughness = 0.15 + Math.cos(t * 1.5) * 0.05;
    }
  });

  // Instanced Paddy Fields
  const paddyInstances = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let x = -32; x <= -10; x += 1.4) {
      for (let z = -45; z <= -25; z += 1.4) {
        dummy.position.set(x + (Math.random() - 0.5) * 0.4, 0.4, z + (Math.random() - 0.5) * 0.4);
        dummy.scale.set(0.6 + Math.random() * 0.3, 0.7 + Math.random() * 0.4, 0.6 + Math.random() * 0.3);
        dummy.rotation.y = Math.random() * Math.PI;
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
      }
    }
    return matrices;
  }, []);

  // Instanced Tea Bushes on Hill Slopes
  const teaBushInstances = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let x = 36; x <= 54; x += 1.8) {
      for (let z = 2; z <= 28; z += 1.8) {
        const hillY = Math.sin((x - 36) * 0.2) * 2 + Math.cos((z - 2) * 0.2) * 1.5;
        dummy.position.set(x + (Math.random() - 0.5) * 0.3, hillY + 0.5, z + (Math.random() - 0.5) * 0.3);
        dummy.scale.set(1.1, 0.7, 1.1);
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
      }
    }
    return matrices;
  }, []);

  return (
    <group>
      {/* 1. Main Terrestrial Ground (140x140 Open World Canvas) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[140, 140, 64, 64]} />
        <meshStandardMaterial color="#3d6b35" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* 2. Meandering Padma / Surma River */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30, 0.01, 0]}>
        <planeGeometry args={[14, 140]} />
        <meshStandardMaterial
          ref={riverMatRef}
          color="#1d4ed8"
          roughness={0.15}
          metalness={0.8}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* 3. Lotus Lake (Shapla Lake) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, 0.02, -45]}>
        <circleGeometry args={[12, 32]} />
        <meshStandardMaterial
          ref={lakeMatRef}
          color="#0369a1"
          roughness={0.2}
          metalness={0.7}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Water Lilies / Shapla on Lake */}
      {[
        [8, 0.04, -43],
        [12, 0.04, -47],
        [6, 0.04, -48],
        [14, 0.04, -42],
        [10, 0.04, -50],
      ].map((pos, idx) => (
        <group key={`lotus_${idx}`} position={pos as [number, number, number]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.5, 12]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <coneGeometry args={[0.2, 0.3, 8]} />
            <meshStandardMaterial color="#f43f5e" emissive="#fb7185" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}

      {/* 4. Concrete Main Road connecting Villages */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[6, 120]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} />
      </mesh>
      {/* Brick Cross Roads (Herringbone) */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.018, 0]}>
        <planeGeometry args={[5, 120]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>

      {/* 5. Bridges */}
      {/* Concrete Bridge over Padma River @ [-30, 0.5, 0] */}
      <group position={[-30, 0.4, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[16, 0.6, 5]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        {/* Railings */}
        <mesh position={[0, 1.0, 2.4]}>
          <boxGeometry args={[16, 0.8, 0.2]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        <mesh position={[0, 1.0, -2.4]}>
          <boxGeometry args={[16, 0.8, 0.2]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
      </group>

      {/* Bamboo Sanko Footbridge @ [-45, 0.4, -10] */}
      <group position={[-45, 0.4, -10]}>
        {/* Bamboo Logs */}
        {[-0.8, -0.4, 0, 0.4, 0.8].map((offset, i) => (
          <mesh key={i} position={[0, 0, offset]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, 10]} />
            <meshStandardMaterial color="#a16207" roughness={0.9} />
          </mesh>
        ))}
        {/* Support Stilts */}
        <mesh position={[-3, -0.8, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 2]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[3, -0.8, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 2]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>

      {/* 6. Instanced Paddy Field Crops */}
      <instancedMesh
        args={[undefined, undefined, paddyInstances.length]}
        onUpdate={(self) => {
          paddyInstances.forEach((mat, idx) => self.setMatrixAt(idx, mat));
          self.instanceMatrix.needsUpdate = true;
        }}
      >
        <coneGeometry args={[0.25, 0.9, 4]} />
        <meshStandardMaterial color="#a3e635" roughness={0.7} />
      </instancedMesh>

      {/* 7. Instanced Tea Bushes */}
      <instancedMesh
        args={[undefined, undefined, teaBushInstances.length]}
        onUpdate={(self) => {
          teaBushInstances.forEach((mat, idx) => self.setMatrixAt(idx, mat));
          self.instanceMatrix.needsUpdate = true;
        }}
      >
        <sphereGeometry args={[0.9, 8, 8]} />
        <meshStandardMaterial color="#15803d" roughness={0.8} />
      </instancedMesh>

      {/* 8. Bangladeshi Fishing Boats (Nao) along Padma River */}
      {[
        [-34, 0.2, 12, 0.3],
        [-27, 0.2, -18, -0.4],
        [-33, 0.2, 35, 0.8],
      ].map((boat, idx) => (
        <group key={`boat_${idx}`} position={[boat[0], boat[1], boat[2]]} rotation={[0, boat[3], 0]}>
          {/* Boat Hull */}
          <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.6, 0.3, 4.5, 6]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          {/* Bamboo Roof Canopy (Chhai) */}
          <mesh position={[0, 0.7, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.7, 0.7, 2.2, 8, 1, true, 0, Math.PI]} />
            <meshStandardMaterial color="#ca8a04" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* 9. Bangladeshi Rickshaw Stand near Main Crossroad */}
      <group position={[3, 0.5, 5]}>
        {/* Chassis */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.2, 0.3, 1.8]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Passenger Hood (Hooded Art) */}
        <mesh position={[0, 0.9, -0.4]}>
          <sphereGeometry args={[0.7, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
        {/* Wheels */}
        <mesh position={[-0.6, 0.1, -0.4]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.1, 16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.6, 0.1, -0.4]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.1, 16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 0.1, 0.7]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.1, 16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* 10. Restable Benches across Villages */}
      {VILLAGE_BENCHES.map((bench) => {
        const isNear = playerPos.distanceToSquared(new THREE.Vector3(...bench.position)) < 16;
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
            {/* Wooden Bench Base & Legs */}
            <mesh position={[-0.7, 0.25, 0]}>
              <boxGeometry args={[0.1, 0.5, 0.5]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[0.7, 0.25, 0]}>
              <boxGeometry args={[0.1, 0.5, 0.5]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            {/* Wooden Planks */}
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.6, 0.08, 0.5]} />
              <meshStandardMaterial color="#a16207" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.9, -0.22]}>
              <boxGeometry args={[1.6, 0.5, 0.08]} />
              <meshStandardMaterial color="#a16207" roughness={0.7} />
            </mesh>

            {/* Glowing Sit Prompt when near */}
            {isNear && (
              <pointLight color="#fef08a" intensity={2.0} distance={3} position={[0, 0.8, 0]} />
            )}
          </group>
        );
      })}

      {/* 11. Endless World Borders (Thick Bamboo Groves & Misty Mountains) */}
      <group position={[0, 0, -68]}>
        <mesh position={[0, 6, 0]}>
          <boxGeometry args={[140, 12, 4]} />
          <meshStandardMaterial color="#14532d" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0, 0, 68]}>
        <mesh position={[0, 6, 0]}>
          <boxGeometry args={[140, 12, 4]} />
          <meshStandardMaterial color="#14532d" roughness={0.9} />
        </mesh>
      </group>
      <group position={[-68, 0, 0]}>
        <mesh position={[0, 6, 0]}>
          <boxGeometry args={[4, 12, 140]} />
          <meshStandardMaterial color="#14532d" roughness={0.9} />
        </mesh>
      </group>
      <group position={[68, 0, 0]}>
        <mesh position={[0, 6, 0]}>
          <boxGeometry args={[4, 12, 140]} />
          <meshStandardMaterial color="#14532d" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};
