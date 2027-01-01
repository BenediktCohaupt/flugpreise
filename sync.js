/* Abgleich und Flugsuche über dein privates GitHub-Repository "flugpreise-daten", Zweig "sync":
   state.json (Reisen und Einstellungen), auftrag/ und antwort/ (Suchen, erledigt von einer Action), erg/ (Ergebnisse und Preisverlauf), grund/ (warum eine Suche nichts fand).
   Zusammengeführt wird je Eintrag: "basis" ist der zuletzt abgeglichene Stand, was lokal davon abweicht,
   ist eine eigene Änderung und gewinnt; der Rest kommt vom Server. */
'use strict';
const RL={'api.github.com':{max:5,per:1000}};
const Sync=(()=>{
 const BR='sync';
 const okUser=u=>/^[a-z0-9](?:[a-z0-9-]{0,38})$/i.test(u||''),okRepo=r=>/^[\w.-]{1,100}$/.test(r||''),okTok=t=>/^github_pat_[A-Za-z0-9_]{20,250}$/.test(t||'');
 let C={},basis=null,sha=null,zust={cls:'',txt:'Nicht verbunden: speichert nur auf diesem Gerät'},timer=0,spaet=false,kette=Promise.resolve();
 const an=()=>okUser(C.user)&&okRepo(C.repo)&&okTok(C.tok);
 const ui=(cls,txt)=>{zust={cls,txt};const e=$('#oSync');if(e){e.className='sync '+cls;e.lastElementChild.textContent=txt}};

 /* Zustand <-> flache Einträge: jedes Feld einer Reise einzeln, damit zwei Geräte gleichzeitig ändern können.
    Die Abflughäfen je Reise (ab) sind berechnet und zählen nicht als eigene Änderung. */
 const ord=x=>Array.isArray(x)?x.map(ord):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ord(x[k])])):x;
 const j=x=>JSON.stringify(ord(x));
 function flach(s){const f={};for(const[k,v]of Object.entries(s)){if(k==='reisen')for(const r of v)for(const[x,w]of Object.entries(r)){if(x!=='ab')f['reise/'+r.id+'/'+x]=j(w)}else if(k==='aus'||k==='plus')for(const x of v)f[k+'/'+x]='1';else if(k!=='v')f[k]=j(v)}return f}
 function tief(f){const R={},s={v:1,reisen:[],aus:[],plus:[]};for(const[p,v]of Object.entries(f)){const i=p.indexOf('/');try{if(i<0)s[p]=JSON.parse(v);else{const m=p.slice(0,i);if(m==='reise'){const[,id,x]=p.split('/');(R[id]=R[id]||{})[x]=JSON.parse(v)}else if(m==='aus'||m==='plus')s[m].push(p.slice(i+1))}}catch(e){}}s.reisen=Object.values(R).filter(r=>r.id);s.reisen.sort((a,b)=>a.id<b.id?-1:1);return s}
 /* Abflughäfen, wie sie auf dem Server stehen; die Action braucht sie */
 let srvAb='';const abS=s=>j(s.reisen.map(r=>[r.id,r.ab])),abNeu=()=>sha!==null&&abS(S)!==srvAb;
 const leer=()=>flach(cleanS({}));
 const offen=()=>{const a=flach(S);return Object.keys({...a,...basis}).filter(k=>a[k]!==basis[k])};
 const frei=()=>{const e=document.activeElement;return!sheet&&!(e&&/INPUT|SELECT/.test(e.tagName))};
 function zeichne(){if(frei())draw();else{head();spaet=true}}
 function misch(remote){const rs=cleanS(remote),r=flach(rs),a=flach(S),n={...r};srvAb=abS(rs);
  for(const k of offen()){const m=k.match(/^reise\/([^/]+)\//),id=m&&`reise/${m[1]}/id`;if(id&&basis[id]&&!r[id])continue; /* dort gelöscht: bleibt gelöscht */a[k]===undefined?delete n[k]:n[k]=a[k]}
  const neu=cleanS(tief(n)),b=flach(neu);for(const x of neu.reisen)x.ab=((S.reisen.find(y=>y.id===x.id)||rs.reisen.find(y=>y.id===x.id)||{}).ab)||[];setzBasis(r);if(Object.keys({...a,...b}).every(k=>a[k]===b[k]))return;S=neu;abSetzen();LS.set('state',S);zeichne()}
 const setzBasis=b=>{basis=b;LS.set('basis',b)};

 /* Anfragen: höchstens 5 je Sekunde, bei Überlast höchstens 3 Wiederholungen */
 const q=[];
 async function warte(){const r=RL['api.github.com'];for(;;){const n=Date.now();while(q.length&&n-q[0]>=r.per)q.shift();if(q.length<r.max){q.push(n);return}await new Promise(z=>setTimeout(z,r.per-(n-q[0])+5))}}
 const text=s=>s===401?'Schlüssel ungültig oder abgelaufen':s===403?'Keine Berechtigung (Contents: Read and write?)':s===404?'Repository nicht gefunden oder nicht freigegeben':'GitHub-Fehler '+s;
 const fehler=s=>Object.assign(new Error(text(s)),{status:s});
 async function gh(p,o={}){for(let a=0;;a++){await warte();const ab=new AbortController(),t=setTimeout(()=>ab.abort(),45000);let r,d=null;
   try{r=await fetch(`https://api.github.com/repos/${C.user}/${C.repo}${p}`,{cache:'no-store',signal:ab.signal,...o,headers:{Authorization:'Bearer '+C.tok,Accept:'application/vnd.github+json'}});try{d=await r.json()}catch(e){}}catch(e){throw new Error('keine Verbindung zu GitHub')}finally{clearTimeout(t)}
   if((r.status===429||r.status===503)&&a<3){const w=(+r.headers.get('retry-after')||0)*1000||800*2**a;if(w<=20000){await new Promise(z=>setTimeout(z,w));continue}}
   return{ok:r.ok,status:r.status,j:d}}}
 const b64e=s=>{let o='';for(const b of new TextEncoder().encode(s))o+=String.fromCharCode(b);return btoa(o)},b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
 async function datei(p){const r=await gh(`/contents/${p}?ref=${BR}`);if(r.status===404)return null;if(!r.ok)throw fehler(r.status);let d=null;try{d=JSON.parse(b64d(r.j.content))}catch(e){}return{d,sha:r.j.sha}}
 async function lies(){const r=await datei('state.json');if(!r)return null;sha=r.sha;if(!r.d||r.d.v!==1)throw new Error('state.json im Daten-Repository ist beschädigt');return r.d}
 async function zweig(){const b=await gh('/branches/'+BR);if(b.ok)return;if(b.status!==404)throw fehler(b.status);throw new Error((await gh('')).ok?'Der Zweig „sync“ fehlt im Daten-Repository':text(404))}
 async function schreib(){for(let t=0;t<4;t++){if(!offen().length&&!abNeu()&&sha)return;const f=flach(S),t0=tief(f),sAb=abS(S);for(const x of t0.reisen)x.ab=S.reisen.find(y=>y.id===x.id).ab;
   const r=await gh('/contents/state.json',{method:'PUT',body:JSON.stringify({message:'Reisen aktualisiert',branch:BR,content:b64e(JSON.stringify({...t0,at:new Date().toISOString()})),...(sha?{sha}:{})})});
   if(r.ok){sha=r.j.content.sha;srvAb=sAb;setzBasis(f);if(offen().length)continue;return}
   if(r.status!==409&&r.status!==422)throw fehler(r.status);
   sha=null;const d=await lies();if(d)misch(d)}
  if(offen().length)throw new Error('zu viele gleichzeitige Änderungen')}
 const nach=fn=>kette=kette.then(async()=>{if(!an())return;try{await fn();ui('ok','Verbunden und abgeglichen')}catch(e){ui('err','Nicht abgeglichen: '+e.message)}});
 /* Ergebnisse der täglichen Suche und Restkontingent holen */
 async function ergebnisse(){const k=await datei('konto.json');if(k&&k.d)setKonto(k.d);const a=await datei('auto.json');if(a&&a.d)setAuto(a.d);for(const r of S.reisen){const x=await datei(`erg/${r.id}.json`);if(x&&x.d)setErg(r.id,x.d);const g=await datei(`grund/${r.id}.json`);if(g&&g.d)setFL(r.id,g.d)}zeichne()}

 const Suche={
  async auftrag(a){if(!an())throw new Error('Erst unter Optionen mit GitHub verbinden.');const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);let r;
   for(let t=0;t<4;t++){r=await gh(`/contents/auftrag/${id}.json`,{method:'PUT',body:JSON.stringify({message:'Auftrag '+id,branch:BR,content:b64e(JSON.stringify({v:1,id,...a}))})});if(r.status!==409)break;await new Promise(z=>setTimeout(z,700*(t+1)))}
   if(!r.ok)throw fehler(r.status);return id},
  /* null = noch nicht fertig */
  async abholen(id){if(!/^[a-z0-9]{6,32}$/.test(id))throw new Error('ungültiger Auftrag');const r=await datei(`antwort/${id}.json`);if(!r)return null;if(!r.d||r.d.v!==1||r.d.id!==id)throw new Error('Die Antwort war unlesbar.');
   return{d:r.d,weg:()=>gh(`/contents/antwort/${id}.json`,{method:'DELETE',body:JSON.stringify({message:'Antwort abgeholt',branch:BR,sha:r.sha})}).catch(()=>{})}}};

 return{
  an,Suche,flach,tief,stand:()=>zust,cfg:()=>({user:C.user,repo:C.repo}),
  melde(){if(!an()||!offen().length&&!abNeu())return;ui('busy','Wird gleich abgeglichen');clearTimeout(timer);timer=setTimeout(()=>nach(()=>sha?schreib():lies().then(d=>{if(d)misch(d);return schreib()})),1500)},
  hole(neu){if(!an())return;ui('busy','Wird abgeglichen');return nach(async()=>{if(neu)await zweig();sha=null;const d=await lies();if(d)misch(d);await schreib();await ergebnisse()})},
  verbinde(user,repo,tok){tok=tok||C.tok;if(!okUser(user))return'Prüfe den Benutzernamen.';if(!okRepo(repo))return'Prüfe den Namen des Repositorys.';if(!okTok(tok))return'Der Schlüssel beginnt mit github_pat_. Alte Schlüssel (ghp_) gelten für alle Repositorys und sind hier nicht erlaubt.';
   if(user!==C.user||repo!==C.repo)setzBasis(leer());C={user,repo,tok};LS.set('cfg',C);sha=null;this.hole(true);return''},
  trenne(){C={user:C.user,repo:C.repo};clearTimeout(timer);LS.set('cfg',C);sha=null;/* basis bleibt: beim Wiederverbinden zählt nur, was sich seitdem geändert hat */ui('','Nicht verbunden: speichert nur auf diesem Gerät')},
  start(){const c=LS.get('cfg',{})||{};C={user:c.user,repo:c.repo,tok:c.tok};const b=LS.get('basis',null);basis=b&&typeof b==='object'?b:leer();if(an())this.hole();
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')this.hole()});addEventListener('focusout',()=>setTimeout(()=>{if(spaet&&frei()){spaet=false;draw()}},150));addEventListener('online',()=>this.hole())}}
})();
