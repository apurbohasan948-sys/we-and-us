import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ROCK_POSITIONS: [number, number, number][] = [
  [-10, 0.2, 3],
  [-15, 0.15, -15],
  [12, 0.3, -12],
  [8, 0.2, 16],
  [-4, 0.15, -18],
  [16, 0.25, -2],
  [-22, 0.3, 14],
  [22, 0.25, -14],
  [-5, 0.2, -26],
  [15, 0.25, -25],
];

const PINE_TREE_POSITIONS: [number, number, number, number][] = [
  // [x, y, z, scale]
  [-22, 0, -22, 1.2],
  [-26, 0, -18, 1.4],
  [-28, 0, -12, 1.1],
  [-24, 0, -5, 1.3],
  [22, 0, -20, 1.2],
  [25, 0, -15, 1.5],
  [28, 0, -8, 1.1],
  [24, 0, 5, 1.3],
  [-25, 0, 15, 1.4],
  [-20, 0, 22, 1.2],
  [-14, 0, 25, 1.1],
  [-8, 0, 28, 1.3],
  [18, 0, 20, 1.4],
  [22, 0, 24, 1.2],
  [26, 0, 16, 1.1],
  [28, 0, 22, 1.3],
  [-15, 0, -26, 1.5],
  [12, 0, -26, 1.4],
  [0, 0, -32, 1.6],
  [5, 0, -28, 1.2],
  [-8, 0, -29, 1.3],
];

const OAK_TREE_POSITIONS: [number, number, number, number][] = [
  [-12, 0, -3, 1.1],
  [-8, 0, 3, 1.2],
  [10, 0, -12, 1.3],
  [15, 0, 2, 1.1],
  [-2, 0, -12, 1.2],
  [4, 0, 15, 1.0],
];

const FLOWER_POSITIONS: [number, number, number, string][] = [
  [-5, 0.1, 8, '#ffb703'],
  [-7, 0.1, 11, '#ff4d6d'],
  [-4, 0.1, 12, '#3a86ff'],
  [-8, 0.1, 9, '#ffb703'],
  [6, 0.1, 4, '#ff4d6d'],
  [9, 0.1, 6, '#ffb703'],
  [12, 0.1, 3, '#3a86ff'],
  [11, 0.1, 7, '#ff4d6d'],
  [-12, 0.1, -6, '#ffb703'],
  [-16, 0.1, -10, '#3a86ff'],
  [16, 0.1, -10, '#ff4d6d'],
  [14, 0.1, -6, '#ffb703'],
];

