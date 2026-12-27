import { BookOpen, CheckCircle2, Lightbulb, AlertCircle } from 'lucide-react';
import type { MathQuestion } from '../types';
import { MathBlock, MathText } from './MathText';
import { GeometryDiagram, hasGeometryDiagram } from './GeometryDiagram';

interface SolutionPanelProps {
  question: MathQuestion;
  pickedIndex: number | null;
  wasWrong: boolean;
  savedToMistakes?: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function SolutionPanel({
  question,
  pickedIndex,
  wasWrong,
  savedToMistakes = false,
}: SolutionPanelProps) {
  const diagnosticNote =
    pickedIndex !== null && pickedIndex >= 0 && pickedIndex < 4
      ? question.distractorNotes[pickedIndex]
      : null;

  return (
    <section
      className={`solution-panel ${wasWrong ? 'solution-wrong' : 'solution-correct'}`}
      aria-live="polite"
    >
      <div className="solution-header">
        <div className="solution-title-row">
          {wasWrong ? (
            <AlertCircle size={20} className="status-icon-wrong" />
          ) : (
            <CheckCircle2 size={20} className="status-icon-correct" />
          )}
          <h3>
            {wasWrong
              ? `Worked Solution — Correct Answer is ${LETTERS[question.correctIndex]}`
              : 'Worked Solution & Mark-Scheme Breakdown'}
          </h3>
        </div>
        {wasWrong && savedToMistakes && (
          <span className="mistake-saved-pill">Saved to Mistake Bank</span>
        )}
      </div>

      {diagnosticNote && (
        <div className={`diagnostic-callout ${wasWrong ? 'wrong' : 'correct'}`}>
          <span className="diagnostic-label">
            {wasWrong && pickedIndex !== null
              ? `Why option ${LETTERS[pickedIndex]} missed:`
              : 'Why it works:'}
          </span>{' '}
          <MathText text={diagnosticNote} />
        </div>
      )}

      {hasGeometryDiagram(question.id) && (
        <GeometryDiagram questionId={question.id} mode="solution" />
      )}

      <div className="steps-block">
        <div className="steps-heading">Step-by-Step Mark Scheme</div>
        <ol className="solution-steps">
          {question.steps.map((step, idx) => (
            <li key={idx} className="solution-step">
              <div className="step-meta">
                <span className="step-num">{idx + 1}</span>
                {step.mark && <span className="mark-badge">{step.mark}</span>}
              </div>
              <div className="step-content">
                <p>
                  <MathText text={step.text} />
                </p>
                {step.math && (
                  <div className="step-math">
                    <MathBlock latex={step.math} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="solution-footer-grid">
        <div className="formula-callout">
          <div className="callout-header">
            <BookOpen size={15} />
            <span>Key Formula / Rule</span>
          </div>
          <div className="callout-math">
            <MathBlock latex={question.keyFormula} />
          </div>
        </div>

        <div className="tip-callout">
          <div className="callout-header">
            <Lightbulb size={15} />
            <span>Teacher &amp; Examiner Check</span>
          </div>
          <p>
            <MathText text={question.teacherTip} />
          </p>
        </div>
      </div>
    </section>
  );
}
