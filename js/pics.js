// Imágenes de referencia de cada ejercicio.
// 1) Si existe img/ejercicios/<id>.jpg (o .png / .webp) en el repo, la app la muestra.
// 2) Si no, el usuario puede generar una con Gemini o ChatGPT usando promptFor(id) y subirla desde la app.
// Técnica de cada prompt basada en las mismas guías que las "cues" de plan.js
// (NSCA Essentials of Strength Training, ExRx, y los estudios citados en plan.js).

const BASE = [
  'Ilustración técnica de ejercicio, estilo limpio y realista tipo manual de entrenamiento.',
  'Un solo hombre latino de unos 30 años, complexión normal con algo de barriga, camiseta deportiva negra de manga corta, cuello redondo y sin logos, short gris y zapatillas blancas.',
  'Imagen horizontal 16:9 dividida en dos paneles iguales: a la izquierda la posición inicial con un "1" pequeño en la esquina, a la derecha la posición final con un "2".',
  'Flechas amarillas finas y rectas, dentro de cada panel, que muestran la dirección del movimiento. Fondo gris claro liso, sin público, sin marcas ni textos aparte de los números.',
  'Anatomía y equipo correctos, articulaciones en ángulos realistas, el mismo personaje y la misma cámara en los dos paneles.',
];
const GYM = 'Escenario: gimnasio moderno, solo el equipo necesario.';
const HOME = 'Escenario: sala de una casa, sobre un mat de yoga, con el equipo de casa descrito.';

