/* V0.2 — presentation only (Option B end screen + locked winner header), no network or model calls. */
(()=>{'use strict';
const el=id=>document.getElementById(id),en=()=>window.gameLanguage?.()==='en',fmt=n=>Math.round(Number(n)||0).toLocaleString(en()?'en-GB':'de-CH');
const tr=(a,b)=>en()?b:a;
const height=p=>Math.max(0,Math.min(WindWorld.maximum,Number(p?.total)||0));
const totalPts=p=>(p?.results||[]).reduce((sum,r)=>sum+(Number(r?.score)||0),0);
const PROFILE_COLORS=['#9ad7ef','#f0b97e','#b4bcf8','#f29ab4','#98dfbc','#7fc4f5','#dab0f5','#eadb9e'];
const DL_SVG='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 2v8M4.5 7L8 10.5 11.5 7M2.5 13h11"/></svg>';
const CHEV_SVG='<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 4.2 6 7.7l3.5-3.5"/></svg>';

function statusInfo(status){
 if(status==='done'||status==='submitted')return {cls:'ready',label:tr('Abgegeben','Ready')};
 if(status==='verifying'||status==='checking')return {cls:'check',label:tr('Wird geprüft …','Checking …')};
 if(status==='batch-error')return {cls:'err',label:tr('Fehler bei Prüfung','Check error')};
 if(status==='answering')return {cls:'think',label:tr('Antwortet …','Answering …')};
 return null;
}

function live(ps,own,kick){
 const box=el('live01'),list=el('live01-list');
 if(!box||!list)return;
 const summaryEl=box.querySelector('summary');
 const sorted=ps.map((p,i)=>({...p,liveKey:String(i)})).sort((a,b)=>height(b)-height(a));
 const leadH=sorted.length?height(sorted[0]):0;
 const hasResults=sorted.some(p=>p.result!=null);
 const isSelf=p=>(typeof own==='number'?p.liveKey===String(own):p.name===own);
 const selfLeading=leadH>0&&sorted.some(p=>isSelf(p)&&height(p)===leadH);
 box.classList.toggle('self-lead',selfLeading);
 box.classList.toggle('has-results',hasResults);
 if(summaryEl){
  const headSig=JSON.stringify([en(),sorted.length,hasResults]);
  if(summaryEl.dataset.sig!==headSig){
   summaryEl.dataset.sig=headSig;
   const title=document.createElement('span');title.className='live01-title';
   title.textContent=hasResults?tr('RANGLISTE · RUNDE','LEADERBOARD · ROUND'):tr('RANGLISTE','LEADERBOARD');
   const count=document.createElement('span');count.className='live01-count';
   count.textContent=String(sorted.length);
   summaryEl.replaceChildren(title,count);
  }
 }
 const sig=JSON.stringify([en(),own,!!kick,hasResults,sorted.map(p=>[p.liveKey,p.name,height(p),p.status,p.result?{a:p.result.corrected_answer||p.result.answer||'',s:p.result.score||0,d:p.result.altitude_delta||0,r:p.result.reason||''}:null])]);
 if(list.dataset.sig===sig)return;
 list.dataset.sig=sig;
 const before=new Map(Array.from(list.children,n=>[n.dataset.name,n]));
 const oldY=new Map(Array.from(before,([k,n])=>[k,n.getBoundingClientRect().top]));
 const frag=document.createDocumentFragment();
 sorted.forEach(p=>{
  const self=isSelf(p),lead=leadH>0&&height(p)===leadH,res=p.result;
  const row=before.get(p.liveKey)||document.createElement('div');
  row.dataset.name=p.liveKey;
  row.className='live01-row'+(self?' self':'')+(lead?' lead':'')+(res?' with-res':'');
  const r=document.createElement('span');
  r.className='live01-rank';
  r.textContent=(sorted.findIndex(q=>height(q)===height(p))+1)+'.';
  const nameWrap=document.createElement('span');
  nameWrap.className='live01-name-wrap';
  const st=statusInfo(p.status);
  if(st){
   const dot=document.createElement('span');
   dot.className='live01-dot '+st.cls;
   dot.title=st.label;
   dot.setAttribute('aria-hidden','true');
   nameWrap.append(dot);
  }
  const name=document.createElement('span');
  name.className='live01-name';
  name.textContent=p.name;
  nameWrap.title=p.name+(st?' · '+st.label:'');
  nameWrap.append(name);
  const h=document.createElement('span');
  h.className='live01-alt';
  h.textContent=fmt(height(p))+' m';
  const parts=[r,nameWrap,h];
  if(kick&&p.name!==own){
   const b=document.createElement('button');b.type='button';b.className='live01-kick';b.textContent='×';
   b.title=tr('Spieler entfernen','Remove player');b.setAttribute('aria-label',b.title+': '+p.name);
   b.onclick=()=>kick(p.name);row.classList.add('can-kick');parts.push(b);
  }else{
   row.classList.remove('can-kick');
  }
  if(res){
   const [,tone]=toneFor(res);
   const ans=String(res.corrected_answer||res.answer||'').trim();
   const delta=Math.round(Number(res.altitude_delta)||0);
   const score=res.reason==='api-error'?'—':`${Number(res.score)||0}/100`;
   const sub=document.createElement('div');
   sub.className='live01-res';
   sub.style.setProperty('--tone',tone);
   const ansText=ans?`“${ans}”`:'—';
   sub.textContent=`${ansText} · ${score} · ${delta>=0?'+':''}${fmt(delta)} m`;
   sub.title=sub.textContent;
   parts.push(sub);
  }
  row.replaceChildren(...parts);
  frag.append(row);
 });
 list.replaceChildren(frag);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!box.hidden&&box.open){
  for(const row of list.children){
   const old=oldY.get(row.dataset.name);
   if(old!=null){
    const dy=old-row.getBoundingClientRect().top;
    if(Math.abs(dy)>1)row.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:260,easing:'ease-out'});
   }
  }
 }
}

