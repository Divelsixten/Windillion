/* Windillion 0.4.57 · Sri Lanka – Ella & Nine Arch Bridge.
   Unified 3D metric topography (0 m to 32,000 m) rendered with deliberate pixel-cluster art,
   contour-aligned tea plantations, sweeping curved Nine Arch Bridge with grounded piers & abutments,
   and an articulated Sri Lankan Class S12 blue highland train.
   Coordinates in metres: x follows the flight, d is depth across the flight path, y is elevation. */
window.SriLanka=(()=>{
'use strict';
const {sin,cos,min,max,round:R,floor:F,ceil:C,abs,sqrt,pow,atan2,hypot,PI}=Math;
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
function mixInk(a,b,w){
 const u=1-w;
 return packRGB((a&255)*u+(b&255)*w,((a>>8)&255)*u+((b>>8)&255)*w,((a>>16)&255)*u+((b>>16)&255)*w);
}

const REVISION='0.4.57';
const R2=WindWorld.diameter;
const CRUISE=16.5;       // Scenic highland flight speed alongside the Ella train (~60 km/h)
const RAIL_Y=30.0;       // Nine Arch Bridge deck elevation above the ravine stream (metres)
const BRIDGE_X0=16;      // Single finite Nine Arch Bridge left hillside abutment
const BRIDGE_X1=154;     // Single finite Nine Arch Bridge right hillside abutment
const ARCH_COUNT=9;
const BAND_SIZE=1024,MASK=BAND_SIZE-1;

// Smooth low-frequency spatial field (used strictly for coherent 3D terrain relief & organic grove layout,
// NEVER as per-pixel surface noise static!).
const LATTICE=new Float32Array(65536);
for(let i=0;i<65536;i++)LATTICE[i]=rand(i+24731)*2-1;
function N(x,y,s){
 x/=s;y/=s;
 const i=F(x),j=F(y),a=i+373*j;
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return (LATTICE[a&65535]*(1-x)+LATTICE[(a+1)&65535]*x)*(1-y)+
        (LATTICE[(a+373)&65535]*(1-x)+LATTICE[(a+374)&65535]*x)*y;
}
function fbm(x,y,s){
 return N(x,y,s)*.60+N(x+113,y-59,s*.48)*.28+N(x-47,y+191,s*.24)*.12;
}

// --- SHARED 3D RAILWAY CURVE (Dramatic Sweeping Nine Arch Bridge Arc -> Scenic Tea-Hill S-Curves) ---
// Left abutment sweeps deep back into the jungle gorge (d = 102 m); right abutment approaches the camera (d = 60 m),
// producing the unmistakable receding-left -> monumental-right sweeping perspective of Ella's Nine Arch Bridge!
function trackD(x){
 const sCurve=62+18*sin((x-154)*.0135-.8)+8*cos((x-154)*.024+.5);
 const bm=sm(BRIDGE_X0-65,BRIDGE_X0+10,x)*(1-sm(BRIDGE_X1-10,BRIDGE_X1+65,x));
 const u=sat((x-BRIDGE_X0)/(BRIDGE_X1-BRIDGE_X0));
 // Sweeping convex bow toward camera on the right, tucking back into the misty ravine on the left
 const bridgeD=102-42*sm(0,1,u)+5*sin(u*PI)**2;
 return sCurve*(1-bm)+bridgeD*bm;
}
function trackSlope(x){return (trackD(x+2)-trackD(x-2))*.25}
function trackCurv(x){return (trackD(x+6)-2*trackD(x)+trackD(x-6))/36}

// Option-A uniform framing (close(0)=1, centre=0.50, zoom=1.70) — untouched camera mechanics & glider position.
const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.175*close(a);
const cameraEye=a=>RAIL_Y+10.2+max(0,a);

// Persistent runtime canvas & buffers
const buf=make(640,360),g=buf.getContext('2d'),H=360;
let W=640,clock=0,running=false,playing=false,t=0,z=0,wind=12,rain=0,skyLight={},cam=null;
let frameImg=null,rgba=null,occ=null,zbuf=null,crowns=null;
const glows=[];
let front=0,wetness=0,lastTime=0;

// Cloud silhouette clipping shared with WindClouds (preserves WebGL2 cloud/limb optimization & CPU fallback)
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

// --- HARMONIOUS HUE-SHIFTED PIXEL-ART PALETTE ---
// Shadows cool into deep pine-teal & indigo; sunlit tops warm into golden-olive & ochre;
// Distant tropical hills recede cleanly through emerald -> misty jade -> slate-teal -> soft aerial azure (ZERO alpine snow!).
const PAINTS=[
 [20,50,56],   // 0  deep cool pine-indigo canopy & ravine shadow
 [30,70,62],   // 1  deep tropical rainforest shadow
 [46,92,62],   // 2  rich shaded jungle & tea terrace furrow
 [70,119,64],  // 3  lush mid highland tea & foliage green
 [94,135,78], // 4  warm sunlit tea-bush green
 [132,158,95], // 5  sun-kissed young tea shoots & crown highlight
 [180,191,126],// 6  warm sunlit golden-olive rim highlight
 [132,155,99], // 7  lowland Sri Lankan paddy sage-olive
 [180,173,112],// 8  sunlit golden rice terraces / open clearing
 [140,98,68],  // 9  warm laterite Sri Lankan footpath & hillside earth
 [47,83,88],   // 10 misty forested Ella ridge shadow (aerial band 1)
 [71,114,109], // 11 sunlit misty forested Ella slope (aerial band 1)
 [57,64,60],[124,127,114], // 12–13 silver bark
 [62,68,44],[102,110,74],  // 14–15 mossy bark
 [54,49,45],   // 16 deep arch vault / dark stone crevice
 [99,90,76],   // 17 shaded weathered colonial masonry
 [148,134,110],// 18 mid warm sandstone masonry
 [191,169,134],// 19 sunlit warm colonial ochre stone
 [223,208,174],// 20 golden sunlit masonry & keystone highlight
 [26,70,104],  // 21 deep sapphire Indian Ocean
 [37,98,134],  // 22 offshore cerulean ocean / deep river channel
 [60,138,158], // 23 turquoise coastal shelf & highland rivers / tanks
 [120,186,184],// 24 shallow turquoise coral reef & sunlit stream glint
 [216,197,152],// 25 pale river sandbar & golden Sri Lankan beach
 [228,240,238],// 26 mountain brook whitewater / waterfall foam
 [71,49,40],   // 27 dark teak timber stilts & bark shadow
 [120,82,58],  // 28 warm sunlit teak wood & trunk
 [158,76,54],  // 29 weathered terracotta tile roof
 [223,210,184],// 30 warm cream plaster wall / veranda stucco
 [248,207,118],
 // Shaded evergreen, cool ravine, olive, laurel, cropped tea and sparse blossom.
 [18,48,46],[32,72,58],[54,95,67],[83,123,84],[132,157,103],
 [22,49,57],[31,71,70],[46,95,86],[77,122,101],[127,157,127],
 [39,57,45],[61,84,55],[90,111,68],[121,139,84],[167,171,111],
 [27,54,55],[42,79,69],[64,106,81],[98,133,94],[150,165,115],
 [37,67,54],[56,95,65],[83,122,74],[117,149,86],[159,177,109],
 [141,57,56],[187,77,66],[230,137,104],
 [103,138,80],[93,119,75],[84,112,82],[116,108,75]
];

const paintTable=new Uint32Array(64*64*32);
let lutKey='';
function rebuildLUT(fogR,fogG,fogB,wetDark){
 const key=`${fogR|0},${fogG|0},${fogB|0},${R(wetDark*10)}`;
 if(key===lutKey)return;
 lutKey=key;
 for(let fog=0;fog<64;fog++){
  const fm=fog/63,inv=1-fm;
  for(let m=0;m<64;m++){
   const src=PAINTS[m];
   const isWater=m>=21&&m<=24;
   const wet=isWater||m===26||m===31?1:(1-wetDark*(m>=16&&m<=20?.16:.08));
   for(let sh=0;sh<32;sh++){
    // Calm cel-quantized shading steps (gentle warmth in light, cool hue-shift in shade, zero harsh contrast!)
    const q=R((sh-15)/2)*2;
    const v=1+q*(isWater?.012:.020);
    const r=(src[0]*v+q*1.05)*wet;
    const gr=(src[1]*v+q*.70)*wet;
    const b=(src[2]*v-q*.45)*wet;
    paintTable[fog*2048+m*32+sh]=packRGB(r*inv+fogR*fm,gr*inv+fogG*fm,b*inv+fogB*fm);
   }
  }
 }
}
rebuildLUT(154,196,210,0);

// --- UNIFIED 3D GEOGRAPHY & HYDROLOGY (0 m to 760 km — ZERO DISCONNECTED BACKDROP LAYERS!) ---

// Stylised highland drainage. Both streams leave the valley well before the northern plains.
function riverX(d){
 return 165*cos(d*.0021)+64*sin(d*.0047)+21*sin(d*.009)
   +sm(2400,13000,d)*(900*sin(d*.00044)+d*.41);
}
function tribX(d){
 return -1100+360*cos(d*.0016)+68*sin(d*.0035)-sm(2400,8000,d)*d*.48;
}
// Distinct basins, with narrow bays in the floodplain.
const tanks=[[-5600,21800,560,2100],[9300,34500,2050,1280],
 [-12800,72500,1280,2200],[24800,104000,2300,4300],[-39000,147000,3000,1550],
 [8100,192000,2000,3400],[41000,165000,1600,3900],[-47000,199000,2900,1700]];
// Sculpted lush rounded Ella Highland hills & forested escarpments (Ella Rock, Little Adam's Peak, Namunukula)
// Tall enough to rise majestically behind the near Demodara hill saddles in 2 misty blue-green layers (ZERO alpine spikes!).
const TROPICAL_HILLS=[
 // [cx, cd, height, rx, rd, skew] — lush broad green highland ridges flanking the misty Ella Gap valley!
 [-5100,8200,980,2600,2000,.16],
 [-2850,7400,1060,2150,1750,.12], // Western Ella forested mountain shoulder (visible left of sky at 0 m!)
 [-1150,8200,640,1650,1450,-.08], // Soft misty saddle opening into Ella Gap
 [1650,7800,860,2050,1650,-.12],  // Little Adam's Peak lush rounded ridge (visible center-right!)
 [3350,7200,1180,2400,1850,.14],  // Ella Rock grand forested highland bluff (visible right of sky at 0 m!)
 [5300,8400,960,2550,2050,.10],
 [-4200,14200,1260,3400,2600,.14],
 [600,15400,1040,3100,2400,-.10],
 [4500,13800,1320,3500,2700,.16]
];
function tropicalRidgeH(x,d,a,m){
 let best=0;
 const local=mod(x+6600,13200)-6600;
 for(const p of TROPICAL_HILLS){
  const dz=d-p[1];
  if(abs(dz)>p[4]*1.45)continue;
  let dx=local-p[0]+dz*p[5];
  if(dx>6600)dx-=13200;if(dx<-6600)dx+=13200;
  const r2=(dx/p[3])**2+(dz/p[4])**2;
  if(r2>=1.35)continue;
  const shoulder=max(0,1-r2*.76);
  const crease=abs(N(x+dz*.51+270*m,d*.69,430));
  const spur=.09*sin(dx*.0032+dz*.0018+m*2.2)+.07*a+.095*m-.11*crease;
  const h=p[2]*shoulder**1.24*(1+spur+.04*N(x,d,205)+.018*N(x,d,95));
  if(h>best)best=h;
 }
 return best;
}

// Hand-composed hillside buildings (4 distinct regional architectures — ZERO uniform grid clones!)
// Each building carves a level earthen pad in nearValleyH(x, d) so stilts/foundations are 100% physically anchored.
const BUILDINGS=[
 {wx:78,wd:116,kind:6,padR:7.5},  // Hero multi-level wooden stilt Tea-View Café overlooking the curved Nine Arch Bridge!
 {wx:48,wd:124,kind:9,padR:4.5},  // Small wooden viewpoint gazebo perched on the western tea terrace
 {wx:112,wd:102,kind:8,padR:5.5}, // Cozy tea-picker hillside cottage on the eastern slope
 {wx:258,wd:116,kind:7,padR:8.0}, // Colonial whitewashed tea-estate bungalow further along the curving route
 {wx:412,wd:122,kind:8,padR:5.5}, // Hillside cottage on a sunny ridge clearing
 {wx:565,wd:114,kind:6,padR:7.5}  // Second hillside café overlooking the valley curves
];

// Sri Lanka teardrop island contour (>0 = Indian Ocean, <0 = land) for high-altitude climb (10k..32k m).
function islandMetric(x,d){
 const wx=x+32400+30500*sm(67000,266000,d)+14000*N(x,d,58000)+5200*N(x+3100,d-2700,21000);
 const wd=d+11000*N(x-7200,d+4100,54000)+4100*N(x,d,19000);
 const u=(wd-109000)/205000;
 const halfW=max(26000,(118000-52000*sm(-.15,.95,u)-26000*sm(.55,1.08,u))*(1+.11*sin(u*5.4+.4)));
 const rx=wx/halfW;
 const bay=.085*N(wx,wd,28000)+.042*N(wx-8000,wd+5000,11500);
 const teardrop=sqrt(rx*rx+u*u*.94)-1+bay;
 const jx=(wx+8000)/27000,jd=(wd-319000)/18000;
 const jaffna=sqrt(jx*jx+jd*jd)-1+.08*N(wx,wd,12000);
 const ix=(wx+145000)/155000,id2=(wd-548000)/110000;
 const india=d>380000?sqrt(ix*ix+id2*id2)-1+.09*N(wx,wd,42000):2;
 return min(teardrop,jaffna*.92,india);
}

// Single authoritative 3D valley elevation function shared by terrain, bridge pier footings, abutments & buildings!
// Smoothly blends the sculpted Ella gorge & Demodara tea hills into the wider Central Highlands with ZERO seams.
function nearValleyH(x,d){
 const td=trackD(x);
 const fromTrack=d-td;
 const nBroad=fbm(x+80,d,110),nMed=N(x,d,34);

 // 1) Deep U-shaped Nine Arch Gorge carved smoothly between the left (x=16) and right (x=154) hillside abutments!
 const uBridge=(x-BRIDGE_X0)/(BRIDGE_X1-BRIDGE_X0);
 const spanBowl=sm(-.04,.16,uBridge)*(1-sm(.84,1.04,uBridge));
 const gorgeDepth=spanBowl*sm(44,-8,fromTrack)*26.5;

 // 2) Sculpted 3D rolling Demodara tea hills behind the railway:
 // Graceful central café knoll (~46 m) dipping smoothly into left/right valley saddles (~38 m)
 // so lush misty tropical Ella mountains rise grandly behind the ridge into ~36% open tropical sky!
 const hillDist=max(0,fromTrack-4.5);
 const heroHill=12.2*Math.exp(-(((x-78)/58)**2+((d-138)/54)**2));
 const eastSpur=10.5*Math.exp(-(((x-166)/52)**2+((d-120)/50)**2));
 const westSpur=9.8*Math.exp(-(((x+8)/56)**2+((d-146)/52)**2));
 const routeHills=sm(160,260,x)*(10.5+5.0*sin(x*.019+.6)+3.4*cos(x*.031+d*.012));
 const baseRise=min(12.5,pow(hillDist/115,.92)*10.2*(.84+.20*nBroad));
 const farDip=1-sm(165,330,hillDist)*.42;
 const backHill=(baseRise+(heroHill+eastSpur+westSpur+routeHills)*sm(0,24,hillDist))*farDip+nMed*1.8*sm(0,25,hillDist);

 // 3) Foreground gorge slope sloping naturally downward toward the ravine stream in front of the track
 const frontSlope=fromTrack<-4.0?-(abs(fromTrack+4.0)*.46+max(0,nMed)*1.6):0;

 // 4) Solid earthen railway embankment shelf outside the bridge
 const onBridge=sm(BRIDGE_X0-6,BRIDGE_X0+5,x)*(1-sm(BRIDGE_X1-5,BRIDGE_X1+6,x));
 const shelfBlend=(1-onBridge)*(1-sm(3.0,9.5,abs(fromTrack)));

 let h=RAIL_Y+frontSlope+backHill-gorgeDepth;
 if(shelfBlend>.005)h=h*(1-shelfBlend)+RAIL_Y*shelfBlend;

 // Floor of the gorge around the winding mountain stream
 const streamCenter=BRIDGE_X0+74+14*sin(d*.038);
 const streamCarve=spanBowl*sm(24,-4,fromTrack)*sm(16,2,abs(x-streamCenter))*2.4;
 h=max(3.2,h-streamCarve);

 // Carve exact level foundation pads for the hillside buildings so stilts & stone terraces anchor cleanly
 if(d>88&&d<142){
  for(const b of BUILDINGS){
   const dist=hypot(x-b.wx,d-b.wd);
   if(dist<b.padR*1.6){
    const pad=1-sm(b.padR*.7,b.padR*1.6,dist);
    const padH=RAIL_Y+6.2+heroHill*.50*(1-sm(0,95,abs(b.wx-78)));
    h=h*(1-pad)+padH*pad;
   }
  }
 }
 return h;
}

let rows=null;

// Unified continuous terrain sampler (smoothly blends near 3D Ella valley into mid-highlands & 32 km Sri Lanka island!)
function samplePoint(r,i){
 const p=i&MASK,d=r.d,x=i*r.dx;
 r.light[p]=NaN;r.basin[p]=1;
 const id=i*37+R(d*11)*97+19,gr=rand(id);
 let h=0,tone=3,shade=0,surf=0; // surf: 0=plain/distant, 1=tea-cluster, 2=canopy-cluster, 3=gorge-cluster

 // --- FAR COASTAL BLEND & INDIAN OCEAN (> 28 km) ---
 const coast=d>28000?islandMetric(x,d):-1;
 if(coast>0){
  const a=N(x+130,d,1400*16),small=N(x,d,1350);
  const shelf=coast+.022*small;
  h=0;
  tone=shelf<.014?25:shelf<.058?24:shelf<.15?23:shelf<.38?22:21;
  shade=R(1.4*a+small);
  r.h[p]=h;r.col[p]=tone;r.shade[p]=shade;r.surf[p]=0;
  return;
 }

 // --- NEAR & MID-NEAR UNIFIED 3D ELLA VALLEY (d < 360 m, smoothly blending into wide highlands across 240..360 m!) ---
 const farBlend=sm(240,360,d);
 let nearH=0,nearTone=3,nearShade=0,nearSurf=1;
 if(farBlend<1){
  nearH=nearValleyH(x,d);
  const td=trackD(x),fromTrack=d-td;
  const uBridge=(x-BRIDGE_X0)/(BRIDGE_X1-BRIDGE_X0);
  const spanBowl=sm(-.02,.15,uBridge)*(1-sm(.85,1.02,uBridge));
  const nBroad=fbm(x+80,d,88),nMed=N(x,d,24);

  // Winding rocky mountain stream along the flat floor of the Nine Arch gorge (dark mossy banks — zero bright tan vertical steps!)
  const brookX=BRIDGE_X0+74+14*sin(d*.038);
  const inBrook=spanBowl>.35&&nearH<6.2&&fromTrack>-16&&fromTrack<8&&abs(x-brookX)<3.6;
  const onBank=spanBowl>.35&&nearH<7.2&&fromTrack>-16&&fromTrack<8&&abs(x-brookX)<5.2&&!inBrook;

  // Solid gravel railway shoulder outside the bridge
  const onBridge=sm(BRIDGE_X0-5,BRIDGE_X0+5,x)*(1-sm(BRIDGE_X1-5,BRIDGE_X1+6,x));
  const onBallast=onBridge<.5&&abs(fromTrack)<3.2;

  // Sculpted tea clearings on the central Demodara slopes framed by lush darker rainforest pockets on flanks & crest!
  const teaClearing=fromTrack>5&&d<195&&nearH>RAIL_Y-1&&(abs(x-80)<54||nBroad>.04);

  if(inBrook){
   nearH=3.2;
   const rip=sin(x*1.8+d*2.6)*.5+.5;
   nearTone=rip>.78?24:abs(x-brookX)<2.0?22:23;
   nearShade=R((rip-.5)*3);nearSurf=0;
  }else if(onBank){
   nearTone=nMed>0?17:1;nearShade=-2;nearSurf=3; // Dark mossy wet stream rocks
  }else if(onBallast){
   nearTone=abs(fromTrack)<2.1?17:9;nearShade=0;nearSurf=0;
  }else if(teaClearing){
   // Calm sunlit tea-terrace hills with subtle warm-olive sunlit shoulders & lush emerald hollows
   const sunZone=nBroad*.45+nMed*.32;
   nearTone=sunZone>.25?61:sunZone>.02?3:2;
   nearShade=R(nBroad*2+nMed*1.4);nearSurf=1;
   if(abs(mod(x+d*.17+3*sin(d*.112)+5*sin(x*.06),31)-15.5)<.82)nearTone=9;
  }else if(nearH<RAIL_Y-3){
   nearTone=nMed>.2?2:1;nearShade=R(-2+nMed*2);nearSurf=3;
  }else{
   nearTone=nBroad>.22?3:nMed>-.15?2:1;nearShade=R(nBroad*2);nearSurf=2;
  }

 }

 // --- MID-TO-FAR CONTINUOUS CENTRAL HIGHLANDS -> LOWLANDS -> SRI LANKA ISLAND ---
 if(farBlend>0){
  // Blend fixed spatial wavelengths (never divide d by growing sz(d) — avoids horizontal mirror-fold crease at 6 km!)
  const midS=sm(8500,32000,d),farS=sm(32000,110000,d),w0=1-midS,w1=midS*(1-farS);
  const a=N(x+130,d,1450)*w0+N(x+130,d,5800)*w1+N(x+130,d,19000)*farS;
  const m=N(x-170,d+107,470)*w0+N(x-170,d+107,2100)*w1+N(x-170,d+107,7400)*farS;
  const small=N(x,d,130)*w0+N(x,d,680)*w1+N(x,d,2400)*farS;
  const patch=N(x+514,d,58)*w0+N(x+514,d,310)*w1+N(x+514,d,1150)*farS;
  const broad=N(x,d+1620,4400)*(1-farS)+N(x,d+1620,22000)*farS;

  const mainDist=abs(x-r.river),tribDist=abs(x-r.trib);
  const spring=sm(300,600,d)*(1-sm(10200,15500,d));
  let basin=1;
  if(d>18000)for(const [cx,cd,rx,rd] of tanks){
   if(abs(d-cd)>rd*1.55)continue;
   basin=min(basin,((x-cx)/rx)**2+((d-cd)/rd)**2-.85+.34*small+.18*patch);
  }
  r.basin[p]=basin;
  // Lush rounded tropical Ella highlands & Knuckles forested ridges (broad rainforest domes, never jagged spires!)
  const high=sm(12500,19000,d);
  const massif=sm(3200,9000,d)*(1-sm(11800,17500,d));
  const farRange=sm(17200,24500,d)*(1-sm(46000,108000,d))*sm(-.24,.64,.60*broad+.36*a+.26*m);
  const rolling=max(0,.52+.36*a+.28*broad+.14*m);
  const ridgeH=d>4200&&d<21000?tropicalRidgeH(x,d,a,m):0;
  const crest=massif*(82+195*rolling+32*m)
      +ridgeH*.78*sm(4200,7200,d)*(1-sm(17500,22000,d))
      +farRange*(155+440*pow(rolling,1.25)+38*m);

  const saddle=sm(260,520,d)*(1-sm(600,1550,d));
  const foothills=sm(340,1550,d)*(84+98*max(0,a+.25)+44*m+21*small+9*patch)
   +sm(520,1000,d)*(1-sm(2300,5000,d))*max(0,110+122*sin(x*.004+d*.002)+55*m);
  const bench=sm(2100,5200,d)*(88+64*broad+34*m);
  const coastalDrop=coast>-.18?sat(-coast/.18):1;
  let farH=max(1,((34*(1-.42*saddle)+foothills+bench)*(1-.62*high)+crest)*coastalDrop);
  const catchment=max(1-sm(24,280+d*.13,mainDist),
    sm(1100,2200,d)*(1-sm(18,290+d*.09,tribDist)));
  const benchY=36-26*sm(400,15000,d);
  farH+=(benchY-farH)*spring*catchment;
  farH+=(10-farH)*(1-sm(.1,1,basin));

  // Calm, painterly clustered agricultural & forest tapestry (ZERO random pixel static!)
  const field=.52*m+.32*small+.24*patch+.22*a-.16*broad;
  const plains=sm(17000,53000,d);
  let farTone=3,farShade=R(1.6*a+1.4*small+.8*patch),farSurf=d<1500?2:0;

  if(coast>-.018){
   farTone=25;farShade=R(1+small);farSurf=0;
  }else if(basin<.12||spring>.3&&(mainDist<45||tribDist<32)){
   farTone=small>0?2:10;farSurf=0;
  }else if(farH>230+45*m+25*small){
   // Upper montane tropical forest ridges (lush pine-emerald & misty sage-teal)
   farTone=m+small*.42>.14?11:10;
   farShade=R(a*2.4+m*2.5+small*1.6);farSurf=d<1700?2:0;
  }else{
   // Serene, rich 6 km Sri Lankan lowland & mid-valley tapestry (golden paddy fields, olive tea estates, emerald rainforest!)
   farTone=field>.52?2:field>.24?3:field>.02?4:field>-.20?7:field>-.46?5:8;
   if(plains>0){
    const dry=field-.22*plains+.27*broad;
    farTone=dry>.19?2:dry>.02?3:dry>-.24?61:dry>-.44?7:dry>-.72?8:19;
    farShade+=R(3*small+3*patch);
   }
   if(d>1200&&d<24000&&farH<145&&field<-.36&&patch>.56&&small>.48)farTone=29;
  }

  // Smooth contour transition between sunlit valley floor and lush forested hillsides
  if(d>520&&basin>.12&&(farTone<=8||farTone===10||farTone===11)){
   const contour=farH-230-45*m-25*small;
   const heath=sm(-88,120,contour);
   const broken=.50+.30*patch+.24*small;
   if(heath>.04&&heath<.96){
    farTone=heath>broken+.26?10:heath>broken-.05?11:heath>broken-.30?3:4;
    farShade+=R(1.5-2.5*heath);
   }
  }

  // Plantation blocks separated by woodland, with higher and steeper ridges left forested.
  if(d<3100&&farH>52&&farH<226&&field>-.13&&field<.21&&mainDist>75&&tribDist>40){
   farSurf=4;farTone=field>.06?60:4;farShade=R(2*m+2*small);
  }
  if(farBlend>=1){
   h=farH;tone=farTone;shade=farShade;surf=farSurf;
  }else{
   h=nearH*(1-farBlend)+farH*farBlend;
   tone=farBlend>.5?farTone:nearTone;
   shade=R(nearShade*(1-farBlend)+farShade*farBlend);
   surf=farBlend>.5?farSurf:nearSurf;
  }
 }else{
  h=nearH;tone=nearTone;shade=nearShade;surf=nearSurf;
 }

 r.h[p]=h;r.col[p]=tone;r.shade[p]=shade;r.surf[p]=surf;
}

function cacheStrip(r,a,b){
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
 if(empty){for(let i=a;i<=b;i++)samplePoint(r,i)}
 else{
  for(let i=a;i<from;i++)samplePoint(r,i);
  for(let i=to+1;i<=b;i++)samplePoint(r,i);
 }
}

// --- HAND-CRAFTED PIXEL-CLUSTER FLORA & REGIONAL ARCHITECTURE ATLAS ---
// Deliberate multi-pixel clusters with clean silhouettes, directional crescent lighting (upper-left sun)
// and deep cool-teal shadow cores — ZERO random dot scatter, ZERO horizontal pancake bars!
const WIND_FRAMES=5;
const spriteAtlas=new Map();
function makeIndexed(w,h,draw){
 const data=new Uint8Array(w*h);
 const put=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&x<w&&y>=0&&y<h)data[y*w+x]=c};
 const box=(x,y,dx,dy,c)=>{
  const x0=max(0,R(x)),x1=min(w,R(x+dx)),y1=min(h,R(y+dy));
  for(let j=max(0,R(y));j<y1;j++)for(let i=x0;i<x1;i++)data[j*w+i]=c;
 };
 const line=(x0,y0,x1,y1,c,thick=1)=>{
  const n=max(1,C(max(abs(x1-x0),abs(y1-y0))));
  for(let k=0;k<=n;k++){
   const px=x0+(x1-x0)*k/n,py=y0+(y1-y0)*k/n;
   for(let j=0;j<thick;j++)put(px+j,py,c);
  }
 };
 const oval=(cx,cy,rx,ry,c)=>{
  if(rx<=0||ry<=0)return;
  for(let j=C(cy-ry);j<=F(cy+ry);j++){
   const q=rx*sqrt(max(0,1-((j-cy)/ry)**2));
   box(C(cx-q),j,F(cx+q)-C(cx-q)+1,1,c);
  }
 };
 // Owlboy-style cel-shaded foliage pillow: calm dark core + shaded body + crisp sunlit upper-left crescent!
 const leafCluster=(cx,cy,rx,ry,darkC,midC,litC,rimC)=>{
  oval(cx,cy+1,rx,ry,darkC);
  oval(cx-rx*.10,cy-ry*.06,rx*.88,ry*.84,midC);
  oval(cx-rx*.22,cy-ry*.22,rx*.66,ry*.58,litC);
  if(rimC)oval(cx-rx*.30,cy-ry*.36,rx*.38,ry*.28,rimC);
 };
 draw({put,box,line,oval,leafCluster,w,h});
 return {w,h,data};
}

