/* Windillion 0.4.35 · Immergrüner Nadelwald (ENF) — High-Density Revision.
   World coordinates in metres: x along flight path, d depth into screen, y up.
   - High-density depth strips matching Provence/Tokyo cadence (no green vertical bands).
   - At 0 m altitude, flies very low (6.5 m above water) and indefinitely over a wide,
     sparkling turquoise highland river (y = 200 m) with natural forest clearings,
     layered conifers, directional shadows, boulders, drifting mist and wildlife.
   - Choreographed cliff reveal on first lift (alt >= 18 m): guaranteed 2.8 s showcase
     (0–0.8 s approach brink, 0.8–1.6 s river drops away, 1.6–2.8 s waterfall, mist &
     valley revealed) regardless of answer rarity (3.0 s vs 4.8 s) or reduced-motion,
     then blends smoothly to the exact earned altitude up to 32,000 m.
   - Exports cameraEye() so WindClouds shares the exact same camera altitude (0 m offset).
   - Only invalidates near cliff strips (d <= 820 m) on trigger — zero full-cache stalls. */
window.EvergreenForest=(()=>{
'use strict';
const {sin,cos,min,max,round:R,floor:F,ceil:C,abs,sqrt,exp,PI}=Math;
const mod=(v,n)=>v-n*F(v/n);
const sat=v=>min(1,max(0,v));
const sm=(a,b,v)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)};
const rand=i=>{
 i=Math.imul(i|0,0x45d9f3b);
 i=Math.imul(i^(i>>>16),0x7feb352d);
 i=Math.imul(i^(i>>>15),0x846ca68b);
 return ((i^(i>>>16))>>>0)/4294967296;
};
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const packRGB=(r,g,b)=>(0xff000000|(min(255,max(0,b|0))<<16)|(min(255,max(0,g|0))<<8)|min(255,max(0,r|0)))>>>0;

const R2=12742000;
const CRUISE=100/3.6;
const PLATEAU_Y=200;
const REVISION='0.4.35';
const BAND_SIZE=1024,MASK=BAND_SIZE-1;
const CLIFF_DISSOLVE_MAX=820; // Only rows <= 820 m depend on cliffX (zero full-cache flush!)

// Deterministic value-noise lattice
const LATTICE=new Float32Array(65536);
for(let i=0;i<65536;i++)LATTICE[i]=rand(i+19477)*2-1;
function tNoise(x,y,s){
 x/=s;y/=s;
 const i=F(x),j=F(y),a=i+373*j;
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return (LATTICE[a&65535]*(1-x)+LATTICE[(a+1)&65535]*x)*(1-y)+
        (LATTICE[(a+373)&65535]*(1-x)+LATTICE[(a+374)&65535]*x)*y;
}
function fbm(x,y,s){
 return tNoise(x,y,s)*.56+tNoise(x+97,y-43,s*.47)*.29+tNoise(x-31,y+173,s*.22)*.15;
}

// Persistent module state
const buf=make(640,360);
const g=buf.getContext('2d');
let W=640,H=360;
let frameImg=null,rgba=null,occ=null;
let clock=0,playing=false,wasOn=false,wind=0,attitude=null;

// Choreographed first-ascent cliff state (guarantees waterfall reveal even on 100-pt 3.0 s climb!)
let gameCliffX=null;
let transitionT=0;      // advances 0 -> 5+ s once triggered (ignores reduce-motion freeze!)
let cliffTriggered=false;
let lastRealTime=0;
let cacheCliffKey='NONE';

// Silhouette bands shared with WindClouds for exact behind-ridge cloud clipping
const silhouettes=Array.from({length:28},(_,i)=>({range:480*1.245**i,edge:null}));
function cloudBand(metres){
 let j=silhouettes.length-1;
 while(j>=0&&silhouettes[j].range>metres)j--;
 return j;
}
function clipClouds(ctx,w,h,band){
 if(band<0)return;
 const cut=silhouettes[band].edge;
 if(!cut||cut.length!==W)return;
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,h);
 let last=H;
 for(let x=W-1;x>=0;x--){
  if(cut[x]===last)continue;
  const xx=(x+1)*w/W;
  ctx.lineTo(xx,last*h/H);last=cut[x];ctx.lineTo(xx,last*h/H);
 }
 ctx.lineTo(0,last*h/H);ctx.closePath();ctx.clip();
}
function saveEdge(i){
 const b=silhouettes[i];
 if(b.edge?.length!==W)b.edge=new Int32Array(W);
 b.edge.set(occ);
}

// Lush Pacific Northwest evergreen palette (0..31)
const PAINTS=[
 [20,46,38],   // 0 deep under-canopy shadow
 [28,62,48],   // 1 dark fir forest
 [38,84,58],   // 2 classic evergreen canopy
 [52,106,68],  // 3 sunlit Douglas fir
 [68,124,74],  // 4 warm cedar/pine crown
 [44,88,82],   // 5 cool blue-spruce ridge
 [78,112,60],  // 6 mossy forest floor / fern bed
 [106,136,70], // 7 sunlit meadow clearing
 [132,146,82], // 8 golden lichen / dry grass glade
 [48,88,78],   // 9 misty valley forest floor
 [18,86,108],  // 10 deep highland river
 [32,122,142], // 11 clear emerald-teal river
 [64,164,174], // 12 shallow turquoise riffle
 [138,210,210],// 13 bright river current streak
 [140,136,120],// 14 gravel shingle bar
 [68,74,76],   // 15 wet shoreline stone
 [40,46,54],   // 16 dark wet basalt cliff
 [66,72,78],   // 17 cool granite cliff mid
 [98,100,98],  // 18 weathered granite rib
 [138,132,118],// 19 sunlit granite ledge
 [54,88,54],   // 20 cliff moss shelf
 [82,118,64],  // 21 bright moss ledge
 [138,206,220],// 22 waterfall ice-cyan sheet
 [218,242,246],// 23 waterfall white cascade
 [246,252,254],// 24 bright foam / spray crest
 [208,224,232],// 25 snow-dusted pine / frost
 [42,78,86],   // 26 mid-far forested ridge
 [66,108,122], // 27 far blue-teal forested hill
 [122,86,58],  // 28 timber cabin wall
 [96,52,44],   // 29 cedar shingle roof
 [148,128,96], // 30 sandy trail / driftwood
 [18,32,38]    // 31 deep gorge / cliff shadow
];

// Material × Shade × Fog lookup table
const paintTable=new Uint32Array(64*32*32);
let lutKey='';
function rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark){
 const key=`${fogR|0},${fogG|0},${fogB|0},${R(snowAmt*10)},${R(wetDark*10)}`;
 if(key===lutKey)return;
 lutKey=key;
 for(let fog=0;fog<64;fog++){
  const f=fog/63;
  const fm=f*f*(1.28-.28*f);
  for(let m=0;m<32;m++){
   const src=PAINTS[m];
   const isWater=(m>=10&&m<=13)||(m>=22&&m<=24);
   const isFoliage=(m>=0&&m<=5)||m===26||m===27;
   const isCliff=(m>=16&&m<=21);
   const dust=snowAmt*(isFoliage?.50:m===6||m===7||m===8?.62:isCliff?.18:0);
   const wet=isWater?1:(1-wetDark*(isCliff?.22:.10));
   for(let sh=0;sh<32;sh++){
    const a=sh-15;
    const v=1+a*.034;
    let r=(src[0]*v+a*1.5)*wet;
    let gr=(src[1]*v+a*.9)*wet;
    let b=(src[2]*v-a*.4)*wet;
    if(dust>0){
     const l=(sh>14?1:.84)*dust;
     r=r*(1-l)+224*l;gr=gr*(1-l)+234*l;b=b*(1-l)+242*l;
    }
    paintTable[fog*1024+m*32+sh]=packRGB(
     r*(1-fm)+fogR*fm,
     gr*(1-fm)+fogG*fm,
     b*(1-fm)+fogB*fm
    );
   }
  }
 }
}
rebuildLUT(158,194,202,0,0);