function verdict(r){return r.reason==='api-error'?tr('Nicht bewertet','Not assessed'):r.valid?tr('Korrekt','Correct'):r.reason==='skip'?tr('Übersprungen','Skipped'):r.reason==='timeout'?tr('Zeit abgelaufen','Time expired'):tr('Falsch','Incorrect');}
function note(r){const direct=typeof r.comment==='string'?r.comment.trim():'';return r.reason==='api-error'?direct:'';}
function feedback(r){const n=el('comment');if(!n)return;const label=verdict(r);const text=note(r);n.textContent=text?(label+': '+text):label;}

function toneFor(r){
 const meta=window.toneMeta?.(r?.score);
 if(Array.isArray(meta)&&meta[1])return meta;
 return [verdict(r),'#C5D2DE'];
}

let selectedName=null,selectedIndex=0,finishSig='',menuOpen=false,outsideBound=false;

function closeExportMenu(){
 menuOpen=false;
 const menu=el('finish-export-menu'),btn=el('finish-export-btn');
 if(menu)menu.hidden=true;
 if(btn)btn.setAttribute('aria-expanded','false');
}

function bindOutside(){
 if(outsideBound)return;
 outsideBound=true;
 document.addEventListener('click',e=>{
  if(!menuOpen)return;
  const wrap=el('finish-export-wrap');
  if(wrap&&!wrap.contains(e.target))closeExportMenu();
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menuOpen)closeExportMenu();
 });
}

function ensureFinishChrome(finish,summary,leaderboard){
 const eyebrow=finish.querySelector('.eyebrow');
 const scoreWrap=finish.querySelector('.final-score');
 if(eyebrow&&!finish.dataset.optbChrome){
  finish.dataset.optbChrome='1';
 }
 // Remove legacy unstyled full-width export button whenever Flight01 manages export
 el('export-all-047')?.remove();

 let kpis=el('finish-kpis');
 if(!kpis&&scoreWrap){
  kpis=document.createElement('div');
  kpis.id='finish-kpis';
  kpis.className='fin-kpis';
  scoreWrap.after(kpis);
 }

 let boardHead=el('finish-board-head');
 if(!boardHead&&leaderboard){
  boardHead=document.createElement('div');
  boardHead.id='finish-board-head';
  boardHead.className='mp-board-head';
  leaderboard.before(boardHead);
 }

 let inspectBar=el('finish-inspect-bar');
 if(!inspectBar){
  inspectBar=document.createElement('div');
  inspectBar.id='finish-inspect-bar';
  inspectBar.className='fin-inspect-bar';
  const anchor=el('flight-profile')||summary;
  anchor.before(inspectBar);
 }

 // Hide bare legacy H2 next to summary — replaced by structured Option B log header
 finish.querySelectorAll(':scope > h2').forEach(h=>{if(h.id!=='finish-log-title')h.classList.add('fin-legacy-h2');});

 let logHead=el('finish-log-head');
 if(!logHead&&summary){
  logHead=document.createElement('div');
  logHead.id='finish-log-head';
  logHead.className='fin-log-head';
  const title=document.createElement('h2');
  title.id='finish-log-title';
  const wrap=document.createElement('div');
  wrap.id='finish-export-wrap';
  wrap.className='fin-export-wrap';
  const btn=document.createElement('button');
  btn.type='button';
  btn.id='finish-export-btn';
  btn.className='fin-export-btn';
  btn.setAttribute('aria-haspopup','menu');
  btn.setAttribute('aria-expanded','false');
  btn.innerHTML=`${DL_SVG}<span>EXPORT</span>${CHEV_SVG}`;
  const menu=document.createElement('div');
  menu.id='finish-export-menu';
  menu.className='fin-export-menu';
  menu.setAttribute('role','menu');
  menu.hidden=true;
  btn.onclick=e=>{
   e.stopPropagation();
   menuOpen=!menuOpen;
   menu.hidden=!menuOpen;
   btn.setAttribute('aria-expanded',String(menuOpen));
  };
  wrap.append(btn,menu);
  logHead.append(title,wrap);
  summary.before(logHead);
 }

 if(summary){
  summary.classList.add('fin-log-list','w-scroll');
 }
 return {eyebrow,kpis,boardHead,inspectBar,logHead};
}

