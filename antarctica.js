/* Windillion 0.4.47 • curved-world pixel raster for Antarctica (Permanent Snow & Ice).
   The camera follows x. d is depth across the flight path. All distances in m. */
window.Antarctica=(()=>{
'use strict';
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,imul}=Math;
const sat=x=>min(1,max(0,x)),sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
const rand=i=>{i=imul(i^i>>>16,0x7feb352d);i=imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
const grid=Float32Array.from({length:65536},(_,i)=>rand(i+917)*2-1);
function n(x,d,l){
 x/=l;d/=l;const i=F(x),j=F(d),a=i+j*373;x-=i;d-=j;
 x=x*x*(3-2*x);d=d*d*(3-2*d);
 return (grid[a&65535]*(1-x)+grid[(a+1)&65535]*x)*(1-d)+(grid[(a+373)&65535]*(1-x)+grid[(a+374)&65535]*x)*d
}

// 32-color handcrafted Antarctic palette:
// 0-3 polar sea | 4-7 glacier turquoise & blue-white | 8-15 sunlit snow to deep ice shadow
// 16-20 volcanic basalt nunataks & scree | 21-24 sastrugi & pack ice
// 25-27 research station signal orange & beacon | 28-31 glacial meltwater & blue ice
const pal=(
 '081b2d 0f2c46 184260 255d7c 2e748e 4ea0b8 7ec6d4 b9e3eb ' +
 'eef5f8 fbf7ee d5e5f0 acc6dc 7d9db8 557595 395575 21354e ' +
 '1e2533 323d4f 4b586c 69778a 8e9fb2 c8dce8 e4eff6 92b6cc ' +
 '6293ad d95d2b 963820 f4d98c 2b667c 488da3 d2e8f1 6886a5'
).split(' ').map(h=>parseInt(h,16));

const cr=100/3.6,diam=12742000;
const id='snow',REVISION='0.4.57';
const buf=document.createElement('canvas');
let g=buf.getContext('2d');
let wasPlaying=false;
let w=0,h=0,img,pix,edge,shelfTop,clock=0,live=false,still=false,z=0,weather={},sky={},t=0,cam;

// Low-flight camera ~2.4m above the polar sea and drifting ice floes.
const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.155*close(a);
const cameraEye=a=>a+2.4;
const cuts=[90,230,530,920,1350,1820,3200,6200,10600,18500,34000,72000,125000];
let silhouettes=[];

// Southern Hemisphere winter = Apr..Sep (denser pack ice & crisper auroras).
const month=new Date().getUTCMonth();
const standardWinter=month>=3&&month<=8;
let winter=standardWinter;
function season(choice){
 const next=choice==='winter'||choice==='wet'||(choice!=='summer'&&choice!=='dry'&&standardWinter);
 if(next===winter)return;
 winter=next;
 for(const row of rows){row.lo=1;row.hi=0;row.peak=0;row.height=null}
}
function reset(){
 clock=0;live=false;wasPlaying=false;
 for(const row of rows){row.lo=1;row.hi=0;row.peak=0;row.height=null}
}
function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
function clipClouds(c,W,H,k){
 const e=silhouettes[k];if(!e)return;
 c.beginPath();c.moveTo(0,0);
 for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}
 c.lineTo(W,0);c.closePath();c.clip()
}

let paintKey=-1;
const rows=[],lut=new Uint32Array(32*32*16);
for(let d=3;d<750000;d+=max(.11,d*(d<52?.022:d<180?.0085:d<1400?.010:d<7000?.0072:d<45000?.0082:.0065))){
 rows.push({d,size:1+(d*.00038)**.72,dx:max(.08,d/446),lo:1,hi:0,peak:0})
}

function paint(){
 const night=sky.night||0,cloud=sky.cover||0,dusk=max(sky.dusk||0,sky.dawn||0);
 const blow=sat((weather.snow||0)*.6+sm(35,90,weather.wind||0)*.4);
 const key=R(night*60)+128*R(cloud*40)+8192*R(dusk*54)+524288*R(blow*20);
 if(key===paintKey)return;
 paintKey=key;
 const air=[
  182+52*dusk-26*cloud,
  212-38*dusk-18*cloud,
  232-54*dusk-8*cloud
 ];
 for(let f=0;f<32;f++)for(let m=0;m<pal.length;m++)for(let k=0;k<16;k++){
  const v=pal[m],a=f/31,l=k-7;
  if(m===27){
   const r0=min(255,R(((v>>16)&255)*(1-a*.45)+air[0]*a*.45));
   const g0=min(255,R(((v>>8)&255)*(1-a*.45)+air[1]*a*.45));
   const b0=min(255,R((v&255)*(1-a*.45)+air[2]*a*.45));
   lut[f*512+m*16+k]=0xff000000|r0|g0<<8|b0<<16;
   continue;
  }
  const channel=(base,i)=>{
   const lit=base+l*(i===0?5.5:i===1?5:4.5);
   const hazed=lit*(1-a)+air[i]*a;
   const nDim=1-[.80,.70,.48][i]*night;
   const glow=dusk*(m>=8&&m<=11||m===22||m===30?[.25,-.03,-.14][i]:[.14,-.08,-.17][i]);
   return R(min(255,max(0,hazed*nDim*(1-cloud*.22+glow))))
  };
  lut[f*512+m*16+k]=0xff000000|channel(v>>16,0)|channel(v>>8&255,1)<<8|channel(v&255,2)<<16
 }
}

// Deterministic ice-shelf coastline distance & crest height (shared by rasterizer + penguins).
// Stays cleanly in the ~68..96m foreground/midground band so the cliff, brash ice & penguins are always framed crisply!
function shelfEdge(x){
 const bay=12*sin(x*.0068)+6*sin(x*.019+1.3)+5.5*n(x,55,46)+2.2*n(x,18,14);
 return (winter?74:82)+bay
}
function shelfCrest(x,d){
 // Sculpted, organically stepped Antarctic ice cliff (~7.5..13.5m tall — approved shape preserved!).
 const broad=n(x,30,52)*2.4+n(x+41,20,19)*1.35+n(x,12,7.5)*.65;
 const terrace=sin(x*.052+n(x,8,26)*2.4)*.85;
 return 9.4+broad+terrace
}

function sample(row,i){
 const {d,dx,size}=row,x=i*dx,p=i&1023,r=rand(i+R(d*43)*79);
 const a=n(x,d,340*size),b=n(x+83,d,96*size),fine=n(x,d,22*size);
 const cold=winter?1:0;
 let y=0,c=0,l=7,prop=0;

 const edgeD=shelfEdge(x);
 const coastDist=d-edgeD;

 // ONE continuous, non-periodic Antarctic land-vs-sea field across all scales (0m .. 750,000m) — ZERO stripes, ZERO seams!
 const deep=sm(3800,26000,d),broad=sm(22000,95000,d);
 // Organic domain-warped coastal bays & coves in the midground (750m..14km), smoothly giving way to continental Southern Ocean bays.
 const bx=x+900*n(x,d,3200),bd=d+800*n(x+1900,d,3000);
 const bayNoise=n(bx,bd*.85,2900)+.42*n(bx+700,bd,1150);
 const bayOpen=sm(750,2400,d)*(1-sm(7000,14500,d))*sm(-.40,-.72,bayNoise);
 // Regional domain-warped polar sea bays & peninsula coastlines (smooth macro-scale contours, zero speckled noise!).
 const wxR=x+14000*n(x,d,42000)+5500*n(x+4000,d,15000);
 const wdR=d+11000*n(x+7000,d,38000)+4200*n(x,d,14000);
 const seaNoise=n(wxR*.75,wdR*.65,38000)+.42*n(wxR,wdR,15000);
 // Bias inland slightly positive so the South Pole interior stays predominantly snow & ice with graceful coastal sea inlets.
 const regionalOpen=sm(7500,24000,d)*sm(-.20,-.58,seaNoise+.08*broad);
 const seaFactor=coastDist<0?1:max(bayOpen,regionalOpen);

 // 1) OPEN POLAR OCEAN, BRASH ICE & PACK-ICE BAYS (foreground channel + distant coves & Southern Ocean bays)
 if(coastDist<0||seaFactor>.58){
  y=0;
  const pack=n(wxR*.4+x*.6,d,240*size)+.35*b+.12*fine;
  // Milky glacial-turquoise submerged ice-foot & brash-ice band hugging the foot of the front ice cliff (reference photo!).
  const brashW=14+8*n(x,21,38)+4*b;
  const brashZone=coastDist<0&&coastDist>-brashW?sm(-brashW,0,coastDist):0;
  const brashChunk=n(x,d,6.5*size)+.45*fine;

  if(brashZone>.18){
   y=brashChunk>.45?.18:0;
   c=brashChunk>.55?22:brashChunk>.24?6:brashZone>.58?5:4;
   l=8+R(1.8*brashChunk+b);
  }else if(d>190&&pack>.38-.20*cold){
   // Swirling bright white & pale ice-blue pack-ice floe fields in the open bays & Southern Ocean!
   y=.35+.2*fine;
   c=pack>.62-.18*cold?9:pack>.48-.18*cold?22:23;
   l=8+R(1.6*a+b);
  }else{
   // Deep, rich arctic-navy ocean contrasting cleanly against white ice shelves and pack ice.
   c=d<50?0:seaFactor>.82?0:1;
   l=7+R(a*1.1+b*.8+fine*.4);
  }

  // World-area-normalized sparse sculptural icebergs ONLY in distant open bays (d > 380m — ZERO fence in front of cliff!).
  const rowStep=max(.11,d*(d<1400?.010:.0072));
  const bergProb=min(.012,(dx*rowStep)/270000*(1+.25*cold));
  if(d>380&&d<5200&&seaFactor>.76&&r<bergProb){
   prop=rand(i+R(d*19))<.52?2:1;
  }
  // Rare red Antarctic icebreaker ship steaming through an open coastal bay (exact 1-column, 1-row placement!).
  const shipPeriod=3600;
  const shipCross=F((x+1800)/shipPeriod)!==F((x-dx+1800)/shipPeriod);
  if(d>800&&d<2600&&seaFactor>.76&&shipCross&&abs(d-1350)<rowStep*.52){
   prop=4;
  }
 }else{
  // 2) CONTINUOUS ANTARCTIC SNOW SHELF, ROLLING SNOW HILLS, GLACIER STREAMS & ALPINE RANGES (0m .. 750,000m)
  const fjordSlope=sm(.58,.18,seaFactor);
  const cliff=shelfCrest(x,d);
  const apron=sm(6,1100,coastDist)*(16+9*a+3.2*b)+sm(900,8500,coastDist)*(92+42*a+14*b);
  const plateau=sm(9000,85000,d)*(240+130*n(wxR,wdR,42000)+55*a);

  // Rolling snow hills, gentle ice domes & low foothills below 8,000m (organic 3D relief with sunlit crests & cool-blue hollows!)
  const swX=x+65*n(x,d,240),swD=d+55*n(x+310,d,220);
  const swellN=n(swX,swD*.85,220)+.45*n(swX+120,swD,95);
  const swellH=sm(45,260,coastDist)*(1-sm(5500,12000,d))*max(0,swellN+.25)*12;

  const hlX=x+260*n(x,d,950),hlD=d+220*n(x+640,d,880);
  const hillN=n(hlX,hlD*.82,760)+.48*n(hlX-320,hlD+210,340);
  const hillMask=sm(.02,.76,hillN);
  const hillH=sm(130,640,coastDist)*(1-sm(7500,15500,d))*(hillMask*hillMask*56+max(0,hillN)*15);

  const ftX=x+620*n(x,d,2400),ftD=d+540*n(x+1400,d,2200);
  const footN=n(ftX,ftD*.78,1950)+.45*n(ftX+500,ftD,840);
  const footMask=sm(.10,.82,footN);
  const footH=sm(700,2400,d)*(1-sm(9500,18000,d))*footMask*footMask*135;

  const undulation=(swellH+hillH+footH)*fjordSlope;

  // Directional hill slope for crisp sunlit vs shaded snow-hill relief
  const hillSlope=(n(hlX+95,hlD*.82,760)-n(hlX-95,hlD*.82,760))*1.15
   +(n(swX+36,swD*.85,220)-n(swX-36,swD*.85,220))*.55;

  // Smooth LOD-filtered wind-swept snowdrifts (zero sine moire!).
  const driftScale=1-sm(400,3200,d)*.55;
  const drift=(n(x+d*.25,d*.55,190*size)+.42*n(x-d*.14,d*.85,72*size))*driftScale;

  // Sweeping pale crystalline blue glacier streams flowing smoothly through low valleys between snow hills!
  const gWarp=n(x,d,680*size)*240*size;
  const streamVal=n(x+d*.32+gWarp,d*.58,520*size)+.36*n(x-d*.16,d,190*size);
  const blueGlacier=coastDist>90&&hillH<14&&footH<20&&streamVal<-.46;
  const softHollow=coastDist>60?sm(-.38,-.78,streamVal)*(1-sm(10,36,hillH)):0;

  // Organic domain-warped Antarctic mountain ranges (ZERO grid-aligned squares, ZERO round dark molehills!).
  const mwX=x+d*.22+1600*n(x,d,5800)+520*n(x+900,d,2100);
  const mwD=d*.78+1400*n(x+2300,d,6200);
  const midBand=sm(1800,5200,d)*(1-sm(14500,26000,d));
  const midFold=n(mwX,mwD,4400)+.50*n(mwX+600,mwD-400,1750)+.22*n(x,d,680);
  const midMask=sm(.14,.82,midFold)*midBand;
  const midPeak=midMask*midMask*(420+260*sm(.25,.95,midFold)+80*a);

  // Far continental Transantarctic mountain chains (domain-warped sweeping snow-and-rock belts, clean at 10..32km!).
  const fwX=x+d*.26+9500*n(x,d,34000)+3200*n(x-5000,d,12000);
  const fwD=d*.72+8500*n(x+9000,d,32000);
  const farFold=n(fwX,fwD,26000)+.48*n(fwX+3000,fwD,9800)+.20*n(x,d,3600);
  const farMask=sm(.18,.84,farFold)*broad;
  const farPeak=farMask*farMask*(680+640*sm(.28,.95,farFold)+140*a);

  const mtnH=(midPeak+farPeak)*fjordSlope;
  y=cliff*fjordSlope+(apron+plateau+drift*1.5-softHollow*2.2)*fjordSlope+undulation+mtnH;

  if(coastDist<2.2&&d<165){
   c=6; // Sculpted 2D-shaded front ice-shelf cliff (reference photo colors!)
   l=8+R(1.4*b);
  }else if(mtnH>80){
   // Sunlit white snow slopes vs shadowed blue alpine faces; dark slate rock ONLY on bold steep mountain massifs (no stray specks!).
   const farMix=sm(11000,22000,d);
   const mGradMid=n(mwX+160,mwD,1800)-n(mwX-160,mwD,1800);
   const mGradFar=n(fwX+1400,fwD,12000)-n(fwX-1400,fwD,12000);
   const mGrad=mGradMid*(1-farMix)+mGradFar*farMix;
   const rockyFace=mtnH>(175+110*broad)&&abs(mGrad)>.13&&(b>-.02||mtnH>320);
   if(rockyFace){
    c=mGrad>0?(b>.18?19:18):17;
    l=7+R(2*a+1.5*b);
   }else{
    c=mGrad>.04?9:mGrad<-.05?11:8;
    l=8+R(1.8*mGrad+1.6*a);
   }
  }else if(blueGlacier){
   // Broad pale crystalline blue glacier ice streams winding smoothly through low snow valleys
   c=streamVal<-.68?21:30;
   l=8+R(1.5*a+b);
  }else{
   // Luminous snow plains & sculpted rolling snow hills (bright warm sunlit crests vs cool glacier-blue shaded slopes!)
   const lit=hillSlope*2.1+drift*.55+(undulation>18?.22:0);
   c=lit>.34?9:lit>-.04?8:lit>-.36?10:11;
   l=8+R(2.2*hillSlope+1.3*drift+1.1*a+b*.6);
  }

  // Recognizable Antarctic research stations (signal-orange modules + radar dome + flags) on flat coastal terraces (exact 1-hit placement!).
  const stPeriod=1320,stRowStep=max(.11,d*.010);
  const stCross=F((x+660)/stPeriod)!==F((x-dx+660)/stPeriod);
  if(coastDist>140&&coastDist<360&&fjordSlope>.9&&hillH<20&&mtnH<15&&stCross&&abs(d-(edgeD+215))<stRowStep*.52){
   prop=3;
  }
 }

 row.height[p]=y;row.peak=max(row.peak,y);row.mat[p]=c;row.tone[p]=max(0,min(15,l));row.prop[p]=prop
}

function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024);r.prop=new Uint8Array(1024)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1}
 for(let i=lo;i<r.lo;i++)sample(r,i);
 for(let i=r.hi+1;i<=hi;i++)sample(r,i);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
}

