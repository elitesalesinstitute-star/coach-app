/* Coach — mini app. Vanilla, nessun build. Vedi README.md. */
(() => {
'use strict';
const CFG = window.COACH_CONFIG || {};
const Q = new URLSearchParams(location.search);
const tg = window.Telegram && window.Telegram.WebApp;
const inTG = !!(tg && tg.initData);

/* ---------- chiave personale: dall'URL (?k=...) a localStorage, poi tolta dalla barra ---------- */
const KEYK = 'coach.k';
let USERKEY = '';
(function () {
  let k = '';
  try { k = (new URLSearchParams(location.search).get('k') || '').trim(); } catch (e) {}
  if (k) {
    try { localStorage.setItem(KEYK, k); } catch (e) {}
    USERKEY = k;
    try {
      const u = new URL(location.href); u.searchParams.delete('k');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } catch (e) {}
  } else {
    try { USERKEY = localStorage.getItem(KEYK) || ''; } catch (e) {}
  }
})();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- utilità ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = (n, d = 1) => new Intl.NumberFormat('it-IT', {maximumFractionDigits: d, minimumFractionDigits: 0}).format(n);
const nfg = n => new Intl.NumberFormat('it-IT', {useGrouping: 'always', maximumFractionDigits: 0}).format(n);
const kgf = v => v == null ? '–' : nf(v, 2);
const pad = n => String(n).padStart(2, '0');
const mmss = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const uid = () => Math.random().toString(36).slice(2, 9);
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const dateOf = iso => new Date(iso + 'T12:00:00');
const fdate = (iso, o) => dateOf(iso).toLocaleDateString('it-IT', o || {day: 'numeric', month: 'short'});
const hour = () => Q.get('h') != null ? +Q.get('h') : new Date().getHours();
const hap = k => {
  try {
    const H = tg && tg.HapticFeedback;
    if (H && inTG) {
      if (k === 'sel') H.selectionChanged();
      else if (k === 'ok' || k === 'warn') H.notificationOccurred(k === 'ok' ? 'success' : 'warning');
      else H.impactOccurred(k === 'medium' ? 'medium' : 'light');
    } else if (navigator.vibrate) navigator.vibrate(k === 'ok' ? [12, 40, 12] : 8);
  } catch (e) {}
};

/* ---------- icone ---------- */
const P = {
  oggi: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',
  bil: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
  fork: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.2 1.2-3 4-3 7v3h3"/>',
  chat: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  swap: '<path d="M7 4 3.5 7.5 7 11M3.5 7.5H17M17 13l3.5 3.5L17 20M20.5 16.5H7"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  share: '<path d="M12 4v11M8 8l4-4 4 4M5 13v6h14v-6"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"/>',
  up: '<path d="M6 14l6-6 6 6"/>', down: '<path d="M6 10l6 6 6-6"/>',
  trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a2 2 0 0 0 2 4M16 6h3a2 2 0 0 1-2 4M12 13v4M8.5 20h7"/>',
  wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 12.5a9.5 9.5 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 19.5v.01"/>',
  plan: '<path d="M6 4h12a1 1 0 0 1 1 1v15l-3-2-3 2-3-2-3 2V5a1 1 0 0 1 1-1zM9 9h6M9 13h4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  sort: '<path d="M7 4v16M7 4 4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>'
};
const ic = (n, s = 22, w = 1.8) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- stato ---------- */
const S = {chi: null, tab: 'oggi', stato: null, err: null, loading: true, offline: false,
  menu: null, menuErr: null, menuLoading: false, spesa: null, spesaErr: null, spesaLoading: false, cron: null, cronErr: null, piano: null,
  chat: [], typing: false, sess: null,
  ui: {cseg: null, day: null, openAlt: null, reorder: false, sem: 'peso', cronEx: 0, mat: {ore: null, sonno: null, energia: null, umore: null}, tick: null}};
const G = () => S.chi !== 'debby';
const layers = [];

/* ---------- rete + coda di invio ---------- */
const SLOW = {chiedi: 90000, compensa: 60000, piano_giorno: 40000, seduta_fine: 30000};
const AUTH_RE = /accesso|chiave|solo per giorgio e debby|telegram/i;
async function call(name, body = {}) {
  const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), SLOW[name] || 25000);
  try {
    /* Identità: dentro Telegram solo la firma di Telegram (initData); la chiave personale (?k=) vale solo fuori da Telegram. Una chiave vecchia rimasta nel telefono non deve mai battere la firma. */
    const payload = {...body};
    if (inTG) payload.initData = tg.initData; else if (USERKEY) payload.chiave = USERKEY;
    /* Content-Type JSON: il backend accetta anche il corpo come testo; nessun header personalizzato. */
    const r = await fetch(`${String(CFG.API_BASE).replace(/\/$/, '')}/${name}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload), signal: ctrl.signal});
    if (!r.ok && r.status >= 500) return {ok: false, rete: true, errore: 'Il servizio non risponde.'};
    let j; try { j = await r.json(); } catch (e) { return {ok: false, rete: true, errore: 'Risposta non valida.'}; }
    if (j && j.ok === false && AUTH_RE.test(j.errore || '')) j.auth = true;
    return j || {ok: false, rete: true};
  } catch (e) { return {ok: false, rete: true, errore: 'Non riesco a collegarmi.'}; }
  finally { clearTimeout(to); }
}
const QK = 'coach.queue';
let queue = load(QK, []); const busy = new Set(); let flushing = false, retryN = 0, retryT = null, authFail = false;
const REFRESH = new Set(['peso', 'mattina', 'pasto', 'cambia_pasto', 'integratore', 'chiudi', 'seduta_fine']);
let needRefresh = false;
function enqueue(name, body, key) {
  if (key) queue = queue.filter(i => i.key !== key || busy.has(i.id));
  /* id_invio: stringa unica scelta dall'app. Se l'invio si ripete (rete caduta a metà) il backend non scrive due volte. */
  queue.push({id: uid(), name, body: {...body, id_invio: 'a' + Date.now().toString(36) + uid()}, key, ts: Date.now()});
  save(QK, queue); drawSync(); flush();
}
async function flush() {
  if (flushing || !queue.length || authFail) return; flushing = true; clearTimeout(retryT);
  while (queue.length) {
    const it = queue[0]; busy.add(it.id);
    const r = await call(it.name, it.body); busy.delete(it.id);
    if (r.ok) { queue = queue.filter(x => x.id !== it.id); retryN = 0; save(QK, queue); if (REFRESH.has(it.name)) needRefresh = true; if (it.name === 'cambia_pasto') { S.spesa = null; loadMenu(); } }
    else if (r.auth) { authFail = true; S.authErr = r.errore; flushing = false; drawSync(); render(true); return; }
    else if (r.rete) { break; }
    else { it.tries = (it.tries || 0) + 1; if (it.tries >= 3) { queue = queue.filter(x => x.id !== it.id); toast(r.errore || 'Una cosa non è partita. Controlla più tardi.'); } save(QK, queue); if (it.tries < 3) break; }
    drawSync();
  }
  flushing = false; drawSync();
  if (queue.length) { retryN++; retryT = setTimeout(flush, Math.min(30000, 2000 * 2 ** retryN)); }
  else if (needRefresh) { needRefresh = false; loadStato(true); }
}
function drawSync() {
  const n = queue.length, el = $('#sync');
  el.innerHTML = n && !flushing ? `<button data-act="flush"><i></i>${n === 1 ? '1 cosa da inviare' : n + ' cose da inviare'} · tocca per riprovare</button>` : '';
}
window.addEventListener('online', () => { retryN = 0; flush(); loadStato(true); });

/* ---------- sessione di allenamento (locale) ---------- */
const sessKey = () => `coach.sess.${S.chi}.${S.stato ? S.stato.data : 'x'}`;
const saveSess = () => S.sess && save(sessKey(), S.sess);
function makeSets(e) {
  const rip = e.ultima ? clamp(e.ultima.rip, e.rip_min, e.rip_max) : e.rip_min;
  return Array.from({length: e.serie || 3}, () => ({peso: e.peso_suggerito != null ? e.peso_suggerito : null, rip, done: false}));
}
function ensureSess() {
  const st = S.stato; if (!st) return;
  const s = load(sessKey(), null) || {started: null, finished: false, order: [], ex: {}, extras: {}, voto: null, nota: ''};
  (st.seduta.esercizi || []).forEach(e => {
    if (s.ex[e.id]) return;
    /* se il backend ha già delle serie di oggi (altro telefono, app riaperta) le riprendo da lì */
    const sc = (e.scritte || []).filter(x => x.rip > 0).map(x => ({peso: x.peso, rip: x.rip, done: true}));
    let sets = sc.length ? sc : makeSets(e);
    while (sc.length && sets.length < (e.serie || 3)) sets.push({peso: sc[sc.length - 1].peso, rip: sc[sc.length - 1].rip, done: false});
    s.ex[e.id] = {sets, skipped: e.stato === 'saltato', nota: '', dolore: false, doloreN: null, nome: null, active: null}; s.order.push(e.id);
    if (sc.length && !s.started) s.started = Date.now();
  });
  S.sess = s; if (st.seduta.gia_fatta) s.finished = true; saveSess();
}
function getEx(id) {
  const s = S.sess; if (!s) return null;
  const base = (S.stato.seduta.esercizi || []).find(x => x.id === id) || s.extras[id]; const st = s.ex[id];
  if (!base || !st) return null;
  return {...base, extra: !!s.extras[id], s: st, nome: st.nome || base.nome, ultima: st.nome ? null : base.ultima, prima_volta: st.nome ? false : base.prima_volta};
}
const exList = () => S.sess ? S.sess.order.map(getEx).filter(Boolean) : [];
const doneCount = e => e.s.sets.filter(x => x.done).length;
const exState = e => e.s.skipped ? 'skip' : (doneCount(e) >= e.s.sets.length && e.s.sets.length ? 'done' : (doneCount(e) ? 'part' : 'todo'));
const activeIdx = e => { const a = e.s.active; if (a != null && a < e.s.sets.length) return a; const i = e.s.sets.findIndex(x => !x.done); return i < 0 ? e.s.sets.length - 1 : i; };
const unitLabel = e => e.per_lato ? (/manub/i.test(e.attrezzo || '') ? 'kg per manubrio' : 'kg per lato') : 'kg';
const bodyW = e => /corpo/i.test(e.attrezzo || '');

/* ---------- toast, sheet, pagine ---------- */
let toastT; function toast(m) { const t = $('#toast'); t.innerHTML = `<div>${esc(m)}</div>`; clearTimeout(toastT); toastT = setTimeout(() => t.innerHTML = '', 2600); }
function lock() { document.body.classList.toggle('lock', layers.length > 0); $('#timer').classList.toggle('inpage', layers.some(l => l.kind === 'page' && l.name === 'ex')); }
function syncBack() { if (!inTG) return; try { layers.length ? tg.BackButton.show() : tg.BackButton.hide(); } catch (e) {} }
function pushPage(name, arg) {
  const el = document.createElement('div'); el.className = 'page'; $('#overlays').append(el);
  const L = {kind: 'page', name, arg, el}; layers.push(L); renderLayer(L);
  requestAnimationFrame(() => el.classList.add('in')); lock(); syncBack(); if (name === 'fine') mainBtn(); return L;
}
function renderLayer(L) {
  if (L.kind !== 'page') return;
  const sc = $('.pg-scroll', L.el); const y = sc ? sc.scrollTop : 0;
  L.el.innerHTML = PAGES[L.name](L.arg);
  const n = $('.pg-scroll', L.el); if (n) n.scrollTop = y;
}
function rerenderLayers() { layers.forEach(renderLayer); }
function sheet(html, o = {}) {
  const w = document.createElement('div'); w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  $('#overlays').append(w); const L = {kind: 'sheet', el: w, onClose: o.onClose}; layers.push(L);
  w.addEventListener('click', e => { if (e.target === w) popLayer(); });
  requestAnimationFrame(() => w.classList.add('in')); lock(); syncBack(); return L;
}
function popLayer() {
  const L = layers.pop(); if (!L) return;
  L.el.classList.remove('in'); setTimeout(() => L.el.remove(), 260);
  if (L.name === 'fine') clearMain();
  if (L.onClose) L.onClose();
  lock(); syncBack(); if (!layers.length) render(true);
}
const topSheet = () => { const L = layers[layers.length - 1]; return L && L.kind === 'sheet' ? L : null; };
function mainBtn() {
  if (!inTG) return;
  try { tg.MainButton.setParams({text: 'Chiudi seduta', color: getComputedStyle(document.body).getPropertyValue('--acc').trim(), text_color: getComputedStyle(document.body).getPropertyValue('--acc-ink').trim()}); tg.MainButton.offClick(A.close_seduta); tg.MainButton.onClick(A.close_seduta); tg.MainButton.show(); } catch (e) {}
}
function clearMain() { if (!inTG) return; try { tg.MainButton.offClick(A.close_seduta); tg.MainButton.hide(); } catch (e) {} }

/* ---------- timer di recupero ---------- */
const T = {end: 0, total: 0, state: 'off', iv: null, doneAt: 0};
function timerHTML() {
  return `<div class="tm" id="tm"><div class="rg"><svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="20" fill="none" stroke="var(--s3)" stroke-width="4"/><circle id="tm-c" cx="24" cy="24" r="20" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-dasharray="125.66" stroke-dashoffset="0"/></svg></div><div class="tx"><b id="tm-t">0:00</b><span id="tm-s">Recupero</span></div><button data-act="tm-add" aria-label="Aggiungi 15 secondi">+15 s</button><button class="sk" data-act="tm-skip">Salta</button></div>`;
}
function startTimer(sec) {
  T.total = sec; T.end = Date.now() + sec * 1000; T.state = 'run';
  $('#timer').innerHTML = timerHTML(); tick(); clearInterval(T.iv); T.iv = setInterval(tick, 250);
}
function stopTimer() { clearInterval(T.iv); T.state = 'off'; $('#timer').innerHTML = ''; }
function tick() {
  const left = Math.max(0, Math.ceil((T.end - Date.now()) / 1000)); const tm = $('#tm'); if (!tm) return;
  if (T.state === 'run' && left <= 0) { T.state = 'done'; T.doneAt = Date.now(); hap('ok'); tm.classList.add('fin'); $('#tm-t').textContent = 'Si riparte'; $('#tm-s').textContent = 'Il recupero è finito'; $('#tm-c').setAttribute('stroke-dashoffset', 0); $('.sk', tm).textContent = 'Ok'; return; }
  if (T.state === 'done') { if (Date.now() - T.doneAt > 6000) stopTimer(); return; }
  $('#tm-t').textContent = mmss(left);
  $('#tm-c').setAttribute('stroke-dashoffset', (125.66 * (1 - left / T.total)).toFixed(2));
}

/* ---------- grafici ---------- */
function smooth(pts) {
  if (pts.length < 3) return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.18;
    d += `C${(p1[0] + (p2[0] - p0[0]) * t).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) * t).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) * t).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) * t).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
