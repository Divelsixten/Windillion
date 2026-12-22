/* Windillion 0.4.41 · Evergreen valley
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
const REVISION='0.4.41';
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
let lastAlt=0,lastLight={},lastViewW=640,lastViewH=360,lastViewer=false,lastWaterY=0,lastBankY=0;
let riverMask=null,bankLine=null,smoothBank=null;
const planeBuf=make(1,1),planeCtx=planeBuf.getContext('2d',{willReadFrequently:true});
const reflectionBuf=make(1,1),reflectionCtx=reflectionBuf.getContext('2d');
const shadeBuf=make(350,154),shadeCtx=shadeBuf.getContext('2d');
const riverDrops=Array.from({length:20},()=>({cycle:null,amount:0,seed:0}));
let lastDropTime=-1;
function resetDrops(){
 lastDropTime=-1;
 for(const d of riverDrops){d.cycle=null;d.amount=0}
}
const wavePeriod=4096/(2*PI),waveLUT=Float32Array.from({length:4096},(_,i)=>sin(i/wavePeriod));

// The first climb fixes a single world position for the cliff.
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

// Shadow, canopy, forest floor, water, bank, rock, ice, snow and timber.
const PAINTS=[
 [19,43,48],[25,63,63],[34,78,73],[46,96,81],[72,115,86],[36,75,80],
 [84,112,70],[119,142,80],[151,160,89],[53,94,103],
 [24,75,99],[32,105,125],[49,145,151],[183,224,219],
 [175,160,127],[99,105,94],[33,56,68],[58,77,90],[91,107,115],[146,147,134],
 [48,76,59],[83,113,73],[110,190,206],[193,231,239],[245,250,250],
 [251,249,223],[110,139,173],[168,196,211],[120,84,56],[94,50,42],[142,124,96],[20,40,54]
];
const paintTable=new Uint32Array(64*32*32);
let lutKey='';
function rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark){
 const key=`${fogR|0},${fogG|0},${fogB|0},${R(snowAmt*10)},${R(wetDark*10)}`;
 if(key===lutKey)return;
 lutKey=key;
 for(let fog=0;fog<64;fog++){
  const f=fog/63;
  const fm=f;
  for(let m=0;m<32;m++){
   const src=PAINTS[m];
   const isWater=(m>=10&&m<=13)||(m>=22&&m<=24);
   const isFoliage=(m>=0&&m<=5)||m===9;
   const isCliff=(m>=16&&m<=21);
   const dust=snowAmt*(isFoliage?.43:m===6||m===7||m===8?.56:isCliff?.18:0);
   const wet=isWater?1:(1-wetDark*(isCliff?.22:.10));
   for(let sh=0;sh<32;sh++){
    const a=sh-15;
    const v=1+a*(m>=25&&m<=27?.014:.030);
    let r=(src[0]*v+a*1.7)*wet;
    let gr=(src[1]*v+a*.85)*wet;
    let b=(src[2]*v-a*.65)*wet;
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
rebuildLUT(142,184,204,0,0);

// The event fixes one coordinate for the whole flight. Only the observer moves.
const speed=20, railLevel=34, bridgeA=174, bridgeB=442, portal=1195;
const route=u=>362+58*sin((u-303)*.004)+.093*u+max(0,u-490)**2*.00126;
const river=x=>21+6*sin(x*.017)+4*sin(x*.032);
const halfRiver=x=>63+5*sin(.035*x+1)+3*sin(.091*x);
const CABIN_STEP=300;
function cabinSpec(slot){
 const s=slot*1453+91;
 const wx=slot*CABIN_STEP+48+(slot===0?0:(rand(s)-.5)*46);
 const wd=river(wx)+halfRiver(wx)+6.8+(slot===0?0:rand(s+1)*1.6);
 return {wx,wd,seed:s};
}
// A slight skew shows the lip in profile. Retreat at either bank opens a notch.
const lip=d=>.17*(d-21)-.60*max(0,-d-25)-.54*max(0,d-94)
    +2.5*tNoise(d,8,17)+sm(86,280,d)*44*tNoise(d,100,140);
let preview=null,previousZ=null,reduced=false;
function reveal(age){return sm(.28,4.68,age)}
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
 return hold+(climb-min(48,climb)-PLATEAU_Y*sm(250,1500,climb))*sm(7.95,11,age);
}
function enfCamera(w,h,z,time,anchor,viewer){
 const age=viewer&&preview?preview.age:transitionT;
 const near=close(z),focus=WindWorld.lens(w,h),mid=h*(.25+.21*near);
 const eye=cameraEye(z,time,viewer),offset=15+692*reveal(age);
 const limit=WindWorld.horizon(eye);
 return {w,h,near,focus,mid,eye,offset,limit,horizon:mid+focus*2*limit/R2,
   along:time*CRUISE,age,baseCliffX:anchor};
}

// Static depth slices, with finer sampling in the distant mountain belt.
function makeRows(){
 const list=[];
 for(let d=-550;d<740000;){
  const dx=d<2200?max(.67,(d+705)/800):max(3.6,(d+420)/560);
  const prepareAt=d>870&&d<CLIFF_DISSOLVE_MAX?
     .012+.19*Math.log(d/870)/Math.log(CLIFF_DISSOLVE_MAX/870):0;
  list.push({d,dx,rim:lip(d),prepareAt,pending:false,valleyAxis:320+440*sin(d*.0014)+180*sin(.003*d+2.1),first:1,last:0,high:-1e9,
   h:new Float32Array(BAND_SIZE),col:new Uint8Array(BAND_SIZE),
   shade:new Int8Array(BAND_SIZE),detail:new Uint8Array(BAND_SIZE)});
  d+=d<0?max(1.3,-d*.032)
    :(d+18)*(d<70?.046:d<180?.020:d<2800?.0115:d<16200?.0065:d<70000?.0039:.0067);
 }
 return list;
}
let rows=null;
function invalidateNearCliff(key,age){
 if(key===cacheCliffKey)return;
 const firstReveal=cacheCliffKey===null&&key!==null;
 cacheCliffKey=key;
 for(const r of rows){
  if(r.d>CLIFF_DISSOLVE_MAX)break;
  // The distant valley is behind the plateau during the opening frames.
  // Spread work over the initial 0.2 s before the camera pulls back.
  r.pending=key!==null&&age<r.prepareAt;
  if(firstReveal&&r.pending)continue;
  if(firstReveal&&r.d>=0&&r.d<850){
   // Reuse upstream samples. Only the rim and downstream cells change.
   r.last=min(r.last,F((key+r.rim-76)/r.dx));
   if(r.last>=r.first)continue;
  }
  r.first=1;r.last=0;r.high=-1e9;
 }
}

// Connected Pacific Northwest mountain ranges, glacial valleys, continuous river-waterfall-lake
// hydrology, and natural shoreline railway integration.
const summits=[
 [-9650,16100,1820,.42,.09],[-7380,12700,1790,.51,-.14],
 [-6480,14120,2035,.66,.22],[-5400,13120,1580,.59,.28],
 [-4240,12500,1685,.71,-.16],[-3290,14300,1545,.55,.12],
 [-2500,16650,1530,.39,-.32],[260,17200,1290,.29,.14],
 [2590,15300,1960,.51,-.16],[3820,13800,2110,.60,.27],
 [4640,14500,1850,.50,.14],[5610,12570,1770,.46,.12],
 [6730,11800,1280,.37,-.22],[8060,15020,1700,.43,.14]
];
function samplePoint(r,i,anchor){
 const p=i&MASK,d=r.d,x=i*r.dx,id=i*31+R(d*7)*97+13;
 const grain=rand(id),active=anchor!==null&&d<=CLIFF_DISSOLVE_MAX,u=active?x-anchor:x;
 const brink=active?r.rim-u:1e6;
 let h=0,tone=2,bias=0,prop=0;

 // Evaluate upper river coordinates & check whether we sit on the plateau or stepped headland shoulder
 const rCenter=d<850?river(x):0,rHalf=d<850?halfRiver(x):0;
 const bank=d<850?abs(d-rCenter)-rHalf-2.6*tNoise(x,d,13):Infinity;
 // Recessed banks leave the falling water clear of the rock.
 const front=d<0?-112+22*tNoise(x,17,48)+13*tNoise(x,11,110):-112;
 const flankShoulder=active&&d<850&&d>front&&bank>8&&brink<=0&&brink>-44;
 if(d<850&&brink>0&&d>front){
  const shelf=1-sm(290,850,d);
  const raw=fbm(x+163,d,115),patch=fbm(x+83,d-231,55);
  h=PLATEAU_Y*shelf;
  if(bank<0){
   const nearLip=active?sm(64,0,brink):0;
   const lipDrop=nearLip*nearLip*2.0;
   h=max(0,h-lipDrop);
   tone=nearLip>.55?13:(bank>-9||nearLip>.35?12:bank>-24?11:10);
   bias=R(nearLip*3.5);
  }else{
   const trees=bank>10&&brink>6&&d>-25;
   const rimBevel=active?sm(0,14,brink):1;
   h+=(1.8+max(0,raw+.34)*16+patch*4.5+sm(120,600,d)*(72+95*raw))*sm(0,36,bank)*rimBevel+min(2.1,bank*.35)*rimBevel;
   if(d<0){
    h=PLATEAU_Y+min(3,bank*.11)+.45*patch;
    if(bank>11&&brink>24&&d>front+5&&grain<.014)prop=1+F(rand(id+5)*3);
   }
   tone=bank<3.2?(patch>0?14:15):bank<9.5?6:patch>.26?7:raw>.12?3:1;
   bias=R(patch*4.5+raw*2.5+(grain-.5)*2);
   if(bank<5.5&&grain>.914&&d>0)prop=4;
   else if(bank>4&&bank<33&&d>0&&grain>.965)prop=10;
   else if(trees&&grain<min(.13,(patch>.23?.001:patch<-.08?.016:.008)*r.dx*max(1,(d+18)*.016)))prop=1+F(rand(id+2)*3);
   if(trees&&bank<17&&grain>.984)prop=4;
   if(bank>=7&&bank<12&&d>20&&grain>.998)prop=7;
   // Natural leveled shoreline clearing for 3D lakeside log cabins (frames cabin with conifers behind & flanking)
   if(d>24&&d<185&&bank>=0&&bank<32&&brink>24){
    const c=cabinSpec(R((x-48)/CABIN_STEP));
    const cdx=abs(x-c.wx),cdd=d-c.wd;
    if(cdx<11.5&&cdd>-7.0&&cdd<14.2){
     const pad=1-sm(7.5,11.5,cdx)*sm(9.5,14.2,max(0,cdd));
     h=h*(1-pad)+(PLATEAU_Y+1.35)*pad;
     if(cdx<8.8&&cdd>-6.2&&cdd<12.6){
      prop=cdd<-3.8&&grain>.92?4:0;
      if(cdd<0&&bank<6.5)tone=patch>0?14:15;
     }
    }
   }
  }
  if(brink<7&&bank>0&&grain<.045&&d>0)prop=4;
  // Identify the entire plateau rim and cliff face for wallInk rendering
  if(d<490)prop|=128;
 }else if(flankShoulder){
  // Sculpted granite buttress & scree slope stepping naturally down from the forested cliff flanks
  const dropFrac=sat(-brink/44);
  const shelf=1-sm(290,850,d);
  const crag=fbm(x+61,d-27,28);
  const stepCurve=(.10+.35*sm(19,98,bank))*(1-sm(0,1,dropFrac));
  h=max(0,PLATEAU_Y*shelf*stepCurve+crag*18*(1-dropFrac));
  if(h<3.2){
   h=0;tone=10;bias=R(2*crag);
  }else if(dropFrac>.78){
   tone=crag>.14?15:17;bias=R(3*crag+(grain-.5)*1.5);
   if(grain>.955)prop=4;
  }else{
   tone=crag>.22?18:crag>-.12?17:20;
   bias=R(3.5*crag+(grain-.5)*2);
   if(stepCurve>.18&&crag>.12&&grain<.020*r.dx)prop=1+F(rand(id+5)*3);
  }
  // Keep wallInk active across the entire stepped rocky buttress so vertical drops stay textured
  if(d<490&&h>3.5)prop|=128;
 }else{
  // Keep wavelengths fixed in world space. Changing noise frequency with
  // depth bends the range into streaks as the camera gains height.
  const broad=tNoise(x+951,d,4600),n=tNoise(x+94,d-611,1150);
  const fine=tNoise(x+21,d+43,380),grove=tNoise(x+36,d,105);
  const valleyAxis=r.valleyAxis;
  const shoulder=sm(110,1500,abs(x-valleyAxis));
  const foothills=65+55*n+37*fine+7*grove+shoulder*(103+77*broad);
  const foothillBand=sm(900,3200,d);
  const foot=max(16,50+46*n+23*fine+11*grove)*(1-foothillBand)+foothills*foothillBand;
  const divide=sm(2300,7000,d)*(155+200*shoulder+210*broad+134*n+39*fine);
  h=max(6,foot+divide);
  if(d>5900){
   const ramp=sm(5900,14200,d);
   const lowSaddle=345+290*broad+208*n+88*fine;
   h+=ramp*lowSaddle;
   if(d<24100){
    // A saddle near the glider flanked by glacial cirques to east and west.
    // Ribs fan out from each summit towards the valley.
    const col=mod(x+10400,20800)-10400;
    let high=0;
    for(const p of summits){
     const dz=d-p[1],depth=abs(dz)*.83;
     if(depth>4800)continue;
     let ax=col-p[0]+p[4]*dz;
     if(ax>10400)ax-=20800;else if(ax< -10400)ax+=20800;
     const lateral=abs(ax);
     const bevel=max(lateral,depth)+.42*min(lateral,depth);
     const peak=p[2]-p[3]*bevel;
     if(peak<high-100)continue;
     const gully=tNoise(ax+.25*dz+64*fine,d*.38,320);
     high=max(high,peak-abs(gully)*194*sm(0,900,bevel));
    }
    if(high>0)h=max(h,high+65*fine+24*grove+38*tNoise(x,d,170));
   }
   if(d>16400){
    // Wide valleys and long ranges at altitude. Only use detail the
    // current depth strip can resolve, even beyond the 100 km mark.
    const warp=3800*tNoise(x+6340,d-2100,25000);
    const axis=x+.41*d+warp;
    const shield=tNoise(axis+23090,d-8760,21800);
    const range=tNoise(axis-3619,d*.57,9200);
    const spur=tNoise(axis+1080*range,d+1200,3970);
    const rib=tNoise(axis+539,d*.79,1850)*(1-sm(63000,192000,d));
    const local=tNoise(x-90,d+71,790)*(1-sm(31000,106000,d));
    const big=sm(-.56,.43,shield+.38*range);
    const faces=1-abs(range+.19*spur);
    const top=396+big*(2130*faces**2+325*spur+250*rib+135*local);
    const basin=abs(tNoise(x+warp+625,d-943,13700)+.061*spur);
    const shore=sm(.022+.08*(1-big),.30,basin);
    const plain=165+104*spur+78*range+45*rib;
    const z=max(0,plain+top)*shore;
    h+=(z-h)*sm(16400,28800,d);
   }
  }

  let bankDistance=500;
  if(active){
   const line=route(u),delta=d-line;
   const outletShift=68*sin(delta*.0032)+22*sin(delta*.009);
   const stream=abs(u-301-outletShift)-(87+15*sin(.019*d)+grove*15);
   const meander=301+68*sin((d-400)*.0032)+22*sin((d-400)*.009)+200*sm(1350,2900,d)*sin(.004*d);
   const course=stream+(abs(u-meander)-(78-30*sm(1000,3300,d)+27*fine)-stream)*sm(910,1410,d);
   const shore=max(delta+72+25*grove+18*fine+17*tNoise(x+220,d,46),-d-255+78*grove+52*sin(u*.009),
       u-1260-142*fine-82*grove-130*sin(.009*d+.3)-28*tNoise(x-4,d,42),
       -u-245+grove*50);
   const pool=(Math.hypot((u-265)*.90,(d-2470)*.66)-202+35*fine+20*grove);
   const water=min(shore,course+max(0,d-2400)*.34,pool);
   bankDistance=max(0,-water);
   const valley=1-sm(2850,CLIFF_DISSOLVE_MAX,d);
   const smooth=sm(0,168+44*grove,water);
   let local=max(28+16*grove,h)*smooth;
   // Natural shoreline railway grade: gentle sloped bank with stone riprap along water
   if(u<portal&&u>-560){
    const gap=sm(-19,20,max(bridgeA-u,u-bridgeB));
    if(gap>.01){
     const bankRise=sm(-124-21*grove,-17,delta);
     const innerBlend=1-sm(22,105,delta);
     const gradeH=bankRise*(railLevel-2.2);
     local+=(gradeH-local)*innerBlend*sm(-123-25*grove,-87,delta)*gap;
    }
   }
   // Natural forested hillside rising above the tunnel portal
   local+=sm(portal-18,portal+135,u)*(1-sm(portal,portal+440,u))*122*(1-sm(0,320,abs(delta)));
   h+=valley*(local-h);
   if(valley>.95&&delta<42&&delta>-142&&u<portal&&u>-560&&max(bridgeA-u,u-bridgeB)>4)prop=9;
   if(water<0&&valley>.99&&prop!==9)h=0;
  }

  if(h<.36){
   h=0;
   tone=bankDistance<12?12:bankDistance<38?11:10;
   bias=R(fine);
  }else{
   const valleyGlade=d<2400&&grove>.61&&h<92;
   const forest=tNoise(x+19,d,65)+.24*tNoise(x-73,d+41,24);
   const patch=grove*.25+fine*.42+n*.41;
   const canopyFade=sm(1900,8000,d);
   if(h<3.1)tone=grove>.05?14:15;
   else if(valleyGlade)tone=grove>.8?8:7;
   else if(d<3700)tone=patch>.28?3:patch>-.09?2:patch>-.32?1:5;
   else tone=patch>.22?2:patch>-.24?5:9;
   bias=(forest>.35?1:forest<-.35?-1:0)*(1-sm(4000,11000,d))|0;
   if(h>8&&h<1150&&prop!==9)h+=(6+4*forest)*(1-canopyFade);
   if(h>710){
    const run=tNoise(x+.28*d+55*fine,d*.31,207);
    const moraine=tNoise(x-80*grove,d,486);
    const line=sm(16000,28000,d);
    const elev=h+(1-line)*(168*run+120*moraine+140*fine)+line*(93*n-310);
    if(elev>1510+90*broad){
     tone=25;
    }else if(elev>1010){
     tone=run>.24?18:run<-.37?17:26;
     bias=moraine>.18?1:-1;
    }else if(h>860)tone=9;
   }

   if(d>2100&&tone<=9&&h>13&&h<900){
    const spread=sm(2100,4700,d)*(1-sm(65000,145000,d));
    const stands=.46*grove+.34*n+.26*fine+.15*forest;
    if(stands>.34&&h<580&&d<74000)tone=stands>.51?8:7;
    bias+=R(spread*(stands>.34?1:stands<-.17?-3:grove>.05?2:-1));
    if(stands<.26)h+=spread*(9+4*grove);
   }
   if(prop===9){
    prop=0;
    tone=h<3.2?15:h<8?14:h<15?6:h<24?21:grove>.12?6:2;
    bias=R(2*fine+1.5*grove+(grain-.5)*1.2);
    if(d-route(u)>19&&h>15&&grain<.023*r.dx)prop=1+F(rand(id+4)*3);
    else if(h<6&&grain>.97)prop=4;
    else if(d-route(u)<-23&&grain<.017&&h>9)prop=10;
   }else if(d<2850&&h>5){
    const treeFade=(1-sm(1190,2460,d))*sm(-.74,.10,forest+.6*grove+.32);
    if(d<0&&h<16)tone=grove>.12?6:21;
    if(grain<treeFade*(valleyGlade?.005:min(.16,.032+max(0,d)*.000034))&&
        !(active&&abs(d-route(u))<77&&u<portal+46)){
     prop=1+F(rand(id+9)*3);
     if(grain<.00032&&d<960)prop=6;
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

// Draw overlapping fans of needles. The fill between branch tips survives
// minification. Use cool interior shadows, midtone fans and a broken sun edge.
const needle=[
 [[71,54,45],[22,52,53],[27,72,68],[39,96,77],[68,123,82],[123,160,107]],
 [[83,60,46],[29,58,49],[38,79,67],[61,102,77],[88,132,90],[151,171,109]],
 [[60,50,44],[21,48,60],[27,64,74],[36,86,86],[61,113,104],[108,149,117]]
];
const firs=Array.from({length:48},(_,id)=>{
 const art=new Uint8Array(64*128),species=F(id/16);
 let seed=157*id+3;
 const dice=()=>rand(seed++);
 function span(y,a,b,c){
  if(y<0||y>=128)return;
  for(let x=max(0,R(a));x<=min(63,R(b));x++)art[y*64+x]=c;
 }
 const lean=(dice()-.5)*10;
 const trunk=y=>31+lean*(1-y/128);
 const bottom=R(101+dice()*14)-(species===1?9:0);
 for(let j=0;j<128;j++){
  const x=trunk(j);
  span(j,x-j*.018,x+j*.018,j>bottom-8?1:2);
  if(j>bottom)span(j,x-1.5,x-.6,3);
  if(j<bottom-7)span(j,x-j*.079,x+j*.079,2);
 }
 // Each branch has an underside, a shaded centre and a sunlit spray of
 // new growth. Fork the ends and leave some sky between successive boughs.
 for(let side of [-1,1]){
  for(let y=bottom-12;y>=0;){
   const p=y/bottom;
   const radius=R((3+24*p**.95)*(.74+.42*dice()));
   const up=3+dice()*7,drop=R((4+11*dice())*(p*.62+.38));
   const root=trunk(y);
   const catches=dice()>.32,cut=R(1+dice()*4);
   let split=0,shoot=0;
   for(let i=0;i<radius;i++){
    if(i>=split){
     split=i+1+F(1+dice()*3);
     shoot=1+R(dice()*(2+5*p));
    }
    const t=i/radius;
    const arm=R(y+drop*t+sin(t*PI)*2.4-(t>.86?up*(t-.86):0));
    const thickness=1+R((1-t)*(.75+p)*6);
    const x=R(root)+side*i,tip=arm-thickness-shoot;
    const lit=side<0?1:0;
    const bottomY=arm+R(dice()*2);
    span(tip,x,x,3+lit);
    for(let k=max(0,tip);k<=bottomY;k++){
     const core=k-tip;
     const shadow=k>arm-1 || (t<.38&&side>0);
     let c=shadow?2:(core<=shoot?3+lit:2+lit);
     if(core<=1&&catches&&t>.29)c+=1;
     if(lit&&core===0&&shoot>=cut+1&&t>.48)c=6;
     span(k,x,x,c);
    }
   }
   y-=4+R((2+p*6)*dice());
  }
 }
 for(let j=1;j<14;j++){
  span(j,trunk(j)-j*.22,trunk(j)+j*.16,j<5?5:4);
 }

 return art;
});

// True 3D Tokyo-style Pacific Northwest Lakeside Log Cabin + Red Cedar Canoe.
// Built from genuine 3D world-space textured faces (panel3D, side3D, ground3D, roofSlope3D) with per-pixel
// Z-buffer occlusion and Tokyo-style mip-map chains:
// - Approaching from left (cabin on right): reveals front gable + LEFT log wall, LEFT shingle roof slope & LEFT porch railing
// - Passing directly in front: side walls naturally collapse to 0 px — clean symmetric A-frame front gable only
// - Flying past (cabin on left): RIGHT log wall, RIGHT shingle roof slope & RIGHT porch railing rotate smoothly into 3D view
// - Climbing in altitude: pitched shingle roof slopes, wooden veranda deck, 3D steps, stone chimney & open red canoe tilt naturally into view
const CABIN_PAL=[
 null,
 [166,178,182], //  1 sunlit silver-slate shingle highlight
 [124,138,144], //  2 weathered cedar-slate shingle mid
 [90,104,112],  //  3 cool blue-slate shingle shade
 [58,70,78],    //  4 shingle course shadow groove
 [34,42,48],    //  5 deep roof soffit / under-eave shadow
 [72,96,70],    //  6 subtle weathered roof moss fleck
 [194,122,72],  //  7 sunlit honey-cedar log highlight
 [154,84,44],   //  8 warm redwood log body
 [118,60,31],   //  9 rich chestnut timber mid
 [84,41,22],    // 10 shaded cedar log / porch rail post
 [52,25,14],    // 11 deep log chinking groove / dark gable fascia
 [28,15,10],    // 12 deep under-porch shadow / stair riser
 [114,92,74],   // 13 weathered timber stair / deck planks
 [44,24,15],    // 14 dark timber window frame & mullions
 [128,166,178], // 15 sky-tinted window pane (shifts warm amber at dusk/night)
 [238,164,74],  // 16 warm cozy cabin interior hearth glow (emissive-aware)
 [255,240,180], // 17 bright porch lantern / hearth core (emissive)
 [58,34,24],    // 18 shadowed cabin interior
 [220,54,44],   // 19 sunlit crimson red canoe sheer / porch cushion
 [176,30,27],   // 20 rich red cedar canoe hull body
 [116,18,20],   // 21 shaded red canoe keel underside
 [206,164,108], // 22 tan wood canoe gunwale & cross-thwarts
 [44,28,20],    // 23 dark canoe interior
 [148,152,146], // 24 sunlit river-stone chimney / foundation
 [100,106,108], // 25 mid river-stone masonry / shoreline rock
 [58,64,68],    // 26 shaded stone crevice / contact shadow
 [78,118,66],   // 27 sunlit shoreline fern / shrub
 [46,78,44]     // 28 shaded shoreline fern / moss
];
const CABIN_MIP_PRI=new Uint8Array([
 0, 2,2,2,3,4,2, 3,3,2,3,5,4,3, 5,4,8,9,2, 7,7,5,4,3, 3,2,2, 2,2
]);

function buildMipChain(w,h,src){
 const levels=[{w,h,src}];
 let cur=levels[0];
 while(cur.w>=24&&cur.h>=12){
  const nw=max(4,F(cur.w/2)),nh=max(4,F(cur.h/2)),dst=new Uint8Array(nw*nh);
  for(let y=0;y<nh;y++){
   for(let x=0;x<nw;x++){
    const s00=cur.src[(y*2)*cur.w+x*2],s10=cur.src[(y*2)*cur.w+min(cur.w-1,x*2+1)];
    const s01=cur.src[min(cur.h-1,y*2+1)*cur.w+x*2],s11=cur.src[min(cur.h-1,y*2+1)*cur.w+min(cur.w-1,x*2+1)];
    let solidCnt=0,best=0,bestScore=-1;
    for(const c of [s00,s10,s01,s11]){
     if(!c)continue;
     solidCnt++;
     const sc=CABIN_MIP_PRI[c];
     if(sc>bestScore){bestScore=sc;best=c;}
    }
    if(solidCnt>=2||bestScore>=7)dst[y*nw+x]=best;
   }
  }
  cur={w:nw,h:nh,src:dst};
  levels.push(cur);
 }
 return levels;
}

const cabinTex=(()=>{
 const mk=(w,h,draw)=>{
  const src=new Uint8Array(w*h);
  const put=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&x<w&&y>=0&&y<h)src[y*w+x]=c};
  const box=(x0,y0,x1,y1,c)=>{for(let y=R(y0);y<=R(y1);y++)for(let x=R(x0);x<=R(x1);x++)put(x,y,c)};
  const hline=(x0,x1,y,c)=>{for(let x=R(x0);x<=R(x1);x++)put(x,y,c)};
  draw(put,box,hline,w,h);
  return buildMipChain(w,h,src);
 };

 // 1) Front A-Frame Gable Facade (96x72): cedar logs, triangular loft window, panoramic 3-bay glowing windows, lantern & gable fascia
 const front=mk(96,72,(put,box,hline,w,h)=>{
  const midX=48,eaveY=36;
  for(let y=0;y<h;y++){
   let lx=4,rx=w-5;
   if(y<eaveY){
    const frac=y/eaveY;
    lx=R(midX-(midX-4)*frac);
    rx=R(midX+(midX-5)*frac);
   }
   const logPhase=y%4;
   for(let x=lx;x<=rx;x++){
    const edgeDist=min(x-lx,rx-x);
    let c;
    if(y<eaveY&&edgeDist<4)c=edgeDist<2?11:10; // thick dark gable trim under roof overhang
    else if(y<eaveY&&edgeDist<6)c=12;          // crisp eave shadow
    else if(logPhase===3)c=11;                 // horizontal log chinking groove
    else if(logPhase===0)c=7;                  // sunlit upper log curve
    else if(logPhase===1)c=8;                  // rich redwood mid
    else c=9;                                  // lower log shade
    put(x,y,c);
   }
   // Interlocking notched cedar log ends along left & right corners below the eave
   if(y>=eaveY){
    if(logPhase!==3){
     put(1,y,9);put(2,y,8);put(3,y,7);
     put(w-4,y,8);put(w-3,y,9);put(w-2,y,10);
    }else{
     put(2,y,11);put(3,y,11);put(w-4,y,11);put(w-3,y,11);
    }
   }
  }
  // Upper triangular loft glass window directly under the A-frame peak (y=11..28)
  for(let y=11;y<=28;y++){
   const span=max(1,R((y-10)*1.12));
   for(let dx=-span;dx<=span;dx++){
    const x=midX+dx;
    if(y===11||y===28||abs(dx)>=span-1||abs(dx)<=0)put(x,y,14);
    else put(x,y,(y<22&&(dx<0||((x+y)&3)===0))?15:16);
   }
  }
  // Cedar header beam separating loft window from panoramic lower windows
  box(14,29,w-15,32,10);hline(14,w-15,29,7);hline(14,w-15,32,11);

  // Wide 3-bay panoramic cabin windows & central glass door (x=18..77, y=35..69)
  box(18,35,77,69,14);
  for(let y=37;y<=67;y++){
   for(let x=20;x<=75;x++){
    const isMullion=abs(x-38)<=1||abs(x-57)<=1||abs(y-47)<=0||(abs(y-57)<=0&&(x<38||x>57));
    if(isMullion){put(x,y,14);continue;}
    const diagGlint=((x+y)%11===0)&&y<47;
    const isCenter=x>39&&x<56&&y>47;
    if(isCenter)put(x,y,(y>=52&&y<=61&&x>=43&&x<=52)?17:16);
    else if(y<47)put(x,y,diagGlint?15:(y>42?16:15));
    else put(x,y,((x+y)&3)===0?17:16);
   }
  }
  // Hanging warm porch lantern tucked under the header right above the door
  box(46,32,49,33,11);box(46,34,49,36,16);box(47,34,48,35,17);
  // Subtle porch chairs & red cabin armchair accent silhouetted at base of front porch
  box(19,61,27,69,10);hline(19,27,61,7);
  box(58,62,67,69,19);hline(58,67,68,20);hline(59,66,62,19);
  box(69,62,76,69,10);hline(69,76,62,8);
 });

 // 2) Back Gable Wall (48x36): simpler cedar log gable without panoramic doors
 const back=mk(48,36,(put,box,hline,w,h)=>{
  const midX=24,eaveY=18;
  for(let y=0;y<h;y++){
   let lx=2,rx=w-3;
   if(y<eaveY){
    const frac=y/eaveY;
    lx=R(midX-(midX-2)*frac);rx=R(midX+(midX-3)*frac);
   }
   const lp=y%3;
   for(let x=lx;x<=rx;x++)put(x,y,lp===2?11:lp===0?9:10);
  }
  box(19,22,28,28,14);box(20,23,27,27,16);hline(20,27,25,14);
 });

 // 3) Side Cedar Log Wall (96x36): horizontal logs, deep eave shadow & glowing 4-pane side window
 const side=mk(96,36,(put,box,hline,w,h)=>{
  for(let y=0;y<h;y++){
   const lp=y%4;
   const underEave=y<6;
   for(let x=0;x<w;x++){
    const corner=x<3||x>=w-3;
    let c;
    if(underEave)c=lp===3?12:11;
    else if(corner)c=lp===3?11:10;
    else if(lp===3)c=11;
    else if(lp===0)c=7;
    else if(lp===1)c=8;
    else c=9;
    put(x,y,c);
   }
  }
  // Cozy glowing 4-pane side cabin window (x=34..56, y=12..25)
  box(34,12,56,25,14);
  for(let y=14;y<=23;y++){
   for(let x=36;x<=54;x++){
    if(abs(x-45)<=0||y===18)put(x,y,14);
    else put(x,y,(y<18&&x<45)?15:16);
   }
  }
  hline(33,57,26,10);
 });

 // 4) Weathered Cedar-Slate Shingle Roof Slope (96x56: x=front->back depth, y=ridge->eave slope)
 const roof=mk(96,56,(put,box,hline,w,h)=>{
  for(let y=0;y<h;y++){
   const course=y%4;
   const rowIdx=F(y/4);
   for(let x=0;x<w;x++){
    const seam=((x+rowIdx*5)%8)===0;
    const hsh=rand(x*37+y*91+13);
    let c;
    if(y<3)c=1;                        // sunlit ridge cap
    else if(y>=h-3)c=5;                // dark overhanging eave fascia edge
    else if(x<2||x>=w-2)c=4;           // crisp gable-end bargeboard edge
    else if(course===3||seam)c=4;      // horizontal shingle course & vertical joint shadow
    else if(y>=h-12&&hsh>.80)c=6;      // subtle weathered moss near lower eave
    else if(course===0)c=hsh>.48?1:2;
    else c=hsh>.58?2:3;
    put(x,y,c);
   }
  }
 });

 // 5) Veranda Wooden Plank Deck (64x48)
 const deck=mk(64,48,(put,box,hline,w,h)=>{
  for(let y=0;y<h;y++){
   const seam=y%4===3;
   for(let x=0;x<w;x++){
    const hsh=rand(x*19+y*53+7);
    put(x,y,seam?12:(hsh>.55?13:10));
   }
  }
 });

 // 6) Crisp Open Wooden Balustrade Railing (64x16: transparent 0 between 1px spindles!)
 const rail=mk(64,16,(put,box,hline,w,h)=>{
  hline(0,w-1,1,7);hline(0,w-1,2,8);hline(0,w-1,3,10); // top cedar handrail
  hline(0,w-1,13,10);hline(0,w-1,14,11);               // bottom rail
  for(let x=0;x<w;x++){
   const isPost=x<=2||x>=w-3||abs(x-32)<=1;
   if(isPost){
    for(let y=0;y<h;y++)put(x,y,x===0||x===31||x===w-3?7:10);
   }else if((x%4)===0||(x%4)===1){
    for(let y=4;y<=12;y++)put(x,y,(x%4)===0?8:10);
   }
  }
 });

 // 7) Timber Deck Foundation Skirt & River-Stone Piers (64x16)
 const base=mk(64,16,(put,box,hline,w,h)=>{
  hline(0,w-1,0,10);hline(0,w-1,1,11);
  box(0,2,w-1,h-1,12);
  for(const px of [3,20,38,54]){
   box(px,4,px+6,h-1,25);
   for(let y=4;y<h;y++){put(px,y,24);put(px+6,y,26);if(y%4===0)hline(px,px+6,y,26);}
  }
 });

 // 8) River-Stone Chimney Masonry (24x36)
 const chimney=mk(24,36,(put,box,hline,w,h)=>{
  for(let y=0;y<h;y++){
   const row=F(y/4);
   for(let x=0;x<w;x++){
    const mort=(y%4===0)||((x+row*4)%6===0);
    const c=y<3?26:mort?26:(x<4?24:x>=w-4?26:((x+row)&1?24:25));
    put(x,y,c);
   }
  }
  hline(0,w-1,0,24);hline(0,w-1,1,25);
 });

 // 9) Iconic Red Cedar Canoe Front Hull (64x18) + Open Interior Top (64x16)
 const canoeHull=mk(64,18,(put,box,hline,w,h)=>{
  const mid=(w-1)*.5;
  for(let x=0;x<w;x++){
   const u=(x-mid)/mid,u2=u*u;
   const rimY=R(5.5-4.5*u2*u2);
   const keelY=R(16.2-5.5*Math.pow(abs(u),3.0));
   put(x,rimY,22);put(x,rimY+1,22);
   for(let y=rimY+2;y<=keelY;y++){
    const v=(y-rimY-2)/max(1,keelY-rimY-2);
    put(x,y,v<.34?19:v<.74?20:21);
   }
   if(abs(u)<.88&&keelY+1<h)put(x,keelY+1,26);
  }
 });
 const canoeTop=mk(64,16,(put,box,hline,w,h)=>{
  const midX=(w-1)*.5,midY=(h-1)*.5;
  for(let x=0;x<w;x++){
   const u=(x-midX)/midX;
   const halfH=midY*sqrt(max(0,1-u*u));
   if(halfH<.8)continue;
   const y0=R(midY-halfH),y1=R(midY+halfH);
   for(let y=y0;y<=y1;y++){
    const edge=y<=y0+1||y>=y1-1;
    const seat=abs(x-20)<=1||abs(x-43)<=1||abs(x-32)<=1;
    put(x,y,edge?22:seat?22:23);
   }
  }
 });

 return {front,back,side,roof,deck,rail,base,chimney,canoeHull,canoeTop};
})();

const cabinLUTs=[new Uint32Array(CABIN_PAL.length),new Uint32Array(CABIN_PAL.length),new Uint32Array(CABIN_PAL.length),new Uint32Array(CABIN_PAL.length)];
function fillCabinLUT(lut,lum,fm,fogR,fogG,fogB,snowAmt,lampAmt){
 const invFm=1-fm;
 for(let i=1;i<CABIN_PAL.length;i++){
  let [r,gr,b]=CABIN_PAL[i];
  if(i<=3&&snowAmt>.05){
   const sn=snowAmt*(i===1?.88:i===2?.76:.52);
   r=r*(1-sn)+232*sn;gr=gr*(1-sn)+240*sn;b=b*(1-sn)+246*sn;
  }else if(i===15){
   r=r*(1-lampAmt)+252*lampAmt;
   gr=gr*(1-lampAmt)+186*lampAmt;
   b=b*(1-lampAmt)+86*lampAmt;
  }else if(i===16||i===17){
   const boost=1+.18*lampAmt,hKeep=fm*.42;
   lut[i]=packRGB(min(255,r*boost)*(1-hKeep)+fogR*hKeep,min(255,gr*boost)*(1-hKeep)+fogG*hKeep,min(255,b*boost)*(1-hKeep)+fogB*hKeep);
   continue;
  }
  r=min(255,r*lum);gr=min(255,gr*lum);b=min(255,b*lum);
  lut[i]=packRGB(r*invFm+fogR*fm,gr*invFm+fogG*fm,b*invFm+fogB*fm);
 }
}
function pickMip(chain,pw,ph){
 let tex=chain[0];
 for(let i=0;i<chain.length-1;i++){
  if(tex.w>pw*1.95||tex.h>ph*1.95)tex=chain[i+1];
  else break;
 }
 return tex;
}

function drawCabins(cam,s,time,air,fogR,fogG,fogB,snowAmt){
 const {focus,mid,eye,along,offset,baseCliffX:anchor}=cam;
 const half=W*.5;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0);
 const lampAmt=sat(night*1.25+warm*.65);
 const xSpan=(W*.5+96)*(offset+155)/focus;
 const s0=F((along-xSpan-48)/CABIN_STEP)-1;
 const s1=C((along+xSpan-48)/CABIN_STEP)+1;

 // Exact Tokyo-style 3D planar face rasterizers using enf.js world projection & zbuf
 const panel3D=(x,y,d,w,h,chain,lut,tol=1.8)=>{
  const D=d+offset;
  if(D<4)return;
  const sc=focus/D;
  const left=half+(x-along)*sc,right=left+w*sc;
  const bot=mid+(eye-y)*sc+focus*D/R2,top=bot-h*sc;
  const x0=max(0,R(left)),x1=min(W,R(right));
  const y0=max(0,R(top)),y1=min(H,R(bot));
  if(x0>=x1||y0>=y1)return;
  const tex=pickMip(chain,w*sc,h*sc),src=tex.src,tw=tex.w,th=tex.h;
  const du=tw/(w*sc),dv=th/(h*sc);
  for(let py=y0;py<y1;py++){
   const ty=min(th-1,max(0,((py+.5-top)*dv)|0)),rOff=ty*tw,oRow=py*W;
   let u=(x0+.5-left)*du;
   for(let px=x0;px<x1;px++,u+=du){
    const ci=src[rOff+min(tw-1,max(0,u|0))];
    if(!ci)continue;
    const off=oRow+px;
    if(zbuf[off]<d-tol)continue;
    rgba[off]=lut[ci];zbuf[off]=d;
    if(riverMask[off])riverMask[off]=0;
    if(py<crowns[px])crowns[px]=py;
   }
  }
 };

 const side3D=(x,y,d0,len,h,chain,lut,tol=1.8)=>{
  const front=d0+offset,back=front+len;
  const a=(x-along)*focus;
  if(front<4||abs(a)<1e-3)return;
  const xA=half+a/front,xB=half+a/back;
  const x0=max(0,R(min(xA,xB))),x1=min(W,R(max(xA,xB)));
  if(x0>=x1)return;
  const tex=pickMip(chain,max(4,abs(xA-xB)),h*focus/front),src=tex.src,tw=tex.w,th=tex.h;
  for(let px=x0;px<x1;px++){
   const denom=px+.5-half;
   if(abs(denom)<1e-5)continue;
   const Dcol=min(back,max(front,a/denom));
   const dCol=Dcol-offset;
   const sc=focus/Dcol;
   const bot=mid+(eye-y)*sc+focus*Dcol/R2,top=bot-h*sc;
   const y0=max(0,R(top)),y1=min(H,R(bot));
   if(y0>=y1)continue;
   const tx=min(tw-1,max(0,((Dcol-front)/len*tw)|0));
   const dv=th/(h*sc);
   let v=(y0+.5-top)*dv;
   for(let py=y0;py<y1;py++,v+=dv){
    const ci=src[min(th-1,max(0,v|0))*tw+tx];
    if(!ci)continue;
    const off=py*W+px;
    if(zbuf[off]<dCol-tol)continue;
    rgba[off]=lut[ci];zbuf[off]=dCol;
    if(riverMask[off])riverMask[off]=0;
    if(py<crowns[px])crowns[px]=py;
   }
  }
 };

 const ground3D=(x,y,d0,w,len,chain,lut,tol=1.8)=>{
  const front=d0+offset,back=front+len,dyEye=eye-y;
  if(front<4||dyEye<=.05)return;
  const yTop=mid+dyEye*focus/back+focus*back/R2;
  const yBot=mid+dyEye*focus/front+focus*front/R2;
  const y0=max(0,R(yTop)),y1=min(H,R(yBot));
  if(y0>=y1)return;
  const tex=pickMip(chain,w*focus/front,max(4,yBot-yTop)),src=tex.src,tw=tex.w,th=tex.h;
  const curvMid=focus*(front+len*.5)/R2;
  for(let py=y0;py<y1;py++){
   const denom=max(.05,py+.5-mid-curvMid);
   const Drow=min(back,max(front,dyEye*focus/denom));
   const dRow=Drow-offset,sc=focus/Drow;
   const left=half+(x-along)*sc,right=left+w*sc;
   const x0=max(0,R(left)),x1=min(W,R(right));
   if(x0>=x1)continue;
   const ty=min(th-1,max(0,((Drow-front)/len*th)|0)),rOff=ty*tw,oRow=py*W;
   const du=tw/(w*sc);
   let u=(x0+.5-left)*du;
   for(let px=x0;px<x1;px++,u+=du){
    const ci=src[rOff+min(tw-1,max(0,u|0))];
    if(!ci)continue;
    const off=oRow+px;
    if(zbuf[off]<dRow-tol)continue;
    rgba[off]=lut[ci];zbuf[off]=dRow;
    if(riverMask[off])riverMask[off]=0;
    if(py<crowns[px])crowns[px]=py;
   }
  }
 };

 // Exact perspective-inverse 3D pitched roof slope (ridge at (xR,yR) -> eave at (xE,yE), depth d0..d0+len)
 const roofSlope3D=(xR,yR,xE,yE,d0,len,chain,lut,tol=1.8)=>{
  const dx=xE-xR,dy=yE-yR;
  // Back-face culling: outward normal points up (+Y) and outward (same X sign as dx)
  const nx=dx<0?-abs(dy):abs(dy),ny=abs(dx);
  const xMid=(xR+xE)*.5,yMid=(yR+yE)*.5;
  if(nx*(along-xMid)+ny*(eye-yMid)<=0)return;
  const front=d0+offset,back=front+len;
  if(front<4)return;
  const proj=(wx,wy,D)=>[half+(wx-along)*focus/D,mid+(eye-wy)*focus/D+focus*D/R2];
  const p0=proj(xR,yR,front),p1=proj(xE,yE,front),p2=proj(xR,yR,back),p3=proj(xE,yE,back);
  const x0=max(0,F(min(p0[0],p1[0],p2[0],p3[0]))-1);
  const x1=min(W,C(max(p0[0],p1[0],p2[0],p3[0]))+1);
  const y0=max(0,F(min(p0[1],p1[1],p2[1],p3[1]))-1);
  const y1=min(H,C(max(p0[1],p1[1],p2[1],p3[1]))+1);
  if(x0>=x1||y0>=y1)return;

  const tex=pickMip(chain,max(4,x1-x0),max(4,y1-y0)),src=tex.src,tw=tex.w,th=tex.h;
  const invF=1/focus,curvMid=focus*(front+len*.5)/R2;
  const rxOff=xR-along,ryOff=eye-yR;
  const num=dy*rxOff+dx*ryOff;

  for(let py=y0;py<y1;py++){
   const yRel=(py+.5-mid-curvMid)*invF,oRow=py*W;
   for(let px=x0;px<x1;px++){
    const xRel=(px+.5-half)*invF;
    const den=dy*xRel+dx*yRel;
    if(abs(den)<1e-6)continue;
    const Dpx=num/den;
    if(Dpx<front||Dpx>back)continue;
    const u=(xRel*Dpx-rxOff)/dx;
    if(u<0||u>1)continue;
    const v=(Dpx-front)/len;
    const dPx=Dpx-offset;
    const off=oRow+px;
    if(zbuf[off]<dPx-tol)continue;
    const ci=src[min(th-1,max(0,(u*th)|0))*tw+min(tw-1,max(0,(v*tw)|0))];
    if(!ci)continue;
    rgba[off]=lut[ci];zbuf[off]=dPx;
    if(riverMask[off])riverMask[off]=0;
    if(py<crowns[px])crowns[px]=py;
   }
  }
 };

 for(let slot=s0;slot<=s1;slot++){
  const c=cabinSpec(slot);
  if(anchor!==null&&c.wx>anchor+lip(c.wd)-28)continue;
  const D=c.wd+offset;
  if(D<8||D>1550)continue;
  const scCheck=focus/D;
  if(scCheck<.45)continue;

  // Build 4 Tokyo directional lighting LUTs (front=1.0, sunlit-left=1.06, shaded-right=0.68, top/deck=1.04)
  const fm=air(D);
  fillCabinLUT(cabinLUTs[0],1.00,fm,fogR,fogG,fogB,snowAmt,lampAmt);
  fillCabinLUT(cabinLUTs[1],1.05,fm,fogR,fogG,fogB,snowAmt,lampAmt);
  fillCabinLUT(cabinLUTs[2],.68,fm,fogR,fogG,fogB,snowAmt,lampAmt);
  fillCabinLUT(cabinLUTs[3],.88,fm,fogR,fogG,fogB,snowAmt,lampAmt);
  const lutFront=cabinLUTs[0],lutLit=cabinLUTs[1],lutShade=cabinLUTs[2],lutSideLit=cabinLUTs[3];

  // Real-world 3D cabin geometry (metres)
  const wx=c.wx,d0=c.wd,baseY=PLATEAU_Y+1.35;
  const w=8.8,len=11.4,x0=wx-w*.5,x1=wx+w*.5;
  const deckY=baseY+1.15,wallH=3.05,gableH=3.35,eaveY=deckY+wallH,ridgeY=eaveY+gableH;
  const pX0=x0-1.45,pX1=x1+1.45,pD0=d0-2.35,pLen=len+2.55,pW=pX1-pX0;

  // 1) Raised 3D Porch Foundation Skirt & River-Stone Piers (grounded firmly into rocky bank)
  panel3D(pX0,baseY-.55,pD0,pW,1.70,cabinTex.base,lutFront,1.6);
  if(pX0>along)side3D(pX0,baseY-.55,pD0,pLen,1.70,cabinTex.base,lutSideLit,1.6);
  else if(pX1<along)side3D(pX1,baseY-.55,pD0,pLen,1.70,cabinTex.base,lutShade,1.6);

  // 2) Horizontal 3D Wooden Veranda Deck
  ground3D(pX0,deckY,pD0,pW,pLen,cabinTex.deck,lutLit,.05);

  // 3) 3D Cabin Body: Front A-Frame Gable + Back Gable + Left/Right Receding Cedar Log Side Walls
  panel3D(x0,deckY,d0,w,wallH+gableH,cabinTex.front,lutFront,.02);
  if(x0>along)side3D(x0,deckY,d0,len,wallH,cabinTex.side,lutSideLit,.02);
  else if(x1<along)side3D(x1,deckY,d0,len,wallH,cabinTex.side,lutShade,.02);
  // Back gable only matters when seen at steep angles or high altitude
  if(eye>eaveY+8)panel3D(x0,deckY,d0+len,w,wallH+gableH,cabinTex.back,lutShade,.02);

  // 4) True 3D Pitched Cedar-Slate Shingle Roof Slopes (front/back & side overhang!)
  const roofOverX=1.15,roofEaveY=eaveY-.52,roofD0=d0-1.35,roofLen=len+2.15;
  roofSlope3D(wx,ridgeY,x0-roofOverX,roofEaveY,roofD0,roofLen,cabinTex.roof,lutLit,.02);
  roofSlope3D(wx,ridgeY,x1+roofOverX,roofEaveY,roofD0,roofLen,cabinTex.roof,lutShade,.02);

  // 5) 3D River-Stone Chimney Box rising cleanly above the roof slope + curling woodsmoke
  const chW=1.35,chLen=1.35,chX0=wx-2.55,chX1=chX0+chW,chD0=d0+4.6;
  const chBot=eaveY+1.4,chTop=ridgeY+1.25;
  panel3D(chX0,chBot,chD0,chW,chTop-chBot,cabinTex.chimney,lutFront,.02);
  if(chX0>along)side3D(chX0,chBot,chD0,chLen,chTop-chBot,cabinTex.chimney,lutLit,.02);
  else if(chX1<along)side3D(chX1,chBot,chD0,chLen,chTop-chBot,cabinTex.chimney,lutShade,.02);
  ground3D(chX0,chTop,chD0,chW,chLen,cabinTex.chimney,lutLit,.02);

  // 6) 3D Wrap-Around Wooden Balustrade Railings (front-left, front-right opening for steps, left & right sides)
  const railH=1.08,stepHalf=2.15;
  panel3D(pX0,deckY,pD0,(wx-stepHalf)-pX0,railH,cabinTex.rail,lutFront,.02);
  panel3D(wx+stepHalf,deckY,pD0,pX1-(wx+stepHalf),railH,cabinTex.rail,lutFront,.02);
  if(pX0>along)side3D(pX0,deckY,pD0,pLen,railH,cabinTex.rail,lutSideLit,.02);
  if(pX1<along)side3D(pX1,deckY,pD0,pLen,railH,cabinTex.rail,lutShade,.02);

  // 7) True 3D Wide Descending Wooden Front Steps (4 stepped 3D treads + dark shadow risers)
  for(let st=0;st<4;st++){
   const stY=deckY-(st+1)*.30;
   const stD=pD0-(st+1)*.46;
   const stW=stepHalf*2+st*.26;
   ground3D(wx-stW*.5,stY+.28,stD,stW,.48,cabinTex.deck,lutLit,1.6);
   panel3D(wx-stW*.5,stY,stD,stW,.28,cabinTex.base,lutShade,1.6);
  }

  // 8) Iconic 3D Red Cedar Canoe pulled up on the rocky shoreline directly in front of the steps!
  const canD=d0-5.4,canW=5.6,canH=1.05,canLen=1.35,canY=PLATEAU_Y+.10,canX=wx-2.8;
  panel3D(canX,canY,canD,canW,canH,cabinTex.canoeHull,lutFront,2.2);
  ground3D(canX,canY+canH*.74,canD,canW,canLen,cabinTex.canoeTop,lutLit,2.2);

  // Warm porch lantern & glowing hearth bloom at dusk/night
  if(lampAmt>.20&&D<620){
   const dL=d0+offset,scL=focus/dL;
   const gx=R(half+(wx-along)*scL);
   const gy=R(mid+(eye-(deckY+wallH*.62))*scL+focus*dL/R2);
   if(gx>=0&&gx<W&&gy>=0&&gy<H&&zbuf[gy*W+gx]>=d0-4){
    glows.push({x:gx,y:gy,r:min(6,max(2,R(1.7*scL))),kind:'cabin'});
   }
  }
  // Gentle curling pale woodsmoke rising from exact 3D stone chimney top
  if(D<480&&scCheck>=1.0){
   const dC=chD0+chLen*.5+offset,scC=focus/dC;
   const cx=half+(chX0+chW*.5-along)*scC;
   const cy=mid+(eye-chTop)*scC+focus*dC/R2;
   for(let p=0;p<3;p++){
    const age=mod(time*.28+p/3+rand(c.seed+p*17),1);
    const smX=R(cx+age*10*scC*(.3+wind*.04)+sin(time*1.4+p*2.1+c.seed)*1.8);
    const smY=R(cy-(1.2+age*10.5)*scC);
    if(smX>=0&&smX<W&&smY>=0&&smY<H){
     glows.push({x:smX,y:smY,r:min(3,max(1,R((.6+age*1.3)*scC*.45))),kind:'smoke'});
    }
   }
  }
 }
}
let zbuf,crowns;
function stampProp(x,y,kind,k,seed,time,night,snowAmt,d){
 if(x<-52||x>=W+52||y<-6||y>=H+200)return;
 const r0=rand(seed),r1=rand(seed+37),r2=rand(seed+89);
 if(kind>=1&&kind<=3){
  const h=min(186,max(3,R((kind===2?16:kind===3?26:22)*k*(.54+.72*r0))));
  if(y-h>=H)return;
  const w=max(1,R(h*(.177+.112*r2)));
  const art=firs[(kind-1)*16+F(16*r1)],pal=needle[kind-1],haze=.12*sm(118,305,d)+.145*sm(230,2020,d);
  // Only sway tall foreground trees (h >= 22) so mid-distance canopies never flicker!
  const sway=h>=22?sin(time*.85+seed)*min(1.4,(h-20)*.008*(1+wind*.035)):0;
  const light=.96+.19*rand(seed+719);
  const colours=[0];
  for(let j=0;j<6;j++){
   const c=pal[j],ice=snowAmt*(j>=4?.77:j===3?.54:j===2?.26:.12),sun=(1-haze)*(1-ice)*light;
   colours.push(packRGB(c[0]*sun+134*haze+224*ice,c[1]*sun+176*haze+235*ice,c[2]*sun+196*haze+242*ice));
  }
  for(let row=max(0,h-y);row<h;row++){
   const yy=y-h+row;if(yy>=H)break;
   const centre=x+R(sway*(1-row/h)**2),edge=C(w*(.16+.89*row/h));
   const base=min(127,F(128*(row+.5)/h))*64;
   for(let dx=-edge;dx<=edge;dx++){
    const xx=centre+dx;if(xx<0||xx>=W)continue;
    const at=yy*W+xx;if(rgba[at])continue;
    let b=art[base+max(0,min(63,31+R(dx*29/w)))];
    if(!b&&dx===0)b=row>h*.9?1:3;
    if(h<25&&b)b=min(b,4);
    if(h<14){
     if(dx===0)b=row<h*.44?4:3;
     else if(abs(dx)===1&&row>=h*.46&&row<h*.92)b=dx<0?4:3;
    }
    if(b){rgba[at]=colours[b];zbuf[at]=d;if(yy<crowns[xx])crowns[xx]=yy}
   }
  }
  return;
 }
 if(kind===10){
  const size=min(28,max(2,R(k*(1+1.2*r2))));
  const light=packRGB(151,164,87),foliage=packRGB(87,125,69),low=packRGB(45,93,68);
  for(let j=-size;j<=size;j++){
   const u=x+j;if(u<0||u>=W)continue;
   const h=R(size*(.44+.22*sin(j*.8+seed)+.31*rand(seed+j+407))*(1-.6*abs(j)/size));
   for(let i=0;i<=h;i++){
    const yy=y-i;if(yy<0||yy>=H)continue;
    const p=yy*W+u;if(rgba[p])continue;
    rgba[p]=i===h&&j<.32*size?light:i>h*.48?foliage:low;
    zbuf[p]=d;
   }
  }
  return;
 }
 if(kind===4){
  // Weathered granite boulders with damp moss cushions and crevices
  const rw=min(12,max(3,R(3.4*k*(.7+.5*r0)))),rh=min(7,max(2,R(2.0*k*(.7+.4*r1))));
  const cTop=packRGB(138,136,126),cMid=packRGB(84,90,94),cDark=packRGB(46,52,58),cMoss=packRGB(54,86,48),cCrew=packRGB(30,36,42);
  for(let j=0;j<rh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   const step=R(rw*(1-(j/(rh+.6))*0.52-(rand(seed+j*7)>.62?.16:0)));
   for(let dx=-step;dx<=step;dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    const off=yy*W+xx;if(rgba[off])continue;
    if(j===0&&abs(dx)<step*.3)rgba[off]=cCrew;
    else if(j>=rh-2&&dx<-step*.15)rgba[off]=cMoss;
    else rgba[off]=j===rh-1?cTop:dx>step*.3?cDark:cMid;
   }
  }
  return;
 }
 if(kind===5)return; // Rendered at Tokyo-grade mip fidelity by drawCabins()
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
  // Ancient broken dead snag
  const sh=min(28,max(5,R(15*k)));
  const cSnag=packRGB(88,80,68),cShade=packRGB(48,42,36);
  for(let j=0;j<sh;j++){
   const yy=y-j;if(yy<0||yy>=H)continue;
   for(let dx=-1;dx<=1;dx++){
    const xx=x+dx;if(xx<0||xx>=W)continue;
    if(!rgba[yy*W+xx])rgba[yy*W+xx]=dx>0?cShade:cSnag;
   }
  }
 }
}

// The camera sees stratified outcrops along a diagonal face. Ledges
// follow the local fracture planes, with moss on broad shelves.
// Store only material and sunlight, so weather and haze can change.
const rockTex=new Uint16Array(1024*224);
function wallInk(u,d,y,top,fog){
 const cache=d< -80&&y>0&&y<218&&y<top-14&&u>-975&&u<42;
 const id=cache?F(u)+976+1024*F(y):-1;
 if(cache&&rockTex[id])return paintTable[fog+rockTex[id]];
 if(cache){u=F(u)+.5;y=F(y)+.5;d=-112}
 const X=u+.19*d;
 const column=X-.20*y+7*tNoise(X,y,29)+2*tNoise(X,y,7);
 const seam=tNoise(column+75,y*.24,22);
 const fissure=tNoise(column+25,y*.34,8);
 const block=tNoise(X*.58,y,18);
 const crag=tNoise(X*.36,y,8);
 const chip=tNoise(X+23,y,3.1);
 const split=.74*seam+.32*block+.29*fissure+.13*crag+.08*chip;
 const shelf=crag+.26*chip+.43*block;
 const damp=sm(-52,-9,u)*sm(100,48,abs(d-21));
 const edge=top-y;
 let mat=split>.62?19:split>.18?18:split>-.24?17:16;
 if(shelf>.66&&split>.0)mat=19;
 if(damp>.31)mat=split>.39?17:16;
 if((edge<3+6*max(0,block))||(shelf>.76&&seam<.1&&damp<.32&&y>24&&edge>13))mat=seam>-.2?21:20;
 const terrace=tNoise(X*.52,y+X*.23,6);
 if(damp<.38&&edge>8&&y>11&&terrace>.48-.23*block&&fissure>.12)mat=terrace>.69?21:20;
 const bias=R(2.0*split+1.28*block+1.45*chip-2*damp-sm(120,0,y))-(fissure<-.68&&split<-.1?3:0);
 const code=mat*32+15+bias;
 if(cache)rockTex[id]=code;
 return paintTable[fog+code];
}

function mixInk(a,b,f){
 const m=1-f;
 return packRGB((a&255)*m+(b&255)*f,((a>>>8)&255)*m+((b>>>8)&255)*f,((a>>>16)&255)*m+((b>>>16)&255)*f);
}
// The lip and pool share a world-space trajectory. Water leaves with
// horizontal momentum, falls under gravity and separates into sheets.
const gravity=9.81,crestHeight=198,flight=sqrt(2*crestHeight/gravity);
const jetSpeed=d=>12.5+1.45*sin(.135*d)+1.2*tNoise(d,17,13);
const jetX=(d,sec)=>lip(d)+jetSpeed(d)*sec;
const impactX=jetX(21,flight);
const cascadePalette=[
 [41,106,134],[60,143,165],[88,176,194],[128,204,218],[165,224,231],[203,239,242],[236,251,247]
].map(v=>packRGB(...v));
function cascade(cam,t){
 const {baseCliffX:anchor,eye,focus,along,mid,offset}=cam;
 if(anchor===null||offset<52||eye>1350)return;
 const fallCentre=anchor-along;
 if(abs(fallCentre)>W*.56*(offset+140)/focus+155)return;
 const reach=river(anchor),radius=halfRiver(anchor);
 const xMid=W*.5;
 // Rasterise front to back using the same depth test as trees and rail cars.
 const stride=min(1.15,.96*(offset+reach)/focus);
 for(let d=reach-radius-4;d<=reach+radius+4;d+=stride){
  const D=d+offset;
  if(D<4)continue;
  const k=focus/D,rim=lip(d),at=anchor+rim;
  const inside=halfRiver(at)+2.6*tNoise(at,d,13)-abs(d-river(at));
  if(inside<.25)continue;
  const lipY=mid+(eye-crestHeight)*k;
  if(lipY>=H+5)continue;
  const origin=xMid+(fallCentre+rim)*k;
  if(origin>W+20||origin+110*k<0)continue;
  const velocity=jetSpeed(d),seam=tNoise(d,330,8),eddy=sin(d*.68);
  const shading=seam*.9+eddy*.55+(inside<3?.48:0);
  const nx=1/max(1,k);
  const limit=min(flight,sqrt(2*max(0,(H+6-lipY)/k)/gravity));
  for(let sec=-2/velocity;sec<=limit;){
   const vy=gravity*max(0,sec);
   const step=.91*nx/(max(vy,velocity)+1);
   const drop=.5*vy*sec;
   const scatter=sec/flight;
   const run=sec-t;
   const q=tNoise(run*9,d,4.8)+.28*tNoise(run*26,d,3.2);
   const yy=R(lipY+drop*k);
   const xx=R(origin+(sec*velocity+scatter*(.83*q+.46*eddy))*k);
   const thick=max(1,C(k*(1.35+scatter*(2.6+q))));
   sec+=step;
   if(yy<0||yy>=H||xx< -thick||xx>=W+2)continue;
   const b=yy*W;
   const band=R(1.84+shading+q*1.66+scatter*1.94);
   for(let c=max(0,xx-1);c<=min(W-1,xx+thick);c++){
    const p=b+c;if(zbuf[p]<d-.25)continue;
    const colour=max(0,min(6,band+(c===xx+thick?1:0)-(c===xx-1?1:0)));
    rgba[p]=cascadePalette[colour];zbuf[p]=d;lake[p]=0;
   }
  }
 }
 // Small free droplets peel off the forward edge.
 for(let i=0;i<145;i++){
  const d=reach+(rand(i+200)-.5)*radius*1.86;
  const k=focus/(offset+d);
  const sec=mod(t+rand(i+60)*flight,flight);
  const x=R(xMid+(fallCentre+jetX(d,sec)+sec*(rand(i+33)*5-1))*k);
  const y=R(mid+(eye-crestHeight+.5*gravity*sec*sec)*k);
  if(x<0||x>=W||y<0||y>=H)continue;
  const a=y*W+x;
  if(zbuf[a]<d)continue;
  rgba[a]=cascadePalette[5];zbuf[a]=d;lake[a]=0;
 }
}

// A broken reflection is projected from the height and depth of the
// visible terrain. The water mask prevents shore pixels from being tinted.
let lake,mirror,lakeVisible;
const waterRamp=[
 [22,67,93],[23,81,108],[25,94,123],[29,110,134],[33,126,145],
 [44,144,151],[69,166,164],[100,186,175],[143,207,194],[193,229,216]
].map(a=>packRGB(...a));
function lakeSurface(cam,t){
 const {eye,focus,offset,mid,baseCliffX:anchor,along}=cam;
 if(anchor===null||eye>2300||!lakeVisible)return;
 mirror.fill(0);
 const half=W*.5,reflect=1-sm(480,1300,eye);
 if(mid+eye*focus/2600>H)return;
 if(reflect>0){
  for(let x=0;x<W;x++){
   const curve=(1+((x-half)/focus)**2)*focus/R2;
   let last=-1,prev=0;
   let bottom=H-1;
   while(bottom>=0&&!lake[bottom*W+x])bottom--;
   if(bottom<0)continue;
   for(let y=bottom-1;y>=0;y--){
    const p=y*W+x;
    if(lake[p]||!rgba[p])continue;
    const D=zbuf[p]+offset;
    if(D<1||D>30000)continue;
    const ry=R(2*(mid+eye*focus/D+curve*D)-y);
    if(ry<=y||ry>=H)continue;
    const start=last>=0&&ry>last&&ry-last<32&&abs(D-prev)<max(75,D*.25)?last+1:ry;
    for(let j=start;j<=ry;j++){
     const dst=j*W+x;
     if(lake[dst]&&!mirror[dst])mirror[dst]=rgba[p];
    }
    last=ry;prev=D;
   }
  }
 }
 for(let y=max(0,C(mid+eye*focus/2680));y<H;y++){
  const D=eye*focus/(y-mid),d=D-offset;
  const width=D/focus;
  const row=y*W;
  const z=F(d*.27),slow=t*.91;
  const flicker=waveLUT[F(z*421+slow*842)&4095];
  const zone=sm(1200,2250,D);
  const turbulence=sat(wind/46);
  for(let x=0;x<W;x++){
   const p=row+x;
   if(!lake[p])continue;
   const u=along-anchor+(x-half)*width;
   const cell=F((u+flicker*3)/12);
   const rip=LATTICE[(z*391+cell)&65535];
   const wave=tNoise(u-2*t,d*5,31);
   const field=tNoise(u+71,d*.9,183);
   const edge=(lake[p]-1)*.77;
   let col=2.1+1.32*field+.69*wave+.44*rip+edge*.84;
   const du=u-impactX,dd=d-21;
   const inPool=abs(du)<220&&abs(dd)<180;
   let foam=0;
   if(inPool){
    const r=sqrt(du*du*.81+max(0,abs(dd)-41)**2)+7*wave+10*field;
    col+=4.1*(1-sm(11,140,r));
    if(r<132){
     const rings=mod(r*.048-t*.54,1);
     foam=sm(51,7,r+9*rip)*.87+(rings<.105&&wave>-.2?.45*(1-sm(22,135,r)):0);
    }
   }
   const base=waterRamp[max(0,min(9,R(col)))];
   const rx=min(W-1,max(0,x+R((wave*2.7+rip*(2+2*turbulence)+flicker)*reflect)));
   const ry=max(0,min(H-1,y+R((rip+wave)*1.52)));
   const reflection=mirror[ry*W+rx];
   const strength=reflect*sat(.34+wave*.12+.09*rip)*(1-foam);
   let ink=reflection?mixInk(base,reflection,strength):base;
   if(rip>.67&&wave>.02&&flicker>.1)ink=mixInk(ink,0xfffff9d4,.24+.42*wave);
   if(rip<-.87&&flicker<-.83&&wave>.2)ink=mixInk(ink,0xfffcffef,.45);
   if(foam>.02)ink=mixInk(ink,0xfff3fbea,min(1,foam));
   rgba[p]=zone>0?mixInk(ink,rgba[p],zone):ink;
  }
 }
}

// Billows follow the impact footprint with soft, irregular, pixel-stepped edges.
function spray(cam,t){
 const {baseCliffX:anchor,eye,focus,along,mid,offset}=cam;
 if(anchor===null||eye>900||offset<200)return;
 for(let i=0;i<138;i++){
  const age=mod(t*(.49+.23*rand(i+73))+rand(i+94),1);
  const d=21+(rand(i+119)-.58)*149;
  const scale=focus/(d+offset);
  const u=impactX+(rand(i+55)-.48)*(49+51*age)+age*9;
  const x=R(.5*W+(anchor+u-along)*scale);
  const y=R(mid+(eye-3-age*(15+rand(i+331)*32))*scale);
  const r=R(scale*(3+age*12+5*rand(i+41)));
  if(y-r>=H||x+r<0||x-r>=W||r<=0)continue;
  const alpha=.37*(1-age)**1.5;
  for(let j=max(-r,-y);j<=min(H-y-1,r);j++){
   const span=R(.94*sqrt(r*r-j*j)+rand(i+F(j/3))*2);
   for(let xx=max(0,x-span);xx<=min(W-1,x+span);xx++){
    const p=(y+j)*W+xx;
    if(zbuf[p]<d-41)continue;
    rgba[p]=mixInk(rgba[p],0xfff0fbea,alpha);
   }
  }
 }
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
 const kind=i<2?0:[1,1,3,3,2,2,4,1,3,4,1,1][(i-2)%12];
 const length=[53,42,39,36,36][kind];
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
  if(x>=0&&x<W&&y>=0&&y<H&&d<=zbuf[p]+.35){rgba[p]=c;zbuf[p]=d;lake[p]=0}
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
 const ballast=packRGB(116,112,102);
 // Graded lakeside roadbed, gravel ballast, wooden sleepers and twin rails
 for(let u=-472;u<portal;u+=8){
  const a=point(u,railLevel),b=point(u+8,railLevel);
  if(a[0]<-15||a[0]>W+15||a[1]>H+35)continue;
  const span=u>=bridgeA-6&&u<bridgeB;
  face(point(u,railLevel,-9),point(u+8,railLevel,-9),point(u+8,railLevel,9),point(u,railLevel,9),span?rim:ballast);
  face(point(u,railLevel,-9),point(u+8,railLevel,-9),point(u+8,railLevel-5,-11),point(u,railLevel-5,-11),span?steel:dark);
  for(let side of [-4,4])line(point(u,railLevel+1,side),point(u+8,railLevel+1,side),steel);
  line(point(u,railLevel+1.2,-6),point(u,railLevel+1.2,6),dark);
 }
 // Warren deck truss below the tracks keeps the passing train readable.
 const edge=packRGB(102,134,134),steelShade=packRGB(32,59,71);
 const count=14,part=(bridgeB-bridgeA)/count;
 for(const side of [9,-11])for(let j=0;j<count;j++){
  const a=bridgeA+j*part,b=a+part;
  const p=(u,y)=>point(u,y,side);
  if(j===0||j===4||j===10||j===13){
   const c=j===13?b:a;
   face(p(c-5,0),p(c+5,0),p(c+3,17),p(c-3,17),steelShade);
   line(p(c-4,0),p(c-3,17),rim);
   line(p(c-6,16),p(c+6,16),steel);
  }
  line(p(a,16),p(b,16),steelShade);
  line(p(a,17),p(b,17),edge);
  line(p(a,17),p(a,31),steelShade);
  line(p(a,j%2?17:30),p(b,j%2?30:17),side>0?steelShade:edge);
  line(p(a,30),p(b,30),steelShade);
  line(p(a,33),p(b,33),rim);
 }
 // The tunnel meets the track on a diagonal cut into the hill.
 const gate=(l,h)=>point(portal-11+.41*l,h,l);
 for(let j=-20;j<=20;j++){
  const roof=railLevel+14+sqrt(400-j*j);
  line(gate(j,railLevel-3),gate(j,roof),abs(j)>14?steel:coal);
  line(gate(j,roof-4),gate(j,roof),j<0?ballast:rim);
  if(j===-16||j===15)line(gate(j,railLevel),gate(j,railLevel+22),rim);
 }
 const body=[packRGB(186,63,39),packRGB(40,88,119),packRGB(227,152,53),packRGB(192,198,178),packRGB(36,122,121),packRGB(138,53,38)];
 let nose=arc[302-first]+age*speed;
 if(nose>arc[portal-first]+2350)return;
 for(let i=0;i<wagons.length;i++){
  const {kind,length,colour}=wagons[i];
  const a=track(nose-length+1),b=track(nose-.8);
  nose-=length;
  if(a>portal-7||b<-470)continue;
  const da=route(a),db=route(b),dx=b-a,dd=db-da;
  const len=Math.hypot(dx,dd);
  const local=(alongCar,lateral,y)=>{
   y*=1.29;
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
   const stripe=packRGB(255,197,62),glass=packRGB(18,51,65),hood=packRGB(250,126,36);
   box(1,len-14,4,14,4.5,orange,coal);
   box(3,16,14,15,4,steel,coal);
   box(len-16,len-5,4,16,4.8,hood,steel);
   box(len-5,len-.3,4,10,4.2,red,orange);
   face(local(len-14,-5,10),local(len-6,-5,10),local(len-6,-5,15),local(len-14,-5,15),glass);
   line(local(len-14,-5,14),local(len-9,-5,14),rim);
   line(local(len-11,-5.3,10),local(len-11,-5.3,15),orange);
   line(local(len-17,-5.2,16),local(len-4,-5.2,16),coal);
   for(const pos of [5,9,13,23,26,29])line(local(pos,-4.9,9),local(pos,-4.9,13),dark);
   line(local(1,-5.1,7),local(len-1,-5.1,7),stripe);
   line(local(1,-5.1,5),local(len-2,-5.1,5),red);
   line(local(len-4,-4.6,10),local(len-1,-4.6,10),white);
   line(local(4,-5.2,2),local(12,-5.2,2),steel);
   line(local(len-13,-5.2,2),local(len-4,-5.2,2),steel);
   box(12,16,15,17,2,coal,steel);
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
   box(1,len-1,4,10,3.8,rust,dark);
   for(let j=0;j<3;j++)line(local(1,-4.2,5+j*2.2),local(len-1,-4.2,5+j*2.2),j===2?lit:packRGB(210,136,75));
   for(let j=3;j<len;j+=7)line(local(j,-4,3),local(j,-4,12),steel);
  }else if(kind===3){
   box(3,len-3,4,11,3.7,coal,steel);
   line(local(3,-4.1,10),local(len-3,-4.1,10),edge);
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
 invalidateNearCliff(cam.baseCliffX,cam.age);
 if(!frameImg||frameImg.width!==W||frameImg.height!==H){
  frameImg=g.createImageData(W,H);
  rgba=new Uint32Array(frameImg.data.buffer);
  occ=new Int32Array(W);zbuf=new Float32Array(W*H);crowns=new Int32Array(W);
  lake=new Uint8Array(W*H);mirror=new Uint32Array(W*H);
  riverMask=new Uint8Array(W*H);bankLine=new Int16Array(W);smoothBank=new Int16Array(W);
 }
 rgba.fill(0);zbuf.fill(Infinity);crowns.fill(H);occ.fill(H);glows.length=0;
 riverMask.fill(0);lake.fill(0);lakeVisible=false;bankLine.fill(H);

 const {focus,mid,eye,along,offset,horizon,baseCliffX}=cam;
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const high=sm(4200,16000,alt);
 // Cool Pacific Northwest atmospheric perspective (bluish depth, never muddy grey)
 const fogR=(night>.45?18:warm>.25?214*(1-cover*.25):146-cover*28)*(1-high*.36)+(night>.45?12:118)*high*.36;
 const fogG=(night>.45?34:warm>.25?154*(1-cover*.18):186-cover*22)*(1-high*.36)+(night>.45?26:162)*high*.36;
 const fogB=(night>.45?60:warm>.25?124*(1-cover*.10):206-cover*14)*(1-high*.36)+(night>.45?54:198)*high*.36;
 rebuildLUT(fogR,fogG,fogB,snowAmt,wetDark);

 const air=WindWorld.atmosphere(eye,s);
 const stands=WindWorld.detail.begin(0,W,H,rgba,occ,zbuf,crowns);
 const half=W*.5,maxD=WindWorld.horizon(eye+4700);
 let band=0,bottom=H;
 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d,D=d+offset;
  if(D<3||D>maxD||(d<0&&baseCliffX===null))continue;
  while(band<silhouettes.length&&D>=silhouettes[band].range)saveEdge(band++);
  const k=focus/D,base=mid+eye*k+focus*D/R2;
  const frontX=baseCliffX!==null&&d<490&&j>0?
    (rows[j-1].d<=-148?-Infinity:rows[j-1].rim+baseCliffX):Infinity;
  const ceilMax=d<-148?235:d<880?440:d<1900?363:d<3100?686:d<4400?1210:d<10400?2270:3960;
  if(j%12===0){
   bottom=0;
   for(let x=0;x<W;x++)bottom=max(bottom,occ[x]);
  }
  if(base-k*ceilMax>bottom+2)continue;
  const step=1/(k*r.dx),start=along/r.dx-half*step;
  const pad=d<2850?3+C(10/r.dx):3;
  const iMin=F(start)-pad,iMax=C(start+step*W)+pad;
  const pending=baseCliffX!==null&&cam.age<r.prepareAt;
  if(pending!==r.pending){
   r.first=1;r.last=0;r.high=-1e9;r.pending=pending;
  }
  cacheStrip(r,iMin,iMax,pending?null:baseCliffX);
  if(base-k*(r.high+40)>bottom+2)continue;
  const lat=D/(R2*focus),fade=air(D);
  // Local haze dissipates at altitude.
  const mist=(.15*sm(480,5000,D)+.08*sm(6800,23000,D))*(1-sm(1800,9300,eye));
  const fog=R(63*sat(fade+mist*(1-fade)))*1024;
  const rh=r.h,cols=r.col,detail=r.detail,shade=r.shade;

  // Sample props by world cell, including trees that straddle the viewport.
  if(d<2850&&r.high>1){
   const margin=1+C(10/r.dx),ci0=F(start)-margin,ci1=C(start+step*W)+margin;
   for(let ci=ci0;ci<=ci1;ci++){
    const cp=ci&MASK;
    const det=detail[cp]&127;
    if(!det)continue;
    const px=R((ci-start)/step);
    if(px<-52||px>=W+52)continue;
    const cx=min(W-1,max(0,px));
    const centre=base+lat*(px-half)*(px-half);
    const py=R(centre-rh[cp]*k);
    if(py<=occ[cx]+38*k){
     stampProp(px,py,det,k,ci*53+31*j,time,night,snowAmt,d);
    }
   }
  }

  stands(d,k,base,lat,start,step,rh,cols,MASK,fog/64512,0,0,d<CLIFF_DISSOLVE_MAX&&!pending?baseCliffX:null);
  const rowCeiling=base-k*r.high;
  for(let x=0;x<W;x++){
   const end=occ[x];if(!end||rowCeiling>end+.5)continue;
   const q=start+x*step,i=F(q),v=q-i,p=i&MASK,idx=R(q)&MASK;
   const boundary=(detail[p]^detail[(i+1)&MASK])&128;
   const elev=boundary?rh[idx]:rh[p]+(rh[(i+1)&MASK]-rh[p])*v;
   const centre=base+lat*(x-half)*(x-half);
   const top=max(0,R(centre-elev*k));
   if(top>=end)continue;
   // Quantised directional light across slopes.
   const slope=(rh[(idx+1)&MASK]-rh[(idx-1)&MASK])/(2*r.dx);
   const rawLight=slope/(.32+abs(slope));
   const light=d<850?R(4*rawLight):rawLight>.52?4:rawLight>.18?2:rawLight>-.17?0:rawLight>-.50?-3:-5;
   let tone=cols[idx];
   // Cool shadow tones on the snowfields.
   if(tone===25&&light<0)tone=light<-3?26:27;
   const water=tone>=10&&tone<=13;
   const worldX=q*r.dx;
   const level=min(31,max(0,15+shade[idx]+(water?0:light)));
   const ink=paintTable[fog+tone*32+level];
   const face=(detail[idx]&128)&&baseCliffX!==null&&end-top>max(2,1.4*k)&&
     (d< -36||end-top>6*k||frontX<worldX+r.dx*.56);

   if(face){
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(rgba[off])continue;
     rgba[off]=y>top?wallInk(worldX-baseCliffX,d,(centre-y)/k,elev,fog):ink;
     zbuf[off]=d;
    }
   }else if(water&&D<2600){
    if(elev>150){
     // Upper river: mark mask & shoreline for clean 2D pixel-art river pass (Maldives + Tokyo style)
     if(top<bankLine[x])bankLine[x]=top;
     for(let y=top,off=y*W+x;y<end;y++,off+=W){
      if(rgba[off])continue;
      rgba[off]=ink;
      zbuf[off]=d;
      riverMask[off]=1;
     }
    }else{
     for(let y=top,off=y*W+x;y<end;y++,off+=W){
      if(rgba[off])continue;
      lakeVisible=true;lake[off]=1+(tone-10)*2;
      rgba[off]=ink;zbuf[off]=d;
     }
    }
   }else if(end-top<=2||d<480){
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(!rgba[off]){rgba[off]=ink;zbuf[off]=d;}
    }
   }else{
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     if(rgba[off])continue;
     rgba[off]=ink;zbuf[off]=d;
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
 if(baseCliffX!==null&&eye<1900)railway(cam,time,s);
 if(eye<1650)drawCabins(cam,s,time,air,fogR,fogG,fogB,snowAmt);
 drawRiver2D(cam,s,time,air,fogR,fogG,fogB);
 cascade(cam,time);
 lakeSurface(cam,time);
 spray(cam,time);
 g.putImageData(frameImg,0,0);
}

// Authentic wild Pacific Northwest / Alpine mountain river pass:
// 1) Cold mineral pine-slate river + IRL braided in-water current ribbons & 3D crest/trough swells flowing rightward
// 2) Multi-sized, water-grounded granite boulders with upstream pillow, curved side flow & sheltered dark Kehrwasser eddy
// 3) Fixed-depth (zero-teleport!) rightward foam threads with bank-to-channel speed profile, individual overtaking & organic lifecycle
function drawRiver2D(cam,s,t,air,fogR,fogG,fogB){
 const {focus,mid,eye,along,offset,baseCliffX:anchor}=cam;
 const half=W*.5;
 let minBank=H;
 for(let x=0;x<W;x++)if(bankLine[x]<minBank)minBank=bankLine[x];
 if(minBank>=H-1)return;

 // Smooth shoreline height by 1px laterally to prevent reflection column tears
 for(let x=0;x<W;x++){
  const b=bankLine[x];
  if(b>=H){smoothBank[x]=H;continue;}
  const bl=x>0&&bankLine[x-1]<H?bankLine[x-1]:b;
  const br=x+1<W&&bankLine[x+1]<H?bankLine[x+1]:b;
  smoothBank[x]=R((bl+b*2+br)*.25);
 }

 const blendRGB=(dst,r,gr,b,a)=>{
  const dr=dst&255,dg=(dst>>>8)&255,db=(dst>>>16)&255,u=1-a;
  return packRGB(dr*u+r*a,dg*u+gr*a,db*u+b*a);
 };

 const altAbove=max(0,eye-PLATEAU_Y-6.8);
 const spark=1/(1+altAbove*.0042);
 const reflStrength=cam.near*sm(.04,.45,cam.near);
 const spanY=max(1,H-minBank);
 const reflMaxDy=max(8,R(98*(.34+.66*cam.near)));

 // 1) Cold alpine river base + IRL braided in-water current ribbons & directional 3D wave swells
 //    Every phase uses world-depth rz (NEVER wobbling minBank) and scrolls smoothly rightward (+X)
 for(let y=minBank;y<H;y++){
  const u=sat((y-minBank)/spanY);
  let br,bg,bb;
  if(u<.20){
   const q=u/.20;
   br=42*(1-q)+26*q; bg=74*(1-q)+64*q; bb=70*(1-q)+72*q;
  }else if(u<.64){
   const q=(u-.20)/.44;
   br=26*(1-q)+16*q; bg=64*(1-q)+48*q; bb=72*(1-q)+63*q;
  }else{
   const q=(u-.64)/.36;
   br=16*(1-q)+25*q; bg=48*(1-q)+64*q; bb=63*(1-q)+78*q;
  }

  const rz=max(4,(eye-PLATEAU_Y)*focus/max(.32,y-mid));
  const scale=focus/rz;
  const fm=air(rz);
  const invFm=1-fm;

  // IRL cross-river velocity profile: slow bank friction (rz>72), roaring mid-channel Stromstrich (rz~22-56)
  const chBell=exp(-(((rz-36)/29)**2));
  const flowVel=.24+.76*chBell;
  // Screen-space rightward flow velocity in metres/sec per depth row (smooth, zero jitter/teleport)
  const vRibbon=(1.6+6.8*flowVel);
  const vSwell=(2.4+9.2*flowVel);
  const x0=along-half/scale;
  const rimAt=anchor===null?0:anchor+lip(rz-offset)-along;

  // Meandering braided current lanes (Strömungszöpfe) directly in the water mass
  const dRib=.22*wavePeriod/scale;
  let ribA=(x0*.22-t*vRibbon*.22+rz*.62+sin(rz*.18)*1.4)*wavePeriod;
  const dRib2=.11*wavePeriod/scale;
  let ribB=(x0*.11-t*vRibbon*.08-rz*.44)*wavePeriod;

  // 3D directional hydraulic swells (bright sky-lit crest paired with dark shadow trough)
  const da=.92*wavePeriod/scale,db=.48*wavePeriod/scale;
  let a=(x0*.92-t*vSwell*.92+rz*3.1)*wavePeriod;
  let beta=(x0*.48-t*vSwell*.64-rz*1.9)*wavePeriod;
  const rowOff=y*W;

  for(let x=0;x<W;x++,a+=da,beta+=db,ribA+=dRib,ribB+=dRib2){
   const off=rowOff+x;
   if(riverMask[off]!==1)continue;
   const by=smoothBank[x];
   const dy=y-by;

   // Braided current ribbons inside the water itself (darker deep chutes & brighter aerated lanes)
   const braid=(waveLUT[ribA&4095]*.68+waveLUT[ribB&4095]*.48)*flowVel*spark;
   // Directional choppy swells with distinct crest/trough contrast
   const w1=waveLUT[a&4095];
   const w2=waveLUT[beta&4095];
   const swell=(w1+.52*w2);
   // Subtle asymmetric relief: brighter crest, deeper cool trough
   const relief=(swell>0?swell*6.2:swell*5.0)*(.42+.58*flowVel)*spark;

   const q=R((braid*.85+relief*.058)*2);
   let r=br+3*q,gr=bg+39+q*7,b=bb+50+q*8;

   // Choppy bank & conifer reflection (clearer in slow bank eddy, broken up in fast channel)
   if(reflStrength>.01&&dy>=0&&dy<reflMaxDy){
    const v=dy/reflMaxDy;
    const sy=max(0,min(by-1,R(2*by-y+(1.0+v*3.2)*swell)));
    const sx=min(W-1,max(0,x+R(swell*(1.6+v*3.4))));
    const ref=rgba[sy*W+sx];
    if(ref){
     const rw=.72*(1-v)*reflStrength;
     const inv=1-rw;
     const rr=(ref&255)*.78,rg=((ref>>>8)&255)*.88,rb=((ref>>>16)&255)*.94;
     r=inv*r+rw*rr;gr=inv*gr+rw*rg;b=inv*b+rw*rb;
    }
   }

   // Wet riverbank contact shadow + delicate broken waterline lap
   if(dy===0&&cam.near>.05){
    const sh=.38*cam.near;
    r=r*(1-sh)+10*sh;gr=gr*(1-sh)+28*sh;b=b*(1-sh)+36*sh;
   }else if(dy===1&&cam.near>.05&&swell>.42){
    const lap=(.18+(swell-.42)*.26)*cam.near;
    r=r*(1-lap)+202*lap;gr=gr*(1-lap)+222*lap;b=b*(1-lap)+228*lap;
   }

   if(anchor!==null){
    const dx=rimAt-(x-half)/scale;
    const crest=sm(54,0,dx)*sat(.72+.23*q+.14*w1);
    r+=(173-r)*crest;gr+=(224-gr)*crest;b+=(222-b)*crest;
   }
   rgba[off]=packRGB(r*invFm+fogR*fm,gr*invFm+fogG*fm,b*invFm+fogB*fm);
  }
 }

 // 2) Multi-sized, water-grounded granite river boulders with realistic IRL flow deflection:
 //    upstream water cushion, fast curving side streamlines, sheltered dark Kehrwasser eddy, smooth drifting foam parcels
 if(spark>.10){
  const cellW=54;
  const xSpan=(W*.5+76)*(offset+112)/focus;
  const c0=F((along-xSpan)/cellW)-1,c1=C((along+xSpan)/cellW)+1;

  const drawGroundedRock=(ix,iy,rw,rh,type,seed,scale,vis,fm)=>{
   const hasMoss=type===0&&rand(seed+41)>.32;
   const lean=(rand(seed+42)-.5)*.45;

   // 2a) Sheltered dark downstream Kehrwasser (eddy pocket) + curved side flow + smooth V-wake
   const wakeLen=min(84,max(14,R((8.0+rw*1.2+rand(seed+4)*8)*max(1.2,scale*.85))));
   const eddyLen=max(4,R(rw*2.3));
   for(let k=1;k<=wakeLen;k++){
    const px=ix+k;
    if(px<0||px>=W)continue;
    const frac=k/wakeLen;
    const fade=(1-frac)*(1-frac)*vis;

    // Sheltered darker eddy pool immediately behind the rock, tapering back into the fast current
    if(k<=eddyLen){
     const eFrac=k/eddyLen;
     const halfH=max(1,R((rh*.52+1.2)*(1-eFrac*.65)));
     const eAlpha=.34*(1-eFrac*.75)*vis;
     for(let dy=-halfH+1;dy<=halfH;dy++){
      const ty=iy+dy;
      if(ty>=minBank&&ty<H&&riverMask[ty*W+px]===1){
       rgba[ty*W+px]=blendRGB(rgba[ty*W+px],8,24,34,eAlpha*(1-abs(dy)/(halfH+1.2)));
      }
     }
    }

    // Smoothly curved shear lines wrapping around the rock shoulders and reconverging slightly downstream
    const bulge=sin(min(1,frac*2.4)*PI)*.55;
    const spread=max(1.2,rw*.30)+bulge*rh*.55+k*(.075+.03*rand(seed+6));
    const waveShift=k*.26-t*10.5+seed;
    const wPulse=.5+.5*sin(waveShift);
    for(const side of [-1,1]){
     const wy=R(iy+side*(spread*.76));
     if(wy<minBank||wy>=H)continue;
     const off=wy*W+px;
     if(riverMask[off]!==1)continue;
     if(wPulse>.22){
      const hot=wPulse>.70;
      const a=(hot?.48:.26)*fade*(.45+.55*wPulse);
      rgba[off]=blendRGB(rgba[off],hot?234:156,hot?245:194,hot?249:200,a);
      // Paired dark trough just below the lower wake arm
      if(side===1&&wy+1<H&&riverMask[off+W]===1){
       rgba[off+W]=blendRGB(rgba[off+W],8,28,38,.20*fade);
      }
     }
    }
   }

   // Smoothly drifting detached foam parcels peeling rightward off the rock (zero integer-hash jumping!)
   const nFroth=max(4,min(11,R(rw*1.1)));
   for(let p=0;p<nFroth;p++){
    const ps=seed+p*73+211;
    const period=.65+rand(ps+1)*.75;
    const age=mod(t/period+rand(ps+2),1);
    const fx=R(ix+rw*.55+age*wakeLen*(.65+.35*rand(ps+3)));
    const side=(p%2?1:-1)*(.28+.62*rand(ps+4));
    const sp=max(1,rw*.28)+age*wakeLen*.085;
    const fy=R(iy+side*sp+sin(age*6+ps)*.6);
    const fLen=max(1,R((1.5+rand(ps+5)*2.8)*(1-age*.55)));
    const fAlpha=sin(PI*age)*(.28+.30*rand(ps+6))*vis;
    if(fy<minBank||fy>=H)continue;
    for(let dx=0;dx<fLen;dx++){
     const px=fx+dx;
     if(px>=0&&px<W&&riverMask[fy*W+px]===1){
      rgba[fy*W+px]=blendRGB(rgba[fy*W+px],226,242,246,fAlpha);
     }
    }
   }

   // 2b) Submerged dark underwater rock base & rippled shadow BELOW flat waterline (anchors rock IN water)
   const subH=max(2,min(5,R(rh*.52+1)));
   for(let dy=1;dy<=subH;dy++){
    const py=iy+dy;
    if(py<minBank||py>=H)continue;
    const subSpan=max(1,R(rw*(1.04-dy*.14)));
    const shim=R(sin(t*8.5+dy*2.1+seed)*.7);
    const subA=(.50-.10*dy)*vis;
    for(let dx=-subSpan;dx<=subSpan;dx++){
     const px=ix+dx+shim;
     if(px<0||px>=W)continue;
     const off=py*W+px;
     if(riverMask[off]!==1)continue;
     rgba[off]=blendRGB(rgba[off],10,30,40,subA);
    }
   }

   // Type 3: Submerged boulder shelf — dark submerged slab + boiling whitewater dome above
   if(type===3){
    const pulse=.60+.40*sin(t*10.5+seed);
    for(let dy=-max(1,R(rh*.5));dy<=1;dy++){
     const py=iy+dy;
     if(py<minBank||py>=H)continue;
     const sp=max(1,R(rw*(1-abs(dy)*.32)));
     for(let dx=-sp;dx<=sp;dx++){
      const px=ix+dx;
      if(px<0||px>=W)continue;
      const off=py*W+px;
      if(riverMask[off]!==1)continue;
      if(dy<=0){
       const foam=dx<-sp*.1||rand(dx*31+dy*17+seed)>.45;
       rgba[off]=blendRGB(rgba[off],foam?236:142,foam?246:182,foam?250:190,(foam?.60:.32)*pulse*vis);
      }else{
       rgba[off]=blendRGB(rgba[off],14,42,52,.42*vis);
      }
     }
    }
    return;
   }

   // 2c) Emergent jagged granite rock body ABOVE flat waterline (dy = -rh .. 0)
   for(let dy=-rh;dy<=0;dy++){
    const py=iy+dy;
    if(py<minBank||py>=H)continue;
    const hFrac=abs(dy)/max(1,rh);
    const crestCurve=sqrt(max(0,1-Math.pow(hFrac,1.55)));
    const jagL=.82+.30*rand(seed+dy*19+3);
    const jagR=.80+.32*rand(seed+dy*23+7);
    const shift=R(lean*dy*1.3);
    const lx=-max(1,R(rw*crestCurve*jagL))+shift;
    const rx=max(1,R(rw*crestCurve*jagR))+shift;
    for(let dx=lx;dx<=rx;dx++){
     const px=ix+dx;
     if(px<0||px>=W)continue;
     const off=py*W+px;
     if(riverMask[off]!==1)continue;
     const wetBand=dy===0||(dy===-1&&rh>=4);
     const nx=(dx-shift)/max(1,rw);
     const facetNoise=rand(dx*41+dy*67+seed);
     let cr,cg,cb;
     if(wetBand){
      cr=26;cg=38;cb=44;
     }else if(hasMoss&&hFrac>.62&&nx>-.45&&nx<.35&&facetNoise>.30){
      cr=54;cg=76;cb=46;
     }else if(hFrac>.48&&nx<.28){
      cr=114+R(facetNoise*14);cg=118+R(facetNoise*12);cb=112+R(facetNoise*10);
     }else if(nx<.18){
      cr=76+R(facetNoise*10);cg=84+R(facetNoise*10);cb=86+R(facetNoise*10);
     }else{
      cr=42+R(facetNoise*8);cg=52+R(facetNoise*8);cb=58+R(facetNoise*8);
     }
     rgba[off]=blendRGB(rgba[off],cr*(1-fm)+fogR*fm,cg*(1-fm)+fogG*fm,cb*(1-fm)+fogB*fm,.96*vis);
    }
   }

   // 2d) Wrapped whitewater waterline collar + surging upstream (left) impact pillow
   const pulse=.58+.42*sin(t*11.0+seed);
   for(let dx=-rw-1;dx<=rw;dx++){
    const px=ix+dx;
    if(px<0||px>=W)continue;
    const isFront=dx<=-rw*.35;
    const foamOn=isFront||sin(dx*.8-t*8.5+seed)>.14;
    if(!foamOn)continue;
    const wy=iy+(dx>0&&dx<rw*.7?1:0);
    if(wy>=minBank&&wy<H&&riverMask[wy*W+px]===1){
     const a=(isFront?(.60+.22*pulse):(.28+.20*pulse))*vis;
     rgba[wy*W+px]=blendRGB(rgba[wy*W+px],238,247,250,a);
    }
   }
   for(let dy=-max(1,R(rh*.65));dy<=1;dy++){
    const py=iy+dy;
    if(py<minBank||py>=H)continue;
    const px=ix-rw-1+(dy<0?1:0);
    if(px>=0&&px<W&&riverMask[py*W+px]===1){
     rgba[py*W+px]=blendRGB(rgba[py*W+px],244,250,253,(.56+.26*pulse)*vis);
    }
    if(px-1>=0&&px-1<W&&dy>=-1&&riverMask[py*W+px-1]===1){
     rgba[py*W+px-1]=blendRGB(rgba[py*W+px-1],172,206,212,.34*pulse*vis);
    }
   }

   // 2e) Small crisp splashing droplets at the upstream rock impact
   if(rw>=4){
    const nDrops=rw>=8?4:2;
    for(let dIdx=0;dIdx<nDrops;dIdx++){
     const age=mod(t*(2.1+rand(seed+dIdx*17)*1.3)+rand(seed+dIdx*31),1);
     const lift=sin(PI*age)*(1.8+rh*.7+rand(seed+dIdx*43)*2.0);
     const sx=R(ix-rw*.85+age*(rw*1.15)-1.2*(1-age));
     const sy=R(iy-1-lift);
     if(sx>=0&&sx<W&&sy>=minBank&&sy<H&&riverMask[sy*W+sx]===1){
      rgba[sy*W+sx]=blendRGB(rgba[sy*W+sx],244,250,254,.72*sin(PI*age)*vis);
     }
    }
   }
  };

  for(let ci=c0;ci<=c1;ci++){
   for(let lane=0;lane<3;lane++){
    const seed=ci*733+lane*4919+17;
    const chance=lane===0?.50:lane===1?.24:.32;
    if(rand(seed)>chance)continue;
    const wx=(ci+.12+rand(seed+1)*.76)*cellW;
    const rC=river(wx),rH=halfRiver(wx);
    const wd=lane===0
     ?(rC+rH*(.42+rand(seed+2)*.40))
     :lane===1
      ?(rC+rH*((rand(seed+2)>.5?1:-1)*(.18+rand(seed+9)*.22)))
      :(rC-rH*(.42+rand(seed+2)*.36));
    if(anchor!==null&&wx>anchor+lip(wd)-22)continue;
    const D=wd+offset;
    if(D<6||D>155)continue;
    const scale=focus/D;
    if(scale<1.3)continue;
    const sx=W*.5+(wx-along)*scale;
    const sy=mid+(eye-PLATEAU_Y)*scale+focus*D/R2;
    const ix=R(sx),iy=R(sy);
    if(ix<-64||ix>=W+64||iy<minBank+3||iy>=H-3)continue;
    if(ix>=0&&ix<W&&riverMask[iy*W+ix]!==1)continue;

    const fm=air(D);
    const vis=(1-fm)*spark*sm(1.3,3.0,scale);
    if(vis<.05)continue;

    const roll=rand(seed+3);
    const type=roll>.76?0:roll>.44?1:roll>.18?2:3;
    const sizeMul=type===0?(1.55+rand(seed+11)*1.05):type===1?(.95+rand(seed+11)*.65):type===2?(.48+rand(seed+11)*.38):(.90+rand(seed+11)*.75);
    const rw=max(2,min(15,R(1.15*sizeMul*scale)));
    const rh=max(1,min(9,R(.64*sizeMul*scale)));

    if(type===2){
     drawGroundedRock(ix,iy,rw,rh,1,seed,scale,vis,fm);
     const ox=max(3,R(rw*1.55+1)),oy=rand(seed+55)>.5?1:-1;
     drawGroundedRock(ix+ox,iy+oy,max(2,R(rw*.72)),max(1,R(rh*.72)),1,seed+97,scale,vis,fm);
     if(rand(seed+58)>.45){
      drawGroundedRock(ix-max(2,R(rw*1.1)),iy+1,max(2,R(rw*.58)),max(1,R(rh*.55)),3,seed+193,scale,vis,fm);
     }
    }else{
     drawGroundedRock(ix,iy,rw,rh,type,seed,scale,vis,fm);
    }
   }
  }
 }

 // 3) Fixed-depth rightward current & foam threads (ZERO minBank teleporting, ZERO conveyor-belt uniformity!)
 //    - Anchored to constant geometric world depths D_row so screen Y & scale never jump when bank curves
 //    - Strong IRL cross-river velocity profile: slow bank eddy -> 3x faster roaring mid-channel Stromstrich
 //    - Individual speed variation (vMul 0.58–1.48) so faster surges visibly overtake slower threads
 //    - Organic lifecycle: threads form, stretch in the current, and dissolve naturally (sin(PI*age))
 //    - Paired crest + dark trough (wy + 1) for 3D wave relief
 if(spark>.025){
  const numLanes=58;
  const dMin=9.5,dMax=112;
  const dRatio=dMax/dMin;
  for(let j=0;j<numLanes;j++){
   const dFrac=j/(numLanes-1); // 0 = near foreground, 1 = far bank
   const D_row=dMin*Math.pow(dRatio,dFrac);
   const scale=focus/D_row;
   const wy=R(mid+(eye-PLATEAU_Y)*scale+focus*D_row/R2);
   if(wy<minBank+1||wy>=H-1)continue;

   const rowFade=(1-air(D_row))*spark;
   if(rowFade<.02)continue;

   // IRL river speed profile across channel width: slow bank friction -> roaring mid-channel Stromstrich
   const chBell=exp(-(((D_row-36)/27)**2));
   const bankSlow=1-sm(64,108,D_row)*.68;
   const vLane=(1.5+10.5*chBell)*bankSlow; // metres/sec rightward
   const foamLane=.48+.52*sin(j*.71+sin(j*.29)*1.6);
   const nSlots=9+F(7*(1-dFrac*.65));
   const baseLen=(2.4+(1-dFrac)*18.0)*(.70+.55*chBell)/(1+altAbove*.014);

   for(let m=0;m<nSlots;m++){
    const slotSeed=j*997+m*131+17;
    const period=1.45+rand(slotSeed+1)*2.05;
    const rawAge=t/period+rand(slotSeed+2);
    const cycle=F(rawAge);
    const age=rawAge-cycle;
    const id=slotSeed+cycle*1973;

    // Wide per-thread velocity variation -> realistic turbulence & faster threads overtaking slower ones
    const vMul=.56+rand(id+3)*.92;
    const vScreen=vLane*vMul*scale;
    const travel=vScreen*period;
    const xOrigin=-travel*.45+rand(id+4)*(W+travel*.45);
    const rx=R(xOrigin+age*travel);
    if(rx>W+4)continue;

    const env=sin(PI*age);
    if(env<.04)continue;
    const rLen=max(1,R(baseLen*(.45+.75*env)*(.55+.65*rand(id+5))*(.72+.45*vMul)));
    if(rx+rLen<0)continue;

    const kind=rand(id+6);
    const foamCut=.78-.24*chBell*foamLane;
    let cr,cg,cb,alpha,hasTrough=false;
    if(kind>foamCut){
     // Crisp whitewater foam crest
     cr=232;cg=244;cb=248;
     alpha=(.16+rand(id+7)*.34*(.45+.55*chBell))*env*rowFade;
     hasTrough=rLen>=3;
    }else if(kind>.34){
     // Cool aerated mineral-jade current streak
     cr=118;cg=162;cb=168;
     alpha=(.10+rand(id+7)*.18*(.40+.60*chBell))*env*rowFade;
    }else{
     // Dark hydraulic wave trough for moving 3D water relief
     cr=7;cg=26;cb=38;
     alpha=(.14+rand(id+7)*.22)*env*rowFade;
    }

    const x0=max(0,rx),x1=min(W,rx+rLen);
    const pRow=wy*W;
    for(let x=x0;x<x1;x++){
     const off=pRow+x;
     if(riverMask[off]===1)rgba[off]=blendRGB(rgba[off],cr,cg,cb,alpha);
    }
    // Paired dark shadow trough 1px directly underneath bright wave crests (3D relief)
    if(hasTrough&&wy+1<H){
     const tRow=(wy+1)*W;
     const tAlpha=.18*env*rowFade;
     for(let x=x0;x<x1;x++){
      const off=tRow+x;
      if(riverMask[off]===1)rgba[off]=blendRGB(rgba[off],8,26,38,tAlpha);
     }
    }
    // Crisp sunlit whitecap speck at leading (+X, downstream) tip of fast mid-channel foam crests
    if(kind>foamCut+.07&&rLen>=4){
     const sx=min(W-1,max(0,rx+rLen-1));
     const off=pRow+sx;
     if(riverMask[off]===1)rgba[off]=blendRGB(rgba[off],248,252,255,.52*env*rowFade*(.45+.55*chBell));
    }
   }
  }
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
 lastAlt=z;lastLight=s;lastViewW=w;lastViewH=h;lastViewer=!!viewer;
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
 lastWaterY=(cam.mid+cam.focus*(cam.eye-PLATEAU_Y)/(cam.offset+21))*(h/H);
 drawTerrain(cam,s,time,snowAmt,wetDark,z);
 const midBank=smoothBank?smoothBank[min(W-1,max(0,R(W*.48)))]:H;
 lastBankY=(midBank<H?midBank:R(H*.56))*(h/H);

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

// Low-flight card layout & framing matching Maldives so the glider skims low over the river
let card=null,cardSig='',baseCentre=.56,cardTop=27.5;
function resetCard(){
 if(!card)return;
 card.removeAttribute('data-lagoon');
 for(const key of ['--lagoon-y','--lagoon-font','--lagoon-width','--lagoon-height'])card.style.removeProperty(key);
 card=null;cardSig='';
}
function layoutCard(){
 if(typeof document==='undefined'||typeof document.getElementById!=='function')return;
 const panel=document.getElementById('game');
 if(!panel||!card)return;
 const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight;
 if(!w||!h||!card.getClientRects().length)return;
 const sig=[w,h,card.textContent,document.fonts?.status].join('|');
 if(sig===cardSig)return;
 cardSig=sig;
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
 baseCentre=max(.56,min(.64,bottom/h+min(w/h*.0032,.0057)*1.80*13+.02));
}
function framing(f,isPlaying,dt){
 if(isPlaying&&!card&&typeof document!=='undefined'&&typeof document.querySelector==='function'){
  card=document.querySelector('#game .question-card');
 }
 if(card&&isPlaying){
  layoutCard();
  const normal=innerHeight<=550?52:58;
  card.style.setProperty('--lagoon-y',(normal+(cardTop-normal)*sm(0,1,f)).toFixed(2)+'%');
 }
 // Account for the +0.11 enf vertical offset in index.html / solo.html / viewer03.js
 // so the glider skims at ~56–64% height right over the river (matching Maldives' low start).
 return {zoom:1+.80*f,centre:(isPlaying?baseCentre:.56)-.11};
}

function update(on,isPlaying,dt,still){
 const step=min(.25,max(0,dt||0));
 reduced=!!still;
 if(card&&(!on||!isPlaying||close(lastAlt)<=.01))resetCard();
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
// Maldives-style pixelated water droplets on the camera lens during low river flight
function overlay(out,w,h,alt,time,s={}){
 if(reduced||(typeof reduce!=='undefined'&&reduce))return;
 if(time<lastDropTime||time-lastDropTime>4)resetDrops();
 lastDropTime=time;
 const near=close(alt);
 const breeze=sat(wind/32),night=s.night||0;
 const px=max(1,R(min(w,h)/205));
 out.save();
 out.imageSmoothingEnabled=false;
 for(let i=0;i<riverDrops.length;i++){
  const d=riverDrops[i],age=time*(.34+.34*rand(i*31+6))+rand(i*57+4),cycle=F(age),q=age-cycle;
  if(cycle!==d.cycle){
   d.cycle=cycle;
   d.amount=(alt<16&&near>.18)?(1-sm(3,16,alt))*near*(.58+.42*breeze):0;
   d.seed=i*331+cycle*17;
  }
  const a=d.amount*sm(0,.07,q)*(1-sm(.52,1,q))*(1-night*.35);
  if(a<.01)continue;
  const edge=i%3,r=d.seed;
  const size=rand(r+7),b=size>.76?4:size>.36?3:2;
  const u=edge===0?.10+rand(r+3)*.8:edge===1?.03+rand(r+5)*.088:.89+rand(r+6)*.09;
  const v=edge===0?.94+rand(r+12)*.04:.48+rand(r+22)*.42;
  const x=R(u*w/px-2*q*(.4+breeze))*px;
  const y=R(v*h/px+q*q*(edge===0?2:size*9))*px;
  const rect=(dx,dy,bw,bh,col,alpha)=>{
   out.fillStyle=col;out.globalAlpha=a*alpha;out.fillRect(x+dx*px,y+dy*px,bw*px,bh*px);
  };
  rect(0,1,b,b-1,'#143544',.40);
  rect(0,0,b,b-1,night?'#7ba4b4':'#cfe6ec',.44);
  rect(0,0,1,1,'#ffffff',.94);
  if(b>2)rect(1,b-1,b-2,1,'#e6f4f7',.68);
  if(b===4){rect(-2,-1,1,1,'#d8eef2',.50);rect(1,-R(q*3),1,1,'#a8ccd4',.28);}
 }
 out.restore();
}

// Low-flight glider + Maldives-grade contact shadow, rippled river reflection & crisp visible wake spray
function plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom){
 const drawPlane=target=>window.Kilimanjaro?.plane?.(target,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom);
 const z=lastAlt;
 if(z>=30||f<=.02||!window.Kilimanjaro?.plane){
  drawPlane(out);
  return;
 }
 const w=lastViewW||out.canvas.width,h=lastViewH||out.canvas.height;
 if(planeBuf.width!==w||planeBuf.height!==h){planeBuf.width=w;planeBuf.height=h;}
 planeCtx.clearRect(0,0,w,h);planeCtx.imageSmoothingEnabled=false;
 drawPlane(planeCtx);

 const k=min(w*.0032,h*.0057)*zoom;
 // Waterline directly under the lowered low-skimming glider (coupled like Maldives)
 const seaY=y+(13+9*z)*k;
 const night=lastLight?.night||0,cover=lastLight?.cover||0;
 const warm=max(lastLight?.dusk||0,lastLight?.dawn||0);
 const chop=sat(wind/32);
 // True pixel-art block size matching the 360p buffer resolution
 const px=max(1,R(h/360));
 const snap=v=>R(v/px)*px;

 out.save();
 out.imageSmoothingEnabled=false;

 if(seaY<h+36*k){
  // 1) Subtle directional contact shadow on the river surface (Maldives method)
  const env=window.V16env?.state?.();
  const sun=env?sat((env.minute-env.rise)/max(1,env.set-env.rise)):0.5;
  const sx=1.92*cos(PI*sun);
  if(typeof window.paint195==='function'&&night<.98&&shadeCtx){
   shadeCtx.clearRect(0,0,350,154);
   shadeCtx.fillStyle='#092432';
   const project=(u,v,r)=>[175+3*(v+sx*r-u*.058),77+.314*(u-.5*r)];
   const face=pts=>{
    shadeCtx.beginPath();
    for(const [a,b] of pts)shadeCtx.lineTo(R(a),R(b));
    shadeCtx.closePath();shadeCtx.fill();
   };
   window.paint195(0,0,time,pitch*(1-.71*f)+(.017+.093*pulse)*f,roll*(1-.83*f),yaw*(1-.91*f)*(1-profile*.85),force,1-(1-profile)*(1-.72*f),false,1,false,{project,face});
   out.globalAlpha=.11*f*(1-night)*Math.pow(1-sat(cover),2)*(.54+.46*sin(PI*sun))*(1-sm(0,12,z));
   const size=k/3;
   out.drawImage(shadeBuf,R(x+sx*(seaY-y)-175*size),R(seaY-77*size),R(350*size),R(154*size));
  }

  // 2) Choppy rippled glider reflection on the fast mountain river
  const squeeze=.56-.08*chop,centre=seaY+(seaY-y)*squeeze;
  const left=max(0,F(x-k*46)),right=min(w,C(x+k*42));
  const opacity=(.36-.18*chop)*f*(1-night*.55)*(1-sm(0,10,z));
  if(opacity>.01){
   const lo=max(0,C(seaY),F(centre-14*k)),hi=min(h,C(centre+21*k));
   const srcTop=max(0,F(y-22*k)),srcBottom=min(h,C(y+18*k));
   if(hi>lo&&right>left&&srcBottom>srcTop){
    // Read the aircraft once and copy ripple-displaced rows into a single
    // tightly cropped tile. No per-row canvas copies or transparent overlays.
    const srcW=right-left;
    const src=new Uint32Array(planeCtx.getImageData(left,srcTop,srcW,srcBottom-srcTop).data.buffer);
    const pad=C(k*12);
    const rowW=srcW+2*pad;
    if(reflectionBuf.width<rowW)reflectionBuf.width=rowW;
    if(reflectionBuf.height<hi-lo)reflectionBuf.height=hi-lo;
    const surface=reflectionCtx.createImageData(rowW,hi-lo);
    const dest=new Uint32Array(surface.data.buffer);
    for(let row=lo;row<hi;row++){
     const d=row-centre,u=d/max(k,1);
     const phase=time*6.2+u*1.75,drift=sin(phase)+.65*sin(3.2*u-time*8.4);
     const sy=R(y-d/squeeze+k*(.34+.52*chop)*drift);
     if(sy<srcTop||sy>=srcBottom)continue;
     const dx=R(k*(.85+1.1*chop)*drift*(1+abs(u)*.08));
     const shimmer=.78+.22*cos(u*3.6-time*6.4);
     const wave=.5+.5*sin(row*1.85+time*6.8+drift);
     if(wave<.10+.12*chop)continue;
     const a=opacity*shimmer*(.58+.42*wave)*(1-.64*sm(0,11,u));
     const dst=(row-lo)*rowW+pad+dx,base=(sy-srcTop)*srcW;
     for(let i=0;i<srcW;i++){
      const pix=src[base+i];
      if(pix)dest[dst+i]=(pix&0xffffff)|(R((pix>>>24)*a)<<24);
     }
    }
    reflectionCtx.putImageData(surface,0,0);out.globalAlpha=1;
    out.drawImage(reflectionBuf,0,0,rowW,hi-lo,left-pad,lo,rowW,hi-lo);
   }
  }

  // 3) Ground-effect downwash dent (eingedrückte Wassermulde + V-Furche) + ONE water-rooted upwash spray plume
  const wake=(1-sm(0,11,z))*f*(1-.54*night);
  if(wake>.01){
   const colCrest=warm>.38?'#fff0d4':'#f4fbff';
   const colMid=warm>.38?'#ffd9ac':'#c4e0e7';
   const colMist=warm>.38?'#d4b094':'#84aeb8';
   const colDent=warm>.38?'#1b242c':'#0b222e';
   const colRimHi=warm>.38?'#c8b8a6':'#6c9ea8';
   const waterTop=max(0,lastBankY+px*2);
   const dentY=max(waterTop+px*3,seaY);
   const dentX=x-k*4;

   // 3a) Depressed downwash dent (hollowed water trough directly beneath the wing & fuselage)
   const dentW=max(px*6,snap(k*26));
   const dentH=max(px*2,snap(k*3.2));
   for(let row=-dentH;row<=dentH;row+=px){
    const py=snap(dentY+row);
    if(py<waterTop||py>=h)continue;
    const rn=row/max(px,dentH);
    const span=snap(dentW*sqrt(max(0,1-rn*rn)));
    if(span<px)continue;
    const xStart=snap(dentX-span*.68);
    const xEnd=snap(dentX+span*.38);
    // Upper lip darker (water sloping down into dent), lower lip softly lit (water curving back up)
    if(row<=-dentH+px){
     out.fillStyle='#061822';
     out.globalAlpha=wake*.54;
    }else if(row>=dentH-px){
     out.fillStyle=colRimHi;
     out.globalAlpha=wake*.32;
    }else{
     out.fillStyle=colDent;
     out.globalAlpha=wake*(.38-.10*abs(rn));
    }
    out.fillRect(xStart,py,max(px,xEnd-xStart),px);
   }

   // 3b) Raised V-furrow foaming edges pushed outward from the downwash dent behind the glider
   for(let i=0;i<54;i++){
    const r1=rand(i*47+3),r2=rand(i*29+7),r3=rand(i*23+11);
    const u=mod(time*(1.45+.30*r2)+r1,1);
    const side=i%2?1:-1;
    const dx=k*(2+u*98);
    const dy=side*(dentH*.75+k*(1.2+u*9.2+r2*1.8));
    const py=snap(dentY+dy);
    if(py<waterTop||py>=h)continue;
    const segW=max(px*2,snap(k*(1.8+(1-u)*4.6*r3)));
    const sx=snap(dentX-dx);
    // Subtle displaced dark water trough outside the foaming rim
    if(py+side*px>=waterTop&&py+side*px<h){
     out.fillStyle=colDent;
     out.globalAlpha=wake*.26*(1-u*.7)*sin(PI*u);
     out.fillRect(sx,py+side*px,segW,px);
    }
    out.fillStyle=u<.28||i%3===0?colCrest:colMid;
    out.globalAlpha=wake*(.34+.44*r3)*(1-u*.35)*sin(PI*u);
    out.fillRect(sx,py,segW,px);
   }

   // 3c) ONE unified water-rooted upwash spray sheet pulling directly off the rear of the water dent
   //     (no separate parabolic arc, starts strictly ON the water surface and trails aft-upward in wingtip upwash)
   for(let i=0;i<78;i++){
    const rA=rand(i*61+7),rB=rand(i*97+13),rC=rand(i*43+19);
    const u=mod(time*(1.55+.48*rA)+rB,1);
    const dx=k*(1+u*(52+46*rC));
    // Starts right at dentY (u=0) on the water surface, rises gently in aerodynamic upwash, never arches high overhead
    const lift=Math.pow(u,.82)*k*(2.6+8.8*rA*rA);
    const spread=(rC-.5)*k*(2.4+u*5.4);
    const sx=snap(dentX-dx);
    const sy=snap(dentY+spread-lift);
    // Root pixels stay strictly on/above the water dent, never spawning over the rocky bank
    if(u<.18&&sy<waterTop)continue;
    if(sy<0||sy>=h||sx<0||sx>=w)continue;
    const nearRoot=u<.26;
    const bw=nearRoot?max(px*2,snap(k*(1.2+rB*1.8))):(rB>.58&&u<.72?px*2:px);
    const bh=nearRoot&&rA>.55?px*2:px;
    const fade=sm(0,.08,u)*(1-sm(.45,1,u));
    out.fillStyle=nearRoot?colCrest:(rA>.42?colMid:colMist);
    out.globalAlpha=wake*(nearRoot?.66:(.32+.40*rB))*fade;
    out.fillRect(sx,sy,bw,bh);
   }
  }
 }

 // 4) Draw the aircraft crisply on top
 out.globalAlpha=1;
 out.drawImage(planeBuf,0,0);
 out.restore();

 if(!lastViewer)overlay(out,w,h,z,time,lastLight);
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
 // Low water-skimming opening matching Maldives (py = 0.56 at 0 m -> 0.25 high)
 plane(out,w*.48,h*(.25+.31*f-.045*pulse),t,f,.015*sin(t)+.09*pulse,.03*sin(t*1.9),.014*cos(t),.12+.44*pulse,pulse*(1-.83*f),pulse,1+.80*f);
 if(typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,haze);
 overlay(out,w,h,a,t,s);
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
 overlay,
 seekAltitude,
 update,
 showFlight,
 close,
 framing,
 plane,
 reset:()=>{resetCard();previousZ=null;gameCliffX=null;transitionT=0;clock=0;wasOn=false;playing=false;resetDrops();},
 get time(){return clock},
 get cliffX(){return gameCliffX},
 get transitionTime(){return transitionT}
};
})();
