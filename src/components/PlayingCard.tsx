import { Card, Suit } from '../types/poker';

const SUIT_SYMBOLS: Record<Suit, string> = {
  s: '♠',
  h: '♥',
  d: '♦',
  c: '♣',
};

const SUIT_NAMES: Record<Suit, string> = {
  s: 'picas',
  h: 'corazones',
  d: 'diamantes',
  c: 'tréboles',
};

interface PlayingCardProps {
  card: Card;
  fourColor?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PlayingCard({ card, fourColor = false, size = 'md' }: PlayingCardProps) {
  const symbol = SUIT_SYMBOLS[card.suit];
  const sizeClass = size === 'md' ? '' : size;

  return (
    <div
      className={`playing-card ${sizeClass} suit-${card.suit} ${fourColor ? 'four-color' : ''}`}
      aria-label={`${card.rank} de ${SUIT_NAMES[card.suit]}`}
    >
      <div className="card-corner">
        <span className="card-rank">{card.rank}</span>
        <span className="card-suit-mini" aria-hidden="true">
          {symbol}
        </span>
      </div>
      <div className="card-center-suit" aria-hidden="true">
        {symbol}
      </div>
      <div className="card-corner" style={{ alignSelf: 'flex-end', transform: 'rotate(180deg)' }} aria-hidden="true">
        <span className="card-rank">{card.rank}</span>
        <span className="card-suit-mini">{symbol}</span>
      </div>
    </div>
  );
}
