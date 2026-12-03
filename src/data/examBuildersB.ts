import { DIAMOND_QUIZ } from './diamondQuiz';
import { ExamQuestion, takeExact } from './examBuildersA';

export function buildBloqueB(): ExamQuestion[] {
  // 1. stacks_asymmetric (200)
  const stacks: ExamQuestion[] = [];
  const q3 = DIAMOND_QUIZ.find((q) => q.id === 3)!;
  const q4 = DIAMOND_QUIZ.find((q) => q.id === 4)!;
  [q3, q4].forEach((oq) => {
    stacks.push({
      id: `oficial-${oq.id}`,
      block: 'Bloque B',
      category: 'stacks_asymmetric',
      topic: 'Quiz Oficial 6.2',
      question: oq.question,
      options: oq.options,
      correct: oq.correct,
      explanation: oq.explanation,
    });
  });

  // 75 Stack Efectivo Soles pairs
  const heroStacks = [40, 50, 60, 70, 80, 90, 100, 120, 150];
  const villStacks = [4, 4.5, 5, 6, 7, 7.5, 8, 9, 10];
  let seIdx = 0;
  for (const h of heroStacks) {
    for (const v of villStacks) {
      seIdx++;
      const eff = Math.min(h, v);
      stacks.push({
        id: `b-se-${seIdx}`,
        block: 'Bloque B',
        category: 'stacks_asymmetric',
        topic: 'Stack Efectivo',
        question: `Tienes S/ ${h} en tu pila y juegas un duelo 1 vs 1 contra un amigo que tiene S/ ${v}. ¿Cuál es el Stack Efectivo real?`,
        options: [
          { key: 'a', text: `S/ ${eff}` },
          { key: 'b', text: `S/ ${h}` },
          { key: 'c', text: `S/ ${h + v}` },
        ],
        correct: 'a',
        explanation: `El Stack Efectivo siempre es la pila menor de las dos: S/ ${eff}.`,
      });
    }
  }

  // 60 Regla del 15x Set-Mining scenarios
  const setPairs = ['22', '33', '44', '55', '66'];
  const rivalStacks15x = [4, 5, 6, 7, 8, 9, 30, 45, 60, 80, 100, 120];
  setPairs.forEach((pair) => {
    rivalStacks15x.forEach((rs) => {
      const ok = rs >= 20;
      stacks.push({
        id: `b-15x-${pair}-${rs}`,
        block: 'Bloque B',
        category: 'stacks_asymmetric',
        topic: 'Regla del 15× Set-Mining',
        question: `Tienes ${pair} en el Súper-Botón (S/ 90) y te cuesta S/ 0.30 entrar contra un rival que tiene S/ ${rs} detrás. ¿Conviene hacer set-mining?`,
        options: [
          { key: 'a', text: 'Sí: con esa pila profunda hay premio gigante si ligas trío (12%)' },
          { key: 'b', text: 'No: contra pila corta el premio máximo es muy chico para buscar trío' },
          { key: 'c', text: 'Ir all-in en Preflop siempre' },
        ],
        correct: ok ? 'a' : 'b',
        explanation: ok
          ? `Con S/ ${rs} detrás superas ampliamente la Regla del 15×: arriesgar S/ 0.30 para ganar S/ ${rs} es muy rentable.`
          : `Con S/ ${rs} detrás el premio máximo es muy pequeño para compensar las 7 de cada 8 veces que no ligas trío.`,
      });
    });
  });

  // 110 Side Pot (Pozo Secundario) & Pot Committed scenarios
  for (let i = 0; i < 110; i++) {
    const corto = 4 + (i % 7);
    const prof = 50 + ((i * 7) % 75);
    const bet = 10 + (i % 35);
    const isSidePot = i % 2 === 0;
    if (isSidePot) {
      stacks.push({
        id: `b-sidepot-${i}`,
        block: 'Bloque B',
        category: 'stacks_asymmetric',
        topic: 'Pozo Secundario (Side Pot)',
        question: `Un corto (S/ ${corto}) fue all-in en el Flop. En el Turn, un amigo profundo (S/ ${prof}) apuesta S/ ${bet} en el Pozo Secundario y solo tienes segundo par débil. ¿Qué haces?`,
        options: [
          { key: 'a', text: `Fold ante los S/ ${bet}: es un duelo profundo aparte contra él` },
          { key: 'b', text: `Pagar S/ ${bet} para no perder tu parte del pozo de S/ ${corto}` },
          { key: 'c', text: 'Subir all-in para sacar al corto' },
        ],
        correct: 'a',
        explanation: `El pozo principal de S/ ${corto} ya está cerrado. Todo dinero extra contra el profundo es un duelo aparte: ahorra S/ ${bet}.`,
      });
    } else {
      const committed = Math.round((corto * 0.55) * 10) / 10;
      stacks.push({
        id: `b-commit-${i}`,
        block: 'Bloque B',
        category: 'stacks_asymmetric',
        topic: 'Corto Enganchado (Pot Committed)',
        question: `Un amigo de pila corta (S/ ${corto}) ya metió S/ ${committed} en el Flop y le quedan S/ ${(corto - committed).toFixed(1)}. Tienes aire total. ¿Intentas farolearlo en el Turn?`,
        options: [
          { key: 'a', text: 'Cero faroles: está enganchado al pozo y nunca va a botar' },
          { key: 'b', text: 'Apostar sus últimos Soles de farol' },
          { key: 'c', text: 'Entrar a S/ 0.10 en el Turn' },
        ],
        correct: 'a',
        explanation: `Escenario A: cuando un corto ya metió la mitad de su pila, queda Pot Committed y paga con cualquier cosa.`,
      });
    }
  }

  // 2. math_outs (200)
  const outsList: ExamQuestion[] = [];
  const q6 = DIAMOND_QUIZ.find((q) => q.id === 6)!;
  const q7 = DIAMOND_QUIZ.find((q) => q.id === 7)!;
  [q6, q7].forEach((oq) => {
    outsList.push({
      id: `oficial-${oq.id}`,
      block: 'Bloque B',
      category: 'math_outs',
      topic: 'Quiz Oficial 6.2',
      question: oq.question,
      options: oq.options,
      correct: oq.correct,
      explanation: oq.explanation,
    });
  });

  const drawTypes = [
    { name: 'Proyecto de color (4 cartas del mismo palo)', outs: 9, p1: '18%', p2: '36%', examples: ['A♠9♠ en K♠7♠2♣', 'K♥J♥ en Q♥8♥3♦', 'A♦5♦ en T♦6♦2♣', 'Q♣T♣ en A♣9♣4♥', 'J♠8♠ en K♠4♠2♦', 'A♥7♥ en Q♥5♥3♠', 'T♦9♦ en A♦7♦4♣', 'K♣9♣ en J♣6♣2♥', 'A♠4♠ en 9♠8♠3♦', 'Q♦8♦ en K♦5♦2♣'] },
    { name: 'Escalera abierta (Open-Ended)', outs: 8, p1: '16%', p2: '32%', examples: ['8-7 en 9-6-2', 'J-T en Q-9-3', 'T-9 en J-8-2', '9-8 en T-7-3', 'Q-J en K-T-4', '7-6 en 8-5-2', '6-5 en 7-4-A', 'K-Q en A-J-4', 'J-9 en Q-T-2', '8-6 en 9-7-3'] },
    { name: 'Escalera interna (Gutshot)', outs: 4, p1: '8%', p2: '16%', examples: ['8-7 en T-6-2', 'A-K en Q-J-4', 'J-T en K-8-3', '9-8 en Q-7-2', 'Q-J en A-9-5', '7-6 en 9-5-A', 'T-9 en Q-8-2', 'K-Q en A-T-3', '6-5 en 8-4-K', '8-5 en 9-7-2'] },
    { name: 'Combo Draw (Color + Escalera abierta)', outs: 15, p1: '30%', p2: '54%', examples: ['8♥7♥ en 9♥6♥2♠', 'J♠T♠ en Q♠9♠3♣', 'T♦9♦ en J♦8♦2♥', 'Q♣J♣ en K♣T♣4♦', '9♥8♥ en T♥7♥3♠', '7♠6♠ en 8♠5♠2♦', 'A♦Q♦ en K♦J♦3♣', 'K♥Q♥ en J♥T♥4♠', '6♣5♣ en 7♣4♣A♦', 'J♦9♦ en Q♦T♦2♠'] },
    { name: 'Par de mano buscando trío (Set)', outs: 2, p1: '4%', p2: '8%', examples: ['66 en A-K-9', '55 en Q-J-4', '77 en K-T-2', '88 en A-Q-3', '44 en J-9-2', '33 en K-8-5', '22 en A-T-7', '99 en A-K-4', 'TT en A-Q-6', 'JJ en K-Q-2'] },
  ];

  drawTypes.forEach((dt, dIdx) => {
    dt.examples.forEach((ex, eIdx) => {
      // Flop profundo (x2)
      outsList.push({
        id: `b-outs-fd-${dIdx}-${eIdx}`,
        block: 'Bloque B',
        category: 'math_outs',
        topic: 'Outs × 2 (Flop Profundo)',
        question: `En el Flop (${ex}) tienes ${dt.name} con S/ 80 detrás (no hay all-in). ¿Qué probabilidad aproximada usas para decidir si pagas?`,
        options: [
          { key: 'a', text: `${dt.p1} (${dt.outs} outs × 2)` },
          { key: 'b', text: `${dt.p2} (${dt.outs} outs × 4)` },
          { key: 'c', text: `${dt.outs * 3}%` },
        ],
        correct: 'a',
        explanation: `Con pilas profundas detrás, pagar en el Flop solo compra ver el Turn: ${dt.outs} outs × 2 = ${dt.p1}.`,
      });

      // Turn (x2)
      outsList.push({
        id: `b-outs-tr-${dIdx}-${eIdx}`,
        block: 'Bloque B',
        category: 'math_outs',
        topic: 'Outs × 2 (Turn)',
        question: `Estamos en el Turn (${ex}) con ${dt.name}. Solo falta el River. ¿Cuántos outs y qué probabilidad tienes?`,
        options: [
          { key: 'a', text: `${dt.outs} outs → ${dt.p1}` },
          { key: 'b', text: `${dt.outs} outs → ${dt.p2}` },
          { key: 'c', text: `${dt.outs + 2} outs → ${(dt.outs + 2) * 2}%` },
        ],
        correct: 'a',
        explanation: `En el Turn siempre multiplicas por 2: ${dt.outs} outs × 2 = ${dt.p1}.`,
      });

      // Flop All-in vs corto (x4)
      const corto = 4 + ((dIdx + eIdx) % 5);
      outsList.push({
        id: `b-outs-ai-${dIdx}-${eIdx}`,
        block: 'Bloque B',
        category: 'math_outs',
        topic: 'Outs × 4 (All-in Flop)',
        question: `En el Flop (${ex}) vas All-in contra un amigo de pila corta (S/ ${corto}) con ${dt.name}. ¿Cuál es tu probabilidad aproximada de ganar viendo Turn y River?`,
        options: [
          { key: 'a', text: `${dt.p2}` },
          { key: 'b', text: `${dt.p1}` },
          { key: 'c', text: `${dt.outs}%` },
        ],
        correct: 'a',
        explanation: `Al quedar All-in en el Flop ves Turn y River garantizados: aplicas Outs × 4 (≈ ${dt.p2}).`,
      });

      // Direct outs count question
      outsList.push({
        id: `b-outs-cnt-${dIdx}-${eIdx}`,
        block: 'Bloque B',
        category: 'math_outs',
        topic: 'Conteo de Outs',
        question: `Llevas ${ex} (${dt.name}). ¿Cuántos outs exactos quedan en la baraja para completar tu proyecto?`,
        options: [
          { key: 'a', text: `${dt.outs} outs` },
          { key: 'b', text: `${dt.outs + 3} outs` },
          { key: 'c', text: `${Math.max(1, dt.outs - 2)} outs` },
        ],
        correct: 'a',
        explanation: `${dt.name} tiene exactamente ${dt.outs} outs.`,
      });
    });
  });

  // 3. math_pot_odds (200) — NO SPOILERS in prompt or topic!
  const potOddsList: ExamQuestion[] = [];
  const ratios = [
    { num: 1, den: 3, req: '20%' },
    { num: 1, den: 2, req: '25%' },
    { num: 3, den: 4, req: '30%' },
    { num: 1, den: 1, req: '33%' },
  ];
  const potsBase = [3, 4, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 28, 30, 32, 36, 40, 48, 50, 60, 64, 72, 80, 90, 100, 120, 140, 160, 180, 200];

  for (const pot of potsBase) {
    for (const r of ratios) {
      const bet = Math.round(((pot * r.num) / r.den) * 100) / 100;
      if (bet <= 0 || !Number.isInteger(bet)) continue;
      potOddsList.push({
        id: `b-po-${pot}-${bet}-${r.req}`,
        block: 'Bloque B',
        category: 'math_pot_odds',
        topic: 'Pot Odds · 3 Segundos',
        question: `El pozo tiene S/ ${pot} y tu rival apuesta S/ ${bet}. ¿Qué porcentaje mínimo de éxito necesitas para que pagar no pierda dinero?`,
        options: [
          { key: 'a', text: '20%' },
          { key: 'b', text: '25%' },
          { key: 'c', text: '30%' },
          { key: 'd', text: '33%' },
        ],
        correct: r.req === '20%' ? 'a' : r.req === '25%' ? 'b' : r.req === '30%' ? 'c' : 'd',
        explanation: `Fórmula: S/ ${bet} / (S/ ${pot} + S/ ${bet} + S/ ${bet}) = ${r.req}.`,
      });
    }
  }

  // Fill remaining Pot Odds up to 200 with real Soles Call vs Fold decisions
  const decCases = [
    { pot: 12, bet: 9, draw: 'Escalera abierta (8 outs ≈ 16%)', rem: 'S/ 4', pay: false },
    { pot: 10, bet: 10, draw: 'Proyecto de color (9 outs ≈ 18%)', rem: 'S/ 5', pay: false },
    { pot: 15, bet: 5, draw: 'Proyecto de color al As (9 outs ≈ 18%)', rem: 'S/ 80', pay: true },
    { pot: 12, bet: 6, draw: 'Escalera abierta (8 outs ≈ 16%)', rem: 'S/ 6', pay: false },
    { pot: 18, bet: 6, draw: 'Escalera abierta (8 outs ≈ 16%)', rem: 'S/ 90', pay: true },
    { pot: 20, bet: 15, draw: 'Gutshot (4 outs ≈ 8%)', rem: 'S/ 80', pay: false },
    { pot: 16, bet: 12, draw: 'Combo Draw (15 outs ≈ 30%)', rem: 'S/ 90', pay: true },
    { pot: 24, bet: 8, draw: 'Proyecto de color al As (9 outs ≈ 18%)', rem: 'S/ 100', pay: true },
    { pot: 30, bet: 10, draw: 'Escalera abierta (8 outs ≈ 16%)', rem: 'S/ 70', pay: true },
    { pot: 24, bet: 18, draw: 'Proyecto de color simple sin implied odds', rem: 'S/ 8', pay: false },
    { pot: 36, bet: 12, draw: 'Proyecto de color al As (9 outs ≈ 18%)', rem: 'S/ 95', pay: true },
    { pot: 40, bet: 30, draw: 'Escalera abierta sin implied odds', rem: 'S/ 10', pay: false },
    { pot: 28, bet: 21, draw: 'Combo Draw (15 outs ≈ 30%)', rem: 'S/ 85', pay: true },
    { pot: 32, bet: 32, draw: 'Gutshot (4 outs ≈ 8%)', rem: 'S/ 90', pay: false },
    { pot: 14, bet: 7, draw: 'Gutshot (4 outs ≈ 8%)', rem: 'S/ 60', pay: false },
  ];
  for (let mult = 1; mult <= 9; mult++) {
    decCases.forEach((dc, idx) => {
      const pot = dc.pot * mult;
      const bet = dc.bet * mult;
      potOddsList.push({
        id: `b-podec-${mult}-${idx}`,
        block: 'Bloque B',
        category: 'math_pot_odds',
        topic: 'Decisión Pot Odds en Soles',
        question: `En el Turn el pozo es de S/ ${pot}. Un rival (con ${dc.rem} detrás) apuesta S/ ${bet}. Llevas ${dc.draw}. ¿Pagas o botas?`,
        options: [
          { key: 'a', text: 'Pagar: la matemática y el efectivo detrás lo justifican' },
          { key: 'b', text: 'Fold: no te alcanzan las Pot Odds ni el premio implícito' },
        ],
        correct: dc.pay ? 'a' : 'b',
        explanation: dc.pay
          ? `Con ${dc.draw} y ${dc.rem} detrás frente a S/ ${bet} en pozo S/ ${pot}, pagar es rentable.`
          : `Frente a S/ ${bet} en pozo S/ ${pot} y con ${dc.rem} detrás, tu probabilidad no alcanza: Fold claro.`,
      });
    });
  }

  // 4. postflop_multiway (200)
  const mwList: ExamQuestion[] = [];
  const q8 = DIAMOND_QUIZ.find((q) => q.id === 8)!;
  const q9 = DIAMOND_QUIZ.find((q) => q.id === 9)!;
  [q8, q9].forEach((oq) => {
    mwList.push({
      id: `oficial-${oq.id}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'Quiz Oficial 6.2',
      question: oq.question,
      options: oq.options,
      correct: oq.correct,
      explanation: oq.explanation,
    });
  });

  // 60 Flop texture questions
  const textures: { board: string; type: 'a' | 'b' | 'c' | 'd'; label: string }[] = [
    { board: 'K♠7♥2♦', type: 'a', label: 'Seco' },
    { board: 'A♦8♣3♥', type: 'a', label: 'Seco' },
    { board: 'Q♠5♥2♣', type: 'a', label: 'Seco' },
    { board: 'J♦6♣2♠', type: 'a', label: 'Seco' },
    { board: 'K♣4♦2♥', type: 'a', label: 'Seco' },
    { board: 'A♥9♣3♦', type: 'a', label: 'Seco' },
    { board: 'T♠4♥2♣', type: 'a', label: 'Seco' },
    { board: 'Q♦7♠2♥', type: 'a', label: 'Seco' },
    { board: 'K♥9♦2♣', type: 'a', label: 'Seco' },
    { board: 'A♠6♦2♣', type: 'a', label: 'Seco' },
    { board: 'J♣5♦2♥', type: 'a', label: 'Seco' },
    { board: 'T♦5♠2♥', type: 'a', label: 'Seco' },
    { board: '9♠4♦2♣', type: 'a', label: 'Seco' },
    { board: 'K♦6♥3♣', type: 'a', label: 'Seco' },
    { board: 'A♣7♦2♠', type: 'a', label: 'Seco' },
    { board: 'J♥T♥8♣', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'T♣9♣7♦', type: 'b', label: 'Mojado / Coordinado' },
    { board: '8♠7♠6♦', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'Q♥J♥9♣', type: 'b', label: 'Mojado / Coordinado' },
    { board: '9♦8♦6♣', type: 'b', label: 'Mojado / Coordinado' },
    { board: '7♥6♥5♠', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'K♠Q♠J♦', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'J♦9♦8♣', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'T♠8♠7♥', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'Q♣T♣9♦', type: 'b', label: 'Mojado / Coordinado' },
    { board: '8♥6♥5♣', type: 'b', label: 'Mojado / Coordinado' },
    { board: '9♠7♠6♥', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'K♥J♥T♣', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'J♣T♣7♦', type: 'b', label: 'Mojado / Coordinado' },
    { board: '7♠6♠4♥', type: 'b', label: 'Mojado / Coordinado' },
    { board: 'Q♥Q♣5♦', type: 'c', label: 'Emparejado' },
    { board: '7♠7♦2♣', type: 'c', label: 'Emparejado' },
    { board: 'J♣J♦4♥', type: 'c', label: 'Emparejado' },
    { board: 'K♠K♥3♦', type: 'c', label: 'Emparejado' },
    { board: 'A♦A♣6♠', type: 'c', label: 'Emparejado' },
    { board: 'T♥T♠4♣', type: 'c', label: 'Emparejado' },
    { board: '9♣9♦2♥', type: 'c', label: 'Emparejado' },
    { board: '8♠8♥3♣', type: 'c', label: 'Emparejado' },
    { board: '6♦6♣K♠', type: 'c', label: 'Emparejado' },
    { board: '5♥5♠Q♦', type: 'c', label: 'Emparejado' },
    { board: '4♣4♦A♥', type: 'c', label: 'Emparejado' },
    { board: '3♠3♥J♣', type: 'c', label: 'Emparejado' },
    { board: '2♦2♣K♥', type: 'c', label: 'Emparejado' },
    { board: 'Q♠Q♦8♣', type: 'c', label: 'Emparejado' },
    { board: '9♥9♠5♦', type: 'c', label: 'Emparejado' },
    { board: '9♠6♠2♠', type: 'd', label: 'Monocolor' },
    { board: 'K♦8♦3♦', type: 'd', label: 'Monocolor' },
    { board: 'A♥5♥2♥', type: 'd', label: 'Monocolor' },
    { board: 'Q♣7♣4♣', type: 'd', label: 'Monocolor' },
    { board: 'J♠9♠3♠', type: 'd', label: 'Monocolor' },
    { board: 'T♦6♦2♦', type: 'd', label: 'Monocolor' },
    { board: '8♥5♥3♥', type: 'd', label: 'Monocolor' },
    { board: 'K♣T♣4♣', type: 'd', label: 'Monocolor' },
    { board: 'A♠7♠4♠', type: 'd', label: 'Monocolor' },
    { board: 'Q♦9♦5♦', type: 'd', label: 'Monocolor' },
    { board: 'J♥8♥2♥', type: 'd', label: 'Monocolor' },
    { board: '9♣6♣3♣', type: 'd', label: 'Monocolor' },
    { board: '7♠5♠2♠', type: 'd', label: 'Monocolor' },
    { board: 'T♥7♥4♥', type: 'd', label: 'Monocolor' },
    { board: 'A♦8♦3♦', type: 'd', label: 'Monocolor' },
  ];
  textures.forEach((ft, idx) => {
    mwList.push({
      id: `b-tex-${idx + 1}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'Lectura de Flop',
      question: `El Flop cae ${ft.board}. ¿Cómo lo clasificas en 2 segundos?`,
      options: [
        { key: 'a', text: 'Seco' },
        { key: 'b', text: 'Mojado / Coordinado' },
        { key: 'c', text: 'Emparejado' },
        { key: 'd', text: 'Monocolor' },
      ],
      correct: ft.type,
      explanation: `${ft.board} es un Flop ${ft.label}.`,
    });
  });

  // 70 Multiway vs 1v1 & Asiento Sándwich spots
  const mwHands = [
    { hand: 'K8', board: 'K-9-4', role: 'Mano defensiva: pasa y paga 1 apuesta pequeña; bota ante presión', big: false },
    { hand: 'K7', board: 'K-8-3', role: 'Mano defensiva: pasa y paga 1 apuesta pequeña; bota ante presión', big: false },
    { hand: 'A6', board: 'A-9-4', role: 'Mano defensiva: controla el pozo y bota ante presión fuerte', big: false },
    { hand: 'QJ', board: 'Q-T-5', role: '1 a 2 calles controlando si el tablero se vuelve peligroso', big: false },
    { hand: 'QQ', board: 'J-9-6 mojado', role: 'Precaución: apuesta 1 vez o controla; bota ante subidas fuertes de un profundo', big: false },
    { hand: 'KK', board: 'Q-J-8 mojado', role: 'Precaución: un solo par en 5-Way profundo no aguanta subidas fuertes', big: false },
    { hand: '98', board: 'K-9-4 (segundo par)', role: 'Botar frente a apuestas firmes sin proyecto fuerte de respaldo', big: false },
    { hand: 'AK', board: '9-6-3 (As-alto)', role: 'Pasar y botar automáticamente si alguien apuesta', big: false },
    { hand: 'AQ', board: 'J-8-4 (sin ligar)', role: 'Pasar y botar automáticamente si alguien apuesta', big: false },
    { hand: 'Trío de 99', board: 'K-9-4', role: 'Apuesta grande directa: cobra de inmediato a todos los pagadores', big: true },
    { hand: 'Doble par KQ', board: 'K-Q-5', role: 'Apuesta grande directa: cobra de inmediato a todos los pagadores', big: true },
    { hand: 'Escalera J-T', board: 'Q-9-8', role: 'Apuesta grande directa: cobra de inmediato a todos los pagadores', big: true },
  ];
  for (let pCount = 4; pCount <= 6; pCount++) {
    for (const stack of [60, 80, 100]) {
      mwHands.forEach((mh, idx) => {
        mwList.push({
          id: `b-mw-${pCount}w-${stack}-${idx}`,
          block: 'Bloque B',
          category: 'postflop_multiway',
          topic: 'Regla de Oro 2 (Multiway)',
          question: `Pozo de ${pCount} amigos con pilas profundas de S/ ${stack}. Sobre ${mh.board} llevas ${mh.hand}. ¿Cuál es el plan correcto?`,
          options: [
            { key: 'a', text: 'Apostar grande las 3 calles por valor pase lo que pase' },
            { key: 'b', text: mh.role },
            { key: 'c', text: 'Ir all-in en el Flop de farol' },
          ],
          correct: mh.big ? 'a' : 'b',
          explanation: `En pozos de ${pCount} jugadores profundos (S/ ${stack}): ${mh.role}.`,
        });
      });
    }
  }

  // 48 C-Bet 1v1 vs Multiway & Sandwich spots
  const cbetBoards = [
    'A♠7♥2♦', 'K♦8♣3♥', 'Q♥Q♣5♦', 'J♠J♦4♣', 'A♣6♦2♠', 'K♥5♠2♦',
    'T♣T♦3♥', 'Q♠7♣2♦', 'A♦9♠3♣', 'K♣7♦2♥', 'J♥6♠2♦', '9♠9♣4♦',
    'A♥4♣2♦', 'K♠6♣3♦', 'Q♦8♥2♠', 'T♠6♥3♣',
  ];
  cbetBoards.forEach((b, idx) => {
    mwList.push({
      id: `b-cbet-1v1-${idx}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'C-Bet en 1 vs 1',
      question: `Abriste a S/ 0.30 y solo pagó 1 amigo (1 vs 1). El Flop cae ${b}. ¿Conviene hacer C-Bet frecuente?`,
      options: [
        { key: 'a', text: 'Sí: C-Bet de 1/3 a 1/2 del pozo (tu rango tiene más cartas altas)' },
        { key: 'b', text: 'No: nunca apuestes en el Flop en 1 vs 1' },
        { key: 'c', text: 'Solo si tienes póker' },
      ],
      correct: 'a',
      explanation: `Sección 3.4: En 1 vs 1 haz c-bet frecuente (1/3 a 1/2 pozo) en flops secos altos o emparejados.`,
    });

    mwList.push({
      id: `b-sandwich-pos-${idx}`,
      block: 'Bloque B',
      category: 'postflop_multiway',
      topic: 'El Asiento Sándwich',
      question: `Pozo de 5 amigos en ${b}. Estás en medio de la ronda (alguien a tu derecha apuesta y faltan 2 o 3 por hablar detrás). Tienes un par débil. ¿Qué haces?`,
      options: [
        { key: 'a', text: 'Fold: en el asiento sándwich juega súper cerrado (solo manos fuertes o proyectos a las nuts)' },
        { key: 'b', text: 'Pagar para ver qué hacen los de atrás' },
        { key: 'c', text: 'Subir mínimo' },
      ],
      correct: 'a',
      explanation: 'Sección 3.2.1: El Asiento Sándwich es la trampa del jugador del medio; evita pagar con manos flojas.',
    });
  });

  return [
    ...takeExact(stacks, 200),
    ...takeExact(outsList, 200),
    ...takeExact(potOddsList, 200),
    ...takeExact(mwList, 200),
  ];
}
