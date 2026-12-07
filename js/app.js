import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import {
  EXERCISES, SESSIONS, ALTERNATIVES, warmupFor, HOME_FOR, MOBILITY, OFFICE_BREAKS, PREGAME_WARMUP, SESSION_LABELS, CYCLES, WEEK_TYPES,
} from './plan.js';
import {
  todayISO, addDays, planPosition, prescription, suggestToday, progression, formatClock,
  formatSet, summaryText, cycleCalendar, weekday,
} from './logic.js';
import { promptFor, refSrc, REF_EXTS } from './pics.js';

// ---------------------------------------------------------------- utilidades
const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
  const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
}));
const num = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v));
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
const prettyDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${DAYS[weekday(iso)]} ${d} ${MONTHS[m - 1]}`; };
const shortDate = (iso) => { const [, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]}`; };

const EX_SESSION = {};
for (const [k, s] of Object.entries(SESSIONS)) for (const it of s.items) EX_SESSION[it.ex] = k;

function toast(msg, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

const configured = !SUPABASE_URL.startsWith('PEGA') && !SUPABASE_ANON_KEY.startsWith('PEGA');
const sb = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// ---------------------------------------------------------------- estado
const state = {
  user: null,
  tab: 'hoy',
  today: todayISO(),
  active: JSON.parse(localStorage.getItem('activeSession') || 'null'),
  lastByEx: {},      // exercise_id -> { sets, date }
  notes: {},         // exercise_id -> note
  media: {},         // exercise_id -> [{id, path, mime, caption, url}]
  openEx: null,      // ejercicio abierto en la sesión
  exDetail: null,    // ejercicio abierto en la pestaña Ejercicios
  recentSessions: [],
  recentSports: [],
  weekSessions: [],
  weekSports: [],
};

function saveActive() {
  if (state.active) localStorage.setItem('activeSession', JSON.stringify(state.active));
  else localStorage.removeItem('activeSession');
}

// ---------------------------------------------------------------- datos con cola sin conexión
const OUTBOX_KEY = 'outbox';
const getOutbox = () => JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
const setOutbox = (o) => localStorage.setItem(OUTBOX_KEY, JSON.stringify(o));

const CONFLICT = { exercise_notes: 'user_id,exercise_id', week_settings: 'user_id,week_start' };

async function rawUpsert(table, row) {
  const { error } = await sb.from(table).upsert(row, CONFLICT[table] ? { onConflict: CONFLICT[table] } : undefined);
  if (error) throw error;
}

function isNetworkError(e) {
  return !navigator.onLine || e instanceof TypeError || /fetch|network|Failed to fetch|Load failed/i.test(String(e?.message || e));
}

async function save(table, row) {
  row = { user_id: state.user.id, ...row };
  if (getOutbox().length) { // mantener el orden
    setOutbox([...getOutbox(), { op: 'upsert', table, row }]);
    flushOutbox();
    return;
  }
  try {
    await rawUpsert(table, row);
  } catch (e) {
    if (isNetworkError(e)) {
      setOutbox([...getOutbox(), { op: 'upsert', table, row }]);
      toast('Sin conexión: guardado en el celular, se sube solo después.');
    } else {
      toast('Error al guardar: ' + (e.message || e));
      throw e;
    }
  }
}

async function remove(table, id) {
  try {
    const { error } = await sb.from(table).delete().eq('id', id);
    if (error) throw error;
  } catch (e) {
    if (isNetworkError(e)) setOutbox([...getOutbox(), { op: 'delete', table, id }]);
    else toast('Error al borrar: ' + (e.message || e));
  }
}

let flushing = false;
async function flushOutbox() {
  if (flushing || !navigator.onLine || !state.user) return;
  flushing = true;
  try {
    let box = getOutbox();
    while (box.length) {
      const item = box[0];
      if (item.op === 'upsert') await rawUpsert(item.table, item.row);
      else if (item.op === 'delete') { const { error } = await sb.from(item.table).delete().eq('id', item.id); if (error) throw error; }
      box = box.slice(1);
      setOutbox(box);
    }
  } catch (e) {
    console.warn('outbox', e);
  } finally {
    flushing = false;
    updatePending();
  }
}
window.addEventListener('online', flushOutbox);

function updatePending() {
  const el = document.getElementById('pending');
  if (!el) return;
  const n = getOutbox().length;
  el.textContent = n ? `${n} cambio(s) por subir` : '';
}

// ---------------------------------------------------------------- carga de datos
async function loadWeek() {
  const ws = planPosition(state.today).weekStart;
  const from = addDays(ws, -1);
  const [s, p, c, d] = await Promise.all([
    sb.from('sessions').select('id,session_date,session_type,ended_at,sets(count)').gte('session_date', from).lte('session_date', addDays(ws, 6)).order('session_date'),
    sb.from('sport_logs').select('id,log_date,sport,rpe,minutes_active').gte('log_date', from).lte('log_date', addDays(ws, 6)).order('log_date'),
    sb.from('coach_notes').select('*').order('note_date', { ascending: false }).order('created_at', { ascending: false }).limit(1),
    sb.from('day_status').select('*').gte('day', from).order('day'),
  ]);
  state.dayOffs = d.data || [];
  state.coachNote = c.data?.[0] || null;
  // Una sesión abierta solo para mirar (sin series y sin terminar) no cuenta como hecha.
  state.recentSessions = (s.data || []).filter((x) => x.ended_at || (x.sets?.[0]?.count ?? 0) > 0);
  state.recentSports = p.data || [];
  state.weekSessions = state.recentSessions.filter((x) => x.session_date >= ws);
  state.weekSports = state.recentSports.filter((x) => x.log_date >= ws);
}

async function loadLastSets(exIds, excludeSessionId) {
  if (!exIds.length) return;
  let q = sb.from('sets').select('*').in('exercise_id', exIds).order('created_at', { ascending: false }).limit(400);
  if (excludeSessionId) q = q.neq('session_id', excludeSessionId);
  const { data, error } = await q;
  if (error) return;
  for (const id of exIds) {
    const rows = data.filter((r) => r.exercise_id === id);
    if (!rows.length) { state.lastByEx[id] = null; continue; }
    const sid = rows[0].session_id;
    const sets = rows.filter((r) => r.session_id === sid).sort((a, b) => a.set_number - b.set_number);
    state.lastByEx[id] = { sets, date: todayISO(new Date(rows[0].created_at)) };
  }
}

async function loadNotesAndMedia() {
  const [n, m] = await Promise.all([
    sb.from('exercise_notes').select('*'),
    sb.from('exercise_media').select('*').order('created_at'),
  ]);
  state.notes = {};
  for (const r of n.data || []) state.notes[r.exercise_id] = r.note;
  state.media = {};
  for (const r of m.data || []) (state.media[r.exercise_id] ||= []).push(r);
}

const urlCache = {};
async function mediaUrl(path) {
  if (urlCache[path] && urlCache[path].exp > Date.now()) return urlCache[path].url;
  const { data } = await sb.storage.from('media').createSignedUrl(path, 3600);
  if (data?.signedUrl) urlCache[path] = { url: data.signedUrl, exp: Date.now() + 3500000 };
  return data?.signedUrl;
}

async function hydrateMedia(root = document) {
  const els = root.querySelectorAll('[data-media-path]');
  for (const el of els) {
    const url = await mediaUrl(el.dataset.mediaPath);
    if (url) el.src = url;
  }
}

// ---------------------------------------------------------------- render principal
function render() {
  if (!configured) { $app.innerHTML = setupView(); return; }
  if (!state.user) { $app.innerHTML = loginView(); return; }
  const views = { hoy: hoyView, sesion: sesionView, ejercicios: ejerciciosView, registro: registroView, historial: historialView, plan: planView };
  $app.innerHTML = `
    <main class="view">${(views[state.tab] || hoyView)()}</main>
    ${navView()}
    <div id="pending" class="pending"></div>`;
  updatePending();
  hydrateMedia();
  if (state.tab === 'historial') loadHistorial();
  if (state.tab === 'registro') loadMealsToday();
  tickRest();
  keepAwake(!!state.active);
}

function navView() {
  const tabs = [['hoy', 'Hoy'], ['sesion', state.active ? 'Sesión ●' : 'Sesión'], ['ejercicios', 'Ejercicios'], ['registro', 'Registro'], ['historial', 'Historial']];
  return `<nav class="nav">${tabs.map(([k, l]) => `<button data-action="tab" data-tab="${k}" class="${state.tab === k ? 'on' : ''}">${l}</button>`).join('')}</nav>`;
}

function setupView() {
  return `<main class="view"><h1>Falta configurar</h1>
  <p>Abre <code>js/config.js</code> y pega el <b>Project URL</b> y la <b>anon key</b> de tu proyecto de Supabase (Project Settings → API).</p></main>`;
}

function loginView() {
  return `<main class="view login">
    <h1>Plan de entrenamiento</h1>
    <p class="muted">Gerardo · atleta recreativo</p>
    <form data-form="login" class="card">
      <label>Correo<input name="email" type="email" autocomplete="email" required></label>
      <label>Contraseña<input name="password" type="password" autocomplete="current-password" minlength="6" required></label>
      <button class="primary" type="submit" name="mode" value="in">Entrar</button>
      <button type="submit" name="mode" value="up">Crear mi cuenta</button>
      <p class="muted small">La primera vez usa "Crear mi cuenta". Si Supabase te pide confirmar el correo, abre el enlace que te llega y luego entra.</p>
    </form></main>`;
}

// ---------------------------------------------------------------- Hoy
function coachCard() {
  const n = state.coachNote;
  if (!n) return '';
  const old = n.note_date < addDays(state.today, -2);
  const body = esc(n.body).replace(/\n/g, '<br>');
  return `<details class="card coach" ${old ? '' : 'open'}><summary><b>Nota del coach</b> <span class="muted small">· ${shortDate(n.note_date)}</span>${n.title ? ` — ${esc(n.title)}` : ''}</summary><div class="coach-body">${body}</div></details>`;
}

function hoyView() {
  const pos = planPosition(state.today);
  const sugInfo = suggestToday(state.today, state.recentSessions, state.recentSports, state.dayOffs || []);
  const offToday = (state.dayOffs || []).find((x) => x.day === state.today);
  const sug = sugInfo.keys;
  const done = new Set(state.weekSessions.map((s) => s.session_type));
  let header;
  if (!pos.started) header = `<p>El plan empieza el lunes 30 de noviembre.</p>`;
  else if (pos.finished) header = `<p><b>Terminaste las 15 semanas.</b> Pídele a Claude el siguiente bloque.</p>`;
  else header = `
    <div class="pill-row"><span class="pill">Ciclo ${pos.cycle} · ${esc(pos.cycleInfo.name)}</span><span class="pill">Semana ${pos.weekInCycle} · ${esc(pos.weekType.name)}</span></div>
    <p class="big">${esc(pos.weekType.rirText)}</p>
    <p class="muted">${esc(pos.weekType.note)}</p>`;

  const sugCards = sug.map((k) => {
    if (SESSIONS[k] && !SESSIONS[k].home) {
      return `<div class="card hl"><h3>Hoy toca: ${SESSIONS[k].name} <small>${SESSIONS[k].subtitle}</small></h3>
        ${done.has(k) ? '<p class="ok">Ya la hiciste esta semana.</p>' : ''}
        <button class="primary" data-action="start" data-type="${k}">${state.active ? 'Continuar sesión en curso' : 'Empezar ' + SESSIONS[k].name}</button></div>`;
    }
    if (k === 'casa') {
      return `<div class="card hl"><h3>Hoy: descanso del gym</h3><p class="muted">Haz la movilidad de abajo (12 min) en la mañana o en la noche. Nada más.</p></div>`;
    }
    if (k === 'pichanga') {
      return `<div class="card hl"><h3>Hoy: pichanga</h3><p class="muted">Calentamiento de 10 min antes de jugar:</p>
        <ol>${PREGAME_WARMUP.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        </div>`;
    }
    return '';
  }).join('');

  const weekDone = [
    ...state.weekSessions.map((s) => `<li>${shortDate(s.session_date)} · ${SESSION_LABELS[s.session_type] || esc(s.session_type)}${s.ended_at ? '' : ' (sin terminar)'}</li>`),
    ...state.weekSports.map((p) => `<li>${shortDate(p.log_date)} · ${esc(p.sport)}${p.rpe ? ' · RPE ' + p.rpe : ''}</li>`),
  ];

  return `
    <header class="top"><h1 class="date">${prettyDate(state.today)}</h1>${header}</header>
    ${state.active ? `<div class="card warn"><b>Tienes una sesión en curso:</b> ${SESSION_LABELS[state.active.type]} <button class="primary" data-action="tab" data-tab="sesion">Seguir</button></div>` : ''}
    ${coachCard()}
    <p class="reason">${esc(sugInfo.reason)}</p>
    ${dayHint(sug, offToday)}
    ${sugCards}
    ${offToday ? homeSubCard() : ''}
    ${mobilityCard(sug, offToday)}
    ${!offToday && !state.weekSessions.some((x) => x.session_date === state.today) ? `<details class="card"><summary>¿Hoy no vas al gym?</summary>
      <div class="menu">${['Reunión', 'Trabajo hasta tarde', 'Cansado', 'Enfermo o con dolor', 'No traje ropa', 'Otro plan'].map((r) => `<button data-action="day-off" data-reason="${r}">${r}</button>`).join('')}</div>
      <p class="muted small">Si estás en casa y tienes 30 min, después de marcarlo te propongo el sustituto en casa.</p></details>` : ''}
    ${offToday ? `<p class="note">Hoy: sin gym (${esc(offToday.reason)}). <button class="link" data-action="day-off-undo" data-id="${offToday.id}">Deshacer</button></p>` : ''}
    <button class="photo-cta" data-action="tab" data-tab="registro">📷 Foto de lo que comiste</button>
    ${sportForm('¿Jugaste pichanga o algún deporte?')}
    <div class="card"><h3>Empezar otra sesión</h3>
      <div class="grid2">${Object.entries(SESSIONS).filter(([, s]) => !s.home).map(([k, s]) => `<button data-action="start" data-type="${k}" class="${done.has(k) ? 'done' : ''}">${s.name}${done.has(k) ? ' ✓' : ''}</button>`).join('')}</div>
      <div class="grid2">${Object.entries(SESSIONS).filter(([, s]) => s.home).map(([k, s]) => `<button data-action="start" data-type="${k}" class="${done.has(k) ? 'done' : ''}">🏠 ${s.name}${done.has(k) ? ' ✓' : ''}</button>`).join('')}</div>
      <p class="muted small">Si sabes que mañana juegas, mejor torso hoy.</p>
    </div>
    <div class="card"><h3>Esta semana</h3>${weekDone.length ? `<ul>${weekDone.join('')}</ul>` : '<p class="muted">Aún nada registrado.</p>'}</div>
    <button class="link" data-action="tab" data-tab="plan">Ver el plan completo →</button>`;
}

// Sustituto en casa cuando no va al gym: el que tocaba hoy, en versión casa.
function homeSubCard() {
  if (state.weekSessions.some((x) => x.session_date === state.today)) return '';
  const base = suggestToday(state.today, state.recentSessions, state.recentSports, []).keys.find((k) => HOME_FOR[k]);
  const k = base ? HOME_FOR[base] : null;
  if (!k) return '';
  const s = SESSIONS[k];
  return `<div class="card"><h3>🏠 ¿Estás en casa y tienes 30 min?</h3>
    <p class="muted small">En vez de ${SESSIONS[base].name}: ${s.name} con el mat, tu mancuerna, los discos y las ligas. Opcional; si estás cansado o con dolor, mejor descansa.</p>
    <button class="primary" data-action="start" data-type="${k}">Empezar ${s.name}</button></div>`;
}

// Parte del día (hora del celular): cambia lo que la app te recuerda.
function dayPart() {
  const h = new Date().getHours();
  return h < 12 ? 'manana' : h < 18 ? 'tarde' : h < 22 ? 'noche' : 'tarde-noche';
}
function gymInfo(sug, offToday) {
  const doneToday = state.weekSessions.find((x) => x.session_date === state.today);
  return {
    gymDone: !!doneToday && !SESSIONS[doneToday.session_type]?.home,
    homeDone: !!doneToday && !!SESSIONS[doneToday.session_type]?.home,
    gymPlanned: !offToday && sug.some((k) => SESSIONS[k] && !SESSIONS[k].home),
  };
}
function dayHint(sug, offToday) {
  const part = dayPart();
  const { gymDone, homeDone, gymPlanned } = gymInfo(sug, offToday);
  const wd = weekday(state.today);
  const workday = wd >= 1 && wd <= 5;
  let t = '';
  if (gymDone || homeDone) t = part === 'tarde-noche' ? '🌙 Buen trabajo hoy. A cenar con proteína y a dormir: 7 h te ayudan a recuperarte.' : '💪 Hoy ya entrenaste. Anota tus comidas y descansa.';
  else if (part === 'manana') t = gymPlanned ? `☀️ Buenos días. ${workday ? 'Hoy en la noche: gym (no olvides la ropa)' : 'Hoy toca gym cuando puedas'}. Si quieres, 5 min de movilidad ahora.` : '☀️ Buenos días. Hoy no hay gym: buen momento para los 12 min de movilidad.';
  else if (part === 'tarde') t = workday ? `🪑 En la oficina: párate cada 45-60 min.${gymPlanned ? ' En la noche toca gym.' : ''}` : (gymPlanned ? '🏀 Tarde libre: buen momento para entrenar.' : '🧘 Si aún no hiciste la movilidad, hazla cuando puedas.');
  else if (part === 'noche') t = gymPlanned ? '🏋️ Hora del gym. Empieza por el calentamiento.' : offToday ? '🏠 ¿Estás en casa con 30 min? Abajo tienes el sustituto en casa; si no, 12 min de movilidad y a descansar.' : '🧘 Noche tranquila: 12 min de movilidad antes de dormir.';
  else t = '🌙 Ya es tarde: nada intenso. Si quieres, movilidad suave y a dormir.';
  return `<p class="dayhint">${t}</p>`;
}

// Movilidad y postura: completa en días sin gym; versión corta (opcional) en días de gym.
function mobilityCard(sug, offToday) {
  const mobDone = (state.weekSports || []).some((p) => p.log_date === state.today && /movilidad/i.test(p.sport));
  const { gymDone, gymPlanned } = gymInfo(sug, offToday);
  const part = dayPart();
  let mode = 'full', title = '🧘 Movilidad y postura · 12 min', hint = 'Hoy no hay gym: hazla en la mañana o en la noche, como prefieras.';
  if (gymDone) { mode = 'none'; title = '🧘 Movilidad'; hint = 'Hoy ya entrenaste: el calentamiento cubrió la movilidad. Solo las pausas en la oficina.'; }
  else if (gymPlanned && part === 'manana') { mode = 'short'; title = '🧘 Movilidad corta · 5 min (opcional)'; hint = 'Hoy vas al gym en la noche: si quieres, solo esto ahora. El calentamiento hace el resto.'; }
  else if (gymPlanned) { mode = 'none'; title = '🧘 Movilidad'; hint = 'Hoy vas al gym: el calentamiento cubre la movilidad. Solo las pausas en la oficina.'; }
  else if (part === 'manana') hint = 'Hoy no hay gym: hazla ahora en la mañana o en la noche, como prefieras.';
  else if (part === 'tarde') hint = 'Hoy no hay gym: hazla al llegar a casa o antes de dormir.';
  else hint = 'Hoy no hay gym: buen momento, antes de dormir.';
  const open = mode !== 'none' && !mobDone && (mode === 'full' ? part !== 'tarde' : part === 'manana');
  const list = mode === 'none' ? [] : MOBILITY.map((m, i) => ({ ...m, i })).filter((m) => mode === 'full' || m.short);
  const items = list.map((m) => `<li><label><input type="checkbox" data-check="mob-${state.today}-${m.i}" ${localStorage.getItem(`mob-${state.today}-${m.i}`) ? 'checked' : ''}> <span><b>${esc(m.t)}</b> <span class="muted small">${esc(m.d)}</span></span></label></li>`).join('');
  return `<details class="card" ${open ? 'open' : ''}><summary><b>${title}</b>${mobDone ? ' <span class="ok">✓ hecha</span>' : ''}</summary>
    <p class="muted small">${hint}</p>
    ${items ? `<ul class="checks">${items}</ul>` : ''}
    ${items && !mobDone ? `<button class="primary" data-action="mob-done" data-min="${mode === 'full' ? 12 : 5}">✓ Hice la movilidad</button>` : ''}
    <p class="lbl">En la oficina</p><ul class="small">${OFFICE_BREAKS.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
}

// ---------------------------------------------------------------- Sesión
function currentPrescription() {
  if (!state.active) return null;
  const pr = prescription(state.active.type, planPosition(state.active.date));
  const swaps = state.active.swaps || {};
  const skipped = state.active.skipped || {};
  pr.items = pr.items.map((it) => {
    const orig = it.ex;
    const alt = swaps[orig];
    const base = alt ? { ...it, ex: alt, exercise: EXERCISES[alt], start: null, swappedFrom: orig } : it;
    return { ...base, orig, skipped: skipped[orig] || null };
  });
  return pr;
}

const SKIP_REASONS = ['Máquina ocupada', 'No hay espacio', 'Estoy solo', 'Molestia o dolor', 'Sin tiempo'];

function sesionView() {
  if (!state.active) {
    return `<h1>Sesión</h1><p class="muted">No hay sesión en curso.</p>
      <div class="grid2">${Object.entries(SESSIONS).map(([k, s]) => `<button data-action="start" data-type="${k}">${s.name}</button>`).join('')}</div>`;
  }
  const pr = currentPrescription();
  const pos = planPosition(state.active.date);
  const items = pr.items.map((it, idx) => exerciseCard(it, idx)).join('');
  return `
    <header class="top"><h1>${pr.name} <small>${pr.subtitle}</small></h1>
      <p class="muted">${prettyDate(state.active.date)} · ciclo ${pos.cycle}, semana ${pos.weekInCycle} (${pos.weekType.name})</p>
      <p class="clock">⏱ En el gym: <b id="session-clock">0:00</b> <span class="muted small">desde las ${new Date(state.active.started_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</span></p></header>
    <details class="card help" ${state.active.sets.length ? '' : 'open'}><summary><b>¿Cómo funciona el cronómetro?</b></summary>
      <ol class="steps">
        <li><b>Haces la serie.</b></li>
        <li><b>Anotas</b> reps y RIR y tocas <b>Guardar serie</b>.</li>
        <li><b>El descanso empieza solo</b>: abajo aparece la cuenta regresiva (por ejemplo 3:00 → 0:00).</li>
        <li>Al llegar a 0 <b>suena y vibra</b> y dice <b>“¡A la serie!”</b>.</li>
        <li>Justo antes de empezar la siguiente serie toca <b>▶ Voy</b>. Ahí se cierra el descanso y se anota lo que descansaste.</li>
        <li>Haz la serie, anótala y vuelve a empezar.</li>
      </ol>
      <p class="muted small">Si se te olvida tocar ▶ Voy, la app anota el tiempo entre una serie y otra menos 1 minuto (lo que dura hacer y anotar la serie). Botones −15 / +15 para ajustar la cuenta. Si quieres un descanso sin anotar serie:</p>
      <div class="presets">${[60, 90, 120, 150, 180].map((x) => `<button data-action="timer-start" data-s="${x}">${formatClock(x)}</button>`).join('')}</div>
    </details>
    ${warmupCard()}
    ${items}
    <form class="card" data-form="finish">
      <h3>Terminar sesión</h3>
      <label>Esfuerzo global de la sesión (RPE 1–10)<input name="rpe" type="number" min="1" max="10" step="0.5" inputmode="decimal"></label>
      <label>⚖️ Peso en la balanza del gym (opcional, antes de entrenar, sin zapatillas)<input name="weight_kg" type="number" step="0.1" inputmode="decimal" placeholder="Ej.: 79.4"></label>
      <label>¿Mareo, dolor u otra cosa?<textarea name="notes" rows="2" placeholder="Ej.: rodilla derecha 1/10 en extensión"></textarea></label>
      <button class="primary" type="submit">Terminar y guardar</button>
      <button type="button" class="danger" data-action="discard">Descartar sesión</button>
    </form>
    <div id="rest" class="restbar hidden">
      <div class="rest-main"><span id="rest-label">Descanso</span><b id="rest-time">0:00</b></div>
      <div class="rest-btns"><button data-action="timer-add" data-s="-15">−15</button><button data-action="timer-add" data-s="15">+15</button><button data-action="timer-go" class="go" aria-label="Empiezo la serie">▶ Voy</button></div>
    </div>`;
}

const WARMUP_GOAL = 8 * 60; // mínimo recomendado: 5–8 min de cardio suave + movilidad
function warmupCard() {
  const a = state.active;
  const w = a.warmup || {};
  const steps = warmupFor(a.type);
  const done = w.items || [];
  const nextIdx = steps.findIndex((_, i) => !done.includes(i));
  const items = steps.map((st, i) => {
    const ok = done.includes(i);
    const btn = ok ? '<span class="ok">✓</span>'
      : st.approach ? '<span class="muted small">en la tarjeta ↓</span>'
      : `<button class="${i === nextIdx ? 'primary' : ''} wu-btn" data-action="wu-step" data-i="${i}">✓ Listo</button>`;
    return `<li class="wu-step ${ok ? 'done' : ''} ${i === nextIdx ? 'next' : ''}"><div><b>${esc(st.t)}</b><br><span class="muted small">${esc(st.d)}</span></div>${btn}</li>`;
  }).join('');
  if (w.seconds != null) {
    const ok = w.seconds >= WARMUP_GOAL;
    return `<details class="card warm ${ok ? 'ok' : 'short'}"><summary><b>Calentamiento: ${formatClock(w.seconds)}</b> ${ok ? '✅ cumplido' : `⚠️ corto (meta ${formatClock(WARMUP_GOAL)})`}</summary>
      <ul class="wu-list">${items}</ul><button class="link" data-action="wu-reset">Volver a medirlo</button></details>`;
  }
  if (w.start) {
    return `<div class="card warm running"><h3>🔥 Calentando: <b id="wu-clock">0:00</b> <small>meta ${formatClock(WARMUP_GOAL)}</small></h3>
      <ul class="wu-list">${items}</ul>
      <p class="muted small">Toca <b>✓ Listo</b> al terminar cada paso: arranca el descanso y sigue contando hasta que toques <b>▶ Voy</b>. El calentamiento se cierra solo al guardar tu primera serie de trabajo.</p>
      <button class="link" data-action="wu-stop">Terminé el calentamiento</button></div>`;
  }
  return `<div class="card warm"><h3>🔥 Calentamiento <small>meta ${formatClock(WARMUP_GOAL)} o más</small></h3>
    <ul class="wu-list">${items}</ul>
    <button class="primary" data-action="wu-start">▶ Empezar calentamiento</button>
    <button class="link" data-action="wu-skip">No calenté hoy</button></div>`;
}

function stopWarmup() {
  const w = state.active?.warmup;
  if (!w?.start || w.seconds != null) return;
  w.seconds = Math.round((Date.now() - w.start) / 1000);
  if (state.active.sets.some((x) => x.is_warmup)) {
    warmupFor(state.active.type).forEach((st, i) => { if (st.approach) w.items = [...new Set([...(w.items || []), i])]; });
  }
  saveActive();
  if (w.seconds < WARMUP_GOAL) toast(`Calentaste ${formatClock(w.seconds)}. La próxima intenta llegar a ${formatClock(WARMUP_GOAL)}.`, 4500);
  else toast(`Calentamiento cumplido: ${formatClock(w.seconds)} ✅`);
}

function setsFor(exId) {
  return (state.active?.sets || []).filter((s) => s.exercise_id === exId);
}

function exerciseCard(it, idx) {
  const ex = it.exercise;
  const mine = setsFor(it.ex);
  const work = mine.filter((s) => !s.is_warmup);
  const last = state.lastByEx[it.ex];
  const lastPos = last ? planPosition(last.date) : null;
  const lastTarget = !last ? null : EX_SESSION[it.ex]
    ? prescription(EX_SESSION[it.ex], lastPos).items.find((x) => x.ex === it.ex).rir
    : Math.max(2, lastPos.weekType.rir);
  const prog = progression(it, last?.sets, lastTarget);
  const open = state.openEx === it.ex;
  const complete = work.length >= it.sets || !!it.skipped;
  const lastLoadHere = mine.length ? mine[mine.length - 1].load : null;
  const preLoad = lastLoadHere ?? prog.nextLoad ?? '';
  const repsLabel = ex.kind === 'time' ? `${it.repMin}–${it.repMax} s` : ex.kind === 'carry' ? `${it.repMin}–${it.repMax} m` : ex.kind === 'jump' ? `${it.repMin} saltos` : `${it.repMin}${it.repMax !== it.repMin ? '–' + it.repMax : ''} reps`;

  return `
  <section class="card ex ${complete ? 'complete' : ''}">
    <button class="ex-head" data-action="toggle-ex" data-ex="${it.ex}">
      <span class="n">${idx + 1}</span>
      <span class="t">${ex.main ? '★ ' : ''}${esc(ex.name)}<small>${it.swappedFrom ? `en lugar de ${esc(EXERCISES[it.swappedFrom].name)} · ` : ''}${it.sets} × ${repsLabel} · ${it.rirText} · desc. ${formatClock(it.rest)}</small></span>
      <span class="c">${it.skipped ? 'saltado' : `${work.length}/${it.sets}${complete ? ' ✓' : ''}`}</span>
    </button>
    ${open ? `
    <div class="ex-body">
      ${toolsRow(it)}
      ${it.skipped ? `<p class="note">No lo hiciste: ${esc(it.skipped)}. <button class="link" data-action="unskip" data-orig="${it.orig}">Deshacer</button></p>` : ''}
      <p class="sug ${prog.action}">${esc(prog.text)}</p>
      ${last ? `<p class="muted small">Última vez (${shortDate(last.date)}): ${last.sets.filter((s) => !s.is_warmup).map((s) => esc(formatSet(s, ex))).join(' | ')}</p>` : ''}
      ${state.notes[it.ex] ? `<p class="note">📝 ${esc(state.notes[it.ex])}</p>` : ''}
      ${refImg(it.ex)}
      ${mediaStrip(it.ex)}
      <details><summary>Cómo se hace</summary><ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        ${promptFor(it.ex, ex.name) ? `<button class="link small" data-action="copy-prompt" data-ex="${it.ex}">✨ Copiar prompt para crear la imagen con IA</button>` : ''}</details>
      ${mine.length ? `<ol class="sets">${mine.map((s) => `<li>${esc(formatSet(s, ex))} <button class="x" data-action="del-set" data-id="${s.id}" aria-label="Borrar">✕</button></li>`).join('')}</ol>` : ''}
      ${it.skipped ? '' : setForm(it, ex, preLoad)}
    </div>` : ''}
  </section>`;
}

function toolsRow(it) {
  const orig = it.orig;
  const alts = [orig, ...(ALTERNATIVES[orig] || [])].filter((a) => a !== it.ex);
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(EXERCISES[it.ex].name + ' técnica correcta')}`;
  const menu = state.menu?.orig === orig ? state.menu.kind : null;
  return `<div class="tools">
      ${alts.length ? `<button data-action="menu" data-kind="swap" data-orig="${orig}" class="${menu === 'swap' ? 'on' : ''}">🔁 Cambiar</button>` : ''}
      <button data-action="menu" data-kind="skip" data-orig="${orig}" class="${menu === 'skip' ? 'on' : ''}">⏭ No lo hice</button>
      <label class="btn">📷 Foto<input type="file" accept="image/*,video/*" capture="environment" data-photo-ex="${it.ex}" hidden></label>
      <a class="btn" href="${video}" target="_blank" rel="noopener">▶ Video</a>
    </div>
    ${menu === 'swap' ? `<div class="menu"><p class="muted small">¿Con qué lo reemplazas hoy?</p>${alts.map((a) => `<button data-action="swap" data-orig="${orig}" data-alt="${a}">${esc(EXERCISES[a].name)}${a === orig ? ' (el original)' : ''}</button>`).join('')}</div>` : ''}
    ${menu === 'skip' ? `<div class="menu"><p class="muted small">¿Por qué no lo hiciste?</p>${SKIP_REASONS.map((r) => `<button data-action="skip" data-orig="${orig}" data-reason="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : ''}`;
}

function setForm(it, ex, preLoad) {
  const loadField = (label) => `<label>${label}<input name="load" type="number" step="any" inputmode="decimal" value="${preLoad ?? ''}"></label>`;
  let fields = '';
  if (ex.kind === 'reps') fields = `${loadField(ex.bodyweight ? (ex.unit === 'reps' ? 'Carga (0 = peso corporal)' : 'Lastre (kg, 0 = sin lastre)') : `Carga (${ex.unit})`)}
      <label>Reps<input name="reps" type="number" inputmode="numeric" min="0" required></label>`;
  else if (ex.kind === 'time') fields = `<label>Segundos<input name="seconds" type="number" inputmode="numeric" min="0" required></label>`;
  else if (ex.kind === 'carry') fields = `${loadField(`Carga (${ex.unit})`)}<label>Metros<input name="distance_m" type="number" inputmode="decimal" min="0" required></label>`;
  else if (ex.kind === 'jump') fields = (ex.unit === 'cm cajón' ? loadField('Altura del cajón (cm)') : `<label>Altura (cm sobre tu alcance)<input name="height_cm" type="number" step="any" inputmode="decimal"></label>`)
      + `<label>Saltos<input name="reps" type="number" inputmode="numeric" min="0" value="${it.repMin}" required></label>`;

  const rirChips = ex.kind === 'reps' ? `<div class="rir"><span>RIR</span>${[0, 1, 2, 3, 4, 5].map((r) => `<label><input type="radio" name="rir" value="${r}"><span>${r}${r === 5 ? '+' : ''}</span></label>`).join('')}</div>` : '';
  return `
    <form data-form="set" data-ex="${it.ex}" class="setform">
      <div class="row">${fields}</div>
      ${rirChips}
      <div class="row">
        <label>Descanso real<input name="rest" placeholder="auto" inputmode="numeric"></label>
        <label>Dolor 0–10<input name="pain" type="number" min="0" max="10" inputmode="numeric"></label>
      </div>
      <label class="inline"><input type="checkbox" name="warmup"> Serie de calentamiento / aproximación</label>
      <input name="notes" placeholder="Nota (opcional)">
      <button class="primary" type="submit">Guardar serie</button>
    </form>`;
}

// Imagen de referencia del repo (img/ejercicios/<id>.jpg|png|webp). Si no existe, se oculta sola.
function refImg(exId) {
  return `<img class="ref-img" src="${refSrc(exId)}" data-ref-ex="${exId}" data-ref-i="0" alt="Cómo se hace: ${esc(EXERCISES[exId].name)}" loading="lazy">`;
}

function aiCard(exId) {
  const prompt = promptFor(exId, EXERCISES[exId].name);
  if (!prompt) return '';
  return `<details class="card"><summary>✨ Crear la imagen con IA (Gemini o ChatGPT)</summary>
      <ol class="small">
        <li>Copia el prompt y pégalo en <a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a> o <a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a>.</li>
        <li>Revisa la imagen con la lista de "Cómo se hace". Si algo está mal (codos, espalda, rodillas), pídele que lo corrija.</li>
        <li>Descárgala y súbela aquí abajo en "Fotos y videos" con la descripción "Referencia".</li>
      </ol>
      <pre class="prompt">${esc(prompt)}</pre>
      <button class="primary" data-action="copy-prompt" data-ex="${exId}">📋 Copiar prompt</button>
    </details>`;
}

function mediaStrip(exId) {
  const list = state.media[exId] || [];
  if (!list.length) return '';
  return `<div class="media">${list.map((m) => m.mime?.startsWith('video')
    ? `<video controls playsinline preload="metadata" data-media-path="${esc(m.path)}"></video>`
    : `<img alt="${esc(m.caption || '')}" data-media-path="${esc(m.path)}">`).join('')}</div>`;
}

// ---------------------------------------------------------------- cronómetro, sonido y pantalla encendida
let actx = null;
function unlockAudio() {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch { /* sin audio */ }
}
document.addEventListener('pointerdown', unlockAudio, { passive: true });

function beep() {
  if (!actx) return;
  const t0 = actx.currentTime;
  [0, 0.35, 0.7].forEach((d, i) => {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.frequency.value = i === 2 ? 1320 : 880;
    o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0.0001, t0 + d);
    g.gain.exponentialRampToValueAtTime(0.7, t0 + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.28);
    o.start(t0 + d); o.stop(t0 + d + 0.3);
  });
}

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* no soportado */ }
}

// Puente opcional con la app nativa (APK): notificación con sonido aunque la pantalla esté apagada.
const LN = () => window.Capacitor?.Plugins?.LocalNotifications;
async function nativeSchedule(endMs) {
  const ln = LN(); if (!ln) return;
  try {
    await ln.cancel({ notifications: [{ id: 1 }] });
    await ln.schedule({ notifications: [{ id: 1, title: '¡A la serie!', body: 'Terminó tu descanso.', schedule: { at: new Date(endMs), allowWhileIdle: true }, channelId: 'descanso' }] });
  } catch (e) { console.warn(e); }
}
async function nativeCancel() { const ln = LN(); if (ln) try { await ln.cancel({ notifications: [{ id: 1 }] }); } catch { /* */ } }

function startTimer(goal) {
  if (!state.active) return;
  state.active.timer = { start: Date.now(), goal, done: false };
  saveActive();
  nativeSchedule(Date.now() + goal * 1000);
  tickRest();
}

let restTimer = null;
function tickRest() {
  clearInterval(restTimer);
  if (state.tab !== 'sesion' || !state.active) return;
  const el = document.getElementById('rest');
  const upd = () => {
    const a = state.active;
    if (!a) return clearInterval(restTimer);
    const sc = document.getElementById('session-clock');
    if (sc && a.started_at) {
      const secs = (Date.now() - new Date(a.started_at).getTime()) / 1000;
      const h = Math.floor(secs / 3600);
      sc.textContent = h ? `${h}:${formatClock(secs % 3600).padStart(5, '0')}` : formatClock(secs);
    }
    const wc = document.getElementById('wu-clock');
    if (wc && a.warmup?.start && a.warmup.seconds == null) {
      const ws = (Date.now() - a.warmup.start) / 1000;
      wc.textContent = formatClock(ws);
      wc.classList.toggle('ok', ws >= WARMUP_GOAL);
    }
    const t = a.timer;
    if (!el) return;
    if (!t) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    const elapsed = (Date.now() - t.start) / 1000;
    const left = t.goal - elapsed;
    const label = document.getElementById('rest-label');
    const time = document.getElementById('rest-time');
    if (left > 0) {
      label.textContent = t.next ? `Descansa · sigue: ${t.next}` : 'Descansa';
      time.textContent = formatClock(Math.ceil(left));
      el.classList.remove('ready');
    } else {
      label.textContent = t.next ? `¡A la serie! ${t.next}` : '¡A la serie!';
      time.textContent = '+' + formatClock(-left);
      el.classList.add('ready');
      if (!t.done) { t.done = true; saveActive(); beep(); navigator.vibrate?.([300, 150, 300, 150, 300]); }
    }
  };
  upd();
  restTimer = setInterval(upd, 500);
}

const SET_ESTIMATE = 60; // segundos aprox. para hacer y anotar una serie

function parseRest(v) {
  if (!v) return null;
  v = String(v).trim();
  if (v.includes(':')) { const [m, s] = v.split(':').map(Number); return m * 60 + (s || 0); }
  const n = Number(v);
  if (Number.isNaN(n)) return null;
  return n <= 10 ? Math.round(n * 60) : Math.round(n); // "3" = 3 min, "150" = 150 s
}

async function startSession(type) {
  if (state.active && state.active.type !== type) {
    if (!confirm(`Tienes ${SESSION_LABELS[state.active.type]} en curso. ¿Ir a esa sesión?`)) return;
    state.tab = 'sesion'; render(); return;
  }
  if (!state.active) {
    const pos = planPosition(state.today);
    state.active = { id: uuid(), type, date: state.today, started_at: new Date().toISOString(), sets: [], lastSetAt: null };
    saveActive();
    await save('sessions', { id: state.active.id, session_date: state.today, session_type: type, cycle: pos.cycle, week: pos.weekInCycle, started_at: state.active.started_at });
  }
  state.openEx = SESSIONS[state.active.type].items[0].ex;
  state.tab = 'sesion';
  render();
  await loadLastSets(SESSIONS[state.active.type].items.map((i) => i.ex), state.active.id);
  render();
}

async function saveSet(form) {
  const exId = form.dataset.ex;
  const ex = EXERCISES[exId];
  const fd = new FormData(form);
  const it = currentPrescription().items.find((i) => i.ex === exId);
  const mine = setsFor(exId);
  let rest = parseRest(fd.get('rest'));
  if (rest == null && state.active.lastSetAt) {
    const a = state.active;
    // Descanso = desde que guardó la serie anterior hasta que tocó "▶ Voy".
    // Si no lo tocó, se descuenta ~1 min (hacer y anotar la serie).
    const end = a.restEndAt && a.restEndAt > a.lastSetAt ? a.restEndAt : null;
    const s = end ? Math.round((end - a.lastSetAt) / 1000) : Math.max(0, Math.round((Date.now() - a.lastSetAt) / 1000) - SET_ESTIMATE);
    if (s < 15 * 60) rest = s;
  }
  const row = {
    id: uuid(), session_id: state.active.id, exercise_id: exId, set_number: mine.length + 1,
    is_warmup: fd.get('warmup') === 'on', unit: ex.unit,
    load: num(fd.get('load')), reps: num(fd.get('reps')), seconds: num(fd.get('seconds')),
    distance_m: num(fd.get('distance_m')), height_cm: num(fd.get('height_cm')),
    rir: num(fd.get('rir')), rest_seconds: rest, pain: num(fd.get('pain')), notes: fd.get('notes') || null,
    created_at: new Date().toISOString(),
  };
  if (ex.kind === 'reps' && row.rir == null && !row.is_warmup && !confirm('No marcaste el RIR. ¿Guardar igual?')) return;
  if (!row.is_warmup) stopWarmup();
  state.active.sets.push(row);
  state.active.lastSetAt = Date.now();
  state.active.restEndAt = null;
  const goal = row.is_warmup ? 75 : it.rest; // series de aproximación: descanso corto
  state.active.timer = { start: Date.now(), goal, done: false };
  nativeSchedule(Date.now() + goal * 1000);
  const workDone = setsFor(exId).filter((s) => !s.is_warmup).length;
  let nextLabel = `${ex.name}, serie ${workDone + 1}`;
  if (workDone >= it.sets) {
    const items = currentPrescription().items;
    const next = items.find((i) => !i.skipped && setsFor(i.ex).filter((s) => !s.is_warmup).length < i.sets);
    if (next) { state.openEx = next.ex; nextLabel = `${next.exercise.name}, serie ${setsFor(next.ex).filter((s) => !s.is_warmup).length + 1}`; }
    else nextLabel = 'terminar la sesión';
  }
  state.active.timer.next = nextLabel;
  saveActive();
  render();
  if (row.pain != null && row.pain >= 3) toast('Dolor 3/10 o más: baja carga o rango. Si sube serie a serie, para.', 4500);
  await save('sets', row);
}

function sessionChangesText() {
  const a = state.active;
  const parts = [];
  for (const [o, alt] of Object.entries(a.swaps || {})) parts.push(`Cambió ${EXERCISES[o].name} por ${EXERCISES[alt].name}`);
  for (const [o, r] of Object.entries(a.skipped || {})) parts.push(`No hizo ${EXERCISES[o].name} (${r})`);
  return parts.join('. ');
}

async function finishSession(form) {
  const fd = new FormData(form);
  const a = state.active;
  await save('sessions', {
    id: a.id, session_date: a.date, session_type: a.type,
    cycle: planPosition(a.date).cycle, week: planPosition(a.date).weekInCycle,
    started_at: a.started_at, ended_at: new Date().toISOString(),
    warmup_started_at: a.warmup?.start ? new Date(a.warmup.start).toISOString() : null,
    warmup_seconds: a.warmup?.seconds ?? (a.warmup?.start ? Math.round((Date.now() - a.warmup.start) / 1000) : null),
    warmup_items: a.warmup?.items?.length ? a.warmup.items.map((i) => warmupFor(a.type)[i]?.t).filter(Boolean).join(' | ') : null,
    rpe: num(fd.get('rpe')), notes: [fd.get('notes'), sessionChangesText()].filter(Boolean).join('\n') || null,
  });
  const w = num(fd.get('weight_kg'));
  if (w) await save('body_metrics', { id: uuid(), measured_at: a.started_at, weight_kg: w, fasted: false, notes: 'Balanza del gym, de noche, con ropa de gym (short y polo)' });
  state.active = null;
  saveActive();
  nativeCancel();
  state.tab = 'hoy';
  const mins = Math.round((Date.now() - new Date(a.started_at).getTime()) / 60000);
  toast(`Sesión guardada: ${mins} min en el gym. ¡Bien hecho!`, 4000);
  await loadWeek().catch(() => {});
  render();
}

// ---------------------------------------------------------------- Ejercicios
function ejerciciosView() {
  if (state.exDetail) return exerciseDetail(state.exDetail);
  return `<h1>Ejercicios</h1><p class="muted">Toca uno para ver la técnica, tus notas, fotos e historial.</p>
    ${Object.entries(SESSIONS).map(([k, s]) => `<div class="card"><h3>${s.name}</h3><ul class="exlist">${s.items.map((it) => {
      const n = (state.media[it.ex] || []).length;
      return `<li><button class="link" data-action="ex-detail" data-ex="${it.ex}">${EXERCISES[it.ex].main ? '★ ' : ''}${esc(EXERCISES[it.ex].name)}</button>${n ? ` <span class="muted small">📷 ${n}</span>` : ''}</li>`;
    }).join('')}</ul></div>`).join('')}
    ${exListCard('Reemplazos', [...new Set(Object.values(ALTERNATIVES).flat())].filter((id) => !Object.values(SESSIONS).some((s) => s.items.some((it) => it.ex === id))))}`;
}

function exListCard(title, ids) {
  return `<div class="card"><h3>${title}</h3><ul class="exlist">${ids.map((id) => {
    const n = (state.media[id] || []).length;
    return `<li><button class="link" data-action="ex-detail" data-ex="${id}">${esc(EXERCISES[id].name)}</button>${n ? ` <span class="muted small">📷 ${n}</span>` : ''}</li>`;
  }).join('')}</ul></div>`;
}

function exerciseDetail(exId) {
  const ex = EXERCISES[exId];
  return `<button class="link" data-action="ex-back">← Ejercicios</button>
    <h1>${ex.main ? '★ ' : ''}${esc(ex.name)}</h1>
    ${refImg(exId)}
    <div class="card"><h3>Cómo se hace</h3><ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
    ${aiCard(exId)}
    <form class="card" data-form="note" data-ex="${exId}"><h3>Mi nota</h3>
      <textarea name="note" rows="3" placeholder="Ej.: máquina 61, agarres internos; asiento en el 4">${esc(state.notes[exId] || '')}</textarea>
      <button type="submit">Guardar nota</button></form>
    <div class="card"><h3>Fotos y videos</h3>
      ${(state.media[exId] || []).map((m) => `<figure>${m.mime?.startsWith('video') ? `<video controls playsinline preload="metadata" data-media-path="${esc(m.path)}"></video>` : `<img data-media-path="${esc(m.path)}" alt="">`}
        <figcaption>${esc(m.caption || '')} <button class="x" data-action="del-media" data-id="${m.id}" data-path="${esc(m.path)}" data-ex="${exId}">Borrar</button></figcaption></figure>`).join('') || '<p class="muted">Sube una foto de la máquina, de tu postura o un video corto.</p>'}
      <form data-form="media" data-ex="${exId}">
        <input type="file" name="file" accept="image/*,video/*" required>
        <input name="caption" placeholder="Descripción (opcional)">
        <button class="primary" type="submit">Subir</button>
      </form>
    </div>
    <div class="card"><h3>Historial</h3><div id="ex-history" data-ex="${exId}"><p class="muted">Cargando…</p></div></div>`;
}

async function loadExHistory(exId) {
  const box = document.getElementById('ex-history');
  if (!box) return;
  const { data } = await sb.from('sets').select('*').eq('exercise_id', exId).order('created_at', { ascending: false }).limit(120);
  const bySess = {};
  for (const r of data || []) (bySess[r.session_id] ||= []).push(r);
  const ex = EXERCISES[exId];
  const rows = Object.values(bySess).slice(0, 12).map((arr) => {
    arr.sort((a, b) => a.set_number - b.set_number);
    return `<li><b>${shortDate(todayISO(new Date(arr[0].created_at)))}</b>: ${arr.map((s) => esc(formatSet(s, ex))).join(' | ')}</li>`;
  });
  box.innerHTML = rows.length ? `<ul>${rows.join('')}</ul>` : '<p class="muted">Sin registros todavía.</p>';
}

async function compressImage(file, max = 1280) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', 0.82));
}

async function uploadMedia(form) {
  const fd = new FormData(form);
  const btn = form.querySelector('button');
  btn.disabled = true; btn.textContent = 'Subiendo…';
  await uploadMediaFile(form.dataset.ex, fd.get('file'), fd.get('caption') || null);
  render();
  loadExHistory(form.dataset.ex);
}

async function uploadMediaFile(exId, file, caption) {
  if (!file || !file.size) return;
  if (file.size > 50 * 1024 * 1024) { toast('El archivo pasa de 50 MB. Usa un video más corto.'); return; }
  toast('Subiendo…');
  try {
    const isVideo = file.type.startsWith('video');
    const blob = isVideo ? file : await compressImage(file);
    const ext = isVideo ? (file.name.split('.').pop() || 'mp4') : 'jpg';
    const path = `${state.user.id}/${exId}/${Date.now()}.${ext}`;
    const { error } = await sb.storage.from('media').upload(path, blob, { contentType: isVideo ? file.type : 'image/jpeg' });
    if (error) throw error;
    const row = { id: uuid(), user_id: state.user.id, exercise_id: exId, path, mime: isVideo ? file.type : 'image/jpeg', caption };
    const { error: e2 } = await sb.from('exercise_media').insert(row);
    if (e2) throw e2;
    (state.media[exId] ||= []).push(row);
    toast('Subido');
  } catch (e) {
    toast('No se pudo subir: ' + (e.message || e));
  }
}

// ---------------------------------------------------------------- Registro (deporte y cuerpo)
function chips(name, options, selected) {
  return `<div class="chips">${options.map(([v, l]) => `<label><input type="radio" name="${name}" value="${esc(v)}" ${String(v) === String(selected) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>`;
}

function sportForm(title) {
  const sun = weekday(state.today) === 0;
  return `<form class="card" data-form="sport"><h3>${title}</h3>
    ${chips('when', [['hoy', 'Hoy'], ['ayer', 'Ayer']], 'hoy')}
    <p class="lbl">¿Qué?</p>${chips('sport', [['Pichanga familiar', 'Pichanga familiar'], ['Pichanga', 'Otra pichanga'], ['Básquet (solo, tiros)', 'Básquet solo'], ['Básquet', 'Básquet partido'], ['Vóley', 'Vóley']], sun ? 'Pichanga familiar' : '')}
    <p class="lbl">Minutos jugando de verdad</p>${chips('minutes_active', [[20, '20'], [30, '30'], [45, '45'], [60, '60'], [90, '90']], '')}
    <p class="lbl">¿Qué tan duro? (1 suave · 10 al máximo)</p>${chips('rpe', [[5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9'], [10, '10']], '')}
    <p class="lbl">Rodillas (dolor 0–10)</p>${chips('knees', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '5+']], 0)}
    <p class="lbl">Espalda (dolor 0–10)</p>${chips('back', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '5+']], 0)}
    <input name="notes" placeholder="Algo más (opcional)">
    <button class="primary" type="submit">Guardar</button></form>`;
}

function defaultMealType() {
  const h = new Date().getHours();
  if (h < 10) return 'Desayuno';
  if (h < 12) return 'Media mañana';
  if (h < 16) return 'Almuerzo';
  if (h < 19) return 'Lonche';
  return 'Cena';
}

async function saveMeal(form) {
  const fd = new FormData(form);
  const files = fd.getAll('photo').filter((f) => f && f.size);
  const desc = (fd.get('description') || '').trim();
  if (!files.length && !desc) { toast('Toma la foto de tu comida'); return; }
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Guardando…';
  try {
    const paths = [];
    const stamp = Date.now();
    for (const [i, file] of files.slice(0, 4).entries()) {
      btn.textContent = files.length > 1 ? `Subiendo foto ${i + 1} de ${Math.min(files.length, 4)}…` : 'Guardando…';
      const blob = await compressImage(file, 1280);
      const path = `${state.user.id}/comidas/${stamp}-${i + 1}.jpg`;
      const { error } = await sb.storage.from('media').upload(path, blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      paths.push(path);
    }
    const photo_path = paths[0] || null;
    const mealId = uuid();
    await save('meals', { id: mealId, meal_date: state.today, meal_type: fd.get('meal_type') || defaultMealType(), description: desc || null, photo_path, photo_paths: paths.length ? paths : null });
    toast(photo_path ? 'Comida guardada. Analizando la foto…' : 'Comida guardada');
    render();
    if (photo_path) analyzeMeal(mealId);
  } catch (e) {
    toast('No se pudo guardar: ' + (e.message || e));
    btn.disabled = false; btn.textContent = 'Guardar comida';
  }
}

const autoTried = new Set();
async function analyzeMeal(id, silent = false) {
  try {
    const { data, error } = await sb.functions.invoke('analizar-comida', { body: { meal_id: id } });
    if (error) {
      let msg = error.message;
      try { msg = (await error.context.json()).error || msg; } catch { /* */ }
      throw new Error(msg);
    }
    if (data?.error) throw new Error(data.error);
    if (!silent) toast(`🍽 ${data.description} · ~${data.protein_g_est ?? '?'} g proteína`, 6000);
  } catch (e) {
    console.warn(e);
    if (!silent) {
      const busy = /saturado|503|demand/i.test(String(e.message));
      toast(busy ? 'Gemini está saturado ahora. La foto quedó guardada y se analizará sola más tarde.' : 'No se pudo analizar la foto: ' + (e.message || e), 6000);
    }
  }
  loadMealsToday();
}

function registroView() {
  return `<h1>Registro</h1>
  <form class="card" data-form="meal" id="comida"><h3>📷 Comida</h3>
    ${chips('meal_type', ['Desayuno', 'Media mañana', 'Almuerzo', 'Lonche', 'Cena', 'Snack'].map((t) => [t, t]), defaultMealType())}
    <div class="grid2"><label class="btn big-file">📷 Tomar foto<input type="file" name="photo" accept="image/*" capture="environment" hidden></label>
    <label class="btn big-file">🖼 Elegir varias<input type="file" name="photo" accept="image/*" multiple hidden></label></div>
    <p class="muted small" id="photo-name">Hasta 4 fotos de la misma comida (por ejemplo, la tabla nutricional del envase y la porción). Si quieres, añade una nota.</p>
    <input name="description" placeholder="Nota (opcional): ej. menú del trabajo">
    <button class="primary" type="submit">Guardar comida</button>
    <div id="meals-today" class="small"></div></form>
  ${sportForm('Pichanga / deporte')}
  <form class="card" data-form="metric"><h3>Peso y cintura</h3>
    <div class="row"><label>Peso (kg)<input name="weight_kg" type="number" step="0.1" inputmode="decimal"></label>
    <label>Cintura (cm)<input name="waist_cm" type="number" step="0.1" inputmode="decimal"></label></div>
    <label class="inline"><input type="checkbox" name="fasted" checked> En ayunas, después de ir al baño</label>
    <input name="notes" placeholder="Nota (opcional)">
    <button class="primary" type="submit">Guardar</button>
    <p class="muted small">Pésate 3 mañanas por semana; lo que vale es el promedio. Cintura cada 2 semanas, a la altura del ombligo.</p></form>`;
}

async function loadMealsToday() {
  const box = document.getElementById('meals-today');
  if (!box) return;
  const { data, error } = await sb.from('meals').select('*').eq('meal_date', state.today).order('created_at');
  if (!error) {
    const { data: pending } = await sb.from('meals').select('id').gte('meal_date', addDays(state.today, -3)).not('photo_path', 'is', null).is('protein_g_est', null).limit(5);
    for (const m of pending || []) if (!autoTried.has(m.id)) { autoTried.add(m.id); analyzeMeal(m.id, true); }
  }
  if (error) { box.innerHTML = ''; return; }
  if (!data?.length) { box.innerHTML = '<p class="muted">Hoy aún no registras comidas.</p>'; return; }
  box.innerHTML = `<p class="muted">Hoy:</p><ul class="meals">${data.map((m) => `<li><b>${esc(m.meal_type)}</b>: ${esc(m.description || (m.photo_path ? '' : '—'))}${m.protein_g_est ? ` <span class="muted">· ~${m.protein_g_est} g proteína</span>` : ''}${m.notes ? `<br><span class="muted">${esc(m.notes.replace(/ \(análisis automático.*\)$/, ''))}</span>` : ''}${m.photo_path ? `<br>${(m.photo_paths?.length ? m.photo_paths : [m.photo_path]).map((p) => `<img class="thumb" data-media-path="${esc(p)}" alt="">`).join(' ')}` : ''}${m.photo_path && m.protein_g_est == null ? ` <button class="x" data-action="analyze-meal" data-id="${m.id}">🔍 Analizar</button>` : ''}${m.photo_path ? ` <button class="x" data-action="fix-meal" data-id="${m.id}">✏️ Corregir</button>` : ''} <button class="x" data-action="del-meal" data-id="${m.id}" data-path="${esc((m.photo_paths?.length ? m.photo_paths : [m.photo_path]).filter(Boolean).join('|'))}">✕</button></li>`).join('')}</ul>`;
  hydrateMedia(box);
}

// ---------------------------------------------------------------- Historial
function historialView() {
  return `<h1>Historial</h1>
    <div class="card"><h3>Para Claude</h3>
      <p class="muted small">Copia el resumen y pégaselo a Claude para que revise tus cargas.</p>
      <div class="grid2"><button data-action="copy" data-days="7">Últimos 7 días</button><button data-action="copy" data-days="35">Últimas 5 semanas</button></div></div>
    <div id="hist"><p class="muted">Cargando…</p></div>
    <div class="card"><p class="muted small">${esc(state.user.email)}</p><button data-action="logout">Cerrar sesión</button></div>`;
}

async function fetchRange(days) {
  const from = addDays(state.today, -days + 1);
  const [s, p, m] = await Promise.all([
    sb.from('sessions').select('*').gte('session_date', from).order('session_date', { ascending: false }),
    sb.from('sport_logs').select('*').gte('log_date', from).order('log_date', { ascending: false }),
    sb.from('body_metrics').select('*').gte('measured_at', from).order('measured_at', { ascending: false }),
  ]);
  const ids = (s.data || []).map((x) => x.id);
  const sets = ids.length ? (await sb.from('sets').select('*').in('session_id', ids)).data || [] : [];
  const meals = (await sb.from('meals').select('*').gte('meal_date', from).order('meal_date', { ascending: false })).data || [];
  return { from, sessions: s.data || [], sports: p.data || [], metrics: m.data || [], sets, meals };
}

async function loadHistorial() {
  const box = document.getElementById('hist');
  if (!box) return;
  try {
    const d = await fetchRange(60);
    const sessHtml = d.sessions.map((s) => {
      const mine = d.sets.filter((x) => x.session_id === s.id);
      const byEx = {};
      for (const x of mine.sort((a, b) => (a.created_at < b.created_at ? -1 : 1))) (byEx[x.exercise_id] ||= []).push(x);
      const dur = s.started_at && s.ended_at ? Math.round((new Date(s.ended_at) - new Date(s.started_at)) / 60000) : null;
      return `<details class="card"><summary><b>${shortDate(s.session_date)}</b> · ${SESSION_LABELS[s.session_type] || esc(s.session_type)}${dur ? ` · ${dur} min` : ''}${s.warmup_seconds != null ? ` · calent. ${formatClock(s.warmup_seconds)} ${s.warmup_seconds >= WARMUP_GOAL ? '✅' : '⚠️'}` : ''}${s.rpe ? ` · RPE ${s.rpe}` : ''}</summary>
        <ul>${Object.entries(byEx).map(([e, arr]) => `<li><b>${esc(EXERCISES[e]?.name || e)}</b>: ${arr.map((x) => esc(formatSet(x, EXERCISES[e] || { unit: '', kind: 'reps' }))).join(' | ')}</li>`).join('')}</ul>
        ${s.notes ? `<p class="note">${esc(s.notes)}</p>` : ''}
        <button class="x" data-action="del-session" data-id="${s.id}">Borrar sesión</button></details>`;
    }).join('');
    const sportHtml = d.sports.map((p) => `<li>${shortDate(p.log_date)} · ${esc(p.sport)}${p.minutes_active ? ` · ${p.minutes_active} min` : ''}${p.rpe ? ` · RPE ${p.rpe}` : ''}${p.knees != null ? ` · rodillas ${p.knees}/10` : ''}</li>`).join('');
    const metHtml = d.metrics.map((m) => `<li>${shortDate(m.measured_at.slice(0, 10))} · ${m.weight_kg ?? '–'} kg${m.waist_cm ? ` · cintura ${m.waist_cm} cm` : ''}</li>`).join('');
    box.innerHTML = `
      <h3>Gimnasio (60 días)</h3>${sessHtml || '<p class="muted">Sin sesiones.</p>'}
      <div class="card"><h3>Deporte</h3>${sportHtml ? `<ul>${sportHtml}</ul>` : '<p class="muted">Sin registros.</p>'}</div>
      <div class="card"><h3>Peso y cintura</h3>${metHtml ? `<ul>${metHtml}</ul>` : '<p class="muted">Sin registros.</p>'}</div>`;
  } catch (e) {
    box.innerHTML = `<p class="muted">No se pudo cargar (¿sin conexión?).</p>`;
  }
}

// ---------------------------------------------------------------- Plan
function planView() {
  const cal = cycleCalendar();
  return `<button class="link" data-action="tab" data-tab="hoy">← Hoy</button><h1>Plan completo</h1>
    <div class="card"><h3>Ciclos</h3><table><tr><th>Ciclo</th><th>Sem. 1–3</th><th>Tope</th><th>Descarga</th></tr>
      ${cal.map((c) => `<tr><td><b>${c.n}</b> ${esc(c.name)}</td><td>${shortDate(c.build[0])}–${shortDate(c.build[1])}</td><td>${shortDate(c.peak[0])}–${shortDate(c.peak[1])}</td><td>${shortDate(c.deload[0])}–${shortDate(c.deload[1])}</td></tr>`).join('')}
    </table></div>
    <div class="card"><h3>Semanas del ciclo</h3><ul>${Object.entries(WEEK_TYPES).map(([n, w]) => `<li><b>${n} · ${w.name}</b> — ${esc(w.rirText)}. ${esc(w.note)}</li>`).join('')}</ul></div>
    <div class="card"><h3>Cómo subir de carga</h3><ul>
      <li>Todas las series en el tope del rango con el RIR de la semana → subes (barra torso +2.5 kg; sentadilla y rumano +5 kg; mancuernas el siguiente par).</li>
      <li>Dentro del rango → misma carga, busca 1 rep más.</li>
      <li>No llegas al mínimo o se rompe la técnica → baja 5–10 %.</li>
      <li>Dominadas: hasta 3 × 8, luego lastre.</li></ul></div>
    <div class="card"><h3>Semáforo de dolor</h3><ul>
      <li><b>Verde</b> 0–2/10, estable: sigue.</li>
      <li><b>Amarillo</b> 3–5/10, sube serie a serie o sigue al día siguiente: baja carga o rango, sin saltos esa semana.</li>
      <li><b>Rojo</b> dolor fuerte, hinchazón, bloqueo, la rodilla se va, hormigueo: para y consulta.</li>
      <li><b>Mareo</b>: para y siéntate. Si se repite aunque respires bien, consulta a un médico. Con dolor de pecho o desmayo, urgencia.</li></ul></div>
    <div class="card"><h3>Ciclos en detalle</h3><ul>${CYCLES.map((c) => `<li><b>${c.n} · ${esc(c.name)}:</b> ${esc(c.focus)}</li>`).join('')}</ul></div>`;
}

// ---------------------------------------------------------------- eventos
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const a = b.dataset.action;
  if (a === 'tab') { state.tab = b.dataset.tab; state.exDetail = null; render(); window.scrollTo(0, 0); return; }
  if (a === 'start') return startSession(b.dataset.type);
  if (a === 'day-off') {
    const row = { id: uuid(), day: state.today, reason: b.dataset.reason };
    state.dayOffs = [...(state.dayOffs || []), { ...row }];
    render(); toast('Anotado. Mañana la app reacomoda la semana.');
    await save('day_status', row);
    return;
  }
  if (a === 'mob-done') {
    const row = { id: uuid(), log_date: state.today, sport: 'Movilidad', minutes_total: Number(b.dataset.min), minutes_active: Number(b.dataset.min) };
    state.recentSports = [...(state.recentSports || []), row];
    state.weekSports = [...(state.weekSports || []), row];
    render(); toast('Movilidad anotada ✅');
    await save('sport_logs', row); return;
  }
  if (a === 'day-off-undo') {
    state.dayOffs = (state.dayOffs || []).filter((x) => x.id !== b.dataset.id);
    render(); await remove('day_status', b.dataset.id); return;
  }
  if (a === 'wu-start') { state.active.warmup = { ...(state.active.warmup || {}), start: Date.now(), seconds: null }; saveActive(); render(); return; }
  if (a === 'wu-step' && state.active) {
    const act = state.active;
    const steps = warmupFor(act.type);
    const i = Number(b.dataset.i);
    const w = (act.warmup ||= {});
    if (!w.start) { w.start = Date.now(); w.seconds = null; }
    w.items = [...new Set([...(w.items || []), i])];
    const next = steps.find((_, k) => !w.items.includes(k));
    act.lastSetAt = Date.now(); act.restEndAt = null;
    act.timer = { start: Date.now(), goal: steps[i].rest, done: false, next: next ? next.t : 'primera serie' };
    nativeSchedule(Date.now() + steps[i].rest * 1000);
    saveActive(); render(); return;
  }
  if (a === 'wu-stop') { stopWarmup(); render(); return; }
  if (a === 'wu-skip') { state.active.warmup = { ...(state.active.warmup || {}), start: null, seconds: 0 }; saveActive(); render(); return; }
  if (a === 'wu-reset') { state.active.warmup = { items: state.active.warmup?.items || [] }; saveActive(); render(); return; }
  if (a === 'menu') {
    const cur = state.menu;
    state.menu = cur && cur.orig === b.dataset.orig && cur.kind === b.dataset.kind ? null : { orig: b.dataset.orig, kind: b.dataset.kind };
    render(); return;
  }
  if (a === 'swap') {
    const { orig, alt } = b.dataset;
    state.active.swaps ||= {};
    if (alt === orig) delete state.active.swaps[orig]; else state.active.swaps[orig] = alt;
    state.menu = null; state.openEx = alt; saveActive(); render();
    await loadLastSets([alt], state.active.id).catch(() => {});
    render(); return;
  }
  if (a === 'skip') {
    state.active.skipped ||= {};
    state.active.skipped[b.dataset.orig] = b.dataset.reason;
    state.menu = null;
    const next = currentPrescription().items.find((i) => !i.skipped && setsFor(i.ex).filter((s) => !s.is_warmup).length < i.sets);
    state.openEx = next?.ex || null;
    saveActive(); render(); return;
  }
  if (a === 'unskip') { delete state.active.skipped?.[b.dataset.orig]; saveActive(); render(); return; }
  if (a === 'timer-start') { startTimer(Number(b.dataset.s)); return; }
  if (a === 'timer-add' && state.active?.timer) {
    const t = state.active.timer;
    t.goal = Math.max(5, t.goal + Number(b.dataset.s));
    t.done = (Date.now() - t.start) / 1000 >= t.goal ? t.done : false;
    saveActive(); nativeSchedule(t.start + t.goal * 1000); tickRest();
    return;
  }
  if (a === 'timer-go' && state.active) {
    if (state.active.lastSetAt && !state.active.restEndAt) state.active.restEndAt = Date.now();
    state.active.timer = null; saveActive(); nativeCancel(); tickRest();
    const t = state.active.lastSetAt ? Math.round((state.active.restEndAt - state.active.lastSetAt) / 1000) : null;
    if (t != null) toast(`Descansaste ${formatClock(t)}. ¡Vamos!`);
    return;
  }
  if (a === 'timer-stop' && state.active) { state.active.timer = null; saveActive(); nativeCancel(); tickRest(); return; }
  if (a === 'toggle-ex') { state.openEx = state.openEx === b.dataset.ex ? null : b.dataset.ex; render(); return; }
  if (a === 'del-set') {
    if (!confirm('¿Borrar esta serie?')) return;
    state.active.sets = state.active.sets.filter((s) => s.id !== b.dataset.id);
    saveActive(); render();
    await remove('sets', b.dataset.id);
    return;
  }
  if (a === 'discard') {
    if (!confirm('¿Descartar la sesión y todas sus series?')) return;
    const id = state.active.id;
    state.active = null; saveActive(); state.tab = 'hoy'; render();
    await remove('sessions', id);
    return;
  }
  if (a === 'ex-detail') { state.exDetail = b.dataset.ex; render(); loadExHistory(b.dataset.ex); window.scrollTo(0, 0); return; }
  if (a === 'copy-prompt') {
    const text = promptFor(b.dataset.ex, EXERCISES[b.dataset.ex].name);
    try { await navigator.clipboard.writeText(text); toast('Prompt copiado. Pégalo en Gemini o ChatGPT.'); }
    catch { toast('No se pudo copiar: abre el ejercicio en la pestaña Ejercicios y cópialo a mano.'); }
    return;
  }
  if (a === 'ex-back') { state.exDetail = null; render(); return; }
  if (a === 'del-media') {
    if (!confirm('¿Borrar esta foto o video?')) return;
    await sb.storage.from('media').remove([b.dataset.path]);
    await sb.from('exercise_media').delete().eq('id', b.dataset.id);
    state.media[b.dataset.ex] = (state.media[b.dataset.ex] || []).filter((m) => m.id !== b.dataset.id);
    render(); loadExHistory(b.dataset.ex);
    return;
  }
  if (a === 'fix-meal') {
    const txt = prompt('¿Qué corregimos? Ej.: fue un cuarto de pollo, parte pecho; sin papas');
    if (!txt || !txt.trim()) return;
    const { error } = await sb.from('meals').update({ user_note: txt.trim() }).eq('id', b.dataset.id);
    if (error) { toast('No se pudo guardar la corrección: ' + error.message); return; }
    toast('Reanalizando con tu corrección…');
    analyzeMeal(b.dataset.id);
    return;
  }
  if (a === 'analyze-meal') { toast('Analizando…'); analyzeMeal(b.dataset.id); return; }
  if (a === 'del-meal') {
    if (!confirm('¿Borrar esta comida?')) return;
    if (b.dataset.path) await sb.storage.from('media').remove(b.dataset.path.split('|'));
    await remove('meals', b.dataset.id);
    loadMealsToday();
    return;
  }
  if (a === 'del-session') {
    if (!confirm('¿Borrar esta sesión con todas sus series?')) return;
    await remove('sessions', b.dataset.id);
    loadHistorial();
    return;
  }
  if (a === 'copy') {
    const d = await fetchRange(Number(b.dataset.days));
    const txt = summaryText({ ...d, sessions: [...d.sessions].reverse(), sports: [...d.sports].reverse(), metrics: [...d.metrics].reverse(), meals: [...d.meals].reverse(), to: state.today });
    try { await navigator.clipboard.writeText(txt); toast('Resumen copiado. Pégaselo a Claude.'); }
    catch { prompt('Copia este texto:', txt); }
    return;
  }
  if (a === 'logout') { await sb.auth.signOut(); state.user = null; render(); }
});

// Imagen de referencia: prueba .jpg, .png y .webp; si ninguna existe, quita el <img>.
document.addEventListener('error', (e) => {
  const el = e.target;
  if (!(el instanceof HTMLImageElement) || !el.dataset.refEx) return;
  const i = Number(el.dataset.refI) + 1;
  if (i < REF_EXTS.length) { el.dataset.refI = i; el.src = refSrc(el.dataset.refEx, i); } else el.remove();
}, true);

document.addEventListener('change', (e) => {
  if (e.target.name === 'photo' && e.target.closest('form[data-form=meal]')) {
    const n = document.getElementById('photo-name');
    const total = [...e.target.closest('form').querySelectorAll('input[name=photo]')].reduce((k, i) => k + (i.files?.length || 0), 0);
    if (n && total) n.textContent = total > 4 ? '⚠️ Máximo 4 fotos: se guardarán las 4 primeras.' : `✅ ${total === 1 ? '1 foto lista' : `${total} fotos listas`}. Toca "Guardar comida" (o agrega otra foto).`;
  }
  const pe = e.target.dataset?.photoEx;
  if (pe && e.target.files?.[0]) { uploadMediaFile(pe, e.target.files[0], null).then(() => render()); return; }
  if (e.target.dataset?.wu != null && state.active) {
    const i = Number(e.target.dataset.wu);
    const w = (state.active.warmup ||= {});
    w.items = (w.items || []).filter((x) => x !== i);
    if (e.target.checked) w.items.push(i);
    saveActive();
    return;
  }
  const k = e.target.dataset?.check;
  if (k) { if (e.target.checked) localStorage.setItem(k, '1'); else localStorage.removeItem(k); }
});

document.addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  const fd = new FormData(f);
  if (kind === 'login') {
    const mode = e.submitter?.value || 'in';
    const creds = { email: fd.get('email'), password: fd.get('password') };
    const { data, error } = mode === 'up' ? await sb.auth.signUp(creds) : await sb.auth.signInWithPassword(creds);
    if (error) { toast(error.message); return; }
    if (mode === 'up' && !data.session) { toast('Revisa tu correo para confirmar la cuenta y luego entra.', 5000); return; }
    return;
  }
  if (kind === 'set') return saveSet(f);
  if (kind === 'finish') return finishSession(f);
  if (kind === 'note') {
    state.notes[f.dataset.ex] = fd.get('note');
    await save('exercise_notes', { exercise_id: f.dataset.ex, note: fd.get('note'), updated_at: new Date().toISOString() });
    toast('Nota guardada');
    return;
  }
  if (kind === 'media') return uploadMedia(f);
  if (kind === 'meal') return saveMeal(f);
  if (kind === 'sport') {
    if (!fd.get('sport')) { toast('Elige qué jugaste'); return; }
    const date = fd.get('when') === 'ayer' ? addDays(state.today, -1) : state.today;
    await save('sport_logs', {
      id: uuid(), log_date: date, sport: fd.get('sport'),
      minutes_active: num(fd.get('minutes_active')), rpe: num(fd.get('rpe')), knees: num(fd.get('knees')), back: num(fd.get('back')),
      notes: fd.get('notes') || null,
    });
    toast('Guardado');
    await loadWeek().catch(() => {});
    render();
    return;
  }
  if (kind === 'metric') {
    if (!fd.get('weight_kg') && !fd.get('waist_cm')) { toast('Pon el peso o la cintura'); return; }
    await save('body_metrics', {
      id: uuid(), measured_at: new Date().toISOString(), weight_kg: num(fd.get('weight_kg')), waist_cm: num(fd.get('waist_cm')),
      fasted: fd.get('fasted') === 'on', notes: fd.get('notes') || null,
    });
    f.reset(); toast('Medida guardada');
  }
});

// ---------------------------------------------------------------- arranque
async function setupNative() {
  const ln = LN();
  if (!ln) return;
  try {
    await ln.requestPermissions();
    await ln.createChannel({ id: 'descanso', name: 'Fin del descanso', description: 'Avisa cuando termina el descanso', importance: 5, visibility: 1, vibration: true });
  } catch (e) { console.warn(e); }
}

async function afterLogin() {
  setupNative();
  render();
  await Promise.all([loadWeek().catch(() => {}), loadNotesAndMedia().catch(() => {})]);
  if (state.active) await loadLastSets(SESSIONS[state.active.type].items.map((i) => i.ex), state.active.id).catch(() => {});
  flushOutbox();
  render();
}

function handleAuthRedirectError() {
  const h = new URLSearchParams(location.hash.slice(1));
  const q = new URLSearchParams(location.search);
  const code = h.get('error_code') || q.get('error_code');
  if (!code) return;
  history.replaceState(null, '', location.pathname);
  if (code === 'otp_expired') toast('Ese enlace ya se usó. Tu cuenta ya está confirmada: entra con tu correo y contraseña.', 7000);
  else toast('No se pudo completar el enlace: ' + (h.get('error_description') || q.get('error_description') || code).replace(/\+/g, ' '), 7000);
}

async function boot() {
  if (!configured) return render();
  handleAuthRedirectError();
  const { data } = await sb.auth.getSession();
  state.user = data.session?.user || null;
  sb.auth.onAuthStateChange((_ev, session) => {
    const had = !!state.user;
    state.user = session?.user || null;
    if (state.user && !had) afterLogin();
    if (!state.user) render();
  });
  if (state.user) await afterLogin();
  else render();
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    const t = todayISO();
    if (t !== state.today) { state.today = t; loadWeek().then(render).catch(() => {}); }
    tickRest();
    keepAwake(!!state.active);
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
boot();
