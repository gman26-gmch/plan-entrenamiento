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

// ---------- Reemplazos (cuando la máquina está ocupada o no se puede) ----------
const ALT_EXERCISES = {
  sentadilla_salto: { name: 'Sentadilla con salto (peso corporal)', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true, cues: ['Pies al ancho de hombros; bajas a media sentadilla y saltas lo más alto posible.', 'Aterriza suave, rodillas alineadas con los pies.', 'Necesita poco espacio: puedes hacerlo junto a la máquina.'] },
  curl_femoral_excentrico: { name: 'Curl femoral acostado: subes con 2, bajas con 1', unit: 'lb', inc: 5, kind: 'reps', cues: ['Sube con las dos piernas.', 'Suelta una y baja con la otra en 4 segundos.', 'Alterna la pierna. Reemplaza al nórdico sin necesitar compañero.', 'Usa más o menos la mitad del peso de tu curl femoral normal.'] },
  pantorrilla_prensa: { name: 'Pantorrilla en la prensa', unit: 'kg/lado', inc: 5, kind: 'reps', cues: ['Solo las puntas en el borde de la plataforma, rodillas casi estiradas (sin bloquear).', 'Empuja con las puntas y baja estirando bien.', 'No sueltes los seguros de la prensa.'] },
  hack_squat: { name: 'Hack squat / sentadilla en máquina', unit: 'kg/lado', inc: 5, kind: 'reps', cues: ['Espalda pegada al respaldo.', 'Baja controlado hasta donde la espalda no se despegue.', 'Empuja con todo el pie.'] },
  sentadilla_goblet: { name: 'Sentadilla goblet con mancuerna', unit: 'kg', inc: 2, kind: 'reps', cues: ['Mancuerna pegada al pecho, codos abajo.', 'Baja entre las piernas con la espalda recta.', 'Rodillas siguen la línea de los pies.'] },
  sentadilla_smith: { name: 'Sentadilla en Smith', unit: 'kg/lado', inc: 5, kind: 'reps', cues: ['Pies un poco adelante de la barra.', 'Baja con la espalda recta hasta donde no duela la rodilla.', 'Pon los topes de seguridad.'] },
  rumano_mancuernas: { name: 'Peso muerto rumano con mancuernas', unit: 'kg/mano', inc: 2, kind: 'reps', cues: ['Mancuernas pegadas a los muslos.', 'Cadera hacia atrás, rodillas apenas flexionadas.', 'Baja hasta sentir el estirón atrás del muslo y sube empujando la cadera.'] },
  press_banca_mancuernas: { name: 'Press banca con mancuernas', unit: 'kg/mano', inc: 2, kind: 'reps', cues: ['Omóplatos juntos, pies firmes.', 'Baja las mancuernas a los lados del pecho, codos a 45–60°.', 'Sube sin chocarlas.'] },
  jalon_supino: { name: 'Jalón al pecho con agarre supino cerrado', unit: 'kg', inc: 2.5, kind: 'reps', cues: ['Palmas hacia ti, manos al ancho de hombros.', 'Lleva la barra a la parte alta del pecho, codos hacia abajo.', 'Sube controlado.'] },
  remo_mancuerna: { name: 'Remo con mancuerna a una mano', unit: 'kg', inc: 2, kind: 'reps', cues: ['Rodilla y mano del mismo lado apoyadas en el banco.', 'Lleva la mancuerna a la cadera, codo pegado.', 'Espalda recta, sin girar el torso.'] },
  press_hombros_maquina: { name: 'Press de hombros en máquina', unit: 'kg', inc: 2.5, kind: 'reps', cues: ['Espalda pegada al respaldo.', 'Agarres a la altura de las orejas.', 'Sin dolor en el hombro derecho.'] },
  pajaros_maquina: { name: 'Aperturas inversas en máquina (pec deck al revés)', unit: 'kg', inc: 2.5, kind: 'reps', cues: ['Pecho contra el respaldo.', 'Abre los brazos hacia atrás juntando los omóplatos.', 'Regresa lento.'] },
  press_inclinado_maquina: { name: 'Press inclinado en máquina o Smith', unit: 'kg', inc: 2.5, kind: 'reps', cues: ['Banco a 30°.', 'Baja a la parte alta del pecho.', 'Omóplatos juntos.'] },
  laterales_polea: { name: 'Elevación lateral en polea', unit: 'kg', inc: 1.25, kind: 'reps', cues: ['Polea baja, tomas con la mano contraria.', 'Sube hasta la altura del hombro.', 'Lento y sin impulso.'] },
  curl_polea: { name: 'Curl de bíceps en polea', unit: 'kg', inc: 2.5, kind: 'reps', cues: ['Codos fijos a los lados.', 'Sube y aprieta 1 segundo.', 'Baja lento.'] },
  pushdown_barra: { name: 'Pushdown de tríceps con barra', unit: 'lb', inc: 5, kind: 'reps', cues: ['Codos fijos a los lados.', 'Empuja hasta estirar los brazos.', 'Sube hasta 90°.'] },
  hip_thrust_barra: { name: 'Hip thrust con barra', unit: 'kg/lado', inc: 5, kind: 'reps', cues: ['Espalda alta apoyada en el banco, barra sobre la cadera con almohadilla.', 'Toma aire y suéltalo arriba: no aguantes varias reps sin respirar.', 'Arriba aprieta glúteos 1 segundo.'] },
  puente_gluteo: { name: 'Puente de glúteo con mancuerna', unit: 'kg', inc: 2, kind: 'reps', cues: ['Acostado, pies apoyados, mancuerna sobre la cadera.', 'Sube apretando glúteos.', 'Respira en cada repetición.'] },
  zancada: { name: 'Zancadas caminando con mancuernas', unit: 'kg/mano', inc: 2, kind: 'reps', cues: ['Paso largo, baja vertical.', 'Rodilla de adelante alineada con el pie.', 'Anota las reps por pierna.'] },
  curl_femoral_sentado: { name: 'Curl femoral sentado', unit: 'lb', inc: 5, kind: 'reps', cues: ['Ajusta la almohadilla sobre los tobillos.', 'Baja lento (2–3 s).'] },
  abduccion_banda: { name: 'Abducción con banda', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true, cues: ['Banda sobre las rodillas.', 'Acostado de lado o de pie, abre la pierna sin girar la cadera.', 'Lento y controlado.'] },
  aduccion_maquina: { name: 'Aducción de cadera en máquina (cerrar piernas)', unit: 'lb', inc: 10, kind: 'reps', cues: ['Espalda apoyada.', 'Cierra las piernas y aguanta 1 segundo.', 'Abre lento.'] },
};
Object.assign(EXERCISES, ALT_EXERCISES);

