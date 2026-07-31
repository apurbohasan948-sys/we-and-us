import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TimeOfDay } from '../../types';

interface RealisticLightingFixturesProps {
  playerPos: THREE.Vector3;
  timeOfDay: TimeOfDay;
}

export interface LampData {
  id: string;
  type: 'street_lamp' | 'lantern' | 'shop_bulb' | 'garden_post' | 'bridge_lamp';
  pos: [number, number, number];
  rot?: number;
}

// Global list of village lighting fixtures across all roads, bazaars, and bridges
export const VILLAGE_LAMP_POSITIONS: LampData[] = [
  // 🛣️ Main Highway Street Lamps
  { id: 'lamp_hw_1', type: 'street_lamp', pos: [-5, 0, 100], rot: 0 },
  { id: 'lamp_hw_2', type: 'street_lamp', pos: [5, 0, 60], rot: Math.PI },
  { id: 'lamp_hw_3', type: 'street_lamp', pos: [-5, 0, 20], rot: 0 },
  { id: 'lamp_hw_4', type: 'street_lamp', pos: [5, 0, -20], rot: Math.PI },
  { id: 'lamp_hw_5', type: 'street_lamp', pos: [-5, 0, -60], rot: 0 },
  { id: 'lamp_hw_6', type: 'street_lamp', pos: [5, 0, -100], rot: Math.PI },

  // 🐟 Padma River Pier & Market Lamps
  { id: 'lamp_riv_1', type: 'bridge_lamp', pos: [-88, 0, 26] },
  { id: 'lamp_riv_2', type: 'bridge_lamp', pos: [-92, 0, 14] },
  { id: 'lamp_riv_3', type: 'lantern', pos: [-78, 0, 66] },
  { id: 'lamp_riv_4', type: 'shop_bulb', pos: [-77, 0, 66] }, // Tea stall bulb

  // 🕌 Mosque & Courtyard Lamps
  { id: 'lamp_mosq_1', type: 'garden_post', pos: [-97, 0, 60] },
  { id: 'lamp_mosq_2', type: 'garden_post', pos: [-93, 0, 56] },

  // 🌾 Shonali Paddy Village School & Paths
  { id: 'lamp_pad_1', type: 'lantern', pos: [-15, 0, -80] },
  { id: 'lamp_pad_2', type: 'street_lamp', pos: [-25, 0, -85], rot: Math.PI / 2 },
  { id: 'lamp_pad_3', type: 'lantern', pos: [-5, 0, -90] },

  // 🍵 Srimangal Tea Garden & Lake Gazebo
  { id: 'lamp_tea_1', type: 'garden_post', pos: [68, 0, 62] }, // Sanko bridge
  { id: 'lamp_tea_2', type: 'lantern', pos: [94, 0, 48] }, // Gazebo
  { id: 'lamp_tea_3', type: 'street_lamp', pos: [85, 0, 30], rot: -Math.PI / 4 },
];

