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
// Left abutment sweeps deep back into the jungle gorge (d = 104 m); right abutment curves grandly close (d = 32 m),
// producing the unmistakable receding-left -> monumental-right sweeping perspective of Ella's Nine Arch Bridge!
function trackD(x){
 const sCurve=62+18*sin((x-154)*.0135-.8)+8*cos((x-154)*.024+.5);
 const bm=sm(BRIDGE_X0-65,BRIDGE_X0+10,x)*(1-sm(BRIDGE_X1-10,BRIDGE_X1+65,x));
 const u=sat((x-BRIDGE_X0)/(BRIDGE_X1-BRIDGE_X0));
 // Sweeping convex bow toward camera on the right, tucking back into the misty ravine on the left
 const bridgeD=104-72*pow(u,.76)+11*sin(u*PI);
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

// --- HARMONIOUS HUE-SHIFTED PIXEL-ART PALETTE (Owlboy / Eastward Painterly Discipline) ---
// Shadows cool into deep pine-teal & indigo; sunlit tops warm into golden-olive & ochre;
// Distant tropical hills recede cleanly through emerald -> misty jade -> slate-teal -> soft aerial azure (ZERO alpine snow!).
const PAINTS=[
 [20,50,56],   // 0  deep cool pine-indigo canopy & ravine shadow
 [30,70,62],   // 1  deep tropical rainforest shadow
 [46,92,62],   // 2  rich shaded jungle & tea terrace furrow
 [70,119,64],  // 3  lush mid highland tea & foliage green
 [103,148,68], // 4  warm sunlit tea-bush green
 [147,179,76], // 5  sun-kissed young tea shoots & crown highlight
 [200,207,106],// 6  warm sunlit golden-olive rim highlight
 [139,163,82], // 7  lowland Sri Lankan paddy sage-olive
 [200,186,100],// 8  sunlit golden rice terraces / open clearing
 [140,98,68],  // 9  warm laterite Sri Lankan footpath & hillside earth
 [47,83,88],   // 10 misty forested Ella ridge shadow (aerial band 1)
 [71,114,109], // 11 sunlit misty forested Ella slope (aerial band 1)
 [68,98,120],  // 12 far tropical ridge shadow (aerial band 2 — lush hazy slate-teal)
 [99,132,148], // 13 far tropical ridge sunlit flank (aerial band 2)
 [132,164,178],// 14 distant misty highland crest (aerial band 3)
 [168,196,206],// 15 farthest pale atmospheric highland horizon (never chalk snow!)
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
 [248,207,118] // 31 warm lantern / cozy cottage window glow
];

const paintTable=new Uint32Array(64*32*32);
let lutKey='';
function rebuildLUT(fogR,fogG,fogB,wetDark){
 const key=`${fogR|0},${fogG|0},${fogB|0},${R(wetDark*10)}`;
 if(key===lutKey)return;
 lutKey=key;
 for(let fog=0;fog<64;fog++){
  const fm=fog/63,inv=1-fm;
  for(let m=0;m<32;m++){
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
    paintTable[fog*1024+m*32+sh]=packRGB(r*inv+fogR*fm,gr*inv+fogG*fm,b*inv+fogB*fm);
   }
  }
 }
}
rebuildLUT(154,196,210,0);

// --- PRE-BAKED HAND-CRAFTED 64x64 PIXEL-CLUSTER SURFACE PATTERNS (Replaces Comanche Noise & Repetitive Stripes!) ---
// Deliberate, velvety multi-pixel tea cushions & overlapping rainforest canopy pillows anchored in world space.
const PAT_S=64;
function bakeClusterPattern(draw){
 const toneOff=new Int8Array(PAT_S*PAT_S);
 const shadeOff=new Int8Array(PAT_S*PAT_S);
 const set=(x,y,tO,sO)=>{
  const px=mod(R(x),PAT_S),py=mod(R(y),PAT_S);
  toneOff[py*PAT_S+px]=tO;shadeOff[py*PAT_S+px]=sO;
 };
 const dome=(cx,cy,rx,ry,bodyT,hiT,shT)=>{
  for(let dy=-ry;dy<=ry;dy++){
   const v=dy/max(1,ry);
   const span=R(rx*sqrt(max(0,1-v*v)));
   for(let dx=-span;dx<=span;dx++){
    const u=dx/max(1,rx);
    if(dy<=-ry+1&&u<.40)set(cx+dx,cy+dy,hiT,2);
    else if(dy>=ry-1&&u>-.20)set(cx+dx,cy+dy,shT,-2);
    else set(cx+dx,cy+dy,bodyT,u<0?1:0);
   }
  }
 };
 draw({set,dome});
 return {toneOff,shadeOff};
}

// 1) Velvety Sri Lankan tea-bush slopes (irregular staggered rounded bush cushions — ZERO harsh zebra stripes!)
const PAT_TEA=bakeClusterPattern(({set,dome})=>{
 // Calm mid-tone tea foliage base so zero dark horizontal gaps split the hill into stripes!
 for(let y=0;y<PAT_S;y++)for(let x=0;x<PAT_S;x++)set(x,y,0,-1);
 const bushes=[
  [6,9,7,4],[19,12,8,4],[33,8,7,4],[47,11,9,4],[60,9,6,4],
  [12,22,9,4],[27,25,7,4],[41,21,8,5],[55,24,8,4],[1,24,6,4],
  [7,36,8,4],[21,39,9,4],[36,35,7,4],[50,38,8,5],[62,36,6,4],
  [14,51,8,5],[29,54,9,4],[44,50,7,4],[58,53,8,4],[2,52,7,4]
 ];
 for(let k=0;k<bushes.length;k++){
  const [cx,cy,rx,ry]=bushes[k];
  dome(cx,cy,rx,ry,0,k%3===0?1:0,-1);
 }
 // Delicate sunlit 2px young tea-shoot highlights on select upper-left bush rims
 for(const [x,y] of [[4,5],[5,5],[17,8],[18,8],[39,16],[40,16],[19,35],[20,35],[27,50],[28,50],[48,33],[49,33]]){
  set(x,y,1,3);
 }
});

// 2) Painterly Owlboy-style rainforest canopy billows (lush overlapping foliage pillows for wooded hills!)
const PAT_CANOPY=bakeClusterPattern(({set,dome})=>{
 for(let y=0;y<PAT_S;y++)for(let x=0;x<PAT_S;x++)set(x,y,-1,-2);
 const domes=[
  [9,14,10,7],[26,11,11,7],[44,16,10,7],[60,12,9,6],
  [16,30,11,7],[35,28,12,8],[53,33,10,7],[3,32,9,7],
  [10,48,10,7],[28,52,12,8],[47,47,11,7],[62,51,9,7]
 ];
 for(let k=0;k<domes.length;k++){
  const [cx,cy,rx,ry]=domes[k];
  dome(cx,cy,rx,ry,0,k%2===0?1:0,-1);
 }
});

