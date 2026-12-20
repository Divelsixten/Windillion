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
// Provence-only stationary pixel-art backdrop (Mont Ventoux, Luberon hills, warm foothills)
// and pre-baked flimmer-free Provençal valley strips with seamless horizon transition.
const provPal=s=>s.split(' ').map(h=>{const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]});
const provMix=(a,b,v)=>[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v];
function provBackdropSprite(){
 const w=1024,h=128;
 return stamp('provBackdrop0420',w,h,()=>{
  const im=g.createImageData(w,h);
  const putP=(x,y,c)=>{if(x>=0&&x<w&&y>=0&&y<h)put(im,x,y,c[0],c[1],c[2])};
  const ventouxRock=provPal('6682a4 7694b4 88a6c2 9db7ce b4c8d8 cbd8e0');
  const ventouxChalk=provPal('cad7de d9e2e6 e8eeec f3f5ef');
  const luberon=provPal('66878e 779799 8ca89f a2b69e b7c099');
  const foothill=provPal('5c7d48 6e8f4e 84a257 9cb061 b4ba6a c7ba6d');
  const haze=[201,213,205],valleyBase=[199,186,109];
  // Layer 0: Distant Mont Ventoux & Provence Alps silhouette (stationary).
  const crest0=Float32Array.from({length:w},(_,x)=>{
   const d=abs(x-540)/245,v=max(0,1-d),dome=v*v*(1.35-.35*v);
   const shoulder=max(0,1-abs(x-235)/225),east=max(0,1-abs(x-835)/210);
   return 26+dome*64+shoulder*shoulder*32+east*east*26+noise(x/86,41)*15+noise(x/24,19)*6+noise(x/7,7)*2;
  });
  for(let x=0;x<w;x++){
   const mh=min(h-12,R(crest0[x])),topY=h-12-mh;
   const chalkLine=h-66+R(noise(x/22,77)*8+noise(x/7,33)*3);
   for(let y=topY;y<h-10;y++){
    const q=y-topY,u=x-q*.28+2.5*sin(y*.08+x*.02);
    const slope=(crest0[min(w-1,max(0,R(u+6)))]-crest0[min(w-1,max(0,R(u-6)))])*.09;
    const tex=noise(u/24,11)*.9+noise(u/7,y/9)*.45+(rand(x+y*1024)-.5)*.35;
    const lit=2.6+slope*1.8+tex;
    const isChalk=y<chalkLine&&lit>(1.55+sm(chalkLine-14,chalkLine,y)*1.6);
    const c=isChalk?ventouxChalk[min(3,max(0,F(lit*.92)))]:ventouxRock[min(5,max(0,F(lit)))];
    const mist=sm(topY+10,h-12,y)*.62;
    putP(x,y,provMix(c,haze,mist));
   }
  }
  // Layer 1: Mid-distance Luberon limestone ridges (stationary).
  const crest1=Float32Array.from({length:w},(_,x)=>{
   return 22+14*sin(x*PI/320+.6)+9*sin(x*PI/140+2.1)+noise(x/64,63)*15+noise(x/18,31)*5+noise(x/6,13)*1.5;
  });
  for(let x=0;x<w;x++){
   const mh=min(h-12,R(crest1[x])),topY=h-12-mh;
   for(let y=topY;y<h-8;y++){
    const q=y-topY,u=x-q*.22;
    const slope=(crest1[min(w-1,max(0,R(u+5)))]-crest1[min(w-1,max(0,R(u-5)))])*.11;
    const tex=noise(u/20,37)*.8+noise(u/6,y/8)*.4+(rand(x*3+y*1024)-.5)*.3;
    const c=luberon[min(4,max(0,F(2.1+slope*1.6+tex)))];
    const mist=sm(topY+8,h-8,y)*.52;
    putP(x,y,provMix(c,valleyBase,mist*.45));
   }
  }
  // Layer 2: Sunlit warm Provence foothills melting seamlessly into valleyBase (#c7ba6d).
  const crest2=Float32Array.from({length:w},(_,x)=>{
   return 14+10*sin(x*PI/240+1.4)+6*cos(x*PI/110+.4)+noise(x/48,91)*11+noise(x/14,53)*3.5;
  });
  for(let x=0;x<w;x++){
   const mh=min(48,R(crest2[x])),topY=h-12-mh;
   const footEnd=h-6+R(sin(x*.06)*2+noise(x/18,22)*3);
   for(let y=topY;y<min(h,footEnd);y++){
    const q=y-topY,rel=q/max(1,footEnd-topY);
    const slope=(crest2[min(w-1,max(0,x+5))]-crest2[min(w-1,max(0,x-5))])*.12;
    const n=noise(x/16,y/6)*.75+(rand(x*7+y*1031)-.5)*.38;
    const idx=min(5,max(0,F(1.3+rel*3.6+slope*1.4+n)));
    let c=foothill[idx];
    const blend=sm(.58,1,rel);
    if(blend>0)c=provMix(c,valleyBase,blend);
    // Feather bottom edge organically into valley floor so no straight line ever shows.
    if(y>=footEnd-3&&rand(x*13+y*97)>(footEnd-y)/3.4)continue;
    putP(x,y,c);
   }
  }
  g.putImageData(im,0,0);
  // Soft Mediterranean olive groves & slender distant cypress tufts nestled on the foothills.
  for(let i=0;i<78;i++){
   const cx=12+R(rand(i*41+17)*(w-24));
   const topY=h-12-R(crest2[cx]);
   if(rand(i*19+3)>.48){
    const ch=3+R(rand(i*23)*3);
    box(cx,topY-ch+1,1,ch,'#4b6a3c');
    if(ch>=5)box(cx-1,topY-ch+3,1,ch-2,'#628146');
   }else{
    oval(cx,topY+1,2+R(rand(i*29)*3),1.3,'#587742');
    box(cx-1,topY,2,1,'#7d9b54');
   }
  }
 });
}
function provValleyStrip(tier){
 // Three seamless horizontal pixel-art valley strips (far, mid, near sunflower sea)
 // with feathered top edges and matching Provençal palettes — zero raycast shimmer.
 const w=1024,h=[44,68,84][tier];
 return stamp('provStrip0420_'+tier,w,h,()=>{
  const im=g.createImageData(w,h);
  const putP=(x,y,c)=>{if(x>=0&&x<w&&y>=0&&y<h)put(im,x,y,c[0],c[1],c[2])};
  if(tier===0){
   // Far sunlit Provence valley: gentle golden, dusty lavender & olive parcels fading into horizon.
   const parcels=[
    provPal('c7ba6d d4c472 dfcf7b'),
    provPal('a393b2 b2a3bf c1b3cb'),
    provPal('9da867 adb671 bec37c'),
    provPal('cfb96c dcc777 e6d386'),
    provPal('c9b052 d8bf5d e6ce6c')
   ];
   const seam=[199,186,109];
   for(let x=0;x<w;x++){
    const topFade=2+R(noise(x/22,5)*4);
    for(let y=topFade;y<h;y++){
     if(y<topFade+4&&rand(x*17+y*43)>(y-topFade+1)/4.5)continue;
     const wx=(x+R(14*sin(y*.09)))&1023;
     const cell=((wx>>6)+((y>20)?13:0))%parcels.length;
     const pal=parcels[F(rand(cell*71+((wx>>6)*17)+(y>20?9:1))*parcels.length)];
     const rowStripe=((y+(wx>>5))%3===0)?2:((y%2===0)?1:0);
     const hazeMix=1-sm(topFade,topFade+18,y);
     const isPath=(wx&255)<3&&y>topFade+7;
     let c=isPath?[226,208,154]:pal[rowStripe];
     if(hazeMix>0)c=provMix(c,seam,hazeMix*.75);
     const jit=(rand(x*11+y*257)-.5)*8;
     putP(x,y,[c[0]+jit,c[1]+jit,c[2]+jit]);
    }
   }
   g.putImageData(im,0,0);
   // Tiny soft hedge lines separating distant parcels.
   for(let i=0;i<36;i++){
    const hx=R(rand(i*53+9)*w),hy0=14+R(rand(i*29+3)*26);
    box(hx,hy0,4+R(rand(i*17)*10),1,'#6f8a48');
   }
  }else if(tier===1){
   // Mid-valley: iconic Provence lavender strips, sunlit sunflower fields, wheat & dusty lane.
   const kinds=[
    {a:[214,174,48],b:[237,201,62],c:[118,140,48],s:4}, // sunflower parcel
    {a:[224,183,52],b:[245,211,70],c:[108,132,44],s:4}, // bright sunflower
    {a:[126,97,164],b:[153,123,191],c:[96,72,132],s:3}, // lavender field
    {a:[138,107,176],b:[166,136,204],c:[104,78,142],s:3}, // sunlit lavender
    {a:[209,174,84],b:[228,195,104],c:[183,146,66],s:4}, // wheat
    {a:[114,142,63],b:[136,162,76],c:[88,116,49],s:5}   // olive / pasture
   ];
   const laneY=x=>36+R(5*sin(x*PI/256+.5)+2.5*cos(x*PI/128));
   for(let x=0;x<w;x++){
    const topEdge=2+R(noise(x/26,19)*5);
    const ly=laneY(x);
    for(let y=topEdge;y<h;y++){
     if(y<topEdge+6&&rand(x*23+y*61)>(y-topEdge+1)/6.2)continue;
     const topHaze=1-sm(topEdge,topEdge+14,y);
     if(abs(y-ly)<=2){
      const sand=abs(y-ly)<1?[236,212,162]:[214,186,134];
      putP(x,y,sand);continue;
     }
     const slant=R((y-30)*.45+8*sin(y*.06));
     const gx=((x+slant)&1023)>>7,gy=y<ly?0:1;
     const pid=gx*13+gy*59+7;
     const k=kinds[F(rand(pid)*kinds.length)];
     const lx=(x+slant)&127;
     const hedge=lx<3||(abs(y-ly)===3&&rand(x*5+y*19)>.35);
     if(hedge){
      const hc=rand(x+y*97)>.5?[74,104,48]:[94,124,54];
      putP(x,y,topHaze>0?provMix(hc,[206,194,122],topHaze*.55):hc);continue;
     }
     const stripe=(gy===0?(y%k.s):((lx+y)%k.s));
     let c=stripe===0?k.c:stripe===1?k.b:k.a;
     if(topHaze>0)c=provMix(c,[206,194,122],topHaze*.52);
     const jit=(rand(x*13+y*311)-.5)*11;
     putP(x,y,[c[0]+jit,c[1]+jit,c[2]+jit]);
    }
   }
   g.putImageData(im,0,0);
   // Scattered Mediterranean cypress accents along parcel hedges.
   for(let i=0;i<32;i++){
    const cx=R(rand(i*67+11)*w),cy=14+R(rand(i*37+5)*(h-20));
    box(cx,cy-5,2,6,'#315230');box(cx,cy-4,1,3,'#567b3b');
   }
  }else{
   // Tier 2: Wide dense sunflower canopy sea directly feeding into the close-up sunflowers!
   const stoneY=x=>9+R(2.5*sin(x*PI/256+1.2)+noise(x/32,8)*2.5);
   for(let x=0;x<w;x++){
    const sy=stoneY(x);
    for(let y=max(0,sy-3);y<h;y++){
     if(y<sy&&rand(x*19+y*37)>(y-sy+3.5)/3.8)continue;
     if(y>=sy&&y<=sy+3){
      // Sunlit country lane & low warm limestone border at the far edge of the sunflower sea.
      const col=y===sy?[196,176,136]:y===sy+1?[232,206,154]:[214,186,132];
      putP(x,y,col);continue;
     }
     // Undulating sunlit rows of thousands of golden sunflowers over deep olive foliage.
     const rowVal=sin((y-sy)*.62+sin(x*.028+y*.02)*1.6);
     const isRow=rowVal>-.18;
     const n=rand((x>>1)*73+y*211),n2=rand(x*17+y*97);
     let c;
     if(isRow&&n>.44){
      c=n>.78?[254,224,48]:n>.58?[242,194,28]:[218,162,24];
      if(n2>.86&&y>sy+16)c=[96,52,28]; // tiny dark sunflower seed centers
     }else if(isRow){
      c=n2>.5?[116,144,44]:[92,122,38];
     }else{
      c=n2>.55?[72,102,34]:[54,84,28];
     }
     // Slightly richer golden brightness in mid-field, deeper green base near the bottom.
     const depthShade=sm(sy+48,h,y)*.18;
     putP(x,y,[c[0]*(1-depthShade)+56*depthShade,c[1]*(1-depthShade)+86*depthShade,c[2]*(1-depthShade)+28*depthShade]);
    }
   }
   g.putImageData(im,0,0);
   // Crisp sunlit pixel blooms scattered across the sunflower sea for natural texture.
   for(let i=0;i<900;i++){
    const bx=R(rand(i*47+3)*w),by=14+R(rand(i*83+7)*(h-18));
    const sz=by>46?2:1;
    box(bx,by,sz+1,sz,(i&1)?'#ffdf29':'#f5be1c');
    if(sz===2&&(i%3===0))box(bx+1,by+1,1,1,'#5c311b');
   }
  }
 });
}
function provBedSprite(){
 const w=1024,h=128;
 return stamp('provBed0421',w,h,()=>{
  box(0,0,w,h,'#3a571e');
  for(let j=0;j<h;j+=2)for(let x=0;x<w;x+=3){
   const n=rand(x*19+j*2129);
   box(x,j,3,2,n<.22?'#2c4619':n<.54?'#3d5c20':n<.82?'#4f7024':n<.93?'#5d7e29':'#473a24');
  }
 });
}
function provStripDraw(img,x0,y,wScale,hScale){
 const sw=max(1,R(img.width*wScale)),sh=max(1,R(img.height*hScale));
 const yI=R(y);
 if(yI>=H||yI+sh<=0)return;
 const start=mod(R(x0),sw)-sw;
 for(let x=start;x<W;x+=sw)g.drawImage(img,x,yI,sw,sh);
}
function provBackdrop(hyI){
 const a=provBackdropSprite();
 const y=hyI-a.height+10;
 if(y>=H)return;
 // Completely stationary background: centered Mont Ventoux + Luberon + warm foothills (zero horizontal scroll).
 const start=R(W*.5-512);
 g.drawImage(a,start,y);
 if(start>0)g.drawImage(a,start-1024,y);
 if(start+1024<W)g.drawImage(a,start+1024,y);
}
function provValley(hyI,sc){
 if(hyI>=H)return;
 // Warm sunlit Provençal valley base gradient — eliminates any blue-grey haze gap at the horizon.
 const bands=[
  [0,'#c7ba6d'],
  [10*sc,'#cbb75d'],
  [26*sc,'#cdb24d'],
  [48*sc,'#c4a63a'],
  [78*sc,'#7a912d'],
  [112*sc,'#527125']
 ];
 for(let i=0;i<bands.length;i++){
  const y0=max(0,R(hyI+bands[i][0]));
  const y1=i+1<bands.length?min(H,R(hyI+bands[i+1][0])):H;
  if(y1>y0){g.fillStyle=bands[i][1];g.fillRect(0,y0,W,y1-y0);}
 }
 // Seamless pixel-art valley strips scrolling smoothly underneath the aircraft.
 const s0=max(.35,sc),s1=max(.32,sc),s2=max(.30,sc);
 provStripDraw(provValleyStrip(0),W*.5-cam*1.1*s0,hyI-2,s0,s0);
 provStripDraw(provValleyStrip(1),W*.5-cam*2.9*s1,hyI+18*sc,s1,s1);
 // World-anchored Provençal farmhouses and cypress lines locked to the mid-valley strip.
 const midY=hyI+40*sc;
 if(midY<H+24&&sc>.20){
  const worldStep=250,camMid=cam*2.9,span=(W*.5+60)/s1;
  const i0=F((camMid-span)/worldStep)-1,i1=F((camMid+span)/worldStep)+1;
  for(let wi=i0;wi<=i1;wi++){
   const x=R(W*.5+((wi+rand(wi*41+9)*.55)*worldStep-camMid)*s1);
   if(x<-40||x>W+40)continue;
   const fk=.46*sc;
   if(rand(wi*17+302)>.42)farm(x,midY+R((rand(wi*23)-.5)*14*sc),fk,wi*19+7);
   if(rand(wi*31+71)>.35)provCypress(x+R((rand(wi*59)-.5)*46*sc),midY+R((rand(wi*13)-.5)*16*sc),fk*1.15,wi*29+3);
  }
 }
 // Dense sunlit sunflower sea bridging mid-valley seamlessly into the close-up sunflowers.
 const nearTop=hyI+56*sc;
 provStripDraw(provValleyStrip(2),W*.5-cam*5.8*s2,nearTop,s2,s2);
 // Cypress & farmhouse accents along the far country lane bordering the sunflower sea.
 const laneBase=nearTop+11*s2;
 if(laneBase<H+28&&sc>.24){
  const worldStep=175,camNear=cam*5.8,span=(W*.5+60)/s2;
  const i0=F((camNear-span)/worldStep)-1,i1=F((camNear+span)/worldStep)+1;
  for(let wi=i0;wi<=i1;wi++){
   const x=R(W*.5+((wi+rand(wi*53+11)*.55)*worldStep-camNear)*s2);
   if(x<-40||x>W+40)continue;
   if(rand(wi*29+14)>.48)provCypress(x,laneBase+2*s2,.72*sc,wi*43+5);
   if(rand(wi*61+8)>.78)farm(x+18*s2,laneBase+1*s2,.62*sc,wi*37+11);
  }
 }
 // Lush foreground sunflower bed tiled all the way to the bottom edge so no flat bar ever shows.
 const bedY=hyI+100*sc,bedImg=provBedSprite(),bedScale=max(.42,sc),bedH=max(16,R(bedImg.height*bedScale));
 for(let yy=R(bedY);yy<H;yy+=bedH-2)provStripDraw(bedImg,W*.5-cam*9.5*s2,yy,bedScale,bedScale);
}
function provCypress(x,y,k,n){
 const h=(11+rand(n+5)*6)*k;
 if(h<2.5||y-h>H||y<0)return;
 const w=max(1,h*.21);
 box(x-w*.25,y-h*.18,max(1,w*.5),max(1,h*.2),'#594230');
 oval(x,y-h*.56,w,h*.48,'#27472d');
 oval(x-w*.28,y-h*.62,max(1,w*.5),max(1,h*.34),'#4d7538');
}
function provMiniFlower(x,y,h,n){
 const s=max(2,R(h)),w=max(2,R(s*.72));
 box(x-1,y-s*.65,max(1,R(w*.35)),max(1,R(s*.65)),'#3b6622');
 box(x-w*.45,y-s*.55,w,max(1,R(s*.3)),'#5d8a27');
 const head=max(2,R(s*.46));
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
function meadow(s,sc){
 // Continuous sunflower rows anchored over dark leafy soil; rows extend smoothly
 // past the bottom edge as altitude rises, and bend in a wide slow-recovering downwash wake.
 const wakeScale=1-sm(0,52,z);
 const planeX=W*(attitude?.x??.48);
 const leadPx=max(48,125*sc),trailSpan=max(130,380*sc);
 for(let j=13;j>=-20;j--){
  const u=j/13; // 1 = back row merging into sunflower sea, <=0 = near foreground rows
  const depthCurve=min(1.65,max(0,(1-u)*(1-min(1,u)*.28)));
  const yBase=hy+R((80+(1-u)*112)*sc);
  const maxH=(12+66*depthCurve)*sc;
  if(yBase-maxH>H+8)break;
  if(yBase<hy+1||maxH<3.2)continue;
  const rowAlpha=sm(3.2,7.2,maxH);
  g.globalAlpha=rowAlpha;
  const step=(9+21*depthCurve)*sc;
  const speed=(6.2+13.5*depthCurve)*sc;
  const scroll=cam*speed;
  const useMini=maxH<11.5;
  const rowWake=wakeScale*(.48+.52*sm(.95,.12,u));
  const i0=F((scroll-W*.5-48)/step)-1,i1=F((scroll+W*.5+48)/step)+1;
  for(let i=i0;i<=i1;i++){
   const n=i+519*(j+24),phase=rand(n+120);
   const x=W*.5+(i+.72*rand(n))*step-scroll;
   if(x<-48||x>W+48)continue;
   const height=maxH*(.72+.34*phase);
   if(useMini){provMiniFlower(x,yBase,height,n);continue;}
   const gust=sin(i*.42+j*.74-t*3.1)+.5*sin(t*4+phase*6);
   const wave=(1+min(2,wind/11))*gust;
   // Broad downwash wake: gently bows ahead of the wing, folds flowers down across a wide
   // swath beneath the aircraft, then lets them rise back up slowly across a long wake.
   let wakeBend=0,squash=0,dip=0;
   if(rowWake>.01){
    const dx=planeX-x;
    if(dx>-leadPx){
     const trail=(dx+leadPx)/trailSpan;
     const frontBow=dx<0?(1-sm(0,leadPx,-dx))*3.4:0;
     const press=sm(0,.28,trail);
     const recovery=Math.exp(-max(0,trail-.32)*.56);
     const rebound=1-.14*sin(max(0,trail-.36)*2.6);
     const downwash=press*recovery*rowWake;
     wakeBend=(frontBow*rowWake)-12.4*downwash*rebound;
     squash=.34*downwash;
     dip=R(height*.12*downwash);
    }
   }
   const bend=R(max(-12,min(12,wave+1.8*phase+wakeBend)));
   const h=R(height*(1-squash)),w=R(height*.82*(1-squash*.22));
   draw(flower(n&3,bend),x-w*.5,yBase-h+dip,w,h+1);
  }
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
  // Stationary Mont Ventoux & foothill backdrop + Kilimanjaro-style smooth altitude zoom-out.
  const hyI=R(186+z*.095+14*sm(0,380,z));
  const sc=1/(1+z*.0028);
  hy=hyI;eye=4.4+z*.42;cam=t*32;focal=285;
  provBackdrop(hyI);
  provValley(hyI,sc);
  meadow(s,sc);
 }
 g.save();g.globalCompositeOperation='source-atop';
 function tint(color,a){if(a>0){g.globalAlpha=min(1,a);box(0,0,W,H,color)}}
 tint('#ffdfb6',.22*rise);tint('#52556b',.42*s.cover);tint('#fc7022',.31*max(s.dusk,s.dawn));tint('#0c1739',.83*s.night);
 g.restore();
 out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1-sm(cap?1950:1550,cap?2850:2250,z);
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