function lineChart(data, o = {}) {
  if (!data.length) return '';
  const W = 340, H = o.h || 180, l = 34, r = 14, t = 14, b = 24;
  const xs = data.map(d => d.x), ys = data.map(d => d.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (x1 === x0) x1 = x0 + 1; if (y1 === y0) { y0 -= 1; y1 += 1; }
  const padY = (y1 - y0) * .18; y0 -= padY; y1 += padY;
  const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => t + (1 - (y - y0) / (y1 - y0)) * (H - t - b);
  const pts = data.map(d => [X(d.x), Y(d.y)]);
  const line = smooth(pts), area = `${line}L${pts[pts.length - 1][0].toFixed(1)} ${H - b}L${pts[0][0].toFixed(1)} ${H - b}Z`;
  let grid = '';
  for (let i = 0; i < 3; i++) { const v = y0 + (y1 - y0) * (i / 2) * .8 + (y1 - y0) * .1, yy = Y(v); grid += `<line x1="${l}" x2="${W - r}" y1="${yy}" y2="${yy}" stroke="rgba(255,255,255,.06)"/><text x="${l - 8}" y="${yy + 3}" text-anchor="end">${nf(v, o.dec != null ? o.dec : 1)}</text>`; }
  const last = pts[pts.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Grafico')}">${grid}<path d="${area}" fill="var(--acc)" opacity=".1"/><path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${data.length <= 12 ? pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--bg)" stroke="var(--acc)" stroke-width="2"/>`).join('') : ''}<circle cx="${last[0]}" cy="${last[1]}" r="9" fill="var(--acc)" opacity=".2"/><circle cx="${last[0]}" cy="${last[1]}" r="4.5" fill="var(--acc)"/><text x="${l}" y="${H - 6}">${esc(o.xa || '')}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${esc(o.xb || '')}</text></svg>`;
}
function spark(vals) {
  if (!vals || vals.length < 2) return '';
  const W = 112, H = 56, mn = Math.min(...vals), mx = Math.max(...vals), rg = (mx - mn) || 1;
  const pts = vals.map((v, i) => [4 + i / (vals.length - 1) * (W - 12), 6 + (1 - (v - mn) / rg) * (H - 16)]);
  const l = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${smooth(pts)}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round"/><circle cx="${l[0]}" cy="${l[1]}" r="4" fill="var(--acc)"/></svg>`;
}
function ring(pct, size, sw, col) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--s3)" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col || 'var(--acc)'}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - clamp(pct, 0, 1))).toFixed(2)}"/></svg>`;
}

/* ---------- caricamento dati ---------- */
const ck = n => `coach.cache.${n}.${S.chi || 'x'}`;
function normStato(r) {
  const p = r.peso || (r.peso = {});
  p.oggi = !!(p.data_ultimo && p.data_ultimo === r.data);
  r.pasti = r.pasti || []; r.integratori = r.integratori || []; r.avvisi = r.avvisi || [];
  const sd = r.seduta = r.seduta || {}; sd.esercizi = sd.esercizi || [];
  return r;
}
async function loadStato(silent) {
  if (!silent) { S.loading = !S.stato; }
  const r = await call('stato');
  if (r.auth) { S.authErr = r.errore; S.loading = false; S.err = r; render(true); return; }
  if (r.ok) {
    normStato(r); S.authErr = null; S.stato = r; S.chi = r.chi || S.chi; S.err = null; S.offline = false; S.loading = false;
    document.body.classList.toggle('debby', S.chi === 'debby');
    if (S.ui.cseg == null) S.ui.cseg = G() ? 'menu' : 'oggi';
    save(ck('stato'), r); ensureSess();
    if (G() && !S.cron && !S.cronLoading) { S.cronLoading = true; loadCron().then(() => { S.cronLoading = false; render(true); }); }
  } else {
    S.loading = false;
    const c = load(ck('stato'), null) || load('coach.cache.stato.x', null);
    if (!S.stato && c) { S.stato = c; S.chi = c.chi || S.chi; document.body.classList.toggle('debby', S.chi === 'debby'); S.offline = true; if (S.ui.cseg == null) S.ui.cseg = G() ? 'menu' : 'oggi'; ensureSess(); }
    else if (!S.stato) S.err = r; else S.offline = !!r.rete;
  }
  render(true); rerenderLayers();
}
async function loadMenu() {
  S.menuLoading = !S.menu; S.menuErr = null; if (S.tab === 'cucina') render(true);
  const r = await call('menu');
  if (r.ok) {
    /* adattamento: giorno è un numero, il nome è in nome_giorno; i pasti senza titolo non ci sono; fonte 'scelta' = alternativa scelta */
    const oggiD = S.stato && S.stato.data;
    (r.giorni || []).forEach(d => { d.sigla = String(d.nome_giorno || '').slice(0, 3); d.giorno = d.data; d.passato = !!(oggiD && d.data < oggiD); d.pasti = (d.pasti || []).filter(p => p.titolo); d.pasti.forEach(p => { p.scelta = p.fonte === 'scelta' ? p.codice : null; p.alternative = p.alternative || []; }); });
    S.menu = r; save(ck('menu'), r); if (S.ui.day == null) { const i = (r.giorni || []).findIndex(d => d.oggi || d.data === (S.stato && S.stato.data)); S.ui.day = i < 0 ? 0 : i; } }
  else { const c = load(ck('menu'), null); if (c && !S.menu) S.menu = c; else if (!S.menu) S.menuErr = r; }
  S.menuLoading = false; if (S.tab === 'cucina') render(true);
}
async function loadSpesa() {
  S.spesaLoading = !S.spesa; S.spesaErr = null; if (S.tab === 'cucina') render(true);
  const r = await call('spesa');
  if (r.ok) { S.spesa = r; save(ck('spesa'), r); }
  else { const c = load(ck('spesa'), null); if (c && !S.spesa) S.spesa = c; else if (!S.spesa) S.spesaErr = r; }
  S.spesaLoading = false; if (S.tab === 'cucina') render(true);
}
async function loadCron() {
  const r = await call('cronologia', {giorni: 30});
  if (r.ok) {
    /* il backend manda peso_max / rip_al_max per ogni giorno: l'app usa peso / rip */
    r.pesi = r.peso || [];
    r.esercizi = (r.esercizi || []).map(x => ({nome: x.nome, punti: (x.punti || []).map(q => ({data: q.data, peso: q.peso_max, rip: q.rip_al_max}))}));
    S.cron = r; save(ck('cron'), r); } else { const c = load(ck('cron'), null); if (c) S.cron = c; else S.cronErr = r; }
  rerenderLayers();
}

/* ---------- viste ---------- */
const greet = () => { const h = hour(); return h < 5 ? 'Ancora in piedi' : h < 12 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'; };
const skel = (h, c = '') => `<div class="sk ${c}" style="height:${h}px"></div>`;
function errCard(msg, act) {
  if (S.authErr) return `<div class="card err-card"><div class="art">${ic('info', 28)}</div><h2>Questo link non va</h2><p>${esc(S.authErr)}${/riapri/i.test(S.authErr) ? '' : ' Riapri l\'app dal tasto del bot, oppure chiedi a Giorgio il link giusto.'}</p></div>`;
  return `<div class="card err-card"><div class="art">${ic('wifi', 28)}</div><h2>Non riesco a collegarmi</h2><p>${esc(msg || 'Sembra che la linea non ci sia. Quello che hai segnato resta sul telefono e parte appena torna.')}</p><button class="btn pri" data-act="${act || 'retry'}">Riprova</button></div>`;
}
const slotName = s => ({colazione: 'Colazione', pranzo: 'Pranzo', spuntino: 'Spuntino', cena: 'Cena', merenda: 'Merenda'}[s] || (s ? s[0].toUpperCase() + s.slice(1) : ''));
const trendArr = p => Array.isArray(p.trend7) ? p.trend7.filter(v => v != null) : ((S.cron && S.cron.pesi) ? S.cron.pesi.slice(-7).map(x => x.peso) : []);

function vOggi() {
  if (S.loading && !S.stato) return `<div class="enter" style="display:flex;flex-direction:column;gap:16px"><div class="sk l" style="width:40%"></div>${skel(34, 'l')}${skel(92)}${skel(240)}${skel(160)}${skel(120)}</div>`;
  if (!S.stato) return errCard(null, 'retry');
  const st = S.stato, g = G(), sd = st.seduta || {}, sess = S.sess;
  const name = st.nome || (g ? 'Giorgio' : 'Debby');
  let lateNotte = false;
  let h = `<div class="enter">`;
  h += `<header class="hd"><div><div class="date">${esc(fdate(st.data, {weekday: 'long', day: 'numeric', month: 'long'}))}</div><h1>${greet()}, ${esc(name)}</h1>${st.saluto && !/^\s*buon/i.test(st.saluto) ? `<p class="sub">${esc(st.saluto)}</p>` : ''}</div></header>`;
  (st.avvisi || []).forEach(a => { if (a && a.testo) h += `<div class="banner">${esc(a.testo)}</div>`; });
  if (S.offline) h += `<div class="banner">Sei senza linea: ti faccio vedere l'ultima versione. Quello che segni parte appena torna.</div>`;
  /* peso */
  if (g && st.peso) {
    const p = st.peso, tr = trendArr(p), has = p.ultimo != null;
    const diff = has && p.ieri != null ? Math.round((p.ultimo - p.ieri) * 10) / 10 : null;
    h += `<section class="weight"><div><div class="lbl">${p.oggi ? 'Peso di oggi' : 'Ultimo peso segnato'}</div><button class="big" data-act="peso-open" aria-label="Scrivi il peso"><span class="num" ${has ? '' : 'style="color:var(--tx3)"'}>${has ? nf(p.ultimo, 1) : '–'}</span><span class="unit">kg</span></button><div class="meta">${typeof p.trend7 === 'number' ? `<span class="delta">Media 7 giorni ${nf(p.trend7, 1)} kg</span>` : ''}${diff != null ? `<span class="delta">${diff === 0 ? 'Uguale a ieri' : (diff < 0 ? '−' : '+') + nf(Math.abs(diff), 1) + ' kg da ieri'}</span>` : ''}<button class="link" data-act="andamento">${ic('chart', 18)}&nbsp;Andamento</button></div></div>${spark(tr)}</section>`;
    if (!p.oggi) h += `<div class="weight-cta"><button class="btn block" data-act="peso-open" style="color:var(--acc)">Segna il peso di oggi</button></div>`;
  }
  /* notte */
  if (g) {
    const sk = load(`coach.matt.skip.${S.chi}.${st.data}`, false), m = st.mattina || {};
    if (m.fatta) { const v = m.valori || {}; const bits = [v.ore_sonno != null ? `${nf(v.ore_sonno, 1)} h di sonno` : null, v.energia != null ? `energia ${v.energia} su 5` : null].filter(Boolean);
      h += `<section class="card notte-done" style="margin-top:20px"><div class="t">${ic('moon', 18)}&nbsp; Notte segnata${bits.length ? ' · ' + esc(bits.join(' · ')) : ''}</div><button class="link" data-act="mat-edit">Cambia</button></section>`;
    } else if (sk) h += `<section class="card notte-done" style="margin-top:20px"><div class="t">Notte non segnata</div><button class="link" data-act="mat-edit">Segna ora</button></section>`;
    else if (hour() < 11) h += matCard();
    else lateNotte = true;
  }
  /* allenamento */
  h += heroWO(st);
  h += `<button class="card tight" data-act="piano" style="width:100%;margin-top:12px;display:flex;align-items:center;gap:16px;text-align:left;min-height:64px"><span class="badge-ok" style="background:var(--acc-soft);color:var(--acc)">${ic('plan', 22)}</span><span style="flex:1"><b style="font-size:16px">Piano di oggi</b><br><span class="small">Allenamento, cibo e movimento spiegati bene</span></span>${ic('chev', 20)}</button>`;
  if (lateNotte) h += matCard();
  /* cucina per Debby */
  if (!g) {
    const cu = (st.cucina && st.cucina.oggi) || [];
    h += `<div class="sec-t"><span>Cucina di oggi</span><button class="link" data-act="tab" data-t="cucina">Apri</button></div>`;
    h += cu.length ? `<div class="card" style="padding:8px 20px">${cu.map(m => `<div class="mrow" style="padding:14px 0"><div class="top"><span class="slot">${esc(slotName(m.slot))}</span><span class="nums">${esc(m.ora_cucina || m.ora_pasto || m.ora || '')}</span></div><h3 style="font-size:17px;margin:2px 0 0">${esc(m.titolo)}</h3></div>`).join('')}</div>` : `<div class="card small">Per oggi non c'è niente da preparare.</div>`;
  }
  /* pasti */
  if (g) {
    const pa = st.pasti || [];
    h += `<div class="sec-t"><span>I tuoi pasti di oggi</span><button class="link" data-act="tab" data-t="cucina">Menu</button></div>`;
    h += pa.length ? `<div class="hscroll">${pa.map(mealCard).join('')}</div>` : `<div class="card small">Oggi non c'è un menu pronto. Scrivi nella sezione Chiedi cosa hai mangiato e lo segno.</div>`;
    const t = st.totali || {}, pp = t.proteine_obiettivo ? clamp(t.proteine_mangiate / t.proteine_obiettivo, 0, 1) : 0, kp = t.kcal_obiettivo ? clamp(t.kcal_mangiate / t.kcal_obiettivo, 0, 1) : 0;
    h += `<section class="card" style="margin-top:12px"><div class="rings"><div class="ring">${ring(pp, 116, 10)}<div class="c"><b>${nf(t.proteine_mangiate || 0, 0)}</b><span>g proteine</span></div></div><div class="bars"><div class="row"><div class="lab"><span>Proteine</span><span><b>${nf(t.proteine_mangiate || 0, 0)}</b> / ${nf(t.proteine_obiettivo || 0, 0)} g</span></div><div class="bar acc"><i style="width:${pp * 100}%"></i></div></div><div class="row"><div class="lab"><span>Calorie</span><span><b>${nfg(t.kcal_mangiate || 0)}</b> / ${nfg(t.kcal_obiettivo || 0)}</span></div><div class="bar"><i style="width:${kp * 100}%"></i></div></div></div></div><p class="small mut" style="margin-top:16px">Conto solo quello che hai segnato come mangiato.</p></section>`;
    h += `<section class="card tight" style="margin-top:12px;display:flex;align-items:center;gap:16px"><div style="flex:1"><b style="font-size:16px">Hai mangiato fuori piano?</b><p class="small" style="margin-top:2px">Scrivimi cosa e vediamo con calma come sistemare.</p></div><button class="btn" data-act="sgarro">Ho sgarrato</button></section>`;
    const ig = st.integratori || [];
    if (ig.length) { const sup = load(`coach.supp.${S.chi}.${st.data}`, {});
      h += `<div class="sec-t"><span>Integratori</span></div><div class="supp">${ig.map((x, i) => { const on = sup[i] != null ? sup[i] : x.preso; return `<button class="chip ${on ? 'on' : ''}" data-act="supp" data-i="${i}" aria-pressed="${on}"><span class="tick">${on ? ic('check', 12, 3) : ''}</span>${esc(x.nome)} <small>${esc(x.ora || '')}</small></button>`; }).join('')}</div>`; }
  }
  if (g && hour() >= 17) {
    const ch = load(`coach.chiusa.${S.chi}.${st.data}`, false);
    h += ch ? `<section class="card notte-done" style="margin-top:12px"><div class="t">${ic('moon', 18)}&nbsp; Giornata chiusa</div></section>` : `<section class="card tight" style="margin-top:12px;display:flex;align-items:center;gap:16px"><div style="flex:1"><b style="font-size:16px">Chiudi la giornata</b><p class="small" style="margin-top:2px">Come va la pancia stasera? Ci metti un attimo.</p></div><button class="btn" data-act="chiudi-open">Chiudi</button></section>`;
  }
  /* settimana */
  const w = st.settimana || {}, prev = w.sedute_previste || 0, fat = w.sedute_fatte || 0;
  h += `<div class="week"><div class="segs">${Array.from({length: Math.max(prev, fat, 1)}, (_, i) => `<i class="${i < fat ? 'f' : ''}"></i>`).join('')}</div><div class="t"><b>${fat}</b> su ${prev} sedute</div></div>`;
  return h + `</div>`;
}
function heroWO(st) {
  const sd = st.seduta || {}, sess = S.sess;
  if (!sd.oggi) return `<section class="card" style="margin-top:20px"><div class="wo-done"><span class="badge-ok" style="background:var(--s3);color:var(--tx2)">${ic('moon', 22)}</span><div><h3>Oggi si riposa</h3><p class="small">${sd.prossima && sd.prossima.titolo ? 'Prossima seduta: ' + esc(sd.prossima.titolo) + '. ' : ''}Se hai voglia, puoi comunque fare qualcosa a modo tuo.</p></div></div><button class="btn block" style="margin-top:16px" data-act="tab" data-t="allena">Allenamento libero</button></section>`;
  if (sd.gia_fatta || (sess && sess.finished)) return `<section class="card" style="margin-top:20px"><div class="wo-done"><span class="badge-ok">${ic('check', 22, 2.4)}</span><div><h3>Seduta di oggi fatta</h3><p class="small">${esc(sd.titolo || '')}. Ora recupera bene.</p></div></div></section>`;
  const ex = exList().length ? exList() : (sd.esercizi || []);
  const started = sess && sess.started;
  const nota = {recupero: 'Giornata di recupero: leggero, senza spingere', scarico: 'Settimana di scarico: pesi più bassi per ricaricare', 'prima volta': 'Prima volta con questa scheda: i pesi li scegli tu'}[sd.nota];
  return `<section class="wo-hero"><div class="k">Allenamento di oggi</div><h2>${esc(sd.titolo)}</h2><div class="meta">${sd.durata_min ? sd.durata_min + ' minuti · ' : ''}${ex.length} esercizi</div>${nota ? `<span class="note">${esc(nota)}</span>` : ''}<ul>${ex.slice(0, 4).map(e => `<li><span>${esc(e.nome)}</span><span>${e.serie || (e.s && e.s.sets.length) || ''} × ${e.rip_min}${e.rip_max !== e.rip_min ? '–' + e.rip_max : ''}</span></li>`).join('')}${ex.length > 4 ? `<li><span>e altri ${ex.length - 4}</span><span></span></li>` : ''}</ul><button class="btn dark big block" data-act="go-allena">${started ? 'Riprendi' : 'Inizia'}</button></section>`;
}
function matCard() {
  const m = S.ui.mat, W = {sonno: ['Agitato', 'Poco', 'Così così', 'Buono', 'Profondo'], energia: ['Scarico', 'Bassa', 'Normale', 'Buona', 'Carico'], umore: ['Giù', 'Basso', 'Normale', 'Buono', 'Alla grande']};
  const row = (k, lab) => `<div class="rate"><div class="rl"><span>${lab}</span><span style="color:var(--acc)">${m[k] ? W[k][m[k] - 1] : ''}</span></div><div class="dots">${[1, 2, 3, 4, 5].map(i => `<button class="dot ${m[k] === i ? 'on' : ''}" data-act="mat-r" data-k="${k}" data-v="${i}" aria-label="${lab} ${i} su 5">${i}</button>`).join('')}</div></div>`;
  const any = Object.values(m).some(v => v != null);
  return `<section class="card notte" style="margin-top:20px"><h3>Com'è andata la notte?</h3><p class="small">Un tocco per riga. Puoi saltare quando vuoi.</p><div class="hours"><div class="small" style="font-weight:600">Ore di sonno</div><div style="display:flex;align-items:center;gap:8px"><button class="step-sm" data-act="mat-ore" data-d="-0.5" aria-label="Meno ore">${ic('minus', 20)}</button><div class="val">${m.ore == null ? '–' : nf(m.ore, 1)} <i>h</i></div><button class="step-sm" data-act="mat-ore" data-d="0.5" aria-label="Più ore">${ic('plus', 20)}</button></div></div>${row('sonno', 'Sonno')}${row('energia', 'Energia')}${row('umore', 'Umore')}<div style="display:flex;gap:8px;margin-top:20px"><button class="btn ghost" data-act="mat-skip">Salta oggi</button><button class="btn pri" style="flex:1" data-act="mat-save" ${any ? '' : 'disabled'}>Segna</button></div></section>`;
}
function mealCard(m) {
  const stl = {ok: 'ok', cambiato: 'cambiato', saltato: 'saltato'}[m.stato] || '';
  const stx = {ok: `${ic('check', 14, 2.6)} Mangiato`, cambiato: `${ic('pen', 14, 2.2)} Scritto a mano`, saltato: 'Saltato', da_fare: 'Da segnare'}[m.stato] || 'Da segnare';
  return `<button class="meal ${stl}" data-act="meal-open" data-slot="${esc(m.slot)}"><span class="slot">${esc(slotName(m.slot))}${m.ora ? ' · ' + esc(m.ora) : ''}</span><h3>${esc(m.titolo)}</h3><span class="ing">${esc((m.ingredienti || []).map(i => `${i.nome} ${i.g} g`).join(' · '))}</span><span class="foot"><span class="nums">${m.kcal != null ? nfg(m.kcal) + ' <span>kcal</span>' : '<span>kcal da stimare</span>'}${m.proteine != null ? ' · ' + nf(m.proteine, 0) + ' <span>g prot.</span>' : ''}</span><span class="st">${stx}</span></span></button>`;
}

