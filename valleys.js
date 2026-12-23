/* Windillion 0.4.41 · Provence and Cappadocia. World dimensions in metres,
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

// --- Shared V0.4.41 Earth-Curvature Projection for Provence ---
const R2=WindWorld.diameter,cruise=100/3.6;
const close=a=>WindWorld.camera.close(a);
function provCamera(w,h,alt,time){
 const near=close(alt);
 const focus=WindWorld.lens(w,h);
 const mid=h*(.25+.22*near);
 const eyeH=2.6+alt;
 const offset=16*near;
 const limit=WindWorld.horizon(eyeH);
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

// Each slice samples the same fixed world. Cache a sliding interval of metre
// coordinates per slice; the ring index is only storage, never a world period.
const bandSize=1024,mask=bandSize-1;
let rows,provFrame,provRgba,provOcc;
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
 b.edge.set(provOcc);
}
const paints=[
 [240,191,41], [224,164,32], [197,169,76], [238,195,91],
 [140,112,179], [155,127,189], [142,158,68], [159,158,71],
 [181,123,63], [128,144,67], [196,158,94], [106,138,72],
 [64,102,68], [51,84,60], [86,119,60], [37,94,86],
 [47,142,151], [94,185,176], [218,205,153], [238,209,145],
 [189,86,50], [250,211,157], [151,138,111], [80,112,125],
 [72,96,129], [204,216,209], [250,243,217], [105,131,146],
 [112,123,44], [252,218,38], [67,101,40], [76,64,113]
];
const lattice=new Float32Array(65536);
for(let i=0;i<65536;i++)lattice[i]=rand(i+8631)*2-1;
function terrainNoise(x,y,s){
 x/=s;y/=s;
 const i=F(x),j=F(y),a=i+373*j;
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return (lattice[a&65535]*(1-x)+lattice[(a+1)&65535]*x)*(1-y)+
        (lattice[(a+373)&65535]*(1-x)+lattice[(a+374)&65535]*x)*y
}
function durance(d){
 // Broad meanders, then a narrowing mountain headwater.
 return -3300*exp(-d/440)+470*sin(d/387-.72)+112*sin(d/139)+
        d*.215*sin(d/2180-.61)+min(d,4600)*(.078*sin(d/570)+.033*cos(d/258))+
        20*sin(d/54)+sm(18000,35000,d)*d*.57
}
function makeRows(){
 const result=[];
 for(let d=-11;d<760000;d+=(d+16)*(d<45?.042:d<150?.013:d<7200?.008:d<49500?.0048:.009)){
  const dx=max(.55,(d+16)/525),width=16+d*.009;
  const foothill=sm(58,440,d),farm=sm(90,1750,d),big=sm(1150,8400,d);
  const range=sm(6000,16200,d),alps=sm(17500,31500,d);
  const depth=durance(d);
  const road=150+sin(d*.005)*111+sin(d*.017)*21+d*.124;
  const strip={d,dx,width,foothill,farm,big,range,alps,depth,road,
   first:Infinity,last:-Infinity,high:-Infinity,points:[],
   h:new Float32Array(bandSize),col:new Uint8Array(bandSize),
   detail:new Uint8Array(bandSize),shade:new Int8Array(bandSize)};
  // Villages sit on either side of the same roads that cross the plain.
  for(const [v,ax,size] of towns){
   const m=(d-v)/size;
   if(abs(m)<1.2)strip.points.push([ax,size,m]);
  }
  result.push(strip)
 }
 return result
}
// Coordinates in metres, radius includes the orchards at the village edge.
const towns=[ [325,-84,22],[515,166,51],[778,-239,66],[1010,378,81],
 [1370,-613,100],[1770,120,107],[2110,794,159],[2620,-485,160],
 [3430,1280,180],[4280,-1410,288],[5530,550,320],[6740,2480,290],
 [8750,-2750,370],[10300,1340,477],[14400,-4440,630],[19600,3100,655] ];
// Farm clusters continue along the flight corridor beyond the starting valley.
for(let j=1;j<=40;j++){
 const side=j%2?1:-1;
 towns.push([360+rand(873+j)*490,side*(570+F(j/2)*850)+rand(j+867)*285,24+rand(j+242)*46]);
 towns.push([1170+rand(j+192)*1750,side*(1450+F(j/2)*1820)+rand(j+104)*940,76+rand(j+133)*90]);
}
function sample(row,i){
 const {d,dx,depth,width,road,foothill,farm,big,range,alps}=row;
 const x=i*dx,p=i&mask;
 const n=terrainNoise(x+245,d,348), m=terrainNoise(x+813,d+51,108), f=terrainNoise(x,d+79,37);
 const hill=terrainNoise(x+3107,d+1403,1070),ridge=terrainNoise(x+9500,d+2282,3010);
 const warp=terrainNoise(x-4924,d-161,5570);
 const u=x-depth,stream=abs(u)/width;
 const ravine=sm(9000,19500,d);
 const gorge=abs(x-d*.185*sin(d/2210)-min(d,6200)*(.071*sin(d/840)+.041*cos(d/488)));
 const valley=(1-ravine)*sm(1.5,7+farm*3+range*5,stream)+ravine*sm(0,4000+440*hill,gorge);
 const base=foothill*(9+5.5*m+2.6*f)+farm*(39+24*n+21*hill)+big*(90+94*hill+49*ridge);
 // Folded limestone ridges, steep wooded shoulders and alpine cirques.
 let height=max(0,base)*(.18+.82*valley);
 let peak=0,rock=0;
 if(range>0){
  const a=terrainNoise(x+950*ridge,d+1300*warp,1900);
  const b=terrainNoise(x+8380,d+940,580);
  const spine=1-abs(a+.18*b+.032*n);
  const shoulder=1-abs(ridge+.24*a+.10*hill);
  const peakX=x-4900;
  peak=exp(-peakX*peakX/13300000-(d-21800)**2/13700000);
  const spur=exp(-1*(x+6400)**2/19300000-(d-17200)**2/7500000);
  rock=sat(.41+.39*warp+.36*shoulder+.18*hill);
  const escarp=range*(120+max(0,spine)*rock*740+150*ridge+68*b+25*n);
  const al=alps*(370+1340*max(0,shoulder)*rock+680*max(0,spine)*rock+110*b+40*n);
  const mass=terrainNoise(x+43310,d-1182,16700);
  const chain=.43+.75*sm(-.30,.65,mass);
  const basin=sm(29500,36000,d)*(1-sm(39000,49500,d));
  height+=max(0,escarp+al*chain+peak*1460+spur*880)*(.16+.84*valley)*(1-.62*basin);
  height*=(1-.86*sm(54500,127000,d));
  if(d>45000)height+=sm(46000,143000,d)*(1100+1150*mass+460*warp);
 }
 const bed=foothill*(1.8+.0036*min(39000,d));
 height=bed+height*(ravine+(1-ravine)*sm(1.05,4.6+range*6,stream));
 let tone=0,prop=0;
 const seed=F(x*1.1)+F(d*2.4)*131071,grain=rand(seed);
 const branch=abs(stream-1-.9*sin(d/195)-.3*cos(d/81));
 const margin=min(stream,branch*3.5+.49);
 const river=d<14900&&margin<1.24*(1-sm(8900,14900,d));
 const geom=terrainNoise(x-190,d+130,185);
 const woods=(hill*.55+geom*.40+f*.18+n*.26+.15*m+.12*(grain-.5));
 let bias=(grain-.5)*2.6;
 if(d<140+m*23){
  const bloom=sm(35,94,d);
  const band=sin(x*2.7+.5*m+3*n);
  // Soil under the actual 3D flower rows, then flowering heads at distance.
  tone=grain>.42+.33*bloom?(band<-.42?30:28):grain<.10?1:grain<.29?29:0;
  if(d<38)tone=grain<.39?30:grain<.62?28:grain<.81?1:0;
  bias+=(noise(x*.13+3,54)-.5)*3;
 }else if(river){
  tone=margin<.69?16:margin<.95?17:18;
  height=bed+max(0,margin-.95)*.7;
  bias+=grain>.87?2.6:0;
 }else if(height>2570+168*n-160*hill || (peak>.52&&height>1810+115*n)){
  tone=height>2910+178*n?26:25;
  bias+=2*m;
 }else if(height>1240+275*n||range*rock>.64&&height>800+110*m){
  tone=(height>1610||rock>.81)?24:23;
  if(f+.47*hill>.55)tone=27;
  bias+=2.2*n+1.1*f
 }else{
  // Curves in the parcel grid are fixed in the soil, independent of camera position.
  const cellX=x+55*n+18*m+11*geom+155*hill+.165*d;
  const cellY=d+42*geom+9*f+71*n+23*m+.116*x;
  const level=cellY<1900?0:cellY<6100?1:cellY<15500?2:3;
  const sw=[156,302,555,992][level],sd=[90,163,276,500][level];
  const ix=F(cellX/sw),iy=F(cellY/sd),key=ix*1249+iy*191+621;
  const ax=cellX-ix*sw,ay=cellY-iy*sd;
  const edge=min(ax,ay,sw-ax,sd-ay);
  const trunk=abs(x-road),lane=abs(x+315+212*sin(d/338)-.072*d);
  const cross=abs(mod(d+.165*x+42*sin(x*.013)+225,810)-405);
  
  const path=min(trunk,lane,cross);
  const nearRiver=margin<1.77&&d<11700;
  const wooded=nearRiver||(woods>.53-.26*big&&d>460)||height>425+geom*110;
  let town=10,centre=0,townX=0,townZ=0;
  for(let j=0;j<row.points.length;j++){
   const v=row.points[j],dxTown=(x-v[0])/v[1],dd=dxTown*dxTown+v[2]*v[2];
   if(dd<town){town=dd;centre=v[1];townX=x-v[0];townZ=v[2]*centre}
  }
  const paved=path<min(23,3.2+d*.0025)&&height<390;
  if(town<.76+.44*f+.24*geom&&height<445&&margin>1.8){
   const block=max(14,centre*.17),streetX=townX+.29*townZ,streetY=townZ-.29*townX;
   const bX=F(streetX/block),bY=F(streetY/block);
   const house=rand(bX*41+bY*53+781);
   const laneWidth=abs(mod(streetX,block)-block*.5);
   const tY=abs(mod(streetY,block)-block*.5);
   tone=min(laneWidth,tY)<1.8?19:house<.17?12:grain>.51?20:grain>.21?21:22;
   if(d<4100){
    tone=house<.17?14:laneWidth<2||tY<2?19:house>.75?9:22;
    if(townX>=-dx*.5&&townX<dx*.5&&abs(townZ)<d*.0041)prop=6;
    else if(abs(laneWidth-block*(.29+house*.19))<dx*.53&&abs(tY-block*.27)<d*.004)
     prop=house<.17?2:5;
   }
   height+=min(centre*.045,10)*(1-town)
  }else if(paved||(!wooded&&edge<min(3+d*.0016,15)&&((ix+iy)&3)===1)){
   tone=19;
  }else if(wooded){
   tone=nearRiver?15:woods>.48?13:12;
   if(d>2900)bias+=sm(2900,5500,d)*(1-sm(62000,140000,d))*(geom>.24?2:geom<-.18?-3:-1);
   if(f+.24*m>.4)tone=14;
   bias+=grain*3-1.7+2*m;
   if(d<2800&&grain>.89)prop=2;
   height+=min(6,1+d*.0015)*(.8+.2*grain)
  }else{
   tone=F(rand(key)*12);
   if(tone===4&&big>.65)tone=7;
   if(edge<min(3+.001*d,14)&&rand(key+77)>.44){tone=14;if(grain>.972)prop=1}
   else if(path<8+d*.003&&grain>.958)prop=1;
   else if(tone===11&&ax%15<dx&&ay%14<(d+16)*.007)prop=3;
   if(d<2350){
    const stripe=(key&1?cellX+.42*cellY:cellY-.34*cellX)/(tone===4||tone===5?4.7:6.3);
    const strength=1-sm(440,2100,d);
    bias+=strength*(mod(stripe,1)<.32?-3:1.3);
    if(tone<2&&grain>.76)bias+=2;
   }
  }
 }
 if(d<170||d>4200)prop=0;
 if(d<540&&prop===1&&grain<.991)prop=0;
 if(margin<1.8&&d<9550&&abs(mod(d+.165*x+42*sin(x*.013)+225,810)-405)<max(5,d*.0022)){
  height=bed+3.3;tone=19;prop=0;
  if(d<5600&&margin<1.28&&mod(d+.165*x+42*sin(x*.013)+225,810)<403)tone=22;
 }
 row.h[p]=height;row.high=max(row.high,height);
 row.detail[p]=prop;row.shade[p]=R(bias);
 row.col[p]=tone
}
// Cache surface colours after calculating east/west slope. Changing altitude only
// changes projected size and visibility, never the shape or colour of a parcel.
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
 const src=paints[j],f=fog/64,a=shade-15,v=1+a*.032;
 paintTable[fog*1024+j*32+shade]=packRGB(
  (src[0]*v+a*2)*(1-f)+166*f,
  (src[1]*v+a*.75)*(1-f)+192*f,
  (src[2]*v-a*.88)*(1-f)+208*f)
}
function stampField(x,y,kind,k,seed){
 const h=R((kind===1?8:kind===6?18:kind===5?8:5)*k*(.75+rand(seed)*.46));
 if(h<1||x<0||x>=W||y-h>H||y<=0)return;
 const w=max(1,R(h*(kind===1?.108:kind===6?.17:kind===5?.55+rand(seed+16)*.28:.69)));
 const roof=kind>4;
 const leaf=rand(seed+57),gold=leaf>.56;
 for(let j=1;j<=h;j++){
  const a=j/h;
  const dx=roof?(a<.68?w:R(w*(1-(a-.68)*(kind===6?3.05:1.59)))):R(w*sqrt(max(0,1-((a-.52)*1.86)**2)));
  const q=(y-j)*W+x;if(y-j>=H)continue;
  for(let i=max(-x,-dx);i<=min(dx,W-x-1);i++){
   if(provRgba[q+i])continue;
   let col;
   if(roof){
    if(a>.67)col=j===h&&h>8?0xff5b91eb:i>w*.55?0xff2d419c:gold?0xff3e63d7:0xff3560c6;
    else if(kind===6&&a>.42&&a<.64&&abs(i)<w*.48)col=0xff30424a;
    else if(h>7&&j%4===2&&(i+w)%4===2)col=0xff353443;
    else col=i>w*.3?0xff547bb4:0xffa8dcff;
   }else{
    if(a<.24&&kind!==1&&abs(i)>w*.21)continue;
    if(a<.21)col=0xff284256;
    else if(a>.63+i/(w+1)*.24)col=kind===1?0xff36734e:kind===3?0xff70a396:gold?0xff447b6b:0xff417352;
    else col=kind===1?0xff2e4a23:gold?0xff2e543f:0xff324729;
   }
   provRgba[q+i]=col
  }
 }
}
// Warm visible cells in small idle slices before the first round. No timers
// or further generation run after this initial pass.
function warmRegion(deadline){
 if(!rows)rows=makeRows();
 const until=performance.now()+6;
 while(warming<rows.length&&deadline.timeRemaining()>1&&performance.now()<until){
  const r=rows[warming++];
  if(r.d>190000)break;
  if(r.last<r.first){
   const width=C(.53*(r.d+16)/r.dx)+5;
   cacheStrip(r,-width,width);
  }
 }
 if(warming<rows.length&&rows[warming].d<190000)window.requestIdleCallback(warmRegion)
}
let warming=0;
if(window.requestIdleCallback)window.requestIdleCallback(warmRegion);
function provTerrain(cam,s){
 if(!rows)rows=makeRows();
 if(!provFrame||provFrame.width!==W||provFrame.height!==H){
  provFrame=g.createImageData(W,H);provRgba=new Uint32Array(provFrame.data.buffer);
  provOcc=new Int32Array(W);
 }
 const {focus,mid,eye,along,offset,horizon}=cam;
 provRgba.fill(0);provOcc.fill(H);
 const stands=WindWorld.detail.begin(1,W,H,provRgba,provOcc);
 const half=W*.5;
 const maxD=WindWorld.horizon(eye+4650),air=WindWorld.atmosphere(eye,s);
 let lowest=H,band=0;
 for(let j=0;j<rows.length;j++){
  const r=rows[j],d=r.d;
  if(d>maxD)break;
  while(band<silhouettes.length&&d>=silhouettes[band].range)saveEdge(band++);
  const D=d+offset,k=focus/D;if(D<3.2)continue;
  const base=mid+eye*k+focus*D/R2;
  const ceiling=d<55?0:d<120?12:d<1150?165:d<6000?480:d<11500?2100:5000;
  if(base-k*(ceiling+(d<135?0:25))>H+1)continue;
  const step=1/(k*r.dx),start=along/r.dx-half*step;
  cacheStrip(r,F(start)-3,C(start+step*W)+3);
  const pad=d<170||d>4200?0:26;
  if(base-k*(r.high+pad)>lowest+1)continue;
  if(j%15===0){
   lowest=0;
   for(let x=0;x<W;x++)if(provOcc[x]>lowest)lowest=provOcc[x];
  }
  const lat=D/(R2*focus);
  const fog=R(63*air(d));
  const baseInk=fog*1024;
  const h=r.h,cols=r.col,detail=r.detail,shade=r.shade;
  stands(d,k,base,lat,start,step,h,cols,mask,fog/63);
  for(let x=0;x<W;x++){
   const end=provOcc[x];if(!end)continue;
   const q=start+x*step,i=F(q),v=q-i,p=i&mask;
   const elev=h[p]+(h[(i+1)&mask]-h[p])*v;
   const top=max(0,R(base+lat*(x-half)*(x-half)-elev*k));
   if(!pad&&top>=end)continue;
   const idx=(i+(v>.5?1:0))&mask;
   if(top>=end&&!detail[idx])continue;
   if(detail[idx]&&F(q+.5)!==F(q-step+.5)&&top<=end+18*k){
    stampField(x,top,detail[idx],k,F(q+.5)*47+31*j)
   }
   if(top>=end)continue;
   const slope=(h[(idx+1)&mask]-h[(idx-1)&mask])/(2*r.dx);
   const light=R(8*slope/(.29+abs(slope)));
   let tone=cols[idx];if(tone===25&&light<1)tone=light< -3?24:27;
   const level=min(31,max(0,15+shade[idx]+(tone===16||tone===17?0:light)));
   const index=baseInk+tone*32;
   const ink=paintTable[index+level];
   if(end-top<=2||d<2700){
    let off=top*W+x;
    for(let y=top;y<end;y++,off+=W)if(!provRgba[off])provRgba[off]=ink;
   }else{
    // Quantised, world-anchored facets break up the long projected faces.
    const grain=F(q*.43)*433+j*193;
    for(let y=top,off=y*W+x;y<end;y++,off+=W){
     const l=rand(grain+F((y-top)*.7));
     const facet=y===top?1:l>.76?1:l<.28?-2:0;
     // Use the next sun-facing facet at the bottom of steep rock steps.
     const face=tone>=23&&tone<=27&&y>top+(end-top)*(.39+.25*l)?cols[(idx+(slope<0?1:-1))&mask]:tone;
     if(!provRgba[off])provRgba[off]=paintTable[baseInk+face*32+max(0,min(31,level+facet))];
    }
   }
   provOcc[x]=top
  }
 }
 while(band<silhouettes.length)saveEdge(band++);
 // Close any one-pixel rounding gaps at the curved horizon.
 for(let x=0;x<W;x++){
  const h=R(mid+(horizon-mid)*sqrt(1+((x-half)/focus)**2));
  for(let y=h;y<provOcc[x];y++)provRgba[y*W+x]=0xffcebea3;
 }
 g.putImageData(provFrame,0,0)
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
 // Extra near rows cover the lower edge on narrow portrait screens.
 const rows=[52,44,37,31,26,21.5,17.8,14.6,12.0,9.8,8.0,6.5,5.0,3.6,2.2,.8,-1.0,-3.0,-5.0,-7.0,-9.0,-11.0];
 const portrait=sm(1.02,1.65,H/W);
 if(portrait>0){
  // Denser middle rows keep small blooms together as their projected scale falls.
  for(let j=0;j<21;j++)rows.push((rows[j]+rows[j+1])*.5);
  rows.push(57,62,67,73,80,88,96);
 }
 if(portrait>0)rows.push(-11.85,-12.5,-13.0,-13.45,-13.85,-14.16,-14.44,-14.65,-14.84);
 const altFade=1-sm(85,160,z);
 if(portrait)rows.sort((a,b)=>b-a);
 for(let r=0;r<rows.length;r++){
  const d=rows[r];
  if(d+cam.offset<1.05)continue;
  const k=cam.scale(d); // px per metre at this world distance
  const yBase=cam.py(d,0);
  const maxH=d< -11?min(94,2.45*k):2.45*k; // tall Provençal sunflower (~2.45 m including foreground scale)
  if(yBase-maxH>H+18)continue;
  if(yBase<cam.horizon+1||maxH<2.4)continue;
  const rowAlpha=altFade*sm(2.4,6.2,maxH)*(d< -11?portrait:d>52?portrait*(1-sm(52,105,d)):1);
  g.globalAlpha=rowAlpha;
  const worldStep=d< -11?min(.68,34/k):max(.62,min(2.6,1.08+d*.028));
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
 // Provence V0.4.41 continuous earth-curvature world (0..32,000 m)
 const pCam=provCamera(W,H,z,t);

 provTerrain(pCam,s);

 meadow(pCam,s);
 g.save();g.globalCompositeOperation='source-atop';
 const night=sat(s.night||0),warm=max(s.dusk||0,s.dawn||0),cover=sat(s.cover||0);
 const tint=(color,a)=>{if(a>.004){g.globalAlpha=min(1,a);box(0,0,W,H,color)}};
 tint('#636b7d',.44*cover);tint('#f8742b',.28*warm);tint('#091636',.84*night);

 g.restore();
 out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1;
 out.drawImage(buf,0,0,w,h);out.restore();
 return typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,z,s,'crop',time,wind,viewer);
}
function update(id,on,dt,still){
 if(!id||!on)WindWorld.camera.reset('crop');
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
 Kilimanjaro.plane(out,w*.48,h*(.25+.25*f-.05*pulse),time,f,.016*sin(time)+.1*pulse,.034*sin(time*2),.014*cos(time),.13+.48*pulse,pulse*(1-.83*f),pulse,1+.70*f);
 if(!isCap&&typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,haze);
}
return {cloudBand,cloudEdge:b=>({line:silhouettes[b].edge,range:silhouettes[b].range,height:H}),clipClouds,pose:a=>attitude=a,revision:'0.4.57',sky,scene,show,close,update,get time(){return clock},plane:(...a)=>Kilimanjaro.plane(...a),framing:(f,on,dt)=>WindWorld.camera.framing(f,on,dt,'crop')}
})();