function updateWinnerHeader(finish,ps,eyebrow,kpis){
 const isMp=ps.length>1;
 const winner=ps[0];
 const tied=ps.filter(p=>height(p)===height(winner));
 const wResults=winner.results||[];
 const wPts=totalPts(winner);
 const avg=wResults.length?Math.round(wPts/wResults.length):0;
 const best=wResults.reduce((a,b)=>((Number(b?.altitude_delta)||0)>(Number(a?.altitude_delta)||0)?b:a),wResults[0]||null);
 const bestDelta=Math.max(0,Number(best?.altitude_delta)||0);
 const bestTone=best?toneFor(best):['—','#b8d6e6'];
 const bestTier=best&&best.valid?String(bestTone[0]):'—';

 if(eyebrow){
  eyebrow.textContent=tr('FLUG ABGESCHLOSSEN','FLIGHT COMPLETE')+(isMp?tr(' · MULTIPLAYER',' · MULTIPLAYER'):tr(' · SOLO',' · SOLO'));
 }
 // Always keep hero title, altitude, and subtitle locked strictly to the WINNER (never swap to another inspected player!)
 const title=el('finish-title');
 if(title){
  title.textContent=!isMp?tr('Dein Flug','Your flight'):tied.length>1?tr('Gleichstand!','Tie!'):winner.name+tr(' gewinnt!',' wins!');
 }
 const totalEl=el('final-total');
 if(totalEl)totalEl.textContent=fmt(height(winner))+' m';
 const maxEl=el('final-max');
 if(maxEl){
  maxEl.textContent=isMp
   ?(tied.length>1?tied.map(p=>p.name).join(' · ')+' · '+fmt(height(winner))+' m':winner.name+' · '+wPts+' '+tr('Punkte gesamt','points total'))
   :(wPts+' '+tr('Punkte','points')+' · '+wResults.length+' '+tr('Fragen','questions'));
 }
 finish.style.setProperty('--finish-accent',isMp?'#FFD45C':(bestDelta>0?bestTone[1]:'#b8d6e6'));

 if(kpis){
  const makeKpi=(label,val,color)=>{
   const d=document.createElement('div');
   d.className='fin-kpi';
   const sm=document.createElement('small');sm.textContent=label;
   const st=document.createElement('strong');st.textContent=val;
   if(color)st.style.color=color;
   d.append(sm,st);return d;
  };
  kpis.replaceChildren(
   makeKpi(tr('DURCHSCHNITT','AVERAGE'),avg+'/100'),
   makeKpi(tr('STÄRKSTER AUFWIND','BEST CLIMB'),'+'+fmt(bestDelta)+' m',bestDelta>0?bestTone[1]:'#cfe4f0'),
   isMp
    ?makeKpi(tr('PILOTEN','PILOTS'),ps.length+' '+tr('im Flug','flying'))
    :makeKpi(tr('HÖCHSTSTUFE','TOP TIER'),bestTier.toUpperCase(),bestDelta>0?bestTone[1]:'#cfe4f0')
  );
 }
}

