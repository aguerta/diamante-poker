import { SkillCategory } from '../types/poker';
import { DIAMOND_QUIZ } from './diamondQuiz';
import {
  getHandCode,
  getOpeningTier,
  getPreflopResponse,
  OPENING_GRIDS,
  TABLE_CONFIGS,
} from './ranges';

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

export function takeExact(list: ExamQuestion[], count: number): ExamQuestion[] {
  const seenIds = new Set<string>();
  const seenQ = new Set<string>();
  const out: ExamQuestion[] = [];
  for (const item of list) {
    if (seenIds.has(item.id) || seenQ.has(item.question)) continue;
    seenIds.add(item.id);
    seenQ.add(item.question);
    out.push(item);
    if (out.length === count) break;
  }
  return out;
}

function getAll169Hands(): string[] {
  const hands: string[] = [];
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 13; c++) {
      hands.push(getHandCode(r, c));
    }
  }
  return hands;
}

export function buildBloqueA(): ExamQuestion[] {
  const all169 = getAll169Hands();

  // 1. rfi_early (200)
  const rfiEarly: ExamQuestion[] = [];
  const q2 = DIAMOND_QUIZ.find((q) => q.id === 2)!;
  rfiEarly.push({
    id: 'oficial-2',
    block: 'Bloque A',
    category: 'rfi_early',
    topic: 'Quiz Oficial 6.2',
    question: q2.question,
    options: q2.options,
    correct: q2.correct,
    explanation: q2.explanation,
  });

  const earlySeats = ['1.º en hablar (mesa de 6)', '2.º en hablar (mesa de 7)', '1.º en hablar (mesa de 8)', '2.º en hablar (mesa de 6)'];
  for (let i = 0; i < 105; i++) {
    const hand = all169[(i * 7) % all169.length];
    const tier = getOpeningTier('early', hand);
    for (const deep of [true, false]) {
      const seat = earlySeats[(i + (deep ? 0 : 1)) % earlySeats.length];
      const stackTxt = deep
        ? 'hay 2 amigos con pilas profundas (S/ 60–100) detrás'
        : 'todos los rivales detrás tienen pila corta (S/ 4–9)';
      const shouldPlay = tier === 'strong' || tier === 'standard' || (tier === 'optional' && deep);
      rfiEarly.push({
        id: `a-early-${hand}-${deep ? 'd' : 's'}-${i}`,
        block: 'Bloque A',
        category: 'rfi_early',
        topic: 'Cuadrícula 1: Inicio',
        question: `Estás en ${seat} con ${hand} y ${stackTxt}. Nadie ha apostado aún. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Abrir al máximo (S/ 0.30)' },
          { key: 'b', text: 'Entrar suave (S/ 0.10)' },
          { key: 'c', text: 'Fold (botar)' },
        ],
        correct: shouldPlay ? 'a' : 'c',
        explanation: shouldPlay
          ? `${hand} (${tier}) en ${OPENING_GRIDS.early.title} se abre al máximo (S/ 0.30) en esta configuración de pilas.`
          : `${hand} (${tier}) es Fold en Inicio de ronda${tier === 'optional' ? ' cuando no hay pilas profundas detrás' : ': botar basura es gratis'}.`,
      });
    }
  }

  // 2. rfi_mid (200)
  const rfiMid: ExamQuestion[] = [];
  const midSeats = ['3.º en hablar (mesa de 6)', '4.º en hablar (mesa de 7)', '3.º en hablar (mesa de 5)', '5.º en hablar (mesa de 8)'];
  for (let i = 0; i < 105; i++) {
    const hand = all169[(i * 11 + 3) % all169.length];
    const tier = getOpeningTier('mid', hand);
    for (const deep of [true, false]) {
      const seat = midSeats[(i + (deep ? 1 : 0)) % midSeats.length];
      const stackTxt = deep
        ? 'quedan rivales profundos (S/ 50–100+) por hablar'
        : 'solo quedan rivales cortos (S/ 5–10) por hablar';
      const shouldPlay = tier === 'strong' || tier === 'standard' || (tier === 'optional' && deep);
      rfiMid.push({
        id: `a-mid-${hand}-${deep ? 'd' : 's'}-${i}`,
        block: 'Bloque A',
        category: 'rfi_mid',
        topic: 'Cuadrícula 2: Medio',
        question: `Turno en Medio de ronda (${seat}) con ${hand}; ${stackTxt} y nadie abrió. ¿Qué decides?`,
        options: [
          { key: 'a', text: 'Abrir al máximo (S/ 0.30)' },
          { key: 'b', text: 'Entrar suave (S/ 0.10)' },
          { key: 'c', text: 'Fold (botar)' },
        ],
        correct: shouldPlay ? 'a' : 'c',
        explanation: shouldPlay
          ? `${hand} (${tier}) en Cuadrícula 2 abre a S/ 0.30.`
          : `${hand} (${tier}) es Fold en Medio de ronda${tier === 'optional' ? ' contra pilas cortas' : ''}.`,
      });
    }
  }

  // 3. rfi_late (200)
  const rfiLate: ExamQuestion[] = [];
  const q1 = DIAMOND_QUIZ.find((q) => q.id === 1)!;
  const q5 = DIAMOND_QUIZ.find((q) => q.id === 5)!;
  [q1, q5].forEach((oq) => {
    rfiLate.push({
      id: `oficial-${oq.id}`,
      block: 'Bloque A',
      category: 'rfi_late',
      topic: 'Quiz Oficial 6.2',
      question: oq.question,
      options: oq.options,
      correct: oq.correct,
      explanation: oq.explanation,
    });
  });

  const lateSeats = [
    'Penúltimo (mesa de 4)',
    'Súper-BTN (mesa de 4)',
    'Penúltimo (mesa de 5)',
    'Súper-BTN (mesa de 5)',
    'Penúltimo (mesa de 6)',
    'Súper-BTN (mesa de 6)',
    'Penúltimo (mesa de 7)',
    'Súper-BTN (mesa de 7)',
    'Penúltimo (mesa de 8)',
    'Súper-BTN (mesa de 8)',
  ];
  for (let i = 0; i < 169; i++) {
    const hand = all169[(i * 13 + 5) % all169.length];
    const tier = getOpeningTier('late', hand);
    for (const deep of [true, false]) {
      const seat = lateSeats[(i * 3 + (deep ? 0 : 1)) % lateSeats.length];
      const stackTxt = deep
        ? `hay rivales con S/ ${70 + (i % 4) * 10} en la mano`
        : `solo quedan pilas cortas de S/ ${4 + (i % 5)}`;
      const shouldPlay = tier === 'strong' || tier === 'standard' || (tier === 'optional' && deep);
      rfiLate.push({
        id: `a-late-${hand}-${deep ? 'd' : 's'}-${i}`,
        block: 'Bloque A',
        category: 'rfi_late',
        topic: 'Cuadrícula 3: Final',
        question: `Estás en ${seat} con ${hand} y ${stackTxt}. Todos botaron antes que tú. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Abrir a S/ 0.30' },
          { key: 'b', text: 'Abrir a S/ 0.10' },
          { key: 'c', text: 'Fold (sin ciegas no hay nada que robar)' },
        ],
        correct: shouldPlay ? 'a' : 'c',
        explanation: shouldPlay
          ? `${hand} (${tier}) en Final de ronda se juega a S/ 0.30 con estas pilas.`
          : `${hand} (${tier}) es Fold: sin ciegas obligatorias no abras basura para "robar".`,
      });
    }
  }

  // 4. preflop_response (200)
  const preflopResp: ExamQuestion[] = [];
  const respSeats: { grid: 'early' | 'mid' | 'late'; label: string }[] = [
    { grid: 'mid', label: 'Medio (3.º)' },
    { grid: 'mid', label: 'Medio (4.º)' },
    { grid: 'late', label: 'Penúltimo' },
    { grid: 'late', label: 'Súper-BTN' },
  ];
  for (let i = 0; i < 90; i++) {
    const hand = all169[(i * 5 + 1) % all169.length];
    const seat = respSeats[i % respSeats.length];
    const prev: 'open_010' | 'open_030' = i % 2 === 0 ? 'open_010' : 'open_030';
    const deep = i % 3 !== 0;
    const res = getPreflopResponse(seat.grid, hand, prev, deep, true);
    const stackDesc = deep ? 'un rival profundo (S/ 85)' : 'un rival corto (S/ 6) sin profundos en el pozo';

    if (prev === 'open_010') {
      const correct: 'a' | 'b' | 'c' =
        res.action === 'raise_030' ? 'a' : res.action === 'call_010' ? 'b' : 'c';
      preflopResp.push({
        id: `a-resp-010-${i}`,
        block: 'Bloque A',
        category: 'preflop_response',
        topic: 'Respuesta a S/ 0.10',
        question: `Alguien abrió al mínimo (S/ 0.10) frente a ${stackDesc}. Estás en ${seat.label} con ${hand}. ¿Qué haces?`,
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
      preflopResp.push({
        id: `a-resp-030-${i}`,
        block: 'Bloque A',
        category: 'preflop_response',
        topic: 'Respuesta a S/ 0.30',
        question: `Alguien abrió al máximo (S/ 0.30) frente a ${stackDesc}. Estás en ${seat.label} con ${hand} (mesa permite 3-bet). ¿Qué haces?`,
        options: [
          { key: 'a', text: '3-Bet a S/ 0.90–1.20' },
          { key: 'b', text: 'Pagar S/ 0.30' },
          { key: 'c', text: 'Fold (botar)' },
        ],
        correct,
        explanation: res.reason,
      });
    }
  }

  // Fill remaining to >= 200 with Costo Hundido & S/ 0.10 vs S/ 0.30 scenarios
  const sunkHands = [
    '54s', '64s', '33', '22', 'Q8o', 'K7o', 'A4o', 'J8o', 'T7o', '96o',
    '43s', '75s', '85s', '95s', 'K6o', 'Q6o', 'J7o', 'T8o', '74s', '63s',
    '86o', '97o', 'A3o', 'A2o', 'K5o', 'Q5o', 'J6o', '84s', '73s', '52s',
    '42s', '32s', 'K4o', 'K3o', 'Q4o', 'Q3o', 'J5o', 'T6o', '94o', '83o',
    '72o', '62o', '53o', '43o', 'K2o', 'Q2o', 'J4o', 'J3o', 'T5o', '95o',
    '85o', '75o', '64o', '54o', 'K9o', 'Q8s', 'J6s', 'T6s', '95s', '84o',
    '74o', '63o', '52o', '42o', '32o', 'A6o', 'K8o', 'Q7o', 'J9o', 'T9o',
    '98o', '87o', '76o', '65o', '93s', '83s', '62s', '53s', 'Q4s', 'J5s',
    'T5s', '94s', '82s', '72s', 'K3s', 'K2s', 'Q3s', 'Q2s', 'J4s', 'J3s',
    'T4s', 'T3s', '92s', '65o', '75s', '86s', '97s', 'T7s', 'J7s', 'Q7s',
    'K7o', 'A5o', 'A7o', 'A8o', 'Q9o', 'K6s', 'K5s', 'K4s', 'J2s', 'T2s',
  ];
  sunkHands.forEach((sh, idx) => {
    const rivalStack = 4 + (idx % 7);
    preflopResp.push({
      id: `a-sunk-${idx + 1}`,
      block: 'Bloque A',
      category: 'preflop_response',
      topic: 'Costo Hundido (S/ 0.10)',
      question: `Abriste suave a S/ 0.10 con ${sh} y un rival con pila corta de S/ ${rivalStack} sube a S/ 0.30 (todos los profundos botaron). ¿Pagas S/ 0.20 "porque ya pusiste S/ 0.10"?`,
      options: [
        { key: 'a', text: 'Fold: esos S/ 0.10 ya pertenecen al pozo (Costo Hundido)' },
        { key: 'b', text: 'Pagar S/ 0.20 siempre para defender tus S/ 0.10' },
        { key: 'c', text: 'Subir all-in preflop' },
      ],
      correct: 'a',
      explanation: `Trampa del Costo Hundido: los S/ 0.10 ya no son tuyos. Con ${sh} contra S/ ${rivalStack}, retírate normal.`,
    });
  });

  // 5. positions (200)
  const positionsList: ExamQuestion[] = [];
  for (const players of [3, 4, 5, 6, 7, 8]) {
    const cfg = TABLE_CONFIGS[players];
    cfg.seats.forEach((seat, sIdx) => {
      const gridLabel =
        seat.grid === 'early'
          ? 'Cuadrícula 1: Inicio'
          : seat.grid === 'mid'
            ? 'Cuadrícula 2: Medio'
            : 'Cuadrícula 3: Final';
      const correct: 'a' | 'b' | 'c' =
        seat.grid === 'early' ? 'a' : seat.grid === 'mid' ? 'b' : 'c';

      // 5 distinct framing variations per seat across 3..8p (~36 seats * 5 = 180)
      positionsList.push({
        id: `a-pos-grid-${players}-${sIdx}`,
        block: 'Bloque A',
        category: 'positions',
        topic: 'Orden Horario → Cuadrícula',
        question: `Mesa de ${players} jugadores (sin ciegas). Te toca hablar en "${seat.position}". ¿Qué cuadrícula aplicas?`,
        options: [
          { key: 'a', text: 'Cuadrícula 1: Inicio de Ronda' },
          { key: 'b', text: 'Cuadrícula 2: Medio de Ronda' },
          { key: 'c', text: 'Cuadrícula 3: Final de Ronda' },
        ],
        correct,
        explanation: `${cfg.note} Por eso "${seat.position}" usa ${gridLabel}.`,
      });

      const behind = players - 1 - sIdx;
      positionsList.push({
        id: `a-pos-behind-${players}-${sIdx}`,
        block: 'Bloque A',
        category: 'positions',
        topic: 'Jugadores por Detrás',
        question: `En una mesa de ${players} amigos en orden horario, eres el "${seat.position}" en hablar. ¿Cuántos jugadores faltan por hablar detrás de ti en Preflop?`,
        options: [
          { key: 'a', text: `${behind} jugador(es)` },
          { key: 'b', text: `${(behind + 1) % players} jugador(es)` },
          { key: 'c', text: `${(behind + 2) % players} jugador(es)` },
        ],
        correct: 'a',
        explanation: `En mesa de ${players} jugadores, siendo "${seat.position}" (asiento #${sIdx + 1}), quedan ${behind} rival(es) por hablar detrás.`,
      });

      const isSuperBtn = seat.position === 'Súper-BTN';
      positionsList.push({
        id: `a-pos-ip-${players}-${sIdx}`,
        block: 'Bloque A',
        category: 'positions',
        topic: 'Ventaja IP vs OOP',
        question: `Mesa de ${players} jugadores. Estás en "${seat.position}" y entras al Flop contra el asiento "${
          sIdx === 0 ? cfg.seats[cfg.seats.length - 1].position : cfg.seats[0].position
        }". ¿Cómo juegas post-flop?`,
        options: [
          { key: 'a', text: isSuperBtn || sIdx > 0 ? 'IP (En Posición): hablas después que él' : 'OOP (Fuera de Posición): hablas antes que él' },
          { key: 'b', text: isSuperBtn || sIdx > 0 ? 'OOP (Fuera de Posición): hablas antes que él' : 'IP (En Posición): hablas después que él' },
          { key: 'c', text: 'El orden cambia al azar en el Flop' },
        ],
        correct: 'a',
        explanation: isSuperBtn || sIdx > 0
          ? `Al estar más tarde en el reloj horario que el 1.º, tienes posición (IP) en Flop, Turn y River.`
          : `Al ser el 1.º en hablar, estás fuera de posición (OOP) en las 4 calles.`,
      });
    });
  }

  // Add extra IP vs OOP & Súper-BTN rules across table sizes 3..8 to ensure >= 200
  for (const tbl of [3, 4, 5, 6, 7, 8]) {
    for (let p1 = 1; p1 < tbl; p1++) {
      for (let p2 = p1 + 1; p2 <= tbl; p2++) {
        positionsList.push({
          id: `a-pos-cmp-${tbl}-${p1}-${p2}`,
          block: 'Bloque A',
          category: 'positions',
          topic: 'Comparación Horaria IP/OOP',
          question: `En una mesa de ${tbl} jugadores, el asiento ${p2}.º en hablar enfrenta al asiento ${p1}.º en el Flop. ¿Quién tiene la ventaja de hablar último (IP)?`,
          options: [
            { key: 'a', text: `El ${p2}.º en hablar (IP)` },
            { key: 'b', text: `El ${p1}.º en hablar (IP)` },
            { key: 'c', text: 'Ambos hablan al mismo tiempo' },
          ],
          correct: 'a',
          explanation: `Quien habla más tarde en el orden horario (${p2}.º frente a ${p1}.º) actúa último (IP) en Flop, Turn y River.`,
        });
      }
    }
    positionsList.push({
      id: `a-pos-sbtn-${tbl}`,
      block: 'Bloque A',
      category: 'positions',
      topic: 'Súper-Botón',
      question: `En una mesa de ${tbl} amigos sin ciegas, ¿cuántos rivales actúan DESPUÉS del Súper-Botón en Preflop, Flop, Turn y River?`,
      options: [
        { key: 'a', text: 'Ninguno (0): es el último absoluto en las 4 calles' },
        { key: 'b', text: '1 rival (la Ciega Grande)' },
        { key: 'c', text: '2 rivales (SB y BB)' },
      ],
      correct: 'a',
      explanation: `Sin ciegas forzadas, el Súper-Botón habla último en las 4 rondas.`,
    });
  }
  for (let tbl = 5; tbl <= 8; tbl++) {
    for (let seatNum = 1; seatNum <= tbl; seatNum++) {
      const catLabel =
        seatNum <= 2 ? 'Inicio (Cuadrícula 1)' : seatNum >= tbl - 1 ? 'Final (Cuadrícula 3)' : 'Medio (Cuadrícula 2)';
      positionsList.push({
        id: `a-pos-num-${tbl}-${seatNum}`,
        block: 'Bloque A',
        category: 'positions',
        topic: 'Ubicación Numérica',
        question: `Mesa de ${tbl} jugadores en orden horario. Te toca ser el #${seatNum} en hablar. ¿A qué bloque pertenece tu asiento?`,
        options: [
          { key: 'a', text: catLabel },
          { key: 'b', text: seatNum <= 2 ? 'Final (Cuadrícula 3)' : 'Inicio (Cuadrícula 1)' },
          { key: 'c', text: 'No importa el orden en mesas sin ciegas' },
        ],
        correct: 'a',
        explanation: `En mesa de ${tbl} jugadores, el asiento #${seatNum} pertenece a ${catLabel}.`,
      });
    }
  }

  return [
    ...takeExact(rfiEarly, 200),
    ...takeExact(rfiMid, 200),
    ...takeExact(rfiLate, 200),
    ...takeExact(preflopResp, 200),
    ...takeExact(positionsList, 200),
  ];
}
