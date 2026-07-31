import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay, WeatherType, SeasonType, QualityLevel } from '../../types';

interface EnvironmentSceneProps {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  season?: SeasonType;
  quality?: QualityLevel;
}

export const EnvironmentScene: React.FC<EnvironmentSceneProps> = ({
  timeOfDay,
  weather,
  season = 'monsoon',
  quality = 'auto',
}) => {
  const rainRef = useRef<THREE.Points>(null);
  const starsRef = useRef<THREE.Points>(null);

  const isRaining = weather === 'rain';
  const isFoggy = weather === 'fog';

  const rainParticleCount = quality === 'low' ? 300 : 600;
  const starParticleCount = quality === 'low' ? 200 : 450;

  // Rich Lighting & Atmosphere per TimeOfDay
  const environmentColors = useMemo(() => {
    switch (timeOfDay) {
      case 'sunrise':
        return {
          sky: '#fdba74',
          fog: '#fed7aa',
          ambient: '#ffedd5',
          ambientIntensity: 0.8,
          sunColor: '#f97316',
          sunIntensity: 2.2,
          sunPos: [-40, 12, -20] as [number, number, number],
        };
      case 'morning':
        return {
          sky: '#bae6fd',
          fog: '#e0f2fe',
          ambient: '#ffffff',
          ambientIntensity: 0.9,
          sunColor: '#fef08a',
          sunIntensity: 2.4,
          sunPos: [-20, 28, -10] as [number, number, number],
        };
      case 'noon':
        return {
          sky: '#38bdf8',
          fog: '#e0f2fe',
          ambient: '#ffffff',
          ambientIntensity: 1.0,
          sunColor: '#fef08a',
          sunIntensity: 2.8,
          sunPos: [0, 45, 0] as [number, number, number],
        };
      case 'afternoon':
        return {
          sky: '#7dd3fc',
          fog: '#e0f2fe',
          ambient: '#fef3c7',
          ambientIntensity: 0.85,
          sunColor: '#facc15',
          sunIntensity: 2.3,
          sunPos: [25, 25, 10] as [number, number, number],
        };
      case 'sunset':
        return {
          sky: '#f97316',
          fog: '#fb923c',
          ambient: '#fed7aa',
          ambientIntensity: 0.7,
          sunColor: '#ef4444',
          sunIntensity: 2.4,
          sunPos: [40, 10, 20] as [number, number, number],
        };
      case 'evening':
        return {
          sky: '#475569',
          fog: '#334155',
          ambient: '#94a3b8',
          ambientIntensity: 0.45,
          sunColor: '#fdba74',
          sunIntensity: 1.1,
          sunPos: [45, 5, 25] as [number, number, number],
        };
      case 'night':
      default:
        return {
          sky: '#090d16',
          fog: '#111827',
          ambient: '#1e293b',
          ambientIntensity: 0.45,
          sunColor: '#93c5fd', // Silvery soft moonlight
          sunIntensity: 0.95,
          sunPos: [-30, 45, 25] as [number, number, number],
        };
    }
  }, [timeOfDay]);

  const fogRange = useMemo(() => {
    if (isFoggy) return [40, 200] as [number, number];
    if (weather === 'cloudy') return [100, 320] as [number, number];
    if (timeOfDay === 'night') return [120, 420] as [number, number];
    return [160, 520] as [number, number];
  }, [isFoggy, weather, timeOfDay]);

  const starPositions = useMemo(() => {
    const pos = new Float32Array(starParticleCount * 3);
    for (let i = 0; i < starParticleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 160;
      pos[i * 3 + 1] = Math.random() * 60 + 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 160;
    }
    return pos;
  }, [starParticleCount]);

  const rainPositions = useMemo(() => {
    const pos = new Float32Array(rainParticleCount * 3);
    for (let i = 0; i < rainParticleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 1] = Math.random() * 40 + 5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    return pos;
  }, [rainParticleCount]);

  useFrame(() => {
    if (isRaining && rainRef.current) {
      const positions = rainRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < rainParticleCount; i++) {
        positions[i * 3 + 1] -= 1.1;
        if (positions[i * 3 + 1] < 0) {
          positions[i * 3 + 1] = 40;
        }
      }
      rainRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if ((timeOfDay === 'night' || timeOfDay === 'evening') && starsRef.current) {
      starsRef.current.rotation.y += 0.0003;
    }
  });

  const shadowMapSize = quality === 'high' ? 1024 : 512;

  return (
    <>
      <color attach="background" args={[environmentColors.sky]} />
      <fog attach="fog" args={[environmentColors.fog, fogRange[0], fogRange[1]]} />
      <ambientLight color={environmentColors.ambient} intensity={environmentColors.ambientIntensity} />

      <directionalLight
        position={environmentColors.sunPos}
        color={environmentColors.sunColor}
        intensity={environmentColors.sunIntensity}
        castShadow={quality !== 'low'}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-bias={-0.0005}
        shadow-camera-far={90}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
      />

      {(timeOfDay === 'night' || timeOfDay === 'evening') && (
        <group position={[-60, 80, 50]}>
          {/* Moon Glowing Disc */}
          <mesh>
            <sphereGeometry args={[4.2, 24, 24]} />
            <meshBasicMaterial color="#e0f2fe" />
          </mesh>
          {/* Soft Moonlight Halo Corona */}
          <mesh>
            <sphereGeometry args={[7.0, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>
      )}

      {(timeOfDay === 'night' || timeOfDay === 'evening' || timeOfDay === 'sunset') && (
        <points ref={starsRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.35} color="#ffffff" transparent opacity={timeOfDay === 'night' ? 0.9 : 0.4} />
        </points>
      )}

      {isRaining && (
        <points ref={rainRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[rainPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.25} color="#38bdf8" transparent opacity={0.7} />
        </points>
      )}
    </>
  );
};
