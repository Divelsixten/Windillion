/* Windillion 0.4.42 · distances and altitude in metres. */
window.WindWorld=(()=>{
 'use strict';
 const maximum=32000, diameter=12742000;
 const gains=Object.freeze([0,50,100,160,225,295,375,465,575,680,800,940,1100,1260,1450,1675,1925,2200,2500,2830,3200]);
 function lift(score){
  const pos=Math.min(20,Math.max(0,(Number(score)||0)/5)), i=Math.floor(pos);
  return Math.round(gains[i]+(gains[Math.ceil(pos)]-gains[i])*(pos-i));
 }
 function total(results,recorded=false,recalculate=false){
  let height=0;
  for(const r of results||[]){
   const gain=r.reason==='api-error'?0:recorded&&Number.isFinite(r.altitude_delta)?r.altitude_delta:lift(r.score);
   const before=height;
   height=Math.max(0,Math.min(maximum,height+gain));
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
  let card,signature='',slot='',upper,lower,height;
  let lastPose;
  function resizeQuestion(){
   if(lastPose&&document.body.dataset.screen==='game')placeQuestion(true,...lastPose);
  }
  if(typeof window!=='undefined'&&window.addEventListener){
   window.addEventListener('resize',resizeQuestion);
   window.visualViewport?.addEventListener('resize',resizeQuestion);
  }
  function placeQuestion(playing,py,length,pitch,roll,H){
   lastPose=playing?[py,length,pitch,roll,H]:null;
   if(!playing){slot='';signature='';return}
   if(!card?.isConnected)card=document.querySelector('#game .question-card');
   if(!card||!card.getClientRects().length){slot='';signature='';return}
   const panel=document.getElementById('game'),w=panel.clientWidth,h=panel.clientHeight;
   const form=document.getElementById('answer-form')?.getBoundingClientRect();
   const end=Math.min(form?.height?form.top:h-90,window.visualViewport?.height||h);
   const sig=[w,h,end,card.textContent,document.fonts?.status].join('|');
   const set=(el,key,v)=>el.style.setProperty(key,v,'important');
   if(sig!==signature){
    signature=sig;slot='';
    const short=h<540,narrow=w<640;
    upper=short?42:Math.min(92,Math.round(.11*h));
    lower=end-(short?6:16);
    height=Math.max(60,Math.min(narrow?176:150,Math.floor((lower-upper)/2-h*.093-(short?8:24))));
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
   // Conservative silhouette including tail, bank and camera shake.
   const y=py*h/H,extent=length*h/H*(.19+.5*Math.abs(Math.sin(pitch))+.95*Math.abs(Math.sin(roll)));
   const gap=h<540?8:24;
   const above=y-extent-gap-upper-height,below=lower-height-y-extent-gap;
   let next=slot;
   if(!slot)next=above>=0||above>below?'top':'bottom';
   else if(slot==='top'&&above<0&&below>above+4)next='bottom';
   else if(slot==='bottom'&&below<0&&above>below+4)next='top';
   if(next!==slot){
    slot=next;
    set(card,'top',(slot==='top'?upper:lower-height)+'px');
   }
  }
  return Object.freeze({
   START_CENTRE,
   START_ZOOM,
   close:alt=>1-smooth(0,650,alt),
   framing,placeQuestion,
   reset
  });
 })();
 return Object.freeze({detail,camera,maximum,lift,total,rescore,diameter,horizon,lens,range,atmosphere});
})();
