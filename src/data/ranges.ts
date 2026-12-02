import {
  Card,
  GridCategory,
  HandTier,
  PositionName,
  Rank,
  Suit,
} from '../types/poker';

export const RANKS: Rank[] = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
export const SUITS: Suit[] = ['s', 'h', 'd', 'c'];

export function getHandCode(row: number, col: number): string {
  const r1 = RANKS[row];
  const r2 = RANKS[col];
  if (row === col) return `${r1}${r2}`;
  if (row < col) return `${r1}${r2}s`;
  return `${r2}${r1}o`;
}

export function handCodeToCards(code: string): [Card, Card] {
  const r1 = code[0] as Rank;
  const r2 = code[1] as Rank;
  const type = code[2];
  if (!type) {
    const s1 = SUITS[Math.floor(Math.random() * 4)];
    const remaining = SUITS.filter((s) => s !== s1);
    const s2 = remaining[Math.floor(Math.random() * remaining.length)];
    return [
      { rank: r1, suit: s1 },
      { rank: r2, suit: s2 },
    ];
  }
  if (type === 's') {
    const s = SUITS[Math.floor(Math.random() * 4)];
    return [
      { rank: r1, suit: s },
      { rank: r2, suit: s },
    ];
  }
  const s1 = SUITS[Math.floor(Math.random() * 4)];
  const remaining = SUITS.filter((s) => s !== s1);
  const s2 = remaining[Math.floor(Math.random() * remaining.length)];
  return [
    { rank: r1, suit: s1 },
    { rank: r2, suit: s2 },
  ];
}

export interface GridDefinition {
  id: GridCategory;
  title: string;
  positionsLabel: string;
  description: string;
  strong: Set<string>;
  standard: Set<string>;
  optional: Set<string>;
}