function getPropSprite(kind,variant,wFrame){
 const isBldg=kind>=6;
 const wf=isBldg?0:max(0,min(WIND_FRAMES-1,wFrame));
 const vKey=isBldg?0:(variant&7);
 const key=(kind*64+vKey)*8+wf;
 let sp=spriteAtlas.get(key);
 if(sp)return sp;
 let s=(kind*64+vKey)*3917+19;
 const rnd=()=>rand(++s);
 const bend=(wf/(WIND_FRAMES-1))*2-1+(rnd()-.5)*.9; // Smooth wind sway (-1..+1)

 if(kind===1){
  // 1) Slender Sri Lankan Areca / Kitul Palm with graceful arched feathery fronds (116x136)
  sp=makeIndexed(116,136,({put,box})=>{
   const baseLean=(rnd()-.5)*22;
   const lean=baseLean+bend*8.5;
   const tx=58+lean,ty=30+rnd()*8+abs(bend)*1.8;
   const trunkH=134-ty,[wood,rim]=barkPairs[vKey];
   for(let i=0;i<=trunkH;i++){
    const u=i/trunkH,cx=58+lean*(u*u*.78+u*.22),cy=134-i;
    const tw=max(2,R(3.5-u*1.6));
    box(cx-tw*.5,cy,tw,1.3,wood);
    put(cx-tw*.5,cy,rim);
    if(i%5===0)put(cx,cy,19); // Crisp palm leaf-scar rings
   }
   // Crownshaft & nut cluster
   box(tx-2,ty+1,4,5,2);put(tx-1,ty+2,4);put(tx+1,ty+5,28);
   const fronds=[
    [-42,-10,27],[-35,-23,15],[-20,-27,10],[-36,5,31],
    [42,-12,26],[35,-24,14],[20,-28,9],[38,6,30],[5,-30,7],[-7,-28,8]
   ];
   for(const [rx,ry,droop] of fronds){
    const span=rx*(.80+.28*rnd())+bend*(rx>0?6.5:4.5);
    const lift=ry*(.82+.24*rnd())-bend*(rx>0?3.5:-2.8);
    const dAmt=droop*(.82+.26*rnd())+bend*(rx>0?-3.0:3.8);
    const steps=30;
    for(let k=0;k<=steps;k++){
     const q=k/steps,fx=tx+span*q,fy=ty+lift*q*(2-q)+dAmt*q*q;
     put(fx,fy,q<.42?3:4);
     if(q>.10&&q<.86)put(fx,fy-1,q>.45?5:4);
     if(q>.14&&q<.94){
      const drop=max(2,R(sin(q*PI)*9.2));
      for(let d=1;d<=drop;d++){
       const windTail=bend*q*d*.34;
       // Crisp paired leaflet clusters (no random scatter!)
       if((k%2===0)||d<=2)put(fx+(span>0?1:-1)*d*.18+windTail,fy+d,d>drop*.62?0:d>drop*.28?1:2);
      }
     }
    }
   }
  });
 }else if(kind===3){
  // 3) Lush Broadleaf Wild Banana & Ravine Fern Cluster (80x60)
  sp=makeIndexed(80,60,({put,line,oval})=>{
   oval(40,55,16,4,0);
   for(const sx of [34,40,46])line(sx,56,sx+(sx-40)*.34+bend*1.5,36,2,2);
   const leaves=[[-28,-17,15],[-19,-28,10],[29,-15,16],[20,-26,9],[-9,-30,6],[10,-29,7],[-31,-3,19],[30,-2,18]];
   for(const [rx,ry,dr] of leaves){
    const sRx=rx*(.81+rnd()*.29)+bend*4.5,sRy=ry*(.80+rnd()*.32)-bend*(rx>0?2.4:-2.0);
    const steps=26;
    for(let k=0;k<=steps;k++){
     const q=k/steps,lx=40+sRx*q,ly=39+sRy*q*(2-q)+dr*q*q;
     const blade=max(1,R(sin(q*PI)*5.2));
     for(let b=-blade;b<=blade;b++){
      if(q>.36&&k%7===0&&b>1)continue; // Natural wind-split banana leaf notches
      put(lx,ly+b,b<-blade*.35?5:b<=0?4:b<blade*.55?3:1);
     }
     put(lx,ly,2); // Central leaf rib
    }
   }
  });
 }else if(kind===5){
  // 5) Graceful Arching Sri Lankan Bamboo Clump (84x112)
  sp=makeIndexed(84,112,({line,leafCluster})=>{
   const culms=[[-22,18],[-12,10],[0,8],[13,12],[24,20]];
   for(const [dx,topY] of culms){
    const tipX=42+dx+bend*7.5+(rnd()-.5)*4;
    const midX=42+dx*.42+bend*2.5;
    line(42+dx*.14,111,midX,64,2,2);
    line(midX,64,tipX,topY,3,1);
    leafCluster(tipX,topY+4,9,5,1,3,4,5);
    leafCluster(tipX-(dx<0?5:-5),topY+14,8,5,0,2,4,5);
    leafCluster(midX+(dx<0?-5:5),60,8,4,0,2,3,4);
   }
  });
 }else if(kind===6){
  // 6) HERO Multi-Level Hillside Stilt Tea-View Café (modeled directly on the hillside café in image.png!) (88x76)
  sp=makeIndexed(88,76,({put,box,line})=>{
   // Deep dark teak stilts planted cleanly into the hillside
   for(const sx of [16,28,44,58,68]){box(sx,44,2,32,27);put(sx,44,28)}
   line(17,52,28,64,27,1);line(45,52,58,64,27,1);line(59,54,68,66,27,1);
   // Lower shaded open viewing deck + railing
   box(13,44,58,3,27);box(13,43,58,1,28);
   box(13,38,44,1,28);
   for(let x=14;x<=56;x+=5)box(x,38,1,5,27);
   // Lower shaded café interior & glowing lantern bar
   box(18,30,36,13,16);box(22,33,6,5,31);box(33,33,7,5,31);
   // Upper offset stilt chalet (two-level asymmetrical roof matching image.png!)
   box(32,18,38,16,30);box(56,18,14,16,18); // Sunlit cream stucco front, shaded right side
   box(34,18,24,16,29); // Warm terracotta feature façade under balcony
   box(38,22,6,6,16);box(39,23,4,4,31); // Upper warm window
   box(48,22,5,6,16);box(49,23,3,4,31);
   box(60,22,5,5,16);
   // Crisp overhanging pitched dark-green & weathered-slate corrugated roofs
   for(let row=0;row<10;row++){
    const lx=26+row*1.8,rx=74-row*1.4;
    box(lx,19-row,rx-lx,1,row<2?0:row%2===0?1:2);
   }
   box(42,9,18,2,17);
   // Lower veranda awning roof on the left
   for(let row=0;row<6;row++){
    box(11+row*1.5,31-row,28-row*1.2,1,row<1?0:1);
   }
  });
 }else if(kind===7){
  // 7) Colonial Sri Lankan Tea-Estate Bungalow on Stone Terrace Retaining Wall (92x56)
  sp=makeIndexed(92,56,({box})=>{
   // Solid stone retaining terrace base anchoring into hill slope
   box(10,44,72,12,17);box(10,44,72,2,19);
   for(let bx=14;bx<78;bx+=9)box(bx,47,1,7,16);
   // Whitewashed veranda walls + colonnade posts
   box(16,26,60,18,30);box(62,26,14,18,18);
   for(const cx of [18,28,38,48,58])box(cx,27,2,17,27);
   // Veranda doorways & shuttered windows
   box(22,31,5,10,16);box(32,31,5,6,16);box(33,32,3,4,31);
   box(42,31,5,6,16);box(43,32,3,4,31);box(51,31,5,10,16);
   box(66,31,5,6,16);box(67,32,3,4,31);
   // Hipped warm terracotta-tile roof with crisp shadow eaves
   for(let row=0;row<14;row++){
    const lx=10+row*1.7,rx=82-row*1.7;
    box(lx,26-row,rx-lx,1,row<2?27:row%3===0?17:29);
   }
   box(32,12,28,2,27);
  });
 }else if(kind===8){
  // 8) Small Tea-Picker Hillside Cottage with Porch & Corrugated Roof (64x48)
  sp=makeIndexed(64,48,({box})=>{
   for(const sx of [16,30,46])box(sx,36,2,12,27);
   box(13,34,38,3,28);
   box(16,20,32,14,30);box(38,20,10,14,18);
   box(20,24,5,9,16);box(29,24,5,5,16);box(30,25,3,3,31);
   box(41,24,4,4,16);
   // Sloped weathered corrugated roof
   for(let row=0;row<9;row++){
    box(11+row*1.4,20-row,42-row*2.2,1,row<2?27:row%2===0?17:29);
   }
  });
 }else{
  // 9) Small Wooden Viewpoint Gazebo / Deck beside Hillside Trail (like left deck in image.png!) (52x44)
  sp=makeIndexed(52,44,({box,line})=>{
   for(const sx of [12,24,38])box(sx,26,2,18,27);
   line(13,32,24,41,27,1);line(25,32,38,41,27,1);
   box(9,24,34,3,28);box(9,23,34,1,19);
   box(9,19,34,1,28);
   for(let x=10;x<=42;x+=6)box(x,19,1,5,27);
   // Light wooden shade canopy on 2 posts
   box(14,10,2,14,27);box(34,10,2,14,27);
   for(let row=0;row<5;row++)box(10+row*1.8,11-row,30-row*3.4,1,row<1?0:29);
  });
 }
 spriteAtlas.set(key,sp);
 return sp;
}

