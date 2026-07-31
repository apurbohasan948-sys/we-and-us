import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, AdaptiveDpr, AdaptiveEvents } from '@react-three/drei';
import * as THREE from 'three';
import { LocationConfig, Memory, EnvironmentSettings } from '../../types';
import { EnvironmentScene } from './EnvironmentScene';
import { TerrainAndRiver } from './TerrainAndRiver';
import { VillageBuildings } from './VillageBuildings';
import { AnimatedFauna } from './AnimatedFauna';
import { PlayerCharacter } from './PlayerCharacter';

interface MemoryWorldCanvasProps {
  memories: Memory[];
  onSelectLocation: (locationId: LocationConfig['id']) => void;
  onSelectMemory: (memory: Memory) => void;
  envSettings: EnvironmentSettings;
  joystickInput?: { x: number; y: number } | null;
  teleportTarget?: THREE.Vector3 | null;
  onMovementChange?: (isMoving: boolean) => void;
}

export const MemoryWorldCanvas: React.FC<MemoryWorldCanvasProps> = ({
  memories,
  onSelectLocation,
  onSelectMemory,
  envSettings,
  joystickInput,
  teleportTarget,
  onMovementChange,
}) => {
  const [playerPos, setPlayerPos] = useState<THREE.Vector3>(() => new THREE.Vector3(0, 0, 5));
  const [targetClickPos, setTargetClickPos] = useState<THREE.Vector3 | null>(null);

  // Handle click on ground to walk there
  const handleGroundClick = (e: any) => {
    if (e.point) {
      setTargetClickPos(e.point.clone());
    }
  };

  // Determine shadow setting based on performance quality mode
  const isShadowEnabled = envSettings.quality !== 'low';

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        shadows={isShadowEnabled}
        dpr={envSettings.quality === 'low' ? [0.8, 1] : [1, Math.min(1.5, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
        performance={{ min: 0.5 }}
        gl={{
          powerPreference: 'high-performance',
          antialias: envSettings.quality !== 'low',
          alpha: false,
          stencil: false,
          depth: true,
          precision: envSettings.quality === 'low' ? 'lowp' : 'mediump',
        }}
        camera={{ position: [0, 10, 15], fov: 50, near: 0.5, far: 80 }}
        onClick={handleGroundClick}
        className="w-full h-full cursor-pointer"
      >
        {/* Adaptive resolution scaling when FPS drops */}
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />

        {/* Environment Sky & Lighting */}
        <EnvironmentScene
          timeOfDay={envSettings.timeOfDay}
          isRaining={envSettings.isRaining}
          quality={envSettings.quality}
        />

        {/* Island Ground, River & Pathways */}
        <TerrainAndRiver />

        {/* 3D Village Buildings & In-World Physical Photos */}
        <VillageBuildings
          memories={memories}
          playerPos={playerPos}
          onSelectMemory={onSelectMemory}
        />

        {/* Wildlife & Animated Flora */}
        <AnimatedFauna timeOfDay={envSettings.timeOfDay} />

        {/* Player Character & Dynamic 3rd Person Camera */}
        <PlayerCharacter
          onPositionUpdate={setPlayerPos}
          onMovementChange={onMovementChange}
          joystickInput={joystickInput}
          targetClickPos={targetClickPos}
          clearTargetClick={() => setTargetClickPos(null)}
          teleportPos={teleportTarget}
        />

        {/* Smooth Camera Controls for manual touch/mouse pan */}
        <OrbitControls
          enablePan={false}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={6}
          maxDistance={35}
          rotateSpeed={0.8}
        />
      </Canvas>
    </div>
  );
};
