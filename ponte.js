/* Coach, settimana ponte 27/12 - 3/1. Tutto nel telefono: nessuna chiamata a n8n.
   Dati salvati (per persona c = g | d), da importare nell'app completa:
   p1_<c>_gg  {t, d:{'AAAA-MM-GG':{peso,vita,k:{voce:1}}}}
   p1_<c>_s_<AAAAMMGG> {t, i:inizio, f:fine, n:nota, e:{indice:{s:[[peso,rip]], a:avanzavano, u:peso di solito, p:prossimo peso, x:saltato, c:cambiato con, n:nota, d:dolore}}}
   p1_<c>_sp {t, k:{chiave:1}} */
(function(){
'use strict';
const S=window.SETT, tg=window.Telegram&&window.Telegram.WebApp;
const $=s=>document.querySelector(s), view=$('#view');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GG=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'], MM=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const D=s=>{const[a,m,g]=s.split('-').map(Number);return new Date(a,m-1,g,12)};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const lungo=s=>{const d=D(s);return GG[d.getDay()]+' '+d.getDate()+' '+MM[d.getMonth()]};
const corto=s=>{const d=D(s);return GG[d.getDay()].slice(0,3)+' '+d.getDate()};
const oggi=()=>iso(new Date(Date.now()-4*3600e3)); // fino alle 4 di notte vale ancora il giorno prima
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0?n:null};
const it=n=>n==null?'':String(Math.round(n*100)/100).replace('.',',');

/* ---------- memoria: telefono, più la copia nel Telegram di chi lo usa ---------- */
const mem={};
function lg(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
const cs=(()=>{try{return tg&&tg.initData&&tg.isVersionAtLeast&&tg.isVersionAtLeast('6.9')?tg.CloudStorage:null}catch(e){return null}})();
const att={};
function salva(k,o){o.t=Date.now();mem[k]=o;const v=JSON.stringify(o);try{localStorage.setItem(k,v)}catch(e){}
  if(cs&&v.length<4000){clearTimeout(att[k]);att[k]=setTimeout(()=>{delete att[k];try{cs.setItem(k,v,()=>{})}catch(e){}},700)}}
function vuota(){if(cs)for(const k in att){clearTimeout(att[k]);delete att[k];try{cs.setItem(k,JSON.stringify(mem[k]),()=>{})}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)vuota();else{tick();if(chi&&giorno!==oggi()){giorno=oggi();sel.g=giorno;disegna()}}});
const leggi=(k,b)=>mem[k]||(mem[k]=lg(k)||b);
function recupera(cb){if(!cs)return;const ks=[];for(const c of['g','d']){ks.push('p1_'+c+'_gg','p1_'+c+'_sp');S.sedute[c].forEach(s=>ks.push(ksed(c,s.data)))}
  try{cs.getItems(ks,(e,r)=>{if(e||!r)return;let n=0;for(const k of ks){if(!r[k])continue;try{const o=JSON.parse(r[k]);const l=mem[k]||lg(k);if(!l||!l.t||o.t>l.t){mem[k]=o;localStorage.setItem(k,r[k]);n++}}catch(x){}}if(n)cb()})}catch(e){}}
const ksed=(c,d)=>'p1_'+c+'_s_'+d.replace(/-/g,'');

/* ---------- stato ---------- */
let chi=null;try{chi=localStorage.getItem('p1_chi')}catch(e){} if(chi!=='g'&&chi!=='d')chi=null;
let giorno=oggi(), tab=null;
const sel={g:giorno,s:null,ap:null,mod:null};
let tim=lg('p1_tim');
const TAB={g:[['oggi','Oggi'],['pal','Palestra'],['cuc','Cucina'],['spe','Spesa']],d:[['cuc','Cucina'],['spe','Spesa'],['pal','Palestra']]};
const sed=d=>S.sedute[chi].find(s=>s.data===d);
const ss=d=>leggi(ksed(chi,d),{e:{}});
const gg=()=>leggi('p1_'+chi+'_gg',{d:{}});
const vibra=(t)=>{try{if(t==='ok')tg.HapticFeedback.notificationOccurred('success');else tg.HapticFeedback.impactOccurred(t||'light')}catch(e){}};
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.className='on';clearTimeout(tt);tt=setTimeout(()=>e.className='',2600)}

