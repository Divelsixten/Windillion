/* Windillion 0.4.22 · Malediven (Maldives) Side-View Low-Flight Pixel Art Biome.
 * True side-elevation perspective matching Kilimanjaro / Tokyo / Provence:
 * - Single continuous seamless ocean plane (zero midground/foreground seam, zero flicker)
 * - Depth-accurate parallax across ALL layers (far horizon islets slowly drift past, never stuck to camera)
 * - True side-profile islands: flat white coral beaches, multi-tone curved palms, overwater stilt
 *   bungalows with thatched roofs & wooden piers, all with shimmering vertical water reflections
 * - Shallow crystal-clear foreground reef ONLY at the very bottom (steep camera angle) with
 *   water-refracted corals, swaying seagrass, caustics, and graceful submerged manta rays & sea turtles
 * - Bold, high-contrast downwash water trough, long white foaming V-wake, and billowing Gischt spray!
 */
window.Maldives=(()=>{
'use strict';
const {sin,cos,min,max,round:R,floor:F,ceil:C,abs,sqrt,pow,PI}=Math;
const mod=(v,n)=>v-n*F(v/n);
const sat=x=>min(1,max(0,x));
const sm=(a,b,v)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)};
const hash=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return ((n^n>>>16)>>>0)/4294967296};
const rng=seed=>()=>hash(++seed);
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// --- 1:1 Aliased Pixel-Art Raster Engine (same crisp craft as Kilimanjaro) ---
const colMap=new Map();
function ink(col){
 if(typeof col==='number')return col;
 let n=colMap.get(col);
 if(n!==undefined)return n;
 const h=col.charCodeAt(0)===35?col.slice(1):col;
 const a=parseInt(h,16);
 n=0xff000000|(a>>16)|(a&65280)|((a&255)<<16);
 colMap.set(col,n);
 return n;
}
function inkA(col,alpha){
 const base=ink(col)&0x00ffffff;
 return (max(0,min(255,R(alpha*255)))<<24)|base;
}
const pal=s=>s.split(' ').map(ink);
function mixC(a,b,v){
 a=ink(a);b=ink(b);const u=1-v;
 return (255<<24)|R((a&255)*u+(b&255)*v)|(R(((a>>8)&255)*u+((b>>8)&255)*v)<<8)|(R(((a>>16)&255)*u+((b>>16)&255)*v)<<16);
}
function rgbStr(a){return 'rgb('+(a&255)+','+((a>>8)&255)+','+((a>>16)&255)+')'}

function art(w,h,paint){
 const cv=make(w,h),d=cv.getContext('2d'),im=d.createImageData(w,h),b=new Uint32Array(im.data.buffer);
 function pt(x,y,c){x=R(x);y=R(y);if(x>=0&&x<w&&y>=0&&y<h)b[y*w+x]=ink(c)}
 function pta(x,y,c,a){
  x=R(x);y=R(y);if(x<0||x>=w||y<0||y>=h)return;
  const idx=y*w+x,dst=b[idx],src=ink(c);
  if((dst>>>24)===0){b[idx]=inkA(src,a);return;}
  const u=1-a;
  const rr=R((dst&255)*u+(src&255)*a);
  const gg=R(((dst>>8)&255)*u+((src>>8)&255)*a);
  const bb=R(((dst>>16)&255)*u+((src>>16)&255)*a);
  b[idx]=0xff000000|rr|(gg<<8)|(bb<<16);
 }
 function box(x,y,dx,dy,c){
  const x0=max(0,R(x)),x1=min(w,R(x+dx)),y1=min(h,R(y+dy));c=ink(c);
  if(x0<x1)for(let j=max(0,R(y));j<y1;j++)b.fill(c,j*w+x0,j*w+x1);
 }
 function oval(x,y,rx,ry,c){
  if(rx<=0||ry<=0)return;
  for(let j=C(y-ry);j<=F(y+ry);j++){
   const q=rx*sqrt(max(0,1-((j-y)/ry)**2));
   box(C(x-q),j,F(x+q)-C(x-q)+1,1,c);
  }
 }
 function line(c,...a){
  for(let k=2;k<a.length;k+=2){
   const x0=a[k-2],y0=a[k-1],dx=a[k]-x0,dy=a[k+1]-y0,n=max(1,C(max(abs(dx),abs(dy))));
   for(let j=0;j<=n;j++)pt(x0+dx*j/n,y0+dy*j/n,c);
  }
 }
 function poly(c,...a){
  let lo=h,hi=-1;
  for(let k=1;k<a.length;k+=2){lo=min(lo,a[k]);hi=max(hi,a[k])}
  for(let y=max(0,C(lo-.5));y<min(h,hi);y++){
   const hits=[];let j=a.length-2;
   for(let i=0;i<a.length;i+=2){
    const v=y+.5;
    if((a[j+1]>v)!==(a[i+1]>v))hits.push(a[i]+(v-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1]));
    j=i;
   }
   hits.sort((u,v)=>u-v);
   for(let i=1;i<hits.length;i+=2){const x=C(hits[i-1]-.5);box(x,y,C(hits[i]-.5)-x,1,c)}
  }
 }
 paint({pt,pta,box,oval,line,poly,b,w,h});
 d.putImageData(im,0,0);
 return cv;
}

const cache=new Map();
function sprite(key,w,h,paint){
 let s=cache.get(key);
 if(!s){s=art(w,h,paint);cache.set(key,s);}
 return s;
}

// Runtime canvas state
const buf=make(640,360);
const shadeBuf=make(350,154),shadeCtx=shadeBuf.getContext('2d');
let g=buf.getContext('2d'),W=640,H=360,t=0,z=0,wind=8,clock=0,activeFlag=false,playing=false,attitude=null;
const fbox=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))};
function foval(x,y,rx,ry,c){
 g.fillStyle=c;
 for(let j=-F(ry);j<=ry;j++){
  const ww=R(rx*sqrt(max(0,1-j*j/(ry+.42)**2)));
  g.fillRect(R(x)-ww,R(y)+j,2*ww+1,1);
 }
}
const draw=(img,x,y,w,h)=>{g.drawImage(img,R(x),R(y),max(1,R(w)),max(1,R(h)))};

// --- 1. Tropical Maldives Sky (Radiant Azure Day -> Coral Sunset -> Starry Deep Night) ---
// Organic puffy tropical trade-wind cumulus cloud sprite (Kilimanjaro-style crisp pixel art!)
function cloudSprite(seed,duskAmt){
 const key='cld0422_'+seed+'_'+(duskAmt>.3?1:0);
 return sprite(key,136,36,({oval,box})=>{
  const r=rng(1400+seed*577);
  const p=duskAmt>.3
   ?pal('b87980 d6998d f5c6a5 ffe6c4 fff4dc')
   :pal('a8d2e8 c5e5f5 e2f4fc f5fcff ffffff');
  for(let k=0;k<3;k++)for(let j=0;j<15;j++){
   const x=18+r()*100,arc=pow(max(0,sin(PI*(x-12)/112)),1.6);
   const a=7+r()*9,b=arc*(5+r()*9)+2,y=28-b*.68;
   if(k===0){oval(x,y,a,b,p[3]);oval(x-1,y-b*.38,a*.68,b*.62,p[4]);}
   if(k===1){oval(x,y+b*.32,a*.92,b*.52,p[1]);oval(x+2,y+b*.48,a*.75,b*.36,p[0]);}
   if(k===2)box(x-10,y+b*(.62+r()*.3),12+r()*14,1,p[F(r()*3)]);
  }
  for(let j=0;j<24;j++)box(10+r()*114,27+r()*4,4+r()*14,1,p[j%3]);
 });
}