function renderExportMenu(ps,active){
 const menu=el('finish-export-menu');
 if(!menu)return;
 menu.replaceChildren();
 const isMp=ps.length>1;
 const allBtn=document.createElement('button');
 allBtn.type='button';
 allBtn.className='fin-exp-item fin-exp-primary';
 allBtn.setAttribute('role','menuitem');
 const allLbl=document.createElement('span');
 allLbl.textContent=isMp?tr('Alle Spieler als JSON','All players as JSON'):tr('Alle Fragen als JSON','All questions as JSON');
 const allArr=document.createElement('span');allArr.textContent='↓';
 allBtn.append(allLbl,allArr);
 allBtn.onclick=()=>{closeExportMenu();window.windillionExportAll?.(ps);};
 menu.append(allBtn);

 const cases=(active?.results||[]).map((r,idx)=>({r,idx})).filter(({r})=>r&&(String(r.answer||'').trim()||r.review_attempts?.length));
 if(cases.length){
  const sep=document.createElement('div');
  sep.className='fin-exp-sep';
  sep.textContent=tr('EINZELNER PRÜFFALL','SINGLE REVIEW')+(isMp?' ('+active.name.toUpperCase()+')':'');
  menu.append(sep);
  for(const {r,idx} of cases){
   const item=document.createElement('button');
   item.type='button';
   item.className='fin-exp-item';
   item.setAttribute('role','menuitem');
   const left=document.createElement('span');
   left.className='fin-exp-label';
   const num=String(idx+1).padStart(2,'0');
   const ans=String(r.corrected_answer||r.answer||'—').trim();
   left.textContent=num+' · '+ans;
   const right=document.createElement('span');
   right.style.color=toneFor(r)[1];
   right.textContent=r.reason==='api-error'?'—':(r.score+'/100');
   item.append(left,right);
   item.onclick=()=>{closeExportMenu();window.windillionExportCase?.(r);};
   menu.append(item);
  }
 }
}

function renderBoard(leaderboard,boardHead,ps,selIdx,onPick){
 const isMp=ps.length>1;
 leaderboard.hidden=!isMp;
 if(boardHead)boardHead.hidden=!isMp;
 if(!isMp)return;
 if(boardHead){
  boardHead.replaceChildren();
  const l=document.createElement('span');l.textContent=tr('RANGLISTE · KLICKE FÜR DETAILS & PROTOKOLL','STANDINGS · CLICK FOR DETAILS & LOG');
  const r=document.createElement('span');r.textContent=tr('PUNKTE / HÖHE','POINTS / ALTITUDE');
  boardHead.append(l,r);
 }
 leaderboard.classList.add('mp-board-list');
 leaderboard.replaceChildren(...ps.map((p,i)=>{
  const rankNum=ps.findIndex(q=>height(q)===height(p))+1;
  const col=PROFILE_COLORS[i%PROFILE_COLORS.length];
  const row=document.createElement(leaderboard.tagName==='UL'?'li':'div');
  row.className='mp-board-item';
  const btn=document.createElement('button');
  btn.type='button';
  btn.className='mp-board-row'+(i===selIdx?' active':'')+(rankNum===1?' lead':'');
  btn.style.setProperty('--pcol',col);
  btn.setAttribute('aria-pressed',String(i===selIdx));
  const rk=document.createElement('span');rk.className='mp-rank';rk.textContent=rankNum+'.';
  const nameWrap=document.createElement('span');nameWrap.className='mp-name';
  const sw=document.createElement('span');sw.className='mp-swatch';
  const nm=document.createElement('span');nm.textContent=p.name;
  nameWrap.append(sw,nm);
  if(p.host){
   const ht=document.createElement('span');ht.className='mp-tag gold';ht.textContent='HOST';nameWrap.append(ht);
  }
  if(i===selIdx){
   const at=document.createElement('span');at.className='mp-tag';at.textContent=tr('AKTIV','ACTIVE');nameWrap.append(at);
  }
  const pts=document.createElement('span');pts.className='mp-pts';pts.textContent=totalPts(p)+' '+tr('Pkt','pts');
  const alt=document.createElement('strong');alt.className='mp-alt';alt.textContent=fmt(height(p))+' m';
  btn.append(rk,nameWrap,pts,alt);
  btn.onclick=()=>onPick(i);
  row.append(btn);
  return row;
 }));
}