/* ---- allenamento ---- */
function sessStats() {
  const L = exList(); let vol = 0, sets = 0; const rec = [];
  L.forEach(e => {
    const d = e.s.sets.filter(x => x.done && x.peso != null); sets += e.s.sets.filter(x => x.done).length;
    d.forEach(x => vol += x.peso * x.rip * (e.per_lato ? 2 : 1));
    if (e.ultima && d.length) {
      const b = d.reduce((a, x) => (x.peso > a.peso || (x.peso === a.peso && x.rip > a.rip)) ? x : a, d[0]);
      if (b.peso > e.ultima.peso || (b.peso === e.ultima.peso && b.rip > e.ultima.rip)) rec.push({nome: e.nome, peso: b.peso, rip: b.rip, nuovo_peso: b.peso > e.ultima.peso});
    }
  });
  const min = S.sess.started ? Math.max(1, Math.round((Date.now() - S.sess.started) / 60000)) : null;
  return {vol, sets, rec: rec.slice(0, 3), min, esercizi: L.filter(e => doneCount(e) > 0).length};
}
function vAllena() {
  if (S.loading && !S.stato) return `<div class="enter" style="display:flex;flex-direction:column;gap:16px">${skel(64)}${skel(76)}${skel(76)}${skel(76)}${skel(76)}</div>`;
  if (!S.stato) return errCard(null, 'retry');
  const st = S.stato, sd = st.seduta, s = S.sess, L = exList();
  if ((sd.gia_fatta || s.finished) && !s.reopen) return `<div class="enter"><div class="empty"><div class="art">${ic('check', 32, 2.4)}</div><h2>Seduta di oggi fatta</h2><p>Hai chiuso ${esc(sd.titolo || 'la seduta')}. Se vuoi aggiungere ancora qualcosa, puoi riaprirla.</p><button class="btn" data-act="reopen">Riapri la seduta</button></div></div>`;
  const nd = L.filter(e => ['done', 'skip'].includes(exState(e))).length, pct = L.length ? nd / L.length : 0;
  const nota = {recupero: 'Giornata di recupero: tieni tutto leggero, nessuno sforzo extra.', scarico: 'Settimana di scarico: pesi più bassi per far ripartire il corpo.', 'prima volta': 'Prima volta con questa scheda: i pesi li scegli tu, con calma.'}[sd.nota];
  let h = `<div class="enter"><div class="wo-head"><div><div class="date">${esc(fdate(st.data, {weekday: 'long'}))}</div><h1>${esc(sd.oggi ? sd.titolo : 'Allenamento libero')}</h1>${s.started ? `<div class="elapsed" id="elapsed">${elapsedTxt()}</div>` : `<div class="elapsed">${sd.durata_min ? sd.durata_min + ' minuti circa' : 'A modo tuo'}</div>`}</div><div class="prog">${ring(pct, 64, 6)}<b>${nd}/${L.length}</b></div></div>`;
  if (nota) h += `<div class="note-pill">${ic('info', 20)}<span>${esc(nota)}</span></div>`;
  if (!L.length) h += `<div class="empty"><div class="art">${ic('bil', 30)}</div><h2>Parti da quello che vuoi</h2><p>Oggi non c'è una scheda. Aggiungi un esercizio scrivendo il nome e segna le serie.</p></div>`;
  else h += `<div class="exrows">${L.map((e, i) => {
    const sx = exState(e), dc = doneCount(e);
    const ds = e.s.skipped ? 'Saltato' : `${e.s.sets.length} serie · ${e.rip_min}${e.rip_max !== e.rip_min ? '–' + e.rip_max : ''} rip${e.ultima ? ' · ultima ' + kgf(e.ultima.peso) + '×' + e.ultima.rip : (e.prima_volta ? ' · prima volta' : '')}`;
    const c = sx === 'done' ? ic('check', 20, 2.6) : (dc ? `${dc}/${e.s.sets.length}` : (i + 1));
    return `<div style="display:flex;align-items:center;gap:4px"><button class="exrow ${sx}" data-act="ex-open" data-id="${esc(e.id)}"><span class="st-c">${c}</span><span class="tx"><div class="nm">${esc(e.nome)}</div><div class="ds">${esc(ds)}</div></span>${S.ui.reorder ? '' : ic('chev', 20)}</button>${S.ui.reorder ? `<div class="mv"><button data-act="mv" data-id="${esc(e.id)}" data-d="-1" aria-label="Sposta su">${ic('up', 18)}</button><button data-act="mv" data-id="${esc(e.id)}" data-d="1" aria-label="Sposta giù">${ic('down', 18)}</button></div>` : ''}</div>`;
  }).join('')}</div>`;
  h += `<div class="wo-tools"><button class="chip" data-act="add-ex">${ic('plus', 18)} Aggiungi esercizio</button>${L.length > 1 ? `<button class="chip ${S.ui.reorder ? 'on' : ''}" data-act="reorder">${ic('sort', 18)} ${S.ui.reorder ? 'Fatto' : 'Cambia ordine'}</button>` : ''}</div>`;
  const any = L.some(e => doneCount(e) > 0);
  h += `<div style="margin-top:32px">${!s.started ? `<button class="btn pri big block" data-act="ex-start">Inizia${L.length ? '' : ' con un esercizio'}</button>` : `<button class="btn ${any ? 'pri' : 'ghost'} big block" data-act="fine-open">${nd === L.length && L.length ? 'Concludi la seduta' : (any ? 'Concludi qui' : 'Chiudi senza segnare')}</button>`}</div>`;
  return h + `</div>`;
}
const elapsedTxt = () => { if (!S.sess || !S.sess.started) return ''; const m = Math.floor((Date.now() - S.sess.started) / 60000); return `In corso da ${m < 1 ? 'meno di un minuto' : m + ' min'}`; };