function sky(out,w,h,s,alt=0){
 const top=out.createLinearGradient(0,0,0,h);
 const dusk=max(s?.dusk||0,s?.dawn||0),night=s?.night||0,cover=s?.cover||0,rise=sm(60,2100,alt);
 function blendHex(dayHex,duskHex,nightHex,overHex){
  let c=mixC(dayHex,duskHex,sat(dusk*1.25));
  c=mixC(c,nightHex,sat(night*1.12));
  c=mixC(c,overHex,sat(cover*.58));
  if(rise>0)c=mixC(c,'145a99',rise*.26*(1-night*.75));
  return rgbStr(c);
 }
 top.addColorStop(0,blendHex('116ec2','293d80','061229','506b82'));
 top.addColorStop(.34,blendHex('2f9be0','94588a','0c2348','6f8799'));
 top.addColorStop(.62,blendHex('72ccf0','ed8964','153560','93a9b5'));
 top.addColorStop(.86,blendHex('b6ecf7','ffce8c','1e476e','b7c7cf'));
 top.addColorStop(1,blendHex('d9f7fa','ffe3ac','224d73','c6d4da'));
 out.fillStyle=top;
 out.fillRect(0,0,w,h);
 // Soft glowing circular sun halo near horizon when dusk or clear day
 if(night<.55&&cover<.7&&typeof out.createRadialGradient==='function'){
  const sx=w*.62,sy=h*(dusk>.25?.38:.22),rad=max(24,R(w*.11));
  const rg=out.createRadialGradient(sx,sy,0,sx,sy,rad);
  rg.addColorStop(0,dusk>.25?'rgba(255,228,168,.38)':'rgba(255,253,235,.24)');
  rg.addColorStop(1,'rgba(255,253,235,0)');
  out.fillStyle=rg;
  out.fillRect(R(sx-rad),R(sy-rad),rad*2,rad*2);
 }
 // Organic puffy tropical trade-wind cumulus clouds (crisp pixel sprites!)
 if(night<.82){
  const cAlpha=(1-night*.82)*(.88-.22*cover);
  const scX=w/640,scY=h/360;
  out.save();
  out.imageSmoothingEnabled=false;
  out.globalAlpha=cAlpha;
  for(let i=0;i<5;i++){
   const cs=cloudSprite(i%3,dusk);
   const k=(.68+hash(i*17+3)*.44);
   const cw=R(cs.width*k*scX),ch=R(cs.height*k*scY);
   const cx=mod(i*185+clock*(2.1+i*.32),w+cw+120)-cw-40;
   const cy=R(h*(.08+hash(i*31+7)*.22)+rise*h*.05);
   out.drawImage(cs,R(cx),cy,cw,ch);
  }
  out.restore();
 }
}

// --- 2. Hand-Crafted Side-Profile Pixel Art Building Blocks ---
// Detailed curved tropical coconut palm tree in side elevation (multi-tone bark + drooping pinnate fronds!)
function paintPalm({pt,box,oval,line,poly},bx,by,height,lean,seed,distant=false){
 const r=rng(seed);
 const bark=distant
  ?pal('355b69 446d7a 56818c')
  :pal('3d291e 5c3d28 7c5436 9f7049 bd8f62');
 const leaf=distant
  ?pal('245a59 316e68 438275 5a9782')
  :pal('174226 215c2d 307834 49963a 6eb542 98d151');
 const steps=max(8,R(height));
 const tx=bx+lean,ty=by-height;
 // Gently curved tapered ringed palm trunk
 for(let i=0;i<=steps;i++){
  const u=i/steps;
  const cx=bx+lean*(u*u*.82+u*.18)+sin(u*PI)*lean*.12;
  const cy=by-u*height;
  const w=max(1,R((1-u*.62)*(distant?1.6:3.2)));
  box(cx-w*.5,cy,w,1.4,bark[0]);
  if(w>=2)pt(cx-w*.5,cy,bark[min(bark.length-1,distant?2:3)]);
  if(!distant&&w>=3&&(i%3===0))pt(cx,cy,bark[2]);
 }
 // Coconut cluster nestled under crown
 if(!distant&&height>18){
  pt(tx-1,ty+2,'#4f341f');pt(tx+1,ty+2,'#6b4728');pt(tx,ty+3,'#4f341f');
 }
 // 7–9 sweeping pinnate fronds radiating from the crown with realistic gravity droop
 const nFronds=distant?5:8;
 for(let f=0;f<nFronds;f++){
  const side=f%2===0?-1:1;
  const tier=F(f/2);
  const fLen=height*(distant?.38:.44+r()*.18)*(tier===0?.85:tier===1?1.05:.92);
  const lift=(tier===0?.55:tier===1?.24:tier===2?-.05:-.32)+r()*.12;
  const droop=.52+tier*.14;
  const segs=max(5,R(fLen));
  for(let s=0;s<=segs;s++){
   const q=s/segs;
   const fx=tx+side*q*fLen;
   const fy=ty-lift*q*fLen+droop*q*q*fLen;
   const cSpine=leaf[min(leaf.length-1,q<.4?2:3)];
   pt(fx,fy,cSpine);
   // Sunlit upper ridge of frond
   if(q>.12&&q<.88)pt(fx,fy-1,leaf[min(leaf.length-1,q>.45?leaf.length-1:leaf.length-2)]);
   // Hanging pinnate leaflets below frond spine
   if(q>.16&&q<.94){
    const drop=max(1,R((1-abs(q-.55)*1.4)*(distant?2.0:4.2)));
    for(let d=1;d<=drop;d++){
     if((s+d)%2===0||d===1){
      pt(fx+side*(d*.25),fy+d,leaf[d>drop*.55?0:1]);
     }
    }
   }
  }
 }
 // Sunlit crown heart
 pt(tx,ty-1,leaf[leaf.length-1]);
 pt(tx-1,ty,leaf[leaf.length-2]);
}

// Detailed Maldivian Overwater Stilt Bungalow in TRUE SIDE PROFILE (vertical stilts, wooden deck, pitched thatch roof!)
function paintBungalow({pt,box,oval,line,poly},cx,waterY,scale,lit,variant){
 const s=scale;
 const stiltH=R(11*s);
 const deckY=waterY-stiltH;
 const bw=R(24*s),bh=R(10*s);
 const roofH=R(10*s);
 const woodDark='#4c3120',woodMid='#7c5234',woodLit='#a8764b';
 const wallShd='#ccb697',wallMid='#ebd9bd',wallLit='#fff2db';
 const thatch=pal('593d24 755231 946b3e b58952 d4ab6c e7c688');

 // 1. Vertical wooden stilts standing cleanly into the water (dark wet base at waterline)
 const stiltXs=[-bw*.48,-bw*.22,bw*.04,bw*.30,bw*.52];
 for(const sx of stiltXs){
  const x=R(cx+sx);
  const sw=max(1,R(1.6*s));
  box(x,deckY,sw,stiltH+1,woodDark);
  if(sw>=2)box(x,deckY,1,stiltH-2,woodMid);
  // Wet waterline ring + tiny white foam glint at base of each post
  box(x-1,waterY-1,sw+2,1,'#2d4f59');
  pt(x,waterY,'#d4fbfa');
 }
 // Subtle cross-bracing under deck
 line(woodDark,cx-bw*.45,deckY+2*s,cx-bw*.20,deckY+stiltH*.65);
 line(woodDark,cx+bw*.28,deckY+2*s,cx+bw*.50,deckY+stiltH*.65);

 // 2. Elevated timber sun deck + railing + ladder dipping into the lagoon
 const deckL=cx-bw*.58,deckW=bw*1.26;
 box(deckL,deckY-max(1,R(1.6*s)),deckW,max(2,R(2.2*s)),woodMid);
 box(deckL,deckY-max(1,R(1.6*s)),deckW,1,woodLit);
 // Sun-deck railing on left side
 const railY=deckY-R(4.2*s);
 box(deckL,railY,bw*.28,1,woodLit);
 for(let rx=deckL;rx<=deckL+bw*.28;rx+=max(2,R(3*s)))box(rx,railY,1,R(3*s),woodMid);
 // Tiny turquoise sun umbrella or deck lounger on terrace
 if(variant%2===0){
  const ux=deckL+bw*.14;
  box(ux,deckY-R(7*s),1,R(6*s),woodDark);
  poly('#19a7b8',ux-R(4.5*s),deckY-R(6.2*s),ux,deckY-R(8.2*s),ux+R(4.5*s),deckY-R(6.2*s));
  line('#7bf0f5',ux-R(3.5*s),deckY-R(6.6*s),ux,deckY-R(8.1*s),ux+R(3*s),deckY-R(6.6*s));
 }
 // Little wooden swim ladder on right edge dipping into water
 const lx=deckL+deckW-R(2*s);
 box(lx,deckY,1,stiltH,woodDark);
 box(lx+R(2*s),deckY,1,stiltH,woodDark);
 for(let ly=deckY+R(2*s);ly<waterY;ly+=max(2,R(2.5*s)))box(lx,ly,R(2*s),1,woodLit);

 // 3. Side-elevation villa walls (sunlit front-left, shaded right gable)
 const wx=cx-bw*.36,wy=deckY-bh-1;
 box(wx,wy,bw*.82,bh,wallMid);
 box(wx,wy,bw*.52,bh,wallLit);
 box(wx+bw*.58,wy,bw*.24,bh,wallShd);
 // Under-eave shadow band
 box(wx,wy,bw*.82,max(1,R(1.4*s)),'#8a725a');
 // Wide sliding glass terrace doors / warm glowing interior lights at dusk & night!
 const winCol=lit?'#ffce5c':'#245973';
 const winHi=lit?'#fff5b8':'#68b8d1';
 const dw=max(3,R(bw*.30)),dh=max(3,R(bh*.64));
 box(wx+R(2.5*s),wy+R(2.2*s),dw,dh,woodDark);
 box(wx+R(3*s),wy+R(2.7*s),max(1,dw-1),max(1,dh-1),winCol);
 box(wx+R(3*s),wy+R(2.7*s),max(1,R(dw*.35)),max(1,R(dh*.45)),winHi);
 // Second small window
 const sw2=max(2,R(bw*.16)),sh2=max(2,R(bh*.48));
 box(wx+bw*.50,wy+R(2.8*s),sw2,sh2,woodDark);
 box(wx+bw*.50+1,wy+R(3.2*s),max(1,sw2-1),max(1,sh2-1),winCol);

 // 4. Iconic steeply pitched Maldivian palm-thatch roof with wide overhanging eaves!
 const rxL=wx-R(4.2*s),rxR=wx+bw*.82+R(4.2*s);
 const ridgeL=wx+bw*.14,ridgeR=wx+bw*.68;
 const roofTop=wy-roofH;
 poly(thatch[1],rxL,wy+1,ridgeL,roofTop,ridgeR,roofTop,rxR,wy+1);
 // Sunlit left slope & textured straw rows
 poly(thatch[3],rxL+1,wy,ridgeL,roofTop,cx+bw*.08,roofTop,cx+bw*.08,wy);
 for(let row=0;row<roofH;row+=max(1,R(1.8*s))){
  const u=row/max(1,roofH);
  const yRow=roofTop+row;
  const xStart=ridgeL-(ridgeL-rxL)*u;
  const xEnd=ridgeR+(rxR-ridgeR)*u;
  for(let x=R(xStart);x<R(xEnd);x+=2){
   const shadeIdx=x<cx+bw*.08?(hash(x*13+row*31)>.45?4:3):(hash(x*17+row*29)>.5?2:1);
   pt(x,yRow,thatch[shadeIdx]);
  }
 }
 // Crisp ridge cap & overhanging dark thatch eave shadow
 line(thatch[5],ridgeL,roofTop,ridgeR,roofTop);
 line(thatch[0],rxL,wy+1,rxR,wy+1);
}

