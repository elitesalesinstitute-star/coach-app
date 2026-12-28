/* Coach — la palestra, per tutti e due. Tutto sul telefono: a n8n parte UN pacco solo, quando si chiude la seduta. */
(() => {
'use strict';
const K = window.COACH, {S, A, PAGES, VISTE, CASA, G, $, $$, esc, ic, nf, nfg, mmss, load, save, hap, toast, sheet, sheetSet, popLayer, pushPage, rerenderLayers, render, segna, enqueue, testata, ring, clamp, oggiVero, fdate, openKeypad, layers, DK} = K;
const PONTE_FINO = '2027-01-03'; // fino al 3 gennaio le sedute stanno nella pagina ponte della REGIA
const D = 864e5, gd = d => CASA.giornoLungo(d), min1 = CASA.minus, norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const lunedi = d => CASA.piuG(d, 1 - CASA.wd(d));
/* il piano di oggi: la sera della seduta arrivano gia i pesi dei giorni dopo */
let palM = null; const pal = () => { const P = S.pal, d = oggiVero(); if (!P) return {sedute: [], riserve: {}, app: []}; if (!P.poi) return P; if (!palM || palM.P !== P || palM.d !== d) { const x = CASA.pianoIl(P, d); palM = {P, d, s: {sedute: x.sedute, versione: x.versione}}; } return Object.assign({}, P, palM.s); };
const sedP = k => pal().sedute.find(x => x.k === +k);
const kg = v => nf(v, 2), e1 = (p, r) => p * (1 + Math.min(r, 15) / 30), plur = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const GAMBE = /quadricip|femoral|glutei|polpacc|addutt|abdutt/i, BRACCIA = /bicip|tricip|avambracc/i;

/* ---------- la seduta aperta: una sola, si salva a ogni tocco ---------- */
const KS = () => DK + 'seduta.' + (G() ? 'g' : 'd');
let W = null, letto = null;
const w = () => { if (letto !== S.chi) { W = load(KS(), null); letto = S.chi; } return W; };
const tieni = () => { save(KS(), W); };
const storiaDi = n => { const h = S.storia || {}, k = Object.keys(h).find(x => norm(x) === norm(n)); return k ? h[k] : null; };
const ultima = (n, prima) => { const h = storiaDi(n); return h ? (h.u || []).find(x => x.d < prima) || null : null; };
const scheda = n => { for (const s of pal().sedute) { const e = s.es.find(x => norm(x.n) === norm(n)); if (e) return e; } const r = (pal().riserve || {})[Object.keys(pal().riserve || {}).find(x => norm(x) === norm(n))]; return r || null; };
const eRip = e => e.un === 'secondi' ? 'secondi' : e.un === 'passi' ? 'passi' : 'ripetizioni';
const range = e => e.min === e.max ? '' + e.min : e.min + '-' + e.max;
const uni = e => /manubri_x2/.test(e.at) ? 'kg per manubrio' : /manubri/.test(e.at) ? 'kg del manubrio' : e.at === 'bilanciere' ? 'kg, bilanciere compreso' : 'kg';
const pulito = e => e.t && W && W.storta ? e.t.replace(/\s*Ultima serie:[^.]*\.?/, '') : e.t || '';
const mostraS = (e, s) => (e.cl ? '' : s[0] > 0 ? kg(s[0]) + ' × ' : '') + s[1] + (e.un === 'secondi' ? '"' : '');
const serieTxt = (e, L) => { if (!L.length) return ''; const u = L.every(s => s[0] === L[0][0]); return e.cl || !(L[0][0] > 0) ? L.map(s => s[1]).join(', ') : u ? kg(L[0][0]) + ' kg × ' + L.map(s => s[1]).join(', ') : L.map(s => kg(s[0]) + '×' + s[1]).join(', '); };
/* notte storta (la decide il telefono, CONTRATTO_CORPO 4): stessi pesi, serie × 0,7 */
function notteStorta() {
  const T = pal().telefono && pal().telefono.notte_storta, v = S.stato && S.stato.mattina && S.stato.mattina.valori; if (!G() || !T || !v) return null;
  const s = v.sonno, tot = [v.sonno, v.indolenzimento != null ? 6 - v.indolenzimento : v.muscoli, v.energia, v.umore];
  return (s != null && T.sonno_max != null && s <= T.sonno_max) || (T.prontezza_max != null && tot.every(x => x != null) && tot.reduce((a, b) => a + b, 0) <= T.prontezza_max) ? T : null;
}
function nuovoEs(e, storta) {
  const n = storta ? Math.max(storta.serie_min || 2, Math.min(e.s, Math.round(e.s * (storta.serie_fattore || .7)))) : e.s;
  return Object.assign({}, e, {id: K.uid(), sets: Array.from({length: n}, (_, i) => ({p: e.cl ? 0 : e.p != null ? e.p : null, r: (e.rip && (e.rip[i] != null ? e.rip[i] : e.rip[e.rip.length - 1])) || e.min}))});
}
function crea(k, o = {}) {
  const P = sedP(k), storta = o.mano ? null : notteStorta(); if (!P) return null;
  W = {k: +k, nome: P.nome, d: o.d || oggiVero(), mano: !!o.mano, start: o.mano ? null : Date.now(), risc: !!o.mano, storta: storta ? storta.testo : null, budget: k > 10 ? 15 : +k === 5 ? 45 : 90, ex: P.es.filter(e => e.sem !== 'rosso' || o.mano).map(e => nuovoEs(e, storta)), fermi: P.es.filter(e => e.sem === 'rosso' && !o.mano).map(e => e.n), voto: null, nota: '', t: Date.now()};
  letto = S.chi; tieni(); return W;
}
const fatteN = e => e.sets.filter(x => x.ok).length;
const chiuso = e => e.x || e.stop || (e.sets.length > 0 && e.sets.every(x => x.ok));
const attiva = e => { if (e.att != null && e.sets[e.att]) return e.att; const i = e.sets.findIndex(x => !x.ok); return i < 0 ? null : i; };
const trova = id => W && W.ex.find(x => x.id === id);
/* il tempo: 40 secondi a serie (80 se un lato alla volta) piu il recupero */
const costo = (e, n) => n * ((e.lato ? 80 : 40) + (e.rec || 90)) / 60;
const resta = () => W.ex.filter(e => !chiuso(e)).reduce((a, e) => a + costo(e, e.sets.length - fatteN(e)), 0);
const passati = () => W.start ? (Date.now() - W.start) / 60000 : 0;
/* cosa togliere per stare nei tempi: prima gli ultimi e meno importanti, mai quelli che contano di piu */
function daTogliere(minuti) {
  let q = resta() - Math.max(0, minuti); if (q <= 2) return []; const L = W.ex.filter(e => !chiuso(e) && !fatteN(e)), out = [];
  L.slice().sort((a, b) => (a.anc ? 1 : 0) - (b.anc ? 1 : 0) || W.ex.indexOf(b) - W.ex.indexOf(a)).forEach(e => { if (q > 2 && L.length - out.length > 1) { out.push(e); q -= costo(e, e.sets.length); } });
  return out;
}

/* poco tempo: due serie a testa (tre a quelli che contano di piu), poi si tolgono gli ultimi */
function accorcia(minuti) { W.ex.forEach(e => { if (chiuso(e) || fatteN(e)) return; const m = e.anc ? 3 : 2; if (e.sets.length > m) e.sets.length = m; }); const T = daTogliere(minuti); T.forEach(e => { e.x = 'tempo'; }); return T; }

/* ---------- quello che e' appena stato segnato si vede subito, anche senza linea ---------- */
K.inAttesa.seduta = b => {
  const d = b.data; if (!d) return; S.fatte = (S.fatte || []).filter(x => x.d !== d).concat({d, k: b.k, voto: b.voto || null}).sort((a, c) => a.d < c.d ? -1 : 1);
  S.storia = S.storia || {}; (b.es || []).forEach(e => { if (!e.s || !e.s.length) return; const k = Object.keys(S.storia).find(x => norm(x) === norm(e.n)) || e.n, h = S.storia[k] = S.storia[k] || {best: 0, u: [], p: []}; h.u = [{d, s: e.s}].concat(h.u.filter(x => x.d !== d)).sort((a, c) => a.d < c.d ? 1 : -1).slice(0, 4); const m = e.s.reduce((a, s) => e1(s[0], s[1]) > e1(a[0], a[1]) ? s : a); h.p = h.p.filter(x => x[0] !== d).concat([[d, m[0], m[1]]]).sort((a, c) => a[0] < c[0] ? -1 : 1); });
  (pal().app || []).forEach(a => { if (a.k === b.k && lunedi(a.data) === lunedi(d)) a.stato = 'fatto'; });
};
K.inAttesa.appuntamento = b => { (pal().app || []).forEach(a => { if (a.k !== b.k) return; if (b.a) { a.data = b.a.data; a.ora = b.a.ora; a.spostata = true; a.stato = 'da fare'; } else a.stato = 'lasciato'; }); if (S.pal) { delete S.pal.oggi; if (S.pal.rec && S.pal.rec.seduta === b.k) S.pal.rec = null; } };

/* ---------- che seduta tocca ---------- */
function tocca() {
  const oggi = oggiVero(), P = pal(), F = (S.fatte || []).filter(x => x.k >= 1 && x.k <= 5), fatta = F.find(x => x.d === oggi);
  const lun = lunedi(oggi), n = F.filter(x => x.d >= lun).length;
  if (!G()) { const u = F[F.length - 1], tot = P.sedute.filter(s => s.k <= 5).length || 3; return {k: u ? (fatta ? fatta.k : u.k % tot + 1) : 1, fatta: !!fatta, dopo: u ? u.k % tot + 1 : 1, n, su: 3, libera: true, ultima: u ? u.d : null}; }
  const app = (P.app || []).filter(a => a.stato !== 'lasciato' && a.stato !== 'fermo'), a = app.find(x => x.data === oggi), pr = app.filter(x => x.data > oggi && x.stato !== 'fatto').sort((x, y) => x.data < y.data ? -1 : 1)[0];
  const t = {n, su: P.su || 5, fatta: !!fatta, k: fatta ? fatta.k : a ? a.k : null, ora: a ? a.ora : '', se: a ? a.se : '', pr};
  if (!fatta && !a && P.giorno === oggi && P.oggi && P.oggi.k) { t.k = P.oggi.k; t.ora = P.oggi.ora; t.recupero = P.oggi.recupero; } return t;
}
K.tocca = tocca;
const nomeS = k => (sedP(k) || {}).nome || 'Seduta';

/* ---------- la scheda «Palestra» ---------- */
const dataT = () => fdate(oggiVero(), {weekday: 'long', day: 'numeric', month: 'long'});
A.ponte = () => { K.sync({uscita: true}); const c = G() ? 'g' : 'd', t = tocca(), d = t.k && !t.fatta ? Object.keys(KP_[c]).filter(x => KP_[c][x] === t.k).pop() : ''; location.href = 'ponte.html?c=' + c + (d ? '&d=' + d : '') + location.hash; }; // d = la seduta che tocca oggi, anche se spostata
const riassunto = P => `${P.min} minuti · ${P.es.length} esercizi`;
function heroHTML(k, sopra, bottone, extra) {
  const P = sedP(k); if (!P) return ''; const L = P.es.filter(e => e.sem !== 'rosso');
  return `<section class="wo-hero"><div class="k">${esc(sopra)}</div><h2>${esc(P.nome)}</h2><div class="meta">${riassunto(P)}</div><ul>${L.slice(0, 4).map(e => `<li><span>${esc(e.n)}</span><span>${e.p != null && !e.cl ? kg(e.p) + ' kg' : `${e.s} × ${range(e)}`}</span></li>`).join('')}${L.length > 4 ? `<li><span>${L.length === 5 ? 'e un altro' : 'e altri ' + (L.length - 4)}</span><span></span></li>` : ''}</ul><button class="btn dark big block" data-act="pa-inizia" data-k="${k}">${bottone}</button>${extra || ''}</section>`;
}
const riprendiHTML = () => { const u = w(), n = u.ex.filter(chiuso).length, ieri = u.d !== oggiVero() || Date.now() - (u.t || u.start) > 4 * 3600e3;
  return `<section class="wo-hero"><div class="k">${u.mano ? 'Stai scrivendo la seduta di ' + min1(gd(u.d)) : ieri ? 'Seduta rimasta aperta, ' + min1(gd(u.d)) : 'Seduta in corso'}</div><h2>${esc(u.nome)}</h2><div class="meta">${n} esercizi su ${u.ex.length} · ${plur(u.ex.reduce((a, e) => a + fatteN(e), 0), 'serie segnata', 'serie segnate')}</div><button class="btn dark big block" style="margin-top:20px" data-act="pa-riprendi">Riprendi</button>${ieri ? `<div class="due"><button class="btn scuro" data-act="pa-fine">Chiudila</button><button class="btn scuro" data-act="pa-butta">Buttala via</button></div>` : ''}</section>`; };
/* card per la home «Oggi» */
K.palestraOggi = () => {
  if (oggiVero() <= PONTE_FINO) return `<button class="card tight riga-c" data-act="tab" data-t="allena" style="width:100%;margin-top:20px;text-align:left"><span class="badge-ok">${ic('bil', 22)}</span><div><b>Palestra di questa settimana</b><p class="small">Sedute, recuperi e pesi già segnati</p></div>${ic('chev', 20)}</button>`;
  if (w()) return riprendiHTML(); if (stop()) return stopHTML(); const t = tocca();
  if (t.fatta) return `<section class="card" style="margin-top:20px"><div class="wo-done"><span class="badge-ok">${ic('check', 22, 2.4)}</span><div><h3>${esc(nomeS(t.k))}: fatta</h3><p class="small">${t.n} su ${t.su} questa settimana.</p></div></div></section>`;
  if (!t.k) return `<section class="card tight riga-c" style="margin-top:20px"><div><b>Oggi niente pesi</b><p class="small">${t.pr ? 'Prossima: ' + esc(min1(nomeS(t.pr.k))) + ', ' + min1(CASA.quandoG(t.pr.data, oggiVero())) + ' alle ' + esc(t.pr.ora) + '.' : 'I muscoli crescono adesso.'}</p></div><button class="btn" data-act="tab" data-t="allena">Apri</button></section>`;
  return heroHTML(t.k, (t.recupero ? 'Recupero di oggi' : 'Seduta di oggi') + (t.ora ? ', alle ' + t.ora : ''), 'Inizia');
};
const stop = () => pal().stop || (G() && S.corpo && S.corpo.allenamento && S.corpo.allenamento.stop ? S.corpo.allenamento.testo : null);
const stopHTML = () => `<section class="card" style="margin-top:20px;border-color:rgba(255,193,105,.4)"><h2>Oggi niente pesi</h2><p class="sub">${esc(stop())}</p></section>`;
/* la settimana di ripartenza: cosa tocca, cosa si puo spostare, cosa resta da recuperare */
function settimanaPonte() {
  if (!S.pal || !S.pal.app) return ''; const P = pal(), t = tocca(), oggi = oggiVero(); let h = '';
  if (stop()) return stopHTML();
  if (t.k && !t.fatta) h += `<section class="card tight" style="margin-top:12px"><b>Oggi: ${esc(min1(nomeS(t.k)))}${t.ora ? ', alle ' + esc(t.ora) : ''}</b><div class="due"><button class="btn" data-act="im-salto">Oggi non riesco</button><button class="btn" data-act="im-chiusa">Palestra chiusa</button></div></section>`;
  else if (!t.k) h += `<section class="card tight" style="margin-top:12px"><b>Oggi niente pesi</b><p class="small">${t.pr ? 'Prossima: ' + esc(min1(nomeS(t.pr.k))) + ', ' + min1(CASA.quandoG(t.pr.data, oggi)) + ' alle ' + esc(t.pr.ora) + '.' : 'I muscoli crescono adesso.'}</p></section>`;
  if (P.rec) h += `<section class="card tight dom"><b>${esc(P.rec.testo)}</b><div class="due"><button class="btn pri" data-act="pa-rec" data-v="1">Va bene</button><button class="btn" data-act="pa-rec" data-v="0">Lascia stare</button></div></section>`;
  h += `<div class="sec-t"><span>La settimana, tocca per spostare</span><span>${t.n} su ${P.app.filter(a => a.stato !== 'lasciato').length}</span></div>`;
  return h + P.app.slice().sort((a, b) => a.data < b.data ? -1 : 1).map(a => { const f = a.stato === 'fatto', q = f ? 'Fatta' : a.stato === 'lasciato' ? 'Lasciata andare' : a.stato === 'fermo' ? 'Palestra chiusa' : a.stato === 'saltato' || a.data < oggi ? 'Non fatta' : (a.data === oggi ? 'Oggi alle ' : 'alle ') + a.ora; return `<button class="exrow ${f ? 'done' : ''}" ${f ? '' : `data-act="pa-sposta" data-k="${a.k}"`}><span class="st-c">${f ? ic('check', 20, 2.6) : esc(CASA.GG[CASA.wd(a.data)].slice(0, 3))}</span><span class="tx"><div class="nm">${esc(a.nome)}</div><div class="ds">${esc(gd(a.data))} · ${q}</div></span>${f ? '' : ic('chev', 20)}</button>`; }).join('');
}
function vAllena() {
  const oggi = oggiVero();
  if (oggi <= PONTE_FINO) return `<div class="enter">${testata(dataT(), 'Palestra')}<section class="wo-hero" style="margin-top:20px"><div class="k">Fino a domenica 3 gennaio</div><h2>Le sedute di questa settimana</h2><div class="meta">Esercizi, recupero e i pesi che hai già segnato sono tutti lì.</div><button class="btn dark big block" style="margin-top:20px" data-act="ponte">Apri la palestra</button></section>${G() ? settimanaPonte() : ''}<p class="small mut" style="margin:16px 4px 0">Da lunedì 4 si segna direttamente qui, coi tuoi pesi di partenza già dentro.</p></div>`;
  if (!S.pal || !S.pal.sedute) return `<div class="enter">${testata(dataT(), 'Palestra')}<div class="empty"><h2>La scheda non è ancora arrivata</h2><p>Serve la linea una volta sola, poi resta sul telefono.</p><button class="btn pri" data-act="retry">Riprova</button></div></div>`;
  const P = pal(), t = tocca(), u = w(); let h = `<div class="enter">${testata(dataT(), 'Palestra')}`;
  if (P.leggero) h += `<div class="note-pill">${ic('info', 20)}<span>${esc(P.leggero)}</span></div>`;
  if (u) h += riprendiHTML();
  else if (stop()) h += stopHTML();
  else if (t.fatta) h += `<section class="card" style="margin-top:20px"><div class="wo-done"><span class="badge-ok">${ic('check', 22, 2.4)}</span><div><h3>${esc(nomeS(t.k))}: fatta</h3><p class="small">${G() ? (t.pr ? 'Prossima: ' + esc(min1(nomeS(t.pr.k))) + ', ' + min1(CASA.quandoG(t.pr.data, oggi)) + '.' : 'Per questa settimana hai finito.') : 'La prossima volta tocca a «' + esc(min1(nomeS(t.dopo))) + '».'}</p></div></div><button class="btn block" style="margin-top:16px" data-act="pa-riapri" data-d="${oggi}">Rivedi o correggi</button></section>`;
  else if (t.k) {
    h += heroHTML(t.k, G() ? (t.recupero ? 'Recupero di oggi' : 'Seduta di oggi') + (t.ora ? ', alle ' + t.ora : '') : 'Quando vai, tocca a questa', 'Inizia');
    const sera = new Date().getHours() >= 20 && G() && t.se; if (sera) h += `<section class="card tight dom"><b>Oggi non ci sei andato?</b><p class="small">${esc(t.se)}</p></section>`;
    h += `<div class="quattro"><button class="chip" data-act="pa-corta" data-k="${t.k}">${ic('clock', 18)} Ho solo 30 minuti</button>${G() ? `<button class="chip" data-act="pa-sposta" data-k="${t.k}">${ic('swap', 18)} La sposto</button>` : ''}</div>`;
  } else h += `<section class="card" style="margin-top:20px"><h3>Oggi niente pesi</h3><p class="small" style="margin-top:4px">I muscoli crescono adesso.${t.pr ? ' Prossima: ' + esc(min1(nomeS(t.pr.k))) + ', ' + min1(CASA.quandoG(t.pr.data, oggi)) + ' alle ' + esc(t.pr.ora) + '.' : ''}</p></section>`;
  if (!u && P.rec && !stop()) h += `<section class="card tight dom"><b>${esc(P.rec.testo || 'C\'è una seduta da recuperare')}</b><div class="due">${P.rec.proposta && P.rec.proposta.data ? `<button class="btn pri" data-act="pa-rec" data-v="1">Va bene</button>` : ''}<button class="btn" data-act="pa-rec" data-v="0">Lascia stare</button></div></section>`;
  if (!u && P.micro && sedP(P.micro.giorno)) h += `<section class="card tight dom"><b>${esc(nomeS(P.micro.giorno))}, a casa</b><p class="small">${esc(P.micro.testo)}</p><button class="btn block" style="margin-top:12px" data-act="pa-inizia" data-k="${P.micro.giorno}">Inizia</button></section>`;
  h += `<div class="sec-t"><span>${G() ? 'La settimana' : 'Le tue sedute'}</span><span>${t.n} su ${t.su}</span></div><div class="week" style="margin:0 4px 8px"><div class="segs">${Array.from({length: t.su}, (_, i) => `<i class="${i < t.n ? 'f' : ''}"></i>`).join('')}</div></div>`;
  if (G()) h += (P.app || []).slice().sort((a, b) => a.data < b.data ? -1 : 1).map(a => { const f = a.stato === 'fatto', q = f ? 'Fatta' : a.stato === 'lasciato' ? 'Lasciata andare' : a.stato === 'fermo' ? 'Ferma' : a.stato === 'saltato' || a.data < oggi ? 'Non fatta' : a.data === oggi ? 'Oggi alle ' + a.ora : 'alle ' + a.ora; return `<button class="exrow ${f ? 'done' : ''}" data-act="pa-vedi" data-k="${a.k}"><span class="st-c">${f ? ic('check', 20, 2.6) : esc(CASA.GG[CASA.wd(a.data)].slice(0, 3))}</span><span class="tx"><div class="nm">${esc(a.nome)}</div><div class="ds">${esc(gd(a.data))} · ${q}</div></span>${ic('chev', 20)}</button>`; }).join('');
  else h += P.sedute.filter(s => s.k <= 5).map(s => { const x = (S.fatte || []).filter(y => y.k === s.k).pop(); return `<button class="exrow" data-act="pa-vedi" data-k="${s.k}"><span class="st-c">${s.k}</span><span class="tx"><div class="nm">${esc(s.nome)}</div><div class="ds">${x ? 'Ultima volta ' + min1(CASA.quandoG(x.d, oggi)) : 'Mai fatta'} · ${s.min} minuti</div></span>${ic('chev', 20)}</button>`; }).join('');
  h += `<div class="quattro" style="margin-top:20px"><button class="chip" data-act="pa-mano">${ic('pen', 18)} Scrivi una seduta già fatta</button><button class="chip" data-act="andamento">${ic('chart', 18)} I tuoi carichi</button></div>`;
  return h + `</div>`;
}
VISTE.allena = vAllena;

/* anteprima di una seduta */
A['pa-vedi'] = t => pushPage('sedv', +t.dataset.k);
PAGES.sedv = k => {
  const P = sedP(k), a = (pal().app || []).find(x => x.k === k), f = (S.fatte || []).filter(x => x.k === k).pop(); if (!P) return '';
  return `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Indietro">${ic('back', 22)}</button></div><div class="ex-t"><h1>${esc(P.nome)}</h1></div><div class="ex-meta">${riassunto(P)}${a && G() ? ' · ' + esc(gd(a.data)) : ''}</div>${pal().nota && G() ? `<div class="banner">${esc(pal().nota)}</div>` : ''}<div class="exrows">${P.es.map((e, i) => `<button class="exrow" data-act="pa-info" data-n="${esc(e.n)}"><span class="st-c">${i + 1}</span><span class="tx"><div class="nm">${esc(e.n)}</div><div class="ds">${e.p != null && !e.cl ? kg(e.p) + ' kg · ' : ''}${e.s} × ${range(e)}${e.lato ? ' per lato' : ''}${e.un ? ' ' + e.un : ''}</div></span>${ic('info', 20)}</button>`).join('')}</div>${f ? `<button class="btn block" style="margin-top:20px" data-act="pa-riapri" data-d="${f.d}">Rivedi quella di ${esc(min1(gd(f.d)))}</button>` : ''}</div></div>${w() || stop() ? '' : `<div class="pg-bar"><div class="row">${G() && a && a.stato !== 'fatto' ? `<button class="btn big" data-act="pa-sposta" data-k="${k}">Sposta</button>` : ''}<button class="btn pri big" style="flex:1" data-act="pa-inizia" data-k="${k}">Inizia adesso</button></div></div>`}`;
};
const comeSiFa = (n, e) => { const c = (e.cue || '').split(' · ').filter(Boolean); return `<h2>${esc(n)}</h2>${c.length ? `<ol class="passi">${c.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="small" style="margin-top:12px">Per questo esercizio non ho una spiegazione. Chiedimelo in chat.</p>'}${e.errore ? `<div class="cue"><h3>L'errore più comune</h3><p>${esc(e.errore)}</p></div>` : ''}${e.correzione ? `<div class="cue"><h3>Pensa a questo</h3><p>${esc(e.correzione)}</p></div>` : ''}${e.note ? `<div class="cue"><h3>Ricorda</h3><p>${esc(e.note)}</p></div>` : ''}`; };
A['pa-info'] = t => { const e = scheda(t.dataset.n) || {}, h = storiaDi(t.dataset.n); sheet(comeSiFa(t.dataset.n, e) + (h && h.u.length ? `<div class="cue"><h3>Le ultime volte</h3>${h.u.map(x => `<p>${esc(fdate(x.d))}: ${esc(serieTxt(e, x.s))}</p>`).join('')}</div>` : '')); };

/* ---------- si comincia ---------- */
const chiudiPagine = () => { while (layers.length) popLayer(); };
A['pa-inizia'] = t => { if (w()) return A['pa-riprendi'](); const k = +t.dataset.k; if (!sedP(k)) return; chiudiPagine(); crea(k); K.audio && K.audio(); hap('ok'); apriSeduta(); };
A['pa-corta'] = t => { const k = +t.dataset.k; crea(k); W.budget = 30; const T = accorcia(26); tieni(); K.audio && K.audio(); apriSeduta(); toast(T.length ? `Tenuti ${W.ex.length - T.length} esercizi, quelli che contano di più` : 'Ci sta tutta'); };
A['pa-riprendi'] = () => { K.audio && K.audio(); if (!layers.some(l => l.name === 'sed')) apriSeduta(); };
A['pa-butta'] = () => { sheet(`<h2>La butto via?</h2><p class="small">Le serie segnate in questa seduta si perdono.</p><div class="btns"><button class="btn" data-act="pa-butta-ok">Sì, buttala via</button><button class="btn pri" data-act="pop">No, la tengo</button></div>`); };
A['pa-butta-ok'] = () => { const v = W; W = null; tieni(); fermaT(); chiudiPagine(); render(true); toast('Seduta buttata', () => { W = v; tieni(); render(true); }); };
function apriSeduta() { const L = pushPage('sed'); L.onClose = () => K.schermoAcceso && K.schermoAcceso(false); K.schermoAcceso && K.schermoAcceso(true); render(true); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && layers.some(l => l.name === 'sed') && K.schermoAcceso) K.schermoAcceso(true); });

/* pesi di avvicinamento scritti in chiaro */
const avvicina = x => { const e = W.ex.find(q => !q.x); return e && e.p ? x.replace(/(\d+)% × (\d+)/g, (m, a, b) => { const st = /manubri/.test(e.at) ? 1 : 2.5; return `${kg(Math.max(st, Math.round(e.p * a / 100 / st) * st))} kg × ${b}`; }) : x; };
const rigaTempo = () => { if (!W || W.mano || !W.start) return ''; const f = passati(), r = resta(), tot = Math.round(f + r); return `${Math.round(f)} min fatti${r >= 1 ? ` · ne mancano circa ${Math.max(1, Math.round(r / 5) * 5)}` : ''}${tot > W.budget + 4 && r > 2 ? ` · oltre i ${W.budget}` : ''}`; };
PAGES.sed = () => {
  if (!W) return ''; const L = W.ex, nd = L.filter(chiuso).length, P = sedP(W.k) || {risc: [], defa: []}, pross = L.find(e => !chiuso(e));
  const testa = `<div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Esci, la seduta resta aperta">${ic('back', 22)}</button><button class="chip" data-act="pa-altro">${ic('altro', 20)} Altro</button></div><div class="wo-head"><div><div class="date">${W.mano ? 'Seduta di ' + esc(min1(gd(W.d))) : esc(fdate(W.d, {weekday: 'long', day: 'numeric', month: 'long'}))}</div><h1>${esc(W.nome)}</h1><div class="elapsed" data-tempo>${rigaTempo()}</div></div><div class="prog">${ring(L.length ? nd / L.length : 0, 64, 6)}<b>${nd}/${L.length}</b></div></div>`;
  if (!W.risc) return `<div class="pg-scroll"><div class="pg-in">${testa}${W.storta ? `<div class="note-pill">${ic('moon', 20)}<span>${esc(W.storta)}</span></div>` : ''}<h2 style="margin:24px 4px 0">Prima il riscaldamento</h2><ol class="passi" style="font-size:17px">${P.risc.map(x => `<li>${esc(avvicina(x))}</li>`).join('')}</ol></div></div><div class="pg-bar"><button class="btn pri big block" data-act="pa-risc">Fatto, si comincia</button></div>`;
  const T = !W.mano && !W.okT ? daTogliere(W.budget - passati()) : [];
  let h = `<div class="pg-scroll"><div class="pg-in">${testa}`;
  if (W.storta) h += `<div class="note-pill">${ic('moon', 20)}<span>${esc(W.storta)}</span></div>`;
  if ((W.fermi || []).length) h += `<div class="note-pill">${ic('info', 20)}<span>${esc(CASA.elenco(W.fermi))}: oggi ${W.fermi.length === 1 ? 'si ferma, hai segnato dolore' : 'si fermano, hai segnato dolore'}.</span></div>`;
  if (T.length) h += `<section class="card tight dom"><b>Per stare nei ${W.budget} minuti</b><p class="small">Togli ${esc(CASA.elenco(T.map(e => min1(e.cambio || e.n))))}. Gli altri contano di più.</p><div class="due"><button class="btn pri" data-act="pa-taglia">Togli</button><button class="btn" data-act="pa-okt">Le faccio tutte</button></div></section>`;
  if (W.mano) h += `<button class="btn block" style="margin-top:16px" data-act="pa-incolla">${ic('mic', 20)} Detta o incolla tutto insieme</button>`;
  h += `<div class="exrows">${L.map(e => { const n = fatteN(e), c = chiuso(e), F = e.sets.filter(x => x.ok).map(x => [x.p, x.r]); return `<button class="exrow ${e.x || e.stop ? 'skip' : c ? 'done' : n ? 'part' : ''}" data-act="pa-es" data-id="${e.id}"><span class="st-c">${c && !e.x && !e.stop ? ic('check', 20, 2.6) : n ? n + '/' + e.sets.length : L.indexOf(e) + 1}</span><span class="tx"><div class="nm">${esc(e.cambio || e.n)}</div><div class="ds">${e.x ? (e.x === 'tempo' ? 'Tolto per il tempo' : 'Saltato') : F.length ? esc(serieTxt(e, F)) + (e.stop ? ' · fermato' : '') : (e.p != null && !e.cl ? kg(e.p) + ' kg · ' : '') + e.sets.length + ' × ' + range(e)}</div></span>${ic('chev', 20)}</button>`; }).join('')}</div><div class="quattro"><button class="chip" data-act="pa-agg">${ic('plus', 18)} Aggiungi un esercizio</button></div></div></div>`;
  return h + `<div class="pg-bar">${pross ? `<div class="row"><button class="btn big" data-act="pa-fine">Finisci qui</button><button class="btn pri big" style="flex:1" data-act="pa-es" data-id="${pross.id}">${fatteN(pross) ? 'Riprendi' : nd ? 'Prossimo' : 'Primo esercizio'} ${ic('chev', 20, 2.4)}</button></div>` : `<button class="btn pri big block" data-act="pa-fine">Chiudi la seduta</button>`}</div>`;
};
A['pa-risc'] = () => { W.risc = true; tieni(); hap('ok'); rerenderLayers(); const e = W.ex.find(x => !chiuso(x)); if (e) A['pa-es']({dataset: {id: e.id}}); };
A['pa-taglia'] = () => { const T = daTogliere(W.budget - passati()); T.forEach(e => { e.x = 'tempo'; }); tieni(); hap('ok'); rerenderLayers(); toast('Tolti', () => { T.forEach(e => { delete e.x; }); W.okT = true; tieni(); rerenderLayers(); }); };
A['pa-okt'] = () => { W.okT = true; tieni(); rerenderLayers(); };
A['pa-altro'] = () => sheet(`<h2>${esc(W.nome)}</h2>${W.mano ? '' : `<button class="opt" data-act="pa-30">Ho poco tempo: tieni solo l'essenziale${ic('clock', 20)}</button>`}<button class="opt" data-act="pa-ordine">Cambia ordine${ic('sort', 20)}</button><button class="opt" data-act="pa-nota">Scrivi o detta una nota${ic('mic', 20)}</button>${(sedP(W.k) || {}).defa && sedP(W.k).defa.length ? `<button class="opt" data-act="pa-defa">Allungamenti alla fine${ic('info', 20)}</button>` : ''}<button class="opt" data-act="pa-butta" style="color:var(--tx3)">Butta via la seduta${ic('trash', 20)}</button>`);
const inFoglio = f => { popLayer(); setTimeout(f, 280); };
['pa-butta'].forEach(k => { const f = A[k]; A[k] = () => layers.length && layers[layers.length - 1].kind === 'sheet' ? inFoglio(f) : f(); });
A['pa-defa'] = () => inFoglio(() => sheet(`<h2>Alla fine</h2><p class="small">Solo se ti senti rigido: 2 volte 30 secondi per posizione.</p><ol class="passi">${sedP(W.k).defa.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`));
A['pa-30'] = () => { popLayer(); const era = JSON.stringify(W); W.budget = Math.round(passati()) + 30; const T = accorcia(28); tieni(); rerenderLayers(); toast(T.length ? 'Accorciata: tolti ' + plur(T.length, 'esercizio', 'esercizi') : 'In 30 minuti ci stai', () => { W = JSON.parse(era); W.okT = true; tieni(); rerenderLayers(); }); };
A['pa-nota'] = () => inFoglio(() => { sheet(`<h2>Una nota</h2><p class="small">Scrivi, o usa il microfono della tastiera.</p><textarea class="field" id="pa-nt" rows="3" style="margin-top:16px" maxlength="200">${esc(W.nota || '')}</textarea><div class="btns"><button class="btn pri big" data-act="pa-nota-ok">Salva</button></div>`); setTimeout(() => $('#pa-nt') && $('#pa-nt').focus(), 300); });
A['pa-nota-ok'] = () => { W.nota = $('#pa-nt').value.trim(); tieni(); popLayer(); toast('Nota salvata'); rerenderLayers(); };
const ordHTML = () => `<h2>Cambia ordine</h2><div class="exrows">${W.ex.filter(e => !chiuso(e)).map(e => `<div class="exrow" style="min-height:60px"><span class="tx nm">${esc(e.cambio || e.n)}</span><div class="mv" style="flex-direction:row"><button data-act="pa-mv" data-id="${e.id}" data-d="-1" aria-label="Prima">${ic('up', 20)}</button><button data-act="pa-mv" data-id="${e.id}" data-d="1" aria-label="Dopo">${ic('down', 20)}</button></div></div>`).join('')}</div><div class="btns"><button class="btn pri" data-act="pop">Fatto</button></div>`;
A['pa-ordine'] = () => inFoglio(() => sheet(ordHTML()));
A['pa-mv'] = t => { const V = W.ex.filter(e => !chiuso(e)), i = V.findIndex(e => e.id === t.dataset.id), j = i + +t.dataset.d; if (!V[j]) return; const a = W.ex.indexOf(V[i]), b = W.ex.indexOf(V[j]); [W.ex[a], W.ex[b]] = [W.ex[b], W.ex[a]]; tieni(); hap('sel'); sheetSet(ordHTML()); rerenderLayers(); };

/* ---------- l'esercizio ---------- */
A['pa-es'] = t => { const top = layers[layers.length - 1]; if (top && top.name === 'es') return vaiA(t.dataset.id); pushPage('es', t.dataset.id); };
function vaiA(id) { const L = layers.find(l => l.name === 'es'); if (!L) return A['pa-es']({dataset: {id}}); L.arg = id; L.el.classList.remove('in'); setTimeout(() => { rerenderLayers(); const s = $('.pg-scroll', L.el); if (s) s.scrollTop = 0; L.el.classList.add('in'); }, 110); }
const stp = (e, i, f) => { const x = e.sets[i], v = x[f], p = f === 'p', d = `data-id="${e.id}" data-i="${i}" data-f="${f}"`; return `<div class="stp"><button class="pm" data-act="pa-step" data-hold ${d} data-d="-1" aria-label="${p ? 'Meno peso' : 'Una in meno'}">${ic('minus', 26, 2.2)}</button><button class="mid ${v == null ? 'empty-v' : ''}" data-act="pa-kp" ${d}><b data-val="${e.id}-${i}-${f}">${v == null ? 'Scrivi' : p ? kg(v) : v}</b><span>${p ? uni(e) : eRip(e) + (e.lato ? ' per lato' : '')}</span></button><button class="pm" data-act="pa-step" data-hold ${d} data-d="1" aria-label="${p ? 'Più peso' : 'Una in più'}">${ic('plus', 26, 2.2)}</button></div>`; };
const passoP = (e, v) => /manubri/.test(e.at) ? (v < 10 ? 1 : 2) : e.st || 2.5;
/* quante ne avanzavano: si chiede sulla prima serie, e' quello che fa salire il peso */
const chiediRir = e => !e.cl && !e.un && !e.x && e.sets[0] && e.sets[0].ok && e.sets[0].a == null;
const rirHTML = (e, corto) => `<div class="rir"><b>${corto ? esc(e.cambio || e.n) : 'Quante te ne restavano?'}</b><p class="small">${corto ? 'Prima serie, ' + mostraS(e, [e.sets[0].p, e.sets[0].r]) : 'Dopo la prima serie, prima di non farcela più. Mi serve per farti salire di peso.'}</p><div class="segm">${[0, 1, 2, 3, 4, 5].map(v => `<button class="${e.sets[0].a === v ? 'on' : ''}" data-act="pa-rir" data-id="${e.id}" data-v="${v}">${v === 5 ? '5+' : v}</button>`).join('')}</div></div>`;
PAGES.es = id => {
  const e = trova(id); if (!e) return ''; const i = W.ex.indexOf(e), att = attiva(e), n = e.sets.length, u = ultima(e.cambio || e.n, W.d), nx = W.ex.slice(i + 1).concat(W.ex.slice(0, i)).find(x => !chiuso(x)), kgU = CASA.val(S.reg, `kg|${G() ? 'g' : 'd'}|${e.n}`), c1 = (e.cue || '').split(' · ')[0];
  let h = `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Tutti gli esercizi">${ic('back', 22)}</button><span class="small">Esercizio ${i + 1} di ${W.ex.length}</span>${W.mano ? '<span style="width:48px"></span>' : `<button class="chip" data-act="pa-occ" data-id="${id}">Occupata</button>`}</div><div class="ex-t"><h1>${esc(e.cambio || e.n)}</h1></div>`;
  h += `<div class="mira">${e.p != null && !e.cl ? `<b>${kg(e.p)} kg</b>` : ''}<span>${n} × ${range(e)}${e.un ? ' ' + e.un : ''}${e.lato ? ' per lato' : ''}</span><span>recupero ${e.rec >= 60 ? mmss(e.rec) + ' min' : e.rec + ' s'}</span></div>`;
  if (c1) h += `<button class="tec" data-act="pa-come" data-id="${id}">${ic('info', 18)}<span>${esc(c1)}</span></button>`;
  if (u) h += `<div class="last"><div><div class="l">${esc(CASA.maiu(CASA.quandoG(u.d, oggiVero())))}</div><b>${esc(serieTxt(e, u.s))}</b></div>${u.s[0][2] != null ? `<span class="small" style="margin-left:auto">te ne restavano ${u.s[0][2] >= 5 ? '5 o più' : u.s[0][2]}</span>` : ''}</div>`;
  if (pulito(e) && !e.cambio) h += `<p class="perche">${esc(pulito(e))}</p>`;
  if (!u && !e.cl && !e.sets.some(x => x.ok) && e.p == null) h += `<div class="first">${G() || kgU ? '' : 'Prima volta. '}Parti leggero: devono restarti ${e.rir >= 3 ? 'almeno ' + e.rir : '2 o 3'} ripetizioni. Il peso lo scegli tu.${kgU && kgU.u ? ' Di solito usavi ' + kg(kgU.u) + ' kg.' : ''}</div>`;
  if (e.dol) h += `<div class="first">Fastidio ${e.dol.v} su 10${e.dol.dove ? ', ' + esc(min1(e.dol.dove)) : ''}. ${e.stop ? 'Questo esercizio oggi si ferma.' : 'Peso abbassato: se torna, fermati.'}</div>`;
  if (e.x) h += `<div class="empty" style="padding:32px 8px"><p>${e.x === 'tempo' ? 'Tolto per il tempo.' : 'Saltato.'}</p><button class="btn" data-act="pa-rimetti" data-id="${id}">Rimettilo</button></div>`;
  else if (!e.stop || fatteN(e)) {
    h += `<div class="sets">`;
    e.sets.forEach((x, j) => {
      if (j !== att && (x.ok || e.stop || att != null)) { if (e.stop && !x.ok) return; h += `<button class="srow ${x.ok ? 'done' : ''} ${S.ui.pop === e.id + '-' + j ? 'pop' : ''}" data-act="pa-mod" data-id="${id}" data-i="${j}"><span class="n">${x.ok ? ic('check', 16, 3) : j + 1}</span><span class="v"><b>${esc(mostraS(e, [x.p, x.r]))}</b>${!(x.p > 0) && e.un !== 'secondi' ? `<span class="small mut">&nbsp;${eRip(e)}</span>` : ''}${x.a != null ? `<span class="small mut">&nbsp; ${x.a >= 5 ? '5 o più' : x.a} di riserva</span>` : ''}</span></button>`; }
      else if (j === att) h += `<div class="active"><div class="ah"><b>Serie ${j + 1} di ${n}</b><span>${e.rir != null && !e.cl && !e.un ? `fermati quando te ne restano ${e.rir}` : ''}</span></div>${e.cl ? '' : stp(e, j, 'p')}${stp(e, j, 'r')}<button class="btn pri big block" data-act="pa-fatta" data-id="${id}" data-i="${j}" style="margin-top:8px">${ic('check', 24, 2.6)} ${x.ok ? 'Salva' : 'Fatta'}</button>${x.ok || n > 1 ? `<div style="text-align:center;margin-top:4px"><button class="link" data-act="pa-togli" data-id="${id}" data-i="${j}" style="color:var(--tx3)">Togli questa serie</button></div>` : ''}</div>`;
      if (j === 0 && chiediRir(e)) h += rirHTML(e);
    });
    h += `</div>`;
  }
  if (!e.x) h += `<div class="tools">${e.stop ? '' : `<button class="chip" data-act="pa-piu" data-id="${id}">${ic('plus', 18)} Una serie</button>`}<button class="chip ${e.dol ? 'on' : ''}" data-act="pa-dol" data-id="${id}">Fastidio</button><button class="chip ${e.nota ? 'on' : ''}" data-act="pa-enota" data-id="${id}">${ic('mic', 18)} Nota</button><button class="chip" data-act="pa-cambia" data-id="${id}">${ic('swap', 18)} Cambia</button>${chiuso(e) ? '' : `<button class="chip" data-act="pa-salta" data-id="${id}">Salta</button>`}</div>`;
  h += `</div></div><div class="pg-bar">${chiuso(e) ? (nx ? `<button class="btn pri big block" data-act="pa-es" data-id="${nx.id}">Prossimo: ${esc(nx.cambio || nx.n)} ${ic('chev', 20, 2.4)}</button>` : `<button class="btn pri big block" data-act="pa-fine">Chiudi la seduta</button>`) : ''}</div>`;
  return h;
};
const tocco = () => { W.t = Date.now(); tieni(); };
A['pa-step'] = t => { const e = trova(t.dataset.id), x = e.sets[+t.dataset.i], f = t.dataset.f, d = +t.dataset.d; if (f === 'p' && x.p == null) return A['pa-kp'](t); const st = f === 'p' ? passoP(e, d < 0 ? x.p - .01 : x.p) : e.un === 'secondi' ? 5 : 1; x[f] = clamp(Math.round((x[f] + d * st) * 100) / 100, f === 'p' ? 0 : 1, f === 'p' ? 999 : 300); if (f === 'p') x.tocco = 1; const el = $(`[data-val="${e.id}-${t.dataset.i}-${f}"]`); if (el) el.textContent = f === 'p' ? kg(x.p) : x.r; hap('sel'); tocco(); };
A['pa-kp'] = t => { const e = trova(t.dataset.id), i = +t.dataset.i, f = t.dataset.f, x = e.sets[i]; openKeypad({titolo: `${e.cambio || e.n}, serie ${i + 1}`, unit: f === 'p' ? uni(e) : eRip(e), value: x[f], dec: f === 'p', step: f === 'p' ? passoP(e, x.p || 0) : 1, onSave: v => { x[f] = f === 'p' ? Math.round(v * 100) / 100 : Math.max(1, Math.round(v)); if (f === 'p') x.tocco = 1; tocco(); rerenderLayers(); if (t.poi) t.poi(); }}); };
A['pa-mod'] = t => { const e = trova(t.dataset.id); e.att = e.att === +t.dataset.i ? null : +t.dataset.i; tieni(); hap('sel'); rerenderLayers(); };
/* un doppio tocco su «Fatta» vale uno: per un attimo il resto non risponde */
let fermo = 0; document.addEventListener('click', e => { if (Date.now() < fermo && e.target.closest('.page')) { e.stopPropagation(); e.preventDefault(); } }, true);
A['pa-fatta'] = t => {
  const e = trova(t.dataset.id), i = +t.dataset.i, x = e.sets[i]; if (x.p == null) return A['pa-kp']({dataset: {id: e.id, i, f: 'p'}, poi: () => { if (x.p != null) A['pa-fatta'](t); }});
  const era = x.ok; x.ok = true; fermo = Date.now() + 350; if (!x.q) x.q = Date.now(); e.att = null; if (!W.start && !W.mano) W.start = Date.now();
  if (!era) e.sets.forEach((y, j) => { if (j > i && !y.ok) y.p = x.p; });
  const altre = !chiuso(e), qualcosa = W.ex.some(q => !chiuso(q)); S.ui.pop = e.id + '-' + i; tocco();
  if (era) { hap('light'); toast('Corretta'); } else { hap('ok'); if (!W.mano) { if (altre) recupero(e.rec, `Poi serie ${fatteN(e) + 1} di ${e.sets.length}`); else if (qualcosa) recupero(e.rec, 'Poi si cambia'); else fermaT(); } }
  rerenderLayers(); S.ui.pop = null; const L = layers.find(l => l.name === 'es'), q = L && ($('.rir', L.el) || $('.active', L.el)); if (q) q.scrollIntoView({block: 'center', behavior: 'smooth'});
};
A['pa-togli'] = t => { const e = trova(t.dataset.id), i = +t.dataset.i, v = e.sets.splice(i, 1)[0]; e.att = null; tocco(); rerenderLayers(); toast('Serie tolta', () => { e.sets.splice(i, 0, v); tocco(); rerenderLayers(); }); };
A['pa-piu'] = t => { const e = trova(t.dataset.id), l = e.sets[e.sets.length - 1] || {p: e.cl ? 0 : e.p == null ? null : e.p, r: e.min}; e.sets.push({p: l.p, r: l.r}); e.att = null; tocco(); hap('light'); rerenderLayers(); };
A['pa-rir'] = t => {
  const e = trova(t.dataset.id), v = +t.dataset.v, x = e.sets[0]; x.a = v; hap('ok'); tocco();
  /* se la prima serie era molto lontana da quello che serve, propongo il peso delle prossime: decide chi si allena */
  const st = passoP(e, x.p), nuovo = v === 0 && e.rir >= 1 ? Math.max(0, x.p - st) : v >= e.rir + 3 ? x.p + st : null, resto = e.sets.filter((y, j) => j && !y.ok);
  if (nuovo != null && resto.length && !resto.some(y => y.tocco) && layers.some(l => l.name === 'es')) toast(`${v === 0 ? 'Era pesante' : 'Era leggera'}: le prossime a ${kg(nuovo)} kg`, () => { resto.forEach(y => { y.p = x.p; }); tocco(); rerenderLayers(); }), resto.forEach(y => { y.p = nuovo; }), tocco();
  rerenderLayers(); if (fine_) sheetFine();
};
A['pa-come'] = t => { const e = trova(t.dataset.id); sheet(comeSiFa(e.cambio || e.n, e.cambio ? scheda(e.cambio) || {} : e)); };
A['pa-salta'] = t => { const e = trova(t.dataset.id), i = W.ex.indexOf(e); e.x = 'saltato'; tocco(); hap('light'); const nx = W.ex.slice(i + 1).concat(W.ex.slice(0, i)).find(x => !chiuso(x)); toast('Saltato', () => { delete e.x; tocco(); vaiA(e.id); }); nx ? vaiA(nx.id) : popLayer(); };
A['pa-rimetti'] = t => { const e = trova(t.dataset.id); delete e.x; tocco(); rerenderLayers(); };
/* macchina occupata o esercizio da cambiare */
const altHTML = (e, occ) => { const L = e.alt || []; return `<h2>${occ ? 'Macchina occupata' : 'Cambia esercizio'}</h2>${occ ? `<button class="opt" data-act="pa-dopo" data-id="${e.id}"><span>Lo faccio dopo<small>Intanto passi al prossimo</small></span>${ic('sort', 20)}</button>` : ''}${L.map(a => { const h = storiaDi(a), r = scheda(a) || {}; return `<button class="opt" data-act="pa-camb-ok" data-id="${e.id}" data-n="${esc(a)}"><span>${esc(a)}<small>${h && h.u[0] ? 'Ultima volta ' + esc(serieTxt(r, h.u[0].s)) : 'Stesso muscolo'}</small></span>${ic('swap', 20)}</button>`; }).join('')}${e.altT && !L.length ? `<p class="small" style="margin-top:12px">${esc(e.altT)}</p>` : ''}<input class="field" id="pa-cn" autocomplete="off" placeholder="Oppure scrivi un altro esercizio" style="margin-top:12px"><div class="btns"><button class="btn" data-act="pa-camb-ok" data-id="${e.id}">Usa quello che ho scritto</button>${e.cambio ? `<button class="btn ghost" data-act="pa-camb-no" data-id="${e.id}">Torna a ${esc(e.n)}</button>` : ''}</div>`; };
A['pa-occ'] = t => sheet(altHTML(trova(t.dataset.id), true)); A['pa-cambia'] = t => sheet(altHTML(trova(t.dataset.id), false));
A['pa-dopo'] = t => { const e = trova(t.dataset.id), i = W.ex.indexOf(e), nx = W.ex.slice(i + 1).find(x => !chiuso(x)) || W.ex.find(x => !chiuso(x) && x !== e); popLayer(); if (!nx) return toast('È rimasto solo questo'); W.ex.splice(i, 1); W.ex.splice(W.ex.indexOf(nx) + 1, 0, e); tocco(); toast('Lo rimetto dopo'); vaiA(nx.id); };
A['pa-camb-ok'] = t => { const e = trova(t.dataset.id), n = (t.dataset.n || ($('#pa-cn') || {}).value || '').trim().slice(0, 80); if (!n) return toast('Scrivi il nome'); const r = scheda(n) || {}, h = storiaDi(n), p = h && h.u[0] ? h.u[0].s[0][0] : null; if (!e.orig) e.orig = {at: e.at, cl: e.cl, st: e.st, lato: e.lato, p: e.p, cue: e.cue, sets: JSON.parse(JSON.stringify(e.sets))}; Object.assign(e, {cambio: n, at: r.at || '', cl: r.cl, st: r.st || 2.5, lato: r.lato, p: r.cl ? null : p, cue: r.cue || ''}); e.sets.forEach(x => { if (!x.ok) x.p = r.cl ? 0 : p; }); tocco(); popLayer(); hap('ok'); rerenderLayers(); toast('Cambiato: ' + n); };
A['pa-camb-no'] = t => { const e = trova(t.dataset.id); if (e.orig) { Object.assign(e, e.orig); delete e.orig; } delete e.cambio; tocco(); popLayer(); rerenderLayers(); };
/* fastidio: zona e scala. Da 4 un quarto di peso in meno, da 6 l'esercizio si ferma */
let DO = null; const dolHTML = () => `<h2>Dove ti dà fastidio?</h2><div class="chips" style="margin-top:12px">${['Spalla sinistra', 'Spalla destra', 'Gomito', 'Polso', 'Schiena bassa', 'Collo', 'Ginocchio', 'Anca', 'Altro'].map(z => `<button class="chip ${DO.dove === z ? 'on' : ''}" data-act="pa-dz" data-v="${z}">${z}</button>`).join('')}</div><h3 style="margin:20px 0 8px">Quanto, da 0 a 10?</h3><div class="undici">${Array.from({length: 11}, (_, v) => `<button class="${DO.v === v ? 'on' : ''}" data-act="pa-dv" data-v="${v}">${v}</button>`).join('')}</div><p class="small" style="margin-top:12px">${DO.v == null ? '0 niente, 10 il peggiore che puoi immaginare.' : DO.v >= 6 ? 'Questo esercizio oggi si ferma.' : DO.v >= 4 ? 'Tolgo un quarto del peso. Se torna, ti fermi.' : 'Continua, senza forzare. Me lo segno.'}</p><div class="btns"><button class="btn pri big" data-act="pa-dok" ${DO.v == null ? 'disabled' : ''}>Salva</button></div>`;
A['pa-dol'] = t => { const e = trova(t.dataset.id); DO = {id: e.id, v: e.dol ? e.dol.v : null, dove: e.dol ? e.dol.dove : null}; sheet(dolHTML()); };
A['pa-dz'] = t => { DO.dove = t.dataset.v; hap('sel'); sheetSet(dolHTML()); }; A['pa-dv'] = t => { DO.v = +t.dataset.v; hap('sel'); sheetSet(dolHTML()); };
A['pa-dok'] = () => { const e = trova(DO.id), T = pal().telefono && pal().telefono.dolore_esercizio || {}, g = T.giallo_da || 4, r = T.rosso_da || 6; e.stop = false; e.dol = DO.v > 0 ? {v: DO.v, dove: DO.dove || ''} : null; if (DO.v >= r) { e.stop = true; fermaT(); } else if (DO.v >= g) e.sets.forEach(x => { if (!x.ok && x.p > 0 && !x.meno) { const s = passoP(e, x.p); x.p = Math.max(0, Math.round(x.p * .75 / s) * s); x.meno = 1; } }); tocco(); popLayer(); hap('warn'); rerenderLayers(); };
A['pa-enota'] = t => { const e = trova(t.dataset.id); sheet(`<h2>${esc(e.cambio || e.n)}</h2><p class="small">Scrivi, o usa il microfono della tastiera.</p><textarea class="field" id="pa-en" rows="3" style="margin-top:16px" maxlength="160">${esc(e.nota || '')}</textarea><div class="btns"><button class="btn pri big" data-act="pa-en-ok" data-id="${e.id}">Salva</button></div>`); setTimeout(() => $('#pa-en') && $('#pa-en').focus(), 300); };
A['pa-en-ok'] = t => { trova(t.dataset.id).nota = $('#pa-en').value.trim(); tocco(); popLayer(); toast('Nota salvata'); rerenderLayers(); };
/* esercizio in piu */
const nomi = () => { const s = {}; pal().sedute.forEach(x => x.es.forEach(e => { s[e.n] = 1; e.alt.forEach(a => { s[a] = 1; }); })); Object.keys(S.storia || {}).forEach(n => { s[n] = 1; }); return Object.keys(s); };
const aggSug = q => { const el = $('#pa-sug'), ql = norm(q); if (!el) return; const L = nomi().filter(n => !W.ex.some(e => norm(e.n) === norm(n))), M = L.filter(n => ql ? ql.split(' ').every(p => norm(n).includes(p)) : BRACCIA.test((scheda(n) || {}).g || '')).slice(0, 5); el.innerHTML = M.map(n => `<button class="opt" data-act="pa-agg-ok" data-n="${esc(n)}">${esc(n)}${ic('plus', 20)}</button>`).join('') + (ql && !M.some(n => norm(n) === ql) ? `<button class="opt" data-act="pa-agg-ok" data-n="${esc(q.trim())}">Aggiungi «${esc(q.trim())}»${ic('plus', 20)}</button>` : ''); };
A['pa-agg'] = () => { sheet(`<h2>Aggiungi un esercizio</h2><input class="field" id="pa-an" autocomplete="off" placeholder="Scrivi il nome" style="margin-top:12px"><div id="pa-sug"></div>`); aggSug(''); };
document.addEventListener('input', e => { if (e.target.id === 'pa-an') aggSug(e.target.value); else if (e.target.id === 'pa-fnota' && W) { W.nota = e.target.value; tieni(); } });
A['pa-agg-ok'] = t => { const n = t.dataset.n, r = scheda(n) || {}, h = storiaDi(n), p = r.p != null ? r.p : h && h.u[0] ? h.u[0].s[0][0] : null, e = nuovoEs(Object.assign({alt: [], g: '', at: '', rir: 2, rec: 90, min: 8, max: 12, st: 2.5}, r, {n, s: Math.min(3, r.s || 3), p, extra: true, t: ''})); W.ex.push(e); tocco(); popLayer(); hap('ok'); rerenderLayers(); setTimeout(() => A['pa-es']({dataset: {id: e.id}}), 280); };

/* ---------- recupero: conta sull'ora di fine, quindi resta giusto anche se chiudi l'app ---------- */
const KT = DK + 'recupero'; let iv = null, suonato = false; const tm = () => load(KT, null);
function recupero(sec, poi) { save(KT, {f: Date.now() + sec * 1000, s: sec, n: poi}); suonato = false; batti(); }
function fermaT() { save(KT, null); batti(); }
function batti() {
  const x = tm(), el = $('#timer'); if (!x || Date.now() - x.f > 10 * 60000) { if (x) save(KT, null); el.innerHTML = ''; clearInterval(iv); iv = null; return; }
  if (!iv) iv = setInterval(batti, 250); const q = Math.ceil((x.f - Date.now()) / 1000);
  if (!$('.tm', el)) el.innerHTML = `<div class="tm"><div class="rg"><svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="20" fill="none" stroke="var(--s3)" stroke-width="4"/><circle class="gira" cx="24" cy="24" r="20" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-dasharray="125.66"/></svg></div><div class="tx"><b></b><span></span></div><button data-act="pa-t30">+30 s</button><button class="sk" data-act="pa-tx">Salta</button></div>`;
  const t = $('.tm', el); t.classList.toggle('fin', q <= 0); $('b', t).textContent = q > 0 ? mmss(q) : 'Vai'; $('.tx span', t).textContent = x.n; $('.sk', t).textContent = q > 0 ? 'Salta' : 'Ok'; $('.gira', t).setAttribute('stroke-dashoffset', (125.66 * (1 - clamp(q / x.s, 0, 1))).toFixed(1));
  if (q <= 0 && !suonato) { suonato = true; if (q > -4) { hap('ok'); setTimeout(() => hap('ok'), 450); K.bip && K.bip(); } }
}
A['pa-t30'] = () => { const x = tm(); if (!x) return; x.f = Math.max(x.f, Date.now()) + 30000; x.s += 30; suonato = false; save(KT, x); hap('light'); batti(); }; A['pa-tx'] = () => { fermaT(); hap('light'); };
setInterval(() => { const s = rigaTempo(); $$('[data-tempo]').forEach(x => { x.textContent = s; }); }, 20000);

/* ---------- la fine: due o tre cose vere, poi stop ---------- */
let fine_ = false;
function vere() {
  const F = W.ex.filter(fatteN), out = []; let su = [];
  F.forEach(e => { const n = e.cambio || e.n, h = storiaDi(n), L = e.sets.filter(x => x.ok), m = L.reduce((a, x) => e1(x.p, x.r) > e1(a.p, a.r) ? x : a, L[0]); if (!h || e.cl || !(m.p > 0)) return; const prima = (h.p || []).filter(q => q[0] < W.d).reduce((a, q) => Math.max(a, e1(q[1], q[2])), 0), u = ultima(n, W.d);
    if (prima > 0 && e1(m.p, m.r) > prima * 1.001) su.push({t: e1(m.p, m.r) / prima, n, x: `${n}: ${kg(m.p)} kg × ${m.r}, il tuo massimo finora.`}); else if (u && m.p > Math.max(...u.s.map(q => q[0]))) su.push({t: 1, n, x: `${n}: ${kg(m.p - Math.max(...u.s.map(q => q[0])))} kg in più dell'ultima volta.`}); });
  su.sort((a, b) => b.t - a.t).slice(0, 2).forEach(x => out.push(x.x));
  const br = e => { const g = [e.g, e.g2]; return (BRACCIA.test(g[0] || '') ? 1 : 0) + (BRACCIA.test(g[1] || '') ? .5 : 0); }, oggi = F.reduce((a, e) => a + br(e) * fatteN(e), 0);
  if (G() && oggi >= 2) { const v = (pal().volume || []).filter(x => BRACCIA.test(x[0])), sett = v.reduce((a, x) => a + x[1], 0); const rif = pal().giorno === W.d && !(S.fatte || []).some(x => x.d === W.d); out.push(`Braccia: ${nf(oggi, 0)} serie oggi${rif && sett ? `, ${nf(oggi + sett, 0)} negli ultimi 7 giorni` : ''}.`); }
  if (out.length < 2) { const vv = F.map(e => ({e, u: ultima(e.cambio || e.n, W.d)})).filter(x => x.u && !x.e.cl), somma = L => L.reduce((a, s) => a + s[0] * s[1], 0), a = vv.reduce((q, x) => q + somma(x.e.sets.filter(s => s.ok).map(s => [s.p, s.r])), 0), b = vv.reduce((q, x) => q + somma(x.u.s), 0); if (b > 0 && a > b * 1.02) out.push(`${nfg(a - b)} kg sollevati in più dell'ultima volta, sugli stessi esercizi.`); }
  const s = F.reduce((a, e) => a + fatteN(e), 0), mi = durata(); out.push(`${plur(s, 'serie', 'serie')}${mi ? ' in ' + plur(mi, 'minuto', 'minuti') : ''}.`); return out.slice(0, 3);
}
const durata = () => { if (!W || W.mano || !W.start) return null; const q = W.ex.flatMap(e => e.sets.filter(x => x.q).map(x => x.q)); if (!q.length) return null; return clamp(Math.round((Math.max(...q) - W.start) / 60000) + 1, 1, 240); };
A['pa-fine'] = () => { if (!w()) return; const L = layers.find(l => l.name === 'es'); if (L) popLayer(); fermaT(); pushPage('fine'); };
const sheetFine = () => rerenderLayers();
PAGES.fine = () => {
  if (S.ui.chiusa) { const c = S.ui.chiusa; return `<div class="pg-scroll"><div class="pg-in"><div class="done-art" style="margin-left:4px">${ic('check', 48, 2.6)}</div><h1 style="margin:0 4px">${esc(c.nome)}: salvata</h1><ul class="vere">${c.vere.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="small mut" style="margin:20px 4px 0" data-stato-sync>${K.statoSync()}</p></div></div><div class="pg-bar"><button class="btn pri big block" data-act="pa-casa">Ok</button></div>`; }
  if (!W) return ''; const F = W.ex.filter(fatteN), manca = F.filter(chiediRir), meta = W.ex.filter(e => !chiuso(e));
  let h = `<div class="pg-scroll"><div class="pg-in"><div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Torna alla seduta">${ic('back', 22)}</button></div><div class="fine-hero"><div class="date">${esc(W.nome)}</div><h1>${F.length ? 'Seduta finita' : 'Nessuna serie segnata'}</h1></div>`;
  if (!F.length) h += `<p class="sub" style="margin:8px 4px 0">Se l'hai fatta ma non hai segnato, chiudila lo stesso: conta nella settimana.</p>`;
  else h += `<ul class="vere">${vere().map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (meta.length && F.length) h += `<p class="small" style="margin:12px 4px 0">Non finiti: ${esc(CASA.elenco(meta.map(e => min1(e.cambio || e.n))))}.</p>`;
  if (manca.length) h += `<section class="card tight" style="margin-top:20px"><b>Quante te ne restavano?</b><p class="small" style="margin-top:2px">Nella prima serie. Senza questo il peso non sale.</p>${manca.map(e => rirHTML(e, true)).join('')}</section>`;
  h += `<div class="sec-t"><span>Com'è stata?</span></div><div class="voto">${[['facile', 'Facile'], ['giusta', 'Giusta'], ['dura', 'Dura'], ['limite', 'Al limite']].map(v => `<button class="${W.voto === v[0] ? 'on' : ''}" data-act="pa-voto" data-v="${v[0]}" style="font-size:16px">${v[1]}</button>`).join('')}</div><textarea class="field" id="pa-fnota" rows="2" maxlength="180" placeholder="Una nota, se vuoi. Anche a voce" style="margin-top:12px">${esc(W.nota || '')}</textarea></div></div>`;
  return h + `<div class="pg-bar"><button class="btn pri big block" data-act="pa-chiudi">Salva la seduta</button></div>`;
};
A['pa-voto'] = t => { W.voto = W.voto === t.dataset.v ? null : t.dataset.v; tieni(); hap('sel'); rerenderLayers(); };
const corpoSeduta = () => { const b = {k: W.k, data: W.d, es: W.ex.map(e => { const s = e.sets.filter(x => x.ok).map((x, i) => [x.p, x.r, x.a != null ? x.a : null]), o = {n: e.cambio || e.n}; if (s.length) o.s = s; else if (e.x || e.stop || e.salv) o.x = true; else return null; if (e.extra) o.extra = true; const n = [e.cambio ? 'al posto di ' + e.n : '', e.nota || ''].filter(Boolean).join(' · '); if (n) o.nota = n; if (e.dol) o.d = {v: e.dol.v, dove: e.dol.dove}; return o; }).filter(Boolean)}; if (W.voto) b.voto = W.voto; if (W.nota) b.nota = W.nota.slice(0, 180); const m = durata() || W.min; if (m) b.min = m; return b; };
A['pa-chiudi'] = () => {
  if (!W || S.ui.chiusa) return; const V = W.ex.some(fatteN) ? vere() : ['Segnata nella settimana.'], b = corpoSeduta(), u = W; S.ui.chiusa = {nome: W.nome, vere: V};
  W.ex.forEach(e => { if (fatteN(e)) e.salv = 1; }); save(DK + 'sedfatta.' + (G() ? 'g' : 'd') + '.' + W.d, W); enqueue('seduta', b, 'seduta' + W.d + W.k, {subito: true}); K.inAttesa.seduta(b);
  W = null; tieni(); fermaT(); hap('ok'); rerenderLayers();
  /* le sedute tenute sul telefono per poterle correggere: solo le ultime due settimane */
  try { Object.keys(localStorage).filter(k => k.indexOf(DK + 'sedfatta.') === 0 && k.slice(-10) < CASA.piuG(oggiVero(), -14)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
};
A['pa-casa'] = () => { S.ui.chiusa = null; chiudiPagine(); render(true); };
{ const p = A.pop; A.pop = t => { const l = layers[layers.length - 1]; if (l && l.name === 'fine' && S.ui.chiusa) return A['pa-casa'](); p(t); }; }
/* rivedere e correggere una seduta gia salvata */
A['pa-riapri'] = t => {
  if (w()) return toast('Prima chiudi la seduta che hai aperto'); const d = t.dataset.d, v = load(DK + 'sedfatta.' + (G() ? 'g' : 'd') + '.' + d, null); chiudiPagine();
  if (v) { W = v; W.risc = true; W.okT = true; } else {
    const f = (S.fatte || []).find(x => x.d === d); if (!f || !sedP(f.k)) return; crea(f.k, {d, mano: true}); W.ex.forEach(e => { const h = storiaDi(e.n), u = h && h.u.find(x => x.d === d); if (u) e.sets = u.s.map(s => ({p: s[0], r: s[1], a: s[2], ok: true})); else e.sets = []; });
    Object.keys(S.storia || {}).forEach(n => { const u = S.storia[n].u.find(x => x.d === d); if (u && !W.ex.some(e => norm(e.n) === norm(n))) W.ex.push(Object.assign(nuovoEs(Object.assign({alt: [], g: '', at: '', min: 8, max: 12, rir: 2, rec: 90, s: 1}, scheda(n) || {}, {n, extra: true})), {sets: u.s.map(s => ({p: s[0], r: s[1], a: s[2], ok: true}))})); }); W.voto = f.voto ? {3: 'facile', 5: 'giusta', 7: 'dura', 10: 'limite'}[f.voto] || null : null; }
  tieni(); apriSeduta();
};

/* ---------- sposto la seduta ---------- */
let SP = null;
const spHTML = () => { const oggi = oggiVero(), occ = {}; (pal().app || []).forEach(a => { if (a.k !== SP.k && a.stato !== 'fatto' && a.stato !== 'lasciato') occ[a.data] = a.nome; }); return `<h2>Quando la fai?</h2><p class="small">${esc(nomeS(SP.k))}. Menu e spesa si sistemano da soli.</p><div class="gio">${Array.from({length: SP.da ? 7 : 8}, (_, i) => CASA.piuG(SP.dal, i)).map(d => `<button class="dayb ${SP.d === d ? 'on' : ''}" data-act="pa-sd" data-v="${d}"><small>${CASA.GG[CASA.wd(d)].slice(0, 3)}</small><b>${+d.slice(8)}</b></button>`).join('')}</div>${SP.d && occ[SP.d] ? `<div class="banner">Quel giorno c'è già ${esc(min1(occ[SP.d]))}.</div>` : ''}<div class="segm" style="margin-top:16px">${['12:00', '15:30', '17:30', '19:30'].map(o => `<button class="${SP.o === o ? 'on' : ''}" data-act="pa-so" data-v="${o}">${o}</button>`).join('')}</div><div class="btns"><button class="btn pri big" data-act="pa-sok" ${SP.d ? '' : 'disabled'}>Sposta</button><button class="btn" data-act="pa-sno">Questa settimana la lascio andare</button></div>`; };
A['pa-sposta'] = t => { SP = {k: +t.dataset.k, d: null, o: '17:30', da: t.dataset.da ? {data: t.dataset.da, ora: t.dataset.o || '17:30'} : null, dal: t.dataset.da ? lunedi(t.dataset.da) : oggiVero()}; sheet(spHTML()); };
A['pa-sd'] = t => { SP.d = t.dataset.v; hap('sel'); sheetSet(spHTML()); }; A['pa-so'] = t => { SP.o = t.dataset.v; hap('sel'); sheetSet(spHTML()); };
const mandaApp = (k, a, da) => { const x = (pal().app || []).find(q => q.k === k), b = {k, da: da || (x ? {data: x.data, ora: x.ora} : null), a: a || null, se: ''}; enqueue('appuntamento', b, 'app' + k, da ? {fra: 20000} : {subito: true}); if (!da) K.inAttesa.appuntamento(b); };
K.spostaSeduta = mandaApp;
A['pa-sok'] = () => { mandaApp(SP.k, {data: SP.d, ora: SP.o}, SP.da); if (SP.da) { const q = load(DK + 'pross', {}); q[SP.dal] = Object.assign({}, q[SP.dal], {[SP.k]: {d: SP.d, o: SP.o}}); save(DK + 'pross', {[SP.dal]: q[SP.dal]}); } popLayer(); hap('ok'); toast(`Spostata a ${min1(CASA.quandoG(SP.d, oggiVero()))}, alle ${SP.o}`); render(true); rerenderLayers(); };
A['pa-sno'] = () => { mandaApp(SP.k, null, SP.da); popLayer(); hap('ok'); toast('Va bene. Si riparte dalla prossima.'); render(true); rerenderLayers(); };
A['pa-rec'] = t => { const R = pal().rec; if (t.dataset.v === '1') { mandaApp(R.seduta, {data: R.proposta.data, ora: R.proposta.ora}); toast('Segnata'); } else { mandaApp(R.seduta, null); toast('Va bene, la lasciamo andare'); } S.pal.rec = null; hap('ok'); render(true); };

/* ---------- una seduta gia fatta, scritta a mano, a voce o incollata ---------- */
let MA = null;
const maHTML = () => { const oggi = oggiVero(); return `<h2>Quale seduta?</h2><div class="gio">${Array.from({length: 9}, (_, i) => CASA.piuG(oggi, -i)).map(d => `<button class="dayb ${MA.d === d ? 'on' : ''}" data-act="pa-md" data-v="${d}"><small>${CASA.GG[CASA.wd(d)].slice(0, 3)}</small><b>${+d.slice(8)}</b></button>`).join('')}</div>${pal().sedute.map(s => `<button class="opt ${MA.k === s.k ? 'on' : ''}" data-act="pa-mk" data-v="${s.k}">${esc(s.nome)}</button>`).join('')}<div class="btns"><button class="btn pri big" data-act="pa-mok" ${MA.k ? '' : 'disabled'}>Avanti</button></div>`; };
A['pa-mano'] = () => { if (w()) return toast('Prima chiudi la seduta che hai aperto'); MA = {d: oggiVero(), k: null}; sheet(maHTML()); };
A['pa-md'] = t => { MA.d = t.dataset.v; hap('sel'); sheetSet(maHTML()); }; A['pa-mk'] = t => { MA.k = +t.dataset.v; hap('sel'); sheetSet(maHTML()); };
A['pa-mok'] = () => { popLayer(); const m = MA; if ((S.fatte || []).some(x => x.d === m.d && x.k === m.k)) return setTimeout(() => A['pa-riapri']({dataset: {d: m.d}}), 280); crea(m.k, {d: m.d, mano: true}); setTimeout(apriSeduta, 280); };
/* «Hack squat 80 x 8, 8, 7» · «panca 3x8 60» · «curl 12 kg per 10, 10, 9 ne restavano 2» */
function leggiTesto(t) {
  const N = '(\\d+(?:[.,]\\d+)?)', num = s => parseFloat(String(s).replace(',', '.')), out = [];
  const nn = W.ex.map(e => ({e, p: norm(e.n).split(' ').filter(x => x.length > 2 && !/^(con|alla|alle|dei|del|per|sul|sulla)$/.test(x))}));
  const chi = s => { const q = norm(s).split(' ').filter(x => x.length > 2); let best = null, b = 0; nn.forEach(o => { const c = o.p.filter(x => q.some(y => y === x || (x.length > 4 && y.length > 4 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)))).length, v = c / o.p.length + (c ? .001 * c : 0); if (c && v > b && (c >= 2 || v >= .33)) { b = v; best = o.e; } }); return best; };
  String(t).split(/\n|;|\.(?=\s|$)/).map(x => x.trim()).filter(Boolean).forEach(r => {
    const m = r.match(/^([^\d]*[a-zà-ù][^\d]*)(.*)$/i); if (!m || !m[2]) return; const e = chi(m[1]); let q = m[2].toLowerCase().replace(/(\d),(\d{1,2})(?=\s*(?:kg|chil|x|×|per))/g, '$1.$2').replace(/chili|chilogrammi|kg/g, ' kg ').replace(/×|\bper\b/g, 'x').replace(/ripetizioni|colpi|rip\b/g, ''); if (!e) return out.push({r, no: true});
    let a = null; const ra = q.match(/(?:restav\w*|avanz\w*|riserva)\D*(\d)|(\d)\s*(?:di riserva|avanz)/); if (ra) { a = +(ra[1] || ra[2]); q = q.replace(ra[0], ' '); } q = q.replace(/\b(ne|me|mi|te|ancora|circa|poi)\b/g, ' '); const s = []; let k;
    if ((k = q.match(/^\D*(\d{1,2})\s*x\s*(\d{1,3})\s*(?:con|a|da|,)?\s*(\d+(?:\.\d+)?)\s*(?:kg)?\s*$/)) && +k[1] <= 6) for (let i = 0; i < +k[1]; i++) s.push([num(k[3]), +k[2]]);
    else if ((k = q.match(/(\d{1,2})\s*serie\s*da\s*(\d{1,3})\D+(\d+(?:\.\d+)?)/))) for (let i = 0; i < +k[1]; i++) s.push([num(k[3]), +k[2]]);
    else { let p = null; q.split(/\s*[,\/]\s*|\s+e\s+/).forEach(z => { const c = z.match(/(\d+(?:\.\d+)?)\s*(?:kg)?\s*x\s*(\d{1,3})/); if (c) { p = num(c[1]); s.push([p, +c[2]]); } else { const d = z.match(/^\s*(\d{1,3})\s*$/); if (d) s.push([e.cl ? 0 : p, +d[1]]); } }); }
    const ok = s.filter(x => x[1] > 0 && x[1] <= 300 && (x[0] != null || e.cl)); if (!ok.length) return out.push({r, no: true}); out.push({e, s: ok, a});
  }); return out;
}
K.leggiSeduta = t => leggiTesto(t);
A['pa-incolla'] = () => { sheet(`<h2>Scrivi tutto insieme</h2><p class="small">Una riga per esercizio, anche a voce. Per esempio: hack squat 80 × 8, 8, 7</p><textarea class="field" id="pa-tx" rows="7" style="margin-top:12px"></textarea><div class="btns"><button class="btn pri big" data-act="pa-tx-ok">Leggi</button></div>`); setTimeout(() => $('#pa-tx') && $('#pa-tx').focus(), 300); };
A['pa-tx-ok'] = () => { const R = leggiTesto($('#pa-tx').value), ok = R.filter(x => !x.no), no = R.filter(x => x.no); if (!ok.length) return toast('Non ho riconosciuto nessun esercizio'); ok.forEach(x => { x.e.sets = x.s.map((s, i) => ({p: s[0], r: s[1], ok: true, a: i === 0 && x.a != null ? x.a : null})); delete x.e.x; }); tocco(); popLayer(); hap('ok'); rerenderLayers(); toast(`${plur(ok.length, 'esercizio letto', 'esercizi letti')}${no.length ? '. Non ho capito: ' + no[0].r.slice(0, 40) : ''}`); };

/* ---------- la settimana ponte: pesi, girovita e sedute gia segnate passano da sole, una volta sola ---------- */
const KP_ = {g: {'2026-12-27': 2, '2026-12-28': 1, '2026-12-30': 3, '2026-12-31': 4, '2027-01-02': 2, '2027-01-03': 5}, d: {'2026-12-27': 1, '2026-12-30': 2, '2027-01-02': 3}};
const PONTE_ES = {"g":{"2026-12-27":["Chest press alla macchina","Rematore con petto appoggiato","Lat machine presa neutra","Alzate laterali ai cavi","Curl bilanciere EZ","Push down con barra","Rotazioni esterne ai cavi"],"2026-12-28":["Hack squat","Leg press","Stacco rumeno con manubri","Leg curl seduto","Leg extension","Polpacci in piedi","Polpacci da seduto"],"2026-12-30":["Rematore con manubrio","Pulley basso presa neutra","Pulldown a braccia tese","Scrollate con bilanciere","Curl su panca Scott","Curl a martello","Face pull alla corda","Alzate laterali al cavo a un braccio"],"2026-12-31":["Floor press con manubri presa neutra","Croci alla macchina","Alzate laterali con manubri","Push down alla corda","Kickback ai cavi","Reverse pec deck","Alzate a T su panca inclinata","Dead bug"],"2027-01-02":["Chest press alla macchina","Rematore con petto appoggiato","Lat machine presa neutra","Alzate laterali ai cavi","Curl bilanciere EZ","Push down con barra","Rotazioni esterne ai cavi"],"2027-01-03":["Curl al cavo basso","Push down presa inversa","Alzate laterali al cavo a un braccio","Farmer walk con manubri","Pallof press"]},"d":{"2026-12-27":["Hip thrust bilanciere","Pressa","Affondi bulgari","Leg extension","Abduttori macchina (esterno coscia)","Adduttori macchina (interno coscia)","Polpacci in piedi","Pallof press"],"2026-12-30":["Lat machine","Spinte manubri panca inclinata","Rematore con manubrio","Alzate laterali","Curl manubri","Push down","Face pull alla corda","Crunch ai cavi"],"2027-01-02":["Stacco rumeno al multipower","Step up su panca","Leg curl seduto","Abduttori macchina (esterno coscia)","Glute kickback ai cavi","Adduttori macchina (interno coscia)","Polpacci da seduto","Dead bug"]}}; // gli esercizi della pagina ponte, nello stesso ordine
function daPonte(leggi) {
  if (!S.pal || !S.pal.sedute) return; const c = G() ? 'g' : 'd', fatto = load(DK + 'ponte.' + c, {}), ES = PONTE_ES; let n = 0;
  Object.keys(KP_[c]).forEach(d => {
    const k = 'p1_' + c + '_s_' + d.replace(/-/g, ''), o = leggi(k), L = ES && ES[c][d]; if (!o || !o.f || !L || fatto[k] === o.t) return;
    const es = Object.keys(o.e || {}).map(i => { const x = o.e[i], b = L[i]; if (!b) return null; const s = (x.s || []).filter(q => q[1] > 0).map((q, j) => [q[0] == null ? 0 : q[0], q[1], j === 0 && x.a ? (x.a === '0-1' ? 1 : parseInt(x.a, 10)) : null]), r = {n: x.c || b}; if (s.length) r.s = s; else if (x.x) r.x = true; else return null; if (x.d) r.d = {v: 4, dove: ''}; const nt = [x.c ? 'al posto di ' + b : '', x.n || ''].filter(Boolean).join(' · '); if (nt) r.nota = nt.slice(0, 160); if (x.u) segna(`kg|${c}|${b.slice(0, 58)}`, {u: x.u}, {subito: false}); return r; }).filter(Boolean);
    const gv = o.f ? new Date(o.f - 4 * 3600e3) : null, dv = gv ? `${gv.getFullYear()}-${String(gv.getMonth() + 1).padStart(2, '0')}-${String(gv.getDate()).padStart(2, '0')}` : d, data = dv > d && dv <= oggiVero() ? dv : d; const b = {k: KP_[c][d], data, es}; if (o.i && o.f > o.i) b.min = clamp(Math.round((o.f - o.i) / 60000), 1, 240); if (o.n) b.nota = String(o.n).slice(0, 180); enqueue('seduta', b, 'seduta' + d + b.k); K.inAttesa.seduta(b); fatto[k] = o.t; n++;
  });
  if (c === 'g') { const o = leggi('p1_g_gg'); if (o && fatto.gg !== o.t) { Object.keys(o.d || {}).filter(d => d < oggiVero()).forEach(d => { const x = o.d[d], ts = Date.parse(d + 'T10:00:00'); if (x.peso && !fatto['p' + d] && !(S.pesi || []).some(q => q.data === d)) { K.enqueueIl('peso', {peso: x.peso}, 'peso' + d, ts); fatto['p' + d] = 1; n++; } if (x.vita && !fatto['v' + d]) { K.enqueueIl('misura', {vita: x.vita, sicuro: true}, 'vita' + d, ts); fatto['v' + d] = 1; n++; } }); if (Object.keys(o.d || {}).every(d => d < oggiVero())) fatto.gg = o.t; } }
  save(DK + 'ponte.' + c, fatto); if (n) { K.programma(4000); render(true); }
}
K.importaPonte = () => {
  if (oggiVero() > '2027-01-10') return; const lg = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }; const prima = () => daPonte(lg);
  try { const cs = K.inTG && K.tg.isVersionAtLeast && K.tg.isVersionAtLeast('6.9') ? K.tg.CloudStorage : null, c = G() ? 'g' : 'd'; if (!cs) return prima(); const ks = ['p1_' + c + '_gg'].concat(Object.keys(KP_[c]).map(d => 'p1_' + c + '_s_' + d.replace(/-/g, '')));
    cs.getItems(ks, (e, r) => { daPonte(k => { const a = lg(k); let b = null; try { b = r && r[k] ? JSON.parse(r[k]) : null; } catch (x) {} return !b ? a : !a || (b.t || 0) > (a.t || 0) ? b : a; }); }); } catch (e) { prima(); }
};
batti();
})();
