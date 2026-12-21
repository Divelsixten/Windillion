/* Windillion 0.4.37 · Evergreen valley (Pixel-Art Overhaul)
   Coordinates in metres. x follows the glider, d is depth and y is up.
   World-anchored terrain clustering, coherent Pacific Northwest hydrology,
   calm directional pixel-art water, multi-LOD conifer & cabin sprites, and
   crisp lakeside freight railway. Preserves WindWorld & WindClouds APIs. */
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

const R2=(typeof WindWorld!=='undefined'&&WindWorld.diameter)?WindWorld.diameter:12742000;
const CRUISE=100/3.6;
const PLATEAU_Y=200;
const REVISION='0.4.37';
const BAND_SIZE=2048,MASK=BAND_SIZE-1;
const CLIFF_DISSOLVE_MAX=3800;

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
 return tNoise(x,y,s)*.58+tNoise(x+97,y-43,s*.48)*.28+tNoise(x-31,y+173,s*.24)*.14;
}
// Smooth sculpted ridge wave (avoids sharp pyramidal cones at 5,000-12,000 m)
function softRidge(v){
 const a=abs(v);
 return 1-a*a*(2-a);
}

// Persistent module state
const buf=make(640,360);
const g=buf.getContext('2d');
let W=640,H=360;
let frameImg=null,rgba=null,occ=null;
let clock=0,playing=false,wasOn=false,wind=0,attitude=null;
let curFogR=142,curFogG=184,curFogB=208,curSnow=0,curWet=0,curAir=null;

// Choreographed first-ascent cliff state
let gameCliffX=null;
let transitionT=0;
let cacheCliffKey=null;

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
 for(let x=0;x<W;x++)b.edge[x]=min(occ[x],crowns[x]);
}

// Harmonious Pacific Northwest / British Columbia conifer & alpine pixel-art palette (0..31)
const PAINTS=[
 [18,42,40],   // 0 deep under-canopy spruce-teal shadow
 [26,58,48],   // 1 dark spruce / hemlock forest
 [38,78,58],   // 2 classic evergreen conifer
 [52,98,66],   // 3 sunlit Douglas fir
 [70,116,72],  // 4 warm sunlit cedar / pine crown
 [38,74,80],   // 5 cool blue-spruce ridge
 [68,98,58],   // 6 mossy forest floor / bank grass
 [92,118,68],  // 7 sheltered valley meadow
 [108,128,74], // 8 warm sunlit fern glade
 [54,88,96],   // 9 misty subalpine blue-conifer slope
 [22,84,114],  // 10 deep calm glacial lake / center river
 [32,114,140], // 11 clear alpine teal river
 [56,152,168], // 12 shallow bank emerald-turquoise / plunge outer
 [168,224,228],// 13 crisp river current highlight / rapids foam
 [156,146,126],// 14 sunlit river gravel shingle bar
 [76,84,88],   // 15 wet shoreline cobblestones / riprap
 [40,50,62],   // 16 wet dark basalt cliff (slate-blue, never muddy black)
 [66,78,92],   // 17 cool shaded granite cliff
 [104,114,122],// 18 weathered alpine granite midtone
 [148,150,142],// 19 sunlit granite ledge
 [44,78,50],   // 20 shaded cliff moss shelf
 [76,108,60],  // 21 sunlit cliff moss ledge
 [112,194,212],// 22 waterfall translucent turquoise cascade
 [198,234,242],// 23 waterfall aerated whitewater
 [242,250,254],// 24 bright foam / spray crest
 [238,246,250],// 25 crisp sunlit alpine snowfield
 [58,86,108],  // 26 shadowed alpine slate rock
 [128,158,182],// 27 cool blue-shaded alpine snow face
 [128,88,58],  // 28 timber cabin wall
 [104,54,44],  // 29 cedar shingle roof
 [148,130,100],// 30 sandy trail / driftwood
 [26,36,48]    // 31 deep gorge / rock crevice shadow
];

