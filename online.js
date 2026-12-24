/* Durable checkpoint + elected browser game coordinator. */
(()=>{let socket,keepalive,hostMode=false,room,seq=0;const pending=new Map(),players=new Map(),history=[];try{const h=JSON.parse(localStorage.getItem('glidillion-history')||'[]');if(Array.isArray(h))history.push(...h.filter(x=>typeof x==='string').slice(-500));}catch{}let game={phase:'lobby',id:0,round:0,rounds:10,categories:[],prepared_count:0};const now=()=>Date.now()/1000,fail=(m,status=409)=>{throw Object.assign(Error(m),{status})};const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();const alt=p=>WindWorld.total(p.results);
function scoreFor(v){return window.v17Score(v);}
function result(p,valid=false,score=0,answer='',corrected_answer=null,comment='Zeit abgelaufen. Abwind.',assessment=null){const before=alt(p),r={attempts:p.attempts,reason:p.reason||"",valid,score,answer,corrected_answer,comment,assessment,review_attempts:(p.reviewAttempts||[]).slice(),category:game.categories[game.round].category};W19.record(game.categories[game.round],[p.uid],r,game.limit-(p.status==="answering"?Math.max(0,p.deadline-now()):p.remaining));p.results.push(r);r.altitude_delta=alt(p)-before;p.total=alt(p);void auditResult047(p,r);Object.assign(p,{status:'done',remaining:0,result:r,note:'',proposal:null});}


// Changes on every host restore. Model calls started before a reconnect must not touch the restored game.
let hostRun=0;
// worlds.js loads later, so the list is read when a game starts.
const biomeIds=()=>['sahara','pantanal','enf','sav','grass','crop','urban','snow','barren','water','srilanka',...(window.WindWorlds?.list||[]).map(b=>b.id)];
const auditing047=new WeakSet();
async function auditResult047(p,r){
 const id=game.id,answer=r.valid?r.answer:r.reason==='timeout'?r.review_attempts?.at(-1)?.answer:null;
 if(!answer||r.auditDone||auditing047.has(r))return;
 auditing047.add(r);
 try{
  const v=await window.auditWindillion047(r.category,answer,game.language,r.auditId,k=>{r.auditId=k;touch()});
  if(!hostMode||game.id!==id||![...players.values()].includes(p)||!p.results.includes(r)||r.auditDone||typeof v?.valid!=='boolean')return;
  if(v.valid===r.valid){r.auditDone=true;touch();return}
  let score=0;
  if(v.valid){
   const j=await window.auditScore047(r.auditId);if(!j?.valid)return;
   score=j.score
  }
  if(!hostMode||game.id!==id||!p.results.includes(r)||r.auditDone)return;
  const old=r.score,change=score-old;
  r.valid=v.valid;r.score=score;r.auditDone=true;
  if(v.valid)r.answer=answer;
  WindWorld.rescore(p);
  const notice={id:crypto.randomUUID(),name:p.name,delta:change,number:p.results.indexOf(r)+1,category:r.category,answer:r.corrected_answer||answer,reason:v.reason};
  game.auditNotices=[...(game.auditNotices||[]),notice].slice(-40);touch()
 }catch{}finally{auditing047.delete(r)}
}
async function verify197(p,a){
 const id=game.id,r=game.round,fence=epoch,run=hostRun;
 Object.assign(p,{status:'verifying',remaining:p.status==='verifying'?p.remaining:Math.max(0,p.deadline-now()),proposal:null,note:'',pendingAnswer:a});touch();
 const live=()=>hostMode&&epoch===fence&&hostRun===run&&game.id===id&&game.round===r&&game.phase==='playing'&&[...players.values()].includes(p);
 try{
  const v=await window.checkAnswer197(game.categories[r].category,a,game.language);
  if(!live())return;
  p.answerProvider={provider:v.provider,model:v.model,timing_id:v.timing_id};p.checkProof=v.proof||null;
  if(v.valid){p.inputAnswer=a;submit196(p,v.correction||a);p.pendingAnswer=null;touch();tick();return}
  else{
   p.attempts++;
   if(p.reviewAttempts.length<20)p.reviewAttempts.push({answer:a,valid:false,score:0,comment:v.comment||""});
   p.note=game.language==='en'?'Incorrect. Try again!':'Nicht richtig – nochmals versuchen!'
  }
 }catch(e){if(!live())return;const isSpam=e?.status===429||e?.code==='rate_limit'||e?.report?.http_status===429;if(!isSpam&&e.report&&p.reviewAttempts.length<20)p.reviewAttempts.push({answer:a,error:e.report.error,diagnostics:e.report});p.note=isSpam?(game.language==='en'?'AI is busy. Submit again in a moment.':'KI gerade ausgelastet. Gleich nochmals absenden.'):(game.language==='en'?'Check failed. Submit again.':'Prüfung fehlgeschlagen. Nochmals absenden.')}
 p.status='answering';p.pendingAnswer=null;p.deadline=now()+p.remaining;touch()
}
function submit196(p,answer='',reason=''){
 Object.assign(p,{remaining:p.status==='verifying'?p.remaining:Math.max(0,p.deadline-now()),proposal:null,status:'submitted',answer,reason,note:answer?(game.language==='en'?'Correct! Waiting for others …':'Richtig! Warte auf die anderen …'):game.language==='en'?'Waiting for the other players …':'Warte auf die anderen Spieler …'})
}
function tick(){
 if(game.phase!=='playing')return;
 const all=[...players.values()];
 let changed=false;for(const p of all)if(p.status==='answering'&&now()>=p.deadline){submit196(p,'','timeout');changed=true}if(changed)touch();
 if(all.length&&all.every(p=>p.status==='submitted'))grade196(all)
}
async function grade196(all){
 const id=game.id,r=game.round,fence=epoch,run=hostRun;
 for(const p of all)Object.assign(p,{status:'checking',note:''});touch();
 try{
  const scores=await window.judgeRound196(game.categories[r].category,all,game.language);
  if(!hostMode||epoch!==fence||hostRun!==run||game.id!==id||game.round!==r||game.phase!=='playing')return;
  const live=new Set(players.values());
  all.forEach((p,i)=>{
   if(!live.has(p))return;
   const v=scores[i];
   if(p.answer)p.reviewAttempts.push({answer:p.answer,valid:v.valid,score:v.score,assessment:v.assessment});
   result(p,v.valid,v.score,p.inputAnswer||p.answer,v.corrected_answer||(p.inputAnswer&&p.inputAnswer!==p.answer?p.answer:null),v.comment,v.assessment)
  });
  game.phase='round-end';touch()
 }catch(e){
  if(!hostMode||epoch!==fence||hostRun!==run||game.id!==id||game.round!==r)return;
  for(const p of all){if(e.report&&p.answer&&p.reviewAttempts.length<20){const {answers,...report}=e.report;p.reviewAttempts.push({answer:p.answer,error:report.error,diagnostics:{...report,answer:p.answer}})}Object.assign(p,{status:'batch-error',note:(game.language==='en'?'Answers saved. Host can retry. ':'Antworten gespeichert. Host kann erneut prüfen. ')+e.message})}touch()
 }
}
function state(p){return {...game,environment:V16env.snapshot(),game:game.id,categories:undefined,plan:undefined,prepared:undefined,host:p.host,name:p.name,total:p.total,scores:p.results.map(r=>r.score),altitude:alt(p),status:p.status,remaining:p.status==='answering'?Math.max(0,p.deadline-now()):p.remaining,note:p.note,suggestion:p.proposal?.answer||null,answerProvider:p.answerProvider||null,attempts:p.attempts,result:p.result,category:['playing','round-end'].includes(game.phase)?game.categories[game.round]:null,players:[...players.values()].map(v=>({name:v.name,design:v.design,total:v.total,status:v.status,result:game.phase==='round-end'?v.result:null,results:game.phase==='finish'?v.results:[]}))};}
function round(){W19.record(game.categories[game.round],[...players.values()].map(p=>p.uid));game.phase='playing';for(const p of players.values())Object.assign(p,{status:'answering',deadline:now()+game.limit,remaining:game.limit,note:'',attempts:0,result:null,proposal:null,inputAnswer:null,reviewAttempts:[],answer:'',reason:'',pendingAnswer:null,answerProvider:null,checkProof:null});}
async function generate(repeat=false){const fence=epoch,run=hostRun,id=game.id;game.phase='generating';game.repeat=repeat;touch();try{const categories=await W19.draw([...players.values()].map(p=>p.uid),game.topics,game.rounds,{repeat});if(!hostMode||epoch!==fence||hostRun!==run||game.id!==id)return;game.categories=categories;round();touch()}catch(e){if(!hostMode||epoch!==fence||hostRun!==run||game.id!==id)return;game.phase='generation-error';game.generation_error=e.message;game.generation_code=e.code||'';touch()}}
async function dispatch(path,d={},id,local=false){if(path==='start'&&d.rematch===true)path='rematch';tick();if(path==='join'){if(players.has(id))return {token:id,state:state(players.get(id))};if(game.phase!=='lobby'||players.size>=8)fail('Lobby geschlossen oder voll.');const name=String(d.name||'').trim().slice(0,24);if(!name||[...players.values()].some(p=>norm(p.name)===norm(name)))fail('Name bereits vergeben oder leer.');const design=typeof d.design==='string'&&(/^(?:flag:[a-z]{2}|icon:(?:star|mountain|bird|heart|moon|sun|bolt|tree))$/.test(d.design)||/^pixels:(?:[0-9a-f]{8}){256}$/.test(d.design))?d.design:'';const p={uid:d.uid,name,design,host:local,total:0,results:[],status:'lobby',remaining:25,note:'',attempts:0,result:null};players.set(id,p);return {token:id,state:state(p)};}const p=players.get(id);if(!p)fail('Bitte erneut beitreten.',401);if(path==='state')return state(p);
if(path==='preview'){if(game.phase==='playing'&&p.status==='answering'&&d.game===game.id&&d.round===game.round&&typeof d.answer==='string'&&d.answer.length<=200&&(d.answer.match(/\p{L}/gu)||[]).length>=4&&now()<p.deadline&&now()-(p.previewAt||0)>=900){p.previewAt=now();await W19.previewNow(game.categories[game.round].category,d.answer).catch(()=>{})}return {ok:true}};
if(path==='vote'){
 if(d.game!==game.id||!Number.isInteger(d.round)||d.round<0||!p.results[d.round])fail('Runde fehlt');
 return W19.vote(game.categories[d.round],p.uid,d.vote,d.reason)
}if(['start','next','reset','rematch','kick','retry-generation'].includes(path)&&!p.host)fail('Nur Host.',403);
if(path==='start'){if(game.phase!=='lobby'||!Number.isInteger(d.rounds)||d.rounds<1||d.rounds>50||!Array.isArray(d.topics)||!d.topics.length)fail('Ungültiger Start.');const pool=biomeIds(),biomeMode=d.biome==='random'?'random':(pool.includes(d.biome)?d.biome:pool[0]),biome=biomeMode==='random'?pool[Math.floor(Math.random()*pool.length)]:biomeMode;Object.assign(game,{auditNotices:[],language:window.gameLanguage?.()||'de',id:game.id+1,round:0,limit:[10,15,20,25,30].includes(d.limit)?d.limit:25,rounds:d.rounds,topics:d.topics,play_mode:d.topics.length<100?'focused':'general',biome_mode:biomeMode,biome,prepared:{},prepared_count:0,plan:Array.from({length:d.rounds},()=>d.topics[Math.floor(Math.random()*d.topics.length)])});void generate();}
else if(path==='rematch'){if(game.phase!=='finish')fail('Spiel läuft.');if(!Array.isArray(game.topics)||!game.topics.length||!Number.isInteger(game.rounds)||game.rounds<1)fail('Ungültiger Neustart.');const pool=biomeIds(),biome=game.biome_mode==='random'?pool[Math.floor(Math.random()*pool.length)]:(pool.includes(game.biome)?game.biome:pool[0]);for(const v of players.values())Object.assign(v,{total:0,results:[],status:'lobby',remaining:game.limit||25,result:null,note:'',attempts:0,proposal:null,inputAnswer:null,reviewAttempts:[],answer:'',reason:'',pendingAnswer:null,answerProvider:null,checkProof:null});Object.assign(game,{auditNotices:[],id:game.id+1,round:0,biome,prepared:{},prepared_count:0,generation_error:'',generation_code:'',plan:Array.from({length:game.rounds},()=>game.topics[Math.floor(Math.random()*game.topics.length)])});void generate();}
else if(path==='retry-generation'){if(game.phase!=='generation-error')fail('Keine ausstehende Generierung.');void generate(d.repeat===true);}else if(path==='next'){if(game.phase!=='round-end')fail('Runde läuft.');if(game.round+1>=game.rounds)game.phase='finish';else{game.round++;round();}}else if(path==='reset'){if(game.phase!=='finish')fail('Spiel läuft.');game.phase='lobby';for(const v of players.values())Object.assign(v,{total:0,results:[],status:'lobby',remaining:25,result:null,note:'',attempts:0});}else if(path==='kick'){for(const [k,v] of players)if(!v.host&&v.name===d.name)players.delete(k);}else if(path==='skip'||path==='answer'){if(game.phase!=='playing'||p.status!=='answering'||d.game!==game.id||d.round!==game.round)fail('Runde nicht aktiv.');const a=path==='skip'?'':typeof d.answer==='string'?d.answer.trim():'';
 if(path==='answer'&&(!a||a.length>200))fail('Ungültige Antwort.');
 if(path==='skip')submit196(p,'','skip');
 else if(d.confirm===true&&p.proposal?.answer===a)submit196(p,a);
 else verify197(p,a)
}else if(path==='retry-batch'&&p.host&&game.phase==='playing'&&p.status==='batch-error'){
 grade196([...players.values()])
}else fail('Unbekannte Aktion.',404);return state(p);}
// Public directory uses a separate capability; never disclose peer or account tokens.
const relayEndpoint='https://glidillion-api.lalithahettipathira.workers.dev',directory=relayEndpoint+'/api/lobbies045';
let roomSecret='',heartbeat=null,listed=false,publication=null,publicRoom=true;
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
function message(de,en){return window.gameLanguage?.()==='en'?en:de}
async function directoryRequest(data,auth='',keepalive=false){const r=await fetch(directory,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(data),keepalive,signal:keepalive?undefined:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok)throw Object.assign(Error(j.error||'Lobby directory unavailable'),{status:r.status});return j}
function directoryNotice(text){const el=document.getElementById('lobby-directory-status');if(el)el.textContent=text}
// New lobbies need an authenticated publication; existing lobbies can renew with their room capability.
// A failed directory request must never invalidate the direct PeerJS room.
async function publishRoom(){
 if(!publicRoom||!hostMode||socket?.readyState!==1||!roomSecret||!players.has(selfId))return;
 if(publication?.secret===roomSecret)return publication.promise;
 const code=room,secret=roomSecret,p=players.get(selfId),data={action:'publish',code,secret,host:p.name,n:players.size,phase:game.phase==='lobby'?'lobby':'playing'};
 const live=()=>hostMode&&socket?.readyState===1&&roomSecret===secret&&room===code;
 const task={secret,promise:null};publication=task;
 task.promise=(async()=>{
  try{
   let auth=listed?'':await window.ensureGameSession();
   if(!live())return;
   try{await directoryRequest(data,auth)}catch(e){
    if(e.status!==401)throw e;
    // The room may have expired, or an apparently valid cached session was rejected.
    if(!live())return;
    auth=auth?await window.refreshGameSession(auth):await window.ensureGameSession();
    if(!live())return;
    try{await directoryRequest(data,auth)}catch(retry){
     if(retry.status!==401||listed===false)throw retry;
     // Heartbeat was unauthenticated, followed by a rejected cached token. Refresh once.
     if(!live())return;
     auth=await window.refreshGameSession(auth);
     if(!live())return;
     await directoryRequest(data,auth);
    }
   }
   if(live()){listed=true;directoryNotice(message('Öffentlich gelistet','Publicly listed'))}
  }catch(e){
   if(live()){
    listed=false;
    const detail=Number.isInteger(e.status)?' (HTTP '+e.status+')':'';
    directoryNotice(message('Lobby-Liste nicht verfügbar'+detail+' · Beitritt per Code weiterhin möglich','Directory unavailable'+detail+' · Joining by code still possible'));
    console.warn('Windillion lobby directory',Number.isInteger(e.status)?'HTTP '+e.status:'request/session failed');
   }
  }
 })().finally(()=>{if(publication===task)publication=null});
 return task.promise;
}
function startHeartbeat(){clearInterval(heartbeat);heartbeat=null;if(!publicRoom){directoryNotice(message('Private Lobby · Beitritt per Code','Private lobby · join by code'));return;}directoryNotice(message('Lobby wird veröffentlicht …','Publishing lobby …'));heartbeat=setInterval(publishRoom,30000);void publishRoom()}

const progress=(de,en)=>window.onlineJoinProgress?.(message(de,en));
function connectionError(code,detail){
 const map={401:['Verbindung beendet. Bitte erneut beitreten.','Connection ended. Please join again.'],404:['Lobby nicht mehr erreichbar.','Room is no longer available.'],409:['Lobby voll oder Code bereits vergeben.','Room full or code already in use.'],429:['Zu viele Verbindungsversuche. Bitte kurz warten.','Too many connection attempts. Please wait.']};
 return Object.assign(Error(window.gameLanguage?.()==='en'?(map[code]?.[1]||detail||'Room connection failed.'):(detail||map[code]?.[0]||'Lobby-Verbindung fehlgeschlagen.')),{status:code});
}
async function relayTicket(code,role){
 progress('Browserprüfung …','Verifying browser …');
 let auth=await window.ensureGameSession();
 for(let i=0;i<2;i++){
  const r=await fetch(relayEndpoint+'/api/mp045/ticket',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify({room:code,role}),signal:AbortSignal.timeout(12000)});
  const j=await r.json().catch(()=>({}));
  if(r.status===401&&i===0){auth=await window.refreshGameSession(auth);continue}
  if(!r.ok||typeof j.ticket!=='string')throw connectionError(r.status,r.status===404?message('Multiplayer-Update auf dem Game-Worker fehlt.','The Game Worker multiplayer update is missing.'):j.error||message('Relay nicht verfügbar (HTTP '+r.status+').','Relay unavailable (HTTP '+r.status+').'));
  return j.ticket;
 }
 throw connectionError(401);
}
// Send only gameplay fields across the relay. Internal AI diagnostics are not displayed.
function compactResult(r){if(!r)return r;const {assessment,review_attempts,...rest}=r;
 if(assessment){
  const a={};
  for(const k of ['validity_provider','validity_model','rarity_provider','rarity_model','scoring_scale','version','timing_id'])
   if(typeof assessment[k]==='string')a[k]=assessment[k].slice(0,110);
  for(const k of ['frequency_pct','any_count','conditional_pct','answer_count'])
   if(Number.isFinite(assessment[k]))a[k]=assessment[k];
  a.rarity_cached=!!assessment.rarity_cached;
  rest.assessment=a
 }
 return rest}
function compactState(s){if(!s||typeof s!=='object'||!Array.isArray(s.players))return s;
 return {...s,result:compactResult(s.result),players:s.players.map(p=>({...p,result:compactResult(p.result),results:p.results?.map(compactResult)}))};
}
function compactValue(v){return v?.state?{...v,state:compactState(v.state)}:compactState(v)}
function sendSocket(ws,m){if(ws!==socket||ws.readyState!==1)throw connectionError(503);ws.send(JSON.stringify(m))}
let lastPong=0,selfId='',resumeToken='',epoch=0,lastRevision=-1,latest=null,reconnectTimer=null,keepaliveTimer=null,active=false,joined=false,connecting=false,attempt=0,reconnectUntil=0,roleReady=false,closing=false;
const RESUME_KEY='windillion-mp045-resume';
function remember(){if(joined&&resumeToken)try{sessionStorage.setItem(RESUME_KEY,JSON.stringify({room,token:resumeToken,until:Date.now()+120000}))}catch{}}
function clearPending(error){for(const v of pending.values()){clearTimeout(v.timer);v.reject(error)}pending.clear()}
function connectionStatus(s){window.onlineConnectionChanged?.(s)}
function stopHost(){hostMode=false;roleReady=false;clearInterval(heartbeat);heartbeat=null;listed=false;publication=null;epoch=-1}
function cleanup(explicit=true){
 closing=true;active=false;joined=false;connecting=false;clearTimeout(reconnectTimer);clearInterval(keepaliveTimer);clearInterval(heartbeat);
 if(explicit&&socket?.readyState===1){try{sendSocket(socket,{type:'leave'})}catch{}}
 if(explicit&&hostMode&&publicRoom&&roomSecret&&players.size===1)void directoryRequest({action:'close',code:room,secret:roomSecret},'',true).catch(()=>{});
 const old=socket;socket=null;setTimeout(()=>{try{old?.close(1000,'Leave')}catch{}},explicit?150:0)
 stopHost();clearPending(connectionError(401));players.clear();latest=null;resumeToken='';selfId='';lastRevision=-1;
 try{sessionStorage.removeItem(RESUME_KEY)}catch{}
}
function cleanCheckpoint(){
 return {game:{...game},players:[...players].map(([id,p])=>[id,{...p,result:compactResult(p.result),results:p.results.map(compactResult)}])};
}
function snapshot(reply){
 if(!hostMode||!roleReady||!players.has(selfId)||socket?.readyState!==1)return;
 const views=Object.fromEntries([...players].map(([id,p])=>[id,compactState(state(p))]));
 try{sendSocket(socket,{type:'commit',epoch,checkpoint:cleanCheckpoint(),views,reply})}catch{}
}
function touch(){snapshot()}
function restoreRole(m){
 hostRun++;epoch=m.epoch;hostMode=true;roleReady=true;roomSecret=m.secret;
 players.clear();if(m.checkpoint){game=m.checkpoint.game;for(const [id,p] of m.checkpoint.players)if(m.roster.includes(id)){p.host=id===selfId;WindWorld.rescore(p);players.set(id,p)}}
 else game={phase:'lobby',id:0,round:0,rounds:10,categories:[],prepared_count:0,publicRoom};
 publicRoom=game.publicRoom!==false;
 for(const p of players.values())for(const r of p.results)if(!r.auditDone)void auditResult047(p,r);
 if(players.has(selfId)){
  // Re-run only unfinished model operations; completed results are restored.
  if(game.phase==='generating')void generate(game.repeat===true);
  else if(game.phase==='playing'){
   for(const p of players.values())if(p.status==='verifying'){if(p.pendingAnswer)void verify197(p,p.pendingAnswer);else{p.status='answering';p.deadline=now()+p.remaining}}
   if([...players.values()].some(p=>p.status==='checking')){for(const p of players.values())if(p.status==='checking')p.status='submitted'}
   tick();
  }
  snapshot();startHeartbeat();
 }
}
async function hostMessage(ws,m){
 if(!hostMode||!roleReady)return;
 if(m.type==='refresh'){snapshot();return}
 if(m.type==='remove'){players.delete(m.id);tick();snapshot();void publishRoom();return}
 if(m.type!=='rpc'||typeof m.from!=='string'||!Number.isSafeInteger(m.seq))return;
 const fence=epoch;
 try{
  const value=await dispatch(m.path,m.data,m.from,m.from===selfId);
  if(ws!==socket||!hostMode||epoch!==fence)return;
  const reply={to:m.from,seq:m.seq,value:compactValue(value)};
  if(m.path==='join'&&m.from===selfId&&!heartbeat)startHeartbeat();
  if(['join','start','next','reset','rematch','kick','retry-generation'].includes(m.path))void publishRoom();
  if(['state','vote','preview'].includes(m.path))sendSocket(ws,{type:'reply',epoch,...reply,seq:m.seq});
  else snapshot(reply);
 }catch(e){if(ws===socket&&hostMode&&epoch===fence)try{sendSocket(ws,{type:'reply',epoch,to:m.from,seq:m.seq,error:e.message,status:e.status||500})}catch{}}
}
function updateState(m){
 if(!Number.isSafeInteger(m.revision)||m.revision<=lastRevision)return;
 lastRevision=m.revision;latest=m.value;
 if(joined){connectionStatus('online');window.onlineStateChanged?.(latest)}
}
function disconnected(ws){
 if(ws!==socket||closing)return;
 socket=null;clearInterval(keepaliveTimer);keepaliveTimer=null;stopHost();clearPending(connectionError(503,'Verbindung unterbrochen. Wiederbeitritt läuft.'));
 if(active&&resumeToken){connectionStatus('reconnecting');if(!reconnectUntil)reconnectUntil=Date.now()+115000;scheduleReconnect()}
}
function scheduleReconnect(){
 if(!active||closing||connecting)return;
 if(Date.now()>reconnectUntil){cleanup(false);connectionStatus('expired');return}
 clearTimeout(reconnectTimer);reconnectTimer=setTimeout(async()=>{
  if(!active||closing)return;
  try{await connect('resume');attempt=0;reconnectUntil=0;remember()}
  catch(e){if([401,404].includes(e.status)){cleanup(false);connectionStatus('expired')}else{attempt++;scheduleReconnect()}}
 },Math.min(8000,500*2**Math.min(attempt,4))+Math.random()*250);
}
async function connect(role){
 connecting=true;
 try{
 const ticket=await relayTicket(room,role);
 if(!active||closing)throw connectionError(401);
 const url=relayEndpoint.replace(/^https:/,'wss:')+'/api/mp045/socket?room='+encodeURIComponent(room)+'&role='+role;
 const ws=new WebSocket(url,['windillion-045',ticket]);socket=ws;
 await new Promise((resolve,reject)=>{
  let done=false;
  const finish=e=>{if(done)return;done=true;clearTimeout(timer);e?reject(e):resolve()};
  const timer=setTimeout(()=>{finish(connectionError(503,'Multiplayer-Server antwortet nicht.'));try{ws.close()}catch{}},12000);
  ws.addEventListener('message',event=>{
   if(ws!==socket)return;if(event.data==='pong'){lastPong=Date.now();return}let m;try{m=JSON.parse(event.data)}catch{return}
   if(m.type==='hello'){sendSocket(ws,{type:'hello',token:role==='resume'?resumeToken:undefined});return}
   if(m.type==='ready'){selfId=m.id;resumeToken=m.token;hostMode=m.host;epoch=m.epoch;joined=m.joined||joined;finish();return}
   if(m.type==='role'){restoreRole(m);return}
   if(m.type==='waiting'){connectionStatus('reconnecting');return}
   if(m.type==='state'){updateState(m);return}
   if(m.type==='error'){const e=connectionError(m.code,m.message);if(!done)finish(e);else if(m.code===401||m.code===404){cleanup(false);connectionStatus('expired')}else clearPending(e);return}
   if(m.type==='reply'){const v=pending.get(m.seq);if(!v)return;pending.delete(m.seq);clearTimeout(v.timer);m.error?v.reject(Object.assign(Error(m.error),{status:m.status})):v.resolve(m.value);return}
   if(hostMode)void hostMessage(ws,m);
  });
  ws.addEventListener('error',()=>finish(connectionError(503,'WebSocket-Verbindung fehlgeschlagen.')));
  ws.addEventListener('close',()=>{finish(connectionError(503));disconnected(ws)});
 });
 if(ws!==socket||ws.readyState!==1)throw connectionError(503);
 lastPong=Date.now();clearInterval(keepaliveTimer);keepaliveTimer=setInterval(()=>{if(socket?.readyState===1){if(Date.now()-lastPong>45000){const old=socket;disconnected(old);try{old.close(4000,'Heartbeat timeout')}catch{};return}try{socket.send('ping');remember()}catch{}}},20000);
 }finally{connecting=false}
}
function rpc(path,data={}){
 if(socket?.readyState!==1)return Promise.reject(connectionError(503,'Verbindung wird wiederhergestellt …'));
 return new Promise((resolve,reject)=>{
  const n=++seq,timer=setTimeout(()=>{pending.delete(n);reject(connectionError(503,'Host antwortet nicht. Bitte erneut versuchen.'))},15000);
  pending.set(n,{resolve,reject,timer});
  try{sendSocket(socket,{type:'rpc',seq:n,path,data})}catch(e){clearTimeout(timer);pending.delete(n);reject(e)}
 });
}
window.onlineLeave=()=>cleanup(true);
window.onlineRestore=async()=>{
 let saved;try{saved=JSON.parse(sessionStorage.getItem(RESUME_KEY)||'null')}catch{}
 if(!saved||!saved.token||!saved.room||saved.until<Date.now())return false;
 active=true;closing=false;joined=true;room=saved.room;window.roomCode=room;resumeToken=saved.token;
 try{await connect('resume');remember();return true}catch(e){if([401,404].includes(e.status)){cleanup(false);return false}reconnectUntil=Date.now()+115000;scheduleReconnect();connectionStatus('reconnecting');return true}
};
window.listOnlineRooms=async()=>{let after='',all=[];do{const r=await fetch(directory+(after?'?after='+encodeURIComponent(after):''),{cache:'no-store',signal:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok)throw Error(j.error||'Lobby directory unavailable');all.push(...j.items);after=j.next||''}while(after);return all};
window.onlineCall=async(path,data={},token)=>{
 if(path==='join'){
  const input=document.getElementById('room').value.trim().toUpperCase();
  cleanup(true);closing=false;active=true;joined=false;room=input||randomHex(4).toUpperCase();window.roomCode=room;
  publicRoom=data.publicRoom!==false;game={phase:'lobby',id:0,round:0,rounds:10,categories:[],prepared_count:0,publicRoom};
  try{
   await connect(input?'guest':'host');
   const value=await rpc('join',{...data,uid:W19.profile(),design:window.W20?.design()||''});
   joined=true;remember();return {token:selfId,state:latest||value.state};
  }catch(e){cleanup(true);throw e}
 }
 if(path==='state'&&latest)return latest;
 // The relay does not know the action 'rematch', so it travels as a flagged start.
 if(path==='rematch')return rpc('start',{rematch:true});
 return rpc(path,data);
};
setInterval(()=>{if(hostMode&&roleReady&&socket?.readyState===1)tick()},250);
window.addEventListener('online',()=>{if(active&&!socket&&resumeToken){attempt=0;scheduleReconnect()}});
})();
