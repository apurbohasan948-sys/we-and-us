import React, { useRef } from 'react';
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
  const getMemoryByLoc = (locId: string) => memories.find((m) => m.locationId === locId);

  const riverMem = getMemoryByLoc('river_village');
  const paddyMem = getMemoryByLoc('paddy_village');
  const flowerMem = getMemoryByLoc('flower_village');
  const bambooMem = getMemoryByLoc('bamboo_village');
  const forestMem = getMemoryByLoc('forest_village');
  const lakeMem = getMemoryByLoc('lake_village');
  const hillMem = getMemoryByLoc('hill_village');
  const farmMem = getMemoryByLoc('farm_village');

  return (
    <group>
      {/* 1. 🌊 PADMA RIVER VILLAGE @ [-35, 0, 20] */}
      <group position={[-35, 0, 20]}>
        {/* Riverbank Cottage (Tiner Ghor) */}
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[4.5, 3.2, 3.8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} /> {/* Corrugated Tin Walls */}
        </mesh>
        {/* Tin Roof */}
        <mesh position={[0, 3.7, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[4.2, 2.0, 4]} />
          <meshStandardMaterial color="#475569" roughness={0.3} />
        </mesh>
        {/* Porch Door */}
        <mesh position={[0, 0.9, 1.91]}>
          <boxGeometry args={[1.2, 1.8, 0.1]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>

        {/* 📷 In-World Photo/Video Frame on Cottage Wall */}
        {riverMem && (
          <PhotoFrame3D
            memory={riverMem}
            position={[1.5, 1.7, 1.95]}
            rotation={[0, 0, 0]}
            scale={1.0}
            frameStyle="wall"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 2. 🌾 GREEN PADDY VILLAGE @ [-20, 0, -35] */}
      <group position={[-20, 0, -35]}>
        {/* Earthen Farmer Homestead (Matir Ghor) */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[4.8, 3.0, 4.0]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        {/* Thatch / Straw Roof */}
        <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[4.5, 2.2, 4]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.9} />
        </mesh>

        {/* Golden Haystack (Kherer Pala) */}
        <mesh position={[3.5, 1.4, 1.0]}>
          <coneGeometry args={[1.8, 2.8, 12]} />
          <meshStandardMaterial color="#eab308" roughness={0.9} />
        </mesh>

        {/* Scarecrow in Paddy Field */}
        <group position={[-3.0, 0, 2.0]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 2.4]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 1.7, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 1.8]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 1.7, 0]}>
            <boxGeometry args={[0.6, 0.8, 0.3]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>

        {/* 📷 Paddy Field Signboard Frame */}
        {paddyMem && (
          <PhotoFrame3D
            memory={paddyMem}
            position={[0, 1.4, 2.6]}
            rotation={[0, 0, 0]}
            scale={1.0}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 3. 🌸 KRISHNACHURA FLOWER VILLAGE @ [25, 0, 30] */}
      <group position={[25, 0, 30]}>
        {/* Large Blossoming Krishnachura Tree */}
        <mesh position={[0, 3.0, 0]}>
          <cylinderGeometry args={[0.6, 0.9, 6.0, 8]} />
          <meshStandardMaterial color="#451a03" roughness={0.9} />
        </mesh>
        <mesh position={[0, 6.5, 0]}>
          <sphereGeometry args={[4.2, 16, 16]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} />
        </mesh>

        {/* Flower Beds */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 3.0]}>
          <planeGeometry args={[8, 3]} />
          <meshStandardMaterial color="#ca8a04" />
        </mesh>

        {/* 📷 Hanging Frame under Krishnachura Tree */}
        {flowerMem && (
          <PhotoFrame3D
            memory={flowerMem}
            position={[-1.8, 2.5, 1.5]}
            rotation={[0, Math.PI / 6, 0]}
            scale={1.0}
            frameStyle="hanging"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 4. 🎍 BAMBOO GROVE VILLAGE @ [-45, 0, -10] */}
      <group position={[-45, 0, -10]}>
        {/* Bamboo Thicket Poles */}
        {[-2.5, -1.2, 0, 1.2, 2.5].map((x, i) => (
          <mesh key={i} position={[x, 3.5, (i % 2) * 1.5]}>
            <cylinderGeometry args={[0.12, 0.15, 7.0, 8]} />
            <meshStandardMaterial color="#65a30d" roughness={0.6} />
          </mesh>
        ))}

        {/* Bamboo House */}
        <mesh position={[0, 1.5, -3.0]}>
          <boxGeometry args={[4.2, 3.0, 3.4]} />
          <meshStandardMaterial color="#a16207" roughness={0.7} />
        </mesh>

        {/* 📷 Bamboo Fence Frame */}
        {bambooMem && (
          <PhotoFrame3D
            memory={bambooMem}
            position={[0, 1.5, 0.5]}
            rotation={[0, 0, 0]}
            scale={1.0}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 5. 🌳 BANYAN TREE FOREST (BOT GACH) @ [40, 0, -25] */}
      <group position={[40, 0, -25]}>
        {/* Huge Sprawling Banyan Trunk */}
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[1.4, 2.2, 7.0, 12]} />
          <meshStandardMaterial color="#361a09" roughness={0.9} />
        </mesh>
        {/* Massive Banyan Canopy */}
        <mesh position={[0, 7.5, 0]}>
          <sphereGeometry args={[6.5, 16, 16]} />
          <meshStandardMaterial color="#14532d" roughness={0.8} />
        </mesh>
        {/* Aerial Roots */}
        {[-3, -1.5, 1.5, 3].map((off, i) => (
          <mesh key={i} position={[off, 3.0, (i % 2) * 2 - 1]}>
            <cylinderGeometry args={[0.1, 0.12, 6.0]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
        ))}

        {/* 📷 Tree Branch Hanging Frame */}
        {forestMem && (
          <PhotoFrame3D
            memory={forestMem}
            position={[-2.5, 2.8, 1.8]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={1.1}
            frameStyle="hanging"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 6. ☕ LOTUS LAKE TEA STALL (CHAYER TONG) @ [10, 0, -45] */}
      <group position={[10, 0, -45]}>
        {/* Tea Stall Counter */}
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[3.2, 2.0, 2.0]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
        {/* Tin Canopy */}
        <mesh position={[0, 2.3, 0]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[3.8, 0.1, 2.6]} />
          <meshStandardMaterial color="#475569" />
        </mesh>

        {/* 📷 Tea Stall Wall Frame */}
        {lakeMem && (
          <PhotoFrame3D
            memory={lakeMem}
            position={[0, 1.3, 1.05]}
            rotation={[0, 0, 0]}
            scale={1.0}
            frameStyle="wall"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 7. ⛰️ SRIMANGAL TEA HILL GAZEBO @ [45, 0, 15] */}
      <group position={[45, 0, 15]}>
        {/* Hill Mound */}
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[6, 8, 2.0, 16]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
        {/* Gazebo Posts & Roof */}
        {[
          [-2, 3, -2],
          [2, 3, -2],
          [-2, 3, 2],
          [2, 3, 2],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.1, 0.1, 3.0]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
        ))}
        <mesh position={[0, 4.8, 0]}>
          <coneGeometry args={[3.8, 1.8, 4]} />
          <meshStandardMaterial color="#b45309" />
        </mesh>

        {/* 📷 Hilltop Easel Frame */}
        {hillMem && (
          <PhotoFrame3D
            memory={hillMem}
            position={[0, 2.4, 0]}
            rotation={[0, Math.PI / 4, 0]}
            scale={1.0}
            frameStyle="easel"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>

      {/* 8. 🏡 RURAL FARM HOMESTEAD @ [5, 0, 25] */}
      <group position={[5, 0, 25]}>
        {/* Clay Courtyard Wall */}
        <mesh position={[0, 0.6, 2.5]}>
          <boxGeometry args={[7.0, 1.2, 0.2]} />
          <meshStandardMaterial color="#a16207" />
        </mesh>
        {/* Farm House */}
        <mesh position={[0, 1.6, -1.0]}>
          <boxGeometry args={[5.2, 3.2, 4.0]} />
          <meshStandardMaterial color="#ca8a04" />
        </mesh>

        {/* 📷 Courtyard Signboard Frame */}
        {farmMem && (
          <PhotoFrame3D
            memory={farmMem}
            position={[0, 1.5, 2.65]}
            rotation={[0, 0, 0]}
            scale={1.0}
            frameStyle="signboard"
            playerPos={playerPos}
            onSelectMemory={onSelectMemory}
          />
        )}
      </group>
    </group>
  );
};
