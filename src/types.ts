export type ExamLevel = 'IGCSE' | 'A-Level';

export type Difficulty = 'Foundation' | 'Standard' | 'Challenge';

export interface SolutionStep {
  mark?: 'M1' | 'A1' | 'B1' | 'M1 A1';
  text: string;
  math?: string;
}

export interface MathQuestion {
  id: string;
  level: ExamLevel;
  syllabusCode: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  distractorNotes: [string, string, string, string];
  steps: SolutionStep[];
  keyFormula: string;
  teacherTip: string;
  isCustom?: boolean;
}

export interface MistakeRecord {
  questionId: string;
  wrongCount: number;
  lastPickedIndex: number;
  lastMissedAt: string;
  mastered: boolean;
}

export interface QuizAttempt {
  id: string;
  date: string;
  levelFilter: ExamLevel | 'All';
  topicFilter: string;
  score: number;
  total: number;
  durationSec: number;
}

export interface FormulaCard {
  id: string;
  level: ExamLevel;
  category: string;
  title: string;
  latex: string;
  note: string;
}
