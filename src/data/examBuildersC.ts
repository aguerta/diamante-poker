import { DIAMOND_QUIZ } from './diamondQuiz';
import { ExamQuestion, takeExact } from './examBuildersA';

export function buildBloqueC(): ExamQuestion[] {
  // 1. postflop_draws (200) — Regla de Oro 4: Proyectos Nuts vs Dominados
  const drawsList: ExamQuestion[] = [];
  const q10 = DIAMOND_QUIZ.find((q) => q.id === 10)!;
  drawsList.push({
    id: 'oficial-10',
    block: 'Bloque C',
    category: 'postflop_draws',
    topic: 'Quiz Oficial 6.2',
    question: q10.question,
    options: q10.options,
    correct: q10.correct,
    explanation: q10.explanation,
  });

  const flushMatchups = [
    { nuts: 'A♠5♠', dom: '7♠5♠', board: 'K♠T♠4♣' },
    { nuts: 'A♦4♦', dom: '6♦4♦', board: 'Q♦J♦5♣' },
    { nuts: 'A♣7♣', dom: '8♣6♣', board: 'K♣9♣4♦' },
    { nuts: 'A♥9♥', dom: '5♥4♥', board: 'J♥T♥3♠' },
    { nuts: 'A♦2♦', dom: '5♦4♦', board: 'K♦9♦3♣' },
    { nuts: 'A♠8♠', dom: '6♠4♠', board: 'Q♠9♠3♣' },
    { nuts: 'A♣3♣', dom: '7♣4♣', board: 'J♣8♣2♦' },
    { nuts: 'A♥6♥', dom: '5♥3♥', board: 'K♥Q♥4♠' },
    { nuts: 'A♦8♦', dom: '7♦5♦', board: 'J♦T♦2♣' },
    { nuts: 'A♠3♠', dom: '8♠5♠', board: 'K♠Q♠6♦' },
    { nuts: 'A♣5♣', dom: '6♣3♣', board: 'T♣9♣2♥' },
    { nuts: 'A♥2♥', dom: '6♥4♥', board: 'Q♥9♥5♠' },
    { nuts: 'A♦7♦', dom: '8♦6♦', board: 'K♦J♦3♠' },
    { nuts: 'A♠9♠', dom: '7♠4♠', board: 'Q♠T♠2♦' },
    { nuts: 'A♣4♣', dom: '5♣2♣', board: 'K♣J♣6♥' },
    { nuts: 'A♥8♥', dom: '7♥6♥', board: 'Q♥J♥2♠' },
    { nuts: 'A♦6♦', dom: '5♦3♦', board: 'T♦8♦4♣' },
    { nuts: 'A♠7♠', dom: '6♠5♠', board: 'J♠8♠3♦' },
    { nuts: 'A♣9♣', dom: '8♣4♣', board: 'Q♣T♣5♥' },
    { nuts: 'A♥5♥', dom: '7♥3♥', board: 'K♥9♥2♠' },
  ];

  for (const players of [4, 5]) {
    for (const stack of [60, 80, 100]) {
      flushMatchups.forEach((fm, idx) => {
        drawsList.push({
          id: `c-draw-nuts-${players}-${stack}-${idx}`,
          block: 'Bloque C',
          category: 'postflop_draws',
          topic: 'Proyectos a las Nuts',
          question: `Pozo de ${players} personas con pilas de S/ ${stack} en Flop ${fm.board}. ¿Cuál de estos dos proyectos imprime dinero a largo plazo?`,
          options: [
            { key: 'a', text: fm.nuts },
            { key: 'b', text: fm.dom },
            { key: 'c', text: 'Ambos tienen el mismo valor' },
          ],
          correct: 'a',
          explanation: `${fm.nuts} apunta al color máximo (nuts); ${fm.dom} sufre de Reverse Implied Odds contra colores superiores.`,
        });

        drawsList.push({
          id: `c-draw-dom-${players}-${stack}-${idx}`,
          block: 'Bloque C',
          category: 'postflop_draws',
          topic: 'Proyectos Dominados (Reverse Implied Odds)',
          question: `En ${fm.board} (${players}-Way, pilas S/ ${stack}), un rival apuesta fuerte (75% del pozo) y tienes ${fm.dom}. ¿Qué riesgo oculto corres si pagas?`,
          options: [
            { key: 'a', text: 'Reverse Implied Odds: aunque completes tu color bajo, 1 de cada 4 veces otro tiene color al As o Rey y pierdes media pila' },
            { key: 'b', text: 'Ninguno: cualquier color gana siempre en 5-Way' },
            { key: 'c', text: 'Solo pierdes si sale otro par' },
          ],
          correct: 'a',
          explanation: `Sección 3.3: En pozos de 4–5 amigos, completar un color bajo (${fm.dom}) te hace perder la pila contra un color superior.`,
        });
      });
    }
  }

  // Straight high vs low draws (20+)
  const straightMatchups = [
    { high: 'Q♠J♣', low: '7♠6♣', board: 'T♦9♥8♠' },
    { high: 'K♦Q♣', low: '8♦7♣', board: 'J♠T♥9♦' },
    { high: 'J♥T♠', low: '6♥5♠', board: '9♣8♦7♥' },
    { high: 'A♠K♦', low: '9♠8♦', board: 'Q♣J♥T♠' },
    { high: 'T♣9♦', low: '5♣4♦', board: '8♥7♠6♣' },
  ];
  for (const stack of [50, 80, 100]) {
    straightMatchups.forEach((sm, idx) => {
      drawsList.push({
        id: `c-str-dom-${stack}-${idx}`,
        block: 'Bloque C',
        category: 'postflop_draws',
        topic: 'Escalera Alta vs Baja',
        question: `Pozo de 4 amigos profundos (S/ ${stack}) en ${sm.board}. ¿Por qué ${sm.low} es peligrosa comparada con ${sm.high}?`,
        options: [
          { key: 'a', text: `${sm.low} es escalera por abajo y va aplastada por ${sm.high} (Reverse Implied Odds)` },
          { key: 'b', text: 'Ambas escaleras empatan siempre' },
          { key: 'c', text: `${sm.low} es mejor porque se ve menos` },
        ],
        correct: 'a',
        explanation: `Regla de Oro 4: persigue escaleras por arriba (${sm.high}) y huye de escaleras dominadas por abajo (${sm.low}).`,
      });
    });
  }

  // 2. postflop_value (200) — Bola de Nieve, Donk-Bet, Valor Fino, Farol Puro vs Semifarol
  const valueList: ExamQuestion[] = [];
  const q11 = DIAMOND_QUIZ.find((q) => q.id === 11)!;
  valueList.push({
    id: 'oficial-11',
    block: 'Bloque C',
    category: 'postflop_value',
    topic: 'Quiz Oficial 6.2',
    question: q11.question,
    options: q11.options,
    correct: q11.correct,
    explanation: q11.explanation,
  });

  // 60 Bola de Nieve sizing scenarios
  const snowPots = [0.6, 0.9, 1.2, 1.5, 1.8];
  const snowHands = [
    '7♠7♥ en J♣7♦3♠',
    '8♠8♥ en K♣8♦4♠',
    'Q♠Q♥ en Q♦9♣2♠',
    'A♠K♠ en A♦K♣5♥',
    '6♣6♦ en T♠6♥3♣',
    '9♦9♣ en A♠9♥4♦',
    'J♠J♦ en J♣6♥2♦',
    'K♦Q♦ en K♠Q♣7♥',
    '5♥5♠ en Q♣5♦2♥',
    '4♣4♠ en A♦4♥3♣',
    'T♠T♥ en K♦T♣2♠',
    'A♣J♣ en A♥J♠5♦',
  ];
  snowPots.forEach((pot, pIdx) => {
    snowHands.forEach((sh, hIdx) => {
      const fBet = pot.toFixed(2);
      const tBet = (pot * 2.5).toFixed(2);
      const rBet = (pot * 7).toFixed(2);
      valueList.push({
        id: `c-snow-${pIdx}-${hIdx}`,
        block: 'Bloque C',
        category: 'postflop_value',
        topic: 'Efecto Bola de Nieve',
        question: `Pozo de S/ ${pot.toFixed(2)} contra un Calling Station de S/ 90. Ligas ${sh}. ¿Cómo apuestas para cobrarle en grande?`,
        options: [
          { key: 'a', text: `Bola de Nieve (75–100% del pozo en 3 calles: ~S/ ${fBet} → S/ ${tBet} → S/ ${rBet})` },
          { key: 'b', text: 'Apostar S/ 0.20 o pasar en el Flop para no asustarlo' },
          { key: 'c', text: 'Pasar Flop y Turn y apostar S/ 1.00 en River' },
        ],
        correct: 'a',
        explanation: `Como el pozo preflop es chico (S/ ${pot.toFixed(2)}), apostar 75–100% desde el Flop activa la Bola de Nieve.`,
      });
    });
  });

  // 45 Donk-Bet Multiway wet flops
  const wetBoards = [
    '7♥6♣4♥', 'J♠T♠8♣', '9♦8♦5♣', 'Q♥J♥6♠', 'T♣8♣6♦',
    '6♠5♠3♥', 'K♦Q♦9♣', 'J♣9♣7♥', '8♦7♦4♣', 'Q♠T♠8♥',
    '9♥7♥5♣', 'T♠9♠6♦', '7♦6♦3♣', 'J♥8♥6♠', 'K♣T♣8♦',
  ];
  for (const pCount of [4, 5, 6]) {
    wetBoards.forEach((wb, idx) => {
      const pot = (pCount * 0.3).toFixed(2);
      valueList.push({
        id: `c-donk-${pCount}-${idx}`,
        block: 'Bloque C',
        category: 'postflop_value',
        topic: 'Donk-Bet Multiway',
        question: `Pozo de ${pCount} amigos (pozo S/ ${pot}). Ligas trío o doble par en el flop mojado ${wb} y hablas primero. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Donk-Bet directo del 80–100% del pozo para no regalar cartas gratis' },
          { key: 'b', text: 'Pasar siempre esperando hacer check-raise' },
          { key: 'c', text: 'Apostar S/ 0.10 mínimo' },
        ],
        correct: 'a',
        explanation: `Sección 4.1.2: En pozos de ${pCount} personas en mesa mojada (${wb}), pasar regala cartas gratis. Sal apostando 80–100%.`,
      });
    });
  }

  // 45 Valor Fino (Thin Value) en el River
  const thinPots = [4, 6, 8, 10, 12, 14, 16, 18, 20];
  const thinHands = ['K-J (par alto)', 'A-T (par alto)', 'Q-J (par alto)', 'J-T (par alto)', 'K-T (par alto)'];
  thinPots.forEach((pot, pIdx) => {
    thinHands.forEach((th, hIdx) => {
      const low = (pot * 0.3).toFixed(2);
      const high = (pot * 0.4).toFixed(2);
      valueList.push({
        id: `c-thin-${pIdx}-${hIdx}`,
        block: 'Bloque C',
        category: 'postflop_value',
        topic: 'Valor Fino (30–40%)',
        question: `Pozo de S/ ${pot} en un River tranquilo. Llevas ${th} (mano buena pero vulnerable) y el rival pasa. ¿Qué tamaño extrae mejor valor fino?`,
        options: [
          { key: 'a', text: `30–40% del pozo (S/ ${low}–${high}) para que paguen segundos/terceros pares` },
          { key: 'b', text: `100% del pozo (S/ ${pot}) para que boten todos los peores` },
          { key: 'c', text: 'Check atrás siempre' },
        ],
        correct: 'a',
        explanation: `Sección 4.3: Apuesta de Valor Fino (30–40% = S/ ${low}–${high}) cobra a pares peores curiosos.`,
      });
    });
  });

  // 60 Farol Puro vs Semifarol
  for (let i = 0; i < 60; i++) {
    const isSemi = i % 2 === 0;
    const outs = 8 + (i % 8);
    if (isSemi) {
      valueList.push({
        id: `c-semi-${i}`,
        block: 'Bloque C',
        category: 'postflop_value',
        topic: 'Semifarol Selectivo',
        question: `Caso #${i + 1}: Estás en posición contra un rival profundo (S/ ${65 + i}) con un proyecto a las nuts de ${outs} outs en el Flop. ¿Por qué conviene un Semifarol?`,
        options: [
          { key: 'a', text: 'Tienes dos vías de victoria: que bote ahora o ligar tu monstruo en Turn/River' },
          { key: 'b', text: 'Porque el semifarol siempre se hace con 0 outs en el River' },
          { key: 'c', text: 'Para regalar el pozo' },
        ],
        correct: 'a',
        explanation: `Sección 4.1.1: El semifarol con ${outs} outs a las nuts en posición contra profundos ofrece doble vía de ganancia.`,
      });
    } else {
      valueList.push({
        id: `c-purebluff-${i}`,
        block: 'Bloque C',
        category: 'postflop_value',
        topic: 'Cero Faroles Puros',
        question: `Caso #${i + 1}: Llegas al River con aire total (0% de mejora) frente a un amigo Calling Station de S/ ${55 + i}. ¿Debes intentar un farol puro de S/ ${7 + (i % 15)}?`,
        options: [
          { key: 'a', text: 'No: elimina los faroles puros casi al 100% contra pagadores' },
          { key: 'b', text: 'Sí: mientras más grande el farol, mejor funciona contra pagadores' },
          { key: 'c', text: 'Sí, si abriste a S/ 0.10 en Preflop' },
        ],
        correct: 'a',
        explanation: 'Regla de Oro 3: Los Calling Stations pagan mirando solo sus cartas; elimina los faroles puros contra ellos.',
      });
    }
  }

  // 3. postflop_archetypes (200) — Regla 5, Maníaco, Nit, Calling Station, TAG, Tilt & Control Mental
  const archList: ExamQuestion[] = [];
  [12, 13, 14, 15].forEach((qid) => {
    const oq = DIAMOND_QUIZ.find((q) => q.id === qid)!;
    archList.push({
      id: `oficial-${oq.id}`,
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Quiz Oficial 6.2',
      question: oq.question,
      options: oq.options,
      correct: oq.correct,
      explanation: oq.explanation,
    });
  });

  // 70 River Check-Raise (Pasivo vs Maníaco)
  const riverHands = [
    { hand: 'A♥K♣', board: 'K♠8♦4♣2♥T♠' },
    { hand: 'A♠Q♥', board: 'Q♦8♣4♠2♥9♣' },
    { hand: 'K♦Q♦', board: 'K♣7♥3♠2♦J♣' },
    { hand: 'A♣J♦', board: 'A♠T♥6♣2♦9♠' },
    { hand: 'Q♠J♠', board: 'Q♣7♦3♥2♠8♣' },
    { hand: 'K♥J♥', board: 'K♦9♣4♠2♥7♦' },
    { hand: 'A♦T♦', board: 'A♣8♥3♠2♦6♣' },
  ];
  for (let i = 0; i < 5; i++) {
    const pot = 10 + i * 4;
    const bet = 6 + i * 2;
    const raiseTo = 20 + i * 6;
    riverHands.forEach((rh, hIdx) => {
      archList.push({
        id: `c-r5-pas-${i}-${hIdx}`,
        block: 'Bloque C',
        category: 'postflop_archetypes',
        topic: 'Regla de Oro 5 (Pasivo)',
        question: `Pozo de S/ ${pot} en el River (${rh.board}, S/ 80 detrás). Llevas ${rh.hand} (par alto). Apuestas S/ ${bet} y un rival pasivo te sube a S/ ${raiseTo}. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Fold disciplinado: un pasivo casi nunca farolea ahí' },
          { key: 'b', text: 'Call por curiosidad' },
          { key: 'c', text: 'Resubir all-in' },
        ],
        correct: 'a',
        explanation: 'Regla de Oro 5: cuando un rival pasivo paga Flop y Turn y sube grande en el River, bota tu par alto sin remordimientos.',
      });

      archList.push({
        id: `c-r5-man-${i}-${hIdx}`,
        block: 'Bloque C',
        category: 'postflop_archetypes',
        topic: 'Excepción Regla 5 (Maníaco)',
        question: `Mismo escenario (${rh.hand} en ${rh.board}, pozo S/ ${pot}), pero quien te sube a S/ ${raiseTo} en el River es el Maníaco confirmado de la mesa. ¿Qué haces?`,
        options: [
          { key: 'a', text: 'Call tranquilo (cazafaroles) sin resubirle' },
          { key: 'b', text: 'Fold por miedo' },
          { key: 'c', text: 'Resubir fuerte para que bote sus faroles' },
        ],
        correct: 'a',
        explanation: 'Excepción Regla 5: contra un Maníaco confirmado, actúa de cazafaroles y deja que se ahorque solo sin resubirle.',
      });
    });
  }

  // 80 Arquetipos (Calling Station, Nit, Maníaco, TAG)
  const archProfiles = [
    {
      name: 'Calling Station (El Pagador)',
      signs: [
        'entra a casi todos los flops por S/ 0.10–0.30 y paga con cualquier par hasta el River',
        'casi nunca sube, pero paga por curiosidad con terceros pares y proyectos débiles',
        'mira solo sus cartas sin importar si apuestas S/ 0.50 o S/ 1.50',
        'llega al Showdown con K-4 o pareja de cincos pagando 3 calles',
      ],
      exploit: 'Cero faroles puros; apuesta grande (75–100%) con valor real en 3 calles y bota si te sube en el River',
    },
    {
      name: 'Nit (El Conservador)',
      signs: [
        'bota el 85% de sus manos preflop y solo entra con cartas muy fuertes',
        'abandona rápido en el Flop si no conecta algo grande',
        'casi nunca farolea y solo sube en Turn o River con monstruos',
        'tiene miedo de perder billetes y juega súper apretado',
      ],
      exploit: 'Presiónalo en botes chicos 1 vs 1 (c-bet frecuente), pero si te sube fuerte bota todo salvo monstruos',
    },
    {
      name: 'Maníaco (LAG extremo)',
      signs: [
        'abre siempre a S/ 0.30 y mete apuestas exageradas sin miedo',
        'dispara faroles gigantes en Flop, Turn y River con proyectos fallidos',
        'resube con basura para intentar intimidar a la mesa',
        'mostró varios faroles locos seguidos en la última hora',
      ],
      exploit: 'Excepción Regla 5: paga más ligero con pares altos fuertes (cazafaroles) en vez de subirle',
    },
    {
      name: 'TAG (El Sólido)',
      signs: [
        'selecciona bien sus manos sin entrar con basura en Preflop',
        'apuesta con sentido cuando tiene valor o proyectos fuertes',
        'respeta los pozos multiway y no regala dinero en el River',
        'juega ordenado y disciplinado durante toda la sesión',
      ],
      exploit: 'Evita guerras de ego sin posición y prioriza cobrarles a pagadores y maníacos profundos',
    },
  ];
  archProfiles.forEach((ap, aIdx) => {
    ap.signs.forEach((sign, sIdx) => {
      archList.push({
        id: `c-arch-sig-${aIdx}-${sIdx}`,
        block: 'Bloque C',
        category: 'postflop_archetypes',
        topic: 'Lectura de Arquetipos',
        question: `Observas que un amigo ${sign}. ¿Qué arquetipo es y cuál es tu plan exacto?`,
        options: [
          { key: 'a', text: `${ap.name}: ${ap.exploit}` },
          { key: 'b', text: 'Farolear todas las manos en el River con 7-2' },
          { key: 'c', text: 'Entrar a S/ 0.10 con cualquier dos cartas' },
        ],
        correct: 'a',
        explanation: `Es un ${ap.name}: ${ap.exploit}.`,
      });
    });
  });

  // 50+ Tilt, Disciplina AA profunda, Sentarse Profundo, Efectivo Cómodo & Checklist 3s
  const mentalItems = [
    { q: 'Llevas AA (un solo par) con S/ 100 detrás en 9♠7♠6♠2♣T♦ y un profundo pasivo va all-in por S/ 70 en River. ¿Qué haces?', a: 'Fold: en pilas profundas un solo par no aguanta S/ 70+ de presión', exp: 'Módulo 2.2: Nunca arriesgues S/ 60–100 con un solo par ante presión gigante.' },
    { q: 'Llevas KK con S/ 90 detrás en Q♥J♥T♣4♦ y dos profundos van all-in en el Turn. ¿Qué haces?', a: 'Fold disciplinado: tu overpair va aplastado en mesa súper mojada', exp: 'Regla de Oro 2: Para jugar toda la pila profunda necesitas doble par o mejor.' },
    { q: 'Perdiste S/ 40 por un Bad Beat (AA vs 77 en River) y sientes rabia. ¿Qué haces?', a: 'Pausa de 5 minutos o retírate por la noche para evitar el tilt', exp: 'Sección 5.1: El tilt destruye ganancias de toda la noche.' },
    { q: 'Vas ganando S/ 60 hoy. ¿Justifica eso abrir a S/ 0.30 con 9♠4♦?', a: 'No: cada mano es independiente del marcador del día', exp: 'Sección 5.1: No cambies tu plan por el marcador del día.' },
    { q: 'Vas perdiendo S/ 20 hoy. ¿Justifica eso pagar una subida imposible en el River?', a: 'No: ir perdiendo no vuelve rentable un mal pago', exp: 'Sección 5.1: Cada mano es independiente.' },
    { q: 'Varios amigos tienen S/ 100 en la mesa. ¿Por qué te conviene sentarte profundo (S/ 50–100) si te es cómodo?', a: 'Porque nunca puedes ganar más dinero del que tú mismo tienes en la mesa cuando ligas un monstruo', exp: 'Módulo 0.2: Sentarse profundo maximiza tus ganancias con monstruos.' },
    { q: '¿Qué pasa si juegas con efectivo que te duele perder?', a: 'Te vuelves un Nit predecible y dejas de apostar grande con tus mejores manos', exp: 'Sección 5.1: Juega con efectivo que no te duela perder.' },
    { q: 'Según el Checklist de 3 Segundos, ¿cuáles son los únicos 2 motivos válidos para poner fichas?', a: 'Valor (que pague algo peor) o Semifarol fuerte', exp: 'Anexo A: Nunca pongas fichas por curiosidad o costo hundido.' },
    { q: '¿Qué es lo primero del Checklist de 3 Segundos antes de apostar o pagar?', a: 'Revisar el Stack Efectivo de los rivales y cuántos somos en el pozo', exp: 'Anexo A paso 1: Cortos vs Profundos y 1 vs 1 vs 4+.' },
    { q: 'En tu mesa sin ciegas, ¿por qué no existe el "robo de ciegas"?', a: 'Porque nadie pone dinero obligatorio antes de ver cartas: si todos botan ganas S/ 0', exp: 'Prefacio: Esperar cartas buenas es gratis.' },
  ];
  mentalItems.forEach((mi, idx) => {
    archList.push({
      id: `c-mental-${idx + 1}`,
      block: 'Bloque C',
      category: 'postflop_archetypes',
      topic: 'Control Mental y Disciplina',
      question: mi.q,
      options: [
        { key: 'a', text: mi.a },
        { key: 'b', text: 'Jugar más rápido y subir todas las manos para recuperar' },
        { key: 'c', text: 'Entrar a S/ 0.10 con cualquier mano para ver muchos flops' },
      ],
      correct: 'a',
      explanation: mi.exp,
    });
  });

  // Add 105 deep-stack & River discipline variations to guarantee >= 200 in postflop_archetypes
  const deepHands = ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AK (Top Pair)', 'AQ (Top Pair)'];
  const deepBoards = [
    '9♠8♠7♥2♣K♦', 'J♥T♥8♣3♦9♠', 'Q♣J♣9♦4♥T♠', '8♦7♦6♣2♠J♥', 'T♠9♠7♣3♥Q♦',
    '7♥6♥5♠2♦A♣', 'K♠Q♠J♣4♦9♥', '9♣8♣6♦2♥T♠', 'J♦9♦7♣3♠Q♥', 'T♥8♥6♠4♣J♦',
    'Q♠T♠9♥3♣K♦', '7♦6♦4♠2♣9♥', '8♣7♣5♦3♥T♠', 'K♦J♦9♣2♠Q♥', 'A♠J♠T♥4♣K♦',
  ];
  deepHands.forEach((dh, dIdx) => {
    deepBoards.forEach((db, bIdx) => {
      const stack = 60 + ((dIdx * 7 + bIdx * 5) % 60);
      archList.push({
        id: `c-deep-disc-${dIdx}-${bIdx}`,
        block: 'Bloque C',
        category: 'postflop_archetypes',
        topic: 'Disciplina en Pilas Profundas',
        question: `Con pilas de S/ ${stack} detrás, llevas ${dh} (un solo par) en ${db} y un rival profundo pasivo va all-in en el River. ¿Cuál es la jugada Diamante?`,
        options: [
          { key: 'a', text: `Fold: en pilas profundas de S/ ${stack} un solo par no aguanta presión total en tablero súper conectado` },
          { key: 'b', text: `Pagar S/ ${stack} porque es un par alto` },
          { key: 'c', text: 'Pagar por curiosidad' },
        ],
        correct: 'a',
        explanation: `En pilas profundas (S/ ${stack}), los pozos gigantes se ganan con tríos, dobles pares fuertes, escaleras o colores, no con un solo par.`,
      });
    });
  });

  return [
    ...takeExact(drawsList, 200),
    ...takeExact(valueList, 200),
    ...takeExact(archList, 200),
  ];
}
