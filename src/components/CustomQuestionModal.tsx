import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type { Difficulty, ExamLevel, MathQuestion } from '../types';
import { MathText } from './MathText';

interface CustomQuestionModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (question: MathQuestion) => void;
}

const TOPICS_BY_LEVEL: Record<ExamLevel, string[]> = {
  IGCSE: [
    'Algebra & Quadratics',
    'Geometry & Circle Theorems',
    'Trigonometry & Mensuration',
    'Functions & Graphs',
    'Probability & Statistics',
  ],
  'A-Level': [
    'Pure: Calculus',
    'Pure: Algebra, Logs & Series',
    'Pure: Trig & Coordinate Geometry',
    'Mechanics',
    'Probability & Statistics',
  ],
};

export function CustomQuestionModal({ open, onClose, onSave }: CustomQuestionModalProps) {
  const [level, setLevel] = useState<ExamLevel>('IGCSE');
  const [topic, setTopic] = useState<string>(TOPICS_BY_LEVEL.IGCSE[0]);
  const [difficulty, setDifficulty] = useState<Difficulty>('Standard');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState<0 | 1 | 2 | 3>(0);
  const [stepText, setStepText] = useState('');
  const [keyFormula, setKeyFormula] = useState('');
  const [teacherTip, setTeacherTip] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleLevelChange = (nextLevel: ExamLevel) => {
    setLevel(nextLevel);
    setTopic(TOPICS_BY_LEVEL[nextLevel][0]);
  };

  const handleOptionChange = (idx: number, value: string) => {
    setOptions((prev) => {
      const next = [...prev] as [string, string, string, string];
      next[idx] = value;
      return next;
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || options.some((o) => !o.trim()) || !stepText.trim()) {
      setError('Please enter the question prompt, all four options, and at least one solution step.');
      return;
    }

    const lines = stepText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const distractorNotes = options.map((_, i) =>
      i === correctIndex
        ? 'Correct! Nicely worked through.'
        : 'Review the worked solution steps below to spot where the working diverged.'
    ) as [string, string, string, string];

    const newQuestion: MathQuestion = {
      id: `custom-${Date.now()}`,
      level,
      syllabusCode: level === 'IGCSE' ? 'Custom IGCSE Question' : 'Custom A-Level Question',
      topic,
      difficulty,
      prompt: prompt.trim(),
      options: options.map((o) => o.trim()) as [string, string, string, string],
      correctIndex,
      distractorNotes,
      steps: lines.map((line, idx) => ({
        mark: idx === lines.length - 1 ? 'A1' : 'M1',
        text: line,
      })),
      keyFormula: keyFormula.trim() || '\\text{Check each algebraic manipulation step carefully.}',
      teacherTip: teacherTip.trim() || 'Added to your personal teacher bank.',
      isCustom: true,
    };

    onSave(newQuestion);
    setPrompt('');
    setOptions(['', '', '', '']);
    setCorrectIndex(0);
    setStepText('');
    setKeyFormula('');
    setTeacherTip('');
    setError('');
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Add Custom Question" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <Plus size={20} className="accent-icon" />
            <div>
              <h2>Add Custom Math Question</h2>
              <p className="muted-caption">Wrap LaTeX math in $...$ (e.g. $x^2 + 3x = 0$)</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form className="custom-form" onSubmit={handleSubmit}>
          <div className="form-row-3">
            <label className="field">
              <span>Level</span>
              <select value={level} onChange={(e) => handleLevelChange(e.target.value as ExamLevel)}>
                <option value="IGCSE">IGCSE</option>
                <option value="A-Level">A-Level</option>
              </select>
            </label>
            <label className="field">
              <span>Topic</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPICS_BY_LEVEL[level].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Difficulty</span>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
                <option value="Foundation">Foundation</option>
                <option value="Standard">Standard</option>
                <option value="Challenge">Challenge</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Question Prompt</span>
            <textarea
              rows={2}
              placeholder="e.g. Solve $2x^2 - 5x - 3 = 0$ for $x$."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </label>
          {prompt.trim() && (
            <div className="latex-preview">
              <span className="preview-label">Preview:</span> <MathText text={prompt} />
            </div>
          )}

          <div className="options-input-grid">
            {(['A', 'B', 'C', 'D'] as const).map((letter, idx) => (
              <div key={letter} className="option-input-row">
                <label className="radio-correct" title={`Mark option ${letter} as correct`}>
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx as 0 | 1 | 2 | 3)}
                  />
                  <span>{letter}</span>
                </label>
                <input
                  type="text"
                  placeholder={`Option ${letter} (e.g. $x = 3$)`}
                  value={options[idx]}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                />
              </div>
            ))}
          </div>

          <label className="field">
            <span>Worked Solution Steps (one step per line)</span>
            <textarea
              rows={3}
              placeholder={'Factor the quadratic: $(2x + 1)(x - 3) = 0$\nSet each bracket to zero: $x = -\\frac{1}{2}$ or $x = 3$'}
              value={stepText}
              onChange={(e) => setStepText(e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="field">
              <span>Key Formula (LaTeX, optional)</span>
              <input
                type="text"
                placeholder="e.g. x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}"
                value={keyFormula}
                onChange={(e) => setKeyFormula(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Teacher / Examiner Note (optional)</span>
              <input
                type="text"
                placeholder="e.g. Always check roots by substituting back."
                value={teacherTip}
                onChange={(e) => setTeacherTip(e.target.value)}
              />
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save to Question Bank
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
