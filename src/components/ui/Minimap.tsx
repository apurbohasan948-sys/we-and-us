import React, { useState } from 'react';
import * as THREE from 'three';
import { LocationConfig, Memory } from '../../types';
import { MEMORY_TRAILS, DISCOVERY_POINTS } from '../../data/trailConfigs';
import { Compass, Maximize2, Minimize2, Navigation, Sparkles } from 'lucide-react';

interface MinimapProps {
  playerPos: THREE.Vector3;
  locations: LocationConfig[];
  memories: Memory[];
  onTeleportToLocation: (loc: LocationConfig) => void;
  onSelectMemory: (mem: Memory) => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  playerPos,
  locations,
  memories,
  onTeleportToLocation,
  onSelectMemory,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Map coordinate conversion: world space [-130, 130] -> SVG % space [0, 100]
  const worldToMap = (x: number, z: number) => {
    const mapX = ((x + 130) / 260) * 100;
    const mapY = ((z + 130) / 260) * 100;
    return {
      x: Math.max(3, Math.min(97, mapX)),
      y: Math.max(3, Math.min(97, mapY)),
    };
  };

  const playerMap = worldToMap(playerPos.x, playerPos.z);

  return (
    <div className="absolute top-20 right-4 z-30 transition-all duration-300">
      <div
        className={`bg-slate-900/90 border-2 border-amber-500/40 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden text-white flex flex-col transition-all duration-300 ${
          isExpanded ? 'w-80 h-96 sm:w-96 sm:h-[440px]' : 'w-44 h-44 sm:w-52 sm:h-52'
        }`}
      >
        {/* Minimap Header bar */}
        <div className="bg-slate-950/80 px-3 py-1.5 flex items-center justify-between border-b border-amber-500/20 text-xs">
          <div className="flex items-center space-x-1.5 font-bold text-amber-300 font-serif">
            <Compass className="w-4 h-4 text-amber-400 animate-spin-slow" />
            <span>Gramin Trails Map (গ্রামীন ট্রেইল ম্যাপ)</span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition"
            title={isExpanded ? 'Collapse Minimap' : 'Expand Open World Map'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* 2D Vector Map Canvas */}
        <div className="relative flex-1 w-full bg-[#1e3a1e] overflow-hidden group cursor-crosshair">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Background Grass Terrain Pattern */}
            <rect width="100" height="100" fill="#2d5027" />

            {/* River Network (Padma River & Canals) */}
            <path
              d="M -10 95 C 20 85, 10 50, -10 20 L -10 0 L 15 0 C 35 40, 25 80, 5 100 Z"
              fill="#1d4ed8"
              opacity="0.85"
            />
            {/* Lotus Lake (Shapla Dighi) */}
            <circle cx="85" cy="65" r="10" fill="#0284c7" opacity="0.9" />

            {/* Asphalt Main Highways (Black Pitch Road) */}
            <path
              d="M 15 76 L 50 50 L 85 67 M 50 50 L 44 18"
              stroke="#475569"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            {/* Yellow Center Divider Line */}
            <path
              d="M 15 76 L 50 50 L 85 67 M 50 50 L 44 18"
              stroke="#eab308"
              strokeWidth="0.8"
              strokeDasharray="2 2"
              fill="none"
            />

            {/* Render 6 Memory Trail Paths */}
            {MEMORY_TRAILS.map((trail) => {
              const pathD = trail.pathPoints
                .map((pt, i) => {
                  const m = worldToMap(pt[0], pt[2]);
                  return `${i === 0 ? 'M' : 'L'} ${m.x} ${m.y}`;
                })
                .join(' ');

              return (
                <path
                  key={`trail_svg_${trail.id}`}
                  d={pathD}
                  stroke={trail.color}
                  strokeWidth="2.2"
                  fill="none"
                  strokeDasharray="1.5 1"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              );
            })}

            {/* Render Discovery Points */}
            {DISCOVERY_POINTS.map((disc) => {
              const p = worldToMap(disc.position[0], disc.position[2]);
              return (
                <g key={`disc_svg_${disc.id}`}>
                  <circle cx={p.x} cy={p.y} r="2.2" fill="#f59e0b" stroke="#ffffff" strokeWidth="0.6" />
                </g>
              );
            })}

            {/* 3 Regional Village Zone Outer Bounds */}
            {locations.map((loc) => {
              const p = worldToMap(loc.position[0], loc.position[2]);
              return (
                <g key={`zone_${loc.id}`}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isExpanded ? '14' : '12'}
                    fill={loc.color}
                    fillOpacity="0.25"
                    stroke={loc.color}
                    strokeWidth="1.2"
                    strokeDasharray="2 1"
                  />
                </g>
              );
            })}

            {/* Memories Markers */}
            {memories.map((mem) => {
              const loc = locations.find((l) => l.id === mem.locationId);
              if (!loc) return null;
              const p = worldToMap(loc.position[0], loc.position[2]);
              return (
                <g
                  key={`mem_map_${mem.id}`}
                  className="cursor-pointer hover:scale-150 transition-transform"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectMemory(mem);
                  }}
                >
                  <circle cx={p.x} cy={p.y - 2} r="2.2" fill="#facc15" stroke="#78350f" strokeWidth="0.5" />
                </g>
              );
            })}

            {/* 3 Major Village Location Pin Badges */}
            {locations.map((loc) => {
              const p = worldToMap(loc.position[0], loc.position[2]);
              return (
                <g
                  key={loc.id}
                  className="cursor-pointer hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTeleportToLocation(loc);
                  }}
                >
                  <circle cx={p.x} cy={p.y} r="3.5" fill={loc.color} stroke="#ffffff" strokeWidth="1" />
                  {isExpanded && (
                    <text
                      x={p.x}
                      y={p.y + 6}
                      fill="#ffffff"
                      fontSize="3.2"
                      fontWeight="bold"
                      textAnchor="middle"
                      className="font-serif drop-shadow"
                    >
                      {loc.name.split(' ')[0]}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Live Player Position Marker */}
            <g transform={`translate(${playerMap.x}, ${playerMap.y})`}>
              {/* Pulse Aura */}
              <circle r="4" fill="#38bdf8" opacity="0.4" className="animate-ping" />
              {/* Player Arrow Pin */}
              <circle r="2.5" fill="#0284c7" stroke="#ffffff" strokeWidth="0.8" />
              <circle r="1.0" fill="#ffffff" />
            </g>
          </svg>

          {/* Quick Teleport Overlay Bar when Minimap expanded */}
          {isExpanded && (
            <div className="absolute bottom-2 left-2 right-2 bg-slate-950/90 rounded-xl p-2 border border-amber-500/30 text-[11px]">
              <div className="text-amber-300 font-bold mb-1 flex items-center space-x-1">
                <Navigation className="w-3.5 h-3.5 text-amber-400" />
                <span>Fast Travel (৩টি বড় গ্রাম):</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {locations.map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => onTeleportToLocation(loc)}
                    className="py-1 px-1.5 rounded-lg bg-slate-800 hover:bg-amber-600/60 border border-slate-700 text-slate-200 hover:text-white transition text-center truncate font-medium"
                    title={`Teleport to ${loc.name}`}
                  >
                    {loc.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Coordinates Footer */}
        <div className="bg-slate-950/90 px-3 py-1 text-[10px] text-slate-400 flex items-center justify-between font-mono">
          <span>
            X: {Math.round(playerPos.x)} | Z: {Math.round(playerPos.z)}
          </span>
          <span className="text-amber-400 font-sans font-medium">Trails & Discovery World</span>
        </div>
      </div>
    </div>
  );
};
