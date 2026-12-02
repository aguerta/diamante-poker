import { SkillCategory } from '../types/poker';
import { DIAMOND_QUIZ } from './diamondQuiz';
import { getOpeningTier, getPreflopResponse, OPENING_GRIDS, TABLE_CONFIGS } from './ranges';

export type ExamBlock = 'Bloque A' | 'Bloque B' | 'Bloque C';

export interface ExamQuestion {
  id: string;
  block: ExamBlock;
  category: SkillCategory;
  topic: string;
  question: string;
  options: { key: 'a' | 'b' | 'c' | 'd'; text: string }[];
  correct: 'a' | 'b' | 'c' | 'd';
  explanation: string;
}

// Deterministic FNV-1a hash + Fisher-Yates shuffle so option positions (a/b/c/d) are balanced
function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleOptions(q: ExamQuestion): ExamQuestion {
  // Keep official manual quiz questions in their exact printed order (a, b, c)
  if (q.id.startsWith('oficial-')) return q;

  const keys: ('a' | 'b' | 'c' | 'd')[] = ['a', 'b', 'c', 'd'];
  const correctText = q.options.find((o) => o.key === q.correct)?.text;
  const items = q.options.map((o) => o.text);

  let seed = hashId(q.id);
  for (let i = items.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }

  const newOptions = items.map((text, idx) => ({
    key: keys[idx],
    text,
  }));
  const newCorrectIdx = items.indexOf(correctText ?? items[0]);
  return {
    ...q,
    options: newOptions,
    correct: keys[newCorrectIdx >= 0 ? newCorrectIdx : 0],
  };
}