// 3) Shadowed ravine ferns & mossy foliage ledges for deep gorge slopes
const PAT_GORGE=bakeClusterPattern(({set,dome})=>{
 for(let y=0;y<PAT_S;y++)for(let x=0;x<PAT_S;x++)set(x,y,-1,-2);
 const tufts=[
  [8,12,8,6],[24,9,9,5],[41,14,8,6],[57,10,8,5],
  [14,28,9,6],[32,26,10,6],[50,31,9,6],[2,30,8,5],
  [9,47,9,6],[27,50,10,6],[45,45,9,6],[60,49,8,6]
 ];
 for(const [cx,cy,rx,ry] of tufts)dome(cx,cy,rx,ry,0,1,-1);
});

// --- UNIFIED 3D GEOGRAPHY & HYDROLOGY (0 m to 760 km — ZERO DISCONNECTED BACKDROP LAYERS!) ---

// Winding Mahaweli / Kirindi Oya highland river system (continuous from mid-valley all the way to the Indian Ocean)
function riverX(d){
 const main=520*cos(d*.00150+.40)+170*sin(d*.00302)+64*sin(d*.0053);
 const detail=(1-sm(1050,3800,d))*(32*sin(d*.0105)+8*sin(d*.021));
 return main+detail+sm(4500,16000,d)*d*(.150*sin(d*.000215)+.036*sin(d*.00062));
}
function tribX(d){
 return -1480+620*sin(d*.00116-.65)+210*cos(d*.0024)-sm(4500,20000,d)*d*.090*cos(d*.00025);
}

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
  // Softly domed, lush tropical hill silhouette (broad rainforest shoulders + gentle wooded gullies)
  const dome=pow(max(0,1-r2*.76),1.28);
  const gully=.12*sin(dx*.0028+dz*.0016+m*1.6)+.07*a;
  const h=p[2]*dome*(1+gully);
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
 const wx=x+14000*N(x,d,58000)+5200*N(x+3100,d-2700,21000);
 const wd=d+11000*N(x-7200,d+4100,54000)+4100*N(x,d,19000);
 const u=(wd-136000)/192000;
 const halfW=max(26000,(118000-52000*sm(-.15,.95,u)-26000*sm(.55,1.08,u))*(1+.11*sin(u*5.4+.4)));
 const rx=wx/halfW;
 const bay=.085*N(wx,wd,28000)+.042*N(wx-8000,wd+5000,11500);
 const teardrop=sqrt(rx*rx+u*u*.94)-1+bay;
 const jx=(wx+8000)/32000,jd=(wd-334000)/24000;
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
 const backHill=(baseRise+heroHill+eastSpur+westSpur+routeHills)*farDip+nMed*1.8*sm(0,25,hillDist);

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

// Static depth slices from near gorge (12 m) to 32 km horizon (760 km)
function makeRows(){
 const list=[];
 for(let d=12;d<760000;){
  const dx=d<110?max(.16,d/430):d<4400?max(.56,d/450):max(3.2,d/486);
  list.push({d,dx,river:riverX(d),trib:tribX(d),first:1,last:0,high:-1e9,
   h:new Float32Array(BAND_SIZE),col:new Uint8Array(BAND_SIZE),
   shade:new Int8Array(BAND_SIZE),prop:new Uint8Array(BAND_SIZE),surf:new Uint8Array(BAND_SIZE)});
  d+=d<42?max(.42,d*.025):d<140?d*.015:d<680?d*.012:d<1600?d*.008:d<5500?d*.0048:d<16300?d*.0045:d<42000?d*.0080:d*.0108;
 }
 return list;
}
let rows=null;

