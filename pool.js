// V0.4.7: a separate development tester token (never the actual API key).
window.windillionDeepSeekTestOff=()=>sessionStorage.removeItem('windillion-deepseek-test046');
window.windillionDeepSeekHeaders046=()=>{try{const k=sessionStorage.getItem('windillion-deepseek-test046');return k?{'X-Windillion-DeepSeek-Test':k}:{}}catch{return {}}};
window.windillionDeepSeekTest=async()=>{const k=prompt('Windillion DeepSeek-Testcode (nicht AMD-API-Key):');if(!k?.trim())return;try{sessionStorage.setItem('windillion-deepseek-test046',k.trim());const r=await fetch('https://glidillion-api.lalithahettipathira.workers.dev/api/deepseek046/status',{headers:window.windillionDeepSeekHeaders046(),signal:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok||!j.enabled){window.windillionDeepSeekTestOff();alert('DeepSeek-Test nicht aktiviert. Testcode und Worker-Konfiguration prüfen.');return}alert('DeepSeek-Test ist in diesem Tab aktiviert. Bitte nur privat testen.');}catch{window.windillionDeepSeekTestOff();alert('DeepSeek-Teststatus nicht erreichbar.');}};
document.addEventListener('DOMContentLoaded',()=>{const u=new URL(location.href);if(u.searchParams.get('deepseek-test')==='1'){u.searchParams.delete('deepseek-test');history.replaceState(null,'',u.href);void window.windillionDeepSeekTest()}});
window.windillionProviderText046=source=>{
 const p=source?.provider,m=source?.model||'';if(!p)return '';
 const en=window.gameLanguage?.()==='en';
 if(p.endsWith(' + DeepSeek'))return p;
 if(p==='DeepSeek')return /deepseek-(?:v4\.1-)?flash/i.test(m)?'DeepSeek Flash':(m?'DeepSeek · '+m:'DeepSeek');
 if(p==='NVIDIA'&&/nemotron/i.test(m))return 'Nemotron';
 if(p==='Windillion'||p==='1 IN A WINDILLION')return /prepared/i.test(m)?(en?'Prepared answers':'Vorbereitete Antworten'):(en?'Answer cache':'Antwortcache');
 return p+(m?' · '+m:'')
};
window.windillionShowProvider046=(source,result=source?.result)=>{
 const el=document.getElementById('ai-progress');if(!el)return;
 const a=result?.assessment,en=window.gameLanguage?.()==='en',name=window.windillionProviderText046;
 const factual=name(source?.provider?source:{provider:a?.validity_provider,model:a?.validity_model});
 const score=a?.rarity_provider?name({provider:a.rarity_provider,model:a.rarity_model}):'';
 const parts=[];
 if(factual)parts.push((en?'Check ':'Erstprüfung ')+factual);
 if(score)parts.push((en?'Rarity ':'Seltenheit ')+score+(a.rarity_cached?' (Cache)':''));
 el.textContent=parts.join(' · ');
};
// Browser sessions may become invalid before their locally cached expiry (e.g. IP change).
async function windillionGameFetch033(body, timeout, withAccount=false){
 const send=auth=>fetch('https://glidillion-api.lalithahettipathira.workers.dev/api/game',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+auth,...window.windillionDeepSeekHeaders046(),...(withAccount?{'X-Windillion-Account':window.W20?.token()||''}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(timeout)});
 const auth=await window.ensureGameSession();
 const response=await send(auth);
 if(response.status!==401)return response;
 // A 401 is returned before game operations are dispatched. Never retry other HTTP errors here.
 return send(await window.refreshGameSession(auth));
}
window.W19=(()=>{
 const cache=new Map(),shownQueue=new Map();
 function profile(name=''){
  if(!name&&window.W20?.profile())return window.W20.profile().id;
  const key='windillion-id:'+name.trim().toLowerCase();
  if(!cache.has(key)){
   let id;try{id=localStorage.getItem(key)}catch{}
   if(!/^[a-f0-9-]{36}$/.test(id||'')){id=crypto.randomUUID();try{localStorage.setItem(key,id)}catch{}}
   cache.set(key,id)
  }return cache.get(key)
 }
 async function send(body){
  const res=await windillionGameFetch033(body,30000,true);
  const data=await res.json();if(!res.ok)throw Object.assign(Error(data.error||'Pool offline'),{code:data.code,status:res.status});return data
 }
 async function draw(players,topics,count,options={}){
  await Promise.all([...shownQueue.values()].map(item=>item.promise||flushShown(item)));
  const room=crypto.randomUUID(),{questions}=await send({action:'pool',room,players,topics,count,lang:window.gameLanguage?.()||'de',mode:options.mode||'multi',cycle:options.cycle||0,repeat:options.repeat===true});
  return questions.map(q=>({...q,room}))
 }
 function flushShown(item){
  if(item.promise)return item.promise;
  item.promise=send(item.body).catch(()=>new Promise(r=>setTimeout(r,1200)).then(()=>send(item.body))).then(()=>{shownQueue.delete(item.key)}).catch(e=>{item.promise=null;throw e});return item.promise;
 }
 function record(q,players,result,seconds){
  const body={action:result?'result':'shown',players,room:q.room,q:q.id,score:result?.score,attempts:result?.attempts,skipped:result?.reason==="skip",seconds,answer:result?.corrected_answer||result?.answer};
  if(!result){const key=q.room+':'+q.id+':'+[...players].sort().join(',');if(!shownQueue.has(key))shownQueue.set(key,{key,body,promise:null});flushShown(shownQueue.get(key)).catch(e=>console.warn('Windillion Verlauf',e.message));return;}
  send(body).catch(()=>setTimeout(()=>send(body).catch(e=>console.warn('Windillion Verlauf',e.message)),3500))
 }
  async function vote(q,uid,vote,reason){
  const body={action:'vote',room:q.room,q:q.id,players:[uid],vote,reason};
  try{return await send(body)}catch{await new Promise(r=>setTimeout(r,1100));return send(body)}
 }
 function feedback(q,uid,hide,remote){
  const box=document.getElementById('vote'),key=q.room+':'+q.id+uid;
  if(box.dataset.key===key)return;
  box.dataset.key=key;box.replaceChildren();if(hide)return;
  const en=window.gameLanguage?.()==='en';
  const status=document.createElement('span'),good=document.createElement('button'),bad=document.createElement('button'),why=document.createElement('select');
  status.textContent=en?'Question?':'Frage bewerten';
  for(const b of [good,bad]){
   b.type='button';b.title=b===good?(en?'Good question':'Gute Frage'):(en?'Poor question':'Schlechte Frage');
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','false');
   b.style.setProperty('--ink',b===good?'#64ffbd':'#ff628a');
   b.innerHTML='<svg width="22" height="22" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" fill="currentColor"><path d="M1 7h3v8H1zM5 7h1V5h1V3h1V1h3v4h-1v1h5v4h-1v3h-1v2H5z"/><path fill="#081b31" d="M12 8h3v1h-3zM12 11h2v1h-2zM2 13h1v1H2z"/></svg>';
   if(b===bad)b.firstChild.style.transform='rotate(180deg)'
  }
  const labels=en?['Optional reason','Too easy','Too difficult','Too narrow','Repetitive','Unclear','Factually wrong','Scoring error']:['Grund (optional)','Zu einfach','Zu schwierig','Zu spezifisch','Repetitiv','Unklar','Sachfehler','Bewertungsfehler'];
  ['','easy','hard','narrow','repeat','unclear','fact','scoring'].forEach((v,i)=>why.add(new Option(labels[i],v)));
  why.hidden=true;why.style.display="none";box.append(status,good,bad,why);
  async function save(value,reason=''){
   good.disabled=bad.disabled=why.disabled=true;
   try{await (remote?remote(value,reason):vote(q,uid,value,reason));status.textContent=en?'Thanks!':'Danke!';
   good.setAttribute('aria-pressed',value===1);bad.setAttribute('aria-pressed',value===-1);why.hidden=value===1;why.style.display=value===1?"none":"inline-block";why.value=reason}
   catch{status.textContent=en?'Retry':'Erneut versuchen'}
   finally{good.disabled=bad.disabled=why.disabled=false}
  }
  good.onclick=()=>save(1);bad.onclick=()=>save(-1);why.onchange=()=>save(-1,why.value)
 }
 function soloOptions(){try{return {mode:'solo',cycle:Number(localStorage.getItem('windillion-cycle192')||0)||0,repeat:localStorage.getItem('windillion-repeat192')==='true'}}catch{return {mode:'solo',cycle:0,repeat:false}}}
 function resetCycle(){try{localStorage.setItem('windillion-cycle192',String(Date.now()))}catch{}}
 function setRepeat(v){try{localStorage.setItem('windillion-repeat192',String(!!v))}catch{}}
 let timer,serial=0;
 function previewNow(category,answer){return send({action:'preview192',category,answer:answer.trim(),lang:window.gameLanguage?.()||'de'})}
 function preview(category,answer,transport=previewNow){clearTimeout(timer);const seq=++serial;if(!category||(answer.match(/\p{L}/gu)||[]).length<4||answer.length>200)return;timer=setTimeout(()=>{if(seq===serial)transport(category,answer).catch(()=>{})},650)}
 function clearPreview(){clearTimeout(timer);serial++}
 return {profile,draw,record,vote,feedback,soloOptions,resetCycle,setRepeat,preview,previewNow,clearPreview}

})();

fetch('https://glidillion-api.lalithahettipathira.workers.dev/features',{cache:'no-store'}).then(r=>r.json()).then(x=>{if(x.topicsEnabled===true)document.documentElement.classList.add('topics195')}).catch(()=>{});

window.judgeRound196=async(category,entries,lang)=>{
 const answered=entries.filter(e=>e.answer);const answers=answered.map(e=>e.answer),proofs=answered.map(e=>e.checkProof||null);
 let results=[];
 if(answers.length){
  const r=await windillionGameFetch033({action:'rarity197',category,answers,proofs,lang},70000);
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'NVIDIA');
  results=data.results;
  if(!Array.isArray(results)||results.length!==answers.length||!results.every(v=>v&&typeof v.valid==='boolean'&&Number.isInteger(v.score)&&v.score<=100&&v.score>=0&&v.score%5===0))throw Error('Invalid batch')
 }
 let i=0;
 function enrich(e){
  const r=results[i++],v=e.answerProvider;
  if(v?.provider)r.assessment={...r.assessment,validity_provider:v.provider,validity_model:v.model,...(v.timing_id?{timing_id:v.timing_id}:{})};
  return r
 }
 return entries.map(e=>e.answer?enrich(e):{valid:false,score:0,comment:e.reason==='skip'?'Übersprungen.':'Zeit abgelaufen.'})
};