// ---------- En casa: mat, 1 mancuerna de 10 kg, 2 discos de 10 kg (sin barra) y ligas Fit Circuit ----------
// Ligas: power band roja larga (loop 50 cm), banda plana azul 120 cm, banda naranja de silicona 30 lb,
// mini loops (set de 2 y set de 3: ligera, mediana, negra fuerte).
// Con cargas livianas se gana músculo parecido si las series van cerca del fallo
// (Schoenfeld 2017; Kikuchi y Nakazato 2017: flexiones ≈ press banca liviano).
Object.assign(EXERCISES, {
  flexiones: { name: 'Flexiones', unit: 'kg disco', inc: 10, kind: 'reps', bodyweight: true, cues: ['Cuerpo recto de cabeza a talones, abdomen y glúteos apretados.', 'Baja hasta casi tocar el mat con el pecho, codos a 45°.', 'Si haces más de 20: pies sobre una silla, o un disco de 10 kg en la espalda (que alguien te lo ponga).', 'Si no llegas a 8: manos sobre el sofá.'] },
  remo_mancuerna_casa: { name: 'Remo a una mano con mancuerna', unit: 'kg', inc: 0, kind: 'reps', cues: ['Mano y rodilla apoyadas en una silla o el sofá, espalda plana.', 'Lleva la mancuerna hacia la cadera, codo pegado.', 'Baja en 3 s; con 10 kg la clave es bajar lento y llegar cerca del fallo.'] },
  press_hombro_casa: { name: 'Press de hombro a una mano con mancuerna', unit: 'kg', inc: 0, kind: 'reps', cues: ['De pie o sentado, abdomen firme.', 'Sube la mancuerna un poco por delante de la cabeza, sin arquear la espalda.', 'Hombro derecho: rango sin dolor (0-2/10). Si molesta, cambia por elevaciones laterales pisando la banda plana azul.'] },
  pull_apart_liga: { name: 'Separación de liga (espalda alta)', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true, cues: ['Banda plana azul (la larga) o la naranja de 30 lb, brazos estirados al frente.', 'Abre los brazos juntando los omóplatos, 1 s atrás.', 'Más difícil: agarra la banda más corta.'] },
  remo_liga: { name: 'Remo con liga (pies o puerta)', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true, cues: ['Power band roja larga: sentado en el mat, alrededor de los pies, o anclada en una puerta cerrada.', 'Lleva los codos atrás pegados al cuerpo y junta los omóplatos.', 'Vuelve lento.'] },
  triceps_disco: { name: 'Extensión de tríceps sobre la cabeza con disco', unit: 'kg', inc: 0, kind: 'reps', cues: ['Agarra el disco de 10 kg con las dos manos detrás de la cabeza.', 'Codos apuntando al techo; estira los brazos.', 'Si molesta el hombro: extensión hacia abajo con la power band roja colgada de una puerta.'] },
  curl_mancuerna_casa: { name: 'Curl de bíceps con mancuerna', unit: 'kg', inc: 0, kind: 'reps', cues: ['Codo pegado al cuerpo, sin balancearte.', 'Sube y baja en 3 s.', 'Un brazo y luego el otro.'] },
  plancha: { name: 'Plancha frontal en el mat', unit: 's', inc: 5, kind: 'time', cues: ['Antebrazos en el mat, cuerpo recto.', 'Aprieta glúteos y abdomen; no hundas la cadera.'] },
  goblet_casa: { name: 'Sentadilla goblet con mancuerna (bajada en 3 s)', unit: 'kg', inc: 0, kind: 'reps', cues: ['Mancuerna de 10 kg vertical, pegada al pecho.', 'Baja en 3 segundos, sube normal.', 'Rodillas en la dirección de los pies.', 'Más difícil: pausa de 2 s abajo.'] },
  bulgara_casa: { name: 'Sentadilla búlgara en silla', unit: 'kg', inc: 0, kind: 'reps', cues: ['Pie de atrás sobre la silla o el sofá.', 'Mancuerna en una mano y un disco en la otra (o solo la mancuerna).', 'Baja recto hasta que la rodilla de atrás casi toque el piso.'] },
  rumano_una_pierna: { name: 'Peso muerto rumano a una pierna con mancuerna', unit: 'kg', inc: 0, kind: 'reps', cues: ['Mancuerna en la mano contraria a la pierna de apoyo.', 'Cadera hacia atrás, espalda recta, pierna libre estirada atrás.', 'Apóyate con un dedo en la pared si pierdes el equilibrio.'] },
  hip_thrust_discos: { name: 'Puente de glúteo con los 2 discos', unit: 'kg', inc: 0, kind: 'reps', cues: ['Espalda en el mat (o en el sofá para más rango), los 2 discos sobre la cadera.', 'Sube apretando el glúteo, 1 s arriba.', 'Respira en cada repetición. Ponte un mini loop sobre las rodillas y empuja hacia afuera.', 'Más difícil: a una pierna con un disco.'] },
  abduccion_liga_casa: { name: 'Abducción con liga', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true, cues: ['Mini loop sobre las rodillas: empieza con la mediana; cuando 20 salgan fáciles, la negra.', 'Acostado de lado en el mat o en media sentadilla, abre sin girar la cadera.', 'Lento y controlado.'] },
  curl_femoral_toalla: { name: 'Curl femoral deslizando con toalla', unit: 'reps', inc: 1, kind: 'reps', bodyweight: true, cues: ['En piso liso: talones sobre una toalla, cadera arriba en puente.', 'Estira las piernas deslizando y vuelve a traerlas.', 'Si es muy difícil, solo la ida lenta y vuelve apoyando la cadera.'] },
  pantorrilla_escalon: { name: 'Pantorrilla a una pierna en escalón con mancuerna', unit: 'kg', inc: 0, kind: 'reps', cues: ['Punta del pie en el borde de un escalón, talón al aire; mancuerna en la mano del mismo lado.', 'Baja lento hasta estirar y sube lo más alto posible.', 'Una mano en la pared para el equilibrio.'] },
});

