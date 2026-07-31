import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ViewMode, EnvironmentSettings, Memory, LocationConfig, BenchConfig } from './types';
import { INITIAL_MEMORIES } from './data/defaultMemories';
import { LOCATION_CONFIGS } from './data/locationConfigs';
import { soundManager } from './audio/soundManager';

import { MemoryWorldCanvas } from './components/3d/MemoryWorldCanvas';
import { TopNavbar } from './components/ui/TopNavbar';
import { MobileJoystick } from './components/ui/MobileJoystick';
import { MemoryModal } from './components/ui/MemoryModal';
import { AdminDashboard } from './components/ui/AdminDashboard';
import { TimelineView } from './components/ui/TimelineView';
import { MapView } from './components/ui/MapView';
import { AlbumsView } from './components/ui/AlbumsView';
import { ShareModal } from './components/ui/ShareModal';
import { LandscapePrompt } from './components/ui/LandscapePrompt';
import { Minimap } from './components/ui/Minimap';
import { CinematicViewOverlay } from './components/ui/CinematicViewOverlay';
import { DiscoveryBanner } from './components/ui/DiscoveryBanner';

import {
  seedInitialFirestoreData,
  subscribeToMemories,
  subscribeToMusicState,
  saveMemoryToFirestore,
  deleteMemoryFromFirestore,
  GlobalMusicState,
  DEFAULT_MUSIC_STATE,
} from './lib/firebase';

