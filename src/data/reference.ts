export interface GoldenRule {
  num: number;
  title: string;
  summary: string;
}

export interface ArchetypeGuide {
  name: string;
  subtitle: string;
  recognize: string;
  exploit: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export const GOLDEN_RULES: GoldenRule[] = [
  {
    num: 1,
    title: 'Macro Preflop + Pilas',
    summary:
      'Sin ciegas, botar basura es gratis (no robes). Con manos fuertes abre siempre al máximo (S/ 0.30). Juega manos Amarillas (22–66, 65s, A4s) solo contra pilas profundas (S/ 30–100+); contra 1 o varios cortos (S/ 4–10) usa solo cartas altas fuertes.',
  },
  {
    num: 2,
    title: 'Respeto al Multiway (4+ jugadores)',
    summary:
      'Degrada tus pares un escalón. Para jugar un pozo grande contra 4 amigos profundos necesitas doble par o mejor (¡nunca arriesgues S/ 80 con un solo par!). Evita pagar en el asiento sándwich.',
  },
  {
    num: 3,
    title: 'Bola de Nieve con Valor, Cero Faroles Puros',
    summary:
      'Como el pozo empieza chico (S/ 0.60–1.50), apuesta 75%–100% en las 3 calles con valor real contra pagadores. Usa semifaroles selectivos en posición, no aire puro.',
  },
  {
    num: 4,
    title: 'Proyectos a las Nuts',
    summary:
      'Persigue colores al As y escaleras abiertas altas contra pilas profundas; huye de colores bajos dominados (75s) en pozos de 4+ personas.',
  },
  {
    num: 5,
    title: 'Cree las Subidas en el River',
    summary:
      'Si un rival pasivo paga Flop y Turn y sube grande en el River, bota tu par alto. (Única excepción: contra un Maníaco confirmado).',
  },
];

export const ARCHETYPE_GUIDES: ArchetypeGuide[] = [
  {
    name: 'Calling Station',
    subtitle: 'El Pagador / Curioso',
    recognize:
      'Entra a casi todos los flops por S/ 0.10–0.30. Casi nunca sube, pero paga con cualquier par o proyecto malo hasta el River.',
    exploit:
      'Cero faroles puros. Apuesta grande (75–100% del pozo) con valor real en las 3 calles. Respeta al 100% si te sube en el River.',
  },
  {
    name: 'Nit',
    subtitle: 'El Conservador / Miedoso',
    recognize:
      'Bota el 85% de sus manos preflop. Solo apuesta cuando conectó algo muy fuerte y abandona rápido si no liga.',
    exploit:
      'Presiónalo en botes chicos 1 vs 1 (hazle c-bet frecuente). Pero si te sube fuerte en Flop, Turn o River, bota todo salvo monstruos.',
  },
  {
    name: 'Maníaco (LAG extremo)',
    subtitle: 'El Agresivo sin freno',
    recognize:
      'Abre siempre a S/ 0.30, mete apuestas exageradas y farolea proyectos fallidos en Flop, Turn y River sin miedo.',
    exploit:
      'Excepción a la Regla 5. Deja que se ahorque solo: paga más ligero con pares altos fuertes (actuando como cazafaroles) en vez de subirle y espantar sus faroles.',
  },
  {
    name: 'TAG (Tight-Aggressive)',
    subtitle: 'El otro jugador sólido',
    recognize:
      'Selecciona bien sus manos (no entra con basura) y apuesta con sentido cuando tiene valor o proyectos fuertes.',
    exploit:
      'Evita guerras de ego sin posición. Concéntrate en cobrarles a los pagadores y maníacos profundos; contra el TAG juega ordenado.',
  },
];

export const CHECKLIST_3_SECONDS = [
  {
    step: 1,
    question: '¿Cuál es el Stack Efectivo de los rivales y cuántos somos?',
    detail: 'Cortos vs. Profundos; 1 vs 1 vs. 4+ personas; ojo con Side Pots.',
  },
  {
    step: 2,
    question: '¿Qué lugar ocupo en el turno horario?',
    detail: '1.º = súper cerrado; Último = Súper-Botón.',
  },
  {
    step: 3,
    question: '¿Por qué pongo fichas?',
    detail: 'Valor para que pague algo peor, o semifarol fuerte. Nunca por "costo hundido" de S/ 0.10.',
  },
];

export const STUDY_PLAN = [
  {
    hours: 'Horas 1–3',
    focus: 'Módulo 0 y Módulo 1',
    detail: 'Diccionario inicial de pilas, acciones y tipos de amigos, y las 3 cuadrículas sin ciegas (S/ 0.10–0.30).',
  },
  {
    hours: 'Horas 4–6',
    focus: 'Módulo 2 y Módulo 3',
    detail: 'Pilas cortas, varios cortos, mesas mixtas (Side Pots), matemática de 3 segundos y pozos de 4+ jugadores.',
  },
  {
    hours: 'Horas 7–10',
    focus: 'Módulo 4 y Módulo 5',
    detail: 'Efecto Bola de Nieve en Soles, Donk-Bet, Regla 5 y explotación de los 4 arquetipos de amigos.',
  },
  {
    hours: 'Horas 11–15',
    focus: 'Módulo 6 y Banco de Examen',
    detail: 'Resuelve los 6 casos en Soles, domina el banco de 300+ ejercicios, aprueba el Quiz de 15 preguntas (12+) y repasa el Anexo A.',
  },
];

export const GLOSSARY: GlossaryEntry[] = [
  { term: '3-Bet (Resubida)', definition: 'Subir una apuesta que ya era una subida previa.' },
  { term: 'All-in', definition: 'Apostar todo el efectivo o fichas que te quedan sobre la mesa.' },
  { term: 'Attack / Defense', definition: 'Atacar es apostar o subir para presionar. Defender es pagar o resubir frente a una apuesta para no ceder el pozo.' },
  { term: 'Backdoor', definition: 'Proyecto que necesita ligar tanto en el Turn como en el River para completarse (ej. 3 cartas del mismo palo en el Flop).' },
  { term: 'Bad Beat', definition: 'Perder una mano donde ibas muy por delante matemáticamente porque al rival le salió una carta muy improbable.' },
  { term: 'Bankroll', definition: 'Presupuesto total destinado exclusivamente a jugar póker, separado de tus gastos personales.' },
  { term: 'Bet (Apuesta)', definition: 'Ser el primero en poner fichas en el Flop, Turn o River.' },
  { term: 'Big Blind / BB (Ciega Grande)', definition: 'En póker de casino, apuesta obligatoria grande antes de ver cartas. (En tu mesa no es obligatoria; su referencia práctica es el tope de apertura de S/ 0.30).' },
  { term: 'Bluff (Farol)', definition: 'Apostar con una mano que no puede ganar al destapar cartas, buscando que el rival bote una mano mejor.' },
  { term: 'Bluff-Catcher (Cazafaroles)', definition: 'Mano media (como un par alto) que pierde contra apuestas de valor del rival, pero vence a sus faroles.' },
  { term: 'Board (Tablero / Mesa)', definition: 'Las cartas comunitarias visibles en el centro (Flop, Turn y River).' },
  { term: 'Button / BTN (Botón / Súper-BTN)', definition: 'En póker estándar, el asiento que habla último post-flop. En tu mesa, el último jugador del reloj horario es un Súper-Botón (habla último incluso en Preflop).' },
  { term: 'Call (Pagar / Igualar)', definition: 'Igualar la apuesta vigente para seguir en la mano.' },
  { term: 'Calling Station (El Pagador)', definition: 'Amigo pasivo que casi nunca sube pero paga demasiado con pares débiles o proyectos malos por curiosidad.' },
  { term: 'C-Bet (Apuesta de continuación)', definition: 'Apuesta en el Flop hecha por quien llevó la iniciativa en Preflop.' },
  { term: 'Check (Pasar)', definition: 'Pasar el turno sin poner dinero cuando nadie ha apostado todavía en esa calle.' },
  { term: 'Check-Raise (Pasar y subir)', definition: 'Pasar primero y, cuando otro apuesta, subirle. En mesas casuales casi siempre indica una mano monstruosa.' },
  { term: 'Combo Draw (Proyecto doble)', definition: 'Tener dos proyectos fuertes al mismo tiempo (ej. proyecto de color + escalera abierta = 15 outs).' },
  { term: 'Costo Hundido (Sunk Cost)', definition: 'Error de seguir pagando solo "porque ya metí dinero antes" (ej. S/ 0.10). Las fichas en el pozo ya no son tuyas.' },
  { term: 'Cutoff / CO', definition: 'En póker estándar, el asiento a la derecha del Botón (penúltimo en hablar).' },
  { term: 'Deep Stack (Pila Profunda / "un profundo")', definition: 'Jugador con mucho dinero delante respecto a la apertura (ej. S/ 50–100+ en tu mesa).' },
  { term: 'Donk-Bet', definition: 'Salir apostando primero en el Flop cuando solo pagaste en Preflop. Muy rentable en pozos multiway con trío/doble par en mesas mojadas.' },
  { term: 'Draw (Proyecto)', definition: 'Mano incompleta que busca una carta en Turn o River para formar color o escalera.' },
  { term: 'Equity', definition: 'Porcentaje matemático de probabilidad de ganar el pozo si se revelaran todas las cartas ahora mismo.' },
  { term: 'Flop', definition: 'Las primeras tres cartas comunitarias colocadas en el centro.' },
  { term: 'Fold (Botar / Retirarse)', definition: 'Entregar tus cartas y salir de la mano sin arriesgar más dinero.' },
  { term: 'Gutshot (Escalera interna)', definition: 'Proyecto de escalera al que solo le sirve un número (4 outs), ej. 8-7 en mesa T-6-2 (solo sirve un 9).' },
  { term: 'Heads-Up (1 vs 1)', definition: 'Pozo o duelo disputado únicamente entre dos jugadores.' },
  { term: 'Implied Odds', definition: 'Dinero adicional que esperas ganarle a un rival profundo en calles futuras si completas tu proyecto o tu trío.' },
  { term: 'In Position / IP', definition: 'Hablar después que tu rival. Permite decidir viendo qué hizo él primero.' },
  { term: 'Kicker', definition: 'La carta que desempata dos pares iguales (en K-9-4, KQ vence a K7).' },
  { term: 'LAG (Loose-Aggressive)', definition: 'Jugador que entra en muchas manos y apuesta/sube agresivamente. Si se descontrola es un Maníaco.' },
  { term: 'Limp', definition: 'Entrar pagando lo mínimo sin subir en Preflop (en tu mesa, abrir a S/ 0.10 teniendo una mano fuerte en vez de S/ 0.30).' },
  { term: 'Loose (Suelto)', definition: 'Jugador que juega demasiadas manos débiles.' },
  { term: 'Maníaco', definition: 'Jugador hiperagresivo que sube y farolea en exceso con cartas malas.' },
  { term: 'Multiway', definition: 'Pozo con 3 o más jugadores en el Flop (4–6 personas es habitual en mesas con amigos).' },
  { term: 'Nit', definition: 'Jugador muy conservador o miedoso que solo juega cartas muy fuertes y bota casi todo lo demás.' },
  { term: 'Nuts', definition: 'La mejor mano posible en ese tablero (ej. color al As cuando no hay par en la mesa).' },
  { term: 'Offsuit (o)', definition: 'Dos cartas iniciales de palos diferentes (ej. A♠K♥ = AKo).' },
  { term: 'Out of Position / OOP', definition: 'Hablar antes que tu rival.' },
  { term: 'Outs', definition: 'Cantidad de cartas que quedan en la baraja capaces de completar tu mano ganadora.' },
  { term: 'Overbet', definition: 'Apuesta más grande que el tamaño total del pozo actual.' },
  { term: 'Overpair', definition: 'Par de mano más alto que todas las cartas del Flop (ej. QQ en J-7-2).' },
  { term: 'Pocket Pair', definition: 'Dos cartas privadas del mismo número (ej. 7♠7♦).' },
  { term: 'Pot Committed (Enganchado al pozo)', definition: 'Situación típica de pilas cortas que ya metieron la mitad de su dinero y casi nunca botarán el resto.' },
  { term: 'Pot Odds (Precio del pozo)', definition: 'Porcentaje mínimo de éxito que necesitas para que pagar una apuesta sea rentable.' },
  { term: 'Preflop', definition: 'Primera ronda de apuestas, con solo tus 2 cartas privadas antes de mostrar el Flop.' },
  { term: 'Range (Rango)', definition: 'Conjunto de manos posibles que puede tener un rival según cómo jugó la mano.' },
  { term: 'Reverse Implied Odds', definition: 'Riesgo de ligar una mano buena a simple vista (como un color bajo) y perder toda tu pila contra una mano superior.' },
  { term: 'River', definition: 'La quinta y última carta comunitaria y su ronda final de apuestas.' },
  { term: 'Semifarol (Semi-bluff)', definition: 'Apostar en Flop o Turn con un proyecto fuerte (8–15 outs): ganas si el rival bota ahora o si ligas después.' },
  { term: 'Sentarse profundo', definition: 'Poner bastante efectivo sobre la mesa (ej. S/ 50–100) para poder cobrarle completo a los rivales profundos cuando ligues un monstruo.' },
  { term: 'Set (Trío oculto) y Set-Mining', definition: 'Formar un trío combinando un par de mano con una carta de la mesa (ej. 66 en 7-6-2). Set-mining es pagar poquito en Preflop buscando ligar trío contra pilas profundas.' },
  { term: 'Short Stack (Pila Corta / "un corto")', definition: 'Jugador sentado con poco dinero respecto a las apuestas (ej. S/ 4–S/ 10 en tu mesa).' },
  { term: 'Showdown', definition: 'Destape final de cartas tras el River para definir al ganador.' },
  { term: 'Side Pot (Pozo Secundario)', definition: 'Pozo aparte que se crea cuando un corto va all-in y dos o más profundos siguen apostando entre sí.' },
  { term: 'Slowplay', definition: 'Pasar o apostar diminuto con un monstruo para disfrazarlo. Suele perder dinero contra pagadores.' },
  { term: 'Small Blind / SB', definition: 'En póker estándar, apuesta obligatoria pequeña antes de ver cartas.' },
  { term: 'SPR (Stack-to-Pot Ratio)', definition: 'Relación entre el Stack Efectivo y el pozo en el Flop. A mayor SPR, más fuerte debe ser tu mano para arriesgar toda la pila.' },
  { term: 'Stack (Pila) y Stack Efectivo', definition: 'Tu efectivo total en la mesa. El Stack Efectivo entre dos jugadores es siempre el monto del jugador que tiene menos dinero.' },
  { term: 'Suited (s)', definition: 'Dos cartas iniciales del mismo palo (ej. A♥Q♥ = AQs).' },
  { term: 'TAG (Tight-Aggressive)', definition: 'Jugador selectivo que juega pocas manos pero las apuesta con decisión. Es el estilo base ganador.' },
  { term: 'Thin Value (Valor fino)', definition: 'Apostar pequeño (30–40%) en el River con una mano media-fuerte para que paguen pares peores.' },
  { term: 'Tilt', definition: 'Frustración o enojo que te lleva a regalar efectivo jugando mal tras perder un pozo.' },
  { term: 'Top Pair (Par alto)', definition: 'Emparejar una de tus cartas privadas con la carta más alta del Flop.' },
  { term: 'Turn', definition: 'La cuarta carta comunitaria y su ronda de apuestas.' },
  { term: 'Under the Gun / UTG', definition: 'En póker estándar, el primer jugador en hablar en Preflop (en tu mesa, quien inicia el turno horario).' },
  { term: 'Value Bet (Apuesta por valor)', definition: 'Apostar con una mano fuerte buscando que te pague una mano peor.' },
];