/* ---------- viste ---------- */
function disegna(anim){
  document.body.className=chi==='d'?'d':'';
  if(!chi){$('#tabs').innerHTML='';view.innerHTML=`<p class="dt">Coach</p><h1>Chi sei?</h1><p class="t2" style="margin-top:8px">Lo chiedo una volta sola, poi me lo ricordo su questo telefono.</p><button class="btn p" style="margin-top:28px" data-a="chi" data-v="g">Mi alleno 5 giorni</button><p class="t3" style="margin:8px 4px 20px">Giornata, allenamenti, cucina e spesa.</p><button class="btn" data-a="chi" data-v="d">Cucino e mi alleno 3 giorni</button><p class="t3" style="margin:8px 4px">Cosa cucinare, spesa e i tuoi allenamenti.</p>`;return}
  if(!TAB[chi].some(t=>t[0]===tab))tab=TAB[chi][0][0];
  $('#tabs').innerHTML='<div>'+TAB[chi].map(t=>`<button data-a="tab" data-v="${t[0]}"${t[0]===tab?' aria-current="page"':''}>${t[1]}</button>`).join('')+'</div>';
  view.className=anim?'in':'';
  view.innerHTML=({oggi:vOggi,pal:vPal,cuc:vCuc,spe:vSpe})[tab]();
}
const ck=(on,a,v,b,sub,q)=>`<button class="ck${on?' on':''}" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}"><span class="bx">✓</span><span class="g"><b>${b}</b>${sub?`<span class="t3">${sub}</span>`:''}</span>${q?`<span class="q">${q}</span>`:''}</button>`;
const nset=e=>e.s, fatte=(d,i)=>((ss(d).e[i]||{}).s||[]).length;
const chiuso=(d,e,i)=>{const x=ss(d).e[i]||{};return x.x||(x.s||[]).length>=nset(e)};
const obi=e=>e.s+' × '+(e.a===e.b?e.a:e.a+'-'+e.b)+(e.u?' '+e.u:'')+(e.l?' per lato':'');

function vOggi(){
  const s=sed(giorno), o=gg().d[giorno]||{}, k=o.k||{}, c=S.cucina.find(x=>x.data===giorno), P=n=>c&&c.pasti.find(p=>p.slot===n);
  const col=P('colazione')||S.cucina[0].pasti[0], pr=P('pranzo'), ce=P('cena');
  let h=`<p class="dt">${lungo(giorno)}</p><h1>${s?(ss(giorno).f?'Oggi hai fatto il tuo.':(giorno==='2026-12-27'?'Oggi si riparte.':'Oggi ci si allena.')):'Oggi si recupera.'}</h1>`;
  if(s){const st=ss(giorno), n=s.es.reduce((a,e)=>a+e.s,0), f=s.es.reduce((a,e,i)=>a+Math.min(e.s,fatte(giorno,i)),0);
    h+=`<div class="card hero" style="margin-top:18px"><p class="t3">Allenamento di oggi</p><h2>${esc(s.nome)}</h2><p class="t2">${s.es.length} esercizi, ${n} serie${f&&!st.f?`. Ne hai fatte ${f}`:''}</p><button class="btn" data-a="vaised" data-v="${giorno}">${st.f?'Rivedi la seduta':f||st.i?'Riprendi':'Apri l\'allenamento'}</button></div>`;
  }else{const p=S.sedute.g.find(x=>x.data>giorno);h+=`<div class="card"><h3>Niente pesi oggi</h3><p class="t2" style="margin-top:4px">I muscoli crescono adesso. Tapis, pasti e a letto presto.${p?` Prossimo: ${esc(p.nome.toLowerCase())}, ${GG[D(p.data).getDay()].toLowerCase()}.`:''}</p></div>`}
  h+=`<p class="sec">Appena sveglio</p><div class="row"><label class="g"><span class="lab">Peso</span><span class="fld"><input inputmode="decimal" data-i="peso" value="${esc(it(o.peso))}" placeholder="0,0"><span class="t3">kg</span></span></label><label class="g"><span class="lab">Vita all'ombelico</span><span class="fld"><input inputmode="decimal" data-i="vita" value="${esc(it(o.vita))}" placeholder="0"><span class="t3">cm</span></span></label></div><p class="t3" style="margin:8px 4px 0">Il peso ogni mattina, la vita una volta a settimana.</p>`;
  const nm=giorno==='2026-12-27';
  h+=`<p class="sec">La tua giornata</p><div class="card lst" style="margin-top:0">`+
    ck(k.col,'k','col','Colazione',esc(col.t)+', ore 11')+
    ck(k.int,'k','int','Creatina e omega 3','3-5 g di creatina, a colazione')+
    ck(k.tap,'k','tap','Tapis 15 minuti','Passo svelto, quando vuoi. Giornata storta? Bastano 10')+
    ck(k.pra,'k','pra','Pranzo',pr?esc(pr.t)+', ore 14':'Carne, pollo o uova con verdura')+
    ck(k.sha,'k','sha','Shaker','50 g di proteine in acqua, ore 16:30')+
    (s?ck(ss(giorno).f||k.pal,'k','pal','Palestra',esc(s.nome)):'')+
    ck(k.cen,'k','cen','Cena',ce?(ce.libero?'Pasto libero: goditela, domani si riparte normale':esc(ce.t)+', ore 21'):'Carne, pesce o uova con verdura e un po\' di pane')+`</div>`;
  if(nm)h+=`<p class="t3" style="margin:10px 4px 0">Il menù preciso parte da lunedì, dopo la spesa. Oggi usa quello che c'è in casa.</p>`;
  h+=`<p class="sec">La tua colazione</p><div class="card" style="margin-top:0"><h3>${esc(col.t)}</h3>${ing(col.ing)}<ol class="ps">${col.passi.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></div>`;
  return h+`<button class="btn" style="margin-top:24px" data-a="copiatutto">Copia tutto per il coach</button><p class="t3" style="margin:8px 4px">Peso, vita e sedute in un messaggio solo, da incollare a Claude.</p>`+cambia();
}
const cambia=()=>`<button class="btn l" style="margin-top:8px" data-a="cambia">Cambia persona</button>`;
const ing=l=>`<ul class="ing">${l.map(x=>{const m=x.match(/^(.*?) ([\d.,]+ (?:g|ml|cl))$/);const q=!m&&x.match(/^(.*?) \((.+)\)$/);return m?`<li><span>${esc(m[1])}</span><b>${esc(m[2])}</b></li>`:q&&/^\d+ (g|ml)$/.test(q[2])?`<li><span>${esc(q[1])}</span><b>${esc(q[2])}</b></li>`:`<li><span>${esc(x)}</span></li>`}).join('')}</ul>`;

