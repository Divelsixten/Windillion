/* Windillion 0.4.37 · Evergreen valley
   Coordinates in metres. x follows the glider, d is depth and y is up. */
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
const REVISION='0.4.37';
const BAND_SIZE=2048,MASK=BAND_SIZE-1;
const CLIFF_DISSOLVE_MAX=3600;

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

// The event fixes one coordinate for the whole flight. Only the observer moves.
const speed=20, railLevel=23, bridgeA=185, bridgeB=417, portal=1560;
const route=u=>602+94*sin((u-410)*.0031)+.31*u+max(0,u-355)**2*.00073;
const lip=d=>min(d,103)*.97-22-max(0,d-103)*.84+
  6*sin(d*.083)+3*tNoise(20,d,8)+min(98,max(0,d-92)*.48)*fbm(33,d,102);
const river=x=>21+6*sin(x*.017)+4*sin(x*.032);
const halfRiver=x=>63+5*sin(.035*x+1)+3*sin(.091*x);
let preview=null,previousZ=null,reduced=false;
function reveal(age){return sm(.28,4.65,age)}
function close(z){
 const age=preview?preview.age:transitionT;
 return 1-reveal(age)*(.94+.06*sm(70,870,z));
}
function cameraEye(alt,time,viewer=false){
 const age=viewer&&preview?preview.age:transitionT;
 const climb=max(0,alt);
 // Retain the 200 m plateau datum for modest lifts. At altitude the visual
 // datum converges to the score scale without pulling the aircraft back down.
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

// These rows include the near bank uncovered by the camera pullback.
// Spacing and the ring capacity cover the entire widest supported frame.
function makeRows(){
 const list=[];
 for(let d=-550;d<740000;){
  const dx=max(.67,(d+705)/800);
  list.push({d,dx,rim:lip(d),first:1,last:0,high:-1e9,
   h:new Float32Array(BAND_SIZE),col:new Uint8Array(BAND_SIZE),
   shade:new Int8Array(BAND_SIZE),detail:new Uint8Array(BAND_SIZE)});
  d+=d<0?max(1.3,-d*.032):(d+18)*(d<70?.048:d<180?.021:d<3000?.014:d<35000?.016:.021);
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
   // Reuse upstream samples. Only the rim and downstream cells change.
   r.last=min(r.last,F((key+r.rim-7)/r.dx));
   if(r.last>=r.first)continue;
  }
  r.first=1;r.last=0;r.high=-1e9;
 }
}