// Atlas shapes use material indices. Index zero is reserved for transparency.
const barkPairs=[[27,28],[12,13],[14,15],[16,17],[12,17],[27,15],[14,13],[16,28]];
function forestSprite(kind,v){
 let seed=1931+v*439+kind*891;
 const r=()=>rand(++seed),tea=kind===10,low=kind===11,tall=kind===4;
 const w=tea?52:low?96:tall?156:226,h=tea?26:low?68:tall?246:205;
 const color=tea?52:32+5*([0,1,2,0,3,1,2,0][v]);
 return makeIndexed(w,h,({put,line,box})=>{
  // Broken sprays of leaves with an underside, a sun-facing edge and projecting shoots.
  function spray(x,y,rx,ry,light,flower=false){
   const step=tea?1:2,phase=6*r(),tilt=r()*.48-.24;
   for(let u=-rx;u<=rx;u+=step){
    const f=u/rx,span=ry*sqrt(max(0,1-f*f)),mid=y+u*tilt+ry*.21*sin(6*f+phase);
    const top=mid-span*(.72+.44*r()),bottom=mid+span*(.54+.79*r());
    const sun=light+(.5-r())*.7-f*.4;
    for(let j=bottom;j>=top;j-=step){
     const factor=(mid-j)/ry+sun+.46*sin(u*.43+phase+j*.33);
     const level=max(0,min(4,F(factor+1.3+r()*.56)));
     box(x+u,j,step+1,step+1,color+level);
    }
    if(r()<.73){
     const px=x+u-2,py=top-r()*2;
     box(px,py,2+r()*3,2,color+min(4,light+2));
     put(px-1,py+2,color+3);
     if(flower&&r()>.36){
      box(px,py+1,3,2,57);box(px-1,py,2,1,58);put(px+1,py-1,59);
     }
    }
    if(!tea&&r()<.36)line(x+u,bottom,x+u+2,bottom+1+r()*3,color);
   }
  }
  if(tea){
   for(let i=0;i<12;i++)spray(9+34*r(),17-i*.66+2*r(),5+5*r(),3+2*r(),i>7?1:0);
   return;
  }
  if(low){
   for(let i=0;i<13;i++){
    const x=16+r()*64,y=42+r()*10-i*1.85;
    line(48,65,x,y,27,2);spray(x,y,9+r()*8,5+r()*6,i>6?1:0);
   }
   return;
  }
  const [wood,rim]=barkPairs[v];
  const root=w*.5,lean=(r()-.5)*w*.24,peak=root+lean;
  const forkY=h*(tall?.44:.55),forkX=root+lean*.54,spread=tall?52:85;
  for(let i=0;i<8;i++){
   const offset=i-4;
   line(root+offset*1.8,h-1,forkX+offset,forkY,offset<-2?rim:offset===3?16:wood,2);
   line(forkX+offset,forkY,peak+offset*.4,h*.23,offset<-2?rim:wood,2);
  }
  for(let i=0;i<14;i++){
   const x=root+(r()-.5)*18;
   line(x,h*.87+r()*18,x+(r()-.5)*38,h-2,i%3?wood:rim,2);
  }
  for(let i=0;i<18;i++){
   const f=r(),x=root+lean*.54*f+(r()-.5)*(11-5*f),y=h-3-f*(h-forkY-5);
   line(x,y,x+lean*.022,y-2-r()*7,i%4===0?rim:i%3?14:15,2);
  }
  const limbs=[];
  for(let i=0;i<17;i++){
   const f=(i*.618+v*.16)%1*2-1,x=root+lean*.69+f*spread*.94;
   const y=h*(.13+r()*(tall?.27:.19)+abs(f)*(v%3===0?.08:.24));
   const elbowX=x*.61+forkX*.39,elbowY=y+12+r()*20;
   const by=forkY+r()*h*.2;
   line(forkX,by,elbowX,elbowY,wood,4);line(forkX,by,elbowX,elbowY,rim);
   line(elbowX,elbowY,x,y,wood,2);
   line(elbowX,elbowY,x+(r()-.5)*27,y-6,rim,2);
   if(r()<.38){
    const drop=22+55*r();
    for(let j=0;j<drop;j++){
     const lx=x+sin(j*.12+i)*2;
     put(lx,y+j,32);
     if(j%4===0)box(lx+(j%8?-2:1),y+j,2,3,33+(i%3));
    }
   }
   limbs.push([x,y,13+r()*10]);
  }
  limbs.sort((a,b)=>b[1]-a[1]);
  limbs.forEach(([x,y,rad],i)=>{
   for(let j=0;j<9;j++){
    const dx=(r()-.5)*rad*1.65,dy=.25*abs(dx)-j*1.67;
    spray(x+dx,y+dy,rad*(.34+.37*r()),4+r()*6,(i>7&&j>4)?1:0,v===4&&i>11&&j===8);
   }
  });
 });
}

// The wake travels through the crown, peaks behind the wing and then dies away.
function wakeAt(x,d,top){
 const lag=cam.along-x;
 if(z>28||lag< -2||lag>34||d>64)return 0;
 const side=d-27,delay=lag-(side>0?2.6:0);
 const core=abs(abs(side)-7-.13*lag);
 const vortices=(1-sm(1,11,core))*(.8+.2*cos(delay*.68+side*.24));
 return sm(-2,4,delay)*(1-sm(6,31,delay))*(1-sm(3,20,cam.eye-1.7-top))
  *(.47*(1-sm(6,27,abs(side)))+.78*vortices);
}
function trainGust(x,d,y){
 const lag=front-x;
 if(d>128||lag< -9||lag>114||abs(y-33)>16)return 0;
 const distance=abs(d-trackD(x));
 if(distance>17)return 0;
 const force=(1-sm(3,17,distance))*(1-sm(3,16,abs(y-33)));
 const pulse=sm(-9,-1,lag)*(1-sm(0,8,lag));
 const buffeting=sm(-1,5,lag)*(.22*sin(.8*lag+d*.25)-.24);
 return force*(pulse+(buffeting+.52*sin(.54*lag)*sm(88,99,lag))*(1-sm(97,114,lag)));
}
function bendAt(x,d,y,height,key){
 const gust=sin(.15*x+.091*d-t*(1.34+wind*.025))+.46*sin(t*2.4+key);
 const wake=wakeAt(x,d,y+height),rush=trainGust(x,d,y+.35*height);
 return (.014+.00084*wind)*gust-wake*(.126+.052*cos((cam.along-x)*.52))
  +rush*(height<5?.32:.114);
}
// --- CALM PIXEL-CLUSTER TEA-BUSH & FOREGROUND FERN PASS (Zero Random Pixel Confetti!) ---
// Adds subtle wind-rippling foreground ferns framing the ravine & crisp tea-picker figures on sunny terraces.
const SARI_COLS=[packRGB(214,68,58),packRGB(238,192,72),packRGB(194,76,138),packRGB(56,162,154)];
const BASKET_COL=packRGB(192,156,98),PICKER_HAIR=packRGB(28,22,20),PICKER_SKIN=packRGB(168,112,74);
function drawForegroundLife(cam,air){
 if(z>75)return;
 const {focus,mid,eye,along}=cam;
 const half=W*.5;
 const waveSpd=t*(1.65+wind*.042);
 const breeze=min(1,.24+wind/42);

 // 1) Foreground ravine fern silhouettes framing bottom-left & near slopes (deliberate crisp 2-3px clustered blades)
 const frontBands=[[16,.75],[21,.95],[27,1.25],[34,1.60]];
 for(let bi=0;bi<frontBands.length;bi++){
  const [d,stepX]=frontBands[bi];
  const k=focus/d;
  const reach=d*half/focus+8;
  const i0=F((along-reach)/stepX),i1=C((along+reach)/stepX);
  const fog=R(63*sat(air(d)))*2048;
  for(let i=i0;i<=i1;i++){
   const seed=i*389+bi*1733;
   const r0=rand(seed),r1=rand(seed+17);
   if(r0>.56)continue;
   const wx=(i+r0*.8)*stepX;
   const td=trackD(wx);
   if(abs(d-td)<5.5)continue;
   const elev=nearValleyH(wx,d);
   if(elev<4.2)continue;
   const sx=R(half+(wx-along)*k);
   const sy=R(mid+(eye-elev)*k+focus*d/R2);
   if(sx<-8||sx>=W+8||sy<10||sy>=H+12)continue;
   const gust=sin(wx*.24-waveSpd+d*.18)-2.7*wakeAt(wx,d,elev+.72)+2*trainGust(wx,d,elev);
   const lean=gust*(.45+breeze*1.25);
   const hPx=max(3,min(16,R(k*(.36+.34*r1))));
   for(let b=0;b<3;b++){
    const rb=rand(seed+b*29+7);
    const bh=max(2,R(hPx*(.60+.40*rb)));
    const ox=sx+R((b-1)*k*.18);
    const bend=(lean+(b-1)*.55)*bh*.26;
    for(let j=0;j<bh;j++){
     const f=j/bh,px=ox+R(bend*f*f),py=sy-j;
     if(px<0||px>=W||py<0||py>=H)continue;
     const off=py*W+px;
     if(d>zbuf[off]+1.2)continue;
     const mat=j===bh-1?5:j>bh*.5?4:j>bh*.22?2:0;
     rgba[off]=paintTable[fog+mat*32+15];zbuf[off]=d;
    }
   }
  }
 }

 // 2) Small organic groups of Sri Lankan tea pickers in bright saris working along the contoured Demodara tea slopes!
 const pickerGroups=[[53,132],[57,133],[67,127],[72,126],[91,112],[124,102],[127,105]];
 for(let pi=0;pi<pickerGroups.length;pi++){
  let [wx,wd]=pickerGroups[pi];
  const repeat=max(0,R((along-wx)/242));
  wx+=242*repeat;
  if(repeat){
   wd=trackD(wx)+29+rand(pi+repeat)*30;
   if(fbm(wx+80,wd,88)<.04)continue;
  }
  const k=focus/wd;
  if(k<3.5)continue;
  const elev=nearValleyH(wx,wd);
  const sx=R(half+(wx-along)*k);
  const sy=R(mid+(eye-elev)*k+focus*wd/R2);
  if(sx<2||sx>=W-2||sy<6||sy>=H-2)continue;
  const bob=sin(t*2.4+pi*1.7)>.5?1:0;
  const sari=SARI_COLS[pi&3],d=wd-.5;
  for(let j=1;j<=6;j++)for(let u=-1;u<=1;u++)drawPixelZ(sx+u,sy-j,d,sari);
  for(let j=4;j<=7;j++)drawPixelZ(sx+2,sy-j,d,BASKET_COL);
  drawPixelZ(sx,sy-7+bob,d,PICKER_SKIN);drawPixelZ(sx-1,sy-7+bob,d,PICKER_SKIN);
  drawPixelZ(sx,sy-8+bob,d,PICKER_HAIR);
  for(let u=-1;u<=1;u++)drawPixelZ(sx+u,sy-9+bob,d,packRGB(240,202,148));
  drawPixelZ(sx-2,sy-6+bob,d,PICKER_SKIN);
 }
}

// --- SHARED 3D Z-BUFFERED RASTER HELPERS ---
function project3D(wx,wd,wy,cam){
 const D=wd;
 if(D<2.5)return null;
 const sc=cam.focus/D;
 const sx=W*.5+(wx-cam.along)*sc;
 const sy=cam.mid+(cam.eye-wy)*sc+cam.focus*D/R2;
 return [sx,sy,D];
}
function drawPixelZ(x,y,d,col){
 if(x<0||x>=W||y<0||y>=H)return;
 const off=y*W+x;
 if(d<=zbuf[off]){rgba[off]=col;zbuf[off]=d;if(y<crowns[x])crowns[x]=y}
}
function drawLineZ(a,b,col,thick=1){
 if(!a||!b)return;
 const dx=b[0]-a[0],dy=b[1]-a[1],dd=b[2]-a[2];
 const n=max(1,C(max(abs(dx),abs(dy))));
 if(n>1400)return;
 for(let i=0;i<=n;i++){
  const u=i/n,px=R(a[0]+dx*u),py=R(a[1]+dy*u),pd=a[2]+dd*u;
  drawPixelZ(px,py,pd,col);
  if(thick>1)drawPixelZ(px,py+1,pd,col);
 }
}
function drawTriZ(a,b,c,col){
 if(!a||!b||!c)return;
 const x0=max(0,F(min(a[0],b[0],c[0]))),x1=min(W-1,C(max(a[0],b[0],c[0])));
 const y0=max(0,F(min(a[1],b[1],c[1]))),y1=min(H-1,C(max(a[1],b[1],c[1])));
 if(x0>x1||y0>y1)return;
 const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
 if(abs(den)<1e-4)return;
 const inv=1/den;
 for(let y=y0;y<=y1;y++){
  const row=y*W;
  for(let x=x0;x<=x1;x++){
   const px=x+.5,py=y+.5;
   const u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))*inv;
   const v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))*inv;
   if(u>=-.001&&v>=-.001&&u+v<=1.001){
    const d=a[2]*u+b[2]*v+c[2]*(1-u-v);
    const off=row+x;
    if(d<=zbuf[off]){rgba[off]=col;zbuf[off]=d;if(y<crowns[x])crowns[x]=y}
   }
  }
 }
}
function drawQuadZ(a,b,c,d,col){drawTriZ(a,b,c,col);drawTriZ(a,c,d,col)}
function hazeRGB(r,gr,b,fm,fogR,fogG,fogB){
 const inv=1-fm;
 return packRGB(r*inv+fogR*fm,gr*inv+fogG*fm,b*inv+fogB*fm);
}