// Indexed pixel-art sprite atlas for sculptural icebergs, polar research stations & red Antarctic icebreaker.
const atlas=[];
function makeIceberg(seed,tabular){
 const data=new Uint8Array(128*96);
 let i=seed*4931;
 const rnd=()=>rand(++i);
 function dot(x,y,c){x=R(x);y=R(y);if(x>=0&&x<128&&y>=0&&y<96)data[y*128+x]=c}
 const baseY=87;
 if(tabular){
  const left=10+R(rnd()*14),right=118-R(rnd()*14);
  const topY=38+R(rnd()*18),splitX=R((left+right)*.5+(rnd()-.5)*22);
  for(let x=left;x<=right;x++){
   const u=(x-left)/max(1,right-left);
   const roof=topY+R(sin(u*9+seed)*1.8+sin(u*23)*1.1+(u<.06?(1-u/.06)*6:0)+(u>.94?((u-.94)/.06)*7:0));
   const litSide=x<splitX;
   const crack=abs(x-(left+(right-left)*(.32+.35*rnd())))<2;
   for(let y=roof;y<=baseY;y++){
    const v=(y-roof)/max(1,baseY-roof);
    let col;
    if(y<=roof+2)col=9;
    else if(y<=roof+5)col=litSide?8:10;
    else if(v>.88)col=v>.95?15:13;
    else if(crack&&v>.15&&v<.85)col=14;
    else if(litSide)col=v>.65?10:((x+y*2)%11===0?22:8);
    else col=v>.68?13:(y%7===0?12:11);
    dot(x,y,col);
   }
   // Subtle turquoise submerged ice-foot halo in the ocean water beneath the berg!
   for(let y=baseY+1;y<=baseY+4;y++)if((x+y)%2||y<baseY+3)dot(x,y,y===baseY+1?6:4);
  }
 }else{
  const left=14+R(rnd()*16),right=114-R(rnd()*16);
  const peakX=R(left+(right-left)*(.34+rnd()*.32));
  const peakY=12+R(rnd()*22);
  const secX=R(peakX+(peakX>64?-24:26)+(rnd()-.5)*10);
  const secY=peakY+16+R(rnd()*18);
  const hasArch=seed%4===0;
  const archX=R((peakX+secX)*.5),archR=7+R(rnd()*4);
  for(let x=left;x<=right;x++){
   const d1=abs(x-peakX)/max(1,(x<peakX?peakX-left:right-peakX));
   const d2=abs(x-secX)/max(1,28);
   const h1=max(0,(1-d1**.85)*(baseY-peakY));
   const h2=max(0,(1-d2*.9)*(baseY-secY));
   const crag=sin(x*.31+seed)*2.2+sin(x*.77+seed*2)*1.1;
   const roof=max(6,min(baseY-2,R(baseY-max(h1,h2)+crag)));
   const ridgeX=peakX+R((baseY-roof)*.08*(x>peakX?1:-1));
   for(let y=roof;y<=baseY;y++){
    if(hasArch&&y>baseY-archR*1.5&&((x-archX)**2+((y-baseY)*1.15)**2)<archR*archR)continue;
    const v=(y-roof)/max(1,baseY-roof);
    const facet=x<ridgeX+sin(y*.18+seed)*3;
    let col;
    if(y<=roof+2)col=9;
    else if(v>.88)col=v>.95?15:13;
    else if(facet)col=v>.62?10:(y-roof<8?9:8);
    else col=v>.72?14:v>.38?13:12;
    if(abs((x-peakX)-(y-peakY)*.42)<1.5&&v>.22&&v<.85)col=14;
    dot(x,y,col);
   }
   for(let y=baseY+1;y<=baseY+4;y++)if((x+y)%2||y<baseY+3)dot(x,y,y===baseY+1?6:4);
  }
 }
 return data
}

