import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay } from '../../types';

interface AnimatedFaunaProps {
  timeOfDay: TimeOfDay;
}

const FIREFLY_POSITIONS: [number, number, number][] = [
  [-10, 1.5, -5],
  [-5, 2.0, 8],
  [12, 1.8, 10],
  [6, 1.2, -4],
  [-12, 2.2, 5],
  [0, 1.6, -15],
  [15, 2.0, -6],
  [-7, 1.4, -18],
];

export const AnimatedFauna: React.FC<AnimatedFaunaProps> = ({ timeOfDay }) => {
  const birdsGroupRef = useRef<THREE.Group>(null);
  const butterfliesRef = useRef<THREE.Group>(null);
  const firefliesRef = useRef<THREE.Group>(null);

  // Animate fauna positions
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 1. Birds gliding overhead in wide circle
    if (birdsGroupRef.current) {
      birdsGroupRef.current.position.x = Math.cos(t * 0.15) * 22;
      birdsGroupRef.current.position.z = Math.sin(t * 0.15) * 22;
      birdsGroupRef.current.position.y = 18 + Math.sin(t * 0.5) * 2;
      birdsGroupRef.current.rotation.y = -t * 0.15 - Math.PI / 2;
    }

    // 2. Butterflies fluttering
    if (butterfliesRef.current) {
      const children = butterfliesRef.current.children;
      for (let i = 0; i < children.length; i++) {
        children[i].position.y = 1.2 + Math.sin(t * 3 + i) * 0.4;
        children[i].position.x += Math.sin(t * 2 + i) * 0.015;
      }
    }

    // 3. Fireflies floating at dusk/night
    if (firefliesRef.current) {
      const children = firefliesRef.current.children;
      for (let i = 0; i < children.length; i++) {
        children[i].position.y = 1.5 + Math.sin(t * 1.5 + i * 2) * 0.6;
        children[i].position.x += Math.cos(t * 0.8 + i) * 0.02;
        children[i].position.z += Math.sin(t * 0.8 + i) * 0.02;
      }
    }
  });

  return (
    <group>
      {/* Birds (Active during Day & Sunset) */}
      {(timeOfDay === 'day' || timeOfDay === 'sunset') && (
        <group ref={birdsGroupRef} position={[0, 18, 0]}>
          {[-2, 0, 2].map((offset, idx) => (
            <group key={idx} position={[offset * 1.5, Math.sin(offset) * 0.5, offset * 1.2]}>
              {/* Bird wings V-shape */}
              <mesh rotation={[0, 0, 0.3]} position={[-0.2, 0, 0]}>
                <boxGeometry args={[0.4, 0.03, 0.15]} />
                <meshBasicMaterial color="#1d3557" />
              </mesh>
              <mesh rotation={[0, 0, -0.3]} position={[0.2, 0, 0]}>
                <boxGeometry args={[0.4, 0.03, 0.15]} />
                <meshBasicMaterial color="#1d3557" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Butterflies around Cherry Tree and Flowers */}
      {timeOfDay !== 'night' && (
        <group ref={butterfliesRef} position={[-6, 0, 10]}>
          {[
            [-1, 1.2, 1],
            [1.2, 1.5, -0.8],
            [0.5, 1.1, 1.5],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <sphereGeometry args={[0.12, 6, 6]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#ffb703' : '#fb8500'} />
            </mesh>
          ))}
        </group>
      )}

      {/* Glowing Fireflies (Active during Sunset & Night) - Emissive mesh only, no dynamic point lights for max performance */}
      {(timeOfDay === 'night' || timeOfDay === 'sunset') && (
        <group ref={firefliesRef}>
          {FIREFLY_POSITIONS.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.12, 6, 6]} />
              <meshBasicMaterial color="#ccff00" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