// --- 1) TRUE SWEEPING 3D CURVED NINE ARCH BRIDGE (Grounded Piers, Battered Abutments, 3D Barrel Vaults!) ---
function drawNineArchBridge(cam,air,fogR,fogG,fogB){
 if(cam.eye>2600)return;
 const spanHalf=W*.70*110/cam.focus+48;
 if(BRIDGE_X1<cam.along-spanHalf||BRIDGE_X0>cam.along+spanHalf)return;

 const halfW=2.55;
 const abutL=9.6,abutR=9.6;
 const archZone0=BRIDGE_X0+abutL,archZone1=BRIDGE_X1-abutR;
 const pitch=(archZone1-archZone0)/ARCH_COUNT; // ~13.2 m per arch
 const archR=pitch*.365;                        // ~4.82 m semicircular radius
 const crownY=RAIL_Y-1.55;
 const springY=crownY-archR;
 const deckTop=RAIL_Y+.44;

 const xStart=max(BRIDGE_X0,cam.along-spanHalf);
 const xEnd=min(BRIDGE_X1,cam.along+spanHalf);

 // Compute per-column atmospheric stone palette (shifts organically from misty shaded left -> warm golden sunlit right!)
 function stoneColors(d){
  const fm=air(d);
  return {
   hi:hazeRGB(232,219,184,fm,fogR,fogG,fogB),
   warm:hazeRGB(204,188,150,fm,fogR,fogG,fogB),
   mid:hazeRGB(160,145,118,fm,fogR,fogG,fogB),
   shd:hazeRGB(114,104,86,fm,fogR,fogG,fogB),
   deep:hazeRGB(70,64,56,fm,fogR,fogG,fogB),
   vDark:hazeRGB(34,36,38,fm,fogR,fogG,fogB),
   vMid:hazeRGB(64,62,56,fm,fogR,fogG,fogB),
   mossD:hazeRGB(36,68,52,fm,fogR,fogG,fogB),
   mossM:hazeRGB(68,104,58,fm,fogR,fogG,fogB),
   mossL:hazeRGB(116,146,72,fm,fogR,fogG,fogB),
   coping:hazeRGB(134,122,100,fm,fogR,fogG,fogB),
   deck:hazeRGB(136,126,106,fm,fogR,fogG,fogB)
  };
 }

 function archCutY(u,groundY){
  if(u<archZone0||u>archZone1)return groundY;
  const local=mod(u-archZone0,pitch);
  const dx=local-pitch*.5;
  if(abs(dx)>=archR)return groundY;
  return springY+sqrt(max(0,archR*archR-dx*dx));
 }

 // Pass A: True 3D Curved Inner Barrel Vaults & Grounded Inner Pier Faces
 for(let a=0;a<ARCH_COUNT;a++){
  const cx=archZone0+(a+.5)*pitch;
  if(cx+archR<xStart||cx-archR>xEnd)continue;
  const dc=trackD(cx);
  const kArch=cam.focus/max(20,dc);
  if(kArch<1.2)continue;
  const pal=stoneColors(dc);
  const segs=kArch>6?14:8;
  for(let s=0;s<segs;s++){
   const a0=PI*(s/segs),a1=PI*((s+1)/segs);
   const u0=cx-cos(a0)*archR,y0=springY+sin(a0)*archR;
   const u1=cx-cos(a1)*archR,y1=springY+sin(a1)*archR;
   const d0=trackD(u0),d1=trackD(u1);
   // Directional vaulted ceiling shading (warm bounced sun on right inner arch, deep cool shade on left!)
   const col=s<segs*.32?pal.vDark:s>segs*.68?pal.shd:pal.vMid;
   drawQuadZ(
    project3D(u0,d0-halfW+.12,y0,cam),
    project3D(u1,d1-halfW+.12,y1,cam),
    project3D(u1,d1+halfW,y1,cam),
    project3D(u0,d0+halfW,y0,cam),
    col
   );
  }
  // Inner pier vertical side walls descending strictly into real 3D valley terrain groundH!
  for(const side of [-1,1]){
   const ux=cx+side*archR,du=trackD(ux);
   const footY=max(2,nearValleyH(ux,du)-2.0);
   drawQuadZ(
    project3D(ux,du-halfW+.12,springY,cam),
    project3D(ux,du+halfW,springY,cam),
    project3D(ux,du+halfW,footY,cam),
    project3D(ux,du-halfW+.12,footY,cam),
    side<0?pal.vDark:pal.shd
   );
  }
 }

 // Pass B: Sweeping Curved Colonial Ashlar Masonry Front Face (Per-arc curvature lighting + grounded footings!)
 // Step adaptively in world metres so even close foreground arches on the right (d = 32 m) rasterize at crisp 1px width!
 for(let u=xStart;u<=xEnd;){
  const td=trackD(u),frontD=td-halfW,backD=td+halfW;
  const sc=cam.focus/max(16,frontD);
  const step=max(.14,min(1.1,.78/sc));
  const pTop=project3D(u,frontD,deckTop,cam);
  if(!pTop){u+=step;continue}
  const px=R(pTop[0]);
  if(px>=W){u+=step;continue}
  const pNext=project3D(u+step,trackD(u+step)-halfW,deckTop,cam);
  const pxEnd=pNext?max(px+1,min(W,R(pNext[0]))):px+1;
  if(pxEnd<=0){u+=step;continue}

  // Exact real terrain footing height at this pier/abutment coordinate (physically anchors bridge into valley!)
  const terrainFoot=max(2.0,nearValleyH(u,frontD)-1.6);
  const cutY=archCutY(u,terrainFoot);
  const pBot=project3D(u,frontD,cutY,cam);
  if(!pBot){u+=step;continue}

  const yTop=max(0,R(pTop[1])),yBot=min(H,R(pBot[1]));
  if(yTop<yBot){
   const pal=stoneColors(frontD);
   // Real 3D directional lighting along the sweeping bridge curve (matching image.png!):
   // Curving left arches turn into warm weathered tropical shadow; close right arches catch blazing golden sun!
   const slope=trackSlope(u);
   const curveSun=sat(.12+sm(BRIDGE_X0+24,BRIDGE_X1-18,u)*.82-max(0,-slope-.42)*.18);
   const isPier=cutY<=terrainFoot+.5;
   const inArches=u>=archZone0&&u<=archZone1;
   const archDx=inArches?mod(u-archZone0,pitch)-pitch*.5:99;
   const onPilaster=inArches&&abs(archDx)>pitch*.5-.65;

   for(let py=yTop;py<yBot;py++){
    const wy=cam.eye-(py-cam.mid-cam.focus*frontD/R2)/sc;
    const course=F((deckTop-wy)*2.4);
    const brickX=F(u*1.25+(course&1)*.5);
    const mortarH=((deckTop-wy)*2.4-course)<.10;
    const mortarV=(u*1.25+(course&1)*.5-brickX)<.07;
    const bVar=rand(brickX*31+course*173);
    const dampBase=isPier&&wy<terrainFoot+5.0;
    const rainWash=N(u,wy*.24,2.6);
    const onMoss=(dampBase&&rainWash>-.04)||(rainWash>.46&&wy<RAIL_Y-.8&&curveSun<.68);

    const radDist=inArches&&wy>=springY?hypot(archDx,wy-springY):99;
    const onArchRing=radDist>=archR&&radDist<archR+.98;
    const voussoirJoint=onArchRing&&abs(mod(atan2(wy-springY,archDx)*7.0,1)-.5)>.45;
    const onPlinth=isPier&&wy<terrainFoot+2.4;

    let col;
    if(wy>RAIL_Y+.08){
     col=wy>deckTop-.16?(curveSun>.45?pal.hi:pal.warm):pal.coping;
    }else if(abs(wy-(RAIL_Y-.28))<.18){
     col=pal.deep;
    }else if(isPier&&abs(wy-springY)<.34){
     col=wy>springY+.08?(curveSun>.48?pal.hi:pal.warm):wy<springY-.10?pal.deep:pal.mid;
    }else if(onArchRing){
     col=voussoirJoint?pal.deep:curveSun>.58?pal.hi:curveSun>.32?pal.warm:pal.mid;
    }else if(onMoss){
     col=dampBase?pal.mossD:rainWash>.62?pal.mossD:pal.mossM;
    }else if(onPlinth){
     col=wy>terrainFoot+2.1?pal.mid:pal.shd;
    }else if(onPilaster&&wy<RAIL_Y-.4){
     col=curveSun>.58?pal.warm:curveSun>.30?pal.mid:pal.shd;
    }else if((mortarH||mortarV)&&sc>5.2){
     col=curveSun>.60?pal.mid:pal.shd;
    }else{
     const lit=curveSun*.61+bVar*.28+.11*rainWash-(rainWash>.22?.14:0);
     col=lit>.72?pal.hi:lit>.48?pal.warm:lit>.28?pal.mid:pal.shd;
    }

    const rowOff=py*W;
    const x0=max(0,px),x1=min(W,pxEnd);
    for(let x=x0;x<x1;x++){
     const off=rowOff+x;
     if(frontD<=zbuf[off]){
      rgba[off]=col;zbuf[off]=frontD;
      if(py<crowns[x])crowns[x]=py;
     }
    }
   }
  }

  // Sunlit stone ballast deck curving smoothly across the bridge top
  const pBack=project3D(u,backD,RAIL_Y+.10,cam);
  if(pBack&&pBack[1]<pTop[1]){
   const pal=stoneColors(frontD);
   const y0=max(0,R(pBack[1])),y1=min(H,R(pTop[1]));
   const x0=max(0,px),x1=min(W,pxEnd);
   for(let py=y0;py<y1;py++){
    const f=(py-pBack[1])/max(1,pTop[1]-pBack[1]);
    const dp=backD+(frontD-backD)*f;
    const rowOff=py*W;
    for(let x=x0;x<x1;x++){
     const off=rowOff+x;
     if(dp<=zbuf[off]){rgba[off]=pal.deck;zbuf[off]=dp}
    }
   }
  }
  u+=step;
 }

 // Pass C: Small clustered tropical moss & swaying fern tufts on spandrels & pier ledges (calm pixel clusters!)
 const swayBase=t*(2.0+wind*.042);
 for(let a=0;a<=ARCH_COUNT;a++){
  const pu=archZone0+a*pitch;
  if(pu<xStart||pu>xEnd)continue;
  const pd=trackD(pu)-halfW-.08;
  const sc=cam.focus/max(16,pd);
  if(sc<4.5)continue;
  const pal=stoneColors(pd);
  // Perched fern tuft at pier impost ledge
  const ledge=project3D(pu,pd,springY+.25,cam);
  if(ledge&&ledge[0]>=0&&ledge[0]<W){
   const lx=R(ledge[0]),ly=R(ledge[1]);
   const sw=R(sin(swayBase+a*1.7)*(1+wind*.025)+2.8*trainGust(pu,pd,springY));
   drawPixelZ(lx-1,ly,pd-.04,pal.mossD);drawPixelZ(lx,ly,pd-.04,pal.mossM);drawPixelZ(lx+1,ly,pd-.04,pal.mossD);
   drawPixelZ(lx+sw,ly-1,pd-.04,pal.mossL);drawPixelZ(lx-1+sw,ly-1,pd-.04,pal.mossM);
   if(a%2===0){drawPixelZ(lx,ly+1,pd-.04,pal.mossD);drawPixelZ(lx+sw,ly+2,pd-.04,pal.mossD)}
  }
 }
}

// --- 2) CURVING RAILWAY TRACK (Gravel Ballast, Wooden Sleepers & Twin Steel Rails) ---
function drawTrack(cam,air,fogR,fogG,fogB){
 if(cam.eye>1400)return;
 const spanHalf=W*.70*110/cam.focus+30;
 const x0=F((cam.along-spanHalf)/2.5)*2.5,x1=C((cam.along+spanHalf)/2.5)*2.5;

 for(let u=x0;u<x1;u+=2.5){
  const d0=trackD(u),d1=trackD(u+2.5);
  const fm=air((d0+d1)*.5);
  const kApprox=cam.focus/max(18,d0);
  const railHi=hazeRGB(194,202,206,fm,fogR,fogG,fogB);
  const railDark=hazeRGB(56,64,70,fm,fogR,fogG,fogB);
  const sleeperCol=hazeRGB(78,56,42,fm,fogR,fogG,fogB);
  const ballastCol=hazeRGB(122,114,98,fm,fogR,fogG,fogB);
  const onBridge=u>=BRIDGE_X0&&u<=BRIDGE_X1;
  if(!onBridge){
   drawQuadZ(
    project3D(u,d0-2.1,RAIL_Y-.04,cam),
    project3D(u+2.5,d1-2.1,RAIL_Y-.04,cam),
    project3D(u+2.5,d1+2.1,RAIL_Y-.04,cam),
    project3D(u,d0+2.1,RAIL_Y-.04,cam),
    ballastCol
   );
  }
  if(kApprox>2.4){
   for(let sub=0;sub<2;sub++){
    const su=u+sub*1.25,sd=trackD(su);
    drawLineZ(project3D(su,sd-1.35,RAIL_Y+.06,cam),project3D(su,sd+1.35,RAIL_Y+.06,cam),sleeperCol,1);
   }
  }
  drawLineZ(project3D(u,d0-.88,RAIL_Y+.16,cam),project3D(u+2.5,d1-.88,RAIL_Y+.16,cam),railHi,1);
  drawLineZ(project3D(u,d0-.88,RAIL_Y+.04,cam),project3D(u+2.5,d1-.88,RAIL_Y+.04,cam),railDark,1);
  drawLineZ(project3D(u,d0+.88,RAIL_Y+.16,cam),project3D(u+2.5,d1+.88,RAIL_Y+.16,cam),railDark,1);
 }
}

// --- 3) AUTHENTIC SRI LANKAN CLASS S12 BLUE HIGHLAND TRAIN (Curving Articulated Coaches + Sculpted Cab + Diesel Plume!) ---
const SHIRTS=[
 [204,68,56],[232,188,74],[234,230,218],[216,118,74],
 [56,152,142],[182,78,132],[228,158,162],[86,120,182]
];
const SKINS=[[188,132,88],[156,102,64],[214,162,118],[128,78,50]];