// --- Shared Earth-Curvature Camera (also exported to WindClouds!) ---
const close=a=>1-sm(12,790,a);

// Wide curved horseshoe escarpment centered at river (d=42) exposing the sheer basalt wall
// and roaring waterfall in dramatic broad 3/4 view across center-right of the screen!
function cliffCurveOffset(d){
 return 22*sin((d-42)/130)+10*sin((d-42)/55)+16*tNoise(d,191,220)+.42*max(0,d-54)+.22*max(0,d-220);
}
function cliffXAt(d,baseCliffX){
 if(baseCliffX===null)return 1e9;
 return baseCliffX+cliffCurveOffset(d);
}
// Dissolves smoothly inside d <= 820 m so far horizon strips NEVER depend on cliffX!
function plateauEnvelope(d){
 return 1-sm(420,CLIFF_DISSOLVE_MAX,d);
}

// Wide plateau highland river directly underneath the 0 m opening glider (no near wall blocking view!)
function plateauRiverD(x){
 return 34+11*sin(x/180+.4)+5*sin(x/78-.3)+4*tNoise(x,31,145);
}
function plateauRiverHalfW(x){
 return 48+6*sin(x/135)+4*tNoise(x,77,100);
}

// Endless lower valley branching river network (sculpted valleys visible up to 32,000 m!)
function mainValleyRiverD(x,baseCliffX){
 const dx=max(0,x-(baseCliffX??0));
 return 78+76*sin(dx/310+.2)+34*sin(dx/135-.6)+115*tNoise(x,412,560)+dx*.055;
}
function sideValleyRiverD(x,baseCliffX){
 const dx=max(0,x-(baseCliffX??0));
 return 420+220*sin(dx/610+1.4)+92*sin(dx/240+.8)+190*tNoise(x,881,780)+dx*.095;
}
function farValleyRiverD(x,baseCliffX){
 const dx=max(0,x-(baseCliffX??0));
 return 1950+720*sin(dx/1420-.7)+320*sin(dx/520+1.1)+460*tNoise(x,1291,1400);
}

// Exact camera eye height shared between terrain AND WindClouds (0.0 m mismatch!)
function computeEyeHeight(alt,along,baseCliffX,tTrans,isViewer){
 const lowStart=6.5;
 if(baseCliffX===null){
  // Infinite ultra-low flight above the glistening highland plateau river
  return PLATEAU_Y+lowStart+min(alt,40)*.14;
 }
 if(!isViewer&&cliffTriggered&&tTrans<5.2){
  // Choreographed reveal curve (independent of 3.0 s vs 4.8 s answer duration!):
  // 0.0–0.8 s: hug low river toward cliff edge
  // 0.8–1.6 s: river drops away beneath the plane
  // 1.6–2.6 s: frame waterfall, mist plumes & endless valley below
  // 2.6–5.2 s: blend smoothly up to the exact earned HUD altitude!
  const approach=sm(0,.9,tTrans);
  const liftReveal=sm(.9,2.6,tTrans);
  const holdEye=PLATEAU_Y+lowStart+12*approach+44*liftReveal;
  const targetEye=max(holdEye,alt+lowStart);
  const blendToEarned=sm(2.6,5.2,tTrans);
  return holdEye+(targetEye-holdEye)*blendToEarned;
 }
 const c0=cliffXAt(42,baseCliffX);
 const overEdge=sm(-20,40,along-c0);
 const plateauEye=PLATEAU_Y+lowStart+alt*.14;
 const valleyBase=PLATEAU_Y+lowStart+min(alt,210)*.14+max(0,alt-210);
 const highBlend=sm(215,520,alt);
 return max(lowStart,plateauEye+(valleyBase-plateauEye)*max(overEdge,highBlend));
}

function cameraEye(alt,time,viewer=false){
 const z=max(0,alt);
 const activeCliff=viewer?(window.__enfTourCliff!==undefined?window.__enfTourCliff:165):gameCliffX;
 return computeEyeHeight(z,time*CRUISE,activeCliff,transitionT,viewer);
}

function enfCamera(w,h,alt,time,baseCliffX,viewer){
 const near=close(alt);
 const focus=min(.96*w,1.71*h);
 const mid=h*(.25+.21*near);
 const along=time*CRUISE;
 const eye=computeEyeHeight(alt,along,baseCliffX,transitionT,viewer);
 // Tie offset to actual height above terrain so near rows never blow up into vertical stripes!
 const lowRel=1-sm(14,520,max(0,eye-PLATEAU_Y));
 const offset=15*max(near,lowRel);
 const limit=sqrt(R2*eye);
 const horizon=mid+focus*2*limit/R2;
 return {
  w,h,near,focus,mid,eye,offset,limit,horizon,along,
  px(x,d){return w*.5+(x-along)*focus/(d+offset)},
  py(d,elev=0){const D=d+offset;return mid+focus*((eye-elev)/D+D/R2)},
  scale(d){return focus/(d+offset)},
  baseCliffX
 };
}

// --- High-Density Depth Strips (dense near/mid where stripes occur, lean far horizon!) ---
function makeRows(){
 const list=[];
 for(let d=1.2;d<320000;){
  const dx=max(.65,min(280,(d+18)/460));
  list.push({
   d,dx,first:1,last:0,high:-1e9,
   h:new Float32Array(BAND_SIZE),
   col:new Uint8Array(BAND_SIZE),
   shade:new Int8Array(BAND_SIZE),
   detail:new Uint8Array(BAND_SIZE)
  });
  d+=(d+18)*(d<60?.045:d<220?.018:d<2400?.014:d<14000?.016:d<55000?.018:.028);
 }
 return list;
}
let rows=null;

// Targeted near-only invalidation: rows > 820 m NEVER change when cliffX latches!
function invalidateNearCliff(key){
 if(key===cacheCliffKey)return;
 cacheCliffKey=key;
 if(!rows)return;
 for(let j=0;j<rows.length;j++){
  const r=rows[j];
  if(r.d>CLIFF_DISSOLVE_MAX)break;
  r.first=1;r.last=0;r.high=-1e9;
 }
}