function makeStation(){
 const data=new Uint8Array(128*96);
 const rect=(x0,y0,ww,hh,c)=>{for(let y=R(y0);y<R(y0+hh);y++)for(let x=R(x0);x<R(x0+ww);x++)if(x>=0&&x<128&&y>=0&&y<96)data[y*128+x]=c};
 for(const sx of [26,42,58,74,90])rect(sx,76,2,18,16);
 rect(22,56,74,20,25);rect(22,70,74,6,26);rect(22,54,74,3,9);
 rect(56,42,26,14,25);rect(56,52,26,4,26);rect(56,40,26,2,9);
 for(const wx of [29,39,49,63,73,83])rect(wx,61,5,5,27);
 rect(61,45,6,4,27);rect(71,45,6,4,27);
 for(let dy=-10;dy<=6;dy++){
  const span=R(sqrt(max(0,100-dy*dy))*1.1);
  for(let dx=-span;dx<=span;dx++)data[(84+dy)*128+(108+dx)]=dx<2?8:11;
 }
 rect(34,14,2,42,17);rect(28,24,14,2,18);rect(33,11,4,4,27);
 // Tracked snow-cat vehicle + orange landing-strip marker flags
 rect(6,82,12,7,25);rect(7,89,10,3,16);rect(13,84,4,3,27);
 rect(120,76,2,16,17);rect(122,76,5,4,25);
 return data
}

// Handcrafted pixel-art Polar Icebreaker ship (signal-orange/red hull, crisp white bridge, helipad & pale plume).
function makeIcebreaker(){
 const data=new Uint8Array(128*96);
 const rect=(x0,y0,ww,hh,c)=>{for(let y=R(y0);y<R(y0+hh);y++)for(let x=R(x0);x<R(x0+ww);x++)if(x>=0&&x<128&&y>=0&&y<96)data[y*128+x]=c};
 // Dark waterline & ice-breaking raked bow hull (signal red/orange 25, shaded 26)
 rect(12,83,96,4,16);
 for(let y=66;y<=82;y++){
  const bow=(82-y)*.8;
  rect(14,y,96+R(bow*.55),1,y>77?26:25);
 }
 rect(12,64,104,2,9); // Snow-dusted deck rail
 // White midship bridge superstructure & warm lit bridge windows
 rect(38,44,44,20,8);rect(68,44,14,20,11);
 rect(46,32,26,12,9);rect(64,32,8,12,11);
 for(const wx of [48,54,60,66])rect(wx,35,4,4,27);
 for(const wx of [42,50,58])rect(wx,50,4,4,27);
 // Signal-orange funnel with dark cap, radar mast & aft crane
 rect(30,28,11,18,25);rect(30,26,11,4,16);
 rect(58,12,2,20,17);rect(53,18,12,2,18);rect(57,10,4,3,27);
 rect(18,52,3,13,25);rect(18,52,14,2,25); // Aft deck crane
 // Pale icy wake foam along the hull waterline
 rect(4,87,114,2,22);rect(10,89,96,2,6);
 return data
}

function drawSprite(X,Y,k,seed,fog,d,kind){
 const isStation=kind===3,isShip=kind===4,tabular=kind===2;
 const idx=isStation?16:isShip?17:(tabular?8+seed%8:seed%8);
 const sheet=atlas[idx]||(atlas[idx]=isStation?makeStation():isShip?makeIcebreaker():makeIceberg(idx+1,tabular));
 const u=rand(seed+1);
 const H=R(k*(isStation?19:isShip?15:tabular?(18+u*20):(16+u*26)));
 if(H<2||Y-H>=h||Y<0||X<-H*2.2||X>=w+H*2.2)return;
 if(d>85&&X>=0&&X<w&&Y-H>edge[X]+H*.15)return;
 const W=R(H*(isStation?1.5:isShip?2.25:tabular?(1.85+u*.9):(1.15+u*.55)));
 const top=Y-H,tone=min(15,max(0,6+F(rand(seed+55)*4)));
 const bob=isStation?0:R(sin(t*1.1+seed)*.4*min(1,k/4));
 for(let y=max(0,top+bob);y<min(h,Y+bob+R(H*.08));y++){
  const v=(y-(top+bob))/max(1,H*1.08);
  const sy=min(95,max(0,F(v*96)));
  const off=sy*128,left=R(X-W/2),right=min(w,left+W),scale=128/W;
  for(let xx=max(0,left),p=y*w+xx;xx<right;xx++,p++){
   if(pix[p]||y>=edge[xx])continue;
   const c=sheet[off+F((xx-left)*scale)];if(!c)continue;
   pix[p]=lut[fog+c*16+tone]
  }
 }
}

// Aurora Australis: 3-layer folded pixel-art drapery curtains with crisp lower emission rim,
// magnetic-zenith tilted vertical ray striations, authentic emerald-teal-violet emission ramp,
// pink nitrogen surge border, and near-space limb perspective (0 m -> 32,000 m).
const auroraBayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function drawAurora(out,W,H,s){
 const night=s.night||0;
 if(night<.14)return;
 const cover=s.cover||0;
 const high=sm(9000,26000,z);
 const vis=sm(.14,.58,night)*(1-cover*(.78-.35*high))*(winter?1.12:.94);
 if(vis<.02)return;
 // Square-pixel buffer matched to actual viewport aspect ratio (zero horizontal stretching).
 const ah=min(132,max(64,R(H*.58/max(1,C(W/320)))));
 const aw=min(360,max(120,R(ah*W/max(1,H*.58))));
 if(!auroraCanvas||auroraCanvas.width!==aw||auroraCanvas.height!==ah){
  auroraCanvas=document.createElement('canvas');auroraCanvas.width=aw;auroraCanvas.height=ah;
  auroraCtx=auroraCanvas.getContext('2d');
  auroraImg=auroraCtx.createImageData(aw,ah);
  auroraPix=new Uint32Array(auroraImg.data.buffer);
 }
 auroraPix.fill(0);
 const drawH=R(H*(.58-.14*high));
 const arcLift=sm(6000,26000,z);
 // 3 depth ribbons: far broad veil, mid main folded curtain, near sharp active drapery.
 const layers=[
  {base:.50,height:.48,speed:.055,freq:3.1,amp:.10,phase:.4,rayFreq:16,weight:.44,tilt:.14,pink:0},
  {base:.58,height:.44,speed:.090,freq:4.4,amp:.13,phase:2.1,rayFreq:24,weight:.78,tilt:.20,pink:.35},
  {base:.66,height:.34,speed:.130,freq:5.9,amp:.09,phase:4.3,rayFreq:32,weight:.95,tilt:.24,pink:.68}
 ];
 for(let b=0;b<layers.length;b++){
  const L=layers[b];
  for(let y=0;y<ah;y++){
   const vRaw=y/ah;
   for(let x=0;x<aw;x++){
    const u=x/aw;
    // Perspective magnetic-zenith tilt: rays fan gently away from upper center.
    const uTilt=u-(.5-u)*(vRaw-.5)*L.tilt;
    // Smooth planetary curvature bend at high altitude (12–32 km).
    const curve=(u-.5)*(u-.5)*arcLift*.55;
    const wave=sin(uTilt*L.freq*2+t*L.speed+L.phase)*.62
              +sin(uTilt*L.freq*3.7-t*L.speed*.68+L.phase*1.7)*.28
              +sin(uTilt*L.freq*6.3+t*L.speed*.42-b*1.3)*.10;
    const fold=sm(-.55,.72,sin(uTilt*L.freq*1.65+wave*1.6+t*L.speed*.8+b*1.9));
    if(fold<.04)continue;
    const baseY=ah*(L.base+curve)+wave*ah*L.amp;
    const rayLen=ah*L.height*(.68+.34*fold+.16*sin(uTilt*11.3+t*.28+b));
    const v=(baseY-y)/max(1,rayLen);
    if(v<0||v>1)continue;
    // Crisp bright lower emission edge with gracefully feathered upward vertical rays.
    const lower=sm(0,.075,v);
    const upper=Math.pow(1-v,1.65);
    // Vertical magnetic-field ray striations (calm slow shimmer along the curtain).
    const rCoord=uTilt*L.rayFreq+wave*2.4;
    const ray1=.55+.45*sin(rCoord*6.28+t*.32+b*2.1);
    const ray2=.62+.38*sin(rCoord*11.7-t*.48+b*.9);
    const ray3=.72+.28*sin(rCoord*21.3+t*.75+sin(rCoord*3.1));
    const rays=ray1*ray2*ray3;
    const bayer=(auroraBayer[(y&3)*4+(x&3)]/16-.5)*.06;
    const env=lower*upper*(.30+.85*rays);
    const a=min(1,max(0,vis*fold*env*L.weight+bayer*(env>.1?.55:0)));
    if(a<.03)continue;
    // Authentic auroral emission spectrum (bottom pink nitrogen -> emerald oxygen -> cyan -> violet tips).
    let r,gr,bl;
    if(v<.09&&L.pink>.1){
     const f=sm(0,.09,v);
     r=R(234*(1-f)+86*f);
     gr=R(116*(1-f)+246*f);
     bl=R(178*(1-f)+166*f);
     // Subtle pink surge modulation so only active crests flash rose.
     const pMix=L.pink*sm(.52,.92,fold)*sm(.45,.90,rays);
     r=R(86*(1-pMix)+r*pMix);
     gr=R(246*(1-pMix)+gr*pMix);
     bl=R(166*(1-pMix)+bl*pMix);
    }else if(v<.28){
     const f=sm(.08,.28,v);
     r=R(82*(1-f)+34*f);
     gr=R(248*(1-f)+208*f);
     bl=R(168*(1-f)+174*f);
    }else if(v<.58){
     const f=sm(.28,.58,v);
     r=R(34*(1-f)+52*f);
     gr=R(208*(1-f)+124*f);
     bl=R(174*(1-f)+206*f);
    }else{
     const f=sm(.58,1,v);
     r=R(52*(1-f)+136*f);
     gr=R(124*(1-f)+70*f);
     bl=R(206*(1-f)+182*f);
    }
    const p=y*aw+x;
    const prev=auroraPix[p];
    const pa=(prev>>>24)/255;
    if(pa<=.001){
     auroraPix[p]=(R(a*255)<<24)|(bl<<16)|(gr<<8)|r;
    }else{
     // Screen-style accumulation inside the aurora buffer so crossing ribbons glow softly.
     const pr=prev&255,pg=(prev>>>8)&255,pb=(prev>>>16)&255;
     const na=min(1,pa+a*.78);
     const nr=min(255,R(pr+(r*a)*(1-pr/255)*.92));
     const ng=min(255,R(pg+(gr*a)*(1-pg/255)*.92));
     const nb=min(255,R(pb+(bl*a)*(1-pb/255)*.92));
     auroraPix[p]=(R(na*255)<<24)|(nb<<16)|(ng<<8)|nr;
    }
   }
  }
 }
 auroraCtx.putImageData(auroraImg,0,0);
 out.save();
 out.imageSmoothingEnabled=false;
 out.globalCompositeOperation='screen';
 out.drawImage(auroraCanvas,0,R(H*.02*high),W,drawH);
 out.restore();
}
let auroraCanvas,auroraCtx,auroraImg,auroraPix;

