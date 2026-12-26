/* Windillion 0.4.42 · distances and altitude in metres. */
window.WindWorld=(()=>{
 'use strict';
 const maximum=32000, diameter=12742000;
 const gains=Object.freeze([0,75,150,225,300,380,460,545,630,725,820,925,1030,1145,1260,1380,1500,1625,1750,2125,2500]);
 function lift(score){
  const pos=Math.min(20,Math.max(0,(Number(score)||0)/5)), i=Math.floor(pos);
  return Math.round(gains[i]+(gains[Math.ceil(pos)]-gains[i])*(pos-i));
 }
 function total(results,recorded=false,recalculate=false){
  let height=0,s70=0,s80=0,s90=0,s100=0;
  for(const r of results||[]){
   const sc=r.reason==='api-error'?0:(Number(r.score)||0);
   if(r.reason==='api-error'){s70=s80=s90=s100=0;}
   else{
    s70=sc>=70?s70+1:0;s80=sc>=80?s80+1:0;s90=sc>=90?s90+1:0;s100=sc>=100?s100+1:0;
   }
   // Stackable streak bonus starting at 2 consecutive rounds: >=70 (+5%), >=80 (+10%), >=90 (+15%), 100 (+20%), capped at +100%.
   const bonusPct=s100>=2?Math.min(100,(s100-1)*20):s90>=2?Math.min(100,(s90-1)*15):s80>=2?Math.min(100,(s80-1)*10):s70>=2?Math.min(100,(s70-1)*5):0;
   const baseGain=r.reason==='api-error'?0:lift(sc);
   const gain=r.reason==='api-error'?0:recorded&&Number.isFinite(r.altitude_delta)?r.altitude_delta:Math.round(baseGain*(1+bonusPct/100));
   const before=height;
   height=Math.max(0,Math.min(maximum,height+gain));
   r.streak_bonus_pct=bonusPct;
   if(recalculate)r.altitude_delta=height-before;
  }
  return height;
 }
 // Late corrections can free space at the ceiling for subsequent gains.
 function rescore(player){
  player.total=total(player.results,false,true);
  if(player.result&&player.results.length)player.result=player.results.at(-1);
  return player.total;
 }
 const sat=x=>Math.max(0,Math.min(1,x));
 function smooth(a,b,v){const x=sat((v-a)/(b-a));return x*x*(3-2*x)}
 const horizon=eye=>Math.sqrt(diameter*Math.max(0,eye));
 const lens=(w,h)=>Math.min(.96*w,1.71*h);
 // Distance to first sea-level intersection along the projected scanline.
 function range(eye,slope){
  return 2*eye/(slope+Math.sqrt(Math.max(0,slope*slope-4*eye/diameter)));
 }
 // Optical depth per terrain strip. Taper local weather with altitude.
 // A distant ridge loses contrast with range, independently of the map extent.
 function atmosphere(eye,s={}){
  const wet=sat(s.cover||0), low=1-smooth(700,5200,eye);
  const weather=(s.kind==='fog'?.68:s.kind==='storm'?.36:s.kind==='rain'?.22:0)*low+.12*wet;
  const end=145000+7.2*eye;
  return d=>{
   const mist=.095*smooth(100,4600,d)+.125*smooth(2600,18000,d)+.08*smooth(14000,69000,d)
       +.62*smooth(66000,end,d);
   return Math.min(.965,mist+(1-mist)*weather*smooth(90,2000+eye,d));
  };
 }
 // Mid-distance fauna, vegetation and architecture. Each atlas entry
 // represents a group. Source rows are grounded at the last nonempty line.
 const detail=(()=>{
  const {floor,round,min,max,imul,abs}=Math;
  let quality=1,mean=16.67,slow=0,fast=0;
  // Only secondary silhouettes are expendable. Never change a terrain
  // sample, the simulation, the camera or the seed in response to timing.
  function frame(dt){
   if(!(dt>0&&dt<.1))return;
   mean+=(dt*1000-mean)*.055;
   slow=mean>22?slow+dt:0;fast=mean<18?fast+dt:0;
   if(slow>.85)quality=max(.42,quality-.28*dt);
   if(fast>2)quality=min(1,quality+.12*dt);
  }
  const plates=[
   ['162f3a 204647 28554e 426e58','...4...../...3..4../.4.32.3../.3.32.32./.3231232./432312311/232212211/.11111111'],
   ['1f3a36 2c5340 477243 88a352','..4...../...4..4./..32..3./4.32..32/3.32.432/32321322/21211211/.1111111'],
   ['334238 45582e 637941 869352','..44..44.../.43344334../4322332232./.22211221../..1....1.../..111..1111'],
   ['453a39 95503c cd7747 f8d79d','...3......./..332..33./.332223332/..44124412/..41114412/...1111111'],
   ['243746 5b4c38 ae6844 e9c68b','..333../.33222./.24222./.21121./..11111'],
   ['4a4034 8f7353 d5b88c fff2cb','..44....4../.4443..443./44433244433/43133243132/.11111.1111'],
   ['4f4136 775339 987045 d7ba85','..2.......1.../2231..43..133./2.11..331.1.11/..11..1.1...11'],
   ['564639 876248 b37a58 d5a47b','.....44..../....4332.../..443322.../.433321223./33222112221/.1111111111'],
   ['38485b 556981 8da2b4 d4d9d3','...44......./...32..444../44.32..332../32.32.432244/32.214322132/21.213121121/.11111111111'],
   ['48505a 777c86 a49b94 e4d6be','....44......./.444334.4444./.332332.3332./.221211.2221./..11111..1111'],
   ['2a4836 406039 607c42 829449','..44..4..../.4334434.4./43223323332/32212211222/.1111111111'],
   ['574c41 7b744c 987e55 cba173','..4......./.432..44../.321.3322./..11..1111']
  ].map(([hex,src])=>{
   const rows=src.split('/'),width=max(...rows.map(r=>r.length));
   return {rows,width,rgb:hex.split(' ').map(h=>parseInt(h,16)),sizes:[]};
  });
  // Bounded lazy sprite atlas, no per-object canvases or animation clocks.
  function stamp(id,h){
   const a=plates[id];if(a.sizes[h])return a.sizes[h];
   const w=max(2,round(a.width*h/a.rows.length)),out=[];
   for(let j=0;j<h;j++){
    const row=a.rows[floor((j+.5)*a.rows.length/h)];
    for(let i=0;i<w;i++){
     const v=+row[floor((i+.5)*a.width/w)];
     if(v)out.push(i-(w>>1),j-h,v-1);
    }
   }
   return a.sizes[h]=new Int8Array(out);
  }
  const palettes=new Uint32Array(64*16*4);
  let last=-1;
  function light(m,dark){
   if(last===m+dark*10)return;
   last=m+dark*10;
   for(let b=0;b<64;b++){
    const mist=b/63;
    for(let id=0;id<plates.length;id++)for(let c=0;c<4;c++){
     const z=plates[id].rgb[c],dry=m===4;
     const r=round((z>>16)*(1-mist)+(dry?166:151)*mist);
     const g=round((z>>8&255)*(1-mist)+(dry?192:187)*mist);
     const u=round((z&255)*(1-mist)+208*mist);
     palettes[(b<<6)+(id<<2)+c]=0xff000000|round(u*(1-.71*dark)+12*dark)<<16|round(g*(1-.84*dark)+7*dark)<<8|round(r*(1-.89*dark)+3*dark);
    }
   }
  }
  function hash(i,j){
   let n=imul(i,0x2c1b3c6d)^imul(j,0x297a2d39);
   n=imul(n^(n>>>16),0x7feb352d);return (n^(n>>>15))>>>0;
  }
  // Strips arrive front to back. Ground samples and prop anchors have
  // exactly the same pitch, curvature and origin, including negative x.
  function coverage(d,k){
   // Distance groups for islands use the same budget as land.
   return smooth(.36,1.55,22*k)*(1-smooth(11200,22500,d));
  }
  // One compact list per strip. Overwrite the list after horizontal travel.
  // Mesh heights, lighting and screen coordinates never enter the atlas.
  const lists=new WeakMap(),mesa=new Map();
  function populate(item,map,d,seed,first,last,walk,heights,land,offset,mask,fade,key){
    const data=item.data;
    data.length=0;item.first=first;item.last=last;item.key=key;
    for(let i=first;i<=last;i+=walk){
     const n=hash(i,seed),chance=(n&65535)/65536;
     if(chance>=fade)continue;
     const p=offset+(i&mask),e=heights[p];
     const kind=land[p],a=(n>>>16)&255;
     let id=-1,size=0;
     if(map===0){
      if(kind===1||kind===2||kind===3||kind===5||kind===9){
       if(a<(kind===2?185:kind===9?53:119)&&e<1100){id=0;size=21}
      }else if(kind===7&&a<8){id=4;size=14}
     }else if(map===1){
      if(kind>=12&&kind<=15&&a<195){id=kind===14?1:10;size=18}
      else if(kind>=20&&kind<=22&&a<195){id=3;size=20}
      else if(kind===19&&a<66){id=1;size=21}
      else if(kind<12&&a<2){id=3;size=15}
     }else if(map===2){
      if((kind===8||kind===10)&&a<86){id=10;size=10}
      else if(kind===28&&a<18){id=11;size=9}
      else if(kind<8&&a<7&&d<4800){id=a<2?5:6;size=id===5?7:4.2}
     }else if(map===3){
      const c=kind>>4;
      if(c>=5&&c<=11&&a<(c>7?185:75)){id=c>=9?10:2;size=c>=9?24:12}
      else if(c>=1&&c<=4&&a<14){id=a<3&&d<4600?6:2;size=id===6?5:12}
     }else if(map===4){
      if(kind!==1&&a<32&&abs(heights[offset+((i+1)&mask)]-e)<45){
       id=kind===4||kind===0?7:11;size=id===7?33:12;
      }
     }else{
      const c=kind>>5;
      if(c<9&&e>3&&e<58&&a<88){id=a<18?8:9;size=id===8?54:24}
      else if(c>=20&&c<=23&&a<90){id=10;size=19}
      else if(c>=28&&c<=31&&e>55&&e<860&&a<85){id=0;size=22}
     }
     if(id<0)continue;
     const patch=id===0||id===1||id===10||id===2||id===7||id===8||id===9;
     const span=(.82+.43*((n>>>24)/255))*(size+(patch?d*.0021:0));
     data.push(i,span,id,(n&256)?1:-1,chance/fade);
    }
  }
  function begin(map,w,h,buf,occ,depth,crowns,dark=0){
   light(map,dark);
   const near=[1550,2450,620,1200,3200,2650][map];
   const end=[31000,30000,17500,30500,25000,33000][map];
   return function band(d,k,base,lat,start,step,heights,land,mask,fog,offset=0,inverse=0,key=0,surface=null){
    if(d<near||d>=end)return;
    const coarse=smooth(4500,18000,d),city=map===5;
    const fade=smooth(near,near*1.45,d)*(1-smooth(.68*end,end,d));
    const seed=round(d*4),walk=map===0?7:map===4?2:map===2?11:map===1?11:map===5?12:8;
    const delta=hash(seed,113)%walk;
    const first=Math.ceil((start-delta-.5*step)/walk)*walk+delta;
    const stop=floor((start+(w-.5)*step-delta)/walk)*walk+delta;
    const strength=min(1,quality+.16*coarse),half=w*.5;
    const shade=round(63*sat(fog+.065+.12*coarse))<<6;
    const cache=map===4?mesa:lists,ref=map===4?offset:land;
    let item=cache.get(ref);
    if(!item){item={first:Infinity,last:-Infinity,key:0,data:[]};cache.set(ref,item)}
    if(item.first!==first||item.last!==stop||item.key!==key)
     populate(item,map,d,seed,first,stop,walk,heights,land,offset,mask,fade,key);
    const data=item.data;
    for(let u=0;u<data.length;u+=5){
     if(data[u+4]>strength)continue;
     const i=data[u],x=round((i-start)/step);
     if(x<0||x>=w||occ[x]<1)continue;
     const e=heights[offset+(i&mask)];
     const projected=round(base+lat*(x-half)*(x-half)-e*k);
     // Canyon strips have a separate near-rim cutoff. Only draw on a
     // surface that really contributed pixels to this exact column.
     if(surface&&(surface[x]>=occ[x]||abs(projected-surface[x])>1))continue;
     const y=surface?surface[x]:projected;
     if(y<1||y>h+10||y>occ[x]+2)continue;
     const height=min(10,round(data[u+1]*k));
     if(height<2||y-height>=min(occ[x],h))continue;
     const id=data[u+2],flip=data[u+3],ink=shade+(id<<2),z=inverse;
     const sprite=plates[id].sizes[height]||stamp(id,height);
     for(let j=0;j<sprite.length;j+=3){
      const xx=x+flip*sprite[j],yy=y+sprite[j+1];
      if(xx<0||xx>=w||yy<0||yy>=occ[xx]||yy>=h)continue;
      const index=yy*w+xx;
      if(city?depth[index]>=z:buf[index])continue;
      buf[index]=palettes[ink+sprite[j+2]];
      if(depth)depth[index]=city?z:d;
      if(crowns&&yy<crowns[xx])crowns[xx]=yy;
     }
    }
   };
  }
  return Object.freeze({begin,coverage,frame,get quality(){return quality}});
 })();
 // Standardized Option-A low-flight camera & sky-card framing for all biomes
 // (Kilimanjaro keeps its own framing until redesigned separately).
 const camera=(()=>{
  const START_CENTRE=.50,START_ZOOM=1.70;
  // Map changes must never move the aircraft to accommodate text.
  function reset(){}
  function framing(near){
   return {zoom:1+(START_ZOOM-1)*sat(near),centre:START_CENTRE};
  }
  let card,signature='',upper,height;
  let questionActive;
  function resizeQuestion(){
   if(questionActive&&document.body.dataset.screen==='game')placeQuestion(true);
  }
  if(typeof window!=='undefined'&&window.addEventListener){
   window.addEventListener('resize',resizeQuestion);
   window.visualViewport?.addEventListener('resize',resizeQuestion);
  }
  function placeQuestion(playing){
   questionActive=playing;
   if(!playing){signature='';return}
   if(!card?.isConnected)card=document.querySelector('#game .question-card');
   if(!card||!card.getClientRects().length){signature='';return}
   if(document.getElementById('opt-a-shell')){
    // Unified Option A HUD owns positioning, size, glass blur, and result docking.
    for(const k of ['top','left','width','height','max-height','max-width','padding','transform','overflow','transition','box-sizing'])card.style.removeProperty(k);
    const label=card.querySelector('.eyebrow'),text=card.querySelector('.category'),muted=card.querySelector('.muted');
    if(label)for(const k of ['font-size','line-height','margin','padding-bottom'])label.style.removeProperty(k);
    if(muted)muted.style.removeProperty('display');
    if(text){
     for(const k of ['margin','line-height','overflow-wrap','font-size'])text.style.removeProperty(k);
    }
    signature='opt-a';
    return;
   }
   const panel=document.getElementById('game'),w=panel.clientWidth,h=panel.clientHeight;
   const hudBottom=Math.max(0,...['#depth-hud','#game .hud-score','#round-label','#segments'].map(q=>document.querySelector(q)?.getBoundingClientRect().bottom||0));
   const sig=[w,h,hudBottom,card.textContent,document.fonts?.status].join('|');
   const set=(el,key,v)=>el.style.setProperty(key,v,'important');
   if(sig!==signature){
    signature=sig;
    const short=h<540,narrow=w<640;
    upper=Math.ceil(Math.max(hudBottom+(short?7:16),h*(short?.11:.14)));

    height=Math.max(60,Math.min(narrow?166:140,Math.floor(h*.39-upper-(short?8:24))));
    const compact=height<115;
    const width=Math.min(640,w-(narrow?32:96));
    for(const [k,v] of Object.entries({width:width+'px',height:height+'px','max-height':'none','max-width':'calc(100vw - 32px)',
     'box-sizing':'border-box',padding:compact?'4px 10px':'10px 16px',overflow:'auto',
     transform:'translateX(-50%)',left:'50%',transition:'none'}))set(card,k,v);
    const label=card.querySelector('.eyebrow'),text=card.querySelector('.category');
    set(card.querySelector('.muted'),'display','none');
    set(label,'font-size',compact?'10px':'11px');set(label,'line-height','1.1');
    set(label,'margin','0 0 4px');set(label,'padding-bottom',compact?'1px':'5px');
    set(text,'margin','0');set(text,'line-height','1.16');set(text,'overflow-wrap','anywhere');
    let size=compact?18:narrow?21:26;
    do{set(text,'font-size',size+'px')}while(card.scrollHeight>card.clientHeight&&--size>=14);
    card.scrollTop=0;
   }
   if(card.style.top!==upper+'px')set(card,'top',upper+'px');
  }
  return Object.freeze({
   START_CENTRE,
   START_ZOOM,
   close:alt=>1-smooth(0,650,alt),
   framing,placeQuestion,
   reset
  });
 })();
 // Unified low-flight surface effects: projected 3D aircraft shadows,
 // wind-driven scanline water reflections, paired V-shaped water wakes,
 // and material-aware sand / dust / snow plumes.
 const surface=(()=>{
  const {floor,ceil,round,min,max,abs,sin,cos,pow,imul,PI}=Math;
  const CURVES=Object.freeze({
   shadowMaxAlt:38,
   reflectionMaxAlt:18,
   wakeMaxAlt:13,
   rainMuteStart:.05,
   rainMuteEnd:.55
  });
  const SHADOW_COLORS=Object.freeze({
   water:'#04293f',sand:'#64331b',dust:'#4a3022',snow:'#3f5f7a',grass:'#18291d',rock:'#261f1f'
  });
  const SHADOW_ALPHA=Object.freeze({
   water:.20,sand:.28,dust:.25,snow:.22,grass:.26,rock:.24
  });
  // ABGR little-endian Uint32 palettes with deliberate dark/mid/body/light steps.
  const WAKE_PALETTES=Object.freeze({
   lagoon:Object.freeze({shadow:0x785b11,mid:0xe2d484,body:0xfaf2c6,light:0xfffff2,dusk:0xc2dff6,night:0x706246,glint:'#e8ffff',glintDusk:'#ffe8c8'}),
   marsh:Object.freeze({shadow:0x424a20,mid:0xa2b67a,body:0xdcecc0,light:0xf2fae6,dusk:0xb2d8ee,night:0x545840,glint:'#d3f6e9',glintDusk:'#f4dfb6'}),
   ice:Object.freeze({shadow:0x6a5026,mid:0xd8c482,body:0xf6efd6,light:0xfffdf8,dusk:0xdcd4e6,night:0x6e5e44,glint:'#e4f8ff',glintDusk:'#e8d8df'}),
   lake:Object.freeze({shadow:0x564420,mid:0xbea87c,body:0xeee8d2,light:0xfefbf4,dusk:0xb8d4ee,night:0x5e523c,glint:'#dff3f8',glintDusk:'#f2d8bc'})
  });
  const PARTICLE_PALETTES=Object.freeze({
   sand:Object.freeze({shadow:0x2a5790,mid:0x66a8e0,body:0x8ad0f6,light:0xb8e6ff,night:0x5b5862,rippleDark:'#8a4220',rippleLight:'#f6e29c',grainLight:'#ffebb4',grainDark:'#aa6230'}),
   dust:Object.freeze({shadow:0x26386c,mid:0x4466b0,body:0x5c8ad0,light:0x8abce8,night:0x444854,rippleDark:'#623220',rippleLight:'#dfb07c',grainLight:'#e8bc8a',grainDark:'#864a30'}),
   snow:Object.freeze({shadow:0x9e8260,mid:0xdcc8ac,body:0xf4ead8,light:0xfffbf6,night:0x746450,rippleDark:'#7ea0ba',rippleLight:'#f2faff',grainLight:'#f4fbff',grainDark:'#a8c6d8'})
  });
  function h2(i,j){
   let n=imul(floor(i),0x2c1b3c6d)^imul(floor(j),0x297a2d39);
   n=imul(n^(n>>>16),0x7feb352d);
   return ((n^(n>>>15))>>>0)/4294967296;
  }
  function vnoise(x,y,s){
   const gx=x/s,gy=y/s,ix=floor(gx),iy=floor(gy);
   const fx=gx-ix,fy=gy-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
   const a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);
   return (a+(b-a)*ux+(c-a+(a-b-c+d)*ux)*uy)*2-1;
  }
  function hash1(i){
   let n=imul(floor(i),0x45d9f3b);
   n=imul(n^(n>>>16),0x45d9f3b);
   return ((n^(n>>>16))>>>0)/4294967296;
  }
  function sunFrac(env){
   if(env&&Number.isFinite(env.sun))return sat(env.sun);
   const live=typeof window!=='undefined'?window.V16env?.state?.():null;
   if(live&&Number.isFinite(live.minute)&&Number.isFinite(live.rise)&&Number.isFinite(live.set)){
    return sat((live.minute-live.rise)/max(1,live.set-live.rise));
   }
   return .5;
  }
  function factors(alt,env={},material='water'){
   const z=max(0,Number(alt)||0);
   const night=sat(env.night||0),cover=sat(env.cover||0);
   const dusk=sat(max(env.dusk||0,env.dawn||0));
   const wind=Number.isFinite(env.wind)?env.wind:10;
   const rain=sat(Number.isFinite(env.rain)?env.rain:(env.kind==='storm'?1:env.kind==='rain'?.7:0));
   const sun=sunFrac(env),sx=1.44*cos(PI*sun),sz=-.23*sin(PI*sun);
   const shadowH=1-smooth(0,CURVES.shadowMaxAlt,z);
   const shadowBase=SHADOW_ALPHA[material]??.24;
   const shadowAlpha=shadowH*(1-night)*pow(1-cover,1.6)*(.62+.38*sin(PI*sun))*shadowBase;
   const chop=sat(wind/32);
   const reflH=material==='water'?1-smooth(0,CURVES.reflectionMaxAlt,z):0;
   const reflAlpha=reflH*(.46-.22*chop)*(1-night*.56)*(1-rain*.40);
   const wakeRaw=1-smooth(0,CURVES.wakeMaxAlt,z);
   // Crisp and visible very close to the surface; fades smoothly into subtle ripples above ~5m.
   const wakeH=pow(wakeRaw,1.45);
   const waterWakeAlpha=material==='water'?wakeH*(1-night*.52)*(.78+.22*sat(wind/24)):0;
   const isLoose=material==='sand'||material==='dust'||material==='snow';
   const wetMute=material==='snow'?1:1-smooth(CURVES.rainMuteStart,CURVES.rainMuteEnd,rain);
   const particleWakeAlpha=isLoose?wakeH*wetMute*(1-night*.50)*(1-dusk*.16):0;
   return {
    sun,sx,sz,night,cover,dusk,wind,rain,chop,
    shadow:{height:shadowH,alpha:shadowAlpha,spread:1+z*.012,sx,sz},
    reflection:{height:reflH,alpha:reflAlpha,chop,squeeze:.66-.10*chop},
    waterWake:{height:wakeH,alpha:waterWakeAlpha},
    particleWake:{height:wakeH,alpha:particleWakeAlpha,wetMute}
   };
  }
  let shadeBuf=null,shadeCtx=null;
  let wakeBuf=null,wakeCtx=null,wakeImg=null,wakePx=null;
  let partBuf=null,partCtx=null,partImg=null,partPx=null;
  function ensureCanvas(w,h){
   if(typeof document==='undefined')return null;
   const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function clipRect(out,clipTop,w,h){
   if(clipTop>0&&typeof out.beginPath==='function'&&typeof out.rect==='function'&&typeof out.clip==='function'){
    out.beginPath();out.rect(0,clipTop,w,max(0,h-clipTop));out.clip();
   }
  }
  // True 3D perspective shadow projected onto the flat surface plane y = surfaceY,
  // receding toward the camera's real horizon (same math verified on Steppe).
  function shadow(out,opts){
   const mat=opts.material||'water',env=opts.env||{};
   const fac=factors(opts.alt,env,mat).shadow;
   const alpha=fac.alpha*(opts.strength??1);
   if(alpha<.008)return false;
   const w=opts.width??(out.canvas?.width||640);
   const h=opts.height??(out.canvas?.height||360);
   const k=opts.scale||1,x=opts.x??w*.5;
   const sy=opts.surfaceY??opts.aircraftY??h*.62;
   const ay=opts.aircraftY??sy;
   const clearance=max(0,sy-ay);
   const Fpx=max(90,opts.focal??max(h*1.35,k*155));
   const axis=opts.horizon??min(sy-k*10,ay);
   const clipTop=max(0,ceil(opts.clipTop??axis+1));
   if(clipTop>=h)return false;
   const color=opts.color||SHADOW_COLORS[mat]||'#18291d';
   const hasPaint=typeof window!=='undefined'&&typeof window.paint195==='function';
   if(hasPaint){
    const px=max(1,round(h/360));
    const bw=max(1,ceil(w/px)),bh=max(1,ceil(h/px));
    if(!shadeBuf){shadeBuf=ensureCanvas(bw,bh);shadeCtx=shadeBuf?.getContext?.('2d')||null}
    else if(shadeBuf.width!==bw||shadeBuf.height!==bh){shadeBuf.width=bw;shadeBuf.height=bh;shadeCtx=shadeBuf.getContext?.('2d')||null}
    if(shadeCtx){
     const f=opts.f??0,pulse=opts.pulse??0,profile=opts.profile??0;
     const pitch0=(opts.pitch??0)*(1-.71*f)+(.017+.093*pulse)*f;
     const roll0=(opts.roll??0)*(1-.83*f);
     const yaw0=(opts.yaw??0)*(1-.91*f)*(1-profile*.85);
     const profile0=1-(1-profile)*(1-.72*f);
     const side=(.075+.30*yaw0)*(1-profile0),view=Math.sqrt(max(.01,1-side*side));
     const cx=w*.5,sx=fac.sx,sz=fac.sz;
     let loX=bw,hiX=0,loY=bh,hiY=0;
     shadeCtx.clearRect(0,0,bw,bh);
     shadeCtx.fillStyle=color;
     const project=(u,v,r)=>{
      const above=clearance+k*r;
      const depth=1-(k*(u*view+v*side)+sz*above)/Fpx;
      const inv=1/max(.38,depth);
      const pxX=(cx+(x-cx+k*(v*view-u*side)+sx*above)*inv)/px;
      const pxY=(axis+(sy-axis)*inv)/px;
      if(pxX<loX)loX=pxX;if(pxX>hiX)hiX=pxX;
      if(pxY<loY)loY=pxY;if(pxY>hiY)hiY=pxY;
      return [pxX,pxY];
     };
     const face=pts=>{
      shadeCtx.beginPath();
      for(const [a,b] of pts)shadeCtx.lineTo(round(a),round(b));
      shadeCtx.closePath();shadeCtx.fill();
     };
     window.paint195(0,0,opts.time??0,pitch0,roll0,yaw0,opts.force??0,profile0,false,1,false,{project,face});
     if(hiX>loX&&hiY>loY){
      const rx=max(0,floor(loX-2)),ry=max(0,floor(loY-2));
      const rw=min(bw-rx,ceil(hiX-rx+3)),rh=min(bh-ry,ceil(hiY-ry+3));
      if(rw>0&&rh>0){
       out.save();out.imageSmoothingEnabled=false;
       clipRect(out,clipTop,w,h);
       out.globalAlpha=alpha;
       out.drawImage(shadeBuf,rx,ry,rw,rh,rx*px,ry*px,rw*px,rh*px);
       out.restore();
       return true;
      }
     }
     return false;
    }
   }
   // Deterministic flat perspective silhouette fallback when paint195 is unavailable.
   const span=max(10,k*52*fac.spread),halfD=max(2,k*4.2*fac.spread);
   const dx=x+fac.sx*clearance;
   out.save();out.imageSmoothingEnabled=false;
   clipRect(out,clipTop,w,h);
   out.globalAlpha=alpha;out.fillStyle=color;
   out.fillRect(round(dx-span*.52),round(sy-halfD*.4),round(span),max(2,round(halfD*.8)));
   out.fillRect(round(dx-span*.08),round(sy-halfD*2.2),max(3,round(span*.14)),max(2,round(halfD*4.4)));
   out.restore();
   return true;
  }
  // Smooth continuous scanline water reflection — never punches hard black/blank gaps.
  function reflection(out,air,opts){
   const env=opts.env||{},fac=factors(opts.alt,env,'water').reflection;
   if(fac.alpha<.01)return false;
   const w=opts.width,h=opts.height,k=opts.scale||1,t=opts.time||0;
   const seaY=opts.surfaceY,y=opts.aircraftY,x=opts.x;
   const chop=fac.chop,squeeze=fac.squeeze;
   const centre=seaY+(seaY-y)*squeeze;
   const left=max(0,floor(x-k*48)),right=min(w,ceil(x+k*44));
   if(right<=left)return false;
   const clipTop=max(0,ceil(opts.clipTop??seaY));
   const startRow=max(clipTop,floor(centre-16*k));
   const endRow=min(h,ceil(centre+22*k));
   if(endRow<=startRow)return false;
   const step=max(1,round(h/360));
   out.save();out.imageSmoothingEnabled=false;
   clipRect(out,clipTop,w,h);
   for(let row=startRow;row<endRow;row+=step){
    const d=row-centre,u=d/max(k,1);
    const phase=t*3.1+u*1.18,drift=sin(phase)+.52*sin(2.3*u-t*4.4);
    const sy=round(y-d/squeeze+k*(.14+.42*chop)*drift);
    if(sy<0||sy>=h)continue;
    const dx=round(k*(.30+1.05*chop)*drift*(1+abs(u)*.045));
    const wave=.5+.5*sin(row*1.25+t*3.6+drift);
    const shimmer=.84+.16*cos(u*2.8-t*3.2);
    const vFade=1-.55*smooth(0,17,abs(u));
    const rowAlpha=fac.alpha*shimmer*(.48+.52*wave)*vFade;
    if(rowAlpha<.008)continue;
    out.globalAlpha=rowAlpha;
    out.drawImage(air,left,sy,right-left,step,left+dx,row,right-left,step);
   }
   out.restore();
   return true;
  }
  // Quantize opacity to deliberate pixel-art steps instead of smooth foggy gradients.
  function quantStep(v){
   if(v<.16)return 0;
   if(v<.38)return .36;
   if(v<.66)return .66;
   return .90;
  }
  // Flat, perspective-foreshortened downwash wake hugging the water plane directly below the wing.
  function waterWake(out,opts){
   const env=opts.env||{},fac=factors(opts.alt,env,'water');
   const a=fac.waterWake.alpha;
   if(a<.01)return false;
   const pal=WAKE_PALETTES[opts.palette]||WAKE_PALETTES.lagoon;
   const W=160,H=26,t=opts.time||0,k=opts.scale||1;
   const wind=fac.wind,dark=fac.night>.45,dusk=fac.dusk>.4;
   if(!wakeBuf){
    wakeBuf=ensureCanvas(W,H);
    wakeCtx=wakeBuf?.getContext?.('2d')||null;
    if(wakeCtx){wakeImg=wakeCtx.createImageData(W,H);wakePx=new Uint32Array(wakeImg.data.buffer)}
   }
   if(!wakeCtx||!wakePx)return false;
   const flow=t*(96+min(52,wind*1.3));
   wakePx.fill(0);
   const mid=H*.5;
   for(let i=0;i<W;i++){
    const age=(W-i)/W,dist=i+flow;
    const onset=smooth(0,.12,age),fade=1-smooth(.36,1,age);
    const wave=vnoise(dist,19,14)*age*1.5;
    const spread=1.4+6.2*pow(age,.74)+wind*.025*age;
    for(const sign of [-1,1]){
     // Far arm (negative sign) is thinner and recedes for true perspective.
     const persp=sign<0?.66:1;
     const width=(.85+age*2.9)*persp;
     const center=mid+sign*spread*persp+wave;
     const lo=max(0,floor(center-width*1.6)),hi=min(H-1,ceil(center+width*1.6));
     for(let j=lo;j<=hi;j++){
      const foam=vnoise(dist,j*1.6,8)+.5*vnoise(dist*1.2,j,3.5);
      const q=(j-center)/width+.42*foam;
      const mask=onset*fade*sat(1-abs(q)*.82)*sat(.62+.58*foam);
      const qop=quantStep(mask*(sign<0?.78:1));
      if(!qop)continue;
      const color=dark?pal.night:dusk&&q<-.15?pal.dusk:q>.42?pal.shadow:q<-.28?pal.light:foam<-.1?pal.mid:pal.body;
      wakePx[j*W+i]=color|(round(255*qop*(q>.42?.45:.72))<<24);
     }
    }
   }
   wakeCtx.putImageData(wakeImg,0,0);
   const w=opts.width??(out.canvas?.width||640),h=opts.height??(out.canvas?.height||360);
   const clipTop=max(0,ceil(opts.clipTop??0));
   const drawW=round(max(58,k*138)),drawH=round(max(7,k*14));
   const ox=round(opts.x-drawW*.94),oy=round(opts.surfaceY-drawH*.48);
   out.save();out.imageSmoothingEnabled=false;
   clipRect(out,clipTop,w,h);
   out.globalAlpha=a*.80;
   out.drawImage(wakeBuf,ox,oy,drawW,drawH);
   // Crisp low pixel spray glints skimming just off the inner wake crests.
   out.fillStyle=dusk?pal.glintDusk:pal.glint;
   for(let i=0;i<28;i++){
    const u=(t*1.25+hash1(i*47))%1,side=i%2?1:-1;
    const persp=side<0?.62:1;
    const dx=k*(10+u*108),dy=k*side*persp*(1.5+u*4.6+hash1(i*29)*.9);
    const lift=sin(PI*u)*k*(.35+hash1(i*13)*1.3);
    out.globalAlpha=a*(.30+.42*hash1(i+8))*sin(PI*u);
    out.fillRect(round(opts.x-dx),round(opts.surfaceY+dy-lift),max(1,round(k*(i%3?1:1.8))),1);
   }
   out.restore();
   return true;
  }
  // Flat, ground-hugging pixel-art sand / dust / snow wake with perspective foreshortening.
  function particleWake(out,opts){
   const mat=opts.material||'sand',env=opts.env||{};
   const fac=factors(opts.alt,env,mat);
   const a=fac.particleWake.alpha;
   if(a<.01)return false;
   const pal=PARTICLE_PALETTES[opts.palette||mat]||PARTICLE_PALETTES.sand;
   const W=180,H=32,t=opts.time||0,wind=fac.wind,dark=fac.night>.45;
   const k=opts.scale??max(1,min((opts.width||640)*.0032,(opts.height||360)*.0057)*1.5);
   if(!partBuf){
    partBuf=ensureCanvas(W,H);
    partCtx=partBuf?.getContext?.('2d')||null;
    if(partCtx){partImg=partCtx.createImageData(W,H);partPx=new Uint32Array(partImg.data.buffer)}
   }
   if(!partCtx||!partPx)return false;
   const flow=t*(112-wind*.38);
   partPx.fill(0);
   const mid=H*.5;
   for(let i=0;i<W;i++){
    const age=(W-i)/W,dist=i+flow;
    const onset=smooth(0,.14,age),fade=1-smooth(.38,1,age);
    const wave=vnoise(dist,31,14)*age*1.8;
    const spread=1.6+7.8*pow(age,.74);
    for(const sign of [-1,1]){
     const persp=sign<0?.64:1;
     const width=(1.0+age*3.9)*persp;
     const center=mid+sign*spread*persp+wave+.04*wind*age;
     const lo=max(0,floor(center-width*1.7)),hi=min(H-1,ceil(center+width*1.7));
     for(let j=lo;j<=hi;j++){
      const plume=vnoise(dist,j*1.5,9)+.52*vnoise(dist*1.15,j,3.8);
      const q=(j-center)/width+.45*plume;
      const mask=onset*fade*sat(1-abs(q)*.76)*sat(.66+.56*plume);
      const qop=quantStep(mask*(sign<0?.78:1));
      if(!qop)continue;
      const color=dark?pal.night:q>.46?pal.shadow:q<-.30?pal.light:plume<-.15?pal.mid:pal.body;
      partPx[j*W+i]=color|(round(255*qop*(q>.46?.50:.80))<<24);
     }
    }
   }
   partCtx.putImageData(partImg,0,0);
   const w=opts.width??(out.canvas?.width||640),h=opts.height??(out.canvas?.height||360);
   const clipTop=max(0,ceil(opts.clipTop??0));
   const px=opts.x,ground=opts.surfaceY;
   const drawW=round(max(74,k*148)),drawH=round(max(10,k*18));
   const ox=round(px-drawW*.94),oy=round(ground-drawH*.48);
   out.save();out.imageSmoothingEnabled=false;
   clipRect(out,clipTop,w,h);
   // Tight flat pressure-fan disturbance ripples directly under the wing.
   for(let i=0;i<36;i++){
    const v=(i+.5)/36,dx=k*(14-106*v);
    const offset=k*(2.4+sin(v*1.9)*5.2);
    for(const dir of [-1,1]){
     const persp=dir<0?.64:1;
     out.globalAlpha=a*(1-v)*.22;out.fillStyle=pal.rippleDark;
     out.fillRect(round(px+dx),round(ground+offset*dir*persp+sin(t*6+i*.5)*.8),max(1,round(k*3.2)),max(1,round(k*.6)));
     out.globalAlpha=a*(1-v)*.36;out.fillStyle=pal.rippleLight;
     out.fillRect(round(px+dx),round(ground+(offset*persp+1.2*k)*dir+sin(t*6+i*.5)*.8),max(1,round(k*2.4)),max(1,round(k*.5)));
    }
   }
   out.globalAlpha=a*(1-.30*fac.dusk);
   out.drawImage(partBuf,ox,oy,drawW,drawH);
   // Crisp low settling grains skimming across the ground plane behind the wake.
   for(let i=0;i<72;i++){
    const age=(t*(1.05+hash1(i+622)*.72)+hash1(i+37))%1;
    const arc=age*(1-age),side=i%2?1:-1,persp=side<0?.64:1;
    const gx=px+k*(12-age*(132+28*hash1(i)));
    const gy=ground+k*(side*persp*(2.6+age*11.5)-arc*(2.2+hash1(i+344)*4.2));
    out.globalAlpha=arc*2.8*a;out.fillStyle=i%5?pal.grainLight:pal.grainDark;
    out.fillRect(round(gx),round(gy),max(1,round((.9+hash1(i+700)*2.0)*k*.65)),1);
   }
   out.restore();
   return true;
  }
  let skySnapBuf=null,skySnapCtx=null;
  function captureSky(out,w,h,horizonY){
   if(typeof document==='undefined'||!out||!out.canvas)return null;
   const srcW=out.canvas.width||w,srcH=out.canvas.height||h;
   const hy=max(2,min(srcH,ceil(horizonY??srcH*.5)));
   const rw=max(1,min(480,round(360*w/max(1,h))));
   const rh=max(1,min(360,round(hy*rw/max(1,w))));
   if(!skySnapBuf){skySnapBuf=ensureCanvas(rw,rh);skySnapCtx=skySnapBuf?.getContext?.('2d')||null}
   else if(skySnapBuf.width!==rw||skySnapBuf.height!==rh){skySnapBuf.width=rw;skySnapBuf.height=rh;skySnapCtx=skySnapBuf.getContext?.('2d')||null}
   if(!skySnapCtx)return null;
   skySnapCtx.imageSmoothingEnabled=false;
   skySnapCtx.clearRect(0,0,rw,rh);
   try{
    skySnapCtx.drawImage(out.canvas,0,0,srcW,hy,0,0,rw,rh);
   }catch(_){return null}
   return {canvas:skySnapBuf,w:rw,h:rh,horizonY:hy};
  }
  // Crisp nearest-neighbor wave-rippled scanline reflection of the live sky, clouds, moon, Milky Way, stars & aurora.
  function skyReflection(out,skySrc,opts={}){
   if(!skySrc||!skySrc.canvas)return false;
   const w=opts.width??(out.canvas?.width||640);
   const h=opts.height??(out.canvas?.height||360);
   const horizonY=opts.horizonY??skySrc.horizonY??h*.5;
   const clipTop=max(0,ceil(opts.clipTop??horizonY));
   if(clipTop>=h-1)return false;
   const env=opts.env||{};
   const night=sat(env.night||0),cover=sat(env.cover||0);
   const warm=sat(max(env.dusk||0,env.dawn||0)*(env.warm??1));
   const wind=Number.isFinite(opts.wind)?opts.wind:(Number.isFinite(env.wind)?env.wind:10);
   const rain=sat(Number.isFinite(opts.rain)?opts.rain:(env.kind==='storm'?1:env.kind==='rain'?.7:0));
   const chop=sat(wind/32),t=opts.time||0;
   const altFade=opts.altFade??(1-smooth(1800,9000,max(0,Number(opts.alt)||0)));
   if(altFade<.02)return false;
   const sw=skySrc.w,sh=skySrc.h;
   const px=max(1,round(h/360));
   const span=max(1,h-horizonY);
   const dayBase=(.18+.13*warm+.06*cover)*(1-night*.78)*(1-chop*.26)*(1-rain*.36)*altFade;
   const nightScreen=night*.40*(1-chop*.22)*(1-rain*.54)*altFade;
   if(dayBase<.01&&nightScreen<.01)return false;
   out.save();out.imageSmoothingEnabled=false;
   if(typeof opts.clipPath==='function'){out.beginPath();opts.clipPath(out);out.clip();}
   else clipRect(out,clipTop,w,h);
   const padX=round((6+chop*10)*px);
   const drawW=w+padX*2;
   const baseY=max(clipTop,floor(horizonY));
   for(let row=baseY;row<h;row+=px){
    const d=row-horizonY;
    if(d<0)continue;
    const u=d/span;
    const srcRatio=max(0,min(1,1-(d/(span*.92))*(.86+.26*u)));
    const sy=floor(srcRatio*(sh-1));
    if(sy<0||sy>=sh)continue;
    const wave=sin(t*2.15+u*30.0)+.52*sin(u*66.0-t*3.75);
    const dx=round(wave*(1.1+chop*2.6)*(.45+u*1.9)*px)-padX;
    const shimmer=.78+.22*sin(u*48.0+t*3.1+wave);
    const vFade=1-u*.66;
    if(dayBase>.01){
     out.globalCompositeOperation='source-over';
     out.globalAlpha=dayBase*vFade*shimmer;
     out.drawImage(skySrc.canvas,0,sy,sw,1,dx,row,drawW,px);
    }
    if(nightScreen>.01){
     // Screen blend preserves deep ocean indigo while letting moon, Milky Way, aurora & stars glint crisply.
     out.globalCompositeOperation='screen';
     out.globalAlpha=nightScreen*(1-u*.48)*(.72+.28*shimmer);
     out.drawImage(skySrc.canvas,0,sy,sw,1,dx,row,drawW,px);
    }
   }
   out.restore();
   return true;
  }
  return Object.freeze({CURVES,SHADOW_COLORS,WAKE_PALETTES,PARTICLE_PALETTES,factors,shadow,reflection,waterWake,particleWake,captureSky,skyReflection});
 })();
 return Object.freeze({detail,camera,surface,maximum,lift,total,rescore,diameter,horizon,lens,range,atmosphere});
})();
