/* Coach — mini app. Vanilla, nessun build. Vedi README.md. */
(() => {
'use strict';
const CFG = window.COACH_CONFIG || {};
const Q = new URLSearchParams(location.search);
const CASA = window.CASA;
const tg = window.Telegram && window.Telegram.WebApp;
const inTG = !!(tg && tg.initData);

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
const hour = () => new Date().getHours();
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
  giro: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>',
  carrello: '<path d="M3 4h2.5l2.2 11h10.6l2-8H7M9.5 20v.01M17 20v.01"/>',
  casa: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9.5 20v-5h5v5"/>',
  gelo: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M12 6.5l-2.5-2M12 6.5l2.5-2M12 17.5l-2.5 2M12 17.5l2.5 2"/>',
  frigo: '<path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM6 10h12M9 6v1.5M9 13v3"/>',
  stella: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700000000000001l5.600000000000001-.7z"/>',
  due: '<circle cx="9" cy="9" r="3"/><path d="M3.500 19a5.500 5.500 0 0 1 11 0M16 6.200a3 3 0 0 1 0 5.600M17 14.200a5.500 5.500 0 0 1 3.500 4.800"/>',
  altro: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  sort: '<path d="M7 4v16M7 4 4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>'
};
const ic = (n, s = 22, w = 1.8) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- stato ---------- */
const S = {chi: null, tab: null, stato: null, cibo: null, reg: {}, err: null, loading: true, offline: false, cron: null, conto: null, t0: 0,
  chat: [], typing: false, 
  ui: {cseg: 'oggi'}};
const G = () => S.chi !== 'debby';
const layers = [];

/* ---------- UN PACCO SOLO ----------
   Tutto quello che tocchi si salva subito sul telefono. A n8n parte UN pacco: la mattina, a fine seduta, a fine spesa, quando chiudi la giornata,
   o subito se l'altro deve saperlo. Un pacco non partito parte con quello dopo. La risposta porta gia tutto aggiornato. */
const AUTH_RE = /accesso|chiave|solo per giorgio e debby|telegram/i;
const DK = 'coach2.';
let azioni = load(DK + 'azioni', []), regPend = load(DK + 'regpend', {}), delta = load(DK + 'delta', 0), inVolo = null, ancora = false, retryT = null, retryN = 0, authFail = false, attesa = null;
const adessoMs = () => Date.now() + delta;
const orologio = () => new Date();
const oggiVero = () => { const t = new Date(orologio().getTime() - 5 * 3600e3); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
const URGENTI = /^(spesa|nocu|fuori|sett)\|/, CONDIVISI = /^(spesa|nocu|fuori|sett|agg|io|casa|manca|preso|sc|sapore)\|/;
/* LA SPESA: una partenza per aprirla e una per chiuderla. Il giorno della spesa quello che tocchi sulla lista resta sul telefono e parte alla chiusura (o col primo pacco dopo). */
const spesaOra = () => S.cibo ? CASA.spesaAttiva(S.cibo, S.reg, oggiVero()) : null;
/* oggi si fa la spesa: e' il suo giorno, o e' domenica e quella della settimana dopo non e' ancora fatta */
const diSpesa = () => { const Sp = spesaOra(), o = oggiVero(); return !!Sp && !Sp.presa && (Sp.giorno === o || (CASA.wd(o) === 7 && Sp.giorno <= CASA.piuG(o, 1))); };
const conSpesa = k => { if (!/^(spesa|preso|casa|manca|sc|agg)\|/.test(k)) return false; const v = S.reg[k] && S.reg[k].v; if (k.indexOf('spesa|') === 0) return !!(v && (v.inizio || v.adesso === oggiVero())); const Sp = spesaOra(); return !!Sp && ((Sp.inizio && !Sp.presa) || diSpesa()); };
const daMandare = re => Object.keys(regPend).some(k => re.test(k) && !conSpesa(k));
const nPend = () => azioni.length + Object.keys(regPend).length;
/* scrive un registro della casa. {subito:true} = l'altro lo deve sapere adesso */
function segna(k, v, o = {}) {
  const prima = S.reg[k] ? S.reg[k].v : null, ts = Math.max(adessoMs(), S.reg[k] ? S.reg[k].ts + 1 : 0);
  S.reg[k] = {v, ts, chi: S.chi}; regPend[k] = 1; save(DK + 'reg', S.reg); save(DK + 'regpend', regPend); drawSync();
  if (o.subito || (URGENTI.test(k) && o.subito !== false)) programma(2500);
  return () => segna(k, prima, o);
}
function enqueue(ep, body, key, o = {}) {
  if (key) azioni = azioni.filter(a => a.key !== key || (inVolo && inVolo.has(a.id)));
  azioni.push({id: 'a' + Date.now().toString(36) + uid(), ep, body, key, ts: adessoMs()}); save(DK + 'azioni', azioni); drawSync();
  if (o.subito) programma(300); else if (o.fra) programma(o.fra);
}
/* una cosa fatta un altro giorno: porta la sua data */
function enqueueIl(ep, body, key, ts) { enqueue(ep, body, key); azioni[azioni.length - 1].ts = ts; save(DK + 'azioni', azioni); }
/* quello che aspetta di partire ha una seconda copia nel Telegram di chi lo usa: se il telefono si svuota non si perde. n8n riconosce i doppioni dal numero. */
const nuvola = (() => { try { return inTG && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9') ? tg.CloudStorage : null; } catch (e) { return null; } })(); let copiato = '';
function copiaFuori() { if (!nuvola || !S.chi) return; const v = azioni.length ? JSON.stringify({chi: S.chi, a: azioni}) : ''; if (v === copiato || v.length > 4000) return; copiato = v; try { nuvola.setItem('c2_attesa', v, () => {}); } catch (e) {} }
function riprendiFuori() { if (!nuvola || azioni.length || load(DK + 'visto', null)) return; try { nuvola.getItem('c2_attesa', (e, v) => { if (e || !v) return; const o = JSON.parse(v); if (o.chi !== S.chi || azioni.length || !Array.isArray(o.a)) return; azioni = o.a; save(DK + 'azioni', azioni); riapplica(S.stato); render(true); drawSync(); }); } catch (e) {} }
/* `programma`: aspetta un attimo, cosi piu tocchi vicini partono insieme */
function programma(ms) { clearTimeout(attesa); attesa = setTimeout(() => { attesa = null; sync(); }, ms); }
async function sync(o = {}) {
  if (authFail) return false; if (inVolo) { ancora = true; return false; }
  clearTimeout(attesa); attesa = null; clearTimeout(retryT);
  const az = azioni.slice(0, 60), rk = Object.keys(regPend).slice(0, 300); inVolo = new Set(az.map(a => a.id)); drawSync();
  const reg = rk.map(k => ({k, v: S.reg[k].v, ts: S.reg[k].ts})), corpo = {adesso: adessoMs(), azioni: az.map(({id, ep, body, ts}) => ({id, ep, body, ts})), reg};
  if (inTG) corpo.initData = tg.initData;
  let r; const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), az.some(a => a.ep === 'chiedi') ? 90000 : 30000);
  try {
    const f = await fetch(`${String(CFG.API_BASE).replace(/\/$/, '')}/sync`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo), signal: ctrl.signal, keepalive: !!o.uscita && JSON.stringify(corpo).length < 60000});
    r = f.ok ? await f.json().catch(() => null) : null; if (!r) r = {ok: false, rete: true, errore: 'Il servizio non risponde.'};
  } catch (e) { r = {ok: false, rete: true, errore: 'Non riesco a collegarmi.'}; } finally { clearTimeout(to); }
  inVolo = null;
  if (r.ok) {
    retryN = 0; azioni = azioni.filter(a => !az.some(x => x.id === a.id)); rk.forEach((k, i) => { if (S.reg[k] && S.reg[k].ts === reg[i].ts) delete regPend[k]; });
    save(DK + 'azioni', azioni); save(DK + 'regpend', regPend);
    (r.esiti || []).filter(e => !e.ok).forEach(e => toast(e.errore || 'Una cosa non è stata salvata.'));
    if (Math.abs(r.adesso - Date.now()) < 864e5 * 2) { delta = Math.round(r.adesso - Date.now()); if (Math.abs(delta) < 4000) delta = 0; save(DK + 'delta', delta); }
    ricevi(r); (ascolto.splice(0)).forEach(f => f(r));
  } else if (AUTH_RE.test(r.errore || '') && !r.rete) { authFail = true; S.authErr = r.errore; S.loading = false; }
  else { S.loading = false; if (!S.cibo) S.err = r; S.offline = true; retryN++; if (nPend() && retryN < 4) retryT = setTimeout(sync, Math.min(120000, 8000 * 3 ** retryN)); }
  drawSync(); render(true); rerenderLayers();
  if (r.ok && ancora) { ancora = false; if (nPend()) programma(1500); }
  return !!r.ok;
}
const ascolto = [];
function drawSync() {
  const n = nPend(), el = $('#sync'); if (!el) return;
  $$('[data-stato-sync]').forEach(x => { x.innerHTML = statoSync(); });
  el.innerHTML = n && S.offline && !inVolo ? `<button data-act="flush"><i></i>Senza linea: ${n === 1 ? '1 cosa salvata qui' : n + ' cose salvate qui'} · riprova</button>` : '';
}
const oraDi = ms => { const t = new Date(ms + 0); return `${pad(t.getHours())}:${pad(t.getMinutes())}`; };
const statoSync = () => inVolo ? 'Sto mandando…' : nPend() ? (attesa ? 'Salvato qui, parte tra poco' : 'Salvato sul telefono, parte col prossimo invio') : S.t0 ? `Tutto salvato${oggiVero() === S.sincDel ? ' alle ' + oraDi(S.sincAlle) : ''}` : '';
/* mette sul telefono la risposta e i registri */
function ricevi(r) {
  const vecchi = S.reg; const mieiPend = {}; Object.keys(regPend).forEach(k => { mieiPend[k] = vecchi[k]; });
  const N = {}; CASA.unisci(N, r.reg || []); /* quello che hai toccato mentre il pacco viaggiava vince sempre */ Object.keys(mieiPend).forEach(k => { const m = mieiPend[k]; if (m) N[k] = {...m, v: k.indexOf('spesa|') === 0 && m.v && N[k] ? {...N[k].v, ...m.v} : m.v, ts: Math.max(m.ts, N[k] ? N[k].ts + 1 : 0)}; });
  S.novita = Object.keys(N).filter(k => /^preso\|/.test(k) && N[k].v && N[k].chi && N[k].chi !== r.chi && !(vecchi[k] && vecchi[k].v)).length;
  S.reg = N; S.chi = r.chi; S.cibo = r.cibo; S.stato = normStato(r.stato); S.pal = r.palestra || null; S.storia = r.storia || {}; S.fatte = r.sedute || []; S.pesi = r.pesi || []; S.corpo = r.corpo || null; S.misure = r.misure || []; S.spie = r.spie || []; S.conto = r.conto || null; S.t0 = r.t0; S.sincAlle = Date.now(); S.sincDel = oggiVero(); S.err = null; S.authErr = null; S.offline = false; S.loading = false;
  save(DK + 'reg', N); save(DK + 'dati', {chi: r.chi, cibo: r.cibo, stato: r.stato, pal: S.pal, storia: S.storia, fatte: S.fatte, pesi: S.pesi, corpo: S.corpo, misure: S.misure, spie: S.spie, conto: S.conto, t0: r.t0, alle: S.sincAlle, del: S.sincDel}); riapplica(S.stato); vesti(); if (window.COACH.importaPonte) window.COACH.importaPonte();
}
/* quello che e' ancora da mandare si rivede subito anche dopo una risposta arrivata nel frattempo */
function riapplica(st) {
  azioni.forEach(a => { const b = a.body || {};
    if (a.ep === 'peso') { st.peso.ultimo = b.peso; st.peso.oggi = true; } else if (a.ep === 'mattina') st.mattina = {fatta: true, valori: b}; else if (a.ep === 'medicina') (st.medicine || []).forEach(m => { if (m.id === b.id) m.preso = true; }); else if (a.ep === 'chiudi') st.chiusa = true;
    else if (a.ep === 'pasto') (st.pasti || []).forEach(p => { if (p.slot === b.slot) p.stato = b.esito; }); else if (window.COACH.inAttesa && window.COACH.inAttesa[a.ep]) window.COACH.inAttesa[a.ep](b, a.ts); });
  return st;
}
/* i pasti di Giorgio seguono sempre le scelte fatte in cucina (sapore, sostituti, mangiamo fuori) */
function pastiVivi() {
  const st = S.stato; (st.pasti || []).forEach(m => { const p = CASA.pasto(S.cibo, S.reg, st.data, m.slot); if (!p) return; m.titolo = p.titolo; m.ora = p.ora || m.ora; m.menu = p.stato; m.ingredienti = p.ing.map(i => ({nome: i.nome, g: i.g})); const c = p.ing.some(i => i.orig) ? CASA.conti(S.cibo, p) : p.m; m.kcal = c && c.kcal != null ? c.kcal : null; m.proteine = c && c.proteine != null ? c.proteine : null; });
  return st.pasti || [];
}
function vesti() { document.body.classList.toggle('debby', S.chi === 'debby'); if (!S.tab) S.tab = S.chi === 'debby' ? 'cucina' : 'oggi'; if (S.cibo) S.cibo.oggi = oggiVero(); }
function daTelefono() {
  const d = load(DK + 'dati', null); S.reg = load(DK + 'reg', {}); if (!d || !d.cibo) return false;
  if (inTG) { try { const id = String((tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id) || ''); const chiEra = load(DK + 'utente', ''); if (id && chiEra && id !== chiEra) return false; if (id) save(DK + 'utente', id); } catch (e) {} }
  S.chi = d.chi; S.cibo = d.cibo; S.pal = d.pal; S.storia = d.storia || {}; S.fatte = d.fatte || []; S.pesi = d.pesi || []; S.corpo = d.corpo; S.misure = d.misure || []; S.spie = d.spie || []; S.conto = d.conto; S.t0 = d.t0; S.sincAlle = d.alle; S.sincDel = d.del; S.loading = false;
  /* un giorno nuovo senza ancora risposta: la giornata si ricostruisce dal menu che ho gia */
  S.stato = riapplica(normStato(d.del === oggiVero() ? d.stato : giornoNuovo(d.stato))); vesti(); return true;
}
function giornoNuovo(st) {
  const d = oggiVero(), x = JSON.parse(JSON.stringify(st)); x.data = d; x.nuovo = true; x.mattina = {fatta: false, peso_fatto: false, valori: null}; x.chiusa = false; x.peso.ieri = x.peso.data_ultimo === CASA.piuG(d, -1) ? x.peso.ultimo : null; x.peso.oggi = false; (x.medicine || []).forEach(m => { m.preso = false; });
  if (x.pasti && S.cibo) { const g = CASA.giornoDi(S.cibo, d); x.pasti = CASA.SLOT.map(s => { const p = CASA.pasto(S.cibo, S.reg, d, s); return p ? {slot: s, ora: p.ora, titolo: p.titolo, ingredienti: p.ing.map(i => ({nome: i.nome, g: i.g})), kcal: p.m ? p.m.kcal : null, proteine: p.m ? p.m.proteine : null, stato: 'da_fare'} : null; }).filter(Boolean); x.totali = {kcal_mangiate: 0, proteine_mangiate: 0, kcal_obiettivo: g ? g.kcal : null, proteine_obiettivo: 200}; }
  return x;
}
window.addEventListener('online', () => { retryN = 0; if (S.offline) sync(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { copiaFuori(); if (attesa || daMandare(CONDIVISI)) sync({uscita: true}); }
  else if (S.cibo && S.sincDel !== oggiVero()) { if (S.stato.data !== oggiVero()) daTelefono(); primaDelGiorno(); render(true); }
});
/* la prima apertura del giorno: Giorgio prima segna peso e notte, poi parte UN pacco con tutto dentro */
/* Debby non ha bisogno di n8n tutti i giorni: menu di due settimane e pesi delle prossime volte sono gia sul telefono. Si aggiorna ogni 3 giorni, il giorno della spesa (vale come apertura della spesa) e quando il tasto di un messaggio dice che il suo telefono e' rimasto indietro (n). Se apre senza passare dal messaggio di oggi non lo si puo sapere: allora una volta al giorno si controlla, cosi non cucina mai un menu vecchio. */
const daMessaggio = () => Q.get('g') === oggiVero().replace(/-/g, '') && Number(Q.get('n')) > 0;
function primaDelGiorno() { if (S.chi === 'debby' && S.cibo && S.sincDel) { if (CASA.gg(S.sincDel, oggiVero()) < 3 && daMessaggio() && !diSpesa() && CASA.giornoDi(S.cibo, CASA.piuG(oggiVero(), 3))) return; } const copre = S.cibo && CASA.giornoDi(S.cibo, CASA.piuG(oggiVero(), 1)); if (S.chi === 'giorgio' && copre && !Q.get('n')) programma(90000); else sync(); }

/* ---------- toast, sheet, pagine ---------- */
let toastT, annullaF; function toast(m, annulla) { const t = $('#toast'); annullaF = annulla || null; t.innerHTML = `<div>${esc(m)}${annulla ? '<button data-act="annulla">Annulla</button>' : ''}</div>`; clearTimeout(toastT); toastT = setTimeout(() => t.innerHTML = '', annulla ? 6000 : 2600); }
function lock() { document.body.classList.toggle('foglio', layers.some(l => l.kind === 'sheet')); document.body.classList.toggle('lock', layers.length > 0); $('#timer').classList.toggle('inpage', layers.some(l => l.kind === 'page' && (l.name === 'es' || l.name === 'sed' || l.name === 'cuoci'))); }
function syncBack() { if (!inTG) return; try { layers.length ? tg.BackButton.show() : tg.BackButton.hide(); } catch (e) {} }
const viaToast = () => { const t = $('#toast'); if (t) t.innerHTML = ''; annullaF = null; };
function pushPage(name, arg) {
  viaToast();
  const el = document.createElement('div'); el.className = 'page'; $('#overlays').append(el);
  const L = {kind: 'page', name, arg, el}; layers.push(L); renderLayer(L);
  requestAnimationFrame(() => el.classList.add('in')); lock(); syncBack(); return L;
}
function renderLayer(L) {
  if (L.kind !== 'page') return; if (L.name === 'chiedi' && $('#q', L.el)) return;
  const sc = $('.pg-scroll', L.el); const y = sc ? sc.scrollTop : 0;
  L.el.innerHTML = PAGES[L.name](L.arg);
  const n = $('.pg-scroll', L.el); if (n) n.scrollTop = y;
}
function rerenderLayers() { layers.forEach(renderLayer); }
function sheet(html, o = {}) {
  viaToast();
  const w = document.createElement('div'); w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  $('#overlays').append(w); const L = {kind: 'sheet', el: w, onClose: o.onClose}; layers.push(L);
  w.addEventListener('click', e => { if (e.target === w) popLayer(); });
  requestAnimationFrame(() => w.classList.add('in')); lock(); syncBack(); return L;
}
function popLayer() {
  const L = layers.pop(); if (!L) return;
  L.el.classList.remove('in'); setTimeout(() => L.el.remove(), 260);
  if (L.onClose) L.onClose();
  lock(); syncBack(); if (!layers.length) render(true); else if (L.kind === 'page') rerenderLayers();
}
const topSheet = () => { const L = layers[layers.length - 1]; return L && L.kind === 'sheet' ? L : null; };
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

/* ---------- dati ---------- */
function normStato(r) {
  const p = r.peso || (r.peso = {}); p.oggi = !!(p.data_ultimo && p.data_ultimo === r.data);
  r.pasti = r.pasti || []; r.medicine = r.medicine || []; r.avvisi = r.avvisi || [];
  return r;
}
const salvaStato = () => { const d = load(DK + 'dati', null); if (d) { d.stato = S.stato; d.del = S.sincDel; save(DK + 'dati', d); } };

/* ---------- viste ---------- */
const greet = () => { const h = hour(); return h < 5 ? 'Ancora in piedi' : h < 12 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'; };
const skel = (h, c = '') => `<div class="sk ${c}" style="height:${h}px"></div>`;
function errCard(msg, act) {
  if (S.authErr) return `<div class="card err-card"><div class="art">${ic('info', 28)}</div><h2>Apri l'app dal bot</h2><p>${esc(S.authErr)}${/riapri/i.test(S.authErr) ? '' : ' Riapri l\'app dal tasto del bot, su Telegram.'}</p>${nPend() ? '<p class="small">Quello che hai segnato resta qui e parte alla prossima apertura.</p>' : ''}</div>`;
  return `<div class="card err-card"><div class="art">${ic('wifi', 28)}</div><h2>Non riesco a collegarmi</h2><p>${esc(msg || 'Sembra che la linea non ci sia. Quello che hai segnato resta sul telefono e parte appena torna.')}</p><button class="btn pri" data-act="${act || 'retry'}">Riprova</button></div>`;
}
const slotName = s => ({shaker: 'Shaker', colazione: 'Colazione', pranzo: 'Pranzo', spuntino: 'Spuntino', cena: 'Cena', merenda: 'Merenda'}[s] || (s ? s[0].toUpperCase() + s.slice(1) : ''));
let AZ_CHAT;
/* ---- chiedi ---- */
function chatHTML() {
  const m = S.chat;
  if (!m.length && !S.typing) return `<div class="empty" style="padding:32px 8px 0"><div class="art">${ic('chat', 30)}</div><h2>Chiedimi quello che vuoi</h2><p>Pasti, pesi, un dubbio su un esercizio. Scrivi come parli.</p></div>`;
  return m.map((x, i) => `<div class="msg ${x.r === 'u' ? 'u' : 'c'} ${x.err ? 'err' : ''}">${esc(x.t)}${x.retry ? `<div style="margin-top:12px"><button class="chip" data-act="chat-retry" data-i="${i}">Riprova</button></div>` : ''}</div>`).join('') + (S.typing ? `<div class="msg c"><span class="typing"><i></i><i></i><i></i></span></div>` : '');
}
function vChiedi() {
  const sug = G() ? ['Cosa mangio stasera?', 'Posso scambiare il pranzo?', 'Sono stanco, alleggerisco la seduta?', 'Quante proteine mi mancano?'] : ['Come si fa l\'hip thrust?', 'Posso saltare una serie?', 'Quanto tengo il pollo in frigo?'];
  return `<div class="pg-scroll" id="chat-sc"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Indietro">${ic('back', 22)}</button></div><h1 style="margin:8px 4px 0">Chiedi</h1><div class="sugg">${sug.map(s => `<button class="chip" data-act="sugg" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div><div class="mic-hint">${ic('mic', 18)} Puoi dettare con il microfono della tastiera.</div><div class="chat" id="chat">${chatHTML()}</div><div class="chat-pad"></div></div></div><div class="composer in-page"><div class="in"><textarea id="q" rows="1" placeholder="Scrivi qui…" aria-label="Scrivi al coach" enterkeyhint="send"></textarea><button class="send" id="send" data-act="send" aria-label="Invia" disabled>${ic('send', 22, 2.2)}</button></div></div>`;
}
function updateChat() { const c = $('#chat'); if (c) { c.innerHTML = chatHTML(); const p = $('#chat-sc'); if (p) p.scrollTo({top: p.scrollHeight, behavior: 'smooth'}); } }

/* ---------- pagine a schermo intero ---------- */
const PAGES = {
  chiedi: () => vChiedi()
};

/* ---------- tab e render ---------- */

const VISTE = {};
const TAB_G = [['oggi', 'oggi', 'Oggi'], ['allena', 'bil', 'Palestra'], ['cibo', 'fork', 'Cibo'], ['dove', 'chart', 'Dove sono']];
const TAB_D = [['cucina', 'fork', 'Cucina'], ['spesa', 'carrello', 'Spesa'], ['allena', 'bil', 'Palestra']];
const tabs = () => G() ? TAB_G : TAB_D;
function drawTabs() {
  if (!S.chi) { $('#tabs').innerHTML = ''; return; }
  $('#tabs').innerHTML = `<div class="bar">${tabs().map(t => `<button class="tab" data-act="tab" data-t="${t[0]}" ${S.tab === t[0] ? 'aria-current="page"' : ''}>${ic(t[1], 24)}<span>${t[2]}</span></button>`).join('')}</div>`;
}
function render(keep) {
  const v = $('#view'), y = window.scrollY, att = document.activeElement, idA = att && att.id && v.contains(att) ? att.id : null, valA = idA ? att.value : null;
  if (!S.chi || !S.cibo) v.innerHTML = S.authErr || S.err ? errCard(null, 'retry') : `<div class="enter" style="display:flex;flex-direction:column;gap:16px"><div class="sk l" style="width:40%"></div>${skel(34, 'l')}${skel(240)}${skel(160)}${skel(120)}</div>`;
  else { if (!tabs().some(t => t[0] === S.tab)) S.tab = tabs()[0][0]; v.innerHTML = VISTE[S.tab]() + (S.authErr ? `<div class="banner">${esc(S.authErr)}</div>` : ''); }
  if (keep && v.firstElementChild) v.firstElementChild.classList.remove('enter');
  if (keep) window.scrollTo(0, y);
  if (idA) { const n = document.getElementById(idA); if (n) { n.value = valA; n.focus({preventScroll: true}); try { n.setSelectionRange(valA.length, valA.length); } catch (e) {} } }
  drawTabs(); document.title = 'Coach';
}
/* testata uguale in tutte le schermate: data, titolo, stato del salvataggio, domande al coach */
const testata = (sopra, titolo, sotto) => `<header class="hd"><div><div class="date">${esc(sopra)}</div><h1>${esc(titolo)}</h1>${sotto ? `<p class="sub">${esc(sotto)}</p>` : ''}</div><div class="hd-b"><button class="icon-btn" data-act="aggiorna" aria-label="Aggiorna">${ic('giro', 20)}</button><button class="icon-btn" data-act="chat" aria-label="Chiedi al coach">${ic('chat', 20)}</button></div></header><div class="sinc" data-stato-sync>${statoSync()}</div>`;
AZ_CHAT = () => { const c = load(`coach.chat.${S.chi}`, []); if (!S.chat.length) S.chat = c; pushPage('chiedi'); updateChat(); };
function sheetSet(html) { const sh = topSheet(); if (sh) $('.sheet', sh.el).innerHTML = `<div class="grab"></div>${html}`; }

/* ---------- tastierino ---------- */
let KP = null;
const kpHTML = () => { const o = KP.o, stp_ = o.step; return `<h2 style="text-align:center;font-size:15px;color:var(--tx2);font-weight:600">${esc(o.titolo)}</h2><div class="kp-disp"><b id="kp-v">${esc(KP.buf || '0')}</b><span>${esc(o.unit)}</span></div><div class="kp-fine"><button class="chip" data-act="kp-adj" data-d="${-stp_}">${ic('minus', 16, 2.4)} ${nf(stp_, 2)}</button><button class="chip" data-act="kp-adj" data-d="${stp_}">${ic('plus', 16, 2.4)} ${nf(stp_, 2)}</button></div><div class="kp">${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => `<button data-act="kp-key" data-k="${k}">${k}</button>`).join('')}<button data-act="kp-key" data-k="," ${o.dec ? '' : 'disabled style="opacity:.3"'}>,</button><button data-act="kp-key" data-k="0">0</button><button data-act="kp-key" data-k="del" aria-label="Cancella">⌫</button></div><div class="btns"><button class="btn pri big" data-act="kp-ok">Fatto</button></div>`; };
function openKeypad(o) { KP = {buf: o.value == null ? '' : String(o.value).replace('.', ','), fresh: o.value != null, o}; sheet(kpHTML(), {onClose: () => KP = null}); }
const kpNum = () => parseFloat((KP.buf || '').replace(',', '.'));
const kpShow = () => { const el = $('#kp-v'); if (el) el.textContent = KP.buf || '0'; };

/* ---------- azioni ---------- */
const A = {chat: () => AZ_CHAT(), annulla: () => { const f = annullaF; annullaF = null; $('#toast').innerHTML = ''; if (f) { f(); hap('light'); render(true); rerenderLayers(); } }};
A.retry = () => { S.err = null; authFail = false; S.loading = !S.cibo; render(); sync(); };
A.flush = () => { retryN = 0; sync(); toast('Provo a mandare…'); };
A.aggiorna = async () => { hap('light'); const ok = await sync(); toast(ok ? 'Aggiornato' : 'Senza linea: quello che segni resta salvato qui'); };
A.pop = () => popLayer();
A.tab = t => {
  const nt = t.dataset.t; layers.slice().forEach(() => { const L = layers.pop(); L.el.remove(); }); lock(); syncBack(); viaToast();
  const same = S.tab === nt; S.tab = nt; window.scrollTo(0, same ? window.scrollY : 0); render(same);
};
/* peso */
A['peso-open'] = () => {
  const p = S.stato.peso;
  openKeypad({titolo: 'Il tuo peso di stamattina', unit: 'kg', value: p.ultimo, dec: true, step: 0.1, onSave: v => {
    v = Math.round(v * 10) / 10; if (!p.oggi && p.ultimo != null) p.ieri = p.ultimo;
    p.ultimo = v; p.oggi = true; if (Array.isArray(p.trend7)) p.trend7 = [...p.trend7.slice(-6), v];
    salvaStato(); enqueue('peso', {peso: v}, 'peso' + S.stato.data, S.stato.mattina && S.stato.mattina.fatta ? {fra: 5000} : {}); hap('ok'); toast(`Peso segnato: ${nf(v, 1)} kg`); render(true);
  }});
};
A['go-allena'] = () => { A.tab({dataset: {t: 'allena'}}); };
/* medicine */
A.medicina = t => { const m = S.stato.medicine.find(x => x.id === +t.dataset.i); if (!m || m.preso) { toast('Già segnata.'); return; } m.preso = true; salvaStato(); hap('ok'); enqueue('medicina', {id: m.id}, 'med:' + m.id + S.stato.data); render(true); };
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
  m.stato = esito; salvaStato();
  if (esito === 'da_fare') { const key = 'pasto:' + S.stato.data + slot, n = azioni.length; azioni = azioni.filter(a => a.key !== key || (inVolo && inVolo.has(a.id))); if (azioni.length < n) { save(DK + 'azioni', azioni); return drawSync(); } }
  const b = {slot, esito}; if (txt) b.testo_libero = txt;   enqueue('pasto', b, 'pasto:' + S.stato.data + slot);
}
A['meal-set'] = t => { const sl = MS.slot, e = t.dataset.e; popLayer(); setMeal(sl, e); hap(e === 'ok' ? 'ok' : 'light'); toast(e === 'ok' ? 'Segnato come mangiato' : 'Segnato come saltato'); render(true); };
A['meal-save-write'] = () => { const x = ($('#meal-txt').value || '').trim(); if (!x) { toast('Scrivi cosa hai mangiato'); return; } const sl = MS.slot; popLayer(); setMeal(sl, 'cambiato', x); hap('ok'); toast('Scritto. Calorie non stimate.'); render(true); };
/* ho sgarrato */
let SG = null;
const sgHTML = () => {
  if (SG.res) { const r = SG.res, passi = (r.passi || []).map(p => typeof p === 'string' ? {testo: p} : p), ico = {pasti: 'fork', movimento: 'clock', allenamento: 'bil'};
    return `<h2>Tranquillo, si sistema</h2><p style="font-size:16px;line-height:1.55;color:var(--tx2);margin-top:8px">${esc(r.riepilogo || r.testo || r.messaggio || '')}</p>${r.stima && r.stima.nota ? `<p class="small mut" style="margin-top:12px">${esc(r.stima.nota)}</p>` : ''}<div style="margin-top:20px;display:flex;flex-direction:column;gap:8px">${passi.map(p => `<div class="card tight" style="display:flex;gap:16px"><span class="badge-ok" style="background:var(--acc-soft);color:var(--acc);width:40px;height:40px">${ic(ico[p.tipo] || 'info', 20)}</span><div><b>${esc(p.titolo || '')}</b><p class="small" style="margin-top:2px;font-size:15px">${esc(p.testo || '')}</p></div></div>`).join('')}</div><div class="btns"><button class="btn pri big" data-act="pop">Ok, grazie</button></div>`; }
  return `<h2>Cosa hai mangiato?</h2><p class="small">Scrivi libero, anche a voce con la tastiera. Nessun giudizio: ti dico solo come proseguire.</p><textarea class="field" id="sg-t" rows="3" style="margin-top:16px" placeholder="Meglio con i grammi. Per esempio: 200 g di pizza e 330 ml di birra">${esc(SG.txt)}</textarea>${SG.err ? `<div class="banner">${esc(SG.err)}</div>` : ''}<div class="btns"><button class="btn pri big" data-act="sg-go" ${SG.loading ? 'disabled' : ''}>${SG.loading ? 'Ci penso un attimo…' : 'Dimmi cosa fare dopo'}</button></div>`;
};
A.sgarro = () => { SG = {txt: '', loading: false, res: null, err: null}; sheet(sgHTML(), {onClose: () => SG = null}); };
A['sg-go'] = async () => {
  const x = ($('#sg-t') || {}).value; SG.txt = (x || '').trim(); if (!SG.txt) { toast('Scrivi cosa hai mangiato'); return; }
  SG.loading = true; SG.err = null; sheetSet(sgHTML());
  const testo = SG.txt; enqueue('sgarro', {testo_libero: testo}, null); const id = azioni[azioni.length - 1].id; let R = null; ascolto.push(r => { R = (r.esiti || []).find(e => e.id === id) || null; });
  const ok = await sync(); if (!SG) return; SG.loading = false;
  if (!ok) SG.res = {riepilogo: 'Segnato sul telefono. Appena torna la linea faccio il conto e aggiorno il menu. Intanto dal prossimo pasto si torna al normale.'};
  else if (R && R.servono_grammi) SG.res = {riepilogo: R.testo}; else if (R && R.ok) SG.res = {riepilogo: R.testo}; else SG.err = (R && R.errore) || 'Non sono riuscito a salvare: riprova.';
  sheetSet(sgHTML());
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
/* chiedi */
A.sugg = t => { const q = $('#q'); q.value = t.dataset.t; q.dispatchEvent(new Event('input',{bubbles:true})); q.focus(); };
async function sendChat(txt) {
  S.chat.push({r: 'u', t: txt}); S.typing = true; updateChat(); hap('light');
  enqueue('chiedi', {testo: txt}, null); const id = azioni[azioni.length - 1].id; let R = null; ascolto.push(r => { R = r; }); if (inVolo) await new Promise(k => setTimeout(k, 1500));
  const ok = await sync(); S.typing = false; azioni = azioni.filter(a => a.id !== id); save(DK + 'azioni', azioni);
  if (ok && R && R.chat && R.chat.risposta) S.chat.push({r: 'c', t: R.chat.risposta});
  else if (ok) S.chat.push({r: 'c', t: (R && R.chat && R.chat.nota) || 'Il coach ha ricevuto la domanda: la risposta arriva in chat.'});
  else S.chat.push({r: 'c', t: 'Non riesco a collegarmi in questo momento. Il messaggio è qui: riprova tra poco.', err: true, retry: txt});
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
  else if (t.id === 'sg-t' && SG) SG.txt = t.value;
  else if (t.id === 'meal-txt' && MS) MS.txt = t.value;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') popLayer();
  if (e.target.id === 'q' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) A.send();
});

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
const PAG = '2026-12-28c'; // cambia a ogni pagina nuova che ha bisogno di dati nuovi: il telefono si aggiorna da solo, una volta
function avvia() {
  initTG(); const c = daTelefono(); if (c && window.COACH.importaPonte) window.COACH.importaPonte(); if (c) save(DK + 'visto', 1); const t = Q.get('v') || (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || ''; if (c && t) apri(t); else if (t) S.apri = t;
  drawTabs(); render(); drawSync();
  if (!c || Number(Q.get('n') || 0) > Number(S.t0 || 0) || load(DK + 'pag', null) !== PAG) sync().then(ok => { if (ok) { riprendiFuori(); save(DK + 'visto', 1); save(DK + 'pag', PAG); } if (S.apri) { apri(S.apri); S.apri = null; render(); } });
  else if (S.sincDel !== oggiVero()) primaDelGiorno(); else if (daMandare(URGENTI)) programma(3000);
}
/* i tasti dei messaggi aprono la schermata giusta: ?v=spesa, cucina, palestra, oggi */
function apri(v) { const m = {cucina: G() ? ['cibo', 'oggi'] : ['cucina'], spesa: G() ? ['cibo', 'spesa'] : ['spesa'], palestra: ['allena'], oggi: [G() ? 'oggi' : 'cucina'], dove: G() ? ['dove'] : ['cucina'], settimana: G() ? ['dove', null, 'bilancio'] : ['cucina']}[v]; if (!m) return; S.tab = m[0]; if (m[1]) S.ui.cseg = m[1]; if (m[2]) setTimeout(() => pushPage(m[2]), 60); }
window.COACH = {inAttesa: {}, pastiVivi, greet, setMeal, smooth, spark, enqueueIl, nPend, lineChart, azioniFuori: () => azioni, S, A, PAGES, VISTE, CASA, G, $, $$, esc, ic, nf, nfg, pad, mmss, load, save, hap, toast, sheet, sheetSet, popLayer, pushPage, rerenderLayers, render, segna, enqueue, sync, programma, testata, skel, ring, uid, clamp, slotName, oggiVero, orologio, openKeypad, salvaStato, layers, tg, inTG, DK, avvia, statoSync, fdate};
})();