// --- 3. Complete Side-Profile Island Sprites (Uninhabited Palm Island, Resort Island + Pier, Sandbank, Far Horizon Islets) ---
function resortSideIsland(variant,lit){
 const w=248,h=92,waterY=80;
 return sprite('resSide0422_'+variant+'_'+(lit?1:0),w,h,ctx=>{
  const {pt,pta,box,oval,line,poly}=ctx;
  const r=rng(2100+variant*731);
  const islandX=variant===0?64:182;
  const pierDir=variant===0?1:-1; // jetty extends smoothly over the lagoon!

  // 1. Long wooden stilt jetty extending horizontally into the turquoise lagoon
  const pierStart=islandX+pierDir*32;
  const pierEnd=islandX+pierDir*154;
  const pierY=waterY-7;
  const xMin=min(pierStart,pierEnd),xMax=max(pierStart,pierEnd);
  for(let px=xMin;px<=xMax;px+=8){
   box(px,pierY,1,8,'#4e3321');
   pt(px,waterY,'#d6fcfb');
  }
  box(xMin,pierY-1,xMax-xMin+1,2,'#966740');
  box(xMin,pierY-1,xMax-xMin+1,1,'#c79968');
  // Subtle handrail posts along walkway
  for(let px=xMin;px<=xMax;px+=12)box(px,pierY-3,1,2,'#b88858');

  // 2. 3 Overwater Stilt Bungalows spaced cleanly along the lagoon pier (true side elevation!)
  const bOffsets=[66,104,142];
  for(let i=0;i<bOffsets.length;i++){
   const bx=islandX+pierDir*bOffsets[i];
   paintBungalow(ctx,bx,waterY,.88+(i===1?.06:0),lit,variant+i);
   // Warm lantern dots along the jetty at dusk/night
   if(lit){
    const lx=bx-pierDir*19;
    box(lx,pierY-3,2,2,'#ffe48f');
    pta(lx,pierY-4,'#ffbd45',.55);
   }
  }

  // 3. Low flat white coral-sand island profile on the waterline (true side view!)
  const sandPal=pal('d4c8aa e8dec3 f5edd8 fffaf0');
  for(let dx=-48;dx<=48;dx++){
   const u=abs(dx)/48;
   if(u>=1)continue;
   const beachH=max(1,R((1-u*u)*5.5+sin(dx*.14+variant)*1.1));
   const x=islandX+dx;
   for(let dy=0;dy<beachH;dy++){
    const c=dy===0?sandPal[3]:dy<beachH*.55?sandPal[2]:sandPal[1];
    pt(x,waterY-beachH+dy,c);
   }
   // Delicate turquoise wet-sand edge & tiny white shore surf right on waterline
   pt(x,waterY,'#e9ffff');
   if(u>.78)pt(x,waterY+1,'#96f0ee');
  }

  // 4. Lush tropical coastal shrubs & pandanus mounds hugging the beach
  const bushPal=pal('143a24 1d532d 2c7034 45913c 6bb346 92cc54');
  for(let i=0;i<16;i++){
   const bx=islandX-34+i*4.6+(r()-.5)*3;
   const edge=1-abs(bx-islandX)/42;
   if(edge<=.08)continue;
   const rx=3+r()*4.5*edge,ry=2.5+r()*4.2*edge;
   const by=waterY-4-ry*.4;
   oval(bx,by,rx,ry,bushPal[0]);
   oval(bx-.8,by-1,rx*.82,ry*.78,bushPal[1+F(r()*2)]);
   oval(bx-1.2,by-1.8,rx*.55,ry*.45,bushPal[3+F(r()*2)]);
   if(r()>.45)pt(bx-1,by-ry*.7,bushPal[5]);
  }

  // 5. Iconic curved coconut palm grove rising dramatically into the sky!
  const palms=[
   [-32,26,-11],[-21,36,-7],[-10,42,-2],[2,38,4],[13,44,8],[24,33,12],[34,24,14]
  ];
  for(let p=0;p<palms.length;p++){
   const [ox,ph,lean]=palms[p];
   paintPalm(ctx,islandX+ox,waterY-5,ph+(r()-.5)*6,lean+(r()-.5)*4,5000+variant*91+p*37,false);
  }
 });
}

function uninhabitedSideIsland(variant){
 const w=156,h=84,waterY=74;
 return sprite('uninhSide0422_'+variant,w,h,ctx=>{
  const {pt,oval}=ctx;
  const r=rng(3400+variant*523);
  const cx=w*.5,halfW=50+(variant%2)*12;
  const sandPal=pal('d4c8aa e8dec3 f5edd8 fffaf0');
  // Razor-flat organic coral beach rising only 4-6px above the sea
  for(let dx=-halfW;dx<=halfW;dx++){
   const u=abs(dx)/halfW;
   if(u>=1)continue;
   const bh=max(1,R((1-u*u)*5.2+sin(dx*.11+variant*2)*1.0));
   for(let dy=0;dy<bh;dy++){
    pt(cx+dx,waterY-bh+dy,dy===0?sandPal[3]:dy<bh*.6?sandPal[2]:sandPal[1]);
   }
   pt(cx+dx,waterY,'#ebffff');
   if(hash(dx*19+variant*7)>.4)pt(cx+dx,waterY+1,'#a0f2f0');
  }
  // Dense wild tropical island foliage dome (natural Maldives jungle silhouette)
  const bush=pal('123823 1b512c 2a6d33 418d3a 65ad44 8dc953');
  const domeW=halfW*.76;
  for(let i=0;i<22;i++){
   const bx=cx-domeW+i*(domeW*2/21)+(r()-.5)*3;
   const edge=max(0,1-abs(bx-cx)/(domeW+4));
   const rx=4+r()*5.5*edge,ry=3.2+r()*6.5*edge;
   const by=waterY-3.5-ry*.45;
   oval(bx,by,rx,ry,bush[0]);
   oval(bx-.8,by-1.1,rx*.85,ry*.78,bush[1+F(r()*2)]);
   oval(bx-1.4,by-2,rx*.58,ry*.5,bush[3+F(r()*2)]);
   if(r()>.4)pt(bx-1.5,by-ry*.75,bush[5]);
  }
  // Graceful leaning coconut palms framing the uninhabited paradise island
  const count=5+(variant%3);
  for(let p=0;p<count;p++){
   const u=(p/(count-1))*2-1; // -1..1
   const px=cx+u*(domeW*.85)+(r()-.5)*5;
   const ph=24+(1-abs(u)*.38)*20+(r()-.5)*6;
   const lean=u*14+(r()-.5)*6;
   paintPalm(ctx,px,waterY-4,ph,lean,6200+variant*131+p*43,false);
  }
 });
}