function vPal(){
  const L=S.sedute[chi];
  if(!sel.s||!sed(sel.s)){const p=L.find(s=>s.data>=giorno&&!ss(s.data).f)||L[L.length-1];sel.s=(sed(giorno)?giorno:p.data);sel.ap=null}
  const s=sed(sel.s), st=ss(sel.s), d=sel.s;
  let h=`<p class="dt">${lungo(d)}</p><h1>${esc(s.nome)}</h1><div class="chips sc">${L.map(x=>`<button class="chip${x.data===d?' on':''}" data-a="sed" data-v="${x.data}">${ss(x.data).f?'✓ ':''}${x.data===giorno?'Oggi':corto(x.data)}</button>`).join('')}</div>`;
  if(st.f)return h+fine(s,st,d);
  const n=s.es.reduce((a,e)=>a+e.s,0), f=s.es.reduce((a,e,i)=>a+((st.e[i]||{}).x?e.s:Math.min(e.s,fatte(d,i))),0);
  if(!st.i){
    h+=`<div class="card"><h3>Prima settimana: si riparte più leggeri</h3><p class="t2" style="margin-top:6px">Usa il 20% in meno di quello che usavi${chi==='d'?', se sei stata ferma':''}. Alla fine di ogni serie devono avanzarti 3 ripetizioni. Dal 4 gennaio si torna a spingere.</p></div>`;
    h+=`<div class="card"><h3>Riscaldamento, 10 minuti</h3><ol class="ps">${s.risc.map(r=>`<li>${esc(r)}</li>`).join('')}</ol></div><button class="btn p" style="margin-top:14px" data-a="inizia">Inizia</button><p class="sec">Cosa si fa</p>`;
    return h+s.es.map((e,i)=>riga(e,i,d)).join('');
  }
  if(sel.ap==null){const i=s.es.findIndex((e,i)=>!chiuso(d,e,i));sel.ap=i<0?-1:i}
  h+=`<div class="bar"><i style="width:${Math.round(f/n*100)}%"></i></div><p class="t3" style="margin:6px 2px 4px">${f} serie su ${n}</p>`;
  h+=s.es.map((e,i)=>i===sel.ap?aperto(e,i,d):riga(e,i,d)).join('');
  const tutto=s.es.every((e,i)=>chiuso(d,e,i));
  h+=`<p class="sec">Note della seduta</p><textarea data-i="nota" maxlength="300" placeholder="Come è andata, cosa non ti è piaciuto">${esc(st.n)}</textarea><button class="btn ${tutto?'p':''}" style="margin-top:14px" data-a="chiudi">${tutto?'Chiudi la seduta':'Finisci qui la seduta'}</button>`;
  return h;
}
function riga(e,i,d){const x=ss(d).e[i]||{}, c=chiuso(d,e,i), f=(x.s||[]).length;
  return `<button class="ex${x.x?' no':c?' ok':''}" data-a="apri" data-v="${i}"><span class="n">${c&&!x.x?'✓':i+1}</span><span class="g" style="flex:1;min-width:0"><b style="font-weight:650">${esc(x.c||e.n)}</b><br><span class="t3">${x.x?'Saltato':f?x.s.map(z=>serie(z,e)).join(', '):obi(e)+', riposo '+tempo(e.rec)}</span></span></button>`}
