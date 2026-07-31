import React, { useMemo } from 'react';
import * as THREE from 'three';
import { MEMORY_TRAILS } from '../../data/trailConfigs';

export const MemoryTrail3D: React.FC = () => {
  // Generate stepping stone paver and lantern matrices along trail paths using InstancedMesh
  const trailElements = useMemo(() => {
    const stoneMatrices: THREE.Matrix4[] = [];
    const flowerMatrices: THREE.Matrix4[] = [];
    const lanternPostMatrices: THREE.Matrix4[] = [];
    const lanternBoxMatrices: THREE.Matrix4[] = [];
    const lanternRoofMatrices: THREE.Matrix4[] = [];

    const dummy = new THREE.Object3D();

    MEMORY_TRAILS.forEach((trail) => {
      const points = trail.pathPoints;
      for (let i = 0; i < points.length - 1; i++) {
        const start = new THREE.Vector3(...points[i]);
        const end = new THREE.Vector3(...points[i + 1]);
        const dist = start.distanceTo(end);
        const steps = Math.floor(dist / 3.2);

        for (let s = 0; s <= steps; s++) {
          const t = s / Math.max(1, steps);
          const p = new THREE.Vector3().lerpVectors(start, end, t);

          // 1. Stepping stone
          dummy.position.set(p.x, 0.02, p.z);
          dummy.rotation.set(-Math.PI / 2, 0, (s % 5) * 0.4);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          stoneMatrices.push(dummy.matrix.clone());

          // 2. Flowers along borders
          if (s % 2 === 0) {
            dummy.rotation.set(0, 0, 0);

            dummy.position.set(p.x - 1.2, 0.1, p.z - 0.4);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            flowerMatrices.push(dummy.matrix.clone());

            dummy.position.set(p.x + 1.2, 0.1, p.z + 0.4);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            flowerMatrices.push(dummy.matrix.clone());
          }

          // 3. Lantern posts every 5 steps
          if (s % 5 === 0) {
            const lx = p.x - 1.6;
            const lz = p.z + 0.8;

            // Post
            dummy.position.set(lx, 1.1, lz);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            lanternPostMatrices.push(dummy.matrix.clone());

            // Box
            dummy.position.set(lx, 2.1, lz);
            dummy.updateMatrix();
            lanternBoxMatrices.push(dummy.matrix.clone());

            // Roof
            dummy.position.set(lx, 2.4, lz);
            dummy.updateMatrix();
            lanternRoofMatrices.push(dummy.matrix.clone());
          }
        }
      }
    });

    return {
      stoneMatrices,
      flowerMatrices,
      lanternPostMatrices,
      lanternBoxMatrices,
      lanternRoofMatrices,
    };
  }, []);

  return (
    <group>
      {/* 1. Instanced Stepping Stone Pavers */}
      {trailElements.stoneMatrices.length > 0 && (
        <instancedMesh
          args={[undefined, undefined, trailElements.stoneMatrices.length]}
          onUpdate={(self) => {
            trailElements.stoneMatrices.forEach((m, idx) => self.setMatrixAt(idx, m));
            self.instanceMatrix.needsUpdate = true;
          }}
        >
          <circleGeometry args={[0.65, 8]} />
          <meshStandardMaterial color="#64748b" roughness={0.9} />
        </instancedMesh>
      )}

      {/* 2. Instanced Wild Flower Path Borders */}
      {trailElements.flowerMatrices.length > 0 && (
        <instancedMesh
          args={[undefined, undefined, trailElements.flowerMatrices.length]}
          onUpdate={(self) => {
            trailElements.flowerMatrices.forEach((m, idx) => self.setMatrixAt(idx, m));
            self.instanceMatrix.needsUpdate = true;
          }}
        >
          <sphereGeometry args={[0.25, 6, 6]} />
          <meshStandardMaterial color="#f43f5e" roughness={0.7} />
        </instancedMesh>
      )}

      {/* 3. Instanced Wooden Lantern Posts */}
      {trailElements.lanternPostMatrices.length > 0 && (
        <instancedMesh
          args={[undefined, undefined, trailElements.lanternPostMatrices.length]}
          onUpdate={(self) => {
            trailElements.lanternPostMatrices.forEach((m, idx) => self.setMatrixAt(idx, m));
            self.instanceMatrix.needsUpdate = true;
          }}
        >
          <cylinderGeometry args={[0.08, 0.1, 2.2, 8]} />
          <meshStandardMaterial color="#451a03" roughness={0.8} />
        </instancedMesh>
      )}

      {/* Instanced Lantern Glowing Box (No pointLight overload!) */}
      {trailElements.lanternBoxMatrices.length > 0 && (
        <instancedMesh
          args={[undefined, undefined, trailElements.lanternBoxMatrices.length]}
          onUpdate={(self) => {
            trailElements.lanternBoxMatrices.forEach((m, idx) => self.setMatrixAt(idx, m));
            self.instanceMatrix.needsUpdate = true;
          }}
        >
          <boxGeometry args={[0.35, 0.45, 0.35]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.2} />
        </instancedMesh>
      )}

      {/* Instanced Lantern Roofs */}
      {trailElements.lanternRoofMatrices.length > 0 && (
        <instancedMesh
          args={[undefined, undefined, trailElements.lanternRoofMatrices.length]}
          onUpdate={(self) => {
            trailElements.lanternRoofMatrices.forEach((m, idx) => self.setMatrixAt(idx, m));
            self.instanceMatrix.needsUpdate = true;
          }}
        >
          <coneGeometry args={[0.3, 0.25, 4]} />
          <meshStandardMaterial color="#1e293b" />
        </instancedMesh>
      )}

      {/* 4. Wooden Directional Signposts at Major Trail Junctions */}
      {[
        { pos: [-80, 0, 60], rot: 0.2 },
        { pos: [-25, 0, -80], rot: -0.4 },
        { pos: [75, 0, 40], rot: 0.8 },
        { pos: [82, 0, 70], rot: -0.6 },
      ].map((sign, idx) => (
        <group key={`sign_${idx}`} position={sign.pos as [number, number, number]} rotation={[0, sign.rot, 0]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 2.4]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 2.0, 0.2]}>
            <boxGeometry args={[1.6, 0.5, 0.08]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* 5. Decorative Wooden Trail Gazebos */}
      {[
        { pos: [94, 0, 48], rot: -Math.PI / 4, color: '#a16207' },
        { pos: [-20, 0, -82], rot: 0, color: '#ca8a04' },
      ].map((gaz, idx) => (
        <group key={`gaz_${idx}`} position={gaz.pos as [number, number, number]} rotation={[0, gaz.rot, 0]}>
          {[
            [-1.8, 1.8, -1.8],
            [1.8, 1.8, -1.8],
            [-1.8, 1.8, 1.8],
            [1.8, 1.8, 1.8],
          ].map((p, pIdx) => (
            <mesh key={pIdx} position={p as [number, number, number]}>
              <cylinderGeometry args={[0.12, 0.14, 3.6]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
          ))}
          <mesh position={[0, 4.2, 0]}>
            <coneGeometry args={[3.4, 1.8, 4]} />
            <meshStandardMaterial color={gaz.color} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

