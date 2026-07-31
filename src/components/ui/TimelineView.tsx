import React, { useState } from 'react';
import { Calendar, MapPin, Search, Heart, Sparkles, Filter } from 'lucide-react';
import { Memory } from '../../types';
import { LOCATION_CONFIGS } from '../../data/locationConfigs';

interface TimelineViewProps {
  memories: Memory[];
  onSelectMemory: (mem: Memory) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  memories,
  onSelectMemory,
  searchQuery,
  setSearchQuery,
}) => {
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all');

  // Filter and sort memories chronologically (newest first)
  const sortedMemories = [...memories].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredMemories = sortedMemories.filter((mem) => {
    const matchesSearch =
      mem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.story.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesAlbum = selectedAlbum === 'all' || mem.album === selectedAlbum;

    return matchesSearch && matchesAlbum;
  });

  // Extract unique album names
  const albumNames = Array.from(new Set(memories.map((m) => m.album)));

  return (
    <div className="w-full h-full min-h-screen pt-24 pb-16 px-4 sm:px-8 bg-slate-950 text-slate-100 overflow-y-auto select-none">
      <div className="max-w-5xl mx-auto">
        {/* Header Title */}
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-100 mb-2">
            Timeline of Our Moments
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            A chronological journey through all the chapters, laughter, and milestones recorded over time.
          </p>
        </div>

        {/* Search & Album Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 bg-slate-900/80 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories or tags..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Album Filter Buttons */}
          <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedAlbum('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition whitespace-nowrap ${
                selectedAlbum === 'all'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All Albums ({memories.length})
            </button>
            {albumNames.map((album) => (
              <button
                key={album}
                onClick={() => setSelectedAlbum(album)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition whitespace-nowrap ${
                  selectedAlbum === album
                    ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {album}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline Cards List */}
        <div className="relative border-l-2 border-amber-500/30 ml-4 sm:ml-32 space-y-8 pl-6 sm:pl-8">
          {filteredMemories.length === 0 ? (
            <div className="text-center py-12 text-slate-400">No memories match your filter criteria.</div>
          ) : (
            filteredMemories.map((mem) => {
              const locationInfo = LOCATION_CONFIGS.find((l) => l.id === mem.locationId);

              return (
                <div key={mem.id} className="relative group">
                  {/* Timeline Node Dot */}
                  <div className="absolute -left-[31px] sm:-left-[39px] top-6 w-5 h-5 rounded-full bg-slate-900 border-2 border-amber-400 shadow-lg flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-amber-400 group-hover:scale-125 transition" />
                  </div>

                  {/* Date Badge on Desktop Left Margin */}
                  <div className="hidden sm:block absolute -left-32 top-6 text-xs font-semibold text-amber-300 w-24 text-right">
                    {mem.date}
                  </div>

                  {/* Card Body */}
                  <div
                    onClick={() => onSelectMemory(mem)}
                    className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6 hover:border-amber-400/50 transition duration-300 shadow-xl cursor-pointer flex flex-col md:flex-row gap-6 items-center"
                  >
                    {/* Media Thumbnail */}
                    <div className="w-full md:w-52 h-40 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0 relative">
                      <img
                        src={mem.media[0]?.url}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      {mem.media.length > 1 && (
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-[10px] text-white font-medium backdrop-blur-md">
                          +{mem.media.length - 1} photos
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 w-full">
                      <div className="flex items-center justify-between mb-2">
                        <span className="sm:hidden text-xs text-amber-300 font-semibold">{mem.date}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 text-[11px] font-medium border border-amber-400/20">
                          {locationInfo?.name || mem.locationName}
                        </span>
                      </div>

                      <h3 className="text-xl font-serif font-bold text-amber-100 group-hover:text-amber-300 transition mb-2">
                        {mem.title}
                      </h3>

                      <p className="text-xs text-slate-300 line-clamp-2 mb-4 leading-relaxed font-sans">
                        {mem.story}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" />
                          <span>{mem.locationName}</span>
                        </div>
                        <span className="text-amber-400 font-medium group-hover:underline">View Memory →</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