// Para cada ejercicio, con qué se puede reemplazar
export const ALTERNATIVES = {
  press_banca: ['press_banca_mancuernas', 'chest_press_maquina'],
  dominada_supina: ['jalon_supino', 'jalon_abierto'],
  remo_pecho_apoyado: ['remo_mancuerna', 'remo_polea_sentado'],
  press_hombros_mancuerna: ['press_hombros_maquina'],
  face_pull: ['pajaros_maquina'],
  colgado_barra: ['paseo_granjero'],
  press_inclinado_mancuerna: ['press_inclinado_maquina', 'press_banca_mancuernas'],
  jalon_abierto: ['jalon_supino', 'dominada_supina'],
  chest_press_maquina: ['press_banca_mancuernas'],
  remo_polea_sentado: ['remo_mancuerna', 'remo_pecho_apoyado'],
  elevaciones_laterales: ['laterales_polea'],
  curl_alterno: ['curl_polea'],
  pushdown_cuerda: ['pushdown_barra'],
  paseo_granjero: ['colgado_barra'],
  salto_cajon: ['sentadilla_salto', 'salto_vertical'],
  sentadilla: ['sentadilla_smith', 'hack_squat'],
  peso_muerto_rumano: ['rumano_mancuernas'],
  prensa: ['hack_squat', 'sentadilla_goblet'],
  curl_nordico: ['curl_femoral_excentrico', 'curl_femoral_sentado'],
  extension_rodilla: ['sentadilla_goblet'],
  pantorrilla_smith: ['pantorrilla_sentado', 'pantorrilla_prensa'],
  salto_vertical: ['sentadilla_salto'],
  hip_thrust_maquina: ['hip_thrust_barra', 'puente_gluteo'],
  bulgara: ['zancada'],
  curl_femoral_acostado: ['curl_femoral_sentado'],
  abduccion_cadera: ['abduccion_banda'],
  pantorrilla_sentado: ['pantorrilla_prensa', 'pantorrilla_smith'],
  copenhague: ['aduccion_maquina'],
};