// Pure deterministic world terrain sampler at (x, d)
function samplePoint(r,i,baseCliffX){
 const p=i&MASK,d=r.d,x=i*r.dx;
 const hasCliff=baseCliffX!==null&&d<=CLIFF_DISSOLVE_MAX;
 // CRITICAL: d > CLIFF_DISSOLVE_MAX ALWAYS evaluates the lower valley (env = 0) so
 // warmRegion() and invalidateNearCliff() NEVER disagree — zero green wall seam & zero full-cache flush!
 const env=d<=CLIFF_DISSOLVE_MAX?(hasCliff?plateauEnvelope(d):1):0;
 const cX=hasCliff?cliffXAt(d,baseCliffX):1e9;
 const toCliff=x-cX;
 const farSmooth=sm(2000,6500,d);

 const nBroad=fbm(x,d,1150);
 const nMid=d<12000?fbm(x+317,d-211,290):0;
 const nFine=d<2200?tNoise(x-89,d+413,62):0;
 const clearing=d<3800?tNoise(x+612,d-391,175):-0.2; // natural meadow clearings so forest breathes!
 const grain=rand(i*31+R(d*7)*97+13);

 let height=0,tone=2,bias=0,prop=0;

 if(env>.01&&(!hasCliff||toCliff<0)){
  // --- UPPER HIGHLAND PLATEAU (y = 200 m * env) ---
  const pY=PLATEAU_Y*env;
  const rCenter=plateauRiverD(x);
  const rHalf=plateauRiverHalfW(x);
  const distRiver=abs(d-rCenter);
  const edgeBank=distRiver-rHalf;
  if(edgeBank<0){
   height=pY;
   // Perturb lip distance so whitewater rapids break organically toward the waterfall brink!
   const lipPerturb=toCliff+tNoise(x,d,22)*13+tNoise(x*.4,d*.7,9)*6;
   const lipFast=hasCliff?sm(-46,-2,lipPerturb):0;
   const depthFrac=sat(-edgeBank/rHalf);
   // Smooth gentle water surface (no chunky color blocks!)
   const ripple=tNoise(x*.18,d*.48,14)+.42*tNoise(x*.46,d*1.05,5.5);
   if(lipFast>.60)tone=ripple>.05?24:23;
   else if(lipFast>.20)tone=ripple>.14?23:22;
   else if(depthFrac<.14&&ripple>.18)tone=13;
   else if(depthFrac<.28||ripple>.48)tone=12;
   else if(depthFrac>.68)tone=10;
   else tone=11;
   bias=R(ripple*2.8+lipFast*3);
  }else if(edgeBank<13){
   const bankRise=sm(0,13,edgeBank);
   height=pY+bankRise*3.4+max(0,nFine)*1.1*bankRise;
   tone=bankRise<.42?(grain>.45?15:14):grain>.34?6:20;
   bias=R(nFine*3+(bankRise<.25?-1:0));
   if(bankRise>.48&&d>18&&d<420&&grain>.94)prop=4;
   else if(edgeBank>3.0&&edgeBank<7.5&&d>22&&d<240&&grain>.993)prop=7;
  }else{
   const rise=sm(12,210,edgeBank);
   const shoreRamp=sm(12,68,edgeBank); // eliminates the vertical green terrace wall!
   const backHills=sm(210,640,d)*(36+54*max(0,nBroad+.35)+26*max(0,nMid+.2));
   const terrace=rise*20+(max(0,nMid)*22+max(0,nFine)*6)*shoreRamp;
   height=pY+3.4*env+(terrace+backHills)*env;
   if(hasCliff&&toCliff>-14&&edgeBank<24){
    const notch=sm(24,5,edgeBank);
    height-=notch*max(0,height-pY-3.0*env);
   }
   const isGlade=clearing>.34&&edgeBank>22&&d>32&&d<650;
   const patch=tNoise(x,d,165);
   if(isGlade){
    tone=clearing>.54?8:7;
    bias=R(nFine*2+1);
    if(grain>.95)prop=4;
    else if(grain>.93&&d>45)prop=1;
   }else{
    tone=patch<-.28?0:patch<-.04?1:patch<.24?2:patch<.52?3:4;
    if(edgeBank<26&&grain>.60)tone=6;
    bias=R(nMid*3.5+(farSmooth<.5?(grain*1.5-.75):0));
    if(d>16&&d<1650&&(!hasCliff||toCliff<-6)){
     // Quantized world-space tree cells give individual conifer silhouettes & breathing room!
     const cellSz=d<240?9:d<650?14:22;
     const cx=F(x/cellSz),cd=F(d/cellSz);
     const ox=x-cx*cellSz-cellSz*.5,od=d-cd*cellSz-cellSz*.5;
     const cellHash=rand(cx*197+cd*389+17);
     const jitX=(rand(cx*53+cd*131+7)-.5)*cellSz*.48;
     const jitD=(rand(cx*97+cd*71+29)-.5)*cellSz*.48;
     const nearCell=abs(ox-jitX)<r.dx*.75&&abs(od-jitD)<max(1.2,cellSz*.35);
     const keepProb=clearing<-.18?.62:clearing<.18?.48:.32;
     if(nearCell&&cellHash<keepProb)prop=1+(abs(cx+cd)%3);
     else if(edgeBank>24&&edgeBank<62&&d>65&&d<280&&nearCell&&cellHash>.984)prop=5;
     else if(nearCell&&cellHash>.965&&d>40&&d<360)prop=8;
    }
   }
  }
  if(hasCliff&&toCliff>-12&&edgeBank>=0){
   const brink=sm(-12,-1.5,toCliff);
   tone=brink>.25?(grain>.5?16:17):edgeBank<6?15:tone;
  }
 }else if(hasCliff&&env>.02&&toCliff<18){
  // --- STEEP 200 m SHEER STONE CLIFF & WIDE WATERFALL CHUTE ---
  const tDrop=sm(0,18,toCliff);
  const rCenter=plateauRiverD(cX);
  const rHalf=plateauRiverHalfW(cX)*1.45;
  const inChute=abs(d-rCenter)<rHalf;
  const inSide=abs(d-250)<20;
  const topH=PLATEAU_Y*env+(inChute?0:3.4+max(0,nMid)*16+sm(210,1300,d)*48*env);
  height=topH*(1-tDrop*tDrop);
  if(inChute||inSide){
   tone=tDrop>.82?24:tDrop>.10?(grain>.42?23:22):24;
   bias=R(3+grain*2);
  }else{
   const band=(R(height/16)+R(tNoise(x,d,28)*2))&3;
   tone=band===0?16:band===1?17:band===2?18:19;
   if(tDrop>.82&&grain>.55)tone=20;
   bias=R((nFine-.1)*4);
  }
 }else{
  // --- ENDLESS LOWER EVERGREEN VALLEY (sculpted rolling hills + wide river delta!) ---
  const hillNoise=fbm(x-213,d+67,2250);
  const ridgeNoise=fbm(x+891,d-512,5600);
  const spurNoise=d>1800?1-abs(tNoise(x+950*ridgeNoise,d+1100*nBroad,3400)):0;
  const farNoise=d>2400?fbm(x-1500,d+1120,14500):0;
  const distScale=sm(190,2200,d);
  const farScale=sm(2600,19500,d);
  const midHills=distScale*(72+215*max(0,hillNoise+.36)+110*max(0,nMid+.2));
  const sculptedRidges=sm(3800,16000,d)*(180*spurNoise+240*max(0,ridgeNoise+.30));
  const farRanges=farScale*(160+420*max(0,ridgeNoise+.35)+310*max(0,farNoise+.32));
  const gentleRoll=(max(0,nMid+.22)*30+max(0,nFine+.1)*7)*(1-farSmooth*.65);

  const refCliff=baseCliffX!==null&&d<=CLIFF_DISSOLVE_MAX?baseCliffX:0;
  const rMainD=mainValleyRiverD(x,refCliff);
  const rMainW=40+28*sm(200,1800,d)+18*tNoise(x,21,360);
  const dMain=abs(d-rMainD);
  const rSideD=sideValleyRiverD(x,refCliff);
  const rSideW=48+46*sm(400,3200,d);
  const dSide=abs(d-rSideD);
  const rFarD=farValleyRiverD(x,refCliff);
  const rFarW=145+75*tNoise(x,331,1100);
  const dFar=abs(d-rFarD);

  const poolDist=hasCliff?Math.hypot((x-(cX+40))*1.0,(d-plateauRiverD(cX))*.75):999;
  const inPool=hasCliff&&poolDist<76;

  const valleyMask=min(
   sm(rMainW,rMainW+160,dMain),
   sm(rSideW,rSideW+210,dSide),
   d>1000?sm(rFarW,rFarW+520,dFar):1
  );
  // Subtle lower-slope boost for mid-distance forested ridges so they sit beautifully behind the plateau!
  const midBackLift=d>820?sm(820,2600,d)*110:0;
  height=inPool?0:(gentleRoll+midHills+sculptedRidges+farRanges+midBackLift)*(0.06+0.94*valleyMask);

  if(inPool){
   height=0;
   tone=poolDist<44?(grain>.36?24:23):(poolDist<60?13:11);
   bias=R(poolDist<44?3:1);
  }else if(dMain<rMainW||dSide<rSideW||(d>1000&&dFar<rFarW)){
   const edgeFrac=dMain<rMainW?dMain/rMainW:dSide<rSideW?dSide/rSideW:dFar/rFarW;
   height=0;
   const glint=d<12000?tNoise(x*.06,d*.18,26):0;
   tone=glint>.46?13:edgeFrac>.76?12:edgeFrac>.34?11:10;
   bias=R(glint*2.4);
  }else if(dMain<rMainW+12||dSide<rSideW+16){
   height=1.6+max(0,nFine)*1.5;
   tone=grain>.45?14:6;
   bias=R(nFine*2);
  }else{
   const canopyPatch=fbm(x,d,farSmooth>.5?2800:460);
   const isGlade=clearing>.36&&height<95&&d>60&&d<3400;
   if(d>5800){
    tone=height>560?27:canopyPatch<-.18?5:canopyPatch<.16?26:27;
    bias=R(canopyPatch*5+spurNoise*2);
   }else if(isGlade){
    tone=clearing>.56?8:7;
    bias=R(nFine*2);
   }else if(height>340&&d>2000){
    tone=canopyPatch>.10?26:5;
    bias=R(canopyPatch*5);
   }else{
    tone=canopyPatch<-.28?0:canopyPatch<-.04?1:canopyPatch<.26?2:canopyPatch<.52?3:4;
    if(height<26&&canopyPatch>.46&&d<3600)tone=7;
    bias=R(canopyPatch*4+(farSmooth<.5?(grain-.5)*1.5:0));
   }
   if(d>24&&d<1800&&height<340){
    const cellSz=d<280?10:d<750?16:28;
    const cx=F(x/cellSz),cd=F(d/cellSz);
    const cellHash=rand(cx*197+cd*389+29);
    const keepProb=isGlade?.12:clearing<-.15?.52:.38;
    if(abs(x-cx*cellSz-cellSz*.5)<r.dx*.75&&cellHash<keepProb)prop=1+(abs(cx+cd)%3);
    else if(height<16&&dMain>rMainW+18&&dMain<rMainW+70&&d<1300){
     const ch=rand(F(x/95)*313+F(d/95)*571);
     if(ch>.986)prop=5;
    }else if(height>95&&height<260&&d>320&&d<1800){
     const lh=rand(F(x/220)*619+F(d/220)*227);
     if(lh>.992)prop=6;
    }
   }
  }
 }

 r.h[p]=height;
 r.high=max(r.high,height);
 r.col[p]=tone;
 r.shade[p]=bias;
 r.detail[p]=prop;
}

