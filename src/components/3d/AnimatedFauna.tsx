import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay } from '../../types';

interface AnimatedFaunaProps {
  timeOfDay: TimeOfDay;
}

const FIREFLY_POSITIONS: [number, number, number][] = [
  [-30, 1.8, 15], [-15, 2.0, -30], [25, 1.8, 25], [38, 2.2, -20],
  [8, 1.6, -40], [-40, 2.0, -8], [42, 1.9, 12], [3, 1.4, 20],
  [-80, 1.5, 50], [-70, 1.8, 80], [-85, 2.1, 30], [-90, 1.4, 10],
  [-20, 1.6, -75], [-40, 1.8, -85], [-10, 2.0, -90], [-30, 1.5, -60],
  [75, 2.2, 55], [88, 2.5, 40], [95, 2.0, 70], [80, 1.8, 25],
  [0, 1.6, 60], [-10, 1.9, 45], [15, 1.5, 75], [-55, 1.7, -25],
  [50, 1.9, -60], [60, 2.2, -45], [-65, 1.5, 20], [70, 2.0, -10],
];

export const AnimatedFauna: React.FC<AnimatedFaunaProps> = ({ timeOfDay }) => {
  const birdsGroupRef = useRef<THREE.Group>(null);
  const butterfliesRef = useRef<THREE.Group>(null);
  const firefliesRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (birdsGroupRef.current) {
      birdsGroupRef.current.position.x = Math.cos(t * 0.12) * 45;
      birdsGroupRef.current.position.z = Math.sin(t * 0.12) * 45;
      birdsGroupRef.current.position.y = 22 + Math.sin(t * 0.4) * 3;
      birdsGroupRef.current.rotation.y = -t * 0.12 - Math.PI / 2;
    }

    if (butterfliesRef.current) {
      const children = butterfliesRef.current.children;
      for (let i = 0; i < children.length; i++) {
        children[i].position.y = 1.4 + Math.sin(t * 3 + i) * 0.4;
        children[i].position.x += Math.sin(t * 2 + i) * 0.02;
      }
    }

    if (firefliesRef.current) {
      const children = firefliesRef.current.children;
      for (let i = 0; i < children.length; i++) {
        children[i].position.y = 1.6 + Math.sin(t * 1.5 + i * 2) * 0.5;
        children[i].position.x += Math.cos(t * 0.8 + i) * 0.025;
        children[i].position.z += Math.sin(t * 0.8 + i) * 0.025;
      }
    }
  });

  return (
    <group>
      {(timeOfDay !== 'night') && (
        <group ref={birdsGroupRef} position={[0, 22, 0]}>
          {[-3, -1, 1, 3].map((offset, idx) => (
            <group key={idx} position={[offset * 2.0, Math.sin(offset) * 0.6, offset * 1.5]}>
              <mesh rotation={[0, 0, 0.3]} position={[-0.2, 0, 0]}>
                <boxGeometry args={[0.5, 0.04, 0.18]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              <mesh rotation={[0, 0, -0.3]} position={[0.2, 0, 0]}>
                <boxGeometry args={[0.5, 0.04, 0.18]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {timeOfDay !== 'night' && (
        <group ref={butterfliesRef} position={[25, 0, 30]}>
          {[
            [-1, 1.2, 1],
            [1.2, 1.5, -0.8],
            [0.5, 1.1, 1.5],
            [-2.0, 1.3, -1.2],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <sphereGeometry args={[0.14, 6, 6]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#ef4444' : '#facc15'} />
            </mesh>
          ))}
        </group>
      )}

      {(timeOfDay === 'night' || timeOfDay === 'evening' || timeOfDay === 'sunset') && (
        <group ref={firefliesRef}>
          {FIREFLY_POSITIONS.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.15, 6, 6]} />
              <meshBasicMaterial color="#a3e635" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
