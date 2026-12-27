// ===== CASA · la logica della cucina e della spesa, UGUALE sul telefono e su n8n (COACH 3, 27/12/2026) =====
// Qui dentro ci sono solo regole: nessun dato, nessun nome, nessun numero di nessuno. I dati arrivano dal backend dopo l'accesso.
// Tutto quello che si tocca (spunte, aggiunte, sapori, giorni) e un REGISTRO {k, v, ts}: fra due telefoni vince il piu recente, voce per voce.
const CASA = (function () {
  const GG = ['', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
  const MESI = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const SLOT = ['colazione', 'pranzo', 'shaker', 'cena'];
  const REPARTI = ['Frutta e verdura', 'Pane e cereali', 'Carne e pesce', 'Latticini e uova', 'Dispensa', 'Surgelati', 'Bevande', 'Casa e pulizia', 'Cura della persona', 'Altro'];
  const ms = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const piuG = (s, n) => new Date(ms(s) + n * 864e5).toISOString().slice(0, 10);
  const wd = s => ((new Date(ms(s)).getUTCDay() + 6) % 7) + 1;
  const gg = (a, b) => Math.round((ms(b) - ms(a)) / 864e5);
  const eData = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(ms(String(s)));
  const minus = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);
  const maiu = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  const punti = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const giornoLungo = s => GG[wd(s)] + ' ' + (+s.slice(8, 10)) + ' ' + MESI[+s.slice(5, 7)];
  const elenco = L => L.length < 2 ? (L[0] || '') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1];
  const r5 = v => Math.round(v / 5) * 5;
  // quando si dice, vicino a oggi: «oggi», «domani», «martedì», «martedì 12»
  const quandoG = (d, oggi) => { const n = gg(oggi, d); return n === 0 ? 'oggi' : n === 1 ? 'domani' : n === -1 ? 'ieri' : n > 1 && n < 7 ? GG[wd(d)] : GG[wd(d)] + ' ' + (+d.slice(8, 10)) + (d.slice(5, 7) !== oggi.slice(5, 7) ? ' ' + MESI[+d.slice(5, 7)] : ''); };

  // ---------- registri ----------
  // le righe «spesa|» hanno piu campi (giorno, inizio, presa, fatta): fra due telefoni si uniscono campo per campo, cosi chi ha una lista vecchia non riapre una spesa gia chiusa
  const ogg = v => v && typeof v === 'object' && !Array.isArray(v);
  const metti = (R, r) => { if (!r || !r.k) return false; const a = R[r.k]; if (a && ogg(a.v) && ogg(r.v) && String(r.k).indexOf('spesa|') === 0) { const nuovo = Number(r.ts) > Number(a.ts), v = nuovo ? Object.assign({}, a.v, r.v) : Object.assign({}, r.v, a.v); if (!nuovo && Object.keys(v).length === Object.keys(a.v).length) return false; R[r.k] = { v: v, ts: Math.max(Number(r.ts), Number(a.ts)), chi: nuovo ? r.chi || null : a.chi }; return true; } if (a && Number(a.ts) >= Number(r.ts)) return false; R[r.k] = { v: r.v, ts: Number(r.ts), chi: r.chi || null }; return true; };
  const unisci = (R, lista) => { let n = 0; (lista || []).forEach(r => { if (metti(R, r)) n++; }); return n; };
  const val = (R, k) => (R[k] && R[k].v !== undefined ? R[k].v : null);
  const conPrefisso = (R, p) => Object.keys(R).filter(k => k.indexOf(p) === 0).map(k => ({ k: k, id: k.slice(p.length), v: R[k].v, ts: R[k].ts, chi: R[k].chi }));

  // ---------- le misure: l'ultimo girovita preso PRIMA di quel giorno ([{d, v}], in ordine di arrivo) ----------
  const vitaPrima = (L, giorno) => { const x = (L || []).filter(q => q.d < giorno && q.v > 0); return x.length ? x.reduce((a, q) => q.d >= a.d ? q : a) : null; };

  // ---------- la palestra: la risposta porta il piano di un giorno e quello che cambia nei giorni dopo ----------
  const FISSI = ['cue', 'errore', 'correzione', 'tecnica', 'note', 'setup', 'alt', 'altT'];
  const pianoIl = (P, d) => {
    if (!P || !P.poi || !P.sedute) return P; const g = Object.keys(P.poi).filter(x => x <= d).sort().pop(); if (!g) return P; const x = P.poi[g], testi = {}; P.sedute.forEach(s => s.es.forEach(e => { testi[e.n] = e; }));
    const nuove = {}; x.cambia.forEach(s => { nuove[s.k] = Object.assign({}, s, { es: s.es.map(e => { if (!e.f) return e; const y = Object.assign({}, e), b = testi[e.n] || {}; delete y.f; FISSI.forEach(k => { if (b[k] !== undefined) y[k] = b[k]; }); return y; }) }); });
    return Object.assign({}, P, { versione: x.versione, piano_del: g, sedute: x.k.map(k => nuove[k] || P.sedute.find(s => s.k === k)).filter(Boolean) });
  };

  // ---------- il menu, giorno per giorno ----------
  const giornoDi = (C, d) => (C.giorni || []).find(g => g.d === d) || null;
  const ordine = (d, s) => ms(d) / 864e5 * 4 + SLOT.indexOf(s);
  const nomeCibo = (C, k) => (C.alimenti[k] ? C.alimenti[k].n : k);
  const cambiaTesto = (t, coppie) => { let x = String(t || ''); (coppie || []).forEach(c => { x = x.split(c[0]).join(c[1]); }); return x; };
  const testoG = (def, nome, g) => {
    if (def && def.t === 'pezzi') { const q = g / def.p; if (Math.abs(q - Math.round(q)) < 0.06) return Math.round(q) + ' ' + (Math.round(q) === 1 ? def.uno : def.piu).replace(/ da .*/, ''); }
    return punti(g) + ' g';
  };
  const defSost = (C, k, id) => { const a = C.alimenti[k]; return a ? (a.sost || []).find(x => x.id === id) || null : null; };
  // il sostituto scelto al supermercato per un alimento, se questo pasto e coperto da quella spesa
  const sostDi = (C, R, k, d, s) => {
    const L = conPrefisso(R, 'manca|').filter(x => x.v && x.id.split('|')[1] === k);
    for (const x of L) { const sid = x.id.split('|')[0], S = spesaDi(C, R, sid); if (S && ordine(d, s) >= ordine(S.dal, S.slot_dal) && ordine(d, s) <= ordine(S.al, 'cena')) return { sid: sid, def: x.v.id ? defSost(C, k, x.v.id) : { id: 'altro', n: x.v.t, f: 1, a: 0 }, k: k }; }
    return null;
  };
  // porzione di chi mangia insieme: 0, 0.5, 0.75 o 1. Quella del pasto vince su quella di tutta la settimana.
  const porzione = (R, d, s) => { const a = val(R, 'io|' + d + '|' + s); if (a !== null) return Number(a) || 0; const w = val(R, 'io|' + piuG(d, 1 - wd(d))); return Number(w) || 0; };
  const perDue = (C, k, g, q) => { const a = C.alimenti[k]; if (a && a.t === 'pezzi') { const x = a.p * Math.max(1, Math.round(g * q / a.p)); return Math.round(x); } return Math.max(5, r5(g * q)); };
  // un pasto come va davvero in tavola, con tutte le scelte fatte
  const pasto0 = (C, R, d, s) => {
    const G = giornoDi(C, d); const P = G && G.pasti.find(x => x.s === s); if (!P) return null;
    const o = { d: d, s: s, ora: P.o, chi: P.chi, cod: P.cod, minuti: P.min, stato: 'ok', sapori: (P.ver || []).map(v => ({ id: v.id, t: v.t })), ing: [], passi: [], spezie: [], note: [], fatto: val(R, 'fatto|' + d + '|' + s) === true };
    const fuori = val(R, 'fuori|' + d + '|' + s);
    if (fuori === true) { o.stato = 'fuori'; o.titolo = 'Si mangia fuori'; return o; }
    if (P.libero && fuori !== false) { o.stato = 'libero'; o.titolo = 'Pasto libero'; o.chi = 'nessuno'; return o; }
    let base = P.ing || [], ver = (P.ver || []).find(v => v.id === val(R, 'sapore|' + d + '|' + s)) || (P.ver || []).find(v => v.id === P.sap) || (P.ver || [])[0] || { t: P.t || '', p: [], sp: [] };
    const nc = val(R, 'nocu|' + d + '|' + s);
    if (nc) { const v = (P.vel || []).find(x => x.id === nc) || (P.vel || [])[0], D = v && (C.veloci || []).find(x => x.id === v.id); if (v && D) { o.stato = 'veloce'; o.veloce = v.id; o.chi = 'giorgio'; o.minuti = D.min; base = v.ing; ver = { t: D.t, p: D.p, sp: [] }; if (v.m) o.m = v.m; } }
    else if (P.m) o.m = P.m;
    o.sapore = ver.id || null; o.spezie = ver.sp || [];
    const q = o.stato === 'ok' && P.chi === 'debby' ? porzione(R, d, s) : 0; o.porzione = q;
    let titolo = ver.t, passi = (ver.p || []).slice(); const pulito = [];
    base.forEach(i => {
      const k = i[0], g = i[1], a = C.alimenti[k]; if (!a || !(g > 0)) return; const so = sostDi(C, R, k, d, s);
      let voce = { k: k, nome: a.n, g: g, def: Object.assign({ k: k }, a) };
      if (so && so.def) { const D = so.def; voce = { k: k + '>' + D.id, nome: D.n, g: D.p ? Math.max(D.p, Math.round(g * D.f / D.p) * D.p) : r5(g * D.f + (D.a || 0)), def: Object.assign({}, a, { t: null, k: null }, D.t ? D : { t: a.t === 'pezzi' ? null : a.t, uno: a.uno, piu: a.piu }), orig: k, al_posto_di: a.n }; if (D.cambia) { titolo = cambiaTesto(titolo, D.cambia); passi = passi.map(p => cambiaTesto(p, D.cambia)); } o.note.push('Al posto di ' + minus(a.n) + ' c\'è ' + minus(D.n) + '.' + (D.come ? ' ' + D.come : '')); }
      voce.testo = testoG(voce.def, voce.nome, voce.g);
      if (q > 0) { voce.gIo = Math.round(perDue({ alimenti: { [k]: voce.def } }, k, voce.g, q)); voce.testoIo = testoG(voce.def, voce.nome, voce.gIo); }
      pulito.push(voce);
    });
    o.ing = pulito; o.titolo = titolo; o.passi = passi; return o;
  };

  // ---------- la spesa: quando, da che pasto a che pasto ----------
  const PRIMO = { mattina: [0, 'pranzo'], pomeriggio: [0, 'cena'], sera: [1, 'colazione'] };
  const ORA_MOM = { mattina: 13, pomeriggio: 19, sera: 22 };
  const domenicaDopo = d => { let x = piuG(d, 3); return piuG(x, 7 - wd(x)); };
  const chiudiSpesa = (C, R, sid, base) => {
    const x = val(R, 'spesa|' + sid) || {}, pre = !x.giorno && C.prima_spesa && sid === C.prima_spesa.giorno ? C.prima_spesa : null;
    const impostata = eData(x.giorno) || !!pre, giorno = eData(x.giorno) ? x.giorno : pre ? pre.giorno : base, momento = PRIMO[x.momento] ? x.momento : pre ? pre.momento : 'mattina';
    const P = PRIMO[momento]; let dal = piuG(giorno, P[0]), slot = P[1]; if (ordine(dal, slot) < ordine(base, 'colazione')) { dal = base; slot = 'colazione'; }
    let al = eData(x.al) && x.al >= dal ? x.al : domenicaDopo(giorno); if (al < base) al = domenicaDopo(base);
    return { sid: sid, base: base, impostata: impostata, giorno: giorno, momento: momento, dal: dal, slot_dal: slot, al: al, fatta: x.fatta === true, inizio: x.inizio === true, presa: x.presa === true, presa_del: eData(x.presa_del) ? x.presa_del : null };
  };
  // le spese stanno in fila: ognuna comincia dove finisce quella prima, quindi due telefoni parlano sempre della stessa
  const catena = (C, R, fino) => {
    const L = []; let base = (C.prima_spesa && C.prima_spesa.giorno) || C.oggi;
    for (let i = 0; i < 60; i++) { const S = chiudiSpesa(C, R, base, base); L.push(S); base = piuG(S.al, 1); if (base > fino) break; }
    return L;
  };
  let memo = null; // la catena si ricalcola solo se cambiano i registri delle spese
  const tutte = (C, R, oggi) => { const f = Object.keys(R).filter(k => k.indexOf('spesa|') === 0).map(k => k + JSON.stringify(R[k].v)).join() + '§' + JSON.stringify(C.prima_spesa) + oggi; if (memo && memo.f === f) return memo.L; const L = catena(C, R, piuG(oggi, 10)); memo = { f: f, L: L }; return L; };
  const spesaDi = (C, R, sid) => tutte(C, R, C.oggi).find(x => x.sid === sid) || null;
  const spesaAttiva = (C, R, oggi) => { const L = tutte(C, R, C.oggi > oggi ? C.oggi : oggi); return L.find(S => !S.fatta && !(S.presa && S.presa_del && S.presa_del < oggi) && S.al >= oggi) || L[L.length - 1]; };
  const spesaChe = (C, R, d, s) => tutte(C, R, C.oggi).find(S => ordine(d, s) >= ordine(S.dal, S.slot_dal) && d <= S.al) || null;
  const pastiFra = (C, R, dal, slot, al) => { const L = []; for (let d = dal; d <= al; d = piuG(d, 1)) SLOT.forEach(s => { if (d === dal && SLOT.indexOf(s) < SLOT.indexOf(slot)) return; const p = pasto(C, R, d, s); if (p) L.push(p); }); return L; };

  // ---------- quanto mettere nel carrello ----------
  const quanto = (a, g) => {
    if (!a) return punti(g) + ' g'; const G = g * (a.sc || 1);
    if (a.t === 'conf') { const q = Math.max(1, Math.ceil(G / a.c - 0.0001)); return { testo: q + ' ' + (q === 1 ? a.uno : a.piu), g: q * a.c, n: q }; }
    if (a.t === 'pezzi') { const q = Math.max(1, Math.ceil(G / a.p - 0.0001)); return { testo: q + ' ' + (q === 1 ? a.uno : a.piu), g: q * a.p, n: q }; }
    if (a.t === 'peso') { const q = Math.ceil(G / a.pa - 0.0001) * a.pa; return { testo: q >= 1000 ? String(q / 1000).replace('.', ',') + ' kg' : q + ' g', g: q / (a.sc || 1) }; }
    if (a.pk) { const q = Math.max(1, Math.ceil(G / a.pk - 0.0001)); return { testo: q === 1 ? 'una confezione' : q + ' confezioni', g: q * a.pk, n: q }; }
    return { testo: punti(Math.ceil(G / 5) * 5) + ' g', g: Math.ceil(G / 5) * 5 };
  };

  // ---------- la scorta di quello che dura (contata a consumo) ----------
  const dura = a => !!(a && (a.t === 'disp' || a.lunga));
  // tutti i pasti si preparano una volta sola e si tengono finche non cambia qualcosa: cosi la lista e immediata anche sul telefono
  let conto = null;
  const uso = (C, R) => {
    let n = 0, h = 0; for (const k in R) { n++; h = (h * 31 + (R[k].ts % 1000003) + k.length) % 2147483647; } const f = n + '|' + h + '|' + C.oggi; if (conto && conto.C === C && conto.R === R && conto.f === f) return conto;
    const u = {}, P = {}; (C.giorni || []).forEach(G => SLOT.forEach(s => { const p = pasto0(C, R, G.d, s), o = ordine(G.d, s); P[o] = p; if (p) p.ing.forEach(i => { (u[i.k] = u[i.k] || []).push([o, i.g + (i.gIo || 0)]); }); })); conto = { C: C, R: R, f: f, u: u, P: P }; return conto;
  };
  const pasto = (C, R, d, s) => { const P = uso(C, R).P, o = ordine(d, s); return o in P ? P[o] : pasto0(C, R, d, s); };
  const consumo = (C, R, k, daO, aO) => { let t = 0; (uso(C, R).u[k] || []).forEach(x => { if (x[0] >= daO && x[0] <= aO) t += x[1]; }); return t; };
  // quanto ce n'e in casa: l'ultima volta che l'hanno detto (o la prima spesa) + acquisti dopo - quello mangiato dopo. `senza` = spesa da non contare.
  const partenza = (C, R, k, adesso, senza) => {
    const b = val(R, 'sc|' + k), tsB = R['sc|' + k] ? R['sc|' + k].ts : 0;
    const comprati = conPrefisso(R, 'preso|').filter(x => x.id.split('|')[1] === k && x.v && x.v.g > 0 && x.ts > tsB).sort((x, y) => x.ts - y.ts);
    let da = null, g = 0;
    if (b && eData(b.d)) { da = ordine(b.d, b.s || 'colazione'); g = Number(b.g) || 0; }
    else if (comprati.length) { const S = spesaDi(C, R, comprati[0].id.split('|')[0]); da = S ? ordine(S.dal, S.slot_dal) : ordine(adesso.d, 'pranzo'); if (S && S.sid === senza) return null; }
    else return null; // non lo sappiamo: si guarda in casa
    comprati.forEach(x => { if (x.id.split('|')[0] !== senza) g += Number(x.v.g); });
    const primo = C.giorni && C.giorni[0] ? ordine(C.giorni[0].d, 'colazione') : da; // prima dei giorni che ho qui il consumo si stima con la media di quelli che vedo
    if (da < primo) { g -= consumo(C, R, k, primo, primo + (C.giorni.length * 4) - 1) / (C.giorni.length * 4) * (primo - da); da = primo; }
    return { da: da, g: Math.max(0, g) };
  };
  const oraOrd = adesso => ordine(adesso.d, 'colazione') + (adesso.h >= 22 ? 4 : adesso.h >= 17 ? 3 : adesso.h >= 15 ? 2 : adesso.h >= 12 ? 1 : 0);
  const scorta = (C, R, k, adesso) => {
    const b = partenza(C, R, k, adesso, null); if (!b) return null; const ora = Math.max(oraOrd(adesso), b.da);
    const resta = Math.max(0, Math.round(b.g - consumo(C, R, k, b.da, ora - 1)));
    let fino = null, r = resta; // il primo giorno in cui non basta piu
    for (const G of (C.giorni || [])) { const o0 = ordine(G.d, 'colazione'), x = consumo(C, R, k, Math.max(ora, o0), o0 + 3); if (x > r) { fino = G.d; break; } r -= x; }
    return { g: resta, finisce: fino };
  };

  // ---------- LA LISTA ----------
  const lista = (C, R, S, adesso) => {
    const T = {}; const P = pastiFra(C, R, S.dal, S.slot_dal, S.al);
    P.forEach(p => p.ing.forEach(i => { const v = T[i.k] = T[i.k] || { k: i.k, nome: i.nome, def: i.def, orig: i.orig || null, g: 0, gIo: 0, usi: [] }; v.g += i.g; v.gIo += i.gIo || 0; v.usi.push({ d: p.d, s: p.s, g: i.g + (i.gIo || 0) }); }));
    const voci = Object.keys(T).map(k => {
      const v = T[k], a = v.def, tot = v.g + v.gIo; const casa = val(R, 'casa|' + S.sid + '|' + k), pr = val(R, 'preso|' + S.sid + '|' + k); const orig = C.alimenti[v.orig || k] || a;
      const o = { k: k, nome: v.nome, rep: orig.r, g: tot, gDebby: v.gIo, usi: v.usi, sost: v.orig ? [] : (orig.sost || []).map(x => ({ id: x.id, n: x.n })), alt: orig.alt || '', sostituisce: v.orig ? orig.n : null, orig: v.orig, dura: dura(a) && !v.orig, casa: casa };
      let serve = tot;
      if (o.dura) {
        const q = partenza(C, R, k, adesso, S.sid), T0 = ordine(S.dal, S.slot_dal), T1 = ordine(S.al, 'cena');
        if (q) {
          const da = Math.max(q.da, T0), ho = Math.max(0, q.g - consumo(C, R, k, q.da, da - 1)), F = (scorta(C, R, k, adesso) || {}).finisce;
          o.ho = Math.round(ho); serve = consumo(C, R, k, da, T1) - ho; o.finisce = F;
          // finisce entro 4 giorni dalla fine di questa spesa: si compra adesso, senza che nessuno debba ricordarselo
          if (serve <= 0 && !pr && F && gg(S.al, F) <= 4) { serve = Math.max(1, Math.min(tot, a.pk || a.c || tot)); o.inEsaurimento = true; }
        } else o.boh = casa === null; // da guardare in casa
      }
      if (casa === 'si') serve = 0; else if (Number(casa) > 0) serve = tot - Number(casa);
      serve = Math.max(0, Math.round(serve)); const Q = serve > 0 ? quanto(a, serve) : null;
      o.serve = serve; o.compra = Q ? Q.testo : ''; o.gCompra = Q ? Q.g : 0; o.inCasa = serve <= 0;
      o.preso = !!pr; o.gPreso = pr && pr.g ? Number(pr.g) : 0; o.chiPreso = pr && R['preso|' + S.sid + '|' + k].chi;
      // la porzione e cresciuta dopo che l'avevano gia messo nel carrello
      if (o.preso && o.gPreso && o.gCompra > o.gPreso + 1 && !o.dura) { o.preso = false; o.ancora = true; o.compra = 'ancora ' + minus(quanto(a, serve - o.gPreso / 1).testo); }
      return o;
    });
    const agg = conPrefisso(R, 'agg|').filter(x => x.v && x.v.t && !x.v.via).map(x => { const pr = conPrefisso(R, 'preso|').find(y => y.id.split('|')[1] === 'agg:' + x.id && y.v); return { x: x, pr: pr }; }).filter(o => !o.pr || o.pr.id.split('|')[0] === S.sid)
      .map(o => ({ k: 'agg:' + o.x.id, id: o.x.id, nome: o.x.v.t, rep: o.x.v.r || 'Altro', per: o.x.v.per || '', agg: true, compra: o.x.v.q || '', g: 0, serve: 1, usi: [], sost: [], preso: !!o.pr, chiPreso: o.pr && o.pr.chi, chi: o.x.chi }));
    const tutto = voci.concat(agg);
    const gruppi = REPARTI.map(r => ({ rep: r, voci: tutto.filter(v => v.rep === r && !v.inCasa) })).filter(x => x.voci.length);
    const comprare = tutto.filter(v => !v.inCasa);
    return { S: S, voci: tutto, gruppi: gruppi, inCasa: tutto.filter(v => v.inCasa), totale: comprare.length, presi: comprare.filter(v => v.preso).length, freezer: freezer(C, R, S), pasti: P, spezie: [...new Set([].concat(...P.map(p => p.spezie || [])))] };
  };
  // carne cruda: il pollo in frigo fino a 2 giorni dopo la spesa, il macinato fino al giorno dopo; il resto in freezer, un sacchetto per pasto
  const CARNE = { pollo: 2, trita5: 1 };
  const freezer = (C, R, S) => { const F = [], I = []; pastiFra(C, R, S.dal, S.slot_dal, S.al).forEach(p => p.ing.forEach(i => { const k = i.orig || i.k; if (!(k in CARNE)) return; const n = gg(S.giorno, p.d), x = { d: p.d, s: p.s, k: i.k, base: k, nome: i.nome, g: i.g + (i.gIo || 0), id: p.d + '|' + p.s + '|' + k }; (n > CARNE[k] ? F : I).push(x); })); return { freezer: F, frigo: I }; };
  // stasera dal freezer al frigo: quello che serve domani, preso dalla spesa che copre domani
  const daSpostare = (C, R, oggi) => { const d = piuG(oggi, 1); const L = []; tutte(C, R, C.oggi).filter(S => S.dal <= d && S.al >= d && S.giorno <= oggi).forEach(S => freezer(C, R, S).freezer.filter(x => x.d === d).forEach(x => { const p = pasto(C, R, x.d, x.s); if (p && !p.fatto) L.push(Object.assign({ fatto: val(R, 'gelo|' + x.id) === true }, x)); })); return L; };
  // pasti che vengono prima della spesa: si fanno con quello che c'e
  const primaDellaSpesa = (C, R, S, oggi) => { const da = S.base > oggi ? S.base : oggi; if (ordine(S.dal, S.slot_dal) <= ordine(da, 'colazione')) return []; const L = []; for (let d = da; d <= S.dal; d = piuG(d, 1)) SLOT.forEach(s => { if (ordine(d, s) < ordine(S.dal, S.slot_dal)) { const p = pasto(C, R, d, s); if (p && p.stato !== 'fuori' && p.stato !== 'libero') L.push(p); } }); return L; };
  const scoperto = (C, R, d, s, oggi) => { const S = spesaAttiva(C, R, oggi); return ordine(d, s) >= ordine(S.base, 'colazione') && ordine(d, s) < ordine(S.dal, S.slot_dal); };

  // ---------- cosa cambia fra due liste, in una riga ----------
  const differenza = (A, B) => {
    const m = L => { const o = {}; L.voci.filter(v => !v.agg).forEach(v => { o[v.k] = v; }); return o; }, a = m(A), b = m(B); const via = [], piu = [], meno = [];
    Object.keys(Object.assign({}, a, b)).forEach(k => { const x = a[k] ? a[k].serve : 0, y = b[k] ? b[k].serve : 0, n = minus((b[k] || a[k]).nome); if (x === y) return; if (!y) via.push(n.replace(/ \(.*\)/, '')); else if ((b[k].compra || '') !== ((a[k] || {}).compra || '')) (y > x ? piu : meno).push(n.replace(/ \(.*\)/, '').replace('petto di ', '').replace(' di manzo magro', '').replace(' a fette', '') + ' (' + b[k].compra + ')'); });
    const tre = L => L.length > 3 ? L.slice(0, 3).join(', ') + (L.length === 4 ? ' e un\'altra cosa' : ' e altre ' + (L.length - 3) + ' cose') : elenco(L); const f = [];
    if (piu.length) f.push('ne serve di più di ' + tre(piu)); if (meno.length) f.push('ne basta meno di ' + tre(meno)); if (via.length) f.push('non ' + (via.length > 1 ? 'servono' : 'serve') + ' più ' + tre(via));
    return f.length ? maiu(f.join('; ')) + '.' : 'La lista resta uguale.';
  };

  // ---------- le aggiunte loro: «detersivo, caffè per Debby, 2 latte» ----------
  const DOVE = { 'Frutta e verdura': 'mela mele pera pere banana banane limone limoni insalata lattuga rucola pomodor carot patat zucchin melanzan peperon finocchi basilico prezzemolo avocado kiwi aranc mandarin clementin uva fragol ananas frutta verdura funghi', 'Pane e cereali': 'pane panini cracker grissini biscott fette cereali pasta riso farina gallette brioche cornetti piadin wrap torta merendin', 'Carne e pesce': 'pollo carne manzo macinato bistecc salsicc wurstel prosciutto bresaola salame tonno salmone pesce tacchino', 'Latticini e uova': 'latte yogurt uova uovo mozzarell formaggi parmigiano grana burro panna ricotta philadelphia stracchino skyr', 'Dispensa': 'caffe the te tisan zucchero sale olio aceto miele marmellat nutella cioccolat passata pelati legumi ceci fagioli lenticchie spezie dado maionese ketchup senape proteine integrator snack patatine taralli', 'Surgelati': 'surgelat gelato ghiaccio pizza', 'Bevande': 'acqua coca cola zero vino birra succo aranciata bibit energy sprite', 'Casa e pulizia': 'detersiv ammorbident candeggin sgrassator spugn carta scottex tovagliol sacchett sacchi pellicola alluminio stagnola lavastoviglie sapone piatti pavimenti lampadin pile batterie accendin', 'Cura della persona': 'shampoo balsamo bagnoschium deodorant dentifric spazzolin assorbent cotone rasoi crema profumo salviett struccant fazzolett' };
  const semplice = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const reparto = t => { const w = ' ' + semplice(t); let m = ['Altro', 0]; Object.keys(DOVE).forEach(r => DOVE[r].split(' ').forEach(p => { const i = w.indexOf(' ' + p); if (i >= 0 && (p.length > 3 || w.slice(i + 1).split(' ')[0] === p) && p.length > m[1]) m = [r, p.length]; })); if (/ (carta|sacchett|sapone|crema)/.test(w) && m[0] === 'Altro') m[0] = 'Casa e pulizia'; if (/ carta igienica/.test(w)) return 'Casa e pulizia'; return m[0]; };
  const COPPIE = /(sale e pepe|pane e pomodoro|acqua e sapone|riso e latte|latte e cacao|caff[eè] e latte|shampoo e balsamo|pesto e|prosciutto e melone)/i;
  const capisciAggiunte = testo => {
    let t = String(testo || '').replace(/\r/g, '').replace(/^\s*(per favore|allora|ci serv\w+|serv\w+|manca\w*|compra\w*|prend\w+|aggiung\w+)[\s:,]+/i, '').trim(); if (!t) return [];
    let pezzi = t.split(/[,;\n]+|\s+poi\s+|\s+e anche\s+/i); pezzi = [].concat(...pezzi.map(p => COPPIE.test(p) ? [p] : p.split(/\s+ed?\s+/i)));
    let perTutti = ''; const out = [];
    pezzi.map(p => p.trim()).filter(Boolean).forEach(p => {
      let per = ''; p = p.replace(/\s+(?:per|x)\s+(debby|deborah|lei|me|giorgio|lui)\s*$/i, (m, w) => { per = /deb|lei/i.test(w) ? 'debby' : /giorgio|lui/i.test(w) ? 'giorgio' : 'io'; return ''; });
      p = p.replace(/^(?:anche|pure|e|poi|il|lo|la|i|gli|le|l'|un po' di|del|dello|della|dei|degli|delle|dell')\s+/i, '').replace(/^(?:l'|dell'|un')/i, '').trim(); let q = '';
      const N = { un: 1, una: 1, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6 };
      let m = /^(\d+(?:[.,]\d+)?|due|tre|quattro|cinque|sei)\s*(kg|g|gr|litri|litro|l|ml|pacchi|pacco|confezioni|confezione|bottiglie|bottiglia|buste|busta|scatole|scatola|x)?\s+(?:di\s+)?(.+)$/i.exec(p); if (m) { q = (N[m[1].toLowerCase()] || m[1]) + (m[2] && m[2] !== 'x' ? ' ' + m[2].toLowerCase() : ''); p = m[3]; }
      else { m = /^(un[ao']?)\s+(pacco|confezione|bottiglia|busta|scatola|litro|chilo)\s+(?:di\s+)?(.+)$/i.exec(p); if (m) { q = '1 ' + m[2].toLowerCase(); p = m[3]; } else { m = /^(.+?)\s*[x×]\s*(\d+)$/i.exec(p); if (m) { p = m[1]; q = m[2]; } } }
      p = p.replace(/^(?:un[ao]?|un')\s+/i, '').replace(/[.!?]+$/, '').trim(); if (p.length < 2) return;
      out.push({ t: maiu(p.slice(0, 60)), q: q, per: per, r: reparto(p) });
    });
    return out.slice(0, 20);
  };
  // quelle comprate almeno due volte diventano tasti pronti
  const abituali = (R, S) => { const m = {}; conPrefisso(R, 'agg|').forEach(x => { if (!x.v || !x.v.t) return; const k = semplice(x.v.t); m[k] = m[k] || { n: 0, v: x.v, aperta: false }; m[k].n++; if (x.ts >= (m[k].ts || 0)) { m[k].ts = x.ts; m[k].v = x.v; } const pr = conPrefisso(R, 'preso|').some(y => y.id.split('|')[1] === 'agg:' + x.id && y.v); if (!pr && !x.v.via) m[k].aperta = true; }); return Object.keys(m).filter(k => m[k].n >= 2 && !m[k].aperta).sort((a, b) => m[b].n - m[a].n).slice(0, 10).map(k => ({ t: m[k].v.t, q: m[k].v.q || '', per: m[k].v.per || '', r: m[k].v.r || 'Altro' })); };

  // grammi totali del sostituto, prima di sceglierlo
  const gSost = (C, R, S, k, D) => { let t = 0; pastiFra(C, R, S.dal, S.slot_dal, S.al).forEach(p => p.ing.forEach(i => { if ((i.orig || i.k) === k && !i.orig) t += (i.g + (i.gIo || 0)) * D.f + (D.a || 0); else if (i.orig === k) { const x = defSost(C, k, i.k.split('>')[1]); t += (x ? (i.g - (x.a || 0)) / x.f : i.g) * D.f + (D.a || 0); } })); return r5(t); };
  // i giorni di palestra di una settimana, letti dai giorni che ho sul telefono (solo Giorgio li riceve)
  const SETT_BASE = (C, lun, giorni) => { const n = (C.sett || {})[lun]; return n ? n.slice() : giorni.filter(g => g.tipo === 'palestra').map(g => wd(g.d)); };

  // minuti scritti in una riga della ricetta: diventano timer
  const timer = riga => { const L = [], re = /(\d+)(?:-(\d+))?\s*minut[oi]/gi; let m; while ((m = re.exec(riga))) { const v = Number(m[2] || m[1]); if (v > 0 && v <= 120 && L.indexOf(v) < 0) L.push(v); } const a = /(?:altri|per)\s+(\d+)\.?$/i.exec(String(riga).trim()); if (a && !L.length) L.push(Number(a[1])); return L; };
  const inizio = p => { if (!p || !p.ora) return null; const [h, m] = p.ora.split(':').map(Number), t = h * 60 + m - (p.minuti || 0); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  const conti = (C, p) => { const t = [0, 0, 0, 0, 0]; let ok = true; p.ing.forEach(i => { let v = null; if (i.orig) { const D = defSost(C, i.orig, i.k.split('>')[1]); v = D && D.v; if (!v) v = C.alimenti[i.orig].v; } else v = C.alimenti[i.k] && C.alimenti[i.k].v; if (!v) { ok = false; return; } for (let j = 0; j < 5; j++) t[j] += i.g * v[j] / 100; }); return ok ? { kcal: Math.round(t[0]), proteine: Math.round(t[1] * 10) / 10, carbo: Math.round(t[2]), grassi: Math.round(t[3]) } : null; };

  return { versione: '2', vitaPrima, pianoIl, FISSI, GG, MESI, SLOT, REPARTI, piuG, wd, gg, eData, minus, maiu, elenco, giornoLungo, quandoG, ordine, metti, unisci, val, conPrefisso, giornoDi, pasto, porzione, tutte, spesaAttiva, spesaDi, spesaChe, pastiFra, quanto, scorta, dura, consumo, lista, freezer, daSpostare, primaDellaSpesa, scoperto, differenza, capisciAggiunte, abituali, reparto, timer, inizio, conti, gSost, SETT_BASE, domenicaDopo, ORA_MOM, testoG };
})();
if (typeof window !== 'undefined') window.CASA = CASA;
// ===== FINE CASA =====
