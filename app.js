/* Flugpreise: Zustand und Oberfläche. Gespeichert wird auf dem Gerät, abgeglichen und gesucht
   über dein privates Daten-Repository (sync.js). */
'use strict';
const PFX='flugpreise';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lsOk=true;
const LS={get(k,d){try{const v=localStorage.getItem(PFX+'.'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(PFX+'.'+k,JSON.stringify(v));lsOk=true}catch(e){lsOk=false}},weg(k){try{localStorage.removeItem(PFX+'.'+k)}catch(e){}}};
const ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},arr=x=>Array.isArray(x)?x:[];
const int=(v,a,b,d=a)=>{v=Math.round(+v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const num=(v,a,b,d)=>{v=+v;return v!==null&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const str=(v,m)=>typeof v==='string'?v.slice(0,m):typeof v==='number'?String(v).slice(0,m):'';
const IC={r:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',k:'<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',i:'<path d="M12 11v6M12 7.500h.01"/><circle cx="12" cy="12" r="9"/>',w:'<path d="M12 9v5M12 17.500h.01M10.300 4L2.800 17.500A2 2 0 0 0 4.500 20.500h15a2 2 0 0 0 1.700-3L13.700 4a2 2 0 0 0-3.400 0z"/>',
 e:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',p:'<path d="M12 5v14M5 12h14"/>',m:'<path d="M5 12h14"/>',c:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
 s:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',b:'<path d="M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20.500h4"/>'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €';
const okIso=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&!isNaN(new Date(d+'T12:00'))&&iso(new Date(d+'T12:00'))===d;
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dt=d=>new Date(d+'T12:00'),plus=(d,n)=>{const x=dt(d);x.setDate(x.getDate()+n);return iso(x)};
const kurz=d=>dt(d).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'}).replace(/\.?$/,'.'),lang=d=>dt(d).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'long'});
const dauer=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
const nrm=x=>String(x||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/[^a-z0-9]+/g,' ').trim();
const land=(()=>{let n;try{n=new Intl.DisplayNames('de',{type:'region'})}catch(e){}return c=>{try{return n.of(c)}catch(e){return c}}})();

/* ---------- Zustand: nur bekannte Felder, begrenzt ---------- */
const iata=(a,n)=>[...new Set(arr(a).filter(x=>typeof x==='string'&&/^[A-Z]{3}$/.test(x)))].slice(0,n);
const zeit=a=>Array.isArray(a)&&a.length===2&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=23)&&a[0]<=a[1]&&!(a[0]===0&&a[1]===23)?[a[0],a[1]]:null;
/* Zeitraum statt fester Tage: Hin- und Rückflug liegen zwischen von und bis, die Reise dauert min bis max Tage (An- und Abreisetag zählen mit) */
const cleanZ=z=>{z=ob(z);const min=int(z.min,1,60,7);return{von:okIso(z.von)?z.von:'',bis:okIso(z.bis)?z.bis:'',min,max:int(z.max,min,60,min)}};
function cleanR(r){r=ob(r);if(!/^[a-z0-9]{4,24}$/.test(r.id||''))return null;const z=ob(r.ziel);
 const l=/^[A-Z]{2}$/.test(z.l||'')?z.l:'',zv=r.zv&&typeof r.zv==='object'&&r.art!==2&&!l?{n:str(r.zv.n,60),c:iata(r.zv.c,6)}:null,o={id:r.id,ziel:{n:str(z.n,60),c:l?[]:iata(z.c,6),...(l?{l}:{})},art:r.art===2?2:1,zr:r.zr&&typeof r.zr==='object'?cleanZ(r.zr):null,hin:okIso(r.hin)?r.hin:'',rueck:okIso(r.rueck)?r.rueck:'',zv,flex:int(r.flex,0,3),ab:iata(r.ab,15),modus:l||r.modus==='ueber'||r.modus==='kal'&&(!r.zr||zv)?'ueber':r.modus==='kal'?'kal':'genau',
  erw:int(r.erw,1,9),kin:int(r.kin,0,8),babS:int(r.babS,0,4),babL:int(r.babL,0,4),hand:int(r.hand,0,9),koffer:int(r.koffer,0,9),stops:int(r.stops,0,3),umMin:int(r.umMin,0,1440),umMax:int(r.umMax,0,1440),maxD:int(r.maxD,0,3000),
  zHin:zeit(r.zHin),zRue:zeit(r.zRue),klasse:int(r.klasse,1,4),ohneAl:[...new Set(arr(r.ohneAl).filter(x=>typeof x==='string'&&/^[A-Z0-9]{2}$/.test(x)))].slice(0,20),wunsch:int(r.wunsch,0,99999),takt:[1,2,3,7].includes(r.takt)?r.takt:0};
 o.hand=Math.min(o.hand,o.erw+o.kin+o.babS);o.babL=Math.min(o.babL,o.erw);if(o.erw+o.kin+o.babS+o.babL>9){o.kin=Math.min(o.kin,9-o.erw);o.babS=Math.min(o.babS,9-o.erw-o.kin);o.babL=Math.min(o.babL,9-o.erw-o.kin-o.babS)}
 if(o.umMax&&o.umMax<o.umMin)o.umMax=0;return o}
const MAXR=12;
function cleanS(s){s=ob(s);const h=ob(s.home),hl=Number.isFinite(h.lat)&&Number.isFinite(h.lon),ids=new Set();
 return{v:1,home:{plz:/^\d{5}$/.test(h.plz||'')&&hl?h.plz:'',lat:hl?num(h.lat,-90,90,0):0,lon:hl?num(h.lon,-180,180,0):0},km:int(s.km,25,400,150),aus:iata(s.aus,60),plus:iata(s.plus,15),rate:num(s.rate,0,2,.3),kpreis:int(s.kpreis,0,300,35),
  reisen:arr(s.reisen).map(cleanR).filter(r=>r&&!ids.has(r.id)&&ids.add(r.id)).slice(0,40)}}
const neueR=()=>cleanR({id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),erw:2,modus:'ueber',zr:{min:7,max:10}});
let S=cleanS(LS.get('state',null)),akt=LS.get('akt','');
const R=()=>S.reisen.find(r=>r.id===akt)||S.reisen[S.reisen.length-1]||null;
function save(){abSetzen();LS.set('state',S);head();Sync.melde();if(lsOk)save.w=0;else if(!save.w){save.w=1;toast('Speichern klappt gerade nicht. Kopiere die Sicherung unter Optionen.')}}
/* Ergebnisse: kommen von außen, deshalb jedes Feld prüfen */
const okUrl=u=>typeof u==='string'&&/^https:\/\/www\.google\.(com|de)\/travel\/flights[/?]/.test(u)?u.slice(0,3000):'';
const okKiwi=u=>typeof u==='string'&&/^https:\/\/(www\.)?kiwi\.com\/[\w\/?=&%.-]{1,300}$/.test(u)?u:'';
const zt=t=>typeof t==='string'&&/^\d{4}-\d\d-\d\d \d\d?:\d\d$/.test(t)?t:'',ap3=a=>/^[A-Z]{3}$/.test(a)?a:'';
function cleanF(f){f=ob(f);const s=arr(f.s).slice(0,6).filter(Array.isArray).map(x=>[ap3(x[0]),zt(x[1]),ap3(x[2]),zt(x[3]),str(x[4],40),str(x[5],12)]).filter(x=>x[0]&&x[2]);if(!s.length||!(f.p>0))return null;
 return{p:int(f.p,1,999999),d:int(f.d,0,9999),s,u:arr(f.u).slice(0,5).filter(Array.isArray).map(x=>[ap3(x[0]),int(x[1],0,9999),x[2]?1:0]),c:Number.isFinite(f.c)?int(f.c,-100,999):null,hin:okIso(f.hin)?f.hin:'',rueck:okIso(f.rueck)?f.rueck:'',...(typeof f.t==='string'&&/^[\w+\/=-]{10,3000}$/.test(f.t)?{t:f.t}:{})}}
const reihe=(a,n)=>arr(a).filter(x=>Array.isArray(x)&&x[0]>1e9&&x[0]<1e10&&x[1]>0&&x[1]<1e6).map(x=>[Math.round(x[0]),Math.round(x[1])]).slice(-n).sort((a,b)=>a[0]-b[0]);
const ERR=['schluessel','limit','dienst','zeit','leer','kein-schluessel','auftrag','vorbei','frueh','vorab','kiwi'],err=e=>ERR.includes(e)?e:e?'dienst':'';
/* Bericht der Action zu einer Suche: was wurde gefragt, woran lag es, was hilft */
const TIPP=['stops','umstieg','dauer','uhr','airl','hand','klasse','mehrere','tage','strecke'];
function cleanB(b){b=ob(b);if(!/^[a-z0-9]{4,24}$/.test(b.id||''))return null;const z=(a,n)=>Array.isArray(a)?Array.from({length:n},(_,i)=>int(a[i],0,99999)):null;
 return{id:b.id,sig:str(b.sig,1500),at:int(b.at,0,9e15),err:err(b.err),k:z(b.k,4),l:z(b.l,3),s:z(b.s,2),g:z(b.g,2),t:arr(b.t).filter(x=>Array.isArray(x)&&TIPP.includes(x[0])).slice(0,8).map(x=>[x[0],int(x[1],0,9),int(x[2],0,999999),ap3(x[3]||''),int(x[4],0,60),int(x[5],0,60)])}}
function cleanE(e){e=ob(e);if(e.v!==1||!/^[a-z0-9]{4,24}$/.test(e.id||''))return null;const o={v:1,id:e.id,sig:str(e.sig,1500),at:int(e.at,0,9e15),modus:['ueber','kal'].includes(e.modus)?e.modus:'genau',ab:{},tage:[],verlauf:{},alarm:null};
 for(const a of iata(Object.keys(ob(e.ab)),15)){const x=ob(e.ab[a]);o.ab[a]={p:int(x.p,0,999999),lv:['low','typical','high'].includes(x.lv)?x.lv:'',sp:Array.isArray(x.sp)&&x.sp.length===2?x.sp.map(y=>int(y,0,999999)):null,u:okUrl(x.u),f:arr(x.f).map(cleanF).filter(Boolean).slice(0,8),err:err(x.err),alt:int(x.alt,0,9e15)}}
 o.tage=arr(e.tage).slice(0,6).map(ob).filter(t=>okIso(t.hin)).map(t=>({d:int(t.d,-3,3),hin:t.hin,rueck:okIso(t.rueck)?t.rueck:'',p:int(t.p,0,999999),von:ap3(t.von||''),u:okUrl(t.u),err:err(t.err)}));
 for(const a of iata(Object.keys(ob(e.verlauf)),15)){const x=ob(e.verlauf[a]);o.verlauf[a]={g:reihe(x.g,120),e:reihe(x.e,400),...(x.x?{x:1}:{})}}
 if(okIso(e.hin)){o.hin=e.hin;o.rueck=okIso(e.rueck)?e.rueck:'';const k=ob(e.kal),z=x=>Array.isArray(x)&&okIso(x[0])&&x[2]>0?[x[0],okIso(x[1])?x[1]:'',int(x[2],1,999999),ap3(x[3]||''),int(x[4],0,999999),okKiwi(x[5]),int(x[6],0,999999),okKiwi(x[7])]:null;
  o.kal={top:arr(k.top).slice(0,12).map(z).filter(Boolean),tag:arr(k.tag).slice(0,200).map(z).filter(Boolean),je:iata(Object.keys(ob(k.je)),15).map(a=>z(k.je[a])).filter(Boolean),at:int(k.at,0,9e15),teil:k.teil===true,q:['vor','last','paar'].includes(k.q)?k.q:'kal'}}
 /* Suche im ganzen Land: je Zielflughafen das günstigste Angebot, k = Kiwi.com, l = lastminute.com */
 if(Array.isArray(e.land)){o.teil=e.teil===true;o.land=e.land.slice(0,60).map(ob).filter(x=>ap3(x.z)&&ap3(x.a)&&okIso(x.hin)&&x.k>0).map(x=>({z:x.z,ort:str(x.ort,40),a:x.a,zu:ap3(x.zu)||x.a,hin:x.hin,rueck:okIso(x.rueck)?x.rueck:'',k:int(x.k,1,999999),l:int(x.l,0,999999),st:int(x.st,0,9),d:int(x.d,0,9999),air:str(x.air,160),u:okKiwi(x.u)}))}
 const al=ob(e.alarm);if(al.p>0)o.alarm={p:int(al.p,1,999999),at:int(al.at,0,9e15),von:ap3(al.von||''),grund:str(al.grund,200)};const b=cleanB(e.b);if(b)o.b=b;return o}
const E={};for(const r of S.reisen){const e=cleanE(LS.get('erg.'+r.id,null));if(e)E[r.id]=e}
try{for(const k of Object.keys(localStorage))if(k.startsWith(PFX+'.erg.')&&!S.reisen.some(r=>k===PFX+'.erg.'+r.id))localStorage.removeItem(k)}catch(e){} /* Ergebnisse gelöschter Reisen */
function setErg(id,d){const e=cleanE(d);if(!e||e.id!==id||(E[id]&&E[id].at>e.at))return;E[id]=e;LS.set('erg.'+id,e)}
const cleanK=k=>{k=ob(k);return Number.isFinite(k.frei)?{frei:int(k.frei,0,1e7),plan:int(k.plan,0,1e7),std:int(k.std,0,1e7),name:str(k.name,40),at:int(k.at,0,9e15)}:null};
let K=cleanK(LS.get('konto',null));function setKonto(k){k=cleanK(k);if(k&&(!K||k.at>=K.at)){K=k;LS.set('konto',k)}}
/* Stand des Preisalarms: wann welche Reise automatisch gesucht wurde, halt = pausiert */
const cleanA=a=>{const o={};for(const[k,v]of Object.entries(ob(a)).slice(0,60))if(/^[a-z0-9]{4,24}$/.test(k))o[k]=int(v,0,9e15);return o};
/* Grund der letzten gescheiterten Suche je Reise, bleibt bis zur nächsten gelungenen stehen */
const FL={};for(const r of S.reisen){const b=cleanB(ob(LS.get('grund',null))[r.id]);if(b&&b.err)FL[r.id]=b}
function setFL(id,d){const b=cleanB(d);if(!b||b.id!==id||!b.err||FL[id]&&FL[id].at>=b.at)return;FL[id]=b;LS.set('grund',Object.fromEntries(Object.entries(FL).filter(([k])=>S.reisen.some(r=>r.id===k))))}
const fl=r=>{const b=FL[r.id];return b&&gleichZ(b.sig,r)&&b.at>(E[r.id]?E[r.id].at:0)?b:null};
let AU=cleanA(LS.get('auto',null));function setAuto(a){AU=cleanA(a);LS.set('auto',AU)}
/* Gleiche Kennung wie in der Action: nur dann passen Ergebnis und Angaben zusammen */
const sig=r=>JSON.stringify([r.ziel.l?[r.ziel.l]:r.ziel.c,r.art,...(r.zr?[r.art===1?[r.zr.von,r.zr.bis,r.zr.min,r.zr.max]:[r.zr.von,r.zr.bis,1,1],'']:[r.hin,r.art===1?r.rueck:'']),r.erw,r.kin,r.babS,r.babL,r.hand,r.stops,r.umMin,r.umMax,r.maxD,r.zHin,r.zRue,r.klasse,r.ohneAl,...(r.zv&&r.zv.c.length?[r.zv.c]:[])]);
/* Ergebnisse zu einem anderen Ziel nie zeigen */
const altS=s=>{try{return arr(JSON.parse(s))}catch(x){return[]}},gleichZ=(s,r)=>{const a=altS(s);return!Array.isArray(a[0])||a[0].join()===(r.ziel.l?[r.ziel.l]:r.ziel.c).join()&&arr(a[17]).join()===(r.zv?r.zv.c:[]).join()};
const erg=()=>{const r=R(),e=r&&E[r.id];return e&&gleichZ(e.sig,r)?e:null},passt=()=>{const r=R(),e=erg();return!!r&&!!e&&e.sig===sig(r)};
/* Angaben, zu denen die gezeigten Preise gehören: Personen und Art aus dem Ergebnis, nicht aus dem Formular */
function zuErg(r,e){let a=[];try{a=arr(JSON.parse(e.sig))}catch(x){}return a.length<8?r:{...r,zv:arr(a[17]).length?r.zv:null,art:a[1]===2?2:1,hin:e.hin||(okIso(a[2])?a[2]:r.hin),rueck:e.hin?e.rueck:okIso(a[3])?a[3]:'',erw:int(a[4],1,9),kin:int(a[5],0,8),babS:int(a[6],0,4),babL:int(a[7],0,4)}}
/* Nur Flughäfen, die noch eingeschaltet sind */
const sicht=(o,r)=>Object.entries(o).filter(([c])=>r.ab.includes(c));

/* ---------- Flughäfen ---------- */
let AP=null,ST=[],AX={};
async function ladeAP(){try{const d=await(await fetch('flughafen.json')).json();AP=d.a.filter(a=>ap3(a[0])&&/^[A-Z]{2}$/.test(a[3]));ST=d.s.map(x=>[x[0],x[1],iata(x[2],6)]);AX=Object.fromEntries(AP.map(a=>[a[0],a]));const v=JSON.stringify(S.reisen.map(r=>r.ab));abSetzen();if(JSON.stringify(S.reisen.map(r=>r.ab))!==v)save();draw()}catch(e){toast('Die Flughafenliste lädt nicht. Einmal online öffnen.')}}
const apN=c=>AX[c]?AX[c][1]:c,apK=c=>apN(c).split(/[ ]?[(\/]/)[0];
const km=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const weit=c=>S.home.plz&&AX[c]?Math.round(km(S.home.lat,S.home.lon,AX[c][4],AX[c][5])):null;
/* Alle Flughäfen im Umkreis, nächster zuerst, dazu von Hand ergänzte */
function nahe(){if(!AP)return[];const l=S.home.plz?AP.map(a=>a[0]).filter(c=>weit(c)<=S.km):[];for(const c of S.plus)if(!l.includes(c)&&AX[c])l.push(c);return l.sort((a,b)=>(weit(a)||0)-(weit(b)||0))}
const aktive=()=>nahe().filter(c=>!S.aus.includes(c)).slice(0,15);
function abSetzen(){if(!AP)return;const a=aktive();for(const r of S.reisen)r.ab=a.filter(c=>!r.ziel.c.includes(c)&&!(r.zv&&r.zv.c.includes(c)))}
/* Fahrt zum Flughafen: Luftlinie × 1,3 als Straßenweg, hin und zurück, mit deinem Satz je Kilometer */
const fahrt=(c,r)=>{const w=weit(c);return w===null?0:Math.round(w*1.3*(r.art===1?2:1)*S.rate)};
const kofferP=r=>r.koffer*S.kpreis*(r.art===1?2:1);
const gesamt=(c,p,r)=>p+fahrt(c,r)+kofferP(r);
/* Länder mit Linienflughäfen, als Ziel wählbar */
const landAP=l=>AP?AP.filter(a=>a[3]===l):[],landZ=l=>({n:land(l),c:[],cc:l,l});
function sucheAP(t,mitLand){const q=nrm(t);if(!q||!AP)return[];const o=[];const punkte=s=>s===q?0:s.startsWith(q)?1:(' '+s).includes(' '+q)?2:9;
 if(mitLand&&q.length>1)for(const l of new Set(AP.map(a=>a[3]))){const p=punkte(nrm(land(l)));if(p<9)o.push([p-.8,landZ(l)])}
 for(const[n,cc,c]of ST){const p=punkte(nrm(n));if(p<9)o.push([p-.5,{n,c,cc,g:true}])}
 for(const a of AP){const p=a[0].toLowerCase()===q?-1:Math.min(punkte(nrm(a[1])),punkte(nrm(a[2]))+.3,nrm(land(a[3]))===q?3:9);if(p<9)o.push([p+(2-a[6])*.4,{n:a[1],c:[a[0]],cc:a[3]}])}
 return o.sort((x,y)=>x[0]-y[0]).slice(0,25).map(x=>x[1])}
/* ---------- Toast, Halten, Rückgängig ---------- */
let tt;function toast(m){toastAct(m)}
function toastAct(m,b,fn){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${b?`<button>${esc(b)}</button>`:''}`;if(b)$('button',t).onclick=()=>{t.classList.remove('on');fn()};t.classList.add('on');t.onclick=()=>t.classList.remove('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),b?7000:3200)}
function undo(m,fn){const v=Sync.flach(S);fn();S=cleanS(S);const n=Sync.flach(S);save();draw();toastAct(m,'Rückgängig',()=>{const f=Sync.flach(S);for(const k of Object.keys({...v,...n}))if(v[k]!==n[k])v[k]===undefined?delete f[k]:f[k]=v[k];S=cleanS(Sync.tief(f));save();draw()})}
function hold(b,fn){let t;const up=()=>{clearTimeout(t);b.classList.remove('down')};
 b.addEventListener('pointerdown',()=>{b.classList.add('down');t=setTimeout(()=>{up();fn()},1000)});
 ['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,up));
 b.addEventListener('click',e=>{if(e.detail===0)fn();else toast('Eine Sekunde gedrückt halten')})}

/* ---------- Blätter ---------- */
const stage=$('#stage');let sheet=null;
function openSheet(title,html,init,sub,art){
 const vor=document.activeElement;closeSheet(true);$$('.sh').forEach(x=>x.remove());const el=document.createElement('div');el.className='sh'+(art?' '+art:'');el.vor=vor;
 el.innerHTML=`<div class="pn" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</h2><button class="ib sq xb" data-x aria-label="Schließen">${ic('x')}</button></div><div class="bd">${html}</div></div>`;
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))closeSheet()});
 document.body.append(el);sheet=el;el.offsetWidth;el.classList.add('on');BASIS.forEach(x=>x.inert=true);$('.pn',el).focus({preventScroll:true});griff(el);init&&init(el);return el}
/* Inhalt eines offenen Blatts neu zeichnen, Scrollstand bleibt */
function redrawSheet(html,init){if(!sheet)return;const p=$('.pn',sheet),y=p.scrollTop;$('.bd',sheet).innerHTML=html;init&&init(sheet);p.scrollTop=y}
const BASIS=[$('header.top'),stage,$('#nav')];
function closeSheet(now,weg){const e=sheet;if(!e)return;sheet=null;e.classList.remove('on');e.inert=true;e.addEventListener('click',x=>x.stopImmediatePropagation(),true);BASIS.forEach(x=>x.inert=false);if(e.vor&&e.vor.isConnected)e.vor.focus({preventScroll:true});if(now){e.remove();return}
 const p=$('.pn',e);p.style.transition='';e.style.opacity='';p.style.transform=weg==='x'?'translateX(110%)':weg==='y'?`translateY(${innerHeight}px)`:'';setTimeout(()=>e.remove(),320);draw()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)closeSheet()});
/* Ziehen am Kopf des Blatts nach unten oder vom linken Rand nach rechts: 1:1 am Finger, oben federnd,
   beim Loslassen zählt der Schwung (Ziel = Weg + v/1000 · d/(1−d), d = 0,998) */
function ziehen(el,achse,e0){const p=$('.pn',el),x=achse==='x',m=new DOMMatrixReadOnly(getComputedStyle(p).transform),ab=x?m.m41:m.m42,g=x?p.offsetWidth:p.offsetHeight,pos=e=>x?e.clientX:e.clientY,s0=pos(e0);let w=ab,sp=[[performance.now(),s0]];
 p.style.transition='none';p.style.transform=`translate${x?'X':'Y'}(${ab}px)`;
 return{zu(e){const n=pos(e);w=ab+n-s0;if(w<0)w=-(1-1/(-w*.55/g+1))*g;p.style.transform=`translate${x?'X':'Y'}(${w}px)`;el.style.opacity=Math.max(.2,1-Math.max(0,w)/g*.8);sp.push([performance.now(),n]);if(sp.length>6)sp.shift()},
  los(ab){const a=sp[0],z=sp[sp.length-1],dt=performance.now()-a[0],v=dt>0&&performance.now()-z[0]<80?(z[1]-a[1])/dt*1000:0;p.style.transition='';el.style.opacity='';
   if(!ab&&w+v/1000*.998/(1-.998)>g*.45)closeSheet(false,x?'x':'y');else p.style.transform=''}}}
function griff(el){const h=$('.hd',el);let z=null;
 h.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;h.setPointerCapture(e.pointerId);z=ziehen(el,'y',e)});
 h.addEventListener('pointermove',e=>z&&z.zu(e));h.addEventListener('pointerup',()=>{if(z)z.los();z=null});h.addEventListener('pointercancel',()=>{if(z)z.los(true);z=null})}
let rand=null;
addEventListener('touchstart',e=>{const t=e.touches[0];rand=sheet&&e.touches.length===1&&t.clientX<22?{t0:t,z:null}:null},{passive:true});
addEventListener('touchmove',e=>{if(!rand||!sheet)return;const t=e.touches[0],dx=t.clientX-rand.t0.clientX,dy=Math.abs(t.clientY-rand.t0.clientY);
 if(!rand.z){if(dy>10&&dy>dx){rand=null;return}if(dx<10)return;rand.z=ziehen(sheet,'x',t)}e.preventDefault();rand.z.zu(t)},{passive:false});
for(const n of['touchend','touchcancel'])addEventListener(n,()=>{if(rand&&rand.z&&sheet)rand.z.los(n==='touchcancel');rand=null},{passive:true});

/* ---------- Tabs ---------- */
const V={Reise:$('#vReise'),Fluege:$('#vFluege'),Verlauf:$('#vVerlauf'),Opt:$('#vOpt')};
let tab=LS.get('tab','Reise');if(!V[tab])tab='Reise';
function glide(){const b=$(`.tb[data-t=${tab}]`),i=$('#tbi'),n=$('#nav');if(!b)return;i.style.setProperty('--l',b.offsetLeft+2+'px');i.style.setProperty('--r',n.clientWidth-b.offsetLeft-b.offsetWidth+2+'px')}
function go(t){const same=t===tab;closeSheet(true);tab=t;LS.set('tab',t);for(const k in V)V[k].hidden=k!==t;$$('.tb[data-t]').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(same)V[t].scrollTop=0;draw();glide()}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('.tb[data-t]');if(b)go(b.dataset.t)});
$('#tbGo').onclick=()=>suchen();
const DR={Reise:()=>dReise(),Fluege:()=>dFluege(),Verlauf:()=>dVerlauf(),Opt:()=>dOpt()};
function draw(){const v=V[tab],y=v.scrollTop,t=$('.tage',v),x=t?t.scrollLeft:0;DR[tab]();v.scrollTop=y;if($('.tage',v))$('.tage',v).scrollLeft=x;head()}

/* ---------- Kopf ---------- */
const spann=(a,b)=>kurz(a)+(b?' bis '+kurz(b):''),tageT=z=>z.min===z.max?z.min+(z.min===1?' Tag':' Tage'):z.min+' bis '+z.max+' Tage';
const zeitraum=r=>{if(!r.zr)return fest(r);const e=E[r.id];return e&&e.hin&&e.sig===sig(r)?spann(e.hin,e.rueck):r.zr.von&&r.zr.bis?spann(r.zr.von,r.zr.bis):''};
const fest=r=>!r.hin?'':r.art===1&&r.rueck?kurz(r.hin)+' bis '+kurz(r.rueck):kurz(r.hin);
const beste=(e,r,mit)=>{let b=null;for(const[a,x]of e?sicht(e.ab,r):[])if(x.p){const p=mit?gesamt(a,x.p,r):x.p;if(!b||p<b.p)b={a,p,x}}return b};
function head(){const r=R(),e=passt()?erg():null,b=e&&beste(e,r),g=e&&beste(e,r,true);
 $('#pbN').textContent=r?(r.ziel.n||'Neue Reise')+(r.zv&&r.zv.n?' / '+r.zv.n:''):'Neue Reise';$('#pbT').textContent=r?zeitraum(r):'';$('.pb .pbx').style.visibility=job?'visible':'hidden';$('#pbI').style.width=job?Math.round(fortschritt()*100)+'%':'0';
 $('#tPK').textContent=b?'Ab '+apK(b.a):'Günstigster Flug';$('#tPV').textContent=b?eur(b.p):job&&job.rid===(r||{}).id?'Sucht …':'Noch offen';$('#tPV').className='num'+(b&&b.x.lv==='low'?' good':'');
 $('#tGV').textContent=g?eur(g.p):'Noch offen';$('#tKV').textContent=K?K.frei.toLocaleString('de-DE'):'Unbekannt';
 $('#tP').setAttribute('aria-current',tab==='Fluege'&&sortiert==='p');$('#tG').setAttribute('aria-current',tab==='Fluege'&&sortiert==='g');
 const m=$('#tbGo');m.classList.toggle('busy',!!job);m.style.setProperty('--p',fortschritt());m.setAttribute('aria-label',job?'Suche läuft':'Flüge suchen')}
$('#tP').onclick=()=>{sortiert='p';go('Fluege')};$('#tG').onclick=()=>{sortiert='g';go('Fluege')};$('#tK').onclick=()=>shKonto();$('#pbx').onclick=()=>shReisen();

/* ---------- Bausteine ---------- */
const warn=(t,w)=>`<div class="warn">${ic(w?'w':'i')}<div>${t}</div></div>`;
const ext=(u,t,c='ib')=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const seg=(k,v,l,name)=>`<div class="seg" role="group" aria-label="${esc(name)}">${l.map(([x,t])=>`<button data-k="${k}" data-v="${x}" aria-pressed="${String(v)===String(x)}">${t}</button>`).join('')}</div>`;
const sel=(k,v,l,name)=>`<label class="f" for="s_${k}">${name}</label><span class="sel1"><select id="s_${k}" data-s="${k}">${l.map(([x,t])=>`<option value="${x}"${String(v)===String(x)?' selected':''}>${t}</option>`).join('')}</select></span>`;
const step=(k,v,a,b,t,u)=>`<div class="zl"><span>${t}${u?`<small>${u}</small>`:''}</span><div class="stp"><button data-st="${k}" data-d="-1" aria-label="${esc(t)} weniger"${v<=a?' disabled':''}>${ic('m')}</button><b aria-live="polite">${v}</b><button data-st="${k}" data-d="1" aria-label="${esc(t)} mehr"${v>=b?' disabled':''}>${ic('p')}</button></div></div>`;
const personen=r=>r.erw+r.kin+r.babS+r.babL;
/* wie in der Action: Die Tage suchen Kiwi.com und lastminute.com ohne Abfrage, nur bei "kal" der Preiskalender von Google */
const WEIT=330,MAXL=15;
const ersterTag=z=>{const h=iso(new Date());return z.von<h?h:z.von},laengen=r=>{const z=r.art===2?{...r.zr,min:1,max:1}:r.zr,l=[];if(z.von&&z.bis)for(let n=z.min;n<=z.max;n++)if(plus(ersterTag(z),n-1)<=z.bis)l.push(n);return l};
const kalN=r=>{const A=r.ab.length,L=laengen(r).length;return L&&r.modus==='kal'?A+Math.min(2,A)*(L-1):0};
const kosten=(r,wahl)=>r.ab.length&&!r.ziel.l?(r.modus!=='genau'?1:r.ab.length)+(r.zr?wahl?0:kalN(r):2*r.flex):0;
const kannLos=r=>r.zr?laengen(r).length>0&&ersterTag(r.zr)<=plus(iso(new Date()),WEIT):r.hin>=iso(new Date());
const abfragen=n=>!n?'keine Abfrage':n+(n===1?' Abfrage':' Abfragen');
/* Was vor der Suche noch fehlt, mit Lösung */
function fehlt(r){const h=iso(new Date());if(!r.ziel.c.length&&!r.ziel.l)return'Wähl zuerst ein Ziel.';if(r.zv&&!r.zv.c.length)return'Wähl aus, wo der Rückflug startet.';const z=r.zr;
 if(z){if(!z.von||!z.bis)return'Wähl Ferien aus oder trag den Zeitraum ein.';if(z.bis<z.von)return'Der späteste Rückflug liegt vor dem frühesten Hinflug.';if(z.bis<h)return'Der Zeitraum liegt in der Vergangenheit.';if(ersterTag(z)>plus(h,WEIT))return'Flüge gibt es erst etwa elf Monate vorher. Dieser Zeitraum ist noch zu weit weg.';
  if((dt(z.bis)-dt(z.von))/864e5>199)return'Der Zeitraum darf höchstens 200 Tage lang sein.';if(!laengen(r).length)return'Die Reise ist länger als der Zeitraum. Gib weniger Tage ein.';if(r.art===1&&z.max-z.min>=MAXL)return'Zwischen den kürzesten und längsten Tagen dürfen höchstens '+(MAXL-1)+' liegen, sonst kostet die Suche zu viele Abfragen.'}
 else if(!r.hin)return'Trag das Datum für den Hinflug ein.';if(!z&&r.hin<h)return'Der Hinflug liegt in der Vergangenheit. Wähl ein neues Datum.';
 if(!z&&r.art===1&&!r.rueck)return'Trag das Datum für den Rückflug ein oder wähl „Nur hin“.';if(!z&&r.art===1&&r.rueck<r.hin)return'Der Rückflug liegt vor dem Hinflug.';if(!S.home.plz&&!S.plus.length)return'Trag deine Postleitzahl ein, damit Flughäfen in der Nähe gefunden werden.';if(!r.ab.length)return'Kein Abflughafen gewählt. Schalte mindestens einen ein oder vergrößere den Umkreis.';return''}

/* ---------- Reise: Ziel, Daten, Flughäfen, Wünsche ---------- */
const AIRL=[['FR','Ryanair'],['U2','easyJet'],['W6','Wizz Air'],['EW','Eurowings'],['LH','Lufthansa'],['DE','Condor'],['X3','TUI fly'],['VY','Vueling'],['HV','Transavia'],['PC','Pegasus'],['TK','Turkish Airlines'],['XQ','SunExpress']];
const STD=(a,b)=>Array.from({length:b-a+1},(_,i)=>[a+i,(a+i)+' Uhr']);
const zusatz=r=>[r.umMin||r.umMax?'Umstiegszeit':'',r.maxD?'Dauer':'',r.zHin||r.zRue?'Uhrzeit':'',r.klasse>1?'Klasse':'',r.ohneAl.length?'Airlines':''].filter(Boolean);
/* Schulferien NRW, Quelle: BASS 12-65 (bass.schule.nrw), erster und letzter Ferientag. Einzelne Pfingstferientage fehlen absichtlich. */
const FERIEN=[['Weihnachten','2026-12-23','2027-01-06'],['Ostern','2027-03-22','2027-04-03'],['Sommer','2027-07-19','2027-08-31'],['Herbst','2027-10-23','2027-11-06'],['Weihnachten','2027-12-24','2028-01-08'],['Ostern','2028-04-10','2028-04-22'],['Sommer','2028-07-10','2028-08-22'],['Herbst','2028-10-23','2028-11-04'],['Weihnachten','2028-12-21','2029-01-05'],['Ostern','2029-03-26','2029-04-07'],['Sommer','2029-07-02','2029-08-14'],['Herbst','2029-10-15','2029-10-27'],['Weihnachten','2029-12-20','2030-01-04'],['Ostern','2030-04-15','2030-04-27']];
const we=d=>[0,6].includes(dt(d).getDay());
/* Freies Wochenende direkt davor und danach */
const mitWE=([n,a,b])=>{while(we(plus(a,-1)))a=plus(a,-1);while(we(plus(b,1)))b=plus(b,1);return[n,a,b]};
const ferienZu=z=>{for(const f of FERIEN){const w=mitWE(f);if(z.von===f[1]&&z.bis===f[2])return{f,w,an:false};if(z.von===w[1]&&z.bis===w[2])return{f,w,an:true}}return null};
function dZeit(r){const h=iso(new Date()),z=r.zr,q=ferienZu(z),l=FERIEN.filter(f=>f[2]>=plus(h,2)&&f[1]<=plus(h,WEIT));
 return`<label class="f">Schulferien NRW</label><div class="chips">${l.map(f=>`<button class="chip" data-fe="${f[1]}" aria-pressed="${!!q&&q.f===f}">${f[0]} ${f[1].slice(0,4)}</button>`).join('')}</div>
  ${q&&(q.w[1]!==q.f[1]||q.w[2]!==q.f[2])?`<button class="zl swz" role="switch" aria-checked="${q.an}" id="zW"><span>Freies Wochenende mitnehmen<small>${spann(q.w[1],q.w[2])} statt ${spann(q.f[1],q.f[2])}</small></span><i class="sw"></i></button>`:''}
  <div class="zwei"><div><label class="f" for="zV">${r.art===1?'Frühester Hinflug':'Frühester Flug'}</label><input type="date" id="zV" min="${h}" value="${z.von}"></div><div><label class="f" for="zB">${r.art===1?'Spätester Rückflug':'Spätester Flug'}</label><input type="date" id="zB" min="${z.von||h}" value="${z.bis}"></div></div>
  ${r.art===1?`<div class="zwei"><div><label class="f" for="zMi">Tage von</label><input id="zMi" inputmode="numeric" maxlength="2" autocomplete="off" value="${z.min}"></div><div><label class="f" for="zMa">Tage bis</label><input id="zMa" inputmode="numeric" maxlength="2" autocomplete="off" value="${z.max}"></div></div>
  <p class="hint" style="margin-top:8px">${z.min===z.max?'Genau '+tageT(z):tageT(z)}, An- und Abreisetag zählen mit. Das ${z.max-1===1&&z.min===z.max?'ist eine Nacht':'sind '+(z.min===z.max?z.min-1:(z.min-1)+' bis '+(z.max-1))+' Nächte'}.</p>`:''}`}
let offenD=new Set();
function dReise(){const v=$('#vReise'),r=R();if(!r){v.innerHTML=`<div class="in"><div class="empty" style="padding-top:60px"><b>Wohin soll es gehen?</b>Leg eine Reise an. Die App vergleicht dann die Flüge ab allen Flughäfen in deiner Nähe.<button class="ib acc w" id="nR" style="margin-top:20px">Reise anlegen</button></div></div>`;$('#nR').onclick=neu;return}
 const l=nahe(),f=fehlt(r),n=kosten(r),z=zusatz(r);
 v.innerHTML=`<div class="in">
 ${Sync.an()?'':warn('Zum Suchen fehlt noch die Verbindung zu deinem Daten-Repository.<button class="ib" id="rV">Verbinden</button>')}
 <h3 class="g">Ziel und Zeitraum</h3><div class="box pad">
  <button class="feld${r.ziel.n?'':' leer'}" id="rZ"><span><b>${r.ziel.n?esc(r.ziel.n):'Ziel wählen'}</b>${r.ziel.l?'<small>Alle Flughäfen im Land</small>':r.ziel.c.length?`<small>${esc(r.ziel.c.join(', '))}</small>`:''}</span>${ic('r')}</button>
  <div style="margin-top:12px">${seg('art',r.art,[[1,'Hin und zurück'],[2,'Nur hin']],'Art')}</div>
  ${r.art===1&&!r.ziel.l&&r.ziel.c.length?`<button class="zl swz" role="switch" aria-checked="${!!r.zv}" id="zvS"><span>Zurück von einem anderen Ort<small>${r.zv?'Hin nach '+esc(r.ziel.n)+', zurück ab '+esc(r.zv.n||'…'):'Zum Beispiel hin nach Rom, zurück ab Neapel'}</small></span><i class="sw"></i></button>${r.zv?`<button class="feld${r.zv.n?'':' leer'}" id="zvO"><span><b>${esc(r.zv.n||'Rückflug ab wählen')}</b>${r.zv.c.length?`<small>${esc(r.zv.c.join(', '))}</small>`:''}</span>${ic('r')}</button><p class="hint" style="margin-top:8px">Die Strecke dazwischen buchst du selbst.</p>`:''}`:''}
  <div style="margin-top:12px">${seg('zeit',r.zr?1:0,[[1,'Günstigste Tage'],[0,'Feste Tage']],'Reisetage')}</div>
  ${r.zr?dZeit(r):`<div class="zwei"><div><label class="f" for="dH">Hinflug</label><input type="date" id="dH" min="${iso(new Date())}" value="${r.hin}"></div>${r.art===1?`<div><label class="f" for="dR">Rückflug</label><input type="date" id="dR" min="${r.hin||iso(new Date())}" value="${r.rueck}"></div>`:''}</div>
  <label class="f">Flexibel, beide Tage verschoben</label>${seg('flex',r.flex,[[0,'Fest'],[1,'± 1 Tag'],[2,'± 2'],[3,'± 3']],'Flexibel')}`}
 </div>
 <h3 class="g">Abflughäfen<span>${S.home.plz?S.km+' km um '+esc(S.home.plz):''}</span></h3>
 ${S.home.plz?'':`<div class="box pad" style="margin-bottom:10px"><label class="f" for="pl" style="margin-top:0">Deine Postleitzahl</label><input id="pl" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="z. B. 50667"><div class="err" id="plE" role="alert"></div><p class="hint" style="margin-top:6px">Bleibt auf deinem Gerät und in deinem privaten Repository.</p></div>`}
 ${l.length?`<div class="box">${l.map(c=>`<button class="li" role="switch" aria-checked="${!S.aus.includes(c)}" data-ap="${c}"><span class="t"><b class="${S.aus.includes(c)?'mu':''}">${esc(apN(c))}</b><small>${c}${weit(c)!==null?' · '+weit(c)+' km Luftlinie':''}</small></span><i class="sw"></i></button>`).join('')}</div>`:S.home.plz&&AP?'<div class="box"><div class="empty"><b>Kein Flughafen im Umkreis</b>Vergrößere den Umkreis oder füg einen Flughafen hinzu.</div></div>':''}
 <div class="btns"><button class="ib" id="rU">Umkreis ändern</button><button class="ib" id="rP">Hinzufügen</button></div>
 <h3 class="g">Reisende und Gepäck</h3><div class="box">
  ${step('erw',r.erw,1,9-r.kin-r.babS-r.babL,'Erwachsene')}${step('kin',r.kin,0,9-r.erw-r.babS-r.babL,'Kinder','2 bis 11 Jahre')}${step('babS',r.babS,0,Math.min(4,9-r.erw-r.kin-r.babL),'Babys mit eigenem Sitz')}${step('babL',r.babL,0,Math.min(4,r.erw,9-r.erw-r.kin-r.babS),'Babys auf dem Schoß')}
  ${step('hand',r.hand,0,r.erw+r.kin+r.babS,'Handgepäck','Mit Trolley im Preis. Google lässt dann Airlines weg, die dafür keinen Preis nennen')}${step('koffer',r.koffer,0,9,'Aufgabegepäck',`geschätzt ${S.kpreis} € je Koffer und Strecke`)}</div>
 <h3 class="g">Umstiege</h3><div class="box pad">${seg('stops',r.stops,[[0,'Egal'],[1,'Direkt'],[2,'Bis 1'],[3,'Bis 2']],'Umstiege')}
  ${r.stops===1?'':`<div class="zwei">${'<div>'+sel('umMin',r.umMin,[[0,'Egal'],[45,'45 min'],[60,'1 h'],[90,'1,5 h'],[120,'2 h'],[180,'3 h']],'Umstieg mindestens')+'</div><div>'+sel('umMax',r.umMax,[[0,'Egal'],[120,'2 h'],[180,'3 h'],[240,'4 h'],[360,'6 h'],[480,'8 h'],[720,'12 h']],'Umstieg höchstens')+'</div>'}</div>`}</div>
 <details id="dM"${offenD.has('dM')?' open':''}><summary>Mehr Wünsche<small>${z.length?esc(z.join(', ')):'Uhrzeit, Airlines, Klasse'}</small></summary><div>
  <div class="zwei"><div>${sel('zh0',r.zHin?r.zHin[0]:0,STD(0,23),'Hinflug ab')}</div><div>${sel('zh1',r.zHin?r.zHin[1]:23,STD(0,22).concat([[23,'Ende offen']]),'Abflug bis')}</div>
  ${r.art===1?`<div>${sel('zr0',r.zRue?r.zRue[0]:0,STD(0,23),'Rückflug ab')}</div><div>${sel('zr1',r.zRue?r.zRue[1]:23,STD(0,22).concat([[23,'Ende offen']]),'Abflug bis')}</div>`:''}
  <div>${sel('maxD',r.maxD,[[0,'Egal'],...[3,4,6,8,10,12,15,18,24,30].map(h=>[h*60,h+' h'])],'Flugdauer höchstens')}</div><div>${sel('klasse',r.klasse,[[1,'Economy'],[2,'Premium Economy'],[3,'Business'],[4,'First']],'Klasse')}</div></div>
  <label class="f">Diese Airlines nicht</label><div class="chips">${AIRL.map(([c,t])=>`<button class="chip" data-al="${c}" aria-pressed="${r.ohneAl.includes(c)}">${t}</button>`).join('')}</div></div></details>
 <h3 class="g">Suche</h3><div class="box pad">${r.ziel.l?`<p class="hint">Kiwi.com sucht das günstigste Angebot zu jedem Flughafen im Land, lastminute.com prüft die besten sechs gegen. Das kostet keine Abfrage. Danach holst du für dein Wunschziel die Flüge bei Google.</p>`:`${seg('modus',r.modus,r.zr?[['ueber','Sparsam'],['genau','Je Flughafen'],...(r.zv?[]:[['kal','Nur Google']])]:[['genau','Je Flughafen'],['ueber','Überblick']],'Art der Suche')}
  <p class="hint" style="margin-top:8px">${r.zr?(r.modus==='kal'?'Google vergleicht auch die Tage. Das kostet mehrere Abfragen je Flughafen.'+(ohneKal(r)?' '+ohneKal(r):''):'Zuerst suchen '+(r.hand||r.zv?'Kiwi.com und lastminute.com':'Kiwi.com, lastminute.com und Skiplagged')+' die günstigsten Tage. Das kostet keine Abfrage. Danach holt '+(r.modus==='ueber'?'eine Abfrage bei Google die Flüge aller Flughäfen für diese Tage.':'je eine Abfrage bei Google die Flüge und den Preisverlauf jedes Flughafens.')):r.modus==='genau'?'Eine Abfrage je Flughafen, mit Preisverlauf.':'Eine Abfrage für alle zusammen. Spart Kontingent, zeigt aber nicht jeden Flughafen und keinen Verlauf von Google.'}${!r.zr&&r.flex?' Dazu '+2*r.flex+' für die Nachbartage.':''}</p>`}</div>
 <button class="ib acc w" id="rS" style="margin-top:20px"${f||job?' disabled':''}>${job?'Suche läuft':f?'Flüge suchen':r.ziel.l?'Günstigsten Flughafen suchen':(r.zr?'Günstigste Tage suchen (':'Flüge suchen (')+abfragen(n)+')'}</button>${f?`<p class="hint" style="margin-top:8px;text-align:center;max-width:none">${f}</p>`:''}
 <h3 class="g" style="margin-top:32px">Reise löschen</h3><div class="box pad"><button class="ib w red hold" id="rX"><span>Halten: Löschen</span></button></div></div>`;
 const on=(s,fn)=>{const e=$(s,v);if(e)e.onclick=fn};
 on('#rV',shSync);on('#rZ',shZiel);on('#zvS',()=>{if(r.zv)aendere({zv:null});else{aendere({zv:{n:'',c:[]}});shZurueck()}});on('#zvO',shZurueck);on('#rU',shUmkreis);on('#rP',()=>shAP());on('#rS',()=>suchen(true));
 if($('#dH'))$('#dH').onchange=e=>{const a=r.hin,x=e.target.value;if(!okIso(x))return aendere({hin:''});aendere({hin:x,...(r.rueck&&r.rueck<x?{rueck:a&&okIso(a)?plus(x,Math.round((dt(r.rueck)-dt(a))/864e5)):''}:{})})};
 if($('#dR'))$('#dR').onchange=e=>aendere({rueck:okIso(e.target.value)?e.target.value:''});
 if(r.zr){const z=r.zr,setz=o=>aendere({zr:{...z,...o}}),q=ferienZu(z),tag=(id,k)=>{const e=$(id,v);e.onchange=()=>{const x=okIso(e.value)?e.value:'';setz({[k]:x,...(k==='von'&&x&&z.bis&&z.bis<x?{bis:''}:{})})}},zahl=(id,k)=>{const e=$(id,v);if(e)e.onchange=()=>{const n=parseInt(e.value.replace(/\D/g,''),10);if(!n){e.value=z[k];return}const x=int(n,1,60);e.blur();setz(k==='min'?{min:x,max:Math.max(x,z.max)}:{max:x,min:Math.min(x,z.min)})}};
  tag('#zV','von');tag('#zB','bis');zahl('#zMi','min');zahl('#zMa','max');
  $$('[data-fe]',v).forEach(b=>b.onclick=()=>{let f=FERIEN.find(f=>f[1]===b.dataset.fe);if(q&&q.an)f=mitWE(f);setz({von:f[1],bis:f[2]})});if($('#zW',v))$('#zW',v).onclick=()=>{const f=q.an?q.f:q.w;setz({von:f[1],bis:f[2]})}}
 $$('[data-k]',v).forEach(b=>b.onclick=()=>{const k=b.dataset.k,x=b.dataset.v;if(k==='zeit'){if(!!+x===!!r.zr)return;const e=erg(),t=passt()&&e.hin;if(+x){const n=r.hin&&r.rueck?int((dt(r.rueck)-dt(r.hin))/864e5+1,1,60):0;aendere({zr:n?{min:n,max:n}:{min:7,max:10},flex:0,modus:'ueber'})}else aendere({zr:null,modus:'genau',...(t?{hin:e.hin,rueck:e.rueck}:{})});return}aendere({[k]:k==='modus'?x:+x,...(k==='stops'&&+x===1?{umMin:0,umMax:0}:{})})});
 $$('[data-st]',v).forEach(b=>b.onclick=()=>{const k=b.dataset.st,d=b.dataset.d;aendere({[k]:r[k]+ +d});const e=$(`[data-st=${k}][data-d="${d}"]`,v);if(e&&!e.disabled)e.focus({preventScroll:true})});
 $$('[data-s]',v).forEach(s=>s.onchange=()=>{const k=s.dataset.s,x=+s.value;s.blur();if(/^z[hr]/.test(k)){const q=k[1]==='h'?'zHin':'zRue',a=[...(r[q]||[0,23])];a[+k[2]]=x;if(a[0]>a[1])k[2]==='0'?a[1]=23:a[0]=0;aendere({[q]:a})}else if(k==='umMin'&&r.umMax&&r.umMax<x)aendere({umMin:x,umMax:0});else if(k==='umMax'&&x&&x<r.umMin)aendere({umMax:x,umMin:0});else aendere({[k]:x})});
 $$('[data-al]',v).forEach(b=>b.onclick=()=>{const c=b.dataset.al;aendere({ohneAl:r.ohneAl.includes(c)?r.ohneAl.filter(x=>x!==c):[...r.ohneAl,c]})});
 $$('[data-ap]',v).forEach(b=>b.onclick=()=>{const c=b.dataset.ap;schalteAP(c);const e=$(`[data-ap=${c}]`,v);if(e)e.focus({preventScroll:true})});
 const d=$('#dM');d.ontoggle=()=>d.open?offenD.add('dM'):offenD.delete('dM');
 if($('#pl'))$('#pl').oninput=e=>{const x=e.target.value.replace(/\D/g,'');if(x!==e.target.value)e.target.value=x;$('#plE').textContent='';if(x.length===5)setzePlz(x,m=>{$('#plE').textContent=m})};
 hold($('#rX'),()=>{const id=r.id,n=r.ziel.n||'Reise';undo(n+' gelöscht',()=>{S.reisen=S.reisen.filter(x=>x.id!==id)})})}
const alleMonat=()=>S.reisen.reduce((a,r)=>a+(r.takt&&kannLos(r)?Math.round(30/r.takt*kosten(r)):0),0);
function aendere(o){const r=R();if(!r)return;const n=cleanR({...r,...o});S.reisen=S.reisen.map(x=>x.id===r.id?n:x);save();draw()}
function schalteAP(c){const aus=!S.aus.includes(c);if(aus)S.aus.push(c);else S.aus=S.aus.filter(x=>x!==c);save();draw();return aus}
function neu(){if(S.reisen.length>=MAXR){toast('Höchstens '+MAXR+' Reisen. Lösch zuerst eine alte.');return}const r=neueR(),a=R();if(a)for(const k of['erw','kin','babS','babL','hand','koffer'])r[k]=a[k];if(a&&a.zr)r.zr={...a.zr};S.reisen.push(r);akt=r.id;LS.set('akt',akt);save();go('Reise');V.Reise.scrollTop=0;shZiel()}
let PLZ=null;
async function setzePlz(x,fe,fertig){try{PLZ=PLZ||await(await fetch('plz.json')).json()}catch(e){fe('Die Liste der Postleitzahlen lädt nicht. Einmal online öffnen.');return}const p=Object.hasOwn(PLZ,x)?PLZ[x]:null;if(!p){fe('Diese Postleitzahl ist nicht bekannt. Nimm eine aus dem Nachbarort.');return}S.home={plz:x,lat:p[0],lon:p[1]};if(document.activeElement)document.activeElement.blur();save();draw();fertig&&fertig()}
function shUmkreis(){openSheet('Umkreis',`<label class="f" for="uP" style="margin-top:0">Postleitzahl</label><input id="uP" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="${esc(S.home.plz)}"><div class="err" id="uE" role="alert"></div><label class="f">Entfernung in Luftlinie</label><div class="chips">${[50,75,100,150,200,250,300].map(k=>`<button class="chip" data-km="${k}" aria-pressed="${S.km===k}">${k} km</button>`).join('')}</div><p class="hint mt" id="uN"></p><button class="ib acc w" id="uO" style="margin-top:14px">Übernehmen</button>`,el=>{
 const n=()=>{$('#uN',el).textContent=S.home.plz?aktive().length+' Flughäfen eingeschaltet, höchstens 15 werden gesucht.':''};n();
 $$('[data-km]',el).forEach(b=>b.onclick=()=>{S.km=+b.dataset.km;save();$$('[data-km]',el).forEach(x=>x.setAttribute('aria-pressed',x===b));n()});
 $('#uO',el).onclick=()=>{const x=$('#uP',el).value.trim();if(x===S.home.plz){closeSheet();return}if(!/^\d{5}$/.test(x)){$('#uE',el).textContent='Gib eine Postleitzahl mit fünf Ziffern ein.';return}setzePlz(x,m=>{$('#uE',el).textContent=m},()=>closeSheet())}})}
function wahl(title,hint,fn,start,mitLand){openSheet(title,`<label class="f" for="zS" style="margin-top:0">${hint}</label><input id="zS" type="search" maxlength="60" autocomplete="off" autocorrect="off" placeholder="z. B. Rom, Mallorca, BKK"><div id="zL" class="mt"></div>`,el=>{const i=$('#zS',el);let l=[];
 const zeig=()=>{const t=i.value.trim();l=t?sucheAP(t,mitLand):start||[];$('#zL',el).innerHTML=l.length?`<div class="box">${l.map((x,k)=>`<button class="li" data-i="${k}"><span class="t"><b>${esc(x.n)}</b><small>${x.l?'Ganzes Land, '+landAP(x.l).length+(landAP(x.l).length===1?' Flughafen':' Flughäfen'):x.g?'Alle Flughäfen: '+x.c.join(', '):x.c.join(', ')}${x.cc&&!x.l?' · '+esc(land(x.cc)):''}</small></span></button>`).join('')}</div>`:t?'<div class="empty"><b>Nichts gefunden</b>Prüf die Schreibweise oder gib das Kürzel des Flughafens ein.</div>':'';
  $$('[data-i]',el).forEach(b=>b.onclick=()=>fn(l[+b.dataset.i]))};i.oninput=()=>{zeig();$('.pn',el).scrollTop=0};zeig();i.focus({preventScroll:true})},'','suche')}
function shZiel(){const b=[];for(const r of[...S.reisen].reverse())if(r.ziel.l){if(!b.some(x=>x.l===r.ziel.l))b.push(landZ(r.ziel.l))}else if(r.ziel.c.length&&!b.some(x=>x.n===r.ziel.n))b.push({n:r.ziel.n,c:r.ziel.c,cc:AX[r.ziel.c[0]]?AX[r.ziel.c[0]][3]:'',g:r.ziel.c.length>1});wahl('Ziel','Stadt, Flughafen oder Land',x=>{aendere({ziel:{n:x.n,c:x.c,...(x.l?{l:x.l}:{})}});closeSheet()},[...b.slice(0,4),...['ES','IT','GR','PT','TR','MA','HR','GB'].filter(l=>!b.slice(0,4).some(x=>x.l===l)).map(landZ)],true)}
function shZurueck(){wahl('Rückflug ab','Stadt, Flughafen oder Insel',x=>{if(R().ziel.c.join()===x.c.join()){toast('Das ist dein Ziel. Dafür brauchst du keinen anderen Ort.');return}aendere({zv:{n:x.n,c:x.c}});closeSheet()})}
function shAP(){wahl('Abflughafen hinzufügen','Stadt oder Flughafen',x=>{for(const c of x.c){if(!S.plus.includes(c)&&!(S.home.plz&&weit(c)<=S.km))S.plus.push(c);S.aus=S.aus.filter(y=>y!==c)}S.plus=S.plus.slice(-15);save();draw();closeSheet()})}
function shReisen(){openSheet('Deine Reisen',`${S.reisen.length?`<div class="box">${[...S.reisen].reverse().map(r=>{const e=E[r.id],b=e&&e.sig===sig(r)?beste(e,r):null;return`<button class="li${r.id===(R()||{}).id?' sel':''}" data-r="${r.id}"><span class="t"><b>${esc((r.ziel.n||'Noch kein Ziel')+(r.zv&&r.zv.n?', zurück ab '+r.zv.n:''))}</b><small>${[zeitraum(r),personen(r)+(personen(r)===1?' Person':' Personen'),r.takt?'wird beobachtet':''].filter(Boolean).join(' · ')}</small></span>${b?`<b class="num">${eur(b.p)}</b>`:''}${r.id===(R()||{}).id?ic('c'):ic('r')}</button>`}).join('')}</div>`:''}<button class="ib acc w" id="rN" style="margin-top:14px">${ic('p')}<span>Neue Reise</span></button>`,el=>{
 $$('[data-r]',el).forEach(b=>b.onclick=()=>{akt=b.dataset.r;LS.set('akt',akt);closeSheet();draw()});$('#rN',el).onclick=()=>{closeSheet(true);neu()}})}
function shKonto(){openSheet('Abfragen',`${K?`<div class="box"><div class="kv"><span>Noch frei</span><b class="num">${K.frei.toLocaleString('de-DE')}</b></div>${K.plan?`<div class="kv"><span>Im Tarif je Monat</span><b class="num">${K.plan.toLocaleString('de-DE')}</b></div>`:''}${K.std?`<div class="kv"><span>Höchstens je Stunde</span><b class="num">${K.std.toLocaleString('de-DE')}</b></div>`:''}<div class="kv"><span>Beobachten, im Monat etwa</span><b class="num">${alleMonat()}</b></div><div class="kv"><span>Stand</span><b>${wann(K.at)}</b></div></div>`:'<p class="hint">Der Stand kommt mit der ersten Suche.</p>'}<p class="hint mt">Jede Suche bei SerpApi zählt: eine je Flughafen und eine je Nachbartag. Der Vergleich der Tage über Kiwi.com, lastminute.com und Skiplagged ist kostenlos. Dieselbe Suche innerhalb einer Stunde ist kostenlos. Für Suchen von Hand hält das Beobachten immer 20 Abfragen frei.</p>`)}
const wann=t=>{const m=Math.round((Date.now()-t)/6e4);return m<2?'gerade eben':m<60?'vor '+m+' min':new Date(t).toLocaleString('de-DE',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})};

/* ---------- Flüge je Flughafen ---------- */
let sortiert='p',auf=new Set();
const LV={low:['g','Günstig'],typical:['x','Üblich'],high:['au','Teuer']};
const FE={schluessel:'Der SerpApi-Schlüssel ist ungültig. Leg das Secret SERPAPI_KEY neu an.',limit:'Das Kontingent bei SerpApi ist aufgebraucht oder das Stundenlimit erreicht.',dienst:'Eine der Preisquellen hat gerade nicht geantwortet. Versuch es später noch einmal.',zeit:'Die Abfrage hat zu lange gedauert. Versuch es noch einmal.',leer:'Keine Flüge mit diesen Wünschen.','kein-schluessel':'Im Daten-Repository fehlt das Secret SERPAPI_KEY.',auftrag:'Die Angaben kamen unvollständig an. Prüf Ziel und Datum.',vorbei:'Der Zeitraum liegt in der Vergangenheit.',vorab:'Kiwi.com hat mit diesen Angaben keinen Flug gefunden.',kiwi:'Kiwi.com ist gerade überlastet und antwortet nicht. An deinen Angaben liegt es nicht. Versuch es in ein paar Minuten noch einmal.',frueh:'Flüge gibt es erst etwa elf Monate vorher.'};
const hm=t=>t?t.slice(11).padStart(5,'0'):'',plusT=(a,b)=>{if(!a||!b)return'';const n=Math.round((dt(b.slice(0,10))-dt(a.slice(0,10)))/864e5);return n>0?' +'+n:''};
const stopT=f=>f.s.length===1?'Direkt':(f.s.length-1)+(f.s.length===2?' Umstieg':' Umstiege')+(f.u.length?' ('+f.u.map(x=>x[0]+' '+dauer(x[1])).join(', ')+')':'');
const airl=f=>[...new Set(f.s.map(x=>x[4]))].join(', ');
/* Zeitstrahl: Flugstücke blau, Umstiege als Lücke mit Kürzel und Wartezeit. Die Länge zeigt die Dauer im Vergleich zum längsten Flug. */
function strahl(f,lg){const um=f.u.reduce((a,x)=>a+x[1],0),n=f.s.length,fl=Math.max(1,(f.d-um)/n);
 return`<span class="zs" style="width:${Math.round(40+60*f.d/Math.max(lg,1))}%">${f.s.map((x,i)=>`<i style="flex:${Math.round(fl)}"></i>${f.u[i]&&i<n-1?`<em style="flex:${Math.max(f.u[i][1],1)}"><b>${f.u[i][0]}</b></em>`:''}`).join('')}</span>`}
const reiheF=(f,c,i,r,lg)=>{const a=f.s[0],z=f.s[f.s.length-1],p=sortiert==='g'?gesamt(c,f.p,r):f.p;return`<button class="fz" data-f="${c}/${i}"><span class="z1"><b>${hm(a[1])} <small>${a[0]}</small></b><span>${dauer(f.d)}</span><b>${hm(z[3])}${plusT(a[1],z[3])} <small>${z[2]}</small></b></span>${strahl(f,lg)}<span class="z2"><small>${f.s.length===1?'Direkt':(f.s.length-1)+(f.s.length===2?' Umstieg':' Umstiege')}<br>${esc(airl(f))}</small><b class="num">${eur(p)}</b></span></button>`};
const laeuft=r=>job&&job.rid===r.id?`<div class="kib"><div class="bl"><span>${esc(job.label)}</span><b class="kpc">${Math.round(fortschritt()*100)} %</b></div><span class="pbx"><i class="kpb" style="width:${fortschritt()*100}%"></i></span><small class="kst">${esc(stufe())}</small><button class="ib kix"${lange()||job.halt?'':' hidden'}>Nicht mehr warten</button></div>`:'';
/* ---------- Gründe: woran lag es, was hilft ---------- */
const STN=['Egal','Direkt','Bis 1','Bis 2'],hT=m=>m?(m%60?m+' min':m/60+' h'):'egal',uhrT=a=>a?a[0]+' bis '+(a[1]===23?'24':a[1])+' Uhr':'egal',zrT=(z,w)=>Array.isArray(z)?spann(z[0],z[1])+(w?', '+tageT({min:z[2],max:z[3]}):''):okIso(z)?kurz(z):'offen';
const KL=['','Economy','Premium Economy','Business','First'],alT=l=>arr(l).map(c=>(AIRL.find(x=>x[0]===c)||[0,c])[1]).join(', ')||'keine';
/* Name und Wert jeder Angabe in der Reihenfolge der Kennung (sig) */
const ANG=[0,['Art',x=>x===2?'Nur hin':'Hin und zurück'],['Zeitraum',x=>zrT(x,1)],['Rückflug',x=>zrT(x)],['Erwachsene',String],['Kinder',String],['Babys mit Sitz',String],['Babys auf dem Schoß',String],['Handgepäck',String],['Umstiege',x=>STN[x]||'Egal'],['Umstieg mindestens',hT],['Umstieg höchstens',hT],['Flugdauer höchstens',hT],['Uhrzeit Hinflug',uhrT],['Uhrzeit Rückflug',uhrT],['Klasse',x=>KL[x]||KL[1]],['Ohne Airlines',alT]];
function geaendert(s,r){const a=altS(s),n=altS(sig(r));return a.length<17?[]:ANG.flatMap((d,i)=>{if(!d||JSON.stringify(a[i])===JSON.stringify(n[i]))return[];try{return[`${d[0]}: vorher ${d[1](a[i])}, jetzt ${d[1](n[i])}`]}catch(x){return[]}})}
const punkte=l=>l.length?`<ul class="bul gr">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
/* Je Tipp: Grund, was damit gefunden wurde, Änderung an der Reise, Beschriftung */
function tipp(t,r){const[k,st,p,a,von,bis]=t,z=p?`, zum Beispiel für etwa ${eur(p)}${a?' ab '+apN(a):''}`:'',u=st>2?0:st+1,f=(g,was,o,b)=>({g,was:was+z+'.',o,b});
 return{stops:()=>f(`„Umstiege: ${STN[r.stops]}“ schließt alle Flüge aus.`,`Mit ${st===1?'einem Umstieg':st+' Umstiegen'} gibt es welche`,{stops:u},u?`Bis ${st} ${st===1?'Umstieg':'Umstiege'} erlauben`:'Alle Umstiege erlauben'),
  umstieg:()=>f('Deine Umstiegszeit schließt alle Flüge aus.','Ohne diese Grenze gibt es welche',{umMin:0,umMax:0},'Jede Umstiegszeit erlauben'),
  dauer:()=>f(`„Flugdauer höchstens ${hT(r.maxD)}“ schließt alle Flüge aus.`,'Längere Flüge gibt es',{maxD:0},'Jede Flugdauer erlauben'),
  uhr:()=>f('Deine Uhrzeiten schließen alle Flüge aus.','Zu anderen Zeiten gibt es welche',{zHin:null,zRue:null},'Jede Uhrzeit erlauben'),
  airl:()=>f('Die ausgeschlossenen Airlines wären die einzigen mit einem passenden Flug.','Mit ihnen gibt es welche',{ohneAl:[]},'Alle Airlines erlauben'),
  hand:()=>f('Mit Handgepäck im Preis gibt es kein Angebot.','Ohne Trolley gibt es welche',{hand:0},'Ohne Trolley suchen'),
  klasse:()=>f(`In der Klasse ${KL[r.klasse]} gibt es kein Angebot.`,'In der Economy gibt es welche',{klasse:1},'Economy nehmen'),
  mehrere:()=>f('Deine Wünsche schließen nur zusammen alle Flüge aus, keiner davon allein.','Ohne diese Wünsche gibt es welche',{stops:0,umMin:0,umMax:0,maxD:0,zHin:null,zRue:null,ohneAl:[],hand:0,klasse:1},'Alle Wünsche zurücksetzen'),
  tage:()=>f(r.zr?`Für ${r.zr.min===r.zr.max?'genau ':''}${tageT(r.zr)} gibt es in diesem Zeitraum keinen Flug.`:'Für genau diese Reisedauer gibt es keinen Flug.',`Mit ${von} bis ${bis} Tagen gibt es welche`,r.zr?{zr:{...r.zr,min:von,max:bis}}:null,`${von} bis ${bis} Tage erlauben`),
  strecke:()=>({g:r.zv&&a?r.zv.c.includes(a)?`Für diese Tage gibt es keinen Rückflug ab ${r.zv.n}, auch ohne deine Wünsche.`:`Für diese Tage gibt es keinen Hinflug nach ${r.ziel.n}, auch ohne deine Wünsche.`:'Kiwi.com kennt für diese Tage keinen Flug ab deinen Flughäfen zu diesem Ziel, auch ohne deine Wünsche.',was:'Schalte weitere Abflughäfen ein, zum Beispiel einen großen wie Frankfurt, oder nimm einen anderen Zeitraum.'})}[k]()}
/* Grund mit Knopf zur Lösung. Die Knöpfe ändern nur die Angaben, gesucht wird erst danach. */
/* Die Texte beschreiben die Angaben der Suche, nicht inzwischen geänderte */
const ausSig=(s,r)=>{const a=altS(s),z=a[2];return a.length<17?r:{...r,zr:Array.isArray(z)?{von:z[0],bis:z[1],min:int(z[2],1,60),max:int(z[3],1,60)}:null,stops:int(a[9],0,3),maxD:int(a[12],0,3000),klasse:int(a[15],1,4)}};
function tippsT(b,jetzt){const gilt=b.sig===sig(jetzt),r=ausSig(b.sig,jetzt);return b.t.map((t,i)=>{const x=tipp(t,r);return`<p class="gr"><b>${i?'Hilft auch:':'Grund:'}</b> ${esc(x.g)} ${esc(x.was)}</p>${gilt&&x.o?`<button class="ib" data-tipp="${i}">${esc(x.b)}</button>`:''}`}).join('')}
/* Ablauf: jede Quelle mit Ergebnis oder dem Grund, warum sie nicht gefragt wurde */
function ablauf(b,r){if(!b||!b.k&&!b.g)return'';const z=(n,t)=>`<div class="zl"><span>${n}<small>${t}</small></span></div>`,mz=(n,a,c)=>n+' '+(n===1?a:c),a=altS(b.sig),hand=a[8]>0,l=[];
 if(b.k)l.push(z('Kiwi.com',`${mz(b.k[0],'Anfrage','Anfragen')}, ${b.k[1]?b.k[1]+' davon fehlgeschlagen, ':''}${mz(b.k[2],'Angebot','Angebote')}${b.k[2]?r.ziel.l?', '+mz(b.k[3],'Flughafen','Flughäfen')+' mit Preis':', '+b.k[3]+' davon passend':''}.${b.k[2]&&!b.k[3]&&!r.zv?' Bei den anderen passten die Tage nicht, oder der Rückflug ging zu einem anderen Flughafen.':''}`));
 if(b.k)l.push(z('lastminute.com',!b.l?'Nicht gefragt, weil es keine Tage zum Gegenprüfen gab.':b.l[2]?`Als Ersatz für Kiwi.com gefragt, ${mz(b.l[1],'Angebot','Angebote')}.`:r.zv?`${mz(b.l[0],'Anfrage','Anfragen')} nach einzelnen Hin- und Rückflügen, ${b.l[1]} mit Treffer.`:`${b.l[1]} von ${b.l[0]} Angeboten bestätigt.`));
 if(b.k&&!r.ziel.l)l.push(z('Skiplagged',!b.s?b.l&&b.l[2]?'Nicht gefragt, weil Kiwi.com ausgefallen ist.':r.zv?'Nicht gefragt, weil der Rückflug woanders startet.':'Nicht gefragt, weil es keine Tage zum Gegenprüfen gab.':hand?'Nicht gefragt, weil es kein Handgepäck kennt.':`${b.s[1]} von ${b.s[0]} Angeboten bestätigt.${b.s[1]<b.s[0]?' Bei den anderen gab es kein normales Ticket oder es war viel teurer.':''}`));
 if(!r.ziel.l)l.push(z('Google Flights',b.g?`${abfragen(b.g[0])}, ${b.g[1]?mz(b.g[1],'Flug','Flüge')+' gezeigt':'kein passender Flug'}.`:['vorab','kiwi'].includes(b.err)?'Nicht gefragt. Ohne passende Tage hätte das nur dein Kontingent verbraucht.':'Kein Ergebnis.'));
 return`<details class="mt" id="dB"${offenD.has('dB')?' open':''}><summary>So lief die Suche<small>${wann(b.at)}</small></summary><div>${l.join('')}</div></details>`}
const fehlerT=r=>{const b=job?null:fl(r);if(!b)return'';const neu=b.sig===sig(r)?[]:geaendert(b.sig,r),vor=E[r.id]&&gleichZ(E[r.id].sig,r);
 return`<div style="margin-bottom:10px">${warn(`<b>${b.err==='vorab'?'Die letzte Suche hat nichts gefunden.':'Die letzte Suche hat nicht geklappt.'}</b> ${b.t.length?'':esc(FE[b.err]||FE.dienst)}${b.err==='vorab'&&!b.t.length?' Erlaube mehr Umstiege oder nimm einen größeren Zeitraum.':''}${b.err==='kiwi'&&!r.ziel.l?' Oder wähl unter Reise bei der Suche „Nur Google“, das kostet mehr Abfragen.':''}${tippsT(b,r)}${b.sig===sig(r)?'':`<p class="gr">Seitdem hast du die Angaben geändert. Such neu.</p>${punkte(neu)}`}${vor?'<p class="gr">Darunter stehen die Preise einer älteren Suche.</p>':''}<button class="ib" data-zu>Zu den Angaben</button>`,1)}${ablauf(b,r)}</div>`};
const leerF=r=>{const f=fehlt(r);return`<div class="empty" style="padding-top:48px"><b>Noch keine Flüge</b>${f||'Für '+esc(r.ziel.n||'dieses Ziel')+' gibt es noch keine Suche. Tippe unten auf die Lupe.'}${E[r.id]&&!gleichZ(E[r.id].sig,r)?' Die Preise für das vorige Ziel sind ausgeblendet.':''}${f?'<button class="ib w" data-zu style="margin-top:18px">Zu den Angaben</button>':''}</div>`};
/* Wünsche, die der Preiskalender nicht kennt */
const ohneKal=r=>{const l=[r.hand?'Handgepäck':'',r.umMin||r.umMax?'Umstiegszeit':'',r.maxD?'Flugdauer':''].filter(Boolean);return l.length?(l.length>1?l.slice(0,-1).join(', ')+' und '+l[l.length-1]+' zählen':l[0]+' zählt')+' erst bei den Flügen, nicht beim Vergleich der Tage.':''};
/* Gewählter Abflughafen in der Flugliste */
let apW='';
const quelle=e=>e.kal.q==='last'?'lastminute.com':e.kal.top.some(x=>x[6])?'Kiwi.com, lastminute.com und Skiplagged':'Kiwi.com und lastminute.com';
const gegen=x=>(x[4]?', '+eur(x[4])+' bei lastminute.com':'')+(x[6]?', etwa '+eur(x[6])+' bei Skiplagged':'');
const kp=x=>{const l=[x[2],x[4],x[6]].filter(Boolean);return l.length?Math.round(l.reduce((a,b)=>a+b)/l.length):0}; /* Schätzung: Mittel der gefundenen Preise */
const tageN=(a,b)=>b?Math.round((dt(b)-dt(a))/864e5)+1:0;
/* Balken: von günstig (niedrig, grün) bis teuer. Die Höhe zeigt den Unterschied, nicht den vollen Preis. */
const stufe01=(p,min,max)=>max>min?Math.min(1,(p-min)/(max-min)):0,gutP=(p,min)=>p<=min*1.05;
const tp=(e,x,hier)=>x[0]===e.hin&&x[1]===e.rueck&&hier?hier.p:kp(x);
/* Reisetage als Säulen. l = [Kennung, Datum, Preis, gewählt, Beschriftung für Vorleser] */
function saeulen(l,k){const P=l.map(x=>x[2]).filter(Boolean),min=Math.min(...P),max=Math.max(...P),eng=l.length>7,mon=eng&&l[0][1].slice(0,7)!==l[l.length-1][1].slice(0,7);
 return`<div class="sl${eng?' eng':''}">${l.map(x=>`<button data-${k}="${x[0]}" aria-pressed="${!!x[3]}" aria-label="${esc(x[4])}"><small class="num">${x[2]&&(!eng||x[3]||x[2]===min)?Math.round(x[2]).toLocaleString('de-DE'):''}</small><i class="${x[2]?gutP(x[2],min)?'good':'':'leer'}" style="height:${x[2]?Math.round(10+46*stufe01(x[2],min,max)):3}px"></i><b>${dt(x[1]).getDate()}.</b><small>${mon?dt(x[1]).toLocaleDateString('de-DE',{month:'short'}).slice(0,3):WT[dt(x[1]).getDay()]}</small></button>`).join('')}</div>`}
function dTage(r,e,hier){const T=new Map(e.kal.tag.map(x=>[x[0],x]));T.set(e.hin,[e.hin,e.rueck,hier?hier.p:0,hier?hier.a:'']);let l=[...T.values()].sort((a,b)=>a[0]<b[0]?-1:1);
 if(l.length>14){const g=l.filter(x=>x[2]).sort((a,b)=>tp(e,a,hier)-tp(e,b,hier)).slice(0,14);if(!g.some(x=>x[0]===e.hin))g[13]=T.get(e.hin);l=g.sort((a,b)=>a[0]<b[0]?-1:1)}
 const vor=e.kal.q!=='kal';
 return`<div class="box pad"><div class="kz1"><span><small>Günstigste Reisetage</small><h2>${WT[dt(e.hin).getDay()]} ${kurz(e.hin)}${e.rueck?' bis '+WT[dt(e.rueck).getDay()]+' '+kurz(e.rueck):''}</h2></span>${e.rueck?`<span class="re"><small>Dauer</small><b>${tageN(e.hin,e.rueck)} Tage</b></span>`:''}</div>
 ${l.length>1?saeulen(l.map(x=>{const p=tp(e,x,hier);return[x[0]+'/'+x[1],x[0],p,x[0]===e.hin,`Hinflug ${lang(x[0])}, ${p?(vor&&x[0]!==e.hin?'etwa ':'')+eur(p):'kein Preis'}`]}),'w'):''}
 <button class="ib w" id="kA" style="margin-top:12px">${ic('k')}<span>Im Kalender vergleichen</span></button></div>`}
const teilT=e=>e.kal.q==='last'?'Kiwi.com hat nicht geantwortet. Verglichen wurde nur eine Auswahl an Tagen bei lastminute.com.':e.kal.teil?(e.b&&e.b.k?e.b.k[1]+' von '+e.b.k[0]+' Anfragen an Kiwi.com schlugen':'Ein Teil der Anfragen an Kiwi.com schlug')+' fehl. Es können günstigere Tage fehlen.':'';
/* Monatsblätter: je Abflugtag ein Balken mit Preis, die gewählte Reise ist als Band markiert */
function shKal(r,e,w){const hier=beste(e,r),vor=e.kal.q!=='kal',n=personen(r),alle=[...e.kal.tag,...e.kal.top,...e.kal.je],find=w=>alle.find(x=>x[0]+'/'+x[1]===w);let wahl=w||e.hin+'/'+e.rueck;
 const T=new Map(e.kal.tag.map(x=>[x[0],x]));if(hier)T.set(e.hin,[e.hin,e.rueck,hier.p,hier.a]);
 const P=[...T.values()].map(x=>tp(e,x,hier)).filter(Boolean),min=Math.min(...P),max=Math.max(...P),tage=[...T.keys()].sort(),heute=iso(new Date());
 const html=()=>{const[a,b]=wahl.split('/'),x=find(wahl),ist=a===e.hin&&b===e.rueck,p=ist&&hier?hier.p:x?kp(x):0,ap=ist&&hier?hier.a:x?x[3]:'',letzt=[tage[tage.length-1],b||a].sort()[1],M=[];for(let d=tage[0].slice(0,8)+'01';d<=letzt;){M.push(d);const y=dt(d);y.setMonth(y.getMonth()+1);d=iso(y)}
  const zelle=d=>{const x=T.get(d),q=x?tp(e,x,hier):0,c=[d===a?'an':'',b&&d===b?'zu':'',b&&d>a&&d<b?'band':'',q?'':'ohne'].filter(Boolean).join(' '),t=dt(d).getDate();
   return q?`<button class="kt ${c}" data-w="${x[0]}/${x[1]}" aria-pressed="${d===a}" aria-label="${lang(d)}, ${eur(q)}"><b>${t}</b><span><i class="${gutP(q,min)?'good':''}" style="height:${Math.round(4+22*stufe01(q,min,max))}px"></i></span><small class="${gutP(q,min)?'good':''}">${Math.round(q).toLocaleString('de-DE')}</small></button>`:`<div class="kt ${c}"><b>${t}</b>${b&&d===b?'<small>zurück</small>':''}</div>`};
  return`${e.kal.je.length>1?`<div class="chips">${[...e.kal.je].sort((x,y)=>kp(x)-kp(y)).map(x=>`<button class="chip" data-w="${x[0]}/${x[1]}" aria-pressed="${wahl===x[0]+'/'+x[1]&&ap===x[3]}">${esc(apK(x[3]))} ${eur(tp(e,x,hier&&hier.a===x[3]?hier:null))}</button>`).join('')}</div>`:''}
  ${M.map(m=>{const v=(dt(m).getDay()+6)%7,z=new Date(dt(m).getFullYear(),dt(m).getMonth()+1,0,12).getDate();const ab=m.slice(0,7)===tage[0].slice(0,7)?Math.max(0,Math.floor((dt(tage[0]).getDate()-1+v)/7)*7-v):0,bis=m.slice(0,7)===letzt.slice(0,7)?Math.min(z,(Math.floor((dt(letzt).getDate()-1+v)/7)+1)*7-v):z;return`<h3 class="g">${dt(m).toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</h3><div class="kg"><em>Mo</em><em>Di</em><em>Mi</em><em>Do</em><em>Fr</em><em>Sa</em><em>So</em>${'<div></div>'.repeat(ab?0:v)}${Array.from({length:bis-ab},(_,i)=>zelle(plus(m,ab+i))).join('')}</div>`}).join('')}
  <p class="hint mt">Preis je Hinflugtag für ${n===1?'eine Person':'alle '+n+' zusammen'}. Je höher der Balken, desto teurer. Tage ohne Balken: kein Angebot gefunden.${vor?' Die Preise sind geschätzt aus '+quelle(e)+(r.zv?', als zwei einzelne Flüge gerechnet':'')+', nur der Preis der gesuchten Tage ist von Google.':''} ${teilT(e)}</p>
  <div class="kf"><div><b>${WT[dt(a).getDay()]} ${kurz(a)}${b?' bis '+WT[dt(b).getDay()]+' '+kurz(b):''}</b><small>${[b?tageN(a,b)+' Tage':'',ap?'ab '+esc(apK(ap)):''].filter(Boolean).join(', ')}</small></div><b class="num">${p?(vor&&!ist?'ca. ':'')+eur(p):''}</b>
  ${ist?'<button class="ib acc w" data-x>Flüge ansehen</button>':!passt()?'<p class="hint">Du hast die Angaben geändert. Such zuerst neu.</p>':a<heute?'':`<button class="ib acc w" id="wJ">Flüge für diese Tage holen (${abfragen(kosten(r,true))})</button>`}</div>`};
 const init=el=>{$$('[data-w]',el).forEach(b=>b.onclick=()=>{const c=b.classList.contains('kt');wahl=b.dataset.w;redrawSheet(html(),init);const z=$(`${c?'.kt':'.chip'}[data-w="${wahl}"]`,el);if(z)z.focus({preventScroll:true})});
  if($('#wJ',el))$('#wJ',el).onclick=()=>{const[a,b]=wahl.split('/');if(job||sendet){toast('Warte kurz, eine Suche läuft noch');return}const q=R(),n=kosten(q,true);closeSheet(true);V.Fluege.scrollTop=0;starte('suche','Sucht Flüge für '+spann(a,b),{reise:paket(q),hin:a,rueck:b},25+n*4)}};
 openSheet('Günstigste Tage',html(),init)}
/* Google kennt für die gewählten Tage keinen Flug, die Vorauswahl schon: zeigen statt leer ausgehen */
function nurVor(e){const x=e.hin&&e.kal.q!=='kal'&&e.kal.top.find(x=>x[0]===e.hin&&x[1]===e.rueck);if(x&&e.kal.q==='paar')return`<div class="mt">${warn(`<b>${esc(apN(x[3]))}: etwa ${eur(x[2])} als zwei einzelne Flüge.</b> Google Flights zeigt für diese Tage keine gemeinsame Buchung.${x[5]?'<br>'+ext(x[5],ic('e')+'<span>Hinflug bei Kiwi.com</span>'):''}${x[7]?ext(x[7],ic('e')+'<span>Rückflug bei Kiwi.com</span>'):''}`)}</div>`;return x?`<div class="mt">${warn(`<b>${esc(apN(x[3]))}: ${eur(x[2])} bei ${e.kal.q==='last'?'lastminute.com':'Kiwi.com'}</b>${gegen(x)}. Google Flights zeigt für diese Tage keinen passenden Flug. Das passiert zum Beispiel, wenn Hin- und Rückflug von verschiedenen Airlines kommen. Tippe oben auf andere Tage oder sieh dir das Angebot an.${x[5]?'<br>'+ext(x[5],ic('e')+'<span>Bei Kiwi.com ansehen</span>'):''}`)}</div>`:''}
function dFluege(){const v=$('#vFluege');let r=R();if(!r){v.innerHTML=`<div class="in">${leerR()}</div>`;leerK(v);return}const e=erg();
 if(!e){v.innerHTML=`<div class="in">${laeuft(r)}${fehlerT(r)}${job&&job.rid===r.id||fl(r)?'':leerF(r)}</div>`;leerK(v);return}
 if(e.land){dLand(r,e,v);return}
 r=zuErg(r,e);const g=sortiert==='g',wert=(c,x)=>g?gesamt(c,x.p,r):x.p,l=sicht(e.ab,r).sort(([a,x],[b,y])=>!x.p-!y.p||(x.p?wert(a,x)-wert(b,y):0)),n=personen(r);
 const mit=l.filter(x=>x[1].p),ohne=l.filter(x=>!x[1].p),hier=beste(e,r),tage=e.tage.length?[...e.tage,{d:0,hin:hier?hier.x.f[0].hin:r.hin,rueck:hier?hier.x.f[0].rueck:r.rueck,p:hier?hier.p:0,von:hier?hier.a:''}].sort((a,b)=>a.d-b.d):[];
 const akA=mit.find(x=>x[0]===apW)||mit[0],c=akA&&akA[0],x=akA&&akA[1],F=x?[...x.f.entries()].sort((a,b)=>sortiert==='d'?a[1].d-b[1].d||a[1].p-b[1].p:a[1].p-b[1].p):[],zahl=auf.has(c)?F.length:3,lg=Math.max(1,...F.map(y=>y[1].d)),maxA=Math.max(1,...mit.map(([a,y])=>gesamt(a,y.p,r))),gilt=passt(),alt=x&&x.alt;
 const nicht=r.ab.filter(a=>!e.ab[a]);
 v.innerHTML=`<div class="in">${laeuft(r)}${fehlerT(r)}${gilt?'':`<div style="margin-bottom:10px">${warn('Diese Preise gehören noch zu deinen alten Angaben. Such neu, damit sie stimmen.'+punkte(geaendert(e.sig,R())))}</div>`}
 ${e.alarm&&Date.now()-e.alarm.at<3*864e5?`<div style="margin-bottom:10px">${warn(`<b>${eur(e.alarm.p)} ab ${esc(apN(e.alarm.von))}</b> wurde am ${new Date(e.alarm.at).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'})} gemeldet. ${esc(e.alarm.grund)}`)}</div>`:''}
 ${e.hin?dTage(r,e,hier):''}${tage.length?`<div class="box pad"><div class="kz1"><span><small>Reisetage verschieben</small><h2>${spann(tage.find(t=>!t.d).hin,tage.find(t=>!t.d).rueck)}</h2></span></div>${saeulen(tage.map(t=>[t.d,t.hin,t.p,!t.d,`${spann(t.hin,t.rueck)}, ${t.p?eur(t.p):'kein Preis'}`]),'d')}</div>`:''}
 ${mit.length?`<h3 class="g">Abflughafen wählen<span>für ${n===1?'eine Person':'alle '+n}</span></h3><div class="box">${mit.map(([a,y])=>{const an=fahrt(a,r)+kofferP(r);return`<button class="apz" data-a="${a}" aria-pressed="${a===c}"><span class="z1"><b>${esc(apN(a))}</b><b class="num${wert(a,y)===wert(mit[0][0],mit[0][1])?' good':''}">${eur(wert(a,y))}</b></span><span class="bk"><i style="width:${(100*y.p/maxA).toFixed(1)}%"></i><i class="an" style="width:${(100*an/maxA).toFixed(1)}%"></i></span><small>${[weit(a)!==null?weit(a)+' km entfernt':a,an?g?'davon etwa '+eur(an)+(kofferP(r)?' Fahrt und Koffer':' Fahrt'):'mit Anfahrt etwa '+eur(y.p+an):''].filter(Boolean).join(', ')}</small></button>`}).join('')}</div>
 <h3 class="g" style="flex-wrap:wrap">Flüge ab ${esc(apN(c))}${LV[x.lv]?`<i class="tg ${LV[x.lv][0]}" style="font-style:normal;margin:0 0 0 auto">${LV[x.lv][1]}${x.sp?', sonst '+x.sp[0].toLocaleString('de-DE')+' bis '+x.sp[1].toLocaleString('de-DE')+' €':''}</i>`:''}</h3>
 ${F.length>1?seg('so',sortiert==='d'?'d':g?'g':'p',[[g?'g':'p','Günstigste zuerst'],['d','Kürzeste zuerst']],'Sortieren'):''}
 <div class="box" style="margin-top:10px">${F.slice(0,zahl).map(([i,y])=>reiheF(y,c,i,r,lg)).join('')}${F.length>3?`<button class="mehr" data-m="${c}">${auf.has(c)?'Weniger zeigen':(F.length-3)+' weitere zeigen'}</button>`:''}</div>
 <p class="hint" style="margin:10px 4px 0">${alt?'Stand '+wann(alt)+', die neue Abfrage schlug fehl':'Stand '+wann(e.at)}. ${r.art===1?r.zv?`Gezeigt ist der Hinflug, der Preis gilt mit Rückflug ab ${esc(r.zv.n)}.`:'Gezeigt ist der Hinflug, der Preis gilt mit Rückflug.':'Preis nur für den Hinflug.'}</p>`:nurVor(e)}
 ${!mit.length&&!nurVor(e)&&gilt&&!ohne.some(x=>x[1].err&&x[1].err!=='leer')?`<div class="mt">${warn((e.b&&e.b.t.length?tippsT(e.b,R()):'Mit deinen Wünschen gibt es keinen Flug. Erlaube mehr Umstiege oder nimm eine längere Umstiegszeit und Reisedauer.')+'<button class="ib" data-zu>Zu den Angaben</button>')}</div>`:''}
 ${mit.length&&gilt?beob(R()):''}
 ${ohne.length||nicht.length?`<details id="dO"${offenD.has('dO')?' open':''}><summary>Ohne Angebot<small>${esc([...ohne.map(x=>x[0]),...nicht].map(apK).join(', '))}</small></summary><div>${ohne.map(([a,y])=>`<div class="zl"><span>${esc(apN(a))}<small>${esc(y.err?FE[y.err]:!mit.length?'Google zeigt für diese Tage keinen passenden Flug.':e.modus!=='genau'?'In der gemeinsamen Abfrage nicht dabei. Für eine eigene Abfrage „Je Flughafen“ wählen.':FE.leer)}</small></span>${S.aus.includes(a)?'<small class="tg x">Aus</small>':`<button class="ib" data-aus="${a}">Weglassen</button>`}</div>`).join('')}${nicht.map(a=>`<div class="zl"><span>${esc(apN(a))}<small>Noch nicht gesucht</small></span></div>`).join('')}</div></details>`:''}${fl(R())?'':ablauf(e.b,r)}</div>`;
 leerK(v);$$('[data-k]',v).forEach(b=>b.onclick=()=>{sortiert=b.dataset.v;draw()});$$('[data-m]',v).forEach(b=>b.onclick=()=>{const c=b.dataset.m;auf.has(c)?auf.delete(c):auf.add(c);draw()});
 $$('[data-aus]',v).forEach(b=>b.onclick=()=>{const c=b.dataset.aus;undo(apN(c)+' wird nicht mehr gesucht',()=>{if(!S.aus.includes(c))S.aus.push(c)})});
 $$('[data-a]',v).forEach(b=>b.onclick=()=>{apW=b.dataset.a;draw();const z=$(`[data-a=${apW}]`,v);if(z)z.focus({preventScroll:true})});
 $$('[data-f]',v).forEach(b=>b.onclick=()=>{const[c,i]=b.dataset.f.split('/');shFlug(c,erg().ab[c].f[+i])});
 $$('[data-w]',v).forEach(b=>b.onclick=()=>shKal(r,e,b.dataset.w));if($('#kA',v))$('#kA',v).onclick=()=>shKal(r,e);
 $$('[data-d]',v).forEach(b=>b.onclick=()=>{const t=tage.find(t=>t.d===+b.dataset.d);if(t&&t.d)shTag(t)})}

/* ---------- Beobachten: erst nach der Suche, auf Wunsch ---------- */
const taktT=n=>n===1?'jeden Tag':n===7?'jede Woche':'alle '+n+' Tage';
function beob(r){if(!r.takt)return`<button class="ib w mt" data-beo>${ic('b')}<span>Diesen Preis beobachten</span></button>`;const am=AU[r.id]?AU[r.id]+r.takt*864e5:0;
 return`<div class="box mt"><button class="li" data-beo>${ic('b')}<span class="t"><b>Wird beobachtet</b><small>${AU.halt?'Pausiert: Das Kontingent reicht nicht, 20 Abfragen bleiben für Suchen von Hand frei.':'Sucht '+taktT(r.takt)+(am>Date.now()?', nächste Suche am '+new Date(am).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'}):'')+(r.wunsch?'. Wunschpreis '+eur(r.wunsch):'')}</small></span>${ic('r')}</button></div>`}
function shBeob(){const r=R();if(!r)return;let t=r.takt||3,w=r.wunsch||'';const n=kosten(r),lies=el=>w=int($('#wu',el).value.replace(/\D/g,''),0,99999)||'',html=()=>{const mon=Math.round(30/t*n),rest=S.reisen.reduce((a,x)=>a+(x.id!==r.id&&x.takt&&kannLos(x)?Math.round(30/x.takt*kosten(x)):0),0);return`<p class="hint">Die App sucht dann von selbst und zeichnet den Verlauf. Wird es günstig, bekommst du eine Mail von GitHub: bei deinem Wunschpreis oder 20 % unter dem mittleren Preis.</p>
  <label class="f">Wie oft suchen?</label>${seg('takt',t,[[1,'Jeden Tag'],[3,'Alle 3 Tage'],[7,'Jede Woche']],'Wie oft suchen')}<p class="hint" style="margin-top:8px">${n?`Braucht etwa ${abfragen(mon)} im Monat${K&&K.plan?' von '+K.plan:''}.`:'Kostet keine Abfragen.'}</p>${n&&K&&K.plan&&mon+rest>K.plan-20?`<p class="err">Alle beobachteten Reisen zusammen brauchen ${mon+rest} im Monat, mehr als dein Kontingent hergibt. Such seltener.</p>`:''}
  <label class="f" for="wu">Wunschpreis für alle zusammen in €, freiwillig</label><input id="wu" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="Ohne Wunschpreis" value="${w}">
  <button class="ib acc w" id="bJ" style="margin-top:14px">${r.takt?'Speichern':'Beobachten'}</button>${r.takt?'<button class="ib w" id="bN" style="margin-top:8px">Nicht mehr beobachten</button>':''}`};
 const init=el=>{$$('[data-k]',el).forEach(b=>b.onclick=()=>{lies(el);t=+b.dataset.v;redrawSheet(html(),init)});
  $('#bJ',el).onclick=()=>{lies(el);aendere({takt:t,wunsch:w||0});closeSheet();toast('Wird beobachtet, '+taktT(t))};if($('#bN',el))$('#bN',el).onclick=()=>{aendere({takt:0});closeSheet();toast('Wird nicht mehr beobachtet')}};
 openSheet('Preis beobachten',html(),init)}
/* ---------- Ganzes Land: welcher Flughafen ist am günstigsten? ---------- */
const lp=x=>x.l?Math.min(x.k,x.l):x.k,ortN=x=>x.ort||apN(x.z),stT=n=>n?n+(n===1?' Umstieg':' Umstiege'):'Direkt';
const landC=e=>{try{return String(arr(JSON.parse(e.sig)[0])[0]||'')}catch(x){return''}};
const landL=(r,e)=>{const l=landC(e);return e.land.filter(x=>r.ab.includes(x.a)&&(!AX[x.z]||AX[x.z][3]===l))};
function dLand(r0,e,v){const l=landC(e),r=zuErg(r0,e),wert=x=>sortiert==='g'?gesamt(x.a,lp(x),r):sortiert==='d'?x.d:lp(x),L=landL(r,e).sort((a,b)=>wert(a)-wert(b)||lp(a)-lp(b)),p=x=>sortiert==='g'?gesamt(x.a,lp(x),r):lp(x),best=Math.min(...L.map(p)),rest=landAP(l).filter(a=>!L.some(x=>x.z===a[0]));
 const passtL=passt(),n=personen(r);
 v.innerHTML=`<div class="in">${laeuft(r0)}${fehlerT(r0)}${seg('so',sortiert,[['p','Preis'],['g','Mit Anfahrt'],['d','Dauer']],'Sortieren')}
 ${passtL?'':`<div style="margin-top:10px">${warn('Diese Preise gehören noch zu deinen alten Angaben. Such neu, damit sie stimmen.'+punkte(geaendert(e.sig,r0)))}</div>`}
 ${L.length?`<h3 class="g">${esc(land(l))}: ${L.length===1?'ein Flughafen':L.length+' Flughäfen'} im Vergleich</h3><div class="box">${L.map((x,i)=>`<button class="li" data-l="${x.z}"><span class="t"><b>${esc(ortN(x))} (${x.z})</b><small>ab ${esc(apK(x.a))}, ${spann(x.hin,x.rueck)}${x.zu!==x.a?', zurück nach '+esc(apK(x.zu)):''}<br>${esc(x.air)}${x.air?' · ':''}${stT(x.st)}</small></span><span class="pr"><b class="num${p(x)===best?' good':''}">${eur(p(x))}</b>${n>1?`<small>${eur(p(x)/n)} p. P.</small>`:''}</span></button>`).join('')}</div>
 <p class="hint" style="margin:10px 4px 0">Stand ${wann(e.at)}. Preise für ${n===1?'eine Person':'alle '+n+' zusammen'}, ${r.art===1?'hin und zurück':'nur hin'}, laut Kiwi.com und lastminute.com.${e.teil?' Ein Teil der Anfragen ist fehlgeschlagen, es können günstigere Angebote fehlen.':''}</p>${fl(r0)?'':ablauf(e.b,r)}`:`<div class="empty" style="padding-top:32px"><b>Kein Angebot ab deinen Flughäfen</b>Schalte mehr Abflughäfen ein oder such noch einmal.</div>`}
 ${rest.length?`<details><summary>Ohne Treffer<small>${rest.length}</small></summary><div><p class="hint">Für diese Flughäfen war kein Angebot dabei. Kiwi.com nennt nur die günstigsten Ziele und je Stadt ein Angebot. Ein Ziel, das dir wichtig ist, kannst du einzeln suchen.</p><p class="hint" style="margin-top:8px">${rest.slice(0,80).map(a=>esc(a[1])).join(', ')}${rest.length>80?' und '+(rest.length-80)+' weitere':''}</p></div></details>`:''}</div>`;
 leerK(v);$$('[data-k]',v).forEach(b=>b.onclick=()=>{sortiert=b.dataset.v;draw()});$$('[data-l]',v).forEach(b=>b.onclick=()=>shLand(r,L.find(x=>x.z===b.dataset.l)))}
function shLand(r,x){const an=fahrt(x.a,r),ko=kofferP(r),n=personen(r),kv=(a,b)=>`<div class="kv"><span>${a}</span><b class="num">${b}</b></div>`;
 openSheet(ortN(x)+' ('+x.z+')',`<div class="box">${kv('Abflug ab',esc(apN(x.a)))}${x.zu!==x.a?kv('Rückflug nach',esc(apN(x.zu))):''}${kv('Hinflug',lang(x.hin))}${x.rueck?kv('Rückflug',lang(x.rueck)):''}${kv('Umstiege',stT(x.st))}${x.d?kv('Dauer Hinflug',dauer(x.d)):''}</div>
 <div class="box">${kv('Kiwi.com',eur(x.k))}${x.l?kv('lastminute.com',eur(x.l)):''}${ko?kv(r.koffer+' × Aufgabegepäck, geschätzt',eur(ko)):''}${an?kv('Fahrt zum Flughafen, geschätzt',eur(an)):''}${an||ko?`<div class="kv sum"><span>Zusammen etwa</span><b class="num">${eur(gesamt(x.a,lp(x),r))}</b></div>`:''}</div>
 ${x.zu!==x.a?`<p class="hint mt">Achtung, der Rückflug landet nicht dort, wo du gestartet bist.</p>`:''}
 <button class="ib acc w mt" id="lG">Flüge bei Google holen (1 Abfrage)</button>${x.u?ext(x.u,ic('e')+'<span>Bei Kiwi.com ansehen</span>','ib w mt'):''}<p class="hint mt">Legt eine eigene Reise nach ${esc(ortN(x))} mit diesen Tagen an. Der Vergleich im Land bleibt erhalten.</p>`,el=>{$('#lG',el).onclick=()=>zuZiel(x)})}
/* Aus einem Treffer im Land eine eigene Reise mit festen Tagen machen und suchen */
function zuZiel(x){if(job||sendet){toast('Warte kurz, eine Suche läuft noch');return}const a=R();let r=S.reisen.find(y=>!y.zr&&!y.ziel.l&&y.ziel.c.join()===x.z&&y.hin===x.hin&&(y.art===2||y.rueck===x.rueck)&&y.art===a.art);
 if(!r){if(S.reisen.length>=MAXR){toast('Höchstens '+MAXR+' Reisen. Lösch zuerst eine alte.');return}r=cleanR({...a,id:neueR().id,ziel:{n:ortN(x),c:[x.z]},zv:null,zr:null,hin:x.hin,rueck:x.rueck,flex:0,modus:'ueber',takt:0,wunsch:0});S.reisen.push(r)}
 akt=r.id;LS.set('akt',akt);save();closeSheet(true);V.Fluege.scrollTop=0;go('Fluege');suchen(true)}
const WT=['So','Mo','Di','Mi','Do','Fr','Sa'];
const leerR=()=>'<div class="empty" style="padding-top:48px"><b>Noch keine Reise</b>Leg zuerst fest, wohin es gehen soll.<button class="ib w" data-zu style="margin-top:18px">Reise anlegen</button></div>';
function leerK(v){const d=$('#dB',v);if(d)d.ontoggle=()=>d.open?offenD.add('dB'):offenD.delete('dB');
 $$('[data-tipp]',v).forEach(b=>b.onclick=()=>{const r=R(),q=fl(r)||(erg()||{}).b,t=q&&q.t[+b.dataset.tipp],x=t&&tipp(t,r);if(!x||!x.o)return;aendere(x.o);toastAct('Geändert. Jetzt neu suchen?','Suchen',()=>{if(R()&&R().id===r.id)suchen()})});
 for(const x of['dO'])if($('#'+x,v))$('#'+x,v).ontoggle=e=>e.target.open?offenD.add(x):offenD.delete(x);$$('[data-beo]',v).forEach(b=>b.onclick=shBeob);
 $$('[data-zu]',v).forEach(b=>b.onclick=()=>R()?go('Reise'):neu());$$('.kix',v).forEach(b=>b.onclick=abbrechen)}
function shTag(t){openSheet(lang(t.hin)+(t.rueck?' bis '+lang(t.rueck):''),`<p class="hint">${t.p?`Ab ${eur(t.p)}, günstigster Abflug ${esc(apN(t.von))}.`:esc(FE[t.err||'leer'])} Übernimm die Tage, um alle Flughäfen einzeln zu vergleichen.</p><button class="ib acc w" id="tU" style="margin-top:14px">Diese Tage übernehmen</button>${t.u?ext(t.u,ic('e')+'<span>Bei Google Flights ansehen</span>','ib w mt'):''}`,el=>{$('#tU',el).onclick=()=>{aendere({hin:t.hin,...(t.rueck?{rueck:t.rueck}:{})});closeSheet();toast('Übernommen. Such jetzt neu, dann siehst du die Preise je Flughafen.')}})}
const strecke=f=>f.s.map((x,i)=>`<div class="sg"><span class="ln"><i></i><i></i></span><div><b>${hm(x[1])} ${esc(apN(x[0]))} (${x[0]})</b><small>${esc(x[4])} ${esc(x[5])}</small><b>${hm(x[3])}${plusT(f.s[0][1],x[3])} ${esc(apN(x[2]))} (${x[2]})</b></div></div>${f.u[i]?`<div class="um${f.u[i][1]>=60&&f.u[i][1]<=300&&!f.u[i][2]?' ok':''}">${dauer(f.u[i][1])} Umstieg in ${esc(apN(f.u[i][0]))}${f.u[i][2]?', über Nacht':f.u[i][1]<60?', sehr knapp':f.u[i][1]>300?', sehr lang':''}</div>`:''}`).join('');
const RU=new Map(); /* Rückflüge je Hinflug */
function shFlug(c,f){const e=erg(),r=zuErg(R(),e),gilt=passt(),an=fahrt(c,r),ko=kofferP(r),u=e.ab[c].u,html=()=>{const rueckE=RU.get(f.t);return`<p class="hint">${f.hin?lang(f.hin):''} · ${dauer(f.d)}${f.c!==null?` · ${f.c===0?'übliche':Math.abs(f.c)+' % '+(f.c<0?'weniger':'mehr')} Emissionen`:''}</p>${strecke(f)}
 <div class="box" style="margin-top:8px"><div class="kv"><span>${r.art===1?r.zv?'Hinflug und Rückflug ab '+esc(r.zv.n):'Hin- und Rückflug':'Flug'}${personen(r)>1?', '+personen(r)+' Personen':''}</span><b class="num">${eur(f.p)}</b></div>${ko?`<div class="kv"><span>${r.koffer} × Aufgabegepäck, geschätzt</span><b class="num">${eur(ko)}</b></div>`:''}${an?`<div class="kv"><span>Fahrt zum Flughafen, geschätzt</span><b class="num">${eur(an)}</b></div>`:''}${an||ko?`<div class="kv sum"><span>Zusammen etwa</span><b class="num">${eur(gesamt(c,f.p,r))}</b></div>`:''}</div>
 ${f.t?`<h3 class="g">Rückflüge${f.rueck?' am '+lang(f.rueck):''}</h3>${job&&job.art==='rueck'&&job.t===f.t?laeuft(r):rueckE?rueckE.length?`<div class="box">${rueckE.map(x=>`<div class="li fest"><span class="t"><b>${hm(x.s[0][1])} bis ${hm(x.s[x.s.length-1][3])}${plusT(x.s[0][1],x.s[x.s.length-1][3])}</b><small>${r.zv?x.s[0][0]+' nach '+x.s[x.s.length-1][2]+' · ':''}${esc(airl(x))} · ${dauer(x.d)}<br>${esc(stopT(x))}</small></span><b class="num">${eur(x.p)}</b></div>`).join('')}</div><p class="hint" style="margin-top:6px">Preise gelten für Hin- und Rückflug zusammen.</p>`:'<p class="hint">Keine passenden Rückflüge gefunden.</p>':gilt?`<button class="ib w" id="fR">Rückflüge zeigen (1 Abfrage)</button>`:'<p class="hint">Du hast die Angaben geändert. Such zuerst neu, dann lassen sich die Rückflüge laden.</p>'}`:''}
 ${u?ext(u,ic('e')+'<span>Bei Google Flights öffnen</span>','ib acc w mt'):''}<p class="hint mt">Vor dem Buchen auch auf der Seite der Airline nachsehen. Gepäck und Sitzplatz kosten dort oft extra.</p>`};
 const init=el=>{const b=$('#fR',el);if(b)b.onclick=()=>starte('rueck','Sucht Rückflüge',{reise:paket(r),t:f.t,von:c,hin:f.hin,rueck:f.rueck},25);$$('.kix',el).forEach(x=>x.onclick=abbrechen)};
 openSheet(apN(c)+' nach '+(AX[f.s[f.s.length-1][2]]?apN(f.s[f.s.length-1][2]):r.ziel.n),html(),init);sheet.neu=()=>redrawSheet(html(),init)}

/* ---------- Preisverlauf je Flughafen ---------- */
let spanne=60;
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2:0};
let vW='';
function dVerlauf(){const v=$('#vVerlauf'),r=R(),e=erg();if(!r||!e){v.innerHTML=`<div class="in">${!r?leerR():laeuft(r)||leerF(r).replace('Noch keine Flüge','Noch kein Verlauf')}</div>`;leerK(v);return}
 const seit=spanne?Date.now()/1000-spanne*86400:0,alle=sicht(e.verlauf,r).map(([c,x])=>({c,x:e.ab[c]||{},roh:x,g:x.g.filter(p=>p[0]>=seit),e:x.e.filter(p=>p[0]>=seit)})).filter(x=>x.roh.g.length+x.roh.e.length),letzte=x=>x.x.p||(x.roh.e[x.roh.e.length-1]||x.roh.g[x.roh.g.length-1])[1];alle.sort((a,b)=>letzte(a)-letzte(b));
 if(!alle.length){v.innerHTML=`<div class="in">${laeuft(r)}<div class="empty" style="padding-top:48px"><b>Noch kein Verlauf</b>Er entsteht, sobald eine Suche Preise gefunden hat.</div></div>`;leerK(v);return}
 const x=alle.find(x=>x.c===vW)||alle[0],W=[...x.g,...x.e],w=W.map(p=>p[1]),j=letzte(x),m=med(w),d=m?Math.round(100*(j/m-1)):0,viel=w.length>=10,einz=w.length<2||Math.max(...W.map(p=>p[0]))-Math.min(...W.map(p=>p[0]))<2*86400,holbar=!r.zv&&!e.land&&!x.roh.g.length&&!x.roh.x&&passt();
 const jetzt=Math.round(Date.now()/1000),xs=W.map(p=>p[0]),x0=einz?jetzt-(spanne||30)*86400:Math.min(...xs),x1=einz?jetzt:Math.max(...xs,x0+86400);
 v.innerHTML=`<div class="in">${laeuft(r)}${passt()?'':`<div style="margin-bottom:10px">${warn('Dieser Verlauf gehört noch zu deinen alten Angaben. Such neu, damit er stimmt.')}</div>`}
 ${alle.length>1?`<div class="chips" role="group" aria-label="Abflughafen">${alle.map(y=>`<button class="chip" data-va="${y.c}" aria-pressed="${y===x}">${esc(apK(y.c))}</button>`).join('')}</div>`:''}
 <div class="box mt"><div class="aph"><span><h2>Preisverlauf ab ${esc(apN(x.c))}</h2><small>${viel?d<=-3?`${-d} % unter dem mittleren Preis`:d>=3?`${d} % über dem mittleren Preis`:'Auf dem mittleren Preis':w.length===1?'Bisher ein Preis':w.length+' Preise bisher'}</small></span><span class="re"><small>zuletzt</small><b${viel&&d<=-20?' style="color:var(--ok)"':''}>${eur(j)}</b></span></div>
 <div class="ch gross" data-c="${x.c}"><div class="wert"></div><svg class="c" role="img" aria-label="Preisverlauf ab ${esc(apN(x.c))}, zuletzt ${eur(j)}"></svg></div>
 ${einz?'':`<div class="kz"><div><small>Tiefster</small><b>${eur(Math.min(...w))}</b></div><div><small>Mittlerer</small><b>${eur(m)}</b></div><div><small>Höchster</small><b>${eur(Math.max(...w))}</b></div></div>`}
 <div style="padding:0 16px 16px">${seg('sp',spanne,[[30,'30 Tage'],[60,'60 Tage'],[0,'Alles']],'Zeitraum')}<div class="leg">${x.g.length?'<span><i></i>Verlauf laut Google</span>':''}<span><i class="pt"></i>Eigene Suchen</span>${x.x.sp?'<span><i class="bd"></i>Übliche Spanne</span>':''}</div></div></div>
 ${einz?`<p class="hint" style="margin:12px 4px 0">Die Linie wächst mit jeder Suche. ${holbar?'Google kennt für viele Strecken die letzten 60 Tage, die kannst du sofort holen.':r.zv?'Für Reisen mit anderem Rückflugort liefert Google keinen früheren Verlauf.':x.roh.x?'Google kennt für diese Strecke keinen früheren Verlauf.':''}${r.takt?'':' Am einfachsten wächst sie, wenn du den Preis beobachten lässt.'}</p>`:''}
 ${holbar?`<button class="ib${einz?' acc':''} w mt" id="vG"${job?' disabled':''}>Verlauf von Google holen (1 Abfrage)</button>`:''}${beob(r)}
 <details><summary>Werte als Tabelle</summary><div><table class="tb1">${[...x.g.map(p=>[...p,'']),...x.e.map(p=>[...p,'eigene Suche'])].sort((a,b)=>b[0]-a[0]).slice(0,30).map(p=>`<tr><td>${new Date(p[0]*1000).toLocaleDateString('de-DE',{day:'numeric',month:'short'})}${p[2]?', '+p[2]:''}</td><td>${eur(p[1])}</td></tr>`).join('')}</table></div></details></div>`;
 leerK(v);$$('[data-k]',v).forEach(b=>b.onclick=()=>{spanne=+b.dataset.v;draw()});$$('[data-va]',v).forEach(b=>b.onclick=()=>{vW=b.dataset.va;draw()});
 if($('#vG',v))$('#vG',v).onclick=()=>starte('verlauf','Holt den Verlauf ab '+apN(x.c),{reise:paket(r),von:x.c},25);
 const Y=w.length?w:[j],Ym=(Math.min(...Y)+Math.max(...Y))/2;bild($('.ch',v),x,x0,x1,skala(Math.min(...Y,Ym*.95),Math.max(...Y,Ym*1.05))) /* kleine Schwankungen nicht aufblasen */}
/* Gleiche Zeitachse für alle. Die Preisachse richtet sich nach dem Flughafen, sonst drückt ein teurer die anderen platt */
function skala(a,b){const r=Math.max(b-a,20),s=[10,20,25,50,100,200,250,500,1000,2000,5000].find(s=>r/s<=3)||1e4,lo=Math.max(0,Math.floor((a-r*.08)/s)*s),hi=Math.ceil((b+r*.08)/s)*s,t=[];for(let i=lo;i<=hi;i+=s)t.push(i);return{lo,hi,t}}
function bild(el,d,x0,x1,Y){const s=$('svg',el),W=s.clientWidth||320,H=s.clientHeight||132,L=44,Rr=8,T=8,B=20,px=t=>L+(t-x0)/(x1-x0)*(W-L-Rr),py=p=>T+(1-(p-Y.lo)/(Y.hi-Y.lo))*(H-T-B),tag=t=>new Date(t*1000).toLocaleDateString('de-DE',{day:'numeric',month:'short'}),n=x=>x.toFixed(1);
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);const sp=d.x.sp,g=d.g;
 s.innerHTML=(sp&&sp[1]>Y.lo&&sp[0]<Y.hi?`<rect x="${L}" width="${W-L-Rr}" y="${n(py(Math.min(sp[1],Y.hi)))}" height="${n(Math.max(2,py(Math.max(sp[0],Y.lo))-py(Math.min(sp[1],Y.hi))))}" fill="#6cb8ff" opacity=".14"/>`:'')
  +Y.t.map(t=>`<line x1="${L}" x2="${W-Rr}" y1="${n(py(t))}" y2="${n(py(t))}" stroke="#ffffff14"/><text x="${L-6}" y="${n(py(t)+4)}" text-anchor="end">${t.toLocaleString('de-DE')}</text>`).join('')+`<text x="${L}" y="${H-3}">${tag(x0)}</text><text x="${W-Rr}" y="${H-3}" text-anchor="end">${tag(x1)}</text>`
  +(g.length>1?`<polyline points="${g.map(p=>n(px(p[0]))+','+n(py(p[1]))).join(' ')}" fill="none" stroke="#6cb8ff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`:g.length?`<circle cx="${n(px(g[0][0]))}" cy="${n(py(g[0][1]))}" r="4" fill="#6cb8ff"/>`:'')
  +(g.length+d.e.length===1?`<line x1="${L}" x2="${W-Rr}" y1="${n(py([...g,...d.e][0][1]))}" y2="${n(py([...g,...d.e][0][1]))}" stroke="#6cb8ff" stroke-dasharray="3 6" opacity=".6"/>`:'')+(d.e.length>1?`<polyline points="${d.e.map(p=>n(px(p[0]))+','+n(py(p[1]))).join(' ')}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linejoin="round"/>`:'')+d.e.map(p=>`<circle cx="${n(px(p[0]))}" cy="${n(py(p[1]))}" r="4" fill="#fff" stroke="#17171c" stroke-width="2"/>`).join('')+'<g class="k" visibility="hidden"><line y1="'+T+'" y2="'+(H-B)+'" stroke="#a1a1aa"/><circle r="5" fill="#6cb8ff" stroke="#17171c" stroke-width="2"/></g>';
 const P=[...g.map(p=>[...p,0]),...d.e.map(p=>[...p,1])],w=$('.wert',el),k=$('.k',s),ruhe=P.length>1?'Im Diagramm tippen zeigt den Preis am Tag':P.length?'':'In diesem Zeitraum gibt es keinen Preis';w.textContent=ruhe;if(!P.length)return;
 const zeig=e=>{const x=(e.clientX-s.getBoundingClientRect().left);let b=P[0];for(const p of P)if(Math.abs(px(p[0])-x)<=Math.abs(px(b[0])-x))b=p;k.setAttribute('visibility','visible');const X=n(px(b[0]));k.firstChild.setAttribute('x1',X);k.firstChild.setAttribute('x2',X);k.lastChild.setAttribute('cx',X);k.lastChild.setAttribute('cy',n(py(b[1])));w.innerHTML=`<b>${eur(b[1])}</b> am ${tag(b[0])}${b[2]?', eigene Suche':''}`};
 s.addEventListener('pointerdown',zeig);s.addEventListener('pointermove',zeig);s.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){k.setAttribute('visibility','hidden');w.textContent=ruhe}})}