const tempo=s=>s<60?s+' secondi':Math.floor(s/60)+(s%60?':'+String(s%60).padStart(2,'0'):'')+(s%60?' min':s===60?' minuto':' minuti');
const libero=e=>e.at==='corpo_libero';
const serie=(z,e)=>(z[0]==null?'':it(z[0])+' kg × ')+z[1]+(z[0]==null?' ripetizioni':'');
const passo=(e,p)=>/manubri/.test(e.at)?(p!=null&&p<10?1:2):p!=null&&p<20&&e.at!=='bilanciere'?1.25:2.5;
const tondo=(e,p)=>{const s=/manubri/.test(e.at)?(p<10?1:2):p<20&&e.at!=='bilanciere'?1.25:2.5;return Math.max(0,Math.round(p/s)*s)};
const uni=e=>/manubri_x2/.test(e.at)?'kg per manubrio':/manubri/.test(e.at)?'kg del manubrio':e.at==='bilanciere'?'kg in tutto, bilanciere compreso':'kg o numero sul selettore';
/* la seconda volta che capita lo stesso esercizio parte dal peso dell'ultima */
const primaVolta=(e,d)=>{let p=null;S.sedute[chi].filter(x=>x.data<d).forEach(x=>x.es.forEach((q,j)=>{const y=ss(x.data).e[j];if(q.n===e.n&&y&&!y.c&&(y.s||[]).length){const z=y.s[y.s.length-1][0];if(z!=null)p=z}}));return p};
function bozza(e,i,d){const x=ss(d).e[i]||{};
  if(sel.b&&sel.b.d===d&&sel.b.i===i&&sel.b.m===sel.mod)return sel.b;
  const f=x.s||[], u=sel.mod!=null?f[sel.mod]:f[f.length-1];
  let p=sel.mod!=null?u[0]:x.p!=null?x.p:u?u[0]:primaVolta(e,d);
  return sel.b={d,i,m:sel.mod,p:libero(e)?null:p,r:sel.mod!=null?u[1]:e.a}}
function aperto(e,i,d){
  const x=ss(d).e[i]||{}, f=x.s||[], c=chiuso(d,e,i), b=bozza(e,i,d), mod=sel.mod!=null;
  let h=`<div class="card open" id="ap"><p class="t3">Esercizio ${i+1} di ${sed(d).es.length}</p><h2 style="margin-top:2px">${esc(x.c||e.n)}</h2><p class="t2" style="margin-top:4px">${obi(e)}, riposo ${tempo(e.rec)}</p><ul class="cue">${e.cue.split(' · ').map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`;
  if(x.d)h+=`<div class="avv">Dolore segnato. Accorcia il movimento e scendi di peso; se lo senti ancora, salta l'esercizio.</div>`;
  if(f.length)h+=`<div class="fatte">${f.map((z,j)=>`<button class="fatta" data-a="mod" data-v="${j}">${j+1}ª  ${serie(z,e)}</button>`).join('')}</div>`;
  if(f.length&&!mod&&!libero(e)){h+=`<p class="lab" style="margin:16px 2px 8px">Quante ripetizioni ti avanzavano nella prima serie?</p><div class="chips">${['0-1','2','3','4','5+'].map(v=>`<button class="chip${x.a===v?' on':''}" data-a="rir" data-v="${v}" style="flex:1;padding:0">${v}</button>`).join('')}</div>`;
    if(x.a&&!c)h+=`<div class="avv ${/^[234]$/.test(x.a)?'okb':''}">${({'0-1':'Troppo pesante per questa settimana: ho abbassato la prossima serie.','2':'Ci siamo, resta così.','3':'Peso giusto, resta così.','4':'Va bene, resta così.','5+':'Troppo leggero: ho alzato la prossima serie.'})[x.a]}</div>`}
  if(!c||mod){
    h+=`<div class="set"><h3>${mod?`Correggi la ${sel.mod+1}ª serie`:x.x?'Esercizio saltato':`Serie ${f.length+1} di ${e.s}`}</h3>`;
    if(x.x&&!mod)h+=`<button class="btn" data-a="salta">Rimettilo</button>`;
    else{
      if(!libero(e)&&!f.length)h+=`<label style="display:block;margin-top:12px"><span class="lab">Di solito quanto usavi? Ti calcolo il peso di oggi</span><span class="fld" style="background:var(--s3)"><input inputmode="decimal" data-i="usuale" value="${esc(it(x.u))}" placeholder="non lo so"><span class="t3">kg</span></span></label>`;
      if(!libero(e))h+=`<div class="st"><button data-a="p-" aria-label="Meno peso">−</button><div class="v"><input inputmode="decimal" data-i="bp" value="${esc(it(b.p))}" placeholder="–" aria-label="Peso"><div class="u">${uni(e)}</div></div><button data-a="p+" aria-label="Più peso">+</button></div>`;
      h+=`<div class="st"><button data-a="r-" aria-label="Meno ripetizioni">−</button><div class="v"><input inputmode="numeric" data-i="br" value="${b.r}" aria-label="Ripetizioni"><div class="u">${e.u||'ripetizioni'}${e.l?' per lato':''}</div></div><button data-a="r+" aria-label="Più ripetizioni">+</button></div>`;
      h+=`<button class="btn p" data-a="fatta">${mod?'Salva la correzione':'Serie fatta'}</button>${mod?'<button class="btn l" style="margin-top:4px" data-a="togli">Cancella questa serie</button>':''}`}
    h+=`</div>`}
  else h+=`<button class="btn p" style="margin-top:16px" data-a="pross">${sed(d).es.some((q,j)=>!chiuso(d,q,j))?'Prossimo esercizio':'Vai alla fine'}</button>`;
  h+=`<details><summary>L'errore da evitare</summary><p class="t2">${esc(e.err)}</p><p class="t2" style="margin:8px 0 12px;color:var(--tx)">${esc(e.cor)}</p>${e.note?`<p class="t3" style="margin-bottom:12px">${esc(e.note)}</p>`:''}</details>`;
  h+=`<details${x.c||x.n?' open':''} style="margin-top:0"><summary>Occupata, dolore, note</summary>${e.alt?`<p class="t2">${esc(e.alt)}</p>`:''}<label style="display:block;margin-top:12px"><span class="lab">Ho fatto un altro esercizio</span><span class="fld"><input data-i="cambio" maxlength="60" value="${esc(x.c)}" placeholder="Scrivi quale" style="font-size:16px;font-weight:500"></span></label><label style="display:block;margin-top:12px"><span class="lab">Nota</span><span class="fld"><input data-i="en" maxlength="140" value="${esc(x.n)}" placeholder="Sedile 4, presa stretta…" style="font-size:16px;font-weight:500"></span></label><div class="row" style="margin-top:12px"><button class="btn" data-a="dolore">${x.d?'Togli dolore':'Mi fa male'}</button><button class="btn" data-a="salta">${x.x?'Rimettilo':'Salta'}</button></div></details>`;
  return h+`</div>`}
