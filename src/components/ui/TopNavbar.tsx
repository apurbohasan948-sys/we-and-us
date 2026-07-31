import React, { useState } from 'react';
import {
  Sparkles,
  Sun,
  Sunset,
  Moon,
  CloudRain,
  Volume2,
  VolumeX,
  Compass,
  Map,
  Clock,
  Images,
  Lock,
  Share2,
  Cpu,
} from 'lucide-react';
import { ViewMode, TimeOfDay, EnvironmentSettings, LocationConfig } from '../../types';
import { LOCATION_CONFIGS } from '../../data/locationConfigs';
import { soundManager } from '../../audio/soundManager';

interface TopNavbarProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  envSettings: EnvironmentSettings;
  setEnvSettings: React.Dispatch<React.SetStateAction<EnvironmentSettings>>;
  onTeleport: (location: LocationConfig) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenAdmin: () => void;
  onOpenShare: () => void;
  isAdminLoggedIn: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  viewMode,
  setViewMode,
  envSettings,
  setEnvSettings,
  onTeleport,
  searchQuery,
  setSearchQuery,
  onOpenAdmin,
  onOpenShare,
  isAdminLoggedIn,
}) => {
  const [showTeleportMenu, setShowTeleportMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);

  const toggleSound = () => {
    const nextState = !envSettings.soundEnabled;
    setEnvSettings((prev) => ({ ...prev, soundEnabled: nextState }));
    soundManager.setEnabled(nextState);
  };

  const handleTimeOfDayChange = (time: TimeOfDay) => {
    setEnvSettings((prev) => ({ ...prev, timeOfDay: time }));
  };

  const toggleRain = () => {
    const nextRain = !envSettings.isRaining;
    setEnvSettings((prev) => ({ ...prev, isRaining: nextRain }));
    soundManager.setRain(nextRain);
  };

  const setQuality = (q: 'auto' | 'high' | 'medium' | 'low') => {
    setEnvSettings((prev) => ({ ...prev, quality: q }));
    setShowQualityMenu(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 p-2 sm:p-4 pointer-events-none select-none">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Brand Logo & Title */}
        <div className="pointer-events-auto flex items-center space-x-2.5 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl border border-white/10 shadow-xl">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-400 flex items-center justify-center shadow-inner">
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm sm:text-lg font-serif font-bold text-amber-100 tracking-wide leading-tight">
              Our Story
            </h1>
            <p className="text-[10px] text-amber-200/70 font-sans hidden sm:block -mt-0.5">
              Open-World Memory Experience
            </p>
          </div>
        </div>

        {/* Center: View Switcher */}
        <div className="pointer-events-auto flex items-center bg-slate-900/80 backdrop-blur-md p-1 rounded-2xl border border-white/10 shadow-xl">
          <button
            onClick={() => setViewMode('3d')}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              viewMode === '3d'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>3D World</span>
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              viewMode === 'timeline'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all hidden sm:flex ${
              viewMode === 'map'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map</span>
          </button>
          <button
            onClick={() => setViewMode('albums')}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all hidden sm:flex ${
              viewMode === 'albums'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Images className="w-3.5 h-3.5" />
            <span>Albums</span>
          </button>
        </div>

        {/* Right: Environment & Action Controls */}
        <div className="pointer-events-auto flex items-center space-x-1.5 sm:space-x-2">
          {/* Quick Teleport Dropdown (in 3D mode) */}
          {viewMode === '3d' && (
            <div className="relative">
              <button
                onClick={() => setShowTeleportMenu(!showTeleportMenu)}
                className="flex items-center space-x-1 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 text-amber-200 text-xs hover:bg-slate-800 transition shadow-xl"
              >
                <Compass className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Jump</span>
              </button>

              {showTeleportMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl p-2 shadow-2xl z-50">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
                    Teleport Location
                  </div>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {LOCATION_CONFIGS.map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => {
                          onTeleport(loc);
                          setShowTeleportMenu(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs text-slate-200 hover:bg-amber-500/20 hover:text-amber-200 flex items-center justify-between transition"
                      >
                        <span className="font-medium">{loc.name}</span>
                        <span className="text-[10px] text-slate-400">{loc.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Time of Day Toggle */}
          <div className="flex items-center bg-slate-900/80 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-xl">
            <button
              onClick={() => handleTimeOfDayChange('noon')}
              className={`p-1.5 rounded-lg text-xs transition ${
                envSettings.timeOfDay === 'noon' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
              title="Day / Noon Mode"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleTimeOfDayChange('sunset')}
              className={`p-1.5 rounded-lg text-xs transition ${
                envSettings.timeOfDay === 'sunset' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
              title="Sunset Mode"
            >
              <Sunset className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleTimeOfDayChange('night')}
              className={`p-1.5 rounded-lg text-xs transition ${
                envSettings.timeOfDay === 'night' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Starry Night"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Rain Toggle */}
          <button
            onClick={toggleRain}
            className={`p-2 rounded-xl backdrop-blur-md border border-white/10 shadow-xl transition ${
              envSettings.isRaining
                ? 'bg-sky-500/80 text-white ring-2 ring-sky-300'
                : 'bg-slate-900/80 text-slate-300 hover:text-white'
            }`}
            title="Toggle Rain"
          >
            <CloudRain className="w-4 h-4" />
          </button>

          {/* Quality Selector */}
          <div className="relative">
            <button
              onClick={() => setShowQualityMenu(!showQualityMenu)}
              className="p-2 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 text-slate-300 hover:text-white transition shadow-xl"
              title="Graphics Quality"
            >
              <Cpu className="w-4 h-4 text-amber-400" />
            </button>
            {showQualityMenu && (
              <div className="absolute right-0 mt-2 w-36 bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl p-2 shadow-2xl z-50">
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
                  Graphics
                </div>
                {(['auto', 'high', 'medium', 'low'] as const).map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuality(q)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition ${
                      envSettings.quality === q
                        ? 'bg-amber-500/20 text-amber-200 font-bold'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="capitalize">{q}</span>
                    {envSettings.quality === q && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Music & Audio Control */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-xl backdrop-blur-md border border-white/10 shadow-xl transition ${
              envSettings.soundEnabled
                ? 'bg-amber-500/80 text-slate-950'
                : 'bg-slate-900/80 text-slate-400 hover:text-white'
            }`}
            title="Toggle Ambient Audio"
          >
            {envSettings.soundEnabled ? (
              <Volume2 className="w-4 h-4 animate-pulse" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Share Link */}
          <button
            onClick={onOpenShare}
            className="p-2 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 text-slate-300 hover:text-white transition shadow-xl hidden sm:block"
            title="Share Website Link"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* Admin Dashboard Launcher */}
          <button
            onClick={onOpenAdmin}
            className={`p-2 rounded-xl backdrop-blur-md border transition shadow-xl ${
              isAdminLoggedIn
                ? 'bg-emerald-500/80 text-white border-emerald-300'
                : 'bg-slate-900/80 text-amber-200 border-white/10 hover:text-white'
            }`}
            title={isAdminLoggedIn ? 'Admin Panel Active' : 'Admin Login'}
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
