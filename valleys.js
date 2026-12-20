/* Windillion 0.4.19 · Provence and Cappadocia. World dimensions in metres,
   fixed pixel buffer. Objects and ground share a single camera transform. */
window.Valleys=(()=>{
'use strict';
const {sin,cos,min,max,round:R,floor:F,abs,sqrt,PI}=Math,mod=(v,n)=>v-n*F(v/n);
const rand=i=>{i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
function sm(a,b,v){v=min(1,max(0,(v-a)/(b-a)));return v*v*(3-2*v)}
function noise(x,i){const j=F(x);return rand(j+i)+(rand(j+i+1)-rand(j+i))*sm(j,j+1,x)}
const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const buf=make(640,360),cache=new Map();
let g=buf.getContext('2d'),W,H,t,z,eye,cam,hy,focal,wind,cap,clock=0,previous='',playing=false;
const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))};
function oval(x,y,a,b,c){
 g.fillStyle=c;
 for(let j=-F(b);j<=b;j++){const w=R(a*sqrt(1-j*j/(b+.42)**2));g.fillRect(R(x)-w,R(y)+j,2*w+1,1)}
}
// The optional atlas caches the procedural sprites. A local copy without
// the atlas can still draw every asset using its original paint routine.
const atlas=typeof Image==='function'?new Image():null;
if(atlas)atlas.src='valleys-pixel.png?v=0.4.19';
function stamp(key,w,h,paint,x0,y0){
 if(!cache.has(key)){
  const old=g,a=make(w,h);g=a.getContext('2d');try{
   if(atlas?.naturalWidth===2048&&atlas.naturalHeight===3072&&x0!==undefined)
    g.drawImage(atlas,x0,y0,w,h,0,0,w,h);
   else paint();
   cache.set(key,a)
  }finally{g=old}
 }
 return cache.get(key)
}
function draw(a,x,y,w,h){g.drawImage(a,R(x),R(y),max(1,R(w)),max(1,R(h)))}
function put(im,x,y,r,g,b){
 const i=(y*im.width+R(x))*4,p=im.data;
 p[i]=r;p[i+1]=g;p[i+2]=b;p[i+3]=255
}
// Ridgelines with nested ravines and broken snowfields.
function ridge(layer){
 return stamp('range'+cap+layer,1536,240,()=>{
  const im=g.createImageData(1536,240);const pal=cap?[[94,100,141],[147,112,128],[192,142,113]]:[[76,106,142],[61,101,109],[71,109,67]];
  const [r,b,c]=pal[layer];
  function top(x){
   x=mod(x,1536);
   const d=abs(x-763),summit=cap?max(0,1-d/315):0;
   return layer? (layer===1?53:23)+noise(x/128,25*layer)*42+noise(x/32,22)*11+noise(x/4,18)*4:
    (cap?53+summit*145+noise(x/64,82)*21:79+noise(x/256,91)*74+noise(x/64,54)*48)+noise(x/16,51)*28+noise(x/4,47)*6
  }
  const line=Float32Array.from({length:1536},(_,i)=>top(i));
  for(let x=0;x<1536;x++){
   const h=line[x];
   for(let y=0;y<h;y++){
    const d=h-y,j=mod(F(x-d*.36+6*sin(x*.041+y*.07)+3*noise(y/7,1)),1536);
    const slope=(line[mod(j+6,1536)]-line[mod(j-6,1536)])*.035;
    const grain=rand(x+y*1536),lit=slope+noise(j/21,86)*.63+grain*.22+.42*noise(j/5,7)+.12*sin(y*.6+j);
    const light=F(lit*2)*.5,air=1-y/235;
    const snowy=!layer&&y>130+noise(j/48,87)*33+noise(j/6,48)*13-light*19&&lit>-.28;
    const shade=snowy?(lit>.45?[255,245,211]:[178,202,220]):[r+light*39+air*51,b+light*34+air*48,c+light*27+air*46];
    put(im,x,239-y,...shade)
   }
  }
  g.putImageData(im,0,0)
 },0,(layer+(cap?3:0))*240)
}
function ranges(){
 for(let i=0;i<3;i++){
  const a=ridge(i),k=[.91,.79,.66][i],w=R(1536*k);
  const y=213+[19,30,39][i]+z*[.012,.023,.039][i]+max(0,z-1950)*.14;
  for(let x=mod(R(W/2-763*k-cam*[.1,.3,.5][i]*k),w)-w;x<W;x+=w)draw(a,x,y-240*k,w,240*k)
 }
}
// Precompute farmland parcels in world space. Camera rays intersect the
// ground at different distances, so the rows open out as the plane climbs.
let floorCache={},pixels;
function soil(){
 if(floorCache[cap])return floorCache[cap];
 const a=new Uint32Array(1024*1024);
 const fields=cap?[[216,162,109],[193,133,93],[218,177,131],[184,137,98],[225,186,141]]:
 [[218,170,38],[144,155,57],[199,134,41],[133,108,161],[99,134,64],[175,179,76],[232,187,64]];
 for(let j=0;j<1024;j++){
  const bend=R(18*sin(j*PI/256)+9*sin(j*PI/128));
  for(let i=0;i<1024;i++){
   const x=(i+bend)&1023,d=(j+R(17*cos(i*PI/256)))&1023;
   const id=(x>>7)+8*(d>>6),plot=fields[F(rand(id+611)*fields.length)];
   const road=(x&255)<4||(d&255)<3,hedge=(d&63)<2;
   if(cap){
    const ridge=abs(31*sin(x*PI/128)+24*sin(d*PI/64)+27*sin((x+d)*PI/256));
    const path=abs((d+R(12*sin(i*PI/64)))%256-54);
    const q=rand(j*1024+i),n=R(9*sin(x*.08)+6*cos(d*.11)+13*q+4*(ridge%3));
    const p=path<3?[218,169,113]:ridge<4?[124,102,68]:ridge<12?[162,111,77]:ridge<36?[177,124,83]:[191,146,106];
    a[j*1024+i]=0xff000000|(p[2]+n)<<16|(p[1]+n)<<8|(p[0]+n);continue
   }
   const p=road?[239,202,147]:hedge&&!cap?[83,106,48]:plot;
   const n=R((rand(j*1024+i)-.5)*17+(cap?7*sin(i*.05)*cos(j*.034):((id%2?x:d)%5)*4-9));
   a[j*1024+i]=0xff000000|(p[2]+n)<<16|(p[1]+n)<<8|(p[0]+n)
  }
 }
 return floorCache[cap]=a
}
function ground(){
 if(!pixels||pixels.width!==W)pixels=g.createImageData(W,H);
 const a=soil(),p=new Uint32Array(pixels.data.buffer);
 const start=F(hy+min(82,20+z*.026));
 for(let y=start;y<H;y++){
  const distance=focal*eye/(y-hy),step=distance/focal;
  let x=cam-W*.5*step;
  const row=(F(distance)&1023)*1024,fog=min(.85,distance/3800),near=cap?0:1-sm(36,88,distance);
  for(let i=0;i<W;i++,x+=step){
   let col=a[row+(F(x)&1023)];
   if(cap&&distance<114){
    const ix=F(x*11),iy=F(distance*14),n=rand(ix+iy*12111);
    const strip=abs(distance-12-1.8*sin(x*.08)),track=strip<2;
    const detail=R((1-sm(35,114,distance))*(n*18-8+(track?(strip<1.25&&strip>.9?13:39):n<.04?-30:0)));
    col=0xff000000|((col>>16&255)+detail)<<16|((col>>8&255)+detail)<<8|min(255,(col&255)+detail)
   }
   if(near>0){
    const n=((col&31)*.64)|0;
    col=0xff000000|((col>>16&255)*(1-near)+(28+n)*near)<<16|((col>>8&255)*(1-near)+(98+n)*near)<<8|((col&255)*(1-near)+(86+n)*near)
   }
   p[y*W+i]=0xff000000|((col>>16&255)*(1-fog)+166*fog)<<16|((col>>8&255)*(1-fog)+192*fog)<<8|((col&255)*(1-fog)+211*fog)
  }
 }
 g.putImageData(pixels,0,0,0,start,W,H-start)
}
function slots(d,step,margin,seed,fn,move=0){
 const k=focal/d,span=(W*.5+margin)/k,offset=cam-move;
 for(let i=F((offset-span)/step)-1;i<=(offset+span)/step+1;i++){
  const n=i+seed,x=W*.5+((i+.75*rand(n))*step-offset)*k;
  if(x>=-margin&&x<=W+margin)fn(x,hy+eye*k,k,n)
 }
}
// Provence-only native 1:1 pixel ridges (no fractional scaling wobble) and
// anti-shimmer two-tier perspective patchwork ground (sunflowers + lavender + farms).
function provRidge(layer){
 const h=[104,76,50][layer];
 return stamp('provRidge'+layer,1024,h,()=>{
  const im=g.createImageData(1024,h);
  const pal=[
   [[112,142,174],[144,171,196],[91,121,154]],
   [[88,125,133],[116,152,146],[69,102,110]],
   [[98,131,72],[131,158,84],[74,104,56]]
  ][layer];
  const top=x=>{
   x=mod(x,1024);
   if(layer===0){
    const ventoux=max(0,1-abs(x-512)/260);
    return 24+ventoux*ventoux*52+noise(x/128,41)*26+noise(x/32,19)*10+noise(x/8,7)*3;
   }
   if(layer===1)return 18+noise(x/96,63)*32+noise(x/28,31)*11+noise(x/7,13)*3;
   return 12+noise(x/80,91)*20+noise(x/24,53)*8+noise(x/6,29)*2;
  };
  const line=Float32Array.from({length:1024},(_,i)=>top(i));
  for(let x=0;x<1024;x++){
   const mh=min(h-1,line[x]);
   for(let y=0;y<mh;y++){
    const d=mh-y,j=mod(F(x-d*.3+3*sin(x*.03+y*.06)),1024);
    const slope=(line[mod(j+5,1024)]-line[mod(j-5,1024)])*.06;
    const ridgeTone=slope+noise(j/22,40+layer*17)*.45-.18;
    const band=ridgeTone>.18?1:ridgeTone<-.14?2:0;
    const air=min(1,max(0,1-y/max(1,h*.95)))*.32;
    const snow=layer===0&&y>60+noise(j/24,88)*10&&ridgeTone>-.08;
    const base=snow?(ridgeTone>.15?[242,246,248]:[196,214,228]):pal[band];
    const haze=[176,204,222];
    put(im,x,h-1-y,base[0]*(1-air)+haze[0]*air,base[1]*(1-air)+haze[1]*air,base[2]*(1-air)+haze[2]*air);
   }
  }
  g.putImageData(im,0,0);
  if(layer===2){
   for(let i=0;i<56;i++){
    const cx=R(rand(i*37+9)*1024),cy=h-R(line[cx&1023]);
    if(cy<h-4){box(cx,cy-4,2,5,'#355330');box(cx,cy-3,1,2,'#5b7c3c');}
   }
  }
 });
}
let provFloor=null;
function provSoil(){
 if(provFloor)return provFloor;
 const N=512,base=new Uint32Array(N*N),detail=new Uint32Array(N*N);
 // Parcel palette: sunflower gold (dominant), lavender purple, wheat ochre, olive/meadow green.
 const parcels=[
  {b:[224,181,46],r1:[244,209,58],r2:[108,134,42],s:4,kind:0},
  {b:[214,169,39],r1:[238,197,49],r2:[95,123,38],s:4,kind:0},
  {b:[229,189,54],r1:[249,217,74],r2:[116,141,45],s:5,kind:0},
  {b:[136,105,172],r1:[162,130,198],r2:[102,75,138],s:4,kind:1},
  {b:[124,95,161],r1:[150,120,188],r2:[92,67,127],s:4,kind:1},
  {b:[213,174,84],r1:[228,191,102],r2:[188,146,62],s:5,kind:2},
  {b:[198,154,67],r1:[216,174,84],r2:[173,129,51],s:5,kind:2},
  {b:[122,147,68],r1:[140,164,79],r2:[98,124,52],s:6,kind:3},
  {b:[104,132,59],r1:[122,150,69],r2:[84,110,46],s:6,kind:3}
 ];
 const pck=(r,gr,b)=>0xff000000|(min(255,max(0,R(b)))<<16)|(min(255,max(0,R(gr)))<<8)|min(255,max(0,R(r)));
 for(let j=0;j<N;j++){
  const bx=R(10*sin(j*PI/128)+5*sin(j*PI/64));
  for(let i=0;i<N;i++){
   const x=(i+bx)&511,d=(j+R(9*cos(i*PI/128)))&511;
   const gx=x>>6,gd=d>>5,id=gx+8*gd;
   const pr=parcels[F(rand(id+611)*parcels.length)];
   const lx=x&63,ld=d&31;
   const road=(x&255)<3||(d&255)<2;
   const hedge=!road&&(ld<2||lx<2);
   if(road){
    const c=pck(224,196,144);
    base[j*N+i]=c;detail[j*N+i]=c;continue;
   }
   if(hedge){
    const c=pck(56,88,46);
    base[j*N+i]=c;detail[j*N+i]=c;continue;
   }
   const orient=id&1,coord=orient?lx:ld,stripe=mod(coord,pr.s)<(pr.kind===0?2.3:2);
   const micro=(rand((i>>1)+(j>>1)*512)-.5)*10;
   base[j*N+i]=pck(pr.b[0]+micro*.4,pr.b[1]+micro*.4,pr.b[2]+micro*.4);
   const dc=stripe?pr.r1:pr.r2;
   detail[j*N+i]=pck(dc[0]+micro,dc[1]+micro,dc[2]+micro);
  }
 }
 return provFloor={base,detail,N};
}
function provRanges(hyI,rise){
 const speeds=[.018,.045,.10];
 const heights=[104,76,50];
 const overlap=[3,3,2];
 for(let i=0;i<3;i++){
  const a=provRidge(i),h=heights[i],y=hyI-h+overlap[i];
  if(y>=H)continue;
  const shift=mod(R(W*.5-512-cam*speeds[i]),1024)-1024;
  for(let x=shift;x<W;x+=1024)g.drawImage(a,x,y);
 }
}
function provGround(hyI,rise){
 if(hyI>=H)return;
 if(!pixels||pixels.width!==W)pixels=g.createImageData(W,H);
 const {base,detail,N}=provSoil(),p=new Uint32Array(pixels.data.buffer);
 const fogR=176,fogG=204,fogB=222;
 const altHaze=rise*.24;
 for(let y=max(0,hyI);y<H;y++){
  const dy=y-hyI+.65;
  const distance=focal*eye/dy,step=distance/focal;
  let x=cam-W*.5*step;
  const fog=min(.86,distance/3200+altHaze*(distance/1400));
  const detailMix=1-sm(.85,2.8,step);
  const row=(F(distance*.5)&511)*N;
  // Wide sunflower expanse right under the flight corridor (0..86m), smoothly transitioning to patchwork.
  const inBelt=distance<96;
  const bloomFade=1-sm(.45,1.75,step);
  for(let i=0;i<W;i++,x+=step){
   let r,gr,b;
   const border=inBelt?76+10*sin(x*.019)+5*cos(x*.047):0;
   if(inBelt&&distance<border){
    // Coherent sunlit sunflower canopy directly beneath the close-up flowers.
    const rowWave=sin(distance*1.05+sin(x*.045)*1.4);
    const isRow=rowWave>-.12;
    let sr=isRow?218:96,sg=isRow?177:124,sb=isRow?42:40;
    if(bloomFade>0){
     const bx=F(x*.75),bd=F(distance*.75),h0=rand(bx*31+bd*131);
     const petal=h0>.48&&isRow;
     const tr=petal?248:h0<.22?64:112,tg=petal?212:h0<.22?96:142,tb=petal?52:h0<.22?34:42;
     sr=sr+(tr-sr)*bloomFade*.78;sg=sg+(tg-sg)*bloomFade*.78;sb=sb+(tb-sb)*bloomFade*.78;
    }
    const edgeSoft=sm(border-8,border,distance);
    if(edgeSoft>0){
     const idx=row+(F(x*.5)&511),bc=base[idx];
     const er=bc&255,eg=(bc>>8)&255,eb=(bc>>16)&255;
     r=sr+(er-sr)*edgeSoft;gr=sg+(eg-sg)*edgeSoft;b=sb+(eb-sb)*edgeSoft;
    }else{r=sr;gr=sg;b=sb;}
   }else if(inBelt&&distance<border+3.5){
    // Narrow sandy Provence country lane bordering the sunflower field.
    r=224;gr=195;b=142;
   }else{
    const idx=row+(F(x*.5)&511);
    const bc=base[idx];
    const br=bc&255,bg=(bc>>8)&255,bb=(bc>>16)&255;
    if(detailMix>0){
     const dc=detail[idx];
     const dr=dc&255,dg=(dc>>8)&255,db=(dc>>16)&255;
     r=br+(dr-br)*detailMix;gr=bg+(dg-bg)*detailMix;b=bb+(db-bb)*detailMix;
    }else{r=br;gr=bg;b=bb;}
   }
   const rr=R(r*(1-fog)+fogR*fog),gg=R(gr*(1-fog)+fogG*fog),bb2=R(b*(1-fog)+fogB*fog);
   p[y*W+i]=0xff000000|(bb2<<16)|(gg<<8)|rr;
  }
 }
 g.putImageData(pixels,0,0,0,max(0,hyI),W,H-max(0,hyI));
}
function provCypress(x,y,k,n){
 const h=(9+rand(n+5)*5)*k;
 if(h<2.5||y-h>H||y<0)return;
 const w=max(1,h*.22);
 box(x-w*.3,y-h*.18,max(1,w*.6),max(1,h*.2),'#594230');
 oval(x,y-h*.56,w,h*.48,'#27472d');
 oval(x-w*.28,y-h*.62,max(1,w*.52),max(1,h*.34),'#497036');
}
function provMiniFlower(x,y,h,n){
 const s=max(2,R(h)),w=max(2,R(s*.75));
 box(x-1,y-s*.65,max(1,R(w*.35)),max(1,R(s*.65)),'#3e6a24');
 box(x-w*.45,y-s*.55,w,max(1,R(s*.3)),'#5d8a27');
 const head=max(2,R(s*.45));
 box(x-head*.5,y-s,head,head,(n&1)?'#ffdb18':'#f4be1c');
 if(head>=3)box(x-head*.2,y-s+head*.25,max(1,R(head*.45)),max(1,R(head*.45)),'#5a301c');
}
function farm(x,y,k,n){
 if(y>H+18*k)return;
 const wide=cap?7:3;
 for(let i=0;i<wide;i++){
  const a=x+(i-wide/2)*10*k,b=y-2*k*sin(i*1.4),h=(4+rand(n+i)*4)*k;
  box(a,b-h,11*k,h,'#ffe1a4');box(a+7*k,b-h,4*k,h,'#af7351');
  box(a-k,b-h-k,13*k,k,cap?'#955d43':'#a9412a');
  if(!cap)for(let j=1;j<=3;j++)box(a+(j-1)*k,b-h-(j+1)*k,(13-2*j)*k,k,'#d16b37');
  for(let j=1;j<6;j+=2)box(a+j*k,b-h+k,k,1.6*k,'#423844');
  box(a+3*k,b-2*k,1.6*k,2.4*k,'#764535')
 }
 for(let i=0;i<5;i++){
  const a=x+(i*6-19)*k,h=(4+rand(n+77*i)*8)*k;
  oval(a,y-h*.5,1.25*k,h*.53,'#274537');oval(a-.5*k,y-h*.62,.65*k,h*.35,'#617634')
 }
}
// Root stays at the projected soil point. Only the stem, leaves and bloom bend.
function flower(type,bend){
 return stamp('f'+type+':'+bend,76,80,()=>{
  const lean=bend*1.6,top=17+lean*lean*.021;
  for(let i=0;i<64;i++){
   const q=i/64,x=38+lean*q*q,y=79-q*(79-top);
   box(x-2,y,4,2,'#244d29');box(x-1,y,1,2,'#aac035')
  }
  for(let l=0;l<5;l++){
   const s=(l+type)%2?1:-1,q=.16+l*.15,x=38+lean*q*q,y=79-q*(79-top);
   for(let j=0;j<17;j++){
    const a=x+j*s,b=y-6*sin(j*.16)+j*.24,h=6*sin(j*.185);
    box(a,b-h,2,h+2,l%2?'#779d21':'#4b8022');box(a,b,2,h,'#245f29');box(a,b-1,1,1,'#b1c647')
   }
  }
  const x=38+lean,aspect=[1,.85,.61,.95][type];
  for(let l=0;l<2;l++)for(let i=0;i<19;i++){
   const a=i*2*PI/19+l*.15;
   for(let j=5;j<14+rand(i+type)*3-l;j++){
    oval(x+aspect*cos(a)*j,top+sin(a)*j,1.5,1.5,l?(i%3?'#ffdb18':'#fff059'):'#e78407')
   }
  }
  oval(x,top,8*aspect,8,'#ae500c');oval(x,top-1,7*aspect,7,'#4e281c');
  for(let j=0;j<62;j++){
   const r=sqrt(j)*.78;box(x+aspect*cos(j*2.4)*r,top+sin(j*2.4)*r,1,1,j%3?'#854118':'#c5760e')
  }
 },(bend+12)*76,1440+type*80)
}
// A separate opaque ribbon of soil and foliage occludes the valley.
// Only the far side of its boundary can contain roads and buildings.
function fieldEdge(){return hy+17+eye*5.4}
function hills(){
 const lift=sm(0,1850,z),base=hy+12+lift*30,edge=fieldEdge();
 const colors=['#97a640','#c29834','#77933a','#d5b448','#aa7b40','#82964b','#637d39','#d1a248'];
 for(let l=0;l<8;l++){
  const y=base+l*(24+lift*7);
  if(y-35>min(H,edge))break;
  const a=stamp('meadow'+l,1536,152,()=>{
   const crest=x=>R(36+(9+l)*sin(x*PI/256+l)+5*sin(x*PI/96)+3*cos(x*PI/48));
   const k=.46+l*.073;
   for(let i=0;i<12;i++){
    const id=i+100*l,x=i*128+R(rand(id)*38),end=i===11?1536+R(rand(100*l)*38):(i+1)*128+R(rand(id+1)*38);
    const color=colors[F(rand(id+23)*8)];
    for(let v=x;v<end;v++){
     const b=crest(v);
         {
      const ix=mod(v,1536);
      box(ix,b,1,152-b,color)
     }
    }
   }
   for(let i=0;i<12;i++){
    const id=i+100*l,x=i*128+R(rand(id)*38);
    for(let j=0;j<65;j++){
     const a=x+R(rand(j+id*71)*100),b=crest(a)+3+rand(j+id*91)*29;
     box(a,b,2+5*rand(j),1,j%2?'#ffed8359':'#39451f36')
    }
    if(rand(id+474)>.59)for(let j=0;j<34;j++){
     const a=x+39+(rand(id+61)-.5)*j+7*sin(j*.12+id);
     box(a,crest(a)+j,3+j*.07,2,'#e5c07a')
    }
    const b=crest(x);
    for(let j=0;j<9;j++){
     const a=x+j*4,h=k*(5+rand(id+j)*10);
     oval(a,crest(a)-h*.4,h*.56,h*.67,'#314f30');
     oval(a-1,crest(a)-h*.65,h*.4,h*.41,'#607a2c')
    }
    if(rand(id+302)>.76)farm(x+60,crest(x+60)+3,k*1.03,id)
   }
  });
  const offset=cam*(.13+l*.11)+93*l;
  for(let x=mod(R(W*.5-offset),1536)-1536;x<W;x+=1536)draw(a,x,y-36,1536,152)
 }
 if(edge<H+8){
  const mat=stamp('sunflowerBed',1024,192,()=>{
   box(0,0,1024,192,'#526822');
   for(let j=0;j<192;j+=3)for(let x=0;x<1024;x+=3){
    const n=rand(x+j*2129);
    box(x,j,4,4,n<.35?'#435f24':n<.72?'#657d20':'#8d9929');
    if(j<12&&n>.55)box(x,j,2,1,'#efbd26')
   }
  });
  for(let x=mod(-cam*7,1024)-1024;x<W;x+=1024)draw(mat,x,edge,1024,192)
 }
}
const shadeBuffer=make(350,154),shadeCtx=shadeBuffer.getContext('2d');
let attitude;
function sunShadow(s){
 if(z>=18||s.night>.85)return;
 const env=window.V16env?.state?.(),sun=env?max(-1,min(1,2*(env.minute-env.rise)/max(1,env.set-env.rise)-1)):0;
 const a=attitude||{x:.48,roll:0,pitch:0,yaw:0,zoom:1.66};
 const len=min(2.65,a.zoom*min(W*.0032,2.052))*(1-.3*sm(0,18,z));
 const sx=-.32-sun*1.08,depth=.174;
 shadeCtx.clearRect(0,0,350,154);
 shadeCtx.fillStyle='#17221e';
 const project=(xx,yy,h)=>[175+len*(yy+sx*h-xx*(a.yaw+.07)),77+len*depth*(xx-.52*h)];
 const face=points=>{
  shadeCtx.beginPath();
  for(const [x,y] of points)shadeCtx.lineTo(R(x),R(y));
  shadeCtx.closePath();shadeCtx.fill()
 };
 paint195(0,0,t,a.pitch,a.roll,a.yaw,.14,0,false,1,false,{project,face});
 g.globalAlpha=.56*(1-sm(1,18,z))*(1-(s.cover||0)*.8)*(1-(s.night||0));
 draw(shadeBuffer,W*a.x-175+sx*(42+z*6),hy+86+z*7-77,350,154);
 g.globalAlpha=1
}
function meadow(s){
 // World-anchored Provence farmhouses and cypress rows beyond the main sunflower belt.
 for(const d of [540,360,240,165,112,84]){
  const k=focal/d,y=hy+eye*k;
  if(y<hy||y-18*k>H+12)continue;
  if(d>=112&&d<=360)slots(d,260+d*.4,90,d*17,(x,yy,kk,n)=>{
   if(rand(n+302)>.45)farm(x,yy,kk*.85,n);
  });
  slots(d,d<130?34:56,48,d*43,(x,yy,kk,n)=>{
   if(rand(n+71)>.52)provCypress(x,yy,kk,n);
  });
 }
 // Continuous sunflower canopy from 74m down to 6.2m: rows shrink naturally with
 // altitude and scroll off the bottom instead of ghost-fading in mid-air.
 for(let j=25;j>=0;j--){
  const d=6.2*Math.exp(j*.10),k=focal/d,maxH=k*1.75,yBase=hy+eye*k;
  if(yBase-maxH>H+4||yBase<hy+1||maxH<3.2)continue;
  const rowAlpha=sm(3.2,6.8,maxH);
  g.globalAlpha=rowAlpha;
  const step=.82+.72*sm(14,56,d);
  const wakeScale=1-sm(0,24,z);
  const useMini=maxH<11;
  slots(d,step,44,519*j,(x,y,k,n)=>{
   const phase=rand(n+120),wx=cam+(x-W*.5)/k;
   const border=76+10*sin(wx*.019)+5*cos(wx*.047);
   if(d>=border-1)return;
   const height=k*(1.12+.48*phase);
   if(useMini){provMiniFlower(x,y,height,n);return;}
   const age=(cam-wx)/32,gust=sin(wx*.64+d*.74-t*3.1)+.5*sin(t*4+phase*6);
   const wave=(1+min(2,wind/11))*gust;
   const wake=wakeScale>0&&age>0?min(1,age*10)*Math.exp(-age*2.55)*sin(age*11+.19)*24*wakeScale:0;
   const bend=R(max(-12,min(12,wave+1.8*phase+wake)));
   const h=R(height*(1-.017*abs(wake))),w=R(h*.82);
   draw(flower(n&3,bend),x-w*.5,y-h,w,h+1);
  });
 }
 g.globalAlpha=1;
 sunShadow(s);
 const wake=1-sm(0,15,z);
 for(let i=0;i<165&&wake;i++){
  const age=mod(t*(.71+rand(i)*.42)+rand(i+17),1);
  const x=W*.48-age*410+sin(i+age*10)*16,y=hy+42+rand(i+47)*38-(76+rand(i+32)*69)*sin(age*PI*.85)+z*7;
  g.globalAlpha=wake*sm(0,.13,age)*(1-sm(.63,1,age));
  box(x,y,i%3?2:4+sin(age*17+i)*2,i%3?1:3,i%3?'#ffed87':'#ffb815')
 }
 g.globalAlpha=1
}
// Eroded tuff. Use a different radial profile and weathering pattern per spire.
function spire(n){
 const id=n&31;
 return stamp('s'+id,128,224,()=>{
  const im=g.createImageData(128,224);const hat=(id%4===1||id%4===2)?1:19+F(rand(id)*15);
  const bias=(rand(id+97)-.5)*29;
  for(let y=0;y<224;y++){
   const q=max(0,(y-hat)/(224-hat)),capstone=y<hat;
   const width=capstone? (18+rand(id+12)*14)*sm(0,hat*.61,y)**.55*(1-.38*sm(hat*.78,hat,y)):
    (hat===1?2+q*36:9+q*16)+q**3*24+3*sin(q*8+id)+noise(y/19,id)*3;
   const mid=64+(1-q)*bias+2*sin(q*9);
   for(let j=-F(width);j<=width;j++){
    const a=j/width,v=F(34*a+q*7+sin(q*12+id)),r=rand(id*130+y*172+j);
    const strata=y+sin(a*3)*3+id,face=sqrt(max(0,1-a*a));
    const l=.68+face*.29-a*.24+noise(v*.26,id)*.14+rand(v+id)*.075+r*.075;
    const p=capstone?(y<hat*.67?[166,98,66]:[105,57,48]):q<.06&&hat>1?[152,91,67]:
      strata%57<5?[190,125,90]:q>.83?[197,132,100]:[229,176,131];
    const f=F(l*15)/15;
    put(im,mid+j,y,p[0]*f,p[1]*f,p[2]*f)
   }
  }
  g.putImageData(im,0,0);if(id%6===0)for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){
   const x=64+j*13+bias*.26,y=145+i*31;
   box(x-4,y-1,9,15,'#f3c88f');oval(x,y+3,4,5,'#653c37');box(x-4,y+3,9,9,'#442934');box(x-4,y+12,9,2,'#ae6144')
  }
 },(id%16)*128,1760+F(id/16)*224)
}
const colors=[['#c93239','#ff9242','#ffe7a5'],['#147798','#ffd862','#f8e4bf'],['#613976','#ea5671','#ffca49'],['#194967','#36a394','#fff4bf'],['#eb502c','#ffc625','#202c53'],['#ed8351','#fff1ca','#913b30']];
function balloon(n,lit){
 const id=mod(n,12),p=colors[id%6];
 return stamp('b'+id+Number(lit),100,148,()=>{
  const im=g.createImageData(100,148);for(let y=0;y<112;y++){
   const q=y/112,w=q<.4?47*sqrt(1-(1-q/.4)**2):47-38*sm(.4,1,q);
   for(let j=-F(w);j<=w;j++){
    const x=j/(w||1),lobe=Math.asin(x)*5.1,band=F(lobe+12);
    const line=mod(lobe,1),light=.56+.38*sqrt(max(0,1-x*x))-.2*x+.08*sin(line*PI)-.16*(line<.09);
    const k=id<6?(band%3+(q>.26&&q<.36?1:0))%3:mod(F((q+.04*abs(x))*9)+band%2,3);
    const c=parseInt(p[k].slice(1),16),fire=lit*sm(.57,1,q)*(1-.6*abs(x));
    put(im,50+j,y,(c>>16)*light+fire*180,(c>>8&255)*light+fire*104,(c&255)*light+fire*23)
   }
  }
  g.putImageData(im,0,0);for(let j=-1;j<=1;j+=2)box(50+j*8,111,1,28,'#382737');
  box(41,109,19,4,'#532e2a');box(42,122,17,2,'#49303b');
  if(lit){oval(50,116,3,6,'#ff9a22');oval(50,118,1,4,'#ffec97')}
  for(let i=0;i<3;i++){box(43+5*i,131,4,7,p[i]);oval(44+5*i,129,2,2,'#bd7b51')}
  box(40,136,21,11,'#754331');box(41,137,13,9,'#cd8545');box(39,135,23,2,'#49302e');
  for(let j=0;j<3;j++)box(42,138+j*3,11,1,'#eeb369')
 },id*100,2208+Number(lit)*148)
}
function scrub(id){
 return stamp('shrub'+id,64,76,()=>{
  const tree=id>3;
  if(tree){
   box(30,29,4,45,'#634330');
   for(let i=0;i<17;i++)box(31-i,48-i,3,2,'#654230')
  }
  for(let i=0;i<83;i++){
   const x=32+(rand(i+id*55)-.5)*49,y=(tree?36:65)-rand(id+i*35)*(tree?27:15)+abs(x-32)*.29;
   const r=2+rand(id+i*73)*5;
   oval(x,y,r,r*.85,tree?'#474829':'#6f532a');
   oval(x-1,y-3,r*.87,r*.61,tree?'#77783d':'#9e882f');
   box(x-r*.6,y-5,r*.72,2,tree?'#afb252':'#e4ba58')
  }
 })
}
function valley(s,w){
 const flying=Objects03.balloonWeather(s,w)&&(s.night||0)<.45;
 const drift=wind/3.6*cos((w.direction||0)*PI/180);
 for(const d of [2750,1760,1020,680,420,285,197,134,91,58,39,24,17,8]){
  const k=focal/d;
  if(d>=134&&d<=680&&hy+(eye-18)*k<H)slots(d,334,110,d,farm);
  if(d<=197&&hy+(eye-6)*k<H)slots(d,d<=17?3.5:8,96,d*41,(x,y,k,n)=>{
   const r=rand(n+732);
   if(r<.26)return;
   const tree=r>.84&&d>17,size=k*(tree?4.4:r*2.6+1);
   oval(x,y,size*.48,size*.07,'#98623f');
   draw(scrub((n&3)+(tree?4:0)),x-size*.45,y-size,size*.9,size)
  });
  const high= d>600?215:d>230?114:d>95?67:d>50?36:21;
  if(d>=24&&hy+(eye-high)*k<H+8)slots(d,high*.74,130,d*137,(x,y,k,n)=>{
   if(rand(n+892)<(d===24?.73:.26))return;
   const h=(d===24?.3:.31+rand(n+17)*.69)*high*k,b=h*(.48+1.08*rand(n+1));
   if(y-h>=H)return;
   g.globalAlpha=.18;oval(x+b*.41,y,b*.78,b*.1,'#502b34');g.globalAlpha=1;
   draw(spire(n),x-b*.5,y-h,b,h+1);
   if(rand(n+12)>.38)draw(spire(n+41),x+b*.05,y-h*.67,b*.53,h*.67+1);
  });
  if(d>=58&&d<=1760)slots(d,124+d*.21,120,d*71,(x,y,k,n)=>{
   const air=flying&&d!==91&&d!==197;
   if(!air&&d>420)return;
   const alt=air?20+rand(n+551)*min(855,d*.46)+3*sin(t*.38+n):0;
   const inflating=flying&&!air?sm(0,17,mod(t+n,28)):0;
   const b=k*(air?19:16),h=b*(air?1.48:.54+.94*inflating),bottom=y-alt*k;
   if(bottom<0||bottom-h>H)return;
   const lit=flying&&mod(t+rand(n+118)*11,7)<1.45;
   draw(balloon(n,lit),x-b*.5,bottom-h,b,h)
  },flying&&d!==91&&d!==197?t*drift:0)
 }
}
function scene(out,w,h,id,alt,time,s={},weather={}){
 if(alt>=2850)return;
 W=min(1000,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
 t=time;z=max(0,alt);cap=id==='mosaic';wind=Number(weather.wind)||0;
 const rise=sm(0,1750,z);
 if(cap){
  eye=4.3+z*.46;cam=t*32;hy=213-59*rise+max(0,z-1750)*.1;focal=278-64*rise;
  ranges();hills();valley(s,weather);
 }else{
  // Single unified horizon descending smoothly with altitude; mountains, ground
  // and sunflowers share the exact same world coordinates with zero wobble.
  const hyF=202+z*.062+12*sm(0,450,z),hyI=R(hyF);
  hy=hyI;eye=4.4+z*.42;cam=t*32;focal=285;
  provRanges(hyI,rise);
  provGround(hyI,rise);
  meadow(s);
 }
 g.save();g.globalCompositeOperation='source-atop';
 function tint(color,a){if(a>0){g.globalAlpha=min(1,a);box(0,0,W,H,color)}}
 tint('#ffdfb6',.22*rise);tint('#52556b',.42*s.cover);tint('#fc7022',.31*max(s.dusk,s.dawn));tint('#0c1739',.83*s.night);
 g.restore();
 out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1-sm(cap?1950:2200,2850,z);
 out.drawImage(buf,0,0,w,h);out.restore()
}
const close=a=>1-sm(12,790,a);
function update(id,on,dt,still){
 if(id!==previous||on&&!playing)clock=0;
 else if(id&&!still)clock+=min(.05,max(0,dt));
 previous=id;playing=on
}
function show(out,time,w,h,s,id,alt,auto,windSpeed){
 const q=mod(time,32),up=auto?sm(7,25,q):0;
 if(auto)alt=1900*(up-sm(28,32,q));
 const f=close(alt),pulse=sin(PI*up);
 attitude=null;GrandCanyon.sky(out,w,h,s,alt);scene(out,w,h,id,alt,time,s,{wind:windSpeed});
 Kilimanjaro.plane(out,w*.48,h*(.26+.205*f-.05*pulse),time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.66*f)
}
return {pose:a=>attitude=a,revision:'0.4.19',scene,show,close,update,get time(){return clock},plane:(...a)=>Kilimanjaro.plane(...a),framing:(...a)=>Kilimanjaro.framing(...a)}
})();