// Orden dentro de cada sesión (revisado 11/12/2026):
// 1) saltos primero, frescos (la potencia cae con fatiga); 2) básicos pesados (lo que va primero gana más fuerza:
// Simão 2012, Nunes 2021); 3) alternar empuje/jalón o cuádriceps/femoral para que un músculo descanse mientras
// trabaja otro; 4) aislamientos, agarre y core al final. Descansos largos en los básicos (Schoenfeld 2016).
// Sesiones. sets/reps base del ciclo 1.
// start: carga para arrancar si no hay registro previo.
export const SESSIONS = {
  torsoA: {
    name: 'Torso A', subtitle: 'Fuerza', items: [
      { ex: 'press_banca', sets: 3, repMin: 5, repMax: 6, rest: 180, start: 62.5 },
      { ex: 'dominada_supina', sets: 3, repMin: 4, repMax: 8, rest: 150, start: 0 },
      { ex: 'press_hombros_mancuerna', sets: 3, repMin: 8, repMax: 10, rest: 120, start: 14 },
      { ex: 'remo_pecho_apoyado', sets: 3, repMin: 8, repMax: 10, rest: 120, start: 24 },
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
      { ex: 'salto_cajon', sets: 3, repMin: 3, repMax: 3, rest: 90, start: 45, plyo: true },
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
      { ex: 'salto_vertical', sets: 3, repMin: 3, repMax: 3, rest: 90, start: null, plyo: true },
      { ex: 'bulgara', sets: 3, repMin: 8, repMax: 10, rest: 90, start: 10 },
      { ex: 'hip_thrust_maquina', sets: 3, repMin: 8, repMax: 10, rest: 120, start: 70, minRir: 2 },
      { ex: 'curl_femoral_acostado', sets: 3, repMin: 10, repMax: 12, rest: 90, start: 115 },
      { ex: 'abduccion_cadera', sets: 2, repMin: 12, repMax: 15, rest: 60, start: null },
      { ex: 'pantorrilla_sentado', sets: 2, repMin: 12, repMax: 15, rest: 60, start: 10 },
      { ex: 'copenhague', sets: 2, repMin: 15, repMax: 20, rest: 60, start: 0 },
    ],
  },
};