// id: [vista de cámara, posición 1, posición 2, detalle de técnica que debe verse]
export const PICS = {
  // ---------- Torso A ----------
  press_banca: ['vista de tres cuartos desde los pies del banco', 'acostado en banco plano, barra olímpica tocando el pecho a la altura de los pezones (nunca sobre el cuello), codos a unos 60° del torso (no en cruz), pies apoyados en el piso', 'brazos casi estirados, barra sobre los hombros', 'omóplatos juntos y pegados al banco, ligero arco natural, glúteos apoyados; topes de seguridad del rack visibles'],
  dominada_supina: ['vista lateral ligeramente de frente, que se vea la cara', 'colgado de los agarres internos curvos de una estación de dominadas, manos al ancho de los hombros con las palmas mirando hacia su cara, brazos totalmente estirados', 'barbilla por encima de los agarres, codos abajo y pegados al cuerpo', 'cuerpo recto sin balanceo, pulgar rodeando el agarre'],
  remo_pecho_apoyado: ['vista lateral', 'boca abajo con el pecho apoyado en el respaldo de un banco inclinado a 30–45°, pies en el piso, una mancuerna en cada mano colgando con brazos estirados', 'mancuernas junto a las costillas, codos atrás pegados al cuerpo', 'omóplatos juntos arriba, cuello neutro'],
  press_hombros_mancuerna: ['vista frontal ligeramente de lado', 'sentado en banco con respaldo vertical, mancuernas a la altura de las orejas, codos un poco adelante del torso', 'brazos casi estirados sobre la cabeza, mancuernas sin chocar', 'espalda baja apoyada, sin arquear'],
  face_pull: ['vista de tres cuartos desde atrás y de lado, que se vean las dos manos y los codos', 'de pie frente a la polea alta a la altura de la cara, cuerda tomada con brazos estirados', 'manos separadas a los lados de las orejas, codos a la altura de los hombros o más arriba y hacia atrás, como en pose de doble bíceps; la cuerda abierta frente a la cara', 'torso quieto, sin echarse hacia atrás'],
  colgado_barra: ['vista frontal', 'primer plano de las manos en la barra de dominadas: agarre completo con el pulgar rodeando la barra por debajo', 'cuerpo entero colgado de la barra, brazos estirados, hombros un poco bajados y activos (no encogidos hasta las orejas)', 'pies sin tocar el piso, cuerpo quieto; en este ejercicio no hay movimiento, las flechas solo señalan el pulgar y los hombros'],
  // ---------- Torso B ----------
  press_inclinado_mancuerna: ['vista lateral', 'en banco inclinado a 30°, mancuernas a los lados del pecho alto, codos a 45–60° del torso', 'brazos casi estirados, mancuernas juntas arriba sin chocar', 'omóplatos juntos, pies en el piso'],
  jalon_abierto: ['vista de tres cuartos desde atrás', 'sentado en máquina de jalón, rodillas bajo el rodillo, barra tomada un poco más ancho que los hombros, brazos estirados arriba', 'barra en la parte alta del pecho, codos hacia abajo y atrás', 'pecho arriba, torso apenas inclinado hacia atrás'],
  chest_press_maquina: ['vista lateral', 'sentado en máquina de press de pecho, agarres a la altura del pecho medio, codos atrás', 'brazos casi estirados al frente', 'espalda y omóplatos pegados al respaldo'],
  remo_polea_sentado: ['vista lateral', 'sentado en remo de polea baja, pies en las plataformas, rodillas algo flexionadas, brazos estirados al frente con agarre en V', 'agarre tocando el abdomen, codos atrás pegados al cuerpo', 'torso casi vertical, sin balanceo, omóplatos juntos'],
  elevaciones_laterales: ['vista frontal', 'de pie, mancuernas a los lados de los muslos, codos ligeramente flexionados', 'brazos abiertos a los lados hasta la altura de los hombros, no más', 'hombros abajo, sin impulso'],
  curl_alterno: ['vista frontal ligeramente de lado', 'de pie, una mancuerna en cada mano con brazos estirados y palmas hacia el cuerpo', 'un brazo flexionado con la mancuerna a la altura del hombro y la palma hacia arriba, el otro estirado', 'codos pegados al cuerpo, torso quieto'],
  pushdown_cuerda: ['vista lateral', 'de pie frente a la polea alta, cuerda tomada con codos a 90° pegados a los costados', 'brazos estirados hacia abajo, puntas de la cuerda separadas a los lados de los muslos', 'codos fijos, no se van hacia adelante'],
  paseo_granjero: ['vista lateral', 'de pie junto a dos mancuernas pesadas en el piso, agachado con espalda recta tomándolas', 'caminando erguido con una mancuerna pesada en cada mano a los lados', 'hombros atrás, pasos cortos, mirada al frente'],
  // ---------- Piernas A ----------
  salto_cajon: ['vista lateral', 'frente a un cajón de 45 cm en media sentadilla, brazos atrás listos para impulsarse', 'aterrizando suave sobre el cajón en media sentadilla, brazos adelante', 'rodillas alineadas con las puntas de los pies (no hacia adentro)'],
  sentadilla: ['vista lateral', 'de pie dentro de un rack, barra sobre los trapecios, pies al ancho de los hombros con puntas un poco afuera', 'en sentadilla con muslos un poco por debajo de la paralela al piso, espalda neutra, torso algo inclinado', 'rodillas siguiendo la línea de los pies, talones apoyados; barras de seguridad del rack a la altura de la cintura en la posición baja, por debajo de la barra y sin cruzar el cuerpo'],
  peso_muerto_rumano: ['vista lateral', 'de pie con la barra a la altura de los muslos, rodillas un poco flexionadas', 'cadera hacia atrás, torso inclinado unos 60°, barra a media tibia pegada a las piernas', 'espalda neutra (sin redondear), rodillas casi fijas'],
  prensa: ['vista lateral', 'en prensa inclinada de 45°, pies al ancho de la cadera en el centro de la plataforma, piernas casi estiradas', 'rodillas flexionadas cerca de 90°, espalda baja todavía pegada al respaldo', 'rodillas sin bloquear arriba, seguros de la máquina visibles'],
  curl_nordico: ['vista lateral', 'de rodillas sobre un mat, talones sujetos bajo un rodillo, cuerpo recto de rodillas a cabeza', 'cuerpo inclinado hacia adelante unos 45°, manos listas para frenar contra el piso', 'cadera estirada (no se dobla), bajada lenta'],
  extension_rodilla: ['vista lateral', 'sentado en máquina de extensión de rodilla, rodillas a 90°, rodillo sobre los tobillos', 'piernas estiradas al frente', 'rodilla alineada con el eje de la máquina, espalda apoyada'],
  pantorrilla_smith: ['vista lateral', 'bajo una barra Smith sobre los hombros, puntas de los pies en un escalón, talones bajos por debajo del escalón', 'de puntas lo más alto posible', 'rodillas estiradas sin bloquear, cuerpo recto'],
  // ---------- Piernas B ----------
  salto_vertical: ['vista lateral', 'junto a una pared, en media sentadilla con brazos atrás', 'en el aire con un brazo estirado tocando la pared lo más alto posible', 'aterrizaje en media sentadilla con rodillas alineadas (dibujar silueta tenue del aterrizaje)'],
  hip_thrust_maquina: ['vista lateral', 'en máquina de hip thrust, espalda alta apoyada, almohadilla sobre la cadera, cadera abajo', 'cadera arriba formando una línea recta de rodillas a hombros, rodillas a 90°', 'mentón hacia el pecho, costillas abajo, sin arquear la espalda baja'],
  bulgara: ['vista lateral', 'de pie con el pie de atrás sobre un banco y el de adelante lejos del banco, una mancuerna en cada mano', 'bajando vertical hasta que la rodilla de atrás casi toca el piso', 'rodilla de adelante alineada con el pie, torso ligeramente inclinado hacia adelante'],
  curl_femoral_acostado: ['vista lateral', 'boca abajo en máquina de curl femoral, rodillo sobre los tobillos, piernas estiradas', 'rodillas flexionadas cerca de 90°, rodillo cerca de los glúteos', 'cadera pegada al banco'],
  abduccion_cadera: ['vista frontal', 'sentado en máquina de abducción con almohadillas por fuera de las rodillas, piernas juntas', 'piernas abiertas hacia afuera', 'espalda apoyada; las almohadillas empujan hacia afuera (es la máquina de ABRIR)'],
  pantorrilla_sentado: ['vista lateral', 'sentado en máquina de pantorrilla, rodillas a 90°, almohadilla sobre los muslos, talones abajo', 'de puntas lo más alto posible', 'puntas en el borde de la plataforma'],
  copenhague: ['vista frontal', 'plancha lateral sobre el antebrazo, rodilla de la pierna de arriba apoyada sobre un banco, la de abajo apoyada en el piso', 'cadera elevada, cuerpo recto, pierna de abajo separada del piso', 'versión corta con la rodilla en el banco'],
  // ---------- Reemplazos ----------
  sentadilla_salto: ['vista lateral', 'en media sentadilla, brazos atrás', 'en el aire con brazos arriba y cuerpo estirado', 'aterrizaje suave con rodillas alineadas'],
  curl_femoral_excentrico: ['vista lateral', 'boca abajo en máquina de curl femoral, las dos piernas flexionadas arriba', 'una sola pierna bajando lento el rodillo, la otra pierna suelta', 'cadera pegada al banco, bajada de 4 segundos'],
  pantorrilla_prensa: ['vista lateral', 'en prensa de 45°, solo las puntas en el borde inferior de la plataforma, rodillas casi estiradas, tobillos flexionados hacia él', 'empujando con las puntas, tobillos estirados', 'rodillas sin bloquear, seguros puestos'],
  hack_squat: ['vista lateral', 'de pie en máquina hack squat, espalda pegada al respaldo, hombros bajo las almohadillas', 'en sentadilla profunda con la espalda aún pegada', 'pies en el centro de la plataforma, rodillas siguiendo la línea de los pies'],
  sentadilla_goblet: ['vista lateral', 'de pie con una mancuerna vertical pegada al pecho, codos abajo', 'en sentadilla profunda con los codos entre las rodillas', 'espalda recta, talones apoyados'],
  sentadilla_smith: ['vista lateral', 'bajo la barra Smith, pies un poco adelante de la barra', 'en sentadilla con muslos paralelos al piso', 'topes de seguridad visibles, espalda recta'],
  rumano_mancuernas: ['vista lateral', 'de pie con una mancuerna en cada mano frente a los muslos', 'cadera atrás, torso inclinado, mancuernas a media tibia pegadas a las piernas', 'espalda neutra, rodillas apenas flexionadas'],
  press_banca_mancuernas: ['vista lateral', 'acostado en banco plano, mancuernas a los lados del pecho, codos a 45–60°', 'brazos casi estirados, mancuernas arriba sin chocar', 'omóplatos juntos, pies firmes'],
  jalon_supino: ['vista de tres cuartos desde atrás', 'sentado en máquina de jalón, barra con palmas hacia él a la altura de los hombros, brazos estirados', 'barra en la parte alta del pecho, codos abajo', 'pecho arriba'],
  remo_mancuerna: ['vista lateral', 'rodilla y mano del mismo lado sobre un banco plano, espalda plana, mancuerna colgando con el brazo estirado', 'mancuerna junto a la cadera, codo atrás pegado al cuerpo', 'torso sin girar'],
  press_hombros_maquina: ['vista lateral', 'sentado en máquina de press de hombros, agarres a la altura de las orejas', 'brazos casi estirados arriba', 'espalda pegada al respaldo'],
  pajaros_maquina: ['vista desde arriba y de lado', 'sentado al revés en máquina pec deck, pecho contra el respaldo, brazos estirados al frente', 'brazos abiertos hacia atrás en línea con los hombros', 'omóplatos juntos'],
  press_inclinado_maquina: ['vista lateral', 'en banco inclinado a 30° bajo una barra Smith, barra en la parte alta del pecho', 'brazos casi estirados', 'omóplatos juntos, topes puestos'],
  laterales_polea: ['vista frontal', 'de pie de costado a una polea baja, tomándola con la mano del lado contrario, brazo frente a la cadera', 'brazo levantado al costado hasta la altura del hombro', 'torso quieto, codo ligeramente flexionado'],
  curl_polea: ['vista lateral', 'de pie frente a la polea baja con barra recta, brazos estirados', 'barra a la altura de los hombros, codos pegados', 'sin balanceo'],
  pushdown_barra: ['vista lateral', 'de pie frente a la polea alta con barra corta, codos a 90° pegados a los costados', 'brazos estirados hacia abajo', 'codos fijos'],
  hip_thrust_barra: ['vista lateral', 'espalda alta apoyada en un banco, barra con almohadilla sobre la cadera, cadera abajo', 'cadera arriba en línea recta de rodillas a hombros', 'mentón al pecho, rodillas a 90°'],
  puente_gluteo: ['vista lateral', 'acostado boca arriba en el piso, rodillas flexionadas, mancuerna sobre la cadera', 'cadera arriba en línea recta de rodillas a hombros', 'glúteos apretados, sin arquear la espalda'],
  zancada: ['vista lateral', 'de pie con una mancuerna en cada mano', 'en zancada larga, rodilla de atrás casi tocando el piso, dando el paso hacia adelante', 'rodilla de adelante alineada con el pie, torso erguido'],
  curl_femoral_sentado: ['vista lateral', 'sentado en máquina de curl femoral, piernas estiradas, almohadilla sobre los tobillos', 'rodillas flexionadas, talones bajo el asiento', 'almohadilla de muslo ajustada'],
  abduccion_banda: ['vista frontal', 'en media sentadilla con un mini loop sobre las rodillas, rodillas juntas', 'rodillas abiertas empujando la banda hacia afuera', 'cadera quieta sin girar'],
  aduccion_maquina: ['vista frontal', 'sentado en máquina de aducción con almohadillas por dentro de las rodillas, piernas abiertas', 'piernas cerradas', 'espalda apoyada'],
  // ---------- En casa ----------
  flexiones: ['vista lateral', 'en plancha alta con brazos estirados, cuerpo recto de cabeza a talones', 'pecho casi tocando el mat, codos a 45° del torso', 'cadera alineada, sin hundirse'],
  remo_mancuerna_casa: ['vista lateral', 'mano y rodilla apoyadas en un sofá, espalda plana, mancuerna de 10 kg colgando', 'mancuerna junto a la cadera, codo atrás', 'torso sin girar'],
  press_hombro_casa: ['vista frontal', 'de pie, mancuerna de 10 kg en una mano a la altura del hombro', 'brazo estirado arriba, un poco por delante de la cabeza', 'abdomen firme, sin arquear la espalda'],
  pull_apart_liga: ['vista frontal', 'de pie con una banda elástica plana azul tomada con los brazos estirados al frente a la altura del pecho', 'brazos abiertos a los lados con la banda tocando el pecho', 'omóplatos juntos'],
  remo_liga: ['vista lateral', 'sentado en el mat con piernas estiradas, banda elástica roja larga alrededor de los pies, brazos estirados', 'codos atrás pegados al cuerpo, manos junto a las costillas', 'torso erguido, omóplatos juntos'],
  triceps_disco: ['vista lateral', 'de pie, disco de 10 kg sostenido con las dos manos detrás de la cabeza, codos apuntando al techo', 'brazos estirados sobre la cabeza con el disco arriba', 'codos cerca de la cabeza'],
  curl_mancuerna_casa: ['vista lateral', 'de pie con mancuerna de 10 kg, brazo estirado', 'brazo flexionado, mancuerna a la altura del hombro', 'codo pegado al cuerpo'],
  plancha: ['vista lateral', 'apoyado en antebrazos y puntas de pies sobre el mat', 'misma posición sostenida (panel 2: detalle de la línea recta de cabeza a talones con una línea guía)', 'cadera sin hundirse ni subir'],
  goblet_casa: ['vista lateral', 'de pie con una mancuerna de 10 kg vertical pegada al pecho', 'en sentadilla profunda', 'rodillas en la dirección de los pies, espalda recta'],
  bulgara_casa: ['vista lateral', 'pie de atrás sobre una silla, mancuerna en una mano y disco de 10 kg en la otra', 'bajando recto hasta que la rodilla de atrás casi toca el piso', 'rodilla de adelante alineada con el pie'],
  rumano_una_pierna: ['vista lateral', 'de pie sobre una pierna con la mancuerna en la mano contraria', 'torso inclinado casi paralelo al piso, pierna libre estirada atrás en línea con el torso', 'espalda recta, cadera nivelada'],
  hip_thrust_discos: ['vista lateral', 'espalda alta apoyada en el borde de un sofá, dos discos de 10 kg sobre la cadera, mini loop sobre las rodillas, cadera abajo', 'cadera arriba en línea recta de rodillas a hombros', 'rodillas empujando la banda hacia afuera'],
  abduccion_liga_casa: ['vista frontal', 'acostado de lado en el mat con un mini loop sobre las rodillas, rodillas juntas y flexionadas', 'rodilla de arriba abierta hacia el techo (almeja)', 'cadera sin girar hacia atrás'],
  curl_femoral_toalla: ['vista lateral', 'boca arriba en piso liso en puente de glúteo, talones sobre una toalla, rodillas flexionadas', 'piernas estiradas deslizando la toalla, cadera todavía elevada', 'cadera sin caer'],
  pantorrilla_escalon: ['vista lateral', 'sobre una pierna con la punta del pie en el borde de un escalón, talón abajo, mancuerna en la mano del mismo lado, otra mano en la pared', 'de puntas lo más alto posible', 'rodilla estirada sin bloquear'],
};

export const HOME_IDS = new Set(['flexiones', 'remo_mancuerna_casa', 'press_hombro_casa', 'pull_apart_liga', 'remo_liga', 'triceps_disco', 'curl_mancuerna_casa', 'plancha', 'goblet_casa', 'bulgara_casa', 'rumano_una_pierna', 'hip_thrust_discos', 'abduccion_liga_casa', 'curl_femoral_toalla', 'pantorrilla_escalon']);

export function promptFor(id, name) {
  const p = PICS[id];
  if (!p) return null;
  const [view, start, end, key] = p;
  return [
    `Ejercicio: ${name}.`,
    ...BASE,
    HOME_IDS.has(id) ? HOME : GYM,
    `Cámara: ${view}.`,
    `Panel 1 (posición inicial): ${start}.`,
    `Panel 2 (posición final): ${end}.`,
    `Debe verse claramente: ${key}.`,
  ].join('\n');
}

// Carpeta del repo con las imágenes de referencia: img/ejercicios/<id>.jpg|.png|.webp
export const REF_EXTS = ['jpg', 'png', 'webp'];
export const refSrc = (id, i = 0) => `./img/ejercicios/${id}.${REF_EXTS[i]}`;
