// Plan de entrenamiento de Gerardo — datos del plan (30 nov 2026 – 14 mar 2027).
// Basado en el documento "Plan de entrenamiento — Gerardo, atleta recreativo".

export const PLAN_START = '2026-11-30'; // lunes, semana 1 del ciclo 1
export const TOTAL_WEEKS = 15;

export const CYCLES = [
  { n: 1, name: 'Reacondicionamiento', focus: 'Técnica, volver a la sentadilla y al peso muerto rumano con cargas bajas, saltos básicos.' },
  { n: 2, name: 'Desarrollo', focus: '+1 serie en varios ejercicios y cargas en subida.' },
  { n: 3, name: 'Fuerza y potencia', focus: 'Menos repeticiones y más carga en los básicos; saltos y aceleraciones más exigentes.' },
];

// Semana dentro del ciclo (1..5)
export const WEEK_TYPES = {
  1: { name: 'Base', rir: 3, rirText: 'RIR 3', note: 'Series cómodas, técnica impecable.' },
  2: { name: 'Subir', rir: 2, rirText: 'RIR 2', note: 'Aprieta un poco más que la semana pasada.' },
  3: { name: 'Apretar', rir: 1, rirText: 'RIR 1–2', note: '+1 serie en los ejercicios principales (★).' },
  4: { name: 'Tope', rir: 1, rirText: 'Prueba con RIR 1', note: 'En los ★: la 1.ª serie con la carga de la semana 3, todas las reps limpias hasta quedar con RIR 1. El resto con RIR 2.' },
  5: { name: 'Descarga', rir: 4, rirText: 'RIR 4', note: 'La mitad de las series, misma carga. Recupérate.' },
};