/* ---- cucina ---- */
const dispMeal = m => m;
function vCucina() {
  const g = G(); const segs = g ? [['menu', 'Menu'], ['spesa', 'Spesa']] : [['oggi', 'Oggi da preparare'], ['menu', 'Menu'], ['spesa', 'Spesa']];
  if (!segs.some(x => x[0] === S.ui.cseg)) S.ui.cseg = segs[0][0];
  const seg = S.ui.cseg;
  let h = `<div class="enter"><header class="hd"><div><div class="date">${g ? 'Mangiare bene' : 'Per Giorgio'}</div><h1>${g ? 'Pasti' : 'Cucina'}</h1></div></header><div class="seg" role="tablist">${segs.map(s => `<button class="${s[0] === seg ? 'on' : ''}" role="tab" aria-selected="${s[0] === seg}" data-act="cseg" data-s="${s[0]}">${s[1]}</button>`).join('')}</div>`;
  if (seg === 'oggi') {
    const cu = (S.stato && S.stato.cucina && S.stato.cucina.oggi) || [];
    h += cu.length ? cu.map(m => `<section class="prep"><div class="when">${esc(m.ora_cucina || m.ora_pasto || m.ora || '')}</div><div class="slot">${esc(slotName(m.slot))}${m.ora_pasto ? ' · a tavola alle ' + esc(m.ora_pasto) : ''}${m.minuti ? ' · ' + m.minuti + ' minuti' : ''}</div><h3>${esc(m.titolo)}</h3><ul>${(m.ingredienti || []).map(i => `<li><span>${esc(i.nome)}</span><b>${i.g} g</b></li>`).join('')}</ul>${m.cottura ? `<p class="small" style="margin-top:12px;font-size:15px;line-height:1.5;color:var(--tx2)">${esc(m.cottura)}</p>` : ''}${m.kcal != null ? `<p class="small" style="margin-top:12px">${nfg(m.kcal)} kcal · ${nf(m.proteine || 0, 0)} g di proteine</p>` : ''}</section>`).join('') : `<div class="empty"><div class="art">${ic('fork', 30)}</div><h2>Niente da preparare</h2><p>Per oggi non ci sono pasti di Giorgio da cucinare.</p></div>`;
  } else if (seg === 'menu') h += vMenu();
  else h += vSpesa();
  return h + `</div>`;
}
function vMenu() {
  if (S.menuLoading && !S.menu) return `<div style="display:flex;flex-direction:column;gap:16px;margin-top:20px">${skel(68)}${skel(120)}${skel(120)}</div>`;
  if (S.menuErr && !S.menu) return errCard(null, 'retry-menu');
  const m = S.menu; if (!m || m.manca_menu || !(m.giorni || []).length) return `<div class="empty"><div class="art">${ic('fork', 30)}</div><h2>Il menu non c'è ancora</h2><p>Quando il piano della settimana sarà pronto lo trovi qui. Intanto puoi chiedere un'idea nella sezione Chiedi.</p><button class="btn" data-act="tab" data-t="chiedi">Chiedi un'idea</button></div>`;
  const di = clamp(S.ui.day || 0, 0, m.giorni.length - 1), d = m.giorni[di];
  let h = `<div class="days">${m.giorni.map((x, i) => `<button class="dayb ${i === di ? 'on' : ''} ${x.oggi ? 'today' : ''}" data-act="day" data-i="${i}"><small>${esc(x.sigla)}</small><b>${x.data ? +x.data.slice(8) : ''}</b></button>`).join('')}</div>`;
  let tk = 0, tp = 0;
  h += `<div style="margin-top:8px">${(d.pasti || []).map(p0 => {
    const p = dispMeal(p0); tk += p.kcal || 0; tp += p.proteine || 0; const key = d.giorno + '|' + p.slot, open = S.ui.openAlt === key;
    return `<div class="mrow"><div class="top"><span class="slot">${esc(slotName(p.slot))}${p.ora ? ' · ' + esc(p.ora) : ''}</span><span class="nums">${G() && p.kcal != null ? nfg(p.kcal) + ' kcal' : ''}${G() && p.proteine != null ? ' · ' + nf(p.proteine, 0) + ' g prot.' : ''}</span></div><h3>${esc(p.titolo)}</h3><div class="ing-l">${(p.ingredienti || []).map(i => `<span>${esc(i.nome)} <b>${i.g} g</b></span>`).join('')}</div>${G() && (p0.alternative || []).length && !d.passato ? `<div class="alt"><button class="chip" data-act="alt" data-k="${esc(key)}">${ic('swap', 18)} ${open ? 'Chiudi' : 'Cambia piatto'}</button>${open ? `<div class="altlist"><button class="altb on" data-act="alt-now"><span>${esc(p0.titolo)}<small>Quello di adesso</small></span>${ic('check', 20, 2.6)}</button>${p0.alternative.map(a => ` <button class="altb" data-act="alt-pick" data-d="${esc(d.giorno)}" data-s="${esc(p0.slot)}" data-c="${esc(a.codice)}"><span>${esc(a.titolo)}<small>${a.kcal != null ? nfg(a.kcal) + ' kcal · ' + nf(a.proteine || 0, 0) + ' g prot.' : ''}</small></span></button>`).join('')}</div>` : ''}</div>` : ''}</div>`;
  }).join('')}</div>${G() ? `<div class="daytot"><span>Totale del giorno</span><b>${nfg(tk)} kcal · ${nf(tp, 0)} g prot.</b></div>` : ''}`;
  return h;
}
const qtSpesa = v => { const c = v.confezioni_testo || '', g = v.grammi != null && v.grammi !== '' ? nfg(v.grammi) + ' g' : ''; return !c ? g : (/\d\s*(g|kg|ml|l)\b/i.test(c) || !g ? c : c + ' · ' + g); };
function spesaStats() { const s = S.spesa; let n = 0, t = 0; (s.gruppi || []).forEach(g => g.voci.forEach(v => { t++; if (v.preso) n++; })); return {n, t}; }
function vSpesa() {
  if (S.spesaLoading && !S.spesa) return `<div style="display:flex;flex-direction:column;gap:12px;margin-top:20px">${skel(48)}${skel(64)}${skel(64)}${skel(64)}${skel(64)}</div>`;
  if (S.spesaErr && !S.spesa) return errCard(null, 'retry-spesa');
  const s = S.spesa; if (!s || s.manca_menu || !(s.gruppi || []).length) return `<div class="empty"><div class="art">${ic('plan', 30)}</div><h2>La spesa nasce dal menu</h2><p>Appena c'è il menu della settimana, qui compare la lista già fatta, con i grammi giusti.</p></div>`;
  const {n, t} = spesaStats();
  return `<div class="sp-top"><div class="row"><b>${n === t ? 'Spesa fatta, tutto in carrello' : `${n} di ${t} nel carrello`}</b><button class="chip" data-act="share">${ic('share', 18)} Condividi</button></div><div class="bar acc"><i style="width:${t ? n / t * 100 : 0}%"></i></div></div>` +
    s.gruppi.map(g => `<section class="rep"><h3>${esc(g.reparto)}</h3>${g.voci.map(v => `<button class="sitem ${v.preso ? 'on' : ''}" data-act="spunta" data-v="${esc(v.chiave || v.nome)}" aria-pressed="${!!v.preso}"><span class="cb">${ic('check', 16, 3)}</span><span class="tx"><div class="nm">${esc(v.nome)}</div><div class="qt">${esc(qtSpesa(v))}</div>${v.alternativa ? `<div class="al">Se manca: ${esc(v.alternativa)}</div>` : ''}</span></button>`).join('')}</section>`).join('');
}