// A drowned glacial valley with tributaries, dark conifer stands and
// distant snowfields. Features get larger beyond the first mountain range.
function samplePoint(r,i,anchor){
 const p=i&MASK,d=r.d,x=i*r.dx,id=i*31+R(d*7)*97+13;
 const grain=rand(id),active=anchor!==null&&d<=CLIFF_DISSOLVE_MAX,u=active?x-anchor:x;
 const brink=active?r.rim-u:1e6;
 let h=0,tone=2,bias=0,prop=0;
 if(d<850 && brink>0 && d>-118){
  const bank=abs(d-river(x))-halfRiver(x)-2.6*tNoise(x,d,13);
  const shelf=1-sm(290,850,d);
  const raw=fbm(x+163,d,115),patch=fbm(x+83,d-231,55);
  h=200*shelf;
  if(bank<0){
   const flow=fbm(x*.22,d,11)+.45*tNoise(x*.15,d,3);
   tone=bank>-9?12:flow>.22?11:10;
   bias=R(8*flow+3*grain);
  }else{
   const trees=bank>12&&brink>5&&d>-25;
   h+=(1.9+max(0,raw+.34)*16+patch*5+sm(120,600,d)*(75+100*raw))*sm(0,36,bank)+min(2.1,bank*.35);
   if(d<0)h=200+min(3,bank*.11)+.47*patch;
   tone=bank<3?(grain<.5?14:15):bank<9?6:patch>.22?7:raw>.12?3:1;
   bias=R(patch*6+grain*4-2);
   if(bank<5&&grain>.887&&d>0)prop=4;
   else if(trees&&grain<min(.16,(patch>.17?.002:.021)*r.dx*max(1,(d+18)*.016)))prop=1+F(rand(id+2)*3);
   if(trees&&bank<17&&grain>.996)prop=8;
   if(bank>=7&&bank<12&&d>20){
    const dx=mod(x-26,389);
    if(dx<r.dx&&mod(d,5)<1.85)prop=5;
    else if(grain>.998)prop=7;
   }
  }
  if(brink<6&&bank>0&&grain<.28&&d>0)prop=4;
  // Identify the actual rim, including the channel. No projected overlay.
  if(d<470)prop|=128;
 }else{
  const region=sm(6000,68000,d),scale=1650+region*13700;
  const broad=fbm(x+137,d,scale*3),n=fbm(x+94,d-611,scale);
  const warp=scale*.78*broad;
  const fold=1-abs(tNoise(x+warp,d+scale*.62*n,scale*.94));
  const relief=sm(1320,10100,d);
  const alpine=sm(9400,25300,d);
  const spine=sm(.24,1.1,fold)*sm(-.24,.6,n+.75*broad);
  const fine=fbm(x,d,scale*.26),grove=tNoise(x+36,d,65+.017*max(0,d));
  const ragged=(grain-.5)*min(1,6500/max(1,d));
  const hill=max(0,45+133*n+62*fine+14*grove+sm(500,1600,d)*54);
  const range=max(0,270+720*broad+1730*spine+fine*360+grove*75);
  h=hill+relief*(255+345*n+110*fine)+alpine*range;
  // Flood an irregular network of connected valleys with broad lakes.
  const basin=abs(tNoise(x+warp,d-322,scale*2.12)+.18*n+.046*fine);
  const creek=abs(tNoise(x-300,d+warp,scale*.87)+.10*fine);
  const channel=min(basin-.055-.125*sm(.02,.42,broad),creek-.013+sm(.16,.64,basin)*.21);
  h*=sm(-.001,.25,channel);
  if(active){
   const line=route(u),delta=d-line;
   const stream=abs(u-301-68*sin(delta*.003))-(75+25*sin(.021*d)+grove*17);
   const shore=max(delta+43+13*grove+9*fine, -d-148+70*grove,
       u-1270-200*fine,-u-230+grove*55);
   const water=min(shore,stream+max(0,d-1520)*.32);
   const valley=1-sm(1700,CLIFF_DISSOLVE_MAX,d);
   const smooth=sm(0,235,water);
   let local=max(31+18*grove,h)*smooth;
   if(u<portal&&u>-560){
    const gap=sm(0,40,max(bridgeA-u,u-bridgeB));
    const bed=sm(-47,-9,delta)*(railLevel-2.5)*gap;
    local+=(bed-local)*(1-sm(18,82,delta))*sm(-76,-46,delta);
   }
   // Rocky railway cutting and the hillside above the tunnel.
   local+=sm(portal-2,portal+118,u)*(1-sm(1540,1990,u))*115*(1-sm(0,300,abs(delta)));
   h+=valley*(local-h);
   if(valley>.97&&delta<38&&delta>-112&&u<portal&&u>-560)prop=9;
   if(water<0&&valley>.99&&prop!==9)h=0;
  }
  if(h<.36){
   h=0;tone=n+grove*.12>.24?11:10;bias=R(3*fine+grain*2);
  }else{
   const sun=n+grove*.28+fine*.44;
   const clearing=grove>.56&&fine>-.03;
   tone=h<4?14:clearing?(grove>.56?8:7):sun>.23?3:sun<-.18?5:2;
   bias=R(6*fine+3*n+8*ragged+2*grove);
   if(d>4100&&h>4)tone=sun>.12?3:sun>-.2?2:5;
   if(h>1400+200*grove+370*fine)tone=n>.1?18:17;
   if(h>2030+200*fine+130*grove-45*region)tone=25;
   if(prop===9){prop=0;tone=h<4?14:h<14?15:6}
   else if(d<4200&&h>5&&grain<(clearing?.014:min(.19,.038+max(0,d)*.000047))){
    prop=1+F(rand(id+9)*3);
    if(grain<.00033&&d<1050)prop=6;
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

// Build small asymmetric boughs once. Pixel clusters at three contrast levels
// survive the downsampling of a tree to a few pixels at the far shore.
const firs=Array.from({length:48},(_,id)=>{
 const art=new Uint8Array(64*128);
 let seed=157*id+3;
 const dice=()=>rand(seed++);
 const put=(x,y,c)=>{if(x>=0&&x<64&&y>=0&&y<128)art[R(y)*64+R(x)]=c};
 const lean=(dice()-.5)*9, skirt=96+dice()*26;
 const trunk=y=>31+lean*(1-y/128);
 for(let j=0;j<128;j++){
  const m=R(trunk(j));put(m,j,1);
  if(j>60){put(m-1,j,2);put(m+1,j,1)}
 }
 for(let root=skirt;root>1;root-=2+dice()*5){
  const width=2+22*(root/skirt)**.84;
  for(const side of [-1,1]){
   const n=width*(.48+.52*dice()),droop=1+dice()*9;
   const color=side<0?(dice()<.56?5:4):(dice()<.28?4:3);
   for(let k=0;k<=n;k++){
    const f=k/n,x=trunk(root)+side*k,y=root+f*(droop+4*sin(f*3))+2*dice()-4;
    const len=(1-f)*8+dice()*4;
    for(let l=-2;l<len;l++)put(x,y+l,l<1?color:l<len*.49?max(3,color-1):2);
    if(dice()<.27)put(x,y-3,side<0?6:4);
   }
  }
 }
 return art;
});
const needle=[
 [[31,37,34],[12,40,40],[18,60,57],[36,86,72],[58,117,87],[123,157,97]],
 [[54,40,32],[17,40,32],[28,65,44],[48,96,55],[83,130,66],[163,174,83]],
 [[29,33,33],[14,41,45],[24,60,65],[44,85,86],[72,123,113],[135,169,136]]
];
let zbuf,crowns;
function stampProp(x,y,kind,k,seed,time,night,snowAmt,d){
 if(x<-22||x>=W+22||y<-6||y>=H+200)return;
 const r0=rand(seed),r1=rand(seed+37),r2=rand(seed+89);
 if(kind>=1&&kind<=3){
  const h=min(184,max(2,R((kind===2?15:kind===3?24:21)*k*(.58+.77*r0))));
  if(y-h>=H)return;
  const w=max(1,R(h*(.154+.11*r2)));
  const art=firs[F(48*r1)],pal=needle[kind-1],haze=min(.65,.32*sm(92,950,d)+.36*sm(900,4400,d));
  const sway=sin(time*.98+seed)*min(1.6,h*.004*(1+wind*.04));
  const light=.82+.29*rand(seed+719);
  const colours=[0];
  for(let j=0;j<6;j++){
   const c=pal[j],ice=j>=4?snowAmt*.84:0,sun=(1-haze)*(1-ice)*light;
   colours.push(packRGB(c[0]*sun+128*haze+221*ice,c[1]*sun+174*haze+233*ice,c[2]*sun+191*haze+240*ice));
  }
  for(let row=max(0,h-y);row<h;row++){
   const yy=y-h+row;if(yy>=H)break;
   const centre=x+R(sway*(1-row/h)**2),edge=C(w*(.16+.89*row/h));
   const base=F(128*row/h)*64;
   for(let dx=-edge;dx<=edge;dx++){
    const xx=centre+dx;if(xx<0||xx>=W)continue;
    const at=yy*W+xx;if(rgba[at])continue;
    let b=art[base+max(0,min(63,31+R(dx*29/w)))];
    if(!b&&dx===0)b=row>h*.86?1:3;
    if(b){rgba[at]=colours[b];zbuf[at]=d;if(yy<crowns[xx])crowns[xx]=yy}
   }
  }
  return;
 }
 if(kind===4){
  // Weathered granite boulders with damp moss cushions and crevices
  const rw=min(12,max(3,R(3.4*k*(.7+.5*r0)))),rh=min(7,max(2,R(2.0*k*(.7+.4*r1))));
  const cTop=packRGB(138,134,124),cMid=packRGB(84,88,92),cDark=packRGB(48,52,56),cMoss=packRGB(58,88,50),cCrew=packRGB(32,36,40);
  for(let j=0;j<rh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   const step=R(rw*(1-(j/(rh+.6))*0.52-(rand(seed+j*7)>.62?.16:0)));
   for(let dx=-step;dx<=step;dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    if(j===0&&abs(dx)<step*.3)rgba[off]=cCrew; // crevice
    else if(j>=rh-2&&dx<-step*.15)rgba[off]=cMoss;
    else rgba[off]=j===rh-1?cTop:dx>step*.3?cDark:cMid;
   }
  }
  return;
 }
 if(kind===5){
  // Forest ranger cabin / lookout
  const bw=min(16,max(5,R(8.2*k))),bh=min(9,max(3,R(4.2*k))),rh=min(7,max(2,R(3.2*k)));
  const cWall=packRGB(114,78,52),cShade=packRGB(68,48,36),cRoof=packRGB(84,42,36),cRoofLit=packRGB(124,62,48);
  for(let j=1;j<=bh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-F(bw/2);dx<=F(bw/2);dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    rgba[off]=dx>bw*.16?cShade:cWall;
   }
  }
  for(let j=0;j<=rh;j++){
   const yy=y-bh-j;if(yy<0||yy>=H)continue;
   const tw=R((bw*.65)*(1-j/(rh+.6)));
   for(let dx=-tw;dx<=tw;dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    rgba[off]=dx<0?cRoofLit:cRoof;
   }
  }
  const wx=x-F(bw*.16),wy=y-max(1,R(bh*.55));
  if(wx>=0&&wx<W&&wy>=0&&wy<H&&zbuf[wy*W+wx]>=d){
   rgba[wy*W+wx]=packRGB(255,212,116);
   if(night>.25)glows.push({x:wx,y:wy,r:min(5,max(2,R(1.8*k))),kind:'cabin'});
  }
  if(bh>=3&&d<450){
   const sx=x+F(bw*.28)+R(sin(time*1.3+seed)*2),sy=y-bh-rh-3-R(mod(time*5+seed,9));
   if(sx>=0&&sx<W&&sy>=0&&sy<H)glows.push({x:sx,y:sy,r:2,kind:'smoke'});
  }
  return;
 }
 if(kind===6){
  // Mountain fire lookout tower on tall timber pylons
  const th=min(24,max(5,R(13*k))),cabW=min(9,max(3,R(4.6*k))),cabH=min(7,max(2,R(3.5*k)));
  const cLeg=packRGB(72,52,38),cCab=packRGB(138,114,82),cRoof=packRGB(68,48,42);
  for(let j=1;j<=th;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   const spread=max(1,R(cabW*.72*(1-j/th*.32)));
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
  // Elk / wildlife silhouette in forest glade
  const eh=min(7,max(2,R(2.8*k))),ew=min(10,max(3,R(4.4*k)));
  const cBody=packRGB(78,54,38),cDark=packRGB(44,30,20);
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
  // Ancient broken dead snag (standing dead tree with broken jagged top)
  const sh=min(28,max(5,R(15*k)));
  const cSnag=packRGB(88,80,68),cShade=packRGB(48,42,36);
  for(let j=0;j<sh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-1;dx<=1;dx++){
    const xx=x+dx;if(xx>=0&&xx<W&&!rgba[yy*W+xx])rgba[yy*W+xx]=dx>0?cShade:cSnag;
   }
  }
 }
}


// Colour the exposed surface in world metres. The same depth test covers
// the upper river, the falling sheet, wet rock and the lake below it.
const rockCache=new Uint16Array(1536*264);
function wallInk(u,d,y,t,top,fog){
 // Static strata can reuse a one-metre swatch. Keep the entire chute live.
 const at=F(u+768)+1536*F(y);
 const cacheable=d<-114&&y<top-6&&y>=0&&y<264&&abs(u)<767;
 if(cacheable&&rockCache[at])return paintTable[fog+rockCache[at]];
 if(cacheable){u=F(u);y=F(y)}
 const q=u+.25*d;
 const n=tNoise(q,y,11),slab=fbm(q+120,y,34)+.26*tNoise(q,y,3.1);
 const groove=q+5*slab+1.9*n+.045*y;
 const band=mod(y+.17*q+13*slab+3*n,26);
 const curtain=abs(d-21+4*sin(.12*d)+2*n)+max(0,195-y)*.015;
 const breakage=tNoise(groove,1,5.5)+.48*tNoise(groove,6,12);
 const chute=curtain<62+8*breakage+(.16*(200-y)) && (abs(d-4-4*n)>max(0,6-(200-y)*.052)||breakage>.34);
 if(chute&&top<202){
  const drop=200-y;
  const flow=tNoise(q*2.8,y*.42+33*t+drop*.12,5)+tNoise(q*.92,y*.6+25*t,9);
  const f=flow*.42+breakage*.36+.57*sm(85,183,drop);
  return paintTable[fog+(drop<2||f>.55?24:f>.09?23:22)*32+R(12+min(8,max(-8,f*8)))];
 }
 const split=tNoise(groove,y*.23,10.5);
 const shear=tNoise(q*.48,y,5)+.32*tNoise(q,y,2);
 const wet=curtain<69&&top<206;
 const ledge=band<3&&n>-.36;
 const moss=(ledge||y>top-5||shear>.52)&&slab+.25*n>-.032&&!wet;
 const stone=moss?(ledge?21:20):wet?16:slab>.23?19:slab>-.1?18:17;
 const level=R(11+slab*7+n*4+shear*2+split*5+(ledge?5:band<5?-4:0)-(abs(split)<.064?7:0));
 const ink=stone*32+min(31,max(0,level));
 if(cacheable)rockCache[at]=ink;
 return paintTable[fog+ink];
}
function atmosphere(cam,s,t){
 const {focus,mid,eye,offset,along,baseCliffX:anchor}=cam;
 const wet=s.cover||0;
 g.save();
 if(cam.near>.01){
  const scale=focus/(offset+4);
  const y=R(mid+scale*(eye-200));
  const x=R(W*(attitude?.x??.48)),length=R(5.8*scale);
  g.fillStyle='#052d41';g.globalAlpha=.32*cam.near*(1-wet*.8);
  for(let j=-9;j<=9;j++){
   const wing=abs(j)<2?1:abs(j)>7?.15:.29;
   const width=R(wing*length);
   g.fillRect(x-width+R(3*sin(t*5+j)),y+j,width*2,1);
  }
 }
 if(anchor!==null&&eye<530){
  const D=offset+18,scale=focus/D;
  const px=W*.5+(anchor-along-10)*scale,py=mid+eye*scale;
  if(py<H+55&&px>-130){
   for(let i=0;i<160;i++){
    const age=mod(rand(i)*3+t,3)/3;
    const x=R(px+(rand(751+i)-.5)*175*scale+22*age);
    const y=R(py-(6+age*(9+rand(i+400)*34))*scale-(x-px)*.16);
    const r=R((7+14*age)*scale);
    g.fillStyle='#daf6f7';g.globalAlpha=.37*(1-age);
    for(let j=-r;j<=r;j+=2){
     const a=R(sqrt(r*r-j*j)*1.48);
     g.fillRect(x-a,y+j,a*2,2);
    }
   }
   g.fillStyle='#acedef';
   for(let i=0;i<64;i++){
    const age=mod(t*.545+rand(i+400),1),rx=(rand(i+51)-.5)*(157+45*age);
    const x=R(px+rx*scale),y=R(py+scale*(13*age-rx*.22+rand(221+i)*6));
    if(y<0||y>=H||x<0||x>=W||zbuf[y*W+x]<-90)continue;
    g.globalAlpha=(1-age)*.55;
    g.fillRect(x,y,max(1,R(scale*(3+age*11))),1);
   }
   const alpha=.115*(1-wet)*(1-(s.night||0));
   for(const [i,col] of ['#ff815f','#ffe58a','#a5ffc0','#8fbcff'].entries()){
    g.fillStyle=col;g.globalAlpha=alpha;
    for(let j=0;j<110;j++){
     const rad=(62-2*i)*scale;
     g.fillRect(R(px+scale*44+rad*cos(j*.024)),R(py-rad*sin(j*.024)),2,2);
    }
   }
  }
 }
 g.restore();
}
// Lake railway. Parameterise by distance so the couplings stay together and
// the diesel locomotives keep 72 km/h through the bends. The cars use the
// chord between their bogies. World dimensions are exaggerated for pixel art.
const first=-1900,arc=new Float64Array(portal-first+2);
for(let i=1;i<arc.length;i++)arc[i]=arc[i-1]+Math.hypot(1,route(first+i)-route(first+i-1));
function track(s){
 let lo=0,hi=arc.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(arc[mid]>s)hi=mid;else lo=mid}
 return first+lo+(s-arc[lo])/(arc[hi]-arc[lo]);
}
const wagons=Array.from({length:57},(_,i)=>{
 const kind=i<3?0:[1,1,3,2,4,2,1,3,4,1][F(i/4)%10];
 const length=[39,34,30,32,27][kind];
 return {kind,length,colour:F(rand(630+i)*6)};
});
function railway(cam,t,s){
 const {focus,mid,eye,offset,along,baseCliffX:origin,age}=cam;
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
 const steel=packRGB(43,49,54),rim=packRGB(147,143,125),coal=packRGB(22,31,38);
 const dark=packRGB(74,55,48),rust=packRGB(139,67,40),lit=packRGB(243,191,96);
 const white=packRGB(244,239,202),red=packRGB(200,57,32),orange=packRGB(246,116,27);
 // A cut into the foot of the forest, ballast, wooden sleepers and twin rails.
 for(let u=-472;u<portal;u+=8){
  const a=point(u,railLevel),b=point(u+8,railLevel);
  if(a[0]<-15||a[0]>W+15||a[1]>H+35)continue;
  const span=u>=bridgeA-6&&u<bridgeB;
  face(point(u,railLevel,-9),point(u+8,railLevel,-9),point(u+8,railLevel,9),point(u,railLevel,9),rim);
  face(point(u,railLevel,-9),point(u+8,railLevel,-9),point(u+8,railLevel-6,-9),point(u,railLevel-6,-9),span?steel:dark);
  for(let side of [-4,4])line(point(u,railLevel+1,side),point(u+8,railLevel+1,side),steel);
  line(point(u,railLevel+1.2,-6),point(u,railLevel+1.2,6),dark);
 }
 // Through truss and masonry piers over the open channel.
 for(let side of [10,-10])for(let j=0;j<12;j++){
  const a=bridgeA+j*(bridgeB-bridgeA)/12,b=a+(bridgeB-bridgeA)/12;
  const p=(u,y)=>point(u,y,side);
  if(j%3===0){
   face(p(a-5,0),p(a+5,0),p(a+3,18),p(a-3,18),steel);
   line(p(a-4,0),p(a-3,18),rim);
  }
  line(p(a,18),p(b,18),steel);
  line(p(a,24),p(a,38),dark);
  line(p(a,j%2?24:38),p(b,j%2?38:24),rust);
  line(p(a,38),p(b,38),steel);
  line(p(a,39),p(b,39),rim);
 }
 const gate=(l,h)=>point(portal-5,h,l);
 for(let j=-15;j<=15;j++){
  const roof=railLevel+12+sqrt(225-j*j);
  line(gate(j,railLevel),gate(j,roof),abs(j)>11?rim:coal);
  line(gate(j,roof-2),gate(j,roof+2),rim);
 }
 const body=[packRGB(186,63,39),packRGB(40,88,119),packRGB(227,152,53),packRGB(192,198,178),packRGB(36,122,121),packRGB(138,53,38)];
 let nose=arc[520-first]+age*speed;
 if(nose>arc[portal-first]+2040)return;
 for(let i=0;i<wagons.length;i++){
  const {kind,length,colour}=wagons[i];
  const a=track(nose-length+1),b=track(nose-.8);
  nose-=length;
  if(a>portal||b<-470)continue;
  const da=route(a),db=route(b),dx=b-a,dd=db-da;
  const len=Math.hypot(dx,dd);
  const local=(alongCar,lateral,y)=>{
   const u=min(portal-7,a+(alongCar*dx-lateral*dd)/len);
   return world(u,da+(alongCar*dd+lateral*dx)/len,railLevel+y);
  };
  const p=local(len*.5,0,6);
  if(p[0]<-25||p[0]>W+25||p[1]>H+14||p[1]<-14)continue;
  function box(start,end,bottom,top,w,paint,roof){
   const l=local(start,-w,bottom),r=local(end,-w,bottom),tl=local(start,-w,top),tr=local(end,-w,top);
   const farL=local(start,w,top),farR=local(end,w,top);
   face(l,r,tr,tl,paint);face(tl,tr,farR,farL,roof);
   face(l,tl,farL,local(start,w,bottom),dark);
   face(r,tr,farR,local(end,w,bottom),paint);
  }
  box(0,len,2,4,4.2,coal,steel);
  line(local(-1,0,2),local(len+1,0,2),coal);
  for(const axle of [4,7,len-7,len-4]){
   line(local(axle-1,-4.4,1),local(axle+1,-4.4,2),coal);
   const rot=(age*speed-axle)/1.35;
   const h=local(axle+cos(rot),-4.6,1.5+sin(rot));
   pixel(R(h[0]),R(h[1]),h[2],rim);
  }
  if(kind===0){
   box(1,len-10,4,12,3.9,i===1?red:orange,steel);
   box(len-11,len-4,4,14,4.1,orange,rim);
   box(len-5,len-.3,4,9,4,red,orange);
   line(local(1,-4.1,6),local(len-5,-4.3,6),lit);
   line(local(len-10,-4.3,11),local(len-6,-4.3,11),coal);
   for(let x=5;x<17;x+=3)line(local(x,-4.1,8),local(x,-4.1,11),dark);
   if(!i){
    const light=local(len,-3,9);
    line(light,local(len+1,-4,10),white);
    if(light[0]>=0&&light[0]<W&&light[1]>=0&&light[1]<H&&zbuf[R(light[1])*W+R(light[0])]>=light[2]-2)
     glows.push({x:R(light[0]),y:R(light[1]),kind:'cabin',r:2});
   }
   for(let j=0;j<5;j++){
    const u=mod(t*1.4+j*.2,1),e=local(8-u*25,0,14+u*10+sin(t*4+j));
    if(u<.6)pixel(R(e[0]),R(e[1]),e[2],u<.27?steel:rim);
   }
  }else if(kind===1){
   box(1,len-1,4,10,4,body[colour],rim);
   box(1,len-1,10,16,4,body[(colour+2)%6],colour===0?lit:rim);
   line(local(2,-4.2,10),local(len-2,-4.2,10),dark);
   for(let j=4;j<len-1;j+=5)line(local(j,-4.3,12),local(j,-4.3,15),dark);
  }else if(kind===2){
   for(let j=0;j<3;j++)line(local(1,-3,5+j*2.2),local(len-1,-3,5+j*2.2),j===2?lit:rust);
   for(let j=3;j<len;j+=7)line(local(j,-4,3),local(j,-4,12),steel);
  }else if(kind===3){
   box(2,len-2,4,11,3.7,coal,steel);
   box(4,len-4,11,12,2.7,steel,rim);
   box(len*.48,len*.6,12,14,1.6,coal,steel);
   for(const j of [5,len-5])line(local(j,-4,5),local(j,-4,10),lit);
  }else{
   box(2,len-2,5,12,4,colour%2?rust:rim,coal);
   for(let j=3;j<len-1;j+=5)line(local(j,-4.3,6),local(j,-4.3,11),dark);
  }
  if(i===wagons.length-1)line(local(1,-4,5),local(1,-4,7),red);
 }
}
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
 const high=sm(4200,15000,alt);
 const fogR=(night>.45?22:warm>.25?212*(1-cover*.25):162-cover*30)*(1-high*.42)+(night>.45?10:108)*high*.42;
 const fogG=(night>.45?38:warm>.25?152*(1-cover*.18):194-cover*24)*(1-high*.42)+(night>.45?24:152)*high*.42;
 const fogB=(night>.45?64:warm>.25?122*(1-cover*.1):202-cover*16)*(1-high*.42)+(night>.45?52:184)*high*.42;
 rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark);

 const air=WindWorld.atmosphere(eye,s);
 const half=W*.5,maxD=WindWorld.horizon(eye+4700);
 let band=0,bottom=H;
 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d,D=d+offset;
  if(D<3||D>maxD||(d<0&&baseCliffX===null))continue;
  while(band<silhouettes.length&&D>=silhouettes[band].range)saveEdge(band++);
  const k=focus/D,base=mid+eye*k+focus*D/R2;
  const frontX=baseCliffX!==null&&d<470&&d>-118?
    (rows[j-1].d<=-118?-Infinity:rows[j-1].rim+baseCliffX):Infinity;
  const ceilMax=d<-118?155:d<880?395:d<4000?1350:6500;
  if(j%12===0){
   bottom=0;
   for(let x=0;x<W;x++)bottom=max(bottom,occ[x]);
  }
  if(base-k*ceilMax>bottom+2)continue;
  const step=1/(k*r.dx),start=along/r.dx-half*step;
  cacheStrip(r,F(start)-3,C(start+step*W)+3,baseCliffX);
  if(base-k*(r.high+40)>bottom+2)continue;
  const lat=D/(R2*focus),fade=air(D);
  const fog=R(63*sqrt(fade+.21*sm(1600,14800,D)*(1-fade)*(1-sm(2300,8500,eye))))*1024;
  const rh=r.h,cols=r.col,detail=r.detail,shade=r.shade;
  for(let x=0;x<W;x++){
   const end=occ[x];if(!end)continue;
   const q=start+x*step,i=F(q),v=q-i,p=i&MASK,idx=R(q)&MASK;
   const boundary=(detail[p]^detail[(i+1)&MASK])&128;
   const elev=boundary?rh[idx]:rh[p]+(rh[(i+1)&MASK]-rh[p])*v;
   const centre=base+lat*(x-half)*(x-half);
   const top=max(0,R(centre-elev*k)),det=detail[idx]&127;
   if(det&&R(q)!==R(q-step)&&top<=end+38*k){
    stampProp(x,top,det,k,R(q)*53+31*j,time,night,snowAmt,d);
   }
   if(top>=end)continue;
   const slope=(rh[(idx+1)&MASK]-rh[(idx-1)&MASK])/(2*r.dx);
   const light=R(4*slope/(.32+abs(slope)));
   let tone=cols[idx];
   const water=tone>=10&&tone<=13;
   const worldX=q*r.dx;
   const level=min(31,max(0,15+shade[idx]+(water?0:light)));
   const ink=paintTable[fog+tone*32+level];
   const face=(detail[idx]&128)&&end-top>3&&baseCliffX!==null&&
     (end-top>8*k||frontX<worldX+r.dx*.56);
   for(let y=top,off=y*W+x;y<end;y++,off+=W){
    if(rgba[off])continue;
    let col=ink;
    if(face&&y>top){
     col=wallInk(worldX-baseCliffX,d,(centre-y)/k,time,elev,fog);
    }else if(water&&D<1700){
     const rz=(eye-elev)*focus/max(.05,y-mid);
     const rx=along+(x-half)*rz/focus;
     const rip=tNoise(rx*.23-time*2.9,rz+time*.66,1.9)+.48*tNoise(rx*.17-time*2,rz*1.5,.7);
     col=paintTable[fog+(rip>(D>175?1.21:.99)?13:tone)*32+min(31,max(0,level+R(rip*6)))];
    }
    // A distant canopy is a group of crowns, not a vertical strip of pixels.
    if(!water&&!face&&d>660&&d<21500&&tone<9){
     const tree=rand((i>>1)+719*j+113*F((centre-y)/(k*(d<6800?7:24))));
     col=paintTable[fog+tone*32+min(31,max(0,level+F(tree*6)-3))];
    }
    rgba[off]=col;zbuf[off]=d;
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
 if(baseCliffX!==null&&eye<1900)railway(cam,time,s);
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
  // Seeking in the viewer or rejoining an elevated session skips the
  // approach. A normal first climb always begins at the river.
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
 tint(night>.45?'#132844':'#9cc0ce',.20*sm(6000,28000,z));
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
// Manual altitude jumps need a settled camera even when the viewer is paused.
// Answer Lift, by contrast, runs through the same event as the actual game.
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
