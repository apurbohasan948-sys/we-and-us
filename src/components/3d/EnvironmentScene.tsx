import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay, QualityLevel } from '../../types';

interface EnvironmentSceneProps {
  timeOfDay: TimeOfDay;
  isRaining: boolean;
  quality?: QualityLevel;
}

export const EnvironmentScene: React.FC<EnvironmentSceneProps> = ({
  timeOfDay,
  isRaining,
  quality = 'auto',
}) => {
  const rainRef = useRef<THREE.Points>(null);
  const starsRef = useRef<THREE.Points>(null);

  // Dynamic particle count based on device quality setting
  const rainParticleCount = quality === 'low' ? 200 : 400;
  const starParticleCount = quality === 'low' ? 150 : 300;

  // Colors based on TimeOfDay
  const environmentColors = useMemo(() => {
    switch (timeOfDay) {
      case 'sunset':
        return {
          sky: '#f4a261',
          fog: '#e76f51',
          ambient: '#ffdda1',
          ambientIntensity: 0.7,
          sunColor: '#ff7043',
          sunIntensity: 2.5,
          sunPos: [20, 10, -25] as [number, number, number],
        };
      case 'night':
        return {
          sky: '#0a1128',
          fog: '#1c2541',
          ambient: '#3a5a40',
          ambientIntensity: 0.35,
          sunColor: '#a3cef1',
          sunIntensity: 0.8,
          sunPos: [-15, 25, 20] as [number, number, number],
        };
      case 'day':
      default:
        return {
          sky: '#bde0fe',
          fog: '#e8f1f5',
          ambient: '#ffffff',
          ambientIntensity: 0.9,
          sunColor: '#fff3b0',
          sunIntensity: 2.2,
          sunPos: [15, 30, 15] as [number, number, number],
        };
    }
  }, [timeOfDay]);

  // Generate Starfield
  const starPositions = useMemo(() => {
    const pos = new Float32Array(starParticleCount * 3);
    for (let i = 0; i < starParticleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 120;
      pos[i * 3 + 1] = Math.random() * 50 + 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    return pos;
  }, [starParticleCount]);

  // Generate Raindrops
  const rainPositions = useMemo(() => {
    const pos = new Float32Array(rainParticleCount * 3);
    for (let i = 0; i < rainParticleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 1] = Math.random() * 30 + 5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    return pos;
  }, [rainParticleCount]);

  useFrame(() => {
    // Animate falling rain
    if (isRaining && rainRef.current) {
      const positions = rainRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < rainParticleCount; i++) {
        positions[i * 3 + 1] -= 0.8;
        if (positions[i * 3 + 1] < 0) {
          positions[i * 3 + 1] = 30;
        }
      }
      rainRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Twinkle stars
    if (timeOfDay === 'night' && starsRef.current) {
      starsRef.current.rotation.y += 0.0003;
    }
  });

  const shadowMapSize = quality === 'high' ? 1024 : 512;

  return (
    <>
      {/* Sky Background Color */}
      <color attach="background" args={[environmentColors.sky]} />

      {/* Atmospheric Soft Fog */}
      <fog attach="fog" args={[environmentColors.fog, 20, 65]} />

      {/* Ambient Fill Light */}
      <ambientLight color={environmentColors.ambient} intensity={environmentColors.ambientIntensity} />

      {/* Main Sun / Moon Directional Light with Optimized Shadows */}
      <directionalLight
        position={environmentColors.sunPos}
        color={environmentColors.sunColor}
        intensity={environmentColors.sunIntensity}
        castShadow={quality !== 'low'}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-bias={-0.0005}
        shadow-camera-far={60}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />

      {/* Night Starfield */}
      {(timeOfDay === 'night' || timeOfDay === 'sunset') && (
        <points ref={starsRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[starPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial size={0.3} color="#ffffff" transparent opacity={timeOfDay === 'night' ? 0.9 : 0.4} />
        </points>
      )}

      {/* Falling Rain Particles */}
      {isRaining && (
        <points ref={rainRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[rainPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial size={0.2} color="#8ecae6" transparent opacity={0.6} />
        </points>
      )}
    </>
  );
};