/* ---------- Suche ---------- */
const JOB=j=>{j=ob(j);return/^[a-z0-9]{6,32}$/.test(j.id||'')&&Date.now()-j.t0<864e5&&['suche','rueck','verlauf'].includes(j.art)?{id:j.id,art:j.art,rid:str(j.rid,24),sig:str(j.sig,1500),label:str(j.label,80),t:str(j.t,3000),exp:int(j.exp,10,300),t0:int(j.t0,0,9e15),halt:''}:null};
let job=JOB(LS.get('job',null)),sendet=false,wt=0,pt=0;if(job&&job.art==='rueck')job=null; /* das Blatt dazu ist nach dem Neustart zu */
const fortschritt=()=>job?Math.min(.97,1-Math.exp(-(Date.now()-job.t0)/1000/job.exp*1.6)):0;
const lange=()=>!!job&&Date.now()-job.t0>Math.max(15e4,job.exp*3000);
const stufe=()=>{const t=(Date.now()-job.t0)/1000;return job.halt||(t>600?'Noch keine Antwort. Du kannst warten oder abbrechen und es neu versuchen.':t<5?'Auftrag geht an GitHub …':t<20?'Die Suche startet …':t<job.exp*1.6?(job.exp===75?'Kiwi.com und lastminute.com werden gefragt …':job.exp>75?'Die Preisvergleicher und dann Google werden gefragt …':'Google Flights wird abgefragt …'):'Dauert heute etwas länger …')};
const paket=r=>{const{koffer,...x}=cleanR(r);if(x.art===2)x.rueck='';if(x.zr)x.hin=x.rueck='';return x};
/* mitPreis: Der Knopf zeigte die Kosten schon. Die Lupe nennt sie erst hier. */
function suchen(mitPreis){const r=R();if(!r){neu();return}if(job){toast(job.label+' …');if(tab!=='Fluege')go('Fluege');return}abSetzen();const f=fehlt(r);if(f){if(tab!=='Reise')go('Reise');toast(f);return}if(!Sync.an()){shSync();return}
 const n=kosten(r),los=()=>{closeSheet(true);starte('suche',r.ziel.l?'Vergleicht alle Flughäfen in '+r.ziel.n:(r.zr?'Vergleicht die Tage ab ':'Sucht Flüge ab ')+(r.ab.length===1?apN(r.ab[0]):r.ab.length+' Flughäfen'),{reise:paket(r)},(r.ziel.l||r.zr&&r.modus!=='kal'?r.zv?110:75:25)+n*4)};
 if(K&&K.frei<n&&Date.now()-K.at<6*36e5){openSheet('Zu wenige Abfragen',`<p class="hint">Diese Suche braucht ${abfragen(n)}, frei sind noch ${K.frei}. Schalte Flughäfen aus, ${r.zr?'nimm „Sparsam“':'nimm den Überblick oder feste Tage'}.</p><button class="ib acc w" id="zO" style="margin-top:14px">Angaben ändern</button>`,el=>{$('#zO',el).onclick=()=>{closeSheet();go('Reise')}});return}
 const e=erg(),frisch=passt()&&Date.now()-e.at<36e5&&r.ab.every(c=>e.ab[c])&&e.modus===r.modus;
 const viel=n>(r.zr?20:8);if(viel||frisch||!mitPreis&&n){openSheet(frisch?'Gerade erst gesucht':viel?'Viele Abfragen':'Flüge suchen',`<p class="hint">${frisch?`Die Preise sind ${wann(e.at)} geholt. Ein neuer Versuch innerhalb einer Stunde bringt meist dieselben Preise.`:`Diese Suche braucht ${abfragen(n)}${K?' von '+K.frei+' freien':''}. ${viel?(r.zr?'Mit „Sparsam“ wird':'Mit weniger Flughäfen oder dem Überblick wird')+' es günstiger.':'Gesucht wird ab '+esc(r.ab.map(apK).join(', '))+'.'}`}</p><button class="ib acc w" id="zJ" style="margin-top:14px">${frisch||viel?'Trotzdem suchen':'Suchen'}</button><button class="ib w" data-x style="margin-top:8px">Abbrechen</button>`,el=>{$('#zJ',el).onclick=los});return}los()}
