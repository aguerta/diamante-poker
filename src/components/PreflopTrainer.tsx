import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Grid3X3, XCircle } from 'lucide-react';
import {
  getOpeningTier,
  getPreflopResponse,
  handCodeToCards,
  OPENING_GRIDS,
  pickWeightedHandCode,
  TABLE_CONFIGS,
} from '../data/ranges';
import { Card, GridCategory, PositionName, SkillCategory, StackProfile, TableSeat } from '../types/poker';
import { PokerTable } from './PokerTable';
import { RangeMatrix } from './RangeMatrix';

type PreflopMode = 'open' | 'response' | 'positions';

interface PreflopSpot {
  mode: PreflopMode;
  tableSize: number;
  stackProfile: StackProfile;
  heroPos: PositionName;
  heroGrid: GridCategory;
  handCode: string;
  cards: [Card, Card];
  prevOpen?: 'open_010' | 'open_030';
  openerPos?: PositionName;
  hasDeepRival: boolean;
  seats: TableSeat[];
}

interface PreflopTrainerProps {
  fourColorDeck: boolean;
  deepStackMode: boolean;
  onToggleDeepMode: () => void;
  onRecord: (category: SkillCategory, label: string, correct: boolean) => void;
}

function getSeatStack(profile: StackProfile, isHero: boolean, idx: number): number {
  if (isHero) return 80;
  if (profile === 'short') return [5, 6, 7, 8, 6, 9, 5, 7][idx % 8];
  if (profile === 'deep') return [60, 80, 100, 75, 90, 110, 65, 85][idx % 8];
  // mixed: at least one deep rival (S/ 90) and several shorts (S/ 5-8)
  return idx % 3 === 1 ? 95 : [5, 7, 6, 8, 6, 9, 5, 8][idx % 8];
}

function generateSpot(mode: PreflopMode, tableSize: number, forceDeep?: boolean): PreflopSpot {
  const cfg = TABLE_CONFIGS[tableSize];
  const profiles: StackProfile[] = ['deep', 'short', 'mixed'];
  const stackProfile: StackProfile =
    forceDeep !== undefined && mode === 'open'
      ? forceDeep
        ? 'deep'
        : 'short'
      : profiles[Math.floor(Math.random() * profiles.length)];

  if (mode === 'open') {
    const chosen = cfg.seats[Math.floor(Math.random() * cfg.seats.length)];
    const handCode = pickWeightedHandCode(chosen.grid);
    const seats: TableSeat[] = cfg.seats.map((s, idx) => {
      const isHero = s.position === chosen.position;
      const heroIdx = cfg.seats.findIndex((x) => x.position === chosen.position);
      return {
        position: s.position,
        grid: s.grid,
        isHero,
        isButton: s.position === 'Súper-BTN',
        stackSoles: getSeatStack(stackProfile, isHero, idx),
        status: isHero ? 'active' : idx < heroIdx ? 'fold' : 'waiting',
        label: isHero ? 'Tú' : idx < heroIdx ? 'Fold' : '',
      };
    });
    const hasDeepRival = seats.some((s) => !s.isHero && (s.stackSoles ?? 0) >= 30);

    return {
      mode,
      tableSize,
      stackProfile,
      heroPos: chosen.position,
      heroGrid: chosen.grid,
      handCode,
      cards: handCodeToCards(handCode),
      hasDeepRival,
      seats,
    };
  }

  if (mode === 'response') {
    const openerIdx = Math.floor(Math.random() * Math.max(1, cfg.seats.length - 1));
    const opener = cfg.seats[openerIdx];
    const later = cfg.seats.slice(openerIdx + 1);
    const hero = later[Math.floor(Math.random() * later.length)] ?? cfg.seats[cfg.seats.length - 1];
    const prevOpen: 'open_010' | 'open_030' = Math.random() < 0.5 ? 'open_010' : 'open_030';
    const handCode = pickWeightedHandCode(hero.grid);

    const seats: TableSeat[] = cfg.seats.map((s, idx) => {
      const isHero = s.position === hero.position;
      const isOpener = s.position === opener.position;
      const heroIdx = cfg.seats.findIndex((x) => x.position === hero.position);
      const stack = getSeatStack(stackProfile, isHero, idx);
      return {
        position: s.position,
        grid: s.grid,
        isHero,
        isButton: s.position === 'Súper-BTN',
        stackSoles: stack,
        betSoles: isOpener ? (prevOpen === 'open_010' ? 0.1 : 0.3) : 0,
        status: isHero ? 'active' : isOpener ? (prevOpen === 'open_010' ? 'limp' : 'raise') : idx < heroIdx ? 'fold' : 'waiting',
        label: isHero ? 'Tú' : isOpener ? (prevOpen === 'open_010' ? 'Abrió S/ 0.10' : 'Abrió S/ 0.30') : idx < heroIdx ? 'Fold' : '',
      };
    });
    const hasDeepRival = seats.some((s) => !s.isHero && (s.stackSoles ?? 0) >= 30);

    return {
      mode,
      tableSize,
      stackProfile,
      heroPos: hero.position,
      heroGrid: hero.grid,
      handCode,
      cards: handCodeToCards(handCode),
      prevOpen,
      openerPos: opener.position,
      hasDeepRival,
      seats,
    };
  }

  // positions mode
  const chosen = cfg.seats[Math.floor(Math.random() * cfg.seats.length)];
  return {
    mode,
    tableSize,
    stackProfile: 'mixed',
    heroPos: chosen.position,
    heroGrid: chosen.grid,
    handCode: 'AKs',
    cards: handCodeToCards('AKs'),
    hasDeepRival: true,
    seats: cfg.seats.map((s) => ({
      position: s.position,
      grid: s.grid,
      isHero: s.position === chosen.position,
      isButton: s.position === 'Súper-BTN',
      status: s.position === chosen.position ? 'active' : 'waiting',
      label: s.position === chosen.position ? '¿Tu cuadrícula?' : '',
    })),
  };
}