export const RealisticLightingFixtures: React.FC<RealisticLightingFixturesProps> = ({
  playerPos,
  timeOfDay,
}) => {
  const isNight = timeOfDay === 'night' || timeOfDay === 'evening';
  const isDusk = timeOfDay === 'sunset' || timeOfDay === 'sunrise';
  const lightsEnabled = isNight || isDusk;

  const activeDistanceSq = 1600; // 40 units distance squared for active pointLight casting

  return (
    <group>
      {VILLAGE_LAMP_POSITIONS.map((lamp) => {
        const lampVec = new THREE.Vector3(...lamp.pos);
        const distSq = playerPos.distanceToSquared(lampVec);
        const isNear = distSq < activeDistanceSq;

        return (
          <group key={lamp.id} position={lamp.pos} rotation={[0, lamp.rot || 0, 0]}>
            {/* 1. STREET LAMP (Authentic Iron Pole with Glass Lantern) */}
            {lamp.type === 'street_lamp' && (
              <group>
                {/* Wrought Iron Base */}
                <mesh position={[0, 0.4, 0]}>
                  <cylinderGeometry args={[0.22, 0.35, 0.8, 8]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.6} />
                </mesh>
                {/* Tapered Pole */}
                <mesh position={[0, 2.5, 0]}>
                  <cylinderGeometry args={[0.1, 0.18, 3.4, 8]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.8} metalness={0.5} />
                </mesh>
                {/* Curved Arm */}
                <mesh position={[0.4, 4.2, 0]} rotation={[0, 0, -Math.PI / 4]}>
                  <cylinderGeometry args={[0.07, 0.08, 1.2, 8]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.6} />
                </mesh>
                {/* Metallic Cap */}
                <mesh position={[0.8, 4.5, 0]}>
                  <coneGeometry args={[0.45, 0.3, 8]} />
                  <meshStandardMaterial color="#334155" metalness={0.8} />
                </mesh>
                {/* Translucent Glass Lantern Housing */}
                <mesh position={[0.8, 4.2, 0]}>
                  <cylinderGeometry args={[0.3, 0.22, 0.5, 8]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive={lightsEnabled ? '#f59e0b' : '#334155'}
                    emissiveIntensity={lightsEnabled ? 1.8 : 0.1}
                    transparent
                    opacity={0.85}
                  />
                </mesh>
                {/* Glowing Filament Bulb inside */}
                <mesh position={[0.8, 4.2, 0]}>
                  <sphereGeometry args={[0.12, 8, 8]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive={lightsEnabled ? '#fef08a' : '#1e293b'}
                    emissiveIntensity={lightsEnabled ? 3.0 : 0}
                  />
                </mesh>

                {/* Ground Illumination Decal Disc (Soft warm light on road) */}
                {lightsEnabled && (
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.8, 0.02, 0]}>
                    <circleGeometry args={[3.2, 16]} />
                    <meshBasicMaterial color="#fef08a" transparent opacity={0.22} depthWrite={false} />
                  </mesh>
                )}

                {/* Physically Believable Point Light (Only when player is nearby!) */}
                {lightsEnabled && isNear && (
                  <pointLight
                    color="#fef08a"
                    intensity={2.8}
                    distance={16}
                    decay={2}
                    position={[0.8, 4.1, 0]}
                  />
                )}
              </group>
            )}

            {/* 2. VILLAGE HURRICANE LANTERN (Kupi) */}
            {lamp.type === 'lantern' && (
              <group position={[0, 1.2, 0]}>
                {/* Brass Oil Reservoir Tank */}
                <mesh position={[0, -0.3, 0]}>
                  <cylinderGeometry args={[0.22, 0.28, 0.3, 10]} />
                  <meshStandardMaterial color="#ca8a04" metalness={0.8} roughness={0.3} />
                </mesh>
                {/* Tapered Clear Glass Chimney */}
                <mesh position={[0, 0.1, 0]}>
                  <cylinderGeometry args={[0.15, 0.2, 0.5, 10]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive={lightsEnabled ? '#f59e0b' : '#1e293b'}
                    emissiveIntensity={lightsEnabled ? 2.0 : 0.05}
                    transparent
                    opacity={0.88}
                  />
                </mesh>
                {/* Flame Core */}
                <mesh position={[0, 0.05, 0]}>
                  <coneGeometry args={[0.06, 0.18, 8]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive={lightsEnabled ? '#ef4444' : '#000000'}
                    emissiveIntensity={lightsEnabled ? 4.0 : 0}
                  />
                </mesh>
                {/* Top Metal Cap & Wire Handle */}
                <mesh position={[0, 0.4, 0]}>
                  <cylinderGeometry args={[0.16, 0.16, 0.12, 10]} />
                  <meshStandardMaterial color="#854d0e" metalness={0.7} />
                </mesh>
                <mesh position={[0, 0.55, 0]}>
                  <torusGeometry args={[0.12, 0.02, 6, 12]} />
                  <meshStandardMaterial color="#451a03" />
                </mesh>

                {/* Ground Illumination */}
                {lightsEnabled && (
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.18, 0]}>
                    <circleGeometry args={[2.5, 12]} />
                    <meshBasicMaterial color="#fbbf24" transparent opacity={0.25} depthWrite={false} />
                  </mesh>
                )}

                {/* Soft Warm Point Light */}
                {lightsEnabled && isNear && (
                  <pointLight
                    color="#f59e0b"
                    intensity={2.2}
                    distance={12}
                    decay={2}
                    position={[0, 0.1, 0]}
                  />
                )}
              </group>
            )}

            {/* 3. TEA STALL HANGING EDISON BULB */}
            {lamp.type === 'shop_bulb' && (
              <group position={[0, 2.2, 0]}>
                {/* Braided Wire */}
                <mesh position={[0, 0.3, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.6, 6]} />
                  <meshStandardMaterial color="#0f172a" />
                </mesh>
                {/* Tin Shade Cone */}
                <mesh position={[0, 0.0, 0]}>
                  <coneGeometry args={[0.35, 0.2, 10]} />
                  <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.5} />
                </mesh>
                {/* Glowing Bulb */}
                <mesh position={[0, -0.15, 0]}>
                  <sphereGeometry args={[0.12, 10, 10]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive={lightsEnabled ? '#fef08a' : '#334155'}
                    emissiveIntensity={lightsEnabled ? 3.5 : 0}
                  />
                </mesh>

                {/* Counter Surface Light */}
                {lightsEnabled && isNear && (
                  <pointLight
                    color="#fef08a"
                    intensity={3.2}
                    distance={10}
                    decay={2}
                    position={[0, -0.2, 0]}
                  />
                )}
              </group>
            )}

            {/* 4. GARDEN / RIVERSIDE BOLLARD POST */}
            {lamp.type === 'garden_post' && (
              <group>
                <mesh position={[0, 0.5, 0]}>
                  <cylinderGeometry args={[0.12, 0.14, 1.0, 8]} />
                  <meshStandardMaterial color="#451a03" roughness={0.8} />
                </mesh>
                <mesh position={[0, 1.05, 0]}>
                  <cylinderGeometry args={[0.16, 0.12, 0.2, 8]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive={lightsEnabled ? '#facc15' : '#1e293b'}
                    emissiveIntensity={lightsEnabled ? 2.0 : 0}
                  />
                </mesh>
                {lightsEnabled && isNear && (
                  <pointLight
                    color="#facc15"
                    intensity={2.0}
                    distance={8}
                    decay={2}
                    position={[0, 1.0, 0]}
                  />
                )}
              </group>
            )}

            {/* 5. BRIDGE LAMP POST */}
            {lamp.type === 'bridge_lamp' && (
              <group>
                <mesh position={[0, 0.9, 0]}>
                  <cylinderGeometry args={[0.08, 0.1, 1.8, 8]} />
                  <meshStandardMaterial color="#334155" metalness={0.7} />
                </mesh>
                <mesh position={[0, 1.8, 0]}>
                  <sphereGeometry args={[0.2, 10, 10]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive={lightsEnabled ? '#38bdf8' : '#1e293b'}
                    emissiveIntensity={lightsEnabled ? 2.5 : 0}
                  />
                </mesh>
                {lightsEnabled && isNear && (
                  <pointLight
                    color="#38bdf8"
                    intensity={2.4}
                    distance={12}
                    decay={2}
                    position={[0, 1.8, 0]}
                  />
                )}
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};
