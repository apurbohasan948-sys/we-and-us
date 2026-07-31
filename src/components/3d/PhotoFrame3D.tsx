import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Memory } from '../../types';
import { soundManager } from '../../audio/soundManager';

interface PhotoFrame3DProps {
  memory: Memory;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  frameStyle?: 'wall' | 'signboard' | 'hanging' | 'easel';
  playerPos: THREE.Vector3;
  onSelectMemory: (mem: Memory) => void;
}

// Global texture cache to prevent re-fetching/re-creating textures
const textureCache = new Map<string, THREE.Texture>();
const textureLoader = new THREE.TextureLoader();

function createFallbackTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 384);
    grad.addColorStop(0, '#2b2d42');
    grad.addColorStop(1, '#8d99ae');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 256, 192);
  }
  return new THREE.CanvasTexture(canvas);
}

export const PhotoFrame3D: React.FC<PhotoFrame3DProps> = ({
  memory,
  position,
  rotation = [0, 0, 0],
  scale = 1.0,
  frameStyle = 'wall',
  playerPos,
  onSelectMemory,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const frameMeshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  const imgUrl = memory.media[0]?.url;
  const posVec = useMemo(() => new THREE.Vector3(...position), [position]);

  // Load photo texture cleanly
  useEffect(() => {
    if (!imgUrl) return;

    if (textureCache.has(imgUrl)) {
      setTexture(textureCache.get(imgUrl)!);
      return;
    }

    textureLoader.load(
      imgUrl,
      (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        textureCache.set(imgUrl, loadedTex);
        setTexture(loadedTex);
      },
      undefined,
      () => {
        // Fallback texture on load error
        const fb = createFallbackTexture(memory.title);
        textureCache.set(imgUrl, fb);
        setTexture(fb);
      }
    );
  }, [imgUrl, memory.title]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Check distance to player
    const distSq = playerPos.distanceToSquared(posVec);
    const nearThresholdSq = 30.25; // ~5.5 units

    const currentlyNear = distSq < nearThresholdSq;
    if (currentlyNear !== isNear) {
      setIsNear(currentlyNear);
      if (currentlyNear) {
        soundManager.playOrbChime();
      }
    }

    // Smooth scale enlargement when near or hovered
    const isFocused = currentlyNear || hovered;
    const targetScale = isFocused ? scale * 1.25 : scale;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, delta * 8));

    // Gentle float/sway for hanging style
    if (frameStyle === 'hanging') {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.z = Math.sin(t * 1.5 + position[0]) * 0.05;
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    soundManager.playClickSound();
    onSelectMemory(memory);
  };

  const isHighlighted = isNear || hovered;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={[scale, scale, scale]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* 3D Frame Geometry according to frameStyle */}

      {/* 1. Wall Frame (Classic Picture Frame) */}
      {frameStyle === 'wall' && (
        <group>
          {/* Wooden Frame Border */}
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[2.2, 1.7, 0.1]} />
            <meshStandardMaterial
              color="#5c3d2e"
              roughness={0.6}
              emissive={isHighlighted ? '#e07a5f' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.3 : 0}
            />
          </mesh>
          {/* Inner Photo Plane */}
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[2.0, 1.5]} />
            {texture ? (
              <meshBasicMaterial map={texture} />
            ) : (
              <meshStandardMaterial color="#333333" />
            )}
          </mesh>
        </group>
      )}

      {/* 2. Wooden Signboard (Standing in field or by path) */}
      {frameStyle === 'signboard' && (
        <group>
          {/* Post Posts */}
          <mesh position={[-0.8, -1.0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2, 8]} />
            <meshStandardMaterial color="#4a2e1b" roughness={0.9} />
          </mesh>
          <mesh position={[0.8, -1.0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2, 8]} />
            <meshStandardMaterial color="#4a2e1b" roughness={0.9} />
          </mesh>
          {/* Board Backing */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.4, 1.7, 0.12]} />
            <meshStandardMaterial
              color="#6f4e37"
              roughness={0.8}
              emissive={isHighlighted ? '#f4a261' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.3 : 0}
            />
          </mesh>
          {/* Photo Plane */}
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[2.2, 1.5]} />
            {texture ? (
              <meshBasicMaterial map={texture} />
            ) : (
              <meshStandardMaterial color="#333333" />
            )}
          </mesh>
        </group>
      )}

      {/* 3. Hanging Rope Frame (From trees or porch) */}
      {frameStyle === 'hanging' && (
        <group>
          {/* Hanging Ropes */}
          <mesh position={[-0.7, 1.0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.5, 6]} />
            <meshStandardMaterial color="#d4a373" />
          </mesh>
          <mesh position={[0.7, 1.0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.5, 6]} />
            <meshStandardMaterial color="#d4a373" />
          </mesh>
          {/* Wooden Frame */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.0, 1.5, 0.08]} />
            <meshStandardMaterial
              color="#8c5a3c"
              roughness={0.7}
              emissive={isHighlighted ? '#ffb703' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.3 : 0}
            />
          </mesh>
          {/* Photo Plane */}
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.85, 1.35]} />
            {texture ? (
              <meshBasicMaterial map={texture} />
            ) : (
              <meshStandardMaterial color="#333333" />
            )}
          </mesh>
        </group>
      )}

      {/* 4. Easel Frame (Art Stand) */}
      {frameStyle === 'easel' && (
        <group>
          {/* Easel Tripod Legs */}
          <mesh position={[-0.6, -0.8, -0.3]} rotation={[0.2, 0, -0.15]}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
            <meshStandardMaterial color="#3d2314" />
          </mesh>
          <mesh position={[0.6, -0.8, -0.3]} rotation={[0.2, 0, 0.15]}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
            <meshStandardMaterial color="#3d2314" />
          </mesh>
          <mesh position={[0, -0.8, -0.6]} rotation={[-0.3, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
            <meshStandardMaterial color="#3d2314" />
          </mesh>
          {/* Canvas Backing */}
          <mesh position={[0, 0.2, 0]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[2.3, 1.7, 0.1]} />
            <meshStandardMaterial
              color="#d4a373"
              roughness={0.7}
              emissive={isHighlighted ? '#81b29a' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.3 : 0}
            />
          </mesh>
          {/* Photo Plane */}
          <mesh position={[0, 0.2, 0.06]} rotation={[-0.1, 0, 0]}>
            <planeGeometry args={[2.1, 1.5]} />
            {texture ? (
              <meshBasicMaterial map={texture} />
            ) : (
              <meshStandardMaterial color="#333333" />
            )}
          </mesh>
        </group>
      )}

      {/* Highlight Aura Light when close */}
      {isHighlighted && (
        <pointLight color="#f4a261" intensity={2.5} distance={4} position={[0, 0, 0.5]} />
      )}

      {/* In-world Caption Card (Fades in when near or hovered) */}
      {isHighlighted && (
        <Html
          position={[0, -1.3, 0]}
          center
          distanceFactor={14}
          zIndexRange={[100, 0]}
        >
          <div className="bg-slate-900/90 text-white px-3.5 py-2 rounded-xl border border-amber-400/40 shadow-2xl backdrop-blur-md pointer-events-none min-w-[180px] text-center animate-fade-in">
            <div className="text-xs font-serif font-bold text-amber-200 truncate">
              {memory.title}
            </div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">
              {memory.date} • {memory.album}
            </div>
            <div className="mt-1 text-[9px] font-semibold text-amber-400 bg-amber-500/10 py-0.5 px-2 rounded-full border border-amber-400/20 inline-block">
              Click photo to view gallery →
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
