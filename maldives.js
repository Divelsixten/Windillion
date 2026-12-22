/* Windillion 0.4.41 · Malediven · Lagune und Spiegelung */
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

// The 73-unit fuselage represents about 7.3 metres. Calculate the water
// footprint in the same pixel space as the current aircraft, including zoom.
const air=make(1,1),ac=air.getContext('2d');
let light={},viewWidth=640,viewHeight=360;
function plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom){
 const drawPlane=target=>window.Kilimanjaro.plane(target,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom);
 if(z>=30){drawPlane(out);return}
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

// Metres. x runs along the flight path, v across it. Reuse the LAK scale
// (73 model units for 7.3 m) so the lens also matches the portrait framing.
const earth2=WindWorld.diameter, cruise=100/3.6;
function camera(width,height,alt,time){
 const near=close(alt),eye=1.5+alt,offset=30/(1+.83*near);
 const focus=WindWorld.lens(width,height);
 const mid=height*(.25+.30*near),limit=WindWorld.horizon(eye);
 const horizon=mid+focus*2*limit/earth2;
 const along=time*cruise;
 return {eye,offset,focus,mid,limit,horizon,along,
  px:(x,v)=>width*.5+(x-along)*focus/(v+offset),
  py:(v,h=0)=>mid+focus*((eye-h)/(v+offset)+(v+offset)/earth2),
  distance:y=>{
   const slope=(y-mid)/focus;
   return WindWorld.range(eye,slope);
  }};
}
function sky(out,w,h,s={},alt=0){
 const {horizon}=camera(w,h,max(0,alt),0);
 const top=rgbStr(mixC('217fc1','195795',sm(650,3200,alt)));
 const grad=out.createLinearGradient(0,0,0,horizon);
 grad.addColorStop(0,top);grad.addColorStop(.5,'#59b9e4');grad.addColorStop(1,'#ace2ed');
 out.save();
 out.globalAlpha=(1-sm(3400,12000,alt))*(1-(s.night||0))*(1-.85*max(s.dawn||0,s.dusk||0))*(1-.9*(s.cover||0));
 out.fillStyle=grad;out.fillRect(0,0,w,h);
 out.restore()
}

const islands=[
 [-133,328,51,27],[173,367,41,26],[54,793,88,27],[-192,986,78,52],
 [551,1310,99,62],[-326,1920,212,87],[604,2450,140,101],[100,3260,232,106],
 [-1140,3950,320,153],[1684,4600,210,138],[-462,5800,398,165],[260,6230,290,130],
 [2410,7500,272,164],[-2130,9600,340,216],[1200,10120,454,258],[3080,12400,418,252],
 [3740,13400,272,140],[-1120,14790,678,335],[-3820,17930,533,277],[0,21380,950,305],
 [3100,24300,617,254]
].map(([x,v,a,b],id)=>({id,x,v,a,b,period:max(1040+id*127,2*v+220*id)}));

// A fixed local seabed map per island. Each visible scanline intersects
// the water plane at its own distance. Never shift a whole sprite vertically.
const texW=240,texH=144;
const foliage=pal('125b45 27754c 3e884d 488e52');
const shore=pal('f5deaa fff3cc 8be6d9 41d1c4 16b9bb 119eae 0b8fa5');
function texture(n){
 const map=new Uint32Array(texW*texH);
 for(let i=0;i<texW;i++){
  const u=6*((i+.5)/texW-.5);
  const bend=.38*sin(u*2+n)+.24*u*cos(n*19);
  const edge=.12*sin(u*5+n*2),shelf=.15*sin(u*6+n);
  for(let j=0;j<texH;j++){
   const v=6*((j+.5)/texH-.5),q=v+bend,grain=hash(i+j*637+n);
   const r=sqrt(u*u+q*q)+edge+.053*cos(q*7+u*8)+.034*sin(u*16+v*15)+.035*grain;
   const depth=r+.22*cos(q*3+u*3+n)+.15*sin(v*6+n);
   if(r>=1&&depth>2.32)continue;
   map[j*texW+i]=r<.81?foliage[F(grain*4)]:r<.94?shore[0]:r<1?shore[1]:
    inkA(shore[depth<1.22?2:depth<1.49?3:depth<1.79?4:depth<2.02?5:6],.82*(1-sm(1.65,2.32,depth)));
  }
 }
 return map
}
function grove(n){
 const r=rng(192+n*734),bushes=[],trees=[];
 for(let i=0;i<95;i++){
  const u=r()*1.55-.78,v=(r()-.5)*1.05-.38*sin(u*2+n)-.24*u*cos(n*19);
  bushes.push({u,v,b:2+r()*3})
 }
 for(const b of bushes)b.c=r()>.5?'#458337':'#32723d';
 for(let i=0;i<min(40,13+n*4);i++){
  const u=r()*1.52-.76,v=(r()-.5)*.77-.38*sin(u*2+n);
  const tree=art(64,72,o=>paintPalm(o,31,69,26+r()*23,21*u+(r()-.5)*9,475+i+n*43));
  trees.push({u,v,tree})
 }
 return {bushes,trees:trees.sort((a,b)=>b.v-a.v)}
}

const floorCanvas=make(1,1),floorCtx=floorCanvas.getContext('2d');
let picture,pixels;
// A chain of submerged platforms. Each island sits on a section of reef,
// so a climb reveals the lagoon without a change of coordinate system.
const banks=[
 [-5,16,3.6,5.6],[4.2,20,4.4,6.4],[-1.8,31,6.8,5.3],[-13,36,3.8,8.6],
 [10,42,6.1,10],[-6,51,7.4,11],[-21,63,5,8],[16,66,11,10],
 [1,82,9,16],[-17,98,6,13],[23,97,10,13],[-34,117,11,17],
 [6,126,12,19],[32,132,8,11],[-16,151,13,14],[29,165,15,18],
 [-46,177,9,12],[-3,193,13,21],[44,209,9,16],[-32,228,15,23],
 [20,244,10,16],[-17,278,14,22],[42,302,18,24],[-30,331,10,27],
 [9,356,17,20],[-34,390,13,17],[27,423,18,21],[-17,471,20,27],
 [38,507,12,15],[11,560,18,26],[-15,612,11,18]
].map(([x,d,a,b],i)=>({x:x*1000,d:d*1000,a:a*1000,b:b*1000,i}));
// Small satellite reefs follow two different shelves in the channels.
for(const [x,d,a,b] of [[-2.22,8.6,1.42,2.6],[2.86,10.2,1.84,2.05],
 [-.74,12.5,.94,1.42],[8.6,15,1.29,2.78],[-9.6,21,2.7,3.8],
 [-3.8,23.7,1.81,2.44],[9.7,29,2.8,5.43],[-17,22,2.1,3.2],
 [-25,47,5.2,8.6],[27,48,6.4,9.3],[-37,77,7,14],[43,88,7,12]]){
 banks.push({x:x*1000,d:d*1000,a:a*1000,b:b*1000,i:banks.length});
}
const reefMaps=[],size=224;
const reefColors=pal('0a79a2 0a94b2 14aabd 29c8c6 6ee4d3 b1f0d7 fff0bf 3d905e 226c51');
function reefMap(id){
 const data=new Uint32Array(size*size),seed=id*3.75;
 const cuts=Array.from({length:96},(_,i)=>hash(7121*id+i));
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=(i+.5)/size*2-1,v=(j+.5)/size*2-1;
  const x=u+.17*v*sin(seed)+.1*sin(v*5+seed)*(.94-u*u);
  const a=Math.atan2(v,x),r=sqrt(x*x+v*v);
  const edge=.73+.10*sin(3*a+seed)+.06*cos(5*a-seed)+.035*sin(9*a+seed);
  const grain=hash(297*j+i+111*id),fingers=sin(32*x+7*v+seed)*cos(23*v-4*x)+.5*sin(43*v+19*x);
  const q=r-edge+.018*fingers+.009*grain;
  if(q>.102)continue;
  const s=mod(a*96/(2*PI),96),k=F(s);
  const ridge=cuts[k]*(1-s+k)+cuts[(k+1)%96]*(s-k);
  const cay=.5+.5*cos(7*a+seed+.44*sin(4*a));
  const bar=.85*ridge+.24*cay+.11*cos(10*a+seed)+.06*fingers-abs(q+.038)*5.3;
  let color,alpha=1;
  if(q>.014) {color=q<.04?2:1;alpha=1-sm(.014,.102,q)}
  else if(q>-.24&&bar>.48){
   color=bar>.87?8:bar>.795?7:bar>.71?6:bar>.62?5:4;
   if(color===8&&fingers>.33)color=7;
  }else{
   // Broken reef rim, deep channels and small coral heads in the lagoon.
   const shoal=.4+.23*sin(x*11+seed+v*5)+.13*fingers+.05*grain;
   color=q>-.104&&ridge>.27?3:shoal>.79?4:shoal>.61?2:shoal>.36?1:0;
   alpha=.49+color*.12;
  }
  data[j*size+i]=inkA(reefColors[color],alpha);
 }
 return data;
}
function reefs(cam,air){
 const offset=cam.along-W*.5/cam.focus*cam.offset;
 for(const bank of banks){
  const {x,d,a,b,i}=bank;
  if(d-b>cam.limit||cam.py(min(cam.limit-cam.offset,d+b))>H+1)continue;
  const extent=(d+b+cam.offset)*W*.5/cam.focus+a;
  if(abs(x-offset)>extent)continue;
  const opacity=(1-air(d))*(1-sm(.73,1,(d-b)/cam.limit))*sm(.002,.032,cam.eye/d);
  if(opacity<.012)continue;
  const tex=reefMaps[i%11]||(reefMaps[i%11]=reefMap(i%11));
  const end=min(H,C(cam.py(d-b)+1));
  for(let y=max(0,F(cam.py(min(cam.limit-cam.offset,d+b))));y<end;y++){
   const D=cam.distance(y+.5),v=(D-cam.offset-d)/b;
   if(abs(v)>=1||y+.5<cam.horizon)continue;
   const row=F(size*(v+1)*.5)*size,scale=cam.focus/D;
   const left=W*.5+(x-cam.along-a)*scale,right=min(W,C(left+2*a*scale-.5));
   const step=size/(2*a*scale);
   for(let j=max(0,C(left-.5));j<right;j++){
    const col=tex[row+F((j+.5-left)*step)];
    if(col)pixels[y*W+j]=(col&0xffffff)|(R((col>>>24)*opacity)<<24);
   }
  }
 }
}
function shoals(cam,visible,air){
 if(!picture||picture.width!==W){
  floorCanvas.width=W;floorCanvas.height=H;
  picture=floorCtx.createImageData(W,H);pixels=new Uint32Array(picture.data.buffer)
 }
 pixels.fill(0);
 reefs(cam,air);
 const start=C(cam.horizon-.5);
 for(let y=start;y<H;y++){
  const distance=cam.distance(y+.5),v=distance-cam.offset;
  if(v<190)break;
  const mag=cam.focus/distance;
  for(const place of visible){
   const {isle:s,x,opacity}=place;
   if(abs(v-s.v)>=3*s.b)continue;
   const ty=F(texH*(.5+(v-s.v)/(6*s.b)));
   const scale=6*s.a*mag/texW;
   const left=W*.5+(x-cam.along-3*s.a)*mag;
   const end=min(W,C(left+scale*texW-.5));
   if(left>=W||end<=0)continue;
   const tex=s.map||(s.map=texture(s.id));
   for(let i=max(0,C(left-.5));i<end;i++){
    const c=tex[ty*texW+F((i+.5-left)/scale)];
    if(c)pixels[y*W+i]=(c&0xffffff)|(R((c>>>24)*opacity)<<24)
   }
  }
 }
 floorCtx.putImageData(picture,0,0);g.drawImage(floorCanvas,0,0)
}
function renderLand(cam,lit){
 const visible=[],air=WindWorld.atmosphere(cam.eye,light);
 for(let n=islands.length-1;n>=0;n--){
  const s=islands[n],k=cam.focus/(s.v+cam.offset);
  if(cam.py(s.v+s.b*3,26)>H+2)continue;
  const opacity=(1-air(s.v))*(1-sm(cam.limit,cam.limit+1750,s.v-3*s.b));
  if(opacity<.01)continue;
  const span=(W/2+4)*(s.v+cam.offset+s.b*3)/cam.focus+max(3*s.a,146);
  const first=C((cam.along-span-s.x)/s.period),last=F((cam.along+span-s.x)/s.period);
  for(let j=first;j<=last;j++)visible.push({isle:s,x:s.x+j*s.period,k,opacity});
 }
 shoals(cam,visible,air);
 for(const {isle:s,x:X,k,opacity} of visible){
  const {id:n,v:D,a:A,b:B}=s;
  const cx=cam.px(X,D),cy=cam.py(D);
  if(cx+max(A,142)*k< -12||cx-max(A,142)*k>W+12)continue;
  // Keep the thin side silhouette even when the beach is subpixel.
  const side=1-sm(.018,.15,cam.eye/D);
  if(side>.01){
   g.globalAlpha=opacity*side;
   foval(cx,cy,A*k,max(1,1.6*k),'#ffeec1');
   foval(cx,cy-1.6*k,.86*A*k,max(1,2.3*k),'#266042')
  }
  if(D>=3400){
   const weight=WindWorld.detail.coverage(D,k);
   if(weight>.025){
    // Palm canopies stay on the dry centreline used by texture().
    const count=F(A/23);
    for(let l=-count;l<=count;l++){
     const seed=hash(n*871+l*19);
     if(seed>.62+.36*WindWorld.detail.quality)continue;
     const u=.71*(l+.3*seed)/count;
     const dep=D-B*(.38*sin(u*2+n)+.24*u*cos(n*19));
     const tx=cam.px(X+A*u,dep),ty=cam.py(dep);
     const span=max(1,R((14+8*seed)*k)),rise=max(1,R((11+14*seed)*k));
     g.globalAlpha=opacity*weight*.74;
     fbox(tx-span,ty-rise,span*2,rise,'#185942');
     fbox(tx-span,ty-rise,span,1,'#58944c');
    }
   }
   continue;
  }
  if(cam.py(D+B,25)>H+2)continue;
  const plants=s.plants||(s.plants=grove(n));
  g.globalAlpha=opacity;
  for(const {u,v,b,c} of plants.bushes){
   const dep=D+B*v,x=cam.px(X+A*u,dep),y=cam.py(dep,1),size=b*k;
   if(x< -10||x>W+10||y>H+14)continue;
   foval(x,y-size*.45,size,size*.67,'#144d39');
   foval(x-.3*k,y-size*.75,size*.76,size*.49,c)
  }
  for(const {u,v,tree} of plants.trees){
   const dep=D+B*v,x=cam.px(X+A*u,dep),y=cam.py(dep,1.5),p=.42*cam.focus/(dep+cam.offset);
   if(x+32*p<0||x-32*p>W||y-69*p>H)continue;
   draw(tree,x-31*p,y-69*p,64*p,72*p)
  }
  if(n===1||n===2||n===4){
   let prev;
   for(let i=0;i<6;i++){
    const dep=D-18-i*3,x=cam.px(X-A*.7-14*i,dep),y=cam.py(dep);
    if(prev)fbox(x,y-2*k,prev-x+1,1.2*k,'#735042');
    prev=x;
    const house=sprite('bungalow'+i+lit,60,52,o=>paintBungalow(o,30,46,1,lit,i));
    if(k>1)drawReflection(house,x-10.8*k,y,21.6*k,18.72*k,.25*side,46);
    draw(house,x-10.8*k,y-16.56*k,21.6*k,18.72*k)
   }
  }
 }
 g.globalAlpha=1
}

