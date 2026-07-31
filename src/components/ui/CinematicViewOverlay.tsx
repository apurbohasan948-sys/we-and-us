import React, { useEffect } from 'react';
import { BenchConfig, Memory } from '../../types';
import { Compass, Eye, Sparkles, LogOut, Image as ImageIcon } from 'lucide-react';

interface CinematicViewOverlayProps {
  bench: BenchConfig;
  onStandUp: () => void;
  memories?: Memory[];
  onSelectMemory?: (mem: Memory) => void;
}

export const CinematicViewOverlay: React.FC<CinematicViewOverlayProps> = ({
  bench,
  onStandUp,
  memories = [],
  onSelectMemory,
}) => {
  // Listen for keyboard input to stand up naturally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ([' ', 'escape', 'w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'].includes(key)) {
        onStandUp();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStandUp]);

  // Find linked memory if available
  const linkedMem = memories[0];

  return (
    <div className="fixed inset-x-0 bottom-6 z-40 flex flex-col items-center justify-end pointer-events-none px-4">
      {/* Top Subtle Status Badge */}
      <div className="mb-3 px-4 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-amber-400/30 text-amber-300 text-xs font-medium tracking-wide flex items-center gap-2 shadow-2xl animate-pulse">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Cinematic Viewpoint • বিশ্রাম ও দৃশ্য উপভোগ মোড</span>
      </div>

      {/* Main Glassmorphic Control Panel */}
      <div className="pointer-events-auto max-w-xl w-full bg-slate-950/90 backdrop-blur-xl border border-white/15 rounded-2xl p-4 shadow-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-amber-200 tracking-tight">{bench.name}</h3>
            <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
              <Compass className="w-3 h-3 text-emerald-400" />
              <span>Bangladeshi Village Relaxing Spot</span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {linkedMem && onSelectMemory && (
            <button
              onClick={() => onSelectMemory(linkedMem)}
              className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 flex items-center justify-center gap-1.5 transition active:scale-95"
            >
              <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
              <span>স্মৃতি দেখুন / Memory</span>
            </button>
          )}

          <button
            onClick={onStandUp}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-lg shadow-amber-500/25"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>উঠে দাঁড়ান / Stand Up</span>
          </button>
        </div>
      </div>
    </div>
  );
};