window.checkAnswer197=async(category,answer,lang)=>{
 const r=await windillionGameFetch033({action:'check197',category,answer,lang},70000);
 const v=await r.json();
 if(!r.ok||typeof v.valid!=='boolean')throw Error(v.error||'NVIDIA');
 return v
};


window.auditWindillion047=async(category,answer,lang,savedId,onId=()=>{})=>{
 const call=async body=>{
  const r=await windillionGameFetch033({action:'audit047',...body},15000);
  if(!r.ok)throw Error('Nachprüfung nicht verfügbar');
  return r.json()
 };
 let id=savedId;
 if(!id){const q=await call({category,answer,lang});if(!q.id)return null;id=q.id;onId(id)}
 for(let i=0;i<100;i++){
  await new Promise(r=>setTimeout(r,10000));
  try{const v=await call({id});if(v.state==='done')return v;if(['unresolved','missing'].includes(v.state))return null}catch{}
 }
 return null
};

window.auditScore047=async id=>{
 const r=await windillionGameFetch033({action:'audit047',id,score:true},70000);
 const j=await r.json();return r.ok?j.result:null
};

// Audit attempts in submission order; unresolved earlier attempts must not be skipped.
window.windillionAuditRound049=async(r,lang,changed=()=>{})=>{
 const attempts=(r.review_attempts||[]).filter(x=>x.answer).map(x=>x);
 if(r.answer&&!attempts.some(x=>x.answer===r.answer&&x.valid===r.valid))attempts.push({answer:r.answer,valid:r.valid});
 r.auditIds049??={};
 for(let i=0;i<attempts.length;i++){
  const a=attempts[i],v=await window.auditWindillion047(r.category,a.answer,lang,r.auditIds049[i],id=>{r.auditIds049[i]=id;changed()});
  if(typeof v?.valid!=='boolean')return null;
  if(v.valid){if(r.valid&&a.answer===r.answer)return {valid:true,score:r.score,answer:r.answer,corrected_answer:r.corrected_answer,assessment:r.assessment,reason:v.reason};
   const j=await window.auditScore047(r.auditIds049[i]);if(!j?.valid)return null;return {...j,answer:a.answer,reason:v.reason};}
 }
 return attempts.length?{valid:false,score:0,answer:r.answer,corrected_answer:null,reason:'Nachprüfung'}:null;
};