function buildExamBank(): ExamQuestion[] {
  const bank: ExamQuestion[] = [];

  // 1. Official 15 questions from Section 6.2 (5 Bloque A, 5 Bloque B, 5 Bloque C)
  for (const q of DIAMOND_QUIZ) {
    const block: ExamBlock = q.block.startsWith('Bloque A')
      ? 'Bloque A'
      : q.block.startsWith('Bloque B')
        ? 'Bloque B'
        : 'Bloque C';
    const category: SkillCategory =
      q.id <= 2
        ? 'rfi_early'
        : q.id === 3 || q.id === 4
          ? 'stacks_asymmetric'
          : q.id === 5
            ? 'rfi_late'
            : q.id <= 7
              ? 'math_outs'
              : q.id <= 10
                ? 'postflop_multiway'
                : q.id === 11
                  ? 'postflop_value'
                  : 'postflop_archetypes';
    bank.push({
      id: `oficial-${q.id}`,
      block,
      category,
      topic: 'Quiz Oficial 6.2',
      question: q.question,
      options: q.options,
      correct: q.correct,
      explanation: q.explanation,
    });
  }

  // =========================================================================
  // BLOQUE A (~110 questions): Sin Ciegas, S/ 0.10-0.30, Pilas Asimétricas
  // =========================================================================

  // A1. Preflop Grid Decisions (12 distinct hands x 3 grids = 36 questions)
  const preflopHands = [
    'AKs', 'QQ', 'AJo', '88', '77', 'A5s', 'T9s', '66', 'KJo', 'A4s', 'Q5o', 'K8o',
  ];
  const gridConfigs: { grid: 'early' | 'mid' | 'late'; seatLabel: string; cat: SkillCategory }[] = [
    { grid: 'early', seatLabel: 'Inicio de ronda (1.º en hablar)', cat: 'rfi_early' },
    { grid: 'mid', seatLabel: 'Medio de ronda (4.º en hablar)', cat: 'rfi_mid' },
    { grid: 'late', seatLabel: 'Final de ronda (Súper-Botón)', cat: 'rfi_late' },
  ];

  preflopHands.forEach((hand, hIdx) => {
    gridConfigs.forEach((gc, gIdx) => {
      const tier = getOpeningTier(gc.grid, hand);
      const deepTable = (hIdx + gIdx) % 2 === 0;
      const stackText = deepTable
        ? 'hay 3 amigos con pilas profundas (S/ 60–100)'
        : 'todos los rivales tienen pila corta (S/ 5–8)';

      let correct: 'a' | 'b' | 'c' = 'c';
      let reason = '';
      if (tier === 'strong' || tier === 'standard') {
        correct = 'a';
        reason = `${hand} es ${tier === 'strong' ? 'Verde (Premium)' : 'Azul (Sólida)'} en ${OPENING_GRIDS[gc.grid].title}: abre siempre al máximo (S/ 0.30).`;
      } else if (tier === 'optional') {
        if (deepTable) {
          correct = 'a';
          reason = `${hand} es Amarilla: con pilas profundas (S/ 60–100) conviene entrar por S/ 0.30 buscando trío o proyecto a las nuts.`;
        } else {
          correct = 'c';
          reason = `${hand} es Amarilla: contra pilas cortas (S/ 5–8) el premio máximo es muy chico; bótala.`;
        }
      } else {
        correct = 'c';
        reason = `${hand} es Gris: sin ciegas obligatorias, botar basura es gratis (no abras para "robar").`;
      }

      bank.push({
        id: `pre-${gc.grid}-${hand}-${deepTable ? 'deep' : 'short'}`,
        block: 'Bloque A',
        category: gc.cat,
        topic: 'Cuadrículas Preflop',
        question: `Estás en ${gc.seatLabel} con ${hand} y ${stackText}. Nadie ha apostado aún. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Abrir al máximo (S/ 0.30)' },
          { key: 'b', text: 'Entrar suave (S/ 0.10)' },
          { key: 'c', text: 'Fold (botar)' },
        ],
        correct,
        explanation: reason,
      });
    });
  });

  // A2. Genuine, distinct Preflop Response scenarios (S/ 0.10 & S/ 0.30 & Costo Hundido) (24 questions)
  const responseMatrix: {
    hand: string;
    grid: 'early' | 'mid' | 'late';
    prev: 'open_010' | 'open_030';
    deep: boolean;
    seatName: string;
  }[] = [
    { hand: 'QQ', grid: 'mid', prev: 'open_010', deep: true, seatName: 'Medio (3.º)' },
    { hand: 'AKs', grid: 'late', prev: 'open_010', deep: true, seatName: 'Súper-BTN' },
    { hand: '76s', grid: 'mid', prev: 'open_010', deep: true, seatName: 'Medio (4.º)' },
    { hand: '55', grid: 'late', prev: 'open_010', deep: false, seatName: 'Súper-BTN' },
    { hand: 'K8o', grid: 'late', prev: 'open_010', deep: true, seatName: 'Súper-BTN' },
    { hand: 'AJs', grid: 'mid', prev: 'open_010', deep: false, seatName: 'Medio (3.º)' },
    { hand: '65s', grid: 'late', prev: 'open_010', deep: true, seatName: 'Súper-BTN' },
    { hand: 'A4o', grid: 'late', prev: 'open_010', deep: true, seatName: 'Súper-BTN' },
    { hand: 'AA', grid: 'late', prev: 'open_030', deep: true, seatName: 'Súper-BTN' },
    { hand: 'KK', grid: 'mid', prev: 'open_030', deep: true, seatName: 'Medio (3.º)' },
    { hand: 'AKo', grid: 'late', prev: 'open_030', deep: false, seatName: 'Súper-BTN' },
    { hand: 'AQs', grid: 'mid', prev: 'open_030', deep: true, seatName: 'Medio (4.º)' },
    { hand: 'KQo', grid: 'late', prev: 'open_030', deep: false, seatName: 'Súper-BTN' },
    { hand: 'A4s', grid: 'late', prev: 'open_030', deep: true, seatName: 'Súper-BTN' },
    { hand: '55', grid: 'late', prev: 'open_030', deep: false, seatName: 'Súper-BTN' },
    { hand: '87s', grid: 'mid', prev: 'open_030', deep: true, seatName: 'Medio (3.º)' },
    { hand: '98o', grid: 'late', prev: 'open_030', deep: true, seatName: 'Súper-BTN' },
    { hand: 'ATo', grid: 'late', prev: 'open_030', deep: true, seatName: 'Súper-BTN' },
    { hand: '22', grid: 'late', prev: 'open_030', deep: true, seatName: 'Súper-BTN' },
    { hand: '33', grid: 'late', prev: 'open_030', deep: false, seatName: 'Súper-BTN' },
  ];

  responseMatrix.forEach((rm, idx) => {
    const res = getPreflopResponse(rm.grid, rm.hand, rm.prev, rm.deep, true);
    const stackDesc = rm.deep
      ? 'el abridor tiene pila profunda (S/ 90)'
      : 'el abridor tiene pila corta (S/ 6) y no hay profundos en el pozo';
    const openDesc = rm.prev === 'open_010' ? 'al mínimo (S/ 0.10)' : 'al máximo (S/ 0.30)';

    if (rm.prev === 'open_010') {
      const correct: 'a' | 'b' | 'c' =
        res.action === 'raise_030' ? 'a' : res.action === 'call_010' ? 'b' : 'c';
      bank.push({
        id: `resp-mat-${idx + 1}`,
        block: 'Bloque A',
        category: 'preflop_response',
        topic: 'Respuestas a S/ 0.10',
        question: `Un amigo abrió ${openDesc} y ${stackDesc}. Estás en ${rm.seatName} con ${rm.hand}. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Subir al máximo (S/ 0.30)' },
          { key: 'b', text: 'Pagar S/ 0.10' },
          { key: 'c', text: 'Fold (botar)' },
        ],
        correct,
        explanation: res.reason,
      });
    } else {
      const correct: 'a' | 'b' | 'c' =
        res.action === '3bet' ? 'a' : res.action === 'call_030' ? 'b' : 'c';
      bank.push({
        id: `resp-mat-${idx + 1}`,
        block: 'Bloque A',
        category: 'preflop_response',
        topic: 'Respuestas a S/ 0.30',
        question: `Un amigo abrió ${openDesc} y ${stackDesc}. Estás en ${rm.seatName} con ${rm.hand} (tu mesa permite 3-bet sobre S/ 0.30). ¿Qué haces?`,
        options: [
          { key: 'a', text: '3-Bet a S/ 0.90–1.20' },
          { key: 'b', text: 'Pagar S/ 0.30' },
          { key: 'c', text: 'Fold (botar)' },
        ],
        correct,
        explanation: res.reason,
      });
    }
  });

  // 4 distinct Sunk Cost scenarios
  const sunkHands = [
    { hand: '5♠4♠', stack: 'S/ 6', advice: 'contra un corto de S/ 6 no hay premio para proyectos' },
    { hand: '2♥2♣', stack: 'S/ 5', advice: 'contra S/ 5 hacer set-mining viola la Regla del 15×' },
    { hand: 'Q♣8♦', stack: 'S/ 80', advice: 'Q8o es Gris y suele ir dominada por QJ/KQ' },
    { hand: 'A♠4♦', stack: 'S/ 70', advice: 'A4o es Gris y pierde mucho dinero cuando conecta As con mal kicker' },
  ];
  sunkHands.forEach((sh, idx) => {
    bank.push({
      id: `sunk-cost-${idx + 1}`,
      block: 'Bloque A',
      category: 'preflop_response',
      topic: 'Trampa del Costo Hundido',
      question: `Abriste suave a S/ 0.10 con ${sh.hand} y un rival con ${sh.stack} sube a S/ 0.30. ¿Pagas los S/ 0.20 extra "porque ya puse S/ 0.10"?`,
      options: [
        { key: 'a', text: `Fold: esos S/ 0.10 ya son del pozo; ${sh.advice}` },
        { key: 'b', text: 'Pagar S/ 0.20 siempre para no perder los S/ 0.10 previos' },
        { key: 'c', text: 'Ir all-in en Preflop' },
      ],
      correct: 'a',
      explanation: `Trampa del Costo Hundido: los S/ 0.10 ya no son tuyos. ${sh.advice}.`,
    });
  });

  // A3. Orden Horario 3 a 8 jugadores (18 questions)
  [3, 4, 5, 6, 7, 8].forEach((players) => {
    const cfg = TABLE_CONFIGS[players];
    const indices = [0, Math.floor(cfg.seats.length / 2), cfg.seats.length - 1];
    indices.forEach((sIdx, k) => {
      const seat = cfg.seats[sIdx];
      const gridLabel =
        seat.grid === 'early'
          ? 'Cuadrícula 1: Inicio'
          : seat.grid === 'mid'
            ? 'Cuadrícula 2: Medio'
            : 'Cuadrícula 3: Final';
      const correct: 'a' | 'b' | 'c' =
        seat.grid === 'early' ? 'a' : seat.grid === 'mid' ? 'b' : 'c';

      bank.push({
        id: `pos-${players}p-${k}`,
        block: 'Bloque A',
        category: 'positions',
        topic: 'Orden Horario (3–8p)',
        question: `En una mesa de ${players} jugadores (sin ciegas), te toca hablar en el turno "${seat.position}". ¿Qué cuadrícula usas?`,
        options: [
          { key: 'a', text: 'Cuadrícula 1: Inicio de Ronda' },
          { key: 'b', text: 'Cuadrícula 2: Medio de Ronda' },
          { key: 'c', text: 'Cuadrícula 3: Final de Ronda' },
        ],
        correct,
        explanation: `${cfg.note} Por eso "${seat.position}" usa ${gridLabel}.`,
      });
    });
  });

  // A4. Pilas Asimétricas: Stack Efectivo, 15× y Side Pot (24 questions)
  const stackPairs: [number, number][] = [
    [100, 4], [80, 5], [120, 6], [90, 7], [60, 8], [150, 9], [50, 10], [70, 5.5],
    [110, 6.5], [85, 7.5],
  ];
  stackPairs.forEach(([h, v], idx) => {
    const eff = Math.min(h, v);
    bank.push({
      id: `stack-eff-${idx + 1}`,
      block: 'Bloque A',
      category: 'stacks_asymmetric',
      topic: 'Stack Efectivo',
      question: `Tienes S/ ${h} delante y juegas contra un amigo que tiene S/ ${v}. ¿Cuál es el Stack Efectivo de este duelo?`,
      options: [
        { key: 'a', text: `S/ ${h}` },
        { key: 'b', text: `S/ ${eff}` },
        { key: 'c', text: `S/ ${h + v}` },
      ],
      correct: 'b',
      explanation: `El Stack Efectivo es siempre la pila más pequeña de las dos: S/ ${eff}.`,
    });
  });

  const sidePotCases = [
    { corto: 5, prof: 90, turnBet: 18 },
    { corto: 6, prof: 100, turnBet: 20 },
    { corto: 4, prof: 80, turnBet: 15 },
    { corto: 8, prof: 120, turnBet: 25 },
    { corto: 7, prof: 70, turnBet: 16 },
    { corto: 10, prof: 100, turnBet: 30 },
    { corto: 5.5, prof: 85, turnBet: 22 },
  ];
  sidePotCases.forEach((sp, idx) => {
    bank.push({
      id: `sidepot-${idx + 1}`,
      block: 'Bloque A',
      category: 'stacks_asymmetric',
      topic: 'Pozo Secundario (Side Pot)',
      question: `Un corto (S/ ${sp.corto}) va all-in en el Flop. En el Turn, un amigo profundo (S/ ${sp.prof}) te apuesta S/ ${sp.turnBet} en el Pozo Secundario y solo tienes un par débil. ¿Qué haces?`,
      options: [
        { key: 'a', text: `Fold ante los S/ ${sp.turnBet}: es un duelo profundo aparte contra él` },
        { key: 'b', text: `Pagar S/ ${sp.turnBet} para no perder tu parte del pozo de S/ ${sp.corto}` },
        { key: 'c', text: 'Ir all-in para sacar al corto' },
      ],
      correct: 'a',
      explanation: `El pozo principal de S/ ${sp.corto} ya está cerrado. Todo dinero extra es un duelo profundo aparte: ahorra esos S/ ${sp.turnBet}.`,
    });

    bank.push({
      id: `setmine-15x-${idx + 1}`,
      block: 'Bloque A',
      category: 'stacks_asymmetric',
      topic: 'Regla del 15×',
      question: `Quieres hacer set-mining pagando S/ 0.30 con un par chico contra un solo rival que tiene S/ ${sp.corto} detrás (sin profundos en la mano). ¿Conviene?`,
      options: [
        { key: 'a', text: 'Sí, los pares chicos siempre pagan S/ 0.30' },
        { key: 'b', text: `No: con S/ ${sp.corto} detrás el premio no compensa las 7 de cada 8 veces que fallas` },
        { key: 'c', text: 'Solo si vas all-in preflop' },
      ],
      correct: 'b',
      explanation: `Un par chico liga trío solo el 12% de las veces. Contra S/ ${sp.corto} no hay suficiente premio; necesitas rivales con S/ 20–100+ detrás.`,
    });
  });

  // =========================================================================
  // BLOQUE B (~105 questions): Outs, Pot Odds en Soles, Flop, Multiway, Nuts
  // =========================================================================

  // B1. Outs y Regla del 2 y del 4 (30 questions)
  const outsMatrix = [
    { draw: 'Proyecto de color (9 outs)', outs: 9, x2: '18%', x4: '36%' },
    { draw: 'Escalera abierta (8 outs)', outs: 8, x2: '16%', x4: '32%' },
    { draw: 'Gutshot / escalera interna (4 outs)', outs: 4, x2: '8%', x4: '16%' },
    { draw: 'Combo Draw color + escalera abierta (15 outs)', outs: 15, x2: '30%', x4: '54%' },
    { draw: 'Par de mano buscando trío (2 outs)', outs: 2, x2: '4%', x4: '8%' },
  ];

  outsMatrix.forEach((o, i) => {
    ['Flop con S/ 80 detrás', 'Turn (solo falta el River)'].forEach((streetCtx, sIdx) => {
      bank.push({
        id: `exam-outs-x2-${i}-${sIdx}`,
        block: 'Bloque B',
        category: 'math_outs',
        topic: 'Regla del 2 y del 4',
        question: `En ${streetCtx}, tienes ${o.draw}. ¿Qué probabilidad aproximada usas para decidir si pagas?`,
        options: [
          { key: 'a', text: o.x2 },
          { key: 'b', text: o.x4 },
          { key: 'c', text: `${o.outs * 3}%` },
        ],
        correct: 'a',
        explanation: `Cuando quedan fichas detrás en Flop o estás en el Turn, multiplicas Outs × 2 = ${o.x2}.`,
      });
    });

    [4, 5, 6, 8].forEach((cortoStack, cIdx) => {
      bank.push({
        id: `exam-outs-x4-${i}-${cIdx}`,
        block: 'Bloque B',
        category: 'math_outs',
        topic: 'Regla del 2 y del 4',
        question: `En el Flop vas All-in contra un amigo de pila corta (S/ ${cortoStack}) llevando ${o.draw}. ¿Qué probabilidad aproximada tienes de ligar entre Turn y River?`,
        options: [
          { key: 'a', text: o.x2 },
          { key: 'b', text: o.x4 },
          { key: 'c', text: `${o.outs}%` },
        ],
        correct: 'b',
        explanation: `En All-in en el Flop ves Turn y River garantizados sin pagar más, por lo que aplicas Outs × 4 (${o.x4}).`,
      });
    });
  });

  // B2. Pot Odds en Soles (24 questions)
  const potOddsPairs = [
    { pot: 3, bet: 1, label: '1/3 del pozo', req: '20%' },
    { pot: 6, bet: 2, label: '1/3 del pozo', req: '20%' },
    { pot: 9, bet: 3, label: '1/3 del pozo', req: '20%' },
    { pot: 12, bet: 4, label: '1/3 del pozo', req: '20%' },
    { pot: 15, bet: 5, label: '1/3 del pozo', req: '20%' },
    { pot: 21, bet: 7, label: '1/3 del pozo', req: '20%' },
    { pot: 4, bet: 2, label: '1/2 del pozo', req: '25%' },
    { pot: 8, bet: 4, label: '1/2 del pozo', req: '25%' },
    { pot: 10, bet: 5, label: '1/2 del pozo', req: '25%' },
    { pot: 14, bet: 7, label: '1/2 del pozo', req: '25%' },
    { pot: 20, bet: 10, label: '1/2 del pozo', req: '25%' },
    { pot: 30, bet: 15, label: '1/2 del pozo', req: '25%' },
    { pot: 4, bet: 3, label: '3/4 del pozo', req: '30%' },
    { pot: 8, bet: 6, label: '3/4 del pozo', req: '30%' },
    { pot: 12, bet: 9, label: '3/4 del pozo', req: '30%' },
    { pot: 16, bet: 12, label: '3/4 del pozo', req: '30%' },
    { pot: 20, bet: 15, label: '3/4 del pozo', req: '30%' },
    { pot: 40, bet: 30, label: '3/4 del pozo', req: '30%' },
    { pot: 5, bet: 5, label: 'Pozo completo', req: '33%' },
    { pot: 10, bet: 10, label: 'Pozo completo', req: '33%' },
    { pot: 15, bet: 15, label: 'Pozo completo', req: '33%' },
    { pot: 20, bet: 20, label: 'Pozo completo', req: '33%' },
    { pot: 25, bet: 25, label: 'Pozo completo', req: '33%' },
    { pot: 50, bet: 50, label: 'Pozo completo', req: '33%' },
  ];
  potOddsPairs.forEach((po, idx) => {
    const opts = ['20%', '25%', '30%', '33%'] as const;
    const keys = ['a', 'b', 'c', 'd'] as const;
    const correctIdx = opts.indexOf(po.req as (typeof opts)[number]);
    bank.push({
      id: `exam-potodds-${idx + 1}`,
      block: 'Bloque B',
      category: 'math_pot_odds',
      topic: 'Pot Odds en Soles',
      question: `El pozo es de S/ ${po.pot} y tu rival apuesta S/ ${po.bet} (${po.label}). ¿Qué porcentaje mínimo necesitas para que pagar sea rentable?`,
      options: opts.map((o, i) => ({ key: keys[i], text: o })),
      correct: keys[correctIdx],
      explanation: `S/ ${po.bet} / (S/ ${po.pot} + S/ ${po.bet} + S/ ${po.bet}) = ${po.req}. Apuesta de ${po.label} siempre exige ${po.req}.`,
    });
  });

  // B3. Pot Odds Decisiones en Turn (8 questions)
  const turnDecisions = [
    { pot: 12, bet: 9, draw: 'Escalera abierta (8 outs ≈ 16%)', rem: 'S/ 4', pay: false },
    { pot: 10, bet: 10, draw: 'Proyecto de color (9 outs ≈ 18%)', rem: 'S/ 5', pay: false },
    { pot: 15, bet: 5, draw: 'Proyecto de color al As (9 outs ≈ 18%)', rem: 'S/ 80', pay: true },
    { pot: 12, bet: 6, draw: 'Escalera abierta alta (8 outs ≈ 16%)', rem: 'S/ 6', pay: false },
    { pot: 18, bet: 6, draw: 'Escalera abierta (8 outs ≈ 16%)', rem: 'S/ 90', pay: true },
    { pot: 20, bet: 15, draw: 'Gutshot (4 outs ≈ 8%)', rem: 'S/ 80', pay: false },
    { pot: 16, bet: 12, draw: 'Combo Draw (15 outs ≈ 30%)', rem: 'S/ 90', pay: true },
    { pot: 10, bet: 10, draw: 'Combo Draw (15 outs ≈ 30%) + Par (5 outs)', rem: 'S/ 80', pay: true },
  ];
  turnDecisions.forEach((td, idx) => {
    bank.push({
      id: `exam-turndec-${idx + 1}`,
      block: 'Bloque B',
      category: 'math_pot_odds',
      topic: 'Decisión Pot Odds en Soles',
      question: `En el Turn el pozo es S/ ${td.pot}. Tu rival (con ${td.rem} detrás) apuesta S/ ${td.bet}. Llevas ${td.draw}. ¿Pagas o botas?`,
      options: [
        { key: 'a', text: 'Pagar: las probabilidades y el efectivo detrás lo justifican' },
        { key: 'b', text: 'Fold: no te dan los números ni el premio implícito' },
      ],
      correct: td.pay ? 'a' : 'b',
      explanation: td.pay
        ? `Con ${td.draw} y ${td.rem} detrás frente a S/ ${td.bet} en S/ ${td.pot}, pagar es rentable.`
        : `Frente a S/ ${td.bet} en pozo de S/ ${td.pot}, tu probabilidad no alcanza y con ${td.rem} detrás es Fold claro.`,
    });
  });

  // B4. Flop Textures (12 questions)
  const flopTextures = [
    { board: 'K♠7♥2♦', type: 'Seco', desc: 'Cartas separadas y de distintos palos: pocos proyectos posibles.' },
    { board: 'J♥T♥8♣', type: 'Mojado / Coordinado', desc: 'Cartas conectadas y dos del mismo palo: abundan escaleras y colores.' },
    { board: 'Q♥Q♣5♦', type: 'Emparejado', desc: 'Dos cartas iguales en mesa: excelente para c-bet pequeño en 1 vs 1.' },
    { board: '9♠6♠2♠', type: 'Monocolor', desc: 'Tres cartas del mismo palo: frena con pares simples en multiway.' },
    { board: 'A♦8♣3♥', type: 'Seco', desc: 'Tablero seco alto sin proyectos claros.' },
    { board: 'T♣9♣7♦', type: 'Mojado / Coordinado', desc: 'Tablero muy conectado con proyectos de escalera y color.' },
    { board: '7♠7♦2♣', type: 'Emparejado', desc: 'Tablero emparejado: casi nadie ligó el trío.' },
    { board: 'K♦8♦3♦', type: 'Monocolor', desc: 'Monocolor de diamantes: precaución máxima en pozos de 4–5 personas.' },
    { board: 'Q♠5♥2♣', type: 'Seco', desc: 'Flop seco alto ideal para c-bet en 1 vs 1.' },
    { board: '8♠7♠6♦', type: 'Mojado / Coordinado', desc: 'Flop súper coordinado donde un solo par es muy vulnerable.' },
    { board: 'J♣J♦4♥', type: 'Emparejado', desc: 'Flop emparejado alto.' },
    { board: 'A♥5♥2♥', type: 'Monocolor', desc: 'Flop monocolor al corazón.' },
  ];
  flopTextures.forEach((ft, idx) => {
    const typeKeys: Record<string, 'a' | 'b' | 'c' | 'd'> = {
      Seco: 'a',
      'Mojado / Coordinado': 'b',
      Emparejado: 'c',
      Monocolor: 'd',
    };
    bank.push({
      id: `exam-flop-type-${idx + 1}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'Lectura de Flop',
      question: `El Flop cae ${ft.board}. ¿Cómo lo clasificas en 2 segundos antes de actuar?`,
      options: [
        { key: 'a', text: 'Seco' },
        { key: 'b', text: 'Mojado / Coordinado' },
        { key: 'c', text: 'Emparejado' },
        { key: 'd', text: 'Monocolor' },
      ],
      correct: typeKeys[ft.type],
      explanation: `${ft.type}: ${ft.desc}`,
    });
  });

  // B5. Multiway, C-Bet, Asiento Sándwich y Nuts vs Dominados (26 questions)
  const multiwayHands = [
    { hand: 'K8o', board: 'K-9-4', role1v1: 'Valor moderado (1–2 calles)', roleMW: 'Mano defensiva: pasa y paga 1 apuesta pequeña; bota ante presión', isBig: false },
    { hand: 'AK', board: 'K-9-4', role1v1: '3 calles por valor', roleMW: '1 a 2 calles controlando si la mesa se pone peligrosa', isBig: false },
    { hand: 'QQ', board: 'J-9-6 mojado', role1v1: 'Apuesta fuerte de valor', roleMW: 'Precaución: apuesta 1 vez o controla; bota ante subidas fuertes de un profundo', isBig: false },
    { hand: '98', board: 'K-9-4 (segundo par)', role1v1: 'Pasar y pagar 1–2 veces', roleMW: 'Botar frente a apuestas firmes sin proyecto fuerte', isBig: false },
    { hand: 'AK', board: '9-6-3 (As-alto sin ligar)', role1v1: 'C-Bet selectiva', roleMW: 'Pasar y botar automáticamente si alguien apuesta', isBig: false },
    { hand: 'Trío / Doble par fuerte', board: 'K-9-4', role1v1: 'Valor fuerte', roleMW: 'Apuesta grande directa: cobra de inmediato a todos los pagadores', isBig: true },
  ];
  multiwayHands.forEach((mh, idx) => {
    bank.push({
      id: `exam-mw-role-${idx + 1}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'Multiway 4–6 Jugadores',
      question: `En un pozo de 5 amigos profundos (S/ 80) sobre ${mh.board}, llevas ${mh.hand}. ¿Cuál es tu rol correcto?`,
      options: [
        { key: 'a', text: 'Apostar grande las 3 calles por valor' },
        { key: 'b', text: mh.roleMW },
        { key: 'c', text: 'Ir all-in en el Flop de farol' },
      ],
      correct: mh.isBig ? 'a' : 'b',
      explanation: `En 1 vs 1 sería "${mh.role1v1}", pero en 4–6 jugadores profundos: ${mh.roleMW}.`,
    });
  });

  // C-Bet 1v1 vs Multiway (6)
  [
    { board: 'A♠7♥2♦', players: 2, hand: 'Q♣J♣', cbet: true },
    { board: 'K♦8♣3♥', players: 2, hand: 'A♥J♦', cbet: true },
    { board: 'Q♥Q♣5♦', players: 2, hand: '9♠8♠', cbet: true },
    { board: '9♥6♠4♣', players: 5, hand: 'A♠K♦', cbet: false },
    { board: 'J♦T♣7♥', players: 4, hand: 'A♣Q♠', cbet: false },
    { board: '8♥7♦5♣', players: 5, hand: 'A♦K♣', cbet: false },
  ].forEach((cb, idx) => {
    bank.push({
      id: `exam-cbet-${idx + 1}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'Cuándo hacer C-Bet',
      question: `Abriste a S/ 0.30 con ${cb.hand}. Entraron ${cb.players} jugadores y el Flop cae ${cb.board}. ¿Haces C-Bet?`,
      options: [
        { key: 'a', text: 'Sí: C-Bet de 1/3 a 1/2 del pozo' },
        { key: 'b', text: 'No: Check (y botar sin dolor si apuestan)' },
        { key: 'c', text: 'Overbet 200% del pozo' },
      ],
      correct: cb.cbet ? 'a' : 'b',
      explanation: cb.cbet
        ? `En 1 vs 1 sobre flop seco alto o emparejado (${cb.board}), haz c-bet frecuente de 1/3 a 1/2 pozo.`
        : `En pozos de ${cb.players} personas sin ligar con ${cb.hand}, nunca hagas c-bet con aire.`,
    });
  });

  // Nuts vs Dominados & Asiento Sándwich (14)
  const drawMatchups = [
    { nuts: 'A♠5♠', dom: '7♠5♠', board: 'K♠T♠4♣' },
    { nuts: 'A♦3♦', dom: '6♦3♦', board: 'Q♦J♦2♣' },
    { nuts: 'Q♠J♣', dom: '7♠6♣', board: 'T♦9♥8♠' },
    { nuts: 'A♣7♣', dom: '8♣6♣', board: 'K♣9♣4♦' },
    { nuts: 'A♥9♥', dom: '5♥4♥', board: 'J♥T♥3♠' },
    { nuts: 'A♦2♦', dom: '5♦4♦', board: 'K♦T♦6♣' },
    { nuts: 'A♠8♠', dom: '6♠4♠', board: 'Q♠9♠3♣' },
  ];
  drawMatchups.forEach((dm, idx) => {
    bank.push({
      id: `exam-nuts-good-${idx + 1}`,
      block: 'Bloque B',
      category: 'postflop_draws',
      topic: 'Proyectos Nuts vs Dominados',
      question: `En un pozo de 4–5 personas con S/ 100 en la mesa (flop ${dm.board}), ¿cuál proyecto imprime dinero contra pilas profundas?`,
      options: [
        { key: 'a', text: dm.nuts },
        { key: 'b', text: dm.dom },
        { key: 'c', text: 'Ambos valen exactamente lo mismo' },
      ],
      correct: 'a',
      explanation: `${dm.nuts} apunta a las nuts absolutas; ${dm.dom} sufre de Reverse Implied Odds contra manos superiores.`,
    });

    bank.push({
      id: `exam-sandwich-${idx + 1}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'Asiento Sándwich',
      question: `En ${dm.board} (5-Way), alguien a tu derecha apuesta fuerte y faltan 3 amigos por hablar detrás de ti (Asiento Sándwich). Tienes ${dm.dom}. ¿Qué haces?`,
      options: [
        { key: 'a', text: 'Fold: en el asiento sándwich juega súper cerrado (solo manos fuertes o proyectos a las nuts)' },
        { key: 'b', text: 'Pagar para ver si los de atrás pasan' },
        { key: 'c', text: 'Subir de farol' },
      ],
      correct: 'a',
      explanation: `En el asiento sándwich, pagar con un proyecto dominado (${dm.dom}) te expone a subidas por detrás o a perder media pila dominado.`,
    });
  });

  // =========================================================================
  // BLOQUE C (~100 questions): Bola de Nieve, Donk-Bet, Valor Fino, Arquetipos, Regla 5 & Tilt
  // =========================================================================

  // C1. Efecto Bola de Nieve en Soles (16 questions)
  const snowballCases = [
    { pot: 1.2, hand: '7♠7♥', board: 'J♣7♦3♠', flopBet: 'S/ 1.20', turnBet: 'S/ 3.50', riverBet: 'S/ 9.00' },
    { pot: 1.5, hand: '8♠8♥', board: 'K♣8♦4♠', flopBet: 'S/ 1.50', turnBet: 'S/ 4.00', riverBet: 'S/ 11.00' },
    { pot: 0.9, hand: 'Q♠Q♥', board: 'Q♦9♣2♠', flopBet: 'S/ 0.90', turnBet: 'S/ 2.50', riverBet: 'S/ 7.00' },
    { pot: 1.8, hand: 'A♠K♠', board: 'A♦K♣5♥', flopBet: 'S/ 1.80', turnBet: 'S/ 5.00', riverBet: 'S/ 14.00' },
    { pot: 1.2, hand: '5♣5♦', board: 'T♠5♥3♣', flopBet: 'S/ 1.00', turnBet: 'S/ 3.00', riverBet: 'S/ 8.50' },
    { pot: 1.5, hand: '9♦9♣', board: 'A♠9♥4♦', flopBet: 'S/ 1.50', turnBet: 'S/ 4.20', riverBet: 'S/ 12.00' },
    { pot: 0.6, hand: 'J♠J♦', board: 'J♣6♥2♦', flopBet: 'S/ 0.60', turnBet: 'S/ 1.80', riverBet: 'S/ 5.00' },
    { pot: 1.2, hand: 'K♦Q♦', board: 'K♠Q♣7♥', flopBet: 'S/ 1.20', turnBet: 'S/ 3.60', riverBet: 'S/ 10.00' },
  ];
  snowballCases.forEach((sb, idx) => {
    bank.push({
      id: `exam-snowball-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_value',
      topic: 'Efecto Bola de Nieve',
      question: `Pozo de S/ ${sb.pot.toFixed(2)} contra un Calling Station con S/ 90 detrás. Ligas monstruo (${sb.hand} en ${sb.board}). ¿Qué línea activa la Bola de Nieve?`,
      options: [
        { key: 'a', text: `Apostar grande 75–100% en las 3 calles (${sb.flopBet} → ${sb.turnBet} → ${sb.riverBet})` },
        { key: 'b', text: 'Pasar Flop y Turn para no asustarlo y apostar S/ 1.00 en River' },
        { key: 'c', text: 'Apostar S/ 0.20 en Flop y pasar Turn' },
      ],
      correct: 'a',
      explanation: `Como el pozo empieza chico por el tope de S/ 0.30, apostar 75–100% desde el Flop es indispensable para cobrar S/ 15–25+ a un pagador.`,
    });

    bank.push({
      id: `exam-no-slowplay-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_value',
      topic: 'Cero Slowplay vs Pagadores',
      question: `Con ${sb.hand} en ${sb.board} frente a un pagador de S/ 90, ¿por qué hacer trampa (slowplay) pasando en el Flop te cuesta dinero?`,
      options: [
        { key: 'a', text: 'Porque el rival es inelástico al precio y pagará S/ 1.20 igual que S/ 0.30; dejar el pozo chico te impide cobrar grande en River' },
        { key: 'b', text: 'Porque los tríos pierden valor si no apuestas' },
        { key: 'c', text: 'Porque es obligatorio apostar en el Flop por reglas de mesa' },
      ],
      correct: 'a',
      explanation: 'Los pagadores deciden mirando solo sus cartas: cada céntimo que no cobras en el Flop te cuesta varios Soles en el River.',
    });
  });

  // C2. Valor Fino (Thin Value) en el River (12 questions)
  const thinValueCases = [
    { pot: 6, hand: 'K♠J♦ en K♣9♥4♠2♦5♣' },
    { pot: 10, hand: 'A♣T♦ en A♠8♥3♣2♦7♠' },
    { pot: 14, hand: 'Q♥J♣ en Q♦7♣4♠2♥9♦' },
    { pot: 20, hand: 'J♠T♥ en J♣6♦3♠2♣8♥' },
    { pot: 8, hand: 'A♦9♣ en A♥7♠4♦2♣5♠' },
    { pot: 12, hand: 'K♥T♠ en K♦8♣2♥3♠6♦' },
  ];
  thinValueCases.forEach((tv, idx) => {
    const low = (tv.pot * 0.3).toFixed(2);
    const high = (tv.pot * 0.4).toFixed(2);
    bank.push({
      id: `exam-thin-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_value',
      topic: 'Valor Fino (Thin Value)',
      question: `Pozo de S/ ${tv.pot} en el River sobre mesa tranquila. Llevas ${tv.hand} (par alto con kicker medio). ¿Qué apuesta de Valor Fino haces?`,
      options: [
        { key: 'a', text: `30–40% del pozo (S/ ${low}–${high}) para que paguen segundos/terceros pares` },
        { key: 'b', text: `Pozo completo (S/ ${tv.pot}) para que boten los peores y paguen solo los mejores` },
        { key: 'c', text: 'Check siempre por miedo' },
      ],
      correct: 'a',
      explanation: `Sección 4.3: Con valor fino apuesta 30–40% del pozo (S/ ${low}–${high}) para cobrarle a manos ligeramente peores.`,
    });

    bank.push({
      id: `exam-thin-why-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_value',
      topic: 'Por qué Valor Fino',
      question: `Con ${tv.hand} en pozo de S/ ${tv.pot}, ¿qué pasa si apuestas el pozo completo (S/ ${tv.pot}) en el River en lugar de 30–40%?`,
      options: [
        { key: 'a', text: 'Haces que los pares peores boten y solo te paguen manos mejores (doble par o trío)' },
        { key: 'b', text: 'Te pagan con aire total' },
        { key: 'c', text: 'No cambia nada' },
      ],
      correct: 'a',
      explanation: 'Las apuestas gigantes en River con mano media aíslan contra lo que te gana; la apuesta pequeña de 30–40% invita a pagar a segundos pares curiosos.',
    });
  });

  // C3. Donk-Bet Multiway & Farol Puro vs Semifarol (16 questions)
  const donkCases = ['7♥6♣4♥', 'J♠T♠8♣', '9♦8♦5♣', 'Q♥J♥6♠', 'T♣8♣6♦', '6♠5♠3♥'];
  donkCases.forEach((board, idx) => {
    bank.push({
      id: `exam-donk-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_value',
      topic: 'Donk-Bet Multiway',
      question: `Pozo de 5 amigos (S/ 1.50). Ligas trío o doble par en el flop mojado ${board} y hablas primero. ¿Qué haces?`,
      options: [
        { key: 'a', text: 'Donk-Bet directo del 80–100% del pozo (S/ 1.20–1.50) para no regalar carta gratis' },
        { key: 'b', text: 'Pasar siempre para intentar check-raise' },
        { key: 'c', text: 'Apostar S/ 0.10' },
      ],
      correct: 'a',
      explanation: `En pozos de 5 personas muchas veces los 4 rivales pasan atrás. Sal apostando 80–100% directo (Donk-Bet).`,
    });
  });

  const bluffQuestions = [
    { q: 'Tienes aire total en el River contra un Calling Station de S/ 80. ¿Haces farol puro de S/ 15?', c: 'b', o1: 'Apostar S/ 15 para representarle color', o2: 'Check/Rendirse: elimina faroles puros contra pagadores', o3: 'Apostar S/ 40 all-in', exp: 'Regla de Oro 3: los Calling Stations no botan pares; elimina los faroles puros contra ellos.' },
    { q: 'Tienes aire total en el River contra un corto de S/ 4 al que le quedan S/ 1.50 detrás. ¿Haces farol?', c: 'b', o1: 'Apostar S/ 1.50 de farol', o2: 'Cero faroles contra pilas cortas enganchadas al pozo', o3: 'Subir fuerte', exp: 'Un corto enganchado al pozo nunca bota en el River.' },
    { q: '¿En qué única situación puntual puede servir un farol puro pequeño?', c: 'a', o1: 'Contra un Nit miedoso cuando toda la mesa pasó mostrando debilidad total en todas las calles', o2: 'Contra un Calling Station en 4-Way', o3: 'Contra un Maníaco en el River', exp: 'Sección 4.1.1: Solo puntualmente contra un Nit cuando hubo debilidad total en todas las calles.' },
    { q: 'Llevas proyecto de color al As + escalera abierta (15 outs) en el Flop en posición contra un rival profundo. ¿Qué jugada es?', c: 'a', o1: 'Semifarol: ganas si bota ahora o si ligas tu monstruo en Turn/River', o2: 'Farol puro sin mejora', o3: 'Fold por no tener par', exp: 'El semifarol con 8–15 outs a las nuts te da dos vías de victoria.' },
    { q: '¿Cuál es la diferencia práctica entre un farol puro y un semifarol?', c: 'b', o1: 'Ninguna', o2: 'El semifarol tiene 8–15 outs a las nuts para mejorar si le pagan; el farol puro tiene 0% de mejora', o3: 'El semifarol solo se hace en el River', exp: 'Sección 4.1.1: El semifarol se hace en Flop/Turn con proyecto fuerte.' },
    { q: '¿Dónde conviene usar el semifarol según el manual?', c: 'a', o1: 'En posición (IP) contra pilas profundas con 8–15 outs a las nuts', o2: 'Fuera de posición contra 4 cortos', o3: 'En el River con 7-2 offsuit', exp: 'Sección 4.1.1: En posición contra pilas profundas.' },
    { q: 'Si llevas proyecto de color bajo (7-5) en 5-Way profundo, ¿conviene hacer semifarol grande?', c: 'b', o1: 'Sí, siempre', o2: 'No: los proyectos dominados en 5-Way son trampas; prefiere semifaroles a las nuts', o3: 'Sí, all-in preflop', exp: 'Regla de Oro 4 + 4.1.1: Usa semifaroles con proyectos a las nuts.' },
    { q: 'Un Calling Station te paga Flop y Turn en J-8-3-2 y pasa en River cuando tú llevas A-Q sin conectar. ¿Qué haces?', c: 'b', o1: 'Disparar tercer barril de farol (S/ 15)', o2: 'Check: no quemes fichas faroleando a quien no sabe botar', o3: 'Apostar S/ 30', exp: 'Ahorras muchísimo dinero rindiéndote en River contra pagadores cuando no conectaste.' },
    { q: '¿Por qué no debes convertirte en un robot que SOLO apuesta con las nuts?', c: 'a', o1: 'Porque si nunca apuestas sin mano hecha dejarán de pagarte; los semifaroles selectivos mantienen el equilibrio', o2: 'Porque está prohibido', o3: 'Porque hay que farolear cada mano', exp: 'Sección 4.1.1: Matiz Diamante — usa semifaroles selectivos con proyectos fuertes.' },
    { q: 'Contra un rival profundo en Flop T♠9♠2♣, tienes A♠Q♠ (12+ outs a las nuts) en el Súper-Botón. ¿Cómo juegas?', c: 'a', o1: 'Apostar/subir en Semifarol con proyecto a las nuts', o2: 'Fold inmediato', o3: 'Solo check-fold', exp: 'Proyecto a las nuts en posición contra pila profunda es el mejor candidato para semifarol.' },
  ];
  bluffQuestions.forEach((bq, idx) => {
    bank.push({
      id: `exam-bluff-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_value',
      topic: 'Farol Puro vs Semifarol',
      question: bq.q,
      options: [
        { key: 'a', text: bq.o1 },
        { key: 'b', text: bq.o2 },
        { key: 'c', text: bq.o3 },
      ],
      correct: bq.c as 'a' | 'b' | 'c',
      explanation: bq.exp,
    });
  });

  // C4. Arquetipos (Calling Station, Nit, Maníaco, TAG) & Regla 5 (28 questions)
  const archetypes = [
    {
      name: 'Calling Station',
      trait: 'entra a casi todos los flops por S/ 0.10–0.30 y paga con cualquier par hasta el River',
      plan: 'Cero faroles puros; apuesta 75–100% con valor en 3 calles y bota si te sube en el River',
    },
    {
      name: 'Nit',
      trait: 'bota el 85% de sus manos preflop y solo apuesta cuando ligó un monstruo',
      plan: 'Presiónalo en botes chicos 1 vs 1 (c-bet frecuente) y bota todo salvo monstruos si te sube fuerte',
    },
    {
      name: 'Maníaco (LAG extremo)',
      trait: 'abre siempre a S/ 0.30, mete apuestas exageradas y farolea proyectos fallidos en 3 calles',
      plan: 'Excepción Regla 5: paga más ligero con pares altos fuertes (cazafaroles) en lugar de subirle',
    },
    {
      name: 'TAG (Tight-Aggressive)',
      trait: 'selecciona bien sus manos sin entrar con basura y apuesta con sentido',
      plan: 'Evita guerras de ego sin posición y concéntrate en cobrarles a pagadores y maníacos profundos',
    },
  ];
  archetypes.forEach((arch, idx) => {
    bank.push({
      id: `exam-arch-id-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Identificar Arquetipo',
      question: `Un amigo ${arch.trait}. ¿Qué arquetipo es y cómo lo explotas?`,
      options: [
        { key: 'a', text: `${arch.name}: ${arch.plan}` },
        { key: 'b', text: 'Farolearle en todas las calles sin cartas' },
        { key: 'c', text: 'Entrar con basura a S/ 0.10 para confundirlo' },
      ],
      correct: 'a',
      explanation: `Perfil ${arch.name}: ${arch.plan}.`,
    });

    bank.push({
      id: `exam-arch-mistake-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Error Típico vs Arquetipo',
      question: `¿Cuál es el error más costoso contra un ${arch.name}?`,
      options: [
        {
          key: 'a',
          text:
            arch.name === 'Calling Station'
              ? 'Intentar faroles puros o apostar pequeño por miedo a espantarlo'
              : arch.name === 'Nit'
                ? 'Pagarle por curiosidad cuando de pronto sube fuerte en Turn o River'
                : arch.name === 'Maníaco (LAG extremo)'
                  ? 'Subirle con tu par alto (espantando sus faroles) o botar por miedo'
                  : 'Meterse en guerras de ego fuera de posición contra él',
        },
        { key: 'b', text: 'Subir con AA a S/ 0.30 en Preflop' },
        { key: 'c', text: 'Contar los outs en 3 segundos' },
      ],
      correct: 'a',
      explanation: `Contra ${arch.name}, el plan óptimo es: ${arch.plan}.`,
    });
  });

  const riverBoards = [
    { hand: 'A♠Q♥', board: 'Q♦8♣4♠2♥9♣', pot: 18, bet: 10, raiseTo: 32 },
    { hand: 'A♥K♣', board: 'K♠8♦4♣2♥T♠', pot: 14, bet: 8, raiseTo: 26 },
    { hand: 'K♦Q♦', board: 'K♣7♥3♠2♦J♣', pot: 16, bet: 10, raiseTo: 30 },
    { hand: 'A♣J♦', board: 'A♠T♥6♣2♦9♠', pot: 15, bet: 9, raiseTo: 30 },
    { hand: 'Q♠J♠', board: 'Q♣7♦3♥2♠8♣', pot: 12, bet: 7, raiseTo: 22 },
  ];
  riverBoards.forEach((rb, idx) => {
    bank.push({
      id: `exam-river-pasivo-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Regla de Oro 5 (River)',
      question: `Llevas ${rb.hand} (par alto) en ${rb.board} con S/ 80 detrás. Pozo S/ ${rb.pot}. Apuestas S/ ${rb.bet} en el River y un amigo pasivo te sube a S/ ${rb.raiseTo}. ¿Qué haces?`,
      options: [
        { key: 'a', text: 'Fold disciplinado (casi nunca farolea ahí)' },
        { key: 'b', text: 'Call por curiosidad' },
        { key: 'c', text: 'Resubir all-in' },
      ],
      correct: 'a',
      explanation: `Regla de Oro 5: cuando un rival pasivo paga Flop y Turn y sube grande en el River, casi siempre lleva doble par, trío o escalera.`,
    });

    bank.push({
      id: `exam-river-maniac-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Excepción Regla 5 (Maníaco)',
      question: `Misma mano (${rb.hand} en ${rb.board}), pero el rival es el Maníaco confirmado de la mesa y te mete S/ ${rb.raiseTo} en el River. ¿Qué haces?`,
      options: [
        { key: 'a', text: 'Call tranquilo (cazafaroles) sin resubirle' },
        { key: 'b', text: 'Fold inmediato por la Regla 5' },
        { key: 'c', text: 'Resubir para que bote sus faroles' },
      ],
      correct: 'a',
      explanation: `Excepción a la Regla 5: contra un Maníaco confirmado, actúa como cazafaroles con tu par alto fuerte sin resubirle.`,
    });
  });

  // Filtro de oro AQ en Q-8-4 vs Nit vs Maníaco + AA disciplina profunda (6)
  bank.push(
    {
      id: 'filtro-oro-nit',
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Filtro de Oro (Módulo 5)',
      question: 'Tienes A♠Q♥ en flop Q♦8♣4♠ (pilas de S/ 80). Un Nit miedoso te sube fuerte en el Turn. ¿Qué haces?',
      options: [
        { key: 'a', text: 'Fold disciplinado (tiene trío o KK/AA)' },
        { key: 'b', text: 'Pagar para ver si farolea' },
        { key: 'c', text: 'Resubir all-in' },
      ],
      correct: 'a',
      explanation: 'Filtro de oro: contra un Nit que te sube fuerte en Turn o River, Fold disciplinado.',
    },
    {
      id: 'filtro-oro-maniac',
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Filtro de Oro (Módulo 5)',
      question: 'Misma mano (A♠Q♥ en Q♦8♣4♠, S/ 80 detrás), pero el Maníaco de la mesa dispara tres barriles. ¿Qué haces?',
      options: [
        { key: 'a', text: 'Call tranquilo para cazar sus faroles y sus Q débiles' },
        { key: 'b', text: 'Fold en el Turn' },
        { key: 'c', text: 'Resubir fuerte en el River' },
      ],
      correct: 'a',
      explanation: 'Filtro de oro: contra un Maníaco que dispara tres barriles, Call tranquilo sin espantarlo.',
    },
    {
      id: 'deep-aa-976',
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Disciplina en Pilas Profundas',
      question: 'Llevas A♠A♥ con S/ 100 detrás en 9♠7♠6♠2♣T♦. Un profundo pasivo te sube S/ 18 en Turn y va all-in por S/ 65 en River. ¿Qué haces?',
      options: [
        { key: 'a', text: 'Fold: en pilas de S/ 100 un solo par no aguanta S/ 80+ de presión en mesa súper mojada' },
        { key: 'b', text: 'Call: nunca se botan Ases' },
        { key: 'c', text: 'Pagar por curiosidad' },
      ],
      correct: 'a',
      explanation: 'Módulo 2.2: Nunca arriesgues S/ 60–100 con un solo par ante presión gigante de un profundo pasivo.',
    },
    {
      id: 'deep-kk-qjt',
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Disciplina en Pilas Profundas',
      question: 'Llevas K♠K♥ en Q♥J♥T♣4♦2♠ con S/ 90 detrás y dos rivales profundos van all-in en el Turn. ¿Qué haces?',
      options: [
        { key: 'a', text: 'Fold disciplinado: tu overpair va aplastado por escaleras, tríos o dobles pares' },
        { key: 'b', text: 'Pagar all-in porque tengo Reyes' },
        { key: 'c', text: 'Pagar solo si estoy en el Súper-Botón' },
      ],
      correct: 'a',
      explanation: 'En pozos multiway con pilas profundas sobre mesa súper coordinada, un solo par (aunque sea KK) debe botarse ante acción extrema.',
    }
  );

  // C5. Control Mental, Tilt, Sentarse Profundo, Checklist 3s (14 questions)
  const mentalQuestions: Omit<ExamQuestion, 'block' | 'category'>[] = [
    {
      id: 'mental-1',
      topic: 'Sentarse Profundo',
      question: 'En tu mesa varios amigos tienen S/ 100. ¿Por qué conviene "sentarse profundo" (ej. S/ 50–100 si te es cómodo) en vez de entrar con S/ 10?',
      options: [
        { key: 'a', text: 'Porque nunca puedes ganar más dinero del que tú mismo tienes en la mesa cuando ligas un monstruo' },
        { key: 'b', text: 'Para poder farolear más fácil' },
        { key: 'c', text: 'No hay ninguna diferencia' },
      ],
      correct: 'a',
      explanation: 'Sentarte profundo te permite cobrarle completo al amigo de S/ 100 cuando te salga un monstruo.',
    },
    {
      id: 'mental-2',
      topic: 'Control Mental y Marcador',
      question: 'Vas ganando S/ 60 en la noche. ¿Justifica eso entrar a S/ 0.30 con 9♠4♦ para "divertirse"?',
      options: [
        { key: 'a', text: 'No: cada mano es independiente; no cambies tu plan por el marcador del día' },
        { key: 'b', text: 'Sí, estás jugando con dinero ganado' },
        { key: 'c', text: 'Solo si abres a S/ 0.10' },
      ],
      correct: 'a',
      explanation: 'Sección 5.1: Cada mano es independiente. Ir ganando S/ 60 no justifica entrar con basura.',
    },
    {
      id: 'mental-3',
      topic: 'Control Mental y Marcador',
      question: 'Vas perdiendo S/ 20 en la noche. ¿Justifica eso pagar una subida imposible de S/ 35 en el River con tercer par?',
      options: [
        { key: 'a', text: 'No: ir perdiendo no convierte una mala jugada en rentable; respeta la Regla 5' },
        { key: 'b', text: 'Sí, para recuperar los S/ 20 rápido' },
        { key: 'c', text: 'Sí, si el rival es un Nit' },
      ],
      correct: 'a',
      explanation: 'Sección 5.1: Perder S/ 20 no justifica pagar una subida imposible en el River.',
    },
    {
      id: 'mental-4',
      topic: 'Efectivo Cómodo',
      question: '¿Qué pasa psicológicamente si te sientas con efectivo que te duele perder?',
      options: [
        { key: 'a', text: 'Te vuelves un Nit predecible y dejas de apostar grande cuando tienes la mejor mano' },
        { key: 'b', text: 'Juegas automáticamente mejor' },
        { key: 'c', text: 'Ganas más faroles' },
      ],
      correct: 'a',
      explanation: 'Sección 5.1: Juega con efectivo que no te duela perder para poder aplicar la Bola de Nieve sin miedo.',
    },
    {
      id: 'mental-5',
      topic: 'Checklist de 3 Segundos',
      question: 'Según el Checklist de 3 Segundos del Anexo A, ¿cuáles son los ÚNICOS dos motivos buenos para poner fichas?',
      options: [
        { key: 'a', text: 'Valor (que pague algo peor) o Semifarol fuerte' },
        { key: 'b', text: 'Curiosidad o proteger los S/ 0.10 que ya pusiste' },
        { key: 'c', text: 'Recuperar lo perdido o aburrimiento' },
      ],
      correct: 'a',
      explanation: 'Anexo A: Valor o semifarol fuerte. Nunca por costo hundido de S/ 0.10 ni por curiosidad.',
    },
    {
      id: 'mental-6',
      topic: 'Checklist de 3 Segundos',
      question: '¿Qué es lo PRIMERO que revisas en el Checklist de 3 Segundos antes de poner efectivo?',
      options: [
        { key: 'a', text: '¿Cuál es el Stack Efectivo de los rivales y cuántos somos en el pozo?' },
        { key: 'b', text: 'Cuánto voy ganando o perdiendo hoy' },
        { key: 'c', text: 'Si mis cartas son del mismo color aunque sean 7-2' },
      ],
      correct: 'a',
      explanation: 'Anexo A paso 1: Stack Efectivo (cortos vs profundos) y cantidad de jugadores (1v1 vs 4+).',
    },
    {
      id: 'mental-7',
      topic: 'Detectar el Tilt',
      question: 'Pierdes S/ 40 por un Bad Beat (tu AA perdió contra 77 en el River) y sientes rabia. ¿Qué haces?',
      options: [
        { key: 'a', text: 'Pausa de 5 minutos o retírate por la noche para proteger tus ganancias' },
        { key: 'b', text: 'Subir S/ 0.30 todas las manos siguientes' },
        { key: 'c', text: 'Meter all-in a ciegas en el siguiente Flop' },
      ],
      correct: 'a',
      explanation: 'El tilt destruye en minutos la ventaja construida en toda la noche.',
    },
    {
      id: 'mental-8',
      topic: 'Etiquetar Rivales',
      question: 'En los primeros 20 minutos de partida, ¿qué dos etiquetas mentales debes ponerle a cada amigo?',
      options: [
        { key: 'a', text: 'Su pila (corto o profundo) y su estilo (Calling Station, Nit, Maníaco o TAG)' },
        { key: 'b', text: 'Su ropa y su bebida' },
        { key: 'c', text: 'Solo si abre a S/ 0.10 o S/ 0.30' },
      ],
      correct: 'a',
      explanation: 'Módulo 5: Etiqueta siempre pila + arquetipo en los primeros 20 minutos.',
    },
    {
      id: 'mental-9',
      topic: 'Filosofía Macro > Micro',
      question: '¿Por qué es inútil copiar faroles sofisticados de profesionales (solvers) en tu partida casual con amigos?',
      options: [
        { key: 'a', text: 'Porque un amigo curioso paga con cualquier par "para ver qué tenías", haciendo que esos faroles pierdan dinero' },
        { key: 'b', text: 'Porque están prohibidos en mesas caseras' },
        { key: 'c', text: 'Porque los solvers solo sirven en torneos' },
      ],
      correct: 'a',
      explanation: 'Prefacio: Contra pagadores curiosos, la ventaja viene de macro limpia + valor grande, no faroles sofisticados.',
    },
    {
      id: 'mental-10',
      topic: 'Ventaja del Súper-Botón',
      question: 'En tu mesa sin ciegas, ¿por qué el último asiento del reloj horario es un "Súper-Botón"?',
      options: [
        { key: 'a', text: 'Porque ve lo que hicieron todos antes de arriesgar su dinero incluso en Preflop (sin cierre de ciegas)' },
        { key: 'b', text: 'Porque recibe 3 cartas en vez de 2' },
        { key: 'c', text: 'Porque no paga en el River' },
      ],
      correct: 'a',
      explanation: 'Prefacio / 0.4: Al no haber ciegas que cierren la ronda, el último en hablar tiene posición absoluta en las 4 calles.',
    },
  ];
  mentalQuestions.forEach((mq) => {
    bank.push({
      ...mq,
      block: 'Bloque C',
      category: 'postflop_archetypes',
    });
  });

  // Deduplicate by id and deterministically shuffle options so a/b/c/d are balanced
  const seen = new Set<string>();
  return bank
    .filter((q) => {
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    })
    .map(shuffleOptions);
}

export const EXAM_BANK: ExamQuestion[] = buildExamBank();