function sandbankSideSprite(variant){
 const w=116,h=52,waterY=44;
 return sprite('sandSide0422_'+variant,w,h,ctx=>{
  const {pt,oval}=ctx;
  const cx=w*.5,halfW=38+(variant%2)*9;
  for(let dx=-halfW;dx<=halfW;dx++){
   const u=abs(dx)/halfW;
   if(u>=1)continue;
   const bh=max(1,R((1-u*u)*3.4+sin(dx*.15+variant)*.6));
   for(let dy=0;dy<bh;dy++){
    pt(cx+dx,waterY-bh+dy,dy===0?'#fffbf0':'#efe3c6');
   }
   pt(cx+dx,waterY,'#e8ffff');
  }
  // 1 or 2 iconic lonely palms + tiny green tuft on the pristine sandbank
  if(variant%2===0){
   oval(cx-4,waterY-4,5,2.5,'#266830');
   oval(cx-5,waterY-5,3.5,1.8,'#56a642');
   paintPalm(ctx,cx-3,waterY-3,26,-9,7300+variant*57,false);
   paintPalm(ctx,cx+5,waterY-3,19,10,7333+variant*57,false);
  }else{
   oval(cx+2,waterY-3,4,2,'#2a6e34');
   paintPalm(ctx,cx+2,waterY-2,22,8,7411+variant*57,false);
  }
 });
}

// Distant hazy horizon archipelago silhouettes (SCROLL SLOWLY with parallax — NEVER stuck to the plane!)
function farHorizonIsland(variant){
 const w=112,h=30,waterY=27;
 return sprite('farIsl0422_'+variant,w,h,ctx=>{
  const {pt,oval}=ctx;
  const r=rng(8100+variant*271);
  const cx=w*.5,hw=26+F(r()*22);
  // Atmospheric blue-teal misty island silhouette matching tropical horizon air
  for(let dx=-hw;dx<=hw;dx++){
   const u=abs(dx)/hw;
   if(u>=1)continue;
   const bh=max(1,R((1-u*u)*2.2));
   for(let dy=0;dy<bh;dy++)pt(cx+dx,waterY-bh+dy,'#96cbd6');
   pt(cx+dx,waterY,'#62a9c4');
  }
  const gw=hw*.75;
  for(let i=0;i<11;i++){
   const bx=cx-gw+i*(gw*2/10);
   const e=max(0,1-abs(bx-cx)/(gw+3));
   oval(bx,waterY-2.2-e*1.6,3+e*3,1.5+e*2.4,'#3b7a8a');
   oval(bx,waterY-2.8-e*1.8,2+e*2,1+e*1.4,'#5293a1');
  }
  const np=2+F(r()*3);
  for(let p=0;p<np;p++){
   const ox=(p/(max(1,np-1))*2-1)*gw*.7;
   paintPalm(ctx,cx+ox,waterY-2,10+r()*6,ox*.22,8500+variant*79+p*17,true);
  }
 });
}

// --- 4. Side-Profile Tropical Boats (Catamaran, Traditional Maldivian Dhoni, Speedboat, Seaplane) ---
function catamaranSprite(variant){
 const sailC=[['#ffffff','#d8eff7'],['#fff6e3','#f28b50'],['#ffffff','#35bfd1']][variant%3];
 return sprite('cat0422_'+variant,40,30,({pt,box,line,poly})=>{
  const wy=27;
  // Twin low catamaran hulls on waterline
  box(7,wy-2,24,2,'#f7fcff');box(9,wy-1,20,1,'#b5d4e2');
  box(11,wy-4,15,2,'#ffffff');box(15,wy-4,6,1,'#295a73');
  // Tall mast + billowing main sail + jib sail
  box(20,4,1,20,'#546b78');
  poly(sailC[0],20,5,9,22,20,22);
  poly(sailC[1],20,5,15,22,20,22);
  poly('#ffffff',21,8,31,22,21,22);
  line('#d9eff7',21,9,29,22);
  pt(20,3,'#ff6247');
 });
}

function dhoniSprite(){
 return sprite('dhoni0422',36,16,({pt,box,poly})=>{
  const wy=13;
  // Curved traditional Maldivian wooden Dhoni boat with upturned prow & canopy
  poly('#4a2f1d',4,wy-3,30,wy-3,27,wy,8,wy);
  poly('#8c5a37',5,wy-4,29,wy-4,28,wy-2,6,wy-2);
  box(6,wy-4,22,1,'#d4a26a');
  // Upturned curved bow stem
  pt(30,wy-5,'#8c5a37');pt(31,wy-6,'#d4a26a');pt(31,wy-7,'#fff3db');
  // Sunlit deck cabin canopy
  box(11,wy-8,12,4,'#fff7e6');
  box(10,wy-9,14,1,'#1e8ba6');
  box(13,wy-7,3,2,'#264c63');box(18,wy-7,3,2,'#264c63');
 });
}

function speedboatSprite(){
 return sprite('speed0422',28,12,({pt,box,poly})=>{
  const wy=9;
  poly('#ffffff',3,wy-3,24,wy-3,21,wy,5,wy);
  box(5,wy-2,17,1,'#16789c');
  poly('#215873',12,wy-6,18,wy-3,10,wy-3);
  box(10,wy-5,4,2,'#82dcf0');
  pt(4,wy-4,'#3c4e5c');
 });
}

function seaplaneSprite(){
 return sprite('sea0422',34,13,({pt,box,line,poly})=>{
  // Classic red-and-white Maldivian Twin Otter floatplane in clean side profile
  box(7,4,17,3,'#ffffff');
  box(8,6,15,1,'#d9383a');
  poly('#d9383a',7,4,4,0,8,0,10,4);
  box(13,2,9,1,'#ffffff');box(15,3,5,1,'#b8d0de');
  box(21,4,3,2,'#214b63');
  // Twin pontoons below fuselage
  line('#5e7382',13,7,12,10);line('#5e7382',19,7,20,10);
  box(9,10,16,2,'#e3f1f7');box(10,11,14,1,'#d9383a');
 });
}

// --- 5. Subtle Water-Refracted Foreground Silhouettes (ONLY visible at the very bottom steep look-down zone!) ---
// Designed to look genuinely 2–3 meters UNDER crystal-clear turquoise water (never raw flat stickers!)
function submergedManta(frame){
 return sprite('uwManta0422_'+frame,42,20,({pt,box,oval,poly})=>{
  const wSpread=frame===0?16:13;
  // Soft water-refracted deep teal-indigo body (matches crystal shallow lagoon!)
  poly('#0e6b7d',21,10-wSpread*.52,32,10,21,10+wSpread*.52,11,10);
  poly('#158394',21,10-wSpread*.38,29,10,21,10+wSpread*.38,14,10);
  // Iconic pale aqua shoulder chevrons of a reef manta ray
  poly('#3eb6bf',24,6,27,9,24,10,21,8);
  poly('#3eb6bf',24,14,27,11,24,10,21,12);
  // Twin cephalic head fins & slender trailing tail
  box(31,7,3,2,'#0e6b7d');box(31,11,3,2,'#0e6b7d');
  box(2,10,10,1,'#0e6b7d');
  // Faint sunlit caustic shimmer line across its back
  pt(23,9,'#6edbe0');pt(24,10,'#6edbe0');pt(22,11,'#6edbe0');
 });
}

