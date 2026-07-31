import React, { useMemo } from 'react';
import * as THREE from 'three';
import { MEMORY_TRAILS } from '../../data/trailConfigs';

export const MemoryTrail3D: React.FC = () => {
  // Generate stepping stone paver and lantern matrices along trail paths
  const trailElements = useMemo(() => {
    const stonePositions: [number, number, number][] = [];
    const lanternPositions: [number, number, number][] = [];
    const flowerPositions: [number, number, number][] = [];

    MEMORY_TRAILS.forEach((trail) => {
      const points = trail.pathPoints;
      for (let i = 0; i < points.length - 1; i++) {
        const start = new THREE.Vector3(...points[i]);
        const end = new THREE.Vector3(...points[i + 1]);
        const dist = start.distanceTo(end);
        const steps = Math.floor(dist / 2.8);

        for (let s = 0; s <= steps; s++) {
          const t = s / Math.max(1, steps);
          const p = new THREE.Vector3().lerpVectors(start, end, t);

          // Stepping stones
          stonePositions.push([p.x, 0.02, p.z]);

          // Flowers along borders
          if (s % 2 === 0) {
            stonePositions.push([p.x + 0.8, 0.02, p.z + 0.5]);
            flowerPositions.push([p.x - 1.2, 0.1, p.z - 0.4]);
            flowerPositions.push([p.x + 1.2, 0.1, p.z + 0.4]);
          }

          // Lantern posts every 4 steps
          if (s % 4 === 0) {
            lanternPositions.push([p.x - 1.6, 0, p.z + 0.8]);
          }
        }
      }
    });

    return { stonePositions, lanternPositions, flowerPositions };
  }, []);

  return (
    <group>
      {/* 1. Stepping Stone Pavers */}
      {trailElements.stonePositions.map((pos, idx) => (
        <mesh key={`stone_${idx}`} position={pos as [number, number, number]} rotation={[-Math.PI / 2, 0, (idx % 5) * 0.4]}>
          <circleGeometry args={[0.65, 8]} />
          <meshStandardMaterial color="#64748b" roughness={0.9} />
        </mesh>
      ))}

      {/* 2. Wild Flower Path Borders */}
      {trailElements.flowerPositions.map((pos, idx) => (
        <mesh key={`flw_${idx}`} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.25, 6, 6]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? '#f43f5e' : idx % 3 === 1 ? '#eab308' : '#a855f7'}
            roughness={0.7}
          />
        </mesh>
      ))}

      {/* 3. Wooden Lantern Posts & Warm Soft Light along Trails */}
      {trailElements.lanternPositions.map((pos, idx) => (
        <group key={`lnt_${idx}`} position={pos as [number, number, number]}>
          {/* Wooden Post */}
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 2.2, 8]} />
            <meshStandardMaterial color="#451a03" roughness={0.8} />
          </mesh>
          {/* Lantern Box */}
          <mesh position={[0, 2.1, 0]}>
            <boxGeometry args={[0.35, 0.45, 0.35]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.8} />
          </mesh>
          {/* Lantern Roof */}
          <mesh position={[0, 2.4, 0]}>
            <coneGeometry args={[0.3, 0.25, 4]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Warm Light Glow */}
          <pointLight color="#fef08a" intensity={0.6} distance={6} position={[0, 2.1, 0]} />
        </group>
      ))}

      {/* 4. Wooden Directional Signposts at Major Trail Junctions */}
      {[
        { pos: [-80, 0, 60], rot: 0.2, text: 'নদী তীরবর্তী পথ →' },
        { pos: [-25, 0, -80], rot: -0.4, text: 'স্কুল ও সরিষা ক্ষেত ➔' },
        { pos: [75, 0, 40], rot: 0.8, text: 'শ্রীমঙ্গল পাহাড়ি ট্রেইল ➔' },
        { pos: [82, 0, 70], rot: -0.6, text: 'শাপলা দিঘি ও লেক ➔' },
      ].map((sign, idx) => (
        <group key={`sign_${idx}`} position={sign.pos as [number, number, number]} rotation={[0, sign.rot, 0]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 2.4]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {/* Direction Board */}
          <mesh position={[0, 2.0, 0.2]}>
            <boxGeometry args={[1.6, 0.5, 0.08]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* 5. Decorative Wooden Trail Gazebos */}
      {[
        { pos: [94, 0, 48], rot: -Math.PI / 4, color: '#a16207' }, // Srimangal Hill Gazebo
        { pos: [-20, 0, -82], rot: 0, color: '#ca8a04' },         // Paddy Pavilion Gazebo
      ].map((gaz, idx) => (
        <group key={`gaz_${idx}`} position={gaz.pos as [number, number, number]} rotation={[0, gaz.rot, 0]}>
          {/* 4 Corner Posts */}
          {[
            [-1.8, 1.8, -1.8], [1.8, 1.8, -1.8],
            [-1.8, 1.8, 1.8], [1.8, 1.8, 1.8],
          ].map((p, pIdx) => (
            <mesh key={pIdx} position={p as [number, number, number]}>
              <cylinderGeometry args={[0.12, 0.14, 3.6]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
          ))}
          {/* Pyramid Roof */}
          <mesh position={[0, 4.2, 0]}>
            <coneGeometry args={[3.4, 1.8, 4]} />
            <meshStandardMaterial color={gaz.color} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
