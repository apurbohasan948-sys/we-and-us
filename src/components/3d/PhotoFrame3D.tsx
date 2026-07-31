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

const textureCache = new Map<string, THREE.Texture>();
const textureLoader = new THREE.TextureLoader();

function createFallbackTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 384);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 256, 192);
  }
  return new THREE.CanvasTexture(canvas);
}

const _tempScaleVec = new THREE.Vector3();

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
  const [hovered, setHovered] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  const firstMedia = memory.media[0];
  const mediaUrl = firstMedia?.url;
  const isVideo = firstMedia?.type === 'video';
  const posVec = useMemo(() => new THREE.Vector3(...position), [position]);

  // Load Image or Video Texture
  useEffect(() => {
    if (!mediaUrl) return;

    if (textureCache.has(mediaUrl)) {
      setTexture(textureCache.get(mediaUrl)!);
      return;
    }

    if (isVideo) {
      // Create HTML5 Video Element for 3D Video Texture
      const video = document.createElement('video');
      video.src = mediaUrl;
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.play().catch(() => {});

      const vidTex = new THREE.VideoTexture(video);
      vidTex.colorSpace = THREE.SRGBColorSpace;
      textureCache.set(mediaUrl, vidTex);
      setTexture(vidTex);
    } else {
      textureLoader.load(
        mediaUrl,
        (loadedTex) => {
          loadedTex.colorSpace = THREE.SRGBColorSpace;
          textureCache.set(mediaUrl, loadedTex);
          setTexture(loadedTex);
        },
        undefined,
        () => {
          const fb = createFallbackTexture(memory.title);
          textureCache.set(mediaUrl, fb);
          setTexture(fb);
        }
      );
    }
  }, [mediaUrl, isVideo, memory.title]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const distSq = playerPos.distanceToSquared(posVec);
    const nearThresholdSq = 36.0; // ~6 units

    const currentlyNear = distSq < nearThresholdSq;
    if (currentlyNear !== isNear) {
      setIsNear(currentlyNear);
      if (currentlyNear) {
        soundManager.playOrbChime();
      }
    }

    const isFocused = currentlyNear || hovered;
    const targetScale = isFocused ? scale * 1.25 : scale;
    _tempScaleVec.set(targetScale, targetScale, targetScale);
    groupRef.current.scale.lerp(_tempScaleVec, Math.min(1, delta * 8));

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
      {/* Wall Frame */}
      {frameStyle === 'wall' && (
        <group>
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[2.2, 1.7, 0.1]} />
            <meshStandardMaterial
              color="#451a03"
              roughness={0.6}
              emissive={isHighlighted ? '#eab308' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[2.0, 1.5]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
        </group>
      )}

      {/* Signboard Frame */}
      {frameStyle === 'signboard' && (
        <group>
          <mesh position={[-0.8, -1.0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2, 8]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0.8, -1.0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2, 8]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.4, 1.7, 0.12]} />
            <meshStandardMaterial
              color="#78350f"
              roughness={0.8}
              emissive={isHighlighted ? '#ca8a04' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[2.2, 1.5]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
        </group>
      )}

      {/* Hanging Frame */}
      {frameStyle === 'hanging' && (
        <group>
          <mesh position={[-0.7, 1.0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.5, 6]} />
            <meshStandardMaterial color="#ca8a04" />
          </mesh>
          <mesh position={[0.7, 1.0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.5, 6]} />
            <meshStandardMaterial color="#ca8a04" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.0, 1.5, 0.08]} />
            <meshStandardMaterial
              color="#451a03"
              roughness={0.7}
              emissive={isHighlighted ? '#facc15' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.85, 1.35]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
        </group>
      )}

      {/* Easel Frame */}
      {frameStyle === 'easel' && (
        <group>
          <mesh position={[-0.6, -0.8, -0.3]} rotation={[0.2, 0, -0.15]}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0.6, -0.8, -0.3]} rotation={[0.2, 0, 0.15]}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, -0.8, -0.6]} rotation={[-0.3, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 0.2, 0]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[2.3, 1.7, 0.1]} />
            <meshStandardMaterial
              color="#a16207"
              roughness={0.7}
              emissive={isHighlighted ? '#eab308' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, 0.2, 0.06]} rotation={[-0.1, 0, 0]}>
            <planeGeometry args={[2.1, 1.5]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
        </group>
      )}

      {/* Video Badge Icon if video */}
      {isVideo && (
        <mesh position={[0.8, 0.6, 0.1]}>
          <boxGeometry args={[0.3, 0.25, 0.05]} />
          <meshStandardMaterial color="#ef4444" emissive="#f87171" emissiveIntensity={0.6} />
        </mesh>
      )}

      {/* Soft Proximity Aura */}
      {isHighlighted && (
        <pointLight color="#fef08a" intensity={3.0} distance={4.5} position={[0, 0, 0.5]} />
      )}

      {/* In-world HTML Caption Card */}
      {isHighlighted && (
        <Html position={[0, -1.3, 0]} center distanceFactor={14} zIndexRange={[100, 0]}>
          <div className="bg-slate-900/90 text-white px-3.5 py-2 rounded-xl border border-amber-400/40 shadow-2xl backdrop-blur-md pointer-events-none min-w-[180px] text-center animate-fade-in">
            <div className="text-xs font-serif font-bold text-amber-200 truncate flex items-center justify-center space-x-1">
              {isVideo && <span className="text-red-400 font-bold">▶ [MP4 Video]</span>}
              <span>{memory.title}</span>
            </div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">
              {memory.date} • {memory.locationName}
            </div>
            <div className="mt-1 text-[9px] font-semibold text-amber-400 bg-amber-500/10 py-0.5 px-2 rounded-full border border-amber-400/20 inline-block">
              Click to play & view story →
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
