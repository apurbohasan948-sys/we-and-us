import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents } from '@react-three/drei';
import * as THREE from 'three';
import { LocationConfig, Memory, EnvironmentSettings, BenchConfig } from '../../types';
import { EnvironmentScene } from './EnvironmentScene';
import { TerrainAndRiver } from './TerrainAndRiver';
import { VillageBuildings } from './VillageBuildings';
import { AnimatedFauna } from './AnimatedFauna';
import { PlayerCharacter } from './PlayerCharacter';
import { MemoryTrail3D } from './MemoryTrail3D';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('WebGL Rendering Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[400px] bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mb-4 animate-bounce">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-amber-200 mb-2">3D Graphic Engine Reload (3D রিলোড)</h3>
          <p className="text-sm text-slate-300 max-w-md mb-6 leading-relaxed">
            The 3D environment was paused to save graphics memory. Click below to reload the village world.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              if (this.props.onReset) this.props.onReset();
            }}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-2 transition shadow-lg shadow-amber-500/20 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload 3D World / গ্রাম পুনরায় লোড করুন</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const WebGLContextHandler: React.FC = () => {
  const { gl } = useThree();

  useEffect(() => {
    const canvasEl = gl.domElement;
    if (!canvasEl) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      console.warn('WebGL Context Lost. Preventing default and scheduling restore...');
    };

    const handleContextRestored = () => {
      console.info('WebGL Context Restored successfully.');
    };

    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored, false);

    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [gl]);

  return null;
};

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
      <WebGLErrorBoundary>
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
          camera={{ position: [0, 8, 12], fov: 72, near: 0.4, far: 750 }}
          onClick={handleGroundClick}
          className="w-full h-full cursor-pointer"
        >
          <WebGLContextHandler />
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
          timeOfDay={envSettings.timeOfDay}
          onSelectBench={(bench) => handleSelectBench(bench)}
        />

        {/* 3D Memory Trails, Lanterns, Signposts & Gazebos */}
        <MemoryTrail3D />

        {/* Bangladeshi Village Buildings & In-World 3D Memory Media */}
        <VillageBuildings
          memories={memories}
          playerPos={playerPos}
          timeOfDay={envSettings.timeOfDay}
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
      </WebGLErrorBoundary>
    </div>
  );
};
