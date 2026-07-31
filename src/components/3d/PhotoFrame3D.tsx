import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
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
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 768);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 768);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 512, 384);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  const firstMedia = memory.media[0];
  const mediaUrl = firstMedia?.url;
  const isVideo = firstMedia?.type === 'video';
  const posVec = useMemo(() => new THREE.Vector3(...position), [position]);

  // Load High Quality Image or Video Texture with Anisotropic Filtering & Crisp Mipmaps
  useEffect(() => {
    if (!mediaUrl) return;

    if (textureCache.has(mediaUrl)) {
      const cached = textureCache.get(mediaUrl)!;
      setTexture(cached);
      return;
    }

    const maxAnisotropy = gl.capabilities.getMaxAnisotropy() || 16;

    if (isVideo) {
      const video = document.createElement('video');
      video.src = mediaUrl;
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;
      video.play().catch(() => {});

      const vidTex = new THREE.VideoTexture(video);
      vidTex.colorSpace = THREE.SRGBColorSpace;
      vidTex.minFilter = THREE.LinearFilter;
      vidTex.magFilter = THREE.LinearFilter;
      vidTex.generateMipmaps = false;
      textureCache.set(mediaUrl, vidTex);
      setTexture(vidTex);
    } else {
      textureLoader.load(
        mediaUrl,
        (loadedTex) => {
          loadedTex.colorSpace = THREE.SRGBColorSpace;
          loadedTex.generateMipmaps = true;
          loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
          loadedTex.magFilter = THREE.LinearFilter;
          loadedTex.anisotropy = maxAnisotropy;
          loadedTex.needsUpdate = true;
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
  }, [mediaUrl, isVideo, memory.title, gl]);

  // Distance LOD & Smooth Focus Scaling
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const distSq = playerPos.distanceToSquared(posVec);
    const nearThresholdSq = 49.0; // ~7 units

    const currentlyNear = distSq < nearThresholdSq;
    if (currentlyNear !== isNear) {
      setIsNear(currentlyNear);
      if (currentlyNear) {
        soundManager.playOrbChime();
      }
    }

    // Dynamic anisotropy tweak on distance for maximum sharpness when close
    if (texture && !isVideo && texture.anisotropy) {
      if (currentlyNear && texture.anisotropy < 16) {
        texture.anisotropy = 16;
        texture.needsUpdate = true;
      }
    }

    const isFocused = currentlyNear || hovered;
    const targetScale = isFocused ? scale * 1.22 : scale;
    _tempScaleVec.set(targetScale, targetScale, targetScale);
    groupRef.current.scale.lerp(_tempScaleVec, Math.min(1, delta * 8));

    if (frameStyle === 'hanging') {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.z = Math.sin(t * 1.4 + position[0]) * 0.04;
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
      {/* Soft Drop Shadow Behind Frame */}
      <mesh position={[0, 0, -0.08]} rotation={[0, 0, 0]}>
        <planeGeometry args={[2.5, 1.9]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} />
      </mesh>

      {/* 1. Wall Frame (Rich Mahogany Wooden Bezel with Glass Sheen) */}
      {frameStyle === 'wall' && (
        <group>
          {/* Wooden Bezel */}
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[2.3, 1.8, 0.12]} />
            <meshStandardMaterial
              color="#381b0a"
              roughness={0.5}
              metalness={0.1}
              emissive={isHighlighted ? '#eab308' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.35 : 0}
            />
          </mesh>
          {/* Inner Golden Trim */}
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[2.08, 1.58, 0.02]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.3} metalness={0.8} />
          </mesh>
          {/* Photo Plane */}
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[2.0, 1.5]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
          {/* Subtle Glass Reflection Layer */}
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[2.0, 1.5]} />
            <meshPhysicalMaterial
              roughness={0.05}
              transmission={0.92}
              thickness={0.05}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              color="#ffffff"
              transparent
              opacity={0.15}
            />
          </mesh>
        </group>
      )}

      {/* 2. Signboard / Noticeboard Frame (Roadside Billboard style) */}
      {frameStyle === 'signboard' && (
        <group>
          {/* Dual Wooden Posts */}
          <mesh position={[-0.9, -1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.09, 2.2, 8]} />
            <meshStandardMaterial color="#451a03" roughness={0.8} />
          </mesh>
          <mesh position={[0.9, -1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.09, 2.2, 8]} />
            <meshStandardMaterial color="#451a03" roughness={0.8} />
          </mesh>

          {/* Heavy Board Backing */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.5, 1.8, 0.14]} />
            <meshStandardMaterial
              color="#78350f"
              roughness={0.8}
              emissive={isHighlighted ? '#ca8a04' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.35 : 0}
            />
          </mesh>
          {/* Photo Plane */}
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[2.3, 1.6]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
          {/* Glass Layer */}
          <mesh position={[0, 0, 0.09]}>
            <planeGeometry args={[2.3, 1.6]} />
            <meshPhysicalMaterial
              roughness={0.05}
              transmission={0.92}
              thickness={0.05}
              clearcoat={1.0}
              color="#ffffff"
              transparent
              opacity={0.12}
            />
          </mesh>
        </group>
      )}

      {/* 3. Hanging Tree Branch Frame (Suspended Ropes & Wooden Frame) */}
      {frameStyle === 'hanging' && (
        <group>
          {/* Ropes hanging from branch */}
          <mesh position={[-0.8, 1.1, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.8, 6]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.9} />
          </mesh>
          <mesh position={[0.8, 1.1, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.8, 6]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.9} />
          </mesh>

          {/* Wooden Frame */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.1, 1.6, 0.1]} />
            <meshStandardMaterial
              color="#451a03"
              roughness={0.6}
              emissive={isHighlighted ? '#facc15' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.4 : 0}
            />
          </mesh>
          {/* Photo Plane */}
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[1.9, 1.4]} />
            {texture ? <meshBasicMaterial map={texture} /> : <meshStandardMaterial color="#1e293b" />}
          </mesh>
          {/* Glass Reflection */}
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[1.9, 1.4]} />
            <meshPhysicalMaterial
              roughness={0.05}
              transmission={0.9}
              clearcoat={1.0}
              color="#ffffff"
              transparent
              opacity={0.15}
            />
          </mesh>
        </group>
      )}

      {/* 4. Easel Frame (Rustic Stand) */}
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
        <mesh position={[0.85, 0.65, 0.12]}>
          <boxGeometry args={[0.35, 0.28, 0.06]} />
          <meshStandardMaterial color="#ef4444" emissive="#f87171" emissiveIntensity={0.8} />
        </mesh>
      )}

      {/* Proximity Glow Accent */}
      {isHighlighted && (
        <pointLight color="#fef08a" intensity={2.5} distance={5.0} position={[0, 0, 0.6]} />
      )}

      {/* In-world HTML Caption Card */}
      {isHighlighted && (
        <Html position={[0, -1.3, 0]} center distanceFactor={14} zIndexRange={[100, 0]}>
          <div className="bg-slate-900/95 text-white px-4 py-2.5 rounded-2xl border border-amber-400/50 shadow-2xl backdrop-blur-md pointer-events-none min-w-[200px] text-center animate-fade-in">
            <div className="text-xs font-serif font-bold text-amber-200 truncate flex items-center justify-center space-x-1.5">
              {isVideo && <span className="text-red-400 font-bold">▶ HD Video</span>}
              <span>{memory.title}</span>
            </div>
            <div className="text-[10px] text-slate-300 font-sans mt-0.5">
              {memory.date} • {memory.locationName}
            </div>
            <div className="mt-1 text-[9px] font-semibold text-amber-300 bg-amber-500/20 py-0.5 px-2.5 rounded-full border border-amber-400/30 inline-block">
              Click to view story in HD →
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

