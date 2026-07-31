import React from 'react';
import { Images, FolderHeart, ChevronRight } from 'lucide-react';
import { Memory } from '../../types';

interface AlbumsViewProps {
  memories: Memory[];
  onSelectMemory: (mem: Memory) => void;
}

export const AlbumsView: React.FC<AlbumsViewProps> = ({ memories, onSelectMemory }) => {
  // Group memories by album name
  const albumsMap = memories.reduce((acc, mem) => {
    const albumName = mem.album || 'General';
    if (!acc[albumName]) {
      acc[albumName] = [];
    }
    acc[albumName].push(mem);
    return acc;
  }, {} as Record<string, Memory[]>);

  const albumList = Object.entries(albumsMap);

  return (
    <div className="w-full h-full min-h-screen pt-24 pb-16 px-4 sm:px-8 bg-slate-950 text-slate-100 overflow-y-auto select-none">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-100 mb-2">
            Curated Photo Albums
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Browse through themed collections of shared stories and cherished moments.
          </p>
        </div>

        <div className="space-y-12">
          {albumList.map(([albumName, albumMemories]) => (
            <div key={albumName}>
              <div className="flex items-center space-x-2 mb-4 pb-2 border-b border-white/10">
                <FolderHeart className="w-5 h-5 text-amber-400" />
                <h3 className="text-xl font-serif font-bold text-amber-100">{albumName}</h3>
                <span className="text-xs text-slate-400 font-medium bg-slate-800 px-2.5 py-0.5 rounded-full">
                  {albumMemories.length} {albumMemories.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {/* Grid of memory cards in this album */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {albumMemories.map((mem) => (
                  <div
                    key={mem.id}
                    onClick={() => onSelectMemory(mem)}
                    className="group bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:border-amber-400/50 transition duration-300 shadow-xl cursor-pointer"
                  >
                    <div className="w-full h-48 bg-slate-950 relative overflow-hidden">
                      <img
                        src={mem.media[0]?.url}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                      />
                      {mem.media.length > 1 && (
                        <span className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-slate-950/70 text-white text-[10px] backdrop-blur-md font-medium border border-white/10">
                          {mem.media.length} Photos
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <div className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider mb-1">
                        {mem.date}
                      </div>
                      <h4 className="text-base font-serif font-bold text-white group-hover:text-amber-300 transition line-clamp-1 mb-2">
                        {mem.title}
                      </h4>
                      <p className="text-xs text-slate-300 line-clamp-2 font-sans">
                        {mem.story}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
