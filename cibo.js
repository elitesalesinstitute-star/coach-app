/* Coach — cucina e spesa. Uguale per tutti e due; a Debby i numeri non arrivano proprio dal backend. */
(() => {
'use strict';
const K = window.COACH, {S, A, PAGES, VISTE, CASA, G, $, $$, esc, ic, nf, nfg, load, save, hap, toast, sheet, sheetSet, popLayer, pushPage, rerenderLayers, render, segna, enqueue, sync, testata, clamp, slotName, oggiVero, orologio, openKeypad, DK} = K;
const C = () => S.cibo, R = () => S.reg, val = k => CASA.val(S.reg, k);
const adesso = () => ({d: oggiVero(), h: orologio().getHours() + (orologio().getHours() < 5 ? 24 : 0)});
const altro = () => G() ? 'Debby' : 'Giorgio';
const P = (d, s) => CASA.pasto(C(), R(), d, s);
const num = p => { if (!G()) return ''; const m = p.ing && p.ing.some(i => i.orig) ? CASA.conti(C(), p) : p.m; return m && m.kcal != null ? `${nfg(m.kcal)} kcal${m.proteine != null ? ' · ' + nf(m.proteine, 0) + ' g di proteine' : ''}` : ''; };
const UI = S.ui.cibo = {giorno: null, inCasa: false, presi: false, passo: null, vedi: false, fresco: false, testo: ''};

/* ================= OGGI IN CUCINA ================= */
/* il prossimo pasto da preparare: dopo un'ora e mezza dall'ora di tavola si passa a quello dopo */
function prossimo(d) { const h = orologio(), min = h.getHours() * 60 + h.getMinutes() + (h.getHours() < 5 ? 1440 : 0); for (const s of ['pranzo', 'cena']) { const p = P(d, s); if (!p || p.fatto || p.stato === 'fuori' || p.stato === 'libero') continue; const [a, b] = p.ora.split(':').map(Number); if (min < a * 60 + b + 90) return p; } return null; }
const righeIng = (p, spunta) => `<ul class="ings">${p.ing.map((i, n) => { const on = spunta && fattoLoc(p, 'i' + n); return `<li class="${on ? 'on' : ''}">${spunta ? `<button data-act="ing" data-d="${p.d}" data-s="${p.s}" data-n="${n}" aria-pressed="${!!on}">` : '<div>'}${spunta ? `<span class="cb">${ic('check', 14, 3)}</span>` : ''}<span class="nm">${esc(i.nome)}${i.al_posto_di ? `<small>al posto di ${esc(CASA.minus(i.al_posto_di))}</small>` : ''}</span><b>${esc(i.testo)}${i.testoIo ? `<small>${G() ? 'Debby' : 'per te'} ${esc(i.testoIo)}</small>` : ''}</b>${spunta ? '</button>' : '</div>'}</li>`; }).join('')}</ul>${p.spezie.length ? `<p class="small sapore">Per dare sapore: ${esc(CASA.elenco(p.spezie))}</p>` : ''}`;
const kLoc = () => `coach2.cucina.${oggiVero()}`; const fattoLoc = (p, k) => (load(kLoc(), {})[p.d + p.s + (p.cod || '') + k]);
const segnaLoc = (p, k, v) => { const o = load(kLoc(), {}); o[p.d + p.s + (p.cod || '') + k] = v; save(kLoc(), o); };
A.ing = t => { const p = P(t.dataset.d, t.dataset.s), k = 'i' + t.dataset.n; segnaLoc(p, k, !fattoLoc(p, k)); hap('sel'); render(true); rerenderLayers(); };
const statoP = p => p.stato === 'fuori' ? 'Si mangia fuori' : p.stato === 'libero' ? 'Pasto libero' : p.stato === 'veloce' ? (G() ? 'Lo fai tu, in ' + p.minuti + ' minuti' : 'Ci pensa Giorgio') : '';

function carta(p, grande) {
  const ini = CASA.inizio(p), q = p.s === 'cena' ? 'Cena' : slotName(p.s), scoperto = CASA.scoperto(C(), R(), p.d, p.s, oggiVero());
  if (p.fatto) return `<section class="card notte-done" style="margin-top:12px"><div class="t">${ic('check', 18, 2.6)}&nbsp; ${q} fatta: ${esc(CASA.minus(p.titolo))}</div><button class="link" data-act="cu-fatto" data-d="${p.d}" data-s="${p.s}">Annulla</button></section>`.replace('Pranzo fatta', 'Pranzo fatto');
  if (p.stato === 'fuori' || p.stato === 'libero') return `<section class="card tight riga-c" style="margin-top:12px"><div><div class="slot">${q} alle ${esc(p.ora)}</div><b>${statoP(p)}</b><p class="small">${G() ? 'Si mangia sereni, senza contare.' : 'Non devi preparare niente.'}</p></div>${p.stato === 'fuori' ? `<button class="btn" data-act="cu-fuori" data-d="${p.d}" data-s="${p.s}" data-v="0">Si cucina</button>` : `<button class="btn" data-act="pasto" data-d="${p.d}" data-s="${p.s}">Cambia</button>`}</section>`;
  if (p.stato === 'veloce' && !G()) return `<section class="card tight riga-c" style="margin-top:12px"><div><div class="slot">${q}</div><b>Non cucini tu</b><p class="small">Giorgio si fa «${esc(CASA.minus(p.titolo))}».</p></div><button class="btn" data-act="cu-nocu" data-d="${p.d}" data-s="${p.s}" data-v="">Cucino io</button></section>`;
  if (!grande) return `<button class="card tight riga-c" style="margin-top:12px;width:100%;text-align:left" data-act="pasto" data-d="${p.d}" data-s="${p.s}"><div><div class="slot">${q} · si inizia alle ${ini}</div><b>${esc(p.titolo)}</b><p class="small">${p.minuti} minuti${num(p) ? ' · ' + num(p) : ''}</p></div>${ic('chev', 20)}</button>`;
  return `<section class="prossimo"><div class="k">${p.stato === 'veloce' ? 'La fai tu: Debby non cucina' : `${q}, si inizia alle`}</div>${p.stato === 'veloce' ? '' : `<div class="when">${ini}</div>`}<h2>${esc(p.titolo)}</h2><p class="meta">A tavola alle ${esc(p.ora)} · ${p.minuti} minuti${num(p) ? ' · ' + num(p) : ''}</p>${scoperto ? `<div class="banner">Questo pasto viene prima della spesa: guarda se hai tutto. Se manca qualcosa, ci sono i piatti veloci.</div>` : ''}${p.note.map(n => `<div class="banner">${esc(n)}</div>`).join('')}${righeIng(p, true)}<button class="btn pri big block" data-act="cuoci" data-d="${p.d}" data-s="${p.s}">${ic('play', 20)} Cucina passo passo</button><div class="quattro"><button class="chip" data-act="cu-fatto" data-d="${p.d}" data-s="${p.s}">${ic('check', 18, 2.4)} Fatto</button>${p.stato === 'ok' && p.sapori.length > 1 ? `<button class="chip" data-act="cu-sapore" data-d="${p.d}" data-s="${p.s}">${ic('swap', 18)} Cambia sapore</button>` : ''}<button class="chip" data-act="pasto" data-d="${p.d}" data-s="${p.s}">${ic('altro', 20, 3)} Altro</button></div></section>`;
}
function domande() {
  const oggi = oggiVero(); let h = '';
  (C().feste || []).filter(f => f.data >= oggi && CASA.gg(oggi, f.data) <= 6 && val(`fuori|${f.data}|${f.slot}`) === null).forEach(f => { const p = P(f.data, f.slot); if (!p || p.stato === 'libero') return; h += `<section class="card tight dom"><b>${CASA.maiu(CASA.quandoG(f.data, oggi))} ${f.slot === 'pranzo' ? 'a pranzo' : 'a cena'} è festa</b><p class="small">Mangiate fuori o dai parenti? Se sì, tolgo quel pasto dalla lista della spesa.</p><div class="due"><button class="btn" data-act="cu-fuori" data-d="${f.data}" data-s="${f.slot}" data-v="1">Sì, siamo fuori</button><button class="btn" data-act="cu-fuori" data-d="${f.data}" data-s="${f.slot}" data-v="no">No, si cucina</button></div></section>`; });
  const Sp = CASA.spesaAttiva(C(), R(), oggi);
  if (!Sp.impostata && CASA.gg(oggi, Sp.base) <= 3) h += `<section class="card tight dom"><b>Quando fate la prossima spesa?</b><p class="small">Quella di adesso basta fino a ${esc(CASA.giornoLungo(CASA.piuG(Sp.base, -1)))}.</p>${tastiGiorno(Sp)}</section>`;
  return h;
}
function gelo() {
  const L = CASA.daSpostare(C(), R(), oggiVero()); if (!L.length) return '';
  const tutti = L.every(x => x.fatto);
  return `<section class="card tight gelo ${tutti ? 'fatto' : ''}"><div class="riga-t">${ic('gelo', 22)}<div><b>${tutti ? 'Spostato in frigo' : 'Stasera, dal freezer al frigo'}</b><p class="small">${tutti ? 'Domani è tutto scongelato.' : 'Serve domani: in frigo si scongela piano e bene.'}</p></div></div>${L.map(x => `<button class="sitem ${x.fatto ? 'on' : ''}" data-act="gelo" data-id="${esc(x.id)}" aria-pressed="${x.fatto}"><span class="cb">${ic('check', 16, 3)}</span><span class="tx"><div class="nm">${esc(x.nome)}, ${x.g} g</div><div class="qt">sacchetto «${esc(CASA.GG[CASA.wd(x.d)])} ${esc(x.s)}»</div></span></button>`).join('')}</section>`;
}
A.gelo = t => { const k = 'gelo|' + t.dataset.id, on = val(k) === true; const u = segna(k, !on); hap(on ? 'sel' : 'ok'); if (!on) toast('Segnato', u); render(true); };
/* la scorta che sta per finire: si vede 4 giorni prima e va nella lista da sola */
function finendo() { const a = adesso(), L = []; Object.keys(C().alimenti).forEach(k => { const x = C().alimenti[k]; if (!CASA.dura(x)) return; const q = CASA.scorta(C(), R(), k, a); if (q && q.finisce && CASA.gg(a.d, q.finisce) <= 4) L.push({k, n: x.n, g: q.g, f: q.finisce}); }); return L; }
function suoi(d) { // colazione e shaker: li prepara lui, coi grammi
  return ['colazione', 'shaker'].map(s => P(d, s)).filter(p => p && p.ing.length).map(p => `<button class="card tight riga-c" style="margin-top:12px;width:100%;text-align:left" data-act="pasto" data-d="${p.d}" data-s="${p.s}"><div><div class="slot">${slotName(p.s)} · ${esc(p.ora)}</div><b>${esc(p.titolo)}</b><p class="small">${esc(p.ing.map(i => i.nome + ' ' + i.testo).join(', '))}</p></div>${ic('chev', 20)}</button>`).join('');
}
function oggiCucina() {
  const d = oggiVero(), n = prossimo(d), resto = ['pranzo', 'cena'].map(s => P(d, s)).filter(p => p && !(n && n.s === p.s)), dom = CASA.piuG(d, 1);
  let h = domande() + timerRiga();
  if (n) h += carta(n, true); const f = finendo();
  if (G()) h += `<div class="sec-t"><span>Le tue cose</span></div>` + suoi(d);
  if (resto.length) h += `${n || G() ? `<div class="sec-t"><span>${n ? 'E poi' : 'Oggi'}</span></div>` : ''}` + resto.map(p => carta(p, false)).join('');
  if (!n && !resto.some(p => p.stato === 'ok' && !p.fatto)) h += `<p class="small mut" style="margin:20px 4px 0">Per oggi in cucina è tutto a posto.</p>`;
  h += gelo();
  if (f.length) h += `<section class="card tight" style="margin-top:12px"><b>Sta per finire</b><p class="small">${esc(CASA.elenco(f.map(x => x.n + ' (basta fino a ' + CASA.quandoG(CASA.piuG(x.f, -1), d) + ')')))}. ${f.length > 1 ? 'Sono' : 'È'} già nella prossima lista.</p></section>`;
  const D = ['pranzo', 'cena'].map(s => P(dom, s)).filter(Boolean);
  if (D.length) h += `<div class="sec-t"><span>Domani</span><button class="link" data-act="cseg" data-s="settimana">Tutta la settimana</button></div><div class="card" style="padding:4px 20px">${D.map(p => `<button class="mrow" data-act="pasto" data-d="${p.d}" data-s="${p.s}"><span class="slot">${slotName(p.s)}</span><h3>${esc(p.stato === 'ok' ? p.titolo : statoP(p))}</h3></button>`).join('')}</div>`;
  return h;
}

/* ================= SETTIMANA ================= */
function settimana() {
  const oggi = oggiVero(), L = (C().giorni || []).filter(g => g.d >= oggi).slice(0, 14); if (!L.length) return `<div class="empty"><h2>Aggiorna il menu</h2><p>È passato un po' di tempo dall'ultima volta: tocca qui sotto e arrivano i giorni nuovi.</p><button class="btn pri" data-act="aggiorna">Aggiorna</button></div>`;
  const d = L.some(g => g.d === UI.giorno) ? UI.giorno : L[0].d, g = CASA.giornoDi(C(), d), lun = CASA.piuG(d, 1 - CASA.wd(d)), io = Number(val('io|' + lun)) || 0;
  let h = `<div class="days">${L.map(x => `<button class="dayb ${x.d === d ? 'on' : ''} ${x.d === oggi ? 'today' : ''}" data-act="gg" data-d="${x.d}"><small>${CASA.GG[CASA.wd(x.d)].slice(0, 3)}</small><b>${+x.d.slice(8)}</b></button>`).join('')}</div>`;
  h += `<div class="gg-t"><h2>${CASA.maiu(CASA.giornoLungo(d))}</h2>${G() ? `<button class="chip ${g.tipo === 'palestra' ? 'on' : ''}" data-act="tipo-g" data-d="${d}">${ic('bil', 18)} ${g.tipo === 'palestra' ? 'Palestra' : 'Riposo'}</button>` : ''}</div>${G() ? `<p class="small mut" style="margin:2px 4px 0">${nfg(g.kcal)} kcal${g.taglio ? ', già tolte ' + g.taglio : ''}</p>` : ''}`;
  h += (G() ? CASA.SLOT : ['pranzo', 'cena']).map(s => { const p = P(d, s); if (!p) return ''; const f = p.stato !== 'ok' ? statoP(p) : ''; return `<button class="mrow big" data-act="pasto" data-d="${d}" data-s="${s}"><div class="top"><span class="slot">${slotName(s)} · ${esc(p.ora)}</span>${p.fatto ? `<span class="slot" style="color:var(--acc)">Fatto</span>` : num(p) ? `<span class="nums">${num(p)}</span>` : ''}</div><h3>${esc(p.stato === 'ok' || p.stato === 'veloce' ? p.titolo : f)}</h3>${p.ing.length ? `<div class="ing-l">${p.ing.map(i => `<span>${esc(i.nome)} <b>${esc(i.testo)}</b></span>`).join('')}</div>` : `<p class="small">Niente da preparare.</p>`}${p.porzione ? `<span class="tag">${G() ? 'Mangia anche Debby' : 'Mangi anche tu'}</span>` : ''}</button>`; }).join('');
  h += `<section class="card tight" style="margin-top:20px"><b>${G() ? 'Debby mangia le stesse cose?' : 'Mangi anche tu le stesse cose?'}</b><p class="small">Vale per pranzi e cene della settimana. La spesa cresce, le dosi di Giorgio non cambiano. Puoi togliere un pasto solo aprendolo.</p>${porzioni('io|' + lun, io)}</section>`;
  return h;
}
const porzioni = (k, q) => `<div class="chips" style="margin-top:12px">${[[0, 'No'], [0.5, 'Metà porzione'], [0.75, 'Un po\' meno'], [1, 'Come la sua']].map(x => `<button class="chip ${q === x[0] ? 'on' : ''}" data-act="porz" data-k="${esc(k)}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
A.gg = t => { UI.giorno = t.dataset.d; hap('sel'); render(true); };
A.porz = t => { const u = segna(t.dataset.k, Number(t.dataset.v)); hap('ok'); toast(Number(t.dataset.v) ? 'Fatto: la spesa è già aggiornata' : 'Tolto: la spesa torna solo per Giorgio', u); render(true); aggiornaFoglio(); };
A['tipo-g'] = t => {
  const d = t.dataset.d, lun = CASA.piuG(d, 1 - CASA.wd(d)), sett = C().giorni.filter(g => g.d >= lun && g.d <= CASA.piuG(lun, 6)); const w = CASA.wd(d), era = val('sett|' + lun), att = era && era.g ? era.g.slice() : null;
  /* i giorni gia passati che non ho piu qui si tengono come erano */
  const gp = att || CASA.SETT_BASE(C(), lun, sett); const on = gp.includes(w), nuovo = on ? gp.filter(x => x !== w) : gp.concat(w).sort(); const lib = era && era.l !== undefined ? era.l : undefined; const v = {g: nuovo}; if (lib !== undefined) v.l = lib;
  sheet(`<h2>${CASA.maiu(CASA.giornoLungo(d))}</h2><p class="small">Adesso è un giorno di ${on ? 'palestra' : 'riposo'}. Se lo cambi si rifanno le dosi del giorno (pane, frutta e miele). La spesa resta quasi uguale.</p><div class="btns"><button class="btn pri big" data-act="tipo-ok">Fallo diventare ${on ? 'riposo' : 'palestra'}</button><button class="btn ghost" data-act="pop">Lascia così</button></div>`);
  A['tipo-ok'] = async () => { popLayer(); segna('sett|' + lun, v, {subito: false}); toast('Rifaccio le dosi…'); const ok = await sync(); toast(ok ? 'Fatto: dosi e spesa aggiornate' : 'Salvato qui: le dosi cambiano appena torna la linea'); };
};

/* ================= UN PASTO (foglio) ================= */
let foglio = null; const aggiornaFoglio = () => { if (foglio) sheetSet(fPasto(foglio.d, foglio.s)); };
function fPasto(d, s) {
  const p = P(d, s), mio = s === 'colazione' || s === 'shaker', D = `data-d="${d}" data-s="${s}"`; const q = CASA.quandoG(d, oggiVero());
  let h = `<div class="small mut">${CASA.maiu(q)} · ${slotName(s)} alle ${esc(p.ora)}</div><h2>${esc(p.titolo)}</h2>`;
  if (p.stato === 'libero') return h + `<p class="small">${G() ? 'È il pasto libero della settimana: si mangia sereni, senza contare.' : 'Stasera non devi preparare niente.'}</p><div class="btns"><button class="btn" data-act="cu-fuori" ${D} data-v="no">Invece si cucina</button></div>`;
  if (p.stato === 'fuori') return h + `<p class="small">Questo pasto non è nella spesa.</p><div class="btns"><button class="btn pri big" data-act="cu-fuori" ${D} data-v="0">Invece si cucina</button></div>`;
  h += `<p class="small">${p.minuti} minuti${num(p) ? ' · ' + num(p) : ''}</p>${p.note.map(n => `<div class="banner">${esc(n)}</div>`).join('')}${righeIng(p, false)}${p.passi.length ? `<ol class="passi">${p.passi.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}`;
  h += `<div class="btns">${!mio || G() ? `<button class="btn pri big" data-act="cuoci" ${D}>${ic('play', 20)} ${mio ? 'Preparala passo passo' : 'Cucina passo passo'}</button>` : ''}</div><div class="chips" style="margin-top:12px">`;
  if (p.stato === 'ok' && p.sapori.length > 1) h += `<button class="chip" data-act="cu-sapore" ${D}>${ic('swap', 18)} Cambia sapore</button>`;
  if (!mio) h += p.stato === 'veloce' ? `<button class="chip" data-act="cu-nocu" ${D} data-v="">${ic('fork', 18)} Si cucina normale</button>` : `<button class="chip" data-act="cu-nocu" ${D}>${ic('moon', 18)} ${G() ? 'Debby non cucina' : 'Non cucino'}</button>`;
  if (!mio) h += `<button class="chip" data-act="cu-fuori" ${D} data-v="1">${ic('fork', 18)} Mangiamo fuori</button>`; h += `</div>`;
  if (p.chi === 'debby') h += `<div class="sec-t" style="margin-top:20px"><span>${G() ? 'Mangia anche Debby?' : 'Mangi anche tu?'}</span></div>${porzioni(`io|${d}|${s}`, p.porzione)}`;
  return h;
}
A.pasto = t => { foglio = {d: t.dataset.d, s: t.dataset.s}; sheet(fPasto(foglio.d, foglio.s), {onClose: () => { foglio = null; }}); };
A['cu-fatto'] = t => { const {d, s} = t.dataset, k = `fatto|${d}|${s}`, on = val(k) === true, u = segna(k, !on); hap(on ? 'sel' : 'ok'); if (!on) toast(s === 'cena' ? 'Cena pronta' : 'Pranzo pronto', u); if (S.ui.cuoci) { S.ui.cuoci = null; popLayer(); } render(true); };
A['cu-sapore'] = t => { const {d, s} = t.dataset, p = P(d, s); if (foglio) popLayer(); setTimeout(() => sheet(`<h2>Cambia sapore</h2><p class="small">Stessi ingredienti e stesse dosi: cambiano spezie e cottura.</p>${p.sapori.map(x => `<button class="opt ${x.id === p.sapore ? 'on' : ''}" data-act="sap-ok" data-d="${d}" data-s="${s}" data-v="${x.id}">${esc(x.t)}${x.id === p.sapore ? ic('check', 20, 2.6) : ''}</button>`).join('')}`), foglio ? 280 : 0); };
A['sap-ok'] = t => { const {d, s, v} = t.dataset, u = segna(`sapore|${d}|${s}`, v); popLayer(); hap('ok'); toast('Cambiato: ' + P(d, s).titolo, u); if (G() && s !== 'colazione') K.programma(2500); render(true); };
A['cu-nocu'] = t => {
  const {d, s} = t.dataset, k = `nocu|${d}|${s}`; if (t.dataset.v === '') { segna(k, null); if (foglio) popLayer(); hap('ok'); toast('Bene, si cucina'); return render(true); }
  const g = CASA.giornoDi(C(), d).pasti.find(x => x.s === s), V = (g.vel || []).map(v => Object.assign({}, v, C().veloci.find(x => x.id === v.id)));
  const apri = () => sheet(`<h2>${G() ? 'Debby non cucina' : 'Oggi non cucini'}</h2><p class="small">Nessun problema. ${G() ? 'Scegli cosa ti fai:' : 'Giorgio si fa una di queste, coi numeri giusti e in pochi minuti. Lo avviso io.'}</p>${V.map(v => `<button class="opt" data-act="nocu-ok" data-d="${d}" data-s="${s}" data-v="${v.id}"><span>${esc(v.t)}<small>${v.min} minuti${v.m ? ' · ' + nfg(v.m.kcal) + ' kcal · ' + nf(v.m.proteine, 0) + ' g di proteine' : ''}</small></span>${ic('chev', 20)}</button>`).join('')}`);
  if (foglio) { popLayer(); setTimeout(apri, 280); } else apri();
};
A['nocu-ok'] = t => { const {d, s, v} = t.dataset, u = segna(`nocu|${d}|${s}`, v); popLayer(); hap('ok'); toast(G() ? 'Fatto' : 'Fatto, Giorgio lo sa', u); render(true); };
A['cu-fuori'] = t => { const {d, s, v} = t.dataset, u = segna(`fuori|${d}|${s}`, v === '1' ? true : v === 'no' ? false : null); if (foglio) popLayer(); hap('ok'); toast(v === '1' ? 'Tolto dalla cucina e dalla spesa' : 'Bene, si cucina: è di nuovo nella spesa', u); render(true); };

/* ================= CUCINA PASSO PASSO ================= */
let sveglia = null, video = null;
async function schermoAcceso(on) {
  try { if (!on) { if (sveglia) { sveglia.release(); sveglia = null; } if (video) { video.pause(); } return; } if (navigator.wakeLock) { sveglia = await navigator.wakeLock.request('screen'); return; } } catch (e) {}
  try { if (on) { if (!video) { video = document.createElement('video'); video.muted = true; video.loop = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.src = window.COACH_VIDEO || ''; } if (video.src) await video.play(); } } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ui.cuoci) schermoAcceso(true); });
A.cuoci = t => { const {d, s} = t.dataset; if (foglio) popLayer(); S.ui.cuoci = {d, s, n: 0}; const L = pushPage('cuoci'); L.onClose = () => { S.ui.cuoci = null; schermoAcceso(false); }; schermoAcceso(true); hap('light'); };
PAGES.cuoci = () => {
  const u = S.ui.cuoci; if (!u) return ''; const p = P(u.d, u.s), n = u.n, T = p.passi.length, D = `data-d="${u.d}" data-s="${u.s}"`; const dots = `<div class="dotz">${Array.from({length: T + 1}, (_, i) => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</div>`;
  const testa = `<div class="pg-top"><button class="icon-btn" data-act="pop" aria-label="Esci">${ic('x', 22)}</button><span class="small">${n === 0 ? 'Prepara gli ingredienti' : `Passo ${n} di ${T}`}</span>${n ? `<button class="icon-btn" data-act="cu-ing" aria-label="Ingredienti">${ic('plan', 20)}</button>` : '<span style="width:48px"></span>'}</div>${dots}`;
  if (n === 0) return `<div class="pg-scroll"><div class="pg-in cu">${testa}<h1>${esc(p.titolo)}</h1>${p.note.map(x => `<div class="banner">${esc(x)}</div>`).join('')}${righeIng(p, true)}</div></div><div class="pg-bar"><button class="btn pri big block" data-act="cu-vai" data-n="1">Ho tutto, si comincia</button></div>`;
  const x = p.passi[n - 1], tm = CASA.timer(x);
  return `<div class="pg-scroll"><div class="pg-in cu">${testa}<p class="passo">${esc(x)}</p>${tm.length ? `<div class="chips tmk">${tm.map(m => `<button class="chip on" data-act="cu-timer" data-m="${m}" data-t="${esc(p.titolo)}, passo ${n}">${ic('clock', 20)} Timer ${m} minuti</button>`).join('')}</div>` : ''}${n < T ? `<div class="dopo"><span>Dopo</span>${esc(p.passi[n])}</div>` : ''}</div></div><div class="pg-bar"><div class="row"><button class="btn ghost big" data-act="cu-vai" data-n="${n - 1}" aria-label="Passo prima">${ic('back', 22)}</button>${n < T ? `<button class="btn pri big" style="flex:1" data-act="cu-vai" data-n="${n + 1}">Avanti ${ic('chev', 20, 2.4)}</button>` : `<button class="btn pri big" style="flex:1" data-act="cu-fatto" ${D}>${ic('check', 22, 2.6)} È pronto</button>`}</div></div>`;
};
A['cu-vai'] = t => { S.ui.cuoci.n = +t.dataset.n; hap('sel'); rerenderLayers(); const sc = $('.page .pg-scroll'); if (sc) sc.scrollTop = 0; };
A['cu-ing'] = () => { const u = S.ui.cuoci; sheet(`<h2>Ingredienti</h2>${righeIng(P(u.d, u.s), false)}`); };
/* timer di cucina: piu di uno insieme, restano anche se chiudi l'app */
const TK = 'coach2.timer'; let tIv = null, suono = null;
const timers = () => load(TK, []);
A['cu-timer'] = t => { const L = timers(); L.push({id: K.uid(), n: t.dataset.t, end: Date.now() + t.dataset.m * 60000, m: +t.dataset.m}); save(TK, L); try { suono = suono || new (window.AudioContext || window.webkitAudioContext)(); suono.resume(); } catch (e) {} hap('ok'); disegnaTimer(); };
A['cu-tx'] = t => { save(TK, timers().filter(x => x.id !== t.dataset.id)); disegnaTimer(); };
A['cu-t1'] = t => { const L = timers(); L.forEach(x => { if (x.id === t.dataset.id) { x.end = Math.max(Date.now(), x.end) + 60000; x.suonato = false; } }); save(TK, L); disegnaTimer(); };
function bip() { try { if (!suono) return; [0, .25, .5].forEach(q => { const o = suono.createOscillator(), g = suono.createGain(); o.frequency.value = 880; o.connect(g); g.connect(suono.destination); g.gain.setValueAtTime(.0001, suono.currentTime + q); g.gain.exponentialRampToValueAtTime(.35, suono.currentTime + q + .02); g.gain.exponentialRampToValueAtTime(.0001, suono.currentTime + q + .2); o.start(suono.currentTime + q); o.stop(suono.currentTime + q + .22); }); } catch (e) {} }
function disegnaTimer() {
  const el = $('#timer-cucina'); let L = timers().filter(x => Date.now() - x.end < 20 * 60000); if (L.length !== timers().length) save(TK, L);
  if (!L.length) { if (el.innerHTML) el.innerHTML = ''; clearInterval(tIv); tIv = null; return; }
  let camb = false; L.forEach(x => { if (x.end <= Date.now() && !x.suonato) { x.suonato = true; camb = true; } if (x.end <= Date.now() && Date.now() - x.end < 30000 && Math.floor((Date.now() - x.end) / 1000) % 4 === 0) { hap('ok'); bip(); } }); if (camb) save(TK, L);
  el.innerHTML = L.map(x => { const q = Math.max(0, Math.ceil((x.end - Date.now()) / 1000)); return `<div class="tm ${q ? '' : 'fin'}"><div class="tx"><b>${q ? K.mmss(q) : 'È ora'}</b><span>${esc(x.n)}</span></div><button data-act="cu-t1" data-id="${x.id}">+1 min</button><button class="sk" data-act="cu-tx" data-id="${x.id}">${q ? 'Togli' : 'Ok'}</button></div>`; }).join('');
  if (!tIv) tIv = setInterval(disegnaTimer, 1000);
}
const timerRiga = () => '';

/* ================= LA SPESA ================= */
const sp = () => CASA.spesaAttiva(C(), R(), oggiVero());
const regSp = Sp => val('spesa|' + Sp.sid) || {};
const metti = (Sp, o, opz) => { const k = 'spesa|' + Sp.sid, prima = Object.assign({inizio: false, presa: false, presa_del: null, fatta: false}, regSp(Sp)); segna(k, Object.assign({giorno: Sp.giorno, momento: Sp.momento, al: Sp.al}, regSp(Sp), o), opz); return () => segna(k, Object.assign({giorno: Sp.giorno, momento: Sp.momento, al: Sp.al}, prima), {subito: false}); };
/* la lista di chi va a fare la spesa: aperta vuol dire allineata con l'altro. Debby la domenica e' gia allineata dalla prima apertura; l'altro telefono si allinea quando comincia. */
const allineato = () => S.sincDel === oggiVero() && !S.offline && (!G() || Date.now() - S.sincAlle < 10 * 60000);
const momentoDi = d => d === oggiVero() ? (orologio().getHours() < 13 ? 'mattina' : orologio().getHours() < 19 ? 'pomeriggio' : 'sera') : 'mattina';
const NM = {mattina: 'di mattina', pomeriggio: 'di pomeriggio', sera: 'di sera'};
const tastiGiorno = Sp => { const o = oggiVero(); return `<div class="tre"><button class="btn" data-act="sp-g" data-d="${o}">Oggi</button><button class="btn" data-act="sp-g" data-d="${CASA.piuG(o, 1)}">Domani</button><button class="btn" data-act="sp-quando">Altro giorno</button></div>`; };
let vecchiaLista = null;
function cambiaSpesa(o) {
  const Sp = sp(), prima = CASA.lista(C(), R(), Sp, adesso()), v = Object.assign({giorno: Sp.giorno, momento: Sp.momento}, regSp(Sp), o), ora = v.giorno === oggiVero() && v.momento === momentoDi(v.giorno); v.adesso = ora ? oggiVero() : null; /* ci vanno adesso: parte alla chiusura. Un altro giorno o un'altra ora: l'altro lo deve sapere subito */ const u = segna('spesa|' + Sp.sid, v, ora ? {subito: false} : {}); const S2 = sp(), dopo = CASA.lista(C(), R(), S2, adesso()); hap('ok');
  if (!UI.base || UI.baseSid !== Sp.sid) { UI.base = prima; UI.baseSid = Sp.sid; } UI.diff = Sp.impostata ? CASA.differenza(UI.base, dopo) : null; toast('Spesa ' + CASA.quandoG(S2.giorno, oggiVero()) + ' ' + NM[S2.momento], u); render(true);
}
A['sp-g'] = t => { UI.base = null; cambiaSpesa({giorno: t.dataset.d, momento: momentoDi(t.dataset.d), al: null}); };
A['sp-quando'] = () => { UI.base = null; sheet(fQuando()); };
function fQuando() {
  const Sp = sp(), o = oggiVero(), max = C().giorni[C().giorni.length - 1].d, gio = Array.from({length: 10}, (_, i) => CASA.piuG(o, i)).filter(d => d <= max), fini = Array.from({length: 12}, (_, i) => CASA.piuG(Sp.giorno, i + 1)).filter(d => d <= max && d >= Sp.dal);
  return `<h2>Quando fate la spesa?</h2><div class="gio">${gio.map(d => `<button class="dayb ${d === Sp.giorno ? 'on' : ''}" data-act="sq" data-k="giorno" data-v="${d}"><small>${d === o ? 'oggi' : CASA.GG[CASA.wd(d)].slice(0, 3)}</small><b>${+d.slice(8)}</b></button>`).join('')}</div><div class="sec-t" style="margin-top:16px"><span>A che ora?</span></div><div class="chips">${[['mattina', 'Mattina'], ['pomeriggio', 'Pomeriggio'], ['sera', 'Sera']].map(x => `<button class="chip ${Sp.momento === x[0] ? 'on' : ''}" data-act="sq" data-k="momento" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><div class="sec-t" style="margin-top:16px"><span>Deve bastare fino a</span></div><div class="gio">${fini.map(d => `<button class="dayb ${d === Sp.al ? 'on' : ''}" data-act="sq" data-k="al" data-v="${d}"><small>${CASA.GG[CASA.wd(d)].slice(0, 3)}</small><b>${+d.slice(8)}</b></button>`).join('')}</div><p class="small" style="margin-top:16px">${riassunto(Sp)}</p><div class="btns"><button class="btn pri big" data-act="pop">Va bene</button></div>`;
}
const riassunto = Sp => `La lista va ${Sp.slot_dal === 'pranzo' ? 'dal pranzo' : Sp.slot_dal === 'cena' ? 'dalla cena' : 'dalla colazione'} di ${CASA.giornoLungo(Sp.dal)} alla cena di ${CASA.giornoLungo(Sp.al)}.`;
A.sq = t => { const o = {[t.dataset.k]: t.dataset.v}; if (t.dataset.k === 'giorno') { o.al = null; o.momento = momentoDi(t.dataset.v); } cambiaSpesa(o); $('#toast').innerHTML = ''; sheetSet(fQuando()); };

function vSpesa() {
  const Sp = sp(), o = oggiVero(), L = CASA.lista(C(), R(), Sp, adesso()), r = regSp(Sp), manca = CASA.gg(o, Sp.giorno);
  const passo = UI.passo && UI.passoSid === Sp.sid ? UI.passo : r.presa ? 3 : r.inizio ? 2 : 1; UI.passoOra = passo;
  let h = passo > 1 && r.inizio ? '' : domandeSpesa(); // al supermercato si vede solo la lista
  if (!(passo === 2 && r.inizio)) h += `<section class="card tight riga-c" style="margin-top:12px"><div><div class="slot">${Sp.impostata ? 'La spesa' : 'Quando fate la spesa?'}</div><b style="font-size:18px">${Sp.impostata ? CASA.maiu(CASA.quandoG(Sp.giorno, o)) + ', ' + NM[Sp.momento] : 'Scegliete il giorno'}</b><p class="small">Basta fino a ${esc(CASA.giornoLungo(Sp.al))}</p></div><button class="btn" data-act="sp-quando">Cambia</button></section>`;
  if (!Sp.impostata && !r.inizio) h += tastiGiorno(Sp);
  if (UI.diff && passo !== 2) h += `<div class="banner ok">${esc(UI.diff)}</div>`;
  const PR = CASA.primaDellaSpesa(C(), R(), Sp, o).filter(p => (G() || (p.s !== 'colazione' && p.s !== 'shaker')) && !p.fatto && !(p.d === o && orologio().getHours() * 60 > (+p.ora.slice(0, 2) + 1) * 60));
  if (PR.length && passo !== 2) h += `<button class="card tight riga-c" style="width:100%;text-align:left;margin-top:12px" data-act="sp-prima"><div><b>Prima della spesa ${PR.length === 1 ? 'c\'è 1 pasto' : 'ci sono ' + PR.length + ' pasti'}</b><p class="small">Si fanno con quello che c'è in casa. Tocca per vedere come.</p></div>${ic('chev', 20)}</button>`;
  if (manca > 2 && !UI.vedi && !r.inizio) return h + `<div class="empty"><div class="art">${ic('carrello', 30)}</div><h2>La lista si apre ${esc(CASA.quandoG(CASA.piuG(Sp.giorno, -2), o))}</h2><p>Così è già giusta quando vi serve. Intanto potete aggiungere le vostre cose.</p><button class="btn" data-act="sp-vedi">Guardala adesso</button></div>` + aggiunte(L, Sp);
  h += `<div class="seg passi3" role="tablist">${[[1, 'In casa'], [2, 'Supermercato'], [3, 'A casa']].map(x => `<button class="${passo === x[0] ? 'on' : ''}" role="tab" aria-selected="${passo === x[0]}" data-act="sp-passo" data-n="${x[0]}"><i>${x[0]}</i>${x[1]}</button>`).join('')}</div>`;
  if (S.novita) { h += `<div class="banner ok">${altro()} ha preso ${S.novita === 1 ? 'una cosa' : S.novita + ' cose'}: ${S.novita === 1 ? 'è' : 'sono'} già nel carrello.</div>`; }
  return h + (passo === 1 ? inCasa(L, Sp) : passo === 2 ? supermercato(L, Sp) : aCasa(L, Sp));
}
const domandeSpesa = () => { const x = domande(); return x.indexOf('prossima spesa') >= 0 ? '' : x; };
A['sp-vedi'] = () => { UI.vedi = true; render(true); };
const pulisciAvviso = () => { $('#toast').innerHTML = ''; };
A['sp-passo'] = t => { pulisciAvviso(); UI.passo = +t.dataset.n; UI.passoSid = sp().sid; hap('sel'); render(false); };
A['sp-prima'] = () => { const o = oggiVero(), L = CASA.primaDellaSpesa(C(), R(), sp(), o).filter(p => G() || (p.s !== 'colazione' && p.s !== 'shaker')); sheet(`<h2>Prima della spesa</h2><p class="small">Se in casa c'è tutto, si fa il piatto del menu. Se manca qualcosa, tocca il pasto e scegli il piatto veloce: tonno, uova o yogurt.</p>${L.map(p => `<button class="opt" data-act="prima-p" data-d="${p.d}" data-s="${p.s}"><span>${esc(p.titolo)}<small>${CASA.maiu(CASA.quandoG(p.d, o))}, ${slotName(p.s).toLowerCase()} · ${esc(p.ing.map(i => CASA.minus(i.nome)).slice(0, 4).join(', '))}</small></span>${ic('chev', 20)}</button>`).join('')}`); };
A['prima-p'] = t => { const {d, s} = t.dataset; popLayer(); setTimeout(() => A.pasto({dataset: {d, s}}), 280); };

/* ---- passo 1: guardo in casa ---- */
function inCasa(L, Sp) {
  const dura = L.voci.filter(v => v.dura), fre = L.voci.filter(v => !v.dura && !v.agg && !v.preso);
  const riga = v => { const a = C().alimenti[v.k], ho = val('sc|' + v.k), serve = v.g; const base = ho && ho.sid === Sp.sid ? ho.q : null; let tasti;
    if (a.t === 'disp') tasti = [['0', 'Finito'], ['m', 'Metà'], ['1', 'Pieno']].map(x => `<button class="${base === x[0] ? 'on' : ''}" data-act="sc" data-k="${esc(v.k)}" data-q="${x[0]}">${x[1]}</button>`).join('');
    else tasti = ['0', '1', '2', '3'].map(x => `<button class="${base === x ? 'on' : ''}" data-act="sc" data-k="${esc(v.k)}" data-q="${x}">${x}${x === '3' ? '+' : ''}</button>`).join('');
    const uno = a.t === 'disp' ? '' : a.uno.split(' ')[0]; const esito = v.preso ? 'già preso' : v.inCasa ? 'Basta, non si compra' : base !== null ? 'Da comprare: ' + v.compra : v.ho > 0 ? 'Ne restano circa ' + nfg(v.ho) + ' g' : '';
    return `<div class="sc"><div class="riga-c"><div><b>${esc(v.nome)}</b><p class="small">Ne servono ${esc(CASA.testoG(Object.assign({k: v.k}, a), v.nome, serve))}${uno ? ' · quante ' + ({busta: 'buste', bottiglia: 'bottiglie', pacco: 'confezioni', scatoletta: 'scatolette'}[uno] || 'confezioni') + ' hai?' : ''}</p></div>${esito ? `<span class="es ${v.inCasa ? 'ok' : ''}">${esc(esito)}</span>` : ''}</div><div class="segm">${tasti}</div></div>`; };
  const daVedere = dura.filter(v => v.boh || (val('sc|' + v.k) || {}).sid === Sp.sid), sappiamo = dura.filter(v => !daVedere.includes(v));
  let h = `<p class="intro">Aprite dispensa e freezer: quello che c\'è già sparisce dalla lista. Se saltate una riga, la metto nella lista.</p>`;
  if (daVedere.length) h += `<div class="card" style="padding:4px 16px">${daVedere.map(riga).join('')}</div>`;
  if (sappiamo.length) h += `<div class="sec-t"><span>Li conto io</span></div><div class="card" style="padding:4px 16px">${sappiamo.map(v => `<button class="sc riga-c" style="width:100%;text-align:left" data-act="sc-corr" data-k="${esc(v.k)}"><div><b>${esc(v.nome)}</b><p class="small">${v.ho > 0 ? 'Ce ne sono circa ' + nfg(v.ho) + ' g' : 'Dovrebbe essere finito'}${v.inEsaurimento ? ', ma finisce presto' : ''}</p></div><span class="es ${v.inCasa ? 'ok' : ''}">${v.inCasa ? 'Basta' : esc(v.compra)}</span></button>`).join('')}</div>`;
  h += `<div class="sec-t"><span>Avete già qualcosa di fresco?</span><button class="link" data-act="fresco">${UI.fresco ? 'Chiudi' : 'Guarda'}</button></div>`;
  if (UI.fresco) h += `<div class="card" style="padding:4px 16px">${fre.map(v => { const q = v.casa; return `<div class="sc"><div class="riga-c"><div><b>${esc(v.nome)}</b><p class="small">Ne servono ${nfg(v.g)} g${Number(q) > 0 ? ', ne avete ' + nfg(q) : ''}</p></div><div class="segm"><button class="${q === 'si' ? 'on' : ''}" data-act="casa" data-k="${esc(v.k)}" data-v="si">C'è</button><button class="${Number(q) > 0 ? 'on' : ''}" data-act="casa-g" data-k="${esc(v.k)}">Un po'</button></div></div></div>`; }).join('')}</div>`;
  h += aggiunte(L, Sp);
  h += `<div class="fine-b"><button class="btn pri big block" data-act="sp-vai">Pronti, si va a fare la spesa</button><button class="btn ghost block" style="margin-top:8px" data-act="sp-altro">Ci va ${altro()}: ${G() ? 'mandale' : 'mandagli'} la lista</button><p class="small mut" style="text-align:center;margin-top:8px">${L.totale} cose da prendere</p></div>`;
  return h;
}
A.sc = t => { const k = t.dataset.k, q = t.dataset.q, a = C().alimenti[k], Sp = sp(), un = a.t === 'conf' ? a.c : a.t === 'pezzi' ? a.p : a.pk || 0; const g = q === 'm' ? Math.round(un / 2) : Number(q) * un; const o = adesso(); segna('sc|' + k, {g, d: o.d, s: o.h < 12 ? 'colazione' : o.h < 15 ? 'pranzo' : o.h < 21 ? 'cena' : 'cena', q, sid: Sp.sid}); segna('casa|' + Sp.sid + '|' + k, null, {subito: false}); hap('sel'); render(true); };
A['sc-corr'] = t => { const k = t.dataset.k, a = C().alimenti[k], q = CASA.scorta(C(), R(), k, adesso()); openKeypad({titolo: `${a.n}: quanti grammi ce ne sono davvero?`, unit: 'g', value: q ? q.g : 0, dec: false, step: 50, onSave: v => { const o = adesso(); segna('sc|' + k, {g: Math.round(v), d: o.d, s: o.h < 12 ? 'colazione' : 'cena', q: 'g', sid: sp().sid}); toast('Corretto'); render(true); }}); };
A.fresco = () => { UI.fresco = !UI.fresco; render(true); };
A.casa = t => { const k = `casa|${sp().sid}|${t.dataset.k}`; segna(k, val(k) === 'si' ? null : 'si'); hap('sel'); render(true); };
A['casa-g'] = t => { const k = `casa|${sp().sid}|${t.dataset.k}`; openKeypad({titolo: 'Quanti grammi ne avete?', unit: 'g', value: Number(val(k)) > 0 ? Number(val(k)) : null, dec: false, step: 50, onSave: v => { segna(k, v > 0 ? Math.round(v) : null); render(true); }}); };
A['sp-vai'] = () => { pulisciAvviso(); const Sp = sp(); metti(Sp, {inizio: true}, {subito: false}); UI.passo = null; UI.diff = null; hap('ok'); render(false); window.scrollTo(0, 0); if (!allineato()) sync(); };
A['sp-altro'] = async () => { const ok = await sync(); toast(ok ? `Mandata: ${altro()} la trova appena tocca «Pronti»` : 'Senza linea: riprova tra poco'); };

/* ---- le loro aggiunte ---- */
function aggiunte(L, Sp) {
  const a = L.voci.filter(v => v.agg && !v.preso), pr = CASA.abituali(R(), Sp);
  return `<div class="sec-t"><span>Le vostre aggiunte</span></div><div class="agg"><input class="field" id="agg-t" autocomplete="off" enterkeyhint="done" placeholder="detersivo, caffè per Debby, 2 latte" value="${esc(UI.testo)}"><button class="send" data-act="agg-ok" aria-label="Aggiungi">${ic('plus', 24, 2.4)}</button></div><p class="small mut" style="margin:6px 4px 0">Anche più cose insieme, anche a voce col microfono della tastiera.</p>${pr.length ? `<div class="chips" style="margin-top:12px">${pr.map((x, i) => `<button class="chip" data-act="agg-pronta" data-i="${i}">${ic('plus', 16, 2.4)} ${esc(x.t)}</button>`).join('')}</div>` : ''}${a.length ? `<div class="card" style="padding:4px 16px;margin-top:12px">${a.map(v => `<div class="riga-c sc"><div><b>${esc(v.nome)}</b><p class="small">${[v.compra, v.per ? 'per ' + (v.per === 'debby' ? 'Debby' : 'Giorgio') : '', v.rep].filter(Boolean).map(esc).join(' · ')}</p></div><button class="icon-btn" data-act="agg-via" data-id="${esc(v.id)}" aria-label="Togli ${esc(v.nome)}">${ic('trash', 20)}</button></div>`).join('')}</div>` : ''}`;
}
const nuovaAgg = v => segna('agg|' + Date.now().toString(36) + K.uid().slice(0, 4), {t: v.t, q: v.q || '', per: v.per === 'io' ? S.chi : v.per || '', r: v.r || 'Altro'});
A['agg-ok'] = () => { const x = CASA.capisciAggiunte(($('#agg-t') || {}).value); if (!x.length) { toast('Scrivi cosa serve'); return; } const el = $('#agg-t'); el.value = ''; UI.testo = ''; const U = x.map(nuovaAgg); hap('ok'); toast(x.length === 1 ? `Aggiunto: ${x[0].t}` : `Aggiunte ${x.length} cose`, () => U.forEach(f => f())); render(true); };
A['agg-pronta'] = t => { const x = CASA.abituali(R(), sp())[+t.dataset.i]; if (!x) return; const u = nuovaAgg(x); hap('ok'); toast('Aggiunto: ' + x.t, u); render(true); };
A['agg-via'] = t => { const k = 'agg|' + t.dataset.id, u = segna(k, Object.assign({}, val(k), {via: true})); hap('sel'); toast('Tolto', u); render(true); };
document.addEventListener('input', e => { if (e.target.id === 'agg-t') UI.testo = e.target.value; });
document.addEventListener('keydown', e => { if (e.target.id === 'agg-t' && e.key === 'Enter') { e.preventDefault(); A['agg-ok'](); } });

/* ---- passo 2: al supermercato ---- */
const voceR = v => `<div class="vo ${v.preso ? 'on' : ''}"><button class="sitem ${v.preso ? 'on' : ''}" data-act="preso" data-k="${esc(v.k)}" aria-pressed="${v.preso}"><span class="cb">${ic('check', 20, 3)}</span><span class="tx"><div class="nm">${esc(v.nome)}${v.per ? `<em>${v.per === 'debby' ? 'Debby' : 'Giorgio'}</em>` : ''}</div><div class="qt">${esc(v.compra || (v.agg ? '' : ''))}</div>${v.agg ? '' : `<div class="al">${v.sostituisce ? 'al posto di ' + esc(CASA.minus(v.sostituisce)) + ' · ' : ''}in cucina ne servono ${nfg(v.serve)} g${v.gDebby ? ', con la tua parte'.replace('tua parte', G() ? 'parte di Debby' : 'tua parte') : ''}</div>`}${v.preso && v.chiPreso && v.chiPreso !== S.chi ? `<div class="al">l'ha preso ${altro()}</div>` : ''}</span></button>${v.agg || v.preso ? '' : `<button class="nc" data-act="nonce" data-k="${esc(v.k)}">Non c'è</button>`}</div>`;
function supermercato(L, Sp) {
  const da = L.gruppi.map(g => ({rep: g.rep, voci: g.voci.filter(v => !v.preso)})).filter(g => g.voci.length), fatti = L.voci.filter(v => v.preso && !v.inCasa), pct = L.totale ? L.presi / L.totale : 0;
  let h = `<div class="sp-top"><div class="row"><b>${L.presi === L.totale ? 'Preso tutto' : `${L.presi} di ${L.totale}`}</b><span><button class="chip" data-act="aggiorna">${ic('due', 18)} Vedi ${altro()}</button></span></div><div class="bar acc"><i style="width:${pct * 100}%"></i></div></div>`;
  h += da.map(g => `<section class="rep"><h3>${esc(g.rep)}</h3>${g.voci.map(voceR).join('')}</section>`).join('');
  if (!da.length) h += `<div class="empty" style="padding:32px 24px"><div class="art">${ic('check', 32, 2.4)}</div><h2>C'è tutto</h2><p>Andate in cassa. A casa vi dico cosa va in freezer e cosa in frigo.</p></div>`;
  if (L.spezie.length) h += `<p class="small mut" style="margin:20px 4px 0">Per dare sapore questa settimana: ${esc(CASA.elenco(L.spezie))}. Niente aglio e cipolla: guardate l'etichetta di passata, gnocchi e pangrattato.</p>`;
  if (fatti.length) h += `<div class="sec-t"><span>Nel carrello (${fatti.length})</span><button class="link" data-act="presi">${UI.presi ? 'Nascondi' : 'Mostra'}</button></div>${UI.presi ? fatti.map(voceR).join('') : ''}`;
  h += `<div class="sec-t"><span>Vi viene in mente altro?</span></div><div class="agg"><input class="field" id="agg-t" autocomplete="off" enterkeyhint="done" placeholder="aggiungi al volo" value="${esc(UI.testo)}"><button class="send" data-act="agg-ok" aria-label="Aggiungi">${ic('plus', 24, 2.4)}</button></div>`;
  h += `<div class="fine-b"><button class="btn ${da.length ? '' : 'pri'} big block" data-act="sp-fine">${da.length ? 'Abbiamo finito lo stesso' : 'Spesa finita'}</button><button class="btn ghost block" style="margin-top:8px" data-act="share">${ic('share', 18)} Manda la lista a qualcuno</button></div>`;
  return h;
}
A.preso = t => { const Sp = sp(), v = CASA.lista(C(), R(), Sp, adesso()).voci.find(x => x.k === t.dataset.k); if (!v) return; const k = `preso|${Sp.sid}|${v.k}`; const u = segna(k, v.preso ? null : {g: v.agg ? 0 : Math.round((v.gPreso || 0) + (v.gCompra || 0))}); if (!Sp.inizio) metti(Sp, {inizio: true}, {subito: false}); hap(v.preso ? 'sel' : 'ok'); if (!v.preso) toast(v.nome + ' nel carrello', u); render(true); };
A.presi = () => { UI.presi = !UI.presi; render(true); };
A.nonce = t => {
  const Sp = sp(), v = CASA.lista(C(), R(), Sp, adesso()).voci.find(x => x.k === t.dataset.k), o = v.orig || v.k, a = C().alimenti[o];
  sheet(`<h2>${esc(v.nome)}: non c'è?</h2><p class="small">Scegli cosa prendete al suo posto: cambio io le dosi e le ricette fino alla prossima spesa.</p>${(a.sost || []).filter(s => !v.orig || v.k !== o + '>' + s.id).map(s => `<button class="opt" data-act="nc-ok" data-k="${esc(o)}" data-v="${esc(s.id)}"><span>${esc(s.n)}<small>ne servono circa ${nfg(CASA.gSost(C(), R(), Sp, o, s))} g</small></span>${ic('chev', 20)}</button>`).join('')}${v.orig ? `<button class="opt" data-act="nc-ok" data-k="${esc(o)}" data-v=""><span>L'abbiamo trovato: ${esc(CASA.minus(a.n))}</span>${ic('check', 20)}</button>` : ''}<input class="field" id="nc-t" placeholder="Oppure scrivi cosa avete preso" style="margin-top:16px"><div class="btns"><button class="btn" data-act="nc-scritto" data-k="${esc(o)}">Usa quello che ho scritto</button></div>`);
};
const sost = (k, v) => { const Sp = sp(), u = segna(`manca|${Sp.sid}|${k}`, v); popLayer(); hap('ok'); toast(v ? 'Cambiato anche nelle ricette' : 'Rimesso quello di prima', u); render(true); };
A['nc-ok'] = t => sost(t.dataset.k, t.dataset.v ? {id: t.dataset.v} : null);
A['nc-scritto'] = t => { const x = ($('#nc-t').value || '').trim(); if (!x) { toast('Scrivi cosa avete preso'); return; } sost(t.dataset.k, {t: CASA.maiu(x.slice(0, 60))}); };
A['sp-fine'] = () => {
  const Sp = sp(), L = CASA.lista(C(), R(), Sp, adesso()), m = L.voci.filter(v => !v.preso && !v.inCasa); const fine = () => { pulisciAvviso(); metti(Sp, {inizio: true, presa: true, presa_del: oggiVero()}, {subito: false}); UI.passo = null; hap('ok'); render(false); window.scrollTo(0, 0); sync(); };
  if (!m.length) return fine(); A['sp-fine-ok'] = () => { popLayer(); fine(); };
  sheet(`<h2>${m.length === 1 ? 'Manca una cosa' : 'Mancano ' + m.length + ' cose'}</h2><p class="small">${esc(CASA.elenco(m.slice(0, 6).map(v => CASA.minus(v.nome))))}${m.length > 6 ? ' e altro' : ''}. Restano segnate qui: potete prenderle un altro giorno, oppure toccare «Non c'è» e cambiare la ricetta.</p><div class="btns"><button class="btn pri big" data-act="sp-fine-ok">Va bene, andiamo a casa</button><button class="btn ghost" data-act="pop">Torno alla lista</button></div>`);
};
A.share = () => {
  const L = CASA.lista(C(), R(), sp(), adesso()); let txt = ''; L.gruppi.forEach(g => { const r = g.voci.filter(v => !v.preso); if (r.length) txt += `\n${g.rep}\n` + r.map(v => `• ${v.nome}${v.compra ? ': ' + v.compra : ''}`).join('\n') + '\n'; });
  if (K.inTG && K.tg.openTelegramLink) { try { K.tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent('La spesa') + '&text=' + encodeURIComponent(txt)); return; } catch (e) {} }
  if (navigator.share) { navigator.share({text: 'La spesa\n' + txt}).catch(() => {}); return; } (navigator.clipboard ? navigator.clipboard.writeText('La spesa\n' + txt) : Promise.reject()).then(() => toast('Lista copiata'), () => toast('Non riesco a copiare'));
};

/* ---- passo 3: a casa ---- */
function aCasa(L, Sp) {
  const F = L.freezer, k = x => `gelo|${Sp.sid}|${x.id}|messo`.replace(/\|/g, '-'); const loc = load('coach2.sacchetti', {}), on = x => !!loc[Sp.sid + x.id];
  const riga = (x, dove) => `<button class="sitem sac ${on(x) ? 'on' : ''}" data-act="sac" data-id="${esc(Sp.sid + x.id)}" aria-pressed="${on(x)}"><span class="cb">${ic('check', 18, 3)}</span><span class="tx"><div class="et">${CASA.maiu(CASA.GG[CASA.wd(x.d)])} ${+x.d.slice(8)} · ${esc(x.s)}</div><div class="nm">${esc(x.nome)}, ${x.g} g</div></span></button>`;
  let h = `<p class="intro">Dividete la carne adesso: un sacchetto per pasto, col giorno scritto sopra. Poi in settimana non si pesa più niente.</p>`;
  if (F.freezer.length) h += `<div class="sec-t"><span class="ico">${ic('gelo', 18)} In freezer</span></div>${F.freezer.map(x => riga(x)).join('')}`;
  if (F.frigo.length) h += `<div class="sec-t"><span class="ico">${ic('frigo', 18)} In frigo, si usano subito</span></div>${F.frigo.map(x => riga(x)).join('')}`;
  h += `<p class="small mut" style="margin:16px 4px 0">Del pane tenete fuori una pagnotta: le altre a fette, in freezer. Ogni sera vi ricordo qui cosa spostare in frigo.</p>`;
  const m = L.voci.filter(v => !v.preso && !v.inCasa); if (m.length) h += `<section class="card tight" style="margin-top:16px"><b>Ancora da prendere</b><p class="small">${esc(CASA.elenco(m.map(v => CASA.minus(v.nome))))}</p><button class="link" data-act="sp-passo" data-n="2">Torna alla lista</button></section>`;
  return h + `<div class="fine-b"><button class="btn pri big block" data-act="sp-chiudi">Tutto a posto</button></div>`;
}
A.sac = t => { const L = load('coach2.sacchetti', {}); L[t.dataset.id] = !L[t.dataset.id]; save('coach2.sacchetti', L); hap(L[t.dataset.id] ? 'ok' : 'sel'); render(true); };
A['sp-chiudi'] = () => { const Sp = sp(), gia = !!regSp(Sp).presa, u = metti(Sp, {inizio: true, presa: true, presa_del: regSp(Sp).presa_del || oggiVero(), fatta: true}, {subito: false}); UI.passo = null; UI.vedi = false; UI.diff = null; hap('ok'); toast('Spesa chiusa. Buona cucina!', u); if (G()) { S.ui.cseg = 'oggi'; } else S.tab = 'cucina'; render(false); window.scrollTo(0, 0); if (S.offline || !gia) sync(); };

/* ================= LE SCHERMATE ================= */
const seg3 = L => `<div class="seg" role="tablist">${L.map(x => `<button class="${S.ui.cseg === x[0] ? 'on' : ''}" role="tab" aria-selected="${S.ui.cseg === x[0]}" data-act="cseg" data-s="${x[0]}">${x[1]}</button>`).join('')}</div>`;
A.cseg = t => { S.ui.cseg = t.dataset.s; hap('sel'); if (!G()) S.tab = 'cucina'; else if (S.tab !== 'cibo') S.tab = 'cibo'; render(false); window.scrollTo(0, 0); };
const dataT = () => K.fdate(oggiVero(), {weekday: 'long', day: 'numeric', month: 'long'});
const vuoto = () => !(C().giorni || []).some(g => g.d === oggiVero()) ? `<div class="empty"><div class="art">${ic('giro', 30)}</div><h2>Aggiorno il menu</h2><p>L'ultima volta è passato un po' di tempo. Serve la linea un attimo.</p><button class="btn pri" data-act="aggiorna">Aggiorna</button></div>` : '';
VISTE.cibo = () => { if (!['oggi', 'settimana', 'spesa'].includes(S.ui.cseg)) S.ui.cseg = 'oggi'; return `<div class="enter">${testata(dataT(), 'Cibo')}${seg3([['oggi', 'Oggi'], ['settimana', 'Settimana'], ['spesa', 'Spesa']])}${vuoto() || (S.ui.cseg === 'oggi' ? oggiCucina() : S.ui.cseg === 'settimana' ? settimana() : vSpesa())}</div>`; };
VISTE.cucina = () => { if (!['oggi', 'settimana'].includes(S.ui.cseg)) S.ui.cseg = 'oggi'; return `<div class="enter">${testata(dataT(), 'Ciao Debby')}${seg3([['oggi', 'Oggi si cucina'], ['settimana', 'Settimana']])}${vuoto() || (S.ui.cseg === 'oggi' ? oggiCucina() : settimana())}</div>`; };
VISTE.spesa = () => `<div class="enter">${testata(dataT(), 'Spesa')}${vuoto() || vSpesa()}</div>`;
K.schermoAcceso = schermoAcceso; K.bip = bip; K.audio = () => { try { suono = suono || new (window.AudioContext || window.webkitAudioContext)(); suono.resume(); } catch (e) {} };
disegnaTimer();
})();