function cacheStrip(r,a,b,baseCliffX){
 const from=r.first,to=r.last;
 if(a>=from&&b<=to)return;
 const empty=a>to||b<from;
 if(empty){r.first=a;r.last=b}
 else{
  r.first=min(a,from);r.last=max(b,to);
  if(r.last-r.first>=BAND_SIZE-1){
   if(a<from)r.last=a+BAND_SIZE-2;else r.first=b-BAND_SIZE+2;
  }
 }
 if(empty){for(let i=a;i<=b;i++)samplePoint(r,i,baseCliffX)}
 else{
  for(let i=a;i<from;i++)samplePoint(r,i,baseCliffX);
  for(let i=to+1;i<=b;i++)samplePoint(r,i,baseCliffX);
 }
}

const glows=[];

// Directional cast shadow + layered conifer / boulder / cabin / lookout / snag / elk stamper
function stampProp(x,y,kind,k,seed,time,night,snowAmt,d){
 if(x<-18||x>=W+18||y<-4||y>=H+32)return;
 const r0=rand(seed),r1=rand(seed+37);
 const sway=kind<=3?sin(time*1.35+seed*.37)*min(2.0,max(0,.55*k*(.6+wind*.04))):0;
 if(kind>=1&&kind<=3){
  const baseM=kind===3?22:kind===2?17:13;
  const h=min(56,max(2,R(baseM*k*(.76+.46*r0))));
  if(h<2)return;
  const halfW=max(1,R(h*(kind===3?.24:kind===2?.29:.35)));
  const tiers=h>28?5:h>14?4:3;
  // Subtle directional grounded shadow extending right-downward (sun upper-left)
  if(night<.65&&d<1100){
   const shCol=packRGB(18,38,32);
   const sw=max(2,R(halfW*1.15));
   if(y>=0&&y<H){
    for(let dx=1;dx<=sw;dx+=1){
     const xx=x+dx;if(xx>=0&&xx<W&&!rgba[y*W+xx])rgba[y*W+xx]=shCol;
    }
   }
  }
  const trunkH=max(1,R(h*.09));
  const trunkW=max(1,R(halfW*.12));
  const tCol=packRGB(56,40,30);
  for(let j=0;j<trunkH;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(trunkW/2);dx<=F(trunkW/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(!rgba[off])rgba[off]=tCol;
   }
  }
  // 4 distinct conifer species hues for natural texture
  const sp=(seed&3);
  const hueShift=(r1-.5)*12+(sp===0?-8:sp===1?8:0);
  const fogF=sat(sm(160,3600,d)*.62);
  const fR=148,fG=184,fB=192;
  const blend=(cR,cG,cB)=>packRGB(
   (cR+hueShift*.4)*(1-fogF)+fR*fogF,
   (cG+hueShift*.9)*(1-fogF)+fG*fogF,
   (cB+(sp===0?10:-2)-hueShift*.2)*(1-fogF)+fB*fogF
  );
  const cDark=blend(18,42,34),cMid=blend(32,74,52),cLit=blend(58,112,70),cSnow=blend(218,230,238);
  for(let tier=0;tier<tiers;tier++){
   const f0=tier/tiers,f1=min(1,f0+1.45/tiers);
   const tyTop=R(y-h+h*.92*f0);
   const tyBot=R(y-h+h*.92*f1);
   const span=max(1,tyBot-tyTop);
   const maxTw=max(1,R(halfW*(.30+.78*f1)));
   const lean=R(sway*(1-f0));
   for(let j=0;j<=span;j++){
    const yy=tyTop+j;if(yy<0||yy>=H)continue;
    const q=j/span;
    const notch=(j===span&&tier<tiers-1)?.78:1;
    const tw=max(0,R(maxTw*q*notch));
    const rowOff=yy*W;
    for(let dx=-tw;dx<=tw;dx++){
     const xx=x+lean+dx;if(xx<0||xx>=W)continue;
     const off=rowOff+xx;if(rgba[off])continue;
     if(snowAmt>.25&&q<.42&&dx<tw*.45&&rand(seed+tier*17+dx)>(.68-snowAmt*.45))rgba[off]=cSnow;
     else if(j===span)rgba[off]=cDark;
     else if(dx<-tw*.22&&q<.78)rgba[off]=cLit;
     else if(dx>tw*.32)rgba[off]=cDark;
     else rgba[off]=cMid;
    }
   }
  }
  return;
 }
 if(kind===4){
  const rw=min(10,max(2,R(3.0*k*(.7+.5*r0)))),rh=min(6,max(1,R(1.8*k*(.7+.4*r1))));
  const cTop=packRGB(142,138,128),cMid=packRGB(88,92,94),cDark=packRGB(52,56,60),cMoss=packRGB(64,98,58);
  for(let j=0;j<rh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   const step=R(rw*(1-(j/(rh+.6))*0.55-(rand(seed+j*7)>.65?.15:0)));
   for(let dx=-step;dx<=step;dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    rgba[off]=j===rh-1?(dx<0?cMoss:cTop):dx>step*.35?cDark:cMid;
   }
  }
  return;
 }
 if(kind===5){
  const bw=min(14,max(4,R(7.5*k))),bh=min(8,max(2,R(3.8*k))),rh=min(6,max(2,R(2.8*k)));
  const cWall=packRGB(122,86,58),cShade=packRGB(78,56,42),cRoof=packRGB(92,48,42),cRoofLit=packRGB(130,68,54);
  for(let j=1;j<=bh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(bw/2);dx<=F(bw/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    rgba[off]=dx>bw*.18?cShade:cWall;
   }
  }
  for(let j=0;j<=rh;j++){
   const yy=y-bh-j;if(yy<0||yy>=H)continue;
   const tw=R((bw*.62)*(1-j/(rh+.6)));
   for(let dx=-tw;dx<=tw;dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    rgba[off]=dx<0?cRoofLit:cRoof;
   }
  }
  const wx=x-F(bw*.16),wy=y-max(1,R(bh*.55));
  if(wx>=0&&wx<W&&wy>=0&&wy<H){
   rgba[wy*W+wx]=packRGB(255,212,116);
   if(night>.25)glows.push({x:wx,y:wy,r:min(4,max(2,R(1.6*k))),kind:'cabin'});
  }
  if(bh>=3&&d<400){
   const sx=x+F(bw*.25)+R(sin(time*1.3+seed)*2),sy=y-bh-rh-2-R(mod(time*5+seed,8));
   if(sx>=0&&sx<W&&sy>=0&&sy<H)glows.push({x:sx,y:sy,r:2,kind:'smoke'});
  }
  return;
 }
 if(kind===6){
  const th=min(22,max(4,R(12*k))),cabW=min(8,max(3,R(4.2*k))),cabH=min(6,max(2,R(3.2*k)));
  const cLeg=packRGB(78,56,42),cCab=packRGB(142,118,86),cRoof=packRGB(76,54,48);
  for(let j=1;j<=th;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   const spread=max(1,R(cabW*.68*(1-j/th*.35)));
   for(const s of [-1,1]){
    const xx=x+s*spread;if(xx>=0&&xx<W&&!rgba[yy*W+xx])rgba[yy*W+xx]=cLeg;
   }
  }
  for(let j=0;j<cabH;j++){
   const yy=y-th-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(cabW/2);dx<=F(cabW/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(!rgba[off])rgba[off]=j===cabH-1?cRoof:cCab;
   }
  }
  const by=y-th-cabH-1;
  if(by>=0&&by<H&&x>=0&&x<W){
   if(night>.2&&mod(time+r0*4,1.8)<.9)glows.push({x,y:by,r:3,kind:'beacon'});
   else if(night>.25)glows.push({x,y:y-th-1,r:2,kind:'cabin'});
  }
  return;
 }
 if(kind===7){
  const eh=min(6,max(2,R(2.5*k))),ew=min(9,max(3,R(4.0*k)));
  const cBody=packRGB(92,66,46),cDark=packRGB(56,38,28);
  for(let j=1;j<=eh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(ew/2);dx<=F(ew/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    if(j===1&&abs(dx)<ew*.28)continue;
    const off=yy*W+xx;if(!rgba[off])rgba[off]=dx>ew*.2?cDark:cBody;
   }
  }
  const hx=x+F(ew*.5),hy=y-eh-1;
  if(hx>=0&&hx<W&&hy>=0&&hy<H&&!rgba[hy*W+hx])rgba[hy*W+hx]=cDark;
  return;
 }
 if(kind===8){
  // Weathered dead conifer snag for natural forest texture
  const sh=min(26,max(4,R(14*k)));
  const cSnag=packRGB(92,82,72);
  for(let j=0;j<sh;j++){
   const yy=y-j;if(yy>=0&&yy<H&&x>=0&&x<W&&!rgba[yy*W+x])rgba[yy*W+x]=cSnag;
  }
 }
}