// A joint excites both axles in succession. The spring response decays before the next joint.
function suspension(x){
 const a=mod(x+.82,12),b=mod(x-.82,12);
 return .087*(sin(a*1.16)*Math.exp(-a*.39)+sin(b*1.16)*Math.exp(-b*.39))
  +.035*sin(x*.57)+.018*sin(x*1.84);
}
function trainX(at){
 return at*CRUISE+22+6*sin(at*.21)+2*cos(at*.52);
}
// Follow successive stack positions so the exhaust follows the bend after the train leaves.
function lampLevel(s){return sat((s.night||0)*1.2+max(s.dusk||0,s.dawn||0)*.78+.48*rain+(s.kind==='fog'?.56:0))}
function exhaust(s){
 const load=.58+.20*cos(t*.21)-.17*sin(t*.52)+.05*sin(t*4.1);
 const night=s.night||0,fade=1-sm(15,40,z);
 if(!fade)return;
 for(let i=39;i>=0;i--){
  const age=(i+mod(t*19,1))/19,life=age/2.11,at=t-age;
  const x=trainX(at),slope=trackSlope(x-7),origin=x-11.1/hypot(1,slope);
  const d=trackD(origin)+age*.47*sin(at*3.8);
  const wx=origin+age*(1.8-wind*.15)+age*.78*sin(at*6.3);
  const h=RAIL_Y+4.38+(.78+load*.5)*2.16*(1-Math.exp(-2*age))+.68*age*sin(at*5.5);
  const [sx,sy]=project3D(wx,d,h,cam),k=cam.focus/d;
  const rad=k*(.48+age*(1.21+.34*sin(at*9)));
  if(sx<-rad*2||sx>W+rad*2||sy>H+rad*2)continue;
  const cx=R(sx),cy=R(sy);
  if(i<5&&rain<.2&&cy>1&&cy<H&&visible(cx-2,cy,d)&&visible(cx+2,cy,d)){
   const shift=sin(at*43)>0?1:-1;
   g.drawImage(buf,cx-2,cy-1,5,1,cx-2+shift,cy-1,5,1);
  }
  const strength=(.56+load*.41)*(1-life)**1.45*fade*(1-.4*rain);
  const base=mixInk(packRGB(34,34,40),packRGB(164,167,169),sm(.02,.45,life));
  for(let j=-F(rad);j<=rad;j++){
   const y=j/rad,width=max(1,R(rad*(1.38+.32*sin(at*13+y*4))*sqrt(1-y*y)));
   const col=mixInk(base,packRGB(197,197,193),sat(.12-y*.88)*(.36+life*.6));
   const color=mixInk(col,packRGB(46,57,77),night*.53);
   const a=strength*(1-y*y)*(.74+.26*sin(at*15+y*3));
   for(let u=-width;u<=width;u++)dab(cx+u-R(j*.55),cy+j,d,color,a*(1-u*u/(width*width)));
  }
 }
}
// Loose leaves begin at fixed sleeper locations and lift as the nose passes.
function trackLife(){
 if(z>25)return;
 for(let n=F(front-47);n<=front+11;n++){
  const x=n+rand(n+15),d=trackD(x),age=sat((front-x+2)/28);
  if(x<BRIDGE_X0-1||x>BRIDGE_X1+1){
   const v=d-2.75,base=nearValleyH(x,v);
   const bend=trainGust(x,v,base)*.6+.13*sin(2*t+x*.67);
   for(let i=-1;i<=1;i++){
    const col=paintTable[(i?44:45)*32+14];
    drawLineZ(project3D(x,v,base,cam),project3D(x+bend+i*.23,v,base+.28+.61*rand(n*5+i),cam),col);
   }
  }
  if(age>=1||rand(n*193)<.46)continue;
  const swirl=sin(PI*age),phase=age*15+n;
  const wd=d-1.45-1.6*age-.2*sin(phase);
  const wx=x+age*(1.7+wind*.05)+.43*swirl*cos(phase);
  const h=RAIL_Y+.2+swirl*(.75+rand(n*13)*1.38+.37*sin(phase))-age**4*1.65;
  const [px,py]=project3D(wx,wd,h,cam);
  const leaf=paintTable[(n%2?45:19)*32+13];
  drawLineZ([px,py,wd],[px+1.7*sin(phase),py+cos(phase),wd],leaf);
  if(rain<.1&&wetness<.2&&age>0&&age<.6){
   const dust=mixInk(leaf,packRGB(179,157,121),.8);
   for(let i=0;i<3;i++)drawPixelZ(R(px-i*2),R(py+swirl*i*2),wd+.2,dust);
  }
 }
}
function drawTrain(cam,s,air,fogR,fogG,fogB){
 if(cam.eye>2200)return;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0);
 const lampAmt=lampLevel(s);

 // Keep the Class S12 power-car gliding prominently along the sunlit curving right span of the Nine Arch Bridge!
 const locoFrontX=front;

 // Diverse realistic Sri Lankan Class S12 consist (16.5 m power-car, 2nd-class, 3rd-class open-door coaches, observation tail!)
 const cars=[
  {kind:'s12',len:16.8,gap:.75},
  {kind:'class2',len:15.6,gap:.72},
  {kind:'class3',len:15.4,gap:.72},
  {kind:'class3',len:15.4,gap:.72},
  {kind:'class2',len:15.6,gap:.72},
  {kind:'obs',len:15.8,gap:.72}
 ];

 let cursor=locoFrontX;
 const halfSpan=W*.70*110/cam.focus+32;

 for(let ci=0;ci<cars.length;ci++){
  const car=cars[ci];
  const xFront=cursor;
  let xRear=cursor-car.len;
  for(let n=0;n<4;n++){
   const run=xFront-xRear;
   xRear=xFront-run*car.len/hypot(run,trackD(xFront)-trackD(xRear));
  }
  cursor=xRear-car.gap;
  if(xFront<cam.along-halfSpan||xRear>cam.along+halfSpan)continue;

  // True 3D bogie coordinates anchored on trackD(x) so each car rotates & foreshortens genuinely along the bridge curve!
  const dF=trackD(xFront),dR=trackD(xRear);
  const dx=xFront-xRear,dd=dF-dR,len=hypot(dx,dd)||1;
  const tx=dx/len,td=dd/len;
  const nx=-td,nd=tx;
  const frontAxle=xFront-2.5*tx,rearAxle=xRear+2.5*tx;
  const rFront=suspension(frontAxle),rRear=suspension(rearAxle);
  const atJoint=sin((xRear+len*.5)*PI/6);
  const roll=max(-.065,min(.065,trackCurv((frontAxle+rearAxle)/2)*1.7))
    +.016*sin(xRear*.43)+.012*sin(xRear*.81+.5)+atJoint*.008;
  const midD=(dF+dR)*.5;
  const fm=air(midD);
  const kCar=cam.focus/max(16,midD);

  // Authentic Class S12 Sri Lankan Blue livery matching image.png:
  // Silvery-white rounded roof, bright azure upper side, pale ice-cyan waist band, deep cobalt lower skirt!
  const curveLit=sat(.45-td*.75);
  const roofHi=hazeRGB(192+curveLit*24,206+curveLit*20,214+curveLit*16,fm,fogR,fogG,fogB);
  const roofMid=hazeRGB(132+curveLit*18,148+curveLit*16,158+curveLit*14,fm,fogR,fogG,fogB);
  const roofDark=hazeRGB(78,92,104,fm,fogR,fogG,fogB);
  const cyanBand=hazeRGB(122+curveLit*26,204+curveLit*22,232+curveLit*14,fm,fogR,fogG,fogB);
  const blueHi=hazeRGB(56+curveLit*22,154+curveLit*24,206+curveLit*18,fm,fogR,fogG,fogB);
  const blueMid=hazeRGB(38+curveLit*16,124+curveLit*20,178+curveLit*16,fm,fogR,fogG,fogB);
  const blueShd=hazeRGB(24+curveLit*10,88+curveLit*14,138+curveLit*14,fm,fogR,fogG,fogB);
  const blueDeep=hazeRGB(18,58,98,fm,fogR,fogG,fogB);
  const trimCream=hazeRGB(228,236,236,fm,fogR,fogG,fogB);
  const chassis=hazeRGB(28,34,42,fm,fogR,fogG,fogB);
  const bogieMetal=hazeRGB(68,78,88,fm,fogR,fogG,fogB);
  const wheelRim=hazeRGB(154,162,168,fm,fogR,fogG,fogB);
  const winFrame=hazeRGB(20,38,54,fm,fogR,fogG,fogB);
  const winGlass=lampAmt>.25
   ?packRGB(246*lampAmt+34*(1-lampAmt),202*lampAmt+74*(1-lampAmt),112*lampAmt+98*(1-lampAmt))
   :hazeRGB(26,52,72,fm,fogR,fogG,fogB);
  const winGlint=lampAmt>.25?packRGB(255,238,168):hazeRGB(148,208,226,fm,fogR,fogG,fogB);
  const doorDark=lampAmt>.3?packRGB(156,120,64):hazeRGB(16,26,38,fm,fogR,fogG,fogB);
  const cabGlass=hazeRGB(34,48,62,fm,fogR,fogG,fogB);
  const redTail=packRGB(218,62,52);

  const local=(u,lat,y)=>{
   const f=(u-2.5)/(len-5),sprung=sm(.68,.92,y);
   const ride=sprung*(rRear+(rFront-rRear)*f+roll*lat);
   const side=lat-roll*max(0,y-.8);
   return project3D(xRear+tx*u+nx*side,dR+td*u+nd*side,RAIL_Y+.22+y+ride,cam);
  };
  const halfW=1.46; // Accurate 2.92 m Sri Lankan broad-gauge coach width

  const carBox=(u0,u1,y0,y1,hw,sideCol,roofCol,endCol)=>{
   const fBL=local(u0,-hw,y0),fBR=local(u1,-hw,y0),fTL=local(u0,-hw,y1),fTR=local(u1,-hw,y1);
   const bTL=local(u0,hw,y1),bTR=local(u1,hw,y1);
   const bBL=local(u0,hw,y0),bBR=local(u1,hw,y0);
   drawQuadZ(fTL,fTR,bTR,bTL,roofCol);
   if(fBR&&bBR&&fBR[0]<bBR[0])drawQuadZ(fBR,bBR,bTR,fTR,endCol);
   if(fBL&&bBL&&fBL[0]>bBL[0])drawQuadZ(bBL,fBL,fTL,bTL,endCol);
   drawQuadZ(fBL,fBR,fTR,fTL,sideCol);
  };

  // Undercarriage, bogies, axle beams & rotating spoked wheels
  carBox(.45,len-.45,.42,.92,halfW*.86,chassis,chassis,chassis);
  carBox(len*.32,len*.66,.30,.64,halfW*.80,bogieMetal,chassis,chassis);
  for(const bx of [2.5,len-2.5]){
   carBox(bx-1.4,bx+1.4,.26,.68,halfW*.94,bogieMetal,chassis,chassis);
   drawLineZ(local(bx-1.2,-halfW-.02,.58),local(bx+1.2,-halfW-.02,.58),wheelRim,1);
   for(const wx of [bx-.82,bx+.82]){
    const wc=local(wx,-halfW-.02,.38);
    if(wc&&kCar>3.2){
     const rad=max(1,R(.35*kCar));
     const ang=(xRear+wx)/.36;
     for(let dy=-rad;dy<=rad;dy++)for(let dx2=-rad;dx2<=rad;dx2++){
      if(dx2*dx2+dy*dy<=rad*rad)drawPixelZ(R(wc[0]+dx2),R(wc[1]+dy),wc[2]-.08,chassis);
     }
     drawPixelZ(R(wc[0]),R(wc[1]),wc[2]-.10,bogieMetal);
     drawPixelZ(R(wc[0]+cos(ang)*rad*.65),R(wc[1]+sin(ang)*rad*.65),wc[2]-.12,wheelRim);
    }
   }
  }
  // Articulated dark concertina gangway bellows flexing across the curve gap
  if(ci>0){
   carBox(len-.05,len+car.gap+.15,.82,3.16,halfW*.58,chassis,roofDark,chassis);
   for(let f=0;f<3;f++){
    const u=len+.08+f*.23;
    drawLineZ(local(u,-halfW*.61,1.07),local(u,-halfW*.61,3.12),bogieMetal);
   }
   drawLineZ(local(len-.15,-.41,.67),local(len+1.1,-.41,.67),chassis,2);
  }

  if(car.kind==='s12'){
   // S12 power car. The two cab windows sit in a continuous black mask above a blue chin.
   carBox(.2,len-1.2,.9,3.36,halfW,blueMid,blueHi,blueShd);
   carBox(.2,len-1.2,.9,1.23,halfW+.015,blueShd,blueShd,blueDeep);
   const side=(x,y)=>local(x,-1.51,y);
   const panel=(u,v,w,h,col)=>drawQuadZ(side(u,v),side(u+w,v),side(u+w,v+h),side(u,v+h),col);
   drawQuadZ(local(.2,-halfW,3.36),local(len-1.2,-halfW,3.36),local(len-1.2,-.97,3.76),local(.2,-.97,3.76),blueHi);
   carBox(.2,len-1.19,3.48,3.76,.98,roofMid,roofMid,blueShd);
   carBox(2.6,10.2,3.74,3.91,.74,roofDark,roofMid,chassis);
   carBox(5.2,6.2,3.9,4.16,.39,chassis,chassis,chassis);
   for(let i=0;i<7;i++)drawLineZ(local(6.6+i*.45,-.7,3.94),local(6.6+i*.45,.64,3.94),roofDark);
   // Cross sections wrap around the front and meet the roof without a pointed nose.
   const rings=[[.9,.08,1.22],[1.56,0,1.25],[2.16,.035,1.22],[3.21,.37,1.16],[3.57,.62,1.09],[3.76,1.2,.97]];
   for(let j=1;j<rings.length;j++){
    const [y,a,w]=rings[j-1],[h,b,r]=rings[j];
    const p=local(len-a,-w,y),q=local(len-b,-r,h);
    drawQuadZ(local(len-1.22,-halfW,min(y,3.36)),p,q,local(len-1.22,-halfW,min(h,3.36)),j<2?blueShd:j<4?blueMid:blueHi);
    drawQuadZ(p,local(len-a,w,y),local(len-b,r,h),q,j===1?blueShd:j===5?roofDark:chassis);
   }
   for(const sign of [-1,1]){
    const a=sign*.055,b=sign*1.05;
    drawQuadZ(local(len,a,2.2),local(len,b,2.2),local(len-.29,b,3.11),local(len-.29,a,3.11),cabGlass);
    drawLineZ(local(len-.28,a,3.06),local(len-.28,b,3.06),roofHi);
    drawLineZ(local(len+.02,a,2.19),local(len-.3,a,3.14),wheelRim);
    drawLineZ(local(len+.05,b,2.26),local(len-.14,sign*.51,2.65),chassis);
    drawLineZ(local(len+.02,b,1.21),local(len+.02,sign*.82,1.21),trimCream);
    drawLineZ(local(len-.12,b,.79),local(len+.27,b,.79),chassis,2);
    drawLineZ(local(len+.29,b-.21,.83),local(len+.29,b+.21,.83),bogieMetal,2);
   }
   drawQuadZ(local(len-.29,-1.15,.23),local(len-.29,1.15,.23),local(len,.99,.78),local(len,-.99,.78),chassis);
   drawLineZ(local(len-.38,-.27,.66),local(len+.46,-.27,.58),bogieMetal,2);
   drawLineZ(local(len+.46,-.27,.58),local(len+.32,-.24,.29),chassis);
   for(const u of [.62,6.34,7.27,13.39]){
    panel(u,1.03,.87,2.21,blueShd);
    panel(u+.09,1.13,.68,2.03,blueHi);
    panel(u+.12,2.28,.6,.78,cabGlass);
    drawLineZ(local(u,-1.57,1.16),local(u,-1.57,3.2),wheelRim);
    drawLineZ(local(u,-1.59,.85),local(u+.76,-1.59,.85),bogieMetal);
   }
   for(const u of [1.8,8.46]){
    panel(u,1.41,4.27,1.19,blueMid);
    for(let i=0;i<3;i++){
     const a=u+.1+i*1.51;
     panel(a,2.83,.93,.43,winFrame);
     drawLineZ(local(a+.1,-1.56,3.16),local(a+.73,-1.56,3.16),roofMid);
    }
    for(let i=0;i<15;i++){
     const a=u+.28*i;
     drawLineZ(local(a,-1.54,2.62),local(a,-1.54,2.39),blueDeep);
    }
    drawLineZ(side(u,1.39),side(u+4.26,1.39),blueHi);
    for(let i=0;i<5;i++){
     const a=u+rand(i+F(u)*13)*4;
     drawLineZ(side(a,1.06),side(a+.12,1.17+rand(i)*.29),blueShd);
    }
   }
   panel(14.48,2.13,.85,.99,cabGlass);
   drawLineZ(side(14.52,3.13),side(15.21,3.13),winGlint);
   drawLineZ(side(13.56,1.81),side(14.06,1.81),trimCream);
   if(kCar>5){
    drawLineZ(local(14.85,-1.58,2.59),local(14.98,-1.58,2.65),packRGB(161,111,73),2);
    drawLineZ(local(14.76,-1.59,2.78),local(14.98,-1.59,2.78),chassis);
   }
   // From the side the rounded rubber seal remains visible around the near cab corner.
   drawLineZ(local(len-.03,-1.29,1.7),local(len-.39,-1.22,3.23),chassis,2);
   drawLineZ(local(len-.39,-1.22,3.23),local(len-.76,-1.13,3.51),winFrame);
   const lamp=local(len-.34,0,3.38);
   if(lampAmt>.1&&lamp&&lamp[0]>=0&&lamp[0]<W&&lamp[1]>=0&&lamp[1]<H)
    glows.push({kind:'headlight',depth:lamp[2],x:R(lamp[0]),y:R(lamp[1]),tx,td});
  }else{
   // --- DIVERSE SRI LANKAN PASSENGER COACHES (2nd Class, Open-Door 3rd Class, Panoramic Observation Tail!) ---
   carBox(.15,len-.15,.92,1.38,halfW,blueDeep,roofDark,blueDeep);
   carBox(.15,len-.15,1.38,2.02,halfW,cyanBand,roofDark,blueDeep);
   carBox(.15,len-.15,2.02,2.98,halfW,blueMid,roofDark,blueDeep);
   carBox(.15,len-.15,2.98,3.34,halfW,blueHi,roofDark,blueDeep);
   // Rounded tumblehome silver-grey roof with varied roof vents/tanks per coach class
   drawQuadZ(local(.15,-halfW-.03,3.34),local(len-.15,-halfW-.03,3.34),local(len-.15,-halfW*.58,3.70),local(.15,-halfW*.58,3.70),roofHi);
   drawQuadZ(local(.15,-halfW*.58,3.70),local(len-.15,-halfW*.58,3.70),local(len-.15,halfW*.58,3.70),local(.15,halfW*.58,3.70),roofMid);
   if(car.kind==='class2'){
    // Air-conditioned / fan housing pods on 2nd-class roof
    carBox(3.4,5.6,3.68,3.88,halfW*.34,roofHi,roofDark,roofDark);
    carBox(len-5.6,len-3.4,3.68,3.88,halfW*.34,roofHi,roofDark,roofDark);
   }else{
    for(const vx of [3.2,6.4,9.6,12.8])carBox(vx-.38,vx+.38,3.68,3.82,halfW*.20,roofHi,roofDark,roofDark);
   }
   // Crisp livery stripes
   drawLineZ(local(.2,-halfW-.04,3.32),local(len-.2,-halfW-.04,3.32),trimCream,1);
   drawLineZ(local(.2,-halfW-.04,2.02),local(len-.2,-halfW-.04,2.02),trimCream,1);
   drawLineZ(local(.2,-halfW-.04,1.38),local(len-.2,-halfW-.04,1.38),blueDeep,1);

   // Open Vestibule Doorways (2 doors on class3/class2; 1 front door on panoramic observation car!)
   const doors=car.kind==='obs'?[len-2.0]:[.90,len-1.95];
   for(let di=0;di<doors.length;di++){
    const du=doors[di];
    drawQuadZ(local(du,-halfW-.04,1.00),local(du+1.08,-halfW-.04,1.00),local(du+1.08,-halfW-.04,3.00),local(du,-halfW-.04,3.00),doorDark);
    drawLineZ(local(du+.10,-halfW-.07,1.22),local(du+.10,-halfW-.07,2.85),trimCream,1);
    drawLineZ(local(du,-halfW-.05,.96),local(du+1.08,-halfW-.05,.96),wheelRim,1);

    // Expressive pixel-art passengers leaning & waving from open Ella train doors!
    const pSeed=ci*131+di*47;
    if(kCar>3.0&&(car.kind==='class3'||rand(pSeed)>.28)){
     const leanOut=.36+.14*sin(t*1.9+pSeed);
     const bob=sin(t*5.4+pSeed)*.04;
     const sh=SHIRTS[F(rand(pSeed+3)*SHIRTS.length)];
     const sk=SKINS[F(rand(pSeed+5)*SKINS.length)];
     const shirtCol=hazeRGB(sh[0],sh[1],sh[2],fm*.7,fogR,fogG,fogB);
     const skinCol=hazeRGB(sk[0],sk[1],sk[2],fm*.7,fogR,fogG,fogB);
     const hairCol=hazeRGB(24,18,16,fm*.7,fogR,fogG,fogB);
     const pantsCol=hazeRGB(34,44,62,fm*.7,fogR,fogG,fogB);
     drawLineZ(local(du+.48,-halfW-.07,1.15),local(du+.50,-halfW-.13,1.72),pantsCol,2);
     const torsoBot=local(du+.52,-halfW-.11,1.68+bob);
     const torsoTop=local(du+.56,-halfW-leanOut*.75,2.30+bob);
     drawLineZ(torsoBot,torsoTop,shirtCol,max(2,R(kCar*.18)));
     const waveY=2.45+sin(t*7.0+pSeed)*.22;
     const hand=local(du+.58+(di?-.34:.34),-halfW-leanOut*1.12,waveY+bob);
     drawLineZ(torsoTop,hand,skinCol,1);
     const head=local(du+.56,-halfW-leanOut*.88,2.50+bob);
     if(head){
      const hx=R(head[0]),hy=R(head[1]),hd=head[2]-.12;
      drawPixelZ(hx,hy,hd,skinCol);drawPixelZ(hx+1,hy,hd,skinCol);
      drawPixelZ(hx,hy-1,hd,hairCol);drawPixelZ(hx+1,hy-1,hd,hairCol);
     }
    }
   }

   // Coach-class-specific windows (wider panoramic windows on observation car, classic twin-pane windows on 2nd/3rd!)
   const winCount=car.kind==='obs'?5:car.kind==='class2'?6:7;
   const wStart=car.kind==='obs'?1.4:2.45;
   const wSpan=car.kind==='obs'?11.6:10.6;
   const wStep=wSpan/winCount;
   const wWidth=wStep*(car.kind==='obs'?.82:.74);
   for(let wi=0;wi<winCount;wi++){
    const wu=wStart+wi*wStep;
    drawQuadZ(local(wu,-halfW-.04,2.12),local(wu+wWidth,-halfW-.04,2.12),local(wu+wWidth,-halfW-.04,2.96),local(wu,-halfW-.04,2.96),winFrame);
    drawQuadZ(local(wu+.08,-halfW-.05,2.18),local(wu+wWidth-.08,-halfW-.05,2.18),local(wu+wWidth-.08,-halfW-.05,2.90),local(wu+.08,-halfW-.05,2.90),winGlass);
    if(kCar>4.5){
     const glint=.32+.28*sin((xRear+wu)*.53+td*5);
     drawLineZ(local(wu+.12,-halfW-.06,2.84),local(wu+wWidth*.86,-halfW-.06,2.84),winGlint,1);
     if(lampAmt<.22&&glint>.16)drawLineZ(local(wu+wWidth*glint,-halfW-.07,2.24),
      local(wu+wWidth*(glint+.23),-halfW-.07,2.78),mixInk(winGlass,winGlint,.49),1);
    }

    const seed=ci*97+wi*29+11;
    if(kCar>3.0&&rand(seed)>.22){
     const sh=SHIRTS[F(rand(seed+2)*SHIRTS.length)];
     const sk=SKINS[F(rand(seed+4)*SKINS.length)];
     const shirtCol=hazeRGB(sh[0],sh[1],sh[2],fm*.65,fogR,fogG,fogB);
     const skinCol=hazeRGB(sk[0],sk[1],sk[2],fm*.65,fogR,fogG,fogB);
     const hairCol=hazeRGB(24,18,16,fm*.65,fogR,fogG,fogB);
     const leanWin=rand(seed+7)>.65?.18:0;
     const pxOff=wu+wWidth*(.30+rand(seed+9)*.36);
     const bob=sin(t*2.6+seed)*.04+(rFront+rRear)*.23;
     const shPt=local(pxOff,-halfW-.07-leanWin*.5,2.28+bob);
     const hdPt=local(pxOff,-halfW-.08-leanWin,2.56+bob);
     if(shPt&&hdPt){
      const sx=R(shPt[0]),sy=R(shPt[1]),sd=shPt[2]-.08;
      const hx=R(hdPt[0]),hy=R(hdPt[1]),hd=hdPt[2]-.10;
      drawPixelZ(sx-1,sy,sd,shirtCol);drawPixelZ(sx,sy,sd,shirtCol);drawPixelZ(sx+1,sy,sd,shirtCol);
      drawPixelZ(sx-1,sy+1,sd,shirtCol);drawPixelZ(sx,sy+1,sd,shirtCol);drawPixelZ(sx+1,sy+1,sd,shirtCol);
      drawPixelZ(hx,hy,hd,skinCol);drawPixelZ(hx,hy-1,hd,hairCol);
      if(kCar>6.5){drawPixelZ(hx+1,hy,hd,skinCol);drawPixelZ(hx+1,hy-1,hd,hairCol)}
     }
    }
    if(lampAmt>.30&&kCar>2.5){
     const wp=local(wu+wWidth*.5,-halfW-.07,2.54);
     if(wp&&wp[0]>=0&&wp[0]<W&&wp[1]>=0&&wp[1]<H)glows.push({depth:wp[2],x:R(wp[0]),y:R(wp[1]),r:max(1,min(2,R(kCar*.14))),kind:'coach'});
    }
   }
   // Observation car panoramic rear glass + twin red tail lamps
   if(car.kind==='obs'){
    const tail=local(.12,-halfW*.68,1.82);
    if(tail)drawPixelZ(R(tail[0]),R(tail[1]),tail[2]-.1,redTail);
   }
  }
 }
}