function scene(out,W,H,alt,time,s,we={}){
 z=alt;t=time;sky=s;weather=we;
 const W0=min(840,max(1,R(320*W/H)));
 if(W0!==w){
  w=buf.width=W0;h=buf.height=320;img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
  edge=new Int32Array(w);shelfTop=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
 }
 paint();pix.fill(0);edge.fill(h);shelfTop.fill(-1);
 const eye=cameraEye(z),mid=h*midAt(z),f=WindWorld.lens(w,h),X=t*cr;
 cam={eye,mid,f,X};const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye+3600);
 let cut=0,bottom=h,bandIndex=0;

 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  if((bandIndex++&15)===0){
   bottom=0;
   for(let j=0;j<w;j++)bottom=max(bottom,edge[j]);
  }
  const k=f/d,base=mid+eye*k+f*d/diam,dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;
  const cap=d<52?2:d<155?36:d<1250?260:d<15000?1400:3200;
  if(base-k*cap>bottom+2)continue;

  load(row,F(start)-2,C(start+w*step)+2);
  if(base-k*(row.peak+24)>bottom+1)continue;

  const snowHaze=(weather.snow||0)*.18*(1-sm(600,4500,z));
  const fog=R(31*sat(air(d)+(snowHaze+.075*sm(80,520,d)+.18*sm(1600,6400,d))*(1-sm(700,8200,z))))<<9;
  const lat=d/(diam*f),ht=row.height;

  if(d>200&&d<5400){
   for(let i=C(start);i<start+w*step;i++){
    const p=i&1023,prop=row.prop[p];if(!prop)continue;
    const sx=R((i-start)/step),sy=R(base-ht[p]*k+lat*(sx-w/2)**2);
    const seed=(i*227+R(d*311))&65535;
    drawSprite(sx,sy,k,seed,fog,d,prop)
   }
  }

  for(let x=0;x<w;x++){
   const end=edge[x];if(!end)continue;
   const q=start+x*step,i=F(q),a=q-i,p=R(q)&1023;
   const h0=ht[i&1023],h1=ht[(i+1)&1023];
   // Avoid interpolating ONLY across the abrupt front coastal ice-cliff step (keeps distant slopes silky-smooth!).
   const e=(d<165&&abs(h1-h0)>3)?ht[p]:h0+(h1-h0)*a;
   const top=max(0,R(base+lat*(x-w*.5)**2-e*k));if(top>=end)continue;
   const hL=ht[(p-1)&1023],hR=ht[(p+1)&1023],m=row.mat[p];
   // Never compute finite-difference slope across a front cliff drop (prevents bright/dark 1px vertical pinstripes!).
   const slope=(d<165&&(abs(hR-ht[p])>3||abs(ht[p]-hL)>3))?0:(hR-hL)/(2*dx);
   const level=min(15,max(0,row.tone[p]+R((d>2600?5:3.5)*slope/(.48+abs(slope)))));
   const span=end-top;

   // Track the topmost visible pixel of the front ice-shelf rim (so penguins stand ON TOP of the snow crest, never inside it!).
   if(d<140&&(m===6||(m>=8&&m<=11))){
    if(shelfTop[x]<0||top<shelfTop[x])shelfTop[x]=top;
   }

   // 1) Reference-accurate Antarctic ice-shelf cliff face: crisp snow-white, cool glacier-white, slate-blue shadows & deep marine fissures
   // (NO artificial neon-turquoise blocks on the ice wall — the turquoise glow lives in the shallow brash-ice ocean below!).
   if(m===6&&span>2&&d<165){
    const wx=q*dx;
    const waterY=base+lat*(x-w*.5)**2;
    const cliffH=max(1,e);
    const lipDepth=.48+.40*n(wx,3,6.5)+.18*n(wx,9,2.4);
    const notchH=.30+.20*n(wx,4,5.5);
    const tiltBase=n(wx,17,28)*.56;
    for(let y=top,o=y*w+x;y<end;y++,o+=w){
     if(pix[o])continue;
     const wy=max(0,(waterY-y)/k);
     const belowLip=cliffH-wy;
     const warp=wy*tiltBase+2.2*n(wx,wy,6.6)+.8*n(wx+13,wy*1.2,2.7);
     const facetU=(wx+warp)/9.2;
     const cell=F(facetU),fu=facetU-cell;
     const cellR=rand(cell*317+71);
     const litPlane=cellR>.42;
     // Fine granular firn-ice & crystalline rock-like fracture texture matching real calving glacial walls!
     const strata=n(wx*.16+wy*.06,wy*.68,2.4)+.38*n(wx*.65,wy*1.1,1.3);
     const grain=n(wx*.9,wy*1.4,1.1);
     const l2d=min(15,max(0,7+R(1.6*n(wx,wy,12)+1.0*strata+.6*grain)));
     const fissureWidth=.038+.028*sin(wy*.52+cellR*6);
     const inFissure=abs(fu-.5)>.5-fissureWidth&&rand(cell*149+5)>.46&&belowLip>lipDepth&&wy>notchH+.3;
     const bevelHi=litPlane&&fu<.085&&belowLip>lipDepth+.35&&wy>notchH+.6;
     let cm,cl=l2d;
     if(belowLip<lipDepth){
      cm=belowLip<lipDepth*.58?9:8;cl=min(15,l2d+2);              // Crisp snow-white compacted upper rim
     }else if(belowLip<lipDepth+.44){
      cm=litPlane?11:13;cl=max(0,l2d-2);                          // Cool blue-grey shadow directly under snow lip
     }else if(wy<notchH){
      cm=15;cl=max(0,l2d-2);                                      // Deep navy sea-level wave notch
     }else if(inFissure){
      cm=wy<1.2?15:14;cl=wy<1.2?5:7;                              // Deep glacier-shadow blue cleavage (not bright cyan!)
     }else if(bevelHi){
      cm=9;cl=min(15,l2d+2);                                      // Sunlit white fractured crystal edge
     }else if(litPlane){
      // Sunlit snow-white & pale glacial-ice wall (crisp white -> ice-white -> faint pale glacier-blue in hollows)
      cm=strata>.28?9:strata>-.18?8:strata<-.52?11:10;
      cl=min(15,l2d+(cellR>.74?2:1));
     }else{
      // Shaded cool slate-blue & pale ice-grey wall (matching the crisp shadow faces in the photo!)
      cm=wy<.9?14:strata>.34?10:strata<-.34?13:11;
      cl=max(0,l2d-(cellR<.22?2:1));
     }
     pix[o]=lut[fog+cm*16+cl]
    }
   // 2) 2D Elevation-Aware Alpine Mountain Shader (eliminates Comanche vertical color-stretching & crayon blobs!).
   }else if(span>2&&d>=1600&&e>80&&(m===16||m===17||m===18||m===19||(m>=8&&m<=12))){
    const wx=q*dx,waterY=base+lat*(x-w*.5)**2;
    const isRockCol=m>=16&&m<=19;
    const sunSide=slope>.04?1:slope<-.04?-1:0;
    const mScale=1+2.4*sm(11000,22000,d);
    for(let y=top,o=y*w+x;y<end;y++,o+=w){
     if(pix[o])continue;
     const wy=max(0,(waterY-y)/k);
     const belowPeak=max(0,e-wy);
     const rib=n(wx+wy*1.35,wy*.72,220*mScale)+.45*n(wx-wy*.8,wy*1.2,88*mScale);
     const ledge=n(wx*.28+wy*.18,wy*.75,92*mScale);
     const snowCap=belowPeak<28*mScale+22*mScale*rib;
     const snowLedge=ledge>.38&&belowPeak>14*mScale;
     const l2d=min(15,max(0,7+R(sunSide*1.6+1.7*rib+1.1*ledge)));
     let cm;
     if(snowCap||(!isRockCol&&rib>-.22)||snowLedge){
      cm=sunSide>0?(rib>.14?9:8):sunSide<0?(rib<-.1?12:11):(rib>.1?8:10);
     }else{
      cm=sunSide>0?(rib>.10?19:18):sunSide<0?(rib<-.14?16:17):(rib>.04?18:17);
     }
     pix[o]=lut[fog+cm*16+l2d]
    }
   }else{
    const ink=lut[fog+m*16+level];
    for(let y=top,o=y*w+x;y<end;y++,o+=w){
     if(!pix[o])pix[o]=ink
    }
   }
   edge[x]=top;
  }
 }
 while(cut<cuts.length)silhouettes[cut++].set(edge);
 if(z<110)polarWater();
 g.putImageData(img,0,0);
 if(z<180)spindriftAndShelfDetails();

 out.save();out.imageSmoothingEnabled=false;
 const glow=(1-(s.night||0))*(1-(s.cover||0))*(1-sm(900,7200,z));
 if(glow>.01){
  const dusk=max(s.dusk||0,s.dawn||0);
  const horizon=H*midAt(z);
  const fade=out.createLinearGradient(0,0,0,horizon);
  fade.addColorStop(0,'rgba(210,238,255,0)');
  fade.addColorStop(.55,dusk>.2?'rgba(248,176,178,.32)':'rgba(170,224,244,.25)');
  fade.addColorStop(1,dusk>.2?'rgba(255,212,184,.82)':'rgba(232,248,255,.78)');
  out.globalAlpha=glow;out.fillStyle=fade;out.fillRect(0,0,W,H);out.globalAlpha=1
 }
 drawAurora(out,W,H,s);
 const horizonY=cam.mid*H/h;
 const skySnap=z<110?WindWorld.surface?.captureSky?.(out,W,H,horizonY)||null:null;
 out.drawImage(buf,0,0,W,H);
 if(skySnap){
  const sx=W/w,sy=H/h,stepX=max(4,R(w/48));
  WindWorld.surface.skyReflection(out,skySnap,{
   horizonY,width:W,height:H,alt:z,time:t,wind:we.wind||10,env:s,
   clipPath:c=>{
    c.moveTo(0,H);
    for(let x=0;x<=w;x+=stepX){
     const wx=cam.X+(min(w,x)-w*.5)*(winter?70:78)/cam.f;
     const sh=cam.mid+cam.f*cam.eye/shelfEdge(wx);
     c.lineTo(min(W,x*sx),max(horizonY,min(H,sh*sy)));
    }
    c.lineTo(W,H);c.closePath();
   }
  });
 }
 out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
}

