import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { IGCSE_QUESTIONS } from './data/igcseQuestions';
import { ALEVEL_QUESTIONS } from './data/alevelQuestions';
import type { Difficulty, ExamLevel, MathQuestion, MistakeRecord, QuizAttempt } from './types';
import { MathText } from './components/MathText';
import { SolutionPanel } from './components/SolutionPanel';
import { FormulaDrawer } from './components/FormulaDrawer';
import { CustomQuestionModal } from './components/CustomQuestionModal';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { GeometryDiagram, hasGeometryDiagram } from './components/GeometryDiagram';
import {
  clearAllProgress,
  loadAttempts,
  loadCustomQuestions,
  loadMistakes,
  loadTheme,
  loadTopicStats,
  saveAttempts,
  saveCustomQuestions,
  saveMistakes,
  saveTheme,
  saveTopicStats,
  type ThemeId,
  type TopicStatsMap,
} from './utils/storage';

type TabView = 'practice' | 'mistakes' | 'readiness';
type QuizPhase = 'setup' | 'active' | 'summary';

interface SessionAnswer {
  question: MathQuestion;
  pickedIndex: number;
  isCorrect: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function App() {
  const [customQuestions, setCustomQuestions] = useState<MathQuestion[]>(() => loadCustomQuestions());
  const [mistakes, setMistakes] = useState<Record<string, MistakeRecord>>(() => loadMistakes());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadAttempts());
  const [topicStats, setTopicStats] = useState<TopicStatsMap>(() => loadTopicStats());
  const [theme, setTheme] = useState<ThemeId>(() => loadTheme());

  const allQuestions = useMemo(
    () => [...IGCSE_QUESTIONS, ...ALEVEL_QUESTIONS, ...customQuestions],
    [customQuestions]
  );

