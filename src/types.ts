export type LocationType =
  | 'home'
  | 'cherry_tree'
  | 'school'
  | 'camp'
  | 'beach'
  | 'mountain'
  | 'coffee_shop'
  | 'birthday'
  | 'night_sky';

export interface LocationConfig {
  id: LocationType;
  name: string;
  subtitle: string;
  iconName: string;
  position: [number, number, number]; // [x, y, z] in 3D world
  color: string;
  description: string;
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

export type TimeOfDay = 'day' | 'sunset' | 'night';

export type QualityLevel = 'auto' | 'high' | 'medium' | 'low';

export interface EnvironmentSettings {
  timeOfDay: TimeOfDay;
  isRaining: boolean;
  soundEnabled: boolean;
  musicVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  timeSpeed: number; // cycle speed if auto
  isAutoTime: boolean;
  quality: QualityLevel;
}

export type ViewMode = '3d' | 'timeline' | 'map' | 'albums';
