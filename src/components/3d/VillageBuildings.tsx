import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Memory } from '../../types';
import { PhotoFrame3D } from './PhotoFrame3D';

interface VillageBuildingsProps {
  memories: Memory[];
  playerPos: THREE.Vector3;
  onSelectMemory: (mem: Memory) => void;
}

export const VillageBuildings: React.FC<VillageBuildingsProps> = ({
  memories,
  playerPos,
  onSelectMemory,
}) => {
  const windmillBladesRef = useRef<THREE.Group>(null);

  // Rotate windmill sails smoothly
  useFrame((state, delta) => {
    if (windmillBladesRef.current) {
      windmillBladesRef.current.rotation.z += delta * 0.5;
    }
  });

  // Helper to find memory by locationId
  const getMemoryByLoc = (locId: string) => memories.find((m) => m.locationId === locId);

  const homeMem = getMemoryByLoc('home');
  const cherryMem = getMemoryByLoc('cherry_tree');
  const schoolMem = getMemoryByLoc('school');
  const campMem = getMemoryByLoc('camp');
  const beachMem = getMemoryByLoc('beach');
  const mountainMem = getMemoryByLoc('mountain');
  const cafeMem = getMemoryByLoc('coffee_shop');
  const birthdayMem = getMemoryByLoc('birthday');
  const starryMem = getMemoryByLoc('night_sky');

  return (
    <group>
      {/* 1. 🏠 HOME (Cozy Family Homestead) @ [-14, 0, -8] */}
      <group position={[-14, 0, -8]}>
        {/* Main Cottage House Body */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[4.2, 3, 3.6]} />
          <meshStandardMaterial color="#faedcd" roughness={0.7} />
        </mesh>
        {/* Roof */}
        <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[3.8, 2.2, 4]} />
          <meshStandardMaterial color="#bc6c25" roughness={0.6} />
        </mesh>
        {/* Chimney */}
        <mesh position={[1.2, 4.2, 0.5]}>
          <boxGeometry args={[0.6, 1.5, 0.6]} />
          <meshStandardMaterial color="#8c1c13" roughness={0.8} />
        </mesh>
        {/* Front Porch Door */}
        <mesh position={[0, 0.9, 1.81]}>
          <boxGeometry args={[1.1, 1.8, 0.1]} />
          <meshStandardMaterial color="#603808" />
        </mesh>
        {/* Glowing Windows */}
        <mesh position={[-1.3, 1.8, 1.81]}>
          <planeGeometry args={[0.9, 0.9]} />
          <meshStandardMaterial color="#ffe3a8" emissive="#ffd166" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[1.3, 1.8, 1.81]}>
          <planeGeometry args={[0.9, 0.9]} />
          <meshStandardMaterial color="#ffe3a8" emissive="#ffd166" emissiveIntensity={0.8} />
        </mesh>
        {/* Front Yard Picket Fence */}
        <mesh position={[-2.2, 0.4, 2.4]}>
          <boxGeometry args={[0.1, 0.8, 2.2]} />
          <meshStandardMaterial color="#fefae0" />
        </mesh>

        {/* 📷 In-World Photo: Wall Frame mounted on porch wall */}
        {homeMem && (
          <PhotoFrame3D
            memory={homeMem}
            position={[1.5, 1.5, 1.86]}
            rotation={[0, 0, 0]}
            scale={0.9}
            frameStyle="wall"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 2. 🌸 BLOSSOM TREE (Sakura Meadow) @ [-6, 0, 10] */}
      <group position={[-6, 0, 10]}>
        {/* Sakura Tree Trunk */}
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.4, 0.7, 4.4, 8]} />
          <meshStandardMaterial color="#583101" roughness={0.9} />
        </mesh>
        {/* Pink Sakura Leaves Cloud */}
        <mesh position={[0, 5.0, 0]}>
          <dodecahedronGeometry args={[2.8, 1]} />
          <meshStandardMaterial color="#ffb5a7" emissive="#f8ad9d" emissiveIntensity={0.2} roughness={0.8} />
        </mesh>
        <mesh position={[-1.4, 5.4, 0.8]}>
          <dodecahedronGeometry args={[2.2, 1]} />
          <meshStandardMaterial color="#ffc6ff" roughness={0.8} />
        </mesh>

        {/* Wooden Bench beneath tree */}
        <group position={[0, 0.3, 1.8]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[2.4, 0.1, 0.6]} />
            <meshStandardMaterial color="#7f5539" />
          </mesh>
          <mesh position={[0, 0.8, -0.25]}>
            <boxGeometry args={[2.4, 0.6, 0.1]} />
            <meshStandardMaterial color="#7f5539" />
          </mesh>
        </group>

        {/* 📷 In-World Photo: Picture hanging from blossom tree branch with ropes */}
        {cherryMem && (
          <PhotoFrame3D
            memory={cherryMem}
            position={[1.2, 2.6, 1.2]}
            rotation={[0, -0.3, 0]}
            scale={0.85}
            frameStyle="hanging"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 3. 🏫 OLD ACADEMY (School & Graduation) @ [-18, 0, 8] */}
      <group position={[-18, 0, 8]}>
        {/* Main Building */}
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[6, 5, 4]} />
          <meshStandardMaterial color="#3d5a80" roughness={0.6} />
        </mesh>
        {/* Clock Tower */}
        <mesh position={[0, 6, 0]}>
          <boxGeometry args={[2, 3, 2]} />
          <meshStandardMaterial color="#293241" roughness={0.6} />
        </mesh>
        {/* Clock Face */}
        <mesh position={[0, 6.2, 1.01]}>
          <circleGeometry args={[0.6, 24]} />
          <meshStandardMaterial color="#f1faee" emissive="#f1faee" emissiveIntensity={0.5} />
        </mesh>
        {/* Tower Spire */}
        <mesh position={[0, 8, 0]}>
          <coneGeometry args={[1.6, 2, 4]} />
          <meshStandardMaterial color="#e63946" />
        </mesh>

        {/* 📷 In-World Photo: Wooden Signboard Photo Frame near courtyard entrance */}
        {schoolMem && (
          <PhotoFrame3D
            memory={schoolMem}
            position={[2.5, 1.2, 2.4]}
            rotation={[0, -0.4, 0]}
            scale={0.9}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 4. 🏕 PINE CAMPSITE @ [14, 0, 12] */}
      <group position={[14, 0, 12]}>
        {/* Tent 1 */}
        <group position={[-1.8, 0, -1]} rotation={[0, 0.4, 0]}>
          <mesh position={[0, 1.1, 0]}>
            <coneGeometry args={[1.8, 2.2, 3]} />
            <meshStandardMaterial color="#2a9d8f" roughness={0.6} />
          </mesh>
        </group>
        {/* Tent 2 */}
        <group position={[1.8, 0, 1]} rotation={[0, -0.6, 0]}>
          <mesh position={[0, 1.0, 0]}>
            <coneGeometry args={[1.6, 2.0, 3]} />
            <meshStandardMaterial color="#e76f51" roughness={0.6} />
          </mesh>
        </group>
        {/* Campfire Ring & Flame */}
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.8, 0.15, 12, 16]} />
            <meshStandardMaterial color="#4a4e69" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <coneGeometry args={[0.4, 0.8, 8]} />
            <meshStandardMaterial color="#f77f00" emissive="#ff0000" emissiveIntensity={2.0} />
          </mesh>
          <pointLight color="#f77f00" intensity={3} distance={7} position={[0, 0.8, 0]} />
        </group>

        {/* 📷 In-World Photo: Standing Signboard beside campfire */}
        {campMem && (
          <PhotoFrame3D
            memory={campMem}
            position={[-1.2, 1.1, 1.8]}
            rotation={[0, 0.2, 0]}
            scale={0.9}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 5. 🏖 SUNSET PIER (Beach & Ocean Breeze) @ [18, 0, -8] */}
      <group position={[18, 0, -8]}>
        {/* Sand Patch */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[5, 24]} />
          <meshStandardMaterial color="#f4a261" roughness={0.9} />
        </mesh>
        {/* Wooden Pier Deck */}
        <group position={[1.5, 0.3, -1]} rotation={[0, -0.4, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[2.5, 0.2, 6]} />
            <meshStandardMaterial color="#7f5539" />
          </mesh>
        </group>
        {/* Lighthouse */}
        <group position={[-2.5, 0, -2]}>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.6, 0.9, 4, 16]} />
            <meshStandardMaterial color="#f8f9fa" />
          </mesh>
          <mesh position={[0, 4.2, 0]}>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial color="#ffb703" emissive="#ffb703" emissiveIntensity={2.5} />
          </mesh>
        </group>

        {/* 📷 In-World Photo: Boardwalk Stand Frame */}
        {beachMem && (
          <PhotoFrame3D
            memory={beachMem}
            position={[0.2, 1.2, 1.8]}
            rotation={[0, -0.2, 0]}
            scale={0.95}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 6. 🌄 SUMMIT OVERLOOK (Mountain Peak) @ [0, 0, -24] */}
      <group position={[0, 0, -24]}>
        {/* Mountain Peak Cone */}
        <mesh position={[0, 4.5, 0]}>
          <coneGeometry args={[10, 10, 7]} />
          <meshStandardMaterial color="#4a5759" roughness={0.9} />
        </mesh>
        {/* Snow Cap */}
        <mesh position={[0, 8.5, 0]}>
          <coneGeometry args={[3.2, 3.5, 7]} />
          <meshStandardMaterial color="#f8f9fa" roughness={0.3} />
        </mesh>
        {/* Wooden Gazebo Deck */}
        <group position={[0, 9.5, 1.2]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[3, 0.2, 3]} />
            <meshStandardMaterial color="#ded1c1" />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <coneGeometry args={[2.2, 1.2, 4]} />
            <meshStandardMaterial color="#e07a5f" />
          </mesh>
        </group>

        {/* 📷 In-World Photo: Artist Easel Frame on Summit Deck */}
        {mountainMem && (
          <PhotoFrame3D
            memory={mountainMem}
            position={[-0.8, 10.0, 2.2]}
            rotation={[0, 0.2, 0]}
            scale={0.9}
            frameStyle="easel"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 7. ☕ CORNER CAFE @ [8, 0, -6] */}
      <group position={[8, 0, -6]}>
        {/* Main Cafe */}
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[3.6, 3.2, 3]} />
          <meshStandardMaterial color="#cb997e" roughness={0.7} />
        </mesh>
        {/* Awning */}
        <mesh position={[0, 2.4, 1.6]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[3.6, 0.1, 1.2]} />
          <meshStandardMaterial color="#ddbea9" />
        </mesh>

        {/* 📷 In-World Photo: Wall Frame on Cafe Front Wall */}
        {cafeMem && (
          <PhotoFrame3D
            memory={cafeMem}
            position={[-1.1, 1.5, 1.6]}
            rotation={[0, 0, 0]}
            scale={0.85}
            frameStyle="wall"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 8. 🎂 CELEBRATION COTTAGE @ [10, 0, 5] */}
      <group position={[10, 0, 5]}>
        {/* Cottage */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[3.2, 3, 3]} />
          <meshStandardMaterial color="#ffcad4" roughness={0.6} />
        </mesh>
        {/* Roof */}
        <mesh position={[0, 3.5, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[3.2, 2, 4]} />
          <meshStandardMaterial color="#b5e2fa" />
        </mesh>
        {/* Balloons */}
        {[
          [-1.2, 4.2, 1.2, '#ff4d6d'],
          [0, 4.6, 1.4, '#ffd166'],
          [1.2, 4.0, 1.1, '#06d6a0'],
        ].map(([x, y, z, col], idx) => (
          <mesh key={idx} position={[x as number, y as number, z as number]}>
            <sphereGeometry args={[0.35, 12, 12]} />
            <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={0.3} />
          </mesh>
        ))}

        {/* 📷 In-World Photo: Signboard Frame decorated for Birthday Party */}
        {birthdayMem && (
          <PhotoFrame3D
            memory={birthdayMem}
            position={[1.5, 1.2, 1.8]}
            rotation={[0, -0.3, 0]}
            scale={0.9}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 9. 🌌 STARRY OBSERVATORY @ [-8, 0, -22] */}
      <group position={[-8, 0, -22]}>
        {/* Observatory Base */}
        <mesh position={[0, 2, 0]}>
          <cylinderGeometry args={[2.5, 2.7, 4, 20]} />
          <meshStandardMaterial color="#4a4e69" roughness={0.5} />
        </mesh>
        {/* Dome */}
        <mesh position={[0, 4.2, 0]}>
          <sphereGeometry args={[2.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#22223b" roughness={0.3} metalness={0.6} />
        </mesh>
        {/* Telescope */}
        <mesh position={[0, 4.8, 1.2]} rotation={[-0.8, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.35, 3, 12]} />
          <meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* 📷 In-World Photo: Starry Night Easel Photo Frame */}
        {starryMem && (
          <PhotoFrame3D
            memory={starryMem}
            position={[1.8, 1.2, 2.2]}
            rotation={[0, -0.4, 0]}
            scale={0.9}
            frameStyle="easel"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 10. 🌾 WINDMILL (Scenic Countryside Landmark) @ [2, 0, -14] */}
      <group position={[2, 0, -14]}>
        {/* Windmill Tower */}
        <mesh position={[0, 3, 0]}>
          <cylinderGeometry args={[1.5, 2.2, 6, 12]} />
          <meshStandardMaterial color="#e9c46a" roughness={0.7} />
        </mesh>
        {/* Cap */}
        <mesh position={[0, 6.2, 0]}>
          <coneGeometry args={[1.6, 1.5, 12]} />
          <meshStandardMaterial color="#264653" />
        </mesh>
        {/* Rotating Blades Assembly */}
        <group ref={windmillBladesRef} position={[0, 5.5, 1.6]}>
          {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle, idx) => (
            <mesh key={idx} rotation={[0, 0, angle]} position={[0, 0, 0]}>
              <boxGeometry args={[0.15, 3.5, 0.05]} />
              <meshStandardMaterial color="#f4a261" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