/* ---- chiedi ---- */
function chatHTML() {
  const m = S.chat;
  if (!m.length && !S.typing) return `<div class="empty" style="padding:32px 8px 0"><div class="art">${ic('chat', 30)}</div><h2>Chiedimi quello che vuoi</h2><p>Pasti, pesi, un dubbio su un esercizio. Scrivi come parli.</p></div>`;
  return m.map((x, i) => `<div class="msg ${x.r === 'u' ? 'u' : 'c'} ${x.err ? 'err' : ''}">${esc(x.t)}${x.retry ? `<div style="margin-top:12px"><button class="chip" data-act="chat-retry" data-i="${i}">Riprova</button></div>` : ''}</div>`).join('') + (S.typing ? `<div class="msg c"><span class="typing"><i></i><i></i><i></i></span></div>` : '');
}
function vChiedi() {
  const sug = G() ? ['Cosa mangio stasera?', 'Posso scambiare il pranzo?', 'Sono stanco, alleggerisco la seduta?', 'Che peso uso alla panca?'] : ['Come si fa l\'hip thrust?', 'Posso saltare una serie?', 'Cosa preparo per Giorgio stasera?'];
  return `<div class="enter"><header class="hd"><div><div class="date">Il tuo coach</div><h1>Chiedi</h1></div></header><div class="sugg">${sug.map(s => `<button class="chip" data-act="sugg" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div><div class="mic-hint">${ic('mic', 18)} Puoi dettare con il microfono della tastiera.</div><div class="chat" id="chat">${chatHTML()}</div><div class="chat-pad"></div></div><div class="composer"><div class="in"><textarea id="q" rows="1" placeholder="Scrivi qui…" aria-label="Scrivi al coach" enterkeyhint="send"></textarea><button class="send" id="send" data-act="send" aria-label="Invia" disabled>${ic('send', 22, 2.2)}</button></div></div>`;
}
function updateChat() { const c = $('#chat'); if (c) { c.innerHTML = chatHTML(); window.scrollTo({top: document.body.scrollHeight, behavior: 'smooth'}); } }

/* ---------- pagine a schermo intero ---------- */
const BUILTIN = ['Panca piana', 'Panca inclinata con manubri', 'Croci ai cavi', 'Lento avanti con manubri', 'Alzate laterali', 'Push down al cavo', 'Trazioni alla sbarra', 'Lat machine', 'Rematore con bilanciere', 'Rematore ai cavi', 'Pulley', 'Curl con manubri', 'Curl con bilanciere EZ', 'Squat', 'Leg press', 'Leg extension', 'Leg curl', 'Stacco rumeno', 'Stacco da terra', 'Hip thrust', 'Affondi', 'Calf in piedi', 'Face pull', 'Crunch ai cavi', 'Plank', 'Dip alle parallele', 'Camminata inclinata', 'Corsa leggera'];
const knownNames = () => { const s = new Set(BUILTIN); (S.stato.seduta.esercizi || []).forEach(e => { s.add(e.nome); (e.alternative || []).forEach(a => s.add(a)); }); ((S.cron && S.cron.esercizi) || []).forEach(e => s.add(e.nome)); return [...s]; };
const stp = (e, i, f) => {
  const x = e.s.sets[i], v = x[f], p = f === 'peso';
  const disp = v == null ? '–' : (p && bodyW(e) && v === 0 ? 'Libero' : (p ? kgf(v) : v));
  const d = `data-ex="${esc(e.id)}" data-i="${i}" data-f="${f}"`;
  return `<div class="stp"><button class="pm" data-act="step" data-hold ${d} data-d="-1" aria-label="${p ? 'Meno peso' : 'Meno ripetizioni'}">${ic('minus', 26, 2.2)}</button><button class="mid ${v == null ? 'empty-v' : ''}" data-act="kp" ${d} aria-label="${p ? 'Scrivi il peso' : 'Scrivi le ripetizioni'}"><b data-val="${esc(e.id)}-${i}-${f}">${disp}</b><span>${p ? esc(unitLabel(e)) : 'ripetizioni'}</span></button><button class="pm" data-act="step" data-hold ${d} data-d="1" aria-label="${p ? 'Più peso' : 'Più ripetizioni'}">${ic('plus', 26, 2.2)}</button></div>`;
};
const PAGES = {
  ex(id) {
    const e = getEx(id); if (!e) return '';
    const L = exList(), idx = L.findIndex(x => x.id === id), next = L[idx + 1], ai = activeIdx(e), n = e.s.sets.length;
    const rec = e.recupero_sec ? 'recupero ' + (e.recupero_sec >= 60 ? mmss(e.recupero_sec) + ' min' : e.recupero_sec + ' s') : '';
    const meta = [e.extra ? 'Fuori scheda' : esc(e.attrezzo || ''), `${n} serie`, `${e.rip_min}${e.rip_max !== e.rip_min ? '–' + e.rip_max : ''} rip`, rec].filter(Boolean);
    const first = e.prima_volta || (e.extra && e.peso_suggerito == null) || (e.s.nome);
    let h = `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Indietro">${ic('back', 22)}</button><span class="small">Esercizio ${idx + 1} di ${L.length}</span><span style="width:48px"></span></div>`;
    h += `<div class="ex-t"><h1>${esc(e.nome)}</h1></div><div class="ex-meta">${meta.join(' · ')}</div>`;
    if (e.ultima) h += `<div class="last"><div><div class="l">Ultima volta</div><b>${kgf(e.ultima.peso)} kg × ${e.ultima.rip}</b></div><span class="small" style="margin-left:auto">${esc(fdate(e.ultima.data))}</span></div>`;
    if (first && !e.s.sets.some(x => x.peso != null)) h += `<div class="first">${e.s.nome ? 'Esercizio cambiato: scegli tu il peso, parti leggero e senti come va.' : (e.extra ? 'Qui decidi tutto tu: scrivi il peso che usi e vai.' : 'Prima volta con questo esercizio: scegli tu il peso. Parti leggero, senti come va e ti segno tutto.')}</div>`;
    h += `<div class="sets">`;
    e.s.sets.forEach((x, i) => {
      const unit = x.peso == null ? '–' : (bodyW(e) && x.peso === 0 ? 'corpo libero' : kgf(x.peso) + ' kg');
      if (i !== ai) h += `<button class="srow ${x.done ? 'done' : ''} ${S.ui.pop === e.id + '-' + i ? 'pop' : ''}" data-act="set-edit" data-ex="${esc(e.id)}" data-i="${i}"><span class="n">${x.done ? ic('check', 16, 3) : i + 1}</span><span class="v"><b>${unit}</b> × <b>${x.rip}</b></span><span class="small mut">${x.done ? 'Tocca per cambiare' : 'Da fare'}</span></button>`;
      else {
        const dn = x.done;
        h += `<div class="active"><div class="ah"><b>Serie ${i + 1} di ${n}</b><span>obiettivo ${e.rip_min}${e.rip_max !== e.rip_min ? '–' + e.rip_max : ''}${e.rir != null ? ' · te ne restano ' + e.rir : ''}</span></div>${stp(e, i, 'peso')}${stp(e, i, 'rip')}<button class="btn pri big block" data-act="set-done" data-ex="${esc(e.id)}" data-i="${i}" style="margin-top:8px">${ic('check', 24, 2.6)} ${dn ? 'Salva la modifica' : 'Serie fatta'}</button>${n > 1 ? `<div style="text-align:center;margin-top:4px"><button class="link" data-act="del-set" data-ex="${esc(e.id)}" data-i="${i}" style="color:var(--tx3)">Togli questa serie</button></div>` : ''}</div>`;
      }
    });
    h += `</div><div class="tools"><button class="chip" data-act="add-set" data-ex="${esc(e.id)}">${ic('plus', 18)} Serie</button><button class="chip" data-act="sub" data-ex="${esc(e.id)}">${ic('swap', 18)} Sostituisci</button>${e.cue || e.errore ? `<button class="chip" data-act="how" data-ex="${esc(e.id)}">${ic('info', 18)} Come si fa</button>` : ''}<button class="chip ${e.s.nota || e.s.dolore ? 'on' : ''}" data-act="nota" data-ex="${esc(e.id)}">${ic('pen', 18)} Nota o dolore</button></div></div></div>`;
    const all = doneCount(e) >= n;
    h += `<div class="pg-bar"><div class="row"><button class="btn ghost big" data-act="ex-skip" data-ex="${esc(e.id)}" style="padding:0 20px">${e.s.skipped ? 'Riprendi' : 'Salta'}</button><button class="btn ${all || e.s.skipped ? 'pri' : ''} big" style="flex:1" data-act="ex-next" data-ex="${esc(e.id)}">${next ? 'Prossimo esercizio' : 'Vai alla fine'} ${ic('chev', 20, 2.4)}</button></div></div>`;
    return h;
  },
  fine() {
    const s = S.sess, st = sessStats();
    if (s.closed) return `<div class="pg-scroll"><div class="pg-in" style="text-align:center"><div class="done-art">${ic('check', 48, 2.6)}</div><h1>Seduta chiusa</h1><p class="sub" style="max-width:300px;margin:8px auto 0">${st.sets} serie, ${nfg(st.vol)} kg sollevati. Ci vediamo alla prossima.</p>${queue.length ? `<p class="small mut" style="margin-top:16px">Ancora sul telefono: parte appena torna la linea.</p>` : ''}</div></div><div class="pg-bar"><button class="btn pri big block" data-act="fine-home">Torna a Oggi</button></div>`;
    const empty = st.sets === 0;
    let h = `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Torna alla seduta">${ic('back', 22)}</button></div><div class="fine-hero"><div class="date">${esc(S.stato.seduta.titolo || 'Allenamento libero')}</div><h1>${empty ? 'Nessuna serie segnata' : (st.rec.length ? 'Seduta con record' : 'Seduta fatta')}</h1><p class="sub">${empty ? 'Puoi chiudere lo stesso o tornare indietro a segnare.' : 'Ecco cosa hai messo insieme oggi.'}</p></div>`;
    if (!empty) h += `<div class="stats"><div class="stat"><b>${nfg(st.vol)}<i>kg</i></b><span>volume totale sollevato</span></div><div class="stat"><b>${st.sets}</b><span>serie fatte</span></div><div class="stat"><b>${st.min || '–'}<i>min</i></b><span>durata</span></div></div>`;
    st.rec.forEach(r => h += `<div class="rec"><span class="tr">${ic('cup', 24, 2)}</span><div><b>${esc(r.nome)}</b><span>${r.nuovo_peso ? 'Nuovo massimo' : 'Una ripetizione in più'}: ${kgf(r.peso)} kg × ${r.rip}</span></div></div>`);
    h += `<div class="sec-t" style="margin-top:32px"><span>Quanto è stata dura? (se vuoi)</span></div><div class="voto">${[['facile', 'Facile'], ['giusta', 'Giusta'], ['dura', 'Dura'], ['limite', 'Al limite']].map(v => `<button class="${s.voto === v[0] ? 'on' : ''}" data-act="voto" data-v="${v[0]}" aria-pressed="${s.voto === v[0]}" style="font-size:16px">${v[1]}</button>`).join('')}</div><textarea class="field" id="fine-nota" rows="2" placeholder="Una nota, se ti va" style="margin-top:12px">${esc(s.nota || '')}</textarea></div></div>`;
    if (!(inTG && !s.closed)) h += `<div class="pg-bar"><button class="btn pri big block" data-act="close_seduta">Chiudi la seduta</button></div>`;
    return h;
  },
  andamento() {
    let h = `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Indietro">${ic('back', 22)}</button></div><div class="fine-hero"><div class="date">Ultimi 30 giorni</div><h1>Andamento</h1></div><div class="seg"><button class="${S.ui.sem === 'peso' ? 'on' : ''}" data-act="sem" data-s="peso">Peso</button><button class="${S.ui.sem === 'carichi' ? 'on' : ''}" data-act="sem" data-s="carichi">Carichi</button></div>`;
    if (!S.cron) h += S.cronErr ? errCard(null, 'retry-cron') : `<div style="display:flex;flex-direction:column;gap:12px;margin-top:20px">${skel(60)}${skel(190)}</div>`;
    else if (S.ui.sem === 'peso') {
      const p = (S.cron.pesi || []);
      if (p.length < 2) h += `<div class="empty"><p>Servono almeno due pesi per disegnare la linea. Segna il peso qualche mattina e torna qui.</p></div>`;
      else { const d = p.map(x => ({x: dateOf(x.data).getTime() / 864e5, y: x.peso})), last = p[p.length - 1], first = p[0], diff = Math.round((last.peso - first.peso) * 10) / 10, mn = Math.min(...p.map(x => x.peso));
        h += `<div style="margin-top:24px"><div class="big-n">${nf(last.peso, 1)}<i>kg</i></div><p class="small" style="margin-top:8px">${diff === 0 ? 'Uguale a 30 giorni fa' : (diff < 0 ? '−' : '+') + nf(Math.abs(diff), 1) + ' kg in 30 giorni'} · minimo ${nf(mn, 1)} kg</p></div>${lineChart(d, {xa: fdate(first.data), xb: fdate(last.data), label: 'Peso negli ultimi 30 giorni'})}`; }
    } else {
      const E = (S.cron.esercizi || []).filter(x => (x.punti || []).length);
      if (!E.length) h += `<div class="empty"><p>Appena hai qualche seduta segnata, qui vedi come salgono i carichi.</p></div>`;
      else { const ci = clamp(S.ui.cronEx, 0, E.length - 1), x = E[ci], pu = x.punti;
        h += `<div class="chips" style="margin-top:20px">${E.map((o, i) => `<button class="chip ${i === ci ? 'on' : ''}" data-act="cex" data-i="${i}">${esc(o.nome)}</button>`).join('')}</div>`;
        const l = pu[pu.length - 1];
        h += `<div style="margin-top:24px"><div class="big-n">${kgf(l.peso)}<i>kg</i></div><p class="small" style="margin-top:8px">ultima volta, ${l.rip} ripetizioni</p></div>${pu.length > 1 ? lineChart(pu.map(q => ({x: dateOf(q.data).getTime() / 864e5, y: q.peso})), {xa: fdate(pu[0].data), xb: fdate(l.data), dec: 1, label: 'Carico ' + x.nome}) : ''}<ul class="hist">${pu.slice().reverse().map(q => `<li><span>${esc(fdate(q.data))}</span><b>${kgf(q.peso)} kg × ${q.rip}</b></li>`).join('')}</ul>`; }
    }
    return h + `</div></div>`;
  },
  piano() {
    let h = `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Indietro">${ic('back', 22)}</button></div><div class="fine-hero"><div class="date">${esc(fdate(S.stato.data, {weekday: 'long', day: 'numeric', month: 'long'}))}</div><h1>Piano di oggi</h1></div>`;
    const p = S.piano;
    if (!p) h += S.pianoErr ? errCard(null, 'retry-piano') : `<div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">${skel(150)}${skel(150)}${skel(110)}</div>`;
    else {
      const nz = x => x == null ? null : (typeof x === 'string' ? {testo: x} : x);
      let secs = Array.isArray(p.sezioni) ? p.sezioni.map(x => ({...nz(x), ico: x.tipo})) : [['allenamento', 'bil'], ['alimentazione', 'fork'], ['movimento', 'clock']].map(([k, i]) => nz(p[k]) ? {...nz(p[k]), ico: i, tipo: k} : null).filter(Boolean);
      const defT = {allenamento: 'Allenamento', alimentazione: 'Alimentazione', movimento: 'Movimento'};
      h += secs.length ? secs.map(s => `<section class="card" style="margin-top:12px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:8px"><span class="badge-ok" style="background:var(--acc-soft);color:var(--acc);width:40px;height:40px">${ic({allenamento: 'bil', alimentazione: 'fork', movimento: 'clock'}[s.tipo || s.ico] || 'info', 20)}</span><h2>${esc(s.titolo || defT[s.tipo] || '')}</h2></div>${s.testo ? `<p style="font-size:16px;line-height:1.55;color:var(--tx2)">${esc(s.testo)}</p>` : ''}${(s.punti || []).length ? `<ul class="lst">${s.punti.map(q => `<li><span>${esc(q)}</span></li>`).join('')}</ul>` : ''}</section>`).join('') : `<div class="empty"><p>Il piano di oggi non è pronto. Riprova tra poco.</p></div>`;
    }
    return h + `</div></div>`;
  }
};