function fine(s,st,d){
  const n=s.es.reduce((a,e,i)=>a+fatte(d,i),0), min=Math.max(1,Math.round((st.f-st.i)/6e4)), ok=min<300;
  return `<div class="card hero" style="margin-top:18px"><p class="t3">Seduta chiusa</p><p class="big" style="margin:8px 0">${n} serie</p><p class="t2">${ok?`in ${min} minuti. `:''}${chi==='d'?'Brava.':'Fatta.'} Adesso mangia e recupera.</p><button class="btn" data-a="copia">Copia la seduta per il coach</button></div>`+
  s.es.map((e,i)=>riga(e,i,d).replace('data-a="apri"','data-a="nulla"')).join('')+
  `<div class="card"><h3>Se ti senti ${chi==='d'?'rigida':'rigido'}</h3><p class="t2" style="margin-top:4px">Due volte per 30 secondi ognuno:</p><ol class="ps">${s.defa.map(r=>`<li>${esc(r)}</li>`).join('')}</ol></div><button class="btn l" style="margin-top:8px" data-a="riapri">Riapri la seduta</button>`}

function vCuc(){
  let i=S.cucina.findIndex(c=>c.data===sel.g);if(i<0)i=giorno<S.cucina[0].data?0:S.cucina.length-1;const c=S.cucina[i];
  let h=`<p class="dt">${lungo(c.data)}</p><h1>Cosa si cucina</h1><div class="chips sc">${S.cucina.map(x=>`<button class="chip${x===c?' on':''}" data-a="cuc" data-v="${x.data}">${x.data===giorno?'Oggi':corto(x.data)}</button>`).join('')}</div>`;
  if(giorno<S.cucina[0].data)h+=`<div class="avv">Il menù parte da lunedì 28, dopo la spesa. Oggi si usa quello che c'è in casa.</div>`;
  for(const n of['pranzo','cena']){const p=c.pasti.find(x=>x.slot===n);if(!p)continue;
    h+=`<div class="card"><p class="t3">${n==='pranzo'?'Pranzo alle 14':'Cena alle 21'}${p.min&&!p.libero?', '+p.min+' minuti':''}</p><h2 style="margin-top:2px">${p.libero?'Pasto libero':esc(p.t)}</h2>`;
    h+=p.libero?`<p class="t2" style="margin-top:6px">Stasera non si cucina e non si pesa niente.</p></div>`:ing(p.ing)+(p.sap?`<p class="t3" style="margin:10px 2px 0">Per dare sapore: ${esc(p.sap)}</p>`:'')+`<ol class="ps">${p.passi.map(q=>`<li>${esc(q)}</li>`).join('')}</ol></div>`}
  if(c.domani)h+=`<div class="card"><h3>Stasera, per domani</h3><p class="t2" style="margin-top:4px">${esc(c.domani)}</p></div>`;
  return h+`<p class="t3" style="margin:14px 4px 0">I grammi sono a crudo e per una persona sola. Se mangiate in due, aggiungi la tua parte. Niente aglio e niente cipolla.</p>`+(chi==='d'?cambia():'')}