// Native-resolution pixel drawing helpers with lighting-aware opaque tinting (never see-through at night!).
function shadeHex(hex){
 const n0=sky.night||0,du=max(sky.dusk||0,sky.dawn||0),cl=sky.cover||0;
 if(n0<.01&&du<.01&&cl<.01)return hex;
 const v=parseInt(hex.slice(1),16);
 const r0=(v>>16)&255,g0=(v>>8)&255,b0=v&255;
 const ch=(base,i)=>{
  const nDim=1-[.76,.65,.44][i]*n0;
  const gw=du*[.18,-.04,-.14][i];
  return R(min(255,max(0,base*nDim*(1-cl*.20+gw))))
 };
 return '#'+((1<<24)|(ch(r0,0)<<16)|(ch(g0,1)<<8)|ch(b0,2)).toString(16).slice(1)
}
function box(x,y,a,b,color){
 g.fillStyle=shadeHex(color);g.fillRect(R(x),R(y),max(1,R(a)),max(1,R(b)))
}
function oval(x,y,rx,ry,color){
 g.fillStyle=shadeHex(color);ry=max(1,R(ry));
 for(let v=-ry;v<=ry;v++){
  const span=R(rx*sqrt(1-v*v/(ry*ry)));
  g.fillRect(R(x)-span,R(y)+v,2*span+1,1)
 }
}
function shape(x,y,s,points,color,flip=1,angle=0){
 const ca=angle?cos(angle):1,sa=angle?sin(angle):0;
 const verts=[];let lo=h,hi=0;
 for(let i=0;i<points.length;i+=2){
  const px=flip*points[i]*s,py=points[i+1]*s;
  const rx=R(x+px*ca-py*sa),ry=R(y+px*sa+py*ca);
  verts.push([rx,ry]);lo=min(lo,ry);hi=max(hi,ry)
 }
 g.fillStyle=shadeHex(color);
 for(let yy=max(0,lo);yy<min(h,hi);yy++){
  const cuts=[];
  for(let j=0;j<verts.length;j++){
   const [a,b]=verts[j],[u,v]=verts[(j+1)%verts.length];
   if((b>yy)!==(v>yy))cuts.push(R(a+(u-a)*(yy-b)/(v-b)))
  }
  cuts.sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j+=2)g.fillRect(cuts[j-1],yy,max(1,cuts[j]-cuts[j-1]),1)
 }
}
function ring(x,y,r,b,col){
 for(let j=0;j<24;j++){
  const a=j*.262;box(x+r*cos(a),y+b*sin(a),max(1,r*.17),1,col)
 }
}
const dayInk=()=>1-.68*(sky.night||0)-.12*(sky.cover||0);
function mixInk(a,b,f){
 f=max(0,min(32,R(f*32)));
 return (0xff000000|((((a&0xff00ff)*(32-f)+(b&0xff00ff)*f)>>5)&0xff00ff)|
    ((((a&0xff00)*(32-f)+(b&0xff00)*f)>>5)&0xff00))
}
const windX=()=>-sin((weather.direction??270)*Math.PI/180)*((weather.wind||0)+max(0,(weather.gust||0)-(weather.wind||0))*(.5+.5*sin(t*1.9)));

// Fast native pixel buffer for foreground ice floes (lit cleanly with day/dusk/night colors, 100% opaque!).
let floeCanvas,floeSurface,floeData,floePixels;
const inks=new Map();
let lastInkKey=-1;
function beginFloes(){
 const k=R((sky.night||0)*40)+64*R(max(sky.dusk||0,sky.dawn||0)*40)+4096*R((sky.cover||0)*30);
 if(k!==lastInkKey){inks.clear();lastInkKey=k}
 if(!floeCanvas||floeCanvas.width!==w){
  floeCanvas=document.createElement('canvas');floeCanvas.width=w;floeCanvas.height=h;
  floeSurface=floeCanvas.getContext('2d');
  floeData=floeSurface.createImageData(w,h);floePixels=new Uint32Array(floeData.data.buffer)
 }else floePixels.fill(0)
}
function ink32(color){
 let value=inks.get(color);
 if(value===undefined){
  const shaded=shadeHex(color);
  const rgb=parseInt(shaded.slice(1),16);
  value=(0xff000000|(rgb&255)<<16|(rgb&65280)|rgb>>>16)>>>0;inks.set(color,value)
 }
 return value
}
function fPlot(x,y,width,height,ink){
 const lo=max(0,x),end=min(w,x+width);
 if(lo>=end||y>=h||y+height<=0)return;
 for(let j=max(0,y);j<min(h,y+height);j++){
  if(end-lo>8)floePixels.fill(ink,j*w+lo,j*w+end);
  else for(let p=j*w+lo;p<j*w+end;p++)floePixels[p]=ink
 }
}
function fPoly(verts,color){
 const ink=ink32(color);
 let lo=h,hi=0;
 for(let i=0;i<verts.length;i++){const yy=verts[i][1];if(yy<lo)lo=yy;if(yy>hi)hi=yy}
 for(let yy=max(0,R(lo));yy<=min(h-1,R(hi));yy++){
  const xs=[];
  for(let j=0;j<verts.length;j++){
   const [a,b]=verts[j],[u,v]=verts[(j+1)%verts.length];
   if((b>yy)!==(v>yy))xs.push(R(a+(u-a)*(yy-b)/(v-b)))
  }
  xs.sort((a,b)=>a-b);
  for(let j=1;j<xs.length;j+=2)fPlot(xs[j-1],yy,max(1,xs[j]-xs[j-1]+1),1,ink)
 }
}

// Live icy water reflections of the ice shelf, icebergs, peaks, and night aurora shimmer.
function polarWater(){
 const {mid,f,eye,X}=cam,wind=min(1,(weather.wind||0)/62);
 const dark=lut[0*16+6],midSea=lut[1*16+8],glint=lut[7*16+14];
 const auroraGlow=sm(.25,.75,sky.night||0)*(1-(sky.cover||0)*.75);
 const aurInk=0xff96d646;
 const weight=1-sm(10,104,z);
 for(let x=0;x<w;x+=2){
  const wx=X+(x-w*.5)*(winter?70:78)/f;
  const shore=mid+f*eye/shelfEdge(wx);
  if(shore>=h)continue;
  for(let y=max(0,C(shore));y<h;y++){
   const v=(y-shore)/max(1,h-shore),tide=wind*.55+.22;
   const base=mixInk(midSea,dark,.15+.78*v);
   const y0=y*w,soft=sm(0,min(48,3+z*2.5),y-shore);
   const wave=n(x-28*t,y*7.5+9*t,22),spark=n(x+8*t,y*3.4,7.5);
   const yy=R(2*shore-y+wave*(2.2+wind*8.5)*(1+v));
   const refl=yy>0&&yy<h?pix[yy*w+min(w-1,max(0,x+R((wave*7+spark*4)*tide)))]:0;
   let blend=mixInk(base,refl||lut[10*16+10],(refl?.62:.22)*(1-v*.82));
    if(auroraGlow>.06){
     const aurWave=.5+.5*sin(x*.042+t*.14+wave*1.8);
     const aurInkMix=mixInk(0xffb8e048,0xffca6eb0,sm(.55,.95,sin(x*.021-t*.09+wave)));
     const sh=auroraGlow*(.10+.15*aurWave)*(1-v*.68);
     blend=mixInk(blend,aurInkMix,sh);
    }
   const ink=mixInk(blend,wave>.02?glint:dark,abs(wave)*.10+max(0,spark-.66)*.54);
   for(let i=x;i<min(w,x+2);i++)pix[y0+i]=mixInk(pix[y0+i],ink,weight*soft)
  }
 }
}

// Fine polar spindrift blowing off the ice shelf crest + icy mist & distant calving event.
function spindriftAndShelfDetails(){
 const {mid,f,eye,X}=cam;
 const strength=min(1,.22+(weather.wind||0)/42+(weather.snow||0)*.45);
 const sign=windX()<0?-1:1;
 const alpha=1-sm(45,180,z);
 if(alpha<.02)return;
 g.save();
 for(let i=0;i<24;i++){
  const x=F(rand(i+53)*w);
  const wx=X+(x-w*.5)*78/f;
  const d=shelfEdge(wx),k=f/d;
  const rimY=mid+(eye-shelfCrest(wx,d))*k;
  if(rimY<0||rimY>h)continue;
  const drift=((t*(.38+strength*.45)+rand(i+91))%1);
  for(let j=0;j<6;j++){
   g.globalAlpha=alpha*strength*.30*sin(drift*Math.PI)*(1-j/7);
   const dist=(drift*34+j*2.2)*strength;
   box(x+dist*sign,rimY-1-drift*(j*.6+2.5)+sin(j+drift*4),4+dist*.45,1,'#eef8ff')
  }
 }
 if(sky.kind==='fog'||sky.dawn>.2||weather.snow>.25){
  for(let j=0;j<12;j++){
   g.globalAlpha=.07*(1-sm(8,48,z));
   oval((rand(j+211)*w+t*4*sign+w)%w,mid+10+rand(j+107)*16,w*.22,3,'#e4f4fc')
  }
 }
 // Occasional dramatic distant ice-calving plume along the shelf face.
 if(z<45){
  const calvePeriod=940,anchor=420+R((X-420)/calvePeriod)*calvePeriod;
  const off=anchor-X;
  if(abs(off)<95){
   const d=shelfEdge(anchor),k=f/d;
   const cx=w/2+off*k,crestY=mid+(eye-shelfCrest(anchor,d))*k,seaY=mid+eye*k;
   const cyc=((t+anchor*.07)%14+14)%14;
   if(cyc<4.2&&seaY<h+20&&cx>-40&&cx<w+40){
    const s=k/10;
    const vis=1-sm(18,45,z);
    if(cyc<1.3){
     const q=cyc/1.3,fallY=crestY+(seaY-crestY)*q*q;
     g.globalAlpha=vis;
     shape(cx,fallY,s,[-3,-12,3,-10,5,0,-4,2],'#88d2de');
     shape(cx,fallY,s,[-3,-12,0,-11,1,0,-4,1],'#edf7fb');
    }else{
     const q=(cyc-1.3)/2.9;
     g.globalAlpha=(1-q)*vis*.82;
     ring(cx,seaY,(2+q*22)*s,(1+q*4.5)*s,'#dff4fa');
     for(let j=0;j<11;j++){
      const ang=(j/10-.5)*2.1;
      const px=cx+sin(ang)*q*18*s,py=seaY-sin(q*Math.PI)*(6+rand(j+17)*15)*s;
      oval(px,py,(1.6+q*2.6)*s,(1.4+q*2.2)*s,j%3?'#f2faff':'#bce5f2')
     }
    }
   }
  }
 }
 g.restore()
}