export const OPENING_GRIDS: Record<GridCategory, GridDefinition> = {
  early: {
    id: 'early',
    title: 'Cuadrícula 1: Inicio de Ronda',
    positionsLabel: '1.º y 2.º en hablar — Rango Apretado',
    description:
      'Sin ciegas obligatorias, botar cartas malas es gratis. Abre a S/ 0.30 con Verdes y Azules; juega Amarillas solo si hay pilas profundas (S/ 30–100+).',
    strong: new Set(['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'KQs', 'JTs', 'AKo', 'AQo']),
    standard: new Set(['88', 'AJs', 'ATs', 'KJs', 'QJs', 'AJo', 'KQo']),
    optional: new Set(['77', '66', '55', '44', '33', '22', 'A5s', 'A4s', 'KTs', 'QTs', 'T9s', '98s', '87s']),
  },
  mid: {
    id: 'mid',
    title: 'Cuadrícula 2: Medio de Ronda',
    positionsLabel: 'Asientos Intermedios (3.º a 6.º)',
    description:
      'Quedan menos rivales por detrás. Se añaden broadways offsuit sólidos (KJo, ATo) y todos los Ases/conectores suited como Amarillas contra pilas profundas.',
    strong: new Set(['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'KQs', 'AKo', 'AQo']),
    standard: new Set([
      '99', '88', '77', 'ATs', 'KJs', 'KTs', 'QJs', 'QTs', 'JTs', 'T9s', '98s',
      'KQo', 'AJo', 'KJo', 'ATo',
    ]),
    optional: new Set([
      '66', '55', '44', '33', '22',
      'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
      'K9s', 'Q9s', 'J9s', 'T8s', '87s', '76s', '65s', '54s',
    ]),
  },
  late: {
    id: 'late',
    title: 'Cuadrícula 3: Final de Ronda',
    positionsLabel: 'Penúltimo y Último ("Súper-Botón")',
    description:
      'Hablas último en las 4 calles. Como NO hay ciegas en el centro, no abras basura (A5o, K8o) para "robar": solo entra con Verdes, Azules o Amarillas contra pilas grandes.',
    strong: new Set(['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'KQs', 'JTs', 'AKo', 'AQo', 'KQo']),
    standard: new Set([
      '99', '88', '77', '66', 'ATs', 'KJs', 'KTs', 'K9s', 'QJs', 'QTs', 'Q9s', 'J9s', 'T9s', '98s',
      'AJo', 'KJo', 'QJo', 'ATo', 'KTo', 'QTo', 'A9o',
    ]),
    optional: new Set([
      '55', '44', '33', '22',
      'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
      'K8s', 'K7s', 'K6s', 'K5s', 'K4s', 'K3s', 'K2s',
      'Q8s', 'Q7s', 'Q6s', 'J8s', 'T8s', '97s', '87s', '86s', '76s', '75s', '65s', '64s', '54s', '43s',
    ]),
  },
};

export function getOpeningTier(grid: GridCategory, handCode: string): HandTier {
  const def = OPENING_GRIDS[grid];
  if (def.strong.has(handCode)) return 'strong';
  if (def.standard.has(handCode)) return 'standard';
  if (def.optional.has(handCode)) return 'optional';
  return 'fold';
}

export type PreflopResponseAction = 'raise_030' | 'call_010' | 'call_030' | '3bet' | 'fold';

export function getPreflopResponse(
  grid: GridCategory,
  handCode: string,
  prevOpen: 'open_010' | 'open_030',
  hasDeepRival: boolean,
  allow3BetOver030 = true
): { action: PreflopResponseAction; reason: string } {
  const tier = getOpeningTier(grid, handCode);

  if (prevOpen === 'open_010') {
    if (tier === 'strong' || tier === 'standard') {
      return {
        action: 'raise_030',
        reason: `Con ${handCode} (mano ${tier === 'strong' ? 'Verde' : 'Azul'}) frente a apertura mínima de S/ 0.10, sube al máximo (S/ 0.30) para inflar el pozo con ventaja y filtrar manos basura.`,
      };
    }
    if (tier === 'optional') {
      if (hasDeepRival && (grid === 'mid' || grid === 'late')) {
        return {
          action: 'call_010',
          reason: `Con ${handCode} (Amarilla) en posición media/final y pilas profundas (S/ 30–100+), pagar S/ 0.10 buscando trío o proyecto a las nuts es muy rentable.`,
        };
      }
      return {
        action: 'fold',
        reason: `Sin pilas profundas (o desde inicio de ronda), ${handCode} (Amarilla) no justifica seguir. Botar es gratis.`,
      };
    }
    return {
      action: 'fold',
      reason: `${handCode} es Gris: bótala sin dudar aunque solo cueste S/ 0.10.`,
    };
  }

  // prevOpen === 'open_030'
  if (tier === 'strong' || tier === 'standard') {
    if (
      allow3BetOver030 &&
      ['AA', 'KK', 'QQ', 'AKs', 'AKo'].includes(handCode)
    ) {
      return {
        action: '3bet',
        reason: `Con ${handCode} (QQ+, AK), si tu mesa permite subir sobre S/ 0.30, haz 3-bet a S/ 0.90–1.20 por valor; si S/ 0.30 es el tope absoluto, paga S/ 0.30.`,
      };
    }
    return {
      action: 'call_030',
      reason: `Con ${handCode} (${tier === 'strong' ? 'Verde' : 'Azul'}), paga los S/ 0.30 con ventaja.`,
    };
  }

  if (tier === 'optional') {
    if (hasDeepRival && grid === 'late') {
      return {
        action: 'call_030',
        reason: `En posición final con al menos un rival profundo (S/ 30–100+) en la mano, ${handCode} (Amarilla) paga S/ 0.30 buscando un monstruo oculto.`,
      };
    }
    return {
      action: 'fold',
      reason: `Si el abridor solo tiene S/ 4–10 (o no estás en posición final con pilas profundas), ${handCode} (Amarilla) es Fold ante S/ 0.30.`,
    };
  }

  return {
    action: 'fold',
    reason: `${handCode} es Gris: Fold disciplinado ante S/ 0.30.`,
  };
}

export interface TableConfig {
  players: number;
  seats: { position: PositionName; grid: GridCategory }[];
  note: string;
}

export const TABLE_CONFIGS: Record<number, TableConfig> = {
  3: {
    players: 3,
    seats: [
      { position: '1.º', grid: 'mid' },
      { position: 'Penúltimo', grid: 'late' },
      { position: 'Súper-BTN', grid: 'late' },
    ],
    note: '3 jugadores: 1.º = Media; 2.º y 3.º = Final (3.º es Súper-Botón). Solo hay 2 rivales.',
  },
  4: {
    players: 4,
    seats: [
      { position: '1.º', grid: 'early' },
      { position: '2.º', grid: 'mid' },
      { position: 'Penúltimo', grid: 'late' },
      { position: 'Súper-BTN', grid: 'late' },
    ],
    note: '4 jugadores: 1.º = Inicio/Media; 2.º = Media; 3.º–4.º = Final.',
  },
  5: {
    players: 5,
    seats: [
      { position: '1.º', grid: 'early' },
      { position: '2.º', grid: 'early' },
      { position: '3.º', grid: 'mid' },
      { position: 'Penúltimo', grid: 'late' },
      { position: 'Súper-BTN', grid: 'late' },
    ],
    note: '5 jugadores: 1.º–2.º = Inicio; 3.º = Media; últimos 2 = Final.',
  },
  6: {
    players: 6,
    seats: [
      { position: '1.º', grid: 'early' },
      { position: '2.º', grid: 'early' },
      { position: '3.º', grid: 'mid' },
      { position: '4.º', grid: 'mid' },
      { position: 'Penúltimo', grid: 'late' },
      { position: 'Súper-BTN', grid: 'late' },
    ],
    note: '6 jugadores: 1.º–2.º = Inicio; 3.º–4.º = Media; últimos 2 = Final.',
  },
  7: {
    players: 7,
    seats: [
      { position: '1.º', grid: 'early' },
      { position: '2.º', grid: 'early' },
      { position: '3.º', grid: 'mid' },
      { position: '4.º', grid: 'mid' },
      { position: '5.º', grid: 'mid' },
      { position: 'Penúltimo', grid: 'late' },
      { position: 'Súper-BTN', grid: 'late' },
    ],
    note: '7 jugadores: 1.º–2.º = Inicio; 3.º–5.º = Media; últimos 2 = Final.',
  },
  8: {
    players: 8,
    seats: [
      { position: '1.º', grid: 'early' },
      { position: '2.º', grid: 'early' },
      { position: '3.º', grid: 'mid' },
      { position: '4.º', grid: 'mid' },
      { position: '5.º', grid: 'mid' },
      { position: '6.º', grid: 'mid' },
      { position: 'Penúltimo', grid: 'late' },
      { position: 'Súper-BTN', grid: 'late' },
    ],
    note: '8 jugadores: 1.º–2.º = Inicio; 3.º–6.º = Media; últimos 2 = Final.',
  },
};

export function pickWeightedHandCode(grid: GridCategory): string {
  const allHands: string[] = [];
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 13; c++) {
      allHands.push(getHandCode(r, c));
    }
  }
  const def = OPENING_GRIDS[grid];
  const interesting = allHands.filter(
    (h) =>
      def.strong.has(h) ||
      def.standard.has(h) ||
      def.optional.has(h) ||
      ['A5o', 'K8o', 'Q9o', '98o', 'Q4s', 'J6s', 'A7o', 'Q5o', 'K9o'].includes(h)
  );
  const pool = Math.random() < 0.78 ? interesting : allHands;
  return pool[Math.floor(Math.random() * pool.length)];
}
