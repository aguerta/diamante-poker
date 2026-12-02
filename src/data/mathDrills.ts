import { Card, SkillCategory } from '../types/poker';

export interface MathQuestion {
  id: string;
  category: Extract<SkillCategory, 'stacks_asymmetric' | 'math_outs' | 'math_pot_odds'>;
  title: string;
  contextBadge: string;
  heroCards?: [Card, Card];
  boardCards?: Card[];
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
  formulaNote: string;
}

const BASE_MATH_QUESTIONS: MathQuestion[] = [
  {
    id: 'stack-efectivo-basico',
    category: 'stacks_asymmetric',
    title: 'Concepto Rey: Stack Efectivo',
    contextBadge: 'Pilas Asimétricas · Módulo 2.1',
    prompt:
      'Tienes S/ 100 delante en la mesa y entras en un duelo contra un amigo que solo tiene S/ 7. ¿Cuál es el Stack Efectivo de esa mano?',
    options: [
      { id: 'a', label: 'S/ 100' },
      { id: 'b', label: 'S/ 53.50' },
      { id: 'c', label: 'S/ 7' },
    ],
    correctId: 'c',
    explanation:
      'Entre tú y un rival, el Stack Efectivo es siempre la pila más pequeña de las dos. Nadie puede ganar ni perder más de S/ 7 en ese duelo.',
    formulaNote: 'Stack Efectivo = mín(S/ 100, S/ 7) = S/ 7',
  },
  {
    id: 'regla-15x-set-mining',
    category: 'stacks_asymmetric',
    title: 'La Regla del 15× para Set-Mining',
    contextBadge: 'Pilas Asimétricas · Módulo 2.2',
    heroCards: [
      { rank: '4', suit: 's' },
      { rank: '4', suit: 'd' },
    ],
    prompt:
      'Tres amigos de pila corta (S/ 5 a S/ 7 cada uno) entran a S/ 0.30 y el único profundo botó. Estás en el Súper-Botón con 4♠4♦. ¿Pagas S/ 0.30?',
    options: [
      { id: 'a', label: 'Pagar S/ 0.30 (son solo 30 céntimos y hay 3 rivales)' },
      { id: 'b', label: 'Fold: contra varios cortos el premio máximo es muy chico para buscar trío' },
    ],
    correctId: 'b',
    explanation:
      'Un par chico liga trío solo 1 de cada 8 veces (12%). Para que pagar S/ 0.30 sea rentable necesitas al menos 15× detrás (idealmente S/ 20–100+). Contra cortos de S/ 5–7 bota pares chicos.',
    formulaNote: '15 × S/ 0.30 = S/ 4.50 mínimo teórico (ideal S/ 20–100+)',
  },
  {
    id: 'side-pot-carlos-luis',
    category: 'stacks_asymmetric',
    title: 'Pozo Secundario (Side Pot) en Mesa Mixta',
    contextBadge: 'Mesa Mixta · Módulo 2.2',
    heroCards: [
      { rank: 'K', suit: 'h' },
      { rank: '9', suit: 'c' },
    ],
    boardCards: [
      { rank: 'K', suit: 'd' },
      { rank: 'Q', suit: 's' },
      { rank: 'J', suit: 'h' },
      { rank: 'T', suit: 'c' },
    ],
    prompt:
      'Luis (S/ 5) fue all-in en el Flop (pozo principal S/ 15). En el Turn, Carlos (S/ 100) te apuesta S/ 20 adicionales en un Pozo Secundario solo entre tú (S/ 100) y él. Llevas K-9 (par débil). ¿Qué haces?',
    options: [
      { id: 'a', label: 'Fold ante los S/ 20: pierdes tu parte del pozo principal pero te ahorras S/ 20 contra Carlos' },
      { id: 'b', label: 'Pagar S/ 20 para no perder el pozo principal de Luis' },
    ],
    correctId: 'a',
    explanation:
      'Cuando Luis ya está all-in, todo el dinero extra contra Carlos es un duelo profundo aparte. No regales S/ 20–40 con un par débil solo por sacar al corto.',
    formulaNote: 'Side Pot = duelo profundo aparte',
  },
  {
    id: 'cortos-par-alto',
    category: 'stacks_asymmetric',
    title: 'Escenario A: Contra Pilas Cortas (S/ 4–10)',
    contextBadge: 'Pilas Cortas · Módulo 2.2',
    heroCards: [
      { rank: 'A', suit: 'k' as never },
    ].slice(0, 0) as never,
    boardCards: undefined,
    prompt:
      'Un amigo con pila corta (S/ 6) metió S/ 3 en el Flop y le quedan S/ 3. Tienes aire total. ¿Intentas un farol en el Turn?',
    options: [
      { id: 'a', label: 'Cero faroles: está enganchado al pozo (Pot Committed) y nunca va a botar' },
      { id: 'b', label: 'Apostar sus últimos S/ 3 para hacerlo botar' },
    ],
    correctId: 'a',
    explanation:
      'Cuando un corto ya metió la mitad de su pila (S/ 3 de S/ 6), queda enganchado al pozo y pagará con cualquier carta. Contra cortos: cartas altas fuertes y cero faroles.',
    formulaNote: 'Escenario A (S/ 4–10): Cero faroles',
  },
  {
    id: 'outs-flush-profundo',
    category: 'math_outs',
    title: 'Proyecto de Color en Flop (Con S/ 80 detrás)',
    contextBadge: 'Regla del 2 y 4 · Flop Profundo',
    heroCards: [
      { rank: 'A', suit: 'h' },
      { rank: '9', suit: 'h' },
    ],
    boardCards: [
      { rank: 'K', suit: 'h' },
      { rank: '7', suit: 'h' },
      { rank: '2', suit: 'c' },
    ],
    prompt:
      'Enfrentas a un amigo profundo con S/ 80 detrás (no hay all-in). ¿Qué probabilidad aproximada usas en el Flop para decidir si pagas?',
    options: [
      { id: 'a', label: '36% (9 outs × 4)' },
      { id: 'b', label: '18% (9 outs × 2)' },
      { id: 'c', label: '50%' },
    ],
    correctId: 'b',
    explanation:
      'Cuando quedan pilas profundas detrás, pagar en el Flop solo te compra ver UNA carta (el Turn). Usa Outs × 2 = 18%.',
    formulaNote: '9 outs × 2 = 18% (exacto 19.1%)',
  },
  {
    id: 'outs-oesd-corto-allin',
    category: 'math_outs',
    title: 'Escalera Abierta All-in contra Corto (S/ 5)',
    contextBadge: 'Regla del 2 y 4 · All-in Flop',
    heroCards: [
      { rank: '8', suit: 'c' },
      { rank: '7', suit: 'd' },
    ],
    boardCards: [
      { rank: '9', suit: 's' },
      { rank: '6', suit: 'h' },
      { rank: '2', suit: 'c' },
    ],
    prompt:
      'Vas All-in en el Flop contra un amigo de pila corta (S/ 5) llevando escalera abierta (8 outs). ¿Qué regla usas?',
    options: [
      { id: 'a', label: 'Outs × 4 (≈ 32%) porque ves Turn y River garantizados' },
      { id: 'b', label: 'Outs × 2 (≈ 16%)' },
      { id: 'c', label: 'Outs × 1 (8%)' },
    ],
    correctId: 'a',
    explanation:
      'Usa Outs × 4 únicamente cuando pagar en el Flop deja a alguien All-in (muy frecuente contra pilas cortas de S/ 4–8), ya que ves Turn y River sin pagar más.',
    formulaNote: '8 outs × 4 = 32% (exacto 31.5%)',
  },
  {
    id: 'pot-odds-turn-soles',
    category: 'math_pot_odds',
    title: 'Decisión de 3 Segundos en Soles (Ejemplo del Manual)',
    contextBadge: 'Pot Odds en Soles · Módulo 2.4',
    heroCards: [
      { rank: '9', suit: 's' },
      { rank: '8', suit: 's' },
    ],
    boardCards: [
      { rank: 'T', suit: 'd' },
      { rank: '7', suit: 'c' },
      { rank: '2', suit: 'h' },
      { rank: 'K', suit: 's' },
    ],
    prompt:
      'En el Turn hay un pozo de S/ 12. Un amigo al que solo le quedan S/ 4 detrás apuesta S/ 9 (75% del pozo). Tienes escalera abierta (8 outs × 2 ≈ 16%). ¿Pagas o botas?',
    options: [
      { id: 'a', label: 'Fold clarísimo (16% < 30% y solo le quedan S/ 4 detrás)' },
      { id: 'b', label: 'Pagar S/ 9 por si sale el 6 o la J' },
    ],
    correctId: 'a',
    explanation:
      'Contra 3/4 del pozo necesitas 30%. Como 16% < 30% y el rival solo tiene S/ 4 detrás (no te pagará S/ 25+ extra en River si ligas), es un Fold clarísimo.',
    formulaNote: '3/4 pozo → 30% > 16% (Fold)',
  },
];