// Pixel silhouettes are drawn in the same depth pass as the train and branches.
function animalPen(x,d,y,size){
 const [cx,cy]=project3D(x,d,y,cam),k=cam.focus*size/d;
 // Match the float32 buffer so later eye and feather strokes never fail their own depth test.
 const depth=Math.fround(d-.16);
 const p=(u,v)=>[cx+u*k,cy+v*k,depth];
 function stroke(a,b,c,e,col,w=1){
  const x=p(a,b),z=p(c,e);
  drawLineZ(x,z,col,w);
  if(w>1){x[0]++;z[0]++;drawLineZ(x,z,col,w)}
 }
 function spot(a,b,rx,ry,col){
  const [u,v]=p(a,b),h=max(1,R(ry*k));
  for(let i=-h;i<=h;i++){
   const w=R(rx*k*sqrt(1-i*i/(h*h)));
   for(let j=-w;j<=w;j++)drawPixelZ(R(u)+j,R(v)+i,depth,col);
  }
 }
 return {stroke,spot};
}
function hornbill(x,d,y,age,id){
 const {stroke,spot}=animalPen(x,d,y,.051);
 const dark=packRGB(32,40,48),slate=packRGB(69,79,86),silver=packRGB(151,161,158);
 const cream=packRGB(240,221,158),ivory=packRGB(246,241,213),amber=packRGB(206,142,62);
 const fly=sm(0,.21,age),tilt=7-6*fly;
 const flap=age*22+id,beat=sin(flap)*(1-sm(.78,1.3,mod(age,1.47)));
 if(!fly){stroke(-2,2,-3,6,dark);stroke(1,2,1,6,dark)}
 for(let j=0;j<4;j++){
  const tip=tilt+(j-1.5)*(1+fly*.95),end=-16+abs(j-1.5);
  stroke(-3,j-1,end,tip,j===0?slate:dark,2);
  stroke(end,tip,end+2.5,tip-.3,ivory);
 }
 if(fly)for(let i=0;i<4;i++){
  const tip=(1-beat*10)*fly;
  stroke(-i,-1,5-i*1.25,tip+i*.48,i<2?slate:dark,2);
  stroke(5-i*1.25,tip+i*.48,5-i*1.25,tip-2*beat,silver);
 }
 spot(0,0,7,3.3,slate);spot(2,1,4,2,ivory);
 spot(5,-3,3.6,3.8,dark);stroke(3,-5,6,-6,silver);
 stroke(4,-1,7,-1,silver);stroke(2,-4,5,-5,slate);
 spot(6,-4,1.55,1.4,cream);spot(6.4,-4,.65,.72,dark);
 stroke(6,-4.7,6.2,-4.7,ivory);
 const bill=id%2?slate:cream;
 for(let j=0;j<10;j++){
  const q=j/9,edge=-5.3-.8*sin(q*PI)+4.3*q*q;
  stroke(8+j,edge,8+j,edge+3.6*(1-q),bill);
  stroke(8+j,edge,8.5+j,edge,id%2?silver:ivory);
  stroke(8+j,edge+3.5*(1-q),8.5+j,edge+3.5*(1-q),id%2?dark:amber);
 }
 stroke(8,-2,14,-2.8,dark);
 const sweep=-8-4*fly,tip=-2-fly*beat*13;
 spot(-2,-1,5,2.8,dark);
 for(let i=0;i<6;i++){
  const u=sweep+i*1.65,v=tip+abs(i-3)*.9;
  stroke(1-i*.6,0,u,v,i<3?dark:slate,2);
  stroke(-4-i*.36,0,u,v,i<4?dark:slate,2);
  stroke(u,v,u-3,v-2*beat*fly,i===5?silver:dark);
  stroke(-1-i*.65,-1,u,v*.73,i%2?slate:silver);
  if(fly&&i<4)stroke(u-3,v-2*beat,u-4,v-3*beat,ivory);
 }
 stroke(-4,-2,1,-3,silver);
}
function langur(x,d,y,u,id){
 const stretch=sin(PI*u),k=id?.045:.06;
 const {spot,stroke}=animalPen(x,d,y,k);
 const ink=packRGB(39,31,41),coat=packRGB(86,72,71),sun=packRGB(149,128,104);
 const beard=packRGB(223,218,191),pale=packRGB(187,177,146);
 let px=-4,py=-5;
 for(let i=1;i<=22;i++){
  const f=i/22,tx=-4-f*(12+6*stretch)-2*sin(PI*f);
  const ty=-5+sin(PI*f)*(-6+8*stretch)+f*(6+2*sin(t*4+id+5*f));
  stroke(px,py,tx,ty,i>19?pale:ink,i<9?2:1);px=tx;py=ty;
 }
 spot(-2,-5,5,3.7,coat);spot(2,-6,4,3,coat);
 stroke(-5,-8,3,-9,sun);spot(-4,-5,2,2,sun);
 const kick=stretch*6;
 stroke(-3,-5,-2-kick,-2,ink,2);stroke(-2-kick,-2,-5-kick, -kick*.45,ink,2);
 stroke(2,-6,5+kick*.5,-3-kick*.5,coat,2);
 stroke(5+kick*.5,-3-kick*.5,5+kick,-kick*.87,ink,2);
 spot(5,-9,3.5,3.3,beard);spot(6,-10,2.5,2.5,ink);
 stroke(3,-12,6,-13,sun);stroke(4,-9,3,-7,pale);spot(7,-9,.8,.8,beard);
}
// Perches remain rooted in the ravine when the aircraft climbs away.
function canopyLife(air,s){
 if(z>46)return;
 const active=(s.night||0)<.48&&rain<.63;
 const base=F((cam.along+65)/246)*246;

 function perch(x,d,h,dir,key){
  const [wood,edge]=barkPairs[key&7],bark=paintTable[wood*32+15],rim=paintTable[edge*32+15];
  const root=x-dir*2.35;
  const wx=root+.7*dir;
  const y=nearValleyH(root,d);
  const p=(a,b)=>project3D(a,d,b,cam);
  const a=p(root,y-.4),b=p(wx,h-1.05),c=p(x-dir*.6,h-.1),e=p(x+dir*.42,h+.04);
  drawQuadZ(a,p(root+.44,y-.4),p(wx+.16,h-1.05),b,bark);
  drawLineZ(a,b,rim,2);drawLineZ(b,c,bark,2);drawLineZ(c,e,bark,2);
  drawLineZ(p(wx,h-1.1),p(x-dir*.6,h-.15),rim);
  const fog=R(air(d)*63);
  for(let i=0;i<7;i++){
   const off=rand(key+i)*3.4-1.7;
   const level=h-1.25+rand(key+i*37)*1.28;
   foliage(root+off,d+.12,level-2.6,11,3.1,key+i,fog,0);
  }
  foliage(root,d+.23,h-8.5,2,7.9,key+9,fog,-1);
  foliage(root-dir*.65,d-.18,h-3.4,3,4.7,key+2,fog,0);
  foliage(root+dir,d-.24,h-4.2,11,3.6,key+3,fog,-1);
 }
 const birds=base+44+(base?38*rand(base+25):0);
 const flock=base?2+F(3*rand(base+19)):3;
 if(cam.along-birds> -58&&cam.along-birds<135){
  const d=22+(base?rand(base+21)*6:0),h=34.8,age=(cam.along-birds+11)/CRUISE;
  const sway=bendAt(birds,d,h-3,3,base)*.83;
  if(cam.along-birds<40)perch(birds,d,h+sway,1,base+1);
  if(active&&(!base||rand(base+18)>.28))for(let i=0;i<flock;i++){
   const a=max(0,age-i*(.12+.04*rand(base+7))),lift=sm(0,.58,a);
   const peel=max(0,a-4.12-.32*i),follow=sm(.6,1.68,a);
   const takeoff=birds-1.48*i+10.4*a*sm(0,.41,a);
   const alongside=cam.along+5.7-3.45*i+1.06*sin(a*1.63+i);
   const x=takeoff+(alongside-takeoff)*follow-3.9*peel*peel;
   const depth=d-3.3*lift+i*.62+follow*1.1*sin(a*2+i)+peel*2;
   const y=h+.23+sway*(1-lift)-.09*i+lift*(1.59+.38*i)
    +sm(.4,1.82,a)*(4.92-.55*i+.33*sin(a*3+i))+.14*sin(10*a)*lift+peel*(2.4+.38*i);
   if(abs(x-cam.along)<depth*.86)hornbill(x,depth,y,a,i);
  }
 }
 const groveX=base+152-(base?46*rand(base+56):0);
 if(abs(cam.along-groveX)<32){
  const d=26+(base?rand(base+9)*4:0),h=33.65,age=(cam.along-groveX+8)/CRUISE;
  const family=active&&(!base||rand(base+80)>.42);
  const recoil=family&&age>.62?.22*sin((age-.62)*16)*Math.exp(-4*(age-.62)):0;
  const a=h+bendAt(groveX,d,h-3,3,base),b=h+.47-recoil;
  perch(groveX,d,a,1,base+38);perch(groveX+4.6,d,b,-1,base+71);
  if(family)for(let j=0;j<(base&&rand(base+4)>.72?1:2);j++){
   const u=sat((age-j*.38)/.62),x=groveX+4.6*u-.52*j;
   langur(x,d-.06*j,a+(b-a)*u+5.5*u*(1-u)-.08*j,u,j);
  }
 }
 // Lift only a few loose leaves from nearby foliage into the trailing flow.
 for(let i=0;i<19;i++){
  const lag=mod(cam.along+rand(i*53+2)*24,24),x=cam.along-lag;
  const d=24+rand(i*41)*12;
  const ground=nearValleyH(x,d);
  const canopy=max(ground+2,min(34.4,ground+12));
  const strength=wakeAt(x,d,canopy);
  if(strength<.08||ground<8)continue;
  const phase=lag*.9+i*2.1;
  const [u,v]=project3D(x-.11*lag,d,canopy+strength*(3.4+1.25*sin(phase*.65)),cam);
  const col=paintTable[(i%2?36:46)*32+15];
  drawLineZ([u,v,d],[u+cos(phase)*3,v+sin(phase)*2,d],col);
 }
}
function drawBirds(cam,s){
 if(z>160||rain>.35||(s.night||0)>.45)return;
 const fade=1-sm(60,160,z);
 for(let b=0;b<5;b++){
  const period=40+b*9,phase=mod(t*.85+b*7.3,period);
  const bx=cam.along-42+(phase/period)*150+sin(t*.7+b)*6;
  const bd=85+b*26+12*sin(t*.45+b*1.7);
  const by=RAIL_Y+15+b*4.5+3.0*sin(t*1.1+b*2.1);
  const p=project3D(bx,bd,by,cam);
  if(!p)continue;
  const x=R(p[0]),y=R(p[1]);
  if(x<2||x>=W-2||y<2||y>=H-2)continue;
  const flap=sin(t*9.2+b*2.4);
  const wingY=flap>.25?-1:flap<-.25?1:0;
  const col=b%2?packRGB(26,52,56):packRGB(40,48,56);
  const hi=packRGB(108,158,124);
  if(fade>.15){
   drawPixelZ(x,y,bd,col);
   drawPixelZ(x-1,y+wingY,bd,col);drawPixelZ(x+1,y+wingY,bd,col);
   if(bd<130){drawPixelZ(x-2,y+wingY*2,bd,hi);drawPixelZ(x+2,y+wingY*2,bd,col)}
  }
 }
}

