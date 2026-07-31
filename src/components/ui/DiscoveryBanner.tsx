import React, { useState, useEffect } from 'react';
import * as THREE from 'three';
import { DISCOVERY_POINTS, MEMORY_TRAILS } from '../../data/trailConfigs';
import { DiscoveryPoint, Memory } from '../../types';
import { Compass, Sparkles, MapPin, X, ArrowRight } from 'lucide-react';

interface DiscoveryBannerProps {
  playerPos: THREE.Vector3;
  memories?: Memory[];
  onSelectMemory?: (mem: Memory) => void;
}

export const DiscoveryBanner: React.FC<DiscoveryBannerProps> = ({
  playerPos,
  memories = [],
  onSelectMemory,
}) => {
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('our_story_discoveries');
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
    return new Set<string>();
  });

  const [activeNotification, setActiveNotification] = useState<DiscoveryPoint | null>(null);

  // Check proximity to Discovery Points
  useEffect(() => {
    for (const point of DISCOVERY_POINTS) {
      if (!discoveredIds.has(point.id)) {
        const pointVec = new THREE.Vector3(...point.position);
        const dist = playerPos.distanceTo(pointVec);

        if (dist <= point.radius) {
          // New discovery unlocked!
          const nextSet = new Set(discoveredIds);
          nextSet.add(point.id);
          setDiscoveredIds(nextSet);

          if (typeof window !== 'undefined') {
            localStorage.setItem('our_story_discoveries', JSON.stringify(Array.from(nextSet)));
          }

          setActiveNotification(point);
          break;
        }
      }
    }
  }, [playerPos, discoveredIds]);

  if (!activeNotification) return null;

  const rewardMem = memories.find((m) => m.id === activeNotification.rewardMemoryId) || memories[0];

  return (
    <div className="fixed top-20 inset-x-0 z-50 flex justify-center px-4 pointer-events-none animate-in fade-in slide-in-from-top-6 duration-500">
      <div className="pointer-events-auto max-w-lg w-full bg-slate-950/95 border border-amber-400/40 rounded-2xl p-4 shadow-2xl backdrop-blur-xl text-white flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sparkles className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                  New Exploration Reward • স্থান আবিষ্কার
                </span>
              </div>
              <h3 className="text-base font-bold text-amber-200 mt-0.5">
                {activeNotification.name} ({activeNotification.bengaliName})
              </h3>
            </div>
          </div>

          <button
            onClick={() => setActiveNotification(null)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed bg-white/5 p-2.5 rounded-xl border border-white/5">
          {activeNotification.rewardStory || activeNotification.description}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
          <span className="text-xs text-amber-300/80 font-medium flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            <span>Discoveries: {discoveredIds.size} / {DISCOVERY_POINTS.length}</span>
          </span>

          {rewardMem && onSelectMemory && (
            <button
              onClick={() => {
                onSelectMemory(rewardMem);
                setActiveNotification(null);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-md shadow-amber-500/20"
            >
              <span>স্মৃতি দেখুন / View Memory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
