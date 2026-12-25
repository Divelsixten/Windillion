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
 .windillion-vote-bar{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin:12px 0 4px;padding:8px 10px;background:#10283a;color:#e4f7ff;font:bold 11px/1.3 ui-monospace,monospace;letter-spacing:.03em;box-shadow:0 0 0 2px #071521,0 0 0 4px #2a5372,4px 4px 0 4px #071521;image-rendering:pixelated}
 .windillion-vote-bar button{font:inherit;font-size:11px;padding:4px 9px;background:#16364d;color:#e4f7ff;border:2px solid #3a6b8f;cursor:pointer;text-transform:uppercase;letter-spacing:.04em}
 .windillion-vote-bar button:hover:not(:disabled){background:#1f4a68;border-color:#7cc4fa}
 .windillion-vote-bar button.picked{background:#184e3b;border-color:#50f5b0;color:#50f5b0}
 .windillion-vote-bar button:disabled{opacity:.6;cursor:default}
 .windillion-graph-bg{position:fixed;inset:0;z-index:10001;background:rgba(4,12,20,.82);display:grid;place-items:center;padding:16px}
 .windillion-graph-box{width:min(580px,100%);background:#0d2130;color:#e4f7ff;padding:16px;font:12px/1.45 ui-monospace,monospace;box-shadow:0 0 0 3px #071521,0 0 0 6px #50f5b0,6px 6px 0 6px #071521;max-height:88vh;overflow:auto}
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
 async function openScoringGraphModal(initialTopic=''){
  const bg=document.createElement('div');bg.className='windillion-graph-bg';
  const box=document.createElement('div');box.className='windillion-graph-box';
  bg.append(box);bg.onclick=e=>{if(e.target===bg)bg.remove()};document.body.append(bg);
  let curTopic=initialTopic||'';
  const render=async()=>{
   box.textContent='Lade Bewertungs-Graph …';
   try{
    const d=await window.W20.api('scoringVotes206',curTopic?{topic:curTopic}:{});
    const br=d.brackets||[],gb=d.globalBrackets||[],W=520,H=180,pad=28;
    const px=i=>pad+i*(W-pad*2)/Math.max(1,br.length-1),py=v=>H-pad-(v/100)*(H-pad*2);
    const basePts=br.map((b,i)=>`${px(i).toFixed(1)},${py(b.score).toFixed(1)}`).join(' ');
    const globPts=gb.map((b,i)=>`${px(i).toFixed(1)},${py(b.suggested).toFixed(1)}`).join(' ');
    const sugPts=br.map((b,i)=>`${px(i).toFixed(1)},${py(b.suggested).toFixed(1)}`).join(' ');
    const dots=br.map((b,i)=>`<circle cx="${px(i).toFixed(1)}" cy="${py(b.suggested).toFixed(1)}" r="${b.total?4:2}" fill="${b.total?'#50f5b0':'#527a96'}"/><text x="${px(i).toFixed(1)}" y="${H-8}" text-anchor="middle" fill="#8bb4cf" font-size="10">${b.score}</text>`).join('');
    const rowsHtml=br.map(b=>`<tr><td>${b.score}</td><td>${b.total}</td><td>${b.low}</td><td>${b.ok}</td><td>${b.high}</td><td style="color:${b.suggested>b.score?'#50f5b0':b.suggested<b.score?'#ff6b7a':'#8bb4cf'}">${b.suggested} (${b.shift>0?'+':''}${b.shift})</td></tr>`).join('');
    const opts=['<option value="">Alle Themen (Gesamt · '+d.globalTotal+' Stimmen)</option>',...(d.topics||[]).map(t=>`<option value="${t.topic.replace(/"/g,'&quot;')}"${t.topic===curTopic?' selected':''}>${t.topic} (${t.total} · Ø ${t.avgShift>0?'+':''}${t.avgShift})</option>`)].join('');
    const devChips=(d.topics||[]).slice(0,6).map(t=>`<button type="button" data-tp="${t.topic.replace(/"/g,'&quot;')}" style="font:inherit;font-size:10px;padding:3px 7px;background:${t.topic===curTopic?'#184e3b':'#16364d'};color:${t.avgShift>0?'#50f5b0':t.avgShift<0?'#ff6b7a':'#e4f7ff'};border:1px solid #3a6b8f;cursor:pointer">${t.topic}: ${t.avgShift>0?'+':''}${t.avgShift} (${t.total})</button>`).join('');
    box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px"><strong>BEWERTUNGS-GRAPH · ${curTopic||'ALLE THEMEN'} (${d.total})</strong><button type="button" id="w-g-close" style="font:inherit;background:#16364d;color:#e4f7ff;border:2px solid #3a6b8f;padding:2px 8px;cursor:pointer">✕</button></div><div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap"><select id="w-g-topic" style="flex:1;min-width:200px;font:inherit;background:#081622;color:#e4f7ff;border:2px solid #3a6b8f;padding:4px 6px">${opts}</select></div>${devChips?`<div style="margin-bottom:8px"><div style="font-size:10px;color:#8bb4cf;margin-bottom:4px">STÄRKSTE ABWEICHUNGEN (KLICK ZUM PRÜFEN):</div><div style="display:flex;gap:5px;flex-wrap:wrap">${devChips}</div></div>`:''}<div style="font-size:10px;color:#8bb4cf;margin-bottom:6px">Grau gestrichelt = Aktuell · Blau = Global · Grün = Interpoliert (${curTopic||'Global'})</div><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:#081622;border:2px solid #244863;margin-bottom:10px"><polyline fill="none" stroke="#527a96" stroke-width="1.5" stroke-dasharray="4 4" points="${basePts}"/>${curTopic?`<polyline fill="none" stroke="#7cc4fa" stroke-width="1.5" stroke-dasharray="2 3" points="${globPts}"/>`:''}<polyline fill="none" stroke="#50f5b0" stroke-width="2.5" points="${sugPts}"/>${dots}</svg><table style="width:100%;border-collapse:collapse;font-size:11px;text-align:right"><thead><tr style="color:#8bb4cf;border-bottom:1px solid #244863"><th>Stufe</th><th>Stimmen</th><th>Zu wenig</th><th>Passt</th><th>Zu viel</th><th>Vorschlag</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
    box.querySelector('#w-g-close').onclick=()=>bg.remove();
    box.querySelector('#w-g-topic').onchange=e=>{curTopic=e.target.value;render()};
    box.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{curTopic=b.dataset.tp;render()});
   }catch(e){box.textContent='Fehler: '+(e.message||e)}
  };
  render();
 }
 window.windillionScoringVoteBar=entry=>{
  if(!entry?.valid||!entry.score)return null;
  const en=window.gameLanguage?.()==='en';
  const wrap=document.createElement('div');wrap.className='windillion-vote-bar';
  const lbl=document.createElement('span');lbl.textContent=en?'SCORE?':'PUNKTE?';lbl.style.color='#8bb4cf';
  const info=document.createElement('span');info.style.cssText='color:#50f5b0;font-size:10px';
  const btns=[];
  const mk=(text,vote)=>{
   const b=document.createElement('button');b.type='button';b.textContent=text;
   b.onclick=async()=>{
    btns.forEach(x=>x.disabled=true);b.classList.add('picked');
    try{await windillionGameFetch033({action:'scoringVote206',score:entry.score,vote,topic:entry.topic||''},8000);info.textContent=en?'THANKS ✓':'DANKE ✓'}
    catch{btns.forEach(x=>x.disabled=false);b.classList.remove('picked');info.textContent='!'}
   };
   btns.push(b);return b;
  };
  wrap.append(lbl,mk(en?'Too low':'Zu wenig',-1),mk(en?'Fair':'Passt',0),mk(en?'Too high':'Zu viel',1));
  if(window.W20?.profile?.()?.role==='admin'){
   const gb=document.createElement('button');gb.type='button';gb.textContent='Graph';gb.style.borderColor='#50f5b0';
   gb.onclick=()=>openScoringGraphModal(entry.topic||'');wrap.append(gb);
  }
  wrap.append(info);
  return wrap;
 };
})();