function vSpe(){
  const k=leggi('p1_'+chi+'_sp',{k:{}}).k, V=S.spesa.flatMap(g=>g.v), da=V.filter(v=>!v.d), f=da.filter(v=>k[v.k]).length;
  let h=`<p class="dt">Da lunedì 28 a domenica 3</p><h1>La spesa</h1><div class="bar"><i style="width:${f/da.length*100}%"></i></div><p class="t3" style="margin:6px 2px 0">${f===da.length?'Preso tutto.':f+' su '+da.length}</p>`;
  for(const g of S.spesa){const l=g.v.filter(v=>!v.d);if(l.length)h+=`<p class="sec">${esc(g.r)}</p><div class="card lst" style="margin-top:0">${l.map(v=>ck(k[v.k],'sp',v.k,esc(v.n),v.a?'Se manca: '+esc(v.a):'',esc(v.q))).join('')}</div>`}
  h+=`<p class="sec">Guarda se ci sono in casa</p><div class="card lst" style="margin-top:0">${V.filter(v=>v.d).map(v=>ck(k[v.k],'sp',v.k,esc(v.n),'','ne servono '+it(v.g)+' g')).join('')}${ck(k._sap,'sp','_sap','Per dare sapore',esc(S.sapori))}</div>`;
  h+=`<div class="avv">Niente aglio e niente cipolla: guarda l'etichetta di passata, gnocchi, pangrattato e spezie già miste.</div>`;
  h+=`<p class="sec">Appena tornati: un sacchetto per pasto, in freezer</p><div class="card lst" style="margin-top:0">${S.freezer.map((x,i)=>ck(k['f'+i],'sp','f'+i,esc(x.n),GG[D(x.d).getDay()]+' a '+x.slot,x.g+' g')).join('')}</div>`;
  return h+`<p class="t3" style="margin:14px 4px 0">Lunedì e martedì restano in frigo. Le dosi sono per una persona: se mangiate in due, aggiungi la tua parte. Le spunte restano su questo telefono.</p><button class="btn" style="margin-top:14px" data-a="copiaspesa">Copia la lista</button>`}

/* ---------- testi da copiare ---------- */
function tSed(s){const st=ss(s.data);let t=`${corto(s.data)} · ${s.nome}${st.f?'':' (non chiusa)'}`+(st.i&&st.f?` · ${Math.round((st.f-st.i)/6e4)} min`:'');
  s.es.forEach((e,i)=>{const x=st.e[i];if(!x)return;t+=`\n${e.n}${x.c?' → fatto '+x.c:''}: ${x.x?'saltato':(x.s||[]).map(z=>(z[0]==null?'':it(z[0])+'×')+z[1]).join(', ')||'niente'}${x.a?` · avanzavano ${x.a}`:''}${x.u!=null?` · di solito ${it(x.u)}`:''}${x.d?' · DOLORE':''}${x.n?' · '+x.n:''}`});
  return t+(st.n?'\nNota: '+st.n:'')}
function tTutto(){const G=gg().d;let t='SETTIMANA 27/12 - 3/1\n';for(const d of Object.keys(G).sort()){const o=G[d];t+=`\n${corto(d)}:${o.peso?' peso '+it(o.peso):''}${o.vita?' · vita '+it(o.vita):''} · fatto: ${Object.keys(o.k||{}).join(', ')||'niente'}`}
  for(const s of S.sedute[chi])if(ss(s.data).i)t+='\n\n'+tSed(s);return t}
function copia(t){const ok=()=>{vibra('ok');toast('Copiato')};const vecchio=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);let r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();r?ok():toast('Non riesco a copiare da qui')};
  try{navigator.clipboard.writeText(t).then(ok,vecchio)}catch(e){vecchio()}}