// Explicit vertical sheer basalt/granite wall & WIDE roaring multi-ribbon waterfall!
// Never hard-cut at 1,150 m — fades naturally by distance up to 5,200 m!
const sprayPlumes=[];
function drawCliffAndWaterfall(cam,s,time,baseCliffX,snowAmt,alt){
 sprayPlumes.length=0;
 if(baseCliffX===null||alt>5200)return;
 const {focus,mid,eye,along,offset}=cam;
 const half=W*.5;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const fogR=night>.45?22:warm>.25?208*(1-cover*.22):162-cover*28;
 const fogG=night>.45?38:warm>.25?150*(1-cover*.16):194-cover*22;
 const fogB=night>.45?64:warm>.25?122*(1-cover*.10):202-cover*16;
 const dMin=24,dMax=min(760,cam.limit);
 const steps=104;
 const pts=[];
 for(let i=0;i<=steps;i++){
  const f=i/steps;
  const d=dMin+(dMax-dMin)*(f*f*.68+f*.32);
  const env=plateauEnvelope(d);
  if(env<.08)continue;
  const wx=cliffXAt(d,baseCliffX);
  const D=d+offset;if(D<8)continue;
  const k=focus/D;
  const sx=half+(wx-along)*k;
  const rC=plateauRiverD(wx),rH=plateauRiverHalfW(wx)*1.52;
  const inMain=abs(d-rC)<rH;
  const lipH=PLATEAU_Y*env+(inMain?0:3.5+max(0,fbm(wx+317,d-211,260))*16*env);
  const lat=(sx-half)*(sx-half)*D/(R2*focus);
  const syTop=mid+focus*((eye-lipH)/D+D/R2)+lat;
  const syBot=mid+focus*(eye/D+D/R2)+lat;
  pts.push({d,wx,sx,syTop,syBot,env});
 }
 const altFade=1-sm(1900,5200,alt);
 const seenX=new Uint8Array(W);
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i],b=pts[i+1];
  const x0=R(min(a.sx,b.sx)),x1=R(max(a.sx,b.sx));
  if(x1<0||x0>=W||x1-x0>190)continue;
  const span=max(1,x1-x0);
  const dMid=(a.d+b.d)*.5;
  const fogF=sat(sm(180,2600,dMid)*.72);
  const flip=a.sx>b.sx;
  for(let x=max(0,x0);x<=min(W-1,x1);x++){
   if(seenX[x])continue;
   seenX[x]=1;
   const u=flip?1-(x-x0)/span:(x-x0)/span;
   const yTop=max(0,R(a.syTop+(b.syTop-a.syTop)*u));
   const yBot=min(H-1,R(a.syBot+(b.syBot-a.syBot)*u));
   if(yBot<=yTop+2)continue;
   const wallH=yBot-yTop;
   const wxCol=a.wx+(b.wx-a.wx)*u;
   const rC=plateauRiverD(wxCol),rH=plateauRiverHalfW(wxCol)*1.68;
   const fMain=abs(dMid-rC)/rH;
   const fSide=abs(dMid-250)/26;
   const fallCol=fMain<1||fSide<1;
   const colLit=sin(wxCol*.16+dMid*.09)*.5+.5;
   const ribNoise=tNoise(wxCol*.22,dMid*.22,2.4);
   const speed=time*2.8;
   for(let y=yTop;y<=yBot;y++){
    const idx=y*W+x;
    const vf=(y-yTop)/wallH;
    let cr,cg,cb;
    if(fallCol){
     const streak=tNoise(x*.38,vf*12-speed*2.0,1.6);
     const fine=tNoise(x*.95+9,vf*22-speed*3.2,1.3);
     const edgeDark=fMain<1?sm(.74,1.0,fMain):sm(.70,1.0,fSide);
     const foam=vf<.11||vf>.80||streak>.08||fine>.34;
     if(vf<.08||vf>.82){cr=240;cg=248;cb=252;}
     else if(foam){cr=214+28*sat(fine);cg=238+14*sat(fine);cb=246+8*sat(fine);}
     else{cr=88-24*edgeDark;cg=168-30*edgeDark;cb=190-26*edgeDark;}
     if(edgeDark>.45&&vf>.11&&vf<.80){cr*=.78;cg*=.84;cb*=.90;}
    }else{
     const wetEdge=(fMain<1.32||fSide<1.45)?.64:1;
     const strata=vf*11+ribNoise*2.2;
     const band=F(strata)&3;
     const crack=(x+F(ribNoise*8))%13===0&&vf>.08;
     const moss=(band===3&&vf>.05&&vf<.62&&ribNoise>-.15)||(vf<.09&&colLit>.24);
     if(moss){
      const ml=colLit*.22;cr=48+ml*38;cg=84+ml*48;cb=46+ml*22;
     }else if(crack){cr=28;cg=34;cb=42;}
     else{
      const base=band===0?52:band===1?72:band===2?96:124;
      const lit=base*(.76+.40*colLit)*wetEdge;
      cr=lit*1.02;cg=lit*1.00;cb=lit*1.05;
     }
     if(snowAmt>.25&&vf<.10&&band>1){cr=224;cg=234;cb=242;}
     const sprayCool=sm(.74,1.0,vf)*.34;
     cr=cr*(1-sprayCool)+148*sprayCool;
     cg=cg*(1-sprayCool)+180*sprayCool;
     cb=cb*(1-sprayCool)+190*sprayCool;
    }
    rgba[idx]=packRGB(cr*(1-fogF)+fogR*fogF,cg*(1-fogF)+fogG*fogF,cb*(1-fogF)+fogB*fogF);
   }
   if(fallCol&&x%5===0){
    const phase=mod(time*(.7+.4*rand(x+31))+rand(x*7),1);
    sprayPlumes.push({
     x:x+R(sin(time*1.4+x)*3),
     y:yBot-R(wallH*(.02+.14*phase)),
     r:min(20,max(4,R(wallH*(.06+.08*phase)))),
     a:(.40+.22*sin(phase*PI))*altFade*(1-fogF*.5)
    });
   }
  }
 }
}

