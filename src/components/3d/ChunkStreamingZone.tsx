import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ChunkStreamingZoneProps {
  center: [number, number]; // [x, z] center of this world zone
  activeRadius?: number;     // max distance from player to render (default 180)
  playerPos: THREE.Vector3;
  children: React.ReactNode;
}

export const ChunkStreamingZone: React.FC<ChunkStreamingZoneProps> = ({
  center,
  activeRadius = 185,
  playerPos,
  children,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const activeRadiusSq = activeRadius * activeRadius;
  const zoneCenterVec = useRef(new THREE.Vector3(center[0], 0, center[1]));

  useFrame(() => {
    zoneCenterVec.current.set(center[0], playerPos.y, center[1]);
    const distSq = playerPos.distanceToSquared(zoneCenterVec.current);
    const visibleNow = distSq <= activeRadiusSq;

    if (visibleNow !== isVisible) {
      setIsVisible(visibleNow);
    }
  });

  if (!isVisible) return null;

  return <>{children}</>;
};