// Tipos de registro
// reps: carga + reps + RIR · time: segundos · jump: altura/reps · carry: carga + metros
export const EXERCISES = {
  // ---------- Torso A ----------
  press_banca: {
    name: 'Press banca con barra', unit: 'kg', inc: 2.5, kind: 'reps', main: true,
    cues: [
      'Omóplatos juntos y hacia abajo, pegados al banco.',
      'Pies firmes en el piso; ligero arco natural, glúteos apoyados.',
      'Baja controlado hasta tocar el pecho (zona del esternón bajo).',
      'Codos a unos 45–70° del torso, no abiertos en cruz.',
      'Empuja la barra hacia arriba y un poco hacia la cara.',
      'Con barra libre: topes de seguridad o alguien que te asista.',
    ],
  },
  dominada_supina: {
    name: 'Dominada con agarre cerrado (supino)', unit: 'kg lastre', inc: 2.5, kind: 'reps', main: true, bodyweight: true,
    cues: [
      'Agarres internos curvos de la máquina 61 (palmas hacia ti).',
      'Agarre completo: el pulgar rodea el agarre. Manos secas.',
      'Empieza colgado con los brazos estirados.',
      'Sube hasta que la barbilla pase el agarre; baja controlado.',
      'Sin balanceo ni patadas.',
      'Si cede el agarre antes que la espalda, usa straps.',
    ],
  },
  remo_pecho_apoyado: {
    name: 'Remo con pecho apoyado (mancuernas)', unit: 'kg/mano', inc: 2, kind: 'reps',
    cues: [
      'Banco inclinado a 30–45°, pecho apoyado.',
      'Lleva los codos hacia atrás, pegados al cuerpo.',
      'Arriba junta los omóplatos 1 segundo.',
      'Baja controlado hasta estirar los brazos.',
    ],
  },
  press_hombros_mancuerna: {
    name: 'Press de hombros con mancuernas (sentado)', unit: 'kg/mano', inc: 2, kind: 'reps',
    cues: [
      'Sentado con la espalda apoyada; no arquees la espalda baja.',
      'Mancuernas a la altura de las orejas, codos un poco adelante.',
      'Sube hasta casi estirar los brazos.',
      'Hombro derecho: si molesta más de 3/10, baja la carga o cámbialo.',
    ],
  },
  face_pull: {
    name: 'Face pull (polea doble)', unit: 'kg/agarre', inc: 2.5, kind: 'reps',
    cues: [
      'Polea a la altura de la cara, con cuerda.',
      'Jala hacia la frente separando las manos.',
      'Codos hacia atrás y arriba; aguanta 1 segundo.',
      'Ejercicio de control: sin impulso.',
      'En esta polea el número es la resistencia por agarre (kg).',
    ],
  },
  colgado_barra: {
    name: 'Colgarte de la barra (agarre)', unit: 's', inc: 5, kind: 'time',
    cues: [
      'Agarre completo, hombros activos (no totalmente sueltos).',
      'Aguanta todo lo que puedas con técnica; anota los segundos.',
    ],
  },
  // ---------- Torso B ----------
  press_inclinado_mancuerna: {
    name: 'Press inclinado con mancuernas', unit: 'kg/mano', inc: 2, kind: 'reps',
    cues: [
      'Banco a 30°. Omóplatos juntos.',
      'Baja las mancuernas a los lados del pecho alto, codos a 45–60°.',
      'Sube juntando un poco las mancuernas arriba, sin chocarlas.',
    ],
  },
  jalon_abierto: {
    name: 'Jalón al pecho con agarre abierto', unit: 'kg', inc: 2.5, kind: 'reps', c2plus: false,
    cues: [
      'Agarre un poco más ancho que los hombros, palmas al frente.',
      'Pecho arriba; lleva la barra a la parte alta del pecho.',
      'Piensa en llevar los codos hacia los bolsillos.',
      'Sube controlado hasta estirar los brazos.',
    ],
  },
  chest_press_maquina: {
    name: 'Chest press en máquina', unit: 'kg/lado', inc: 2.5, kind: 'reps', c2plus: true,
    cues: [
      'Ajusta el asiento: agarres a la altura del pecho medio.',
      'Espalda pegada al respaldo; empuja sin despegar los omóplatos.',
      'Regresa controlado.',
    ],
  },
  remo_polea_sentado: {
    name: 'Remo sentado en polea', unit: 'kg', inc: 2.5, kind: 'reps',
    cues: [
      'Torso casi vertical; no te balancees.',
      'Lleva el agarre al abdomen, codos pegados.',
      'Junta los omóplatos al final y regresa estirando.',
    ],
  },
  elevaciones_laterales: {
    name: 'Elevaciones laterales con mancuernas', unit: 'kg/mano', inc: 1, kind: 'reps',
    cues: [
      'Codos ligeramente flexionados.',
      'Sube hasta la altura de los hombros, no más.',
      'Piensa en empujar las mancuernas hacia los lados, no hacia arriba.',
      'Sin dolor en el hombro derecho.',
    ],
  },
  curl_alterno: {
    name: 'Curl alterno con mancuernas', unit: 'kg/mano', inc: 2, kind: 'reps', c2plus: true,
    cues: [
      'Codos pegados al cuerpo, sin balanceo.',
      'Gira la palma hacia arriba al subir.',
      'El brazo izquierdo nunca al fallo (RIR 2 en el lado más débil).',
    ],
  },
  pushdown_cuerda: {
    name: 'Pushdown de tríceps con cuerda', unit: 'lb', inc: 5, kind: 'reps', c2plus: true,
    cues: [
      'Codos fijos a los lados.',
      'Abajo separa las puntas de la cuerda.',
      'Sube hasta 90° de codo, sin dejar que se vayan hacia adelante.',
    ],
  },
  paseo_granjero: {
    name: 'Paseo del granjero', unit: 'kg/mano', inc: 2, kind: 'carry',
    cues: [
      'Mancuernas pesadas a los lados, hombros atrás.',
      'Camina erguido, pasos cortos, sin encorvarte.',
      'Anota la carga y los metros.',
    ],
  },
  // ---------- Piernas A ----------
  salto_cajon: {
    name: 'Salto al cajón (bajas caminando)', unit: 'cm cajón', inc: 5, kind: 'jump',
    cues: [
      'Cajón bajo (40–50 cm). Cada salto al máximo.',
      'Brazos atrás y luego arriba con fuerza.',
      'Aterriza suave, rodillas alineadas con los pies (no hacia adentro).',
      'Baja caminando, nunca saltando hacia atrás.',
    ],
  },
  sentadilla: {
    name: 'Sentadilla libre con barra', unit: 'kg', inc: 5, kind: 'reps', main: true,
    cues: [
      'Barra sobre los trapecios; pies al ancho de hombros, puntas un poco afuera.',
      'Toma aire, aprieta el abdomen y baja con la espalda neutra.',
      'Rodillas siguen la línea de los pies.',
      'Profundidad: hasta donde mantengas la espalda neutra y sin dolor de rodilla.',
      'Suelta el aire al terminar de subir; no aguantes varias reps sin respirar.',
    ],
  },
  peso_muerto_rumano: {
    name: 'Peso muerto rumano con barra', unit: 'kg', inc: 5, kind: 'reps', main: true,
    cues: [
      'Rodillas un poco flexionadas y fijas.',
      'Lleva la cadera hacia atrás; la barra baja pegada a los muslos.',
      'Espalda neutra; baja hasta sentir tensión fuerte atrás del muslo (debajo de la rodilla).',
      'Sube empujando la cadera hacia adelante.',
    ],
  },
  prensa: {
    name: 'Prensa', unit: 'kg/lado', inc: 5, kind: 'reps', c2plus: true,
    cues: [
      'Pies al ancho de cadera en el centro de la plataforma.',
      'Baja hasta que la espalda baja empiece a despegarse; ahí paras.',
      'No bloquees las rodillas arriba.',
    ],
  },
  curl_nordico: {
    name: 'Curl nórdico (solo la bajada)', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true,
    cues: [
      'De rodillas sobre el mat, talones sujetos (máquina o compañero).',
      'Cuerpo recto de rodillas a cabeza.',
      'Baja lo más lento que puedas (3–5 s) y frena con las manos.',
      'Vuelve con ayuda de las manos. Los primeros días da agujetas: es normal.',
    ],
  },
  extension_rodilla: {
    name: 'Extensión de rodilla', unit: 'lb', inc: 5, kind: 'reps', c2plus: true,
    cues: [
      'Respaldo ajustado: la rodilla alineada con el eje de la máquina.',
      'Sube y aguanta 1 segundo arriba.',
      'Bajada controlada (2–3 s).',
      'Si la rodilla molesta más de 3/10, reduce el rango o la carga.',
    ],
  },
  pantorrilla_smith: {
    name: 'Pantorrilla de pie en Smith', unit: 'kg/lado', inc: 5, kind: 'reps',
    cues: [
      'Puntas en un escalón, talones en el aire.',
      'Baja estirando bien y pausa 1 segundo abajo.',
      'Sube lo más alto que puedas.',
    ],
  },
  // ---------- Piernas B ----------
  salto_vertical: {
    name: 'Salto vertical con brazos', unit: 'cm', inc: 1, kind: 'jump',
    cues: [
      'Junto a una pared: marca tu alcance de pie.',
      'Salta con impulso de brazos y toca lo más alto posible.',
      'Anota los centímetros por encima de tu alcance.',
      'Descansa bien entre saltos: cada uno al máximo.',
    ],
  },
  hip_thrust_maquina: {
    name: 'Hip thrust en máquina', unit: 'kg/lado', inc: 5, kind: 'reps', c2plus: false,
    cues: [
      'Mentón hacia el pecho, costillas abajo.',
      'Toma aire antes de subir y suéltalo arriba. No aguantes varias reps sin respirar.',
      'Arriba aprieta glúteos 1 segundo, sin arquear la espalda.',
      'Si te mareas: para, siéntate y no sigas con esfuerzo intenso.',
      'Siempre con RIR 2–3 como mínimo.',
    ],
  },
  bulgara: {
    name: 'Sentadilla búlgara con mancuernas', unit: 'kg/mano', inc: 2, kind: 'reps',
    cues: [
      'Pie de atrás sobre el banco; el de adelante lejos del banco.',
      'Baja vertical, rodilla de adelante alineada con el pie.',
      'Torso ligeramente inclinado hacia adelante.',
      'Anota las reps por pierna.',
    ],
  },
  curl_femoral_acostado: {
    name: 'Curl femoral acostado', unit: 'lb', inc: 5, kind: 'reps',
    cues: [
      'Cadera pegada al banco.',
      'Sube rápido, baja lento (2–3 s).',
      'No llegues al fallo en la última serie.',
    ],
  },
  abduccion_cadera: {
    name: 'Abducción de cadera (abrir las piernas)', unit: 'lb', inc: 10, kind: 'reps',
    cues: [
      'Ojo: es la máquina para ABRIR las piernas (no la de cerrarlas).',
      'Espalda apoyada; abre y aguanta 1 segundo.',
      'Regresa controlado.',
    ],
  },
  pantorrilla_sentado: {
    name: 'Pantorrilla sentado', unit: 'kg/lado', inc: 2.5, kind: 'reps',
    cues: [
      'Rodillas a 90°, almohadilla sobre los muslos.',
      'Pausa abajo, sube al máximo.',
    ],
  },
  copenhague: {
    name: 'Plancha Copenhague (aductores)', unit: 's', inc: 5, kind: 'time',
    cues: [
      'Plancha lateral con la pierna de arriba apoyada en el banco.',
      'Al principio apoya la rodilla en el banco (versión corta).',
      'Cuerpo recto; anota segundos por lado.',
    ],
  },
};