// Handcrafted angular polar ice floe (Eisplatte) directly into floePixels.
function drawFloeShape(x,y,rx,ry,seed,rock){
 const thick=max(2,R(rx*.125));
 const pts=8,topV=[],botV=[],subV=[];
 for(let j=0;j<pts;j++){
  const a=j/pts*Math.PI*2+rand(seed+j*13)*.34;
  const rad=.76+rand(seed+j*29)*.34;
  const dx=cos(a)*rx*rad,dy=sin(a)*ry*rad+dx*rock;
  topV.push([x+dx,y-thick+dy]);
  botV.push([x+dx,y+dy]);
  subV.push([x+dx*1.12,y+thick*.55+dy*1.12]);
 }
 fPoly(subV,'#2a6f86');
 fPoly(botV,'#122e46');
 for(let j=0;j<pts;j++){
  const a=topV[j],b=topV[(j+1)%pts],c=botV[(j+1)%pts],d=botV[j];
  if(a[1]>y-thick-ry*.15||b[1]>y-thick-ry*.15){
   const litSide=(a[0]+b[0])*.5<x+rx*.15;
   fPoly([a,b,c,d],litSide?'#b4d5e6':'#759bb6');
  }
 }
 fPoly(topV,'#e8f3f8');
 if(rx>9){
  const hiV=topV.map(([px,py])=>[x+(px-x)*.72-rx*.08,y-thick+(py-(y-thick))*.68-ry*.06]);
  fPoly(hiV,'#f8f6ef');
  for(let j=0;j<min(10,R(rx/4));j++){
   const ux=(rand(seed+j*41)-.5)*rx*1.15;
   const uy=(rand(seed+j*67)-.5)*ry*.95;
   fPlot(R(x+ux),R(y-thick+uy),max(2,R(rx*(.11+rand(seed+j)*.14))),1,ink32(j%3?'#cde0ec':'#a4c2d8'))
  }
 }
}

// Handcrafted pixel-art Sea Lion / Antarctic Fur Seal (Seelöwe) with true 2D-rotated dive!
function drawSeaLion(x,y,s,stage,seed,flip){
 const coat=seed%2?'#4c413d':'#3c3638';
 const lit=seed%2?'#76655c':'#5e5558';
 const belly='#2c2628',snout='#8e7c71';

 if(stage<1){
  const alert=sm(0,1,stage);
  const breathe=sin(t*2.4+seed)*.35;
  const p=(pts,col)=>shape(x,y,s,pts,col,flip,0);
  const dot=(u,v,a,b,col)=>oval(x+flip*u*s,y+v*s,a*s,b*s,col);
  g.save();g.globalAlpha*=.36;oval(x,y+1*s,12*s,2.2*s,'#4d6b85');g.restore();
  p([-14,-1,-9,-3,-7,1,-13,2],belly);
  p([-10,-1,-7,-6,-1,-7-alert*2,6,-6-alert*3.5,10,-2-alert*2,8,1,-8,1],coat);
  p([-8,-3,-5,-6,0,-7-alert*2,6,-6-alert*3,5,-4-alert*1.5,-4,-4],lit);
  p([2,-2-alert,6,-2-alert,9,2,4,2],belly);
  p([-2,-1,2,-2,4,2,0,2],coat);
  const hx=9+alert*2.5,hy=-5-alert*7.5+breathe;
  p([4,-5-alert*2,hx-2,hy-2,hx+3,hy-1,hx+2,hy+3,8,-2],coat);
  dot(hx,hy-1,3.4,2.8,coat);
  dot(hx+.4,hy-1.8,2.2,1.5,lit);
  p([hx+2,hy-2,hx+6.2,hy-1.2-alert*1.2,hx+5.5,hy+.8,hx+2,hy+1],snout);
  dot(hx+1.5,hy-1.8,.8,.8,'#11151d');
 }else if(stage<2){
  // True 2D-rotated graceful diving arc off the ice plate into the water!
  const q=stage-1;
  const ang=flip*(.12+q*.92);
  const p=(pts,col)=>shape(x,y,s,pts,col,flip,ang);
  const ca=cos(ang),sa=sin(ang);
  const rotDot=(u,v,a,b,col)=>{
   const px=flip*u*s,py=v*s;
   oval(x+px*ca-py*sa,y+px*sa+py*ca,a*s,b*s,col);
  };
  // Arched sleek body & tucked flippers (plump and readable, never stretched!)
  p([-11,-1,-6,-5,1,-6,8,-4,11,-1,8,3,0,2,-8,2],coat);
  p([-9,-2,-4,-5,2,-5.5,8,-3.5,5,-1,-5,-1.5],lit);
  p([1,0,-4,4.5,-1,5.5,4,1.5],belly);
  p([-10,-1,-15,-2.5,-15.5,1.5,-10,2],belly);
  p([8,-3.5,13.5,-2,14,1,8.5,2],snout);
  rotDot(9.5,-2.2,.8,.8,'#11151d');
 }
}

// Foreground drifting ice floes (Eisplatten) + reactive Sea Lions jumping into the ocean!
function floesAndSeaLions(){
 if(z>20)return;
 const {mid,f,eye,X}=cam;
 g.save();
 beginFloes();
 const fadeAlt=1-sm(11,20,z); // Solid & opaque at low altitude (tinted by lighting, never see-through at night!)
 const floeAnchors=[];
 const splashes=[];

 const densityBoost=winter?1.22:1;
 for(let row=19;row>=0;row--){
  const d=7.0+row*2.5,k=f/d,range=w*.56/k+4;
  const spacing=row<6?4.9:row<13?6.2:7.6;
  for(let i=F((X-range)/spacing);i<=(X+range)/spacing;i++){
   const seed=i*811+row*1733;
   const u=i*spacing+(rand(seed+19)-.5)*spacing*.62;
   const dd=d+(rand(seed+47)-.5)*1.6;
   if(dd>=shelfEdge(u)-5.0)continue;
   const clump=n(u,dd,15)+.35*n(u,dd,4.5);
   const prob=(.40+.42*clump)*densityBoost*(dd<12?.78:1);
   if(rand(seed+73)>prob)continue;

   const scale=f/dd;
   const behind=X-u;
   const wash=(1-sm(1,10,z))*(1-sm(3,16,abs(dd-17)))*sm(-2,1.5,behind)*(1-sm(1.5,16,behind));
   const bob=sin(t*1.45+seed)*.024+wash*.055*sin(behind*1.1);
   const rock=sin(t*1.7+seed)*.018+wash*.09*sin(behind*1.25);
   const x=w/2+(u-X)*scale;
   const y=mid+(eye+bob)*scale;
   const rx=(.85+rand(seed+113)*1.55)*scale;
   const ry=max(1.2,rx*min(.52,eye/dd+.048));
   if(y-ry*2>h+16||x+rx*1.3<0||x-rx*1.3>w)continue;

   drawFloeShape(x,y,rx,ry,seed,rock);

   if(wash>.14&&rx>8){
    splashes.push({x,y:y-rx*.11,rx,ry,wash,seed});
   }

   if(dd>11&&dd<42&&rx>11&&rand(seed+319)<.135){
    floeAnchors.push({x,y,rx,ry,u,dd,scale,seed,thick:max(2,R(rx*.125))});
   }
  }
 }

 g.globalAlpha=fadeAlt;
 floeSurface.putImageData(floeData,0,0);
 g.drawImage(floeCanvas,0,0);

 for(const sp of splashes){
  g.globalAlpha=fadeAlt*sp.wash*.58;
  ring(sp.x,sp.y+sp.ry*.3,sp.rx*1.18,sp.ry*1.25,'#8cc4d6');
  for(let j=0;j<5;j++){
   const px=sp.x+(rand(sp.seed+j*17)-.5)*sp.rx*1.4-sp.wash*8;
   const py=sp.y-sp.wash*(2+j*1.6);
   box(px,py,2+sp.wash*3,1,'#eef9ff')
  }
 }

 for(const fl of floeAnchors){
  const count=fl.rx>22&&rand(fl.seed+501)<.52?2:1;
  // ONLY sea lions on ice plates close to the glider's flight corridor (~11.5..23.5m depth, low altitude)
  // get startled and dive! Distant sea lions stay peacefully lounging on their ice plates and just glance up.
  const inPath=fl.dd>11.5&&fl.dd<23.5&&z<11;
  const halfVisM=(w*.5)/fl.scale;
  for(let j=0;j<count;j++){
   const flip=j===0?(rand(fl.seed+521)<.55?1:-1):-1;
   const homeX=fl.x+(count===2?(j===0?-fl.rx*.24:fl.rx*.22):0);
   const homeY=fl.y-fl.thick-fl.ry*.12;
   // Trigger timed to visible screen span so approach -> leap -> clipped water plunge -> splash -> swim all happen ON SCREEN!
   const triggerDist=halfVisM*.68+2.2+j*1.6;
   const age=(triggerDist-(fl.u-X))/cr;
   const s=fl.scale/19;
   // Target the open water cleanly past the front-side rim of this ice floe.
   const entryX=fl.x+flip*fl.rx*1.16;
   const waterY=fl.y+fl.ry*.86;

   if(!inPath){
    // Distant sea lion: stays peacefully on the floe, gently lifting its head a bit as the glider passes.
    const curious=age>0&&age<2.4?sin(min(1,age/2.4)*Math.PI)*.42:0;
    g.globalAlpha=fadeAlt;
    drawSeaLion(homeX,homeY,s,curious,fl.seed+j*7,flip);
    continue;
   }

   if(age<0){
    g.globalAlpha=fadeAlt;
    drawSeaLion(homeX,homeY,s,0,fl.seed+j*7,flip);
   }else if(age<.14){
    // Alert! Head snaps up toward the low-flying aircraft.
    g.globalAlpha=fadeAlt;
    drawSeaLion(homeX,homeY,s,age/.14,fl.seed+j*7,flip);
   }else if(age<.66){
    // Athletic lunge off the ice plate that cleanly SUBMERGES below waterY (clipped at the ocean surface — never despawns!).
    const q=(age-.14)/.52; // 0 = launch, ~0.68 = nose pierces waterY, 1.0 = hind flippers slip completely under
    const lx=homeX+(entryX-homeX)*min(1.10,sm(0,.85,q)*1.08);
    const plunge=q<.68?
     homeY+(waterY-homeY)*(q/.68)**1.8-sin((q/.68)*Math.PI)*fl.scale*.52:
     waterY+((q-.68)/.32)*14*s;
    g.save();
    if(q>.48){
     g.beginPath();g.rect(0,0,w,R(waterY+1));g.clip();
    }
    g.globalAlpha=fadeAlt;
    drawSeaLion(lx,plunge,s,1+min(.99,q*1.05),fl.seed+j*7,flip);
    g.restore();

    // Splash erupts the moment the nose breaks waterY (q >= 0.58), overlapping the submerging tail!
    if(q>=.58){
     const sq=(q-.58)/.42;
     g.globalAlpha=fadeAlt*.94;
     ring(entryX,waterY,(3+sq*10)*s,(1.1+sq*2.9)*s,'#e6f8ff');
     for(let d0=0;d0<8;d0++){
      const spread=(d0-3.5)*sq*2.6*s;
      const up=sin(sq*Math.PI*.85)*(8+rand(fl.seed+d0*13)*8)*s;
      box(entryX+spread,waterY-up,max(1,1.8*s),max(1,1.8*s),d0%2?'#f8fdff':'#94d9ea')
     }
    }
   }else{
    // After plunging in: lingering splash rings + sleek dark sea lion head & back visibly swimming away with a pale V-wake!
    const swimT=age-.66;
    if(swimT<1.2){
     const q=swimT/1.2;
     g.globalAlpha=fadeAlt*(1-q)*.84;
     ring(entryX,waterY,(12+q*16)*s,(3.8+q*3.8)*s,'#d2f1fc');
     if(q<.35){
      const dq=q/.35;
      for(let d0=0;d0<6;d0++){
       const spread=(d0-2.5)*(1+dq)*2.9*s;
       const up=(1-dq)*(5+d0%3*2.2)*s;
       box(entryX+spread,waterY-up,max(1,1.5*s),max(1,1.5*s),'#e6f8ff')
      }
     }
    }
    if(swimT>.08&&swimT<3.4){
     // Visible swimming sea lion gliding away through the polar channel with a bright V-wake!
     const sw=swimT-.08;
     const swimX=entryX+flip*(3+sw*16)*s;
     const swimY=waterY+sin(t*3.8+fl.seed)*.8*s;
     const fadeOut=1-sm(2.4,3.3,sw);
     if(swimX>-30&&swimX<w+30){
      g.globalAlpha=fadeAlt*fadeOut*.62;
      box(swimX-flip*9*s,swimY,9*s,1,'#bce8f5');
      box(swimX-flip*13*s,swimY+1.6*s,8*s,1,'#84c2d6');
      box(swimX-flip*13*s,swimY-1.3*s,7*s,1,'#84c2d6');
      g.globalAlpha=fadeAlt*fadeOut;
      oval(swimX,swimY-.5*s,4.6*s,1.7*s,'#232022');
      oval(swimX+flip*3.5*s,swimY-2.0*s,2.3*s,1.9*s,'#3a3332');
      oval(swimX+flip*4.6*s,swimY-2.3*s,.65*s,.65*s,'#11151d');
     }
    }
   }
  }
 }
 g.restore()
}