function submergedTurtle(frame){
 return sprite('uwTurt0422_'+frame,26,16,({pt,box,oval,poly})=>{
  const fOff=frame===0?0:2;
  // Front sweeping flippers
  poly('#11737c',14,5,19,1+fOff,21,3+fOff,16,7);
  poly('#11737c',14,11,19,15-fOff,21,13-fOff,16,9);
  // Hind flippers & head
  box(5,5,4,2,'#11737c');box(5,9,4,2,'#11737c');
  oval(21,8,3,2,'#17878f');
  // Water-refracted oval carapace with subtle scute texture
  oval(12,8,6.5,4.2,'#0e616e');
  oval(12.5,8,5,3,'#1a878c');
  box(10,7,2,2,'#2ba3a3');box(13,7,2,2,'#2ba3a3');
  pt(12,8,'#56cfd1');
 });
}

function submergedCoral(variant){
 return sprite('uwCor0422_'+variant,46,24,({pt,oval,box})=>{
  const r=rng(9200+variant*313);
  // Soft water-tinted reef patch: warm coral & seagrass muted through 2m of turquoise water!
  const reefDark='#147582',reefMid='#1e949c';
  const warmHint=variant%3===0?'#59a99d':variant%3===1?'#7da89c':'#489ca8';
  const warmTop=variant%3===0?'#7ec9b8':variant%3===1?'#a4c9b2':'#6cc0c7';
  oval(23,14,18,7,reefDark);
  for(let i=0;i<14;i++){
   const x=9+r()*28,y=8+r()*11,rx=2.5+r()*4.5,ry=1.6+r()*3;
   oval(x,y,rx,ry,i%3===0?warmHint:reefMid);
   if(r()>.45)oval(x-.5,y-.8,rx*.55,ry*.5,warmTop);
  }
  // Gentle submerged seagrass blades along one edge
  for(let b=0;b<7;b++){
   const bx=6+b*5+r()*3;
   for(let j=0;j<5;j++)pt(bx+sin(j*.6+variant)*1.2,17-j,'#146e68');
  }
 });
}

// --- 6. Shimmering Vertical Water Reflection Helper (grounds side-profile islands & boats in the sea!) ---
function drawReflection(img,x,waterY,sw,sh,alpha,anchorY){
 const srcH=max(1,anchorY??img.height);
 const reflH=max(3,R(sh*(srcH/img.height)*.36));
 const strips=max(3,min(18,R(reflH/2)));
 const shPerStrip=reflH/strips;
 const srcStripH=srcH/strips;
 g.save();
 for(let i=0;i<strips;i++){
  const u=i/strips; // 0 right at waterline, 1 deeper in reflection
  const sy=R(waterY+i*shPerStrip);
  if(sy>=H)break;
  const ripple=sin(t*2.4+i*1.15+x*.04)*(.8+u*3.0);
  // Inverted horizontal slice starting pixel-exact at the sprite's waterline (anchorY)!
  const srcY=max(0,srcH-(i+1)*srcStripH);
  g.globalAlpha=alpha*(1-u*.82);
  g.drawImage(
   img,
   0,srcY,img.width,max(1,srcStripH),
   R(x+ripple),sy,max(1,R(sw)),max(1,C(shPerStrip))
  );
 }
 g.restore();
}

// --- 7. Continuous Seamless Ocean Plane (ZERO horizontal seam, ZERO per-frame shimmer!) ---
function drawSeamlessOcean(hyI,sc,s){
 if(hyI>=H)return;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0,cover=s.cover||0;
 const oceanH=H-hyI;

 // Continuous smooth depth gradient: deep sapphire horizon -> vibrant mid-lagoon -> luminous shallow foreground!
 const grad=g.createLinearGradient(0,hyI,0,H);
 function oc(dayHex,duskHex,nightHex){
  let c=mixC(dayHex,duskHex,sat(dusk*1.15));
  c=mixC(c,nightHex,sat(night*1.12));
  if(cover>0)c=mixC(c,'3a647a',cover*.42);
  return rgbStr(c);
 }
 grad.addColorStop(0.00,oc('115c99','4b5485','091e3a')); // deep Indian Ocean horizon
 grad.addColorStop(0.14,oc('1273ad','636c96','0c2847')); // outer reef cobalt
 grad.addColorStop(0.32,oc('1794bc','4f849e','0f3557')); // turquoise channel
 grad.addColorStop(0.56,oc('21b3c7','499ea8','134363')); // bright Maldives lagoon
 grad.addColorStop(0.78,oc('34cad1','55aeb0','18506e')); // translucent shallows
 grad.addColorStop(1.00,oc('58ded9','6bbdb8','1d5d78')); // crystal-clear bottom foreground
 g.fillStyle=grad;
 g.fillRect(0,hyI,W,oceanH);

 // Crisp atmospheric horizon shimmer line separating sky & sea
 g.globalAlpha=.35*(1-night*.7);
 fbox(0,hyI,W,1,dusk>.3?'#ffd8a8':'#c8f4ff');
 g.globalAlpha=1;

 // Natural, non-grid continuous perspective wave facets (spacing, width & speed grow smoothly with depth u — ZERO seam, ZERO grid columns!)
 const cam=t*32;
 const nRows=24;
 const waveLit=dusk>.32?'#ffdfb0':night>.55?'#3d7696':'#b8f8fc';
 const waveShd=dusk>.32?'#2c5a7a':night>.55?'#091c33':'#127ca3';
 for(let r=0;r<nRows;r++){
  const u=pow(r/(nRows-1),1.62);
  const baseY=hyI+3+u*(oceanH-5);
  if(baseY>=H)break;
  const speed=(.26+u*5.4)*sc;
  const cellSpan=max(32,R((38+u*118)*(.65+.35*sc)));
  const scroll=cam*speed;
  const i0=F((scroll-40)/cellSpan)-1,i1=F((scroll+W+40)/cellSpan)+1;
  for(let wi=i0;wi<=i1;wi++){
   const seed=wi*131+r*977+17;
   if(hash(seed)<.28)continue; // organic open glassy patches!
   const wx=(wi+hash(seed+3)*.82)*cellSpan-scroll;
   const wy=baseY+(hash(seed+7)-.5)*2.4;
   const segW=max(4,R((5+u*28)*(.55+hash(seed+11)*.9)*(.65+.35*sc)));
   const hPix=u>.68?2:1;
   g.globalAlpha=(.11+.08*u)*(1-night*.45);
   fbox(wx,wy,segW,hPix,waveShd);
   g.globalAlpha=(.16+.12*(1-u*.35))*(1-cover*.5)*(1-night*.55);
   fbox(wx+2,wy-1,max(3,R(segW*(.42+hash(seed+19)*.35))),1,waveLit);
  }
 }

 // Peaceful sunlit sky-path reflection gliding softly from the horizon
 const sunVis=(1-cover*.8)*(1-night*.88);
 if(sunVis>.08){
  const gx=W*.58;
  const gCol=dusk>.25?'#ffd494':'#e6fbff';
  for(let i=0;i<16;i++){
   const u=pow(i/15,1.45);
   const ry=hyI+3+u*oceanH*.58;
   const len=max(5,R(7+u*34+sin(t*1.1+i*1.3)*3));
   const rx=gx+sin(t*.65+i*1.7)*(8+u*32)-len*.5;
   g.globalAlpha=sunVis*(.36-.22*u);
   fbox(rx,ry,len,u>.5?2:1,gCol);
  }
 }
 g.globalAlpha=1;
}