// Calentamiento por rutina (esquema RAMP: subir pulso → activar y movilizar → series de aproximación).
// Evidencia: Fradkin 2010 (meta-análisis: calentar mejora el rendimiento), McCrary 2015 (tren superior:
// calentamiento dinámico + series de aproximación con carga), Ribeiro 2020 (en press banca y sentadilla
// lo que más cuenta es el calentamiento específico con el mismo ejercicio).
// rest = descanso sugerido (s) al terminar el paso. approach = se hace en la tarjeta del ejercicio.
const RAISE = { t: 'Bici o elíptica suave', d: '5 min, que puedas hablar', rest: 30 };
const HOME_RAISE = { t: 'Subir el pulso', d: '2-3 min: marcha o trote en el sitio, jumping jacks suaves', rest: 20 };
export const WARMUPS = {
  torsoCasa: [
    HOME_RAISE,
    { t: 'Movilidad de hombros y espalda alta', d: '10 círculos de brazos + 8 rotaciones de pecho por lado (en cuatro apoyos)', rest: 20 },
    { t: 'Activar con banda', d: '15 separaciones con la banda plana azul + 12 rotaciones externas por brazo (cuida el hombro derecho)', rest: 20 },
    { t: 'Aproximación', d: '5 flexiones fáciles (manos en el sofá) + 8 remos suaves con la mancuerna', rest: 45 },
  ],
  piernasCasa: [
    HOME_RAISE,
    { t: 'Movilidad de cadera y tobillo', d: '10 balanceos de pierna por lado + 5 zancadas con giro por lado', rest: 20 },
    { t: 'Activar con mini loop', d: '10 pasos laterales por lado con mini loop mediano en las rodillas + 10 puentes de glúteo', rest: 20 },
    { t: 'Aproximación', d: '10 sentadillas sin peso + 10 saltitos de tobillo suaves + 5 búlgaras sin peso por pierna', rest: 45 },
  ],
  torsoA: [
    RAISE,
    { t: 'Movilidad de hombros y espalda alta', d: '10 círculos de brazos + 8 rotaciones de pecho por lado (en cuatro apoyos)', rest: 20 },
    { t: 'Banda: hombro sano', d: '15 separaciones de banda + 12 rotaciones externas por brazo (cuida el hombro derecho)', rest: 30 },
    { t: 'Escápulas colgado en la barra', d: '2 × 5 (subir y bajar los hombros sin doblar codos)', rest: 45 },
    { t: 'Aproximación en press de banca', d: 'barra × 10 → 50 % × 5 → 70 % × 3 → 85 % × 1. Anótalas como "serie de calentamiento"', rest: 60, approach: true },
  ],
  torsoB: [
    RAISE,
    { t: 'Movilidad de hombros y espalda alta', d: '10 círculos de brazos + 8 rotaciones de pecho por lado', rest: 20 },
    { t: 'Banda: hombro sano', d: '15 separaciones de banda + 12 rotaciones externas por brazo', rest: 30 },
    { t: 'Flexiones con manos en banco', d: '1 × 10, suaves', rest: 30 },
    { t: 'Aproximación en press inclinado', d: '50 % × 10 → 70 % × 5. Anótalas como "serie de calentamiento"', rest: 60, approach: true },
  ],
  piernasA: [
    RAISE,
    { t: 'Movilidad de cadera y tobillo', d: '10 balanceos de pierna adelante-atrás y 10 laterales por lado + 5 zancadas con giro por lado', rest: 20 },
    { t: 'Activar glúteo y bisagra', d: '10 puentes de glúteo + 8 sentadillas copa lentas + 8 bisagras de cadera con palo', rest: 30 },
    { t: 'Saltitos suaves', d: '2 × 10 saltitos de tobillo, solo si las rodillas están en 0–2/10', rest: 45 },
    { t: 'Aproximación en sentadilla', d: 'barra × 10 → 50 % × 5 → 70 % × 3 → 85 % × 1-2. Anótalas como "serie de calentamiento"', rest: 75, approach: true },
  ],
  piernasB: [
    RAISE,
    { t: 'Movilidad de cadera y tobillo', d: '10 balanceos de pierna adelante-atrás y 10 laterales por lado + 5 zancadas con giro por lado', rest: 20 },
    { t: 'Activar glúteo', d: '10 puentes de glúteo + 10 pasos laterales con banda por lado', rest: 30 },
    { t: 'Saltitos suaves', d: '2 × 10 saltitos de tobillo, solo si las rodillas están en 0–2/10', rest: 45 },
    { t: 'Aproximación en búlgara', d: 'sin peso × 8 por pierna → mancuernas ligeras × 5 por pierna. Anótalas como "serie de calentamiento". En el hip thrust haz 1 serie suave antes, respirando en cada repetición', rest: 60, approach: true },
  ],
};
export const warmupFor = (type) => WARMUPS[type] || WARMUPS.torsoB;