// --- MAIN UNIFIED 3D PIXEL-CLUSTER TERRAIN RASTERIZER (ZERO COMANCHE VOXEL STATIC!) ---
// Camera-facing depth rings share vertices and fixed world sample locations.
// Only the leading edge of each ring needs sampling during lateral travel.
const NX=193,HALF=96,STRIDE=12;
let mesh,indices,plants,plantCount=0,firstRing,lastRing,backend='canvas';
const tiles=[],atlasPixels=new Uint8Array(2048*2048);
function createAtlas(){
 for(let kind=1;kind<=11;kind++){
  const n=kind>=6&&kind<=9?1:8;
  for(let v=0;v<n;v++){
   const img=[2,4,10,11].includes(kind)?forestSprite(kind,v):getPropSprite(kind,v,2);
   const id=tiles.length,ax=(id%8)*256,ay=F(id/8)*256;
   if(ay+img.h>2048)throw Error('Ella atlas overflow');
   tiles.push({kind,v,ax,ay,...img});
   for(let y=0;y<img.h;y++)atlasPixels.set(img.data.subarray(img.w*y,img.w*(y+1)),ax+(ay+y)*2048);
  }
 }
}
function makeMesh(){
 createAtlas();rows=[];
 for(let d=12;d<790000;d*=d<210?1.021:d<5500?1.033:1.026){
  rows.push({d,dx:d/128,river:riverX(d),trib:tribX(d),first:1,last:0,
   h:new Float32Array(BAND_SIZE),col:new Uint8Array(BAND_SIZE),shade:new Int8Array(BAND_SIZE),
   surf:new Uint8Array(BAND_SIZE),light:new Float32Array(BAND_SIZE),basin:new Float32Array(BAND_SIZE)});
 }
 const count=rows.length*NX;
 mesh=new Float32Array(count*STRIDE);
 indices=new Uint32Array((rows.length-1)*(NX-1)*6);
 let j=0;
 for(let y=0;y<rows.length-1;y++)for(let x=0;x<NX-1;x++){
  const i=y*NX+x;
  indices[j++]=i;indices[j++]=i+1;indices[j++]=i+NX;
  indices[j++]=i+NX;indices[j++]=i+1;indices[j++]=i+NX+1;
 }
 plants=new Float32Array(16384*12);
}
function heightAt(row,x){
 const q=x/row.dx,i=F(q);
 return row.h[i&MASK]+(q-i)*(row.h[(i+1)&MASK]-row.h[i&MASK]);
}
function foliage(x,d,y,kind,size,key,fog,shade=0){
 const k=cam.focus/d,ph=R(size*k);
 if(ph<2)return;
 const id=kind<=5?(kind-1)*8+(key&7):kind<=9?40+kind-6:44+8*(kind-10)+(key&7);
 const tile=tiles[id],pw=max(2,R(ph*tile.w/tile.h));
 const px=R(W*.5+(x-cam.along)*k-pw*.5);
 const py=R(cam.mid+(cam.eye-y)*k+cam.focus*d/R2-ph*(kind>=6&&kind<=9?.88:.92));
 if(px>=W+32||px+pw< -32||py>=H||py+ph<0)return;
 const live=kind<6||kind>=10;
 const sway=live&&ph>5?min(ph,146)*bendAt(x,d,y,size,key):0;
 if(kind===10&&ph>4){
  const pulse=wakeAt(x,d,y+size)+abs(trainGust(x,d,y));
  shade+=R(sin(x*.29+d*.15-t*(2+wind*.038))*(1+wind*.018)-pulse*4);
 }
 if(live&&z<16&&d<51&&abs(x-cam.along)<6)
  shade-=R(5*(1-sm(1,6,abs(x-cam.along)))*(1-sm(2,16,z)));
 if(plantCount*12>=plants.length){
  const bigger=new Float32Array(plants.length*2);bigger.set(plants);plants=bigger;
 }
 let i=plantCount++*12;
 plants[i++]=px;plants[i++]=py;plants[i++]=pw;plants[i++]=ph;
 plants[i++]=tile.ax;plants[i++]=tile.ay;plants[i++]=tile.w;plants[i++]=tile.h;
 plants[i++]=d;plants[i++]=fog;plants[i++]=max(4,min(28,15+shade));plants[i++]=sway;
 if(ph>6)for(let a=max(0,px+R(.27*pw));a<min(W,px+R(.73*pw));a++)crowns[a]=min(crowns[a],max(0,py+R(ph*.16)));
}
function assemble(air,s){
 if(!rows)makeMesh();
 const {focus,mid,eye,along}=cam,half=W*.5,far=max(42000,WindWorld.horizon(eye+750));
 plantCount=0;firstRing=0;lastRing=rows.length-1;
 while(firstRing<lastRing-2){
  const d=rows[firstRing+1].d;
  const peak=d<240?180:d<3200?700:2800;
  if(d>=max(12,(eye-peak)*focus/(H-mid+64)))break;
  firstRing++;
 }
 while(lastRing>firstRing+2&&rows[lastRing-1].d>far)lastRing--;
 for(let j=max(0,firstRing-1);j<=min(rows.length-1,lastRing+1);j++){
  const r=rows[j];r.origin=R(along/r.dx)-HALF;
  cacheStrip(r,r.origin-12,r.origin+NX+12);
 }
 let band=0;
 for(let j=firstRing;j<=lastRing;j++){
  const r=rows[j],d=r.d,k=focus/d,prev=rows[j-1]||r,next=rows[j+1]||r;
  while(band<silhouettes.length&&d>=silhouettes[band].range)saveEdge(band++);
  const haze=air(d),mist=(.22*sm(120,1800,d)+.24*sm(1800,12000,d))*(1-sm(800,11000,z));
  const fog=R(63*sat(haze+mist*(1-haze))),fi=fog*2048;
  const drop=1.65*sm(70000,170000,d);
  let offset=j*NX*STRIDE,lastX=-999,lastY=H;
  for(let n=0;n<NX;n++){
   const id=r.origin+n,p=id&MASK,x=id*r.dx,y=r.h[p],tone=r.col[p],mat=r.surf[p];
   const u=(x-along)*k,px=half+u,py=mid+(eye-y)*k+focus*d/R2*(1+u*u/(focus*focus))-drop;
   let lit=r.light[p];
   if(lit!==lit){
    const gx=(r.h[(p+1)&MASK]-r.h[(p-1)&MASK])/(2*r.dx);
    const gd=(heightAt(next,x)-heightAt(prev,x))/(next.d-prev.d);
    lit=r.light[p]=(.72+gx*.59+gd*.37)/sqrt(1+gx*gx+gd*gd);
   }
   const shade=R((lit-.66)*11*(1-.58*(s.cover||0)))+r.shade[p];
   const water=tone>=21&&tone<=24;
   const cliff=y>370&&d<17000&&lit<.34&&tone===10;
   const color=paintTable[fi+(cliff?63:tone)*32+max(0,min(31,15+(water?0:shade)))];
   mesh[offset++]=px;mesh[offset++]=py;mesh[offset++]=d;
   mesh[offset++]=color&255;mesh[offset++]=(color>>8)&255;mesh[offset++]=(color>>16)&255;
   mesh[offset++]=x;mesh[offset++]=y;
   mesh[offset++]=water?0:1-fog/63;
   mesh[offset++]=x-r.river;mesh[offset++]=x-r.trib;
   mesh[offset++]=mat===4?2:r.basin[p];
   if(n&&px>=0&&lastX<W&&min(py,lastY)<H){
    for(let a=max(0,C(lastX));a<min(W,C(px));a++)occ[a]=min(occ[a],max(0,R(lastY+(py-lastY)*(a-lastX)/(px-lastX))));
   }
   lastX=px;lastY=py;
   if(d>450&&d<15500&&(abs(x-r.river)<18||abs(x-r.trib)<14)||d>5200||px<-200||px>W+200||py>H+28*k||water||tone===25||tone===17)continue;
   const key=Math.imul(id,7919)+j*379,rv=rand(key),gap=d<280?d-trackD(x):0;
   if(d>335&&d<1250&&tone!==10&&y>48&&y<145&&rv<.007&&abs(lit-.72)<.18){
    for(let h=0;h<3;h++){
     const wx=x+(h-1)*15,wy=heightAt(r,wx);
     if(abs(wy-y)<5)foliage(wx,d,wy,h===1?7:8,9+rand(key+h)*4,key+h,fog,shade);
    }
   }
   if(d<280&&abs(gap)<4.2)continue;
   if(d<210&&BUILDINGS.some(b=>abs(x-b.wx)<b.padR+2&&abs(d-b.wd)<b.padR+2))continue;
   if(mat===1&&d<208){
    // Plant individual bushes on contours, with paths left between blocks.
    const y2=heightAt(next,x);
    for(let q=0;q<3;q++){
     const depth=d+(next.d-d)*q/3,level=y+(y2-y)*q/3;
     const terrace=level*.51+sin(x*.078)*.31+depth*.14+N(x+57,depth,21)*.33;
     const crop=N(x,depth,18)+.43*N(x,depth,7);
     const path=abs(mod(x+depth*.17+3*sin(depth*.112)+5*sin(x*.06),31)-15.5);
     if(q===0&&path<1&&rv<.035)foliage(x,d,y,4,9+rand(key+13)*6,key,fog,shade);
     if(abs(terrace-R(terrace))<.23&&path>1.1&&crop>-.9)
      foliage(x,depth,level,10,1.18+.21*crop+rand(key+q+2)*.22,key+q,fog,shade+R(2*crop+1.2*sin(x*.073+depth*.12))-1);
    }
   }else if(d<290){
    const ravine=y<27,area=r.dx*d*.021;
    if(d<30&&gap<0)continue;
    if(rv<min(.86,area*(ravine?.32:.14))){
     const small=rand(key+51),type=small<.58?11:small<.72?3:small<.82?1:small<.90?2:small<.95?5:4;
     const ht=type===11?3.6:type===3?4.7:type===1?13:type===4?17:type===5?6:10;
     const size=ht*(.69+.59*rand(key+1));
     // Keep a sightline to the carriage windows between the closest crowns.
     const limit=gap<0?max(2,39-.11*d-y):size;
     foliage(x,d,y,type,min(size,limit),key,fog,shade-1);
    }
   }else if(mat===4&&rv<.065&&d<1700){
    foliage(x,d,y,4,12+rand(key+4)*7,key,fog,shade);
   }else if(mat!==4&&(tone<=5||tone===10||tone===11)){
    const weight=1-sm(2000,4400,d);
    if(rv<.95*weight){
     const f=rand(key+4);
     foliage(x,d+(next.d-d)*f,y+(heightAt(next,x)-y)*f,11,(15+16*rand(key+3))*weight,key,fog,shade-2);
    }
    if(rv<.21*weight)foliage(x,d,y,rv<.065?4:rv<.09?1:2,(14+14*rand(key+1))*weight,key+1,fog,shade-1);
    if(d>750&&rv<.55*weight){
     const u=1-rand(key+4);
     foliage(x+.35*r.dx,d+(next.d-d)*u,y+(heightAt(next,x)-y)*u,11,
       (18+19*rand(key+8))*weight,key+5,fog,shade-3);
    }
   }
  }
 }
 while(band<silhouettes.length)saveEdge(band++);
 for(const b of BUILDINGS){
  if(abs(b.wx-along)>b.wd||eye>165)continue;
  const fog=R(air(b.wd)*63);
  foliage(b.wx,b.wd,nearValleyH(b.wx,b.wd),b.kind,[9.4,7.2,5.8,4.8][b.kind-6],0,fog);
  // Low hedges wrap the foundations, keeping the porch and stairs visible.
  for(let i=-7;i<=7;i++){
   const key=b.wx*173+i,x=b.wx+b.padR*i*.145,d=b.wd-1.4-rand(key)*1.8;
   if(abs(i)<2&&b.kind!==8)continue;
   foliage(x,d,nearValleyH(x,d),11,1.3+rand(key+41)*1.4,key,fog,-2);
  }
 }
}
// A small, seamless bank of leaf masses with paired light/shadow edges.
// Two octaves are cross-faded in world space as their projected scale changes.
const grove=new Uint8Array(256*256);
grove.fill(78);
for(let i=0;i<2800;i++){
 const x=F(rand(7*i)*256),y=F(rand(7*i+1)*256),r=2+F(7*rand(i*7+2)),a=rand(i*7+3);
 for(let u=-r;u<=r;u++){
  const h=R(sqrt(r*r-u*u)*(.54+.18*rand(i*23+u)));
  for(let v=-h;v<=h;v++){
   const offset=((y+v)&255)*256+((x+u)&255);
   grove[offset]=R(104+48*a+(v<-h*.52?44:v>h*.47?-31:0)-16*u/r+25*(rand(i+u*7+v*53)-.5));
  }
 }
}
function cpuMesh(){
 // The fallback scan-converts the same indexed triangles as WebGL.
 const end=lastRing*(NX-1)*6;
 for(let j=firstRing*(NX-1)*6;j<end;j+=3){
  const a=indices[j]*STRIDE,b=indices[j+1]*STRIDE,c=indices[j+2]*STRIDE;
  const ax=mesh[a],ay=mesh[a+1],bx=mesh[b],by=mesh[b+1],cx=mesh[c],cy=mesh[c+1];
  const y0=max(0,C(min(ay,by,cy)-.5)),y1=min(H-1,F(max(ay,by,cy)-.5));
  if(y1<y0)continue;
  const x0=max(0,C(min(ax,bx,cx)-.5)),x1=min(W-1,F(max(ax,bx,cx)-.5));
  if(x1<x0)continue;
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(abs(det)<.000001)continue;
  const l=Math.log2(mesh[a+2]/630),sc=2**(-F(l)),f=l-F(l);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const u=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det;
   const v=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,w=1-u-v;
   if(u<-.00001||v<-.00001||w<-.00001)continue;
   const p=y*W+x,d=mesh[a+2]*u+mesh[b+2]*v+mesh[c+2]*w;
   if(zbuf[p]<d)continue;
   const X=mesh[a+6]*u+mesh[b+6]*v+mesh[c+6]*w,Y=mesh[a+7]*u+mesh[b+7]*v+mesh[c+7]*w;
   const xx=(X+.29*d)*sc,yy=(Y+.27*d-X*.13)*sc;
   const vis=mesh[a+8]*u+mesh[b+8]*v+mesh[c+8]*w;
   const leaf=grove[(F(xx)&255)+256*(F(yy)&255)]*(1-f)+grove[(F(xx*.5)&255)+256*(F(yy*.5)&255)]*f-128;
   const block=grove[(F(xx*.19)&255)+256*(F(yy*.27)&255)]*(1-f)
     +grove[(F(xx*.095)&255)+256*(F(yy*.135)&255)]*f-128;
   const basin=mesh[a+11]*u+mesh[b+11]*v+mesh[c+11]*w;
   const main=abs(mesh[a+9]*u+mesh[b+9]*v+mesh[c+9]*w);
   const trib=abs(mesh[a+10]*u+mesh[b+10]*v+mesh[c+10]*w);
   const channel=d>390&&d<15100&&main<6+11*sm(700,8800,d)||d>1550&&d<10400&&trib<5;
   let grain=(leaf*.38+block*.29)*vis;
   if(basin>1.45){
    const line=mod(Y*.15+d*.031+X*.006,1);
    grain=(leaf*.18+(line<.27?-29:line<.57?17:0))*vis;
   }
   let r=mesh[a+3]*u+mesh[b+3]*v+mesh[c+3]*w+grain;
   let g=mesh[a+4]*u+mesh[b+4]*v+mesh[c+4]*w+grain*.94;
   let blue=mesh[a+5]*u+mesh[b+5]*v+mesh[c+5]*w+grain*.45;
   if(channel||basin<0){
    r=54*vis+143*(1-vis);g=111*vis+179*(1-vis);blue=120*vis+192*(1-vis);
   }
   rgba[p]=packRGB(R(r/4)*4,R(g/4)*4,R(blue/4)*4);zbuf[p]=d;
  }
 }
 stampPlants(Infinity,true);
 g.putImageData(frameImg,0,0);
}
function stampPlants(limit,color,top=0,bottom=H){
 for(let i=0;i<plantCount*12;i+=12){
  const x=plants[i],y=plants[i+1],w=plants[i+2],h=plants[i+3],d=plants[i+8];
  if(d>limit||y>=bottom||y+h<=top)continue;
  const pal=plants[i+9]*2048+plants[i+10];
  for(let py=max(top,y);py<min(bottom,y+h);py++){
   const v=(py+.5-y)/h,bend=plants[i+11];
   const rustle=h>35&&bend?sin(t*5+d+v*13)*min(1.8,abs(bend)*.48)*sin(v*PI):0;
   const dx=x+R((1-v)*(1-v*.52)*bend+rustle);
   const start=(plants[i+5]+F(v*plants[i+7]))*2048+plants[i+4];
   for(let px=max(0,dx);px<min(W,dx+w);px++){
    const p=py*W+px;if(zbuf[p]<d)continue;
    const m=atlasPixels[start+F((px+.5-dx)*plants[i+6]/w)];
    if(m){if(color)rgba[p]=paintTable[pal+m*32];zbuf[p]=d}
   }
  }
 }
}
// Private depth attachment on the existing WindClouds context. No readback.
function ellaGL(gl,canvas){
 const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer(),sb=gl.createBuffer();
 const fb=gl.createFramebuffer(),color=gl.createRenderbuffer(),depth=gl.createRenderbuffer();
 let width=0;
 function program(v,f){
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const sh=gl.createShader(type);
   gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;uniform vec2 size;\n'+src);
   gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(p,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
 }
 const header='vec4 at(vec2 p,float d){return vec4((p/size*2.-1.)*vec2(1.,-1.),log2(d)*.09-1.,1.);}';
 const land=program(header+`
 layout(location=0) in vec3 pos;layout(location=1) in vec3 tint;layout(location=2) in vec3 uv;
 layout(location=3) in vec3 mask;
 out vec3 shade,fields;out vec4 world;
 void main(){gl_Position=at(pos.xy,pos.z);shade=tint;fields=mask;world=vec4(uv.xy,pos.z,uv.z);}`,`
 uniform highp sampler2D leaves;in vec3 shade,fields;in vec4 world;out vec4 pixel;
 void main(){
  float d=world.z,l=log2(d/630.);
  vec2 coord=vec2(world.x+.29*d,world.y+.27*d-.13*world.x)*exp2(-floor(l))/256.;
  float leaf=mix(texture(leaves,coord).r,texture(leaves,coord*.5).r,fract(l))*255.-128.;
  vec2 area=coord*vec2(.19,.27);
  float patchLight=mix(texture(leaves,area).r,texture(leaves,area*.5).r,fract(l))*255.-128.;
  float grain=leaf*.38+patchLight*.29;
  if(fields.z>1.45){
   float row=fract(world.y*.15+d*.031+world.x*.006);
   grain=leaf*.18+(row<.27?-29.:row<.57?17.:0.);
  }
  vec3 c=shade+grain*world.w*vec3(1.,.94,.45);
  bool stream=d>390.&&d<15100.&&abs(fields.x)<6.+11.*smoothstep(700.,8800.,d);
  if(stream||(d>1550.&&d<10400.&&abs(fields.y)<5.)||fields.z<0.)
   c=mix(vec3(143.,179.,192.),vec3(54.,111.,120.),world.w);
  pixel=vec4(round(c*.25)*4./255.,1.);
 }`);
 const leaves=program(header+`
 layout(location=0) in vec4 box;layout(location=1) in vec4 tile;layout(location=2) in vec4 info;
 uniform float seconds;
 out vec2 uv;flat out ivec2 light;
 void main(){
  vec2 q=vec2(gl_VertexID&1,float(gl_VertexID>>1)*.25);
  vec2 xy=box.xy+q*box.zw;
  float rustle=box.w>35.?sin(seconds*5.+info.x+q.y*13.)*min(1.8,abs(info.w)*.48)*sin(q.y*3.141593):0.;
  xy.x+=(1.-q.y)*(1.-q.y*.52)*info.w+rustle;
  gl_Position=at(xy,info.x);uv=tile.xy+tile.zw*q;light=ivec2(info.yz);
 }`,`
 uniform highp sampler2D atlas,ramp;in vec2 uv;flat in ivec2 light;out vec4 pixel;
 void main(){int m=int(round(texelFetch(atlas,ivec2(uv),0).r*255.));if(m==0)discard;
 pixel=texelFetch(ramp,ivec2(m*32+light.y,light.x),0);}`);
 const rail=program(`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,`
 uniform highp sampler2D train,distanceMap;out vec4 pixel;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  pixel=texelFetch(train,p,0);if(pixel.a==0.)discard;
  gl_FragDepth=log2(max(1.,texelFetch(distanceMap,p,0).r))*.045;
 }`);
 const tex=[];
 function upload(p,n,name,w,h,data,fmt=gl.RGBA,type=gl.UNSIGNED_BYTE,internal=gl.RGBA){
  gl.useProgram(p);gl.uniform1i(gl.getUniformLocation(p,name),n);
  gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,tex[n]??=gl.createTexture());
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,fmt,type,data);
 }
 upload(land,10,'leaves',256,256,grove,gl.RED,gl.UNSIGNED_BYTE,gl.R8);
 upload(leaves,11,'atlas',2048,2048,atlasPixels,gl.RED,gl.UNSIGNED_BYTE,gl.R8);
 const rampBytes=new Uint8Array(paintTable.buffer);
 let paletteKey='';
 function use(p){
  gl.useProgram(p);gl.uniform2f(gl.getUniformLocation(p,'size'),W,H);
 }
 function attributes(buffer,data,width,div){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
  for(let i=0;i<12/width;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,width,gl.FLOAT,false,48,i*width*4);
   gl.vertexAttribDivisor(i,div);
  }
 }
 return (w,h,key)=>{
  try{
   gl.bindVertexArray(vao);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   if(width!==w){
    for(const [rb,fmt,slot] of [[color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
     gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,rb);
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Ella framebuffer');
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);width=w;
   }
   if(paletteKey!==key){upload(leaves,12,'ramp',2048,64,rampBytes);paletteKey=key}
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   use(land);attributes(vb,mesh.subarray(0,(lastRing+1)*NX*STRIDE),3,0);
   gl.drawElements(gl.TRIANGLES,(lastRing-firstRing)*(NX-1)*6,gl.UNSIGNED_INT,firstRing*(NX-1)*24);
   if(plantCount){
    gl.disableVertexAttribArray(3);
    use(leaves);gl.uniform1f(gl.getUniformLocation(leaves,'seconds'),t);attributes(sb,plants.subarray(0,plantCount*12),4,1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,10,plantCount);
   }
   if(z<320){
    gl.bindVertexArray(null);
    upload(rail,13,'train',w,h,new Uint8Array(rgba.buffer));
    upload(rail,14,'distanceMap',w,h,zbuf,gl.RED,gl.FLOAT,gl.R32F);
    use(rail);gl.drawArrays(gl.TRIANGLES,0,3);
   }
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
   gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Ella GPU pass');
   g.clearRect(0,0,w,h);g.drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h);
  }finally{
   gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
   gl.disable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.activeTexture(gl.TEXTURE0);
  }
 };
}

function drawTerrain(cam,s,wetDark){
 if(!frameImg||frameImg.width!==W||frameImg.height!==H){
  frameImg=g.createImageData(W,H);
  rgba=new Uint32Array(frameImg.data.buffer);
  occ=new Int32Array(W);zbuf=new Float32Array(W*H);crowns=new Int32Array(W);
 }
 rgba.fill(0);zbuf.fill(Infinity);crowns.fill(H);occ.fill(H);glows.length=0;

 const {eye}=cam;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const high=sm(4200,16000,z);

 // Serene painterly aerial perspective mist (warm turquoise-azure low, deeper atmospheric blue high up)
 const fogR=(night>.45?16:warm>.25?216*(1-cover*.22):154-cover*24)*(1-high*.32)+(night>.45?10:122)*high*.32;
 const fogG=(night>.45?32:warm>.25?156*(1-cover*.16):196-cover*22)*(1-high*.32)+(night>.45?24:172)*high*.32;
 const fogB=(night>.45?56:warm>.25?122*(1-cover*.10):210-cover*14)*(1-high*.32)+(night>.45?50:208)*high*.32;
 rebuildLUT(fogR,fogG,fogB,wetDark);

 const air=WindWorld.atmosphere(eye,s);
 assemble(air,s);
 if(z<320){
  canopyLife(air,s);
  drawForegroundLife(cam,air);
  drawNineArchBridge(cam,air,fogR,fogG,fogB);
  drawTrack(cam,air,fogR,fogG,fogB);
  drawTrain(cam,s,air,fogR,fogG,fogB);
  trackLife();
  drawBirds(cam,s);
 }
 const ok=typeof WindClouds!=='undefined'&&WindClouds.terrain?.(ellaGL,W,H,lutKey);
 backend=ok?'webgl2':'canvas';
 if(!ok)cpuMesh();
}

// Reuse the opaque depth buffer after drawing. Only the near slice needs a CPU
// silhouette on WebGL, keeping the GPU asynchronous even in fog.
function nearDepth(limit,top,bottom){
 if(backend==='canvas')return;
 occ.fill(bottom);
 for(let j=firstRing;j<=lastRing&&rows[j].d<limit;j++){
  const d=rows[j].d,end=(j+1)*NX*STRIDE;
  for(let i=j*NX*STRIDE+STRIDE;i<end;i+=STRIDE){
   const x0=mesh[i-STRIDE],x1=mesh[i];
   if(x1<0||x0>=W)continue;
   const y0=mesh[i-STRIDE+1],y1=mesh[i+1];
   if(min(y0,y1)>=bottom)continue;
   for(let x=max(0,C(x0-.5));x<min(W,C(x1-.5));x++){
    const start=max(top,C(y0+(y1-y0)*(x+.5-x0)/(x1-x0)-.5));
    if(start>=occ[x])continue;
    for(let p=start*W+x;p<occ[x]*W+x;p+=W)zbuf[p]=min(zbuf[p],d);
    occ[x]=start;
   }
  }
 }
 stampPlants(limit,false,top,bottom);
}
function visible(x,y,d){
 return x>=0&&x<W&&y>=0&&y<H&&zbuf[x+y*W]>=d-.18;
}
const veil=make(640,H),ink=veil.getContext('2d');
let film=null;
function dab(x,y,d,col,alpha){
 if(alpha<.005||!visible(x,y,d))return;
 const i=(x+y*W)*4,b=film.data;
 const old=b[i+3]/255*(1-alpha),a=old+alpha,u=alpha/a;
 b[i]+=((col&255)-b[i])*u;
 b[i+1]+=((col>>8&255)-b[i+1])*u;
 b[i+2]+=((col>>16&255)-b[i+2])*u;
 b[i+3]=255*a;
}
function valleyMist(s,strength){
 const hue=mixInk(packRGB(198,216,213),packRGB(249,207,171),max(s.dawn||0,s.dusk||0));
 const color=mixInk(hue,packRGB(67,88,115),s.night||0);
 for(const d of [124,83,54,32]){
  const k=cam.focus/d,drift=t*(.45+wind*.051);
  for(let x=0;x<W;x+=3){
   const wx=cam.along+(x-W*.5)/k,noise=N(wx+drift,d-t*.13,14);
   const air=trainGust(wx,d,31)+wakeAt(wx,d,32);
   const h=RAIL_Y+(d===124?6:d===32?-3:0)+noise*3+air*2;
   const cy=cam.mid+(cam.eye-h)*k,radius=(4.1+1.8*noise)*k;
   const density=strength*(.155+.108*noise)*(1-.67*abs(air));
   for(let y=max(0,F(cy-radius));y<min(H,cy+radius);y+=2){
    const q=(y-cy)/radius;
    const a=density*(1-q*q)**2*(1+.62*N(wx+drift*1.3,d+q*4,4));
    for(let i=0;i<3;i++){dab(x+i,y,d,color,a);dab(x+i,y+1,d,color,a)}
   }
  }
 }
}
function drawGlows(s,mist){
 const strength=lampLevel(s),warm=packRGB(255,217,141),white=packRGB(255,249,214);
 for(const lamp of glows){
  const {x,y,depth:d,tx,td}=lamp;
  if(lamp.kind==='coach'){
   if(!visible(x,y,d-.35))continue;
   for(let j=-lamp.r;j<=lamp.r;j++)for(let i=-lamp.r;i<=lamp.r;i++)
    dab(x+i,y+j,d-.35,warm,strength*(i||j?.14:.8));
   continue;
  }
  // A fixed beam points down the cab axis. On curves the rails leave it.
  const range=20-3*mist,amount=strength*(.18+.21*mist+.11*rain);
  let last=x-1;
  for(let i=0;i<=88;i++){
   const u=i/88,l=range*u,wx=front+tx*l,wd=d+td*l,h=RAIL_Y+3.6-l*.215;
   if(l>1&&nearValleyH(wx,wd)>h+.12)break;
   const p=project3D(wx,wd,h,cam),k=cam.focus/wd;
   const r=max(1,R(k*(.19+l*.112))),cy=R(p[1]);
   const end=min(W-1,R(p[0]));
   for(let a=last+1;a<=end;a++)for(let j=-r;j<=r;j++){
    const b=cy+j,fall=(1-u*u)*(1-j*j/(r*r));
    if(b<0||b>=H)continue;
    const delta=wd-zbuf[b*W+a];
    if(delta>.18&&delta<.6+l*.15)
     dab(a,b,wd-delta,warm,fall*strength*(.32+.23*rain));
    else dab(a,b,wd-.36,warm,fall*amount);
   }
   last=end;
   if(end>=W-1)break;
   if(l<6)continue;
   for(const offset of [-1.96,-.88,.88,1.96]){
    const rd=trackD(wx)+offset,rail=abs(offset)<1;
    const f=1-sm(.5,1.2+l*.13,abs(rd-wd));
    if(!f)continue;
    const [sx,sy]=project3D(wx,rd,RAIL_Y+(rail?.16:.02),cam);
    const shine=f*strength*sin(PI*(l-6)/(range-6))*(rail?.62+.36*wetness:.23+.26*wetness);
    dab(R(sx),R(sy),rd-.52,rail?white:warm,shine);
    dab(R(sx),R(sy)+1,rd-.52,warm,shine*.45);
    if(offset===-1.96&&wx>BRIDGE_X0&&wx<BRIDGE_X1){
     const [bx,by]=project3D(wx,rd-.63,RAIL_Y+.41,cam);
     dab(R(bx),R(by),rd-.75,warm,shine);
    }
   }
  }
  if(visible(x,y,d-.55))for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)
   dab(x+i,y+j,d-.55,white,strength/(1+.76*(i*i+j*j)));
 }
}
function atmosphere(s){
 if(z>54)return;
 const mist=sat((s.kind==='fog'?1:0)+.81*(s.dawn||0)+.33*(s.dusk||0)+.48*rain+.32*wetness)
   *(1-.53*sm(12,55,wind))*(1-sm(14,54,z));
 if(!film||film.width!==W){veil.width=W;film=ink.createImageData(W,H)}
 film.data.fill(0);
 if(!mist&&!glows.length&&z>=40)return;
 const smokeOnly=!mist&&!glows.length;
 // In clear daylight only the band above the train needs a second depth pass.
 const top=smokeOnly?max(0,F(cam.mid-cam.focus*6/33)):0;
 const bottom=smokeOnly?min(H,C(cam.mid+cam.focus*(6.8+z)/33)):H;
 nearDepth(mist?126:118,top,bottom);
 if(mist>.015)valleyMist(s,mist);
 exhaust(s);
 drawGlows(s,mist);
 ink.putImageData(film,0,0);
 g.drawImage(veil,0,0);
}

function sky(out,w,h,s={},alt=0){
 if(alt>12500)return;
 // Serene tropical highland morning sky (matches Ella reference photo & Windillion palette)
 const grad=out.createLinearGradient(0,0,0,h*.52);
 grad.addColorStop(0,'#2782bd');
 grad.addColorStop(.50,'#6fc0e2');
 grad.addColorStop(.84,'#c6e6e0');
 grad.addColorStop(1,'#f6eed0');
 out.save();
 out.globalAlpha=(1-sm(2600,12500,alt))*(1-(s.night||0))*(1-.85*max(s.dusk||0,s.dawn||0))*(1-.88*(s.cover||0));
 out.fillStyle=grad;out.fillRect(0,0,w,h);
 out.restore();
}

function scene(out,w,h,alt,time,s={},weather={},viewer=false){
 W=max(1,min(900,R(H*w/h)));
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;
 t=time;z=max(0,alt);skyLight=s;
 wind=min(65,max(0,Number(weather.wind)||0));
 rain=sat(Number.isFinite(weather.rain)?weather.rain:s.kind==='storm'?1:s.kind==='rain'?.72:0);

 const focus=WindWorld.lens(W,H),eye=cameraEye(z),mid=H*midAt(z);
 const along=t*CRUISE;
 front=trainX(t);
 if(t<lastTime)wetness=0;
 wetness=max(rain,sat(s.wet||0),wetness-max(0,t-lastTime)/42);
 lastTime=t;
 const curveHeading=atan2(trackSlope(along),1)*close(z);
 cam={focus,eye,mid,along,horizon:mid+focus*2*WindWorld.horizon(eye)/R2,curveHeading};

 drawTerrain(cam,s,rain);

 g.save();g.globalCompositeOperation='source-atop';
 const tint=(c,f)=>{if(f>.002){g.globalAlpha=f;g.fillStyle=c;g.fillRect(0,0,W,H)}};
 tint('#4e6478',(s.cover||0)*.45);
 tint('#f18441',max(s.dusk||0,s.dawn||0)*.35);
 tint('#061637',(s.night||0)*.81);
 tint('#6e9cb8',.12*sm(4500,26000,z));
 g.restore();
 atmosphere(s);

 out.save();out.imageSmoothingEnabled=false;
 out.drawImage(buf,0,0,w,h);
 out.restore();
 if(typeof WindClouds==='undefined')return 0;
 const crossing=WindClouds.draw(out,w,h,z,s,'srilanka',time,wind,viewer);
 // The shared fog extends below the deck. Restore the locally misted valley beneath the cockpit veil.
 if(s.kind==='fog'&&z<180){
  out.save();out.imageSmoothingEnabled=false;
  out.globalAlpha=.86*(1-sm(8,180,z));
  out.drawImage(buf,0,0,w,h);
  out.restore();
 }
 return crossing;
}

// Player glider keeps exact Windillion framing/physics/contrails untouched, with gentle banking along valley curves + unified shadow.
function plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom){
 const along=t*CRUISE;
 const slope=trackSlope(along),curv=trackCurv(along);
 const curveBank=max(-.32,min(.32,(-curv*22-slope*.26)*f));
 const curveYaw=max(-.18,min(.18,slope*.32*f));
 const rollIn=roll+curveBank*2.0;
 const yawIn=yaw+curveYaw*1.8;

 const draw=c=>window.Kilimanjaro.plane(c,x,y,time,f,pitch,rollIn,yawIn,force,profile,pulse,zoom);
 if(z>=WindWorld.surface.CURVES.shadowMaxAlt||!cam){draw(out);return}

 const w=out.canvas.width,h=out.canvas.height;
 const k=min(w*.0032,h*.0057)*zoom;
 const groundY=y+(19+10*z)*k;
 const night=skyLight.night||0,cover=skyLight.cover||0;
 out.save();out.imageSmoothingEnabled=false;
 if(groundY<h+44*k){
  const onBridge=along>=BRIDGE_X0&&along<=BRIDGE_X1;
  const surfEnv={night,cover,dusk:max(skyLight.dusk||0,skyLight.dawn||0),wind,rain};
  const clipTop=max(0,C(cam.horizon*h/H)+1);
  WindWorld.surface.shadow(out,{
   material:onBridge?'rock':'grass',x,surfaceY:groundY,aircraftY:y,alt:z,scale:k,
   focal:cam.focus*h/H,horizon:cam.mid*h/H,clipTop,width:w,height:h,
   time,f,pitch,roll:rollIn,yaw:yawIn,force,profile,pulse,env:surfEnv
  });
 }
 draw(out);
 out.restore();
}

function cameraOffset(alt,time,kmh,still){
 const amount=still?0:(1-sm(2,95,alt))*(1+.24*sat(kmh/34));
 const dx=R(amount*(.50*sin(time*6.4)+.22*sin(time*13.8)));
 const dy=R(amount*(.66*sin(time*7.8)+.30*sin(time*16.2)));
 return [dx,dy];
}
function present(dst,source,still){
 const [dx,dy]=cameraOffset(z,t,wind,still);
 const w=source.width,h=source.height;
 if(!dx&&!dy){if(source!==dst.canvas)dst.drawImage(source,0,0);return}
 dst.save();dst.imageSmoothingEnabled=false;
 dst.drawImage(source,dx,dy);
 if(dx)dst.drawImage(dst.canvas,dx>0?dx:w+dx-1,0,1,h,dx>0?0:w+dx,0,abs(dx),h);
 if(dy)dst.drawImage(dst.canvas,0,dy>0?dy:h+dy-1,w,1,0,dy>0?0:h+dy,w,abs(dy));
 dst.restore();
}

function reset(){
 WindWorld.camera.reset('srilanka');
 clock=0;running=playing=false;wetness=lastTime=0;
}
function update(on,game,dt,still){
 if(!on||!game||(typeof depth!=='undefined'&&close(depth)<=.01))WindWorld.camera.reset('srilanka');
 if(on&&(!running||game&&!playing))clock=0;
 else if(on&&!still)clock+=min(.05,max(0,dt));
 running=!!on;playing=!!game;
}
function framing(f,isPlaying,dt){return WindWorld.camera.framing(f,isPlaying,dt,'srilanka')}

function showFlight(out,time,w,h,s,alt,auto,windSpeed){
 const q=auto?mod(time,45):time;
 if(auto)alt=95*sm(10,17,q)+1705*sm(17,27,q)+30200*sm(27,42,q);
 const f=close(alt),rise=auto?sin(PI*sm(10,41,q)):0;
 sky(out,w,h,s,alt);
 const haze=scene(out,w,h,alt,q,s,{wind:windSpeed},true);
 plane(out,w*.5,h*(.25+.25*f-.048*rise),q,f,.010*sin(q)+.09*rise,.018*sin(q*1.6),.012*cos(q),.14+.48*rise,rise*(1-.83*f),rise,framing(f,false,0).zoom);
 if(typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,haze);
}

return {
 get renderer(){return backend},revision:REVISION,sky,scene,plane,cameraOffset,present,showFlight,
 close,midAt,cameraEye,framing,cloudBand,
 cloudEdge:b=>({line:silhouettes[b].edge,range:silhouettes[b].range,height:H}),
 clipClouds,reset,update,
 get time(){return clock},
 trackD,bridgeBounds:()=>[BRIDGE_X0,BRIDGE_X1]
};
})();
