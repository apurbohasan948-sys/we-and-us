export type LocationType =
  | 'river_bazaar_village'   // Padma Riverbank & Fishing Bazaar
  | 'shonali_paddy_village'  // Shonali Dhan & Mustard Plains
  | 'srimangal_tea_village'; // Srimangal Hill & Bamboo Thickets

export interface LocationConfig {
  id: LocationType;
  name: string;
  subtitle: string;
  iconName: string;
  position: [number, number, number]; // [x, y, z] in 3D world
  color: string;
  description: string;
  villageZone: string;
}

export interface MemoryMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption?: string;
  aspectRatio?: number;
}

export interface Memory {
  id: string;
  locationId: LocationType;
  title: string;
  date: string; // YYYY-MM-DD format or readable
  locationName: string;
  album: string;
  story: string;
  media: MemoryMedia[];
  tags: string[];
  isFavorite?: boolean;
  createdAt: number;
  updatedAt: number;
}

export type TimeOfDay = 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'evening' | 'night';

export type WeatherType = 'sunny' | 'cloudy' | 'rain' | 'fog';

export type SeasonType = 'spring' | 'summer' | 'monsoon' | 'autumn' | 'late_autumn' | 'winter';

export type QualityLevel = 'auto' | 'high' | 'medium' | 'low';

export interface EnvironmentSettings {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  season: SeasonType;
  isRaining: boolean;
  soundEnabled: boolean;
  musicVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  quality: QualityLevel;
  timeSpeed?: number;
  isAutoTime?: boolean;
}

export type ViewMode = '3d' | 'timeline' | 'map' | 'albums';

export interface BenchConfig {
  id: string;
  name: string;
  trailId?: string;
  position: [number, number, number];
  rotation: number; // Y angle in rad
  cinematicViewTarget?: [number, number, number];
}

export interface TrailConfig {
  id: string;
  name: string;
  bengaliName: string;
  description: string;
  color: string;
  pathPoints: [number, number, number][];
  locationId: LocationType;
}

export interface DiscoveryPoint {
  id: string;
  name: string;
  bengaliName: string;
  category: 'trail' | 'hidden_viewpoint' | 'secret_memory' | 'village_landmark';
  position: [number, number, number];
  radius: number;
  description: string;
  rewardStory?: string;
  rewardMemoryId?: string;
}