// --- Main Terrain Sweep (High-Density Front-to-Back + Textured Strip Fill!) ---
function drawTerrain(cam,s,time,snowAmt,wetDark,alt){
 if(!rows)rows=makeRows();
 const cKey=cam.baseCliffX===null?'NONE':`C${R(cam.baseCliffX)}`;
 invalidateNearCliff(cKey);
 if(!frameImg||frameImg.width!==W||frameImg.height!==H){
  frameImg=g.createImageData(W,H);
  rgba=new Uint32Array(frameImg.data.buffer);
  occ=new Int32Array(W);
 }
 rgba.fill(0);occ.fill(H);glows.length=0;

 const {focus,mid,eye,along,offset,horizon,baseCliffX}=cam;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const high=sm(4200,15000,alt);
 const fogR=(night>.45?22:warm>.25?212*(1-cover*.25):162-cover*30)*(1-high*.42)+(night>.45?10:108)*high*.42;
 const fogG=(night>.45?38:warm>.25?152*(1-cover*.18):194-cover*24)*(1-high*.42)+(night>.45?24:152)*high*.42;
 const fogB=(night>.45?64:warm>.25?122*(1-cover*.1):202-cover*16)*(1-high*.42)+(night>.45?52:184)*high*.42;
 rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark);

 const half=W*.5;
 const maxD=sqrt(R2*(eye+1950));
 let lowest=H,band=0;

 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d;
  if(d>maxD)break;
  while(band<silhouettes.length&&d>=silhouettes[band].range)saveEdge(band++);
  const D=d+offset,k=focus/D;
  if(D<2.8)continue;
  const base=mid+eye*k+focus*D/R2;
  const ceilMax=d<120?PLATEAU_Y+45:d<1400?PLATEAU_Y+140:d<6000?740:1280;
  if(base-k*(ceilMax+30)>H+2)continue;
  const step=1/(k*r.dx),start=along/r.dx-half*step;
  cacheStrip(r,F(start)-3,C(start+step*W)+3,baseCliffX);
  const pad=d<12||d>4600?0:30;
  if(base-k*(r.high+pad)>lowest+2)continue;
  if(j%16===0){
   lowest=0;
   for(let x=0;x<W;x++)if(occ[x]>lowest)lowest=occ[x];
  }
  const lat=D/(R2*focus);
  const fogBase=sm(0,2400,d)*.14+sm(1600,12000,d)*.24+sm(9000,45000,d)*.28+sm(30000,170000+eye*8,d)*.34;
  const weatherHaze=s.kind==='fog'?.42*sm(10,1400,d):cover*.12*sm(800,18000,d);
  const fog=min(63,R(63*sat(fogBase+weatherHaze)));
  const baseInk=fog*1024;
  const rh=r.h,cols=r.col,detail=r.detail,shade=r.shade;
  const waterShift=time*2.6;

  for(let x=0;x<W;x++){
   const end=occ[x];if(!end)continue;
   const q=start+x*step,i=F(q),v=q-i,p=i&MASK;
   const elev=rh[p]+(rh[(i+1)&MASK]-rh[p])*v;
   const top=max(0,R(base+lat*(x-half)*(x-half)-elev*k));
   if(!pad&&top>=end)continue;
   const idx=(i+(v>.5?1:0))&MASK;
   const det=detail[idx];
   if(det&&F(q+.5)!==F(q-step+.5)&&top<=end+26*k){
    stampProp(x,top,det,k,F(q+.5)*53+31*j,time,night,snowAmt,d);
   }
   if(top>=end)continue;
   const slope=(rh[(idx+1)&MASK]-rh[(idx-1)&MASK])/(2*r.dx);
   const light=d<18000?R(9*slope/(.28+abs(slope))):R(5*slope/(.36+abs(slope)));
   let tone=cols[idx];
   const isWater=tone>=10&&tone<=13;
   // Fast smooth river shimmer without per-pixel tNoise
   let shimmer=0;
   if(isWater&&d<1100){
    const phase=sin((i*r.dx-waterShift*14)*.085+d*.17)+cos((i*r.dx-waterShift*9)*.19-d*.28);
    shimmer=R(phase*1.1);
   }else if(tone===22||tone===23){
    if(mod(R(d+time*40),12)<3)tone=24;
   }
   const level=min(31,max(0,15+shade[idx]+shimmer+(isWater?0:light)));
   const span=end-top;
   if(span<=1){
    const off=top*W+x;
    if(!rgba[off])rgba[off]=paintTable[baseInk+tone*32+level];
   }else if(d>=12000){
    // Smooth atmospheric fill at long distance avoids vertical pixel striping in high-alt/space views!
    const col=paintTable[baseInk+tone*32+level];
    for(let y=top,off=y*W+x;y<end;y++,off+=W)if(!rgba[off])rgba[off]=col;
   }else{
    // Fast 2D screen-space dithered gradient fill breaks up vertical strip banding!
    const toneBase=baseInk+tone*32;
    const xh=Math.imul(x,374761393);
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(!rgba[off]){
      const ao=isWater?0:y===top?1:(y-top)*3>span*2?-1:0;
      const h2=Math.imul(xh^Math.imul(y,668265263),1274126177)>>>28;
      const facet=h2>12?1:h2<3?-1:0;
      rgba[off]=paintTable[toneBase+max(0,min(31,level+ao+facet))];
     }
    }
   }
   occ[x]=top;
  }
 }
 while(band<silhouettes.length)saveEdge(band++);

 const hCol=packRGB(fogR,fogG,fogB);
 for(let x=0;x<W;x++){
  const hy=max(0,min(H,R(mid+(horizon-mid)*sqrt(1+((x-half)/focus)**2))));
  for(let y=hy;y<occ[x];y++){
   const off=y*W+x;
   if(!rgba[off])rgba[off]=hCol;
  }
 }

 drawCliffAndWaterfall(cam,s,time,baseCliffX,snowAmt,alt);

 g.putImageData(frameImg,0,0);
}

