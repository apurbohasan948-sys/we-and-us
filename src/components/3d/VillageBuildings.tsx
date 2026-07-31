import React from 'react';
import * as THREE from 'three';
import { Memory, TimeOfDay } from '../../types';
import { PhotoFrame3D } from './PhotoFrame3D';
import { ChunkStreamingZone } from './ChunkStreamingZone';

interface VillageBuildingsProps {
  memories: Memory[];
  playerPos: THREE.Vector3;
  onSelectMemory: (mem: Memory) => void;
  timeOfDay?: TimeOfDay;
}

export const VillageBuildings: React.FC<VillageBuildingsProps> = ({
  memories,
  playerPos,
  onSelectMemory,
  timeOfDay = 'morning',
}) => {
  const isNight = timeOfDay === 'night' || timeOfDay === 'evening';
  const getMemoriesByLoc = (locId: string) => memories.filter((m) => m.locationId === locId);

  const riverMems = getMemoriesByLoc('river_bazaar_village');
  const paddyMems = getMemoriesByLoc('shonali_paddy_village');
  const teaMems = getMemoriesByLoc('srimangal_tea_village');

  return (
    <group>
      {/* ==================================================================== */}
      {/* 🏘️ VILLAGE 1: PADMA RIVERBANK & FISHING BAZAAR @ [-85, 0, 70] */}
      {/* ==================================================================== */}
      <ChunkStreamingZone center={[-85, 70]} activeRadius={190} playerPos={playerPos}>
        <group position={[-85, 0, 70]}>
          {/* Mosque */}
          <group position={[-12, 0, -10]}>
            <mesh position={[0, 2.5, 0]}>
              <boxGeometry args={[7.0, 5.0, 6.0]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0, 5.8, 0]}>
              <sphereGeometry args={[2.4, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#16a34a" roughness={0.4} />
            </mesh>
            <mesh position={[0, 8.4, 0]}>
              <torusGeometry args={[0.35, 0.08, 8, 16, Math.PI * 1.5]} />
              <meshStandardMaterial color="#eab308" />
            </mesh>
            <mesh position={[4.2, 5.0, 3.2]}>
              <cylinderGeometry args={[0.8, 1.0, 10.0, 12]} />
              <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            <mesh position={[4.2, 10.5, 3.2]}>
              <coneGeometry args={[1.0, 2.0, 8]} />
              <meshStandardMaterial color="#16a34a" />
            </mesh>

            {riverMems[0] && (
              <PhotoFrame3D
                memory={riverMems[0]}
                position={[0, 2.2, 3.05]}
                rotation={[0, 0, 0]}
                scale={1.05}
                frameStyle="signboard"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>

          {/* Roadside Tea Stall */}
          <group position={[8, 0, -4]}>
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[4.2, 2.2, 2.6]} />
              <meshStandardMaterial color="#78350f" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.5, 0]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[5.0, 0.12, 3.4]} />
              <meshStandardMaterial color="#475569" roughness={0.4} />
            </mesh>
            <mesh position={[-1.2, 2.3, 0]}>
              <cylinderGeometry args={[0.25, 0.3, 0.4, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.5, 1.8]}>
              <boxGeometry args={[3.8, 0.1, 0.5]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>

            {riverMems[1] && (
              <PhotoFrame3D
                memory={riverMems[1]}
                position={[0, 1.4, 1.35]}
                rotation={[0, 0, 0]}
                scale={1.0}
                frameStyle="wall"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>

          {/* Fish Market Shed */}
          <group position={[14, 0, 10]}>
            {[
              [-2.5, 1.5, -2], [2.5, 1.5, -2],
              [-2.5, 1.5, 2], [2.5, 1.5, 2],
            ].map((p, i) => (
              <mesh key={i} position={p as [number, number, number]}>
                <cylinderGeometry args={[0.12, 0.12, 3.0]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
            ))}
            <mesh position={[0, 3.1, 0]}>
              <coneGeometry args={[4.2, 1.6, 4]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.9} />
            </mesh>
          </group>

          {/* Tin Houses & Courtyard */}
          <group position={[-5, 0, 12]}>
            <mesh position={[0, 1.6, 0]}>
              <boxGeometry args={[5.2, 3.2, 4.0]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.4} />
            </mesh>
            <mesh position={[0, 3.7, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[4.6, 2.2, 4]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>
            <mesh position={[-1.2, 1.8, 2.02]}>
              <planeGeometry args={[0.9, 0.9]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive={isNight ? '#f59e0b' : '#334155'}
                emissiveIntensity={isNight ? 1.6 : 0.1}
              />
            </mesh>
            <mesh position={[1.2, 1.8, 2.02]}>
              <planeGeometry args={[0.9, 0.9]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive={isNight ? '#f59e0b' : '#334155'}
                emissiveIntensity={isNight ? 1.6 : 0.1}
              />
            </mesh>
          </group>
        </group>
      </ChunkStreamingZone>

      {/* ==================================================================== */}
      {/* 🌾 VILLAGE 2: SHONALI PADDY & MUSTARD PLAINS @ [-15, 0, -85] */}
      {/* ==================================================================== */}
      <ChunkStreamingZone center={[-15, -85]} activeRadius={190} playerPos={playerPos}>
        <group position={[-15, 0, -85]}>
          {/* Primary School */}
          <group position={[0, 0, 0]}>
            <mesh position={[0, 2.0, 0]}>
              <boxGeometry args={[9.0, 4.0, 5.0]} />
              <meshStandardMaterial color="#fef08a" roughness={0.5} />
            </mesh>
            <mesh position={[0, 4.6, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[3.2, 3.2, 9.2, 3]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            {[-3.5, -1.2, 1.2, 3.5].map((x, i) => (
              <mesh key={i} position={[x, 1.5, 2.8]}>
                <cylinderGeometry args={[0.15, 0.15, 3.0]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            ))}
            <group position={[6, 0, 3]}>
              <mesh position={[0, 3.0, 0]}>
                <cylinderGeometry args={[0.06, 0.08, 6.0]} />
                <meshStandardMaterial color="#e2e8f0" />
              </mesh>
              <mesh position={[0.6, 5.4, 0]}>
                <boxGeometry args={[1.2, 0.7, 0.04]} />
                <meshStandardMaterial color="#16a34a" />
              </mesh>
              <mesh position={[0.6, 5.4, 0.03]}>
                <circleGeometry args={[0.22, 16]} />
                <meshStandardMaterial color="#dc2626" />
              </mesh>
            </group>

            {paddyMems[0] && (
              <PhotoFrame3D
                memory={paddyMems[0]}
                position={[0, 2.2, 2.55]}
                rotation={[0, 0, 0]}
                scale={1.1}
                frameStyle="wall"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>

          {/* Tube Well */}
          <group position={[-14, 0, 8]}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[1.6, 1.6, 0.2, 16]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.12, 0.14, 1.4]} />
              <meshStandardMaterial color="#16a34a" />
            </mesh>
            <mesh position={[0.5, 1.2, 0]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[1.2, 0.08, 0.08]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>

            {paddyMems[1] && (
              <PhotoFrame3D
                memory={paddyMems[1]}
                position={[0, 1.6, 1.2]}
                rotation={[0, 0, 0]}
                scale={0.95}
                frameStyle="signboard"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>

          {/* Cow Shed */}
          <group position={[14, 0, 10]}>
            <mesh position={[0, 1.4, 0]}>
              <boxGeometry args={[5.0, 2.8, 3.6]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
            <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[4.8, 2.0, 4]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.9} />
            </mesh>
            <mesh position={[4.0, 1.5, 0]}>
              <coneGeometry args={[2.0, 3.0, 12]} />
              <meshStandardMaterial color="#eab308" roughness={0.9} />
            </mesh>
          </group>
        </group>
      </ChunkStreamingZone>

      {/* ==================================================================== */}
      {/* 🍃 VILLAGE 3: SRIMANGAL HILL & BAMBOO THICKETS @ [90, 0, 45] */}
      {/* ==================================================================== */}
      <ChunkStreamingZone center={[90, 45]} activeRadius={190} playerPos={playerPos}>
        <group position={[90, 0, 45]}>
          {/* Banyan Canopy */}
          <group position={[-5, 0, -10]}>
            <mesh position={[0, 4.0, 0]}>
              <cylinderGeometry args={[1.8, 2.6, 8.0, 12]} />
              <meshStandardMaterial color="#361a09" roughness={0.9} />
            </mesh>
            <mesh position={[0, 9.0, 0]}>
              <sphereGeometry args={[8.0, 16, 16]} />
              <meshStandardMaterial color="#14532d" roughness={0.8} />
            </mesh>

            {teaMems[0] && (
              <PhotoFrame3D
                memory={teaMems[0]}
                position={[-2.8, 3.2, 2.2]}
                rotation={[0, -Math.PI / 4, 0]}
                scale={1.15}
                frameStyle="hanging"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>

          {/* Two-Story Homestead */}
          <group position={[12, 0, -5]}>
            <mesh position={[0, 1.8, 0]}>
              <boxGeometry args={[6.5, 3.6, 5.0]} />
              <meshStandardMaterial color="#b45309" roughness={0.7} />
            </mesh>
            <mesh position={[0, 5.0, 0]}>
              <boxGeometry args={[6.0, 3.0, 4.5]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.6} />
            </mesh>
            <mesh position={[0, 7.0, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[5.5, 2.4, 4]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>

            {teaMems[1] && (
              <PhotoFrame3D
                memory={teaMems[1]}
                position={[0, 2.2, 2.55]}
                rotation={[0, 0, 0]}
                scale={1.05}
                frameStyle="wall"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>

          {/* Bamboo Tea Drying Shed */}
          <group position={[-12, 0, 15]}>
            <mesh position={[0, 1.5, 0]}>
              <boxGeometry args={[4.5, 3.0, 3.5]} />
              <meshStandardMaterial color="#a16207" roughness={0.7} />
            </mesh>

            {teaMems[2] && (
              <PhotoFrame3D
                memory={teaMems[2]}
                position={[0, 1.6, 1.85]}
                rotation={[0, 0, 0]}
                scale={1.0}
                frameStyle="easel"
                playerPos={playerPos}
                onSelectMemory={onSelectMemory}
              />
            )}
          </group>
        </group>
      </ChunkStreamingZone>
    </group>
  );
};
