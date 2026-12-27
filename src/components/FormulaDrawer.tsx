import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { FORMULA_CARDS } from '../data/formulas';
import type { ExamLevel } from '../types';
import { MathBlock } from './MathText';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  initialLevel?: ExamLevel | 'All';
}

export function FormulaDrawer({ open, onClose, initialLevel = 'All' }: FormulaDrawerProps) {
  const [filter, setFilter] = useState<ExamLevel | 'All'>(initialLevel);

  if (!open) return null;

  const visibleCards =
    filter === 'All' ? FORMULA_CARDS : FORMULA_CARDS.filter((c) => c.level === filter);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Formula Refresher Sheet" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <BookOpen size={20} className="accent-icon" />
            <div>
              <h2>Formula Refresher Sheet</h2>
              <p className="muted-caption">Quick IGCSE &amp; A-Level reference — press F anytime</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close formula sheet">
            <X size={20} />
          </button>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Filter formulas by level">
          {(['All', 'IGCSE', 'A-Level'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={filter === lvl}
              className={`seg-btn ${filter === lvl ? 'active' : ''}`}
              onClick={() => setFilter(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="drawer-body">
          {visibleCards.map((card) => (
            <article key={card.id} className="formula-card">
              <div className="formula-card-meta">
                <span className={`level-tag ${card.level === 'IGCSE' ? 'igcse' : 'alevel'}`}>
                  {card.level}
                </span>
                <span className="formula-category">{card.category}</span>
              </div>
              <h3>{card.title}</h3>
              <div className="formula-equation">
                <MathBlock latex={card.latex} />
              </div>
              <p className="formula-note">{card.note}</p>
            </article>
          ))}
        </div>
      </aside>
    </div>
  );
}
