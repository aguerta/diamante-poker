import { getHandCode, getOpeningTier, RANKS } from '../data/ranges';
import { GridCategory } from '../types/poker';

interface RangeMatrixProps {
  grid: GridCategory;
  highlightedHand?: string;
  selectedHand?: string | null;
  onSelectHand?: (handCode: string) => void;
}

export function RangeMatrix({
  grid,
  highlightedHand,
  selectedHand,
  onSelectHand,
}: RangeMatrixProps) {
  return (
    <div className="matrix-grid" role="grid" aria-label="Cuadrícula de manos 13 por 13">
      {RANKS.map((_, r) =>
        RANKS.map((__, c) => {
          const code = getHandCode(r, c);
          const tier = getOpeningTier(grid, code);
          const tierClass = `tier-${tier}`;
          let title = `${code}: Gris (Fold — sin ciegas, botar es gratis)`;
          if (tier === 'strong') title = `${code}: Verde (Premium — abrir siempre a S/ 0.30)`;
          else if (tier === 'standard') title = `${code}: Azul (Sólida — abrir/pagar S/ 0.30)`;
          else if (tier === 'optional') title = `${code}: Amarilla (Solo contra pilas profundas S/ 30–100+)`;

          const isHighlighted = highlightedHand === code || selectedHand === code;

          return (
            <button
              key={code}
              type="button"
              className={`matrix-cell ${tierClass} ${isHighlighted ? 'highlighted' : ''}`}
              title={title}
              aria-label={title}
              onClick={() => onSelectHand?.(code)}
            >
              {code}
            </button>
          );
        })
      )}
    </div>
  );
}