// Soft waterfall spray plumes, subtle glider shadow on river, drifting mist & eagles
function drawAtmosphereAndProps(cam,s,time,alt){
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const fogKind=s.kind==='fog'?1:0;

 // Subtle aircraft shadow over the plateau river during ultra-low opening flight!
 if(alt<38&&night<.65&&cover<.75&&cam.baseCliffX===null){
  const shA=(1-sm(8,38,alt))*(1-cover*.7)*.28;
  g.save();g.globalAlpha=shA;g.fillStyle='#0c262c';
  const sx=R(W*(attitude?.x??.48))+8,sy=R(H*.68);
  g.fillRect(sx-26,sy,52,2);g.fillRect(sx-12,sy-1,24,4);
  g.restore();
 }

 // Billowing clustered pixel-art waterfall mist plumes
 if(sprayPlumes.length){
  g.save();
  const mistCol=night>.5?'#6482a2':warm>.3?'#f2ccb2':'#e6f4f6';
  g.fillStyle=mistCol;
  for(let i=0;i<sprayPlumes.length;i++){
   const p=sprayPlumes[i];
   g.globalAlpha=p.a*(1-.35*night)*.65;
   for(let puff=0;puff<3;puff++){
    const ox=p.x+(puff-1)*R(p.r*.52);
    const oy=p.y-(puff===1?R(p.r*.32):0);
    const rw=max(2,R(p.r*(puff===1?.68:.50)));
    const rh=max(2,R(rw*.58));
    for(let j=-rh;j<=rh;j++){
     const dx=R(rw*sqrt(max(0,1-(j/(rh+.5))**2)));
     g.fillRect(ox-dx,oy+j,dx*2+1,1);
    }
   }
  }
  if(night<.2&&cover<.55&&warm<.45&&sprayPlumes.length>3){
   const midP=sprayPlumes[F(sprayPlumes.length*.5)];
   const rCols=['rgba(255,140,120,.22)','rgba(255,220,120,.22)','rgba(140,240,160,.20)','rgba(120,200,255,.22)'];
   for(let k=0;k<4;k++){
    g.fillStyle=rCols[k];
    const rad=16+k*3;
    for(let a=0;a<20;a++){
     const ang=-PI*.88+a*PI*.036;
     g.fillRect(R(midP.x+8+cos(ang)*rad),R(midP.y-8+sin(ang)*rad),2,2);
    }
   }
  }
  g.restore();
 }

 // Soft tapered drifting valley mist wisps
 if(alt<3800){
  const mistVis=(1-sm(1200,3800,alt))*(.18+.28*cover+.38*fogKind);
  const mistCol=night>.5?'#486688':warm>.3?'#ecc8ac':'#dbecee';
  g.save();g.fillStyle=mistCol;
  const count=fogKind?11:6;
  for(let i=0;i<count;i++){
   const yFrac=.52+rand(i*17+3)*.40;
   const y=R(H*yFrac);
   const span=R(68+rand(i*31+9)*110);
   const x=mod(R(rand(i*11)*W+time*(8+rand(i+4)*6)-cam.along*.26),W+span*2)-span;
   const bh=max(2,R(3+rand(i*19)*4*(1+fogKind*.8)));
   g.globalAlpha=mistVis*(.16+.20*rand(i+7));
   g.fillRect(x,y,span,bh);
   g.globalAlpha*=.68;
   g.fillRect(x+R(span*.14),y-2,R(span*.72),2);
   g.fillRect(x+R(span*.28),y+bh,R(span*.44),2);
  }
  g.restore();
 }

 // Soaring eagles / herons
 if(alt<950){
  const birdVis=1-sm(550,950,alt);
  g.save();g.fillStyle=night>.5?'#1e2d42':'#222c30';g.globalAlpha=.78*birdVis;
  for(let b=0;b<3;b++){
   const bx=mod(R(W*.82+b*135-time*(18+b*4)-cam.along*.12),W+120)-60;
   const by=R(H*(.22+b*.08)+sin(time*1.8+b*2.1)*8);
   const flap=sin(time*5.2+b*2.7);
   const wy=R(flap*3);
   g.fillRect(bx-1,by,3,1);
   g.fillRect(bx-4,by-wy,3,1);g.fillRect(bx+2,by-wy,3,1);
   g.fillRect(bx-6,by-wy-(flap>0?1:0),2,1);g.fillRect(bx+5,by-wy-(flap>0?1:0),2,1);
  }
  g.restore();
 }
}