// --- 8. Shallow Crystal-Clear Foreground Floor (ONLY at the very bottom, seamlessly blended!) ---
function drawBottomShallows(hyI,sc,s,cam){
 const uwFade=1-sm(55,240,z);
 if(uwFade<=.015)return;
 const oceanH=H-hyI;
 // Shallow visibility starts ONLY in the bottom ~28% of the ocean and fades in smoothly from alpha=0!
 const zoneTop=hyI+oceanH*.68;
 const zoneH=H-zoneTop;
 if(zoneH<10)return;
 const night=s.night||0,cover=s.cover||0;

 // 8a. Soft organic sunlit coral-sand caustics rippling gently across the bottom foreground (non-grid!)
 if((1-cover*.7)*(1-night*.85)>.12){
  for(let row=0;row<5;row++){
   const v=row/4; // 0 at top of shallow zone -> 1 at bottom edge
   const cy=zoneTop+v*zoneH*.92;
   const rowAlpha=uwFade*sm(.05,.55,v)*.18*(1-night*.85);
   if(rowAlpha<.01)continue;
   const spd=(3.8+v*3.4)*sc;
   const cell=140+row*22;
   const scrl=cam*spd;
   const i0=F((scrl-60)/cell)-1,i1=F((scrl+W+60)/cell)+1;
   g.globalAlpha=rowAlpha;
   for(let wi=i0;wi<=i1;wi++){
    const sd=wi*73+row*521;
    if(hash(sd)<.32)continue;
    const cx=(wi+hash(sd+5)*.8)*cell-scrl+sin(t*.85+wi+row)*6;
    const cw=(22+v*28)*(.65+hash(sd+11)*.7);
    foval(cx,cy+(hash(sd+17)-.5)*5,cw,1.4+v*1.4,'#c2fffb');
   }
  }
  g.globalAlpha=1;
 }

 // 8b. Water-refracted coral reef & seagrass patches hugging ONLY the bottom edge
 const reefScale=(.72+.36*sc);
 const reefStep=195,reefScroll=cam*5.2;
 const rSpan=(W*.5+90)/max(.4,sc);
 const ri0=F((reefScroll-rSpan)/reefStep)-1,ri1=F((reefScroll+rSpan)/reefStep)+1;
 for(let wi=ri0;wi<=ri1;wi++){
  if(hash(wi*31+7)<.36)continue;
  const rx=W*.5+((wi+hash(wi*17+3)*.65)*reefStep-reefScroll)*max(.4,sc);
  if(rx<-70||rx>W+70)continue;
  const v=.38+hash(wi*23+11)*.58; // stays cleanly in the lower part of the shallow zone
  const ry=zoneTop+v*zoneH;
  const sp=submergedCoral(abs(wi)%3);
  const sw=sp.width*reefScale,sh=sp.height*reefScale;
  g.globalAlpha=uwFade*sm(.15,.72,v)*.62*(1-night*.5);
  draw(sp,rx-sw*.5,ry-sh*.5,sw,sh);
 }

 // 8c. Graceful submerged Manta Rays & Sea Turtles gliding ONLY through the crystal-clear bottom strip!
 const swimSpan=W+380;
 // 2 gliding manta rays
 for(let i=0;i<2;i++){
  const mx=mod(i*390+110+t*(22+i*4)-cam*5.4*sc,swimSpan)-90;
  const v=.42+i*.34+sin(t*.85+i*2.1)*.06;
  const my=zoneTop+v*zoneH;
  if(mx>-60&&mx<W+60&&my>zoneTop+4&&my<H+4){
   const ms=submergedManta(F(t*1.6+i)%2);
   const k=(.88+i*.18)*sc;
   // Soft deeper-cyan seabed shadow offset slightly down-left
   g.globalAlpha=uwFade*sm(.15,.65,v)*.24*(1-night*.6);
   foval(mx+ms.width*k*.46,my+ms.height*k*.72,11*k,3*k,'#094d5e');
   g.globalAlpha=uwFade*sm(.15,.65,v)*.68*(1-night*.5);
   draw(ms,mx,my,ms.width*k,ms.height*k);
  }
 }
 // 2 swimming sea turtles
 for(let i=0;i<2;i++){
  const tx=mod(i*410+260+t*(15+i*3)-cam*4.8*sc,swimSpan)-70;
  const v=.35+i*.38+sin(t*1.1+i*2.8)*.05;
  const ty=zoneTop+v*zoneH;
  if(tx>-40&&tx<W+40&&ty>zoneTop+4&&ty<H+4){
   const ts=submergedTurtle(F(t*2.0+i)%2);
   const k=(.86+i*.16)*sc;
   g.globalAlpha=uwFade*sm(.15,.65,v)*.22*(1-night*.6);
   foval(tx+ts.width*k*.48,ty+ts.height*k*.78,6*k,2*k,'#094d5e');
   g.globalAlpha=uwFade*sm(.15,.65,v)*.70*(1-night*.5);
   draw(ts,tx,ty,ts.width*k,ts.height*k);
  }
 }

 // Thin glassy surface shimmer streaks passing OVER the shallow zone so it stays convincingly submerged
 g.globalAlpha=uwFade*.22*(1-night*.7);
 for(let k=0;k<5;k++){
  const ry=zoneTop+6+k*(zoneH*.18);
  const rx=mod(k*173-cam*(4.4+k*.55)*sc,W+120)-60;
  fbox(rx,ry,28+k*7,1,'#e2ffff');
 }
 g.globalAlpha=1;
}

// --- 9. Aerial Coral Atoll Rings (only emerge high up during climb 140m+) ---
function drawAerialAtolls(hyI,sc,cam,night){
 const alpha=sm(140,460,z);
 if(alpha<=.02)return;
 const step=220,camFar=cam*.42,aScale=max(.36,sc);
 const span=(W*.5+120)/aScale;
 const i0=F((camFar-span)/step)-1,i1=F((camFar+span)/step)+1;
 for(let wi=i0;wi<=i1;wi++){
  const ax=W*.5+((wi+hash(wi*31+7)*.55)*step-camFar)*aScale;
  const ay=hyI+(24+hash(wi*17+3)*68)*sc+sm(150,950,z)*hash(wi*41)*42;
  if(ay>H+20)continue;
  const rx=R((24+hash(wi*13+9)*26)*(.62+.38*sc));
  const ry=max(3,R(rx*(.20+sm(160,1150,z)*.18)));
  g.globalAlpha=alpha*(.76-night*.35);
  foval(ax,ay,rx+5,ry+2,'#1e9ec2');
  foval(ax,ay,rx,ry,'#52e0dc');
  foval(ax,ay,max(2,R(rx*.68)),max(1,R(ry*.62)),'#187ca8');
  foval(ax-rx*.3,ay-ry*.15,max(2,R(rx*.24)),max(1,R(ry*.26)),'#f5edd6');
  foval(ax-rx*.3,ay-ry*.18,max(1,R(rx*.15)),max(1,R(ry*.15)),'#2e7a36');
 }
 g.globalAlpha=1;
}

// --- 10. Real Projected Glider Shadow on the Water Surface ---
function drawSunShadow(hyI,s){
 if(z>=68||(s.night||0)>.85)return;
 const env=window.V16env?.state?.();
 const sun=env?max(-1,min(1,2*(env.minute-env.rise)/max(1,env.set-env.rise)-1)):0;
 const a=attitude||{x:.48,y:.53,roll:0,pitch:0,yaw:0,zoom:1.55};
 const px=W*a.x,py=H*(a.y??.53);
 const shadowY=min(H-16,max(hyI+32,py+20+z*1.05));
 const shAlpha=.42*(1-sm(4,68,z))*(1-(s.cover||0)*.75)*(1-(s.night||0));
 if(shAlpha<=.02)return;
 if(typeof window.paint195==='function'){
  const len=min(2.45,a.zoom*min(W*.0032,2.052))*(1-.32*sm(0,68,z));
  const sx=-.26-sun*.82,depth=.174;
  shadeCtx.clearRect(0,0,350,154);
  shadeCtx.fillStyle='#093c52';
  const project=(xx,yy,h)=>[175+len*(yy+sx*h-xx*(a.yaw+.07)),77+len*depth*(xx-.52*h)];
  const face=pts=>{
   shadeCtx.beginPath();
   for(const [x,y] of pts)shadeCtx.lineTo(R(x),R(y));
   shadeCtx.closePath();shadeCtx.fill();
  };
  window.paint195(0,0,t,a.pitch,a.roll,a.yaw,.14,0,false,1,false,{project,face});
  g.globalAlpha=shAlpha;
  draw(shadeBuf,px-175+sx*(24+z*2.0),shadowY-77,350,154);
  g.globalAlpha=1;
 }else{
  g.globalAlpha=shAlpha;
  foval(px,shadowY,32*(a.zoom||1),3,'#093c52');
  g.globalAlpha=1;
 }
}