async function starte(art,label,daten,exp){if(job||sendet){toast('Warte kurz, eine Suche läuft noch');return}if(!Sync.an()){shSync();return}sendet=true;
 try{const id=await Sync.Suche.auftrag({art,...daten});job={id,art,rid:daten.reise.id,sig:sig(cleanR(daten.reise)),label,t:daten.t||'',exp,t0:Date.now(),halt:''};LS.set('job',job);if(art==='suche')go('Fluege');else neuZ();warten()}catch(e){toast(e.message||'Der Auftrag kam nicht an')}finally{sendet=false}}
function neuZ(){if(sheet&&sheet.neu)sheet.neu();draw()}
function abbrechen(){job=null;LS.weg('job');warten();neuZ();toast('Die Abfragen laufen weiter und zählen mit. Das Ergebnis erscheint beim nächsten Öffnen.')}
function warten(){clearTimeout(wt);clearInterval(pt);if(!job)return;
 pt=setInterval(()=>{if(!job)return clearInterval(pt);const p=Math.round(fortschritt()*100);$$('.kpc').forEach(e=>e.textContent=p+' %');$$('.kpb').forEach(e=>e.style.width=p+'%');$$('.kst').forEach(e=>e.textContent=stufe());$$('.kix').forEach(e=>e.hidden=!lange()&&!job.halt);$('#pbI').style.width=p+'%';$('#tbGo').style.setProperty('--p',fortschritt())},500);
 job.halt='';const tick=async()=>{if(!job)return;const j=job;let a=null;try{a=await Sync.Suche.abholen(j.id);j.halt=''}catch(e){if(job!==j)return;j.halt='Angehalten: '+(e.message||'keine Verbindung')+'. Geht von selbst weiter.'}
  if(job!==j)return;if(a){fertig(a.d,j);a.weg();return}const alt=Date.now()-j.t0;wt=setTimeout(tick,j.halt||alt>12e4?15000:3000)};wt=setTimeout(tick,Math.max(0,12000-(Date.now()-job.t0)))}
