export type Suit = 's' | 'h' | 'd' | 'c';

export type Rank =
  | 'A'
  | 'K'
  | 'Q'
  | 'J'
  | 'T'
  | '9'
  | '8'
  | '7'
  | '6'
  | '5'
  | '4'
  | '3'
  | '2';

export interface Card {
  rank: Rank;
  suit: Suit;
}

export type PositionName =
  | '1.º'
  | '2.º'
  | '3.º'
  | '4.º'
  | '5.º'
  | '6.º'
  | 'Penúltimo'
  | 'Súper-BTN';

export type GridCategory = 'early' | 'mid' | 'late';

export type StackProfile = 'short' | 'deep' | 'mixed';

export type HandTier = 'strong' | 'standard' | 'optional' | 'fold';

export type RivalArchetype = 'Calling Station' | 'Nit' | 'Maníaco' | 'TAG' | 'Casual';

export type SkillCategory =
  | 'rfi_early'
  | 'rfi_mid'
  | 'rfi_late'
  | 'preflop_response'
  | 'positions'
  | 'stacks_asymmetric'
  | 'math_outs'
  | 'math_pot_odds'
  | 'postflop_multiway'
  | 'postflop_draws'
  | 'postflop_value'
  | 'postflop_archetypes';

export type AppTab =
  | 'preflop'
  | 'math'
  | 'postflop'
  | 'ranges'
  | 'quiz'
  | 'reference'
  | 'stats';

export interface CategoryStat {
  attempts: number;
  correct: number;
}

export interface UserSettings {
  fourColorDeck: boolean;
  timerEnabled: boolean;
  deepStackMode: boolean;
  dailyGoal: number;
}

export interface RecentActivityItem {
  id: string;
  timestamp: number;
  category: SkillCategory;
  label: string;
  correct: boolean;
}

export interface ProgressState {
  todayDate: string;
  todayCount: number;
  streak: number;
  bestStreak: number;
  totalAttempts: number;
  totalCorrect: number;
  bestExamScore: number | null;
  lastExamScore: number | null;
  masteredExamIds: string[];
  failedExamIds: string[];
  categories: Record<SkillCategory, CategoryStat>;
  recentActivity: RecentActivityItem[];
  settings: UserSettings;
}

export interface TableSeat {
  position: PositionName;
  grid: GridCategory | null;
  isHero?: boolean;
  isButton?: boolean;
  status?: 'fold' | 'limp' | 'raise' | 'call' | 'active' | 'waiting';
  betSoles?: number;
  stackSoles?: number;
  archetype?: RivalArchetype;
  label?: string;
}
