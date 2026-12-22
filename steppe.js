/* Windillion 0.4.42 · Mongolian steppe. X follows the flight, D is depth
   from the observer and Y is elevation. All ground positions are in metres.
   Projection, cached strip raster and cloud masks follow the Provence renderer. */
window.Steppe=(()=>{
'use strict';
const {sin,cos,min,max,round:R,floor:F,ceil:C,abs,sqrt,exp,PI}=Math,mod=(v,n)=>v-n*F(v/n);
const sat=v=>min(1,max(0,v));
const rand=i=>{i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
function sm(a,b,v){v=sat((v-a)/(b-a));return v*v*(3-2*v)}
const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};

const buf=make(640,360),g=buf.getContext('2d'),H=360;
const R2=WindWorld.diameter,cruise=100/3.6,track=24.5;
const close=a=>1-sm(8,790,a);
const midAt=z=>.25+.17*close(z);
const cameraEye=z=>2.94+z;
let W=640,clock=0,running=false,playing=false,t=0,z=0,wind=0,rain=0,skyLight,cam;
let animals,water,ripple,depthAt,hasWater;
function camera(){
 const focus=WindWorld.lens(W,H),eye=cameraEye(z),mid=H*midAt(z);
 return {focus,eye,mid,along:t*cruise,horizon:mid+focus*2*WindWorld.horizon(eye)/R2,
   px:(x,d)=>W*.5+(x-t*cruise)*focus/d,
   py:(d,y=0)=>mid+focus*((eye-y)/d+d/R2)};
}
function packRGB(r,gr,b){
 return (0xff000000|(min(255,max(0,b|0))<<16)|(min(255,max(0,gr|0))<<8)|min(255,max(0,r|0)))>>>0;
}

// Each slice samples the same fixed world. Cache a sliding interval of metre
// coordinates per slice; the ring index is only storage, never a world period.
const bandSize=1024,mask=bandSize-1;
let rows,stepFrame,stepRgba,stepOcc;
// The terrain sweep also records silhouettes for the shared cloud renderer.
// A cloud is clipped only where a closer ridge intersects its projected image.
const silhouettes=Array.from({length:28},(_,i)=>({range:600*1.245**i,edge:null}));
function cloudBand(metres){
 let j=silhouettes.length-1;
 while(j>=0&&silhouettes[j].range>metres)j--;
 return j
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
  ctx.lineTo(xx,last*h/H);last=cut[x];ctx.lineTo(xx,last*h/H)
 }
 ctx.lineTo(0,last*h/H);ctx.closePath();ctx.clip()
}
function saveEdge(i){
 const b=silhouettes[i];
 if(b.edge?.length!==W)b.edge=new Int32Array(W);
 b.edge.set(stepOcc);
}
const lattice=new Float32Array(65536);
for(let i=0;i<65536;i++)lattice[i]=rand(i+8631)*2-1;
function terrainNoise(x,y,s){
 x/=s;y/=s;
 const i=F(x),j=F(y),a=i+373*j;
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return (lattice[a&65535]*(1-x)+lattice[(a+1)&65535]*x)*(1-y)+
        (lattice[(a+373)&65535]*(1-x)+lattice[(a+374)&65535]*x)*y
}
// Ochre sun, sage pasture, pale sediment, indigo shale and cold snow.
const paints=[
 [153,144,61],[188,161,74],[211,177,81],[227,194,99],
 [207,173,109],[173,141,83],[174,168,82],[139,153,72],
 [99,137,74],[85,123,86],[63,100,77],[58,90,88],
 [228,195,130],[179,148,103],[196,176,130],[116,107,92],
 [47,115,136],[81,155,162],[159,201,187],[121,151,136],
 [78,115,110],[81,112,127],[61,76,110],[85,106,141],
 [120,141,169],[176,179,186],[192,216,235],[255,247,219],
 [105,126,112],[120,133,96],[141,143,101],[177,164,108]
];
const N=terrainNoise;
// Scalloped wet hollows on an otherwise level floodplain. Two staggered belts
// keep the flight corridor and the grazing ground on the same drainage map.
const pans=[];
for(let j=0;j<2;j++)for(let n=0;n<18;n++){
 const i=90*j+n*13;
 pans.push({x:n*93+(n===0?13:4+rand(i+1)*53),d:j?39+rand(i+2)*33:n===0?14:10+rand(i+3)*14,
            a:n===0?13:7.5+11.25*rand(i+4),b:n===0?7:3.6+6*rand(i+5),skew:.48*(rand(i+9)-.5)});
}
function basin(x,d){
 let dist=7;
 for(let j=0;j<2;j++){
  const u=x-(j?42:0),k=F(u/93);
  for(let n=k-1;n<=k+1;n++){
   const p=pans[j*18+mod(n,18)],dx=u-p.x-F(n/18)*1674;
   if(abs(dx)>42)continue;
   const b=(d-p.d-p.skew*dx)/p.b;
   dist=min(dist,(dx/p.a)**2+b*b);
  }
 }
 if(dist>=5)return 5;
 return dist+.36*N(x,d,2.8)+.14*N(x+14,d,.85);
}
// Summit positions, rise and falloff in metres. Several overlapping spurs
// cross the valley. Snow follows the gullies down each side of a crest.
const peaks=[
 [-5860,11460,1050,.41],[-4650,10100,1140,.57],[-3760,10790,1460,.63],
 [-3120,10410,1050,.46],[-2460,11350,1340,.64],[-1720,9300,756,.50],
 [360,13250,790,.39],[2200,11410,870,.47],[3420,10250,1270,.58],
 [3980,11250,1530,.53],[5170,10040,880,.52],[5800,9890,1240,.54]
];
function summit(x,d,fold,m,rubble){
 let height=0;
 const local=mod(x+6400,12800)-6400;
 for(const p of peaks){
  const dz=d-p[1],z=abs(dz);
  if(z>4700)continue;
  let u=local-p[0]+dz*.18;
  if(u>6400)u-=12800;if(u< -6400)u+=12800;
  const y=abs(u),v=p[2]-p[3]*(max(.76*z,y)+.34*min(.76*z,y));
  if(v<=height-160)continue;
  const rib=abs(N(u+.26*dz+60*m,d*.45,260));
  const carved=v-156*rib*sm(0,800,p[2]-v)+46*fold+18*rubble;
  height=max(height,carved);
 }
 return height;
}

function streamX(d){
 const main=508*cos(d*.00159+.38)+154*sin(d*.00312)+63*sin(d*.00524);
 const detail=(1-sm(1050,3700,d))*(34*sin(d*.0111)+8*sin(d*.021));
 return main+detail+sm(4500,15500,d)*d*(.159*sin(d*.000216)+.037*sin(d*.00063));
}
const trackX=d=>110*sin(.005*d+.09)+34*cos(d*.011)-69+sm(390,2750,d)*340;
function makeRows(){
 const list=[];
 for(let d=94;d<760000;d+=d*(d<680?.014:d<1600?.008:d<5500?.0047:d<16300?.0044:d<40000?.0081:.011)){
  const dx=max(.61,d/(d<4400?446:486));
  list.push({d,dx,stream:streamX(d),trail:trackX(d),first:1,last:0,high:-1e6,
   h:new Float32Array(bandSize),col:new Uint8Array(bandSize),shade:new Int8Array(bandSize)});
 }
 return list;
}
// Linked valleys. The river cuts its own banks before the mountain relief is added.
function sample(row,i){
 const {d,dx}=row,x=i*dx,slot=i&mask;
 const wide=sm(12500,80000,d),sz=1+wide*18;
 const a=N(x+130,d,1450*sz),m=N(x-170,d+107,465*sz),small=N(x,d,120*sz);
 const patch=N(x+514,d,49*sz),broad=N(x,d+1620,4500*sz);
 const run=x-row.stream,half=10+min(1800,.022*d)*(1+.29*m);
 const bend=run-(24+min(d,18000)*.021)*sin(.0014*d+.48*m);
 const line=abs(run)/half;
 const spring=sm(375,580,d);
 const high=sm(12400,18600,d);
 const massif=sm(3300,9700,d)*(1-sm(11200,16700,d));
 const ridge=massif+.88*sm(16500,23000,d)*sm(-.32,.64,.63*broad+.37*a+.28*m);
 const crags=1-abs(N(x+a*510*sz,d+m*210*sz,2240*sz));
 const peak=max(0,crags*.66+.33*a+.29*broad+.12*m+.047*small);
 const split=abs(N(x+330*m*sz,d,375*sz));
 const spine=d>5550&&d<16200?max(0,summit(x,d,a,m,small)):0;
 const crest=massif*(105+415*peak+55*m+26*small-42*split)
     +spine*sm(5100,7900,d)*(1-sm(13900,17100,d))
     +(ridge-massif)*(265+1140*peak**1.4+60*m+28*small-72*split);
 const tawny=sm(110,770,d)*(14+12*m+7*a+1.9*small);
 const slopes=sm(600,2550,d)*(87+101*a+32*m+9*small);
 const bench=sm(2150,5100,d)*(175+114*broad+63*m);
 let h=max(0,(tawny+slopes+bench)*(1-.59*high)+crest);
 const basinWide=abs(N(x+3700*sz*m,d+611,7000*sz))+.08*small+.06*patch;
 const lake=sm(8400,18500,d)*sm(-.17,.48,broad)*.23;
 const flood=min(line,1+(basinWide-lake)*27+8*(1-sm(8400,18500,d)));
 const gorge=1-spring+spring*(.16*sm(.97,3.9,flood)+.84*sm(1.9,10.5,flood));
 h*=gorge;
 const windrow=N(x*.44+13*m,d,16*sz);
 const meadow=d<490?(1-sm(180,490,d))*(.54*N(x*.44+4*small,d,6.5)+.21*N(x,d,2.95)):0;
 const lush=.48*m+.32*small+.26*patch+.18*a+.16*windrow-.17*broad+.49*meadow;
 let tone=0,shade=R(1.5*a+1.7*small+1.2*windrow+.68*patch+3.8*meadow);
 if(spring===1&&flood<1){
  h=0;tone=flood<.61&&abs(bend)>half*.25?16:17;shade=R(2*small+2*patch);
 }else if(spring===1&&flood<1.18){tone=14}
 else if(d<2400&&abs(x-row.trail)<1.8+d*.0012&&flood>1.5){
  tone=12;shade=R(2*patch);
 }else if(spring>.9&&flood<2+small*.36){
  tone=patch>.35?10:8;
 }else if(h>510+59*m){
  const ridge=N(x+85*m+.22*d,d*.28,230*sz);
  const snow=h+225*ridge+58*small+89*patch;
  tone=snow>1480?27:snow>1390?26:h>1130+80*ridge?25:h>940?24:h>765?23:h>605?21:20;
  shade=0;
 }else if(h>162+52*m+33*small+18*patch+12*windrow){
  tone=small+.4*patch>.43?28:peak>.62?20:29;
 }else{
  tone=lush>.59?8:lush>.27?7:lush>.05?6: lush>-.15?2: lush>-.43?1:5;
  if(d>1250+212*m&&d<6400+660*a&&lush<-.3)tone=4;
  if(d>7950+915*m+415*small&&h>50+17*patch)tone=lush<-.32?4:30;
 }
 if(d>2300&&h<510&&tone!==16&&tone!==17&&tone!==14){
  const belt=sm(2300,6900,d)*(1-sm(81000,150000,d));
  const swale=.62*m+.23*small+.27*broad;
  shade+=R(belt*(swale<-.24?2:swale>.26?-3:0));
  if(d<14800&&flood>1.5&&abs(x-row.trail)<3+.0025*d)tone=12;
  else if(swale>.38&&tone===30)tone=7;
 }
 // Interleave dry grass and hill colours through a broad foothill belt.
 if(d>470&&(tone<8||tone>=28||tone===20&&h<400)){
  const contour=h-162-52*m-33*small-18*patch-12*windrow;
  const heath=sm(-86,128,contour);
  const broken=.52+.32*patch+.25*small+.18*windrow;
  if(heath>.025&&heath<.98){
   tone=heath>broken+.28?29:heath>broken-.05?30:heath>broken-.30?7:6;
   shade+=R(2-3*heath);
  }
 }
 row.h[slot]=h;row.high=max(h,row.high);row.col[slot]=tone;row.shade[slot]=shade;
}
function cacheStrip(r,a,b){
 const from=r.first,to=r.last;
 if(a>=from&&b<=to)return;
 const empty=a>to||b<from;
 if(empty){r.first=a;r.last=b}
 else{
  r.first=min(a,from);r.last=max(b,to);
  if(r.last-r.first>=bandSize-1){
   if(a<from)r.last=a+bandSize-2;else r.first=b-bandSize+2;
  }
 }
 if(empty){for(let i=a;i<=b;i++)sample(r,i)}
 else{
  for(let i=a;i<from;i++)sample(r,i);
  for(let i=to+1;i<=b;i++)sample(r,i)
 }
}
const paintTable=new Uint32Array(32*32*64);
for(let fog=0;fog<64;fog++)for(let j=0;j<32;j++)for(let shade=0;shade<32;shade++){
 const src=paints[j],f=fog/64,a=shade-15,v=1+a*.027;
 paintTable[fog*1024+j*32+shade]=packRGB(
  (src[0]*v+a*1.05)*(1-f)+166*f,
  (src[1]*v+a*.75)*(1-f)+192*f,
  (src[2]*v-a*.36)*(1-f)+208*f)
}
function prepare(deadline){
 if(!rows)rows=makeRows();
 const stop=performance.now()+4;
 while(warming<rows.length&&performance.now()<stop&&deadline.timeRemaining()>1){
  const r=rows[warming++];
  if(r.last<r.first)cacheStrip(r,-288,288);
 }
 if(warming<rows.length)window.requestIdleCallback(prepare);
}
let warming=0;
if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(prepare);
function terrain(s){
 if(!rows)rows=makeRows();
 if(!stepFrame||stepFrame.width!==W){
  stepFrame=g.createImageData(W,H);stepRgba=new Uint32Array(stepFrame.data.buffer);
  stepOcc=new Int32Array(W);animals=new Uint8Array(W*H);depthAt=new Float32Array(W*H);
  water=new Uint8Array(W*H);ripple=new Int8Array(W*H);
 }
 stepRgba.fill(0);animals.fill(0);depthAt.fill(Infinity);water.fill(0);hasWater=false;
 const {focus,mid,eye,along,horizon}=cam,centre=W*.5;
 const limit=WindWorld.horizon(eye+4700),air=WindWorld.atmosphere(eye,s);
 const rim=min(H,max(0,R(cam.py(94))));
 stepOcc.fill(rim);
 const stands=WindWorld.detail.begin(2,W,H,stepRgba,stepOcc,depthAt);
 let band=0,low=rim;
 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d;if(d>limit)break;
  while(band<silhouettes.length&&d>=silhouettes[band].range)saveEdge(band++);
  const k=focus/d,base=mid+k*eye+focus*d/R2;
  const peak=d<580?65:d<1900?375:d<4000?940:5900;
  if(base-k*peak>low+1)continue;
  if(j%16===0){low=0;for(let x=0;x<W;x++)low=max(low,stepOcc[x])}
  const step=1/(k*r.dx),start=along/r.dx-centre*step;
  cacheStrip(r,F(start)-2,C(start+step*W)+2);
  if(base-k*r.high>low+1)continue;
  const lat=d/(R2*focus),f=air(d);
  const sky=R(63*(f+.18*sm(1700,16800,d)*(1-f)*(1-sm(2000,9500,eye))))*1024;
  const field=r.h,cols=r.col,shade=r.shade;
  stands(d,k,base,lat,start,step,field,cols,mask,sky/64512);
  for(let x=0;x<W;x++){
   const end=stepOcc[x];if(!end)continue;
   const q=start+x*step,i=F(q),p=i&mask,idx=R(q)&mask;
   const h=field[p]+(field[(i+1)&mask]-field[p])*(q-i);
   const top=max(0,R(base+lat*(x-centre)**2-h*k));if(top>=end)continue;
   const slope=(field[(idx+1)&mask]-field[(idx-1)&mask])/(2*r.dx);
   let col=cols[idx];
   const wall=col>=20&&col<=27;
   const sun=R(5*slope/(.23+abs(slope)));
   let tone=max(0,min(31,15+shade[idx]+(col===16||col===17?0:sun)));
   if(wall){
    // Cluster values on each face, retaining hard snow and rock edges.
    if(col>=26){col=sun< -2?24:sun<=0?26:27;tone=sun>1?17:15}
    else if(col>=23){
     const rock=col;
     col=sun< -2?22:sun<=0?23:sun<3||rock<25?24:25;
     tone=(rock===25?17:rock===23?13:15)+(sun< -2?-1:0);
    }
    else{tone=sun< -2?12:sun>2?17:15}
   }
   const ink=sky+col*32;
   for(let y=top,o=y*W+x;y<end;y++,o+=W){
    const face=wall&&end-top>3&&((idx*13+(y-top)*7)&7)<2?2:0;
    if(stepRgba[o])continue;
    stepRgba[o]=paintTable[ink+max(0,tone-face)];depthAt[o]=d;
   }
   stepOcc[x]=top;
  }
 }
 while(band<silhouettes.length)saveEdge(band++);
 for(let x=0;x<W;x++){
  const h=R(mid+(horizon-mid)*sqrt(1+((x-centre)/focus)**2));
  for(let y=max(0,h);y<stepOcc[x];y++)stepRgba[y*W+x]=0xffcebea3;
 }
 if(rim<H)plain(rim);
}
// Interpolated 1/4 m soil samples remain fixed while the camera advances.
// Rain changes the shoreline without changing any coordinates.
const soil=Array.from({length:380},()=>({keys:new Int32Array(512).fill(-2147483648),value:new Float32Array(512)}));
function grid(r,i,d){
 const p=i&511;
 if(r.keys[p]!==i){
  r.keys[p]=i;r.value[p]=basin(i*.25,d*.25);
 }
 return r.value[p];
}
function moisture(x,d){
 x*=4;d=max(0,min(377,d*4));
 const i=F(x),j=F(d),a=x-i,b=d-j,r=soil[j],s=soil[j+1];
 return ((1-a)*grid(r,i,j)+a*grid(r,i+1,j))*(1-b)+
  ((1-a)*grid(s,i,j+1)+a*grid(s,i+1,j+1))*b-rain*.34;
}
// Blue sky, deeper teal, reflected sedge and sunlit ripples. The last
// channel also displaces the glider reflection on the very same wavelets.
const pond=['245769','2b687d','347f94','4396a8','58adbb','7bc7c9','b2e6dc','fff5d1'].map(ink);
const sedge=['484f32','596c38','72833f','87974b','a1a85e','c6b46b'].map(ink);
function poolPixel(x,d,bank,wake,off,speed){
 const row=F(d*7),v=F(d*32),j=F(x*3.1+rand(v+47)*2);
 const drift=N(x-speed*1.2,d*7+t*.7,1.16);
 const rippleLine=N(x*.87+speed*.53,v*.27+t*.72,.87);
 const crest=.86*drift+.44*rippleLine+.34*wake*sin(x*3+d*3-cam.along*3);
 const q=R(crest*2.7);
 ripple[off]=max(-4,min(4,q));
 const facet=rand(j+v*787),lit=crest>.77&&facet>.37;
 if(bank>.954)return bank>.987?inkMud:facet>.67?sedge[5]:sedge[2];
 // Reed shadows start at the bank, with broken vertical tufts in the shallows.
 const stems=N(F((x+.055*q)*11)*.3,row*.048,1);
 const limit=.84+.065*stems+.039*q+.014*rippleLine;
 if(bank>limit){
  if(lit)return pond[6];
  return sedge[max(0,min(5,R(2+.7*q+1.6*stems)))];
 }
 const light=3+R(1.25*crest+.75*N(x*.34,d*.62,2.1));
 const strip=rand(13037+row*509+F(x*.95+speed*.42));
 if(lit&&strip>.58)return pond[strip>.87?7:6];
 if(rippleLine>.54&&strip>.24&&drift>-.15)return pond[5];
 return pond[max(0,min(5,light-(bank>.69?1:0)))];
}
const inkMud=ink('887046');

