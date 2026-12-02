import { Card, PositionName, RivalArchetype, SkillCategory } from '../types/poker';

export type PostflopTopic = 'all' | 'multiway' | 'draws' | 'value' | 'archetypes';

export interface PostflopScenario {
  id: string;
  category: Extract<
    SkillCategory,
    'postflop_multiway' | 'postflop_draws' | 'postflop_value' | 'postflop_archetypes'
  >;
  topic: Exclude<PostflopTopic, 'all'>;
  isSolvedCase?: boolean;
  caseLabel?: string;
  title: string;
  street: 'Preflop' | 'Flop' | 'Turn' | 'River' | 'Mental';
  playersInPot: number;
  potSoles: number;
  effectiveStackSoles: number;
  heroPosition: PositionName;
  heroCards: [Card, Card];
  boardCards: Card[];
  villainName: string;
  villainArchetype: RivalArchetype;
  situation: string;
  question: string;
  options: { id: string; label: string }[];
  correctId: string;
  casualMistake: string;
  diamondPlay: string;
  goldenRule: string;
}

export const POSTFLOP_SCENARIOS: PostflopScenario[] = [
  {
    id: 'caso-1-soles-aq-inicio',
    category: 'postflop_multiway',
    topic: 'multiway',
    isSolvedCase: true,
    caseLabel: 'Caso en Soles #1',
    title: 'Apertura en Inicio de ronda con mano Premium',
    street: 'Preflop',
    playersInPot: 6,
    potSoles: 0,
    effectiveStackSoles: 80,
    heroPosition: '1.º',
    heroCards: [
      { rank: 'A', suit: 's' },
      { rank: 'Q', suit: 's' },
    ],
    boardCards: [],
    villainName: '2 Profundos (S/ 100) + 3 Cortos (S/ 6–10)',
    villainArchetype: 'Casual',
    situation:
      'Mesa de 6 amigos. Eres el 1.º en hablar (tienes S/ 80) con A♠Q♠. Hay dos amigos profundos (S/ 100) y tres cortos (S/ 6–10).',
    question: '¿Cuánto abres en Preflop?',
    options: [
      { id: 'open-030', label: 'Abrir directo al máximo: S/ 0.30' },
      { id: 'open-010', label: 'Entrar suave a S/ 0.10 para que todos entren' },
      { id: 'fold', label: 'Fold por estar primero' },
    ],
    correctId: 'open-030',
    casualMistake: 'Abrir suave a S/ 0.10 "para que todos entren y no se asusten".',
    diamondPlay:
      'Abre directo al máximo (S/ 0.30). Llevas una mano Verde (Premium). Como nadie está obligado a subir por detrás, entrar a S/ 0.10 regala un flop casi gratis a 5 personas.',
    goldenRule: 'Regla de Oro 1: Con manos fuertes, abre SIEMPRE al máximo (S/ 0.30).',
  },
  {
    id: 'caso-2-soles-cortos-44',
    category: 'postflop_multiway',
    topic: 'multiway',
    isSolvedCase: true,
    caseLabel: 'Caso en Soles #2',
    title: 'Mesa con VARIOS compañeros de pila corta (S/ 4–8)',
    street: 'Preflop',
    playersInPot: 4,
    potSoles: 0.9,
    effectiveStackSoles: 7,
    heroPosition: 'Súper-BTN',
    heroCards: [
      { rank: '4', suit: 's' },
      { rank: '4', suit: 'd' },
    ],
    boardCards: [],
    villainName: '3 Cortos (S/ 5–8 c/u)',
    villainArchetype: 'Casual',
    situation:
      'El único amigo profundo ya botó. Un corto (S/ 6) abre a S/ 0.30 y otros dos cortos (S/ 5–8) pagan S/ 0.30. Te llega el turno en el Súper-Botón (tienes S/ 80) con 4♠4♦ (Amarilla).',
    question: '¿Pagas S/ 0.30 o botas?',
    options: [
      { id: 'fold', label: 'Fold (botar): contra varios cortos no conviene set-mining' },
      { id: 'call', label: 'Pagar S/ 0.30 (son solo 30 céntimos y hay 3 personas)' },
    ],
    correctId: 'fold',
    casualMistake: 'Pagar S/ 0.30 pensando "son solo 30 céntimos y hay 3 personas".',
    diamondPlay:
      'Fold (botar). Todos son pilas cortas (S/ 5–8): cuando ligas el 4 (1 de cada 8 veces) el premio es muy pequeño y te obliga a botar las otras 7 veces. Si hubiera 2 profundos de S/ 100 dentro, pagar S/ 0.30 sería excelente.',
    goldenRule: 'Módulo 2.2: Juega Amarillas SOLO contra pilas profundas (S/ 30–100+).',
  },
  {
    id: 'caso-3-soles-sandwich-k7',
    category: 'postflop_multiway',
    topic: 'multiway',
    isSolvedCase: true,
    caseLabel: 'Caso en Soles #3',
    title: 'Par alto débil en pozo de 5 personas (Multiway profundo)',
    street: 'Flop',
    playersInPot: 5,
    potSoles: 1.5,
    effectiveStackSoles: 80,
    heroPosition: '3.º',
    heroCards: [
      { rank: 'K', suit: 'c' },
      { rank: '7', suit: 'c' },
    ],
    boardCards: [
      { rank: 'K', suit: 'h' },
      { rank: '9', suit: 's' },
      { rank: '4', suit: 'd' },
    ],
    villainName: '1.º y 2.º (Profundos)',
    villainArchetype: 'Casual',
    situation:
      '5 amigos profundos (S/ 60–100) entran al Flop a S/ 0.30 (pozo = S/ 1.50). Estás en el asiento sándwich (2 por hablar detrás). El 1.º apuesta S/ 1.20 y el 2.º paga S/ 1.20.',
    question: '¿Qué haces con K♣7♣?',
    options: [
      { id: 'fold', label: 'Fold: par alto con kicker débil en sándwich 5-Way' },
      { id: 'call', label: 'Pagar S/ 1.20 porque tengo par de Reyes' },
      { id: 'raise', label: 'Subir a S/ 4.00 para proteger' },
    ],
    correctId: 'fold',
    casualMistake: 'Pagar S/ 1.20 porque "tengo par de Reyes".',
    diamondPlay:
      'Fold. Contra dos rivales que ya mostraron fuerza y dos más por hablar detrás, tu K-7 con kicker débil casi siempre va aplastado por KQ, KJ, KT, K9 o un trío.',
    goldenRule: 'Regla de Oro 2: Degrada tus pares en pozos de 4+ jugadores profundos.',
  },
  {
    id: 'caso-4-soles-nuts-vs-dom',
    category: 'postflop_draws',
    topic: 'draws',
    isSolvedCase: true,
    caseLabel: 'Caso en Soles #4',
    title: 'Proyecto a las Nuts vs. Proyecto Dominado en 4-Way',
    street: 'Flop',
    playersInPot: 4,
    potSoles: 1.2,
    effectiveStackSoles: 100,
    heroPosition: 'Súper-BTN',
    heroCards: [
      { rank: '6', suit: 'd' },
      { rank: '4', suit: 'd' },
    ],
    boardCards: [
      { rank: 'Q', suit: 'd' },
      { rank: 'J', suit: 'd' },
      { rank: '5', suit: 'c' },
    ],
    villainName: 'Amigo Profundo (apuesta S/ 0.80)',
    villainArchetype: 'Casual',
    situation:
      'Pozo de 4 personas con pilas de S/ 100 (pozo = S/ 1.20). Un amigo apuesta S/ 0.80. Estás en el Súper-Botón con 6♦4♦ (proyecto de color bajo).',
    question: '¿Cómo juegas 6♦4♦ frente a apuesta fuerte en 4-Way?',
    options: [
      { id: 'fold', label: 'Fold: color bajo al 6 es trampa de Reverse Implied Odds' },
      { id: 'call', label: 'Pagar S/ 0.80 porque tengo proyecto de color' },
    ],
    correctId: 'fold',
    casualMistake: 'Pagar cualquier proyecto de color en 4-Way sin mirar la carta alta.',
    diamondPlay:
      'Fold con 6♦4♦ si la apuesta es fuerte: si cae el diamante corres grave riesgo de perder media pila contra un color al As, Rey o 10. En cambio, con A♦4♦ sería Call (o semifarol) porque apunta a las nuts absolutas.',
    goldenRule: 'Regla de Oro 4: Huye de los proyectos dominados contra pilas profundas.',
  },
  {
    id: 'caso-5-soles-bola-nieve',
    category: 'postflop_value',
    topic: 'value',
    isSolvedCase: true,
    caseLabel: 'Caso en Soles #5',
    title: 'Efecto Bola de Nieve contra Calling Station profundo',
    street: 'Flop',
    playersInPot: 2,
    potSoles: 1.2,
    effectiveStackSoles: 90,
    heroPosition: 'Súper-BTN',
    heroCards: [
      { rank: '7', suit: 's' },
      { rank: '7', suit: 'h' },
    ],
    boardCards: [
      { rank: 'J', suit: 'c' },
      { rank: '7', suit: 'd' },
      { rank: '3', suit: 's' },
    ],
    villainName: 'Pagador (S/ 90)',
    villainArchetype: 'Calling Station',
    situation:
      'Pozo de S/ 1.20 en el Flop (tú y un pagador con S/ 90 cada uno). Tienes trío oculto (7♠7♥) en J♣7♦3♠. Él pasa.',
    question: '¿Cuánto apuestas en el Flop para activar la Bola de Nieve?',
    options: [
      { id: 'snowball', label: 'S/ 1.20 (100% del pozo) y repetir S/ 3.50 en Turn y S/ 8–10 en River' },
      { id: 'small', label: 'S/ 0.30 para no asustarlo' },
      { id: 'check', label: 'Pasar para hacer trampa (slowplay)' },
    ],
    correctId: 'snowball',
    casualMistake: 'Apostar S/ 0.30 o pasar, llegando al River con apenas S/ 3 en el centro.',
    diamondPlay:
      'Apuesta S/ 1.20 (100% del pozo) en el Flop, S/ 3.00–3.50 en el Turn y S/ 8.00–10.00 en el River. Como el pozo empezó pequeño por el tope de S/ 0.30, empezar grande es la única forma de cobrar en grande.',
    goldenRule: 'Regla de Oro 3: Bola de Nieve con valor (75–100%) desde el Flop.',
  },
  {
    id: 'caso-6-soles-river-pasivo',
    category: 'postflop_archetypes',
    topic: 'archetypes',
    isSolvedCase: true,
    caseLabel: 'Caso en Soles #6',
    title: 'River Check-Raise con S/ 80 detrás (vs. Pasivo)',
    street: 'River',
    playersInPot: 2,
    potSoles: 14,
    effectiveStackSoles: 80,
    heroPosition: 'Penúltimo',
    heroCards: [
      { rank: 'A', suit: 'h' },
      { rank: 'K', suit: 'c' },
    ],
    boardCards: [
      { rank: 'K', suit: 's' },
      { rank: '8', suit: 'd' },
      { rank: '4', suit: 'c' },
      { rank: '2', suit: 'h' },
      { rank: 'T', suit: 's' },
    ],
    villainName: 'Amigo Pasivo (S/ 80)',
    villainArchetype: 'Calling Station',
    situation:
      'Pozo = S/ 14 en el River. Llevas A♥K♣ (par de Reyes máximo). Apostaste Flop y Turn, el rival pasivo solo pagó. En el River apuestas S/ 8 y te sube a S/ 26.',
    question: '¿Pagas los S/ 18 extra o botas?',
    options: [
      { id: 'fold', label: 'Fold disciplinado (casi nunca farolea ahí; lleva KT, 88, 44 o TT)' },
      { id: 'call', label: 'Call: tengo Top Pair Top Kicker' },
    ],
    correctId: 'fold',
    casualMistake: 'Pagar por curiosidad en el River y perder S/ 18–26 limpios.',
    diamondPlay:
      'Fold disciplinado. Un pasivo casi nunca te mete S/ 26 de subida en el River con K-J o aire. (Nota: si fuera el Maníaco confirmado de la mesa, sería Call sin resubir).',
    goldenRule: 'Regla de Oro 5: Cree las subidas en el River de rivales pasivos.',
  },
  {
    id: 'caso-6b-soles-river-maniac',
    category: 'postflop_archetypes',
    topic: 'archetypes',
    title: 'Mismo River Check-Raise contra el Maníaco de la mesa',
    street: 'River',
    playersInPot: 2,
    potSoles: 14,
    effectiveStackSoles: 80,
    heroPosition: 'Penúltimo',
    heroCards: [
      { rank: 'A', suit: 'h' },
      { rank: 'K', suit: 'c' },
    ],
    boardCards: [
      { rank: 'K', suit: 's' },
      { rank: '8', suit: 'd' },
      { rank: '4', suit: 'c' },
      { rank: '2', suit: 'h' },
      { rank: 'T', suit: 's' },
    ],
    villainName: 'El Maníaco (S/ 80)',
    villainArchetype: 'Maníaco',
    situation:
      'Misma mano exacta (A♥K♣ en K♠8♦4♣2♥T♠), pero el rival es el Maníaco de la mesa que ya mostró varios faroles locos hoy y ahora te sube a S/ 26 en el River.',
    question: '¿Cómo ajustas contra el Maníaco?',
    options: [
      { id: 'call', label: 'Call tranquilo (cazafaroles) sin resubirle' },
      { id: 'fold', label: 'Fold por la Regla 5' },
      { id: 'raise', label: 'Resubir a S/ 60 por valor' },
    ],
    correctId: 'call',
    casualMistake: 'Botar por miedo o resubirle (espantando todos sus faroles).',
    diamondPlay:
      'Call y cobra sus locuras sin resubirle. El Maníaco es la única excepción confirmada a la Regla de Oro 5.',
    goldenRule: 'Excepción Regla 5: Contra Maníaco confirmado, actúa de cazafaroles.',
  },
  {
    id: 'multiway-donkbet-soles',
    category: 'postflop_value',
    topic: 'value',
    title: 'Donk-Bet en Pozo de 5 Personas (No regales cartas gratis)',
    street: 'Flop',
    playersInPot: 5,
    potSoles: 1.5,
    effectiveStackSoles: 90,
    heroPosition: '1.º',
    heroCards: [
      { rank: '6', suit: 's' },
      { rank: '6', suit: 'd' },
    ],
    boardCards: [
      { rank: '7', suit: 'h' },
      { rank: '6', suit: 'c' },
      { rank: '4', suit: 'h' },
    ],
    villainName: '4 Rivales Profundos',
    villainArchetype: 'Casual',
    situation:
      'Pozo de 5 personas (S/ 1.50). Ligas trío de seises (6♠6♦) en el flop mojado 7♥6♣4♥ y te toca hablar primero.',
    question: '¿Pasas esperando hacer trampa o apuestas de cara (Donk-Bet)?',
    options: [
      { id: 'donk', label: 'Donk-Bet grande (80–100% del pozo: S/ 1.20–1.50) directo' },
      { id: 'check', label: 'Pasar siempre hacia quien abrió preflop' },
    ],
    correctId: 'donk',
    casualMistake: 'Pasar para hacer check-raise y que los 4 rivales pasen atrás.',
    diamondPlay:
      'Sal apostando directo (Donk-Bet) S/ 1.20–1.50. En pozos de 5 personas muchas veces los 4 rivales pasan atrás, regalándoles una carta gratis con decenas de proyectos vivos.',
    goldenRule: 'Sección 4.1.2: Donk-Bet 80–100% en Multiway mojado con monstruo vulnerable.',
  },
  {
    id: 'multiway-5way-ak-check',
    category: 'postflop_multiway',
    topic: 'multiway',
    title: 'C-Bet con aire en 5-Way (AK sin conectar)',
    street: 'Flop',
    playersInPot: 5,
    potSoles: 1.5,
    effectiveStackSoles: 85,
    heroPosition: '2.º',
    heroCards: [
      { rank: 'A', suit: 's' },
      { rank: 'K', suit: 'd' },
    ],
    boardCards: [
      { rank: 'J', suit: 'h' },
      { rank: '8', suit: 'h' },
      { rank: '4', suit: 'c' },
    ],
    villainName: '4 Rivales',
    villainArchetype: 'Casual',
    situation:
      'Abriste a S/ 0.30 con A♠K♦ y pagaron 4 amigos (pozo S/ 1.50). El Flop cae J♥8♥4♣.',
    question: '¿Qué haces en el Flop?',
    options: [
      { id: 'check', label: 'Check (y botar si alguien apuesta)' },
      { id: 'cbet', label: 'Apostar S/ 1.20 para sacar a los 4' },
    ],
    correctId: 'check',
    casualMistake: 'Hacer c-bet automático con aire contra 4 personas.',
    diamondPlay:
      'Check y suelta la mano sin dolor si apuestan. Contra 4 rivales en flop coordinado, alguien conectó par o proyecto casi siempre.',
    goldenRule: 'Sección 3.4: En 4–5 Way, nunca hagas c-bet con aire.',
  },
  {
    id: 'deep-aa-discipline',
    category: 'postflop_archetypes',
    topic: 'archetypes',
    title: 'Disciplina con AA en Pilas Profundas (S/ 100)',
    street: 'River',
    playersInPot: 2,
    potSoles: 32,
    effectiveStackSoles: 100,
    heroPosition: 'Súper-BTN',
    heroCards: [
      { rank: 'A', suit: 's' },
      { rank: 'A', suit: 'h' },
    ],
    boardCards: [
      { rank: '9', suit: 's' },
      { rank: '7', suit: 's' },
      { rank: '6', suit: 's' },
      { rank: '2', suit: 'c' },
      { rank: 'T', suit: 'd' },
    ],
    villainName: 'Rival Profundo Pasivo (S/ 100)',
    villainArchetype: 'Calling Station',
    situation:
      'Llevas A♠A♥ (un solo par) con S/ 100 detrás. En 9♠7♠6♠2♣T♦, un rival profundo pasivo te sube S/ 15 en el Turn y va all-in por S/ 60 en el River.',
    question: '¿Cuál es la jugada disciplinada?',
    options: [
      { id: 'fold', label: 'Fold: en pilas profundas un solo par no aguanta S/ 75 de presión' },
      { id: 'call', label: 'Pagar porque nunca se botan Ases' },
    ],
    correctId: 'fold',
    casualMistake: 'Casarse con AA en mesa súper mojada contra un profundo pasivo.',
    diamondPlay:
      'Fold disciplinado. En pilas de S/ 100, un solo par casi nunca vence a un pasivo metiendo S/ 75+ en tablero de escalera y color.',
    goldenRule: 'Módulo 2.2: Nunca arriesgues S/ 60–100 con un solo par ante presión gigante.',
  },
  {
    id: 'value-thin-river-soles',
    category: 'postflop_value',
    topic: 'value',
    title: 'Valor Fino (Thin Value) en el River',
    street: 'River',
    playersInPot: 2,
    potSoles: 10,
    effectiveStackSoles: 80,
    heroPosition: 'Súper-BTN',
    heroCards: [
      { rank: 'K', suit: 's' },
      { rank: 'J', suit: 'd' },
    ],
    boardCards: [
      { rank: 'K', suit: 'c' },
      { rank: '9', suit: 'h' },
      { rank: '4', suit: 's' },
      { rank: '2', suit: 'd' },
      { rank: '5', suit: 'c' },
    ],
    villainName: 'Amigo Curioso',
    villainArchetype: 'Calling Station',
    situation:
      'Pozo de S/ 10 en el River sobre mesa tranquila. Tienes par de Reyes con J (mano buena pero vulnerable). El rival pasa.',
    question: '¿Qué apuesta extrae mejor valor fino?',
    options: [
      { id: 'thin', label: 'Apuesta pequeña: S/ 3.00–4.00 (30–40% del pozo)' },
      { id: 'pot', label: 'Pozo completo (S/ 10.00)' },
      { id: 'check', label: 'Check atrás por miedo' },
    ],
    correctId: 'thin',
    casualMistake: 'Apostar el pozo completo (solo pagan manos mejores) o hacer check.',
    diamondPlay:
      'Apuesta pequeña de valor fino (30–40% = S/ 3–4) para cobrarle a segundos y terceros pares curiosos.',
    goldenRule: 'Sección 4.3: Valor Fino (30–40% del pozo) en el River.',
  },
  {
    id: 'mental-tilt-soles',
    category: 'postflop_archetypes',
    topic: 'archetypes',
    title: 'Control Mental: Bad Beat de S/ 40 y Marcador del Día',
    street: 'Mental',
    playersInPot: 6,
    potSoles: 0,
    effectiveStackSoles: 60,
    heroPosition: 'Súper-BTN',
    heroCards: [
      { rank: 'A', suit: 's' },
      { rank: 'A', suit: 'c' },
    ],
    boardCards: [],
    villainName: 'Mesa Casera en Soles',
    villainArchetype: 'Casual',
    situation:
      'Acabas de perder S/ 40 por un Bad Beat en el River y sientes rabia y ganas de "recuperar rápido en la siguiente mano".',
    question: '¿Qué hace un jugador Diamante?',
    options: [
      { id: 'pause', label: 'Pausa de 5 minutos o retírate por la noche; cada mano es independiente del marcador' },
      { id: 'chase', label: 'Juega más manos para recuperar los S/ 40 rápido' },
    ],
    correctId: 'pause',
    casualMistake: 'Cambiar el plan según si vas ganando S/ 60 o perdiendo S/ 20.',
    diamondPlay:
      'Detecta el tilt, haz una pausa de 5 minutos o retírate, y recuerda jugar con efectivo que no te duela perder (si no, te vuelves un Nit predecible).',
    goldenRule: 'Sección 5.1: Gestión del Tilt y Disciplina con Efectivo Real.',
  },
];
