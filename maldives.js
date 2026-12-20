/* Windillion 0.4.26 · Malediven · Lagune und Spiegelung */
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
let g=buf.getContext('2d'),W=640,H=360,t=0,z=0,wind=8,clock=0,activeFlag=false,playing=false;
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
 const nRows=52;
 const waveLit=dusk>.32?'#ffe2b5':night>.55?'#4682a3':'#c8fbff';
 const waveShd=dusk>.32?'#295473':night>.55?'#07182e':'#0e7299';
 for(let r=0;r<nRows;r++){
  const u=pow(r/(nRows-1),1.32); // tight near horizon, wide & fast in foreground!
  const baseY=hyI+2+u*(oceanH-4);
  if(baseY>=H)break;
  
  const cellSpan=max(30,R(25+u*68));
  const scroll=cam*(.23+u*7.9);
  const i0=F((scroll-60)/cellSpan)-1,i1=F((scroll+W+60)/cellSpan)+1;
  for(let wi=i0;wi<=i1;wi++){
   const seed=wi*131+r*977+17;
   if(hash(seed)<.26)continue;
   const wx=(wi+hash(seed+3)*.82)*cellSpan-scroll;
   const wy=baseY+(hash(seed+7)-.5)*(1.5+u*2.5);
   const segW=max(4,R((3+u*18)*(.55+hash(seed+11)*.9)));
   const hPix=u>.84&&hash(seed+32)>.72?2:1;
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

// The 73-unit fuselage represents about 7.3 metres. Calculate the water
// footprint in the same pixel space as the current aircraft, including zoom.
const air=make(1,1),ac=air.getContext('2d');
let light={},viewWidth=640,viewHeight=360;
function plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom){
 const drawPlane=target=>window.Kilimanjaro.plane(target,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom);
 if(z>=32){drawPlane(out);return}
 const w=viewWidth,h=viewHeight;
 if(air.width!==w||air.height!==h){air.width=w;air.height=h}
 ac.clearRect(0,0,w,h);ac.imageSmoothingEnabled=false;
 // Draw only once so the mirror includes the exact decals, pose and livery.
 drawPlane(ac);
 const k=min(w*.0032,h*.0057)*zoom;
 const seaY=y+(15+10*z)*k;
 const night=light.night||0,cover=light.cover||0;
 const chop=sat(wind/32);
 out.save();out.imageSmoothingEnabled=false;
 if(seaY<h+40*k){
  const env=window.V16env?.state?.();
  const sun=env?sat((env.minute-env.rise)/max(1,env.set-env.rise)):0.5;
  const sx=1.92*cos(PI*sun);
  if(typeof window.paint195==='function'&&night<.98){
   shadeCtx.clearRect(0,0,350,154);
   shadeCtx.fillStyle='#042f47';
   const project=(u,v,r)=>[175+3*(v+sx*r-u*.058),77+.314*(u-.5*r)];
   const face=pts=>{
    shadeCtx.beginPath();
    for(const [a,b] of pts)shadeCtx.lineTo(R(a),R(b));
    shadeCtx.closePath();shadeCtx.fill();
   };
   window.paint195(0,0,time,pitch*(1-.71*f)+(.017+.093*pulse)*f,roll*(1-.83*f),yaw*(1-.91*f)*(1-profile*.85),force,1-(1-profile)*(1-.72*f),false,1,false,{project,face});
   out.globalAlpha=.087*(1-night)*pow(1-sat(cover),2)*(.54+.46*sin(PI*sun))*(1-sm(0,12,z));
   const size=k/3;
   out.drawImage(shadeBuf,R(x+sx*(seaY-y)-175*size),R(seaY-77*size),R(350*size),R(154*size));
  }
  // Mirror around the surface. Ripples displace separate pixel rows,
  // with greater scatter towards the lower edge of the reflection.
  const squeeze=.61-.08*chop,centre=seaY+(seaY-y)*squeeze;
  const left=max(0,F(x-k*46)),right=min(w,C(x+k*42));
  const opacity=(.57-.35*chop)*(1-night*.53)*(1-sm(0,9,z));
  for(let row=max(0,C(seaY),F(centre-14*k));row<min(h,centre+21*k);row++){
   const d=row-centre,u=d/max(k,1);
   const phase=t*3.7+u*1.31,drift=sin(phase)+.61*sin(2.6*u-t*5.3);
   const sy=R(y-d/squeeze+k*(.18+.54*chop)*drift);
   if(sy<0||sy>=h)continue;
   const dx=R(k*(.56+1.16*chop)*drift*(1+abs(u)*.064));
   const shimmer=.8+.2*cos(u*3.4-t*4);
   const wave=.5+.5*sin(row*1.75+t*4+drift);
   if(wave<.025+.12*chop)continue;
   out.globalAlpha=opacity*shimmer*(.62+.38*wave)*(1-.58*sm(0,11,u));
   out.drawImage(air,left,sy,right-left,1,left+dx,row,right-left,1);
  }
  // A few broken glints and tiny spray particles trailing the wings.
  const wake=(1-sm(0,3.4,z))*(1-.63*night);
  out.fillStyle=light.dusk>.4?'#ffe6c1':'#d5ffff';
  for(let i=0;i<68&&wake>0;i++){
   const u=mod(t*1.18+hash(i*47),1),side=i%2?1:-1;
   const dx=k*(7+u*92),dy=k*side*(5+u*8+hash(29*i)*2);
   const spray=i%4===0?sin(PI*u)*k*(2+hash(i)*5):0;
   out.globalAlpha=wake*(.3+.38*hash(i+8))*sin(PI*u);
   out.fillRect(R(x-dx),R(seaY+dy-spray),max(1,R(k*(spray ? .4 : 2.2*hash(i+23)))),1);
  }
 }
 out.globalAlpha=1;out.drawImage(air,0,0);out.restore();
}

function scene(out,w,h,alt,time,s={},weather={}){
 viewWidth=w;viewHeight=h;light=s;z=max(0,alt);
 if(alt>=2450)return;
 W=min(1000,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
 t=time;z=max(0,alt);wind=Number.isFinite(weather.wind)?weather.wind:8;
 const dusk=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const lit=dusk>.28||night>.24;

 const hyI=R(145+z*.098+12*sm(0,380,z));
 const sc=1/(1+z*.0025);
 const cam=t*26;

 // 1. Continuous seamless ocean plane with perspective-true horizontal speed swells
 drawOceanBase(hyI,sc,s,cam);

 // Keep the sea horizon independent of the three side-view island layers.
 // A layer is culled only once its tallest sprite has cleared the bottom.
 const farY=hyI+1+236*sm(34,150,z);
 if(farY<H+20){
  const fStep=245,camFar=cam*.16,fScale=sc*.64;
  const fSpan=(W*.5+120)/fScale;
  const fi0=F((camFar-fSpan)/fStep)-1,fi1=F((camFar+fSpan)/fStep)+1;
  for(let wi=fi0;wi<=fi1;wi++){
   if(hash(wi*53+19)<.36)continue;
   const fx=W*.5+((wi+hash(wi*29+7)*.5)*fStep-camFar)*fScale;
   if(fx<-110||fx>W+110)continue;
   const sp=farHorizonIsland(abs(wi)%4);
   const sw=sp.width*fScale,sh=sp.height*fScale;
   const wy=farY;
   drawReflection(sp,fx-sw*.5,wy,sw,sh,.24,27);
   draw(sp,fx-sw*.5,wy-sh*(27/30),sw,sh);
  }
 }

 // 4. Distant Red-and-White Maldivian Seaplane cruising serenely near the horizon
 if(farY<H+30){
  const spSpan=W+520;
  const sx=mod(t*34+160-cam*.18,spSpan)-140;
  const sy=farY-12*sc+sin(t*.8)*2.2;
  if(sx>-50&&sx<W+50&&sy>6&&sy<H-20){
   const sp=seaplaneSprite(),k=.58*sc;
   draw(sp,sx,sy,sp.width*k,sp.height*k);
  }
 }

 const midFarY=hyI+7+249*sm(20,110,z);
 if(midFarY<H+40){
  const step=360,camMF=cam*.46,sMF=sc*.42;
  const span=(W*.5+160)/sMF;
  const i0=F((camMF-span)/step)-1,i1=F((camMF+span)/step)+1;
  for(let wi=i0;wi<=i1;wi++){
   if(hash(wi*47+13)<.30)continue;
   const x=W*.5+((wi+.2+hash(wi*31+5)*.5)*step-camMF)*sMF;
   if(x<-160||x>W+160)continue;
   const wy=midFarY+(hash(wi*19+11)-.5)*5;
   const isSand=hash(wi*23+7)>.62;
   const sp=isSand?sandbankSideSprite(abs(wi)%3):uninhabitedSideIsland(abs(wi)%3);
   const sw=sp.width*sMF,sh=sp.height*sMF;
   const anchorY=isSand?44:74;
   drawReflection(sp,x-sw*.5,wy,sw,sh,.30,anchorY);
   draw(sp,x-sw*.5,wy-sh*(anchorY/sp.height),sw,sh);
  }
 }

 const midNearY=hyI+19+198*sm(3,35,z)+64*sm(29,60,z);
 if(midNearY<H+64){
  const step=490,camMN=cam*.86,sMN=sc*.64;
  const span=(W*.5+240)/sMN;
  const i0=F((camMN-span)/step)-1,i1=F((camMN+span)/step)+1;
  for(let wi=i0;wi<=i1;wi++){
   const x=W*.5+((wi+.18+hash(wi*41+9)*.48)*step-camMN)*sMN;
   if(x<-240||x>W+240)continue;
   const wy=midNearY+(hash(wi*29+3)-.5)*7;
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

// Each bead retains its birth intensity as the aircraft climbs.
const drops=Array.from({length:20},()=>({cycle:null,amount:0}));
let lastDropTime=-1;
function resetDrops(){
 lastDropTime=-1;
 for(const d of drops){d.cycle=null;d.amount=0}
}
function overlay(out,w,h,alt,time,s){
 if(typeof reduce!=='undefined'&&reduce)return;
 if(time<lastDropTime||time-lastDropTime>4)resetDrops();
 lastDropTime=time;
 const breeze=sat(wind/32),night=s.night||0;
 const px=max(1,R(min(w,h)/205));
 out.save();
 for(let i=0;i<drops.length;i++){
  const d=drops[i],age=time*(.32+.34*hash(i*31+6))+hash(i*57+4),cycle=F(age),q=age-cycle;
  if(cycle!==d.cycle){
   d.cycle=cycle;
   d.amount=alt<15?(1-sm(3,15,alt))*(.58+.42*breeze):0;
   d.seed=i*331+cycle*17;
  }
  const a=d.amount*sm(0,.07,q)*(1-sm(.52,1,q))*(1-night*.35);
  if(a<.01)continue;
  const edge=i%3,r=d.seed;
  const size=hash(r+7),b=size>.76?4:size>.36?3:2;
  const u=edge===0?.10+hash(r+3)*.8:edge===1?.03+hash(r+5)*.088:.89+hash(r+6)*.09;
  const v=edge===0?.94+hash(r+12)*.04:.48+hash(r+22)*.42;
  const x=R(u*w/px-2*q*(.4+breeze))*px;
  const y=R(v*h/px+q*q*(edge===0?2:size*9))*px;
  const rect=(dx,dy,bw,bh,col,alpha)=>{
   out.fillStyle=col;out.globalAlpha=a*alpha;out.fillRect(x+dx*px,y+dy*px,bw*px,bh*px)
  };
  rect(0,1,b,b-1,'#07516d',.43);
  rect(0,0,b,b-1,night?'#84c8df':'#b5f3ff',.47);
  rect(0,0,1,1,'#ffffff',.97);
  if(b>2)rect(1,b-1,b-2,1,'#d8ffff',.72);
  if(b===4){rect(-2,-1,1,1,'#ccffff',.56);rect(1,-R(q*3),1,1,'#99eaff',.32)}
 }
 out.restore()
}
const close=a=>1-sm(12,790,a);
let card=null,signature='',baseCentre=.55,cardTop=27.5;
function resetCard(){
 if(!card)return;
 card.removeAttribute('data-lagoon');
 for(const key of ['--lagoon-y','--lagoon-font','--lagoon-width','--lagoon-height'])card.style.removeProperty(key);
 card=null;signature='';
}
function update(on,isPlaying,dt,still){
 if(card&&(!on||!isPlaying||typeof depth!=='undefined'&&depth>=790))resetCard();
 if(on&&(!activeFlag||(isPlaying&&!playing))){clock=0;resetDrops()}
 else if(on&&!still)clock+=min(.05,max(0,dt));
 activeFlag=!!on;playing=!!isPlaying;
}
// Fit on content changes, including a late pixel-font load. Never hide overflow.
function layoutCard(){
 const panel=document.getElementById('game');
 const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight;
 if(!w||!h||!card.getClientRects().length)return;
 const sig=[w,h,card.textContent,document.fonts?.status].join('|');
 if(sig===signature)return;
 signature=sig;
 const narrow=w<720,short=h<540;
 const pad=narrow?112:short?126:190;
 const widest=max(180,min(960,w-pad));
 const top=short?min(.23*h,89):min(.16*h,narrow?115:105);
 const room=max(84,F(h*.415-top));
 const apply=(key,value)=>card.style.setProperty('--lagoon-'+key,value+'px');
 card.setAttribute('data-lagoon','normal');
 apply('height',room);
 let size=short?20:narrow?21:min(32,max(23,R(w*.024)));
 apply('font',size);apply('width',min(widest,620));
 const full=()=>card.scrollHeight>card.clientHeight;
 if(full())apply('width',widest);
 if(full())card.setAttribute('data-lagoon','compact');
 while(full()&&size>16)apply('font',--size);
 if(full()){
  card.setAttribute('data-lagoon','tight');
  apply('height',max(room,F(h*.46-top)));
  while(full()&&size>14)apply('font',--size);
 }
 const bottom=top+card.offsetHeight;
 cardTop=100*(top+.5*card.offsetHeight)/h;
 baseCentre=max(.55,min(.65,bottom/h+min(w/h*.0032,.0057)*1.83*13+.022));
}
function framing(f,isPlaying,dt){
 if(isPlaying&&!card)card=document.querySelector('#game .question-card');
 if(card&&isPlaying){
  layoutCard();
  const normal=innerHeight<=550?52:58;
  card.style.setProperty('--lagoon-y',(normal+(cardTop-normal)*sm(0,1,f)).toFixed(2)+'%');
 }
 return {zoom:1+.83*f,centre:isPlaying?baseCentre:.55};
}
function show(out,time,w,h,s,alt,auto,windSpeed){
 const q=mod(time,32),up=auto?sm(7,25,q):0;
 if(auto)alt=1900*(up-sm(28,32,q));
 const f=close(alt),pulse=sin(PI*up);
 const py=.25+.30*f-.05*pulse;
 sky(out,w,h,s,alt);
 scene(out,w,h,alt,time,s,{wind:windSpeed});
 plane(out,w*.48,h*py,time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.83*f);
 overlay(out,w,h,alt,time,s);

}

return {
 version:'0.4.26',
 revision:'0.4.26',

 sky,
 overlay,
 scene,

 show,
 close,
 update,
 framing,
 get time(){return clock},
 plane
};
})();