// Material x Shade x Fog lookup table with painterly pixel-art hue shifting
const paintTable=new Uint32Array(64*32*32);
let lutKey='';
function rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark){
 curFogR=fogR;curFogG=fogG;curFogB=fogB;curSnow=snowAmt;curWet=wetDark;
 const key=`${fogR|0},${fogG|0},${fogB|0},${R(snowAmt*10)},${R(wetDark*10)}`;
 if(key===lutKey)return;
 lutKey=key;
 for(let fog=0;fog<64;fog++){
  const fm=fog/63;
  for(let m=0;m<32;m++){
   const src=PAINTS[m];
   const isWater=(m>=10&&m<=13)||(m>=22&&m<=24);
   const isFoliage=(m>=0&&m<=5)||m===9;
   const isCliff=(m>=16&&m<=21);
   const dust=snowAmt*(isFoliage?.46:m===6||m===7||m===8?.58:isCliff?.18:0);
   const wet=isWater?1:(1-wetDark*(isCliff?.20:.09));
   for(let sh=0;sh<32;sh++){
    const a=sh-15;
    const v=1+a*.030;
    // Hue-shifted pixel-art shading: warm sunlit highlights, cool blue-teal shadows
    const warmShift=a>0?a*1.45:a*1.15;
    const greenShift=a>0?a*.85:a*.65;
    const coolShift=a>0?-a*.45:-a*1.05;
    let r=(src[0]*v+warmShift)*wet;
    let gr=(src[1]*v+greenShift)*wet;
    let b=(src[2]*v+coolShift)*wet;
    if(dust>0){
     const l=(sh>14?1:.84)*dust;
     r=r*(1-l)+226*l;gr=gr*(1-l)+236*l;b=b*(1-l)+244*l;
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
rebuildLUT(142,184,208,0,0);

function fogRGB(r,gr,b,f){
 const inv=1-f;
 return packRGB(r*inv+curFogR*f,gr*inv+curFogG*f,b*inv+curFogB*f);
}

// Hydrology & railway geometry anchored in stationary world coordinates
const speed=20,railLevel=23,bridgeA=185,bridgeB=417,portal=1560;
const route=u=>602+94*sin((u-410)*.0031)+.31*u+max(0,u-355)**2*.00073;
const river=x=>21+6*sin(x*.015)+3.5*sin(x*.029);
const halfRiver=x=>62+4.5*sin(.031*x+1)+2.5*sin(.083*x);

// Organic curved horseshoe waterfall rim (natural amphitheater, no straight knife-cut)
const lip=d=>{
 const gorgeRecess=-30*exp(-(((d-21)/58)**2))+7*sin(d*.075)+5*tNoise(24,d,15);
 const flankSweep=min(d,106)*.66-20-max(0,d-106)*.68+min(95,max(0,d-90)*.44)*fbm(33,d,115);
 return flankSweep+gorgeRecess;
};

// Continuous regional glacial river axis extending smoothly from the waterfall outlet into the valley
function outletRiverX(d,anchor){
 const base=anchor!==null?anchor+301:301;
 const delta=d-602;
 const nearShift=68*sin(delta*.0032)+22*sin(delta*.009);
 const farMeander=sm(1400,6500,d)*(420*sin((d-1400)*.00042)+190*sin((d-1400)*.0011)+.12*(d-1400));
 return base+nearShift+farMeander;
}

let preview=null,previousZ=null,reduced=false;
function reveal(age){return sm(.28,4.65,age)}
function close(z){
 const age=preview?preview.age:transitionT;
 return 1-reveal(age)*(.94+.06*sm(70,870,z));
}
function cameraEye(alt,time,viewer=false){
 const age=viewer&&preview?preview.age:transitionT;
 const climb=max(0,alt);
 const hold=PLATEAU_Y+6.8+min(48,climb)*sm(0,1.15,age);
 return hold+(climb-min(48,climb)-PLATEAU_Y*sm(250,1500,climb))*sm(5.8,11,age);
}
function enfCamera(w,h,z,time,anchor,viewer){
 const age=viewer&&preview?preview.age:transitionT;
 const near=close(z),focus=WindWorld.lens(w,h),mid=h*(.25+.21*near);
 const eye=cameraEye(z,time,viewer),offset=15+692*reveal(age);
 const limit=WindWorld.horizon(eye);
 return {w,h,near,focus,mid,eye,offset,limit,horizon:mid+focus*2*limit/R2,
  along:time*CRUISE,age,baseCliffX:anchor};
}

// High-density depth slices tuned for crisp Provence-grade relief from 0 m to 32,000 m
function makeRows(){
 const list=[];
 for(let d=-550;d<740000;){
  const dx=d<2200?max(.67,(d+705)/780):max(3.4,(d+420)/540);
  list.push({d,dx,rim:lip(d),first:1,last:0,high:-1e9,
   h:new Float32Array(BAND_SIZE),col:new Uint8Array(BAND_SIZE),
   shade:new Int8Array(BAND_SIZE),detail:new Uint8Array(BAND_SIZE)});
  d+=d<0?max(1.3,-d*.032)
    :(d+18)*(d<70?.044:d<180?.019:d<2800?.0105:d<14000?.0072:d<55000?.0064:.010);
 }
 return list;
}
let rows=null;
function invalidateNearCliff(key){
 if(key===cacheCliffKey)return;
 const firstReveal=cacheCliffKey===null&&key!==null;
 cacheCliffKey=key;
 for(const r of rows){
  if(r.d>CLIFF_DISSOLVE_MAX)break;
  if(firstReveal&&r.d>=0&&r.d<850){
   r.last=min(r.last,F((key+r.rim-7)/r.dx));
   if(r.last>=r.first)continue;
  }
  r.first=1;r.last=0;r.high=-1e9;
 }
}

// Coherent Pacific Northwest mountain chains, broad glacial valleys, connected
// river -> waterfall -> plunge pool -> lake -> outlet river hydrology.
// Zero per-cell high-frequency color noise -> rock-solid stationary pixel clusters.
function samplePoint(r,i,anchor){
 const p=i&MASK,d=r.d,x=i*r.dx,id=i*31+R(d*7)*97+13;
 const propDice=rand(id);
 const active=anchor!==null&&d<=CLIFF_DISSOLVE_MAX,u=active?x-anchor:x;
 const brink=active?r.rim-u:1e6;
 let h=0,tone=2,bias=0,prop=0;

 const rCenter=river(x),rHalf=halfRiver(x);
 const bank=abs(d-rCenter)-rHalf-2.2*tNoise(x,d,18);
 // Wide, natural stepped granite headlands on the flanks of the waterfall gorge
 const flankShoulder=active&&d<880&&d>-124&&bank>4&&brink<=0&&brink>-96;

 if(d<880&&brink>0&&d>-124){
  const shelf=1-sm(300,880,d);
  const raw=fbm(x+163,d,128),patch=fbm(x+83,d-231,64);
  h=PLATEAU_Y*shelf;
  if(bank<0){
   // Upper river: calm clear channel accelerating & curving downward over the waterfall lip
   const nearLip=active?sm(92,0,brink):0;
   const crestCurve=active?sm(26,0,brink):0;
   const lipDrop=crestCurve*crestCurve*14.5+nearLip*2.2;
   h=max(0,h-lipDrop);
   const shallow=sm(-16,-1,bank);
   if(nearLip>.58&&tNoise(x*.15,d,9)>-.15)tone=13;
   else if(shallow>.45||nearLip>.32)tone=12;
   else tone=bank>-26?11:10;
   bias=R(shallow*1.8+nearLip*2.8);
   // Wet rounded boulders emerging right near the waterfall lip
   if(active&&brink<16&&brink>2&&abs(d-rCenter)<rHalf*.68&&tNoise(x,d,18)>.52){
    h+=2.8+1.5*propDice;tone=16;prop=4;
   }
  }else{
   const trees=bank>10&&brink>6&&d>-25;
   const rimBevel=active?sm(0,22,brink):1;
   h+=(1.6+max(0,raw+.32)*17+patch*4.2+sm(120,620,d)*(76+92*raw))*sm(0,38,bank)*rimBevel+min(2.2,bank*.32)*rimBevel;
   if(d<0)h=PLATEAU_Y+min(3.2,bank*.11)+.4*patch;
   tone=bank<3.4?(patch>-.05?14:15):bank<10.5?6:patch>.28?7:raw>.10?3:raw>-.18?2:1;
   bias=R(patch*3.0+raw*2.2);
   if(bank<6.2&&propDice>.905&&d>0)prop=4;
   else if(trees&&propDice<min(.155,(patch>.22?.003:.021)*r.dx*max(1,(d+18)*.016)))prop=1+F(rand(id+2)*3);
   if(trees&&bank<18&&propDice>.9965)prop=8;
   if(bank>=7.5&&bank<13.5&&d>20){
    const dx=mod(x-26,389);
    if(dx<r.dx&&mod(d,6)<2.2)prop=5;
    else if(propDice>.9982)prop=7;
   }
  }
  if(brink<9&&bank>0&&propDice<.28&&d>0)prop=4;
  if(d<500)prop|=128;
 }else if(flankShoulder){
  // Sculpted stepped granite buttresses & wooded talus slopes flanking the waterfall gorge
  const dropFrac=sat(-brink/96);
  const shelf=1-sm(300,880,d);
  const crag=fbm(x+61,d-27,36);
  const terrace=1-(.34*sm(0,.30,dropFrac)+.34*sm(.34,.68,dropFrac)+.32*sm(.72,1,dropFrac));
  h=max(0,PLATEAU_Y*shelf*terrace+(18*crag+10)*(1-dropFrac));
  if(h<2.8){
   h=0;tone=11;bias=0;
  }else if(dropFrac>.76){
   tone=crag>.10?15:17;bias=R(2.2*crag);
   if(propDice>.87)prop=4;
  }else{
   tone=crag>.24?19:crag>-.08?18:crag>-.32?17:20;
   bias=R(2.6*crag);
   if(terrace>.20&&terrace<.88&&crag>.08&&propDice<.036*r.dx)prop=1+F(rand(id+5)*3);
  }
  if(d<500&&h>3.2)prop|=128;
 }else{
  // Connected Pacific Northwest mountain ranges & broad glacial valleys
  const region=sm(5200,62000,d),scale=1850+region*13000;
  const broad=fbm(x+137,d,scale*2.9),n=fbm(x+94,d-611,scale);
  const fine=fbm(x+21,d+43,scale*.32),grove=tNoise(x+36,d,88+.016*max(0,d));
  const canopyCluster=tNoise(x+19,d-11,42+d*.012);
  const warpX=scale*.68*broad,warpD=scale*.54*n;

  // Sculpted, continuous mountain ridge chains (broad shoulders, interconnected spines)
  const ridgeA=softRidge(tNoise(x+warpX,d+warpD,scale*.95)+.18*fine);
  const ridgeB=softRidge(tNoise(x+4180-warpX*.38,d+1920+warpD*.45,scale*1.65)+.20*n);
  const ridgeC=softRidge(tNoise(x-2710+warpX*.22,d+3840-warpD*.28,scale*.55)+.14*grove);

  const relief=sm(1150,9200,d);
  const alpine=sm(7200,22500,d);
  const mass=tNoise(x+28410,d-3180,15200);
  const chain=.48+.70*sm(-.32,.64,mass);
  const spine=sm(.18,1.0,ridgeA)**1.25*sm(-.28,.65,n+.60*broad);
  const shoulder=sm(.22,1.0,ridgeB)**1.18*(.46+.54*sat(broad+.5));

  const hill=max(0,32+98*n+44*fine+12*grove+sm(460,1550,d)*46);
  const midRange=relief*(175+340*max(0,ridgeA-.16)+125*max(0,ridgeC-.26)+165*n+62*fine);
  const highAlps=alpine*chain*(170+420*max(0,broad+.14)+1920*spine+1020*shoulder+220*max(0,ridgeC-.22)+160*fine);
  h=hill+midRange+highAlps;

  // Continuous, geographically logical river & glacial valley system:
  const mainAxis=outletRiverX(d,anchor);
  const mainHalf=76+d*.010+16*sin(.014*d)+12*grove;
  const mainStream=(abs(x-mainAxis)-mainHalf)/max(110,mainHalf*1.85);
  const basin=abs(tNoise(x+warpX,d-322,scale*2.18)+.16*n+.04*fine)-.038-.075*sm(.06,.46,broad);
  const valleyCut=min(mainStream,basin+.055);
  h*=sm(-.005,.32,valleyCut);

  if(active){
   const line=route(u),delta=d-line;
   const outletShift=68*sin(delta*.0032)+22*sin(delta*.009);
   const stream=abs(u-301-outletShift)-(84+20*sin(.017*d)+grove*12);
   const shore=max(delta+58+12*grove+8*fine,-d-155+58*grove,
       u-1310-180*fine,-u-245+grove*46);
   const water=min(shore,stream+max(0,d-1750)*.20);
   const valley=1-sm(1850,CLIFF_DISSOLVE_MAX,d);
   const smooth=sm(0,260,water);
   let local=max(28+14*grove,h)*smooth;
   // Natural shoreline railway grade nestled cleanly into the terrain
   if(u<portal&&u>-560){
    const gap=sm(0,54,max(bridgeA-u,u-bridgeB));
    if(gap>.01){
     const bankRise=sm(-106,-14,delta);
     const innerBlend=1-sm(22,108,delta);
     const gradeH=bankRise*(railLevel-2.2)*gap;
     local+=(gradeH-local)*innerBlend*sm(-116,-84,delta)*gap;
    }
   }
   // Wooded bluff rising naturally over the stone tunnel portal
   local+=sm(portal-22,portal+140,u)*(1-sm(1540,2060,u))*126*(1-sm(0,330,abs(delta)));
   h+=valley*(local-h);
   if(valley>.95&&delta<42&&delta>-115&&u<portal&&u>-560&&max(bridgeA-u,u-bridgeB)>4)prop=9;
   if(water<0&&valley>.99&&prop!==9)h=0;
  }

  if(h<.40){
   h=0;
   // Clean, calm lake/river shading + organically feathered turquoise waterfall plunge pool
   const plumeWarp=fbm(x+17,d-23,42)*24;
   const plunge=active&&d>-85&&d<175&&u>-45&&u<185?
     exp(-(((u-36+plumeWarp*.55)/72)**2)-(((d-21+plumeWarp)/72)**2)):0;
   const shallowEdge=sm(-.035,0,valleyCut);
   tone=plunge>.56?13:plunge>.30?12:plunge>.14?11:(shallowEdge>.55?11:10);
   bias=R(plunge*3.5+shallowEdge*1.2);
  }else{
   // Subtle organic treetop cluster silhouette on forested hills (world-locked)
   const treeZone=sm(6,30,h)*(1-sm(1120,1480,h))*(1-sm(15000,34000,d));
   if(treeZone>0&&prop!==9){
    h+=treeZone*(5.2+min(14,d*.0024))*(.5+.5*canopyCluster);
   }

   const canopy=n*.42+grove*.24+fine*.22+canopyCluster*.38;
   const valleyGlade=d<3600&&h>7&&h<72&&grove>.54&&fine>.06&&canopyCluster>.10;
   if(h<2.8)tone=canopyCluster>.05?14:15;
   else if(valleyGlade)tone=grove>.68?8:7;
   else if(d>3800)tone=canopy>.34?4:canopy>.10?3:canopy>-.16?2:canopy>-.38?1:canopy>-.56?5:9;
   else tone=canopy>.34?4:canopy>.10?3:canopy>-.16?2:canopy>-.40?1:5;
   // Coherent, calm shading bias — zero random single-pixel noise!
   bias=R(2.2*fine+1.8*n+2.2*canopyCluster);

   // Subalpine granite & crisp alpine snowfields on high ridges
   const rockLine=1260+175*n+120*fine-85*region;
   const snowLine=1880+165*fine+115*n-95*region;
   if(h>snowLine){
    tone=25;
    bias=R(1.6*fine+1.4*n);
   }else if(h>rockLine){
    tone=h>rockLine+300||ridgeA>.74?18:17;
    if(fine+.32*n>.34)tone=27;
    bias=R(2.2*n+1.6*fine);
   }

   if(prop===9){
    prop=0;
    tone=h<3.2?15:h<9?14:h<17?6:1;
    bias=R(1.8*fine+1.2*canopyCluster);
    if(h>15&&propDice<.042*r.dx)prop=1+F(rand(id+4)*3);
    else if(h<6&&propDice>.89)prop=4;
   }else if(d<1680&&h>5){
    const treeFade=1-sm(960,1660,d);
    if(propDice<treeFade*(valleyGlade?.009:min(.155,.034+max(0,d)*.000036))){
     prop=1+F(rand(id+9)*3);
     if(propDice<.00032&&d<960)prop=6;
    }
   }
  }
 }
 r.h[p]=h;r.high=max(r.high,h);
 r.col[p]=tone;r.shade[p]=bias;r.detail[p]=prop;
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

// --- Multi-LOD Hand-Crafted Pixel-Art Sprite Bank ---
// Structure-preserving 2x2 pixel-art mip generator (prevents 1px stick aliasing & flicker!)
function downsampleSprite(src,w,h){
 const nw=max(1,w>>1),nh=max(1,h>>1);
 const dst=new Uint8Array(nw*nh);
 for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
  const a=src[(y*2)*w+x*2],b=src[(y*2)*w+x*2+1];
  const c=src[(y*2+1)*w+x*2],d=src[(y*2+1)*w+x*2+1];
  let count=0,best=0,low=255;
  if(a){count++;if(a>best)best=a;if(a<low)low=a;}
  if(b){count++;if(b>best)best=b;if(b<low)low=b;}
  if(c){count++;if(c>best)best=c;if(c<low)low=c;}
  if(d){count++;if(d>best)best=d;if(d<low)low=d;}
  if(count>=2){
   // Preserve sunlit left face and shadowed right face clearly across every LOD!
   dst[y*nw+x]=count===4?(x<nw*.46?best:low):(x<nw*.46?best:low);
  }else if(count===1&&x>=nw*.42&&x<=nw*.58){
   dst[y*nw+x]=best;
  }
 }
 return {w:nw,h:nh,data:dst};
}
function buildMipChain(w,h,data,levels=4){
 const chain=[{w,h,data}];
 let cur=chain[0];
 for(let i=1;i<levels;i++){
  cur=downsampleSprite(cur.data,cur.w,cur.h);
  chain.push(cur);
 }
 return chain;
}
function pickMip(chain,targetH){
 for(let i=chain.length-1;i>0;i--){
  if(targetH<=chain[i].h*1.35)return chain[i];
 }
 return chain[0];
}

// 24 Pacific Northwest conifer archetypes (Douglas fir, cedar, blue spruce) with 4 crisp mip levels.
// Color indices: 0=empty, 1=bark dark, 2=bark lit, 3=deep shadow foliage, 4=dark foliage,
// 5=mid foliage, 6=sunlit foliage, 7=bright tip highlight
const firChains=Array.from({length:24},(_,id)=>{
 const sw=48,sh=96,art=new Uint8Array(sw*sh);
 let seed=211*id+19;
 const dice=()=>rand(seed++);
 const put=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&x<sw&&y>=0&&y<sh)art[y*sw+x]=c};
 const fillCluster=(cx,cy,rx,ry,c)=>{
  for(let dy=-C(ry);dy<=C(ry);dy++)for(let dx=-C(rx);dx<=C(rx);dx++){
   if((dx*dx)/(rx*rx+.2)+(dy*dy)/(ry*ry+.2)<=1)put(cx+dx,cy+dy,c);
  }
 };
 const lean=(dice()-.5)*4.5,skirt=76+dice()*11;
 const trunk=y=>23.5+lean*(1-y/sh);
 for(let y=10;y<sh;y++){
  const m=trunk(y),tw=y>skirt?2.0:y>sh*.55?1.5:1.0;
  for(let dx=-C(tw);dx<=C(tw);dx++){
   if(abs(dx)<=tw)put(m+dx,y,dx<0?2:1);
  }
 }
 const tiers=11+F(dice()*4);
 for(let tIdx=0;tIdx<tiers;tIdx++){
  const u=tIdx/(tiers-1);
  const y=skirt-u*(skirt-6);
  const spread=(1-u*.86)*(16+dice()*5);
  const boughH=max(2.2,(1-u*.58)*6.0);
  const cx=trunk(y);
  fillCluster(cx+1.2,y+boughH*.42,spread*.94,boughH*.72,3);
  fillCluster(cx,y,spread,boughH*.78,4);
  for(const side of [-1,1]){
   const lobeX=cx+side*spread*(.54+dice()*.22);
   const lobeY=y+boughH*(.28+dice()*.24);
   const rx=max(2,spread*(.42+dice()*.14)),ry=max(1.8,boughH*.68);
   fillCluster(lobeX,lobeY+1,rx,ry,side<0?4:3);
   fillCluster(lobeX,lobeY,rx*.9,ry*.82,side<0?5:4);
   if(side<0){
    fillCluster(lobeX-rx*.18,lobeY-ry*.42,max(1.6,rx*.76),max(1.4,ry*.58),6);
    if(dice()<.65)fillCluster(lobeX-rx*.25,lobeY-ry*.58,max(1.2,rx*.46),max(1.0,ry*.36),7);
   }else if(dice()<.45){
    fillCluster(lobeX-rx*.2,lobeY-ry*.45,max(1.4,rx*.52),max(1.1,ry*.42),5);
   }
  }
  fillCluster(cx-spread*.22,y-boughH*.38,max(1.8,spread*.52),max(1.4,boughH*.48),6);
  if(u>.55||dice()<.55)fillCluster(cx-spread*.28,y-boughH*.52,max(1.2,spread*.28),max(1.0,boughH*.30),7);
 }
 for(let y=2;y<=10;y++){
  const w=max(0,R((y-2)*.35));
  for(let dx=-w;dx<=w;dx++)put(trunk(y)+dx,y,dx<=0?6:4);
 }
 put(trunk(1),1,7);
 return buildMipChain(sw,sh,art,4);
});

const needle=[
 [[34,26,22],[64,46,34],[14,38,38],[22,56,48],[36,80,58],[58,108,70],[98,138,84]],
 [[44,32,24],[76,54,36],[18,40,32],[28,62,44],[46,88,54],[72,118,64],[124,148,80]],
 [[32,28,28],[58,48,42],[16,40,46],[26,58,64],[42,82,82],[66,114,104],[110,148,128]]
];

// Detailed Pixel-Art Timber Ranger Cabin Sprite (32x26 with 16x13 mip)
const cabinChain=(()=>{
 const w=32,h=26,art=new Uint8Array(w*h);
 const box=(x0,y0,bw,bh,c)=>{
  for(let y=max(0,y0);y<min(h,y0+bh);y++)for(let x=max(0,x0);x<min(w,x0+bw);x++)art[y*w+x]=c;
 };
 box(4,23,24,3,1);
 box(4,23,14,2,2);
 for(let y=12;y<23;y++){
  const groove=(y%2)===0;
  box(5,y,15,1,groove?4:5);
  box(20,y,7,1,groove?3:4);
 }
 for(let y=13;y<23;y+=2){art[y*w+4]=3;art[y*w+27]=3;}
 box(5,12,22,2,3);
 box(7,16,4,7,9);box(8,17,2,6,12);
 box(13,15,5,5,9);
 box(14,16,3,3,10);
 art[16*w+14]=11;
 art[17*w+15]=9;
 box(22,16,3,3,9);art[17*w+23]=10;
 box(22,2,4,9,1);
 box(22,2,2,8,2);
 box(21,2,6,1,2);
 for(let r=0;r<=10;r++){
  const y=12-r;
  const xL=2+r,xR=29-r;
  for(let x=xL;x<=xR;x++){
   let c=x<16?(r%2===0?8:7):(r%2===0?7:6);
   if(r===0)c=9;
   if(r===10)c=8;
   art[y*w+x]=c;
  }
 }
 return buildMipChain(w,h,art,2);
})();
const cabinPal=[
 [58,64,70],[108,112,110],[68,44,32],[106,70,46],[138,96,64],
 [64,34,30],[96,50,42],[132,72,56],[38,26,22],[252,196,96],[255,238,168],[86,52,36]
];

// Sculpted Pixel-Art Granite Boulders (4 variants, 16x10 + 8x5 mip)
const boulderChains=Array.from({length:4},(_,id)=>{
 const w=16,h=10,art=new Uint8Array(w*h);
 const put=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&x<w&&y>=0&&y<h)art[y*w+x]=c};
 const peakX=6+id*1.4;
 for(let y=1;y<h;y++){
  const u=y/(h-1);
  const left=max(1,R(peakX-(2.5+u*5.5+sin(y+id)*.7)));
  const right=min(w-2,R(peakX+(2.2+u*6.0+cos(y*1.3+id)*.7)));
  for(let x=left;x<=right;x++){
   let c=3;
   if(y===h-1)c=1;
   else if(x>peakX+2)c=2;
   else if(y<=3&&x<=peakX+1)c=4;
   else if(x<=left+1&&y<h-2)c=4;
   if(y>=2&&y<=4&&x<peakX&&((x+id)%2===0||y===2))c=y===2?6:5;
   put(x,y,c);
  }
 }
 return buildMipChain(w,h,art,2);
});
const boulderPal=[
 [32,38,46],[62,70,78],[96,104,110],[146,148,140],[48,80,46],[78,112,62]
];

let zbuf,crowns;
function stampIndexedSprite(x,y,chain,hPx,wPx,colours,d,swayPx=0){
 const mip=pickMip(chain,hPx);
 const mw=mip.w,mh=mip.h,src=mip.data;
 const startRow=max(0,hPx-y);
 for(let row=startRow;row<hPx;row++){
  const yy=y-hPx+row;
  if(yy>=H)break;
  const sy=min(mh-1,F(row*mh/hPx));
  const rowOff=sy*mw;
  const swayOff=swayPx?R(swayPx*(1-row/hPx)**2):0;
  const left=x-F(wPx*.5)+swayOff;
  for(let dx=0;dx<wPx;dx++){
   const xx=left+dx;
   if(xx<0||xx>=W)continue;
   const at=yy*W+xx;
   if(rgba[at])continue;
   const sx=min(mw-1,F(dx*mw/wPx));
   const idx=src[rowOff+sx];
   if(idx){
    rgba[at]=colours[idx];
    zbuf[at]=d;
    if(yy<crowns[xx])crowns[xx]=yy;
   }
  }
 }
}

function stampProp(x,y,kind,k,seed,time,night,snowAmt,d,fogAmt){
 if(x<-28||x>=W+28||y<-6||y>=H+200)return;
 const r0=rand(seed),r1=rand(seed+37),r2=rand(seed+89);
 const haze=sat(fogAmt);

 if(kind>=1&&kind<=3){
  const h=min(184,max(5,R((kind===2?16:kind===3?25:22)*k*(.62+.72*r0))));
  if(h<5||y-h>=H)return;
  const w=max(3,R(h*(.44+.12*r2)));
  const chain=firChains[F(24*r1)],pal=needle[kind-1];
  // Subtle 1px quantized breeze on close foreground trees only (zero mid-distance jitter!)
  const sway=h>=40?sin(time*.8+seed)*min(1.2,(h-38)*.008*(1+wind*.03)):0;
  const light=.88+.22*rand(seed+719);
  const wet=1-curWet*.08;
  const colours=[0];
  for(let j=0;j<7;j++){
   const c=pal[j],ice=j>=5?snowAmt*.84:j===4?snowAmt*.32:0;
   const sun=(1-ice)*light*wet;
   colours.push(fogRGB(c[0]*sun+226*ice,c[1]*sun+236*ice,c[2]*sun+244*ice,haze));
  }
  stampIndexedSprite(x,y,chain,h,w,colours,d,sway);
  return;
 }

 if(kind===4){
  const rh=min(12,max(3,R(2.8*k*(.72+.48*r1))));
  const rw=max(5,R(rh*1.65));
  const chain=boulderChains[F(4*r0)];
  const colours=[0];
  for(let j=0;j<6;j++){
   const c=boulderPal[j],ice=(j===3||j>=4)?snowAmt*.45:0;
   const wMul=1-curWet*.15;
   colours.push(fogRGB((c[0]*(1-ice)+224*ice)*wMul,(c[1]*(1-ice)+234*ice)*wMul,(c[2]*(1-ice)+242*ice)*wMul,haze));
  }
  stampIndexedSprite(x,y+1,chain,rh,rw,colours,d,0);
  return;
 }

 if(kind===5){
  // Hand-crafted Pacific Northwest Timber Ranger Cabin with pitched roof, chimney & glowing window
  const bh=min(28,max(8,R(9.2*k)));
  const bw=max(10,R(bh*32/26));
  const colours=[0];
  for(let j=0;j<12;j++){
   const c=cabinPal[j];
   const isWin=j===9||j===10;
   const isRoof=j===6||j===7;
   const ice=isRoof?snowAmt*.78:0;
   if(isWin){
    colours.push(fogRGB(c[0],c[1],c[2],haze*.35));
   }else{
    colours.push(fogRGB(c[0]*(1-ice)+230*ice,c[1]*(1-ice)+238*ice,c[2]*(1-ice)+245*ice,haze));
   }
  }
  stampIndexedSprite(x,y+1,cabinChain,bh,bw,colours,d,0);
  const wx=x,wy=y-R(bh*.35);
  if(night>.22&&wx>=0&&wx<W&&wy>=0&&wy<H&&zbuf[wy*W+wx]>=d-1){
   glows.push({x:wx,y:wy,r:min(5,max(2,R(1.8*k))),kind:'cabin'});
  }
  if(bh>=9&&d<520){
   for(let sIdx=0;sIdx<2;sIdx++){
    const age=mod(time*.45+seed+sIdx*.5,1);
    const sx=x+R(bw*.24+age*6+sin(time*1.4+seed+sIdx)*1.5);
    const sy=y-bh-R(age*11);
    if(sx>=0&&sx<W&&sy>=0&&sy<H)glows.push({x:sx,y:sy,r:age<.5?1:2,kind:'smoke'});
   }
  }
  return;
 }

 if(kind===6){
  const th=min(26,max(6,R(13.5*k))),cabW=min(10,max(4,R(5.0*k))),cabH=min(8,max(3,R(3.8*k)));
  const cLeg=fogRGB(76,54,40,haze),cCab=fogRGB(144,120,88,haze),cRoof=fogRGB(76,50,42,haze),cWin=fogRGB(246,216,138,haze*.4);
  for(let j=1;j<=th;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   const spread=max(1,R(cabW*.70*(1-j/th*.32)));
   for(const s of [-1,1]){
    const xx=x+s*spread;if(xx>=0&&xx<W&&!rgba[yy*W+xx]){rgba[yy*W+xx]=cLeg;zbuf[yy*W+xx]=d;}
   }
  }
  for(let j=0;j<cabH;j++){
   const yy=y-th-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(cabW/2);dx<=F(cabW/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;
    if(!rgba[off]){
     rgba[off]=j===cabH-1?cRoof:(j===cabH-2&&abs(dx)<cabW*.3?cWin:cCab);
     zbuf[off]=d;
    }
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
  const eh=min(7,max(2,R(2.8*k))),ew=min(10,max(3,R(4.4*k)));
  const cBody=fogRGB(84,58,42,haze),cDark=fogRGB(48,34,24,haze);
  for(let j=1;j<=eh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(ew/2);dx<=F(ew/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    if(j===1&&abs(dx)<ew*.28)continue;
    const off=yy*W+xx;if(!rgba[off]){rgba[off]=dx>ew*.2?cDark:cBody;zbuf[off]=d;}
   }
  }
  const hx=x+F(ew*.5),hy=y-eh-1;
  if(hx>=0&&hx<W&&hy>=0&&hy<H&&!rgba[hy*W+hx]){rgba[hy*W+hx]=cDark;zbuf[hy*W+hx]=d;}
  return;
 }

 if(kind===8){
  const sh=min(28,max(6,R(15*k)));
  const cSnag=fogRGB(108,98,84,haze),cShade=fogRGB(62,56,48,haze);
  for(let j=0;j<sh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-1;dx<=0;dx++){
    const xx=x+dx;
    if(xx>=0&&xx<W&&!rgba[yy*W+xx]){rgba[yy*W+xx]=dx<0?cSnag:cShade;zbuf[yy*W+xx]=d;}
   }
  }
 }
}

// Sculpted fractured granite & basalt gorge cliff + layered multi-chute pixel-art waterfall.
const rockCache=new Uint16Array(1536*264);
function wallInk(u,d,y,t,top,fog,anchor){
 const rx=anchor!==null?anchor+u:u;
 const rc=river(rx),rw=halfRiver(rx);
 const off=d-rc;
 const drop=max(0,top-y);
 const nearChute=abs(off)<rw+24&&top<208;
 const at=F(u+768)+1536*F(y);
 const cacheable=!nearChute&&d<-120&&y<top-6&&y>=0&&y<264&&abs(u)<767;
 if(cacheable&&rockCache[at])return paintTable[fog+rockCache[at]];
 if(cacheable){u=F(u);y=F(y)}

 const q=u+.30*d;
 const n=tNoise(q,y,14),slab=fbm(q+120,y,38)+.24*tNoise(q+41,y*1.1,9.0);
 const block=fbm(q*.55-30,y*1.2,20);

 // Multi-stream waterfall organically aligned to the upper river channel
 if(nearChute){
  const sway=3.0*sin(d*.095)+2.2*n;
  const spread=drop*.065;
  const halfSpan=rw*.96+spread+4.5*tNoise(q,3,11);
  const distFromCenter=abs(off+sway);
  if(distFromCenter<halfSpan){
   // Natural protruding wet granite crags divide the cascade into 3 varied chutes
   const ribA=abs(off+21+3.5*sin(y*.045)+3.0*slab)<max(0,7.2-drop*.026+2.6*block);
   const ribB=abs(off-25-3.0*cos(y*.048)+2.6*slab)<max(0,5.6-drop*.024+2.2*block);
   if(ribA||ribB){
    const wetLedge=tNoise(q*.5,y*.45,10);
    const wetTone=wetLedge>.38?17:wetLedge>-.25?16:31;
    const wetSh=R(13+slab*4+wetLedge*4);
    return paintTable[fog+wetTone*32+min(31,max(0,wetSh))];
   }
   const accelY=y*.42+drop*.0026*drop;
   const streamA=tNoise(off*.36+u*.12,accelY*.46+28*t,6.2);
   const streamB=tNoise(off*.74,accelY*.68+36*t,3.4);
   const edgeFeather=1-sm(halfSpan*.70,halfSpan,distFromCenter);
   const aerate=sm(8,145,drop)*.56+sm(135,190,drop)*.36;
   const foam=streamA*.38+streamB*.24+aerate+edgeFeather*.26;
   const isLip=drop<11;
   const tone=isLip?(foam>.62?23:foam>.22?22:12):(foam>.76?24:foam>.30?23:22);
   const sh=R(14+min(6,max(-5,streamA*4.5+aerate*3.5)));
   return paintTable[fog+tone*32+sh];
  }
 }

 // Sculpted horizontal-leaning granite strata & blocky ledges (zero vertical stripes!)
 const strataY=y+5.5*slab+2.5*n;
 const ledgeWave=tNoise(q*.28+slab*8,strataY*.48,14);
 const joint=tNoise(q*.52,strataY*.24,11);
 const wet=abs(off)<rw+22&&top<208;
 const scree=y<26+8*slab;
 const brow=y>top-6-3*max(0,n);
 const shelfTop=ledgeWave>.46&&block>.04&&y>24&&!wet;
 const moss=!wet&&!scree&&(brow||(shelfTop&&slab>.05));
 const crevice=ledgeWave<-.62&&abs(joint)<.22;

 const stone=moss?(brow?20:21):wet?16:crevice?31:scree?(block>.06?18:15):
   shelfTop||slab>.24?19:slab>-.14?18:17;
 const level=R(13+slab*5.5+block*3.5+ledgeWave*2.8+(shelfTop?3:0)+(crevice?-4:0)+(wet?-2:0));
 const ink=stone*32+min(31,max(0,level));
 if(cacheable)rockCache[at]=ink;
 return paintTable[fog+ink];
}

// Glider water reflection, layered pixel-art waterfall mist & plunge pool arcs
function atmosphere(cam,s,t){
 const {focus,mid,eye,offset,along,baseCliffX:anchor}=cam;
 const wet=s.cover||0;
 g.save();

 if(cam.near>.04){
  const scale=focus/(offset+4);
  const riverY=R(mid+scale*(eye-PLATEAU_Y));
  const x=R(W*(attitude?.x??.48)),length=R(5.8*scale);
  g.fillStyle='#083244';g.globalAlpha=.26*cam.near*(1-wet*.75);
  for(let j=-8;j<=8;j++){
   const wing=abs(j)<2?1:abs(j)>6?.16:.30;
   const width=R(wing*length);
   g.fillRect(x-width+R(1.5*sin(t*3.5+j)),riverY+j,width*2,1);
  }
 }

 if(anchor!==null&&eye<620){
  const rc=river(anchor+lip(21));
  const D=offset+rc,scale=focus/D;
  const px=W*.5+(anchor+lip(rc)-along-2)*scale,py=mid+eye*scale;
  if(py<H+60&&px>-160&&px<W+160){
   // Stepped, rounded pixel-art mist clouds veiling the base of the falls
   for(let i=0;i<54;i++){
    const age=mod(rand(i+17)*3.0+t*.72,3.0)/3.0;
    const spread=(rand(751+i)-.5)*144*scale+age*24*scale;
    const cx=R(px+spread);
    const cy=R(py-(2+age*(12+rand(i+400)*34))*scale);
    const rx=max(3,R((6+12*age)*scale*(.75+.45*rand(i+93))));
    const ry=max(2,R(rx*.48));
    if(cy+ry<0||cy-ry>=H||cx+rx<0||cx-rx>=W)continue;
    g.fillStyle=age<.42?'#f0fbfc':'#cdecf0';
    g.globalAlpha=.36*(1-age)*(1-age*.3);
    for(let dy=-ry;dy<=ry;dy++){
     const span=R(rx*sqrt(max(0,1-(dy/(ry+.4))**2)));
     g.fillRect(cx-span,cy+dy,span*2+1,1);
    }
   }
   // Expanding whitewater foam arcs drifting smoothly from plunge pool into the lake
   g.fillStyle='#e6fafb';
   for(let ring=0;ring<4;ring++){
    const phase=mod(t*.42+ring*.25,1);
    const rad=(28+phase*112)*scale;
    g.globalAlpha=(1-phase)*.50;
    for(let a=-10;a<=10;a++){
     const ang=a*.125;
     const rx=R(px+rad*cos(ang)*1.28),ry=R(py+rad*sin(ang)*.22+4*scale);
     if(ry>=0&&ry<H&&rx>=0&&rx<W&&zbuf[ry*W+rx]>-90){
      g.fillRect(rx,ry,max(2,R(scale*(4+phase*5))),1);
     }
    }
   }
   // Subtle sunlit rainbow mist arc
   const alpha=.08*(1-wet)*(1-(s.night||0));
   if(alpha>.01){
    for(const [i,col] of ['#ff9678','#ffe998','#aefcc8','#96c8ff'].entries()){
     g.fillStyle=col;g.globalAlpha=alpha;
     for(let j=0;j<80;j++){
      const rad=(58-2*i)*scale;
      g.fillRect(R(px+scale*36+rad*cos(j*.031)),R(py-rad*sin(j*.031)),2,1);
     }
    }
   }
  }
 }
 g.restore();
}

// --- Crisp Pixel-Art Lakeside Freight Railway, Steel Truss Bridge & Stone Tunnel ---
const first=-1900,arc=new Float64Array(portal-first+2);
for(let i=1;i<arc.length;i++)arc[i]=arc[i-1]+Math.hypot(1,route(first+i)-route(first+i-1));
function track(s){
 let lo=0,hi=arc.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(arc[mid]>s)hi=mid;else lo=mid}
 return first+lo+(s-arc[lo])/(arc[hi]-arc[lo]);
}
const wagons=Array.from({length:57},(_,i)=>{
 const kind=i<3?0:[1,1,3,2,4,2,1,3,4,1][F(i/4)%10];
 const length=[40,35,31,33,28][kind];
 return {kind,length,colour:F(rand(630+i)*6)};
});

function railway(cam,t,s){
 const {focus,mid,eye,offset,along,baseCliffX:origin,age}=cam;
 const air=curAir||WindWorld.atmosphere(eye,s);
 const world=(u,d,y)=>{
  const k=focus/(offset+d);
  return [W*.5+(origin+u-along)*k,mid+(eye-y)*k,d];
 };
 const point=(u,y,l=0)=>world(u,route(u)+l,y);
 const pixel=(x,y,d,c)=>{
  const p=y*W+x;
  if(x>=0&&x<W&&y>=0&&y<H&&d<=zbuf[p]+.35){rgba[p]=c;zbuf[p]=d}
 };
 function line(a,b,c){
  const steps=max(1,C(max(abs(a[0]-b[0]),abs(a[1]-b[1]))));
  for(let j=0;j<=steps;j++){
   const f=j/steps;
   pixel(R(a[0]+(b[0]-a[0])*f),R(a[1]+(b[1]-a[1])*f),a[2]+(b[2]-a[2])*f,c);
  }
 }
 function tri(a,b,c,col){
  const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,cx=c[0]-ax,cy=c[1]-ay;
  const det=bx*cy-by*cx;if(abs(det)<.001)return;
  const x0=max(0,C(min(ax,b[0],c[0]))),x1=min(W-1,F(max(ax,b[0],c[0])));
  const y0=max(0,C(min(ay,b[1],c[1]))),y1=min(H-1,F(max(ay,b[1],c[1])));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const v=((x-ax)*cy-(y-ay)*cx)/det,w=((y-ay)*bx-(x-ax)*by)/det;
   if(v>=-.00001&&w>=-.00001&&v+w<=1.00001)
    pixel(x,y,a[2]+v*(b[2]-a[2])+w*(c[2]-a[2]),col);
  }
 }
 function face(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}

 const refD=route(300)+offset;
 const fc=(r,gr,b,d=refD)=>fogRGB(r,gr,b,sat(air(d+offset)*.85));
 const steel=fc(46,54,62),steelLit=fc(108,118,126),rim=fc(166,162,146);
 const coal=fc(26,34,42),dark=fc(62,50,46);
 const ballast=fc(124,118,106),stoneLit=fc(138,136,128),stoneShd=fc(74,80,86);
 const pierRefl=fc(20,56,74);

 // Graded lakeside roadbed, gravel ballast, sleepers & twin steel rails
 for(let u=-472;u<portal;u+=8){
  const a=point(u,railLevel),b=point(u+8,railLevel);
  if(a[0]<-16||a[0]>W+16||a[1]>H+35)continue;
  const span=u>=bridgeA-6&&u<bridgeB;
  face(point(u,railLevel,-9),point(u+8,railLevel,-9),point(u+8,railLevel,9),point(u,railLevel,9),span?steelLit:ballast);
  face(point(u,railLevel,-9),point(u+8,railLevel,-9),point(u+8,railLevel-4.5,-11),point(u,railLevel-4.5,-11),span?steel:dark);
  for(const side of [-4,4])line(point(u,railLevel+1,side),point(u+8,railLevel+1,side),rim);
  if(!span)line(point(u,railLevel+.8,-6),point(u,railLevel+.8,6),dark);
 }

 // Crisp Steel Through-Truss Bridge & Stone Masonry Piers over the outlet river channel
 for(const side of [10,-10]){
  for(let j=0;j<12;j++){
   const a=bridgeA+j*(bridgeB-bridgeA)/12,b=a+(bridgeB-bridgeA)/12;
   const p=(u,y)=>point(u,y,side);
   if(j%3===0&&side===-10){
    face(p(a-5.5,0),p(a,0),p(a,18),p(a-3.5,18),stoneLit);
    face(p(a,0),p(a+5.5,0),p(a+3.5,18),p(a,18),stoneShd);
    line(p(a-5.5,1),p(a+5.5,1),coal);
    const baseP=p(a,0);
    const rLen=min(10,max(2,R(9*focus/(offset+baseP[2]))));
    for(let ry=1;ry<=rLen;ry++){
     const pxX=R(baseP[0]),pxY=R(baseP[1]+ry);
     if(pxY>=0&&pxY<H&&ry%2===0){
      for(let dx=-2;dx<=2;dx++){
       const xx=pxX+dx;
       if(xx>=0&&xx<W&&zbuf[pxY*W+xx]>=baseP[2]-4)rgba[pxY*W+xx]=pierRefl;
      }
     }
    }
   }
   line(p(a,18),p(b,18),steel);
   line(p(a,23),p(a,37),steel);
   line(p(a,j%2?23:37),p(b,j%2?37:23),side<0?steelLit:steel);
   line(p(a,37),p(b,37),steel);
   if(side<0)line(p(a,38),p(b,38),rim);
  }
 }

 // Arched Stone Masonry Tunnel Portal embedded into the wooded hillside
 const gate=(l,h)=>point(portal-5,h,l);
 for(let j=-16;j<=16;j++){
  const roof=railLevel+12+sqrt(max(0,256-j*j));
  const isArch=abs(j)>11;
  line(gate(j,railLevel),gate(j,roof),isArch?(j<0?stoneLit:stoneShd):coal);
  line(gate(j,roof-2.2),gate(j,roof+2.2),j<0?stoneLit:rim);
 }

 const bodyPal=[
  [178,62,42],  // 0 oxide red boxcar
  [44,90,118],  // 1 Pacific slate blue
  [214,154,58], // 2 warm ochre gold
  [198,200,186],// 3 crisp cream / silver
  [38,116,104], // 4 deep evergreen / teal
  [136,56,42]   // 5 burgundy freight brown
 ];
 const bodyShade=[
  [118,38,28],[28,58,78],[148,100,36],[136,140,128],[24,74,68],[88,36,28]
 ];

 let nose=arc[520-first]+age*speed;
 if(nose>arc[portal-first]+2040)return;

 for(let i=0;i<wagons.length;i++){
  const {kind,length,colour}=wagons[i];
  // Clear 2.6 m coupling gap between wagons so cars stay crisp and distinct
  const a=track(nose-length+1.3),b=track(nose-1.3);
  nose-=length;
  if(a>portal||b<-470)continue;
  const da=route(a),db=route(b),dx=b-a,dd=db-da;
  const len=Math.hypot(dx,dd);
  if(len<1)continue;
  const midD=(da+db)*.5;
  const carFog=sat(air(midD+offset)*.85);
  const cMix=(r,gr,b)=>fogRGB(r,gr,b,carFog);

  const local=(alongCar,lateral,y)=>{
   const u=min(portal-7,a+(alongCar*dx-lateral*dd)/len);
   return world(u,da+(alongCar*dd+lateral*dx)/len,railLevel+y);
  };
  const p=local(len*.5,0,7);
  if(p[0]<-28||p[0]>W+28||p[1]>H+16||p[1]<-16)continue;

  const carPxH=14*focus/(offset+midD);
  const carCoal=cMix(24,32,40),carSteel=cMix(56,64,72),carRoofLit=cMix(192,190,176);
  const carYellow=cMix(242,188,78),carRed=cMix(198,54,36),carOrange=cMix(234,116,38);
  const carWhite=cMix(248,244,218);

  function box(start,end,bottom,top,w,paint,roof,endCol){
   const l=local(start,-w,bottom),r=local(end,-w,bottom),tl=local(start,-w,top),tr=local(end,-w,top);
   const farL=local(start,w,top),farR=local(end,w,top);
   face(l,r,tr,tl,paint);
   face(tl,tr,farR,farL,roof);
   if(carPxH>=5){
    face(l,tl,farL,local(start,w,bottom),endCol||carCoal);
    face(r,tr,farR,local(end,w,bottom),paint);
   }
  }

  // Dark crisp chassis underframe + couplers
  box(0,len,1.5,3.8,4.2,carCoal,carSteel,carCoal);
  line(local(-1.5,0,2.5),local(len+1.5,0,2.5),carCoal);

  if(carPxH>=6){
   for(const axle of [4,7.5,len-7.5,len-4]){
    line(local(axle-1.2,-4.4,1),local(axle+1.2,-4.4,2),carCoal);
   }
  }

  if(kind===0){
   const mainC=i===1?carRed:carOrange;
   box(1,len-10,3.8,12.5,4.0,mainC,carSteel,carCoal);
   box(len-11,len-3.8,3.8,14.8,4.2,carOrange,carRoofLit,carCoal);
   box(len-4.2,len-.2,3.8,9.5,4.0,carRed,carOrange,carCoal);
   line(local(1,-4.3,6.2),local(len-4,-4.3,6.2),carYellow);
   line(local(len-10.2,-4.4,11.6),local(len-5.2,-4.4,11.6),carCoal);
   if(carPxH>=7){
    for(let x=5;x<18;x+=3.5)line(local(x,-4.3,8),local(x,-4.3,11),carCoal);
   }
   if(!i){
    const light=local(len,-3.2,9.2);
    line(light,local(len+1,-3.8,10),carWhite);
    if(light[0]>=0&&light[0]<W&&light[1]>=0&&light[1]<H&&zbuf[R(light[1])*W+R(light[0])]>=light[2]-2){
     glows.push({x:R(light[0]),y:R(light[1]),kind:'cabin',r:2});
    }
   }
   for(let j=0;j<4;j++){
    const u=mod(t*1.3+j*.25,1),e=local(8-u*22,0,14.5+u*9+sin(t*3.5+j));
    if(u<.58)pixel(R(e[0]),R(e[1]),e[2],u<.26?carSteel:carRoofLit);
   }
  }else if(kind===1){
   const c1=bodyPal[colour],c2=bodyPal[(colour+2)%6],s1=bodyShade[colour];
   box(1,len-1,3.8,9.8,4.1,cMix(c1[0],c1[1],c1[2]),carSteel,cMix(s1[0],s1[1],s1[2]));
   box(1,len-1,10.2,16.2,4.1,cMix(c2[0],c2[1],c2[2]),colour===0?carYellow:carRoofLit,carCoal);
   line(local(1,-4.3,10),local(len-1,-4.3,10),carCoal);
  }else if(kind===2){
   const logLit=cMix(174,118,68),logMid=cMix(128,80,46),logDark=cMix(78,48,30);
   box(1,len-1,3.8,6.8,3.6,logDark,logMid,carCoal);
   box(1,len-1,6.8,9.6,3.4,logMid,logLit,logDark);
   box(1.5,len-1.5,9.6,11.6,3.0,logLit,carYellow,logMid);
   if(carPxH>=5){
    for(let j=3;j<len-1;j+=7)line(local(j,-4.2,3),local(j,-4.2,12.2),carSteel);
   }
  }else if(kind===3){
   box(2,len-2,4.0,11.0,3.8,carCoal,carSteel,carCoal);
   box(3,len-3,11.0,12.5,2.6,carSteel,carRoofLit,carCoal);
   box(len*.44,len*.58,12.5,14.2,1.6,carCoal,carRoofLit,carCoal);
   if(carPxH>=6)line(local(3,-4.1,9.6),local(len-3,-4.1,9.6),carRoofLit);
  }else{
   const c=bodyPal[colour],sh=bodyShade[colour];
   box(1.5,len-1.5,3.8,13.0,4.1,cMix(c[0],c[1],c[2]),carRoofLit,cMix(sh[0],sh[1],sh[2]));
   if(carPxH>=6){
    box(len*.38,len*.62,4.5,12.2,4.2,cMix(sh[0],sh[1],sh[2]),carRoofLit,carCoal);
   }
  }
  if(i===wagons.length-1)line(local(.8,-4.2,5),local(.8,-4.2,8),carRed);
 }
}