function fertig(d,j){job=null;LS.weg('job');clearInterval(pt);if(d.konto)setKonto(d.konto);if(!d.ok){if(j.art==='suche')setFL(j.rid,{id:j.rid,sig:j.sig,...ob(d.b),err:err(d.err)||'dienst',at:Date.now()});neuZ();toast(j.art==='suche'&&FL[j.rid]&&FL[j.rid].t.length?'Nichts gefunden. Der Grund steht unter Flüge.':FE[err(d.err)]||'Die Suche hat nicht geklappt');return}
 if(j.art==='rueck'){RU.set(j.t,arr(d.fl).map(cleanF).filter(Boolean));neuZ();if(!sheet)toast('Die Rückflüge sind da. Öffne den Flug noch einmal.');return}
 if(j.art==='verlauf'){const e=cleanE(d.erg);if(e&&e.id===j.rid&&E[j.rid]&&E[j.rid].at===e.at)setErg(j.rid,d.erg);neuZ();const g=e&&Object.values(e.verlauf).some(x=>x.g.length);toast(g?'Der Verlauf von Google ist da':'Google kennt für diese Strecke keinen früheren Verlauf');return}
 setErg(j.rid,d.erg);apW='';const e=E[j.rid],r=S.reisen.find(x=>x.id===j.rid);auf.clear();neuZ();const b=r&&e&&beste(e,r);const w=e&&e.land&&r&&landL(r,e)[0];toast(w?`Am günstigsten: ${ortN(w)} ab ${eur(lp(w))}`:b?`Ab ${eur(b.p)} von ${apN(b.a)}`:e&&e.hin&&nurVor(e)?'Google zeigt für diese Tage nichts, die Vorauswahl schon':'Keine Flüge mit diesen Wünschen gefunden')}