/* ---------- tab e render ---------- */
function drawTabs() {
  const T3 = G() ? ['fork', 'Pasti'] : ['fork', 'Cucina'];
  const tabs = [['oggi', 'oggi', 'Oggi'], ['allena', 'bil', 'Allenamento'], ['cucina', T3[0], T3[1]], ['chiedi', 'chat', 'Chiedi']];
  $('#tabs').innerHTML = `<div class="bar">${tabs.map(t => `<button class="tab" data-act="tab" data-t="${t[0]}" ${S.tab === t[0] ? 'aria-current="page"' : ''}>${ic(t[1], 24)}<span>${t[2]}</span></button>`).join('')}</div>`;
}
function render(keep) {
  if (keep && S.tab === 'chiedi' && $('#q')) return;
  const v = $('#view'), y = window.scrollY;
  v.innerHTML = {oggi: vOggi, allena: vAllena, cucina: vCucina, chiedi: vChiedi}[S.tab]();
  if (keep && v.firstElementChild) v.firstElementChild.classList.remove('enter');
  if (keep) window.scrollTo(0, y);
  drawTabs(); document.title = 'Coach';
}
function sheetSet(html) { const sh = topSheet(); if (sh) $('.sheet', sh.el).innerHTML = `<div class="grab"></div>${html}`; }

/* ---------- tastierino ---------- */
let KP = null;
const kpHTML = () => { const o = KP.o, stp_ = o.step; return `<h2 style="text-align:center;font-size:15px;color:var(--tx2);font-weight:600">${esc(o.titolo)}</h2><div class="kp-disp"><b id="kp-v">${esc(KP.buf || '0')}</b><span>${esc(o.unit)}</span></div><div class="kp-fine"><button class="chip" data-act="kp-adj" data-d="${-stp_}">${ic('minus', 16, 2.4)} ${nf(stp_, 2)}</button><button class="chip" data-act="kp-adj" data-d="${stp_}">${ic('plus', 16, 2.4)} ${nf(stp_, 2)}</button></div><div class="kp">${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => `<button data-act="kp-key" data-k="${k}">${k}</button>`).join('')}<button data-act="kp-key" data-k="," ${o.dec ? '' : 'disabled style="opacity:.3"'}>,</button><button data-act="kp-key" data-k="0">0</button><button data-act="kp-key" data-k="del" aria-label="Cancella">⌫</button></div><div class="btns"><button class="btn pri big" data-act="kp-ok">Fatto</button></div>`; };
function openKeypad(o) { KP = {buf: o.value == null ? '' : String(o.value).replace('.', ','), fresh: o.value != null, o}; sheet(kpHTML(), {onClose: () => KP = null}); }
const kpNum = () => parseFloat((KP.buf || '').replace(',', '.'));
const kpShow = () => { const el = $('#kp-v'); if (el) el.textContent = KP.buf || '0'; };