// --- Main Terrain & Calm Pixel-Art Water Renderer ---
function drawTerrain(cam,s,time,snowAmt,wetDark,alt){
 if(!rows)rows=makeRows();
 invalidateNearCliff(cam.baseCliffX);
 if(!frameImg||frameImg.width!==W||frameImg.height!==H){
  frameImg=g.createImageData(W,H);
  rgba=new Uint32Array(frameImg.data.buffer);
  occ=new Int32Array(W);zbuf=new Float32Array(W*H);crowns=new Int32Array(W);
 }
 rgba.fill(0);zbuf.fill(Infinity);crowns.fill(H);occ.fill(H);glows.length=0;

 const {focus,mid,eye,along,offset,horizon,baseCliffX}=cam;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const high=sm(4200,16000,alt);
 // Cool atmospheric blue perspective (matches sky cleanly at 5,000-12,000 m)
 const fogR=(night>.45?18:warm>.25?212*(1-cover*.25):144-cover*26)*(1-high*.34)+(night>.45?12:118)*high*.34;
 const fogG=(night>.45?34:warm>.25?154*(1-cover*.18):186-cover*20)*(1-high*.34)+(night>.45?26:164)*high*.34;
 const fogB=(night>.45?60:warm>.25?126*(1-cover*.10):210-cover*12)*(1-high*.34)+(night>.45?54:204)*high*.34;
 rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark);

 const air=WindWorld.atmosphere(eye,s);
 curAir=air;
 const half=W*.5,maxD=WindWorld.horizon(eye+4700);
 let band=0,bottom=H;

 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d,D=d+offset;
  if(D<3||D>maxD||(d<0&&baseCliffX===null))continue;
  while(band<silhouettes.length&&D>=silhouettes[band].range)saveEdge(band++);
  const k=focus/D,base=mid+eye*k+focus*D/R2;
  const frontX=j>0&&baseCliffX!==null&&d<500&&d>-124?
    (rows[j-1].d<=-124?-Infinity:rows[j-1].rim+baseCliffX):Infinity;
  const ceilMax=d<-124?155:d<900?395:d<4200?1350:6500;
  if(j%12===0){
   bottom=0;
   for(let x=0;x<W;x++)bottom=max(bottom,occ[x]);
  }
  if(base-k*ceilMax>bottom+2)continue;
  const step=1/(k*r.dx),start=along/r.dx-half*step;
  const iMin=F(start)-3,iMax=C(start+step*W)+3;
  cacheStrip(r,iMin,iMax,baseCliffX);
  if(base-k*(r.high+42)>bottom+2)continue;

  const lat=D/(R2*focus),fade=air(D);
  const fogAmt=sat(fade+.11*sm(2400,22000,D)*(1-fade)*(1-sm(3800,12000,eye)));
  const fog=R(63*fogAmt)*1024;
  const rh=r.h,cols=r.col,detail=r.detail,shade=r.shade;
  const prevR=j>0?rows[j-1]:null;
  const prevDDelta=prevR?max(1,d-prevR.d):1;

  // World-cell prop pass: visits every integer world cell deterministically -> ZERO tree popping!
  if(d<1680&&d>-96&&r.high>1){
   const ci0=F(start)-1,ci1=C(start+step*W)+1;
   for(let ci=ci0;ci<=ci1;ci++){
    const cp=ci&MASK;
    const det=detail[cp]&127;
    if(!det)continue;
    const px=R((ci-start)/step);
    if(px<-24||px>=W+24)continue;
    const cx=min(W-1,max(0,px));
    const centre=base+lat*(px-half)*(px-half);
    const py=max(0,R(centre-rh[cp]*k));
    if(py<=occ[cx]+40*k){
     stampProp(px,py,det,k,ci*53+31*j,time,night,snowAmt,d,fogAmt);
    }
   }
  }

  // Row-constant world cluster dimensions (guarantees 100% stationary clusters across frames!)
  const clusterW=max(4,r.dx*2.4),clusterH=max(4,r.dx*2.6);
  // Distance-stable water streamline spacing (eliminates mid-distance shimmer!)
  const laneStep=D<320?1.4:D<750?3.4:7.2;
  const dashPeriod=D<320?11.5:D<750?18.5:28.0;

  for(let x=0;x<W;x++){
   const end=occ[x];if(!end)continue;
   const q=start+x*step,i=F(q),v=q-i,p=i&MASK,idx=R(q)&MASK;
   const boundary=(detail[p]^detail[(i+1)&MASK])&128;
   const elev=boundary?rh[idx]:rh[p]+(rh[(i+1)&MASK]-rh[p])*v;
   const centre=base+lat*(x-half)*(x-half);
   const top=max(0,R(centre-elev*k));
   if(top>=end)continue;

   const worldX=q*r.dx;
   // True 2D directional sunlight (cross-slope sx + depth-slope sz) -> bold pixel-art light & shadow planes!
   const sx=(rh[(idx+1)&MASK]-rh[(idx-1)&MASK])/(2*r.dx);
   let sz=0;
   if(prevR&&!boundary&&elev>1&&d>350){
    const pq=F(worldX/prevR.dx+.5);
    if(pq>=prevR.first&&pq<=prevR.last){
     sz=max(-1.8,min(1.8,(elev-prevR.h[pq&MASK])/prevDDelta));
    }
   }
   const invN=1/sqrt(sx*sx+sz*sz+1);
   const ndotl=(sx*.74+0.54+sz*.38)*invN;
   const light=max(-8,min(8,R((ndotl-.52)*15)));

   let tone=cols[idx];
   if(tone===25&&light<0)tone=light<-3?26:27;
   const water=tone>=10&&tone<=13;
   const level=min(31,max(0,15+shade[idx]+(water?0:light)));
   const ink=paintTable[fog+tone*32+level];
   const face=(detail[idx]&128)&&end-top>3&&baseCliffX!==null&&
     (end-top>8*k||frontX<worldX+r.dx*.56);

   if(face){
    // Sculpted basalt & granite gorge cliff + multi-stream waterfall
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(rgba[off])continue;
     rgba[off]=y>top?wallInk(worldX-baseCliffX,d,(centre-y)/k,time,elev,fog,baseCliffX):ink;
     zbuf[off]=d;
    }
   }else if(water&&D<1600){
    // Calm, crisp Maldives/Tokyo-grade pixel-art water with clear downstream flow & bank reflection!
    const isUpper=elev>150;
    const speedFlow=baseCliffX!==null&&isUpper?sm(baseCliffX+r.rim-88,baseCliffX+r.rim,worldX):0;
    const flowVel=isUpper?(5.8+speedFlow*11.5):2.8;
    const baseTone=tone;
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(rgba[off])continue;
     const rz=(eye-elev)*focus/max(.12,y-mid);
     const rx=along+(x-half)*rz/focus;
     const wd=rz-offset;
     const lane=F(wd/laneStep);
     const streamShift=rx-time*flowVel+(lane&1)*(dashPeriod*.48);
     const dashCell=F(streamShift/dashPeriod);
     const dashFrac=(streamShift/dashPeriod)-dashCell;
     const h0=rand(dashCell*137+lane*911+19);
     const dashLen=.18+.36*h0+speedFlow*.26;
     let wTone=baseTone,wLevel=level;
     // Subtle evergreen shoreline reflection strictly inside the upper river channel
     if(isUpper&&cam.near>.04){
      const farBankDist=(river(rx)+halfRiver(rx))-wd;
      if(farBankDist>0&&farBankDist<28){
       const treeSilhouette=15+9*sin(rx*.16)+5*sin(rx*.37);
       if(farBankDist<treeSilhouette){
        const waveCut=sin(wd*1.8+rx*.15-time*2.2);
        if(waveCut>-.35){
         wTone=farBankDist<10?0:10;
         wLevel=max(2,level-(farBankDist<10?3:2));
        }
       }
      }
     }
     // Crisp 1px directional downstream streamlines & glints (keeps ~82% calm!)
     if(dashFrac<dashLen){
      if(speedFlow>.28&&h0>.50){
       wTone=h0>.74?13:12;
       wLevel=min(31,level+4);
      }else if(h0>.85&&D<1150){
       wTone=13;
       wLevel=min(31,level+3);
      }else if(h0<.22&&D<900){
       wLevel=max(0,wLevel-2);
      }else if(h0>.65&&D<1100){
       wLevel=min(31,wLevel+1);
      }
     }
     rgba[off]=paintTable[fog+wTone*32+wLevel];
     zbuf[off]=d;
    }
   }else if(end-top<=2||d<460){
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(!rgba[off]){rgba[off]=ink;zbuf[off]=d;}
    }
   }else{
    // 100% World-Anchored Pixel-Art Slope Clusters (ZERO vertical streaks, ZERO camera jitter!)
    const wxCell=F(worldX/clusterW);
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(rgba[off])continue;
     const wy=(centre-y)/k;
     const wyCell=F(wy/clusterH);
     const hCluster=rand(wxCell*433+wyCell*193+j*17);
     const facet=y===top?1:hCluster>.74?1:hCluster<.24?-2:0;
     let ftone=tone;
     // World-elevation stratification on steep mountain walls (no stretched snow or rock curtains!)
     if(ftone===25&&wy<1840+90*hCluster)ftone=light<0?26:27;
     else if(ftone===27&&wy<1620+80*hCluster)ftone=26;
     else if((ftone===18||ftone===19||ftone===26)&&wy<1180+90*hCluster)ftone=light<0?1:2;
     rgba[off]=paintTable[fog+ftone*32+min(31,max(0,level+facet))];
     zbuf[off]=d;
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
   const off=y*W+x;if(!rgba[off])rgba[off]=hCol;
  }
 }
 if(baseCliffX!==null&&eye<1950)railway(cam,time,s);
 g.putImageData(frameImg,0,0);
}

