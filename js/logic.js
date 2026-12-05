// Lógica pura del plan (sin DOM ni red) — se puede probar con node.
import { PLAN_START, TOTAL_WEEKS, CYCLES, WEEK_TYPES, EXERCISES, SESSIONS, SESSION_LABELS } from './plan.js';

const DAY_MS = 86400000;

export function isoToUTC(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function utcToISO(ms) {
  const d = new Date(ms);
  return d.toISOString().slice(0, 10);
}

export function todayISO(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso, n) {
  return utcToISO(isoToUTC(iso) + n * DAY_MS);
}

// 0 = domingo ... 6 = sábado
export function weekday(iso) {
  return new Date(isoToUTC(iso)).getUTCDay();
}

export function weekStartISO(iso) {
  const wd = weekday(iso);
  const back = wd === 0 ? 6 : wd - 1; // lunes como inicio
  return addDays(iso, -back);
}

export function planPosition(iso) {
  const diffDays = Math.floor((isoToUTC(iso) - isoToUTC(PLAN_START)) / DAY_MS);
  const weekIndex = Math.floor(diffDays / 7);
  const started = diffDays >= 0;
  const finished = weekIndex >= TOTAL_WEEKS;
  const wi = Math.min(Math.max(weekIndex, 0), TOTAL_WEEKS - 1);
  const cycle = Math.floor(wi / 5) + 1;
  const weekInCycle = (wi % 5) + 1;
  return {
    weekIndex, started, finished, cycle, weekInCycle,
    cycleInfo: CYCLES[cycle - 1],
    weekType: WEEK_TYPES[weekInCycle],
    weekStart: weekStartISO(iso),
  };
}

export function cycleCalendar() {
  return CYCLES.map((c, i) => {
    const base = addDays(PLAN_START, i * 35);
    return {
      ...c,
      build: [base, addDays(base, 20)],
      peak: [addDays(base, 21), addDays(base, 27)],
      deload: [addDays(base, 28), addDays(base, 34)],
    };
  });
}

// Prescripción de una sesión para un punto del plan
export function prescription(sessionKey, pos) {
  const s = SESSIONS[sessionKey];
  if (!s) return null;
  const wt = pos.weekType;
  const items = s.items.map((it) => {
    const ex = EXERCISES[it.ex];
    let sets = it.sets;
    let repMin = it.repMin;
    let repMax = it.repMax;
    if (it.plyo && pos.cycle >= 2) sets = 4;
    if (ex.c2plus && pos.cycle >= 2) sets += 1;
    if (ex.main && pos.weekInCycle === 3) sets += 1;
    if (ex.main && pos.cycle === 3 && ex.kind === 'reps' && !ex.bodyweight) {
      repMin = Math.max(3, repMin - 1);
      repMax = Math.max(repMin, repMax - 1);
    }
    if (pos.weekInCycle === 5) sets = Math.ceil(sets / 2);
    let rir = wt.rir;
    if (it.minRir != null) rir = Math.max(rir, it.minRir);
    if (!ex.main && rir < 2 && pos.weekInCycle !== 5) rir = 2;
    let rirText = `RIR ${rir}`;
    if (ex.main && pos.weekInCycle === 3) rirText = 'RIR 1–2';
    if (ex.main && pos.weekInCycle === 4) rirText = 'Serie de prueba: RIR 1';
    return { ...it, sets, repMin, repMax, rir, rirText, exercise: ex };
  });
  return { key: sessionKey, ...s, items };
}

// Qué toca según el día y la pichanga con el suegro ('none' | 'wed' | 'fri')
export function suggestedForDay(iso, suegroDay = 'none') {
  const wd = weekday(iso);
  const map = {
    1: { none: ['piernasA'], wed: ['piernasA'], fri: ['piernasA'] },
    2: { none: ['casa'], wed: ['casa'], fri: ['casa'] },
    3: { none: ['torsoA'], wed: ['torsoA', 'pichanga'], fri: ['piernasB'] },
    4: { none: ['piernasB'], wed: ['casa'], fri: ['torsoA'] },
    5: { none: ['casa'], wed: ['piernasB'], fri: ['pichanga'] },
    6: { none: ['torsoB'], wed: ['torsoB'], fri: ['torsoB'] },
    0: { none: ['pichanga'], wed: ['pichanga'], fri: ['pichanga'] },
  };
  return map[wd][suegroDay] || map[wd].none;
}

// Sugerencia flexible: mira lo hecho en la semana y lo de ayer/hoy.
// sessions: [{session_date, session_type}] · sports: [{log_date, sport}]
export const WEEK_ORDER = ['piernasA', 'torsoA', 'torsoB', 'piernasB'];

export function suggestToday(iso, sessions = [], sports = [], dayOffs = []) {
  const wd = weekday(iso);
  const ws = weekStartISO(iso);
  const yest = addDays(iso, -1);
  const done = new Set(sessions.filter((s) => s.session_date >= ws && s.session_date <= iso).map((s) => s.session_type));
  const doneToday = sessions.find((s) => s.session_date === iso);
  const offToday = dayOffs.find((d) => d.day === iso);
  const missing = WEEK_ORDER.filter((k) => !done.has(k));
  const legsYesterday = sessions.some((s) => s.session_date === yest && String(s.session_type).startsWith('piernas'));
  // La pichanga familiar del domingo es de mañana: el lunes en la noche ya hay ~34 h de descanso.
  const lateGameYesterday = sports.some((p) => p.log_date === yest && !/familiar|básquet \(solo|movilidad/i.test(p.sport));
  const gameToday = sports.some((p) => p.log_date === iso && !/básquet \(solo|movilidad/i.test(p.sport));
  const tomorrowSunday = wd === 6;

  if (doneToday) return { keys: [], reason: `Hoy ya hiciste ${SESSION_LABELS[doneToday.session_type] || doneToday.session_type}. ¡Bien!`, missing };
  if (offToday) return { keys: [], reason: `Hoy no vas al gym (${offToday.reason}). La semana se reacomoda sola.`, missing };
  if (wd === 0) return { keys: ['pichanga'], reason: 'Domingo de pichanga familiar.', missing };

  const legsBlocked = legsYesterday || lateGameYesterday || gameToday || tomorrowSunday;
  const why = legsYesterday ? 'ayer hiciste piernas' : lateGameYesterday ? 'ayer jugaste' : gameToday ? 'hoy ya jugaste' : tomorrowSunday ? 'mañana es la pichanga familiar' : '';
  let options = missing.filter((k) => !(k.startsWith('piernas') && legsBlocked));
  // Alternar: si la última sesión fue de torso, preferir piernas y al revés.
  const lastGym = [...sessions].filter((s) => s.session_date < iso).sort((a, b) => (a.session_date < b.session_date ? 1 : -1))[0];
  if (lastGym && options.length > 1) {
    const lastLegs = String(lastGym.session_type).startsWith('piernas');
    const alt = options.filter((k) => k.startsWith('piernas') !== lastLegs);
    if (alt.length) options = [...alt, ...options.filter((k) => !alt.includes(k))];
  }
  const tuesday = wd === 2 ? ' Si hoy vas a la reunión, descansa: no pasa nada.' : '';
  const saturday = wd === 6 ? ' En la mañana también puedes ir a tirar al aro.' : '';
  if (options.length) {
    const skipped = missing.length !== options.length && legsBlocked;
    return { keys: [options[0]], reason: (skipped ? `Toca torso porque ${why}.` : `Te falta${missing.length > 1 ? 'n' : ''} ${missing.length} sesión(es) esta semana.`) + tuesday + saturday, missing };
  }
  if (missing.length) return { keys: ['casa'], reason: `Solo te falta piernas, pero ${why}: mejor descanso o rutina en casa.${saturday}`, missing };
  return { keys: ['casa'], reason: `Ya completaste las 4 sesiones de la semana. Descanso o rutina en casa.${saturday}`, missing };
}

export function roundTo(x, step) {
  if (!step) return x;
  return Math.round(x / step) * step;
}

// Sugerencia de progresión a partir de las series de la última vez
export function progression(item, lastSets, rirTarget) {
  const ex = item.exercise || EXERCISES[item.ex];
  const work = (lastSets || []).filter((s) => !s.is_warmup);
  if (!work.length) {
    const start = item.start;
    return {
      action: 'none',
      nextLoad: start,
      text: start == null ? 'Primera vez: elige una carga que te deje con el RIR objetivo.' : 'Primera vez: arranca con la carga del plan.',
    };
  }
  const lastLoad = Number(work[0].load ?? 0);

  if (ex.kind === 'time') {
    const best = Math.max(...work.map((s) => s.seconds || 0));
    return { action: 'up', nextLoad: lastLoad, text: `La última vez: ${best} s. Intenta sumar ${ex.inc} s.` };
  }
  if (ex.kind === 'jump') {
    const best = Math.max(...work.map((s) => s.height_cm || 0));
    return { action: 'same', nextLoad: lastLoad, text: best ? `Mejor salto anterior: ${best} cm. Cada salto al máximo.` : 'Cada salto al máximo, con descanso completo.' };
  }
  if (ex.kind === 'carry') {
    const allTop = work.every((s) => (s.distance_m || 0) >= item.repMax);
    if (allTop) {
      const next = roundTo(lastLoad + ex.inc, ex.inc);
      return { action: 'up', nextLoad: next, text: `Completaste ${item.repMax} m: sube a ${next} ${ex.unit}.` };
    }
    return { action: 'same', nextLoad: lastLoad, text: `Misma carga; busca llegar a ${item.repMax} m.` };
  }

  const reps = work.map((s) => Number(s.reps ?? 0));
  const rirs = work.map((s) => (s.rir == null || s.rir === '' ? null : Number(s.rir)));
  const target = rirTarget ?? 2;
  const allTop = reps.every((r) => r >= item.repMax);
  const rirOk = rirs.every((r) => r != null && r >= target);
  const anyBelow = reps.some((r) => r < item.repMin);

  if (ex.bodyweight) {
    if (ex.unit === 'reps') {
      return allTop
        ? { action: 'up', nextLoad: 0, text: 'Llegaste al tope: baja más lento (5 s) o suma 1 rep.' }
        : { action: 'same', nextLoad: 0, text: 'Busca 1 rep más o una bajada más lenta.' };
    }
    if (allTop && rirOk) {
      const next = roundTo(lastLoad + ex.inc, ex.inc);
      return { action: 'up', nextLoad: next, text: `Hiciste ${item.repMax}+ en todas: agrega lastre (${next} kg) y vuelve a 4–5 reps.` };
    }
    if (anyBelow) return { action: 'same', nextLoad: lastLoad, text: 'Mantén y busca completar el mínimo en todas las series.' };
    return { action: 'same', nextLoad: lastLoad, text: 'Misma carga; busca +1 rep en alguna serie.' };
  }

  if (anyBelow) {
    const next = roundTo(lastLoad * 0.92, ex.inc);
    return { action: 'down', nextLoad: next, text: `No llegaste a ${item.repMin} reps en alguna serie: baja a ${next} ${ex.unit} (−5–10 %).` };
  }
  if (allTop && rirOk) {
    const next = roundTo(lastLoad + ex.inc, ex.inc);
    return { action: 'up', nextLoad: next, text: `Tope del rango con RIR ${target}+ en todas: sube a ${next} ${ex.unit}.` };
  }
  if (allTop && !rirOk) {
    return { action: 'same', nextLoad: lastLoad, text: `Llegaste al tope pero con menos de RIR ${target}: repite ${lastLoad} ${ex.unit} hasta que salga más cómodo.` };
  }
  return { action: 'same', nextLoad: lastLoad, text: `Misma carga (${lastLoad} ${ex.unit}); busca 1 rep más.` };
}

export function formatClock(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatSet(s, ex) {
  const parts = [];
  if (ex.kind === 'time') parts.push(`${s.seconds ?? '?'} s`);
  else if (ex.kind === 'jump') parts.push(`${s.height_cm ? s.height_cm + ' cm' : ''}${s.reps ? ' ×' + s.reps : ''}`.trim());
  else if (ex.kind === 'carry') parts.push(`${s.load ?? '?'} ${ex.unit} × ${s.distance_m ?? '?'} m`);
  else parts.push(`${s.load ?? 0}${ex.unit === 'reps' ? '' : ' ' + ex.unit} × ${s.reps ?? '?'}`);
  if (s.rir != null && s.rir !== '') parts.push(`RIR ${s.rir}`);
  if (s.rest_seconds) parts.push(`d ${formatClock(s.rest_seconds)}`);
  if (s.pain) parts.push(`dolor ${s.pain}/10`);
  if (s.is_warmup) parts.push('(calent.)');
  return parts.join(' · ');
}

// Resumen de texto para pegarle a Claude
export function summaryText({ sessions, sets, sports, metrics, meals = [], from, to }) {
  const lines = [`Resumen ${from} → ${to}`];
  for (const s of sessions) {
    const pos = planPosition(s.session_date);
    const dur = s.started_at && s.ended_at ? Math.round((new Date(s.ended_at) - new Date(s.started_at)) / 60000) : null;
    lines.push(`\n${s.session_date} · ${SESSIONS[s.session_type]?.name || s.session_type} · ciclo ${pos.cycle} sem ${pos.weekInCycle}${dur ? ` · ${dur} min` : ''}${s.warmup_seconds != null ? ` · calentamiento ${formatClock(s.warmup_seconds)}` : ''}${s.rpe ? ` · RPE ${s.rpe}` : ''}`);
    const mine = sets.filter((x) => x.session_id === s.id).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
    const byEx = {};
    for (const x of mine) (byEx[x.exercise_id] ||= []).push(x);
    for (const [exId, arr] of Object.entries(byEx)) {
      const ex = EXERCISES[exId] || { name: exId, unit: '', kind: 'reps' };
      lines.push(`- ${ex.name}: ${arr.map((x) => formatSet(x, ex)).join(' | ')}`);
    }
    if (s.notes) lines.push(`  Notas: ${s.notes}`);
  }
  for (const p of sports) {
    lines.push(`\n${p.log_date} · ${p.sport}${p.minutes_active ? ` · ${p.minutes_active} min activos` : ''}${p.rpe ? ` · RPE ${p.rpe}` : ''}${p.knees != null ? ` · rodillas ${p.knees}/10` : ''}${p.back != null ? ` · espalda ${p.back}/10` : ''}${p.notes ? ` · ${p.notes}` : ''}`);
  }
  if (meals.length) lines.push('\nComidas:');
  for (const m of meals) {
    lines.push(`- ${m.meal_date} · ${m.meal_type}: ${m.description || '(foto)'}${m.notes ? ` · ${m.notes}` : ''}`);
  }
  for (const m of metrics) {
    lines.push(`\n${m.measured_at.slice(0, 10)} · peso ${m.weight_kg ?? '-'} kg${m.waist_cm ? ` · cintura ${m.waist_cm} cm` : ''}${m.notes ? ` · ${m.notes}` : ''}`);
  }
  return lines.join('\n');
}
