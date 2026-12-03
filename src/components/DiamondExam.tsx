import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Layers, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import { DIAMOND_QUIZ } from '../data/diamondQuiz';
import { EXAM_BANK, ExamBlock, ExamQuestion } from '../data/examBank';
import { SKILL_LABELS } from '../state/progressStore';
import { SkillCategory } from '../types/poker';

type ExamMode = 'bank' | 'mock' | 'official';
type BankFilter = 'all' | ExamBlock | 'failed' | SkillCategory;

interface DiamondExamProps {
  bestScore: number | null;
  masteredIds: string[];
  failedIds: string[];
  onFinishOfficial: (score: number) => void;
  onRecordQuestion: (
    category: SkillCategory,
    label: string,
    correct: boolean,
    examQuestionId?: string
  ) => void;
}

const ALL_CATEGORIES = Object.keys(SKILL_LABELS) as SkillCategory[];

function shuffleSlice<T>(items: T[], count: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export function DiamondExam({
  bestScore,
  masteredIds,
  failedIds,
  onFinishOfficial,
  onRecordQuestion,
}: DiamondExamProps) {
  const [mode, setMode] = useState<ExamMode>('bank');

  // --- Official 15Q Quiz state ---
  const [officialAnswers, setOfficialAnswers] = useState<Record<number, 'a' | 'b' | 'c'>>({});
  const [officialSubmitted, setOfficialSubmitted] = useState(false);

  // --- Mock Exam state (15 / 30 / 50 random from 2,400) ---
  const [mockSize, setMockSize] = useState<15 | 30 | 50>(30);
  const [mockQuestions, setMockQuestions] = useState<ExamQuestion[]>(() =>
    shuffleSlice(EXAM_BANK, 30)
  );
  const [mockAnswers, setMockAnswers] = useState<Record<string, 'a' | 'b' | 'c' | 'd'>>({});
  const [mockSubmitted, setMockSubmitted] = useState(false);

  // --- 2,400 Practice Bank Drill state ---
  const [bankFilter, setBankFilter] = useState<BankFilter>('all');
  const [bankIndex, setBankIndex] = useState(0);
  const [bankSelected, setBankSelected] = useState<'a' | 'b' | 'c' | 'd' | null>(null);

  const filteredBank = useMemo(() => {
    if (bankFilter === 'all') return EXAM_BANK;
    if (bankFilter === 'failed') {
      const failedSet = new Set(failedIds);
      const list = EXAM_BANK.filter((q) => failedSet.has(q.id));
      return list.length > 0 ? list : EXAM_BANK;
    }
    if (bankFilter === 'Bloque A' || bankFilter === 'Bloque B' || bankFilter === 'Bloque C') {
      return EXAM_BANK.filter((q) => q.block === bankFilter);
    }
    return EXAM_BANK.filter((q) => q.category === bankFilter);
  }, [bankFilter, failedIds]);

  const currentBankQ = filteredBank[bankIndex % filteredBank.length];

  const startMock = (size: 15 | 30 | 50 = mockSize) => {
    setMockSize(size);
    setMockQuestions(shuffleSlice(EXAM_BANK, size));
    setMockAnswers({});
    setMockSubmitted(false);
  };

  const nextBankQuestion = useCallback(() => {
    setBankIndex((i) => (i + 1) % filteredBank.length);
    setBankSelected(null);
  }, [filteredBank.length]);

  const handleBankSelect = useCallback(
    (key: 'a' | 'b' | 'c' | 'd') => {
      if (bankSelected !== null || !currentBankQ) return;
      setBankSelected(key);
      const isCorrect = key === currentBankQ.correct;
      onRecordQuestion(currentBankQ.category, currentBankQ.topic, isCorrect, currentBankQ.id);
    },
    [bankSelected, currentBankQ, onRecordQuestion]
  );

  // Keyboard shortcuts in Bank Drill mode
  useEffect(() => {
    if (mode !== 'bank') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || document.querySelector('dialog[open]'))) return;

      if (e.key === ' ' && bankSelected !== null) {
        e.preventDefault();
        nextBankQuestion();
        return;
      }
      if (bankSelected === null && currentBankQ) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentBankQ.options.length) {
          handleBankSelect(currentBankQ.options[idx].key);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bankSelected, currentBankQ, handleBankSelect, mode, nextBankQuestion]);

  const officialCount = Object.keys(officialAnswers).length;
  const officialScore = DIAMOND_QUIZ.reduce(
    (acc, q) => acc + (officialAnswers[q.id] === q.correct ? 1 : 0),
    0
  );

  const mockCount = Object.keys(mockAnswers).length;
  const mockScore = mockQuestions.reduce(
    (acc, q) => acc + (mockAnswers[q.id] === q.correct ? 1 : 0),
    0
  );
  const mockTarget = Math.ceil(mockQuestions.length * 0.8);

  return (
    <section className="panel" aria-labelledby="exam-title">
      <div className="panel-header">
        <div>
          <h1 id="exam-title" className="panel-title">
            <Award size={20} color="var(--accent-diamond)" />
            Centro de Examen Diamante ({EXAM_BANK.length} Ejercicios)
          </h1>
          <p className="panel-subtitle">
            200 ejercicios por cada sub-competencia (12 × 200 = {EXAM_BANK.length}). Practica por tema, haz simulacros o rinde el Quiz Oficial.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tag diamond">
            Dominados: {masteredIds.length} / {EXAM_BANK.length}
          </span>
          {bestScore !== null && (
            <span className={`tag ${bestScore >= 12 ? 'emerald' : 'gold'}`}>
              Quiz Oficial: {bestScore}/15
            </span>
          )}
        </div>
      </div>

      <div className="segmented" role="tablist" aria-label="Modo de examen" style={{ marginBottom: '1rem' }}>
        <button type="button" className={`seg-btn ${mode === 'bank' ? 'active' : ''}`} onClick={() => setMode('bank')}>
          Banco de Práctica ({EXAM_BANK.length})
        </button>
        <button type="button" className={`seg-btn ${mode === 'mock' ? 'active' : ''}`} onClick={() => setMode('mock')}>
          Simulacro Aleatorio (15/30/50)
        </button>
        <button type="button" className={`seg-btn ${mode === 'official' ? 'active' : ''}`} onClick={() => setMode('official')}>
          Quiz Oficial (15 Preguntas)
        </button>
      </div>

      {/* MODE 1: 2,400 PRACTICE BANK DRILL */}
      {mode === 'bank' && currentBankQ && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.9rem' }}>
            <div className="segmented" role="tablist" aria-label="Filtro por bloque">
              <button type="button" className={`seg-btn ${bankFilter === 'all' ? 'active' : ''}`} onClick={() => { setBankFilter('all'); setBankIndex(0); setBankSelected(null); }}>
                Todos ({EXAM_BANK.length})
              </button>
              <button type="button" className={`seg-btn ${bankFilter === 'Bloque A' ? 'active' : ''}`} onClick={() => { setBankFilter('Bloque A'); setBankIndex(0); setBankSelected(null); }}>
                Bloque A ({EXAM_BANK.filter((q) => q.block === 'Bloque A').length})
              </button>
              <button type="button" className={`seg-btn ${bankFilter === 'Bloque B' ? 'active' : ''}`} onClick={() => { setBankFilter('Bloque B'); setBankIndex(0); setBankSelected(null); }}>
                Bloque B ({EXAM_BANK.filter((q) => q.block === 'Bloque B').length})
              </button>
              <button type="button" className={`seg-btn ${bankFilter === 'Bloque C' ? 'active' : ''}`} onClick={() => { setBankFilter('Bloque C'); setBankIndex(0); setBankSelected(null); }}>
                Bloque C ({EXAM_BANK.filter((q) => q.block === 'Bloque C').length})
              </button>
              <button type="button" className={`seg-btn ${bankFilter === 'failed' ? 'active' : ''}`} onClick={() => { setBankFilter('failed'); setBankIndex(0); setBankSelected(null); }}>
                Fallados ({failedIds.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                aria-label="Filtrar por sub-competencia"
                value={ALL_CATEGORIES.includes(bankFilter as SkillCategory) ? bankFilter : ''}
                onChange={(e) => {
                  const val = e.target.value as SkillCategory | '';
                  setBankFilter(val || 'all');
                  setBankIndex(0);
                  setBankSelected(null);
                }}
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '6px',
                  padding: '0.35rem 0.55rem',
                  fontSize: '0.84rem',
                  maxWidth: '100%',
                }}
              >
                <option value="">Sub-competencia (200 c/u)...</option>
                {ALL_CATEGORIES.map((cat) => {
                  const totalCat = EXAM_BANK.filter((q) => q.category === cat).length;
                  return (
                    <option key={cat} value={cat}>
                      {SKILL_LABELS[cat]} ({totalCat})
                    </option>
                  );
                })}
              </select>

              <span className="tag">
                <Layers size={13} /> {(bankIndex % filteredBank.length) + 1} / {filteredBank.length}
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setBankIndex(Math.floor(Math.random() * filteredBank.length));
                  setBankSelected(null);
                }}
              >
                <Shuffle size={14} /> Aleatorio
              </button>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '14px',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
              <span className="tag diamond">{currentBankQ.block}</span>
              <span className="tag">{SKILL_LABELS[currentBankQ.category]}</span>
              <span className="tag">{currentBankQ.topic}</span>
              {masteredIds.includes(currentBankQ.id) && (
                <span className="tag emerald">Dominado ✓</span>
              )}
            </div>

            <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem', lineHeight: 1.45 }}>
              {currentBankQ.question}
            </h2>

            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {currentBankQ.options.map((opt, idx) => {
                const isChosen = bankSelected === opt.key;
                const isCorrect = opt.key === currentBankQ.correct;
                let cls = '';
                if (bankSelected !== null) {
                  if (isCorrect) cls = 'btn-raise';
                  else if (isChosen) cls = 'btn-fold';
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={`btn ${cls}`}
                    disabled={bankSelected !== null}
                    onClick={() => handleBankSelect(opt.key)}
                    style={{ justifyContent: 'space-between', textAlign: 'left' }}
                  >
                    <span>
                      <strong>{opt.key})</strong> {opt.text}
                    </span>
                    <span className="kbd-hint">{idx + 1}</span>
                  </button>
                );
              })}
            </div>

            <div aria-live="polite">
              {bankSelected !== null && (
                <div className={`feedback-box ${bankSelected === currentBankQ.correct ? 'correct' : 'wrong'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                      {bankSelected === currentBankQ.correct ? (
                        <CheckCircle2 size={18} color="var(--accent-emerald)" />
                      ) : (
                        <XCircle size={18} color="var(--accent-danger)" />
                      )}
                      <span>
                        {bankSelected === currentBankQ.correct
                          ? '¡Correcto! Ejercicio dominado'
                          : `Incorrecto · Respuesta correcta: ${currentBankQ.correct})`}
                      </span>
                    </div>

                    <button type="button" className="btn btn-primary" onClick={nextBankQuestion}>
                      Siguiente <ArrowRight size={16} /> <span className="kbd-hint">Space</span>
                    </button>
                  </div>
                  <p style={{ margin: '0.55rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {currentBankQ.explanation}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: RANDOM MOCK EXAM */}
      {mode === 'mock' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem' }}>
            <div className="segmented">
              {([15, 30, 50] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`seg-btn ${mockSize === n ? 'active' : ''}`}
                  onClick={() => startMock(n)}
                >
                  {n} Preguntas
                </button>
              ))}
            </div>

            <button type="button" className="icon-btn" onClick={() => startMock(mockSize)}>
              <Shuffle size={14} /> Nuevo Simulacro Aleatorio
            </button>
          </div>

          {mockSubmitted && (
            <div
              className={`feedback-box ${mockScore >= mockTarget ? 'correct' : 'wrong'}`}
              style={{ marginTop: 0, marginBottom: '1rem' }}
            >
              <strong>
                Resultado Simulacro: {mockScore} / {mockQuestions.length} (
                {Math.round((mockScore / mockQuestions.length) * 100)}%)
              </strong>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {mockScore >= mockTarget
                  ? `¡Aprobado Nivel Diamante! Superaste la meta del 80% (${mockTarget}/${mockQuestions.length}).`
                  : `Meta Diamante: ${mockTarget}/${mockQuestions.length} (80%). Revisa los fallos debajo o practica en el Banco Completo.`}
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {mockQuestions.map((q, idx) => {
              const chosen = mockAnswers[q.id];
              const isCorrect = chosen === q.correct;
              return (
                <article
                  key={q.id}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '12px',
                    padding: '1rem',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent-diamond)', fontWeight: 600, marginBottom: '0.25rem' }}>
                    {q.block} · {SKILL_LABELS[q.category]} · {q.topic}
                  </div>
                  <h2 style={{ margin: '0 0 0.65rem', fontSize: '0.95rem' }}>
                    {idx + 1}. {q.question}
                  </h2>

                  <div style={{ display: 'grid', gap: '0.35rem' }}>
                    {q.options.map((opt) => {
                      const isSel = chosen === opt.key;
                      const showOk = mockSubmitted && opt.key === q.correct;
                      const showBad = mockSubmitted && isSel && opt.key !== q.correct;
                      let cls = '';
                      if (showOk) cls = 'btn-raise';
                      else if (showBad) cls = 'btn-fold';
                      else if (isSel) cls = 'btn-call';

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          className={`btn ${cls}`}
                          disabled={mockSubmitted}
                          onClick={() => setMockAnswers((p) => ({ ...p, [q.id]: opt.key }))}
                          style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '0.48rem 0.8rem', fontSize: '0.86rem' }}
                        >
                          <strong style={{ minWidth: '1.25rem' }}>{opt.key})</strong>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {mockSubmitted && (
                    <div style={{ marginTop: '0.65rem', fontSize: '0.83rem', color: isCorrect ? '#6ee7b7' : '#fca5a5' }}>
                      <strong>{isCorrect ? '✓ Correcto:' : `✗ Correcta ${q.correct}):`}</strong>{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>{q.explanation}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {!mockSubmitted && (
            <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Respondidas: <strong>{mockCount}</strong> / {mockQuestions.length}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={mockCount < mockQuestions.length}
                onClick={() => {
                  setMockSubmitted(true);
                  mockQuestions.forEach((q) => {
                    onRecordQuestion(q.category, q.topic, mockAnswers[q.id] === q.correct, q.id);
                  });
                }}
              >
                Calificar Simulacro ({mockQuestions.length}Q)
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: OFFICIAL 15-QUESTION QUIZ */}
      {mode === 'official' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Sección 6.2 del manual · Meta Diamante: <strong>12 o más aciertos</strong>.
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setOfficialAnswers({});
                setOfficialSubmitted(false);
              }}
            >
              <RotateCcw size={14} /> Reiniciar Quiz
            </button>
          </div>

          {officialSubmitted && (
            <div
              className={`feedback-box ${officialScore >= 12 ? 'correct' : 'wrong'}`}
              style={{ marginTop: 0, marginBottom: '1rem' }}
            >
              <strong>Resultado Oficial: {officialScore} / 15 aciertos</strong>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {officialScore >= 12
                  ? '¡Nivel Diamante alcanzado! Tu base macro y micro en Soles está lista para la mesa.'
                  : 'Por debajo de 12/15. Revisa el solucionario debajo y practica en el Banco de 2,400.'}
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {DIAMOND_QUIZ.map((q) => {
              const chosen = officialAnswers[q.id];
              const isCorrect = chosen === q.correct;

              return (
                <article
                  key={q.id}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '12px',
                    padding: '1rem',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent-diamond)', fontWeight: 600, marginBottom: '0.25rem' }}>
                    {q.block}
                  </div>
                  <h2 style={{ margin: '0 0 0.65rem', fontSize: '0.95rem' }}>
                    {q.id}. {q.question}
                  </h2>

                  <div style={{ display: 'grid', gap: '0.35rem' }}>
                    {q.options.map((opt) => {
                      const isSel = chosen === opt.key;
                      const showOk = officialSubmitted && opt.key === q.correct;
                      const showBad = officialSubmitted && isSel && opt.key !== q.correct;
                      let cls = '';
                      if (showOk) cls = 'btn-raise';
                      else if (showBad) cls = 'btn-fold';
                      else if (isSel) cls = 'btn-call';

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          className={`btn ${cls}`}
                          disabled={officialSubmitted}
                          onClick={() => setOfficialAnswers((p) => ({ ...p, [q.id]: opt.key }))}
                          style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '0.48rem 0.8rem', fontSize: '0.86rem' }}
                        >
                          <strong style={{ minWidth: '1.25rem' }}>{opt.key})</strong>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {officialSubmitted && (
                    <div
                      style={{
                        marginTop: '0.65rem',
                        padding: '0.6rem 0.75rem',
                        borderRadius: '8px',
                        background: isCorrect ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                        border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
                        fontSize: '0.83rem',
                      }}
                    >
                      <strong>{isCorrect ? '✓ Correcto' : `✗ Correcta: ${q.correct})`}</strong> —{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>{q.explanation}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {!officialSubmitted && (
            <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Respondidas: <strong>{officialCount}</strong> / 15
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={officialCount < 15}
                onClick={() => {
                  setOfficialSubmitted(true);
                  onFinishOfficial(officialScore);
                }}
              >
                Calificar Quiz Oficial
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