/* ---------- Optionen ---------- */
function dOpt(){const s=Sync.stand();$('#vOpt').innerHTML=`<div class="in"><h3 class="g">Verbindung</h3><div class="box"><button class="li" id="oG"><span class="t"><b>GitHub</b><small class="sync ${s.cls}" id="oSync" style="display:flex"><i></i><span>${esc(s.txt)}</span></small></span>${ic('r')}</button><button class="li" id="oK"><span class="t"><b>Abfragen</b><small>${K?K.frei.toLocaleString('de-DE')+' frei, Stand '+wann(K.at):'Noch kein Stand'}</small></span>${ic('r')}</button></div>
 <h3 class="g">Gesamtpreis schätzen</h3><div class="box pad"><div class="zwei"><div><label class="f" for="oR" style="margin-top:0">Autofahrt, € je km</label><input id="oR" inputmode="decimal" maxlength="5" autocomplete="off" value="${String(S.rate).replace('.',',')}"></div><div><label class="f" for="oP" style="margin-top:0">Koffer, € je Strecke</label><input id="oP" inputmode="numeric" maxlength="3" autocomplete="off" value="${S.kpreis}"></div></div><p class="hint" style="margin-top:8px">Der Fahrweg ist aus der Luftlinie geschätzt, ohne Parken. Preise für Aufgabegepäck liefert Google nicht mit, deshalb rechnet die App mit deinem Wert.</p></div>
 <h3 class="g">Abflughäfen</h3><div class="box"><button class="li" id="oU"><span class="t"><b>Wohnort und Umkreis</b><small>${S.home.plz?esc(S.home.plz)+', '+S.km+' km':'Noch nicht eingetragen'}</small></span>${ic('r')}</button>${S.plus.map(c=>`<div class="zl"><span>${esc(apN(c))}<small>von Hand ergänzt</small></span><button class="ib" data-w="${c}">Entfernen</button></div>`).join('')}</div>
 <h3 class="g">Günstig buchen</h3><details><summary>Was wirklich hilft</summary><div><ul class="bul"><li>Ein oder zwei Tage Spielraum bringen oft mehr als jeder Buchungstrick.</li><li>Montag bis Mittwoch fliegen ist meist günstiger als am Wochenende.</li><li>Zwei einzelne Flüge getrennt prüfen: Leg die Reise dafür mit „Nur hin“ an.</li><li>Bei kleinem Preisunterschied direkt bei der Airline buchen.</li><li>Nachts buchen, Inkognito-Modus oder VPN bringen keinen verlässlichen Vorteil.</li></ul></div></details>
 <h3 class="g">Datensicherung</h3><div class="box pad"><div class="btns" style="margin-top:0"><button class="ib" id="oC">Sicherung kopieren</button><button class="ib" id="oI">Sicherung einfügen</button></div><p class="hint" style="margin-top:8px">Enthält Reisen und Einstellungen, keine Schlüssel.</p></div>
 <details><summary>Quellen und Technik</summary><div><p class="hint">Preise: Google Flights über SerpApi, ohne Gewähr. Flughäfen: OurAirports und Wikidata (gemeinfrei). Postleitzahlen: WZB plz_geocoord (Apache 2.0). Die App lädt beim Öffnen nichts von fremden Servern, nur deine Daten von GitHub.</p></div></details></div>`;
 $('#oG').onclick=shSync;$('#oK').onclick=shKonto;$('#oU').onclick=shUmkreis;
 $('#oR').onchange=e=>{const x=+e.target.value.replace(',','.');if(Number.isFinite(x))S.rate=num(x,0,2,.3);save();e.target.value=String(S.rate).replace('.',',')};$('#oP').onchange=e=>{S.kpreis=int(e.target.value,0,300,35);save();e.target.value=S.kpreis};
 $$('[data-w]').forEach(b=>b.onclick=()=>{const c=b.dataset.w;undo(apN(c)+' entfernt',()=>{S.plus=S.plus.filter(x=>x!==c)})});
 $('#oC').onclick=async()=>{const t=JSON.stringify(S);try{await navigator.clipboard.writeText(t);toast('Sicherung kopiert')}catch(e){openSheet('Sicherung',`<p class="hint">Text markieren und kopieren.</p><textarea class="sel" id="oT" readonly style="min-height:200px;margin-top:8px">${esc(t)}</textarea>`,()=>$('#oT').select())}};
 $('#oI').onclick=()=>openSheet('Sicherung einfügen',`<label class="f" for="iT" style="margin-top:0">Kopierten Text einfügen</label><textarea id="iT" maxlength="200000" style="min-height:140px"></textarea><div class="err" id="iE" role="alert"></div><p class="hint" style="margin-top:6px">Ersetzt alle Reisen und Einstellungen. Direkt danach kannst du es rückgängig machen.</p><button class="ib w red hold" id="iO" style="margin-top:12px"><span>Halten: Übernehmen</span></button>`,el=>hold($('#iO',el),()=>{let d=null;try{d=JSON.parse($('#iT',el).value)}catch(e){}if(!d||d.v!==1||!Array.isArray(d.reisen)){$('#iE',el).textContent='Das ist keine Sicherung dieser App. Kopiere sie noch einmal vollständig.';return}closeSheet(true);undo('Sicherung übernommen',()=>{S=cleanS(d)})}))}