function plain(rim){
 const {focus,eye,mid,along}=cam;
 const wash=1-sm(0,5,z),speed=t*(.38+wind*.012);
 for(let y=rim;y<H;y++){
  const d=min(94,focus*eye/(y-mid)),pixel=d/focus;
  // The same two quarter-metre samples cover many adjacent pixels.
  const join=sm(86,94,d),j=F(4*d),v=d*4-j,first=soil[j],next=soil[j+1];
  let old=Infinity,left=0,right=0,dryCell=Infinity,dryValue=0,prevCell=Infinity,prevColor,prevWave;
  const wakeD=wash*(1-sm(2,17,abs(d-track)));
  for(let x=0,off=y*W;x<W;x++,off++){
   const dx=(x-W*.5)*pixel,u=along+dx,i=F(4*u);
   if(i!==old){
    left=i===old+1?right:grid(first,i,j)*(1-v)+grid(next,i,j+1)*v;
    right=grid(first,i+1,j)*(1-v)+grid(next,i+1,j+1)*v;old=i;
   }
   const swamp=left+(right-left)*(4*u-i)-rain*.34;
   depthAt[off]=d;
   if(swamp<1){
    const wake=wakeD*sm(-13,-4,dx)*(1-sm(-1,3,dx));
    const cell=F(u*9);
    if(cell!==prevCell||swamp>.68){
     ripple[off]=0;
     prevColor=poolPixel((cell+.5)/9,d,swamp,wake,off,speed);
     prevWave=ripple[off];prevCell=cell;
    }
    ripple[off]=prevWave;stepRgba[off]=prevColor;
    water[off]=1;hasWater=true;
   }else{
    if(i!==dryCell){
     const world=(i+.5)*.25;dryCell=i;
     dryValue=N(world*.56,d,2.7)+.22*N(world,d,.67)+.51*N(world,d,12);
    }
    const soil=dryValue;
    const c=swamp<1.19?13:swamp<1.7?8:swamp<2.6?7:swamp<3.85?6:soil<-.38?0:soil<.2?1:2;
    const col=paintTable[c*32+R(14+2*soil)];
    stepRgba[off]=join?mixInk(col,stepRgba[(rim-1)*W+x],join):col;
   }
  }
 }
}
function ink(hex){return (0xff000000|(parseInt(hex.slice(0,2),16))|(parseInt(hex.slice(2,4),16)<<8)|(parseInt(hex.slice(4),16)<<16))>>>0}
function dot(x,y,d,col){
 const i=y*W+x;
 if(x>=0&&x<W&&y>=0&&y<H&&d<=depthAt[i]+.02*d){
  stepRgba[i]=col;depthAt[i]=d;water[i]=0;
 }
}
function dash(x,y,l,d,col){for(let j=0;j<l;j++)dot(x+j,y,d,col)}
function mixInk(a,b,w){
 return packRGB((a&255)*(1-w)+(b&255)*w,(a>>8&255)*(1-w)+(b>>8&255)*w,(a>>16&255)*(1-w)+(b>>16&255)*w);
}
// Project small landmarks against the same heights and visibility buffer.
const probe={h:[0],col:[0],shade:[0],high:0};
function anchor(x,d){
 probe.d=d;probe.dx=x;probe.stream=streamX(d);probe.trail=trackX(d);
 sample(probe,1,null);
 return probe.col[1]===16||probe.col[1]===17?null:probe.h[1];
}
const linen=ink('fff2cf'),felt=ink('b5aba1'),stripe=ink('a74c33'),wood=ink('663e2a');
const roofWhite=ink('fff9db'),wool=ink('e2c99e'),woolShade=ink('ae8e77'),smoke=ink('eee5d7');
const bindings=[ink('8d3828'),ink('335266'),ink('8e6338')];
function ger(x,D,X,Y,w,a,roof,seed){
 const band=bindings[F(rand(seed+91)*3)],lip=max(1,R(.12*w)),door=R((rand(seed)*.63-.32)*w);
 const curve=sat(cam.eye/D);
 const bow=R(w*curve*.63),eave=Y-a;
 // Low cylindrical felt walls, a curved hem, two tension bands and door frame.
 for(let u=-w;u<=w;u++){
  const side=u/w,drop=R(bow*(sqrt(max(0,1-side*side))-.5));
  const end=Y+drop-1,base=eave+drop,edge=abs(u-door);
  if(u>=-w*.83)dash(X+u,end+1,lip+1,D,dryShade);
  let wall=side>.79?woolShade:side>.42?felt:side<-.79?wool:linen;
  for(let j=0;j<a;j++){
   let c=wall;
   if(w>=8){
    if(j===0)c=wood;
    else if(j===a-1||j===R(.36*a))c=band;
    else if(mod(u+w,2*lip+1)===0&&side<.42)c=wool;
   }
   if(edge<=lip&&j<a*.78)c=edge===lip?stripe:j===1&&u===door?dust:wood;
   dot(X+u,end-j,D,c);
  }
  const e=max(1,R(roof*min(1,(1.06-abs(side))*1.21)));
  for(let j=0;j<e;j++){
   let c=side>.51-j*.03?felt:side>.19||side<-.71?wool:roofWhite;
   if(w>7&&j===0)c=side>.38?woolShade:band;
   if(w>=10&&j>0&&abs(abs(u)-.6*w*(1-j/roof))<.55)c=woolShade;
   dot(X+u,base-1-j,D,c);
  }
 }
 dash(X-lip,Y-a-roof-1,2*lip+1,D,band);
 const chimney=X+R(.25*w);
 if(w>6)for(let j=0;j<=lip+1;j++)dot(chimney,Y-a-roof-j,D,dark);
 if(w<8)return;
 for(let puff=0;puff<13;puff++){
  const f=mod(t*.20+puff/13+rand(seed),1);
  const yy=Y-a-roof-2-lip-R(f*w*1.09),xx=chimney+R((.31+wind*.03)*f*f*w*1.85+sin(f*9+t)*w*.1);
  if(yy<0||yy>=H||xx<0||xx>=W)continue;
  const p=yy*W+xx;
  if(stepRgba[p])dash(xx,yy,1+R(f*w*.3),D,mixInk(stepRgba[p],smoke,.52*(1-f)));
 }
}
function rails(centre,d){
 const seg=10,k=cam.focus/d;
 let last=null;
 for(let n=0;n<=seg;n++){
  const x=centre+13+n*2.1,D=d+2.4*sin(PI*n/seg);
  const h=anchor(x,D);if(h===null){last=null;continue}
  const X=R(cam.px(x,D)),Y=R(cam.py(D,h));
  if(last)for(let a=last.x;a<X;a++){
   const b=R(last.y+(a-last.x)*(Y-last.y)/(X-last.x));
   dot(a,b-R(k*.84),D,umber);if(k>3)dot(a,b-R(k*.39),D,dryShade);
  }
  for(let j=0;j<1.26*k;j++)dot(X,Y-j,D,j>=k?woolShade:wood);
  last={x:X,y:Y};
 }
}