function ocean(cam){
 const y=R(cam.horizon);
 const grad=g.createLinearGradient(0,y,0,H);
 grad.addColorStop(0,'#368fbf');
 grad.addColorStop(.33,'#1076ab');
 grad.addColorStop(.67,rgbStr(mixC('069cc0','08659b',sm(0,160,z))));
 grad.addColorStop(1,rgbStr(mixC('23bfc7','075990',sm(0,120,z))));
 g.fillStyle=grad;g.fillRect(0,y,W,H-y);
 const spark=1/(1+z*.003);
 if(spark<.025)return;
 // A row's speed is proportional to the inverse range to the water.
 for(let j=0;j<58;j++){
  const u=(j+.5)/58,wy=y+u*(H-y);
  const speed=cam.focus/cam.distance(wy);
  const stride=34+u*41,drift=t*cruise*speed;
  const first=F(drift/stride);
  for(let i=first-1;i<=first+W/stride+1;i++){
   const n=i*119+j*717;
   const x=(i+hash(n))*stride-drift;
   const length=1+hash(n+56)*u*22/(1+z*.015);
   g.globalAlpha=(.045+hash(n+54)*.28)*spark;
   fbox(x,wy+hash(n+31)*2,length,1,n%3?'#cffcff':'#034878')
  }
 }
 g.globalAlpha=1
}
function scene(out,w,h,alt,time,s={},weather={},viewer=false){
 viewWidth=w;viewHeight=h;light=s;z=max(0,alt);t=time;
 wind=Number.isFinite(weather.wind)?weather.wind:10;
 W=min(1100,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
 const cam=camera(W,H,z,t);
 const night=sat(s.night||0),cover=sat(s.cover||0),warm=max(s.dusk||0,s.dawn||0);
 const clear=(1-cover*.85)*(1-night*.72);
 const high=sm(1800,6500,z);
 ocean(cam);
 // Draw the distant sky behind the island silhouettes below cloud base.
 const low=z<110;
 if(low)WindClouds.draw(out,w,h,z,s,"water",time,wind,viewer);
 renderLand(cam,warm>.28||night>.24);
 if(z<350){
  const a=seaplaneSprite(),k=cam.focus/1080;
  g.globalAlpha=1-sm(80,350,z);
  draw(a,mod(t*29+20,W+70)-35,cam.py(1060,63)-a.height*k,a.width*k,a.height*k);
  g.globalAlpha=1
 }
 g.save();g.globalCompositeOperation='source-atop';
 const tint=(c,a)=>{if(a>.005){g.globalAlpha=a;fbox(0,0,W,H,c)}};
 tint('#8496a6',cover*.55);tint('#f87a38',.31*warm);tint('#071430',.84*night);
 tint('#759eb8',.14*sm(3800,26000,z));
 g.restore();
 out.save();out.imageSmoothingEnabled=false;
 out.drawImage(buf,0,0,w,h);out.restore()
 return low?0:WindClouds.draw(out,w,h,z,s,"water",time,wind,viewer)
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
 if(auto)alt=3000*(up-sm(28,32,q));
 const f=close(alt),pulse=sin(PI*up);
 const py=.25+.30*f-.05*pulse;
 sky(out,w,h,s,alt);
 const haze=scene(out,w,h,alt,time,s,{wind:windSpeed},true);
 plane(out,w*.48,h*py,time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.83*f);
 WindClouds.veil(out,w,h,haze);
 overlay(out,w,h,alt,time,s);

}

return {
 version:'0.4.41',
 revision:'0.4.41',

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