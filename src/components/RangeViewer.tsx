import { useState } from 'react';
import { getOpeningTier, TABLE_CONFIGS } from '../data/ranges';
import { GridCategory, TableSeat } from '../types/poker';
import { PokerTable } from './PokerTable';
import { RangeMatrix } from './RangeMatrix';

export function RangeViewer() {
  const [activeGrid, setActiveGrid] = useState<GridCategory>('early');
  const [tableSize, setTableSize] = useState<number>(6);
  const [selectedHand, setSelectedHand] = useState<string>('AJs');

  const tableSeats: TableSeat[] = TABLE_CONFIGS[tableSize].seats.map((s) => ({
    position: s.position,
    grid: s.grid,
    isButton: s.position === 'Súper-BTN',
    isHero: s.grid === activeGrid,
    status: s.grid === activeGrid ? 'active' : 'waiting',
    label: s.grid === 'early' ? 'Inicio' : s.grid === 'mid' ? 'Medio' : 'Final',
  }));

  const describeSelectedHand = (): string => {
    const tier = getOpeningTier(activeGrid, selectedHand);
    if (tier === 'strong') return `${selectedHand}: Verde (Premium) — Abre siempre al máximo (S/ 0.30) contra cualquier pila.`;
    if (tier === 'standard') return `${selectedHand}: Azul (Sólida) — Abre o paga S/ 0.30 contra pilas cortas o profundas.`;
    if (tier === 'optional') return `${selectedHand}: Amarilla — Solo contra Pilas Profundas (S/ 30–100+). Si solo hay cortos (S/ 4–10), bótala.`;
    return `${selectedHand}: Gris — Fold siempre. Sin ciegas obligatorias, botar basura es gratis.`;
  };

  return (
    <div className="split-layout">
      <section className="panel" aria-labelledby="ranges-title">
        <div className="panel-header">
          <div>
            <h1 id="ranges-title" className="panel-title">
              Las 3 Cuadrículas Adaptadas (Sin Ciegas + Pilas Asimétricas)
            </h1>
            <p className="panel-subtitle">
              Haz clic en cualquier celda para ver la regla exacta en Soles.
            </p>
          </div>
        </div>

        <div className="segmented" role="tablist" aria-label="Selector de cuadrícula" style={{ marginBottom: '0.9rem' }}>
          <button type="button" className={`seg-btn ${activeGrid === 'early' ? 'active' : ''}`} onClick={() => setActiveGrid('early')}>
            1. Inicio (1.º y 2.º)
          </button>
          <button type="button" className={`seg-btn ${activeGrid === 'mid' ? 'active' : ''}`} onClick={() => setActiveGrid('mid')}>
            2. Medio (3.º–6.º)
          </button>
          <button type="button" className={`seg-btn ${activeGrid === 'late' ? 'active' : ''}`} onClick={() => setActiveGrid('late')}>
            3. Final (Súper-BTN)
          </button>
        </div>

        <RangeMatrix
          grid={activeGrid}
          selectedHand={selectedHand}
          onSelectHand={setSelectedHand}
        />

        <div className="feedback-box" style={{ marginTop: '0.9rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{describeSelectedHand()}</div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.45rem' }}>
            <span><strong style={{ color: '#4ade80' }}>■ Verde:</strong> Abre S/ 0.30 siempre</span>
            <span><strong style={{ color: '#38bdf8' }}>■ Azul:</strong> Abre/Paga S/ 0.30</span>
            <span><strong style={{ color: '#facc15' }}>■ Amarillo:</strong> Solo vs Profundos (S/ 30–100+)</span>
            <span><strong style={{ color: '#94a3b8' }}>■ Gris:</strong> Fold</span>
          </div>
        </div>

        <div className="feedback-box" style={{ marginTop: '0.75rem', borderColor: 'rgba(56, 189, 248, 0.35)' }}>
          <strong style={{ color: '#7dd3fc', fontSize: '0.86rem' }}>
            ¿Por qué tu Cuadrícula 3 tiene menos cartas que una tabla de internet?
          </strong>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            1) En tu mesa no hay ciegas obligatorias que robar con basura (como A5o o K8o). 2) Suelen entrar 4 o 5 amigos por S/ 0.30, donde las cartas sueltas offsuit pierden dinero y brillan las cartas suited y pares (Amarillo) contra pilas profundas.
          </p>
        </div>
      </section>

      <aside className="panel" aria-label="Mapa horario de 3 a 8 jugadores">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Orden Horario (3 a 8 Jugadores)</h2>
          <select
            value={tableSize}
            onChange={(e) => setTableSize(Number(e.target.value))}
            aria-label="Cantidad de jugadores en la mesa"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-strong)',
              borderRadius: '6px',
              padding: '0.3rem 0.55rem',
            }}
          >
            {[3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n} jugadores
              </option>
            ))}
          </select>
        </div>

        <p style={{ margin: '0 0 0.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          {TABLE_CONFIGS[tableSize].note}
        </p>

        <PokerTable
          seats={tableSeats}
          streetLabel={`Mesa de ${tableSize} jugadores`}
          onSeatClick={(seat) => {
            if (seat.grid) setActiveGrid(seat.grid);
          }}
        />

        <p style={{ margin: '0.4rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Haz clic en cualquier asiento para cargar su cuadrícula. El ★ marca el Súper-Botón (último en hablar).
        </p>
      </aside>
    </div>
  );
}