/* ---------- azioni ---------- */
const A = {};
A.retry = () => { S.err = null; S.loading = true; render(); loadStato(); };
A['retry-menu'] = () => loadMenu(); A['retry-spesa'] = () => loadSpesa();
A['retry-cron'] = () => { S.cronErr = null; rerenderLayers(); loadCron(); };
A['retry-piano'] = () => { S.pianoErr = null; rerenderLayers(); loadPiano(); };
A.flush = () => { retryN = 0; flush(); toast('Provo a inviare…'); };
A.pop = () => popLayer();
A.tab = t => {
  const nt = t.dataset.t; layers.slice().forEach(() => { const L = layers.pop(); L.el.remove(); }); lock(); syncBack(); clearMain();
  const same = S.tab === nt; S.tab = nt; window.scrollTo(0, same ? window.scrollY : 0); render(same);
  if (nt === 'cucina') { if (S.ui.cseg === 'menu' && !S.menu) loadMenu(); if (S.ui.cseg === 'spesa') loadSpesa(); }
  if ((nt === 'oggi' || nt === 'allena') && !same && !queue.length) loadStato(true);
  if (nt === 'chiedi') { const c = load(`coach.chat.${S.chi}`, []); if (!S.chat.length) S.chat = c; updateChat(); }
};
/* peso */
A['peso-open'] = () => {
  const p = S.stato.peso;
  openKeypad({titolo: 'Il tuo peso di stamattina', unit: 'kg', value: p.ultimo, dec: true, step: 0.1, onSave: v => {
    v = Math.round(v * 10) / 10; if (!p.oggi && p.ultimo != null) p.ieri = p.ultimo;
    p.ultimo = v; p.oggi = true; if (Array.isArray(p.trend7)) p.trend7 = [...p.trend7.slice(-6), v];
    enqueue('peso', {peso: v}, 'peso'); hap('ok'); toast(`Peso segnato: ${nf(v, 1)} kg`); render(true);
  }});
};
A.andamento = () => { pushPage('andamento'); loadCron(); };
A.sem = t => { S.ui.sem = t.dataset.s; rerenderLayers(); };
A.cex = t => { S.ui.cronEx = +t.dataset.i; hap('sel'); rerenderLayers(); };
/* notte */
A['mat-r'] = t => { const k = t.dataset.k, v = +t.dataset.v; S.ui.mat[k] = S.ui.mat[k] === v ? null : v; hap('sel'); render(true); };
A['mat-ore'] = t => { const m = S.ui.mat; m.ore = m.ore == null ? 7 : clamp(m.ore + (+t.dataset.d), 0, 14); hap('sel'); render(true); };
A['mat-save'] = () => {
  const m = S.ui.mat, b = {}; Object.keys(m).forEach(k => { if (m[k] != null) b[k === 'ore' ? 'ore_sonno' : k] = m[k]; });
  S.stato.mattina = {fatta: true, valori: b}; enqueue('mattina', b, 'mattina'); hap('ok'); toast('Notte segnata'); render(true);
};
A['mat-skip'] = () => { save(`coach.matt.skip.${S.chi}.${S.stato.data}`, true); render(true); };
A['mat-edit'] = () => { const m = S.stato.mattina; save(`coach.matt.skip.${S.chi}.${S.stato.data}`, false); const v = (m && m.valori) || {}; S.ui.mat = {ore: v.ore_sonno != null ? v.ore_sonno : null, sonno: v.sonno || null, energia: v.energia || null, umore: v.umore || null}; S.stato.mattina = {fatta: false}; render(true); };
A['go-allena'] = () => { A.tab({dataset: {t: 'allena'}}); };
A.piano = () => { pushPage('piano'); loadPiano(); };
function adaptPiano(p) {
  const L = t => String(t || '').split('\n').map(x => x.replace(/^[\s•·-]+/, '').trim()).filter(Boolean);
  const sez = [], al = p.allenamento || {};
  const rip = e => `${e.serie} × ${e.rip_min}${e.rip_max !== e.rip_min ? '–' + e.rip_max : ''}`;
  if (al.oggi) {
    sez.push({tipo: 'allenamento', titolo: al.titolo || 'Allenamento', testo: `${al.durata_min ? 'Circa ' + al.durata_min + ' minuti. ' : ''}${al.nota_testo || al.descrizione || ''}`.trim(), punti: (al.esercizi || []).map(e => `${e.nome}: ${rip(e)}`)});
    const rs = L(al.riscaldamento); if (rs.length) sez.push({tipo: 'movimento', titolo: rs[0].replace(/^[^\wÀ-ÿ]+/, ''), testo: '', punti: rs.slice(1)});
    const df = L(al.defaticamento); if (df.length) sez.push({tipo: 'movimento', titolo: 'Alla fine', testo: df[0].replace(/^[^\wÀ-ÿ]+/, ''), punti: df.slice(1)});
  } else sez.push({tipo: 'allenamento', titolo: 'Allenamento', testo: al.prossima && al.prossima.titolo ? `Oggi niente pesi. La prossima seduta è «${al.prossima.titolo}».` : 'Oggi niente pesi.'});
  const al2 = p.alimentazione;
  if (al2) {
    sez.push({tipo: 'alimentazione', titolo: 'Alimentazione', testo: `Obiettivo di oggi: ${nfg(al2.kcal_obiettivo || 0)} kcal e ${nf(al2.proteine_obiettivo || 0, 0)} g di proteine.${al2.nota_correzione ? ' ' + al2.nota_correzione : ''}`, punti: (al2.pasti || []).map(m => `${slotName(m.slot)} ${m.ora || ''}: ${m.titolo}${m.kcal != null ? ' (' + nfg(m.kcal) + ' kcal)' : ''}`)});
    if ((al2.regole || []).length) sez.push({tipo: 'alimentazione', titolo: 'Regole di oggi', testo: '', punti: al2.regole});
  }
  if (p.cucina && (p.cucina.oggi || []).length) sez.push({tipo: 'alimentazione', titolo: 'Da cucinare per Giorgio', testo: '', punti: p.cucina.oggi.map(m => `${m.ora_cucina || m.ora_pasto || ''} · ${m.titolo}${m.minuti ? ' (' + m.minuti + ' min)' : ''}`)});
  const mv = p.movimento; if (mv) sez.push({tipo: 'movimento', titolo: 'Movimento', testo: `${mv.camminata_min ? 'Una camminata di ' + mv.camminata_min + ' minuti. ' : ''}${mv.quando || ''}`.trim()});
  if ((p.integratori || []).length) sez.push({tipo: 'movimento', titolo: 'Integratori', testo: '', punti: p.integratori.map(i => `${i.nome} · ${i.ora || ''}`)});
  if ((p.abitudini || []).length) sez.push({tipo: 'movimento', titolo: 'Abitudini', testo: '', punti: p.abitudini.map(a => `${a.titolo}${a.orario ? ' (' + a.orario + ')' : ''}${a.testo ? ': ' + a.testo : ''}`)});
  return {ok: true, sezioni: sez};
}
async function loadPiano() {
  const k = `coach.piano.${S.chi}.${S.stato.data}`; if (!S.piano) { const c = load(k, null); if (c) S.piano = c; }
  const r = await call('piano_giorno');
  if (r.ok) { S.piano = adaptPiano(r); save(k, S.piano); } else if (!S.piano) S.pianoErr = r;
  rerenderLayers();
}
/* integratori */
A.supp = t => {
  const k = `coach.supp.${S.chi}.${S.stato.data}`, sup = load(k, {}), i = +t.dataset.i, it = S.stato.integratori[i], cur = sup[i] != null ? sup[i] : !!it.preso;
  if (it.chiave) {
    /* quelli con una chiave (jyseleca, mesavancol) si segnano sul coach; il coach non permette di toglierli da qui */
    if (cur) { toast('Già segnato. Per toglierlo scrivimelo in Chiedi.'); return; }
    sup[i] = true; save(k, sup); it.preso = true; hap('ok'); enqueue('integratore', {nome: it.chiave}, 'int:' + it.chiave); render(true); return;
  }
  sup[i] = !cur; save(k, sup); hap('light'); render(true);
};
/* pasti */
let MS = null;
const mealSheetHTML = m => {
  if (MS.mode === 'write') return `<h2>Cosa hai mangiato?</h2><p class="small">Scrivi come ti viene, anche a voce con la tastiera. Se non metti i grammi, non conto calorie e proteine: non voglio inventarle.</p><textarea class="field" id="meal-txt" rows="3" style="margin-top:16px" placeholder="Per esempio: pasta al pomodoro, circa un piatto e una mela">${esc(MS.txt || '')}</textarea><div class="btns"><button class="btn pri big" data-act="meal-save-write">Salva</button><button class="btn ghost" data-act="meal-back">Indietro</button></div>`;
  return `<div class="small mut">${esc(slotName(m.slot))}${m.ora ? ' · ' + esc(m.ora) : ''}</div><h2>${esc(m.titolo)}</h2><ul class="lst">${(m.ingredienti || []).map(i => `<li><span>${esc(i.nome)}</span><span>${i.g} g</span></li>`).join('')}</ul><p class="small" style="margin-top:12px">${m.kcal != null ? nfg(m.kcal) + ' kcal · ' + nf(m.proteine || 0, 0) + ' g di proteine' : 'Calorie non calcolate per questo pasto'}</p><div class="btns"><button class="btn pri big" data-act="meal-set" data-e="ok">${ic('check', 22, 2.6)} Mangiato</button><div class="btns row"><button class="btn" data-act="meal-write">L'ho cambiato</button><button class="btn" data-act="meal-set" data-e="saltato">Saltato</button></div></div>`;
};
A['meal-open'] = t => { const m = S.stato.pasti.find(x => x.slot === t.dataset.slot); MS = {slot: m.slot, mode: 'menu', txt: ''}; sheet(mealSheetHTML(m), {onClose: () => MS = null}); };
A['meal-write'] = () => { MS.mode = 'write'; sheetSet(mealSheetHTML(null)); setTimeout(() => { const t = $('#meal-txt'); t && t.focus(); }, 300); };
A['meal-back'] = () => { MS.mode = 'menu'; sheetSet(mealSheetHTML(S.stato.pasti.find(x => x.slot === MS.slot))); };
function setMeal(slot, esito, txt) {
  const m = S.stato.pasti.find(x => x.slot === slot), t = S.stato.totali;
  if (m.stato === 'ok' && m.kcal != null) { t.kcal_mangiate -= m.kcal; t.proteine_mangiate -= (m.proteine || 0); }
  if (esito === 'ok' && m.kcal != null) { t.kcal_mangiate += m.kcal; t.proteine_mangiate += (m.proteine || 0); }
  m.stato = esito; save(ck('stato'), S.stato);
  const b = {slot, esito}; if (txt) b.testo_libero = txt;   enqueue('pasto', b, 'pasto:' + slot);
}
A['meal-set'] = t => { const sl = MS.slot, e = t.dataset.e; popLayer(); setMeal(sl, e); hap(e === 'ok' ? 'ok' : 'light'); toast(e === 'ok' ? 'Segnato come mangiato' : 'Segnato come saltato'); render(true); };
A['meal-save-write'] = () => { const x = ($('#meal-txt').value || '').trim(); if (!x) { toast('Scrivi cosa hai mangiato'); return; } const sl = MS.slot; popLayer(); setMeal(sl, 'cambiato', x); hap('ok'); toast('Scritto. Calorie non stimate.'); render(true); };
/* chiudi la giornata */
let CH = null;
const chHTML = () => `<h2>Com'è la pancia stasera?</h2><p class="small">Scegli come stai. I passi, se li sai, li segno insieme.</p><div class="chips" style="margin-top:16px">${[['0', 'Benissimo'], ['1', 'Un po\' gonfia'], ['2', 'Gonfia'], ['3', 'Molto gonfia']].map(x => `<button class="chip ${CH.p === x[0] ? 'on' : ''}" data-act="ch-p" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><input class="field" id="ch-passi" inputmode="numeric" pattern="[0-9]*" placeholder="Passi di oggi (se vuoi)" style="margin-top:16px" value="${esc(CH.passi || '')}"><div class="btns"><button class="btn pri big" data-act="ch-ok" ${CH.p == null ? 'disabled' : ''}>Chiudi la giornata</button></div>`;
A['chiudi-open'] = () => { CH = {p: null, passi: ''}; sheet(chHTML(), {onClose: () => CH = null}); };
A['ch-p'] = t => { CH.p = t.dataset.v; hap('sel'); const v = ($('#ch-passi') || {}).value; CH.passi = v || ''; sheetSet(chHTML()); };
A['ch-ok'] = () => {
  const v = ($('#ch-passi') || {}).value, n = parseInt(String(v || '').replace(/\D/g, ''), 10), b = {pancia: CH.p}; if (n > 0) b.passi = n;
  popLayer(); save(`coach.chiusa.${S.chi}.${S.stato.data}`, true); enqueue('chiudi', b, 'chiudi'); hap('ok'); toast('Giornata chiusa'); render(true);
};
/* ho sgarrato */
let SG = null;
const sgHTML = () => {
  if (SG.res) { const r = SG.res, passi = (r.passi || []).map(p => typeof p === 'string' ? {testo: p} : p), ico = {pasti: 'fork', movimento: 'clock', allenamento: 'bil'};
    return `<h2>Tranquillo, si sistema</h2><p style="font-size:16px;line-height:1.55;color:var(--tx2);margin-top:8px">${esc(r.riepilogo || r.testo || r.messaggio || '')}</p>${r.stima && r.stima.nota ? `<p class="small mut" style="margin-top:12px">${esc(r.stima.nota)}</p>` : ''}<div style="margin-top:20px;display:flex;flex-direction:column;gap:8px">${passi.map(p => `<div class="card tight" style="display:flex;gap:16px"><span class="badge-ok" style="background:var(--acc-soft);color:var(--acc);width:40px;height:40px">${ic(ico[p.tipo] || 'info', 20)}</span><div><b>${esc(p.titolo || '')}</b><p class="small" style="margin-top:2px;font-size:15px">${esc(p.testo || '')}</p></div></div>`).join('')}</div><div class="btns"><button class="btn pri big" data-act="pop">Ok, grazie</button></div>`; }
  return `<h2>Cosa hai mangiato?</h2><p class="small">Scrivi libero, anche a voce con la tastiera. Nessun giudizio: ti dico solo come proseguire.</p><textarea class="field" id="sg-t" rows="3" style="margin-top:16px" placeholder="Meglio con i grammi. Per esempio: 200 g di pizza e 330 ml di birra">${esc(SG.txt)}</textarea>${SG.err ? `<div class="banner">${esc(SG.err)}</div>` : ''}<div class="btns"><button class="btn pri big" data-act="sg-go" ${SG.loading ? 'disabled' : ''}>${SG.loading ? 'Ci penso un attimo…' : 'Dimmi cosa fare dopo'}</button></div>`;
};
function adaptComp(r) {
  const T = {pasto: ['pasti', 'Con il cibo'], movimento: ['movimento', 'Movimento'], allenamento: ['allenamento', 'Allenamento']};
  const su = r.surplus_kcal;
  const riep = su == null ? '' : (su > 0 ? `Con quello che hai aggiunto, oggi arrivi a circa ${nfg(su)} kcal sopra l'obiettivo.` : 'Con quello che hai aggiunto sei dentro l\'obiettivo di oggi.');
  return {riepilogo: riep, passi: (r.azioni || []).map(a => ({tipo: (T[a.tipo] || [])[0], titolo: (T[a.tipo] || [])[1] || '', testo: a.testo}))};
}
A.sgarro = () => { SG = {txt: '', loading: false, res: null, err: null}; sheet(sgHTML(), {onClose: () => SG = null}); };
A['sg-go'] = async () => {
  const x = ($('#sg-t') || {}).value; SG.txt = (x || '').trim(); if (!SG.txt) { toast('Scrivi cosa hai mangiato'); return; }
  SG.loading = true; SG.err = null; sheetSet(sgHTML());
  const r = await call('compensa', {testo_libero: SG.txt}); if (!SG) return; SG.loading = false;
  if (r.ok && r.serve) SG.err = (r.azioni && r.azioni[0] && r.azioni[0].testo) || 'Mi servono i grammi di quello che hai mangiato.';
  else if (r.ok) SG.res = adaptComp(r); else SG.err = r.rete ? 'Non riesco a collegarmi. Il testo resta qui: riprova tra poco.' : (r.errore || 'Non sono riuscito a rispondere. Riprova.');
  sheetSet(sgHTML());
};
/* allenamento */
A['ex-start'] = () => { const s = S.sess; if (!s.started) { s.started = Date.now(); saveSess(); } const L = exList(), n = L.find(e => exState(e) === 'todo') || L[0]; if (n) pushPage('ex', n.id); else A['add-ex'](); render(true); };
A['ex-open'] = t => { const s = S.sess; if (!s.started) { s.started = Date.now(); saveSess(); } pushPage('ex', t.dataset.id); };
A.reopen = () => { S.sess.reopen = true; S.sess.finished = false; S.sess.closed = false; saveSess(); render(true); };
A.reorder = () => { S.ui.reorder = !S.ui.reorder; render(true); };
A.mv = t => { const o = S.sess.order, i = o.indexOf(t.dataset.id), j = i + (+t.dataset.d); if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; saveSess(); hap('sel'); render(true); };
A['add-ex'] = () => {
  sheet(`<h2>Aggiungi un esercizio</h2><p class="small">Scrivi il nome, anche se non è in scheda.</p><input class="field" id="ax-in" autocomplete="off" placeholder="Per esempio: Curl con manubri" style="margin-top:16px"><div id="ax-sug"></div>`);
  axSug(''); setTimeout(() => { const t = $('#ax-in'); t && t.focus(); }, 320);
};
function axSug(q) {
  const el = $('#ax-sug'); if (!el) return; const ql = q.trim().toLowerCase();
  const m = knownNames().filter(n => !ql || n.toLowerCase().includes(ql)).slice(0, 5);
  el.innerHTML = `${m.map(n => `<button class="opt" data-act="ax-pick" data-n="${esc(n)}">${esc(n)}${ic('plus', 20)}</button>`).join('')}${ql && !m.some(n => n.toLowerCase() === ql) ? `<button class="opt" style="border-color:var(--acc-line)" data-act="ax-pick" data-n="${esc(q.trim())}">Aggiungi «${esc(q.trim())}»${ic('plus', 20)}</button>` : ''}`;
}
A['ax-pick'] = t => {
  const nome = t.dataset.n, id = 'x' + uid(), s = S.sess;
  s.extras[id] = {id, nome, attrezzo: 'libero', per_lato: false, serie: 3, rip_min: 8, rip_max: 12, rir: null, recupero_sec: 90, peso_suggerito: null, prima_volta: false, ultima: null, cue: null, errore: null, alternative: [], gradino_kg: 2.5};
  s.ex[id] = {sets: makeSets(s.extras[id]), skipped: false, nota: '', dolore: false, nome: null, active: null}; s.order.push(id); if (!s.started) s.started = Date.now(); saveSess();
  popLayer(); hap('ok'); render(true); pushPage('ex', id);
};
const stepVal = (e, i, f, d) => {
  const x = e.s.sets[i]; if (f === 'peso' && x.peso == null) return A.kp({dataset: {ex: e.id, i, f}});
  const st = f === 'peso' ? (e.gradino_kg || 2.5) : 1; x[f] = clamp(Math.round(((x[f] || 0) + d * st) * 100) / 100, 0, f === 'peso' ? 999 : 99);
  const el = $(`[data-val="${e.id}-${i}-${f}"]`); if (el) el.textContent = f === 'peso' && bodyW(e) && x[f] === 0 ? 'Libero' : (f === 'peso' ? kgf(x[f]) : x[f]);
  hap('sel'); saveSess();
};
A.step = t => { const e = getEx(t.dataset.ex); if (e) stepVal(e, +t.dataset.i, t.dataset.f, +t.dataset.d); };
A.kp = t => {
  const e = getEx(t.dataset.ex), i = +t.dataset.i, f = t.dataset.f, x = e.s.sets[i];
  openKeypad({titolo: `${e.nome} · serie ${i + 1}`, unit: f === 'peso' ? unitLabel(e) : 'ripetizioni', value: x[f], dec: f === 'peso', step: f === 'peso' ? (e.gradino_kg || 2.5) : 1, onSave: v => { x[f] = f === 'peso' ? Math.round(v * 100) / 100 : Math.round(v); saveSess(); rerenderLayers(); }});
};
A['kp-key'] = t => {
  const k = t.dataset.k; if (!KP) return;
  if (k === 'del') { KP.buf = KP.fresh ? '' : KP.buf.slice(0, -1); KP.fresh = false; }
  else if (k === ',') { if (KP.fresh) { KP.buf = ''; KP.fresh = false; } if (!KP.buf.includes(',')) KP.buf = (KP.buf || '0') + ','; }
  else { if (KP.fresh) { KP.buf = ''; KP.fresh = false; } if (KP.buf.replace(',', '').length < 5) KP.buf += k; }
  hap('sel'); kpShow();
};
A['kp-adj'] = t => { const c = kpNum(), v = isNaN(c) ? 0 : c, n = Math.max(0, Math.round((v + (+t.dataset.d)) * 100) / 100); KP.buf = String(n).replace('.', ','); KP.fresh = true; hap('sel'); kpShow(); };
A['kp-ok'] = () => { const v = kpNum(), o = KP.o; if (isNaN(v)) { popLayer(); return; } popLayer(); o.onSave(Math.max(0, v)); hap('light'); };
A['set-edit'] = t => { const e = getEx(t.dataset.ex); e.s.active = +t.dataset.i; hap('sel'); rerenderLayers(); };
function pushSerie(e, salta) {
  /* Il backend SOSTITUISCE le righe di oggi di questo esercizio con l'elenco che gli arriva: mando sempre l'elenco completo. */
  const b = (e.extra || e.s.nome) ? {esercizio_libero: e.s.nome || e.nome} : {esercizio_id: e.id};
  if (salta) b.salta = true; else b.serie = e.s.sets.filter(x => x.done).map(x => ({peso: x.peso, rip: x.rip}));
  if (e.s.nota) b.nota = e.s.nota;
  if (e.s.dolore) b.dolore = {durante: e.s.doloreN || 5};
  enqueue('serie', b, 'serie:' + e.id);
}
A['set-done'] = t => {
  const e = getEx(t.dataset.ex), i = +t.dataset.i, x = e.s.sets[i];
  if (x.peso == null) { if (bodyW(e)) x.peso = 0; else { toast('Scrivi il peso che hai usato'); return A.kp(t); } }
  const was = x.done; x.done = true; e.s.sets.forEach((y, j) => { if (j > i && !y.done && y.peso == null) y.peso = x.peso; }); const s = S.sess; if (!s.started) s.started = Date.now();
  const nx = e.s.sets.findIndex(y => !y.done); e.s.active = nx < 0 ? null : nx;
  if (!was) { hap('ok'); S.ui.pop = e.id + '-' + i; if (nx >= 0 && e.recupero_sec) startTimer(e.recupero_sec); else if (nx < 0) { stopTimer(); toast('Esercizio finito'); } } else { hap('light'); toast('Serie aggiornata'); }
  saveSess(); pushSerie(e); rerenderLayers();
};
A['add-set'] = t => { const e = getEx(t.dataset.ex), l = e.s.sets[e.s.sets.length - 1] || {peso: null, rip: e.rip_min}; e.s.sets.push({peso: l.peso, rip: l.rip, done: false}); e.s.active = e.s.sets.length - 1; saveSess(); hap('light'); rerenderLayers(); };
A['del-set'] = t => { const e = getEx(t.dataset.ex), i = +t.dataset.i; if (e.s.sets.length < 2) return; e.s.sets.splice(i, 1); e.s.active = null; saveSess(); if (e.s.sets.some(x => x.done)) pushSerie(e); hap('light'); rerenderLayers(); };
A['ex-skip'] = t => { const e = getEx(t.dataset.ex); e.s.skipped = !e.s.skipped; saveSess(); if (e.s.skipped && !e.s.sets.some(x => x.done)) pushSerie(e, true); else if (!e.s.skipped && e.s.sets.some(x => x.done)) pushSerie(e); hap('light'); if (e.s.skipped) { toast('Saltato, nessun problema'); A['ex-next'](t); } else rerenderLayers(); };
A['ex-next'] = t => {
  const L = exList(), i = L.findIndex(x => x.id === t.dataset.ex), nx = L[i + 1], top = layers[layers.length - 1];
  stopTimer();
  if (nx && top && top.name === 'ex') { top.arg = nx.id; top.el.classList.remove('in'); setTimeout(() => { renderLayer(top); const sc = $('.pg-scroll', top.el); if (sc) sc.scrollTop = 0; top.el.classList.add('in'); }, 120); }
  else { popLayer(); pushPage('fine'); }
};
A.how = t => { const e = getEx(t.dataset.ex); sheet(`<h2>${esc(e.nome)}</h2>${e.cue ? `<div class="cue"><h3>Come si fa</h3><p>${esc(e.cue)}</p></div>` : ''}${e.errore ? `<div class="cue"><h3>Errore comune</h3><p>${esc(e.errore)}</p></div>` : ''}<div class="btns"><button class="btn" data-act="pop">Ok</button></div>`); };
A.sub = t => {
  const e = getEx(t.dataset.ex), alts = (e.alternative || []);
  sheet(`<h2>Sostituisci</h2><p class="small">Scegli un'alternativa o scrivi tu l'esercizio.</p>${alts.map((a, i) => `<button class="opt" data-act="sub-pick" data-ex="${esc(e.id)}" data-n="${esc(a)}">${esc(a)}${ic('swap', 20)}</button>`).join('')}<input class="field" id="sub-in" placeholder="Scrivi tu un altro esercizio" style="margin-top:16px"><div class="btns"><button class="btn" data-act="sub-pick" data-ex="${esc(e.id)}" data-n="">Usa quello che ho scritto</button></div>`);
};
A['sub-pick'] = t => {
  const e = getEx(t.dataset.ex); let n = t.dataset.n; if (!n) n = (($('#sub-in') || {}).value || '').trim(); if (!n) { toast('Scrivi il nome'); return; }
  e.s.nome = n; e.s.sets.forEach(x => { if (!x.done) x.peso = null; }); saveSess(); popLayer(); hap('ok'); toast('Cambiato: ' + n); rerenderLayers();
};
A.nota = t => {
  const e = getEx(t.dataset.ex), d = e.s.dolore ? 1 : 0; window._dol = d; window._dolN = e.s.doloreN || null;
  sheet(`<h2>Nota o dolore</h2><p class="small">Se qualcosa ti ha dato fastidio, scrivilo: ne tengo conto per i prossimi pesi.</p><div class="chips" style="margin-top:16px"><button class="chip ${d ? '' : 'on'}" data-act="dol" data-v="0">Tutto bene</button><button class="chip ${d ? 'on' : ''}" data-act="dol" data-v="1">Fastidio o dolore</button></div><div class="chips" id="dol-n" style="margin-top:12px;${d ? '' : 'display:none'}">${[['Poco', 2], ['Medio', 5], ['Tanto', 8]].map(x => `<button class="chip ${window._dolN === x[1] ? 'on' : ''}" data-act="dol-n" data-v="${x[1]}">${x[0]}</button>`).join('')}</div><textarea class="field" id="nota-t" rows="3" style="margin-top:16px" placeholder="Per esempio: spalla destra un po' tesa">${esc(e.s.nota || '')}</textarea><div class="btns"><button class="btn pri big" data-act="nota-ok" data-ex="${esc(e.id)}">Salva</button></div>`);
};
A.dol = t => { window._dol = +t.dataset.v; $$('[data-act=dol]').forEach(b => b.classList.toggle('on', b === t)); const n = $('#dol-n'); if (n) n.style.display = window._dol ? '' : 'none'; hap('sel'); };
A['dol-n'] = t => { window._dolN = +t.dataset.v; $$('[data-act=dol-n]').forEach(b => b.classList.toggle('on', b === t)); hap('sel'); };
A['nota-ok'] = t => { const e = getEx(t.dataset.ex); e.s.nota = ($('#nota-t').value || '').trim(); e.s.dolore = !!window._dol; e.s.doloreN = e.s.dolore ? (window._dolN || 5) : null; saveSess(); if (e.s.sets.some(x => x.done)) pushSerie(e); popLayer(); toast('Nota salvata'); rerenderLayers(); };
A['tm-add'] = () => { if (T.state === 'off') return; if (T.state === 'done') { startTimer(15); return; } T.end += 15000; T.total += 15; hap('light'); tick(); };
A['tm-skip'] = () => { stopTimer(); hap('light'); };
A['fine-open'] = () => pushPage('fine');
A.voto = t => { const v = t.dataset.v; S.sess.voto = S.sess.voto === v ? null : v; saveSess(); hap('sel'); rerenderLayers(); };
A.close_seduta = () => {
  const s = S.sess; if (s.closed) return; const st = sessStats(); const b = {}; if (st.min) b.durata_min = st.min; if (s.voto) b.voto = s.voto; if (s.nota) b.nota = s.nota; if (S.stato.seduta.numero) b.numero = S.stato.seduta.numero;
  enqueue('seduta_fine', b, 'fine'); s.finished = true; s.closed = true; s.reopen = false; saveSess(); stopTimer();
  S.stato.seduta.gia_fatta = true; if (S.stato.settimana) S.stato.settimana.sedute_fatte = (S.stato.settimana.sedute_fatte || 0) + 1; save(ck('stato'), S.stato);
  hap('ok'); clearMain(); rerenderLayers();
};
A['fine-home'] = () => { A.tab({dataset: {t: 'oggi'}}); };
/* cucina */
A.cseg = t => { S.ui.cseg = t.dataset.s; hap('sel'); render(false); if (S.ui.cseg === 'menu' && !S.menu) loadMenu(); if (S.ui.cseg === 'spesa' && !queue.length) loadSpesa(); };
A.day = t => { S.ui.day = +t.dataset.i; S.ui.openAlt = null; hap('sel'); render(true); };
A.alt = t => { S.ui.openAlt = S.ui.openAlt === t.dataset.k ? null : t.dataset.k; render(true); };
A['alt-now'] = () => { S.ui.openAlt = null; render(true); };
A['alt-pick'] = t => {
  const d = S.menu.giorni.find(x => x.giorno === t.dataset.d), m = d.pasti.find(x => x.slot === t.dataset.s), c = t.dataset.c, a = m.alternative.find(x => x.codice === c);
  if (!a) return;
  /* subito sul telefono il nome nuovo; gli ingredienti arrivano dal menu rifatto appena il coach conferma */
  m.titolo = a.titolo; m.kcal = a.kcal; m.proteine = a.proteine; m.codice = c; m.scelta = c; m.ingredienti = []; save(ck('menu'), S.menu);
  enqueue('cambia_pasto', {giorno: d.data, slot: m.slot, codice: c}, 'cp:' + d.data + m.slot); hap('ok'); toast('Piatto cambiato'); S.ui.openAlt = null; render(true);
};
A.spunta = t => {
  const v = t.dataset.v; let nv; S.spesa.gruppi.forEach(g => g.voci.forEach(x => { if ((x.chiave || x.nome) === v) { x.preso = !x.preso; nv = x.preso; } }));
  save(ck('spesa'), S.spesa); enqueue('spesa_spunta', {voce: v, preso: nv}, 'sp:' + v); hap(nv ? 'light' : 'sel'); render(true);
};
A.share = () => {
  const s = S.spesa; let txt = 'Spesa della settimana\n'; s.gruppi.forEach(g => { const r = g.voci.filter(v => !v.preso); if (r.length) txt += `\n${g.reparto}\n` + r.map(v => `• ${v.nome}: ${qtSpesa(v)}`).join('\n') + '\n'; });
  if (inTG && tg.openTelegramLink) { try { tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent('Spesa della settimana') + '&text=' + encodeURIComponent(txt)); return; } catch (e) {} }
  if (navigator.share) { navigator.share({text: txt}).catch(() => {}); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Lista copiata'), () => toast('Non riesco a copiare'));
};
/* chiedi */
A.sugg = t => { const q = $('#q'); q.value = t.dataset.t; q.dispatchEvent(new Event('input',{bubbles:true})); q.focus(); };
async function sendChat(txt) {
  S.chat.push({r: 'u', t: txt}); S.typing = true; updateChat(); hap('light');
  const r = await call('chiedi', {testo: txt}); S.typing = false;
  if (r.ok && r.risposta) S.chat.push({r: 'c', t: r.risposta});
  else if (r.ok) S.chat.push({r: 'c', t: r.nota || 'Il coach ha ricevuto la domanda: la risposta arriva anche in chat.'});
  else S.chat.push({r: 'c', t: r.rete ? 'Non riesco a collegarmi in questo momento. Riprova tra poco, il messaggio non è perso.' : (r.errore || 'Non sono riuscito a rispondere. Riprova.'), err: true, retry: txt});
  save(`coach.chat.${S.chi}`, S.chat.slice(-30)); updateChat();
}
A.send = () => { const q = $('#q'), t = q.value.trim(); if (!t) return; q.value = ''; q.dispatchEvent(new Event('input',{bubbles:true})); sendChat(t); };
A['chat-retry'] = t => { const i = +t.dataset.i, m = S.chat[i]; S.chat.splice(i - 0, 1); if (S.chat[i - 1] && S.chat[i - 1].r === 'u' && S.chat[i - 1].t === m.retry) S.chat.splice(i - 1, 1); sendChat(m.retry); };

