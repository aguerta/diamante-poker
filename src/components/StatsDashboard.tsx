import { useEffect, useRef, useState } from 'react';
import { BarChart3, RotateCcw, Sparkles } from 'lucide-react';
import { EXAM_BANK } from '../data/examBank';
import { SKILL_LABELS } from '../state/progressStore';
import { AppTab, ProgressState, SkillCategory } from '../types/poker';

interface StatsDashboardProps {
  progress: ProgressState;
  onResetProgress: () => void;
  onNavigate: (tab: AppTab) => void;
}

const CATEGORY_TO_TAB: Record<SkillCategory, AppTab> = {
  rfi_early: 'preflop',
  rfi_mid: 'preflop',
  rfi_late: 'preflop',
  preflop_response: 'preflop',
  positions: 'preflop',
  stacks_asymmetric: 'math',
  math_outs: 'math',
  math_pot_odds: 'math',
  postflop_multiway: 'postflop',
  postflop_draws: 'postflop',
  postflop_value: 'postflop',
  postflop_archetypes: 'postflop',
};

export function StatsDashboard({ progress, onResetProgress, onNavigate }: StatsDashboardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (confirmOpen && !d.open) d.showModal();
    else if (!confirmOpen && d.open) d.close();
  }, [confirmOpen]);

  const accuracy =
    progress.totalAttempts > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
      : 0;

  const entries = Object.entries(progress.categories) as [
    SkillCategory,
    { attempts: number; correct: number },
  ][];

  const practiced = entries.filter(([, s]) => s.attempts > 0);
  const weakest =
    practiced.length > 0
      ? [...practiced].sort(
          (a, b) => a[1].correct / a[1].attempts - b[1].correct / b[1].attempts
        )[0]
      : null;

  return (
    <section className="panel" aria-labelledby="stats-title">
      <div className="panel-header">
        <div>
          <h1 id="stats-title" className="panel-title">
            <BarChart3 size={20} color="var(--accent-diamond)" />
            Tu Progreso hacia Nivel Diamante
          </h1>
          <p className="panel-subtitle">
            Guardado localmente en tu navegador (sin registro). Mide tu precisión y dominio del banco de {EXAM_BANK.length} ejercicios.
          </p>
        </div>

        <button type="button" className="icon-btn" onClick={() => setConfirmOpen(true)}>
          <RotateCcw size={14} /> Reiniciar Estadísticas
        </button>
      </div>

      <div className="kpi-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="kpi-card">
          <div className="kpi-label">Total Ejercicios</div>
          <div className="kpi-value">{progress.totalAttempts}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Precisión Global</div>
          <div className="kpi-value" style={{ color: accuracy >= 80 ? '#6ee7b7' : '#fcd34d' }}>
            {accuracy}%
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Banco de Examen</div>
          <div className="kpi-value" style={{ color: 'var(--accent-diamond)' }}>
            {progress.masteredExamIds.length}/{EXAM_BANK.length}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Quiz Oficial 15</div>
          <div className="kpi-value" style={{ color: 'var(--accent-gold)' }}>
            {progress.bestExamScore !== null ? `${progress.bestExamScore}/15` : '—'}
          </div>
        </div>
      </div>

      {weakest ? (
        <div className="feedback-box" style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: '#7dd3fc' }}>
              <Sparkles size={16} /> Siguiente paso recomendado
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Refuerza <strong>{SKILL_LABELS[weakest[0]]}</strong> (
              {Math.round((weakest[1].correct / weakest[1].attempts) * 100)}% de acierto en{' '}
              {weakest[1].attempts} intentos).
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate(CATEGORY_TO_TAB[weakest[0]])}
          >
            Practicar ahora
          </button>
        </div>
      ) : (
        <div className="feedback-box" style={{ marginBottom: '1.25rem' }}>
          Completa ejercicios en Preflop, Pilas & Mate 3s, Post-Flop o el Banco de Examen para generar tu Mapa de Debilidades.
        </div>
      )}

      <h2 style={{ fontSize: '1rem', marginBottom: '0.65rem' }}>Mapa de Debilidades por Habilidad</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.65rem', marginBottom: '1.25rem' }}>
        {entries.map(([cat, stat]) => {
          const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;
          let badgeColor = 'var(--text-muted)';
          let borderColor = 'var(--border-subtle)';
          if (pct !== null) {
            if (pct >= 80) {
              badgeColor = '#6ee7b7';
              borderColor = 'rgba(16, 185, 129, 0.35)';
            } else if (pct >= 60) {
              badgeColor = '#fcd34d';
              borderColor = 'rgba(245, 158, 11, 0.35)';
            } else {
              badgeColor = '#fca5a5';
              borderColor = 'rgba(239, 68, 68, 0.35)';
            }
          }

          return (
            <button
              key={cat}
              type="button"
              onClick={() => onNavigate(CATEGORY_TO_TAB[cat])}
              style={{
                textAlign: 'left',
                background: 'var(--bg-elevated)',
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                padding: '0.75rem 0.9rem',
              }}
            >
              <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{SKILL_LABELS[cat]}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.35rem', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {stat.correct}/{stat.attempts} aciertos
                </span>
                <strong style={{ color: badgeColor }}>{pct !== null ? `${pct}%` : 'Sin datos'}</strong>
              </div>
            </button>
          );
        })}
      </div>

      {progress.recentActivity.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Actividad Reciente</h2>
          <div style={{ display: 'grid', gap: '0.35rem' }}>
            {progress.recentActivity.slice(0, 8).map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '0.45rem 0.75rem',
                  fontSize: '0.83rem',
                }}
              >
                <span>
                  <strong>{SKILL_LABELS[item.category]}:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                </span>
                <span className={`tag ${item.correct ? 'emerald' : 'danger'}`}>
                  {item.correct ? 'Acierto' : 'Error'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="reset-dialog-title"
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = '';
          setConfirmOpen(false);
        }}
      >
        <div style={{ padding: '1.25rem 1.4rem', maxWidth: '420px' }}>
          <h1 id="reset-dialog-title" style={{ margin: '0 0 0.5rem', fontSize: '1.08rem' }}>
            ¿Reiniciar estadísticas locales?
          </h1>
          <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Se borrará tu historial de aciertos, racha, ejercicios dominados y nota del Quiz Diamante.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="btn" onClick={() => setConfirmOpen(false)} autoFocus>
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-fold"
              onClick={() => {
                onResetProgress();
                setConfirmOpen(false);
              }}
            >
              Sí, reiniciar
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
