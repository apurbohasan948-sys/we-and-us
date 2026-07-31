import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LocationConfig } from '../../types';
import { soundManager } from '../../audio/soundManager';

interface GlowingMemoryOrbProps {
  location: LocationConfig;
  playerPos: THREE.Vector3;
  onSelect: (locationId: LocationConfig['id']) => void;
  memoryCount: number;
}

export const GlowingMemoryOrb: React.FC<GlowingMemoryOrbProps> = ({
  location,
  playerPos,
  onSelect,
  memoryCount,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [isNear, setIsNear] = useState(false);

  // Pre-calculated static vectors
  const posVec = useMemo(() => new THREE.Vector3(...location.position), [location.position]);
  const orbPositionY = location.position[1] + 2.2;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Floating bobbing motion
    if (meshRef.current) {
      meshRef.current.position.y = orbPositionY + Math.sin(t * 2 + location.position[0]) * 0.25;
      meshRef.current.rotation.y = t * 0.8;
    }

    if (ringRef.current) {
      ringRef.current.position.y = orbPositionY + Math.sin(t * 2 + location.position[0]) * 0.25;
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(t) * 0.2;
      ringRef.current.rotation.z = t * 0.5;
    }

    // Proximity detection using distanceToSquared (avoids sqrt)
    const distSq = playerPos.distanceToSquared(posVec);
    const nearThresholdSq = 20.25; // 4.5 * 4.5
    if (distSq < nearThresholdSq && !isNear) {
      setIsNear(true);
      soundManager.playOrbChime();
    } else if (distSq >= nearThresholdSq && isNear) {
      setIsNear(false);
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    soundManager.playOrbChime();
    onSelect(location.id);
  };

  const glowColor = location.color;
  const isHighlighted = hovered || isNear;

  return (
    <group position={[location.position[0], 0, location.position[2]]}>
      {/* Ground marker circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[1.2, 1.6, 16]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={isHighlighted ? 0.8 : 0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Main floating orb */}
      <mesh
        ref={meshRef}
        position={[0, orbPositionY, 0]}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.65, 16, 16]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={isHighlighted ? 1.5 : 0.8}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* Outer spinning ring */}
      <mesh ref={ringRef} position={[0, orbPositionY, 0]}>
        <torusGeometry args={[1.0, 0.04, 8, 16]} />
        <meshBasicMaterial color={glowColor} transparent opacity={isHighlighted ? 0.9 : 0.5} />
      </mesh>

      {/* Point light emitting soft warm aura (Only active when near or hovered for max performance) */}
      {isHighlighted && (
        <pointLight
          position={[0, orbPositionY, 0]}
          color={glowColor}
          intensity={3}
          distance={6}
        />
      )}

      {/* Floating HTML UI Label */}
      <Html
        position={[0, orbPositionY + 1.2, 0]}
        center
        distanceFactor={15}
        zIndexRange={[100, 0]}
      >
        <div
          onClick={handleClick}
          className={`cursor-pointer transition-all duration-300 transform select-none ${
            isHighlighted ? 'scale-110 -translate-y-1' : 'scale-100 opacity-90'
          }`}
        >
          <div
            className={`px-3 py-1.5 rounded-full backdrop-blur-md shadow-lg border flex items-center space-x-2 whitespace-nowrap text-xs font-medium ${
              isHighlighted
                ? 'bg-amber-900/80 border-amber-300/80 text-amber-100 ring-2 ring-amber-400/50'
                : 'bg-slate-900/70 border-white/20 text-slate-100'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{ backgroundColor: glowColor }}
            />
            <span className="font-semibold tracking-wide">{location.name}</span>
            <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[10px]">
              {memoryCount}
            </span>
          </div>

          {isNear && (
            <div className="mt-1 text-center">
              <span className="inline-block bg-amber-400 text-slate-950 font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md animate-bounce">
                Tap to Explore
              </span>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};
