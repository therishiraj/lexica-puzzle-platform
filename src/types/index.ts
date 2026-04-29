export type LetterState = 'idle' | 'active' | 'correct' | 'present' | 'absent';

export interface Tile {
  letter: string;
  state: LetterState;
}

export interface PuzzleResult {
  date: string;         // YYYY-MM-DD
  won: boolean;
  attempts: number;
  guesses: string[];
  timeMs: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface DailyActivity {
  date: string;         // YYYY-MM-DD
  played: boolean;
  won: boolean;
  attempts: number;
}

export interface Stats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  distribution: Record<number, number>; // attempts -> count
}

export type GamePhase = 'playing' | 'won' | 'lost';
