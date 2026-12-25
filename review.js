(()=>{const exportCase=async r=>{if(!r)return;const answer=String(r.corrected_answer||r.answer||'').trim(),category=String(r.category||'').trim(),lang=window.gameLanguage?.()==='en'?'en':'de';const report={version:'0.4.11',lang,category,answer,score:r.score,valid:r.valid,comment:String(r.comment||''),assessment:r.assessment||null,review_attempts:r.review_attempts||[]};report.timings=await window.windillionGetTimings?.(r.assessment)||null;report.cache_key=r.assessment?.cache_key||null;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='windillion-v0.4.11-review.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);};window.windillionExportCase=exportCase;window.reviewButton169=(r)=>{if(!r||(!String(r.answer||'').trim()&&!r.review_attempts?.length))return null;const en=window.gameLanguage?.()==='en',b=document.createElement('button');b.type='button';b.className='review-report';b.textContent=en?'Export review':'Prüffall exportieren';b.title=en?'Save this question and score locally; nothing is sent.':'Frage und Bewertung lokal speichern; nichts wird gesendet.';b.style.cssText='font:inherit;font-size:10px;padding:4px 7px;min-height:24px;margin:6px 0 0;max-width:100%;background:transparent;border:1px solid currentColor;color:inherit;opacity:.8;cursor:pointer;';b.onclick=()=>exportCase(r);return b;};})();

window.v17ExportLast=()=>{const r=window.lastV17Review;if(!r){alert(window.gameLanguage?.()==='en'?'No assessment available.':'Noch keine Bewertung verfügbar.');return;}const url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='windillion-v0.4.11-last-assessment.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);};

(()=>{
 const css=document.createElement('style');
 css.textContent=`
 .windillion-notices{position:fixed;left:12px;bottom:12px;z-index:10000;display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:calc(100vw - 24px)}
 .windillion-notice{font: bold 13px/1.45 ui-monospace,monospace;letter-spacing:.02em;color:#e4f7ff;background:#10283a;padding:12px 16px;box-shadow:0 0 0 3px #071521, 0 0 0 6px var(--edge), 6px 6px 0 6px #071521;image-rendering:pixelated;animation:windillion-slide-in .34s steps(7,end) both;overflow-wrap:anywhere}
 .windillion-notice.leaving{animation:windillion-slide-out .24s steps(5,end) both}
 @keyframes windillion-slide-in{from{transform:translateX(calc(-100% - 24px));opacity:0}to{transform:translateX(0);opacity:1}}
 @keyframes windillion-slide-out{to{transform:translateX(calc(-100% - 24px));opacity:0}}
 @media(prefers-reduced-motion:reduce){.windillion-notice,.windillion-notice.leaving{animation:none}}
 .windillion-export-all{display:block;margin:16px 0;padding:10px 14px;font: bold 13px ui-monospace,monospace;cursor:pointer}
 .windillion-vote-bar{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin:10px 0 2px;font:inherit;font-size:12px;color:inherit;opacity:.92}
 .windillion-vote-bar button{font:inherit;font-size:11px;padding:4px 9px;background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.28);cursor:pointer}
 .windillion-vote-bar button:hover:not(:disabled){background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.55)}
 .windillion-vote-bar button.picked{background:rgba(80,245,176,.18);border-color:#50f5b0;color:#50f5b0}
 .windillion-vote-bar button:disabled{opacity:.55;cursor:default}
 `;
 document.head.append(css);
 window.windillionNotice=(name,delta,detail={})=>{
  if(!Number.isFinite(delta)||delta===0)return;
  let stack=document.querySelector('.windillion-notices');
  if(!stack){stack=document.createElement('div');stack.className='windillion-notices';stack.setAttribute('aria-live','polite');document.body.append(stack)}
  const el=document.createElement('div');el.className='windillion-notice';el.setAttribute('role','status');
  el.style.setProperty('--edge',delta>0?'#50f5b0':'#ff4055');
  const en=window.gameLanguage?.()==='en';
  const title=document.createElement('div');title.textContent=name+' · '+(delta>0?'+':'')+delta+(en?' points':' Punkte');el.append(title);
  if(detail.number||detail.category){
   const line=document.createElement('div');line.style.cssText='font-size:11px;font-weight:normal;margin-top:5px;max-width:420px';
   line.textContent=(detail.number?(en?'Question ':'Frage ')+detail.number+' · ':'')+(detail.category||'');el.append(line);
  }
  if(detail.answer){const line=document.createElement('div');line.style.cssText='font-size:11px;font-weight:normal;margin-top:3px';line.textContent=(en?'Answer: ':'Antwort: ')+detail.answer;el.append(line)}
  if(typeof detail.reason==='string'&&detail.reason.trim()){
   const line=document.createElement('div');line.style.cssText='font-size:11px;font-weight:normal;margin-top:4px;max-width:420px';
   line.textContent=(en?'Reason: ':'Grund: ')+detail.reason.slice(0,240);el.append(line);
  }
  stack.append(el);setTimeout(()=>{el.classList.add('leaving');setTimeout(()=>{el.remove();if(!stack.children.length)stack.remove()},260)},detail.reason?10000:5500)
 };
 window.windillionExportAll=async(players)=>{
  const lang=window.gameLanguage?.()==='en'?'en':'de';
  const report={version:'0.4.11',lang,players:players.map(p=>({name:p.name,questions:(p.results||[]).map((r,i)=>({
   number:i+1,category:r.category||'',answer:r.corrected_answer||r.answer||'',input:r.answer||'',valid:!!r.valid,score:r.score??0,reason:r.reason||'',comment:r.comment||'',assessment:r.assessment||null,review_attempts:r.review_attempts||[]
  }))})),rejected:players.flatMap(p=>(p.results||[]).flatMap((r,i)=>(r.review_attempts||[]).filter(a=>a&&!a.valid).map(a=>({
   player:p.name,number:i+1,category:r.category||'',answer:a.answer||'',final_valid:!!r.valid,reason:r.reason||'',model:a.assessment?.validity_model||a.assessment?.model||null,valid_pct:a.assessment?.decision_check?.valid_pct??null,verdict:a.assessment?.decision_check?.verdict||null,comment:a.comment||''
  }))))};
  await Promise.all(report.players.flatMap(p=>p.questions.map(async q=>{q.timings=await window.windillionGetTimings(q.assessment)})));
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='windillion-v0.4.11-alle-fragen.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
 };
 window.windillionGetTimings=async assessment=>{
  if(!assessment?.timing_id)return assessment?.timing_cache?{state:'cache'}:null;
  try{
   const response=await windillionGameFetch033({action:'timings047',id:assessment.timing_id},15000);
   if(response.ok){const t=(await response.json()).timing;if(t)return t}
  }catch{}
  return {id:assessment.timing_id,state:'unavailable',providers:assessment.timing_snapshot||null,rarity:assessment.rarity_attempts||null}
 };
 window.windillionExportButton=players=>{
  const b=document.createElement('button');b.type='button';b.className='windillion-export-all';
  b.textContent=window.gameLanguage?.()==='en'?'Export all questions as JSON':'Alle Fragen als JSON exportieren';
  b.onclick=()=>window.windillionExportAll(players);return b
 };
 window.windillionScoringVoteBar=entry=>{
  if(!entry?.valid||!entry.score)return null;
  const en=window.gameLanguage?.()==='en';
  const wrap=document.createElement('div');wrap.className='windillion-vote-bar';
  const lbl=document.createElement('span');lbl.textContent=en?'Score fair?':'Punkte fair?';lbl.style.opacity='.8';
  const info=document.createElement('span');info.style.cssText='color:#50f5b0;font-size:11px';
  const btns=[];
  const mk=(text,vote)=>{
   const b=document.createElement('button');b.type='button';b.textContent=text;
   b.onclick=async()=>{
    btns.forEach(x=>x.disabled=true);b.classList.add('picked');
    try{await windillionGameFetch033({action:'scoringVote206',score:entry.score,vote,topic:entry.topic||''},8000);info.textContent=en?'✓':'✓'}
    catch{btns.forEach(x=>x.disabled=false);b.classList.remove('picked');info.textContent='!'}
   };
   btns.push(b);return b;
  };
  wrap.append(lbl,mk(en?'Too low':'Zu wenig',-1),mk(en?'Fair':'Passt',0),mk(en?'Too high':'Zu viel',1),info);
  return wrap;
 };
})();