function camps(){
 const {focus,along,px,py}=cam;
 if(cam.eye>2800)return;
 for(const [d,gap,shift] of [[116,543,58],[242,640,-238],[500,920,-158],[960,1600,665],[1490,2610,338],[2800,3580,-489],[4580,5210,847]]){
  const k=focus/d,r=W*.5/k+105;
  if(k<.1)continue;
  for(let n=F((along-shift-r)/gap)-1;n<=C((along-shift+r)/gap)+1;n++){
   const id=n*1753+d,centre=n*gap+shift+(n?(rand(id+64)-.5)*gap*.28:0);
   if(abs(centre-along)>r)continue;
   const count=2+F(rand(id)*2);
   if(k>2)rails(centre,d+5);
   for(let j=0;j<count;j++){
    const x=centre+(j-1)*13+rand(id+j*71)*4,D=d+rand(id+31*j)*34;
    const h=anchor(x,D);if(h===null)continue;
    const scale=focus/D*(.87+.2*rand(id+331*j));
    const X=R(px(x,D)),Y=R(py(D,h)),w=max(1,R(3.35*scale)),a=max(1,R(1.9*scale)),roof=max(1,R(1.48*scale));
    if(X+w<0||X-w>=W||Y-a-roof>=H)continue;
    ger(x,D,X,Y,w,a,roof,id+j*231);
   }
   // Moving sheep and a flock guardian by the camp.
   if(d<1200)for(let j=0;j<12;j++){
    const x=centre-29-rand(id+j*16)*27+2*sin(.3*t+j),D=d+6+13*rand(id+j*7);
    const h=anchor(x,D);if(h===null)continue;
    const X=R(px(x,D)),Y=R(py(D,h));
    if(X<0||X>=W||Y>=H+8)continue;
    const sw=max(1,R(1.1*k)),sh=max(1,R(.62*k)),dir=rand(id+7*j)>.5;
    const head=X+(dir?sw:-1);
    dash(X,Y,sw,D,dryShade);
    dot(X,Y-1,D,dark);dot(X+sw-1,Y-1,D,umber);
    dash(X,Y-2,sw,D,j?felt:dark);
    for(let l=1;l<sh;l++)dash(X,Y-2-l,sw,D,j?linen:umber);
    if(sw>3)dash(X+1,Y-2-sh,sw-2,D,j?roofWhite:umber);
    dash(head,Y-sh-1+R(sin(t+j)),max(1,R(k*.35)),D,dark);
   }
  }
 }
 // Small utility vehicle follows the valley track, with infrequent crossings.
 const d=145+mod(t*8.4+160,760),x=trackX(d),X=R(px(x,d)),k=focus/d;
 if(X>0&&X<W){
  const h=anchor(x,d);if(h===null)return;
  const Y=R(py(d,h)),a=R(2.4*k);
  dash(X-a,Y,2*a,d,dark);dash(X-a,Y-1,2*a,d,stripe);dash(X-a,Y-2,2*a,d,stripe);
  dash(X,Y-3,a,d,blue);dash(X,Y-4,a,d,pale);
 }
}
// A distant raptor banks across the valley. Both wings are projected from
// the same rotating body, so the silhouette narrows continuously in a turn.
function thermals(){
 if(z>180||rain>.2||(skyLight.night||0)>.4)return;
 const {px,py,along,focus}=cam;
 const n=R((t-18)/39),a=t-(18+n*39);
 if(abs(a)<5){
  const turn=a*.58+.64,c=cos(turn),s=sin(turn);
  const x=(18+n*39)*cruise+24*s,d=75+24*c,h=23+1.5*sin(a)+.75*a;
  const X=R(px(x,d)),Y=R(py(d,h)),k=focus/d;
  const lift=sm(.3,.76,cos(a*2.1))*.28*sin(a*10);
  for(let wing=-1;wing<=1;wing+=2)for(let i=0;i<=14;i++){
   const pos=i/14,r=wing*pos*1.06;
   const u=-.19*pos*pos;
   const xx=X+R(k*(r*s+c*u)),yy=Y-R(k*(.34*r+(.21+lift)*pos-.17*pos**3));
   dash(xx-1,yy,i<10?3:2,d-r*c,dark);
   if(i<10)dot(xx,yy+1,d-r*c,umber);
  }
  for(let i=-5;i<=4;i++){
   const xx=X+R(k*c*i*.094),yy=Y+R(i*i*.054);
   dash(xx-1,yy,3,d-.2,i===4?dust:dark);
   if(i<2)dot(xx,yy+1,d-.2,dark);
  }
 }
 // On the dry plain, a small, drifting dust column occasionally crosses
 // behind the horses. It rises from one fixed point on the relief.
 if(wind<6||z>100)return;
 const group=R((t-22)/55),age=t-22-55*group;
 if(abs(age)>9)return;
 const d=240,x=(22+55*group)*cruise+age*min(5,wind*.14);
 if(abs(x-along)>d*W/(2*focus)+14)return;
 const base=anchor(x,d);if(base===null)return;
 const k=focus/d;
 for(let j=0;j<390;j++){
  const f=mod(.21*t+rand(j+165),1),q=age*5+rand(j+91)*2*PI-f*3;
  const breadth=(.8+f*3.1)*(.36+rand(j+407));
  const X=R(px(x+cos(q)*breadth+f*f*4.8,d)),Y=R(py(d,base+f*15));
  if(X<0||X>=W||Y<0||Y>=H)continue;
  const p=Y*W+X;
  if(stepRgba[p]&&depthAt[p]>=d)stepRgba[p]=mixInk(stepRgba[p],pale,.29*(1-f));
 }
}
const pony=SteppeHorses;
const coats=pony.colours.map(c=>[0,...c.map(ink),0,ink('f4e1bb')]);
const pale=ink('f6ecc3'),foam=ink('d4f5f1'),dust=ink('dcc181'),dark=ink('403028'),umber=ink('603f2d'),blue=ink('40516a');
const grasses=[
 ['5b582b','82732a','ac902d','c9a137','dfb647','f4cf65','ffe997'],
 ['58562d','787230','978337','b69b43','d1b351','edce70','f8e7a3'],
 ['454d2b','62622b','808037','9e9b36','baba50','d7c965','fae893'],
 ['28473a','365c3c','54803e','789b40','98ae43','bfbe52','e2d274']
].map(row=>row.map(ink));
// A herd covers a finite length of valley. Timings are relative to each
// encounter, so horses never teleport back to the front of the screen.
// Draw seeded grazing groups at permanent meadow coordinates. Their stance
// and direction do not depend on which side of the camera they are on.
function pasture(){
 if(z>54)return;
 const {along,focus,px,py}=cam;
 for(const [d,shift,gap] of [[123,9,201],[78,25,151],[59,-19,175]]){
  const span=d*W/(2*focus)+26;
  for(let n=F((along-span-shift)/gap);n<=C((along+span-shift)/gap);n++){
   const key=1379*n+159*d;
   for(let j=0;j<2+F(rand(key)*3);j++){
    const id=key+j*17,x=n*gap+shift+6.2*(j-2)+2*rand(id+3);
    const D=d+rand(id)*9,jitter=rand(id+2);
    if(abs(x-along)>span-18||D<94&&moisture(x,D)<1.35)continue;
    const h=D<94?0:anchor(x,D);if(h===null)continue;
    const X=R(px(x,D)),Y=R(py(D,h)),k=focus/D*(.89+.17*jitter)/46;
    if(Y-100*k>H||X< -86*k||X>W+86*k)continue;
    const pal=coats[[0,4,2,1,3,0,5][F(rand(id+4)*7)]];
    const {data}=pony.frame(t*(.095+.06*jitter)+rand(id+5),3);
    const dir=rand(id+6)>.45?1:-1;
    dash(X-R(53*k),Y,R(132*k),D,dryShade);
    for(let v=0;v<97*k;v++){
     const row=(97-F(v/k))*pony.width;
     for(let u=-F(66*k);u<=F(76*k);u++){
      const c=data[row+76+R(u/k)];
      if(c)dot(X+dir*u,Y-v,D,pal[c]);
     }
    }
   }
  }
 }
}
const dryShade=ink('89702f'),loam=ink('c59855'),glow=ink('ffda93');
// Reconstruct recent contacts from the stride clock. A puff is left where
// the hoof struck, even after the horse has crossed the bank.
function hoofTrail(o){
 const {phase,id,size,velocity,freq,d,x}=o;
 for(let leg=0;leg<4;leg++){
  const contact=phase-[0,.135,.31,.445][leg];
  const age=mod(contact,1)/freq;
  if(age>.42)continue;
  const key=id*352+leg*197+F(contact)*101,front=leg>=2;
  const hit=x-velocity*age+(front?.64:-.31)*size;
  const D=d+(leg%2?-.18:.18),soil=moisture(hit,D),wet=soil<1;
  const strength=wet?.87:rain>.25?0:soil<2.3?.21:.65;
  if(!strength)continue;
  const k=cam.focus/D,f=age/.42;
  for(let a=0;a<(wet?11:6);a++){
   const seed=key+a*53;
   const u=hit+age*(rand(seed+48)-.83)*4.2;
   const X=R(cam.px(u,D)),lift=wet?.12+(.28+rand(seed)*.51)*sin(PI*f):.11+f*(.45+rand(seed)*.63);
   const Y=R(cam.py(D,lift));
   const radius=wet?0:R(k*(.047+f*(.08+.168*rand(seed+4))));
   const hue=wet?foam:rand(seed+3)<.25?loam:glow;
   for(let v=-radius;v<=radius;v++){
    const L=wet?1:R(sqrt(max(0,radius*radius-v*v))*1.38);
    for(let u=-L;u<=L;u++){
     const j=Y+v,i=X+u;if(i<0||i>=W||j<0||j>=H)continue;
     const p=j*W+i;
     if(animals[p]||depthAt[p]<D*.74)continue;
     stepRgba[p]=mixInk(stepRgba[p],hue,strength*(1-f)*(wet?1:.78));
    }
   }
  }
 }
}

