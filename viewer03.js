/* Viewer uses the game functions directly. Only loaded by solo.html?viewer=1. */
(()=>{
 if(!new URLSearchParams(location.search).has('viewer'))return;
 const root=document.createElement('main');
 root.id='viewer03';
 root.innerHTML=`<style>
  html,body{overflow:auto!important;height:auto!important;background:#081522!important;margin:0}
  body:after{display:none!important}
  body>*:not(#viewer03){display:none!important}
  #viewer03{position:relative;z-index:10000;display:block!important;max-width:1180px;margin:0 auto;padding:12px 14px 20px;font:14px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;color:#e4eef5;background:#0f2434}
  #viewer03.wide{max-width:none;padding:8px 12px 14px}
  #viewer03 h1{margin:0 0 2px;font-size:20px}
  #viewer03 .ov-sub{margin:0 0 8px;opacity:.78;font-size:12px}
  #viewer03 .ov-top{display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;justify-content:space-between;margin-bottom:6px}
  #viewer03 a.ov-back{color:#9fd7ff;text-decoration:none;font-size:13px;border:1px solid #3f637a;padding:4px 8px;background:#132a3d}
  #viewer03 a.ov-back:hover{background:#1c3b54}
  #viewer03 select,#viewer03 button,#viewer03 input{pointer-events:auto!important;position:relative;z-index:1;font:inherit;color:#e4eef5;background:#172e42;border:1px solid #4e7188;padding:5px 8px}
  #viewer03 button{cursor:pointer}
  #viewer03 button:hover{background:#21425d;border-color:#74a8c8}
  #viewer03 button.active{background:#245a7d;border-color:#8ed3ff;color:#fff}
  #viewer03 .controls{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin:8px 0}
  #viewer03 .alt-bar{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;background:#0c1d2b;border:1px solid #355266;padding:8px 10px;margin:8px 0}
  #viewer03 .alt-bar input[type=range]{width:100%;padding:0;background:transparent;border:none;accent-color:#5ec4ff}
  #viewer03 .alt-jumps{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 10px}
  #viewer03 .alt-jumps button{padding:3px 7px;font-size:12px}
  #viewer03 .stage{position:relative;width:100%;background:#07131e;border:1px solid #58788e;overflow:hidden}
  #viewer03 canvas{display:block!important;position:static!important;width:100%;height:auto;image-rendering:pixelated;border:none}
  #viewer03 .ov-qcard{position:absolute;left:50%;bottom:14%;transform:translateX(-50%);width:min(540px,86%);padding:14px 18px;background:rgba(12,28,44,.88);border:1px solid rgba(154,214,255,.45);color:#eef7ff;text-align:center;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}
  #viewer03 .ov-qcard[hidden]{display:none!important}
  #viewer03 .ov-qcard .eyebrow{display:block;font-size:11px;letter-spacing:.12em;color:#8ccdff;margin-bottom:4px}
  #viewer03 .ov-qcard h2{margin:0;font-size:clamp(16px,2.2vw,24px);font-weight:700}
  #viewer03 .ov-qcard p{margin:6px 0 0;font-size:12px;opacity:.75}
  #viewer03 label{display:flex;gap:6px;align-items:center;font-size:13px}
  #viewer03 #ovinfo{margin:8px 0 0;font-size:12px;opacity:.85}
  #viewer03 #ovbuild{margin:0 0 8px;font-size:12px;color:#9de8c4}
 </style>
 <div class="ov-top">
  <div><h1>Object & Map Viewer · V0.4.60</h1><p class="ov-sub">Live-Katalog direkt aus den Spiel-Renderern · aktualisiert sich automatisch mit neuen Maps</p></div>
  <div style="display:flex;gap:8px;align-items:center"><button id="ovwide" type="button">Vollbreite</button><a class="ov-back" href="index.html">← Spiel</a></div>
 </div>
 <p id="ovbuild" role="status"></p>
 <div class="controls">
  <button id="ovsahara">Sahara</button><button id="ovpantanal">Pantanal</button><button id="ovsnow">Eis & Schnee</button><button id="ovmaldives">Malediven</button><button id="ovprov">Provence</button><button id="ovcanyon">Grand Canyon</button><button id="ovkili">Kilimandscharo</button><button id="ovtokio">Tokio</button><button id="ovsteppe">Steppe</button><button id="ovenf">Nadelwald</button><button id="ovsrilanka">Sri Lanka</button>
  <span id="ovworlds" style="display:contents"></span>
  <span style="opacity:.35">|</span>
  <button id="ovblue">Blue Angels</button>
 </div>
 <div class="controls">
  <label>Kategorie <select id="ovcat"></select></label>
  <label>Objekt / Map <select id="ovobj"></select></label>
  <label>Zoom <select id="ovzoom"><option>1</option><option selected>2</option><option>4</option><option>8</option></select>×</label>
  <label>Richtung <select id="ovdir"><option value="1">Nach rechts</option><option value="-1">Nach links</option></select></label>
  <label>Ansicht <select id="ovview"><option value="detail">Modell</option><option value="motion">Spielbewegung</option></select></label>
  <label>Licht <select id="ovlight"><option value="day">Tag</option><option value="dusk">Abend</option><option value="night">Nacht</option></select></label>
  <label id="ovseasonwrap" hidden>Pantanal <select id="ovseason"><option value="auto">Jahreszeit automatisch</option><option value="dry">Trockenzeit</option><option value="wet">Regenzeit</option></select></label>
  <label>Wetter <select id="ovweather"><option value="clear" selected>Klar</option><option value="cloudy">Teilweise bewölkt</option><option value="overcast">Bedeckt</option><option value="rain">Regen</option><option value="storm">Gewitter</option><option value="fog">Nebel</option><option value="snow">Schnee</option></select></label>
 </div>
 <div class="alt-bar">
  <strong style="font-size:13px">Höhe</strong>
  <input id="ovaltslider" type="range" min="0" max="1000" step="1" value="0" aria-label="Höhenregler (nicht-linear 0 bis 32000 m)">
  <label><input id="ovheight" type="number" min="0" max="32000" value="0" step="10" style="width:92px"> m</label>
 </div>
 <div class="alt-jumps">
  <span style="font-size:12px;opacity:.75">Sprung:</span>
  <button data-alt="0">0 m</button><button data-alt="60">60 m</button><button data-alt="150">150 m</button><button data-alt="200">200 m</button><button data-alt="350">350 m</button><button data-alt="800">800 m</button><button data-alt="2500">2.5k</button><button data-alt="8000">8k</button><button data-alt="18000">18k</button><button data-alt="32000">32k</button>
  <button id="ovlift" title="Simuliert eine richtige Antwort mit sanftem Aufstieg">▲ Answer Lift (+240 m)</button>
  <button id="ovqcard">Fragekarte ein</button>
 </div>
 <div class="controls">
  <button id="ovpause">Pause</button><button id="ovreset">Neustart</button><button id="ovstep">+1 Frame</button>
  <label>Tempo <select id="ovspeed"><option>.25</option><option selected>1</option><option>2</option></select>×</label>
  <label>Roll <input id="ovroll" type="range" min="-180" max="180" value="0" style="width:100px"></label>
  <label>Wind <input id="ovwind" type="range" min="0" max="150" value="15" style="width:100px"> <span id="ovwindval" style="min-width:28px;font-size:12px">15</span></label>
  <label>Feuchte <input id="ovhumid" type="range" min="0" max="100" value="85" style="width:90px"></label>
 </div>
 <div class="stage">
  <canvas id="ovcanvas" width="960" height="540"></canvas>
  <div class="ov-qcard" id="ovcard" hidden>
   <span class="eyebrow">FLUGKATEGORIE · VORSCHAU</span>
   <h2>Nenne ein bekanntes Gebirge Europas</h2>
   <p>Rare answers take you higher.</p>
  </div>
 </div>
 <p id="ovinfo"></p>`;
 document.body.append(root);

 const $v=id=>document.getElementById(id),canvas=$v('ovcanvas'),vc=canvas.getContext('2d');
 const options={dir:1,elev:0,roll:0,humid:85,height:0,wind:15};
 const stamp=$v('ovbuild');
 const current=typeof Objects03!=='undefined'&&Objects03.version==='0.4.2.1'&&Objects03.revision==='0.4.11'&&typeof Aircraft040!=='undefined'&&Aircraft040.version==='0.4.0'&&typeof Special042!=='undefined'&&Special042.version==='0.4.2.1'&&Special042.revision==='0.4.11'&&window.Tokio048?.version==='0.4.8'&&window.Tokio048?.revision==='0.4.57'&&typeof sceneryBuild2067!=='undefined'&&sceneryBuild2067==='0.4.60'&&window.Horizons043?.revision==='0.4.57'&&window.Antarctica?.revision==='0.4.57'&&window.SriLanka?.revision==='0.4.57'&&window.Steppe?.revision==='0.4.57'&&window.Maldives?.revision==='0.4.42'&&window.Valleys?.revision==='0.4.57'&&window.EvergreenForest?.revision==='0.4.57'&&window.Kilimanjaro?.revision==='0.4.57'&&window.GrandCanyon?.revision==='0.4.43';
 stamp.textContent=current?'V0.4.60 · alle Renderer synchron · Live-Katalog aktiv':'Hinweis: Einzelne Renderer-Versionen weichen ab – Anzeige läuft mit vorhandenen Modulen.';
 if(!current)stamp.style.color='#ffbd92';

 // Non-linear altitude slider mapping: plenty of precision from 0–500 m, smoothly reaching 32,000 m.
 const ALT_MAX=WindWorld.maximum,ALT_EXP=2.6;
 const sliderToAlt=s=>Math.round(ALT_MAX*Math.pow(Math.max(0,Math.min(1,s/1000)),ALT_EXP));
 const altToSlider=a=>Math.round(1000*Math.pow(Math.max(0,Math.min(1,a/ALT_MAX)),1/ALT_EXP));
 const hInput=$v('ovheight'),hSlider=$v('ovaltslider');
 function setAlt(val,stopLift=true){
  const a=Math.max(0,Math.min(ALT_MAX,Math.round(Number(val)||0)));
  hInput.value=a;
  hSlider.value=altToSlider(a);
  if(stopLift){
   liftAnim=null;
   if(obj.value==='biome-enf')window.EvergreenForest?.seekAltitude?.(a);
  }
 }
 hSlider.oninput=()=>setAlt(sliderToAlt(Number(hSlider.value)));
 hInput.oninput=()=>setAlt(hInput.value);

 let entries=[];
 try{
  entries=windillionObjectCatalog(options);
  // Automatically register all live BIOMES so new maps appear here without extra wiring!
  if(typeof BIOMES!=='undefined'&&Array.isArray(BIOMES)){
   for(const b of BIOMES){
    entries.push({
     cat:'Alle Biome (Live-Spiel)',
     id:'biome-'+b.id,
     name:b.label+' ('+b.id+')',
     info:b.id==='pantanal'?'Hyazintharas und Tukane im Tiefflug · Jahreszeit und Flughöhe frei wählen':b.id==='snow'?'Antarktis · Polarsommer und Polarwinter':b.id==='grass'?'Gras, Pferde und Wasserstellen im Tiefflug · Freie Höhenwahl bis 32’000 m':b.id==='srilanka'?'Nine Arch Bridge & blauer Hochlandzug im Kurven-Tiefflug · Aufstieg bis zur Insel aus 32’000 m':'Echter Spiel-Renderer · '+b.tag,
     scale:0,
     biome:b,
     fn:(c,t,dt)=>{
      const oldB=activeBiome,oldFD=flightDistance,oldSc=document.body.dataset.screen,oldAtm=window.v16Atmosphere,oldEnvState=window.V16env&&V16env.state;
      try{
       activeBiome=b;
       const skyFade=1-Math.max(0,Math.min(1,(depth-(v16Scene.kind==='storm'?9300:3600))/4000));
       weather206.rain*=skyFade;weather206.snow*=skyFade;
       if((b.id==='pantanal'||b.id==='srilanka')&&depth<4000&&weather206.snow){weather206.rain=weather206.snow;weather206.snow=0;v16Scene.kind='rain'}
       if(!paused)weather206Clock+=dt;
       flightDistance=t*W*.108;
       const s=v16Scene;
       const minMap={day:720,dusk:1095,night:120};
       const vMin=minMap[$v('ovlight').value]??720;
       if(typeof window.v16Atmosphere==='function')window.v16Atmosphere=()=>{v16Scene=s;return s;};
       if(window.V16env&&typeof oldEnvState==='function')V16env.state=()=>({...oldEnvState.call(V16env),minute:vMin,rise:390,set:1095,kind:s.kind,settings:{...(oldEnvState.call(V16env).settings||{}),weatherMode:'manual'}});
       v16Landscape(t,0,dt);
       // Draw player glider in low-flight or standard framing matching the real game loop
       const enf=b.id==='enf'&&window.EvergreenForest?.ready()&&window.EvergreenForest;
       const valley=['crop','mosaic'].includes(b.id)&&window.Valleys;
       const tokyo=b.id==='urban'&&window.Tokio048;
       const sav=b.id==='sav'&&window.Kilimanjaro;
       const canyon=b.id==='barren'&&window.GrandCanyon?.ready()&&window.GrandCanyon;
       const mald=b.id==='water'&&window.Maldives;
       const steppe=b.id==='grass'&&window.Steppe;
       const lanka=b.id==='srilanka'&&window.SriLanka;
       const extra=window.Horizons043[b.id];
       const lf=extra||tokyo||sav||canyon||valley||mald||enf||steppe||lanka;
       const near=lf?lf.close(depth):0;
       const closeView=tokyo||((sav||canyon||valley||mald||enf||steppe||lanka||extra)&&near>0);
       const fr=closeView?lf.framing(near,true,dt):null;
       const zoom=fr?.zoom??1;
       const py=H*(.25*(1-near)+near*(fr?.centre??0));
       const cardEl=$v('ovcard');
       if(cardEl){
        const skyCard=closeView&&near>.01;
        cardEl.style.top=skyCard?'11%':'';
        cardEl.style.bottom=skyCard?'auto':'';
       }
       v16WeatherBack(t,dt);
       if(closeView)lf.plane(c,W*.5,py,t,near,.012,0,0,.14,0,0,zoom);
       else if(typeof glider==='function')glider(W*.5,py,t,.012,0,0,.14,0);
       v164CloudFront();v16WeatherFront(t,dt);screenWeather206(dt);
       if(mald)mald.overlay(c,W,H,depth,t,s);
      }finally{
       activeBiome=oldB;flightDistance=oldFD;
       if(oldAtm)window.v16Atmosphere=oldAtm;
       if(window.V16env&&oldEnvState)V16env.state=oldEnvState;
       if(oldSc)document.body.dataset.screen=oldSc;
      }
     }
    });
   }
  }
 }catch(e){
  stamp.textContent='Objektkatalog konnte nicht geladen werden: '+e.message;
  return;
 }

 const cat=$v('ovcat'),obj=$v('ovobj');
 for(const k of new Set(entries.map(x=>x.cat)))cat.add(new Option(k,k));
 let oldHeight=12000,cityView=false,liftAnim=null;
 const isAutoFlight=id=>['steppe-flight','maldives-flight','cappadocia-flight','provence-flight','enf-flight','tokio-flight','kilimanjaro-flight','grand-canyon-flight','srilanka-flight'].includes(id);
 const isLandscape=id=>id.startsWith('biome-')||['steppe','steppe-flight','maldives','maldives-flight','provence','provence-flight','enf','enf-flight','cappadocia','cappadocia-flight','tokio','tokio-flight','kilimanjaro','kilimanjaro-flight','grand-canyon','grand-canyon-flight','srilanka','srilanka-flight'].includes(id);

 function syncMotion(){
  const land=isLandscape(obj.value);
  if(land!==cityView){
   if(land){oldHeight=Number(hInput.value)||12000;setAlt(0);}
   else{setAlt(oldHeight||12000);}
   cityView=land;
  }
  const auto=isAutoFlight(obj.value);
  hInput.disabled=auto;
  hSlider.disabled=auto;
  $v('ovzoom').disabled=land;
  const ok=!!Objects03.ambientMotion[obj.value];
  $v('ovview').disabled=!ok;
  $v('ovdir').disabled=!obj.value.startsWith('biome-')&&obj.value!=='satellite';
  $v('ovroll').disabled=cat.value!=='Spielerflugzeug'&&obj.value!=='blue-hornet';
  if(!ok)$v('ovview').value='detail';
  document.querySelectorAll('.alt-jumps button[data-alt],#ovlift').forEach(b=>b.disabled=auto||!land);
 }

 function change(){
  obj.replaceChildren();
  for(const a of entries.filter(x=>x.cat===cat.value))obj.add(new Option(a.name,a.id));
  time=0;liftAnim=null;
  syncMotion();
 }
 let time=0,prev=performance.now(),paused=false;
 function shareSelection(){
  const url=new URL(location.href);url.searchParams.set('object',obj.value);
  try{history.replaceState(null,'',url);}catch(e){}
 }
 function selectObject(id){
  const a=entries.find(x=>x.id===id);if(!a)return;
  cat.value=a.cat;change();obj.value=a.id;time=0;liftAnim=null;
  for(const key of ['sahara','pantanal','snow'])Horizons043[key]?.update(false,false,0,false);
   if(a.id==='biome-grass')window.Steppe?.reset();
  if(a.id==='biome-enf')window.EvergreenForest?.reset?.();
  if(a.id==='biome-srilanka')window.SriLanka?.reset?.();
  syncMotion();shareSelection();
 }
 cat.onchange=()=>{change();shareSelection();};
 obj.onchange=()=>{time=0;liftAnim=null;for(const key of ['sahara','pantanal','snow'])Horizons043[key]?.update(false,false,0,false);if(obj.value==='biome-grass')window.Steppe?.reset();if(obj.value==='biome-enf')window.EvergreenForest?.reset?.();if(obj.value==='biome-srilanka')window.SriLanka?.reset?.();syncMotion();shareSelection();};
 $v('ovview').onchange=()=>time=0;
 $v('ovdir').onchange=()=>time=0;
 $v('ovwind').oninput=()=>{$v('ovwindval').textContent=$v('ovwind').value;};
 change();
 selectObject(new URLSearchParams(location.search).get('object')||'enf');

 // Quick map & object buttons
 $v('ovmaldives').onclick=()=>selectObject('maldives');
 $v('ovprov').onclick=()=>selectObject('provence');
 $v('ovcanyon').onclick=()=>selectObject('grand-canyon');
 $v('ovkili').onclick=()=>selectObject('kilimanjaro');
 $v('ovtokio').onclick=()=>selectObject('tokio');
 $v('ovsteppe').onclick=()=>selectObject('biome-grass');
 $v('ovsahara').onclick=()=>selectObject('biome-sahara');
 $v('ovpantanal').onclick=()=>selectObject('biome-pantanal');
 $v('ovsnow').onclick=()=>selectObject('biome-snow');
 $v('ovenf').onclick=()=>selectObject('biome-enf');
 $v('ovsrilanka').onclick=()=>selectObject('biome-srilanka');
 for(const b of WindWorlds.list){
  const button=document.createElement('button');button.textContent=b.label.split(' – ')[0];
  button.onclick=()=>selectObject('biome-'+b.id);$v('ovworlds').append(button);
 }
 $v('ovblue').onclick=()=>selectObject('blue-show');

 // Jump buttons + smooth simulated "Answer Lift" trigger (+240 m)
 document.querySelectorAll('.alt-jumps button[data-alt]').forEach(btn=>{
  btn.onclick=()=>setAlt(Number(btn.dataset.alt));
 });
 $v('ovlift').onclick=()=>{
  const from=Number(hInput.value)||0;
  liftAnim={from,to:Math.min(ALT_MAX,from+240),elapsed:0,dur:2.6};
  if(paused){paused=false;$v('ovpause').textContent='Pause';}
 };
 $v('ovqcard').onclick=()=>{
  const card=$v('ovcard');
  card.hidden=!card.hidden;
  $v('ovqcard').textContent=card.hidden?'Fragekarte ein':'Fragekarte aus';
  $v('ovqcard').classList.toggle('active',!card.hidden);
 };
 $v('ovwide').onclick=()=>{
  root.classList.toggle('wide');
  $v('ovwide').classList.toggle('active',root.classList.contains('wide'));
 };
 $v('ovpause').onclick=()=>{paused=!paused;$v('ovpause').textContent=paused?'Abspielen':'Pause'};
 $v('ovreset').onclick=()=>{
  time=0;liftAnim=null;
  for(const key of ['sahara','pantanal','snow'])Horizons043[key]?.update(false,false,0,false);if(obj.value==='biome-grass')window.Steppe?.reset();if(obj.value==='biome-enf')window.EvergreenForest?.reset?.();if(obj.value==='biome-srilanka')window.SriLanka?.reset?.();
  if(isLandscape(obj.value)&&!isAutoFlight(obj.value))setAlt(0);
 };
 $v('ovstep').onclick=()=>{paused=true;time+=1/60;Horizons043[obj.value.slice(6)]?.update(true,true,1/60,false);if(obj.value==='biome-enf')window.EvergreenForest?.update?.(true,true,1/60,false);if(obj.value==='biome-grass')window.Steppe?.update(true,true,1/60,false);if(obj.value==='biome-srilanka')window.SriLanka?.update?.(true,true,1/60,false);$v('ovpause').textContent='Abspielen'};

 function frame(now){
  for(const key of Object.keys(options)){const el=$v('ov'+key);if(el)options[key]=Number(el.value);}
  const rawDt=Math.min(.05,Math.max(0,(now-prev)/1000));prev=now;
  if(!paused&&isLandscape(obj.value))WindWorld.detail.frame(rawDt);
  const dt=paused?0:rawDt*+$v('ovspeed').value;
  time+=dt;
  if(liftAnim&&!paused){
   liftAnim.elapsed+=rawDt;
   const u=Math.min(1,liftAnim.elapsed/liftAnim.dur);
   const ease=u*u*(3-2*u);
   setAlt(liftAnim.from+(liftAnim.to-liftAnim.from)*ease,false);
   if(u>=1)liftAnim=null;
  }
  const a=entries.find(x=>x.id===obj.value);
  if(!a){requestAnimationFrame(frame);return;}
  const old=[ctx,W,H,depth,v16Light,v16Scene];
  ctx=vc;W=canvas.width;H=canvas.height;depth=+$v('ovheight').value;v16Light=null;
  options.height=depth;
  const wkind=$v('ovweather').value;
  const isSeasonBiome=obj.value==='biome-pantanal'||obj.value==='biome-snow';
  $v('ovseasonwrap').hidden=!isSeasonBiome;
  if(obj.value==='biome-pantanal'){
   $v('ovseasonwrap').firstChild.textContent='Pantanal ';
   $v('ovseason').options[1].text='Trockenzeit';
   $v('ovseason').options[2].text='Regenzeit';
   Horizons043.pantanal.season($v('ovseason').value);
  }else if(obj.value==='biome-snow'){
   $v('ovseasonwrap').firstChild.textContent='Antarktis ';
   $v('ovseason').options[1].text='Polarsommer';
   $v('ovseason').options[2].text='Polarwinter';
   Horizons043.snow?.season($v('ovseason').value);
  }
  const ciness={clear:0,cloudy:.35,overcast:.9,rain:1,storm:1,fog:.82,snow:.86}[wkind]||0;
  const prof=typeof v17AtmosProfile==='function'?v17AtmosProfile(depth,wkind,a.biome?.id||'mix'):{cover:1};
  const wcover=ciness*prof.cover*(wkind==='fog'?1-Math.max(0,Math.min(1,depth/2200)):1);
  const night=$v('ovlight').value==='night'?1:0,dusk=$v('ovlight').value==='dusk'?1:0;
  const day=night?0:dusk?.35:1,warm=1-wcover*.94;
  let top=night?[9,18,43]:dusk?[117,65,108]:[69,147,202];
  let low=night?[32,46,72]:dusk?[255,129,42]:[193,220,224];
  const mix3=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
  const gray=mix3([25,32,48],[118,134,144],day*(wkind==='storm'?.5:1));
  if(wcover>0){top=mix3(top,gray,wcover*.82);low=mix3(low,mix3(gray,[166,178,182],day*.45),wcover*.91);}
  const high=Math.max(0,Math.min(1,depth/19000));
  const space=Math.max(0,Math.min(1,(depth-32000)/68000));
  top=mix3(mix3(top,[3,7,20],high),[0,0,3],space);
  low=mix3(mix3(low,[15,28,64],high),[1,3,9],space);
  v16Scene={top,low,night,dusk,dawn:0,warm,wet:wkind==='rain'||wkind==='storm'?1:0,kind:wkind,cloud:ciness,cover:wcover,day};
  vc.fillStyle=night?'#101c30':dusk?'#9b817b':'#759db5';vc.fillRect(0,0,W,H);
  vc.save();
  try{
   weather206={wind:+$v('ovwind').value,direction:+$v('ovdir').value>0?270:90,gust:1.4*+$v('ovwind').value,humidity:+$v('ovhumid').value,rain:wkind==='storm'?.9:wkind==='rain'?.5:0,snow:wkind==='snow'?.65:0,screen:'full'};
   for(const key of ['sahara','pantanal','snow',...WindWorlds.list.map(b=>b.id)])Horizons043[key]?.update(a.id==='biome-'+key,true,dt,paused);
   if(a.id==='biome-grass')window.Steppe?.update(true,true,dt,paused);
   else if(a.id==='biome-enf')window.EvergreenForest?.update?.(true,true,dt,paused);
   else if(a.id==='biome-crop'||a.id==='biome-mosaic')window.Valleys?.update?.(a.biome.id,true,dt,paused);
   else if(a.id==='biome-urban')window.Tokio048?.update?.(true,true,dt,paused);
   else if(a.id==='biome-sav')window.Kilimanjaro?.update?.(true,true,dt,paused);
   else if(a.id==='biome-barren')window.GrandCanyon?.update?.(true,true,dt,paused);
   else if(a.id==='biome-water')window.Maldives?.update?.(true,true,dt,paused);
   else if(a.id==='biome-srilanka')window.SriLanka?.update?.(true,true,dt,paused);

   if($v('ovview').value==='motion'&&Objects03.ambientMotion[a.id]){
    vc.save();vc.globalAlpha=1-v16Scene.night*.45;
    Objects03.previewAmbient(vc,a.id,time,{direction:+$v('ovdir').value,wind:+$v('ovwind').value,W,H});
    vc.restore();
   }else if(a.scale){
    const z=+$v('ovzoom').value*a.scale;
    vc.translate(W/2,H/2);vc.scale(z,z);
    if(a.cat==='Vegetation'){vc.translate(-W/2,-H/2);vc.save();vc.translate(W/2,H/2);a.fn(vc,time,dt);vc.restore();}
    else a.fn(vc,time,dt);
   }else{
    a.fn(vc,time,dt);
   }
   if(['biome-grass','steppe','steppe-flight'].includes(a.id))Steppe.present(vc,vc.canvas,reduce);
   $v('ovinfo').textContent=a.name+' · '+a.info+' · '+depth+' m · '+entries.length+' Einträge'+(a.id==='biome-enf'?' · Klippe: '+(window.EvergreenForest?.cliffX==null?'wartet auf den ersten Aufstieg':'eingerastet bei '+Math.round(window.EvergreenForest.cliffX)+' m'):'');
  }catch(e){
   $v('ovinfo').textContent='Vorschaufehler: '+e.message;
  }finally{
   vc.restore();
   [ctx,W,H,depth,v16Light,v16Scene]=old;
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
})();
