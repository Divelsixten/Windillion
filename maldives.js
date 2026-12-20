/* Windillion 0.4.23 · Malediven (Maldives) Pure Side-View Low-Flight Pixel Art Biome.
 * - 100% Vanilla sky/clouds compatibility (clean low-altitude sky tint fading out cleanly on climb)
 * - ZERO underwater stickers, ZERO 3-pixel birds, ZERO midground/foreground seam
 * - True horizontal low-altitude water perspective: fast-rushing foreground wave crests below the
 *   glider, mirror aircraft reflection + crisp projected shadow directly underneath, and distant
 *   side-profile islands (palms, sandbanks, overwater stilt bungalows + vertical reflections) kept
 *   cleanly back near the horizon so the plane unmistakably flies in open foreground airspace!
 * - Tight, aerodynamic flying-pixel Gischt spray & long white horizontal foaming V-wake strictly on
 *   the foreground water surface (never reaching up into the islands)
 * - Crisp pixelated water spray droplets misting the screen edges during ultra-low skimming (0–40m)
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

// --- 1:1 Aliased Pixel-Art Raster Engine ---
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
  b[idx]=0xff000000|R((dst&255)*u+(src&255)*a)|(R(((dst>>8)&255)*u+((src>>8)&255)*a)<<8)|(R(((dst>>16)&255)*u+((src>>16)&255)*a)<<16);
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

// --- 1. Vanilla-Compatible Tropical Sky Tint (exact GrandCanyon.sky pattern: ZERO static custom clouds!) ---
// Leaves vanilla v18611Sky, sun, stars, moon, and moving v16Clouds 100% intact across all altitudes!
function sky(out,w,h,s,alt=0){
 if(alt>=2800)return;
 const dusk=max(s?.dusk||0,s?.dawn||0),night=s?.night||0,cover=s?.cover||0;
 const alpha=(1-sm(1450,2800,alt))*(1-night)*(1-dusk*.85)*(1-cover*.88);
 if(alpha<=.01)return;
 const gr=out.createLinearGradient(0,0,0,h*.62);
 gr.addColorStop(0,'#1778c8');
 gr.addColorStop(.52,'#58bfe9');
 gr.addColorStop(1,'#c9f3f8');
 out.save();
 out.globalAlpha=alpha;
 out.fillStyle=gr;
 out.fillRect(0,0,w,h);
 out.restore();
}

// --- 2. Side-Profile Pixel Art Building Blocks (Curved Palms & Overwater Stilt Bungalows) ---
function paintPalm({pt,box},bx,by,height,lean,seed,distant=false){
 const r=rng(seed);
 const bark=distant
  ?pal('355b69 446d7a 56818c')
  :pal('3d291e 5c3d28 7c5436 9f7049 bd8f62');
 const leaf=distant
  ?pal('245a59 316e68 438275 5a9782')
  :pal('174226 215c2d 307834 49963a 6eb542 98d151');
 const steps=max(8,R(height));
 const tx=bx+lean,ty=by-height;
 for(let i=0;i<=steps;i++){
  const u=i/steps;
  const cx=bx+lean*(u*u*.82+u*.18)+sin(u*PI)*lean*.12;
  const cy=by-u*height;
  const w=max(1,R((1-u*.62)*(distant?1.6:3.2)));
  box(cx-w*.5,cy,w,1.4,bark[0]);
  if(w>=2)pt(cx-w*.5,cy,bark[min(bark.length-1,distant?2:3)]);
  if(!distant&&w>=3&&(i%3===0))pt(cx,cy,bark[2]);
 }
 if(!distant&&height>18){
  pt(tx-1,ty+2,'#4f341f');pt(tx+1,ty+2,'#6b4728');pt(tx,ty+3,'#4f341f');
 }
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
   pt(fx,fy,leaf[min(leaf.length-1,q<.4?2:3)]);
   if(q>.12&&q<.88)pt(fx,fy-1,leaf[min(leaf.length-1,q>.45?leaf.length-1:leaf.length-2)]);
   if(q>.16&&q<.94){
    const drop=max(1,R((1-abs(q-.55)*1.4)*(distant?2.0:4.2)));
    for(let d=1;d<=drop;d++){
     if((s+d)%2===0||d===1)pt(fx+side*(d*.25),fy+d,leaf[d>drop*.55?0:1]);
    }
   }
  }
 }
 pt(tx,ty-1,leaf[leaf.length-1]);
 pt(tx-1,ty,leaf[leaf.length-2]);
}

function paintBungalow({pt,box,line,poly},cx,waterY,scale,lit,variant){
 const s=scale;
 const stiltH=R(11*s);
 const deckY=waterY-stiltH;
 const bw=R(24*s),bh=R(10*s);
 const roofH=R(10*s);
 const woodDark='#4c3120',woodMid='#7c5234',woodLit='#a8764b';
 const wallShd='#ccb697',wallMid='#ebd9bd',wallLit='#fff2db';
 const thatch=pal('593d24 755231 946b3e b58952 d4ab6c e7c688');

 const stiltXs=[-bw*.48,-bw*.22,bw*.04,bw*.30,bw*.52];
 for(const sx of stiltXs){
  const x=R(cx+sx),sw=max(1,R(1.6*s));
  box(x,deckY,sw,stiltH+1,woodDark);
  if(sw>=2)box(x,deckY,1,stiltH-2,woodMid);
  box(x-1,waterY-1,sw+2,1,'#2d4f59');
  pt(x,waterY,'#d4fbfa');
 }
 line(woodDark,cx-bw*.45,deckY+2*s,cx-bw*.20,deckY+stiltH*.65);
 line(woodDark,cx+bw*.28,deckY+2*s,cx+bw*.50,deckY+stiltH*.65);

 const deckL=cx-bw*.58,deckW=bw*1.26;
 box(deckL,deckY-max(1,R(1.6*s)),deckW,max(2,R(2.2*s)),woodMid);
 box(deckL,deckY-max(1,R(1.6*s)),deckW,1,woodLit);
 const railY=deckY-R(4.2*s);
 box(deckL,railY,bw*.28,1,woodLit);
 for(let rx=deckL;rx<=deckL+bw*.28;rx+=max(2,R(3*s)))box(rx,railY,1,R(3*s),woodMid);
 if(variant%2===0){
  const ux=deckL+bw*.14;
  box(ux,deckY-R(7*s),1,R(6*s),woodDark);
  poly('#19a7b8',ux-R(4.5*s),deckY-R(6.2*s),ux,deckY-R(8.2*s),ux+R(4.5*s),deckY-R(6.2*s));
  line('#7bf0f5',ux-R(3.5*s),deckY-R(6.6*s),ux,deckY-R(8.1*s),ux+R(3*s),deckY-R(6.6*s));
 }
 const lx=deckL+deckW-R(2*s);
 box(lx,deckY,1,stiltH,woodDark);
 box(lx+R(2*s),deckY,1,stiltH,woodDark);
 for(let ly=deckY+R(2*s);ly<waterY;ly+=max(2,R(2.5*s)))box(lx,ly,R(2*s),1,woodLit);

 const wx=cx-bw*.36,wy=deckY-bh-1;
 box(wx,wy,bw*.82,bh,wallMid);
 box(wx,wy,bw*.52,bh,wallLit);
 box(wx+bw*.58,wy,bw*.24,bh,wallShd);
 box(wx,wy,bw*.82,max(1,R(1.4*s)),'#8a725a');
 const winCol=lit?'#ffce5c':'#245973';
 const winHi=lit?'#fff5b8':'#68b8d1';
 const dw=max(3,R(bw*.30)),dh=max(3,R(bh*.64));
 box(wx+R(2.5*s),wy+R(2.2*s),dw,dh,woodDark);
 box(wx+R(3*s),wy+R(2.7*s),max(1,dw-1),max(1,dh-1),winCol);
 box(wx+R(3*s),wy+R(2.7*s),max(1,R(dw*.35)),max(1,R(dh*.45)),winHi);
 const sw2=max(2,R(bw*.16)),sh2=max(2,R(bh*.48));
 box(wx+bw*.50,wy+R(2.8*s),sw2,sh2,woodDark);
 box(wx+bw*.50+1,wy+R(3.2*s),max(1,sw2-1),max(1,sh2-1),winCol);

 const rxL=wx-R(4.2*s),rxR=wx+bw*.82+R(4.2*s);
 const ridgeL=wx+bw*.14,ridgeR=wx+bw*.68;
 const roofTop=wy-roofH;
 poly(thatch[1],rxL,wy+1,ridgeL,roofTop,ridgeR,roofTop,rxR,wy+1);
 poly(thatch[3],rxL+1,wy,ridgeL,roofTop,cx+bw*.08,roofTop,cx+bw*.08,wy);
 for(let row=0;row<roofH;row+=max(1,R(1.8*s))){
  const u=row/max(1,roofH),yRow=roofTop+row;
  const xStart=ridgeL-(ridgeL-rxL)*u,xEnd=ridgeR+(rxR-ridgeR)*u;
  for(let x=R(xStart);x<R(xEnd);x+=2){
   const shadeIdx=x<cx+bw*.08?(hash(x*13+row*31)>.45?4:3):(hash(x*17+row*29)>.5?2:1);
   pt(x,yRow,thatch[shadeIdx]);
  }
 }
 line(thatch[5],ridgeL,roofTop,ridgeR,roofTop);
 line(thatch[0],rxL,wy+1,rxR,wy+1);
}

// --- 3. Side-Profile Island Sprites (Resort + Stilt Pier, Uninhabited Palm Island, Sandbank, Far Horizon Islet) ---
function resortSideIsland(variant,lit){
 const w=248,h=92,waterY=80;
 return sprite('resSide0423_'+variant+'_'+(lit?1:0),w,h,ctx=>{
  const {pt,pta,box,oval}=ctx;
  const r=rng(2100+variant*731);
  const islandX=variant===0?64:182;
  const pierDir=variant===0?1:-1;

  const pierStart=islandX+pierDir*32,pierEnd=islandX+pierDir*154,pierY=waterY-7;
  const xMin=min(pierStart,pierEnd),xMax=max(pierStart,pierEnd);
  for(let px=xMin;px<=xMax;px+=8){box(px,pierY,1,8,'#4e3321');pt(px,waterY,'#d6fcfb');}
  box(xMin,pierY-1,xMax-xMin+1,2,'#966740');
  box(xMin,pierY-1,xMax-xMin+1,1,'#c79968');
  for(let px=xMin;px<=xMax;px+=12)box(px,pierY-3,1,2,'#b88858');

  const bOffsets=[66,104,142];
  for(let i=0;i<bOffsets.length;i++){
   const bx=islandX+pierDir*bOffsets[i];
   paintBungalow(ctx,bx,waterY,.88+(i===1?.06:0),lit,variant+i);
   if(lit){
    const lx=bx-pierDir*19;
    box(lx,pierY-3,2,2,'#ffe48f');pta(lx,pierY-4,'#ffbd45',.55);
   }
  }

  const sandPal=pal('d4c8aa e8dec3 f5edd8 fffaf0');
  for(let dx=-48;dx<=48;dx++){
   const u=abs(dx)/48;if(u>=1)continue;
   const beachH=max(1,R((1-u*u)*5.5+sin(dx*.14+variant)*1.1));
   const x=islandX+dx;
   for(let dy=0;dy<beachH;dy++)pt(x,waterY-beachH+dy,dy===0?sandPal[3]:dy<beachH*.55?sandPal[2]:sandPal[1]);
   pt(x,waterY,'#e9ffff');
   if(u>.78)pt(x,waterY+1,'#96f0ee');
  }

  const bushPal=pal('143a24 1d532d 2c7034 45913c 6bb346 92cc54');
  for(let i=0;i<16;i++){
   const bx=islandX-34+i*4.6+(r()-.5)*3,edge=1-abs(bx-islandX)/42;
   if(edge<=.08)continue;
   const rx=3+r()*4.5*edge,ry=2.5+r()*4.2*edge,by=waterY-4-ry*.4;
   oval(bx,by,rx,ry,bushPal[0]);
   oval(bx-.8,by-1,rx*.82,ry*.78,bushPal[1+F(r()*2)]);
   oval(bx-1.2,by-1.8,rx*.55,ry*.45,bushPal[3+F(r()*2)]);
   if(r()>.45)pt(bx-1,by-ry*.7,bushPal[5]);
  }

  const palms=[[-32,26,-11],[-21,36,-7],[-10,42,-2],[2,38,4],[13,44,8],[24,33,12],[34,24,14]];
  for(let p=0;p<palms.length;p++){
   const [ox,ph,lean]=palms[p];
   paintPalm(ctx,islandX+ox,waterY-5,ph+(r()-.5)*6,lean+(r()-.5)*4,5000+variant*91+p*37,false);
  }
 });
}

function uninhabitedSideIsland(variant){
 const w=156,h=84,waterY=74;
 return sprite('uninhSide0423_'+variant,w,h,ctx=>{
  const {pt,oval}=ctx;
  const r=rng(3400+variant*523);
  const cx=w*.5,halfW=50+(variant%2)*12;
  const sandPal=pal('d4c8aa e8dec3 f5edd8 fffaf0');
  for(let dx=-halfW;dx<=halfW;dx++){
   const u=abs(dx)/halfW;if(u>=1)continue;
   const bh=max(1,R((1-u*u)*5.2+sin(dx*.11+variant*2)*1.0));
   for(let dy=0;dy<bh;dy++)pt(cx+dx,waterY-bh+dy,dy===0?sandPal[3]:dy<bh*.6?sandPal[2]:sandPal[1]);
   pt(cx+dx,waterY,'#ebffff');
   if(hash(dx*19+variant*7)>.4)pt(cx+dx,waterY+1,'#a0f2f0');
  }
  const bush=pal('123823 1b512c 2a6d33 418d3a 65ad44 8dc953');
  const domeW=halfW*.76;
  for(let i=0;i<22;i++){
   const bx=cx-domeW+i*(domeW*2/21)+(r()-.5)*3,edge=max(0,1-abs(bx-cx)/(domeW+4));
   const rx=4+r()*5.5*edge,ry=3.2+r()*6.5*edge,by=waterY-3.5-ry*.45;
   oval(bx,by,rx,ry,bush[0]);
   oval(bx-.8,by-1.1,rx*.85,ry*.78,bush[1+F(r()*2)]);
   oval(bx-1.4,by-2,rx*.58,ry*.5,bush[3+F(r()*2)]);
   if(r()>.4)pt(bx-1.5,by-ry*.75,bush[5]);
  }
  const count=5+(variant%3);
  for(let p=0;p<count;p++){
   const u=(p/(count-1))*2-1;
   const px=cx+u*(domeW*.85)+(r()-.5)*5;
   const ph=24+(1-abs(u)*.38)*20+(r()-.5)*6;
   paintPalm(ctx,px,waterY-4,ph,u*14+(r()-.5)*6,6200+variant*131+p*43,false);
  }
 });
}

function sandbankSideSprite(variant){
 const w=116,h=52,waterY=44;
 return sprite('sandSide0423_'+variant,w,h,ctx=>{
  const {pt,oval}=ctx;
  const cx=w*.5,halfW=38+(variant%2)*9;
  for(let dx=-halfW;dx<=halfW;dx++){
   const u=abs(dx)/halfW;if(u>=1)continue;
   const bh=max(1,R((1-u*u)*3.4+sin(dx*.15+variant)*.6));
   for(let dy=0;dy<bh;dy++)pt(cx+dx,waterY-bh+dy,dy===0?'#fffbf0':'#efe3c6');
   pt(cx+dx,waterY,'#e8ffff');
  }
  if(variant%2===0){
   oval(cx-4,waterY-4,5,2.5,'#266830');oval(cx-5,waterY-5,3.5,1.8,'#56a642');
   paintPalm(ctx,cx-3,waterY-3,26,-9,7300+variant*57,false);
   paintPalm(ctx,cx+5,waterY-3,19,10,7333+variant*57,false);
  }else{
   oval(cx+2,waterY-3,4,2,'#2a6e34');
   paintPalm(ctx,cx+2,waterY-2,22,8,7411+variant*57,false);
  }
 });
}

function farHorizonIsland(variant){
 const w=112,h=30,waterY=27;
 return sprite('farIsl0423_'+variant,w,h,ctx=>{
  const {pt,oval}=ctx;
  const r=rng(8100+variant*271);
  const cx=w*.5,hw=26+F(r()*22);
  for(let dx=-hw;dx<=hw;dx++){
   const u=abs(dx)/hw;if(u>=1)continue;
   const bh=max(1,R((1-u*u)*2.2));
   for(let dy=0;dy<bh;dy++)pt(cx+dx,waterY-bh+dy,'#96cbd6');
   pt(cx+dx,waterY,'#62a9c4');
  }
  const gw=hw*.75;
  for(let i=0;i<11;i++){
   const bx=cx-gw+i*(gw*2/10),e=max(0,1-abs(bx-cx)/(gw+3));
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

// --- 4. Side-Profile Boats & Distant Seaplane ---
function catamaranSprite(variant){
 const sailC=[['#ffffff','#d8eff7'],['#fff6e3','#f28b50'],['#ffffff','#35bfd1']][variant%3];
 return sprite('cat0423_'+variant,40,30,({pt,box,line,poly})=>{
  const wy=27;
  box(7,wy-2,24,2,'#f7fcff');box(9,wy-1,20,1,'#b5d4e2');
  box(11,wy-4,15,2,'#ffffff');box(15,wy-4,6,1,'#295a73');
  box(20,4,1,20,'#546b78');
  poly(sailC[0],20,5,9,22,20,22);
  poly(sailC[1],20,5,15,22,20,22);
  poly('#ffffff',21,8,31,22,21,22);
  line('#d9eff7',21,9,29,22);
  pt(20,3,'#ff6247');
 });
}

function dhoniSprite(){
 return sprite('dhoni0423',36,16,({pt,box,poly})=>{
  const wy=13;
  poly('#4a2f1d',4,wy-3,30,wy-3,27,wy,8,wy);
  poly('#8c5a37',5,wy-4,29,wy-4,28,wy-2,6,wy-2);
  box(6,wy-4,22,1,'#d4a26a');
  pt(30,wy-5,'#8c5a37');pt(31,wy-6,'#d4a26a');pt(31,wy-7,'#fff3db');
  box(11,wy-8,12,4,'#fff7e6');box(10,wy-9,14,1,'#1e8ba6');
  box(13,wy-7,3,2,'#264c63');box(18,wy-7,3,2,'#264c63');
 });
}

function speedboatSprite(){
 return sprite('speed0423',28,12,({pt,box,poly})=>{
  const wy=9;
  poly('#ffffff',3,wy-3,24,wy-3,21,wy,5,wy);
  box(5,wy-2,17,1,'#16789c');
  poly('#215873',12,wy-6,18,wy-3,10,wy-3);
  box(10,wy-5,4,2,'#82dcf0');
  pt(4,wy-4,'#3c4e5c');
 });
}

function seaplaneSprite(){
 return sprite('sea0423',34,13,({box,line,poly})=>{
  box(7,4,17,3,'#ffffff');box(8,6,15,1,'#d9383a');
  poly('#d9383a',7,4,4,0,8,0,10,4);
  box(13,2,9,1,'#ffffff');box(15,3,5,1,'#b8d0de');
  box(21,4,3,2,'#214b63');
  line('#5e7382',13,7,12,10);line('#5e7382',19,7,20,10);
  box(9,10,16,2,'#e3f1f7');box(10,11,14,1,'#d9383a');
 });
}

// --- 5. Pure Waterline-Exact Rippled Reflection Helper (ZERO bounding-box rectangle!) ---
function drawReflection(img,x,waterY,sw,sh,alpha,anchorY){
 const srcH=max(1,anchorY??img.height);
 const reflH=max(3,R(sh*(srcH/img.height)*.34));
 const strips=max(3,min(18,R(reflH/2)));
 const shPerStrip=reflH/strips;
 const srcStripH=srcH/strips;
 g.save();
 for(let i=0;i<strips;i++){
  const u=i/strips;
  const sy=R(waterY+i*shPerStrip);
  if(sy>=H)break;
  const ripple=sin(t*2.4+i*1.15+x*.04)*(.8+u*3.0);
  const srcY=max(0,srcH-(i+1)*srcStripH);
  g.globalAlpha=alpha*(1-u*.82);
  g.drawImage(img,0,srcY,img.width,max(1,srcStripH),R(x+ripple),sy,max(1,R(sw)),max(1,C(shPerStrip)));
 }
 g.restore();
}

// --- 6. Continuous Horizontal Perspective Ocean (slow cobalt horizon -> blazing fast foreground swells!) ---
function drawOceanBase(hyI,sc,s,cam){
 if(hyI>=H)return;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0,cover=s.cover||0;
 const oceanH=H-hyI;

 const grad=g.createLinearGradient(0,hyI,0,H);
 function oc(dayHex,duskHex,nightHex){
  let c=mixC(dayHex,duskHex,sat(dusk*1.15));
  c=mixC(c,nightHex,sat(night*1.12));
  if(cover>0)c=mixC(c,'3a647a',cover*.42);
  return rgbStr(c);
 }
 grad.addColorStop(0.00,oc('0e5591','4a5384','081c38'));
 grad.addColorStop(0.14,oc('116da8','5e6a94','0b2645'));
 grad.addColorStop(0.32,oc('168cb8','4c809c','0e3354'));
 grad.addColorStop(0.56,oc('1da7c2','4693a3','114061'));
 grad.addColorStop(0.80,oc('26bdcb','4c9fa6','154b6b'));
 grad.addColorStop(1.00,oc('34ccd1','55aba9','185573'));
 g.fillStyle=grad;
 g.fillRect(0,hyI,W,oceanH);

 // Atmospheric horizon shimmer line
 g.globalAlpha=.34*(1-night*.7);
 fbox(0,hyI,W,1,dusk>.3?'#ffd8a8':'#cef6ff');
 g.globalAlpha=1;

 // Perspective-accurate non-grid horizontal wave rows: speed & scale accelerate dramatically toward foreground!
 const nRows=30;
 const waveLit=dusk>.32?'#ffe2b5':night>.55?'#4682a3':'#c8fbff';
 const waveShd=dusk>.32?'#295473':night>.55?'#07182e':'#0e7299';
 for(let r=0;r<nRows;r++){
  const u=pow(r/(nRows-1),1.82); // tight near horizon, wide & fast in foreground!
  const baseY=hyI+2+u*(oceanH-4);
  if(baseY>=H)break;
  // Exponentially faster scroll near bottom -> immediate unmistakable sense of horizontal low-altitude speed!
  const speed=(.25+pow(u,1.65)*14.5)*sc;
  const cellSpan=max(30,R((34+u*155)*(.65+.35*sc)));
  const scroll=cam*speed;
  const i0=F((scroll-60)/cellSpan)-1,i1=F((scroll+W+60)/cellSpan)+1;
  for(let wi=i0;wi<=i1;wi++){
   const seed=wi*131+r*977+17;
   if(hash(seed)<.26)continue;
   const wx=(wi+hash(seed+3)*.82)*cellSpan-scroll;
   const wy=baseY+(hash(seed+7)-.5)*(1.5+u*2.5);
   const segW=max(4,R((5+u*44)*(.55+hash(seed+11)*.9)*(.65+.35*sc)));
   const hPix=u>.72?2:1;
   g.globalAlpha=(.13+.13*u)*(1-night*.45);
   fbox(wx,wy,segW,hPix,waveShd);
   g.globalAlpha=(.18+.16*(1-u*.25))*(1-cover*.5)*(1-night*.55);
   fbox(wx+2,wy-1,max(3,R(segW*(.45+hash(seed+19)*.35))),1,waveLit);
  }
 }

 // Gentle sunlit sky-path reflection on the water
 const sunVis=(1-cover*.8)*(1-night*.88);
 if(sunVis>.08){
  const gx=W*.58,gCol=dusk>.25?'#ffd494':'#e6fbff';
  for(let i=0;i<15;i++){
   const u=pow(i/14,1.45);
   const ry=hyI+3+u*oceanH*.52;
   const len=max(5,R(7+u*32+sin(t*1.1+i*1.3)*3));
   const rx=gx+sin(t*.65+i*1.7)*(8+u*30)-len*.5;
   g.globalAlpha=sunVis*(.32-.20*u);
   fbox(rx,ry,len,u>.5?2:1,gCol);
  }
 }
 g.globalAlpha=1;
}

// Fast-rushing foreground wave crests right along the bottom edge (in FRONT of the plane's flight lane —
// the ocean equivalent of Provence's rushing foreground sunflower rows, selling ultra-low altitude & speed!)
function drawForegroundSpeedWaves(hyI,sc,s,cam){
 const nearFade=1-sm(15,170,z);
 if(nearFade<=.02)return;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const crestDark=night>.55?'#08243d':dusk>.32?'#295b73':'#0e799e';
 const crestMid=night>.55?'#1c5675':dusk>.32?'#4f95a1':'#22b3c7';
 const crestFoam=night>.55?'#74bfd4':dusk>.32?'#ffebd1':'#e6ffff';

 for(let row=0;row<4;row++){
  const u=row/3; // 0 = just in front of plane wake, 1 = bottom edge rushing past camera!
  const yBase=H-72+u*64+(1-sc)*35;
  if(yBase>=H+8||yBase<=hyI+65)continue;
  const speed=(10.5+u*11.5)*sc;
  const cell=135+row*38;
  const scroll=cam*speed;
  const i0=F((scroll-90)/cell)-1,i1=F((scroll+W+90)/cell)+1;
  for(let wi=i0;wi<=i1;wi++){
   const sd=wi*173+row*619+5;
   if(hash(sd)<.32)continue;
   const x=(wi+hash(sd+3)*.78)*cell-scroll;
   const y=yBase+(hash(sd+7)-.5)*9;
   const len=R((28+u*44)*(.65+hash(sd+11)*.75));
   const hh=row>=2?3:2;
   // Shaded horizontal wave trough + sunlit aqua crest + crisp rushing foam tip
   g.globalAlpha=nearFade*(.34+.22*u);
   fbox(x,y+1,len,hh,crestDark);
   g.globalAlpha=nearFade*(.42+.18*u);
   fbox(x+2,y,max(6,R(len*.78)),max(1,hh-1),crestMid);
   g.globalAlpha=nearFade*(.46+.24*u)*(1-night*.45);
   fbox(x+R(len*.18),y-1,max(4,R(len*.38)),1,crestFoam);
   if(hash(sd+19)>.55){
    fbox(x+R(len*.65),y-1,max(2,R(len*.14)),1,'#ffffff');
   }
  }
 }
 g.globalAlpha=1;
}

// --- 7. Aerial Coral Atoll Rings (only emerge high up during climb 150m+) ---
function drawAerialAtolls(hyI,sc,cam,night){
 const alpha=sm(150,480,z);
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

// --- 8. Direct Mirror Glider Reflection + Crisp Sun Shadow on the Water Surface! ---
// The #1 visual cue for ultra-low altitude over water (Porco Rosso style): at 0m the reflection
// and dark shadow glide RIGHT under the plane's belly, separating downward as altitude rises!
function drawPlaneWaterReflectionAndShadow(hyI,s){
 if(z>=72)return;
 const a=attitude||{x:.48,y:.56,roll:0,pitch:0,yaw:0,zoom:1.55};
 const px=W*a.x,py=H*(a.y??.56);
 const waterY=min(H-22,max(hyI+58,py+20+z*1.05));
 const lowFactor=1-sm(2,72,z);
 const night=s.night||0,cover=s.cover||0;
 const env=window.V16env?.state?.();
 const sun=env?max(-1,min(1,2*(env.minute-env.rise)/max(1,env.set-env.rise)-1)):0;

 if(typeof window.paint195==='function'){
  const len=min(2.45,a.zoom*min(W*.0032,2.052))*(1-.32*sm(0,72,z));
  const sx=-.24-sun*.78,depth=.174;
  // A. Crisp dark glider shadow right on the water surface
  const shAlpha=.46*lowFactor*(1-cover*.7)*(1-night*.9);
  if(shAlpha>.02){
   shadeCtx.clearRect(0,0,350,154);
   shadeCtx.fillStyle='#06344a';
   const project=(xx,yy,h)=>[175+len*(yy+sx*h-xx*(a.yaw+.07)),77+len*depth*(xx-.52*h)];
   const face=pts=>{
    shadeCtx.beginPath();
    for(const [x,y] of pts)shadeCtx.lineTo(R(x),R(y));
    shadeCtx.closePath();shadeCtx.fill();
   };
   window.paint195(0,0,t,a.pitch,a.roll,a.yaw,.14,0,false,1,false,{project,face});
   g.globalAlpha=shAlpha;
   draw(shadeBuf,px-175+sx*(18+z*2.1),waterY+4-77,350,154);
  }
  // B. Shimmering bright-white mirror reflection of the glider right under its belly!
  const refAlpha=.34*(1-sm(0,42,z))*(1-night*.65);
  if(refAlpha>.02){
   shadeCtx.clearRect(0,0,350,154);
   shadeCtx.fillStyle='#dcfcff';
   const projectRef=(xx,yy,h)=>[175+len*(yy-xx*(a.yaw+.05)),77+len*depth*(xx+.48*h)];
   const faceRef=pts=>{
    shadeCtx.beginPath();
    for(const [x,y] of pts)shadeCtx.lineTo(R(x),R(y));
    shadeCtx.closePath();shadeCtx.fill();
   };
   window.paint195(0,0,t,a.pitch,a.roll,a.yaw,.14,0,false,1,false,{project:projectRef,face:faceRef});
   // Draw in 6 rippled horizontal strips so the aircraft reflection visibly shimmers on the waves!
   for(let st=0;st<6;st++){
    const sy=65+st*4;
    const wig=sin(t*14+st*1.8)*2.5;
    g.globalAlpha=refAlpha*(1-st*.11);
    g.drawImage(shadeBuf,0,sy,350,4,R(px-175+wig),R(waterY-12+st*3),350,3);
   }
  }
  g.globalAlpha=1;
 }else{
  g.globalAlpha=.42*lowFactor*(1-night*.85);
  foval(px,waterY+3,30*(a.zoom||1),3,'#06344a');
  g.globalAlpha=1;
 }
}

// --- 9. Tight Aerodynamic Horizontal V-Wake & Flying Pixel GISCHT (strictly on foreground water — NEVER hits islands!) ---
function drawPlaneWakeAndGischt(hyI,s){
 const wake=1-sm(4,74,z);
 if(wake<=.015)return;
 const a=attitude||{x:.48,y:.56,zoom:1.55};
 const px=W*a.x,py=H*(a.y??.56);
 // Water impact line sits cleanly in the open foreground ocean (well below all island shorelines!)
 const waterY=min(H-22,max(hyI+58,py+20+z*.95));
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const troughCol=night>.55?'#061c30':dusk>.35?'#1f516b':'#085b78';
 const foamPure=night>.55?'#a6e3f2':dusk>.35?'#fff3de':'#ffffff';
 const foamMid=night>.55?'#64b5cc':dusk>.35?'#ffd8b0':'#cdfbfa';
 const foamEdge=night>.55?'#36829e':'#78ecec';

 // A. Long horizontal dark downwash groove + bright twin foaming V-wake along the water plane!
 const trailLen=R((265+wind*3.2)*wake);
 for(let k=0;k<trailLen;k+=2){
  const u=k/max(1,trailLen);
  const wx=px+4-k;
  if(wx<-6)break;
  // Perspective-flattened horizontal V-wake (narrow vertical spread so it lies FLAT on the horizontal sea!)
  const spread=2.5+pow(u,1.25)*19*wake;
  const fade=(1-u)*(1-u*.20)*wake;
  if(u<.76){
   g.globalAlpha=fade*.34;
   fbox(wx,waterY-spread*.28,3,max(2,R(spread*.60)),troughCol);
  }
  const armH=max(1,R((3.0-u*2.0)*wake));
  g.globalAlpha=fade*.96;
  fbox(wx,waterY-spread*.42,3,armH,u<.48?foamPure:foamMid);
  fbox(wx,waterY+spread*.48,3,armH+1,u<.52?foamPure:foamMid);
  g.globalAlpha=fade*.54;
  fbox(wx,waterY-spread*.54-1,3,1,foamEdge);
  fbox(wx,waterY+spread*.60+armH,3,1,foamEdge);
  if(u<.68&&(k%4===0)){
   const waveOff=sin(k*.16-t*13)*spread*.24;
   g.globalAlpha=fade*.76;
   fbox(wx,waterY+waveOff,4,max(1,R(1.8*(1-u))),u<.38?foamPure:foamMid);
  }
 }

 // B. Intense churning whitecap downwash spot right under the belly/wings
 for(let r=0;r<3;r++){
  const ph=mod(t*2.8+r/3,1);
  const rx=11+ph*28,ry=1.6+ph*3.8;
  g.globalAlpha=(1-ph)*wake*.90;
  for(let angI=0;angI<20;angI++){
   const ang=angI/20*PI*2;
   fbox(px-2-ph*22+cos(ang)*rx,waterY+sin(ang)*ry,ph<.32?3:2,1,ph<.45?foamPure:foamMid);
  }
 }

 // C. Compact, aerodynamic FLYING PIXEL GISCHT whipped horizontally backward by slipstream!
 // Rises only 6–15px off waterY (NEVER shooting up into the distant islands!) with dense frothy pixels!
 const drops=R(145*wake);
 for(let i=0;i<drops;i++){
  const speed=1.75+hash(i*17+3)*1.15;
  const age=mod(t*speed+hash(i*37+11),1);
  // Swept rapidly backward in the horizontal slipstream
  const spreadX=age*(140+hash(i*19)*105);
  const dx=px+2-spreadX;
  if(dx<-12||dx>W+8)continue;
  // Compact aerodynamic spray arc (max 15px lift above waterY — stays 100% in the foreground ocean!)
  const peakH=(5+hash(i*23+5)*10)*wake*(.6+.4*sm(0,.4,1-age));
  const arcY=sin(pow(age,.62)*PI)*peakH;
  const flatSpread=(hash(i*41+7)-.5)*(4+age*14);
  const dy=waterY+flatSpread-arcY;
  const alpha=wake*sm(0,.08,age)*(1-sm(.52,1,age));
  if(alpha<=.04)continue;

  const kind=i%5;
  if(kind===0&&age<.55){
   // Frothy horizontal white spray burst (3px streak + trailing pixel)
   g.globalAlpha=alpha*.96;
   fbox(dx,dy,3,1,foamPure);
   fbox(dx-1,dy+1,3,1,foamMid);
   g.globalAlpha=alpha*.68;
   fbox(dx-3,dy,1,1,foamPure);
  }else if(kind<=2){
   g.globalAlpha=alpha*.94;
   fbox(dx,dy,2,1,age<.45?foamPure:foamMid);
  }else{
   g.globalAlpha=alpha*.82;
   fbox(dx,dy,1,1,foamPure);
  }
 }
 g.globalAlpha=1;
}

// --- 10. Pixelized Screen-Edge Sea-Spray Droplets (Lens Overlay during ultra-low Maldives flight 0–42m!) ---
function overlay(out,w,h,alt,time,s={}){
 const intensity=1-sm(4,42,max(0,alt));
 if(intensity<=.02)return;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const bodyCol=night>.55?'#7bc5db':dusk>.35?'#ffe6c4':'#c8fbff';
 const rimCol=night>.55?'#1f5873':dusk>.35?'#7a8ea1':'#1b89a8';
 const glintCol=night>.55?'#d8f4ff':'#ffffff';
 const px=max(2,R(min(w,h)/240)); // crisp pixel size matching game pixel grid

 out.save();
 out.imageSmoothingEnabled=false;
 const count=18;
 for(let i=0;i<count;i++){
  const lifeRate=.32+hash(i*29+5)*.38;
  const phase=mod(time*lifeRate+hash(i*53+11)*7,1);
  // Quick splash-in, linger briefly, gently trickle down & evaporate
  const alpha=intensity*sm(0,.06,phase)*(1-sm(.55,1,phase))*.72;
  if(alpha<=.03)continue;
  // Place strictly around bottom & lower side margins so the center question HUD stays 100% clear!
  const zone=i%3;
  let sx,sy;
  if(zone===0){
   // Bottom margin across viewport
   sx=(.04+hash(i*17+3)*.92)*w;
   sy=(.83+hash(i*23+7)*.14)*h;
  }else if(zone===1){
   // Lower-left edge
   sx=(.015+hash(i*19+9)*.11)*w;
   sy=(.52+hash(i*31+13)*.42)*h;
  }else{
   // Lower-right edge
   sx=(.875+hash(i*41+17)*.11)*w;
   sy=(.52+hash(i*47+19)*.42)*h;
  }
  // Subtle wind-blown / gravity pixel drift while clinging to lens
  const driftX=-phase*px*3.5;
  const driftY=phase*phase*px*4.5;
  const x=R((sx+driftX)/px)*px;
  const y=R((sy+driftY)/px)*px;
  const big=i%4===0;
  const dw=big?3:2,dh=big?3:2;

  // Translucent pixel water bead: soft rim + aqua body + bright 1px specular glint!
  out.globalAlpha=alpha*.45;
  out.fillStyle=rimCol;
  out.fillRect(x,y+dh*px,dw*px,px);
  out.globalAlpha=alpha*.62;
  out.fillStyle=bodyCol;
  out.fillRect(x,y,dw*px,dh*px);
  out.globalAlpha=alpha*.95;
  out.fillStyle=glintCol;
  out.fillRect(x,y,px,px);
  // Fine trailing micro-mist speck next to larger droplets
  if(big&&phase<.65){
   out.globalAlpha=alpha*.65;
   out.fillRect(x-2*px,y+px,px,px);
  }
 }
 out.restore();
}

// --- 11. Main Maldives Scene Renderer ---
function scene(out,w,h,alt,time,s={},weather={}){
 if(alt>=2450)return;
 W=min(1000,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
 t=time;z=max(0,alt);wind=Number(weather.wind)||8;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const lit=dusk>.28||night>.24;

 // Horizon at 146px on low flight -> wide horizontal ocean foreground cleanly below all islands!
 const hyI=R(146+z*.088+12*sm(0,380,z));
 const sc=1/(1+z*.0025);
 const cam=t*32;

 // 1. Continuous seamless ocean plane with perspective-true horizontal speed swells
 drawOceanBase(hyI,sc,s,cam);

 // 2. Far Horizon Atoll Islands (slow parallax cam*0.14 — drifts naturally past, NEVER frozen!)
 if(hyI<H+20){
  const fStep=245,camFar=cam*.14,fScale=max(.40,sc*.80);
  const fSpan=(W*.5+120)/fScale;
  const fi0=F((camFar-fSpan)/fStep)-1,fi1=F((camFar+fSpan)/fStep)+1;
  for(let wi=fi0;wi<=fi1;wi++){
   if(hash(wi*53+19)<.36)continue;
   const fx=W*.5+((wi+hash(wi*29+7)*.5)*fStep-camFar)*fScale;
   if(fx<-110||fx>W+110)continue;
   const sp=farHorizonIsland(abs(wi)%4);
   const sw=sp.width*fScale,sh=sp.height*fScale;
   const wy=hyI+1;
   drawReflection(sp,fx-sw*.5,wy,sw,sh,.24,27);
   draw(sp,fx-sw*.5,wy-sh*(27/30),sw,sh);
  }
 }

 // 3. Aerial Coral Atoll Rings (only appear high up during climb 150m+)
 drawAerialAtolls(hyI,sc,cam,night);

 // 4. Distant Red-and-White Maldivian Seaplane cruising serenely near the horizon
 if(z<1150){
  const spSpan=W+520;
  const sx=mod(t*34+160-cam*.18,spSpan)-140;
  const sy=hyI-11*sc+sin(t*.8)*2.2;
  if(sx>-50&&sx<W+50&&sy>6&&sy<H-20){
   const sp=seaplaneSprite(),k=.58*sc;
   draw(sp,sx,sy,sp.width*k,sp.height*k);
  }
 }

 // 5. Mid-Far Side-Profile Islands (cleanly back near horizon: hyI + 10*sc, parallax cam*0.42)
 const midFarY=hyI+10*sc;
 if(midFarY<H+40&&sc>.20){
  const step=360,camMF=cam*.42,sMF=max(.34,sc*.50);
  const span=(W*.5+160)/sMF;
  const i0=F((camMF-span)/step)-1,i1=F((camMF+span)/step)+1;
  for(let wi=i0;wi<=i1;wi++){
   if(hash(wi*47+13)<.30)continue;
   const x=W*.5+((wi+.2+hash(wi*31+5)*.5)*step-camMF)*sMF;
   if(x<-160||x>W+160)continue;
   const wy=midFarY+(hash(wi*19+11)-.5)*5*sc;
   const isSand=hash(wi*23+7)>.62;
   const sp=isSand?sandbankSideSprite(abs(wi)%3):uninhabitedSideIsland(abs(wi)%3);
   const sw=sp.width*sMF,sh=sp.height*sMF;
   const anchorY=isSand?44:74;
   drawReflection(sp,x-sw*.5,wy,sw,sh,.30,anchorY);
   draw(sp,x-sw*.5,wy-sh*(anchorY/sp.height),sw,sh);
  }
 }

 // 6. Hero Mid-Lagoon Side-Profile Islands (Resort Stilt Bungalows + Palm Islands at hyI + 24*sc —
 // kept cleanly BEHIND the plane & its spray so the glider clearly flies in open foreground airspace!)
 const midNearY=hyI+24*sc;
 if(midNearY<H+64&&sc>.18){
  const step=490,camMN=cam*.86,sMN=max(.36,sc*.76);
  const span=(W*.5+240)/sMN;
  const i0=F((camMN-span)/step)-1,i1=F((camMN+span)/step)+1;
  for(let wi=i0;wi<=i1;wi++){
   const x=W*.5+((wi+.18+hash(wi*41+9)*.48)*step-camMN)*sMN;
   if(x<-240||x>W+240)continue;
   const wy=midNearY+(hash(wi*29+3)-.5)*7*sc;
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
   drawReflection(sp,x-sw*.5,wy,sw,sh,.36,anchorY);
   draw(sp,x-sw*.5,wy-sh*(anchorY/sp.height),sw,sh);
   if(night>.32){
    g.globalAlpha=night*.62;
    for(let b=0;b<6;b++){
     if(sin(t*1.9+wi+b*1.6)>-.25)fbox(x-sw*.26+b*sw*.1,wy+1,3,1,b%2?'#54eaff':'#a6fbff');
    }
    g.globalAlpha=1;
   }
  }
 }

 // 7. Side-Profile Surface Boats (Catamarans, Dhonis & Speedboats cruising calmly in mid-lagoon)
 const boatStep=360,camBoat=cam*1.55,bScale=max(.36,sc*.88);
 const bSpan=(W*.5+140)/bScale;
 const bi0=F((camBoat-bSpan)/boatStep)-1,bi1=F((camBoat+bSpan)/boatStep)+1;
 for(let wi=bi0;wi<=bi1;wi++){
  const rKind=hash(wi*37+13);
  if(rKind<.38)continue;
  const speedBoost=rKind>.78?t*26:t*8;
  const bx=R(W*.5+((wi+.5*hash(wi*23+5))*boatStep+speedBoost-camBoat)*bScale);
  if(bx<-80||bx>W+80)continue;
  const by=hyI+(42+hash(wi*17+9)*16)*sc+sin(t*1.8+wi)*.5;
  if(by>=H+10)continue;
  const k=(.70+hash(wi*41)*.18)*sc;
  if(rKind<.64){
   const sp=catamaranSprite(abs(wi)%3);
   const bw=sp.width*k,bh=sp.height*k;
   g.globalAlpha=.56;
   for(let wIdx=0;wIdx<14;wIdx++){
    fbox(bx-bw*.35-wIdx*2.2,by-wIdx*.10,2,1,'#d4fbfa');
    fbox(bx-bw*.35-wIdx*2.2,by+1+wIdx*.18,2,1,'#ffffff');
   }
   g.globalAlpha=1;
   drawReflection(sp,bx-bw*.5,by,bw,bh,.28,27);
   draw(sp,bx-bw*.5,by-bh*(27/30),bw,bh);
  }else if(rKind<.80){
   const sp=dhoniSprite();
   const bw=sp.width*k,bh=sp.height*k;
   g.globalAlpha=.48;fbox(bx-bw*.88,by,bw*.55,1,'#d0faf9');g.globalAlpha=1;
   drawReflection(sp,bx-bw*.5,by,bw,bh,.28,13);
   draw(sp,bx-bw*.5,by-bh*(13/16),bw,bh);
  }else{
   const sp=speedboatSprite();
   const bw=sp.width*k,bh=sp.height*k;
   for(let wIdx=0;wIdx<26;wIdx++){
    const u=wIdx/25;
    g.globalAlpha=(1-u)*.78;
    fbox(bx-bw*.45-wIdx*2.5,by-u*3.2,3,1,'#ffffff');
    fbox(bx-bw*.45-wIdx*2.5,by+1+u*3.8,3,1,'#d4fbfa');
   }
   g.globalAlpha=1;
   drawReflection(sp,bx-bw*.5,by,bw,bh,.26,9);
   draw(sp,bx-bw*.5,by-bh*(9/12),bw,bh);
  }
 }

 // 8. Direct Mirror Glider Reflection + Crisp Sun Shadow + Aerodynamic Horizontal Wake & Flying Gischt!
 drawPlaneWaterReflectionAndShadow(hyI,s);
 drawPlaneWakeAndGischt(hyI,s);

 // 9. Fast-Rushing Foreground Wave Crests right at the bottom edge (unmistakable horizontal speed & low altitude!)
 drawForegroundSpeedWaves(hyI,sc,s,cam);

 // 10. Atmospheric Day / Sunset / Night / Altitude Grading
 const rise=sm(0,1750,z);
 g.save();g.globalCompositeOperation='source-atop';
 const tint=(color,a)=>{if(a>.005){g.globalAlpha=min(1,a);fbox(0,0,W,H,color);}};
 tint('#c9eff7',.22*rise);
 tint('#4c6078',.34*(s.cover||0));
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
 // Skims low over the open foreground lagoon (well below island shorelines at 170px, clear of HUD!)
 const offset=isPlaying?.205:.275;
 return {zoom:base.zoom,centre:min(.61,base.centre+offset)};
}
function show(out,time,w,h,s,alt,auto,windSpeed){
 const q=mod(time,32),up=auto?sm(7,25,q):0;
 if(auto)alt=1900*(up-sm(28,32,q));
 const f=close(alt),pulse=sin(PI*up);
 const py=.25+.34*f-.05*pulse;
 attitude={x:.48,y:py,roll:.034*sin(time*2),pitch:.016*sin(time)+.08*pulse,yaw:.014*cos(time),zoom:1+.66*f};
 sky(out,w,h,s,alt);
 scene(out,w,h,alt,time,s,{wind:windSpeed});
 window.Kilimanjaro?.plane(out,w*.48,h*py,time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.66*f);
 overlay(out,w,h,alt,time,s);
}

return {
 version:'0.4.23',
 revision:'0.4.23',
 pose:a=>attitude=a,
 sky,
 scene,
 overlay,
 show,
 close,
 update,
 framing,
 get time(){return clock},
 plane:(...a)=>window.Kilimanjaro?.plane(...a)
};
})();