export function PreflopTrainer({
  fourColorDeck,
  deepStackMode,
  onToggleDeepMode,
  onRecord,
}: PreflopTrainerProps) {
  const [mode, setMode] = useState<PreflopMode>('open');
  const [tableSize, setTableSize] = useState<number>(6);
  const [spot, setSpot] = useState<PreflopSpot>(() => generateSpot('open', 6, deepStackMode));
  const [showGrid, setShowGrid] = useState(false);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    chosen: string;
    expected: string;
    reason: string;
  } | null>(null);

  const nextSpot = useCallback(
    (nextMode = mode, nextSize = tableSize, nextDeep = deepStackMode) => {
      setSpot(generateSpot(nextMode, nextSize, nextMode === 'open' ? nextDeep : undefined));
      setFeedback(null);
    },
    [deepStackMode, mode, tableSize]
  );

  const evaluateOpen = useCallback(
    (action: 'open_030' | 'open_010' | 'fold') => {
      if (feedback) return;
      const tier = getOpeningTier(spot.heroGrid, spot.handCode);
      const shouldOpen =
        tier === 'strong' || tier === 'standard' || (tier === 'optional' && spot.hasDeepRival);

      const expected = shouldOpen ? 'Abrir S/ 0.30' : 'Fold';
      const isCorrect =
        (action === 'open_030' && shouldOpen) || (action === 'fold' && !shouldOpen);

      let reason = '';
      if (action === 'open_010') {
        reason =
          tier === 'strong' || tier === 'standard'
            ? `Regla de Oro 1: Nunca entres suave a S/ 0.10 con ${spot.handCode} (mano ${tier === 'strong' ? 'Verde' : 'Azul'}). Abre directo al máximo (S/ 0.30) para construir un pozo 3 veces más grande desde el inicio.`
            : shouldOpen
              ? `Con ${spot.handCode} (Amarilla) contra pilas profundas es mejor abrir a S/ 0.30.`
              : `No regales S/ 0.10 con ${spot.handCode}: sin ciegas que robar, botar es gratis.`;
      } else if (tier === 'strong' || tier === 'standard') {
        reason = `${spot.handCode} es ${tier === 'strong' ? 'Verde (Premium)' : 'Azul (Sólida)'} en ${OPENING_GRIDS[spot.heroGrid].title}. Abre siempre al máximo (S/ 0.30).`;
      } else if (tier === 'optional') {
        reason = spot.hasDeepRival
          ? `${spot.handCode} es Amarilla y hay pilas profundas (S/ 30–100+) en la mesa: abre/entra a S/ 0.30 buscando un monstruo.`
          : `${spot.handCode} es Amarilla, pero solo hay pilas cortas (S/ 4–10): el premio máximo es muy chico. Fold.`;
      } else {
        reason = `${spot.handCode} es Gris: sin ciegas obligatorias, no robes con basura. Fold gratis.`;
      }

      const cat: SkillCategory =
        spot.heroGrid === 'early' ? 'rfi_early' : spot.heroGrid === 'mid' ? 'rfi_mid' : 'rfi_late';
      onRecord(cat, `${spot.heroPos} · ${spot.handCode}`, isCorrect);
      setFeedback({
        correct: isCorrect,
        chosen: action === 'open_030' ? 'Abrir S/ 0.30' : action === 'open_010' ? 'Entrar S/ 0.10' : 'Fold',
        expected,
        reason,
      });
    },
    [feedback, onRecord, spot]
  );

  const evaluateResponse = useCallback(
    (action: 'raise_030' | 'call_010' | 'call_030' | '3bet' | 'fold') => {
      if (feedback || !spot.prevOpen) return;
      const res = getPreflopResponse(spot.heroGrid, spot.handCode, spot.prevOpen, spot.hasDeepRival, true);
      const labels: Record<string, string> = {
        raise_030: 'Subir a S/ 0.30',
        call_010: 'Pagar S/ 0.10',
        call_030: 'Pagar S/ 0.30',
        '3bet': '3-Bet (S/ 0.90–1.20)',
        fold: 'Fold',
      };
      const isCorrect = action === res.action;
      onRecord('preflop_response', `${spot.prevOpen} · ${spot.handCode}`, isCorrect);
      setFeedback({
        correct: isCorrect,
        chosen: labels[action],
        expected: labels[res.action],
        reason: res.reason,
      });
    },
    [feedback, onRecord, spot]
  );

  const evaluatePositions = useCallback(
    (gridChoice: GridCategory) => {
      if (feedback) return;
      const isCorrect = gridChoice === spot.heroGrid;
      const names: Record<GridCategory, string> = {
        early: 'Cuadrícula 1: Inicio',
        mid: 'Cuadrícula 2: Medio',
        late: 'Cuadrícula 3: Final',
      };
      onRecord('positions', `${spot.tableSize}p · ${spot.heroPos}`, isCorrect);
      setFeedback({
        correct: isCorrect,
        chosen: names[gridChoice],
        expected: names[spot.heroGrid],
        reason: `En mesa de ${spot.tableSize} jugadores, "${spot.heroPos}" usa ${names[spot.heroGrid]}. ${TABLE_CONFIGS[spot.tableSize].note}`,
      });
    },
    [feedback, onRecord, spot]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || document.querySelector('dialog[open]'))) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'g') {
        e.preventDefault();
        setShowGrid((s) => !s);
        return;
      }
      if (k === ' ' && feedback) {
        e.preventDefault();
        nextSpot();
        return;
      }
      if (feedback) return;

      if (mode === 'open') {
        if (k === 'r') evaluateOpen('open_030');
        else if (k === 'l') evaluateOpen('open_010');
        else if (k === 'f') evaluateOpen('fold');
      } else if (mode === 'response') {
        if (spot.prevOpen === 'open_010') {
          if (k === 'r') evaluateResponse('raise_030');
          else if (k === 'c') evaluateResponse('call_010');
          else if (k === 'f') evaluateResponse('fold');
        } else {
          if (k === 'r') evaluateResponse('3bet');
          else if (k === 'c') evaluateResponse('call_030');
          else if (k === 'f') evaluateResponse('fold');
        }
      } else if (mode === 'positions') {
        if (k === '1') evaluatePositions('early');
        else if (k === '2') evaluatePositions('mid');
        else if (k === '3') evaluatePositions('late');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [evaluateOpen, evaluatePositions, evaluateResponse, feedback, mode, nextSpot, spot.prevOpen]);

  const stackBadge = spot.hasDeepRival
    ? 'Mesa con Pilas Profundas (S/ 60–100+)'
    : 'Solo Pilas Cortas (S/ 4–10)';

  return (
    <div className="split-layout">
      <section className="panel" aria-labelledby="preflop-title">
        <div className="panel-header">
          <div>
            <h1 id="preflop-title" className="panel-title">
              Módulo 1: Macro Preflop Adaptado (Sin Ciegas, S/ 0.10–0.30)
            </h1>
            <p className="panel-subtitle">
              Sin ciegas obligatorias, botar es gratis. Decide según tu orden horario y las pilas sobre la mesa.
            </p>
          </div>

          <button
            type="button"
            className={`icon-btn ${showGrid ? 'active' : ''}`}
            onClick={() => setShowGrid((s) => !s)}
          >
            <Grid3X3 size={15} aria-hidden="true" />
            {showGrid ? 'Ocultar Cuadrícula' : 'Ver Cuadrícula'}
            <span className="kbd-hint">G</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div className="segmented" role="tablist" aria-label="Modo preflop">
            <button type="button" className={`seg-btn ${mode === 'open' ? 'active' : ''}`} onClick={() => { setMode('open'); nextSpot('open', tableSize, deepStackMode); }}>
              Apertura (S/ 0.30)
            </button>
            <button type="button" className={`seg-btn ${mode === 'response' ? 'active' : ''}`} onClick={() => { setMode('response'); nextSpot('response', tableSize); }}>
              Responder (0.10 / 0.30)
            </button>
            <button type="button" className={`seg-btn ${mode === 'positions' ? 'active' : ''}`} onClick={() => { setMode('positions'); nextSpot('positions', tableSize); }}>
              Orden Horario 3–8p
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              Mesa:
              <select
                value={tableSize}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setTableSize(n);
                  nextSpot(mode, n, deepStackMode);
                }}
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '6px',
                  padding: '0.28rem 0.5rem',
                }}
              >
                {[3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} jugadores
                  </option>
                ))}
              </select>
            </label>

            {mode === 'open' && (
              <button
                type="button"
                className={`icon-btn ${deepStackMode ? 'active' : ''}`}
                onClick={() => {
                  const nextDeep = !deepStackMode;
                  onToggleDeepMode();
                  nextSpot('open', tableSize, nextDeep);
                }}
              >
                Pilas: {deepStackMode ? 'Profundas (S/ 60–100+)' : 'Cortos (S/ 4–10)'}
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>
          <span className={`tag ${spot.hasDeepRival ? 'emerald' : 'gold'}`}>
            {mode === 'positions' ? `Mesa de ${spot.tableSize} jugadores` : stackBadge}
          </span>
        </div>

        <PokerTable
          seats={spot.seats}
          heroCards={mode === 'positions' ? undefined : spot.cards}
          potLabel={
            mode === 'open'
              ? 'Sin ciegas (Pozo S/ 0.00)'
              : mode === 'response'
                ? `Apertura previa: ${spot.prevOpen === 'open_010' ? 'S/ 0.10' : 'S/ 0.30'}`
                : 'Orden horario sin cierre de ciegas'
          }
          streetLabel={
            mode === 'positions'
              ? `Turno: ${spot.heroPos}`
              : `Turno: ${spot.heroPos} · ${spot.handCode}`
          }
          fourColorDeck={fourColorDeck}
        />

        {mode === 'open' && (
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-raise" disabled={!!feedback} onClick={() => evaluateOpen('open_030')}>
              Abrir S/ 0.30 <span className="kbd-hint">R</span>
            </button>
            <button type="button" className="btn btn-warn" disabled={!!feedback} onClick={() => evaluateOpen('open_010')}>
              Entrar S/ 0.10 <span className="kbd-hint">L</span>
            </button>
            <button type="button" className="btn btn-fold" disabled={!!feedback} onClick={() => evaluateOpen('fold')}>
              Fold <span className="kbd-hint">F</span>
            </button>
          </div>
        )}

        {mode === 'response' && spot.prevOpen === 'open_010' && (
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-raise" disabled={!!feedback} onClick={() => evaluateResponse('raise_030')}>
              Subir a S/ 0.30 <span className="kbd-hint">R</span>
            </button>
            <button type="button" className="btn btn-call" disabled={!!feedback} onClick={() => evaluateResponse('call_010')}>
              Pagar S/ 0.10 <span className="kbd-hint">C</span>
            </button>
            <button type="button" className="btn btn-fold" disabled={!!feedback} onClick={() => evaluateResponse('fold')}>
              Fold <span className="kbd-hint">F</span>
            </button>
          </div>
        )}

        {mode === 'response' && spot.prevOpen === 'open_030' && (
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-raise" disabled={!!feedback} onClick={() => evaluateResponse('3bet')}>
              3-Bet (S/ 0.90–1.20) <span className="kbd-hint">R</span>
            </button>
            <button type="button" className="btn btn-call" disabled={!!feedback} onClick={() => evaluateResponse('call_030')}>
              Pagar S/ 0.30 <span className="kbd-hint">C</span>
            </button>
            <button type="button" className="btn btn-fold" disabled={!!feedback} onClick={() => evaluateResponse('fold')}>
              Fold <span className="kbd-hint">F</span>
            </button>
          </div>
        )}

        {mode === 'positions' && (
          <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
            <p style={{ margin: '0 0 0.6rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              En mesa de <strong>{spot.tableSize} jugadores</strong>, ¿qué cuadrícula usa el asiento <strong>{spot.heroPos}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn" disabled={!!feedback} onClick={() => evaluatePositions('early')}>
                1. Inicio <span className="kbd-hint">1</span>
              </button>
              <button type="button" className="btn" disabled={!!feedback} onClick={() => evaluatePositions('mid')}>
                2. Medio <span className="kbd-hint">2</span>
              </button>
              <button type="button" className="btn" disabled={!!feedback} onClick={() => evaluatePositions('late')}>
                3. Final <span className="kbd-hint">3</span>
              </button>
            </div>
          </div>
        )}

        <div aria-live="polite">
          {feedback && (
            <div className={`feedback-box ${feedback.correct ? 'correct' : 'wrong'}`}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  {feedback.correct ? (
                    <CheckCircle2 size={18} color="var(--accent-emerald)" />
                  ) : (
                    <XCircle size={18} color="var(--accent-danger)" />
                  )}
                  <span>
                    {feedback.correct ? '¡Jugada Diamante!' : `Error: elegiste ${feedback.chosen} · Correcto: ${feedback.expected}`}
                  </span>
                </div>

                <button type="button" className="btn btn-primary" onClick={() => nextSpot()}>
                  Siguiente mano <ArrowRight size={16} /> <span className="kbd-hint">Space</span>
                </button>
              </div>
              <p style={{ margin: '0.55rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {feedback.reason}
              </p>
            </div>
          )}
        </div>
      </section>

      <aside className="panel" aria-label="Ayuda visual de cuadrícula">
        <h2 style={{ margin: '0 0 0.35rem', fontSize: '1rem' }}>
          {OPENING_GRIDS[spot.heroGrid].title}
        </h2>
        <p style={{ margin: '0 0 0.85rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          {showGrid || feedback
            ? OPENING_GRIDS[spot.heroGrid].positionsLabel
            : 'Haz tu elección primero o pulsa G para consultar la cuadrícula 13×13.'}
        </p>

        {showGrid || feedback ? (
          <RangeMatrix
            grid={spot.heroGrid}
            highlightedHand={mode === 'positions' ? undefined : spot.handCode}
          />
        ) : (
          <div
            style={{
              border: '1px dashed var(--border-strong)',
              borderRadius: '12px',
              padding: '2.5rem 1rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.86rem',
            }}
          >
            Cuadrícula oculta para entrenar tu memoria.
            <div style={{ marginTop: '0.75rem' }}>
              <button type="button" className="icon-btn" onClick={() => setShowGrid(true)}>
                <Grid3X3 size={14} /> Mostrar ahora (G)
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