function herd(){
 const group=F((t+5)/32),start=group*32+(group?rand(group+78)*6:0),age=t-start;
 const list=[];
 if(age>14||age< -3||z>20)return list;
 const count=group?17+F(rand(group+383)*18):28;
 const extra=R(count*.19);
 for(let j=0;j<count+extra;j++){
  const closeLane=j>=count;
  const id=j+group*401+73,lane=j%4;
  const foal=rand(id+1452)<.15;
  const velocity=14.7+1.1*rand(id+78);
  const front=-1+(j-count)*count*3/extra;
  const x=cruise*start+(closeLane?front:-9+F(j/4)*13+lane*3.05)+rand(id)*2.9+age*velocity;
  const d=closeLane?14.6+.7*sin(age*.5+id)+.64*rand(id+13):
   [18.7,23.4,29.9,38.4][lane]+1.4*sin(age*.48+id)+1.4*rand(id+13);
  if(abs(x-cam.along)>W*.5*d/cam.focus+15||cam.py(d,2.4)>H+2)continue;
  const size=(foal?.71:1)*(.93+.13*rand(id+31));
  const colour=[0,1,2,4,3,0,5,0,1,2,4,1][F(rand(id+11)*12)];
  const style=rand(id+47)<.14&&colour!==3?2:rand(id+73)<.45?1:0;
  const freq=1.92+.17*rand(id+89)+(foal?.26:0),phase=age*freq+rand(id+30);
  list.push({x,d,size,colour,style,phase,id,velocity,freq,rider:group>0&&group%3===1&&j===3});
 }
 return list;
}
function horse(o){
 const {x,d,size,colour,style,phase,id,velocity}=o;
 const k=cam.focus/d*size/46,X=R(cam.px(x,d)),Y=R(cam.py(d));
 if(X< -100*k||X>W+100*k||Y-110*k>=H)return;
 const {data,feet}=pony.frame(phase,style),pal=coats[colour];
 const len=R(67*k),high=R(100*k);
 const wet=moisture(x,d)<1;
 // Contact patch, kicked-up soil and short-lived droplets stay behind each hoof.
 for(let j=-R(k*6);j<=R(k*6);j++){
  const span=R(len*sqrt(max(0,1-(j/(k*7))**2)));
  for(let i=-span;i<=span;i++){
   const xx=X+i+R(17*k),yy=Y+j;if(xx<0||xx>=W||yy<0||yy>=H)continue;
   const p=yy*W+xx;
   stepRgba[p]=mixInk(stepRgba[p],dark,.30);
  }
 }
 // Sample the authored pose on a stable integer grid. Its toe line is
 // shared with the inverse projection used for the meadow and wet mask.
 const left=R(X-76*k),w=R(pony.width*k);
 for(let j=0;j<=high;j++){
  const y=Y-j;if(y<0||y>=H)continue;
  const row=(98-R(j/k))*pony.width;
  if(row<0)continue;
  for(let i=0;i<w;i++){
   const b=data[row+F(i/k)];if(b){
    dot(left+i,y,d,pal[b]);
    if(left+i>=0&&left+i<W)animals[y*W+left+i]=1;
   }
  }
 }
 for(const hoof of feet){
  const u=R(left+hoof*k);
  if(wet)dash(u-3,Y,7,d,foam);
  else dash(u-1,Y,3,d,umber);
 }
 if(o.rider){
  const y=Y-R((65+4*sin(phase*PI*2))*k);
  for(let j=0;j<28*k;j++)dash(X-R(5*k)+R(j*.19),y-j,R(12*k),d-.4,j<3*k?dark:blue);
  for(let j=0;j<10*k;j++)dash(X-R(2*k),y-R(28*k)-j,R(9*k),d-.4,j>6*k?dark:umber);
  dash(X-R(5*k),y-R(35*k),R(16*k),d-.4,dark);
 }
}
// Rooted clumps meet individual blades in the near meadow, then shrink
// into small groups of two-tone pixels on the hills. Never scroll a texture.
function meadow(){
 if(z>166)return;
 const {focus,along,mid,eye}=cam;
 for(let row=0;row<71;row++){
  const d=43*1.039**row,k=focus/d;
  if(mid+(eye-(d<149?1:36))*k>H+8)continue;
  const step=.39+.0064*d,reach=(W*.5+8)/k,seed=315727*row;
  const density=sm(43,65,d)*(1-sm(205,605,d));
  const swell=t*(1.2+wind*.03)-d*.26;
  for(let i=F((along-reach)/step);i<=C((along+reach)/step);i++){
   const id=seed+i;
   if(rand(id)>.68*density)continue;
   const root=step*(i+rand(id+82)),D=d*(.978+.044*rand(id+59));
   const X=R(cam.px(root,D));if(X<0||X>=W)continue;
   const wet=D<94?moisture(root,D):5;if(wet<1.14)continue;
   const a=D<110?0:anchor(root,D);if(a===null)continue;
   const Y=R(cam.py(D,a));if(Y<1||Y>H+6)continue;
   const stir=sin(root*.45-swell)+.51*sin(root*.15-swell*.79);
   const patch=N(root*.65,D,7)+.32*N(root,D,2.5);
   const pal=grasses[wet<2.4?3:patch>.34?2:patch<-.23?0:1];
   const len=max(1,R((.33+.4*rand(id+4))*k)),width=max(1,R(k*(.22+.31*rand(id+143))));
   const lean=R(len*(.14+.18*stir)),s=stir>.83?1:0;
   const fade=.57*sm(260,610,d)+.45*(1-sm(43,84,d));
   for(let j=0;j<len;j++){
    const base=X+R(lean*j/len),yy=Y-j;
    if(yy>=H)continue;
    const w=R(width*(1-.59*j/len));
    for(let b=-w;b<=w;b++){
     const xx=base+b;if(xx<0||xx>=W)continue;
     const q=yy*W+xx;
     if(depthAt[q]<D-.065*D||water[q])continue;
     if(j>.42*len&&((id+b*3)&3)===0)continue;
     const tone=j*2<len?2+s:4+s;
     const light=pal[tone+((b+id)%3===0?1:0)];
     stepRgba[q]=mixInk(stepRgba[q],light,(1-fade)*(len===1?.34:.65));
    }
   }
  }
 }
}
function grass(list){
 const {focus,eye,along,mid}=cam;
 const influence=1-sm(.2,5.5,z);
 if(eye>50)return;
 // Rows are permanent in world space. Bend only the blade above its root.
 for(let j=0;j<90;j++){
  const d=6.5*1.044**j;
  if(d>90)break;
  const join=sm(51,90,d);
  const k=focus/d;
  if(mid+(eye-.82)*k>=H+2)continue;
  const step=.13+.004*d,seed=j*98317;
  const reach=W*.51/k+.9;
  const active=list.filter(o=>abs(o.d-d)<2.6);
  const pressure=influence*(1-sm(5,17,abs(d-track)));
  const wave=t*(.95+wind*.047)+d*.39;
  const gust=sin(wave*.7);
  for(let i=F((along-reach)/step);i<=C((along+reach)/step);i++){
   if(join>.01&&rand(i+seed+93)<join)continue;
   const id=i+seed,root=(i+rand(id)*.85)*step,dx=root-along;
   const distance=d*(.984+.032*rand(id+104)),scale=focus/distance;
   const swamp=moisture(root,distance);
   if(swamp<.85||swamp<1.13&&rand(id+60)<.96)continue;
   const X=R(W*.5+dx*scale),Y=R(mid+eye*scale);
   const hue=N(root,d,3.4)+.4*N(root,d,1.45);
   const pal=grasses[swamp<2.4?3:swamp<3.8||hue>.21?2:hue>-.45?1:0];
   const air=sin(root*.83-wave)*.12+sin(root*.27-wave*.7)*.12+gust*.058;
   // Slightly delayed wake, then damped rebound. The edges curl outwards.
   const back=-dx;
   let bend=pressure*sm(-2.6,1,back)*(1-sm(6,14,back))*(.94+.058*sin(d*2-back*.92));
   for(const o of active){
    const q=o.x-root;
    if(q>-.64&&q<4)bend=max(bend,.74*(1-sm(.23,1.38,abs(distance-o.d)))*sm(-.64,.4,q)*(1-sm(1.4,4,q)));
   }
   const tall=(.50+.20*rand(id+2))*(swamp<1.16?.67:1);
   const height=max(1,R(scale*tall*(1-.81*bend)));
   const lean=(air*(.64+wind*.035)+.09-1.08*bend)*tall*scale;
   if(Y-height>H+1)continue;
   const shade=(air>.04?1:0)+(hue>.3?1:0);
   const blades=d<26?4:d<40?3:2;
   for(let blade=0;blade<blades;blade++){
    const r=rand(id*19+blade),b=max(1,R(height*(.53+.47*r)));
    const offset=(blade/blades-.45)*scale*.23;
    const ox=R(X+offset),a=lean+offset*1.33+scale*(r-.5)*.23;
    const weight=scale*.064;
    for(let v=max(0,Y-H+1);v<b;v++){
     const f=v/b,xx=ox+R(a*f*(.34+.66*f)),yy=Y-v;
     let col=pal[min(6,1+F(f*2.35)+shade+(r>.87?1:0))];
     if(join&&xx>=0&&xx<W&&yy>=0&&yy<H)col=mixInk(col,stepRgba[yy*W+xx],join);
     dot(xx,yy,distance,col);
     if(weight*(1-f*.64)>.87)dot(xx+1,yy,distance,col);
    }
    if(r>.954&&scale>12)dash(ox+R(a),Y-b,1+R(.035*scale),distance,pal[6]);
   }
   if(rand(id+49)>.994&&bend<.4&&scale>14){
    dash(R(X+lean),Y-height,2+R(scale*.05),distance,rand(id+100)>.5?pale:0xff5470e8);
   }
  }
 }
 if(!influence)return;
 for(let j=0;j<57;j++){
  const a=mod(t*(.91+rand(j+844)*.3)+rand(120+j),1),d=track+rand(j+12)*15-7;
  const x=along-3-17*a+.74*sin(a*5+j),pool=moisture(x,d)<1;
  const y=cam.py(d,.58+influence*sin(a*PI)*(.55+rand(j+4)*1.6)*(pool?.56:1));
  dash(R(cam.px(x,d)),R(y),pool?1:2+F(2*rand(j)),d,pool?foam:j%3?pale:0xff368db5);
 }
}
function sky(out,w,h,s,alt){
 if(alt>12500)return;
 const grad=out.createLinearGradient(0,0,0,h*.5);
 grad.addColorStop(0,'#297fbc');grad.addColorStop(.48,'#77c4e3');grad.addColorStop(.84,'#cde4db');grad.addColorStop(1,'#fff0c6');
 out.save();out.globalAlpha=(1-sm(2500,12500,alt))*(1-(s.night||0))*(1-max(s.dusk||0,s.dawn||0))*(1-(s.cover||0));
 out.fillStyle=grad;out.fillRect(0,0,w,h);out.restore();
}
function scene(out,w,h,alt,time,s={},weather={},viewer=false){
 W=max(1,min(900,R(H*w/h)));
 if(buf.width!==W)buf.width=W;
 g.imageSmoothingEnabled=false;
 t=time;z=max(0,alt);skyLight=s;
 wind=min(65,max(0,Number(weather.wind)||0));rain=s.kind==='storm'?1:s.kind==='rain'?.74:0;
 cam=camera();
 terrain(s);
 meadow();camps();thermals();pasture();
 if(z<47){
  const list=herd().sort((a,b)=>b.d-a.d);
  for(const o of list)horse(o);
  grass(list);
  for(const o of list)hoofTrail(o);
 }
 g.putImageData(stepFrame,0,0);
 g.save();g.globalCompositeOperation='source-atop';
 const tint=(c,f)=>{if(f>.001){g.globalAlpha=f;g.fillStyle=c;g.fillRect(0,0,W,H)}};
 tint('#dce5f1',s.kind==='snow'?.38:0);tint('#4b6078',(s.cover||0)*.45);
 tint('#f18441',max(s.dusk||0,s.dawn||0)*.36);tint('#061637',(s.night||0)*.81);
 g.restore();
 out.save();out.imageSmoothingEnabled=false;out.drawImage(buf,0,0,w,h);out.restore();
 return typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,z,s,'grass',time,wind,viewer);
}
const air=make(1,1),ac=air.getContext('2d',{willReadFrequently:true}),reflection=make(1,1),rc=reflection.getContext('2d');
// Scan-convert the projected mesh directly to a one-channel shadow mask.
// Only touched scanlines are composited. Avoid a second canvas readback.
const shadow=make(1,1),sc=shadow.getContext("2d");
let shadeFrame,shadePixels,shadeLo,shadeHi;
const intersections=[];
function shadowFace(poly){
 const w=shadeFrame.width,h=shadeFrame.height;
 let low=h,high=0;
 for(const [,y] of poly){low=min(low,y);high=max(high,y)}
 for(let y=max(0,R(low));y<min(h,R(high));y++){
  const at=y+.5;
  intersections.length=0;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [x1,y1]=poly[i],[x2,y2]=poly[j];
   if((y1>at)!==(y2>at))intersections.push(x1+(x2-x1)*(at-y1)/(y2-y1));
  }
  intersections.sort((a,b)=>a-b);
  for(let i=0;i+1<intersections.length;i+=2){
   const left=max(0,R(intersections[i])),right=min(w,R(intersections[i+1]));
   if(right<=left)continue;
   shadeLo=min(shadeLo,y);shadeHi=max(shadeHi,y+1);
   const base=W*F((y+.5)*H/h);
   for(let col=left;col<right;col++){
    const at=base+F((col+.5)*W/w);
    if(!animals[at])shadePixels[y*w+col]=water[at]?0x8135242c:0xff35242c;
   }
  }
 }
}
function plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom){
 const draw=c=>Kilimanjaro.plane(c,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom);
 if(z>12||!cam){draw(out);return}
 const w=out.canvas.width,h=out.canvas.height;
 if(w!==air.width||h!==air.height){air.width=reflection.width=w;air.height=reflection.height=h}

 // One set of camera and pose values for the waterline, virtual image and
 // solar projection. Height is measured at the glider's current screen centre.
 const y0=cam.py(track)*h/H,k=min(w*.0032,h*.0057)*zoom;
 const Fpx=cam.focus*h/H,axis=cam.mid*h/H,clearance=y0-y;
 const night=skyLight.night||0,cover=skyLight.cover||0;
 out.save();out.imageSmoothingEnabled=false;
 if(typeof window.paint195==='function'&&night<.95&&y0<h+48*k){
  const state=window.V16env?.state?.(),sun=state?sat((state.minute-state.rise)/max(1,state.set-state.rise)):.5;
  const pitch0=pitch*(1-.71*f)+(.017+.093*pulse)*f;
  const yaw0=yaw*(1-.91*f)*(1-profile*.85),profile0=1-(1-profile)*(1-.72*f);
  const side=(.075+.30*yaw0)*(1-profile0),view=sqrt(max(.01,1-side*side));
  const sx=1.44*cos(PI*sun),sz=-.23*sin(PI*sun);

  // A wingtip close to the camera casts a longer projected shadow than
  // its far counterpart. Keep the altitude-dependent offset at the root.
  const project=(u,v,r)=>{
   const above=clearance+k*r;
   const depth=1-(k*(u*view+v*side)+sz*above)/Fpx;
   const px=w*.5+(x-w*.5+k*(v*view-u*side)+sx*above)/max(.33,depth);
   const py=axis+(y0-axis)/max(.33,depth);
   return [px,py];
  };
  if(shadeFrame?.width!==w||shadeFrame.height!==h){
   shadow.width=w;shadow.height=h;
   shadeFrame=sc.createImageData(w,h);shadePixels=new Uint32Array(shadeFrame.data.buffer);
  }
  shadeLo=h;shadeHi=0;
  window.paint195(0,0,time,pitch0,roll*(1-.83*f),yaw0,force,profile0,false,1,false,{project,face:shadowFace});
  if(shadeHi>shadeLo){
   sc.putImageData(shadeFrame,0,0,0,shadeLo,w,shadeHi-shadeLo);
   out.globalAlpha=.32*(1-night)*(1-cover*.89)*(1-sm(2,12,z));
   out.drawImage(shadow,0,shadeLo,w,shadeHi-shadeLo,0,shadeLo,w,shadeHi-shadeLo);
   shadePixels.fill(0,shadeLo*w,shadeHi*w);
  }
 }
 const centre=y0+clearance;
 let mirrored=false;
 if(hasWater&&z<5&&centre<h+18*k){
  const rough=.42+wind*.017+rain*.42;
  const lo=max(0,F(centre-15*k)),hi=min(h,C(centre+20*k));
  const start=max(0,F(y-23*k)),end=min(h,C(y+18*k));
  if(hi>lo&&start<end){
   ac.clearRect(0,0,w,h);ac.imageSmoothingEnabled=false;draw(ac);mirrored=true;
   const src=new Uint32Array(ac.getImageData(0,start,w,end-start).data.buffer);
   const image=rc.createImageData(w,hi-lo),dest=new Uint32Array(image.data.buffer);
   for(let row=lo;row<hi;row++){
    const mask0=W*F((row+.5)*H/h),dest0=(row-lo)*w;
    const phase=sin(t*3.1+F((row-centre)*H/h)*.86);
    for(let i=max(0,F(x-48*k));i<min(w,C(x+45*k));i++){
     const j=mask0+F((i+.5)*W/w);
     if(!water[j])continue;
     const wave=ripple[j],offset=wave+phase;
     const sy=R(2*y0-row-1+offset*k*rough*.21),sx=i-R(offset*k*rough*.54);
     if(sy<start||sy>=end||sx<0||sx>=w)continue;
     const c=src[(sy-start)*w+sx];
     if(!c)continue;
     const alpha=(.60-.085*abs(wave))*(1-.61*night)*(1-.23*rain);
     dest[dest0+i]=(c&0xffffff)|(R((c>>>24)*alpha)<<24);
    }
   }
   rc.putImageData(image,0,0);out.globalAlpha=1;out.drawImage(reflection,0,0,w,hi-lo,0,lo,w,hi-lo);
  }
 }
 out.globalAlpha=1;if(mirrored)out.drawImage(air,0,0);else draw(out);out.restore();
}
// Keep the first question in the clear sky. Measure only when the viewport,
// font or question changes. Scrolling remains available on short displays.
let panel=null,signature='';
function clearPanel(){
 if(!panel)return;
 panel.removeAttribute('data-steppe');
 for(const name of ['top','width','font','room'])panel.style.removeProperty('--meadow-'+name);
 panel=null;signature='';
}
function layoutPanel(){
 if(!panel)panel=document.querySelector?.('#game .question-card');
 if(!panel||!panel.getClientRects().length)return;
 const game=document.getElementById('game'),w=game.clientWidth,h=game.clientHeight;
 if(!w||!h)return;
 const sig=[w,h,panel.textContent,document.fonts?.status].join('|');
 if(sig===signature)return;
 signature=sig;
 const set=(key,v)=>panel.style.setProperty('--meadow-'+key,v+'px');
 const full=()=>panel.scrollHeight>panel.clientHeight;
 const top=min(100,R(.14*h)),room=max(72,F(.31*h)-top);
 const width=min(990,w-(w<480?32:w<800?92:180));
 panel.setAttribute('data-steppe','normal');
 set('top',top);set('room',room);set('width',min(width,710));
 let font=min(32,max(19,R(min(w*.025,h*.04))));
 set('font',font);
 if(full())set('width',width);
 if(full())panel.setAttribute('data-steppe','tight');
 while(full()&&font>14)set('font',--font);
}
// Shake the complete rendered view in whole pixels. The HUD stays still.
// Repeating edge pixels avoids changing the zoom as the oscillation fades.
function cameraOffset(alt,time,kmh,still){
 const amount=still?0:(1-sm(2,94,alt))*(1+.28*sat(kmh/34));
 const dx=R(amount*(.64*sin(time*6.7)+.31*sin(time*14.4)));
 const dy=R(amount*(.88*sin(time*8.1)+.43*sin(time*17.6)+.23*sin(time*26)));
 return [dx,dy]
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
function reset(){clearPanel();clock=0;running=playing=false}
function update(on,game,dt,still){
 if(on&&game&&typeof depth!=='undefined'&&depth<360)layoutPanel();
 else if(panel)clearPanel();
 if(on&&(!running||game&&!playing))clock=0;
 else if(on&&!still)clock+=min(.25,max(0,dt));
 running=!!on;playing=!!game;
}
function framing(f){return {zoom:1+.63*f,centre:.42}}
function showFlight(out,time,w,h,s,alt,auto,windSpeed){
 const q=auto?mod(time,45):time;
 if(auto)alt=90*sm(9,16,q)+1710*sm(16,26,q)+30200*sm(26,42,q);
 const f=close(alt),rise=auto?sin(PI*sm(9,41,q)):0;
 sky(out,w,h,s,alt);
 const haze=scene(out,w,h,alt,q,s,{wind:windSpeed},true);
 plane(out,w*.5,h*(midAt(alt)-.048*rise),q,f,.012*sin(q)+.09*rise,.019*sin(q*1.65),.012*cos(q),.14+.48*rise,rise*(1-.83*f),rise,framing(f).zoom);
 if(typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,haze);
}
return {revision:'0.4.42',sky,scene,plane,cameraOffset,present,showFlight,close,midAt,cameraEye,framing,cloudBand,clipClouds,reset,update,get time(){return clock}};
})();