// Handcrafted pixel-art Emperor Penguin sprite with crisp outline contrast (readable against sky, clouds & snow!).
function drawPenguin(x,y,s,angle,walk,flip=1){
 const p=(pts,col)=>shape(x,y,s,pts,col,flip,angle);
 const ca=angle?cos(angle):1,sa=angle?sin(angle):0;
 const rotDot=(u,v,a,b,col)=>{
  const px=flip*u*s,py=v*s;
  oval(x+px*ca-py*sa,y+px*sa+py*ca,a*s,b*s,col);
 };
 const step=sin(walk);
 if(abs(angle)<.2){
  box(x-1.8*s+step*s,y-.8*s,2.2*s,1.2*s,'#2b333e');
  box(x+.5*s-step*s,y-.8*s,2.2*s,1.2*s,'#2b333e');
 }
 // Full solid dark silhouette backing so the white belly NEVER vanishes into white snow or clouds!
 p([-3.6,-.8,-4.5,-6,-3.4,-11.5,-1,-14.5,2.3,-14,3.7,-10,3.5,-4,2,-.8,-2.2,-.8],'#162230');
 // Crisp cream-white belly framed cleanly inside the dark outline
 p([-.4,-1.6,-1.1,-6.4,-.2,-10.2,2.1,-9.8,2.6,-5.6,1.6,-1.6],'#f4f7f9');
 // Subtle cool-blue chest shadow rim on the leading edge
 p([2.1,-9.6,2.9,-5.6,2.2,-1.8,1.5,-1.8,2.2,-5.6,1.6,-9.6],'#8aa4bc');
 // Golden-amber Emperor neck patch
 p([.4,-10.6,2.4,-10.2,2.5,-8.6,.6,-9.2],'#f2b546');
 // Dark flipper
 p([-1.2,-9.5,-3.6,-5.2+step*1.3,-2.2,-4.4+step*1.3,.5,-8.2],'#243547');
 // Head, orange-tipped beak & bright eye
 rotDot(.5,-12.6,2.2,2.1,'#141e2b');
 p([2,-13.2,5.3,-12.2,2,-11.5],'#e89a38');
 rotDot(1.3,-13.0,.55,.55,'#eef6fa');
}

// Penguin colonies standing pixel-exact ON TOP of the ice-shelf rim, with cliff-diving penguins plunging cleanly into the sea!
function penguins(){
 if(z>32)return;
 const {mid,f,eye,X}=cam;
 g.save();
 const fadeAlt=1-sm(14,32,z);
 const period=96;
 // Helper: get exact pixel-top Y of the ice cliff rim so penguins ALWAYS stand ON the ice, never sunk inside it!
 const rimYAt=(scrX,fallbackY)=>{
  const xi=min(w-1,max(0,R(scrX)));
  const st=shelfTop[xi];
  return st>0?st:fallbackY;
 };

 for(let anchor=35+R((X-35)/period)*period-period;anchor<=X+120;anchor+=period){
  const off=anchor-X;
  if(abs(off)>115)continue;
  const d=shelfEdge(anchor)+1.2,k=f/d;
  const cliffY=mid+(eye-shelfCrest(anchor,d))*k;
  const seaY=mid+eye*k;
  if(cliffY>h+20||seaY<0)continue;
  const s=k/16;
  const colony=4+F(rand(anchor+17)*4);

  for(let j=0;j<colony;j++){
   const ux=anchor+(j-(colony-1)*.5)*2.2+sin(t*.7+j*2.3+anchor)*.32;
   const ud=shelfEdge(ux)+1.4,uk=f/ud;
   const px=w/2+(ux-X)*uk;
   if(px<-24||px>w+24)continue;
   const py=rimYAt(px,mid+(eye-shelfCrest(ux,ud))*uk);
   g.globalAlpha=fadeAlt;
   g.save();g.globalAlpha=fadeAlt*.30;oval(px,py,3.2*s,.9*s,'#5d7d9a');g.restore();
   drawPenguin(px,py,uk/16,sin(t*4+j*1.7)*.05,t*5+j*2,j%2?1:-1);
  }

  // Two staggered cliff-diving penguins per colony: waddle along top -> lean over -> dive -> clip into water -> splash & swim!
  for(let dIdx=0;dIdx<2;dIdx++){
   const cycle=8.4+dIdx*2.1;
   const phase=((t+anchor*.11+dIdx*4.0)%cycle+cycle)%cycle;
   const lipX=anchor+(dIdx===0?5.5:-4.8);
   const lipD=shelfEdge(lipX)+.6,lk=f/lipD;
   const lipScrX=w/2+(lipX-X)*lk;
   const lipY=rimYAt(lipScrX,mid+(eye-shelfCrest(lipX,lipD))*lk);
   const waterD=lipD-4.5,wk=f/waterD;
   const landX=w/2+(lipX+(dIdx===0?3.8:-3.4)-X)*wk;
   const landY=mid+eye*wk;
   const dir=dIdx===0?1:-1;

   if(phase<1.8){
    const q=phase/1.8;
    const wx=lipScrX-dir*(1-q)*13*s;
    const wy=rimYAt(wx,lipY);
    g.globalAlpha=fadeAlt;
    drawPenguin(wx,wy,lk/16,sin(t*7+dIdx)*.08,t*9,dir);
   }else if(phase<2.25){
    const q=(phase-1.8)/.45;
    g.globalAlpha=fadeAlt;
    drawPenguin(lipScrX,lipY,lk/16,dir*q*.42,0,dir);
   }else if(phase<3.75){
    // Arc off the cliff rim and submerge cleanly below landY (clipped at ocean surface!).
    const q=(phase-2.25)/1.50; // ~0.82 hits landY, 0.82..1.0 slips under the water
    const dx=lipScrX+(landX-lipScrX)*min(1.06,q/.85);
    const dy=q<.82?
     lipY+(landY-lipY)*(q/.82)**2-sin((q/.82)*Math.PI)*lk*1.2:
     landY+((q-.82)/.18)*12*(wk/16);
    const sc=(lk+(wk-lk)*min(1,q/.82))/16;
    g.save();
    if(q>.72){g.beginPath();g.rect(0,0,w,R(landY+1));g.clip()}
    g.globalAlpha=fadeAlt;
    drawPenguin(dx,dy,sc,dir*(.42+min(1,q)*1.85),0,dir);
    g.restore();
    if(q>=.78){
     const sq=(q-.78)/.22;
     g.globalAlpha=fadeAlt*.9;
     ring(landX,landY,(2+sq*8)*sc,(.7+sq*2.2)*sc,'#e2f7ff');
     for(let j=0;j<6;j++){
      const sx=landX+(j-2.5)*sq*2.6*sc;
      const sy=landY-sin(sq*Math.PI*.85)*(6+j%3*3.5)*sc;
      box(sx,sy,max(1,1.4*sc),max(1,1.6*sc),j%2?'#f4fcff':'#94d4e6')
     }
    }
   }else if(phase<5.8){
    const q=(phase-3.75)/2.05;
    const sc=wk/16;
    if(q<.65){
     const rq=q/.65;
     g.globalAlpha=fadeAlt*(1-rq)*.82;
     ring(landX,landY,(9+rq*13)*sc,(2.8+rq*3.2)*sc,'#dcf6ff');
    }
    // Tiny penguin head resurfacing and swimming away in the dark polar channel!
    if(q>.18){
     const sw=(q-.18)/.82;
     const sx=landX+dir*sw*16*sc;
     g.globalAlpha=fadeAlt*(1-sm(.65,1,sw));
     oval(sx-dir*3*sc,landY,3.5*sc,.8*sc,'#9ed4e4');
     oval(sx,landY-1.1*sc,1.6*sc,1.4*sc,'#182432');
    }
   }
  }
 }
 g.restore()
}

