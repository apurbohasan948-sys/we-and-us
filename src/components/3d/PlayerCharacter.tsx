import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../audio/soundManager';

interface PlayerCharacterProps {
  onPositionUpdate: (pos: THREE.Vector3) => void;
  onMovementChange?: (isMoving: boolean) => void;
  joystickInput?: { x: number; y: number } | null;
  targetClickPos?: THREE.Vector3 | null;
  clearTargetClick?: () => void;
  teleportPos?: THREE.Vector3 | null;
}

// Scratch vectors for camera & movement physics
const _moveVec = new THREE.Vector3();
const _currentPos = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _idealCamPos = new THREE.Vector3();
const _camRayDir = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _lastReportedPos = new THREE.Vector3(Infinity, Infinity, Infinity);
const _raycaster = new THREE.Raycaster();

export const PlayerCharacter: React.FC<PlayerCharacterProps> = ({
  onPositionUpdate,
  onMovementChange,
  joystickInput,
  targetClickPos,
  clearTargetClick,
  teleportPos,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshGroupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const { camera, scene } = useThree();

  const [position, setPosition] = useState<THREE.Vector3>(() => new THREE.Vector3(0, 0, 5));
  const rotationY = useRef<number>(0);
  const targetRotationY = useRef<number>(0);
  const tiltZ = useRef<number>(0);

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const isWalking = useRef<boolean>(false);
  const wasMovingRef = useRef<boolean>(false);
  const stepTimer = useRef<number>(0);

  // Target destination when clicking on ground
  const targetDestination = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (targetClickPos) {
      if (!targetDestination.current) {
        targetDestination.current = new THREE.Vector3();
      }
      targetDestination.current.copy(targetClickPos);
      targetDestination.current.y = 0; // lock to ground plane
    }
  }, [targetClickPos]);

  useEffect(() => {
    if (teleportPos) {
      const newPos = teleportPos.clone();
      newPos.y = 0;
      setPosition(newPos);
      if (groupRef.current) {
        groupRef.current.position.copy(newPos);
      }
      _lastReportedPos.copy(newPos);
      onPositionUpdate(newPos);
      targetDestination.current = null;
    }
  }, [teleportPos, onPositionUpdate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      targetDestination.current = null; // Keyboard overrides click target
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Clamp delta to prevent huge jumps if tab was blurred
    const clampedDelta = Math.min(delta, 0.1);

    let moveX = 0;
    let moveZ = 0;
    const speed = 7.5 * clampedDelta;

    // 1. Keyboard Controls
    if (keysPressed.current['w'] || keysPressed.current['arrowup']) moveZ -= 1;
    if (keysPressed.current['s'] || keysPressed.current['arrowdown']) moveZ += 1;
    if (keysPressed.current['a'] || keysPressed.current['arrowleft']) moveX -= 1;
    if (keysPressed.current['d'] || keysPressed.current['arrowright']) moveX += 1;

    // 2. Joystick Controls
    if (joystickInput && (Math.abs(joystickInput.x) > 0.1 || Math.abs(joystickInput.y) > 0.1)) {
      moveX = joystickInput.x;
      moveZ = -joystickInput.y;
      targetDestination.current = null;
    }

    let isMoving = false;
    _currentPos.copy(groupRef.current.position);

    if (moveX !== 0 || moveZ !== 0) {
      // Direct keyboard / joystick movement
      _moveVec.set(moveX, 0, moveZ).normalize().multiplyScalar(speed);
      _currentPos.add(_moveVec);

      // Clamp player within island boundary
      _currentPos.x = THREE.MathUtils.clamp(_currentPos.x, -35, 35);
      _currentPos.z = THREE.MathUtils.clamp(_currentPos.z, -35, 35);

      targetRotationY.current = Math.atan2(moveX, moveZ);
      isMoving = true;
    } else if (targetDestination.current) {
      // Move towards click destination
      _dir.copy(targetDestination.current).sub(_currentPos);
      _dir.y = 0;
      const dist = _dir.length();

      if (dist > 0.3) {
        _dir.normalize().multiplyScalar(Math.min(speed, dist));
        _currentPos.add(_dir);
        targetRotationY.current = Math.atan2(_dir.x, _dir.z);
        isMoving = true;
      } else {
        targetDestination.current = null;
        if (clearTargetClick) clearTargetClick();
      }
    }

    // Notify movement state change to parent for UI auto-fade
    if (isMoving !== wasMovingRef.current) {
      wasMovingRef.current = isMoving;
      if (onMovementChange) {
        onMovementChange(isMoving);
      }
    }

    // Smooth character rotation lerp & turning tilt
    const prevRotY = rotationY.current;
    rotationY.current = THREE.MathUtils.lerp(rotationY.current, targetRotationY.current, clampedDelta * 12);
    const rotDelta = rotationY.current - prevRotY;
    const targetTilt = isMoving ? THREE.MathUtils.clamp(-rotDelta * 8, -0.2, 0.2) : 0;
    tiltZ.current = THREE.MathUtils.lerp(tiltZ.current, targetTilt, clampedDelta * 10);

    groupRef.current.position.copy(_currentPos);
    groupRef.current.rotation.y = rotationY.current;
    if (meshGroupRef.current) {
      meshGroupRef.current.rotation.z = tiltZ.current;
    }

    // Walking animation (subtle stride & hip roll)
    isWalking.current = isMoving;
    const t = state.clock.getElapsedTime();
    if (isMoving) {
      groupRef.current.position.y = Math.abs(Math.sin(t * 12)) * 0.12;

      // Leg swing animation
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = Math.sin(t * 14) * 0.6;
        rightLegRef.current.rotation.x = -Math.sin(t * 14) * 0.6;
      }

      stepTimer.current += clampedDelta;
      if (stepTimer.current > 0.35) {
        soundManager.playStepSound();
        stepTimer.current = 0;
      }
    } else {
      groupRef.current.position.y = 0;
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }

    // Professional Third-Person Camera with Damping & Dynamic Collision Avoidance
    const headPos = _lookTarget.copy(_currentPos).add(new THREE.Vector3(0, 1.5, 0));
    _idealCamPos.copy(_currentPos).add(new THREE.Vector3(0, 7.5, 11));

    // Dynamic Camera Collision Check against scene meshes
    _camRayDir.copy(_idealCamPos).sub(headPos);
    const maxCamDist = _camRayDir.length();
    _camRayDir.normalize();

    _raycaster.set(headPos, _camRayDir);
    _raycaster.far = maxCamDist;

    const intersects = _raycaster.intersectObjects(scene.children, true);
    let finalCamDist = maxCamDist;
    for (let hit of intersects) {
      // Ignore character mesh and transparent helpers
      if (hit.object && hit.object !== groupRef.current && !hit.object.userData?.isCharacter) {
        if (hit.distance > 0.5 && hit.distance < finalCamDist) {
          finalCamDist = hit.distance - 0.3;
        }
      }
    }

    const targetCamPos = headPos.clone().add(_camRayDir.clone().multiplyScalar(finalCamDist));

    // Smooth camera damping using framerate-independent lerp
    const lerpFactor = 1 - Math.exp(-9 * clampedDelta);
    camera.position.lerp(targetCamPos, lerpFactor);
    camera.lookAt(headPos);

    // Throttled notification to parent only when moved significantly
    if (_currentPos.distanceToSquared(_lastReportedPos) > 0.0625) {
      _lastReportedPos.copy(_currentPos);
      onPositionUpdate(_currentPos.clone());
    }
  });

  return (
    <group ref={groupRef} position={[position.x, 0, position.z]}>
      {/* Soft Shadow beneath character */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.6, 24]} />
        <meshBasicMaterial color="#1f2937" transparent opacity={0.4} />
      </mesh>

      {/* Low-poly Stylized Open-World Traveler */}
      <group ref={meshGroupRef} position={[0, 0, 0]}>
        {/* Legs */}
        <mesh ref={leftLegRef} position={[-0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.8]} />
          <meshStandardMaterial color="#4b5563" />
        </mesh>
        <mesh ref={rightLegRef} position={[0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.8]} />
          <meshStandardMaterial color="#4b5563" />
        </mesh>

        {/* Torso / Jacket */}
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.28, 0.32, 0.7]} />
          <meshStandardMaterial color="#e07a5f" />
        </mesh>

        {/* Backpack */}
        <mesh position={[0, 1.15, -0.25]}>
          <boxGeometry args={[0.4, 0.5, 0.22]} />
          <meshStandardMaterial color="#b5838d" />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.65, 0]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#fcd5ce" />
        </mesh>

        {/* Sunhat */}
        <mesh position={[0, 1.82, 0]}>
          <cylinderGeometry args={[0.15, 0.45, 0.08]} />
          <meshStandardMaterial color="#f4a261" />
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.15]} />
          <meshStandardMaterial color="#f4a261" />
        </mesh>
      </group>
    </group>
  );
};
