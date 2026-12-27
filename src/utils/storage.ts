import type { MathQuestion, MistakeRecord, QuizAttempt } from '../types';

export type ThemeId = 'ivory' | 'chalkboard' | 'midnight' | 'daylight';

const STORAGE_KEYS = {
  mistakes: 'axiom_math_mistakes_v1',
  attempts: 'axiom_math_attempts_v1',
  customQuestions: 'axiom_math_custom_questions_v1',
  topicStats: 'axiom_math_topic_stats_v1',
  theme: 'axiom_math_theme_v1',
} as const;

export interface TopicStat {
  correct: number;
  total: number;
}

export type TopicStatsMap = Record<string, TopicStat>;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadMistakes(): Record<string, MistakeRecord> {
  return safeRead<Record<string, MistakeRecord>>(STORAGE_KEYS.mistakes, {});
}

export function saveMistakes(mistakes: Record<string, MistakeRecord>): void {
  safeWrite(STORAGE_KEYS.mistakes, mistakes);
}

export function loadAttempts(): QuizAttempt[] {
  return safeRead<QuizAttempt[]>(STORAGE_KEYS.attempts, []);
}

export function saveAttempts(attempts: QuizAttempt[]): void {
  safeWrite(STORAGE_KEYS.attempts, attempts.slice(0, 40));
}

export function loadCustomQuestions(): MathQuestion[] {
  return safeRead<MathQuestion[]>(STORAGE_KEYS.customQuestions, []);
}

export function saveCustomQuestions(questions: MathQuestion[]): void {
  safeWrite(STORAGE_KEYS.customQuestions, questions);
}

export function loadTopicStats(): TopicStatsMap {
  return safeRead<TopicStatsMap>(STORAGE_KEYS.topicStats, {});
}

export function saveTopicStats(stats: TopicStatsMap): void {
  safeWrite(STORAGE_KEYS.topicStats, stats);
}

export function clearAllProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.mistakes);
    window.localStorage.removeItem(STORAGE_KEYS.attempts);
    window.localStorage.removeItem(STORAGE_KEYS.topicStats);
  } catch {
    // Ignore storage errors
  }
}

const VALID_THEMES: ThemeId[] = ['ivory', 'chalkboard', 'midnight', 'daylight'];

export function loadTheme(): ThemeId {
  const saved = safeRead<string>(STORAGE_KEYS.theme, 'ivory');
  return VALID_THEMES.includes(saved as ThemeId) ? (saved as ThemeId) : 'ivory';
}

export function saveTheme(theme: ThemeId): void {
  safeWrite(STORAGE_KEYS.theme, theme);
}