export default function App() {
  // Memories state with Firestore real-time synchronization
  const [memories, setMemories] = useState<Memory[]>(INITIAL_MEMORIES);
  const [musicState, setMusicState] = useState<GlobalMusicState>(DEFAULT_MUSIC_STATE);

  // Firestore Data Subscriptions & Seeding
  useEffect(() => {
    seedInitialFirestoreData();

    const unsubscribeMemories = subscribeToMemories((cloudMemories) => {
      if (cloudMemories && cloudMemories.length > 0) {
        setMemories(cloudMemories);
      }
    });

    const unsubscribeMusic = subscribeToMusicState((cloudMusic) => {
      setMusicState(cloudMusic);
      soundManager.setCustomMusicTrack(cloudMusic.activeTrackUrl, cloudMusic.isPlaying);
    });

    return () => {
      unsubscribeMemories();
      unsubscribeMusic();
    };
  }, []);

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('3d');

  // Environment Settings
  const [envSettings, setEnvSettings] = useState<EnvironmentSettings>({
    timeOfDay: 'sunset',
    weather: 'sunny',
    season: 'autumn',
    isRaining: false,
    soundEnabled: true,
    musicVolume: 0.6,
    sfxVolume: 0.7,
    timeSpeed: 1,
    isAutoTime: false,
    quality: 'auto',
  });

  // Start sound manager on first click
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (envSettings.soundEnabled) {
        soundManager.setEnabled(true);
        soundManager.setCustomMusicTrack(musicState.activeTrackUrl, musicState.isPlaying);
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [envSettings.soundEnabled, musicState]);

  // UI Auto-Fade on Movement
  const [isMoving, setIsMoving] = useState(false);
  const [showUI, setShowUI] = useState(true);
  const fadeTimeoutRef = useRef<any>(null);

  const handleMovementChange = (moving: boolean) => {
    setIsMoving(moving);
    if (moving) {
      if (fadeTimeoutRef.current) {
        clearTimeout(fadeTimeoutRef.current);
        fadeTimeoutRef.current = null;
      }
      setShowUI(false);
    } else {
      // Player stopped moving: wait 2 seconds, then smoothly fade UI back in
      if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = setTimeout(() => {
        setShowUI(true);
      }, 2000);
    }
  };

  // Selected Location / Memory Modal
  const [selectedLocationId, setSelectedLocationId] = useState<LocationConfig['id'] | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  // Mobile Joystick State
  const [joystickInput, setJoystickInput] = useState<{ x: number; y: number } | null>(null);

  // Teleport Target Vector for 3D Camera/Player
  const [teleportTarget, setTeleportTarget] = useState<THREE.Vector3 | null>(null);
  const [playerPos, setPlayerPos] = useState<THREE.Vector3>(() => new THREE.Vector3(0, 0, 5));
  const [activeBench, setActiveBench] = useState<BenchConfig | null>(null);

  // Admin & Share Modals
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Search Query
  const [searchQuery, setSearchQuery] = useState('');

  // Handle Teleport to 3D Location
  const handleTeleport = (loc: LocationConfig) => {
    const pos = new THREE.Vector3(...loc.position);
    setTeleportTarget(pos);
    setViewMode('3d');
  };

  // Memory Cloud CRUD Operations
  const handleAddMemory = async (newMemData: Omit<Memory, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMem: Memory = {
      ...newMemData,
      id: `mem_${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setMemories((prev) => [newMem, ...prev]);
    await saveMemoryToFirestore(newMem);
  };

  const handleUpdateMemory = async (updatedMem: Memory) => {
    setMemories((prev) => prev.map((m) => (m.id === updatedMem.id ? updatedMem : m)));
    if (selectedMemory?.id === updatedMem.id) {
      setSelectedMemory(updatedMem);
    }
    await saveMemoryToFirestore(updatedMem);
  };

  const handleDeleteMemory = async (memId: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== memId));
    if (selectedMemory?.id === memId) {
      setSelectedMemory(null);
      setSelectedLocationId(null);
    }
    await deleteMemoryFromFirestore(memId);
  };

  return (
    <div className="w-screen h-screen bg-slate-950 font-sans text-white overflow-hidden relative select-none">
      {/* Top Navbar with UI Auto-Fade */}
      <div className={`transition-opacity duration-500 ${showUI ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <TopNavbar
          viewMode={viewMode}
          setViewMode={setViewMode}
          envSettings={envSettings}
          setEnvSettings={setEnvSettings}
          onTeleport={handleTeleport}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onOpenShare={() => setIsShareOpen(true)}
          isAdminLoggedIn={isAdminLoggedIn}
        />
      </div>

      {/* Main View Area */}
      {viewMode === '3d' && (
        <main className="w-full h-full relative">
          <MemoryWorldCanvas
            memories={memories}
            onSelectMemory={(mem) => {
              setSelectedMemory(mem);
              setSelectedLocationId(mem.locationId);
            }}
            onSelectLocation={(locId) => {
              setSelectedLocationId(locId);
              setSelectedMemory(null);
            }}
            envSettings={envSettings}
            joystickInput={joystickInput}
            teleportTarget={teleportTarget}
            onMovementChange={handleMovementChange}
            onPositionUpdate={setPlayerPos}
            activeBench={activeBench}
            onBenchSelect={setActiveBench}
          />

          {/* Discovery Banner Notification System */}
          <DiscoveryBanner
            playerPos={playerPos}
            memories={memories}
            onSelectMemory={(mem) => {
              setSelectedMemory(mem);
              setSelectedLocationId(mem.locationId);
            }}
          />

          {/* Bench Cinematic Sitting Overlay */}
          {activeBench && (
            <CinematicViewOverlay
              bench={activeBench}
              onStandUp={() => setActiveBench(null)}
              memories={memories.filter((m) => m.locationId === selectedLocationId || true)}
              onSelectMemory={(mem) => {
                setSelectedMemory(mem);
                setSelectedLocationId(mem.locationId);
              }}
            />
          )}

          {/* Minimap Overlay with Fast Travel */}
          <div
            className={`transition-opacity duration-500 ${
              showUI && !activeBench ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <Minimap
              playerPos={playerPos}
              locations={LOCATION_CONFIGS}
              memories={memories}
              onTeleportToLocation={handleTeleport}
              onSelectMemory={(mem) => {
                setSelectedMemory(mem);
                setSelectedLocationId(mem.locationId);
              }}
            />
          </div>

          {/* Mobile Joystick Controls (always accessible while walking) */}
          {!activeBench && <MobileJoystick onMove={setJoystickInput} />}

          {/* Instruction Overlay on bottom desktop (Fades out when walking or sitting) */}
          <div
            className={`absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex items-center space-x-3 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 text-xs text-slate-300 shadow-2xl pointer-events-none transition-opacity duration-500 ${
              showUI && !activeBench ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="font-semibold text-amber-300 font-mono">Controls:</span>
            <span>WASD / Arrow Keys to walk</span>
            <span className="text-white/30">•</span>
            <span>Click benches to sit & relax</span>
            <span className="text-white/30">•</span>
            <span>Drag to rotate 360° camera</span>
          </div>
        </main>
      )}

      {viewMode === 'timeline' && (
        <TimelineView
          memories={memories}
          onSelectMemory={(mem) => {
            setSelectedMemory(mem);
            setSelectedLocationId(mem.locationId);
          }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      )}

      {viewMode === 'map' && (
        <MapView
          memories={memories}
          onSelectLocation={(locId) => {
            setSelectedLocationId(locId);
            setSelectedMemory(null);
          }}
          onTeleportAndSwitch3D={handleTeleport}
        />
      )}

      {viewMode === 'albums' && (
        <AlbumsView
          memories={memories}
          onSelectMemory={(mem) => {
            setSelectedMemory(mem);
            setSelectedLocationId(mem.locationId);
          }}
        />
      )}

      {/* Memory Viewer Modal */}
      <MemoryModal
        locationId={selectedLocationId}
        memories={memories}
        selectedMemory={selectedMemory}
        onClose={() => {
          setSelectedLocationId(null);
          setSelectedMemory(null);
        }}
        onSelectMemory={setSelectedMemory}
        isAdminLoggedIn={isAdminLoggedIn}
        onEditMemory={() => {
          setIsAdminOpen(true);
        }}
        onDeleteMemory={handleDeleteMemory}
      />

      {/* Admin Dashboard */}
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        memories={memories}
        onAddMemory={handleAddMemory}
        onUpdateMemory={handleUpdateMemory}
        onDeleteMemory={handleDeleteMemory}
        isAdminLoggedIn={isAdminLoggedIn}
        setIsAdminLoggedIn={setIsAdminLoggedIn}
        musicState={musicState}
      />

      {/* Share Modal */}
      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />

      {/* Landscape Orientation Prompt */}
      <LandscapePrompt />
    </div>
  );
}