function drawPostGlows(s){
 if(!glows.length)return;
 const night=sat(s.night||0);
 g.save();
 for(let i=0;i<glows.length;i++){
  const p=glows[i];
  const r=min(4,p.r);
  if(p.kind==='smoke'){
   g.globalAlpha=.22*(1-night*.5);
   g.fillStyle='#cbd6da';
   g.fillRect(p.x-r,p.y-1,r*2+1,2);
  }else if(p.kind==='beacon'){
   g.globalAlpha=.38*night;
   g.fillStyle='#ff4848';
   for(let dy=-r;dy<=r;dy++){
    const dx=F(sqrt(max(0,r*r-dy*dy)));
    g.fillRect(p.x-dx,p.y+dy,dx*2+1,1);
   }
   g.globalAlpha=.98;
   g.fillStyle='#ffc4ba';
   g.fillRect(p.x,p.y,1,1);
  }else if(p.kind==='cabin'){
   g.globalAlpha=.32*night;
   g.fillStyle='#ffac46';
   for(let dy=-r;dy<=r;dy++){
    const dx=F(sqrt(max(0,r*r-dy*dy)));
    g.fillRect(p.x-dx,p.y+dy,dx*2+1,1);
   }
   g.globalAlpha=.98;
   g.fillStyle='#ffebb0';
   g.fillRect(p.x,p.y,1,1);
  }
 }
 g.restore();
}

function sky(out,w,h,s,alt){
 if(alt>=13500)return;
 const dawn=max(s.dusk||0,s.dawn||0),night=sat(s.night||0),cover=sat(s.cover||0);
 const grad=out.createLinearGradient(0,0,0,h*.64);
 grad.addColorStop(0,'#2c74a4');
 grad.addColorStop(.52,'#7db7c4');
 grad.addColorStop(1,'#cfe0d8');
 out.save();
 out.globalAlpha=(1-sm(2600,13500,alt))*(1-night)*(1-dawn)*(1-cover*.85);
 out.fillStyle=grad;out.fillRect(0,0,w,h);
 out.restore();
}

// Idle warmup across visible rows
let warming=0;
function warmRegion(deadline){
 if(!rows)rows=makeRows();
 const until=performance.now()+5;
 while(warming<rows.length&&deadline.timeRemaining()>1&&performance.now()<until){
  const r=rows[warming++];
  if(r.d>140000)break;
  if(r.last<r.first){
   const w=C(.54*(r.d+16)/r.dx)+4;
   cacheStrip(r,-w,w,null);
  }
 }
 if(warming<rows.length&&rows[warming].d<140000)window.requestIdleCallback(warmRegion);
}
if(typeof window!=='undefined'&&window.requestIdleCallback){
 window.requestIdleCallback(warmRegion);
}

// --- Main Scene Entry Point ---
function scene(out,w,h,alt,time,s={},weather={},viewer=false){
 W=min(760,max(1,R(360*w/h)));H=360;
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;
 g.clearRect(0,0,W,H);
 const z=max(0,alt);
 wind=Number(weather.wind)||0;
 const snowAmt=s.kind==='snow'?1:0;
 const wetDark=(s.kind==='rain'||s.kind==='storm')?1:0;

 let activeCliffX=null;
 if(viewer){
  activeCliffX=window.__enfTourCliff!==undefined?window.__enfTourCliff:165;
 }else{
  if(!cliffTriggered&&z>=18){
   cliffTriggered=true;
   transitionT=0;
   // Place cliff 38 m ahead (~1.35 s to river brink) so the waterfall & drop appear immediately!
   gameCliffX=time*CRUISE+38;
  }
  activeCliffX=gameCliffX;
 }

 const cam=enfCamera(W,H,z,time,activeCliffX,viewer);
 drawTerrain(cam,s,time,snowAmt,wetDark,z);
 drawAtmosphereAndProps(cam,s,time,z);

 g.save();g.globalCompositeOperation='source-atop';
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const tint=(col,a)=>{if(a>.004){g.globalAlpha=min(1,a);g.fillStyle=col;g.fillRect(0,0,W,H);}};
 tint('#52606c',.32*cover);
 tint('#f0782c',.24*warm);
 tint('#081430',.76*night);
 tint(night>.45?'#132844':'#9cc0ce',.20*sm(6000,28000,z));
 g.restore();

 drawPostGlows(s);

 out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1;
 out.drawImage(buf,0,0,w,h);out.restore();
 return typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,z,s,'enf',time,wind,viewer);
}

function update(on,isPlaying,dt,still){
 const step=min(.05,max(0,dt||0));
 if(!on){wasOn=false;playing=false;return;}
 if((on&&!wasOn)||(isPlaying&&!playing)){
  clock=0;gameCliffX=null;cliffTriggered=false;transitionT=0;
 }else{
  // Always advance clock & transition during active cliff reveal even if reduce-motion is enabled,
  // so the player NEVER misses the 200 m cliff & waterfall transition!
  if(!still||cliffTriggered)clock+=step;
  if(cliffTriggered&&transitionT<12)transitionT+=step;
 }
 wasOn=on;playing=isPlaying;lastRealTime=performance.now();
}

function showFlight(out,time,w,h,s,alt,auto,windSpeed){
 let a=max(0,alt),pulse=0;
 if(auto){
  const q=mod(time,34);
  if(q<4.0){
   window.__enfTourCliff=null;
   a=0;pulse=0;
  }else{
   window.__enfTourCliff=4.0*CRUISE+68;
   const lift=sm(4.0,9.5,q);
   const climb=sm(9.5,27.0,q);
   const descend=sm(29.5,34,q);
   a=(230*lift+7770*climb)*(1-descend);
   pulse=sin(PI*sm(4.0,26,q));
  }
 }else{
  window.__enfTourCliff=undefined;
 }
 const f=close(a);
 attitude=null;
 sky(out,w,h,s,a);
 const haze=scene(out,w,h,a,time,s,{wind:windSpeed},true);
 window.__enfTourCliff=undefined;
 if(window.Kilimanjaro?.plane){
  Kilimanjaro.plane(out,w*.48,h*(.26+.20*f-.045*pulse),time,f,.015*sin(time)+.09*pulse,.03*sin(time*1.9),.014*cos(time),.12+.44*pulse,pulse*(1-.83*f),pulse,1+.64*f);
 }
 if(typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,haze);
}

return {
 revision:REVISION,
 ready:()=>true,
 cloudBand,
 clipClouds,
 cameraEye,
 pose:a=>{attitude=a},
 sky,
 scene,
 update,
 showFlight,
 close,
 framing:(...a)=>window.Kilimanjaro?.framing?Kilimanjaro.framing(...a):{zoom:1,centre:.26},
 plane:(...a)=>window.Kilimanjaro?.plane?.(...a),
 reset:()=>{gameCliffX=null;cliffTriggered=false;transitionT=0;clock=0;wasOn=false;playing=false;},
 get time(){return clock},
 get cliffX(){return gameCliffX},
 get transitionTime(){return transitionT}
};
})();