// Graceful white Snow Petrels gliding low over the channel — with foreground birds IN FRONT of the glider!
function drawPetrel(x,y,s,phase,darkWing){
 const flap=sin(phase);
 const p=(pts,col)=>shape(x,y,s,pts,col);
 const body='#f4f8fb',shade=darkWing?'#9eb8cc':'#bfd6e4';
 const farTipY=-7-flap*11,nearTipY=3+flap*12;
 p([-1,-1,-8,farTipY*.5,-16,farTipY,-10,farTipY*.35,-3,1],shade);
 p([-10,1,-4,-2,6,-1,9,0,5,2,-5,2],body);
 p([0,0,-5,nearTipY*.55,-14,nearTipY,-7,nearTipY*.4,3,0],body);
 p([0,1,-5,nearTipY*.55+1,-13,nearTipY+1,-6,nearTipY*.45+1,2,1],shade);
 box(x+7*s,y-.8*s,2.5*s,1,'#1a2634');
 box(x+5.5*s,y-1.2*s,1*s,1,'#141e29');
}

function petrels(frontPass){
 if(z>=24)return;
 const {X,eye,mid,f}=cam;
 const period=360,anchor=160+R((X-160)/period)*period,offset=anchor-X;
 if(offset>85||offset<-130)return;
 g.save();
 const fadeAlt=1-sm(9,24,z);
 for(let j=0;j<4;j++){
  const d=j===1?12.2:22+j*7.5;
  if((d<17)!==frontPass)continue;
  const k=f/d;
  const travel=t*(11.5+j*1.6);
  const bx=w/2+(offset+(j-1.5)*9.5-sin(t*.4+j)*4+((travel%140)-70)*.35)*k;
  const altBird=1.6+j*.95+.38*sin(t*2.1+j*1.7);
  const by=mid+(eye-altBird)*k;
  const axis=mid+eye*k;
  if(bx<-80||bx>w+80||by<-60||by>h+60)continue;
  if(!frontPass&&axis<h){
   g.save();g.globalAlpha=.20*fadeAlt;
   oval(bx,axis+max(2,axis-by)*.45,5*k/24,1.2*k/24,'#a8cadc');
   g.restore()
  }
  g.globalAlpha=fadeAlt;
  drawPetrel(bx,by,k/24,t*(6.2+j*.7)+j*1.9,j%2===0);
 }
 g.restore()
}

// Rare iconic polar channel encounters: Orca pair or breaching/sounding Humpback Whale!
function whales(){
 if(z>38)return;
 const {X,mid,f,eye}=cam;
 const period=760,anchor=310+R((X-310)/period)*period,off=anchor-X;
 if(abs(off)>115)return;
 const d=52,k=f/d,seaY=mid+eye*k;
 if(seaY>h+30||seaY<0)return;
 const fadeAlt=1-sm(16,38,z);
 const isOrca=abs(R(anchor/period))%2===0;
 const s=k/16;
 g.save();
 if(isOrca){
  for(let j=0;j<2;j++){
   const swim=(t*2.6+j*12)%60-30;
   const ox=w/2+(off+swim+(j?-7:0))*k;
   const oy=seaY+(j?2:0);
   if(ox<-60||ox>w+60)continue;
   const bob=sin(t*1.9+j*2.4);
   const dive=max(0,bob);
   if(dive<.08)continue;
   g.globalAlpha=fadeAlt*.68;
   ring(ox,oy,15*s*dive,2.2*s,'#a7d9e8');
   g.globalAlpha=fadeAlt;
   const rise=dive*s;
   shape(ox,oy,s,[-14,0,-9,-3*dive,0,-4.5*dive,10,-3*dive,14,0],'#101822');
   shape(ox,oy,s,[-2,-3.5*dive,0,-14*dive*(j?.72:1),3.5,-3.5*dive],'#0e1620');
   shape(ox,oy,s,[-5,-2.5*dive,-1,-3.6*dive,-2,-1.2*dive],'#c8dbe6');
   oval(ox+8.5*s,oy-1.8*rise,2.1*s,.8*s,'#eef6fa');
  }
 }else{
  const wx=w/2+off*k;
  const cyc=((t+anchor*.05)%13+13)%13;
  if(wx>-80&&wx<w+80){
   if(cyc<4.5){
    const q=sin(cyc/4.5*Math.PI);
    g.globalAlpha=fadeAlt*.6;ring(wx,seaY,22*s*q,2.8*s,'#9fd0e2');
    g.globalAlpha=fadeAlt;
    shape(wx,seaY,s,[-20,0,-11,-4*q,2,-5.5*q,15,-3.5*q,21,0],'#182534');
    shape(wx,seaY,s,[-14,-1*q,-4,-4.5*q,8,-3.5*q,2,-2*q],'#344a62');
    if(cyc>.6&&cyc<3.2){
     const bq=(cyc-.6)/2.6;
     g.globalAlpha=fadeAlt*(1-bq)*.72;
     for(let i=0;i<10;i++){
      const u=i/9;
      const spread=(u*6+bq*5)*s*(i%2?1:-1);
      oval(wx+9*s+spread,seaY-(5+u*22+bq*8)*s,(1.4+u*2.6)*s,(1.5+u*2)*s,'#ebf7fc')
     }
    }
   }else if(cyc<8.2){
    const q=sin((cyc-4.5)/3.7*Math.PI);
    g.globalAlpha=fadeAlt*.65;ring(wx-6*s,seaY,18*s*q,2.5*s,'#b4e0ee');
    g.globalAlpha=fadeAlt;
    const fy=seaY-14*s*q;
    shape(wx-6*s,seaY,s,[-3,0,-2,-13*q,2,-13*q,3,0],'#162332');
    shape(wx-6*s,fy,s,[0,1,-13,-4,-16,-1,-7,4,0,2,7,4,16,-1,13,-4],'#14212e');
    shape(wx-6*s,fy,s,[0,2,-9,-1,-5,3,0,2,5,3,9,-1],'#c5dce8');
   }
  }
 }
 g.restore()
}

// Glider shadows, real-time polar ocean reflections, icy wake & foreground wildlife layers.
let aircraft,front,foreground;
function plane(c,x,y,time,f,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>100){Kilimanjaro.plane(c,x,y,time,f,...args);return}
 if(!aircraft)aircraft=document.createElement('canvas');
 if(aircraft.width!==W||aircraft.height!==H){aircraft.width=W;aircraft.height=H}
 const ac=aircraft.getContext('2d');ac.clearRect(0,0,W,H);
 Kilimanjaro.plane(ac,x,y,time,f,...args);
 const low=1-sm(.25,11,z),px=w*x/W,py=h*y/H,ground=cam.mid+cam.f*cam.eye/(18+z*2.1);

 c.save();c.imageSmoothingEnabled=false;
 const back=g;
 if(!foreground){foreground=document.createElement('canvas');front=document.createElement('canvas')}
 if(foreground.width!==w||foreground.height!==h){foreground.width=front.width=w;foreground.height=front.height=h}
 g=foreground.getContext('2d');g.clearRect(0,0,w,h);g.save();g.imageSmoothingEnabled=false;

 if(z<=WindWorld.surface.CURVES.shadowMaxAlt){
  const [pitch=0,roll=0,yaw=0,force=0,profile=0,pulse=0,zoom=1]=args;
  const k=min(w*.0032,h*.0057)*zoom;
  const clipTop=max(0,C(cam.mid)+1);
  const surfEnv={night:sky.night||0,cover:sky.cover||0,dusk:max(sky.dusk||0,sky.dawn||0),wind:weather.wind||0,rain:weather.rain||weather.snow||0};
  const surfCam={focal:cam.f,horizon:cam.mid,clipTop,width:w,height:h};
  WindWorld.surface.reflection(g,aircraft,{
   x:px,surfaceY:ground,aircraftY:py,alt:z,scale:k,time:t,env:surfEnv,...surfCam
  });
  WindWorld.surface.shadow(g,{
   material:'water',x:px,surfaceY:ground,aircraftY:py,alt:z,scale:k,
   time,f,pitch,roll,yaw,force,profile,pulse,env:surfEnv,...surfCam
  });
  WindWorld.surface.waterWake(g,{
   x:px,surfaceY:ground,alt:z,scale:k,time:t,env:surfEnv,palette:'ice',...surfCam
  });
 }
 g.restore();

 whales();
 penguins();
 petrels(false);
 floesAndSeaLions();

 c.drawImage(foreground,0,0,W,H);
 c.drawImage(aircraft,0,0);

 if(z<24){
  g=front.getContext('2d');g.clearRect(0,0,w,h);
  petrels(true);
  c.drawImage(front,0,0,W,H)
 }
 g=back;c.restore()
}

function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset('snow');
 if(on&&(!live||playing&&!wasPlaying))clock=0;
 else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing;still=paused
}

const api={
 revision:REVISION,
 season,
 get winter(){return winter},
 reset,
 update,
 close,
 midAt,
 cameraEye,
 shelfEdge,
 cloudBand,
 cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,
 scene,
 plane,
 get time(){return clock},
 framing:(f,playing,dt)=>WindWorld.camera.framing(f,playing,dt,'snow')
};
if(window.Horizons043)window.Horizons043.snow=api;
return api;
})();
