import { Memory } from '../types';

export type SlotCategory =
  | 'house_wall'
  | 'school_building'
  | 'roadside_billboard'
  | 'tree_branch'
  | 'riverbank'
  | 'forest_trail'
  | 'park_rest_area'
  | 'tea_stall_market'
  | 'bridge_walkway'
  | 'village_wall';

export interface WorldMemorySlot {
  id: string;
  category: SlotCategory;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  frameStyle: 'wall' | 'signboard' | 'hanging' | 'easel';
  zoneCenter: [number, number]; // [x, z] for ChunkStreamingZone activeRadius check
}

export interface PlacedMemory {
  memory: Memory;
  slot: WorldMemorySlot;
}

/**
 * Generate 1100+ deterministic 3D spatial anchor slots distributed across the open world map (280x280).
 */
export function generateWorldMemorySlots(): WorldMemorySlot[] {
  const slots: WorldMemorySlot[] = [];
  let slotCounter = 1;

  // 1. Roadside Billboards along Main Highway (x = -9.2 and x = 9.2, z = -130 to 130) -> ~120 slots
  for (let z = -135; z <= 135; z += 4.5) {
    if (Math.abs(z - 20) < 18) continue; // Skip bridge over river
    const isLeft = (z % 9) === 0;
    const xPos = isLeft ? -9.2 : 9.2;
    const rotY = isLeft ? Math.PI / 6 : -Math.PI / 6;

    slots.push({
      id: `slot_bb_${slotCounter++}`,
      category: 'roadside_billboard',
      position: [xPos, 1.8, z],
      rotation: [0, rotY, 0],
      scale: 1.15,
      frameStyle: 'signboard',
      zoneCenter: [0, z],
    });
  }

  // 2. Inter-Village Red Brick Road Billboards & Frames (z = -45, x = -80 to 75) -> ~70 slots
  for (let x = -80; x <= 75; x += 4.2) {
    if (Math.abs(x) < 12) continue; // Skip highway intersection
    const zPos = x % 8 === 0 ? -48.5 : -41.5;
    const rotY = zPos < -45 ? Math.PI : 0;

    slots.push({
      id: `slot_brick_rd_${slotCounter++}`,
      category: 'roadside_billboard',
      position: [x, 1.6, zPos],
      rotation: [0, rotY, 0],
      scale: 1.05,
      frameStyle: x % 3 === 0 ? 'signboard' : 'easel',
      zoneCenter: [x, -45],
    });
  }

  // 3. Village 1: Padma Riverbank & Fishing Bazaar @ [-85, 0, 70] -> ~130 slots
  const v1Center: [number, number] = [-85, 70];
  // Mosque & Market Walls
  for (let dx = -35; dx <= 25; dx += 4) {
    for (let dz = -30; dz <= 30; dz += 4) {
      if ((dx * dx + dz * dz) > 1300) continue;
      const x = v1Center[0] + dx;
      const z = v1Center[1] + dz;
      const isWall = Math.abs(dx) % 8 === 0;

      slots.push({
        id: `slot_v1_${slotCounter++}`,
        category: isWall ? 'village_wall' : 'tea_stall_market',
        position: [x, 1.7 + (Math.abs(dx) % 3) * 0.3, z],
        rotation: [0, (dx + dz) * 0.1, 0],
        scale: 1.0,
        frameStyle: isWall ? 'wall' : 'easel',
        zoneCenter: v1Center,
      });
    }
  }

  // 4. Village 2: Shonali Paddy & Mustard Plains @ [-15, 0, -85] -> ~130 slots
  const v2Center: [number, number] = [-15, -85];
  for (let dx = -30; dx <= 30; dx += 4) {
    for (let dz = -30; dz <= 30; dz += 4) {
      if ((dx * dx + dz * dz) > 1300) continue;
      const x = v2Center[0] + dx;
      const z = v2Center[1] + dz;
      const isSchool = dx > -10 && dx < 10 && dz > -10 && dz < 10;

      slots.push({
        id: `slot_v2_${slotCounter++}`,
        category: isSchool ? 'school_building' : 'house_wall',
        position: [x, 1.8 + (Math.abs(dz) % 3) * 0.2, z],
        rotation: [0, (dx - dz) * 0.12, 0],
        scale: isSchool ? 1.1 : 1.0,
        frameStyle: isSchool ? 'wall' : 'signboard',
        zoneCenter: v2Center,
      });
    }
  }

  // 5. Village 3: Srimangal Hill & Bamboo Thickets @ [90, 0, 45] -> ~130 slots
  const v3Center: [number, number] = [90, 45];
  for (let dx = -30; dx <= 30; dx += 4) {
    for (let dz = -30; dz <= 30; dz += 4) {
      if ((dx * dx + dz * dz) > 1300) continue;
      const x = v3Center[0] + dx;
      const z = v3Center[1] + dz;
      const isHanging = (dx + dz) % 7 === 0;

      slots.push({
        id: `slot_v3_${slotCounter++}`,
        category: isHanging ? 'tree_branch' : 'house_wall',
        position: [x, 2.0 + (Math.abs(dx) % 3) * 0.3, z],
        rotation: [0, (dx * dz) * 0.05, 0],
        scale: 1.05,
        frameStyle: isHanging ? 'hanging' : 'wall',
        zoneCenter: v3Center,
      });
    }
  }

  // 6. Tree Branch Hanging Memories across Forests & Banyan Trees -> ~140 slots
  const forestCenters: [number, number][] = [
    [0, 0], [-25, -82], [92, 48], [-60, 40], [60, -60], [-80, -30], [50, 100],
  ];
  forestCenters.forEach(([fx, fz], fIdx) => {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 10) {
      const radius = 6 + (angle % 3) * 2;
      const x = fx + Math.cos(angle) * radius;
      const z = fz + Math.sin(angle) * radius;

      slots.push({
        id: `slot_tree_${fIdx}_${slotCounter++}`,
        category: 'tree_branch',
        position: [x, 2.3 + (angle % 2) * 0.4, z],
        rotation: [0, angle + Math.PI / 2, 0],
        scale: 1.0,
        frameStyle: 'hanging',
        zoneCenter: [fx, fz],
      });
    }
  });

  // 7. River Areas, Docks & Riverside Walkways @ x = -110 to -70 -> ~100 slots
  for (let z = -120; z <= 120; z += 6) {
    const xLeft = -108 + (z % 4) * 0.5;
    const xRight = -72 - (z % 4) * 0.5;

    slots.push({
      id: `slot_river_l_${slotCounter++}`,
      category: 'riverbank',
      position: [xLeft, 1.5, z],
      rotation: [0, Math.PI / 4, 0],
      scale: 1.05,
      frameStyle: 'signboard',
      zoneCenter: [-90, z],
    });

    slots.push({
      id: `slot_river_r_${slotCounter++}`,
      category: 'riverbank',
      position: [xRight, 1.5, z],
      rotation: [0, -Math.PI / 4, 0],
      scale: 1.05,
      frameStyle: 'signboard',
      zoneCenter: [-90, z],
    });
  }

  // 8. Parks, Rest Areas & Bench Surroundings -> ~80 slots
  const benchPositions: [number, number][] = [
    [0, 5], [0, -45], [-45, -45], [45, 35], [-80, 70], [-15, -85], [90, 45],
  ];
  benchPositions.forEach(([bx, bz], bIdx) => {
    for (let offset = -6; offset <= 6; offset += 2.5) {
      if (offset === 0) continue;
      slots.push({
        id: `slot_park_${bIdx}_${slotCounter++}`,
        category: 'park_rest_area',
        position: [bx + offset, 1.5, bz + 1.8],
        rotation: [0, offset > 0 ? -0.2 : 0.2, 0],
        scale: 0.95,
        frameStyle: 'easel',
        zoneCenter: [bx, bz],
      });
    }
  });

  // 9. Bridges & Highway Walkways -> ~60 slots
  for (let x = -102; x <= -78; x += 3.5) {
    slots.push({
      id: `slot_bridge_n_${slotCounter++}`,
      category: 'bridge_walkway',
      position: [x, 1.8, 15.2],
      rotation: [0, 0, 0],
      scale: 1.0,
      frameStyle: 'signboard',
      zoneCenter: [-90, 20],
    });
    slots.push({
      id: `slot_bridge_s_${slotCounter++}`,
      category: 'bridge_walkway',
      position: [x, 1.8, 24.8],
      rotation: [0, Math.PI, 0],
      scale: 1.0,
      frameStyle: 'signboard',
      zoneCenter: [-90, 20],
    });
  }

  return slots;
}