// Clean up placeholder card on cortos-par-alto
BASE_MATH_QUESTIONS[3] = {
  ...BASE_MATH_QUESTIONS[3],
  heroCards: [
    { rank: 'A', suit: 's' },
    { rank: 'Q', suit: 'd' },
  ],
  boardCards: [
    { rank: '9', suit: 'c' },
    { rank: '6', suit: 'h' },
    { rank: '2', suit: 's' },
  ],
};

// Deterministic generator for 55+ additional unique Soles math & stack exercises
function buildGeneratedMathQuestions(): MathQuestion[] {
  const generated: MathQuestion[] = [];

  // 1. Stack Efectivo variations (15)
  const stackPairs: [number, number][] = [
    [100, 4], [80, 5], [120, 8], [90, 9], [50, 10],
    [60, 6], [150, 12], [45, 7], [75, 5], [110, 8.5],
    [40, 6], [95, 4.5], [130, 10], [70, 8], [85, 7],
  ];
  stackPairs.forEach(([hero, villain], i) => {
    const eff = Math.min(hero, villain);
    generated.push({
      id: `gen-eff-${i + 1}`,
      category: 'stacks_asymmetric',
      title: `Stack Efectivo en Mesa Asimétrica #${i + 1}`,
      contextBadge: 'Stack Efectivo · Soles',
      prompt: `Tienes S/ ${hero} delante y entras en un pozo 1 vs 1 contra un amigo que tiene S/ ${villain}. ¿Cuál es el Stack Efectivo real de este duelo?`,
      options: [
        { id: 'a', label: `S/ ${hero}` },
        { id: 'b', label: `S/ ${eff}` },
        { id: 'c', label: `S/ ${Math.round((hero + villain) / 2)}` },
      ],
      correctId: 'b',
      explanation: `El Stack Efectivo siempre es la pila menor entre los involucrados: nadie puede ganar ni perder más de S/ ${eff}.`,
      formulaNote: `mín(S/ ${hero}, S/ ${villain}) = S/ ${eff}`,
    });
  });

  // 2. Outs & Regla 2/4 variations (20)
  const draws = [
    { name: 'Proyecto de color', outs: 9, p1: '18%', p2: '36%' },
    { name: 'Escalera abierta (Open-Ended)', outs: 8, p1: '16%', p2: '32%' },
    { name: 'Escalera interna (Gutshot)', outs: 4, p1: '8%', p2: '16%' },
    { name: 'Combo Draw (color + escalera abierta)', outs: 15, p1: '30%', p2: '54%' },
    { name: 'Par de mano buscando trío (Set)', outs: 2, p1: '4%', p2: '8%' },
  ];
  draws.forEach((d, idx) => {
    generated.push({
      id: `gen-outs-deep-${idx}`,
      category: 'math_outs',
      title: `${d.name} con Pila Profunda (Turn)`,
      contextBadge: 'Outs × 2 · 1 Carta',
      prompt: `Llevas ${d.name} (${d.outs} outs) en el Turn (solo falta el River). ¿Cuál es tu probabilidad aproximada de completar?`,
      options: [
        { id: 'a', label: d.p1 },
        { id: 'b', label: d.p2 },
        { id: 'c', label: `${d.outs * 3}%` },
      ],
      correctId: 'a',
      explanation: `En el Turn siempre multiplicas tus outs por 2 (${d.outs} × 2 = ${d.p1}) porque solo queda una carta por salir.`,
      formulaNote: `${d.outs} outs × 2 = ${d.p1}`,
    });

    generated.push({
      id: `gen-outs-allin-${idx}`,
      category: 'math_outs',
      title: `${d.name} All-in en Flop vs Corto`,
      contextBadge: 'Outs × 4 · 2 Cartas',
      prompt: `Pagas el all-in de un amigo de pila corta (S/ 6) en el Flop con ${d.name} (${d.outs} outs). ¿Qué probabilidad aproximada tienes de ligar entre Turn y River?`,
      options: [
        { id: 'a', label: d.p1 },
        { id: 'b', label: d.p2 },
        { id: 'c', label: `${d.outs}%` },
      ],
      correctId: 'b',
      explanation: `Al quedar All-in en el Flop ves Turn y River garantizados sin pagar más, por lo que aplicas la regla del ×4 (${d.p2}).`,
      formulaNote: `${d.outs} outs → ${d.p2} (2 cartas)`,
    });
  });

  // 3. Pot Odds in Soles variations (20)
  const potOddsCases = [
    { pot: 6, bet: 2, ratio: '1/3 del pozo (33%)', req: '20%' },
    { pot: 9, bet: 3, ratio: '1/3 del pozo (33%)', req: '20%' },
    { pot: 12, bet: 4, ratio: '1/3 del pozo (33%)', req: '20%' },
    { pot: 15, bet: 5, ratio: '1/3 del pozo (33%)', req: '20%' },
    { pot: 4, bet: 2, ratio: '1/2 del pozo (50%)', req: '25%' },
    { pot: 10, bet: 5, ratio: '1/2 del pozo (50%)', req: '25%' },
    { pot: 16, bet: 8, ratio: '1/2 del pozo (50%)', req: '25%' },
    { pot: 24, bet: 12, ratio: '1/2 del pozo (50%)', req: '25%' },
    { pot: 8, bet: 6, ratio: '3/4 del pozo (75%)', req: '30%' },
    { pot: 12, bet: 9, ratio: '3/4 del pozo (75%)', req: '30%' },
    { pot: 20, bet: 15, ratio: '3/4 del pozo (75%)', req: '30%' },
    { pot: 40, bet: 30, ratio: '3/4 del pozo (75%)', req: '30%' },
    { pot: 5, bet: 5, ratio: 'Pozo completo (100%)', req: '33%' },
    { pot: 10, bet: 10, ratio: 'Pozo completo (100%)', req: '33%' },
    { pot: 18, bet: 18, ratio: 'Pozo completo (100%)', req: '33%' },
    { pot: 30, bet: 30, ratio: 'Pozo completo (100%)', req: '33%' },
  ];
  potOddsCases.forEach((c, i) => {
    const allOpts = ['20%', '25%', '30%', '33%'];
    generated.push({
      id: `gen-odds-${i + 1}`,
      category: 'math_pot_odds',
      title: `Pot Odds Rápidas en Soles #${i + 1}`,
      contextBadge: `Apuesta ${c.ratio}`,
      prompt: `El pozo tiene S/ ${c.pot} y tu rival apuesta S/ ${c.bet} (${c.ratio}). ¿Qué porcentaje mínimo de éxito necesitas para que pagar no pierda dinero?`,
      options: allOpts.map((pct, idx) => ({ id: String(idx), label: pct })),
      correctId: String(allOpts.indexOf(c.req)),
      explanation: `Fórmula: ${c.bet} / (${c.pot} + ${c.bet} + ${c.bet}) = ${c.req}. Memoriza: ${c.ratio} siempre exige ${c.req}.`,
      formulaNote: `S/ ${c.bet} en pozo S/ ${c.pot} → ${c.req}`,
    });
  });

  return generated;
}

export const MATH_QUESTIONS: MathQuestion[] = [
  ...BASE_MATH_QUESTIONS,
  ...buildGeneratedMathQuestions(),
];