// Sustitutos en casa (~30-35 min) para cuando no llegas al gym.
// Usa una mochila con libros o botellas de agua para cargar. Series cerca del fallo (RIR 1-2).
Object.assign(SESSIONS, {
  torsoCasa: {
    name: 'Torso en casa', subtitle: 'Sin gym, 30-35 min', home: true, items: [
      { ex: 'flexiones', sets: 3, repMin: 8, repMax: 20, rest: 90, start: 0 },
      { ex: 'remo_mancuerna_casa', sets: 3, repMin: 10, repMax: 20, rest: 75, start: 10 },
      { ex: 'press_hombro_casa', sets: 2, repMin: 8, repMax: 15, rest: 75, start: 10 },
      { ex: 'remo_liga', sets: 2, repMin: 12, repMax: 20, rest: 60, start: 0 },
      { ex: 'triceps_disco', sets: 2, repMin: 10, repMax: 15, rest: 60, start: 10 },
      { ex: 'curl_mancuerna_casa', sets: 2, repMin: 8, repMax: 15, rest: 60, start: 10 },
      { ex: 'pull_apart_liga', sets: 2, repMin: 15, repMax: 20, rest: 45, start: 0 },
      { ex: 'plancha', sets: 2, repMin: 30, repMax: 60, rest: 45, start: 0 },
    ],
  },
  piernasCasa: {
    name: 'Piernas en casa', subtitle: 'Sin gym, 30-35 min', home: true, items: [
      { ex: 'sentadilla_salto', sets: 3, repMin: 5, repMax: 5, rest: 60, start: 0, plyo: true },
      { ex: 'bulgara_casa', sets: 3, repMin: 8, repMax: 15, rest: 90, start: 20 },
      { ex: 'rumano_una_pierna', sets: 3, repMin: 8, repMax: 12, rest: 75, start: 10 },
      { ex: 'goblet_casa', sets: 2, repMin: 12, repMax: 20, rest: 75, start: 10 },
      { ex: 'hip_thrust_discos', sets: 3, repMin: 12, repMax: 20, rest: 60, start: 20, minRir: 2 },
      { ex: 'curl_femoral_toalla', sets: 2, repMin: 6, repMax: 12, rest: 75, start: 0 },
      { ex: 'abduccion_liga_casa', sets: 2, repMin: 15, repMax: 20, rest: 45, start: 0 },
      { ex: 'pantorrilla_escalon', sets: 3, repMin: 12, repMax: 20, rest: 45, start: 10 },
    ],
  },
});
export const HOME_FOR = { torsoA: 'torsoCasa', torsoB: 'torsoCasa', piernasA: 'piernasCasa', piernasB: 'piernasCasa' };

// Movilidad y postura (~12 min). No "corrige" una postura perfecta (no hay una sola correcta, Swain 2020):
// el objetivo es moverte más y fortalecer espalda y cadera, que sí reduce y previene el dolor de espalda
// (Steffens 2016; ejercicio en oficinistas: Louw 2017, Sitthipornvorakul 2018).
// short: versión de 5 min para días de gym.
export const MOBILITY = [
  { t: 'Gato-camello', d: '10 lentas, moviendo vértebra por vértebra', short: true },
  { t: 'Rotación de pecho en cuatro apoyos', d: '8 por lado (mano en la nuca, abre el codo al techo)', short: true },
  { t: 'Estiramiento del flexor de cadera', d: '30 s por lado, en rodilla, apretando el glúteo de atrás', short: true },
  { t: 'Retracción de cuello (chin tuck)', d: '10, manteniendo 3 s', short: true },
  { t: 'Ángeles en la pared', d: '10, espalda y brazos pegados a la pared' },
  { t: 'Separación con banda + Y-T', d: '15 separaciones con la banda plana azul y luego 8 Y + 8 T boca abajo, juntando omóplatos' },
  { t: 'Bird dog', d: '8 por lado, 2 s arriba' },
  { t: 'Plancha lateral', d: '20-30 s por lado' },
  { t: 'Puente de glúteo con mini loop', d: '12, mini loop ligero en las rodillas, 2 s arriba' },
  { t: 'Sentadilla profunda sostenida', d: '30-45 s, agarrado de una puerta si hace falta' },
];
export const OFFICE_BREAKS = [
  'Cada 45-60 min: párate 1-2 min (ve por agua, al baño o habla de pie).',
  '5 retracciones de cuello + 10 juntadas de omóplatos.',
  '5 extensiones de espalda de pie (manos en la cintura, mira al techo).',
  'Pantalla a la altura de los ojos y pies apoyados: ayuda, pero lo que más importa es cambiar de posición seguido.',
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
  casa: 'Rutina en casa', torsoCasa: 'Torso en casa', piernasCasa: 'Piernas en casa', pichanga: 'Pichanga', descanso: 'Descanso',
};