// Unified continuous terrain sampler (smoothly blends near 3D Ella valley into mid-highlands & 32 km Sri Lanka island!)
function samplePoint(r,i){
 const p=i&MASK,d=r.d,x=i*r.dx;
 const id=i*37+R(d*11)*97+19,gr=rand(id);
 let h=0,tone=3,shade=0,prop=0,surf=0; // surf: 0=plain/distant, 1=tea-cluster, 2=canopy-cluster, 3=gorge-cluster

 // --- FAR COASTAL BLEND & INDIAN OCEAN (> 28 km) ---
 const coast=d>28000?islandMetric(x,d):-1;
 if(coast>0){
  const a=N(x+130,d,1400*16),small=N(x,d,1350);
  const shelf=coast+.022*small;
  h=0;
  tone=shelf<.014?25:shelf<.058?24:shelf<.15?23:shelf<.38?22:21;
  shade=R(1.4*a+small);
  r.h[p]=h;r.high=max(r.high,h);r.col[p]=tone;r.shade[p]=shade;r.prop[p]=0;r.surf[p]=0;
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
  const onBallast=(1-onBridge)&&abs(fromTrack)<3.2;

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
   const sunZone=nBroad*.45+nMed*.32+sm(RAIL_Y,RAIL_Y+16,nearH)*.25;
   nearTone=sunZone>.42?5:sunZone>.08?4:sunZone>-.24?3:2;
   nearShade=R(nBroad*2+nMed*1.4);nearSurf=1;
  }else if(nearH<RAIL_Y-3){
   nearTone=nMed>.2?2:1;nearShade=R(-2+nMed*2);nearSurf=3;
  }else{
   nearTone=nBroad>.22?3:nMed>-.15?2:1;nearShade=R(nBroad*2);nearSurf=2;
  }

  // Hand-placed regional Sri Lankan buildings (exact single-cell anchor, zero clones!)
  if(d>88&&d<142){
   for(const b of BUILDINGS){
    if(abs(x-b.wx)<r.dx*.51&&abs(d-b.wd)<d*.0076){prop=b.kind;break}
   }
  }

  // Natural non-repetitive tropical flora layout (5 distinct species, lush framing around café & foreground left palms!)
  if(!prop&&!inBrook&&!onBank&&!onBallast){
   const grove=fbm(x+35,d-18,46);
   const microGrove=N(x-22,d+41,17);
   // Hero left-foreground Areca palms & wild banana framing the sweeping left side of the Nine Arch Bridge (like image.png!)
   const heroPalmLeft=(abs(x-30)<r.dx*.51&&abs(d-30)<d*.012)||(abs(x-52)<r.dx*.51&&abs(d-38)<d*.012);
   if(heroPalmLeft){
    prop=1;
   }else if(d>=16&&d<=38&&nearH<RAIL_Y-1.5){
    const leftFrame=x<BRIDGE_X0+55?1.6:.75;
    if(grove>.08&&gr<.010*r.dx*leftFrame)prop=1;      // Tall slender Areca palm
    else if(microGrove>.18&&gr>.958)prop=3;           // Lush broadleaf wild banana
   }else if(spanBowl>.18&&fromTrack>-16&&fromTrack<22&&d>32&&d<92){
    // Deep ravine jungle canopy, palms & bamboo framing & partially tucking around the bridge pier footings!
    if(gr<.013*r.dx)prop=gr<.0060*r.dx?1:gr<.0100*r.dx?2:5;
    else if(gr>.942)prop=3;
   }else if(d>86&&d<172&&fromTrack>16){
    // Lush forested pockets framing the sunny tea clearings (keeping buildings & tea pickers cleanly visible!)
    let nearBldg=false;
    for(const b of BUILDINGS)if(hypot(x-b.wx,d-b.wd)<b.padR+7){nearBldg=true;break}
    const edgeForest=abs(x-78)>36?1.45:.85;
    if(!nearBldg&&grove>-.04&&gr<.012*r.dx*edgeForest){
     prop=microGrove>.36?1:microGrove<-.28?5:2;
    }
   }else if(d>=172&&d<268){
    // Soaring asymmetrical Ella hilltop emergent eucalyptus/albizia & broadleaf skyline groves (with valley gaps for distant Ella peaks!)
    const valleyWindow=abs(x-42)<26||abs(x-132)<24?.55:1.25;
    if(grove>-.08&&gr<.017*r.dx*valleyWindow){
     prop=microGrove>-.05?4:2;
    }
   }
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

  // Continuous winding Mahaweli main river + tributary + ancient turquoise reservoirs (*wewas*)
  // Smooth organic headwater taper from d=300 m -> 740 m (zero blunt cutoff wedge at 150 m!)
  const rGrow=sm(300,740,d);
  const runMain=x-r.river,halfMain=(2.0+11.5*rGrow+min(1650,.022*d))*(1+.24*m);
  const bend=runMain-(20+min(d,18000)*.018)*sin(.0014*d+.44*m);
  const lineMain=abs(runMain)/halfMain;
  const halfTrib=(1.5+7.5*sm(900,2600,d)+min(880,.011*d))*(1+.20*small);
  const lineTrib=d>900?abs(x-r.trib)/halfTrib:99;
  const basinVal=abs(N(x+3600*m,d+600,6800)*(1-farS)+N(x+8000*m,d+600,24000)*farS)+.07*small+.05*patch;
  const tankMask=sm(7000,17000,d)*sm(-.14,.48,broad)*.22;
  const flood=min(lineMain,lineTrib,1+(basinVal-tankMask)*26+8*(1-sm(7000,17000,d)));
  const spring=sm(300,620,d);

  // Lush rounded tropical Ella highlands & Knuckles forested ridges (broad rainforest domes, never jagged spires!)
  const high=sm(12500,19000,d);
  const massif=sm(3200,9000,d)*(1-sm(11800,17500,d));
  const farRange=sm(17200,24500,d)*(1-sm(46000,108000,d))*sm(-.24,.64,.60*broad+.36*a+.26*m);
  const rolling=max(0,.52+.36*a+.28*broad+.14*m);
  const ridgeH=d>4200&&d<21000?tropicalRidgeH(x,d,a,m):0;
  const crest=massif*(82+195*rolling+32*m)
      +ridgeH*sm(4200,7200,d)*(1-sm(17500,22000,d))
      +farRange*(155+440*pow(rolling,1.25)+38*m);

  const saddle=sm(260,520,d)*(1-sm(600,1550,d));
  const foothills=sm(460,2500,d)*(50+64*max(0,a+.25)+22*m);
  const bench=sm(2100,5200,d)*(88+64*broad+34*m);
  const coastalDrop=coast>-.18?sat(-coast/.18):1;
  let farH=max(1,((34*(1-.42*saddle)+foothills+bench)*(1-.62*high)+crest)*coastalDrop);
  // Gentle broad river valley carving (never chops vertical spire walls into tall peaks!)
  const gorge=1-spring+spring*(.28*sm(.96,4.8,flood)+.72*sm(2.4,12.5,flood));
  farH*=gorge;

  // Winding pale highland road
  const roadX=145*sin(d*.0040+.15)+42*cos(d*.0092)-95+sm(500,4500,d)*380;
  const onRoad=d<15000&&flood>1.55&&abs(x-roadX)<2.0+d*.0015;

  // Calm, painterly clustered agricultural & forest tapestry (ZERO random pixel static!)
  const field=.52*m+.32*small+.24*patch+.22*a-.16*broad;
  let farTone=3,farShade=R(1.6*a+1.4*small+.8*patch),farSurf=d<1500?2:0;

  if(coast>-.018){
   farTone=25;farShade=R(1+small);farSurf=0;
  }else if(d>330&&flood<1){
   farH=0;farTone=flood<.58&&abs(bend)>halfMain*.24?22:23;farShade=R(1.5*small);farSurf=0;
  }else if(d>330&&flood<1.19){
   farTone=25;farShade=R(patch);farSurf=0; // Clean pale sandy riverbanks & reservoir shores
  }else if(onRoad){
   farTone=25;farShade=1;farSurf=0;
  }else if(spring>.6&&flood<2.15+small*.32){
   farTone=patch>.25?3:2; // Lush emerald riparian forest ribbon along every river curve
  }else if(farH>520+55*m){
   // True lush tropical rainforest peaks (dark pine-teal & misty jade — real atmospheric haze turns them blue-green at 0 m,
   // while keeping them rich lush emerald-forest mountains at 6 km instead of icy-blue glaciers!)
   farTone=farH>820?(a>.15?11:10):(m>.18?2:1);
   farShade=R(a*1.8+m*1.6);farSurf=0;
  }else if(farH>230+45*m+25*small){
   // Upper montane tropical forest ridges (lush pine-emerald & misty sage-teal)
   farTone=small>.30?11:m>.15?2:10;
   farShade=R(a*1.6+small*1.4);farSurf=d<1700?2:0;
  }else{
   // Serene, rich 6 km Sri Lankan lowland & mid-valley tapestry (golden paddy fields, olive tea estates, emerald rainforest!)
   farTone=field>.52?2:field>.24?3:field>.02?4:field>-.20?7:field>-.46?5:8;
   if(d>1200&&d<24000&&farH<145&&field<-.36&&patch>.56&&small>.48)farTone=29;
  }

  // Smooth contour transition between sunlit valley floor and lush forested hillsides
  if(d>520&&(farTone<=8||farTone===10||farTone===11)){
   const contour=farH-230-45*m-25*small;
   const heath=sm(-88,120,contour);
   const broken=.50+.30*patch+.24*small;
   if(heath>.04&&heath<.96){
    farTone=heath>broken+.26?10:heath>broken-.05?11:heath>broken-.30?3:4;
    farShade+=R(1.5-2.5*heath);
   }
  }

  if(farBlend>=1){
   h=farH;tone=farTone;shade=farShade;surf=farSurf;
  }else{
   h=nearH*(1-farBlend)+farH*farBlend;
   tone=farBlend>.5?farTone:nearTone;
   shade=R(nearShade*(1-farBlend)+farShade*farBlend);
   surf=farBlend>.5?farSurf:nearSurf;
  }
  // Rounded tropical rainforest tree clusters across mid-valley foothills (replaces pine-tree triangles at 150 m!)
  if(d>=270&&d<2400&&tone<=8&&tone!==25&&h>18&&!prop){
   const grove=N(x+35,d-18,64);
   if(grove>.02&&gr<.011*r.dx*(1-sm(750,2400,d)))prop=gr<.0042*r.dx?4:2;
  }
 }else{
  h=nearH;tone=nearTone;shade=nearShade;surf=nearSurf;
 }

 r.h[p]=h;r.high=max(r.high,h);r.col[p]=tone;r.shade[p]=shade;r.prop[p]=prop;r.surf[p]=surf;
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
 const bend=(wf/(WIND_FRAMES-1))*2-1; // Smooth wind sway (-1..+1)

 if(kind===1){
  // 1) Slender Sri Lankan Areca / Kitul Palm with graceful arched feathery fronds (116x136)
  sp=makeIndexed(116,136,({put,box})=>{
   const baseLean=(rnd()-.5)*22;
   const lean=baseLean+bend*8.5;
   const tx=58+lean,ty=30+rnd()*8+abs(bend)*1.8;
   const trunkH=134-ty;
   for(let i=0;i<=trunkH;i++){
    const u=i/trunkH,cx=58+lean*(u*u*.78+u*.22),cy=134-i;
    const tw=max(2,R(3.5-u*1.6));
    box(cx-tw*.5,cy,tw,1.3,27);
    put(cx-tw*.5,cy,28);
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
 }else if(kind===2){
  // 2) Owlboy-style Tropical Rainforest / Banyan / Jackfruit Tree — calm rounded multi-dome pixel clusters! (120x96)
  sp=makeIndexed(120,96,({line,oval,leafCluster})=>{
   const skew=(rnd()-.5)*14+bend*4.5;
   const cx=60+skew*.35;
   // Buttressed tropical trunk & organic spreading limbs
   line(59,95,cx,46,27,5);line(58,95,cx-1,48,28,1);
   line(55,95,59,82,27,3);line(64,95,60,82,27,3);
   line(cx,58,cx-22+bend*3,38,27,3);line(cx,54,cx+20+bend*3,40,27,3);
   line(cx,48,cx-4+bend*4,26,27,2);
   // Back shadow silhouette pillow mass
   oval(cx-16+bend*3,46,24,15,0);
   oval(cx+18+bend*3,48,22,14,0);
   oval(cx+bend*4,34,26,18,0);
   // Deliberate asymmetrical cel-shaded leaf pillows (back -> front, dark -> sunlit top-left!)
   const pillows=[
    [cx+22+bend*3.5,46,18,12,0,1,2,0],
    [cx-22+bend*3.5,45,19,12,0,1,3,4],
    [cx+12+bend*4.2,34,19,13,0,2,3,4],
    [cx-14+bend*4.4,32,20,13,1,2,4,5],
    [cx+bend*5.0,22,18,12,1,3,4,5],
    [cx-28+bend*3.8,38,13,9,1,2,3,5],
    [cx+28+bend*3.6,40,12,8,0,1,2,3],
    [cx-4+bend*4.5,40,17,11,0,2,3,4]
   ];
   for(const [px,py,rx,ry,c0,c1,c2,c3] of pillows){
    const jx=(rnd()-.5)*4,jy=(rnd()-.5)*3;
    leafCluster(px+jx,py+jy,rx*(.88+.22*rnd()),ry*(.88+.22*rnd()),c0,c1,c2,c3);
   }
   // Grounded tropical fern & shrub undergrowth hugging the buttressed trunk base (no bare lollipop sticks!)
   leafCluster(52,88,16,8,0,1,2,3);
   leafCluster(69,89,14,7,0,1,2,0);
  });
 }else if(kind===3){
  // 3) Lush Broadleaf Wild Banana & Ravine Fern Cluster (80x60)
  sp=makeIndexed(80,60,({put,line,oval})=>{
   oval(40,55,16,4,0);
   for(const sx of [34,40,46])line(sx,56,sx+(sx-40)*.34+bend*1.5,36,2,2);
   const leaves=[[-28,-17,15],[-19,-28,10],[29,-15,16],[20,-26,9],[-9,-30,6],[10,-29,7],[-31,-3,19],[30,-2,18]];
   for(const [rx,ry,dr] of leaves){
    const sRx=rx+bend*4.5,sRy=ry-bend*(rx>0?2.4:-2.0);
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
 }else if(kind===4){
  // 4) Tall Emergent Ella Hilltop Albizia / Eucalyptus — organic forked branches + soft rounded cloud-crowns (ZERO flat pancakes!) (116x152)
  sp=makeIndexed(116,152,({line,leafCluster})=>{
   const lean=(rnd()-.5)*16+bend*7.5;
   const trunkMidX=58+lean*.44,trunkTopX=58+lean;
   line(58,151,trunkMidX,82,27,4);line(trunkMidX,82,trunkTopX,34,27,3);
   line(57,151,trunkMidX-1,84,28,1);
   // Organic ascending Y-limbs at varied heights & angles (like the tall ridge trees in image.png!)
   const limbs=[
    [trunkMidX,92,trunkMidX-24+bend*3,64,16,11],
    [trunkMidX+lean*.12,80,trunkMidX+24+bend*3.5,58,17,11],
    [trunkMidX+lean*.34,58,trunkTopX-22+bend*5,38,18,12],
    [trunkMidX+lean*.42,52,trunkTopX+20+bend*5,42,16,11],
    [trunkTopX,36,trunkTopX-6+bend*6.5,20,19,13],
    [trunkTopX,36,trunkTopX+10+bend*6,26,15,10]
   ];
   for(const [x0,y0,bx,by,rx,ry] of limbs){
    line(x0,y0,bx,by+4,27,2);
   }
   for(const [, ,bx,by,rx,ry] of limbs){
    const sR=.84+.30*rnd();
    const ox=(rnd()-.5)*5,oy=(rnd()-.5)*4;
    leafCluster(bx+ox,by+oy,rx*sR,ry*sR,0,1,3,5);
    leafCluster(bx+ox-rx*.45,by+oy+3,rx*.65*sR,ry*.68*sR,0,2,4,5);
    leafCluster(bx+ox+rx*.42,by+oy+4,rx*.60*sR,ry*.65*sR,0,1,2,3);
   }
   // Lush hillside undergrowth shrubs anchoring the tall emergent trunk into the canopy
   leafCluster(50,142,18,10,0,1,2,3);
   leafCluster(68,144,16,9,0,1,2,0);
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

function stampProp(x,y,kind,k,seed,fog,d,lampAmt){
 const variant=seed&7;
 const isBldg=kind>=6;
 const breeze=min(1,.26+wind/42);
 const wave=sin(t*(1.45+wind*.035)+seed*.73+x*.018)*breeze;
 const wFrame=isBldg?0:R((wave*.5+.5)*(WIND_FRAMES-1));
 const sp=getPropSprite(kind,variant,wFrame);
 const r0=rand(seed+13);
 // Authentic real-world heights in metres (relative to 30 m Nine Arch Bridge & 3.7 m train!)
 const metersH=kind===1?15.0+r0*5.5:kind===2?10.5+r0*4.2:kind===3?3.8+r0*1.4:kind===4?18.5+r0*6.5:kind===5?9.5+r0*3.2
  :kind===6?9.4:kind===7?7.2:kind===8?5.8:4.8;
 const ph=min(220,max(3,R(metersH*k)));
 if(ph<3||y-ph>=H||y<-10)return;
 const pw=max(2,R(ph*sp.w/sp.h));
 // Sink buildings slightly by ~12% into the hill slope so timber stilts & retaining walls visibly bury into the earth!
 const sink=isBldg?R(ph*.12):R(ph*.04);
 const left=R(x-pw*.5),top=y-ph+sink;
 if(left>=W||left+pw<=0)return;
 const shadeBase=min(23,max(9,15+R((rand(seed+71)-.5)*3.5)));
 const src=sp.data,sw=sp.w,sh=sp.h;
 const y0=max(0,top),y1=min(H,top+ph);
 const x0=max(0,left),x1=min(W,left+pw);
 for(let py=y0;py<y1;py++){
  const v=(py-top)/ph;
  const sy=min(sh-1,F(v*sh))*sw;
  const rowOff=py*W;
  for(let px=x0;px<x1;px++){
   const sx=min(sw-1,F((px-left)*sw/pw));
   const m=src[sy+sx];
   if(!m)continue;
   const off=rowOff+px;
   if(d>=zbuf[off])continue;
   if(isBldg&&m===31){
    rgba[off]=lampAmt>.22?packRGB(252,212,114):paintTable[fog+16*32+14];
    zbuf[off]=d;
    if(lampAmt>.22&&((px+py)&1)===0)glows.push({x:px,y:py,r:0,kind:'winpx'});
   }else{
    rgba[off]=paintTable[fog+m*32+shadeBase];
    zbuf[off]=d;
   }
   if(py<crowns[px])crowns[px]=py;
  }
 }
 // Subtle curling hearth smoke on cottage (kind===8) & café (kind===6) — single delicate wisp!
 if((kind===6||kind===8)&&ph>=16){
  const chimX=x+R(pw*.12),chimY=top+R(ph*.15);
  for(let pf=0;pf<7;pf++){
   const f=mod(t*.20+pf/7+r0,1);
   const sy=chimY-R(f*ph*.45),sx=chimX+R((.26+wind*.022)*f*f*ph+sin(f*7+t)*ph*.05);
   if(sx>=0&&sx<W&&sy>=0&&sy<H&&d<=zbuf[sy*W+sx]+2){
    const off=sy*W+sx;
    rgba[off]=rgba[off]?mixInk(rgba[off],packRGB(232,230,222),.42*(1-f)):packRGB(224,228,226);
   }
  }
 }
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
  const fog=R(63*sat(air(d)))*1024;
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
   const gust=sin(wx*.24-waveSpd+d*.18);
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
 const pickerGroups=[[56,102],[64,98],[71,106],[88,96],[95,101],[128,88],[135,92]];
 for(let pi=0;pi<pickerGroups.length;pi++){
  const [wx,wd]=pickerGroups[pi];
  const k=focus/wd;
  if(k<3.5)continue;
  const elev=nearValleyH(wx,wd);
  const sx=R(half+(wx-along)*k);
  const sy=R(mid+(eye-elev)*k+focus*wd/R2);
  if(sx<2||sx>=W-2||sy<6||sy>=H-2)continue;
  const bob=sin(t*2.4+pi*1.7)>.5?1:0;
  const sari=SARI_COLS[pi&3];
  drawPixelZ(sx,sy-1,wd-.2,sari);
  drawPixelZ(sx,sy-2,wd-.2,sari);
  drawPixelZ(sx+1,sy-2,wd-.2,BASKET_COL);
  drawPixelZ(sx,sy-3+bob,wd-.2,PICKER_SKIN);
  drawPixelZ(sx,sy-4+bob,wd-.2,PICKER_HAIR);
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
function drawBlendZ(x,y,d,col,alpha){
 if(x<0||x>=W||y<0||y>=H||alpha<=.02)return;
 const off=y*W+x;
 if(d<=zbuf[off]+.8){
  rgba[off]=rgba[off]?mixInk(rgba[off],col,alpha):col;
 }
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
    const bVar=((brickX*31+course*17)&7)/7;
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
     const lit=curveSun*.82+bVar*.12-(rainWash>.22?.14:0);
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
   const sw=R(sin(swayBase+a*1.7)*(1+wind*.025));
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

function bogieRattle(wx,seed){
 const joint=mod(wx,11.5);
 const clack=joint<.75?sin(joint/.75*PI)*.06:0;
 const vib=sin(t*30+seed*2.3)*.016+sin(t*51+seed*4.1)*.010;
 return clack+vib;
}

function drawTrain(cam,s,air,fogR,fogG,fogB){
 if(cam.eye>2200)return;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0);
 const lampAmt=sat(night*1.25+warm*.72);

 // Keep the Class S12 power-car gliding prominently along the sunlit curving right span of the Nine Arch Bridge!
 const paceLead=18.0+5.0*sin(t*.24)+2.0*cos(t*.52);
 const locoFrontX=cam.along+paceLead;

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
  const xFront=cursor,xRear=cursor-car.len;
  cursor=xRear-car.gap;
  if(xFront<cam.along-halfSpan||xRear>cam.along+halfSpan)continue;

  // True 3D bogie coordinates anchored on trackD(x) so each car rotates & foreshortens genuinely along the bridge curve!
  const dF=trackD(xFront),dR=trackD(xRear);
  const dx=xFront-xRear,dd=dF-dR,len=hypot(dx,dd)||1;
  const tx=dx/len,td=dd/len;
  const nx=-td,nd=tx;
  const rFront=bogieRattle(xFront,ci*7+1);
  const rRear=bogieRattle(xRear,ci*7+2);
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
  const pilotYellow=hazeRGB(216,180,72,fm,fogR,fogG,fogB);
  const redTail=packRGB(218,62,52);

  const local=(u,lat,y)=>{
   const f=u/len;
   const rattle=rRear+(rFront-rRear)*f;
   return project3D(xRear+tx*u+nx*lat,dR+td*u+nd*lat,RAIL_Y+.22+y+rattle,cam);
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
     const ang=(t*CRUISE-wx)/.36;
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
  }

  if(car.kind==='s12'){
   // --- ICONIC SRI LANKAN CLASS S12 BLUE POWER-CAR (matching image.png!) ---
   // Lower cobalt skirt + mid cyan waist + azure upper hull + curved silver-grey tumblehome roof
   carBox(.2,len-2.1,.92,1.38,halfW,blueDeep,roofDark,blueDeep);
   carBox(.2,len-2.1,1.38,2.04,halfW,cyanBand,roofDark,blueDeep);
   carBox(.2,len-2.1,2.04,2.98,halfW,blueMid,roofDark,blueDeep);
   carBox(.2,len-2.1,2.98,3.34,halfW,blueHi,roofDark,blueDeep);

   // Sculpted tapered & raked Class S12 aerodynamic cab nose (curved front face + dark wraparound windshield!)
   carBox(len-2.1,len-.35,.92,1.52,halfW*.96,blueDeep,blueShd,blueDeep);
   // Angled yellow-and-black striped cowcatcher/pilot skirt under front buffer
   drawQuadZ(local(len-1.6,-halfW*.94,.52),local(len-.12,-halfW*.82,.48),local(len-.25,-halfW*.90,.94),local(len-1.6,-halfW*.94,.94),chassis);
   drawLineZ(local(len-1.2,-halfW*.93,.68),local(len-.22,-halfW*.84,.68),pilotYellow,1);
   // Swept front nose side & front cab face
   const nFL=local(len-2.1,-halfW,1.52),nFR=local(len-.15,-halfW*.88,1.62);
   const nTL=local(len-2.1,-halfW,3.34),nTR=local(len-.95,-halfW*.82,3.26);
   const nBT=local(len-.95,halfW*.82,3.26),nBF=local(len-.15,halfW*.88,1.62);
   drawQuadZ(nFL,nFR,nTR,nTL,blueMid);
   drawQuadZ(nFR,nBF,nBT,nTR,blueShd);
   // Pale cyan nose band curving around the front cab cheek
   drawQuadZ(local(len-2.1,-halfW-.02,1.42),local(len-.20,-halfW*.90,1.52),local(len-.38,-halfW*.88,1.98),local(len-2.1,-halfW-.02,2.02),cyanBand);
   // Rounded silver-grey curved cab roof & dome
   drawQuadZ(nTL,nTR,nBT,local(len-2.1,halfW,3.34),roofHi);
   drawQuadZ(local(.2,-halfW-.03,3.34),local(len-1.6,-halfW-.03,3.34),local(len-1.6,-halfW*.58,3.70),local(.2,-halfW*.58,3.70),roofHi);
   drawQuadZ(local(.2,-halfW*.58,3.70),local(len-1.6,-halfW*.58,3.70),local(len-1.6,halfW*.58,3.70),local(.2,halfW*.58,3.70),roofMid);
   // Distinctive dark wraparound split Class S12 windshield with diagonal sky reflection!
   drawQuadZ(
    local(len-.48,-halfW*.78,2.08),local(len-.48,halfW*.78,2.08),
    local(len-.92,halfW*.72,3.06),local(len-.92,-halfW*.72,3.06),
    cabGlass
   );
   drawLineZ(local(len-.66,-halfW*.52,2.24),local(len-.86,-halfW*.18,2.94),winGlint,1);
   drawLineZ(local(len-.68,0,2.10),local(len-.92,0,3.04),chassis,1); // Center split windshield mullion!
   // Rooftop diesel radiator blister & dedicated exhaust stack
   carBox(2.6,10.2,3.68,3.92,halfW*.50,roofMid,roofDark,chassis);
   carBox(5.2,6.2,3.88,4.16,halfW*.26,chassis,chassis,chassis);
   // Crisp livery stripes & engine-bay side details
   drawLineZ(local(.3,-halfW-.04,3.32),local(len-1.8,-halfW-.04,3.32),trimCream,1);
   drawLineZ(local(.3,-halfW-.04,2.04),local(len-2.1,-halfW-.04,2.04),trimCream,1);
   drawLineZ(local(.3,-halfW-.04,1.38),local(len-.3,-halfW-.04,1.38),blueDeep,1);
   // Side cab window + recessed engine cooling louvre grilles + rear guard doorway
   drawQuadZ(local(len-3.8,-halfW-.04,2.14),local(len-2.15,-halfW-.04,2.14),local(len-2.15,-halfW-.04,2.98),local(len-3.8,-halfW-.04,2.98),winGlass);
   drawLineZ(local(len-3.7,-halfW-.05,2.90),local(len-2.4,-halfW-.05,2.90),winGlint,1);
   for(const gx of [2.4,5.0,7.6,10.2]){
    drawQuadZ(local(gx,-halfW-.04,2.12),local(gx+1.85,-halfW-.04,2.12),local(gx+1.85,-halfW-.04,2.94),local(gx,-halfW-.04,2.94),winFrame);
    if(kCar>4){
     for(let lv=0;lv<3;lv++)drawLineZ(local(gx+.15,-halfW-.06,2.30+lv*.22),local(gx+1.7,-halfW-.06,2.30+lv*.22),blueMid,1);
    }
   }
   // Cab driver silhouette
   if(kCar>4.5){
    const dr=local(len-2.9,-halfW-.07,2.56);
    if(dr){drawPixelZ(R(dr[0]),R(dr[1]),dr[2]-.05,packRGB(184,126,82));drawPixelZ(R(dr[0]),R(dr[1]-1),dr[2]-.05,packRGB(26,20,18))}
   }
   // Twin round Class S12 front headlights
   for(const latL of [-halfW*.52,halfW*.26]){
    const lamp=local(len-.16,latL,1.76);
    if(lamp){
     drawPixelZ(R(lamp[0]),R(lamp[1]),lamp[2]-.1,packRGB(255,248,204));
     if(kCar>6)drawPixelZ(R(lamp[0])+1,R(lamp[1]),lamp[2]-.1,packRGB(255,242,180));
    }
   }
   const lampMain=local(len-.16,-halfW*.35,1.76),beamEnd=local(len+12,-halfW*.35,.65);
   if(lampAmt>.15&&lampMain&&beamEnd&&lampMain[0]>=0&&lampMain[0]<W&&lampMain[1]>=0&&lampMain[1]<H){
    glows.push({x:R(lampMain[0]),y:R(lampMain[1]),x2:R(beamEnd[0]),y2:R(beamEnd[1]),r:min(14,max(4,R(kCar*.7))),kind:'headlight'});
   }

   // --- PAINTERLY CEL-SHADED PIXEL-ART DIESEL EXHAUST PLUME ---
   // Calm overlapping shaded billows curling cleanly from the roof stack (zero harsh noisy dots!)
   const windDrag=1+wind*.016;
   const puffCount=48;
   const smokeSoot=hazeRGB(44,52,62,fm*.65,fogR,fogG,fogB);
   const smokeCore=hazeRGB(70,82,94,fm*.68,fogR,fogG,fogB);
   const smokeMid=hazeRGB(122,136,148,fm*.70,fogR,fogG,fogB);
   const smokeHi=hazeRGB(180,194,200,fm*.72,fogR,fogG,fogB);
   const smokePale=hazeRGB(224,232,232,fm*.74,fogR,fogG,fogB);
   const phaseOff=mod(t*.86,1/puffCount);
   for(let ep=puffCount-1;ep>=0;ep--){
    const age=sat(ep/puffCount+phaseOff);
    const idP=F(t*.86*puffCount)-ep;
    const j0=rand(idP*47+11)-.5,j1=rand(idP*83+29)-.5;
    const chug=sin(t*14-age*16)*.14*(1-age*.6);
    const trail=age*16.5*windDrag+age*age*13.0*windDrag;
    const rise=pow(age,.54)*(2.45+j0*.75)+sin(t*2.4-age*6.8)*age*.48+chug;
    const driftD=j1*age*1.0+sin(t*1.6-age*4.5)*age*.5;
    const ex=local(5.7-trail,driftD,4.16+rise);
    if(!ex||ex[0]<-20||ex[0]>W+20||ex[1]<-20||ex[1]>H+20)continue;
    const radX=max(1,R((.38+pow(age,.64)*1.38)*kCar*.52));
    const radY=max(1,R((.30+pow(age,.60)*1.02)*kCar*.44));
    const fadeP=sm(0,.02,age)*(1-sm(.62,1,age));
    if(fadeP<.05)continue;
    const cx=R(ex[0]),cy=R(ex[1]),pd=ex[2]-.06;
    for(let dy=-radY;dy<=radY;dy++){
     const ny=dy/max(1,radY+.35);
     for(let dx2=-radX;dx2<=radX;dx2++){
      const nx2=dx2/max(1,radX+.35);
      const dist=nx2*nx2+ny*ny;
      if(dist>1)continue;
      // Clean ordered Bayer-like breakup at tail instead of chaotic random noise!
      if(age>.58&&dist>.52&&(((cx+dx2+cy+dy)&1)===0))continue;
      const topLit=ny<-.18,botShd=ny>.30;
      const col=age<.18?(topLit?smokeCore:smokeSoot)
       :age<.42?(topLit?smokeHi:botShd?smokeCore:smokeMid)
       :(topLit?smokePale:botShd?smokeMid:smokeHi);
      const a=sat(fadeP*(age<.24?.92:age<.55?.80:.58));
      drawBlendZ(cx+dx2,cy+dy,pd,col,a);
     }
    }
   }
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
    if(kCar>4.5)drawLineZ(local(wu+.12,-halfW-.06,2.84),local(wu+wWidth*.65,-halfW-.06,2.84),winGlint,1);

    const seed=ci*97+wi*29+11;
    if(kCar>3.0&&rand(seed)>.22){
     const sh=SHIRTS[F(rand(seed+2)*SHIRTS.length)];
     const sk=SKINS[F(rand(seed+4)*SKINS.length)];
     const shirtCol=hazeRGB(sh[0],sh[1],sh[2],fm*.65,fogR,fogG,fogB);
     const skinCol=hazeRGB(sk[0],sk[1],sk[2],fm*.65,fogR,fogG,fogB);
     const hairCol=hazeRGB(24,18,16,fm*.65,fogR,fogG,fogB);
     const leanWin=rand(seed+7)>.65?.18:0;
     const pxOff=wu+wWidth*(.30+rand(seed+9)*.36);
     const bob=sin(t*4.6+seed)*.03;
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
     if(wp&&wp[0]>=0&&wp[0]<W&&wp[1]>=0&&wp[1]<H)glows.push({x:R(wp[0]),y:R(wp[1]),r:max(1,min(2,R(kCar*.14))),kind:'coach'});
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
function drawTerrain(cam,s,wetDark){
 if(!rows)rows=makeRows();
 if(!frameImg||frameImg.width!==W||frameImg.height!==H){
  frameImg=g.createImageData(W,H);
  rgba=new Uint32Array(frameImg.data.buffer);
  occ=new Int32Array(W);zbuf=new Float32Array(W*H);crowns=new Int32Array(W);
 }
 rgba.fill(0);zbuf.fill(Infinity);crowns.fill(H);occ.fill(H);glows.length=0;

 const {focus,mid,eye,along,horizon}=cam;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const high=sm(4200,16000,z);
 const lampAmt=sat(night*1.25+warm*.65);

 // Serene painterly aerial perspective mist (warm turquoise-azure low, deeper atmospheric blue high up)
 const fogR=(night>.45?16:warm>.25?216*(1-cover*.22):154-cover*24)*(1-high*.32)+(night>.45?10:122)*high*.32;
 const fogG=(night>.45?32:warm>.25?156*(1-cover*.16):196-cover*22)*(1-high*.32)+(night>.45?24:172)*high*.32;
 const fogB=(night>.45?56:warm>.25?122*(1-cover*.10):210-cover*14)*(1-high*.32)+(night>.45?50:208)*high*.32;
 rebuildLUT(fogR,fogG,fogB,wetDark);

 const air=WindWorld.atmosphere(eye,s);
 const half=W*.5,maxD=WindWorld.horizon(eye+4200);
 let band=0,bottom=H;

 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d;
  if(d>maxD)break;
  while(band<silhouettes.length&&d>=silhouettes[band].range)saveEdge(band++);
  const k=focus/d,base=mid+eye*k+focus*d/R2;
  const ceilMax=d<280?95:d<2600?520:d<26000?2200:2400;
  if(j%12===0){bottom=0;for(let x=0;x<W;x++)bottom=max(bottom,occ[x])}
  if(base-k*ceilMax>bottom+2)continue;

  const step=1/(k*r.dx),start=along/r.dx-half*step;
  const pad=d<2400?3+C(12/r.dx):3;
  cacheStrip(r,F(start)-pad,C(start+step*W)+pad);
  if(base-k*(r.high+30)>bottom+2)continue;

  const lat=d/(R2*focus),fade=air(d);
  // Progressive atmospheric color perspective across the layered Ella hills (clean depth separation!)
  const mist=(.14*sm(240,2800,d)+.18*sm(3800,18000,d))*(1-sm(1800,9500,z));
  const fog=R(63*sat(fade+mist*(1-fade)))*1024;
  const rh=r.h,cols=r.col,shades=r.shade,props=r.prop,surfs=r.surf;

  if(d<2400&&r.high>1){
   const margin=1+C(10/r.dx),ci0=F(start)-margin,ci1=C(start+step*W)+margin;
   for(let ci=ci0;ci<=ci1;ci++){
    const cp=ci&MASK,det=props[cp];
    if(!det)continue;
    const px=R((ci-start)/step);
    if(px<-72||px>=W+72)continue;
    const cx=min(W-1,max(0,px));
    const py=R(base+lat*(px-half)*(px-half)-rh[cp]*k);
    if(py<=occ[cx]+52*k){
     stampProp(px,py,det,k,ci*53+31*j,fog,d,lampAmt);
    }
   }
  }

  const rowCeil=base-k*r.high;

  for(let x=0;x<W;x++){
   const end=occ[x];if(!end||rowCeil>end+.5)continue;
   const q=start+x*step,i=F(q),v=q-i,p=i&MASK,idx=R(q)&MASK;
   const elev=rh[p]+(rh[(i+1)&MASK]-rh[p])*v;
   const top=max(0,R(base+lat*(x-half)*(x-half)-elev*k));
   if(top>=end)continue;

   // Smooth 3D directional lighting from horizontal slope (left-lit morning sun)
   const slope=(rh[(idx+1)&MASK]-rh[(idx-1)&MASK])/(2*r.dx);
   const sun=R(4.2*slope/(.28+abs(slope)));
   const tone=cols[idx];
   const surfKind=surfs[idx];
   const isWater=(tone>=21&&tone<=24)||tone===26;
   const level=min(31,max(0,15+shades[idx]+(isWater?0:sun)));

   if(surfKind>0&&d<1100&&end-top>=2&&tone<=6){
    // --- DELIBERATE 64x64 PIXEL-CLUSTER SURFACE SHADING (Replaces Comanche Voxel Columns & Stripes!) ---
    const pat=surfKind===1?PAT_TEA:surfKind===2?PAT_CANOPY:PAT_GORGE;
    const tOff=pat.toneOff,sOff=pat.shadeOff;
    const wx=q*r.dx,invK=1/k,centre=base+lat*(x-half)*(x-half);
    const tileScale=surfKind===1?(d<160?2.1:1.3):(d<180?1.7:.95);
    // Gentle organic world-space contour flow so tea-bush rows curve naturally around hills without tiled stripes
    const contourWarp=surfKind===1?3.4*sin(wx*.055+d*.028):2.2*sin(wx*.045);
    const tx=mod(F(wx*tileScale),PAT_S);
    const isCrest=end-top>=3&&d<360;

    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(rgba[off])continue;
     const wy=(centre-y)*invK;
     const ty=mod(F(wy*tileScale*(surfKind===1?1.85:1.55)+d*.34+contourWarp),PAT_S);
     const pi=ty*PAT_S+tx;
     const gorgeDepthSh=wy<RAIL_Y-4?min(2,F((RAIL_Y-4-wy)*.10)):0;
     const crestRim=isCrest&&y===top&&sun>=-1?1:0;
     const rTone=max(0,min(6,tone-gorgeDepthSh+tOff[pi]+crestRim));
     const rLev=min(31,max(0,level+sOff[pi]+crestRim*2-gorgeDepthSh*2));
     rgba[off]=paintTable[fog+rTone*32+rLev];zbuf[off]=d;
    }
   }else{
    // Silky-smooth painterly atmospheric ridges, rivers, golden paddy tapestry & Sri Lanka island (zero contour scan-lines!)
    const col=paintTable[fog+tone*32+level];
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(!rgba[off]){rgba[off]=col;zbuf[off]=d}
    }
   }
   occ[x]=top;
  }
 }
 while(band<silhouettes.length)saveEdge(band++);

 // Overlap 1 px upward so no dashed gap appears against WindClouds's curved planetary limb at 18k-32k m
 const hCol=packRGB(fogR*(1-high*.25)+26*high*.25,fogG*(1-high*.25)+88*high*.25,fogB*(1-high*.25)+132*high*.25);
 for(let x=0;x<W;x++){
  const hy=max(0,min(H,F(mid+(horizon-mid)*sqrt(1+((x-half)/focus)**2))-1));
  for(let y=hy;y<occ[x];y++){
   const off=y*W+x;if(!rgba[off])rgba[off]=hCol;
  }
 }

 // Shared 3D z-buffered foreground life, curved Nine Arch Bridge, tracks, Class S12 blue train & soaring birds
 drawForegroundLife(cam,air);
 drawNineArchBridge(cam,air,fogR,fogG,fogB);
 drawTrack(cam,air,fogR,fogG,fogB);
 drawTrain(cam,s,air,fogR,fogG,fogB);
 drawBirds(cam,s);

 g.putImageData(frameImg,0,0);
}

// Crisp pixel-art dusk/night glows
function drawGlows(s){
 if(!glows.length)return;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0);
 const a=sat(night*1.15+warm*.65);
 if(a<.12)return;
 g.save();
 for(const gl of glows){
  if(gl.kind==='headlight'){
   const dx=max(14,gl.x2-gl.x),dy=gl.y2-gl.y;
   const steps=min(64,max(16,R(dx*.65)));
   for(let i=0;i<steps;i++){
    const u=i/steps,px=R(gl.x+dx*u),py=R(gl.y+dy*u);
    const halfH=max(1,R(1+u*gl.r*.85));
    g.globalAlpha=.26*a*(1-u*.86);
    g.fillStyle=u<.35?'#fff8c4':'#ffdf8a';
    g.fillRect(px,py-halfH,2,halfH*2+1);
   }
   g.globalAlpha=.92*a;g.fillStyle='#ffffec';
   g.fillRect(gl.x-1,gl.y-1,2,2);
  }else if(gl.kind==='winpx'){
   g.globalAlpha=.88*a;g.fillStyle='#ffe496';
   g.fillRect(gl.x,gl.y,1,1);
  }else{
   g.globalAlpha=.20*a;g.fillStyle='#ffcf6b';
   g.fillRect(gl.x-gl.r,gl.y-gl.r,gl.r*2+1,gl.r*2+1);
   g.globalAlpha=.72*a;g.fillStyle='#fff2b8';
   g.fillRect(gl.x,gl.y,1,1);
  }
 }
 g.restore();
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
 drawGlows(s);

 out.save();out.imageSmoothingEnabled=false;
 out.drawImage(buf,0,0,w,h);
 out.restore();
 return typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,z,s,'srilanka',time,wind,viewer);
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
 clock=0;running=playing=false;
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
 revision:REVISION,sky,scene,plane,cameraOffset,present,showFlight,
 close,midAt,cameraEye,framing,cloudBand,
 cloudEdge:b=>({line:silhouettes[b].edge,range:silhouettes[b].range,height:H}),
 clipClouds,reset,update,
 get time(){return clock},
 trackD,bridgeBounds:()=>[BRIDGE_X0,BRIDGE_X1]
};
})();
