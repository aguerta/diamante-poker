import { Card, SkillCategory } from '../types/poker';
import { EXAM_BANK } from './examBank';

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

const VISUAL_BASE: MathQuestion[] = [
  {
    id: 'vis-stack-efectivo',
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
    id: 'vis-outs-flush',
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
    id: 'vis-outs-oesd-allin',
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
    id: 'vis-pot-odds-turn',
    category: 'math_pot_odds',
    title: 'Decisión de 3 Segundos en Soles',
    contextBadge: 'Pot Odds · Turn',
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
      'En el Turn hay un pozo de S/ 12. Un amigo al que solo le quedan S/ 4 detrás apuesta S/ 9. Tienes escalera abierta (8 outs × 2 ≈ 16%). ¿Pagas o botas?',
    options: [
      { id: 'a', label: 'Fold clarísimo (16% < 30% y solo le quedan S/ 4 detrás)' },
      { id: 'b', label: 'Pagar S/ 9 por si sale el 6 o la J' },
    ],
    correctId: 'a',
    explanation:
      'S/ 9 en un pozo de S/ 12 equivale a 3/4 del pozo (necesitas 30%). Como 16% < 30% y el rival solo tiene S/ 4 detrás, es un Fold clarísimo.',
    formulaNote: 'S/ 9 en pozo S/ 12 → 30% > 16% (Fold)',
  },
];

function buildMathPool(): MathQuestion[] {
  const fromBank: MathQuestion[] = EXAM_BANK.filter(
    (q): q is typeof q & { category: 'stacks_asymmetric' | 'math_outs' | 'math_pot_odds' } =>
      q.category === 'stacks_asymmetric' ||
      q.category === 'math_outs' ||
      q.category === 'math_pot_odds'
  ).map((q, idx) => ({
    id: `m-${q.id}`,
    category: q.category,
    title: `${q.topic} #${idx + 1}`,
    contextBadge: q.topic,
    prompt: q.question,
    options: q.options.map((o) => ({ id: o.key, label: o.text })),
    correctId: q.correct,
    explanation: q.explanation,
    formulaNote: q.topic,
  }));

  // Replace first matching items per category with VISUAL_BASE so total stays exact 600 (200 each)
  const counts = { stacks_asymmetric: 0, math_outs: 0, math_pot_odds: 0 };
  const result: MathQuestion[] = [...VISUAL_BASE];
  VISUAL_BASE.forEach((v) => {
    counts[v.category]++;
  });

  for (const item of fromBank) {
    if (counts[item.category] < 200) {
      result.push(item);
      counts[item.category]++;
    }
  }
  return result;
}

export const MATH_QUESTIONS: MathQuestion[] = buildMathPool();
