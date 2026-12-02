import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { POSTFLOP_SCENARIOS, PostflopScenario, PostflopTopic } from '../data/postflopScenarios';
import { SkillCategory, TableSeat } from '../types/poker';
import { PokerTable } from './PokerTable';

interface PostflopTrainerProps {
  fourColorDeck: boolean;
  onRecord: (category: SkillCategory, label: string, correct: boolean) => void;
}

function getPool(topic: PostflopTopic): PostflopScenario[] {
  return topic === 'all'
    ? POSTFLOP_SCENARIOS
    : POSTFLOP_SCENARIOS.filter((s) => s.topic === topic);
}

function buildScenarioSeats(scenario: PostflopScenario): TableSeat[] {
  const count = Math.max(2, Math.min(6, scenario.playersInPot));
  const seats: TableSeat[] = [
    {
      position: scenario.heroPosition,
      grid: null,
      isHero: true,
      isButton: scenario.heroPosition === 'Súper-BTN',
      status: 'active',
      stackSoles: scenario.effectiveStackSoles,
      label: 'Tú',
    },
  ];

  for (let i = 1; i < count; i++) {
    const isMainVillain = i === 1;
    seats.push({
      position: i === 1 ? '1.º' : i === 2 ? '2.º' : i === 3 ? '3.º' : i === 4 ? '4.º' : 'Penúltimo',
      grid: null,
      isButton: scenario.heroPosition !== 'Súper-BTN' && i === 1,
      status: isMainVillain ? 'raise' : 'call',
      archetype: isMainVillain ? scenario.villainArchetype : undefined,
      label: isMainVillain ? scenario.villainName : 'En la mano',
    });
  }

  return seats;
}

export function PostflopTrainer({ fourColorDeck, onRecord }: PostflopTrainerProps) {
  const [topic, setTopic] = useState<PostflopTopic>('all');
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pool = getPool(topic);
  const scenario = pool[index % pool.length];

  const handleTopicChange = (nextTopic: PostflopTopic) => {
    setTopic(nextTopic);
    setIndex(0);
    setSelectedId(null);
  };

  const nextScenario = useCallback(() => {
    setIndex((i) => (i + 1) % pool.length);
    setSelectedId(null);
  }, [pool.length]);

  const handleSelect = useCallback(
    (optionId: string) => {
      if (selectedId !== null) return;
      setSelectedId(optionId);
      onRecord(scenario.category, scenario.title, optionId === scenario.correctId);
    },
    [onRecord, scenario, selectedId]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || document.querySelector('dialog[open]'))) return;

      if (e.key === ' ' && selectedId !== null) {
        e.preventDefault();
        nextScenario();
        return;
      }
      if (selectedId === null) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < scenario.options.length) {
          handleSelect(scenario.options[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSelect, nextScenario, scenario.options, selectedId]);

  return (
    <section className="panel" aria-labelledby="postflop-title">
      <div className="panel-header">
        <div>
          <h1 id="postflop-title" className="panel-title">
            Módulos 3–6: Casos en Soles y Simulador Post-Flop
          </h1>
          <p className="panel-subtitle">
            Sin ciegas (S/ 0.10–0.30): Multiway profundo, Bola de Nieve, Donk-Bet, River y Arquetipos.
          </p>
        </div>

        <span className="tag diamond">
          Caso {(index % pool.length) + 1} / {pool.length}
        </span>
      </div>

      <div className="segmented" role="tablist" aria-label="Tema post-flop" style={{ marginBottom: '0.85rem' }}>
        <button type="button" className={`seg-btn ${topic === 'all' ? 'active' : ''}`} onClick={() => handleTopicChange('all')}>
          Todos ({POSTFLOP_SCENARIOS.length})
        </button>
        <button type="button" className={`seg-btn ${topic === 'multiway' ? 'active' : ''}`} onClick={() => handleTopicChange('multiway')}>
          Multiway & Cortos
        </button>
        <button type="button" className={`seg-btn ${topic === 'draws' ? 'active' : ''}`} onClick={() => handleTopicChange('draws')}>
          Proyectos Nuts
        </button>
        <button type="button" className={`seg-btn ${topic === 'value' ? 'active' : ''}`} onClick={() => handleTopicChange('value')}>
          Bola de Nieve & Donk-Bet
        </button>
        <button type="button" className={`seg-btn ${topic === 'archetypes' ? 'active' : ''}`} onClick={() => handleTopicChange('archetypes')}>
          River & Arquetipos
        </button>
      </div>

      <div className="split-layout">
        <div>
          <PokerTable
            seats={buildScenarioSeats(scenario)}
            heroCards={scenario.heroCards}
            boardCards={scenario.boardCards}
            potLabel={scenario.potSoles > 0 ? `Pozo: S/ ${scenario.potSoles.toFixed(2)}` : scenario.street === 'Preflop' ? 'Sin ciegas' : 'Control Mental'}
            streetLabel={`${scenario.street} · ${scenario.playersInPot === 2 ? '1 vs 1' : `${scenario.playersInPot}-Way`}`}
            fourColorDeck={fourColorDeck}
          />
        </div>

        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '14px',
            padding: '1.15rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
            {scenario.isSolvedCase && (
              <span className="tag gold">
                <Sparkles size={12} /> {scenario.caseLabel}
              </span>
            )}
            <span className="tag diamond">{scenario.villainArchetype}</span>
          </div>

          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.08rem' }}>{scenario.title}</h2>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {scenario.situation}
          </p>
          <p style={{ margin: '0 0 0.85rem', fontWeight: 700, fontSize: '0.95rem' }}>{scenario.question}</p>

          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {scenario.options.map((opt, idx) => {
              const isChosen = selectedId === opt.id;
              const isCorrect = opt.id === scenario.correctId;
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
              <div className={`feedback-box ${selectedId === scenario.correctId ? 'correct' : 'wrong'}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                    {selectedId === scenario.correctId ? (
                      <CheckCircle2 size={18} color="var(--accent-emerald)" />
                    ) : (
                      <XCircle size={18} color="var(--accent-danger)" />
                    )}
                    <span>{selectedId === scenario.correctId ? '¡Jugada Diamante!' : 'Revisa la Regla de Oro'}</span>
                  </div>

                  <button type="button" className="btn btn-primary" onClick={nextScenario}>
                    Siguiente <ArrowRight size={15} /> <span className="kbd-hint">Space</span>
                  </button>
                </div>

                <div style={{ marginTop: '0.65rem', fontSize: '0.85rem', display: 'grid', gap: '0.4rem' }}>
                  <div>
                    <strong style={{ color: '#fca5a5' }}>Error casual:</strong>{' '}
                    <span style={{ color: 'var(--text-secondary)' }}>{scenario.casualMistake}</span>
                  </div>
                  <div>
                    <strong style={{ color: '#6ee7b7' }}>Jugada Diamante:</strong>{' '}
                    <span style={{ color: 'var(--text-secondary)' }}>{scenario.diamondPlay}</span>
                  </div>
                  <div style={{ color: '#7dd3fc', fontWeight: 600 }}>{scenario.goldenRule}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
