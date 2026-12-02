export interface QuizQuestion {
  id: number;
  block:
    | 'Bloque A: Tu Formato Sin Ciegas y Pilas Asimétricas'
    | 'Bloque B: Matemática, Flop y Multiway'
    | 'Bloque C: Turn, River y Arquetipos';
  question: string;
  options: { key: 'a' | 'b' | 'c'; text: string }[];
  correct: 'a' | 'b' | 'c';
  explanation: string;
}

export const DIAMOND_QUIZ: QuizQuestion[] = [
  {
    id: 1,
    block: 'Bloque A: Tu Formato Sin Ciegas y Pilas Asimétricas',
    question:
      'En tu mesa nadie pone ciegas obligatorias antes de ver las cartas. Estás en el último asiento (Súper-Botón), todos botaron antes que tú y tienes Q♥5♣. ¿Qué haces?',
    options: [
      { key: 'a', text: 'Abrir a S/ 0.30 para "robar las ciegas"' },
      { key: 'b', text: 'Abrir a S/ 0.10' },
      { key: 'c', text: 'Fold (botar)' },
    ],
    correct: 'c',
    explanation:
      'Sin ciegas obligatorias no hay dinero muerto que robar. Abrir con Q5o no gana nada si botan y pierde si pagan.',
  },
  {
    id: 2,
    block: 'Bloque A: Tu Formato Sin Ciegas y Pilas Asimétricas',
    question: 'Eres el 1.º en hablar (Inicio de ronda) y recibes K♠K♥. ¿Cuánto apuestas en Preflop?',
    options: [
      { key: 'a', text: 'S/ 0.10 para no asustar' },
      { key: 'b', text: 'S/ 0.30 (el máximo permitido)' },
      { key: 'c', text: 'Pasar' },
    ],
    correct: 'b',
    explanation:
      'Con manos Premium (Verdes) abre siempre al máximo (S/ 0.30) para inflar el pozo con ventaja desde el inicio.',
  },
  {
    id: 3,
    block: 'Bloque A: Tu Formato Sin Ciegas y Pilas Asimétricas',
    question: 'Tienes S/ 100 en la mesa y enfrentas a un amigo que solo tiene S/ 6. ¿Cuál es el Stack Efectivo?',
    options: [
      { key: 'a', text: 'S/ 100' },
      { key: 'b', text: 'S/ 53' },
      { key: 'c', text: 'S/ 6' },
    ],
    correct: 'c',
    explanation:
      'El Stack Efectivo siempre es la pila menor entre los involucrados (S/ 6).',
  },
  {
    id: 4,
    block: 'Bloque A: Tu Formato Sin Ciegas y Pilas Asimétricas',
    question:
      'Tres amigos con pila corta (S/ 5 a S/ 7 cada uno) entran a S/ 0.30 y el único amigo profundo botó. Estás en el Súper-Botón con 3♠3♣ (mano Amarilla). ¿Qué haces?',
    options: [
      { key: 'a', text: 'Fold (contra varios cortos no conviene hacer set-mining)' },
      { key: 'b', text: 'Pagar siempre' },
      { key: 'c', text: 'Ir all-in' },
    ],
    correct: 'a',
    explanation:
      'Contra varios cortos (S/ 5–7) el premio máximo es muy chico para buscar un trío que sale 1 de cada 8 veces.',
  },
  {
    id: 5,
    block: 'Bloque A: Tu Formato Sin Ciegas y Pilas Asimétricas',
    question:
      'Dos amigos profundos (S/ 100 y S/ 80) entran a S/ 0.30. Estás en el Súper-Botón (con S/ 100) con 6♥5♥ (mano Amarilla). ¿Qué haces?',
    options: [
      { key: 'a', text: 'Fold inmediato' },
      { key: 'b', text: 'Pagar S/ 0.30 buscando un monstruo contra pilas profundas' },
      { key: 'c', text: 'Retirarte porque no hay As' },
    ],
    correct: 'b',
    explanation:
      'En posición absoluta y con pilas de S/ 80–100 detrás, pagar S/ 0.30 con 65s tiene un premio potencial gigante.',
  },
  {
    id: 6,
    block: 'Bloque B: Matemática, Flop y Multiway',
    question:
      'En el Flop tienes proyecto de color limpio (9 outs) contra un amigo profundo con S/ 80 detrás (no hay all-in). ¿Qué probabilidad aproximada usas para decidir si pagas en el Flop?',
    options: [
      { key: 'a', text: '36% (9 × 4)' },
      { key: 'b', text: '18% (9 × 2)' },
      { key: 'c', text: '50%' },
    ],
    correct: 'b',
    explanation:
      'Cuando quedan fichas detrás, pagar en el Flop solo te compra ver el Turn (Outs × 2).',
  },
  {
    id: 7,
    block: 'Bloque B: Matemática, Flop y Multiway',
    question:
      'En el Flop vas all-in contra un amigo de pila corta (S/ 5) llevando escalera abierta (8 outs). ¿Qué regla usas ahora para tu probabilidad de ganar?',
    options: [
      { key: 'a', text: 'Outs × 4 (≈ 32%) porque ves Turn y River garantizados' },
      { key: 'b', text: 'Outs × 2 (≈ 16%)' },
      { key: 'c', text: 'Outs × 1' },
    ],
    correct: 'a',
    explanation:
      'En situación de All-in en el Flop tienes garantizado ver Turn y River sin pagar más (Outs × 4).',
  },
  {
    id: 8,
    block: 'Bloque B: Matemática, Flop y Multiway',
    question: 'En un pozo de 5 amigos, abriste a S/ 0.30 con A♠K♦ y el flop cae J♥8♥4♣. ¿Qué haces?',
    options: [
      { key: 'a', text: 'Apostar fuerte para sacar a los 4' },
      { key: 'b', text: 'Apostar S/ 0.50' },
      { key: 'c', text: 'Check (y botar si apuestan)' },
    ],
    correct: 'c',
    explanation:
      'En un pozo de 5 personas y flop coordinado, hacer c-bet con aire quema dinero. Pasa y ríndete.',
  },
  {
    id: 9,
    block: 'Bloque B: Matemática, Flop y Multiway',
    question:
      'En un pozo de 5 personas (pozo S/ 1.50), ligas trío de seises (6♠6♦) en el flop 7♥6♣4♥ y hablas primero. ¿Qué haces?',
    options: [
      { key: 'a', text: 'Pasar siempre para hacer trampa' },
      { key: 'b', text: 'Salir apostando grande (Donk-Bet de S/ 1.20–1.50)' },
      { key: 'c', text: 'Apostar S/ 0.20' },
    ],
    correct: 'b',
    explanation:
      'En 5-Way en flop mojado, pasar arriesga que todos pasen y den carta gratis. Cobra fuerte desde ya (Donk-Bet).',
  },
  {
    id: 10,
    block: 'Bloque B: Matemática, Flop y Multiway',
    question: 'En un pozo de 4 personas con pilas de S/ 100 en flop K♦9♦3♣, ¿qué proyecto imprime dinero?',
    options: [
      { key: 'a', text: '5♦4♦' },
      { key: 'b', text: 'A♦2♦' },
      { key: 'c', text: 'Valen lo mismo' },
    ],
    correct: 'b',
    explanation:
      'A♦2♦ apunta al color máximo (nuts); 5♦4♦ arriesga perder toda la pila contra un color más alto.',
  },
  {
    id: 11,
    block: 'Bloque C: Turn, River y Arquetipos',
    question:
      'Tienes doble par máximo en el Flop (pozo S/ 1.20) contra un Calling Station (pagador) que tiene S/ 90 delante. ¿Cómo apuestas?',
    options: [
      { key: 'a', text: 'S/ 0.30 para no espantarlo' },
      { key: 'b', text: 'Grande (75–100% del pozo) en Flop, Turn y River' },
      { key: 'c', text: 'Pasar Flop y Turn' },
    ],
    correct: 'b',
    explanation:
      'Como el pozo preflop es pequeño (S/ 1.20), apostar 75–100% desde el Flop activa la bola de nieve contra pagadores.',
  },
  {
    id: 12,
    block: 'Bloque C: Turn, River y Arquetipos',
    question:
      'Llevas A♠A♥ (un solo par) con S/ 100 detrás. En un flop 9-7-6 de picas, un rival profundo pasivo te sube S/ 15 en el Turn y va all-in por S/ 60 en el River. ¿Cuál es la jugada disciplinada?',
    options: [
      { key: 'a', text: 'Pagar porque nunca se botan Ases' },
      { key: 'b', text: 'Fold (en pilas profundas un solo par no aguanta S/ 75 de presión)' },
      { key: 'c', text: 'Resubir' },
    ],
    correct: 'b',
    explanation:
      'Con pilas de S/ 100, un solo par casi nunca vence a un pasivo metiendo S/ 75+ en mesa súper mojada.',
  },
  {
    id: 13,
    block: 'Bloque C: Turn, River y Arquetipos',
    question:
      'Un amigo pasivo paga Flop y Turn y te hace un check-raise gigante en el River. Tienes par alto. ¿Qué haces?',
    options: [
      { key: 'a', text: 'Pagar por curiosidad' },
      { key: 'b', text: 'Resubir' },
      { key: 'c', text: 'Fold' },
    ],
    correct: 'c',
    explanation:
      'Regla de Oro 5: el check-raise en el River de un rival pasivo es casi siempre monstruo. Bota tu par alto.',
  },
  {
    id: 14,
    block: 'Bloque C: Turn, River y Arquetipos',
    question: '¿Cómo ajustas tu juego contra un Nit (miedoso)?',
    options: [
      { key: 'a', text: 'Pagarle ligero en el River' },
      { key: 'b', text: 'Presionarlo en botes pequeños 1 vs 1 y botar rápido si él sube' },
      { key: 'c', text: 'Nunca apostarle' },
    ],
    correct: 'b',
    explanation:
      'Al Nit se le ganan botes chicos presionando en 1 vs 1 y ahorrando dinero al respetar sus subidas.',
  },
  {
    id: 15,
    block: 'Bloque C: Turn, River y Arquetipos',
    question:
      'Acabas de perder S/ 40 por un Bad Beat en el River y sientes rabia. ¿Qué hace un jugador Diamante?',
    options: [
      { key: 'a', text: 'Juega agresivo las siguientes 10 manos para recuperar' },
      { key: 'b', text: 'Pausa 5 minutos o cierra sesión para evitar el tilt' },
      { key: 'c', text: 'Mete all-in a ciegas' },
    ],
    correct: 'b',
    explanation:
      'El tilt destruye en minutos tu ventaja de toda la noche. Pausa, respira y protege tu cabeza.',
  },
];
