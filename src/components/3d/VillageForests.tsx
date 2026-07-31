import React, { useMemo } from 'react';
import {
  MangoTree,
  JackfruitTree,
  CoconutPalmTree,
  BanyanTree,
  BambooCluster,
  BananaTree,
  RainTree,
} from './StylizedTrees';

export const VillageForests: React.FC = () => {
  // 1. Roadside Lined Trees along the Main Highway (x = -8 and x = 8)
  const highwayTrees = useMemo(() => {
    const list: { pos: [number, number, number]; scale: number; type: 'mango' | 'rain' | 'coconut'; rot: number }[] = [];
    for (let z = -120; z <= 120; z += 18) {
      // Left side of highway
      list.push({
        pos: [-8.5, 0, z],
        scale: 0.95 + (Math.abs(z) % 3) * 0.15,
        type: z % 36 === 0 ? 'rain' : z % 18 === 0 ? 'mango' : 'coconut',
        rot: (z % 7) * 0.5,
      });
      // Right side of highway
      list.push({
        pos: [8.5, 0, z + 6],
        scale: 0.9 + (Math.abs(z) % 4) * 0.12,
        type: z % 27 === 0 ? 'rain' : 'mango',
        rot: (z % 5) * 0.7,
      });
    }
    return list;
  }, []);

  // 2. Riverside Dense Trees along Padma River (x = -110 to -72)
  const riverTrees = useMemo(() => {
    const list: { pos: [number, number, number]; scale: number; type: 'bamboo' | 'coconut' | 'mango' | 'jackfruit'; rot: number }[] = [];
    for (let z = -110; z <= 110; z += 16) {
      // West Bank
      list.push({
        pos: [-108, 0, z],
        scale: 1.0 + (Math.abs(z) % 3) * 0.15,
        type: z % 32 === 0 ? 'bamboo' : 'coconut',
        rot: (z % 6) * 0.4,
      });
      // East Bank
      list.push({
        pos: [-74, 0, z + 8],
        scale: 0.95 + (Math.abs(z) % 2) * 0.2,
        type: z % 48 === 0 ? 'jackfruit' : z % 24 === 0 ? 'bamboo' : 'mango',
        rot: (z % 8) * 0.3,
      });
    }
    return list;
  }, []);

  // 3. Shonali Paddy Field Village Trees (North-West Region)
  const paddyVillageTrees = useMemo(() => {
    return [
      { pos: [-35, 0, -85] as [number, number, number], scale: 1.1, type: 'mango', rot: 0.4 },
      { pos: [-45, 0, -95] as [number, number, number], scale: 1.0, type: 'jackfruit', rot: 1.2 },
      { pos: [-18, 0, -105] as [number, number, number], scale: 0.9, type: 'banana', rot: 0.8 },
      { pos: [-60, 0, -80] as [number, number, number], scale: 1.2, type: 'bamboo', rot: 0.2 },
      { pos: [-30, 0, -65] as [number, number, number], scale: 1.15, type: 'rain', rot: 1.5 },
      { pos: [-12, 0, -75] as [number, number, number], scale: 1.0, type: 'coconut', rot: 0.9 },
    ];
  }, []);

  // 4. Srimangal Tea Garden & Lake Trees (East Region)
  const srimangalTrees = useMemo(() => {
    return [
      { pos: [65, 0, 20] as [number, number, number], scale: 1.2, type: 'rain', rot: 0.3 },
      { pos: [110, 0, 30] as [number, number, number], scale: 1.1, type: 'mango', rot: 1.1 },
      { pos: [78, 0, 85] as [number, number, number], scale: 1.0, type: 'bamboo', rot: 0.6 },
      { pos: [105, 0, 95] as [number, number, number], scale: 1.25, type: 'coconut', rot: 1.4 },
      { pos: [60, 0, 65] as [number, number, number], scale: 0.9, type: 'banana', rot: 0.5 },
      { pos: [95, 0, 15] as [number, number, number], scale: 1.15, type: 'jackfruit', rot: 0.7 },
    ];
  }, []);

  // 5. Central Village Hub Trees
  const centralTrees = useMemo(() => {
    return [
      { pos: [-22, 0, 15] as [number, number, number], scale: 1.1, type: 'mango', rot: 0.2 },
      { pos: [22, 0, -15] as [number, number, number], scale: 1.15, type: 'jackfruit', rot: 0.9 },
      { pos: [-28, 0, 45] as [number, number, number], scale: 1.0, type: 'banana', rot: 1.3 },
      { pos: [30, 0, 35] as [number, number, number], scale: 1.2, type: 'rain', rot: 0.4 },
      { pos: [-15, 0, -35] as [number, number, number], scale: 1.05, type: 'coconut', rot: 0.8 },
      { pos: [18, 0, -45] as [number, number, number], scale: 1.1, type: 'bamboo', rot: 1.1 },
    ];
  }, []);

  return (
    <group>
      {/* 🌟 LANDMARK BANYAN TREES (Bot Tala with Benches) */}
      {/* Central Village Bot Tala Landmark */}
      <BanyanTree position={[0, 0, 0]} scale={1.25} rotationY={0.2} />

      {/* Paddy Village Bot Tala */}
      <BanyanTree position={[-25, 0, -82]} scale={1.1} rotationY={1.1} />

      {/* Srimangal Lake Bot Tala */}
      <BanyanTree position={[92, 0, 48]} scale={1.15} rotationY={-0.6} />

      {/* 🛣️ Highway Lined Trees */}
      {highwayTrees.map((t, idx) => (
        <React.Fragment key={`hw_tree_${idx}`}>
          {t.type === 'mango' && <MangoTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'rain' && <RainTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'coconut' && <CoconutPalmTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
        </React.Fragment>
      ))}

      {/* 🐟 Riverside Dense Trees */}
      {riverTrees.map((t, idx) => (
        <React.Fragment key={`riv_tree_${idx}`}>
          {t.type === 'mango' && <MangoTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'jackfruit' && <JackfruitTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'coconut' && <CoconutPalmTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'bamboo' && <BambooCluster position={t.pos} scale={t.scale} rotationY={t.rot} />}
        </React.Fragment>
      ))}

      {/* 🌾 Paddy Village Trees */}
      {paddyVillageTrees.map((t, idx) => (
        <React.Fragment key={`pad_tree_${idx}`}>
          {t.type === 'mango' && <MangoTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'jackfruit' && <JackfruitTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'coconut' && <CoconutPalmTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'banana' && <BananaTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'bamboo' && <BambooCluster position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'rain' && <RainTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
        </React.Fragment>
      ))}

      {/* 🍵 Srimangal Trees */}
      {srimangalTrees.map((t, idx) => (
        <React.Fragment key={`sri_tree_${idx}`}>
          {t.type === 'mango' && <MangoTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'jackfruit' && <JackfruitTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'coconut' && <CoconutPalmTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'banana' && <BananaTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'bamboo' && <BambooCluster position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'rain' && <RainTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
        </React.Fragment>
      ))}

      {/* 🏡 Central Village Trees */}
      {centralTrees.map((t, idx) => (
        <React.Fragment key={`cen_tree_${idx}`}>
          {t.type === 'mango' && <MangoTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'jackfruit' && <JackfruitTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'coconut' && <CoconutPalmTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'banana' && <BananaTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'bamboo' && <BambooCluster position={t.pos} scale={t.scale} rotationY={t.rot} />}
          {t.type === 'rain' && <RainTree position={t.pos} scale={t.scale} rotationY={t.rot} />}
        </React.Fragment>
      ))}
    </group>
  );
};