// --- 11. BOLD, UNMISTAKABLE DOWNWASH WATER TROUGH, FOAMING V-WAKE & BILLOWING GISCHT SPRAY! ---
function drawPlaneWakeAndGischt(hyI,s){
 const wake=1-sm(4,82,z);
 if(wake<=.015)return;
 const a=attitude||{x:.48,y:.53,zoom:1.55};
 const px=W*a.x,py=H*(a.y??.53);
 // Exact water impact line right underneath the low-skimming glider in the open foreground lagoon!
 const waterY=min(H-18,max(hyI+54,py+22+z*.85));
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const troughCol=night>.55?'#061c30':dusk>.35?'#21546e':'#0a6482';
 const foamPure=night>.55?'#a6e3f2':dusk>.35?'#fff3de':'#ffffff';
 const foamMid=night>.55?'#64b5cc':dusk>.35?'#ffd8b0':'#cdfbfa';
 const foamEdge=night>.55?'#36829e':'#78ecec';

 // A. Smooth recessed dark-teal water trough + long twin white foaming V-wake sweeping behind the glider!
 const trailLen=R((245+wind*3.2)*wake);
 for(let k=0;k<trailLen;k+=2){
  const u=k/max(1,trailLen);
  const wx=px+4-k;
  if(wx<-6)break;
  const spread=3.5+pow(u,1.28)*30*wake;
  const fade=(1-u)*(1-u*.22)*wake;
  // Darkened recessed wake trough in center for strong visual contrast under the bright foam
  if(u<.75){
   g.globalAlpha=fade*.28;
   fbox(wx,waterY-spread*.28,3,max(2,R(spread*.60)),troughCol);
  }
  // Crisp twin V-wake foaming arms (smooth 2px horizontal stepping so zero jagged stairs!)
  const armH=max(1,R((3.2-u*2.1)*wake));
  g.globalAlpha=fade*.94;
  fbox(wx,waterY-spread*.42,3,armH,u<.45?foamPure:foamMid);
  fbox(wx,waterY+spread*.48,3,armH+1,u<.50?foamPure:foamMid);
  // Delicate frothy turquoise-white fringe along the wake crest
  g.globalAlpha=fade*.54;
  fbox(wx,waterY-spread*.52-1,3,1,foamEdge);
  fbox(wx,waterY+spread*.58+armH,3,1,foamEdge);
  // Churning white foam streaks swirling inside the wake channel
  if(u<.65&&(k%4===0)){
   const waveOff=sin(k*.15-t*12)*spread*.25;
   g.globalAlpha=fade*.74;
   fbox(wx,waterY+waveOff,4,max(1,R(1.8*(1-u))),u<.35?foamPure:foamMid);
  }
 }

 // B. Energetic downwash impact crown directly below belly/wings (whitecap chop!)
 for(let r=0;r<3;r++){
  const ph=mod(t*2.5+r/3,1);
  const rx=12+ph*32,ry=2+ph*5.5;
  g.globalAlpha=(1-ph)*wake*.88;
  for(let angI=0;angI<22;angI++){
   const ang=angI/22*PI*2;
   const sx=px-2-ph*22+cos(ang)*rx;
   const sy=waterY+sin(ang)*ry;
   fbox(sx,sy,ph<.32?3:2,1,ph<.45?foamPure:foamMid);
  }
 }

 // C. Frothy billowing pixel-art GISCHT spray plumes curling upward & backward off the wake!
 const plumes=R(135*wake);
 for(let i=0;i<plumes;i++){
  const speed=1.45+hash(i*17+3)*.95;
  const age=mod(t*speed+hash(i*37+11),1);
  // Dense rooster-tail curve trailing closely behind the downwash zone
  const spreadX=age*(118+hash(i*19)*88);
  const dx=px+4-spreadX;
  if(dx<-12||dx>W+8)continue;
  const peakH=(9+hash(i*23+5)*21)*wake*(.55+.45*sm(0,.35,1-age));
  const arcY=sin(pow(age,.68)*PI)*peakH;
  const depthSpread=(hash(i*41+7)-.5)*(5+age*22);
  const dy=waterY+depthSpread-arcY;
  const alpha=wake*sm(0,.08,age)*(1-sm(.54,1,age));
  if(alpha<=.04)continue;

  // Organic frothy pixel-art spray clusters (fine feathered streaks & tiny mist flecks — never blocky squares!)
  const kind=i%5;
  if(kind===0&&age<.55){
   // Frothy white foam curl (3-4px wide, tapered 1px top + 2px core)
   g.globalAlpha=alpha*.96;
   fbox(dx,dy,3,1,foamPure);
   fbox(dx-1,dy+1,4,1,foamMid);
   g.globalAlpha=alpha*.65;
   fbox(dx+2,dy-1,1,1,foamPure);
  }else if(kind<=2){
   // Crisp 2x1 sunlit spray streak
   g.globalAlpha=alpha*.92;
   fbox(dx,dy,2,1,age<.45?foamPure:foamMid);
  }else{
   // Fine airborne sparkling mist droplet
   g.globalAlpha=alpha*.80;
   fbox(dx,dy,1,1,foamPure);
  }
 }
 g.globalAlpha=1;
}

