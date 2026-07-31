import React, { useState } from 'react';
import {
  X,
  Calendar,
  MapPin,
  Tag,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Heart,
  Share2,
  Edit2,
  Trash2,
  Sparkles,
  Bookmark,
} from 'lucide-react';
import { Memory, LocationConfig } from '../../types';
import { LOCATION_CONFIGS } from '../../data/locationConfigs';

interface MemoryModalProps {
  locationId: LocationConfig['id'] | null;
  memories: Memory[];
  selectedMemory: Memory | null;
  onClose: () => void;
  onSelectMemory: (mem: Memory) => void;
  isAdminLoggedIn: boolean;
  onEditMemory?: (mem: Memory) => void;
  onDeleteMemory?: (memId: string) => void;
}

export const MemoryModal: React.FC<MemoryModalProps> = ({
  locationId,
  memories,
  selectedMemory,
  onClose,
  onSelectMemory,
  isAdminLoggedIn,
  onEditMemory,
  onDeleteMemory,
}) => {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [isFullscreenImage, setIsFullscreenImage] = useState(false);

  if (!locationId && !selectedMemory) return null;

  // Filter memories for current location if opened via location orb
  const locationMemories = locationId
    ? memories.filter((m) => m.locationId === locationId)
    : [];

  const currentMemory = selectedMemory || locationMemories[0];
  const locationInfo = LOCATION_CONFIGS.find((l) => l.id === (locationId || currentMemory?.locationId));

  if (!currentMemory) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
        <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-serif text-white font-bold mb-2">
            No Memories Here Yet
          </h3>
          <p className="text-sm text-slate-300 mb-6">
            This location in the memory world is waiting for new photos and stories to be added.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-2xl transition"
          >
            Back to World
          </button>
        </div>
      </div>
    );
  }

  const currentMedia = currentMemory.media[activeMediaIndex] || currentMemory.media[0];

  const handleNextPhoto = () => {
    setActiveMediaIndex((prev) => (prev + 1) % currentMemory.media.length);
  };

  const handlePrevPhoto = () => {
    setActiveMediaIndex((prev) => (prev - 1 + currentMemory.media.length) % currentMemory.media.length);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-xl animate-fade-in overflow-y-auto select-none">
      <div className="relative w-full max-w-5xl bg-slate-900/90 border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row my-auto max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white backdrop-blur-md border border-white/10 transition shadow-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Photo/Video Gallery */}
        <div className="lg:w-3/5 bg-black/40 relative flex flex-col justify-between min-h-[320px] sm:min-h-[420px]">
          {/* Main Media Viewer */}
          <div className="relative w-full h-full flex-1 flex items-center justify-center overflow-hidden bg-slate-950/60 group">
            {currentMedia.type === 'video' ? (
              <video
                src={currentMedia.url}
                controls
                className="w-full h-full object-contain max-h-[500px]"
              />
            ) : (
              <img
                src={currentMedia.url}
                alt={currentMedia.caption || currentMemory.title}
                className="w-full h-full object-cover sm:object-contain max-h-[520px] transition-transform duration-500 group-hover:scale-105"
              />
            )}

            {/* Media Caption overlay */}
            {currentMedia.caption && (
              <div className="absolute bottom-3 left-3 right-3 bg-slate-950/70 backdrop-blur-md px-4 py-2 rounded-xl text-xs text-slate-200 border border-white/10">
                {currentMedia.caption}
              </div>
            )}

            {/* Lightbox Maximize Button */}
            <button
              onClick={() => setIsFullscreenImage(true)}
              className="absolute top-4 left-4 p-2.5 rounded-full bg-slate-950/70 hover:bg-amber-500 hover:text-slate-950 text-white backdrop-blur-md border border-white/20 transition shadow-md opacity-0 group-hover:opacity-100 flex items-center space-x-1.5 text-xs font-medium"
              title="Fullscreen High-Def View"
            >
              <Maximize2 className="w-4 h-4" />
              <span className="hidden sm:inline">Fullscreen HD</span>
            </button>

            {/* Next/Prev Arrow Controls */}
            {currentMemory.media.length > 1 && (
              <>
                <button
                  onClick={handlePrevPhoto}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 hover:bg-amber-500 hover:text-slate-950 text-white backdrop-blur-md border border-white/20 transition shadow-lg z-10"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextPhoto}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 hover:bg-amber-500 hover:text-slate-950 text-white backdrop-blur-md border border-white/20 transition shadow-lg z-10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip (if multiple photos/videos) */}
          {currentMemory.media.length > 1 && (
            <div className="p-3 bg-slate-950/90 border-t border-white/10 flex items-center space-x-2.5 overflow-x-auto scrollbar-none">
              {currentMemory.media.map((med, idx) => (
                <button
                  key={med.id || idx}
                  onClick={() => setActiveMediaIndex(idx)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition flex-shrink-0 bg-slate-800 ${
                    idx === activeMediaIndex
                      ? 'border-amber-400 scale-105 shadow-md ring-2 ring-amber-400/40'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  {med.type === 'video' ? (
                    <div className="relative w-full h-full bg-slate-900 flex items-center justify-center">
                      <video src={med.url} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow">
                          <span className="text-[10px] ml-0.5">▶</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img src={med.url} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Narrative Story & Details */}
        <div className="lg:w-2/5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Header Tags & Location */}
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-semibold">
                <Bookmark className="w-3.5 h-3.5" />
                <span>{locationInfo?.name || currentMemory.locationName}</span>
              </span>

              {currentMemory.isFavorite && (
                <span className="flex items-center space-x-1 text-rose-400 text-xs font-medium bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
                  <Heart className="w-3.5 h-3.5 fill-rose-400" />
                  <span>Favorite</span>
                </span>
              )}
            </div>

            {/* Title */}
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 leading-tight mb-3">
              {currentMemory.title}
            </h2>

            {/* Date & Location Name */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mb-6 pb-4 border-b border-white/10">
              <div className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>{currentMemory.date}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{currentMemory.locationName}</span>
              </div>
            </div>

            {/* Story Paragraph */}
            <div className="prose prose-invert prose-sm text-slate-200 leading-relaxed font-sans mb-6">
              <p className="first-letter:text-3xl first-letter:font-serif first-letter:font-bold first-letter:text-amber-300 first-letter:mr-1">
                {currentMemory.story}
              </p>
            </div>

            {/* Tags */}
            {currentMemory.tags && currentMemory.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-6">
                {currentMemory.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-medium border border-white/5"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions / Location Memory Switcher */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            {locationMemories.length > 1 && (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Other memories:</span>
                <div className="flex space-x-1">
                  {locationMemories.map((m, i) => (
                    <button
                      key={m.id}
                      onClick={() => onSelectMemory(m)}
                      className={`w-6 h-6 rounded-full text-xs font-medium transition ${
                        m.id === currentMemory.id
                          ? 'bg-amber-400 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Admin Edit/Delete */}
            {isAdminLoggedIn && (
              <div className="flex items-center space-x-2 ml-auto">
                {onEditMemory && (
                  <button
                    onClick={() => onEditMemory(currentMemory)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition border border-white/10"
                    title="Edit Memory"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {onDeleteMemory && (
                  <button
                    onClick={() => onDeleteMemory(currentMemory.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition border border-white/10"
                    title="Delete Memory"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen High-Def Lightbox View */}
      {isFullscreenImage && (
        <div
          onClick={() => setIsFullscreenImage(false)}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 sm:p-8 cursor-zoom-out animate-fade-in"
        >
          {currentMedia.type === 'video' ? (
            <video
              src={currentMedia.url}
              controls
              autoPlay
              className="max-w-full max-h-full rounded-2xl shadow-2xl border border-white/20"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <img
              src={currentMedia.url}
              alt={currentMedia.caption || currentMemory.title}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-white/20"
            />
          )}
          <button
            onClick={() => setIsFullscreenImage(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-slate-900/80 text-white border border-white/20 hover:bg-amber-500 hover:text-slate-950 transition shadow-2xl"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};