// Sesiones. sets/reps base del ciclo 1.
// start: carga para arrancar si no hay registro previo.
export const SESSIONS = {
  torsoA: {
    name: 'Torso A', subtitle: 'Fuerza', items: [
      { ex: 'press_banca', sets: 3, repMin: 5, repMax: 6, rest: 180, start: 62.5 },
      { ex: 'dominada_supina', sets: 3, repMin: 4, repMax: 8, rest: 150, start: 0 },
      { ex: 'remo_pecho_apoyado', sets: 3, repMin: 8, repMax: 10, rest: 120, start: 24 },
      { ex: 'press_hombros_mancuerna', sets: 3, repMin: 8, repMax: 10, rest: 120, start: 14 },
      { ex: 'face_pull', sets: 2, repMin: 12, repMax: 15, rest: 60, start: 8.75 },
      { ex: 'colgado_barra', sets: 2, repMin: 20, repMax: 60, rest: 60, start: 0 },
    ],
  },
  torsoB: {
    name: 'Torso B', subtitle: 'Volumen', items: [
      { ex: 'press_inclinado_mancuerna', sets: 3, repMin: 8, repMax: 12, rest: 120, start: 18 },
      { ex: 'jalon_abierto', sets: 3, repMin: 8, repMax: 12, rest: 120, start: 21 },
      { ex: 'chest_press_maquina', sets: 2, repMin: 10, repMax: 12, rest: 90, start: 20 },
      { ex: 'remo_polea_sentado', sets: 3, repMin: 10, repMax: 12, rest: 90, start: null },
      { ex: 'elevaciones_laterales', sets: 3, repMin: 12, repMax: 15, rest: 75, start: 6 },
      { ex: 'curl_alterno', sets: 2, repMin: 10, repMax: 12, rest: 90, start: 10 },
      { ex: 'pushdown_cuerda', sets: 2, repMin: 10, repMax: 12, rest: 90, start: 37.5 },
      { ex: 'paseo_granjero', sets: 2, repMin: 30, repMax: 40, rest: 60, start: 24 },
    ],
  },
  piernasA: {
    name: 'Piernas A', subtitle: 'Fuerza', items: [
      { ex: 'salto_cajon', sets: 3, repMin: 3, repMax: 3, rest: 60, start: 45, plyo: true },
      { ex: 'sentadilla', sets: 3, repMin: 5, repMax: 6, rest: 180, start: 60 },
      { ex: 'peso_muerto_rumano', sets: 3, repMin: 6, repMax: 8, rest: 150, start: 60 },
      { ex: 'prensa', sets: 2, repMin: 8, repMax: 10, rest: 120, start: 80 },
      { ex: 'curl_nordico', sets: 2, repMin: 4, repMax: 6, rest: 120, start: 0 },
      { ex: 'extension_rodilla', sets: 2, repMin: 12, repMax: 15, rest: 90, start: 115 },
      { ex: 'pantorrilla_smith', sets: 3, repMin: 10, repMax: 15, rest: 90, start: 30 },
    ],
  },
  piernasB: {
    name: 'Piernas B', subtitle: 'Cadera y unilateral', items: [
      { ex: 'salto_vertical', sets: 3, repMin: 3, repMax: 3, rest: 60, start: null, plyo: true },
      { ex: 'hip_thrust_maquina', sets: 3, repMin: 8, repMax: 10, rest: 120, start: 70, minRir: 2 },
      { ex: 'bulgara', sets: 3, repMin: 8, repMax: 10, rest: 90, start: 10 },
      { ex: 'curl_femoral_acostado', sets: 3, repMin: 10, repMax: 12, rest: 90, start: 115 },
      { ex: 'abduccion_cadera', sets: 2, repMin: 12, repMax: 15, rest: 60, start: null },
      { ex: 'pantorrilla_sentado', sets: 2, repMin: 12, repMax: 15, rest: 60, start: 10 },
      { ex: 'copenhague', sets: 2, repMin: 15, repMax: 20, rest: 60, start: 0 },
    ],
  },
};