/* ---------- timer: conta sull'ora di fine, quindi resta giusto anche se chiudi ---------- */
let ac,suonato=false;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function bip(){try{[0,.22,.44].forEach(q=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,ac.currentTime+q);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+q+.18);o.connect(g).connect(ac.destination);o.start(ac.currentTime+q);o.stop(ac.currentTime+q+.2)})}catch(e){}}
function via(s,n){tim={f:Date.now()+s*1000,s,n};suonato=false;stim();tick()}
function stim(){try{tim?localStorage.setItem('p1_tim',JSON.stringify(tim)):localStorage.removeItem('p1_tim')}catch(e){}}
function tick(){const e=$('#timer');if(tim&&Date.now()-tim.f>10*6e4){tim=null;stim()}
  if(!tim||!chi){e.hidden=true;return}const r=Math.ceil((tim.f-Date.now())/1000);
  if(r<=0){if(e.className!=='fin'||e.hidden){e.className='fin';e.innerHTML=`<div class="row"><div class="g"><div class="m">Vai</div><div class="t3">${esc(tim.n)}</div></div><button class="chip" data-a="tx">Chiudi</button></div>`}
    if(!suonato){suonato=true;if(r>-3){vibra('ok');setTimeout(()=>vibra('heavy'),350);bip()}}}
  else{if(e.className!=='su'||e.hidden){e.className='su';e.innerHTML=`<div class="p"></div><div class="row"><div class="g"><div class="m"></div><div class="t3">${esc(tim.n)}</div></div><button class="chip" data-a="t+">+30 s</button><button class="chip" data-a="tx">Salta</button></div>`}
    e.querySelector('.m').textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');e.querySelector('.p').style.width=Math.min(100,(1-r/tim.s)*100)+'%'}
  e.hidden=false}
setInterval(tick,250);
let wl;async function sveglio(){try{if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}catch(e){}}

/* ---------- azioni ---------- */
const E=()=>{const st=ss(sel.s);return st.e[sel.ap]||(st.e[sel.ap]={s:[]})};
const S2=()=>salva(ksed(chi,sel.s),ss(sel.s));
const giu=()=>{const a=$('#ap');if(a)a.scrollIntoView({block:'start',behavior:'smooth'})};
function apri(i){sel.ap=i;sel.mod=null;sel.b=null}
const A={
  chi(v){chi=v;try{localStorage.setItem('p1_chi',v)}catch(e){}tab=null;sel.s=null;disegna(1);scrollTo(0,0)},
  cambia(){chi=null;sel.s=null;disegna(1);scrollTo(0,0)},
  tab(v){tab=v;if(v==='pal'&&sel.s&&!ss(sel.s).i)sel.s=null;disegna(1);scrollTo(0,0)},
  k(v){const g=gg(),o=g.d[giorno]||(g.d[giorno]={});o.k=o.k||{};if(o.k[v])delete o.k[v];else{o.k[v]=1;vibra()}salva('p1_'+chi+'_gg',g);disegna()},
  sp(v){const o=leggi('p1_'+chi+'_sp',{k:{}});if(o.k[v])delete o.k[v];else{o.k[v]=1;vibra()}salva('p1_'+chi+'_sp',o);disegna()},
  vaised(v){tab='pal';sel.s=v;apri(null);disegna(1);scrollTo(0,0)},
  sed(v){sel.s=v;apri(null);disegna(1)},
  cuc(v){sel.g=v;disegna(1);scrollTo(0,0)},
  inizia(){audio();sveglio();const st=ss(sel.s);st.i=Date.now();S2();apri(null);vibra('medium');disegna(1);giu()},
  apri(v){if(!ss(sel.s).i){toast('Prima premi Inizia');return}apri(+v);disegna();giu()},
  mod(v){sel.mod=+v;sel.b=null;disegna()},
  'p+'(){pes(1)},'p-'(){pes(-1)},'r+'(){sel.b.r++;disegna()},'r-'(){sel.b.r=Math.max(0,sel.b.r-1);disegna()},
  fatta(){audio();sveglio();const e=sed(sel.s).es[sel.ap],b=sel.b,x=E();
    if(!libero(e)&&b.p==null){toast('Metti il peso, anche 0 se non ne usi');return}
    if(!b.r){toast('Metti le ripetizioni');return}
    if(sel.mod!=null){x.s[sel.mod]=[b.p,b.r];sel.mod=null;sel.b=null;S2();disegna();return}
    x.s.push([b.p,b.r]);x.p=b.p;vibra('medium');sel.b=null;S2();
    const s=sed(sel.s),ult=x.s.length>=e.s,altri=s.es.some((q,j)=>!chiuso(sel.s,q,j));
    if(altri)via(e.rec,ult?'Poi il prossimo esercizio':`Poi la serie ${x.s.length+1} di ${e.s}`);
    if(ult&&(x.s.length>1||x.a||libero(e))&&(x.a||libero(e))){prossimo()}
    disegna();if(ult)giu()},
  togli(){E().s.splice(sel.mod,1);sel.mod=null;sel.b=null;S2();disegna()},
  rir(v){const e=sed(sel.s).es[sel.ap],x=E(),era=x.a;x.a=v;
    if(era!==v&&x.s.length&&x.s.length<e.s){const p=x.s[0][0];if(p){const s=passo(e,p);x.p=v==='0-1'?Math.min(p-s,tondo(e,p*.9)):v==='5+'?Math.max(p+s,tondo(e,p*1.08)):p;x.p=Math.max(0,x.p)}}
    vibra();sel.b=null;S2();disegna()},
  pross(){prossimo();disegna();giu()},
  salta(){const x=E();if(x.x)delete x.x;else{x.x=1;S2();prossimo()}S2();sel.b=null;disegna();giu()},
  dolore(){const x=E();if(x.d)delete x.d;else x.d=1;S2();disegna()},
  chiudi(){const s=sed(sel.s),st=ss(sel.s);if(!s.es.some((e,i)=>fatte(sel.s,i))){toast('Non hai ancora segnato nessuna serie');return}
    if(!s.es.every((e,i)=>chiuso(sel.s,e,i))&&!sel.sic){sel.sic=1;toast('Mancano delle serie. Premi ancora per chiudere');setTimeout(()=>sel.sic=0,4000);return}
    sel.sic=0;st.f=Date.now();S2();tim=null;stim();tick();vibra('ok');try{wl&&wl.release()}catch(e){}disegna(1);scrollTo(0,0)},
  riapri(){delete ss(sel.s).f;S2();apri(null);disegna(1)},
  copia(){copia(tSed(sed(sel.s)))},copiatutto(){copia(tTutto())},
  copiaspesa(){copia(S.spesa.map(g=>{const l=g.v.filter(v=>!v.d);return l.length?g.r+'\n'+l.map(v=>'• '+v.n+': '+v.q).join('\n'):''}).filter(Boolean).join('\n\n')+'\n\nIn casa ci sono?\n'+S.spesa.flatMap(g=>g.v).filter(v=>v.d).map(v=>'• '+v.n+': '+it(v.g)+' g').join('\n'))},
  't+'(){tim.f=Math.max(tim.f,Date.now())+30000;tim.s+=30;stim();tick()},tx(){tim=null;stim();tick()},nulla(){}
};
function prossimo(){const s=sed(sel.s),n=s.es.length;for(let q=1;q<=n;q++){const j=(sel.ap+q)%n;if(!chiuso(sel.s,s.es[j],j)){apri(j);return}}apri(-1)}
function pes(v){const e=sed(sel.s).es[sel.ap],b=sel.b;const p=b.p==null?0:b.p;b.p=Math.max(0,Math.round((p+v*passo(e,v<0?p-.01:p))*100)/100);disegna()}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;if(document.activeElement&&document.activeElement.matches('input,textarea')&&document.activeElement!==b)document.activeElement.blur();const f=A[b.dataset.a];if(f)f(b.dataset.v)});
document.addEventListener('input',ev=>{const t=ev.target,k=t.dataset.i;if(!k)return;const n=num(t.value);
  if(k==='peso'||k==='vita'){const g=gg(),o=g.d[giorno]||(g.d[giorno]={});if(n)o[k]=n;else delete o[k];salva('p1_'+chi+'_gg',g)}
  else if(k==='nota'){ss(sel.s).n=t.value;S2()}
  else if(k==='bp')sel.b.p=n; else if(k==='br')sel.b.r=Math.round(n||0);
  else if(k==='cambio'){const x=E();if(t.value.trim())x.c=t.value.trim();else delete x.c;S2()}
  else if(k==='en'){const x=E();if(t.value.trim())x.n=t.value.trim();else delete x.n;S2()}
  else if(k==='usuale'){const x=E(),e=sed(sel.s).es[sel.ap];if(n){x.u=n;x.p=tondo(e,n*.8);sel.b.p=x.p}else{delete x.u;delete x.p;sel.b.p=null}S2();const q=document.querySelector('[data-i=bp]');if(q)q.value=it(sel.b.p)}});
document.addEventListener('focusin',ev=>{if(ev.target.matches('.st input'))setTimeout(()=>{try{ev.target.select()}catch(e){}},0)});

try{if(tg){tg.ready();tg.expand();tg.setHeaderColor&&tg.setHeaderColor('#0A0B0D');tg.setBackgroundColor&&tg.setBackgroundColor('#0A0B0D');tg.isVersionAtLeast('7.7')&&tg.disableVerticalSwipes()}}catch(e){}
disegna(1);tick();recupera(()=>disegna());
})();