/**
 * Smart Auto-Placement Algorithm:
 * Maps memories to appropriate world slots based on Album/Category/Tags matching.
 * Guarantees EVERY memory is placed and accessible in the 3D world!
 */
export function distributeMemoriesToWorldSlots(
  memories: Memory[],
  allSlots: WorldMemorySlot[]
): PlacedMemory[] {
  if (!memories || memories.length === 0) return [];

  const placed: PlacedMemory[] = [];
  const usedSlotIds = new Set<string>();

  const findBestCategory = (mem: Memory): SlotCategory[] => {
    const text = (
      (mem.album || '') + ' ' +
      (mem.title || '') + ' ' +
      (mem.story || '') + ' ' +
      (mem.tags ? mem.tags.join(' ') : '')
    ).toLowerCase();

    if (text.match(/school|college|study|student|education|class/)) {
      return ['school_building', 'tea_stall_market', 'village_wall'];
    }
    if (text.match(/family|home|house|courtyard|child|childhood|mom|dad|relative/)) {
      return ['house_wall', 'village_wall', 'park_rest_area'];
    }
    if (text.match(/tour|travel|road|highway|trip|journey|car|bus|ride/)) {
      return ['roadside_billboard', 'bridge_walkway', 'park_rest_area'];
    }
    if (text.match(/river|boat|water|fish|dock|port|sunset|dighi|shapla|pond/)) {
      return ['riverbank', 'bridge_walkway', 'tree_branch'];
    }
    if (text.match(/nature|tree|forest|bamboo|tea|hill|flower|mustard|paddy|harvest/)) {
      return ['tree_branch', 'forest_trail', 'riverbank'];
    }
    if (text.match(/friend|tea|market|bazaar|tong|talk|meet|snack/)) {
      return ['tea_stall_market', 'park_rest_area', 'roadside_billboard'];
    }
    return ['roadside_billboard', 'village_wall', 'house_wall', 'park_rest_area'];
  };

  memories.forEach((mem, index) => {
    const preferredCategories = findBestCategory(mem);
    let chosenSlot: WorldMemorySlot | null = null;

    // 1. Try to find an unused slot matching one of the preferred categories
    for (const cat of preferredCategories) {
      const match = allSlots.find((s) => s.category === cat && !usedSlotIds.has(s.id));
      if (match) {
        chosenSlot = match;
        break;
      }
    }

    // 2. Fallback: Take any available unused slot in the world
    if (!chosenSlot) {
      chosenSlot = allSlots.find((s) => !usedSlotIds.has(s.id)) || null;
    }

    // 3. Dynamic Expansion Fallback: If memories exceed existing pre-generated slots,
    // generate a dynamic slot position nearby so NO memory is ever omitted!
    if (!chosenSlot) {
      const baseIndex = index % allSlots.length;
      const baseSlot = allSlots[baseIndex];
      const offset = Math.floor(index / allSlots.length);

      chosenSlot = {
        id: `slot_dyn_${mem.id}_${index}`,
        category: baseSlot.category,
        position: [
          baseSlot.position[0] + (offset % 2 === 0 ? 1 : -1) * (0.8 * offset),
          baseSlot.position[1] + 1.2 * offset,
          baseSlot.position[2] + (offset % 3 === 0 ? 0.5 : -0.5),
        ],
        rotation: baseSlot.rotation,
        scale: baseSlot.scale,
        frameStyle: baseSlot.frameStyle,
        zoneCenter: baseSlot.zoneCenter,
      };
    } else {
      usedSlotIds.add(chosenSlot.id);
    }

    placed.push({
      memory: mem,
      slot: chosenSlot,
    });
  });

  return placed;
}
