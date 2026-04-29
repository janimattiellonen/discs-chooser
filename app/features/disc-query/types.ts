import type { DiscType } from '../../db/types';

export type PlasticTier = 'baseline' | 'premium' | 'special';
export type Stability = 'overstable' | 'stable' | 'understable';
export type UseCase =
  | 'beginner'
  | 'headwind'
  | 'tailwind'
  | 'putting'
  | 'distance'
  | 'control'
  | 'approach';

export type QueryIntent = 'recommend_discs' | 'describe_plastics' | 'describe_discs';

export interface DiscFilters {
  intent: QueryIntent;
  manufacturer: string | null;
  disc_names: string[] | null;
  speed_min: number | null;
  speed_max: number | null;
  glide_min: number | null;
  glide_max: number | null;
  turn_min: number | null;
  turn_max: number | null;
  fade_min: number | null;
  fade_max: number | null;
  category: DiscType | null;
  stability: Stability | null;
  plastic_tier: PlasticTier | null;
  plastic_line: string | null;
  use_case: UseCase | null;
  limit: number;
}

export interface DiscMatch {
  name: string;
  type: DiscType | null;
  speed: number | null;
  glide: number | null;
  turn: number | null;
  fade: number | null;
  manufacturer: string | null;
}

export interface PlasticMatch {
  name: string;
  manufacturer: string;
}

export interface AskResult {
  filters: DiscFilters;
  discs: DiscMatch[];
  plastics: PlasticMatch[];
  fallbackUsed: boolean;
  answer: string;
}
