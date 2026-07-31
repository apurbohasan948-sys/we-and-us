import React from 'react';
import { MapPin, Sparkles, ChevronRight } from 'lucide-react';
import { LOCATION_CONFIGS } from '../../data/locationConfigs';
import { LocationConfig, Memory } from '../../types';

interface MapViewProps {
  memories: Memory[];
  onSelectLocation: (locationId: LocationConfig['id']) => void;
  onTeleportAndSwitch3D: (location: LocationConfig) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  memories,
  onSelectLocation,
  onTeleportAndSwitch3D,
}) => {
  return (
    <div className="w-full h-full min-h-screen pt-24 pb-16 px-4 sm:px-8 bg-slate-950 text-slate-100 overflow-y-auto select-none">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-100 mb-2">
            Illustrated Memory Map
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Click on any place on the map to explore its collection of stories or walk to it in 3D.
          </p>
        </div>

        {/* Map Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {LOCATION_CONFIGS.map((loc) => {
            const locMemories = memories.filter((m) => m.locationId === loc.id);

            return (
              <div
                key={loc.id}
                onClick={() => onSelectLocation(loc.id)}
                className="group relative bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 hover:border-amber-400/50 transition duration-300 shadow-xl cursor-pointer flex flex-col justify-between overflow-hidden"
              >
                {/* Background Color Accent glow */}
                <div
                  className="absolute -top-12 -right-12 w-28 h-28 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition"
                  style={{ backgroundColor: loc.color }}
                />

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="w-3 h-3 rounded-full animate-ping"
                      style={{ backgroundColor: loc.color }}
                    />
                    <span className="text-[11px] font-semibold bg-white/10 text-slate-200 px-2.5 py-0.5 rounded-full">
                      {locMemories.length} {locMemories.length === 1 ? 'Memory' : 'Memories'}
                    </span>
                  </div>

                  <h3 className="text-xl font-serif font-bold text-amber-100 group-hover:text-amber-300 transition mb-1">
                    {loc.name}
                  </h3>
                  <p className="text-xs font-semibold text-amber-400/80 mb-3">{loc.subtitle}</p>

                  <p className="text-xs text-slate-300 leading-relaxed mb-6 font-sans">
                    {loc.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTeleportAndSwitch3D(loc);
                    }}
                    className="text-[11px] font-semibold text-amber-300 hover:underline flex items-center space-x-1"
                  >
                    <span>Walk Here in 3D</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <span className="text-[11px] text-slate-400 font-medium">Explore Gallery →</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
