import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay } from '../../types';

interface DistantWorldHorizonProps {
  timeOfDay: TimeOfDay;
}

export const DistantWorldHorizon: React.FC<DistantWorldHorizonProps> = ({ timeOfDay }) => {
  const windmillBladesRef = useRef<THREE.Group[]>([]);

  // Animate windmill blades
  useFrame((_, delta) => {
    windmillBladesRef.current.forEach((blades, idx) => {
      if (blades) {
        blades.rotation.z += delta * (0.8 + idx * 0.2);
      }
    });
  });

  const isNight = timeOfDay === 'night' || timeOfDay === 'evening';

  // Generate distant mountain ranges encircling the playable world
  const mountainRanges = useMemo(() => {
    const ranges: { pos: [number, number, number]; scale: [number, number, number]; rot: number; color: string }[] = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 220 + (i % 3) * 45;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const height = 35 + (i % 5) * 18;
      const width = 80 + (i % 4) * 25;

      // Color variation for layered depth (darker green-blue in deep distance)
      const color = i % 2 === 0 ? '#164e63' : i % 3 === 0 ? '#14532d' : '#1e3a8a';

      ranges.push({
        pos: [x, height / 2 - 2, z],
        scale: [width, height, width * 0.7],
        rot: angle + Math.PI / 2,
        color,
      });
    }
    return ranges;
  }, []);

  // Generate distant forest tree line clusters
  const distantForests = useMemo(() => {
    const forests: { pos: [number, number, number]; scale: [number, number, number] }[] = [];
    const count = 40;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.05;
      const radius = 150 + (i % 4) * 20;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      forests.push({
        pos: [x, 6, z],
        scale: [35 + (i % 3) * 10, 12 + (i % 2) * 6, 35 + (i % 3) * 10],
      });
    }
    return forests;
  }, []);

  // Distant far village hut light points at night
  const distantVillageLights = useMemo(() => {
    const lights: [number, number, number][] = [];
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2 + 0.15;
      const radius = 180 + (i % 5) * 30;
      lights.push([Math.cos(angle) * radius, 4 + (i % 3) * 2, Math.sin(angle) * radius]);
    }
    return lights;
  }, []);

  // Distant windmills on ridges
  const windmills = useMemo(() => {
    return [
      { pos: [-190, 0, -180] as [number, number, number], rot: 0.3 },
      { pos: [210, 0, -160] as [number, number, number], rot: -0.5 },
      { pos: [180, 0, 220] as [number, number, number], rot: 0.8 },
    ];
  }, []);

  // Distant water towers
  const waterTowers = useMemo(() => {
    return [
      { pos: [-160, 0, 190] as [number, number, number] },
      { pos: [190, 0, -80] as [number, number, number] },
    ];
  }, []);

  return (
    <group>
      {/* 1. MASSIVE CONTINUOUS OUTER GROUND PLANE (1400x1400) - Eliminates any boundary void */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[1400, 1400]} />
        <meshStandardMaterial color="#2d4a22" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* 2. DISTANT CROP PATCHWORK FIELDS (Mustard Yellow & Green Paddy Terrains) */}
      {[
        { pos: [-320, -0.08, -300], size: [280, 280], color: '#ca8a04' },
        { pos: [300, -0.08, -320], size: [300, 250], color: '#15803d' },
        { pos: [-340, -0.08, 280], size: [260, 290], color: '#84cc16' },
        { pos: [320, -0.08, 300], size: [280, 280], color: '#a16207' },
      ].map((patch, idx) => (
        <mesh key={`patch_${idx}`} rotation={[-Math.PI / 2, 0, 0]} position={patch.pos as [number, number, number]}>
          <planeGeometry args={patch.size as [number, number]} />
          <meshStandardMaterial color={patch.color} roughness={0.9} />
        </mesh>
      ))}

      {/* 3. EXTENDED MEANDERING PADMA RIVER ROUTE TO THE HORIZON */}
      <mesh rotation={[-Math.PI / 2, 0, -0.3]} position={[-280, 0.005, 180]}>
        <planeGeometry args={[45, 600]} />
        <meshStandardMaterial color="#1e40af" roughness={0.15} metalness={0.8} transparent opacity={0.85} />
      </mesh>

      {/* 4. DISTANT ROLLING MOUNTAIN RANGES (LOD Low-Poly Cone/Dome Ridges) */}
      {mountainRanges.map((m, idx) => (
        <mesh
          key={`mtn_${idx}`}
          position={m.pos}
          scale={m.scale}
          rotation={[0, m.rot, 0]}
        >
          <coneGeometry args={[1.0, 1.0, 7]} />
          <meshStandardMaterial color={m.color} roughness={0.92} metalness={0.05} />
        </mesh>
      ))}

      {/* 5. DISTANT DENSE FOREST TREE LINE CLUSTERS */}
      {distantForests.map((f, idx) => (
        <group key={`dist_forest_${idx}`} position={f.pos} scale={f.scale}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[1.0, 8, 8]} />
            <meshStandardMaterial color="#14532d" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <coneGeometry args={[1.1, 1.2, 8]} />
            <meshStandardMaterial color="#166534" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* 6. DISTANT RUSTIC WINDMILLS */}
      {windmills.map((wm, idx) => (
        <group key={`windmill_${idx}`} position={wm.pos} rotation={[0, wm.rot, 0]}>
          {/* Tapered Concrete/Brick Tower */}
          <mesh position={[0, 12, 0]}>
            <cylinderGeometry args={[1.2, 2.8, 24, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
          </mesh>
          {/* Dome Roof */}
          <mesh position={[0, 24.5, 0]}>
            <sphereGeometry args={[1.4, 10, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {/* Propeller Hub & Rotating Blades */}
          <group position={[0, 24, 1.5]}>
            <group
              ref={(el) => {
                if (el) windmillBladesRef.current[idx] = el;
              }}
            >
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((bladeRot, bIdx) => (
                <mesh key={bIdx} rotation={[0, 0, bladeRot]} position={[0, 4.5, 0]}>
                  <boxGeometry args={[0.6, 9.0, 0.1]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
              ))}
            </group>
            {/* Center Pin */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.5, 0.5, 0.8, 10]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          </group>
        </group>
      ))}

      {/* 7. DISTANT RURAL WATER TOWERS */}
      {waterTowers.map((wt, idx) => (
        <group key={`water_tower_${idx}`} position={wt.pos}>
          {/* 4 Steel Frame Support Legs */}
          {[-2, 2].map((lx) =>
            [-2, 2].map((lz) => (
              <mesh key={`leg_${lx}_${lz}`} position={[lx, 9, lz]} rotation={[lz * 0.04, 0, -lx * 0.04]}>
                <cylinderGeometry args={[0.2, 0.3, 18, 6]} />
                <meshStandardMaterial color="#475569" metalness={0.6} />
              </mesh>
            ))
          )}
          {/* Overhead Water Tank Cylinder */}
          <mesh position={[0, 20, 0]}>
            <cylinderGeometry args={[4.2, 4.2, 6.0, 14]} />
            <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.4} />
          </mesh>
          {/* Conical Roof */}
          <mesh position={[0, 24, 0]}>
            <coneGeometry args={[4.5, 2.2, 14]} />
            <meshStandardMaterial color="#0369a1" />
          </mesh>
        </group>
      ))}

      {/* 8. DISTANT VILLAGE SILHOUETTE LIGHT GLIMMERS AT NIGHT */}
      {isNight && (
        <group>
          {distantVillageLights.map((pos, idx) => (
            <mesh key={`dist_light_${idx}`} position={pos as [number, number, number]}>
              <sphereGeometry args={[0.6, 6, 6]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
