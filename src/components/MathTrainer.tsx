import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Timer, XCircle } from 'lucide-react';
import { MATH_QUESTIONS, MathQuestion } from '../data/mathDrills';
import { SkillCategory } from '../types/poker';
import { PlayingCard } from './PlayingCard';

type MathFilter = 'all' | 'stacks_asymmetric' | 'math_outs' | 'math_pot_odds';

interface MathTrainerProps {
  fourColorDeck: boolean;
  timerEnabled: boolean;
  onToggleTimer: () => void;
  onRecord: (category: SkillCategory, label: string, correct: boolean) => void;
}

function pickQuestion(filter: MathFilter, excludeId?: string): MathQuestion {
  const pool =
    filter === 'all' ? MATH_QUESTIONS : MATH_QUESTIONS.filter((q) => q.category === filter);
  const filtered = pool.length > 1 ? pool.filter((q) => q.id !== excludeId) : pool;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function MathTrainer({
  fourColorDeck,
  timerEnabled,
  onToggleTimer,
  onRecord,
}: MathTrainerProps) {
  const [filter, setFilter] = useState<MathFilter>('all');
  const [question, setQuestion] = useState<MathQuestion>(() => pickQuestion('all'));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(3);

  const nextQuestion = useCallback(
    (nextFilter = filter) => {
      setQuestion((prev) => pickQuestion(nextFilter, prev.id));
      setSelectedId(null);
      setSecondsLeft(3);
    },
    [filter]
  );

  useEffect(() => {
    if (!timerEnabled || selectedId !== null) return;
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft, selectedId, timerEnabled]);

  const handleSelect = useCallback(
    (optionId: string) => {
      if (selectedId !== null) return;
      setSelectedId(optionId);
      onRecord(question.category, question.title, optionId === question.correctId);
    },
    [onRecord, question, selectedId]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || document.querySelector('dialog[open]'))) return;

      if (e.key === ' ' && selectedId !== null) {
        e.preventDefault();
        nextQuestion();
        return;
      }
      if (selectedId === null) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < question.options.length) {
          handleSelect(question.options[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSelect, nextQuestion, question.options, selectedId]);

  return (
    <section className="panel" aria-labelledby="math-title">
      <div className="panel-header">
        <div>
          <h1 id="math-title" className="panel-title">
            Módulo 2: Pilas Asimétricas y Matemática de 3 Segundos ({MATH_QUESTIONS.length} ejercicios)
          </h1>
          <p className="panel-subtitle">
            Stack Efectivo, Regla del 15×, Pozo Secundario (Side Pot), Outs (2 y 4) y Pot Odds en Soles.
          </p>
        </div>

        <button
          type="button"
          className={`icon-btn ${timerEnabled ? 'active' : ''}`}
          onClick={() => {
            onToggleTimer();
            setSecondsLeft(3);
          }}
          aria-pressed={timerEnabled}
        >
          <Timer size={15} />
          Modo 3 Segundos: {timerEnabled ? 'Activo' : 'Off'}
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div className="segmented" role="tablist" aria-label="Filtro de ejercicios">
          <button
            type="button"
            className={`seg-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setFilter('all');
              nextQuestion('all');
            }}
          >
            Mixto ({MATH_QUESTIONS.length})
          </button>
          <button
            type="button"
            className={`seg-btn ${filter === 'stacks_asymmetric' ? 'active' : ''}`}
            onClick={() => {
              setFilter('stacks_asymmetric');
              nextQuestion('stacks_asymmetric');
            }}
          >
            Pilas y Side Pot
          </button>
          <button
            type="button"
            className={`seg-btn ${filter === 'math_outs' ? 'active' : ''}`}
            onClick={() => {
              setFilter('math_outs');
              nextQuestion('math_outs');
            }}
          >
            Outs (2 y 4)
          </button>
          <button
            type="button"
            className={`seg-btn ${filter === 'math_pot_odds' ? 'active' : ''}`}
            onClick={() => {
              setFilter('math_pot_odds');
              nextQuestion('math_pot_odds');
            }}
          >
            Pot Odds (S/)
          </button>
        </div>

        {timerEnabled && (
          <span className={`tag ${secondsLeft === 0 && !selectedId ? 'danger' : 'gold'}`}>
            <Timer size={13} />
            {selectedId ? 'Resuelto' : secondsLeft > 0 ? `${secondsLeft}s` : '¡Tiempo! Decide ya'}
          </span>
        )}
      </div>

      <div
        style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '14px',
          padding: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <span className="tag diamond">{question.contextBadge}</span>
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{question.title}</h2>
        </div>

        {(question.heroCards || question.boardCards) && (
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center', margin: '0.85rem 0 1rem' }}>
            {question.heroCards && (
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                  Tu Mano
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <PlayingCard card={question.heroCards[0]} fourColor={fourColorDeck} size="sm" />
                  <PlayingCard card={question.heroCards[1]} fourColor={fourColorDeck} size="sm" />
                </div>
              </div>
            )}

            {question.boardCards && (
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                  Mesa
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {question.boardCards.map((c, idx) => (
                    <PlayingCard key={`${c.rank}${c.suit}-${idx}`} card={c} fourColor={fourColorDeck} size="sm" />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <p style={{ fontSize: '1rem', margin: '0 0 1rem' }}>{question.prompt}</p>

        <div style={{ display: 'grid', gap: '0.55rem' }}>
          {question.options.map((opt, idx) => {
            const isChosen = selectedId === opt.id;
            const isCorrect = opt.id === question.correctId;
            let extraClass = '';
            if (selectedId !== null) {
              if (isCorrect) extraClass = 'btn-raise';
              else if (isChosen) extraClass = 'btn-fold';
            }

            return (
              <button
                key={opt.id}
                type="button"
                className={`btn ${extraClass}`}
                disabled={selectedId !== null}
                onClick={() => handleSelect(opt.id)}
                style={{ justifyContent: 'space-between', textAlign: 'left' }}
              >
                <span>{opt.label}</span>
                <span className="kbd-hint">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <div aria-live="polite">
          {selectedId !== null && (
            <div className={`feedback-box ${selectedId === question.correctId ? 'correct' : 'wrong'}`}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  {selectedId === question.correctId ? (
                    <CheckCircle2 size={18} color="var(--accent-emerald)" />
                  ) : (
                    <XCircle size={18} color="var(--accent-danger)" />
                  )}
                  <span>{question.formulaNote}</span>
                </div>

                <button type="button" className="btn btn-primary" onClick={() => nextQuestion()}>
                  Siguiente <ArrowRight size={16} /> <span className="kbd-hint">Space</span>
                </button>
              </div>
              <p style={{ margin: '0.55rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
