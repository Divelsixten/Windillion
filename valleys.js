/* Windillion 0.4.32 · Provence and Cappadocia. World dimensions in metres,
   fixed pixel buffer. Provence uses continuous earth-curvature projection
   from low sunflower flight to 32,000 m with stationary Luberon, Mont Ventoux
   and Southern Alps relief plus WindClouds depth integration. */
window.Valleys=(()=>{
'use strict';
const {sin,cos,min,max,round:R,floor:F,ceil:C,abs,sqrt,exp,PI}=Math,mod=(v,n)=>v-n*F(v/n);
const sat=v=>min(1,max(0,v));
const rand=i=>{i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
function sm(a,b,v){v=sat((v-a)/(b-a));return v*v*(3-2*v)}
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

// --- Shared V0.4.32 Earth-Curvature Projection for Provence ---
const R2=12742000,cruise=100/3.6;
const close=a=>1-sm(12,790,a);
function provCamera(w,h,alt,time){
 const near=close(alt);
 const focus=min(.96*w,1.71*h);
 const mid=h*(.25+.22*near);
 const eyeH=2.6+alt;
 const offset=16*near;
 const limit=sqrt(R2*eyeH);
 const horizon=mid+focus*2*limit/R2;
 const along=time*cruise;
 return {
  w,h,near,focus,mid,eye:eyeH,offset,limit,horizon,along,
  px(x,d){return w*.5+(x-along)*focus/(d+offset)},
  py(d,elev=0){const D=d+offset;return mid+focus*((eyeH-elev)/D+D/R2)},
  scale(d){return focus/(d+offset)},
  distance(y){
   const q=(y-mid)/focus;
   return max(.5,(q-sqrt(max(0,q*q-4*eyeH/R2)))*R2*.5-offset);
  }
 };
}

function packRGB(r,gr,b){
 return (0xff000000|(min(255,max(0,b|0))<<16)|(min(255,max(0,gr|0))<<8)|min(255,max(0,r|0)))>>>0;
}

// --- Provence Stationary World Data (Mipmapped Farmland + Macro Basin + 3D Relief) ---
let provWorld=null;
function buildMipChain(base,size){
 const mips=[base];
 let cur=base,s=size;
 while(s>64){
  const ns=s>>1,next=new Uint32Array(ns*ns);
  for(let y=0;y<ns;y++)for(let x=0;x<ns;x++){
   const i=(y*2)*s+x*2;
   const c0=cur[i],c1=cur[i+1],c2=cur[i+s],c3=cur[i+s+1];
   const r=((c0&255)+(c1&255)+(c2&255)+(c3&255))>>2;
   const gr=(((c0>>8)&255)+((c1>>8)&255)+((c2>>8)&255)+((c3>>8)&255))>>2;
   const b=(((c0>>16)&255)+((c1>>16)&255)+((c2>>16)&255)+((c3>>16)&255))>>2;
   next[y*ns+x]=(0xff000000|(b<<16)|(gr<<8)|r)>>>0;
  }
  mips.push(next);cur=next;s=ns;
 }
 return mips;
}

function makeProvWorld(){
 // 1. Stationary near/mid parcel map (1024x1024, 1 texel = 2 m => 2048 m tile)
 const S=1024,parcels=new Uint32Array(S*S);
 // Palette: sunlit sunflowers, striped Valensole lavender, golden wheat, sage olive, warm fallow, vineyard
 const kinds=[
  {a:[222,182,42],b:[248,214,62],c:[108,134,42],stripe:4,sun:true},  // sunflower field
  {a:[214,172,38],b:[242,204,56],c:[98,126,39],stripe:4,sun:true},   // deep sunflower
  {a:[126,96,166],b:[156,125,196],c:[92,69,130],stripe:3,lav:true},  // Valensole lavender
  {a:[138,108,178],b:[168,139,208],c:[102,77,140],stripe:3,lav:true},// bright lavender
  {a:[212,176,84],b:[232,198,104],c:[184,148,66],stripe:4},          // golden wheat
  {a:[114,142,60],b:[138,164,74],c:[84,112,46],stripe:5},            // olive grove
  {a:[166,154,74],b:[188,176,90],c:[124,136,56],stripe:4},           // vineyard / hay
  {a:[198,154,78],b:[218,176,98],c:[168,124,62],stripe:5}            // warm ochre loam
 ];
 for(let j=0;j<S;j++){
  const bendX=R(24*sin(j*PI/256)+11*sin(j*PI/128));
  for(let i=0;i<S;i++){
   const wx=(i+bendX)&1023;
   const wd=(j+R(20*cos(i*PI/256)+9*sin(i*PI/128)))&1023;
   // Meandering Durance-style Provençal stream every 2048 m
   const riverCenter=790+R(48*sin(i*PI/512+.4)+22*cos(i*PI/256));
   const riverDist=abs(j-riverCenter);
   if(riverDist<9){
    const bank=riverDist>6.2;
    const jit=(rand(i*17+j*1031)-.5)*10;
    const rc=bank?[188,174,132]:riverDist>4.5?[96,144,142]:[64,122,132];
    parcels[j*S+i]=packRGB(rc[0]+jit,rc[1]+jit,rc[2]+jit);
    continue;
   }
   // Irregular parcel blocks
   const gx=wx>>7,gy=wd>>6;
   const pid=gx*31+gy*137+19;
   const k=kinds[F(rand(pid)*kinds.length)];
   const lx=wx&127,ld=wd&63;
   const isRoad=(wx&255)<3||(wd&255)<3;
   const isHedge=!isRoad&&(lx<2||ld<2);
   const n=(rand(i*13+j*1021)-.5)*14;
   if(isRoad){
    parcels[j*S+i]=packRGB(232+n*.6,208+n*.6,158+n*.6);
    continue;
   }
   if(isHedge){
    const hc=rand(i*7+j*53)>.5?[62,92,42]:[82,112,48];
    parcels[j*S+i]=packRGB(hc[0]+n*.5,hc[1]+n*.5,hc[2]+n*.5);
    continue;
   }
   const orient=pid&1;
   const coord=orient?lx:ld;
   const st=coord%k.stripe;
   let c=st===0?k.c:st===1?k.b:k.a;
   // Tiny sunflower bloom sparkle or lavender tuft variation
   if(k.sun&&st===1&&rand(i*29+j*97)>.72)c=[254,226,58];
   if(k.lav&&st===1&&rand(i*37+j*83)>.76)c=[174,146,214];
   parcels[j*S+i]=packRGB(c[0]+n,c[1]+n,c[2]+n);
  }
 }
 const parcelMips=buildMipChain(parcels,S);

 // 2. Stationary macro regional map (512x512, 1 texel = 220 m => ~112 km basin, zero tiling at altitude!)
 const M=512,macro=new Uint32Array(M*M);
 const mNoise=new Float32Array(65536);
 for(let i=0;i<65536;i++)mNoise[i]=rand(i+9173)*2-1;
 function f2(x,y,size){
  const a=x/size,b=y/size,ix=F(a),iy=F(b),fx=a-ix,fy=b-iy;
  const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
  const k00=(ix&255)+((iy&255)<<8),k10=((ix+1)&255)+((iy&255)<<8);
  const k01=(ix&255)+(((iy+1)&255)<<8),k11=((ix+1)&255)+(((iy+1)&255)<<8);
  return (mNoise[k00]*(1-ux)+mNoise[k10]*ux)*(1-uy)+(mNoise[k01]*(1-ux)+mNoise[k11]*ux)*uy;
 }
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){
  const broad=f2(i,j,48),midN=f2(i+31,j+17,16),fine=f2(i+7,j+53,5);
  // Broad Rhône / Durance river valley winding through macro Provence
  const rLine=220+52*sin(i*PI/128)+26*cos(i*PI/64+1.1)+18*midN;
  const rDist=abs(j-rLine);
  let r,gr,b;
  if(rDist<3.2){
   r=74;gr=126;b=138;
  }else if(broad>.26){
   // Sunlit limestone / wheat / sunflower plateau
   r=194+midN*24+fine*10;gr=174+midN*18+fine*8;b=92+midN*14+fine*6;
  }else if(broad<-.24){
   // Pine & olive wooded hills
   r=92+midN*18+fine*8;gr=122+midN*18+fine*8;b=68+midN*12+fine*5;
  }else if(midN>.18){
   // Lavender & vineyard mosaic basin
   r=144+fine*14;gr=128+fine*10;b=138+fine*12;
  }else{
   // Warm golden Provençal patchwork
   r=168+midN*22+fine*12;gr=158+midN*18+fine*10;b=82+midN*12+fine*6;
  }
  macro[j*M+i]=packRGB(r,gr,b);
 }
 const macroMips=buildMipChain(macro,M);

 // 3. Stationary 3D Provençal Relief (foothills -> Luberon -> Mont Ventoux -> Southern Alps)
 // 256 smooth logarithmic depth slices (7.2 km .. 270 km), evaluated in ISOTROPIC world km (zero radial streaks!).
 const RL=2048,RMask=RL-1,RRows=256;
 const periodX=128000; // 128 km horizontal world period (stationary landmarks!)
 const dist=new Float32Array(RRows);
 const elev=new Uint16Array(RRows*RL);
 const mat=new Uint8Array(RRows*RL); // 0=foothill green, 1=luberon limestone, 2=ventoux/chalk, 3=alpine rock/snow
 function f2p(x,y,size){
  const a=x/size,b=y/size,ix=F(a),iy=F(b),fx=a-ix,fy=b-iy;
  const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
  const pm=((256/size)|0)-1;
  const x0=ix&pm,x1=(ix+1)&pm,y0=iy&255,y1=(iy+1)&255;
  const k00=x0+(y0<<8),k10=x1+(y0<<8),k01=x0+(y1<<8),k11=x1+(y1<<8);
  return (mNoise[k00]*(1-ux)+mNoise[k10]*ux)*(1-uy)+(mNoise[k01]*(1-ux)+mNoise[k11]*ux)*uy;
 }
 for(let j=0;j<RRows;j++){
  const D=7200*exp(j*.0142); // 7.2 km .. 270 km (leaves 0..7.2 km open for sweeping lavender & sunflower plains!)
  dist[j]=D;
  const zKm=D*.001;
  // Geographic belts by true distance from flight corridor:
  // 7.2..16 km: gentle rolling Provençal foothills & wooded Valensole hills (0..180 m)
  // 14..38 km: sculpted Luberon limestone ridges (180..920 m)
  // 28..64 km: Mont Ventoux solitary chalk dome (1,910 m at D = 44 km) + Sainte-Victoire shoulder
  // 60..270 km: Southern French Alps & Écrins massifs (900..3,250 m)
  const fFoot=sm(7200,10500,D)*(1-sm(14500,20000,D));
  const fLub=sm(13500,19500,D)*(1-sm(34000,46000,D));
  const fVenBelt=sm(26000,36000,D)*(1-sm(56000,72000,D));
  const fAlps=sm(58000,88000,D);
  const venDistZ=abs(D-44000)/15000;
  const venZ=max(0,1-venDistZ);
  for(let i=0;i<RL;i++){
   const xKm=i*periodX/(RL*1000); // true isotropic world km (0..128 km => xKm*2 in [0, 256))
   const n0=f2p(xKm*2,zKm*2,32);      // 16 km broad massifs (100% seamless periodic wrap!)
   const n1=f2p(xKm*2+31,zKm*2+17,16);// 8 km ridges
   const n2=f2p(xKm*2+9,zKm*2+53,8);  // 4 km crags
   const mBroad=.5+.5*n0,mRid=1-abs(n1);
   let h=0,kind=0;
   if(fFoot>0){
    const fh=max(0,(35+115*mBroad+45*n1+14*n2)*fFoot);
    if(fh>h){h=fh;kind=0;}
   }
   if(fLub>0){
    const lh=max(0,(160+420*mBroad+240*mRid*mBroad+95*n1+30*n2)*fLub);
    if(lh>h){h=lh;kind=1;}
   }
   if(fVenBelt>0){
    // Mont Ventoux framed right of center at start (wx ≈ +6.5 km)
    let dx=abs(i-104);if(dx>RL*.5)dx=RL-dx;
    const vx=max(0,1-dx/220);
    const dome=vx*vx*(1.35-.35*vx)*venZ*venZ;
    // Secondary Sainte-Victoire shoulder peak (left of center, wx ≈ -8 km)
    let dx2=abs(i-1920);if(dx2>RL*.5)dx2=RL-dx2;
    const sh=max(0,1-dx2/190);
    const vh=max(0,(220+320*mBroad+120*n1)*fVenBelt + 1650*dome + 560*sh*sh*venZ + 55*n2*dome);
    if(vh>h){h=vh;kind=(dome>.34&&vh>1180)?2:1;}
   }
   if(fAlps>0){
    // Broad sculpted Alpine peaks (seamless periodic wrap, no comb needles!)
    const massif=max(0,.42+.58*f2p(xKm*2+73,zKm*2+41,32));
    const crest=1-abs(f2p(xKm*2+19,zKm*2+83,16));
    const ah=max(0,(520+1680*massif*crest+540*n0+240*n1+75*n2)*fAlps);
    if(ah>h){h=ah;kind=3;}
   }
   if(h<12)h=0;
   elev[j*RL+i]=min(3600,max(0,R(h)));
   mat[j*RL+i]=kind;
  }
 }
 return {parcelMips,macroMips,RL,RMask,RRows,periodX,dist,elev,mat};
}
function getProvWorld(){
 if(!provWorld)provWorld=makeProvWorld();
 return provWorld;
}

// --- Provence 3D Terrain Rasterizer (Curved Valley Floor + Front-to-Back 3D Relief) ---
let provFrame=null,provRgba=null,provOcc=null;
function provTerrain(cam,s){
 const pw=getProvWorld();
 if(!provFrame||provFrame.width!==W||provFrame.height!==H){
  provFrame=g.createImageData(W,H);
  provRgba=new Uint32Array(provFrame.data.buffer);
  provOcc=new Int32Array(W);
 }
 provRgba.fill(0);
 provOcc.fill(H);

 const {focus,mid,eye:eyeH,offset,horizon,along}=cam;
 const halfW=W*.5;
 const yStart=max(0,F(horizon));
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 // Clear Mediterranean air haze tone (subtle, never whiteout!)
 const hazeR=166+warm*46-cover*32,hazeG=198+warm*10-cover*30,hazeB=214-warm*48-cover*22;

 // Pass 1: Continuous Earth-Curved Provence Valley Floor (y = floor(horizon) .. H-1)
 // Shares exact spherical earth limb curvature with WindClouds at high altitude
 const dipPx=horizon-mid;
 const colLimb=provOcc;
 for(let x=0;x<W;x++){
  const u=(x-halfW)/focus;
  colLimb[x]=mid+dipPx*sqrt(1+u*u);
 }
 for(let y=yStart;y<H;y++){
  const d=cam.distance(y);
  const D=d+offset;
  if(D>cam.limit+800)continue;
  const step=D/focus; // metres per pixel
  // Pick anti-shimmer mip level for parcel map (1 texel = 2 m at mip 0)
  const texPerPx=step*.5;
  let mip=0;
  if(texPerPx>8)mip=4;else if(texPerPx>4)mip=3;else if(texPerPx>2)mip=2;else if(texPerPx>1)mip=1;
  const pArr=pw.parcelMips[mip],pSize=1024>>mip,pMask=pSize-1,pScale=.5/(1<<mip);
  // Blend smoothly into non-repeating macro basin map above 4.5 km
  const macroMix=sm(3800,24000,D);
  let mMip=0;
  const mTexPerPx=step/220;
  if(mTexPerPx>4)mMip=3;else if(mTexPerPx>2)mMip=2;else if(mTexPerPx>1)mMip=1;
  const mArr=pw.macroMips[mMip],mSize=512>>mMip,mMask=mSize-1,mScale=(1/220)/(1<<mMip);

  const pRow=(F(D*pScale)&pMask)*pSize;
  const mRow=(F(D*mScale)&mMask)*mSize;
  const nearSoil=1-sm(2,14,d);
  // Physical distance haze scaled to horizon limit so high-altitude ground stays richly legible!
  const fogFar=max(155000,cam.limit*.92);
  const fog=sm(8500,fogFar,D)*.66;
  const invFog=1-fog;
  const rowOff=y*W;
  let wx=along-halfW*step;
  for(let x=0;x<W;x++,wx+=step){
   if(y<colLimb[x])continue;
   let c=pArr[pRow+(F(wx*pScale)&pMask)];
   let r=c&255,gr=(c>>8)&255,b=(c>>16)&255;
   if(macroMix>0){
    const mc=mArr[mRow+(F(wx*mScale)&mMask)];
    const u=1-macroMix;
    r=r*u+(mc&255)*macroMix;
    gr=gr*u+((mc>>8)&255)*macroMix;
    b=b*u+((mc>>16)&255)*macroMix;
   }
   if(nearSoil>0){
    // Lush textured sunflower leaf canopy right beneath the foreground stems
    const n=(c&15)*1.2;
    const u=1-nearSoil;
    r=r*u+(52+n)*nearSoil;
    gr=gr*u+(84+n)*nearSoil;
    b=b*u+(28+n*.5)*nearSoil;
   }
   provRgba[rowOff+x]=(0xff000000|(R(b*invFog+hazeB*fog)<<16)|(R(gr*invFog+hazeG*fog)<<8)|R(r*invFog+hazeR*fog))>>>0;
  }
 }
 provOcc.fill(H);

 // Pass 2: Front-to-back stationary 3D Relief (Foothills, Luberon, Mont Ventoux, Southern Alps)
 // Shares exact earth curvature + lateral horizon dip with WindClouds!
 const {RL,RMask,RRows,periodX,dist,elev,mat}=pw;
 const maxRange=sqrt(R2*(eyeH+3500))+6000;
 const idxPerM=RL/periodX;
 // Stepped pixel palettes for crisp hand-crafted look
 const palFoot=[[72,102,52],[92,124,58],[116,144,68],[144,162,78],[172,174,88]];
 const palLub=[[80,104,108],[102,126,120],[128,146,128],[156,166,136],[184,186,146]];
 const palChalk=[[162,180,192],[188,202,208],[216,224,224],[238,242,235],[248,250,242]];
 const palAlps=[[78,108,144],[98,128,162],[122,150,180],[162,184,204],[228,236,242]];
 const pals=[palFoot,palLub,palChalk,palAlps];

 for(let j=0;j<RRows;j++){
  const D=dist[j];
  if(D>maxRange)break;
  const k=focus/(D+offset);
  const baseY=mid+k*(eyeH+(D+offset)*(D+offset)/R2);
  if(baseY-3600*k>=H)continue;
  const step=(D+offset)/focus; // m/px
  const row=j*RL,prevRow=max(0,j-1)*RL;
  const fogFarR=max(165000,cam.limit*.95);
  const fog=sm(12000,fogFarR,D)*.68;
  const invFog=1-fog;
  const latFactor=(D+offset)/(R2*focus);
  for(let x=0;x<W;x++){
   const occ=provOcc[x];
   if(occ<=0)continue;
   const dxPx=x-halfW;
   const latDrop=dxPx*dxPx*latFactor;
   const yBase=min(H,R(baseY+latDrop));
   const wx=along+dxPx*step;
   const q=wx*idxPerM;
   const ix=F(q),frac=q-ix;
   const i0=ix&RMask,i1=(ix+1)&RMask;
   const h0=elev[row+i0],h1=elev[row+i1];
   const h=h0+(h1-h0)*frac;
   if(h<=0){
    if(yBase<occ)provOcc[x]=yBase;
    continue;
   }
   const yTop=max(0,R(baseY+latDrop-h*k));
   const yEnd=min(occ,yBase);
   if(yTop>=yEnd)continue;

   const kind=mat[row+i0];
   const pal=pals[kind];
   const slopeX=(elev[row+((i0+3)&RMask)]-elev[row+((i0-3)&RMask)]);
   const slopeZ=(h-elev[prevRow+i0]);
   const lit=2.1+slopeX/(38+abs(slopeX))*1.9-slopeZ/(120+abs(slopeZ))*.65;
   const shadeIdx=min(4,max(0,R(lit)));
   const col=pal[shadeIdx];
   const span=max(1,yBase-yTop);
   for(let y=yTop;y<yEnd;y++){
    const rel=(y-yTop)/span; // 0 at summit, 1 at foot
    let r=col[0],gr=col[1],b=col[2];
    // Mont Ventoux chalk summit & Alpine snowcaps near top crest
    if(kind===2&&rel<.46&&shadeIdx>=2){
     const ck=palChalk[min(4,shadeIdx+1)];r=ck[0];gr=ck[1];b=ck[2];
    }else if(kind===3&&h>2150&&rel<.30&&shadeIdx>=2){
     r=234;gr=241;b=246;
    }else if(y===yTop&&shadeIdx>=2){
     r=min(255,r+14);gr=min(255,gr+14);b=min(255,b+10);
    }else if(rel>.58){
     // Subtle valley mist near ridge base
     const bm=(rel-.58)*1.15;
     r=r*(1-bm*.35)+hazeR*(bm*.35);
     gr=gr*(1-bm*.35)+hazeG*(bm*.35);
     b=b*(1-bm*.35)+hazeB*(bm*.35);
    }
    provRgba[y*W+x]=(0xff000000|(R(b*invFog+hazeB*fog)<<16)|(R(gr*invFog+hazeG*fog)<<8)|R(r*invFog+hazeR*fog))>>>0;
   }
   provOcc[x]=yTop;
  }
 }
 g.putImageData(provFrame,0,0);
}

// --- World-Anchored Midground Provençal Landmarks (Farmhouses, Villages, Cypress Windbreaks) ---
function provLandmarks(cam){
 if(z>2600)return;
 const {focus,along}=cam;
 // Fixed distance bands in stationary world metres (far -> near)
 const bands=[
  {d:1450,step:420,seed:191,village:true},
  {d:920,step:310,seed:277,village:true},
  {d:560,step:220,seed:389,village:false},
  {d:340,step:155,seed:503,village:false},
  {d:195,step:118,seed:641,village:false},
  {d:112,step:86,seed:773,village:false}
 ];
 for(const band of bands){
  const d=band.d,k=cam.scale(d);
  const y=cam.py(d,0);
  if(y<cam.horizon-2||y>H+24)continue;
  // Scale factor calibrated to farm()/provCypress() pixel sizes
  const fk=k*.175;
  if(fk<.10)continue;
  const span=(W*.5+60)/k;
  const i0=F((along-span)/band.step)-1,i1=F((along+span)/band.step)+1;
  const fade=1-sm(1000,2600,z);
  g.globalAlpha=fade*(1-sm(900,1900,d)*.42);
  for(let i=i0;i<=i1;i++){
   const seed=i*97+band.seed;
   const wx=(i+.18+.64*rand(seed))*band.step;
   const x=cam.px(wx,d);
   if(x<-42||x>W+42)continue;
   const r=rand(seed+17);
   if(r>.54){
    // Classic Provençal stone farmhouse + cypress windbreak
    farm(x,y,fk*1.15,seed);
    if(band.village&&r>.82){
     farm(x+14*fk,y+1,fk*.95,seed+33);
     // Tiny limestone bell-tower accent in hillside hamlets
     const tw=max(1,R(2.5*fk)),th=max(3,R(9.5*fk));
     box(x-6*fk,y-th,tw,th,'#ebd3a1');
     box(x-6*fk,y-th-max(1,R(1.6*fk)),tw,max(1,R(1.6*fk)),'#b84d30');
    }
   }else if(r>.18){
    // Row of 3-5 Mediterranean cypress trees along a field border
    const cnt=3+F(rand(seed+41)*3);
    for(let j=0;j<cnt;j++){
     provCypress(x+(j-cnt*.5)*4.5*fk,y+(j%2)*.5,fk*(1.05+rand(seed+j*7)*.4),seed+j*13);
    }
   }else{
    // Sunlit olive grove cluster
    for(let j=0;j<4;j++){
     const ox=x+(j-1.5)*5*fk,or=max(1,2.6*fk);
     oval(ox,y-or*.7,or*1.2,or*.78,'#4f6e3c');
     oval(ox-or*.3,y-or,or*.7,or*.45,'#7a9952');
    }
   }
  }
 }
 g.globalAlpha=1;
}

// --- Cappadocia Legacy Helpers (Preserved Intact for id === 'mosaic') ---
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
function slots(d,step,margin,seed,fn,move=0){
 const k=focal/d,span=(W*.5+margin)/k,offset=cam-move;
 for(let i=F((offset-span)/step)-1;i<=(offset+span)/step+1;i++){
  const n=i+seed,x=W*.5+((i+.75*rand(n))*step-offset)*k;
  if(x>=-margin&&x<=W+margin)fn(x,hy+eye*k,k,n)
 }
}
function provCypress(x,y,k,n){
 const h=(11+rand(n+5)*6)*k;
 if(h<2.2||y-h>H||y<0)return;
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
     const ix=mod(v,1536);
     box(ix,b,1,152-b,color)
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
function sunShadow(cam,s){
 if(z>=22||s.night>.85)return;
 const env=window.V16env?.state?.(),sun=env?max(-1,min(1,2*(env.minute-env.rise)/max(1,env.set-env.rise)-1)):0;
 const a=attitude||{x:.48,roll:0,pitch:0,yaw:0,zoom:1.66};
 const len=min(2.65,a.zoom*min(W*.0032,2.052))*(1-.3*sm(0,22,z));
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
 const sy=cam.py(13.5,1.2);
 g.globalAlpha=.56*(1-sm(1,22,z))*(1-(s.cover||0)*.8)*(1-(s.night||0));
 draw(shadeBuffer,W*a.x-175+sx*(28+z*4.5),sy-77,350,154);
 g.globalAlpha=1
}

// Stationary world-projected foreground sunflowers (0–140 m altitude),
// shrinking naturally via focus/d right into the raycasted sunflower parcels.
function meadow(cam,s){
 if(z>160)return;
 const wakeScale=1-sm(0,52,z);
 const planeX=W*(attitude?.x??.48);
 const nearScale=1/(1+z*.02);
 const leadPx=max(44,122*nearScale),trailSpan=max(120,375*nearScale);
 // World distances from 52 m down to -11.5 m (between camera and glider!) so sunflowers fill right to screen bottom!
 const rows=[52,44,37,31,26,21.5,17.8,14.6,12.0,9.8,8.0,6.5,5.0,3.6,2.2,.8,-1.0,-3.0,-5.0,-7.0,-9.0,-11.0];
 const altFade=1-sm(85,160,z);
 for(let r=0;r<rows.length;r++){
  const d=rows[r];
  if(d+cam.offset<3.2)continue;
  const k=cam.scale(d); // px per metre at this world distance
  const yBase=cam.py(d,0);
  const maxH=2.45*k; // tall Provençal sunflower (~2.45 m including foreground scale)
  if(yBase-maxH>H+18)continue;
  if(yBase<cam.horizon+1||maxH<2.4)continue;
  const rowAlpha=altFade*sm(2.4,6.2,maxH);
  g.globalAlpha=rowAlpha;
  const worldStep=max(.62,min(2.6,1.08+d*.028));
  const useMini=maxH<11.5;
  const rowWake=wakeScale*(.45+.55*sm(38,6,d));
  const span=(W*.5+54)/k;
  const i0=F((cam.along-span)/worldStep)-1,i1=F((cam.along+span)/worldStep)+1;
  for(let i=i0;i<=i1;i++){
   const n=i+519*(r+24),phase=rand(n+120);
   const wx=(i+.72*rand(n))*worldStep;
   const x=cam.px(wx,d);
   if(x<-52||x>W+52)continue;
   const height=maxH*(.74+.32*phase);
   if(useMini){provMiniFlower(x,yBase,height,n);continue;}
   const gust=sin(i*.42+r*.74-t*3.1)+.5*sin(t*4+phase*6);
   const wave=(1+min(2,wind/11))*gust;
   let wakeBend=0,squash=0,dip=0;
   if(rowWake>.01){
    const dx=planeX-x;
    if(dx>-leadPx){
     const trail=(dx+leadPx)/trailSpan;
     const frontBow=dx<0?(1-sm(0,leadPx,-dx))*3.4:0;
     const press=sm(0,.28,trail);
     const recovery=exp(-max(0,trail-.32)*.56);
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
 sunShadow(cam,s);
 const wake=1-sm(0,18,z);
 if(wake>0){
  const petalY=cam.py(11,1.6);
  for(let i=0;i<155;i++){
   const age=mod(t*(.71+rand(i)*.42)+rand(i+17),1);
   const x=W*.48-age*410+sin(i+age*10)*16;
   const y=petalY+(rand(i+47)-.45)*36-(68+rand(i+32)*64)*sin(age*PI*.85);
   g.globalAlpha=wake*sm(0,.13,age)*(1-sm(.63,1,age));
   box(x,y,i%3?2:4+sin(age*17+i)*2,i%3?1:3,i%3?'#ffed87':'#ffb815')
  }
  g.globalAlpha=1;
 }
}

// Eroded tuff (Cappadocia).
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

function sky(out,w,h,s,alt){
 if(alt>=13000)return;
 const dawn=max(s.dusk||0,s.dawn||0),night=s.night||0;
 const grad=out.createLinearGradient(0,0,0,h*.62);
 grad.addColorStop(0,'#378ac2');grad.addColorStop(.54,'#8bcde0');grad.addColorStop(1,'#f8e2ba');
 out.save();
 out.globalAlpha=(1-sm(2400,13000,alt))*(1-night)*(1-dawn)*(1-(s.cover||0));
 out.fillStyle=grad;out.fillRect(0,0,w,h);out.restore();
}

function scene(out,w,h,id,alt,time,s={},weather={},viewer=false){
 cap=id==='mosaic';
 if(cap&&alt>=2850)return 0;
 W=min(1000,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
 t=time;z=max(0,alt);wind=Number(weather.wind)||0;
 if(cap){
  const rise=sm(0,1750,z);
  eye=4.3+z*.46;cam=t*32;hy=213-59*rise+max(0,z-1750)*.1;focal=278-64*rise;
  ranges();hills();valley(s,weather);
  g.save();g.globalCompositeOperation='source-atop';
  function tint(color,a){if(a>0){g.globalAlpha=min(1,a);box(0,0,W,H,color)}}
  tint('#ffdfb6',.22*rise);tint('#52556b',.42*s.cover);tint('#fc7022',.31*max(s.dusk,s.dawn));tint('#0c1739',.83*s.night);
  g.restore();
  out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1-sm(1950,2850,z);
  out.drawImage(buf,0,0,w,h);out.restore();
  return 0;
 }
 // Provence V0.4.32 continuous earth-curvature world (0..32,000 m)
 const pCam=provCamera(W,H,z,t);
 const low=z<240;
 if(low&&typeof WindClouds!=='undefined')WindClouds.draw(out,w,h,z,s,'crop',time,wind,viewer);
 provTerrain(pCam,s);
 provLandmarks(pCam);
 meadow(pCam,s);
 g.save();g.globalCompositeOperation='source-atop';
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const tint=(color,a)=>{if(a>.004){g.globalAlpha=min(1,a);box(0,0,W,H,color)}};
 tint('#636b7d',.44*cover);tint('#f8742b',.28*warm);tint('#091636',.84*night);
 tint(night>.45?'#132645':'#9ec0d8',.22*sm(5500,28000,z));
 g.restore();
 out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1;
 out.drawImage(buf,0,0,w,h);out.restore();
 return low||typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,z,s,'crop',time,wind,viewer);
}
function update(id,on,dt,still){
 if(id!==previous||on&&!playing)clock=0;
 else if(id&&!still)clock+=min(.05,max(0,dt));
 previous=id;playing=on
}
function show(out,time,w,h,s,id,alt,auto,windSpeed){
 const isCap=id==='mosaic';
 const q=mod(time,34),up=auto?sm(5,27,q):0;
 if(auto)alt=(isCap?1900:8000)*(up-sm(29,34,q));
 const f=close(alt),pulse=sin(PI*up);
 attitude=null;
 sky(out,w,h,s,alt);
 const haze=scene(out,w,h,id,alt,time,s,{wind:windSpeed},true);
 Kilimanjaro.plane(out,w*.48,h*(.26+.205*f-.05*pulse),time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.66*f);
 if(!isCap&&typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,haze);
}
return {pose:a=>attitude=a,revision:'0.4.32',sky,scene,show,close,update,get time(){return clock},plane:(...a)=>Kilimanjaro.plane(...a),framing:(...a)=>Kilimanjaro.framing(...a)}
})();
