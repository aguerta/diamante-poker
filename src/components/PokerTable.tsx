import { Card, TableSeat } from '../types/poker';
import { PlayingCard } from './PlayingCard';

interface PokerTableProps {
  seats: TableSeat[];
  boardCards?: Card[];
  heroCards?: [Card, Card];
  potLabel?: string;
  streetLabel?: string;
  fourColorDeck?: boolean;
  onSeatClick?: (seat: TableSeat) => void;
}

function getSeatCoords(index: number, total: number): { left: string; top: string } {
  const angleOffset = Math.PI / 2;
  const angle = angleOffset + (index / total) * Math.PI * 2;
  const rx = 48;
  const ry = 49;
  const left = 50 + rx * Math.cos(angle);
  const top = 50 + ry * Math.sin(angle);
  return {
    left: `${left.toFixed(1)}%`,
    top: `${top.toFixed(1)}%`,
  };
}

export function PokerTable({
  seats,
  boardCards = [],
  heroCards,
  potLabel,
  streetLabel,
  fourColorDeck = false,
  onSeatClick,
}: PokerTableProps) {
  const heroIdx = seats.findIndex((s) => s.isHero);
  const orderedSeats =
    heroIdx > 0 ? [...seats.slice(heroIdx), ...seats.slice(0, heroIdx)] : seats;

  return (
    <div className="poker-table-wrap">
      <div className="poker-table-oval">
        <div className="table-center-info">
          {(streetLabel || potLabel) && (
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {streetLabel && <span className="tag diamond">{streetLabel}</span>}
              {potLabel && <span className="pot-badge">{potLabel}</span>}
            </div>
          )}

          {boardCards.length > 0 && (
            <div className="board-cards" aria-label="Cartas comunitarias">
              {boardCards.map((c, idx) => (
                <PlayingCard key={`${c.rank}${c.suit}-${idx}`} card={c} fourColor={fourColorDeck} size="sm" />
              ))}
            </div>
          )}

          {heroCards && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', marginTop: '0.15rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <PlayingCard card={heroCards[0]} fourColor={fourColorDeck} size={boardCards.length > 0 ? 'sm' : 'md'} />
                <PlayingCard card={heroCards[1]} fourColor={fourColorDeck} size={boardCards.length > 0 ? 'sm' : 'md'} />
              </div>
            </div>
          )}
        </div>

        {orderedSeats.map((seat, idx) => {
          const coords = getSeatCoords(idx, orderedSeats.length);
          const statusClass = seat.status ?? 'waiting';
          const pillClass = `seat-pill ${seat.isHero ? 'hero' : ''} ${statusClass}`;

          return (
            <div
              key={`${seat.position}-${idx}`}
              className="seat-node"
              style={{ left: coords.left, top: coords.top }}
            >
              <button
                type="button"
                className={pillClass}
                onClick={() => onSeatClick?.(seat)}
                disabled={!onSeatClick}
                style={{ cursor: onSeatClick ? 'pointer' : 'default' }}
              >
                <div className="seat-pos">
                  {seat.position}
                  {seat.isButton && (
                    <span className="btn-disc" title="Súper-Botón (Último en hablar)">
                      ★
                    </span>
                  )}
                </div>
                {seat.stackSoles !== undefined && (
                  <div className="seat-meta" style={{ color: seat.stackSoles <= 12 ? '#fcd34d' : '#6ee7b7', fontWeight: 600 }}>
                    S/ {seat.stackSoles}
                  </div>
                )}
                {seat.label && <div className="seat-meta">{seat.label}</div>}
                {seat.betSoles !== undefined && seat.betSoles > 0 && (
                  <div className="seat-meta" style={{ color: '#fcd34d', fontWeight: 700 }}>
                    S/ {seat.betSoles.toFixed(2)}
                  </div>
                )}
                {seat.archetype && (
                  <div className="seat-meta" style={{ color: '#7dd3fc' }}>
                    {seat.archetype}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