function shSync(){const c=Sync.cfg();openSheet('Verbindung zu GitHub',`<p class="hint">Die App sucht über dein privates Repository. Den Zugangsschlüssel gibst du auf jedem Gerät einmal ein. Er bleibt dort.</p>
 <details${Sync.an()?'':' open'}><summary>So bekommst du den Schlüssel</summary><div><ul class="bul"><li>Token name: flugpreise</li><li>Expiration: zum Beispiel ein Jahr</li><li>Repository access: Only select repositories, dann flugpreise-daten</li><li>Permissions: Contents auf Read and write. Sonst nichts.</li><li>Generate token, dann kopieren und hier einfügen</li></ul>${ext('https://github.com/settings/personal-access-tokens/new',ic('e')+'<span>GitHub öffnen</span>','ib w mt')}</div></details>
 <label class="f" for="ghTok">Zugangsschlüssel (beginnt mit github_pat_)</label><input id="ghTok" type="password" maxlength="255" autocomplete="off" placeholder="${Sync.an()?'Gespeichert':'github_pat_…'}">
 <details><summary>Anderes Repository</summary><div><label class="f" for="ghUser" style="margin-top:0">GitHub-Benutzer</label><input id="ghUser" maxlength="39" autocomplete="off" autocapitalize="off" value="${esc(c.user||'BenediktCohaupt')}"><label class="f" for="ghRepo">Daten-Repository</label><input id="ghRepo" maxlength="100" autocomplete="off" autocapitalize="off" value="${esc(c.repo||'flugpreise-daten')}"></div></details>
 <div class="err" id="ghErr" role="alert"></div><button class="ib acc w" id="ghGo" style="margin-top:12px">${Sync.an()?'Neu verbinden':'Verbinden'}</button>${Sync.an()?'<div class="btns"><button class="ib" id="ghNow">Jetzt abgleichen</button><button class="ib" id="ghOff">Trennen</button></div>':''}`,el=>{
 $('#ghGo',el).onclick=()=>{const e=Sync.verbinde($('#ghUser',el).value.trim(),$('#ghRepo',el).value.trim(),$('#ghTok',el).value.trim());$('#ghErr',el).textContent=e||'';if(!e){closeSheet();go('Opt')}};
 if(Sync.an()){$('#ghNow',el).onclick=()=>{Sync.hole();closeSheet();go('Opt')};$('#ghOff',el).onclick=()=>{Sync.trenne();closeSheet();draw();toast('Getrennt. Ohne Verbindung gibt es keine neuen Preise.')}}})}

