import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit,
  Upload,
  Lock,
  Music,
  Save,
  Play,
  Pause,
  Volume2,
} from 'lucide-react';
import { Memory, LocationConfig, LocationType } from '../../types';
import { LOCATION_CONFIGS } from '../../data/locationConfigs';
import { GlobalMusicState, updateGlobalMusicState } from '../../lib/firebase';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  memories: Memory[];
  onAddMemory: (mem: Omit<Memory, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateMemory: (mem: Memory) => void;
  onDeleteMemory: (memId: string) => void;
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (loggedIn: boolean) => void;
  musicState?: GlobalMusicState;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  memories,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
  isAdminLoggedIn,
  setIsAdminLoggedIn,
  musicState,
}) => {
  const [activeTab, setActiveTab] = useState<'memories' | 'music'>('memories');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Music state form
  const [musicTitle, setMusicTitle] = useState(musicState?.activeTrackTitle || 'Peaceful Piano Memories');
  const [musicUrl, setMusicUrl] = useState(musicState?.activeTrackUrl || '');
  const [musicPlaying, setMusicPlaying] = useState(musicState?.isPlaying ?? true);

  // Form State for creating/editing memory
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formLocationId, setFormLocationId] = useState<LocationType>('river_bazaar_village');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formLocationName, setFormLocationName] = useState('Padma River & Fishing Bazaar');
  const [formAlbum, setFormAlbum] = useState('General');
  const [formStory, setFormStory] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formMediaUrls, setFormMediaUrls] = useState<string[]>(['']);

  if (!isOpen) return null;

  // Simple secure Admin Password verification
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'ourstory2026' || passwordInput === 'admin') {
      setIsAdminLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect passcode. Please try again.');
    }
  };

  const handleOpenAddForm = () => {
    setEditingMemoryId(null);
    setFormTitle('');
    setFormLocationId('river_bazaar_village');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormLocationName('Padma River & Fishing Bazaar');
    setFormAlbum('Childhood & Family');
    setFormStory('');
    setFormTags('family, memory');
    setFormMediaUrls(['https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80']);
  };

  const handleEditClick = (mem: Memory) => {
    setEditingMemoryId(mem.id);
    setFormTitle(mem.title);
    setFormLocationId(mem.locationId);
    setFormDate(mem.date);
    setFormLocationName(mem.locationName);
    setFormAlbum(mem.album);
    setFormStory(mem.story);
    setFormTags(mem.tags.join(', '));
    setFormMediaUrls(mem.media.map((m) => m.url));
  };

  const handleSaveMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formStory.trim()) return;

    const mediaList = formMediaUrls
      .filter((url) => url.trim().length > 0)
      .map((url, idx) => ({
        id: `med_${Date.now()}_${idx}`,
        type: (url.includes('.mp4') || url.includes('.webm') ? 'video' : 'image') as 'image' | 'video',
        url: url.trim(),
      }));

    const tagsArray = formTags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    if (editingMemoryId) {
      const existing = memories.find((m) => m.id === editingMemoryId);
      if (existing) {
        onUpdateMemory({
          ...existing,
          title: formTitle,
          locationId: formLocationId,
          date: formDate,
          locationName: formLocationName,
          album: formAlbum,
          story: formStory,
          tags: tagsArray,
          media: mediaList,
          updatedAt: Date.now(),
        });
      }
    } else {
      onAddMemory({
        title: formTitle,
        locationId: formLocationId,
        date: formDate,
        locationName: formLocationName,
        album: formAlbum,
        story: formStory,
        tags: tagsArray,
        media: mediaList,
        isFavorite: false,
      });
    }

    handleOpenAddForm();
  };

  // Handle Drag & Drop File Upload preview conversion
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormMediaUrls((prev) => [...prev.filter((u) => u.length > 0), event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-white/15 rounded-3xl shadow-2xl p-6 sm:p-8 my-auto max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {!isAdminLoggedIn ? (
          /* Login Form */
          <div className="max-w-md mx-auto text-center py-8">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-white mb-2">Admin Portal</h2>
            <p className="text-xs text-slate-300 mb-6">
              Enter your passcode to upload memories, create albums, and edit stories.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Passcode (Default: admin)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400"
                />
              </div>

              {loginError && <div className="text-xs text-rose-400 font-medium">{loginError}</div>}

              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-2xl transition shadow-lg"
              >
                Unlock Dashboard
              </button>
            </form>
          </div>
        ) : (
          /* Admin Dashboard Content */
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10 mb-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-amber-100 flex items-center space-x-2">
                  <span>Cloud Admin Control</span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    Firebase Synced
                  </span>
                </h2>
                <p className="text-xs text-slate-400">Manage real-time memories & background music</p>
              </div>

              {/* Tab Selector */}
              <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-white/10">
                <button
                  onClick={() => setActiveTab('memories')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition ${
                    activeTab === 'memories' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Memories ({memories.length})
                </button>
                <button
                  onClick={() => setActiveTab('music')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium flex items-center space-x-1.5 transition ${
                    activeTab === 'music' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>Music Player</span>
                </button>
              </div>

              {activeTab === 'memories' && (
                <button
                  onClick={handleOpenAddForm}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-2xl text-xs transition shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Memory</span>
                </button>
              )}
            </div>

            {activeTab === 'music' ? (
              /* Global Music Management Tab */
              <div className="bg-slate-950/60 p-6 rounded-2xl border border-white/10 space-y-5">
                <h3 className="text-sm font-semibold text-amber-200 uppercase tracking-wider flex items-center space-x-2">
                  <Music className="w-4 h-4 text-amber-400" />
                  <span>Cloud Background Music Configuration</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-medium">Active Track Title</label>
                    <input
                      type="text"
                      value={musicTitle}
                      onChange={(e) => setMusicTitle(e.target.value)}
                      placeholder="e.g. Peaceful Piano Memories"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-medium">Track Audio URL (.mp3 / .wav)</label>
                    <input
                      type="url"
                      value={musicUrl}
                      onChange={(e) => setMusicUrl(e.target.value)}
                      placeholder="https://example.com/ambient-music.mp3"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="flex items-center space-x-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setMusicPlaying(!musicPlaying)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                        musicPlaying ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {musicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{musicPlaying ? 'Global Playback Active' : 'Global Playback Paused'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        await updateGlobalMusicState({
                          activeTrackTitle: musicTitle,
                          activeTrackUrl: musicUrl,
                          isPlaying: musicPlaying,
                        });
                        alert('Background music updated in Firebase for all visitors!');
                      }}
                      className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-md flex items-center space-x-1"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save & Broadcast to Visitors</span>
                    </button>
                  </div>
                </div>

                {/* Preset Playlists */}
                <div className="pt-4 border-t border-white/10 space-y-2">
                  <h4 className="text-xs font-semibold text-slate-400">Preset Memory Soundtracks</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {musicState?.playlist?.map((track) => (
                      <button
                        key={track.id}
                        onClick={() => {
                          setMusicTitle(track.title);
                          setMusicUrl(track.url);
                          setMusicPlaying(true);
                        }}
                        className={`p-3 rounded-xl border text-left text-xs transition flex items-center justify-between ${
                          musicUrl === track.url
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                            : 'bg-slate-900 border-white/5 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span>{track.title}</span>
                        <Play className="w-3.5 h-3.5 text-amber-400" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Memories Management Tab */
              <>
            <form onSubmit={handleSaveMemory} className="bg-slate-950/60 p-6 rounded-2xl border border-white/10 space-y-4 mb-8">
              <h3 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">
                {editingMemoryId ? 'Edit Memory' : 'Create New Memory'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">Memory Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Autumn Walk by the Lake"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">3D Location Place</label>
                  <select
                    value={formLocationId}
                    onChange={(e) => setFormLocationId(e.target.value as LocationType)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    {LOCATION_CONFIGS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.subtitle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">Memory Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">Album Name</label>
                  <input
                    type="text"
                    value={formAlbum}
                    onChange={(e) => setFormAlbum(e.target.value)}
                    placeholder="e.g. Summer Vacations"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">Story Narrative</label>
                <textarea
                  value={formStory}
                  onChange={(e) => setFormStory(e.target.value)}
                  rows={3}
                  placeholder="Tell the heartwarming story behind these photos..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">Tags (comma separated)</label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="e.g. spring, blossoms, school"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Photo Upload Options */}
              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">Photo / Video Media URLs</label>
                {formMediaUrls.map((url, idx) => (
                  <div key={idx} className="flex items-center space-x-2 mb-2">
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => {
                        const next = [...formMediaUrls];
                        next[idx] = e.target.value;
                        setFormMediaUrls(next);
                      }}
                      placeholder="Image/Video URL (Unsplash, Firebase Storage, etc.)"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                    {formMediaUrls.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setFormMediaUrls(formMediaUrls.filter((_, i) => i !== idx))}
                        className="p-2 text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                <div className="flex items-center space-x-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setFormMediaUrls([...formMediaUrls, ''])}
                    className="text-xs text-amber-400 hover:underline flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add another URL</span>
                  </button>

                  <label className="cursor-pointer text-xs text-emerald-400 hover:underline flex items-center space-x-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload local photos/videos (Batch)</span>
                    <input type="file" accept="image/*,video/*" onChange={handleFileUpload} className="hidden" multiple />
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-md flex items-center space-x-1"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingMemoryId ? 'Update Memory' : 'Save Memory'}</span>
                </button>
              </div>
            </form>

            {/* List of Existing Memories */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">All Uploaded Memories</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {memories.map((mem) => (
                  <div
                    key={mem.id}
                    className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={mem.media[0]?.url}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover bg-slate-800"
                      />
                      <div>
                        <div className="text-xs font-bold text-white">{mem.title}</div>
                        <div className="text-[10px] text-slate-400">
                          {mem.date} • {mem.locationName} ({mem.album})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditClick(mem)}
                        className="p-1.5 text-slate-400 hover:text-amber-400 transition"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteMemory(mem.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
        )}
      </div>
    </div>
  );
};