  // Navigation & drawers
  const [tab, setTab] = useState<TabView>('practice');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  // Practice setup filters
  const [levelFilter, setLevelFilter] = useState<ExamLevel | 'All'>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timedMode, setTimedMode] = useState<boolean>(false);

  // Active quiz state
  const [quizPhase, setQuizPhase] = useState<QuizPhase>('setup');
  const [sessionQuestions, setSessionQuestions] = useState<MathQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [showCorrectSolution, setShowCorrectSolution] = useState(false);
  const [sessionAnswers, setSessionAnswers] = useState<SessionAnswer[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionLabel, setSessionLabel] = useState<{ level: ExamLevel | 'All'; topic: string }>({
    level: 'All',
    topic: 'All',
  });

  // Mistake Bank UI state
  const [mistakeTab, setMistakeTab] = useState<'active' | 'mastered'>('active');
  const [expandedMistakeId, setExpandedMistakeId] = useState<string | null>(null);
  const [expandedSummaryId, setExpandedSummaryId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Persist changes
  useEffect(() => saveMistakes(mistakes), [mistakes]);
  useEffect(() => saveAttempts(attempts), [attempts]);
  useEffect(() => saveCustomQuestions(customQuestions), [customQuestions]);
  useEffect(() => saveTopicStats(topicStats), [topicStats]);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Timer tick during active quiz
  useEffect(() => {
    if (quizPhase !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizPhase]);

  const availableTopics = useMemo(() => {
    const scoped =
      levelFilter === 'All'
        ? allQuestions
        : allQuestions.filter((q) => q.level === levelFilter);
    return Array.from(new Set(scoped.map((q) => q.topic)));
  }, [allQuestions, levelFilter]);

  const filteredPool = useMemo(() => {
    return allQuestions.filter((q) => {
      if (levelFilter !== 'All' && q.level !== levelFilter) return false;
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [allQuestions, levelFilter, topicFilter, difficultyFilter]);

  const activeMistakeList = useMemo(() => {
    return Object.values(mistakes)
      .filter((m) => !m.mastered)
      .sort((a, b) => b.lastMissedAt.localeCompare(a.lastMissedAt));
  }, [mistakes]);

  const masteredMistakeList = useMemo(() => {
    return Object.values(mistakes)
      .filter((m) => m.mastered)
      .sort((a, b) => b.lastMissedAt.localeCompare(a.lastMissedAt));
  }, [mistakes]);

  const questionById = useMemo(() => {
    const map = new Map<string, MathQuestion>();
    for (const q of allQuestions) map.set(q.id, q);
    return map;
  }, [allQuestions]);

  const startSession = useCallback(
    (pool: MathQuestion[], label: { level: ExamLevel | 'All'; topic: string }, limit?: number) => {
      if (pool.length === 0) return;
      const shuffled = shuffleArray(pool);
      const selected = limit ? shuffled.slice(0, Math.min(limit, shuffled.length)) : shuffled;
      setSessionQuestions(selected);
      setCurrentIndex(0);
      setPickedIndex(null);
      setShowCorrectSolution(false);
      setSessionAnswers([]);
      setStreak(0);
      setBestStreak(0);
      setElapsedSec(0);
      setSessionLabel(label);
      setExpandedSummaryId(null);
      setTab('practice');
      setQuizPhase('active');
    },
    []
  );

  const handleStartFilteredQuiz = () => {
    const limit = questionCount === 0 ? undefined : questionCount;
    startSession(filteredPool, { level: levelFilter, topic: topicFilter }, limit);
  };

  const handleDrillMistakes = () => {
    const qs = activeMistakeList
      .map((m) => questionById.get(m.questionId))
      .filter((q): q is MathQuestion => Boolean(q));
    if (qs.length === 0) return;
    startSession(qs, { level: 'All', topic: 'Mistake Bank Drill' });
  };

  const handleDrillTopic = (lvl: ExamLevel, topic: string) => {
    const qs = allQuestions.filter((q) => q.level === lvl && q.topic === topic);
    startSession(qs, { level: lvl, topic });
  };

  const currentQuestion = sessionQuestions[currentIndex] ?? null;

  const handlePickOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || pickedIndex !== null) return;
      setPickedIndex(optionIndex);
      setShowCorrectSolution(false);

      const isCorrect = optionIndex === currentQuestion.correctIndex;
      setSessionAnswers((prev) => [
        ...prev,
        { question: currentQuestion, pickedIndex: optionIndex, isCorrect },
      ]);

      // Update topic readiness stats
      const statKey = `${currentQuestion.level}::${currentQuestion.topic}`;
      setTopicStats((prev) => {
        const cur = prev[statKey] ?? { correct: 0, total: 0 };
        return {
          ...prev,
          [statKey]: {
            correct: cur.correct + (isCorrect ? 1 : 0),
            total: cur.total + 1,
          },
        };
      });

      if (isCorrect) {
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
        // If this question was previously in the mistake bank, mark it mastered!
        setMistakes((prev) => {
          const existing = prev[currentQuestion.id];
          if (!existing || existing.mastered) return prev;
          return {
            ...prev,
            [currentQuestion.id]: { ...existing, mastered: true },
          };
        });
      } else {
        setStreak(0);
        // Automatically save wrong pick into Mistake Bank
        setMistakes((prev) => {
          const existing = prev[currentQuestion.id];
          return {
            ...prev,
            [currentQuestion.id]: {
              questionId: currentQuestion.id,
              wrongCount: (existing?.wrongCount ?? 0) + 1,
              lastPickedIndex: optionIndex,
              lastMissedAt: new Date().toISOString(),
              mastered: false,
            },
          };
        });
      }
    },
    [currentQuestion, pickedIndex]
  );

  const handleNextQuestion = useCallback(() => {
    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setPickedIndex(null);
      setShowCorrectSolution(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const score = sessionAnswers.filter((a) => a.isCorrect).length;
      const attempt: QuizAttempt = {
        id: `att-${Date.now()}`,
        date: new Date().toISOString(),
        levelFilter: sessionLabel.level,
        topicFilter: sessionLabel.topic,
        score,
        total: sessionQuestions.length,
        durationSec: elapsedSec,
      };
      setAttempts((prev) => [attempt, ...prev]);
      setQuizPhase('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, sessionQuestions.length, sessionAnswers, sessionLabel, elapsedSec]);

  // Keyboard shortcuts during active quiz + global Formula Sheet shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (customModalOpen) return;

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFormulaOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape' && formulaOpen) {
        setFormulaOpen(false);
        return;
      }

      if (tab !== 'practice' || quizPhase !== 'active') return;

      if (pickedIndex === null) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
          A: 0,
          B: 1,
          C: 2,
          D: 3,
        };
        if (e.key in keyMap) {
          e.preventDefault();
          handlePickOption(keyMap[e.key]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, quizPhase, pickedIndex, formulaOpen, customModalOpen, handlePickOption, handleNextQuestion]);

  const handleSaveCustomQuestion = (q: MathQuestion) => {
    setCustomQuestions((prev) => [q, ...prev]);
  };

  const handleToggleMastered = (questionId: string) => {
    setMistakes((prev) => {
      const rec = prev[questionId];
      if (!rec) return prev;
      return {
        ...prev,
        [questionId]: { ...rec, mastered: !rec.mastered },
      };
    });
  };

  const handleRemoveMistake = (questionId: string) => {
    setMistakes((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleResetProgress = () => {
    clearAllProgress();
    setMistakes({});
    setAttempts([]);
    setTopicStats({});
    setConfirmReset(false);
  };

  const igcseTopics = useMemo(
    () => Array.from(new Set(allQuestions.filter((q) => q.level === 'IGCSE').map((q) => q.topic))),
    [allQuestions]
  );
  const alevelTopics = useMemo(
    () => Array.from(new Set(allQuestions.filter((q) => q.level === 'A-Level').map((q) => q.topic))),
    [allQuestions]
  );

  const sessionScore = sessionAnswers.filter((a) => a.isCorrect).length;
  const missedInSession = sessionAnswers.filter((a) => !a.isCorrect);

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="nav-inner">
          <button
            type="button"
            className="brand"
            onClick={() => {
              setTab('practice');
              setQuizPhase('setup');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              ∑
            </span>
            <span className="brand-text">
              <strong>Axiom Prep</strong>
              <small>IGCSE &amp; A-Level Maths</small>
            </span>
          </button>

          <nav className="nav-tabs" aria-label="Primary navigation">
            <button
              type="button"
              id="nav-practice"
              className={`nav-tab ${tab === 'practice' ? 'active' : ''}`}
              onClick={() => setTab('practice')}
            >
              Practice
            </button>
            <button
              type="button"
              id="nav-mistakes"
              className={`nav-tab ${tab === 'mistakes' ? 'active' : ''}`}
              onClick={() => setTab('mistakes')}
            >
              Mistake Bank
              {activeMistakeList.length > 0 && (
                <span className="nav-badge">{activeMistakeList.length}</span>
              )}
            </button>
            <button
              type="button"
              id="nav-readiness"
              className={`nav-tab ${tab === 'readiness' ? 'active' : ''}`}
              onClick={() => setTab('readiness')}
            >
              Readiness
            </button>
          </nav>

          <div className="nav-actions">
            <ThemeSwitcher theme={theme} onChange={setTheme} />
            <button
              type="button"
              id="btn-formulas"
              className="btn-ghost"
              onClick={() => setFormulaOpen(true)}
              title="Open Formula Refresher Sheet (F)"
            >
              <BookOpen size={16} />
              <span>Formulas</span>
            </button>
            <button
              type="button"
              id="btn-add-question"
              className="btn-outline"
              onClick={() => setCustomModalOpen(true)}
            >
              <Plus size={16} />
              <span>Add Question</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* ==================== PRACTICE TAB ==================== */}
        {tab === 'practice' && quizPhase === 'setup' && (
          <div className="setup-view">
            <header className="hero-header">
              <h1>Sharpen your IGCSE &amp; A-Level Mathematics</h1>
              <p className="hero-subtitle">
                Pick a syllabus and topic to drill. Whenever you pick a wrong option, the exact pitfall
                and full step-by-step mark-scheme worked solution open automatically.
              </p>
            </header>

            <section className="paper-card setup-card" aria-label="Quiz configuration">
              <div className="setup-section">
                <label className="section-label">1. Examination Level</label>
                <div className="level-selector">
                  {(['All', 'IGCSE', 'A-Level'] as const).map((lvl) => {
                    const count =
                      lvl === 'All'
                        ? allQuestions.length
                        : allQuestions.filter((q) => q.level === lvl).length;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        className={`level-choice ${levelFilter === lvl ? 'active' : ''}`}
                        onClick={() => {
                          setLevelFilter(lvl);
                          setTopicFilter('All');
                        }}
                      >
                        <span className="level-choice-title">
                          {lvl === 'All'
                            ? 'All Mathematics'
                            : lvl === 'IGCSE'
                              ? 'IGCSE (0580)'
                              : 'A-Level (9709)'}
                        </span>
                        <span className="level-choice-count">{count} questions</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="setup-section">
                <label className="section-label">2. Topic Focus</label>
                <div className="topic-chips">
                  <button
                    type="button"
                    className={`chip ${topicFilter === 'All' ? 'active' : ''}`}
                    onClick={() => setTopicFilter('All')}
                  >
                    All Topics
                  </button>
                  {availableTopics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      className={`chip ${topicFilter === topic ? 'active' : ''}`}
                      onClick={() => setTopicFilter(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="setup-options-row">
                <div className="setup-inline-group">
                  <label className="section-label" htmlFor="difficulty-select">
                    Difficulty
                  </label>
                  <select
                    id="difficulty-select"
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'All')}
                  >
                    <option value="All">All Difficulties</option>
                    <option value="Foundation">Foundation</option>
                    <option value="Standard">Standard</option>
                    <option value="Challenge">Challenge</option>
                  </select>
                </div>

                <div className="setup-inline-group">
                  <label className="section-label" htmlFor="length-select">
                    Session Length
                  </label>
                  <select
                    id="length-select"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                  >
                    <option value={5}>5 questions (Quick Warm-up)</option>
                    <option value={10}>10 questions (Standard Drill)</option>
                    <option value={15}>15 questions (Full Paper Set)</option>
                    <option value={20}>20 questions (Endurance Set)</option>
                    <option value={0}>All matching ({filteredPool.length})</option>
                  </select>
                </div>

                <div className="setup-inline-group">
                  <span className="section-label">Pacing</span>
                  <label className="toggle-pill">
                    <input
                      type="checkbox"
                      checked={timedMode}
                      onChange={(e) => setTimedMode(e.target.checked)}
                    />
                    <span>Show Exam Timer</span>
                  </label>
                </div>
              </div>

              <div className="setup-cta-bar">
                <button
                  type="button"
                  id="btn-start-quiz"
                  className="btn-primary btn-lg"
                  disabled={filteredPool.length === 0}
                  onClick={handleStartFilteredQuiz}
                >
                  <Play size={18} />
                  <span>
                    {filteredPool.length === 0
                      ? 'No matching questions'
                      : `Start Practice (${
                          questionCount === 0
                            ? filteredPool.length
                            : Math.min(questionCount, filteredPool.length)
                        } Questions)`}
                  </span>
                </button>

                {activeMistakeList.length > 0 && (
                  <button
                    type="button"
                    id="btn-drill-mistakes-hero"
                    className="btn-warm btn-lg"
                    onClick={handleDrillMistakes}
                  >
                    <AlertTriangle size={17} />
                    <span>Drill {activeMistakeList.length} Saved Mistake{activeMistakeList.length === 1 ? '' : 's'}</span>
                  </button>
                )}
              </div>
            </section>

            <section className="overview-strip" aria-label="Quick summary">
              <div className="stat-tile">
                <span className="stat-label">Question Bank</span>
                <strong className="stat-value">{allQuestions.length}</strong>
                <span className="stat-sub">
                  {IGCSE_QUESTIONS.length} IGCSE · {ALEVEL_QUESTIONS.length} A-Level
                  {customQuestions.length > 0 ? ` · ${customQuestions.length} Custom` : ''}
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">Active Mistakes</span>
                <strong className="stat-value">{activeMistakeList.length}</strong>
                <span className="stat-sub">
                  {masteredMistakeList.length} previously missed now mastered
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">Completed Drills</span>
                <strong className="stat-value">{attempts.length}</strong>
                <span className="stat-sub">
                  {attempts.length > 0
                    ? `Latest: ${attempts[0].score}/${attempts[0].total} (${Math.round(
                        (attempts[0].score / attempts[0].total) * 100
                      )}%)`
                    : 'No sessions logged yet'}
                </span>
              </div>
            </section>
          </div>
        )}

        {tab === 'practice' && quizPhase === 'active' && currentQuestion && (
          <div className="quiz-view">
            <div className="quiz-topbar">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => setQuizPhase('setup')}
              >
                <X size={16} />
                <span>Exit Drill</span>
              </button>

              <div className="quiz-progress-meta">
                <span className="mono-stat">
                  Q{currentIndex + 1} / {sessionQuestions.length}
                </span>
                {streak > 0 && (
                  <span className="streak-pill" title="Current correct streak">
                    <Flame size={14} />
                    {streak}
                  </span>
                )}
                {timedMode && (
                  <span className="mono-stat timer-pill">
                    <Clock size={14} />
                    {formatDuration(elapsedSec)}
                  </span>
                )}
              </div>
            </div>

            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{
                  width: `${((currentIndex + (pickedIndex !== null ? 1 : 0)) / sessionQuestions.length) * 100}%`,
                }}
              />
            </div>

            <article className="paper-card question-card">
              <div className="question-meta">
                <span
                  className={`level-tag ${currentQuestion.level === 'IGCSE' ? 'igcse' : 'alevel'}`}
                >
                  {currentQuestion.syllabusCode}
                </span>
                <span className="meta-dot" aria-hidden="true">
                  ·
                </span>
                <span className="topic-label">{currentQuestion.topic}</span>
                <span className={`diff-tag diff-${currentQuestion.difficulty.toLowerCase()}`}>
                  {currentQuestion.difficulty}
                </span>
              </div>

              <h1 className="question-prompt">
                <MathText text={currentQuestion.prompt} />
              </h1>

              {hasGeometryDiagram(currentQuestion.id) && (
                <GeometryDiagram questionId={currentQuestion.id} mode="problem" />
              )}

              <div className="options-grid" role="radiogroup" aria-label="Answer choices">
                {currentQuestion.options.map((opt, idx) => {
                  const isAnswered = pickedIndex !== null;
                  const isPicked = pickedIndex === idx;
                  const isCorrectOpt = idx === currentQuestion.correctIndex;

                  let stateClass = '';
                  if (isAnswered) {
                    if (isCorrectOpt) stateClass = 'option-correct';
                    else if (isPicked) stateClass = 'option-wrong';
                    else stateClass = 'option-dim';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      id={`option-${LETTERS[idx]}`}
                      disabled={isAnswered}
                      className={`option-btn ${stateClass}`}
                      onClick={() => handlePickOption(idx)}
                    >
                      <span className="option-letter">{LETTERS[idx]}</span>
                      <span className="option-body">
                        <MathText text={opt} />
                      </span>
                      {isAnswered && isCorrectOpt && (
                        <span className="option-status-icon correct" aria-label="Correct answer">
                          <Check size={18} />
                        </span>
                      )}
                      {isAnswered && isPicked && !isCorrectOpt && (
                        <span className="option-status-icon wrong" aria-label="Wrong answer">
                          <X size={18} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right-answer quick banner + optional full solution toggle */}
              {pickedIndex !== null && pickedIndex === currentQuestion.correctIndex && (
                <div className="correct-feedback-bar">
                  <div className="correct-feedback-main">
                    <CheckCircle2 size={20} className="status-icon-correct" />
                    <div>
                      <strong>Correct!</strong>{' '}
                      <MathText text={currentQuestion.distractorNotes[pickedIndex]} />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost btn-sm"
                    onClick={() => setShowCorrectSolution((v) => !v)}
                  >
                    {showCorrectSolution ? (
                      <>
                        <span>Hide Solution</span>
                        <ChevronUp size={15} />
                      </>
                    ) : (
                      <>
                        <span>View Worked Solution</span>
                        <ChevronDown size={15} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Automatic worked solution when wrong, OR toggled when right */}
              {pickedIndex !== null &&
                (pickedIndex !== currentQuestion.correctIndex || showCorrectSolution) && (
                  <SolutionPanel
                    question={currentQuestion}
                    pickedIndex={pickedIndex}
                    wasWrong={pickedIndex !== currentQuestion.correctIndex}
                    savedToMistakes={pickedIndex !== currentQuestion.correctIndex}
                  />
                )}

              <div className="question-footer">
                <span className="kbd-hint">
                  Keys <strong>A–D</strong> or <strong>1–4</strong> to answer ·{' '}
                  <strong>Enter</strong> next · <strong>F</strong> formulas
                </span>

                {pickedIndex !== null && (
                  <button
                    type="button"
                    id="btn-next-question"
                    className="btn-primary"
                    onClick={handleNextQuestion}
                  >
                    <span>
                      {currentIndex + 1 < sessionQuestions.length
                        ? 'Next Question'
                        : 'Finish & Review'}
                    </span>
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </article>
          </div>
        )}

        {tab === 'practice' && quizPhase === 'summary' && (
          <div className="summary-view">
            <section className="paper-card summary-hero">
              <div className="summary-badge">
                <Award size={28} />
              </div>
              <h1>Session Complete</h1>
              <p className="hero-subtitle">
                {sessionLabel.level} · {sessionLabel.topic}
              </p>

              <div className="summary-metrics">
                <div className="summary-metric">
                  <span className="stat-label">Score</span>
                  <strong className="metric-big">
                    {sessionScore} / {sessionQuestions.length}
                  </strong>
                  <span className="stat-sub">
                    {Math.round((sessionScore / Math.max(1, sessionQuestions.length)) * 100)}%
                    accuracy
                  </span>
                </div>
                <div className="summary-metric">
                  <span className="stat-label">Best Streak</span>
                  <strong className="metric-big">{bestStreak}</strong>
                  <span className="stat-sub">in a row</span>
                </div>
                <div className="summary-metric">
                  <span className="stat-label">Time Spent</span>
                  <strong className="metric-big">{formatDuration(elapsedSec)}</strong>
                  <span className="stat-sub">
                    ~{Math.round(elapsedSec / Math.max(1, sessionQuestions.length))}s / question
                  </span>
                </div>
              </div>

              <div className="summary-actions">
                {missedInSession.length > 0 && (
                  <button
                    type="button"
                    className="btn-warm"
                    onClick={() =>
                      startSession(
                        missedInSession.map((m) => m.question),
                        { level: sessionLabel.level, topic: 'Retry Missed Questions' }
                      )
                    }
                  >
                    <RotateCcw size={16} />
                    <span>Retry {missedInSession.length} Missed Question{missedInSession.length === 1 ? '' : 's'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setQuizPhase('setup')}
                >
                  <span>Start Another Drill</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setQuizPhase('setup');
                    setTab('mistakes');
                  }}
                >
                  <span>Open Mistake Bank</span>
                </button>
              </div>
            </section>

            {missedInSession.length > 0 && (
              <section className="missed-review-section">
                <h2>Missed Questions &amp; Worked Solutions ({missedInSession.length})</h2>
                <div className="mistake-list">
                  {missedInSession.map(({ question, pickedIndex: picked }) => {
                    const isOpen = expandedSummaryId === question.id;
                    return (
                      <article key={question.id} className="paper-card mistake-card">
                        <button
                          type="button"
                          className="mistake-card-toggle"
                          onClick={() => setExpandedSummaryId(isOpen ? null : question.id)}
                        >
                          <div className="mistake-card-head">
                            <span
                              className={`level-tag ${question.level === 'IGCSE' ? 'igcse' : 'alevel'}`}
                            >
                              {question.level}
                            </span>
                            <span className="topic-label">{question.topic}</span>
                            <span className="picked-pill">
                              Picked {LETTERS[picked]} · Correct {LETTERS[question.correctIndex]}
                            </span>
                          </div>
                          <div className="mistake-card-prompt">
                            <MathText text={question.prompt} />
                          </div>
                          <span className="expand-hint">
                            {isOpen ? 'Hide worked solution' : 'Review worked solution'}
                            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="mistake-card-solution">
                            <SolutionPanel
                              question={question}
                              pickedIndex={picked}
                              wasWrong
                              savedToMistakes
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ==================== MISTAKE BANK TAB ==================== */}
        {tab === 'mistakes' && (
          <div className="bank-view">
            <header className="view-header">
              <div>
                <h1>Mistake Bank</h1>
                <p className="hero-subtitle">
                  Every question you miss is automatically logged here with its full mark-scheme
                  solution. Answer it right in a drill to graduate it to Mastered.
                </p>
              </div>
              {activeMistakeList.length > 0 && (
                <button type="button" className="btn-warm" onClick={handleDrillMistakes}>
                  <Play size={16} />
                  <span>Drill {activeMistakeList.length} Active Mistake{activeMistakeList.length === 1 ? '' : 's'}</span>
                </button>
              )}
            </header>

            <div className="segmented-control bank-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mistakeTab === 'active'}
                className={`seg-btn ${mistakeTab === 'active' ? 'active' : ''}`}
                onClick={() => setMistakeTab('active')}
              >
                Active to Review ({activeMistakeList.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mistakeTab === 'mastered'}
                className={`seg-btn ${mistakeTab === 'mastered' ? 'active' : ''}`}
                onClick={() => setMistakeTab('mastered')}
              >
                Mastered ({masteredMistakeList.length})
              </button>
            </div>

            {(() => {
              const list = mistakeTab === 'active' ? activeMistakeList : masteredMistakeList;
              if (list.length === 0) {
                return (
                  <div className="paper-card empty-state">
                    <CheckCircle2 size={32} className="accent-icon" />
                    <h3>
                      {mistakeTab === 'active'
                        ? 'No active mistakes right now'
                        : 'No mastered mistakes yet'}
                    </h3>
                    <p>
                      {mistakeTab === 'active'
                        ? 'Take a practice quiz — any question you miss will automatically appear here with its worked solution.'
                        : 'Once you revisit and answer an active mistake correctly, it moves here.'}
                    </p>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        setTab('practice');
                        setQuizPhase('setup');
                      }}
                    >
                      Go to Practice
                    </button>
                  </div>
                );
              }

              return (
                <div className="mistake-list">
                  {list.map((rec) => {
                    const q = questionById.get(rec.questionId);
                    if (!q) return null;
                    const isOpen = expandedMistakeId === q.id;
                    return (
                      <article key={q.id} className="paper-card mistake-card">
                        <div className="mistake-row-top">
                          <div className="mistake-card-head">
                            <span
                              className={`level-tag ${q.level === 'IGCSE' ? 'igcse' : 'alevel'}`}
                            >
                              {q.syllabusCode}
                            </span>
                            <span className="topic-label">{q.topic}</span>
                            <span className="picked-pill">
                              Missed {rec.wrongCount}× · Last pick {LETTERS[rec.lastPickedIndex]}
                            </span>
                          </div>
                          <div className="mistake-row-actions">
                            <button
                              type="button"
                              className="btn-ghost btn-sm"
                              onClick={() => handleToggleMastered(q.id)}
                            >
                              <Check size={15} />
                              <span>{rec.mastered ? 'Move to Active' : 'Mark Mastered'}</span>
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label="Remove from mistake bank"
                              onClick={() => handleRemoveMistake(q.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="mistake-card-toggle"
                          onClick={() => setExpandedMistakeId(isOpen ? null : q.id)}
                        >
                          <div className="mistake-card-prompt">
                            <MathText text={q.prompt} />
                          </div>
                          <span className="expand-hint">
                            {isOpen ? 'Hide worked solution' : 'Inspect worked solution'}
                            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="mistake-card-solution">
                            <SolutionPanel
                              question={q}
                              pickedIndex={rec.lastPickedIndex}
                              wasWrong={!rec.mastered}
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* ==================== READINESS TAB ==================== */}
        {tab === 'readiness' && (
          <div className="readiness-view">
            <header className="view-header">
              <div>
                <h1>Topic Readiness</h1>
                <p className="hero-subtitle">
                  Spot rusty areas across IGCSE (0580) and A-Level (9709) Mathematics and jump straight
                  into a focused drill.
                </p>
              </div>
              {(attempts.length > 0 || Object.keys(topicStats).length > 0) && (
                <div>
                  {!confirmReset ? (
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => setConfirmReset(true)}
                    >
                      <RotateCcw size={15} />
                      <span>Reset Progress</span>
                    </button>
                  ) : (
                    <div className="confirm-inline">
                      <span>Clear stats &amp; mistakes?</span>
                      <button type="button" className="btn-danger btn-sm" onClick={handleResetProgress}>
                        Yes, clear
                      </button>
                      <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={() => setConfirmReset(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </header>

            <div className="readiness-grid">
              {(
                [
                  { level: 'IGCSE' as ExamLevel, title: 'IGCSE Mathematics (0580)', topics: igcseTopics },
                  {
                    level: 'A-Level' as ExamLevel,
                    title: 'A-Level Mathematics (9709)',
                    topics: alevelTopics,
                  },
                ] as const
              ).map(({ level, title, topics }) => (
                <section key={level} className="paper-card readiness-panel">
                  <div className="readiness-panel-header">
                    <BarChart3 size={18} className="accent-icon" />
                    <h2>{title}</h2>
                  </div>
                  <div className="topic-bars">
                    {topics.map((topic) => {
                      const stat = topicStats[`${level}::${topic}`];
                      const pct = stat && stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;
                      const barClass =
                        pct === null
                          ? 'unattempted'
                          : pct >= 80
                            ? 'strong'
                            : pct >= 60
                              ? 'moderate'
                              : 'rusty';

                      return (
                        <div key={topic} className="topic-bar-row">
                          <div className="topic-bar-head">
                            <span className="topic-bar-name">{topic}</span>
                            <div className="topic-bar-right">
                              <span className={`pct-label ${barClass}`}>
                                {pct === null ? 'Not tried yet' : `${pct}% (${stat.correct}/${stat.total})`}
                              </span>
                              <button
                                type="button"
                                className="btn-link"
                                onClick={() => handleDrillTopic(level, topic)}
                              >
                                Drill
                              </button>
                            </div>
                          </div>
                          <div className="topic-meter">
                            <div
                              className={`topic-meter-fill ${barClass}`}
                              style={{ width: `${pct ?? 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            {attempts.length > 0 && (
              <section className="paper-card history-card">
                <h2>Recent Sessions</h2>
                <div className="history-table-wrap">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Level</th>
                        <th>Focus</th>
                        <th>Score</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.slice(0, 10).map((att) => (
                        <tr key={att.id}>
                          <td>{new Date(att.date).toLocaleDateString()}</td>
                          <td>{att.levelFilter}</td>
                          <td>{att.topicFilter}</td>
                          <td className="mono-stat">
                            {att.score}/{att.total} ({Math.round((att.score / att.total) * 100)}%)
                          </td>
                          <td className="mono-stat">{formatDuration(att.durationSec)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <FormulaDrawer
        open={formulaOpen}
        onClose={() => setFormulaOpen(false)}
        initialLevel={levelFilter}
      />

      <CustomQuestionModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onSave={handleSaveCustomQuestion}
      />
    </div>
  );
}