/* ---------- Start ---------- */
function fixH(){document.documentElement.style.setProperty('--app-h',(document.documentElement.clientHeight||innerHeight)+'px');glide()}
/* Das iPhone legt die Tastatur über die Seite und schiebt den Bildschirm hoch, statt die Seite zu verkleinern.
   Darum den sichtbaren Ausschnitt messen und offene Blätter genau dort einpassen. */
const vv=window.visualViewport,wurzel=document.documentElement;
function tastatur(){const h=wurzel.clientHeight,o=Math.max(0,vv.offsetTop),u=Math.max(0,h-o-vv.height),auf=vv.scale<1.05&&h-vv.height>120,war=wurzel.classList.contains('tast');
 wurzel.classList.toggle('tast',auf);wurzel.style.setProperty('--vo',(auf?o:0)+'px');wurzel.style.setProperty('--vu',(auf?u:0)+'px');
 if(war&&!auf)scrollTo(0,0);if(auf)feldZeigen()}
function feldZeigen(){const e=document.activeElement,p=sheet&&$('.pn',sheet);if(!p||!p.contains(e)||!/INPUT|TEXTAREA/.test(e.tagName))return;const a=e.getBoundingClientRect(),b=p.getBoundingClientRect(),oben=b.top+$('.hd',p).offsetHeight+32;
 if(a.top<oben)p.scrollTop-=oben-a.top;else if(a.bottom>b.bottom-16)p.scrollTop+=Math.min(a.bottom-b.bottom+16,a.top-oben)}
if(vv){vv.addEventListener('resize',tastatur);vv.addEventListener('scroll',tastatur)}
let breit=innerWidth;addEventListener('resize',()=>{fixH();if(innerWidth!==breit){breit=innerWidth;if(tab==='Verlauf')draw()}});addEventListener('orientationchange',()=>setTimeout(fixH,300));
Sync.start();go(tab);fixH();ladeAP();if(job)warten();
if('serviceWorker'in navigator){const sw=navigator.serviceWorker,alt=!!sw.controller;let frisch=Date.now(),lud=false;
 const neu=()=>{if(!lud){lud=true;location.reload()}};
 addEventListener('load',()=>sw.register('sw.js').catch(()=>{}));
 /* Neue Version: direkt nach dem Öffnen still übernehmen, mitten in der Bedienung nur anbieten */
 sw.addEventListener('controllerchange',()=>{if(!alt)return;const e=document.activeElement;Date.now()-frisch<8000&&!sheet&&!(e&&/INPUT|TEXTAREA/.test(e.tagName))?neu():toastAct('Neue Version ist da','Laden',neu)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;frisch=Date.now();if(job)warten();sw.getRegistration().then(r=>r&&r.update()).catch(()=>{})})}