// --- 12. Main Maldives Scene Renderer ---
function scene(out,w,h,alt,time,s={},weather={}){
 if(alt>=2450)return;
 W=min(1000,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
 t=time;z=max(0,alt);wind=Number(weather.wind)||8;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const lit=dusk>.28||night>.24;

 // Horizon at 154px on low flight so the glider skims well below the horizon over the sea!
 const hyI=R(154+z*.088+12*sm(0,380,z));
 const sc=1/(1+z*.0025);
 const cam=t*32;

 // 1. ONE continuous seamless ocean plane (horizon -> mid-lagoon -> shallow foreground, ZERO seam!)
 drawSeamlessOcean(hyI,sc,s);

 // 2. Far Horizon Atoll Islands (TRUE slow parallax cam*0.16 — drifts peacefully past, NEVER stuck to plane!)
 if(hyI<H+20){
  const fStep=240,camFar=cam*.16,fScale=max(.42,sc*.86);
  const fSpan=(W*.5+120)/fScale;
  const fi0=F((camFar-fSpan)/fStep)-1,fi1=F((camFar+fSpan)/fStep)+1;
  for(let wi=fi0;wi<=fi1;wi++){
   if(hash(wi*53+19)<.34)continue; // wide open Indian Ocean breathing space!
   const fx=W*.5+((wi+hash(wi*29+7)*.5)*fStep-camFar)*fScale;
   if(fx<-110||fx>W+110)continue;
   const sp=farHorizonIsland(abs(wi)%4);
   const sw=sp.width*fScale,sh=sp.height*fScale;
   const wy=hyI+2;
   drawReflection(sp,fx-sw*.5,wy,sw,sh,.26,27);
   draw(sp,fx-sw*.5,wy-sh*(27/30),sw,sh);
  }
 }

 // 3. Distant Aerial Coral Atoll Rings (fade in cleanly when climbing above 140m)
 drawAerialAtolls(hyI,sc,cam,night);

 // 4. Distant Red-and-White Maldivian Seaplane cruising serenely over the far horizon lagoon
 if(z<1150){
  const spSpan=W+520;
  const sx=mod(t*34+160-cam*.18,spSpan)-140;
  const sy=hyI-10*sc+sin(t*.8)*2.5;
  if(sx>-50&&sx<W+50&&sy>6&&sy<H-20){
   const sp=seaplaneSprite(),k=.62*sc;
   draw(sp,sx,sy,sp.width*k,sp.height*k);
  }
 }

 // 5. Mid-Far Side-Profile Islands (uninhabited palm islets & pristine sandbanks, parallax cam*0.46)
 const midFarY=hyI+14*sc;
 if(midFarY<H+40&&sc>.20){
  const step=340,camMF=cam*.46,sMF=max(.36,sc*.58);
  const span=(W*.5+160)/sMF;
  const i0=F((camMF-span)/step)-1,i1=F((camMF+span)/step)+1;
  for(let wi=i0;wi<=i1;wi++){
   if(hash(wi*47+13)<.28)continue;
   const x=W*.5+((wi+.2+hash(wi*31+5)*.5)*step-camMF)*sMF;
   if(x<-160||x>W+160)continue;
   const wy=midFarY+(hash(wi*19+11)-.5)*8*sc;
   const isSand=hash(wi*23+7)>.62;
   const sp=isSand?sandbankSideSprite(abs(wi)%3):uninhabitedSideIsland(abs(wi)%3);
   const sw=sp.width*sMF,sh=sp.height*sMF;
   const anchorY=isSand?44:74;
   drawReflection(sp,x-sw*.5,wy,sw,sh,.34,anchorY);
   draw(sp,x-sw*.5,wy-sh*(anchorY/sp.height),sw,sh);
  }
 }

 // 6. Hero Mid-Lagoon Side-Profile Islands (cleanly behind the low-flying plane for clear depth separation!)
 const midNearY=hyI+34*sc;
 if(midNearY<H+64&&sc>.18){
  const step=470,camMN=cam*1.02,sMN=max(.38,sc*.86);
  const span=(W*.5+240)/sMN;
  const i0=F((camMN-span)/step)-1,i1=F((camMN+span)/step)+1;
  for(let wi=i0;wi<=i1;wi++){
   const x=W*.5+((wi+.18+hash(wi*41+9)*.48)*step-camMN)*sMN;
   if(x<-240||x>W+240)continue;
   const wy=midNearY+(hash(wi*29+3)-.5)*14*sc;
   const pick=hash(wi*17+5);
   let sp,anchorY;
   if(pick<.48){
    sp=resortSideIsland(abs(wi)%2,lit);anchorY=80;
   }else if(pick<.82){
    sp=uninhabitedSideIsland(abs(wi)%3);anchorY=74;
   }else{
    sp=sandbankSideSprite(abs(wi)%3);anchorY=44;
   }
   const sw=sp.width*sMN,sh=sp.height*sMN;
   // Shimmering vertical water reflection right underneath the island, palms & stilt bungalows!
   drawReflection(sp,x-sw*.5,wy,sw,sh,.40,anchorY);
   draw(sp,x-sw*.5,wy-sh*(anchorY/sp.height),sw,sh);
   // Subtle gentle bioluminescence along the beach shoreline at night
   if(night>.32){
    g.globalAlpha=night*.62;
    for(let b=0;b<6;b++){
     if(sin(t*1.9+wi+b*1.6)>-.25)fbox(x-sw*.26+b*sw*.1,wy+1,3,1,b%2?'#54eaff':'#a6fbff');
    }
    g.globalAlpha=1;
   }
  }
 }

 // 7. Shallow Crystal-Clear Foreground Floor (ONLY at the very bottom — smooth fade, zero seam!)
 drawBottomShallows(hyI,sc,s,cam);

 // 8. Side-Profile Surface Boats (Catamarans, Dhonis & Speedboats with reflections & wakes)
 const boatStep=340,camBoat=cam*1.85,bScale=max(.38,sc);
 const bSpan=(W*.5+140)/bScale;
 const bi0=F((camBoat-bSpan)/boatStep)-1,bi1=F((camBoat+bSpan)/boatStep)+1;
 for(let wi=bi0;wi<=bi1;wi++){
  const rKind=hash(wi*37+13);
  if(rKind<.35)continue;
  const speedBoost=rKind>.78?t*28:t*8;
  const bx=R(W*.5+((wi+.5*hash(wi*23+5))*boatStep+speedBoost-camBoat)*bScale);
  if(bx<-80||bx>W+80)continue;
  const by=hyI+(64+hash(wi*17+9)*28)*sc+sin(t*1.8+wi)*.6;
  if(by>=H+10)continue;
  const k=(.76+hash(wi*41)*.20)*sc;
  if(rKind<.64){
   const sp=catamaranSprite(abs(wi)%3);
   const bw=sp.width*k,bh=sp.height*k;
   g.globalAlpha=.56;
   for(let wIdx=0;wIdx<14;wIdx++){
    fbox(bx-bw*.35-wIdx*2.2,by-wIdx*.12,2,1,'#d4fbfa');
    fbox(bx-bw*.35-wIdx*2.2,by+1+wIdx*.22,2,1,'#ffffff');
   }
   g.globalAlpha=1;
   drawReflection(sp,bx-bw*.5,by,bw,bh,.30,27);
   draw(sp,bx-bw*.5,by-bh*(27/30),bw,bh);
  }else if(rKind<.80){
   const sp=dhoniSprite();
   const bw=sp.width*k,bh=sp.height*k;
   g.globalAlpha=.48;fbox(bx-bw*.88,by,bw*.55,1,'#d0faf9');g.globalAlpha=1;
   drawReflection(sp,bx-bw*.5,by,bw,bh,.30,13);
   draw(sp,bx-bw*.5,by-bh*(13/16),bw,bh);
  }else{
   const sp=speedboatSprite();
   const bw=sp.width*k,bh=sp.height*k;
   for(let wIdx=0;wIdx<26;wIdx++){
    const u=wIdx/25;
    g.globalAlpha=(1-u)*.78;
    fbox(bx-bw*.45-wIdx*2.5,by-u*3.6,3,1,'#ffffff');
    fbox(bx-bw*.45-wIdx*2.5,by+1+u*4.4,3,1,'#d4fbfa');
   }
   g.globalAlpha=1;
   drawReflection(sp,bx-bw*.5,by,bw,bh,.28,9);
   draw(sp,bx-bw*.5,by-bh*(9/12),bw,bh);
  }
 }

 // 9. Real Projected Glider Shadow + BOLD Downwash Water Trough, Foaming V-Wake & Billowing Gischt!
 drawSunShadow(hyI,s);
 drawPlaneWakeAndGischt(hyI,s);

 // 10. Graceful Tropical Terns gliding above the lagoon
 if(z<720){
  const birdCol=night>.5?'#8fb4cc':'#f6fbff';
  for(let b=0;b<4;b++){
   const bx=mod(b*245+t*(22+b*3)-cam*.32,W+140)-70;
   const by=hyI+(12+b*13)*sc+sin(t*2.4+b*1.7)*3.5;
   if(by<hyI-24||by>H-24)continue;
   const wing=sin(t*6.5+b*2.3)>0?-1:1;
   fbox(bx,by,2,1,birdCol);
   fbox(bx-2,by+wing,2,1,birdCol);
   fbox(bx+2,by+wing,2,1,birdCol);
  }
 }

 // 11. Atmospheric Day / Sunset / Night / Altitude Grading
 const rise=sm(0,1750,z);
 g.save();g.globalCompositeOperation='source-atop';
 const tint=(color,a)=>{if(a>.005){g.globalAlpha=min(1,a);fbox(0,0,W,H,color);}};
 tint('#c9eff7',.24*rise);
 tint('#4c6078',.36*(s.cover||0));
 tint('#f87a38',.26*dusk);
 tint('#071430',.72*night);
 g.restore();

 out.save();out.imageSmoothingEnabled=false;
 out.globalAlpha=1-sm(1550,2350,z);
 out.drawImage(buf,0,0,w,h);
 out.restore();
}

const close=a=>1-sm(12,790,a);
function update(on,isPlaying,dt,still){
 if(on&&(!activeFlag||(isPlaying&&!playing)))clock=0;
 else if(on&&!still)clock+=min(.05,max(0,dt));
 activeFlag=!!on;playing=!!isPlaying;
}
function framing(f,isPlaying,dt){
 const base=window.Kilimanjaro?.framing?window.Kilimanjaro.framing(f,isPlaying,dt):{zoom:1.25,centre:.32};
 // Low skim just meters above the sea (well below hyI=154px on intro & gameplay, clear of HUD!)
 const offset=isPlaying?.175:.235;
 return {zoom:base.zoom,centre:min(.58,base.centre+offset)};
}
function show(out,time,w,h,s,alt,auto,windSpeed){
 const q=mod(time,32),up=auto?sm(7,25,q):0;
 if(auto)alt=1900*(up-sm(28,32,q));
 const f=close(alt),pulse=sin(PI*up);
 const py=.25+.31*f-.05*pulse;
 attitude={x:.48,y:py,roll:.034*sin(time*2),pitch:.016*sin(time)+.08*pulse,yaw:.014*cos(time),zoom:1+.66*f};
 sky(out,w,h,s,alt);
 scene(out,w,h,alt,time,s,{wind:windSpeed});
 window.Kilimanjaro?.plane(out,w*.48,h*py,time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.66*f);
}

return {
 version:'0.4.22',
 revision:'0.4.22',
 pose:a=>attitude=a,
 sky,
 scene,
 show,
 close,
 update,
 framing,
 get time(){return clock},
 plane:(...a)=>window.Kilimanjaro?.plane(...a)
};
})();
