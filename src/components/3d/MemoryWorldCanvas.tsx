import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents } from '@react-three/drei';
import * as THREE from 'three';
import { LocationConfig, Memory, EnvironmentSettings, BenchConfig } from '../../types';
import { EnvironmentScene } from './EnvironmentScene';
import { TerrainAndRiver } from './TerrainAndRiver';
import { VillageBuildings } from './VillageBuildings';
import { AnimatedFauna } from './AnimatedFauna';
import { PlayerCharacter } from './PlayerCharacter';
import { MemoryTrail3D } from './MemoryTrail3D';

interface MemoryWorldCanvasProps {
  memories: Memory[];
  onSelectLocation: (locationId: LocationConfig['id']) => void;
  onSelectMemory: (memory: Memory) => void;
  envSettings: EnvironmentSettings;
  joystickInput?: { x: number; y: number } | null;
  teleportTarget?: THREE.Vector3 | null;
  onMovementChange?: (isMoving: boolean) => void;
  onPositionUpdate?: (pos: THREE.Vector3) => void;
  activeBench?: BenchConfig | null;
  onBenchSelect?: (bench: BenchConfig | null) => void;
}

export const MemoryWorldCanvas: React.FC<MemoryWorldCanvasProps> = ({
  memories,
  onSelectLocation,
  onSelectMemory,
  envSettings,
  joystickInput,
  teleportTarget,
  onMovementChange,
  onPositionUpdate,
  activeBench,
  onBenchSelect,
}) => {
  const [playerPos, setPlayerPos] = useState<THREE.Vector3>(() => new THREE.Vector3(0, 0, 5));
  const [targetClickPos, setTargetClickPos] = useState<THREE.Vector3 | null>(null);
  const [internalBench, setInternalBench] = useState<BenchConfig | null>(null);
  const currentBench = activeBench !== undefined ? activeBench : internalBench;

  const handleSelectBench = (bench: BenchConfig | null) => {
    setInternalBench(bench);
    if (onBenchSelect) onBenchSelect(bench);
  };

  const handlePlayerPosUpdate = (pos: THREE.Vector3) => {
    setPlayerPos(pos);
    if (onPositionUpdate) onPositionUpdate(pos);
  };

  const handleGroundClick = (e: any) => {
    if (e.point) {
      setTargetClickPos(e.point.clone());
      handleSelectBench(null);
    }
  };

  const isShadowEnabled = envSettings.quality !== 'low';

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        shadows={isShadowEnabled}
        dpr={
          envSettings.quality === 'low'
            ? [0.8, 1]
            : [1, Math.min(1.5, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]
        }
        performance={{ min: 0.5 }}
        gl={{
          powerPreference: 'high-performance',
          antialias: envSettings.quality !== 'low',
          alpha: false,
          stencil: false,
          depth: true,
          precision: envSettings.quality === 'low' ? 'lowp' : 'mediump',
        }}
        camera={{ position: [0, 8, 12], fov: 72, near: 0.4, far: 280 }}
        onClick={handleGroundClick}
        className="w-full h-full cursor-pointer"
      >
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />

        {/* Dynamic Environment, Sky & Weather */}
        <EnvironmentScene
          timeOfDay={envSettings.timeOfDay}
          weather={envSettings.weather}
          season={envSettings.season}
          quality={envSettings.quality}
        />

        {/* Open World Terrain, Rivers & Resting Benches */}
        <TerrainAndRiver
          playerPos={playerPos}
          onSelectBench={(bench) => handleSelectBench(bench)}
        />

        {/* 3D Memory Trails, Lanterns, Signposts & Gazebos */}
        <MemoryTrail3D />

        {/* Bangladeshi Village Buildings & In-World 3D Memory Media */}
        <VillageBuildings
          memories={memories}
          playerPos={playerPos}
          onSelectMemory={onSelectMemory}
        />

        {/* Ambient Wildlife */}
        <AnimatedFauna timeOfDay={envSettings.timeOfDay} />

        {/* Player Character & Follow Camera */}
        <PlayerCharacter
          onPositionUpdate={handlePlayerPosUpdate}
          onMovementChange={onMovementChange}
          joystickInput={joystickInput}
          targetClickPos={targetClickPos}
          clearTargetClick={() => setTargetClickPos(null)}
          teleportPos={teleportTarget}
          activeBench={currentBench}
          onStandUp={() => handleSelectBench(null)}
        />
      </Canvas>
    </div>
  );
};