function renderSummaryRows(summary,p){
 const frag=document.createDocumentFragment();
 (p.results||[]).forEach((r,j)=>{
  const [tierLabel,toneColor]=toneFor(r);
  const li=document.createElement(summary.tagName==='OL'?'li':'div');
  li.className='fin-log-row';
  li.style.setProperty('--tone',toneColor);

  const num=document.createElement('span');
  num.className='fin-row-num';
  num.textContent=String(j+1).padStart(2,'0');

  const body=document.createElement('div');
  body.className='fin-row-body';
  const q=document.createElement('div');
  q.className='fin-row-q';
  q.textContent=r.category||'';
  const meta=document.createElement('div');
  meta.className='fin-row-meta';
  const ansText=r.corrected_answer||r.answer||tr('Keine gültige Antwort','No valid answer');
  const inputNote=r.corrected_answer&&r.answer&&r.answer!==r.corrected_answer?` (${tr('Eingabe','Input')}: ${r.answer})`:'';
  const status=r.valid
   ?`${tierLabel} · ${(Number(r.altitude_delta)||0)>=0?'+':''}${fmt(r.altitude_delta)} m${r.streak_bonus_pct?` (+${r.streak_bonus_pct}% Streak)`:''}`
   :(r.reason==='api-error'?tr('Bewertung fehlgeschlagen','Assessment failed'):r.reason==='timeout'?tr('Zeit abgelaufen','Time expired'):r.reason==='skip'?tr('Übersprungen','Skipped'):tr('Kein Höhengewinn','No altitude gain'));
  meta.textContent=`${ansText}${inputNote} · ${status}`;
  body.append(q,meta);

  const pts=document.createElement('strong');
  pts.className='fin-row-pts'+(!r.score?' zero':'');
  pts.textContent=r.reason==='api-error'?'—':`${r.score}/100`;

  li.append(num,body,pts);
  frag.append(li);
 });
 summary.replaceChildren(frag);
}

function finish(ps,altitudeFor){
 const finishEl=el('finish'),summary=el('summary'),leaderboard=el('leaderboard');
 if(!finishEl||!summary||!leaderboard||!ps||!ps.length)return;
 bindOutside();
 const sig=JSON.stringify([en(),ps]);
 if(sig!==finishSig){finishSig=sig;selectedName=ps[0].name;selectedIndex=0;closeExportMenu();}

 const chrome=ensureFinishChrome(finishEl,summary,leaderboard);
 updateWinnerHeader(finishEl,ps,chrome.eyebrow,chrome.kpis);

 const applySelection=i=>{
  const idx=Math.max(0,Math.min(ps.length-1,Number(i)||0));
  const p=ps[idx];
  selectedIndex=idx;
  selectedName=p.name;
  const rankNum=ps.findIndex(q=>height(q)===height(p))+1;
  const col=PROFILE_COLORS[idx%PROFILE_COLORS.length];

  renderBoard(leaderboard,chrome.boardHead,ps,idx,pick=>{
   const sel=el('flight-profile')?.querySelector('select');
   if(sel&&sel.value!==String(pick)){
    sel.value=String(pick);
    sel.dispatchEvent(new Event('change'));
   }else{
    applySelection(pick);
   }
  });

  if(chrome.inspectBar){
   chrome.inspectBar.hidden=ps.length<=1;
   chrome.inspectBar.style.setProperty('--pcol',col);
   chrome.inspectBar.replaceChildren();
   const left=document.createElement('span');left.className='fin-insp-left';
   const sw=document.createElement('span');sw.className='mp-swatch';
   const tx=document.createElement('strong');tx.textContent=tr('ANSICHT: ','VIEWING: ')+p.name.toUpperCase();
   left.append(sw,tx);
   const right=document.createElement('span');right.className='fin-insp-right';
   right.textContent=tr('PLATZ ','RANK ')+rankNum+' · '+fmt(height(p))+' m · '+totalPts(p)+' '+tr('PKT','PTS');
   chrome.inspectBar.append(left,right);
  }

  const logTitle=el('finish-log-title');
  if(logTitle){
   logTitle.textContent=tr('FLUGPROTOKOLL','FLIGHT LOG')+(ps.length>1?' · '+p.name.toUpperCase():'');
  }

  renderSummaryRows(summary,p);
  renderExportMenu(ps,p);
  // Keep inspection bar right above #flight-profile once V16profile has inserted it
  const fp=el('flight-profile');
  if(fp&&chrome.inspectBar&&fp.previousElementSibling!==chrome.inspectBar){
   fp.before(chrome.inspectBar);
  }
 };

 if(typeof window.V16profile==='function'){
  window.V16profile(ps,altitudeFor,applySelection,selectedName);
 }
 if(summary.dataset.finish01!==sig){
  summary.dataset.finish01=sig;
  applySelection(selectedIndex);
 }else{
  applySelection(selectedIndex);
 }
}

function reset(){
 finishSig='';selectedName=null;selectedIndex=0;closeExportMenu();
 const profile=el('flight-profile');if(profile)delete profile.dataset.sig;
 const s=el('summary');if(s)delete s.dataset.finish01;
}

window.Flight01={live,feedback,finish,reset};
})();