export const WARMUP = [
  '5–8 min de bici o elíptica.',
  '10 sentadillas con tu peso, 10 puentes de glúteo, 10 círculos de hombro.',
  'En el 1.er ejercicio: 2 series de aproximación (barra sola × 10, luego 70 % × 5).',
];

export const HOME_ROUTINE = [
  ['Retracción de cuello (chin tuck)', '2 × 10'],
  ['Wall slides', '2 × 10'],
  ['Separar la banda con los brazos', '2 × 15'],
  ['Bird dog', '2 × 8 por lado'],
  ['Plancha lateral', '2 × 20–30 s por lado'],
  ['Puente de glúteo a una pierna', '2 × 10 por lado'],
  ['Pantorrilla a una pierna en escalón', '2 × 12–15 por lado'],
  ['Saltitos de tobillo (pogo), si rodillas 0–2/10', '2 × 20'],
  ['Extensión torácica en el piso', '1 × 8'],
];

export const PREGAME_WARMUP = [
  'Trote suave de ida y vuelta: 2 min.',
  'Trote abriendo y cerrando la cadera: 1 min.',
  'Desplazamiento lateral y cruzado: 1 min.',
  '10 sentadillas y 10 zancadas caminando.',
  '10 saltitos en el sitio y 5 saltos verticales.',
  '3 aceleraciones de 15–20 m: al 60 %, 75 % y 90 %.',
];

export const SESSION_LABELS = {
  torsoA: 'Torso A', torsoB: 'Torso B', piernasA: 'Piernas A', piernasB: 'Piernas B',
  casa: 'Rutina en casa', pichanga: 'Pichanga', descanso: 'Descanso',
};