export const TerrainAndRiver: React.FC = () => {
  const instancedRocksRef = useRef<THREE.InstancedMesh>(null);
  const instancedPineTrunksRef = useRef<THREE.InstancedMesh>(null);
  const instancedPineLeavesRef = useRef<THREE.InstancedMesh>(null);
  const instancedOakTrunksRef = useRef<THREE.InstancedMesh>(null);
  const instancedOakLeavesRef = useRef<THREE.InstancedMesh>(null);
  const riverMaterialRef = useRef<THREE.MeshStandardMaterial>(null);

  // Animate water shimmer on frame
  useFrame((state) => {
    if (riverMaterialRef.current) {
      const t = state.clock.getElapsedTime();
      riverMaterialRef.current.roughness = 0.1 + Math.sin(t * 2) * 0.04;
    }
  });

  // Setup instanced matrices once
  useEffect(() => {
    const dummy = new THREE.Object3D();

    // 1. Rocks
    if (instancedRocksRef.current) {
      ROCK_POSITIONS.forEach((pos, idx) => {
        dummy.position.set(pos[0], pos[1], pos[2]);
        const scale = 0.5 + (idx % 3) * 0.2;
        dummy.scale.set(scale, scale, scale);
        dummy.rotation.set((idx * 0.5) % Math.PI, (idx * 0.8) % Math.PI, 0);
        dummy.updateMatrix();
        instancedRocksRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      instancedRocksRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Pine Trees
    if (instancedPineTrunksRef.current && instancedPineLeavesRef.current) {
      PINE_TREE_POSITIONS.forEach(([x, y, z, s], idx) => {
        // Trunk
        dummy.position.set(x, y + 1.2 * s, z);
        dummy.scale.set(0.3 * s, 2.4 * s, 0.3 * s);
        dummy.rotation.set(0, (idx * 0.7) % Math.PI, 0);
        dummy.updateMatrix();
        instancedPineTrunksRef.current!.setMatrixAt(idx, dummy.matrix);

        // Leaves Cone
        dummy.position.set(x, y + 3.2 * s, z);
        dummy.scale.set(1.6 * s, 3.5 * s, 1.6 * s);
        dummy.rotation.set(0, (idx * 0.7) % Math.PI, 0);
        dummy.updateMatrix();
        instancedPineLeavesRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      instancedPineTrunksRef.current.instanceMatrix.needsUpdate = true;
      instancedPineLeavesRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Oak Trees
    if (instancedOakTrunksRef.current && instancedOakLeavesRef.current) {
      OAK_TREE_POSITIONS.forEach(([x, y, z, s], idx) => {
        // Trunk
        dummy.position.set(x, y + 1.5 * s, z);
        dummy.scale.set(0.4 * s, 3.0 * s, 0.4 * s);
        dummy.rotation.set(0, (idx * 0.5) % Math.PI, 0);
        dummy.updateMatrix();
        instancedOakTrunksRef.current!.setMatrixAt(idx, dummy.matrix);

        // Leaves Sphere
        dummy.position.set(x, y + 3.8 * s, z);
        dummy.scale.set(2.2 * s, 2.2 * s, 2.2 * s);
        dummy.rotation.set(0, (idx * 0.5) % Math.PI, 0);
        dummy.updateMatrix();
        instancedOakLeavesRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      instancedOakTrunksRef.current.instanceMatrix.needsUpdate = true;
      instancedOakLeavesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  // Create river path geometry
  const riverCurve = useMemo(() => {
    const points = [
      new THREE.Vector3(-35, -0.05, -25),
      new THREE.Vector3(-20, -0.05, -12),
      new THREE.Vector3(-5, -0.05, 0),
      new THREE.Vector3(10, -0.05, 8),
      new THREE.Vector3(25, -0.05, 18),
      new THREE.Vector3(35, -0.05, 25),
    ];
    return new THREE.CatmullRomCurve3(points);
  }, []);

  const riverGeometry = useMemo(() => {
    return new THREE.TubeGeometry(riverCurve, 32, 2.8, 6, false);
  }, [riverCurve]);

  return (
    <group>
      {/* 1. Main Stylized Island Grass Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[80, 80, 32, 32]} />
        <meshStandardMaterial
          color="#81b29a"
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>

      {/* Outer Ground Border / Sea level base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
        <planeGeometry args={[160, 160, 2, 2]} />
        <meshStandardMaterial color="#3a5a40" roughness={1.0} />
      </mesh>

      {/* 2. Flowing River Tube Mesh */}
      <mesh geometry={riverGeometry}>
        <meshStandardMaterial
          ref={riverMaterialRef}
          color="#4ea8de"
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Small Waterfall Splash @ River Origin [-35, 1.5, -25] */}
      <group position={[-34, 1.2, -24]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[3, 3, 2]} />
          <meshStandardMaterial color="#495057" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.2, 1]}>
          <boxGeometry args={[2.5, 2.2, 0.3]} />
          <meshStandardMaterial color="#caf0f8" transparent opacity={0.7} emissive="#caf0f8" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* 3. Wooden Bridges crossing River */}
      {/* Bridge 1 (Central Village) */}
      <group position={[0, 0.4, 3]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[3.2, 0.4, 7.5]} />
          <meshStandardMaterial color="#7f5539" roughness={0.7} />
        </mesh>
        <mesh position={[-1.4, 0.4, 0]}>
          <boxGeometry args={[0.3, 0.6, 7.5]} />
          <meshStandardMaterial color="#9c6644" roughness={0.7} />
        </mesh>
        <mesh position={[1.4, 0.4, 0]}>
          <boxGeometry args={[0.3, 0.6, 7.5]} />
          <meshStandardMaterial color="#9c6644" roughness={0.7} />
        </mesh>
      </group>

      {/* Bridge 2 (Northern Camp Path) */}
      <group position={[-18, 0.4, -10]} rotation={[0, 0.8, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.8, 0.3, 6.5]} />
          <meshStandardMaterial color="#7f5539" roughness={0.7} />
        </mesh>
      </group>

      {/* 4. Cobblestone Pathways connecting locations */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2]}>
        <ringGeometry args={[0, 4.5, 16]} />
        <meshStandardMaterial color="#d4a373" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.6]} position={[-3, 0.01, 6]}>
        <planeGeometry args={[1.8, 9]} />
        <meshStandardMaterial color="#ddb892" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.8]} position={[-7, 0.01, -3]}>
        <planeGeometry args={[1.8, 14]} />
        <meshStandardMaterial color="#ddb892" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.7]} position={[4, 0.01, -2]}>
        <planeGeometry args={[1.8, 9]} />
        <meshStandardMaterial color="#ddb892" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.7]} position={[7, 0.01, 7]}>
        <planeGeometry args={[1.8, 12]} />
        <meshStandardMaterial color="#ddb892" roughness={0.8} />
      </mesh>

      {/* 5. Vibrant Flower Fields */}
      {FLOWER_POSITIONS.map(([x, y, z, color], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.3]} />
            <meshStandardMaterial color="#386641" />
          </mesh>
        </group>
      ))}

      {/* 6. Single Draw-Call Instanced Dense Pine Forest */}
      <instancedMesh
        ref={instancedPineTrunksRef}
        args={[undefined, undefined, PINE_TREE_POSITIONS.length]}
      >
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#4a2e1b" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={instancedPineLeavesRef}
        args={[undefined, undefined, PINE_TREE_POSITIONS.length]}
      >
        <coneGeometry args={[1, 1, 7]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.8} />
      </instancedMesh>

      {/* 7. Single Draw-Call Instanced Oak Trees */}
      <instancedMesh
        ref={instancedOakTrunksRef}
        args={[undefined, undefined, OAK_TREE_POSITIONS.length]}
      >
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#582f0e" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={instancedOakLeavesRef}
        args={[undefined, undefined, OAK_TREE_POSITIONS.length]}
      >
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#52b788" roughness={0.8} />
      </instancedMesh>

      {/* 8. Single Draw-Call Instanced Rocks */}
      <instancedMesh
        ref={instancedRocksRef}
        args={[undefined, undefined, ROCK_POSITIONS.length]}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#6c757d" roughness={0.9} />
      </instancedMesh>
    </group>
  );
};