/* ---------- eventi ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  if (t.hasAttribute('data-hold') && e.detail !== 0) return;
  const fn = A[t.dataset.act]; if (fn) fn(t, e);
});
let holdT, holdI;
const holdStop = () => { clearTimeout(holdT); clearInterval(holdI); };
document.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-hold]'); if (!t) return; e.preventDefault(); holdStop();
  const fn = A[t.dataset.act]; fn(t); holdT = setTimeout(() => { holdI = setInterval(() => fn(t), 110); }, 420);
});
['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(ev => document.addEventListener(ev, holdStop, true));
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; $('#send').disabled = !t.value.trim(); }
  else if (t.id === 'ax-in') axSug(t.value);
  else if (t.id === 'fine-nota' && S.sess) { S.sess.nota = t.value; saveSess(); }
  else if (t.id === 'sg-t' && SG) SG.txt = t.value;
  else if (t.id === 'meal-txt' && MS) MS.txt = t.value;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') popLayer();
  if (e.target.id === 'q' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) A.send();
  if (e.target.id === 'ax-in' && e.key === 'Enter' && e.target.value.trim()) A['ax-pick']({dataset: {n: e.target.value.trim()}});
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !queue.length && !layers.length) loadStato(true); });
setInterval(() => { const el = $('#elapsed'); if (el) el.textContent = elapsedTxt(); }, 20000);

/* ---------- avvio ---------- */
function initTG() {
  if (!tg) return;
  try {
    tg.ready(); tg.expand();
    ['setHeaderColor', 'setBackgroundColor', 'setBottomBarColor'].forEach(f => { try { tg[f] && tg[f]('#0A0B0D'); } catch (e) {} });
    tg.disableVerticalSwipes && tg.disableVerticalSwipes();
    tg.BackButton.onClick(() => popLayer());
  } catch (e) {}
}
initTG();
document.body.classList.toggle('debby', S.chi === 'debby');
drawTabs(); render(); drawSync(); flush(); loadStato();
})();
