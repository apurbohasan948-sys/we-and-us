import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../audio/soundManager';
import { BenchConfig } from '../../types';

interface PlayerCharacterProps {
  onPositionUpdate: (pos: THREE.Vector3) => void;
  onMovementChange?: (isMoving: boolean) => void;
  joystickInput?: { x: number; y: number } | null;
  targetClickPos?: THREE.Vector3 | null;
  clearTargetClick?: () => void;
  teleportPos?: THREE.Vector3 | null;
  activeBench?: BenchConfig | null;
  onStandUp?: () => void;
}

const _moveVec = new THREE.Vector3();
const _currentPos = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _camOffset = new THREE.Vector3();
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
  activeBench,
  onStandUp,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshGroupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const { camera, scene, gl } = useThree();

  const [position, setPosition] = useState<THREE.Vector3>(() => new THREE.Vector3(0, 0, 5));
  const rotationY = useRef<number>(0);
  const targetRotationY = useRef<number>(0);
  const tiltZ = useRef<number>(0);

  // Orbit camera angles
  const camYaw = useRef<number>(0);
  const camPitch = useRef<number>(0.25); // ~14 deg horizontal perspective
  const targetCamDist = useRef<number>(7.5);

  const isDragging = useRef<boolean>(false);
  const lastMouseX = useRef<number>(0);
  const lastMouseY = useRef<number>(0);

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const isWalking = useRef<boolean>(false);
  const wasMovingRef = useRef<boolean>(false);
  const stepTimer = useRef<number>(0);
  const targetDestination = useRef<THREE.Vector3 | null>(null);

  // Mouse & Touch Orbit Camera Controls
  useEffect(() => {
    const domElem = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      // Right click or multi-touch drag, or primary drag outside buttons
      if (e.button === 0 || e.pointerType === 'touch') {
        isDragging.current = true;
        lastMouseX.current = e.clientX;
        lastMouseY.current = e.clientY;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouseX.current;
      const dy = e.clientY - lastMouseY.current;
      lastMouseX.current = e.clientX;
      lastMouseY.current = e.clientY;

      camYaw.current += dx * 0.005;
      camPitch.current = THREE.MathUtils.clamp(camPitch.current - dy * 0.004, 0.08, 0.65);
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl]);

  useEffect(() => {
    if (targetClickPos) {
      if (!targetDestination.current) {
        targetDestination.current = new THREE.Vector3();
      }
      targetDestination.current.copy(targetClickPos);
      targetDestination.current.y = 0;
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
      targetDestination.current = null;
      if (activeBench && onStandUp) {
        onStandUp();
      }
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
  }, [activeBench, onStandUp]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const clampedDelta = Math.min(delta, 0.1);
    let moveX = 0;
    let moveZ = 0;
    const speed = 8.5 * clampedDelta;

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
      if (activeBench && onStandUp) {
        onStandUp();
      }
    }

    let isMoving = false;
    _currentPos.copy(groupRef.current.position);

    if (activeBench) {
      // Sitting on bench pose
      const benchPos = new THREE.Vector3(...activeBench.position);
      benchPos.y = 0.4;
      _currentPos.lerp(benchPos, clampedDelta * 6);
      targetRotationY.current = activeBench.rotation;
      targetCamDist.current = 5.2;

      // Leg sitting position
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -Math.PI / 2.2, clampedDelta * 10);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -Math.PI / 2.2, clampedDelta * 10);
      }
    } else {
      targetCamDist.current = 7.5;

      if (moveX !== 0 || moveZ !== 0) {
        // Camera-oriented movement
        const cosY = Math.cos(camYaw.current);
        const sinY = Math.sin(camYaw.current);

        const worldMoveX = moveX * cosY + moveZ * sinY;
        const worldMoveZ = -moveX * sinY + moveZ * cosY;

        _moveVec.set(worldMoveX, 0, worldMoveZ).normalize().multiplyScalar(speed);
        _currentPos.add(_moveVec);

        // Clamp player within massive open-world boundary [-125, 125]
        _currentPos.x = THREE.MathUtils.clamp(_currentPos.x, -125, 125);
        _currentPos.z = THREE.MathUtils.clamp(_currentPos.z, -125, 125);

        targetRotationY.current = Math.atan2(worldMoveX, worldMoveZ);
        isMoving = true;
      } else if (targetDestination.current) {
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

      // Walking stride animation
      isWalking.current = isMoving;
      const t = state.clock.getElapsedTime();
      if (isMoving) {
        groupRef.current.position.y = Math.abs(Math.sin(t * 14)) * 0.12;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = Math.sin(t * 14) * 0.65;
          rightLegRef.current.rotation.x = -Math.sin(t * 14) * 0.65;
        }

        stepTimer.current += clampedDelta;
        if (stepTimer.current > 0.32) {
          soundManager.playStepSound();
          stepTimer.current = 0;
        }
      } else {
        groupRef.current.position.y = 0;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, clampedDelta * 10);
          rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, clampedDelta * 10);
        }
      }
    }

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

    // Modern Third-Person Orbit Follow Camera with Collision Avoidance
    const headPos = _lookTarget.copy(_currentPos).add(new THREE.Vector3(0, 1.4, 0));

    const yaw = camYaw.current;
    const pitch = camPitch.current;
    const dist = targetCamDist.current;

    _camOffset.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist
    );

    const idealCamPos = headPos.clone().add(_camOffset);

    // Collision raycasting from player head to camera ideal position
    _camRayDir.copy(idealCamPos).sub(headPos);
    const maxRayDist = _camRayDir.length();
    _camRayDir.normalize();

    _raycaster.set(headPos, _camRayDir);
    _raycaster.far = maxRayDist;

    const intersects = _raycaster.intersectObjects(scene.children, true);
    let finalDist = maxRayDist;
    for (let hit of intersects) {
      if (hit.object && hit.object !== groupRef.current && !hit.object.userData?.isCharacter && hit.object.type === 'Mesh') {
        if (hit.distance > 0.6 && hit.distance < finalDist) {
          finalDist = hit.distance - 0.4;
        }
      }
    }

    const finalCamPos = headPos.clone().add(_camRayDir.clone().multiplyScalar(finalDist));

    // Framerate-independent camera lerp smoothing
    const lerpFactor = 1 - Math.exp(-10 * clampedDelta);
    camera.position.lerp(finalCamPos, lerpFactor);
    camera.lookAt(headPos);

    if (_currentPos.distanceToSquared(_lastReportedPos) > 0.0625) {
      _lastReportedPos.copy(_currentPos);
      onPositionUpdate(_currentPos.clone());
    }
  });

  return (
    <group ref={groupRef} position={[position.x, 0, position.z]}>
      {/* Soft Shadow beneath traveler */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.65, 24]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.45} />
      </mesh>

      {/* Low-poly Bangladeshi Rural Traveler / Explorer Character */}
      <group ref={meshGroupRef} position={[0, 0, 0]}>
        {/* Legs / Lungii Pants */}
        <mesh ref={leftLegRef} position={[-0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.8]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        <mesh ref={rightLegRef} position={[0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.8]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>

        {/* Torso / Kurta Shirt */}
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.28, 0.32, 0.7]} />
          <meshStandardMaterial color="#16a34a" />
        </mesh>

        {/* Gamcha / Scarf */}
        <mesh position={[0, 1.38, 0]}>
          <torusGeometry args={[0.26, 0.06, 8, 16]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>

        {/* Backpack */}
        <mesh position={[0, 1.15, -0.25]}>
          <boxGeometry args={[0.4, 0.5, 0.22]} />
          <meshStandardMaterial color="#854d0e" />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.65, 0]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#fcd5ce" />
        </mesh>

        {/* Mathal / Bamboo Sun Hat */}
        <mesh position={[0, 1.82, 0]}>
          <coneGeometry args={[0.48, 0.2, 16]} />
          <meshStandardMaterial color="#eab308" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};