function drawPostGlows(s){
 if(!glows.length)return;
 const night=sat(s.night||0);
 g.save();
 for(let i=0;i<glows.length;i++){
  const p=glows[i];
  const r=min(4,p.r);
  if(p.kind==='smoke'){
   g.globalAlpha=.24*(1-night*.5);
   g.fillStyle='#d2dce0';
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
 grad.addColorStop(.52,'#7db7c6');
 grad.addColorStop(1,'#cfe2dc');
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
  if(r.d>=0&&r.last<r.first&&cacheCliffKey===null){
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

 if(!viewer&&gameCliffX===null&&z>0){
  transitionT=(reduced||previousZ===null||z>360)?11:0;
  gameCliffX=(time-transitionT)*CRUISE+102;
 }
 if(!viewer)previousZ=z;
 const anchor=viewer&&preview?preview.anchor:gameCliffX;
 const cam=enfCamera(W,H,z,time,anchor,viewer);
 drawTerrain(cam,s,time,snowAmt,wetDark,z);
 atmosphere(cam,s,time);
 g.save();g.globalCompositeOperation='source-atop';
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const tint=(col,a)=>{if(a>.004){g.globalAlpha=min(1,a);g.fillStyle=col;g.fillRect(0,0,W,H);}};
 tint('#52606c',.32*cover);
 tint('#f0782c',.24*warm);
 tint('#081430',.76*night);
 tint(night>.45?'#132844':'#9cc0ce',.08*sm(7500,28000,z));
 g.restore();

 drawPostGlows(s);

 out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1;
 out.drawImage(buf,0,0,w,h);out.restore();
 return typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,z,s,'enf',time,wind,viewer);
}

function update(on,isPlaying,dt,still){
 const step=min(.25,max(0,dt||0));
 reduced=!!still;
 if(!on){wasOn=false;playing=false;previousZ=null;return}
 if(!wasOn||(isPlaying&&!playing)){
  clock=0;gameCliffX=null;transitionT=0;previousZ=null;
 }else if(!still){
  clock+=step;
  if(gameCliffX!==null)transitionT+=step;
 }
 wasOn=on;playing=isPlaying;
}
function seekAltitude(z){
 if(z<=0){clock=0;gameCliffX=null;transitionT=0;previousZ=0;return}
 if(gameCliffX===null||transitionT<11){
  transitionT=11;
  gameCliffX=(clock-transitionT)*CRUISE+102;
 }
}
function showFlight(out,time,w,h,s,alt,auto,windSpeed){
 let a=max(0,alt),pulse=0;
 const t=auto?mod(time,40):time;
 let age=0;
 if(auto){
  age=max(0,t-4);
  a=240*sm(4,10,t)+7760*sm(17,35,t);
  pulse=sin(PI*sm(4,32,t));
 }else if(a>0)age=11+t;
 preview={age,anchor:age>0?(auto?4:-11)*CRUISE+102:null};
 const f=close(a);
 attitude=null;
 sky(out,w,h,s,a);
 const haze=scene(out,w,h,a,t,s,{wind:windSpeed},true);
 preview=null;
 if(window.Kilimanjaro?.plane){
  Kilimanjaro.plane(out,w*.48,h*(.26+.20*f-.045*pulse),t,f,.015*sin(t)+.09*pulse,.03*sin(t*1.9),.014*cos(t),.12+.44*pulse,pulse*(1-.83*f),pulse,1+.64*f);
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
 seekAltitude,
 update,
 showFlight,
 close,
 framing:(...a)=>window.Kilimanjaro?.framing?Kilimanjaro.framing(...a):{zoom:1,centre:.26},
 plane:(...a)=>window.Kilimanjaro?.plane?.(...a),
 reset:()=>{previousZ=null;gameCliffX=null;transitionT=0;clock=0;wasOn=false;playing=false;},
 get time(){return clock},
 get cliffX(){return gameCliffX},
 get transitionTime(){return transitionT}
};
})();
