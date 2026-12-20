/* Windillion 0.4.15 · Grand Canyon
   Four pixel-art cross sections use a common zero at the Colorado.
   No DOM elements or network calls are needed during the flight. */
window.GrandCanyon=(()=>{
 'use strict';
 const sheet=new Image();
 sheet.src='canyon-pixel.png?v=0.4.14';
 const onError=fn=>{if(sheet.complete){if(!ready())fn()}else{sheet.addEventListener('error',fn,{once:true});sheet.addEventListener('load',()=>{if(!ready())fn()},{once:true})}};
 const ready=()=>sheet.naturalWidth===2560&&sheet.naturalHeight===2272;
 const {floor,ceil,round,min,max,sin,cos,abs,PI}=Math;
 const clamp=v=>min(1,max(0,v)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const mod=(x,y)=>x-floor(x/y)*y;
 const hash=i=>{i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 let W,H,u,t,z,tick=0,active=false,wasGame=false;
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))}
 function oval(x,y,a,b,col){
  c.fillStyle=col;
  for(let i=-floor(b);i<=floor(b);i++){
   const l=round(a*Math.sqrt(max(0,1-(i/(b+.24))**2)));
   c.fillRect(round(x)-l,round(y)+i,l*2+1,1)
  }
 }
 function line(col,...p){
  c.fillStyle=col;
  for(let j=2;j<p.length;j+=2){
   const x=p[j-2],y=p[j-1],dx=p[j]-x,dy=p[j+1]-y,n=max(1,ceil(abs(dx)),ceil(abs(dy)));
   for(let i=0;i<=n;i++)c.fillRect(round(x+dx*i/n),round(y+dy*i/n),1,1)
  }
 }
 function poly(col,...p){
  let a=Infinity,b=-Infinity;
  for(let i=1;i<p.length;i+=2){a=min(a,p[i]);b=max(b,p[i])}
  c.fillStyle=col;
  for(let y=floor(a);y<=ceil(b);y++){
   const cut=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const v=y+.5;
    if((p[i+1]>v)!==(p[j+1]>v))cut.push(round(p[i]+(v-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])))
   }
   cut.sort((x,y)=>x-y);
   for(let i=1;i<cut.length;i+=2)c.fillRect(cut[i-1],y,cut[i]-cut[i-1],1)
  }
 }
 function cloud(x,y,s,seed){
  for(let i=0;i<24;i++){
   const q=hash(seed+i),k=sin(q*PI),a=(6+hash(seed+i+44)*28)*s,b=k*(3+hash(i+seed*11)*12)*s;
   oval(x+q*164*s,y-b,a,b,'#fff1cf')
  }
  for(let i=0;i<10;i++)box(x+hash(seed+i)*151*s,y+hash(i)*6*s,(13+hash(31+i)*26)*s,s,'#ffe5bb')
 }
 function sky(out,w,h,s,alt){
  if(!ready()||alt>=3000)return;
  const dawn=max(s.dusk||0,s.dawn||0),night=s.night||0;
  const g=out.createLinearGradient(0,0,0,h*.65);
  ['#3388be','#81c9dc','#fbd7ae'].forEach((v,i)=>g.addColorStop(i/2,v));
  out.save();out.globalAlpha=(1-sm(1550,3000,alt))*(1-night)*(1-dawn)*(1-(s.cover||0));
  out.fillStyle=g;out.fillRect(0,0,w,h);out.restore()
 }
 // Coordinates of the rim and its fenced overlook in the fourth texture.
 function overlook(x,y,k){
  c.save();c.translate(round(x),round(y));c.scale(k,k);
  poly('#834735',-9,1,1,-5,74,-5,86,0,78,7,21,6);
  box(0,-6,76,3,'#ffc07b');
  for(let j=0;j<=72;j+=9)box(j,-15,2,11,'#503335');
  box(0,-15,74,2,'#563633');box(0,-10,74,1,'#6e4233');
  for(const [i,col] of [[9,'#268084'],[18,'#e34135'],[47,'#34769b'],[54,'#f1af36'],[64,'#c35c39']]){
   const y=-6,dy=i===54?4:0;
   box(i,y-18+dy,4,5,'#d99461');box(i-1,y-19+dy,6,2,'#422e31');
   box(i-1,y-14+dy,6,8-dy*.5,col);box(i,y-7+dy*.5,2,7,'#413443');box(i+3,y-7+dy*.5,2,7,'#413443');
   if(i===18||i===47){line('#523237',i,y-11,i-3,y-15,i,y-17);box(i-4,y-17,4,2,'#242f37')}
  }
  c.restore()
 }
const profiles=[
 [0,1400,60,1370,78,1460,158,1470,168,1440,211,1390,240,1230,282,1190,311,1330,329,1480,390,1490,400,1410,476,1390,498,1480,582,1500,658,1430,713,1290,809,1240,826,1380,950,1400,975,1470,1220,1470,1260,1310,1400,1360,1430,1480,1690,1490,1780,1170,1880,1360,1920,1460,2100,1470,2160,1300,2240,1080,2350,1290,2390,1450,2560,1400],
 [0,1000,58,1160,82,1190,106,1260,168,1260,183,1030,207,995,241,900,253,740,319,570,350,650,364,820,403,920,423,1100,465,1110,475,1310,530,1300,546,1220,572,1190,580,990,674,830,790,1100,812,1450,948,1450,970,1340,1060,1210,1110,840,1190,610,1250,810,1310,871,1330,1280,1420,1270,1470,1050,1510,1080,1610,920,1740,971,1770,1310,1920,1340,1960,1190,2060,1140,2080,620,2210,790,2270,1280,2380,1280,2490,1190,2560,1000],
 [0,1120,72,1120,94,892,137,830,153,604,192,495,232,370,278,342,292,206,346,133,374,188,406,251,423,484,466,560,482,774,520,780,531,640,566,590,600,667,644,923,692,950,710,1220,790,1200,814,930,846,800,908,728,970,347,1030,220,1090,290,1164,513,1190,830,1230,841,1270,510,1360,461,1470,816,1500,1140,1530,1440,1680,1440,1710,1250,1790,1120,1850,550,1950,445,2000,227,2100,176,2160,420,2220,492,2250,750,2310,724,2360,552,2420,663,2450,960,2520,980,2560,1120],
 [0,645,40,630,60,370,100,287,115,154,220,69,297,34,362,50,433,87,440,95,504,170,525,284,580,315,600,740,648,742,674,562,730,529,755,310,825,220,876,95,988,70,1090,133,1144,318,1160,520,1190,558,1230,1040,1280,1090,1340,1390,1530,1390,1550,970,1600,891,1640,451,1660,360,1700,141,1820,68,1930,55,2010,118,2090,215,2100,449,2172,472,2190,287,2220,221,2275,126,2360,170,2420,397,2450,411,2490,635,2560,645]
];
 // A cross-section at the front of each massif continues into a sampled
 // surface. The camera projects every depth row separately, front to back.
 const relief=[],N=96,L=2560;
 const tex=document.createElement('canvas'),tc=tex.getContext('2d');
 let pixels,words;
 function buildRelief(l){
  const p=profiles[l],edge=new Float32Array(L),rows=new Int16Array(N*L);
  for(let x=0,i=2;x<L;x++){
   while(p[i]<x)i+=2;
   edge[x]=p[i-1]+(p[i+1]-p[i-1])*(x-p[i-2])/(p[i]-p[i-2])
  }
  const top=new Uint32Array(N*L),wall=new Uint32Array(N*L);
  const col=(r,g,b)=>((255<<24)|(b<<16)|(g<<8)|r)>>>0;
  const glow=[.6,.36,.18,.03][l];
  function paint(a,b,d,v){
   return col(round(a*v*(1-glow)+216*glow),round(b*v*(1-glow)+160*glow),round(d*v*(1-glow)+162*glow))
  }
  const cap=[],face=[];
  for(let i=0;i<16;i++){
   cap.push(paint(231,155,88,.52+i*.044));
   face.push(paint(176,77,49,.49+i*.052))
  }
  const shrub=paint(93,87,45,.94);
  const a1=Float32Array.from(edge,(_,x)=>sin(x*PI/128)*.52+sin(x*PI/40)*.18+cos(x*PI/256)*.3);
  for(let d=0;d<N;d++){
   const q=d/N,shift=round(16*sin(q*7)+q*50),f=sm(0,44,d),g=sm(42,94,d),drift=sin(d*.13);
   for(let x=0;x<L;x++){
    const j=d*L+x,id=(x+shift+round(21*f*a1[x])+L)%L;
    const rim=edge[id],n=a1[(x+2*d)%L],r=hash(j+l*457);
    const cut=max(0,1-abs(d-(49+17*a1[x+0]))/16);
    const erosion=45*n+24*drift+18*a1[mod(x-2*d,L)];
    let e=rim+(edge[(id+272)%L]-rim)*g*.87+f*(erosion-190*cut*cut);
    e+=f*max(0,n+.18)*126;
    const shelf=round(e/82)*82;
    e+=f*.35*(shelf-e);
    rows[j]=max(3,min(1510,round(e+(r-.5)*6)));
    const slope=rows[j]-(x?rows[j-1]:rows[j]);
    const diff=d?rows[j]-rows[j-L]:0;
    const v=max(0,min(15,round(10+2*n+3*(r-.5)-.16*slope-.11*diff+1.4*drift)));
    top[j]=r<.049&&abs(diff)<6?shrub:cap[v];
    wall[j]=face[max(0,min(15,round(7+2*n+.65*drift-.06*slope-.04*diff+1.6*r)))];
   }
  }
  return relief[l]={rows,top,wall}
 }
 function terraces(l,center,scale,base,ph){
  if(z<=175)return;
  const fade=sm(175,590,z);
  const {rows,top,wall}=relief[l]||buildRelief(l);
  if(tex.width!==W||tex.height!==H||!pixels){
   tex.width=W;tex.height=H;pixels=tc.createImageData(W,H);words=new Uint32Array(pixels.data.buffer)
  }
  words.fill(0);
  const last=new Int32Array(W);last.fill(H);
  const horizon=H*(.46-.18*sm(400,1760,z));
  const m=scale*ph/1500,extent=[.22,.38,.54,.72][l]*fade;
  const stripe=new Int32Array(H);
  for(let i=0;i<H;i++){
   const elevation=z+(base-i)/m;
   stripe[i]=0x010101*round(7*sin(.07*elevation)+3*cos(.28*elevation)+4*sin(.022*elevation))
  }
  for(let d=0;d<N;d++){
   const f=1/(1+d/N*extent),sx=1/(scale*f),b=horizon+(base+z*m-horizon)*f;
   const start=center-W*.5*sx+L*10;
   for(let x=0;x<W;x++){
    const id=d*L+(floor(start+x*sx)%L);
    const y=max(0,round(b-rows[id]*m*f)),end=last[x];
    if(y<end){
     const j=y*W+x;
     words[j]=top[id];
     if(y+1<end){
      const shade=wall[id];
      for(let yy=y+1;yy<end;yy++)words[yy*W+x]=shade+stripe[yy]
     }
     last[x]=y
    }
   }
  }
  tc.putImageData(pixels,0,0);
  c.globalAlpha=fade;c.drawImage(tex,0,0);c.globalAlpha=1
 }
 function rocks(layer){
  const ph=[224,384,640,1024][layer],sy=[0,224,608,1248][layer];
  const spread=sm(80,1790,z),rise=sm(0,1450,z);
  const scale=u*(1-spread*[.21,.29,.40,.53][layer]);
  const base=H*(.534-.12*sm(600,1700,z)+(.092+.052*layer)*(1-.12*rise)+.00019*max(0,z-1530));
  const bottom=round(base+z*scale*ph/1500),height=round(ph*scale),y=bottom-height;
  if(y>H&&z<=175)return;
  const width=round(scale*2560),speed=[11,32,76,167][layer];
  terraces(layer,320+mod(t*speed,2560),width/2560,base,ph);
  const start=round(W*.5-(320+mod(t*speed,2560))*width/2560);
  for(let x=mod(start,width)-width;x<W;x+=width){
   if(x+width<0)continue;
   c.drawImage(sheet,0,sy,2560,ph,x,y,width,height);
   if(bottom<H)c.drawImage(sheet,0,sy+ph-1,2560,1,x,bottom,width,H-bottom);
   if(layer===3&&z>850){
    const ox=x+width*1414/2560,oy=y+round(height*110/1500);
    if(ox>-80&&ox<W+80){c.globalAlpha=sm(850,920,z);overlook(ox,oy,scale);c.globalAlpha=1}
   }
  }
 }
 // 3D local axes: longitudinal, span, height. Bank about the spine
 // before projecting the turn. Depth-sort feathers with the body.
 function condor(g,x,y,k,phase,angle){
  const yaw=angle,bank=.41+.12*sin(phase*.83),pitch=.065+.042*sin(phase);
  const co=cos(yaw),si=sin(yaw),cb=cos(bank),sb=sin(bank),flap=sin(phase*6.3)*(.6+3*max(0,sin(phase*1.4))**5);
  const faces=[];
  function vertex([a,b,h]){
   const v=b*cb-h*sb,r=b*sb+h*cb+a*pitch,d=a*si+v*co;
   const persp=k*105/(105+d);
   return [x+(a*co-v*si)*persp,y+(.12*d-r)*persp,d]
  }
  function face(col,...pts){
   const p=pts.map(vertex);
   faces.push({col,d:p.reduce((a,v)=>a+v[2],0)/p.length,xy:p.flatMap(v=>[v[0],v[1]])})
  }
  for(const side of [-1,1]){
   const p=(a,b,h)=>[a,b*side,h+flap*(b/27)**2];
   face('#242033',p(-6,0,0),p(5,0,1),p(4,13,3),p(-6,15,2));
   face('#362e41',p(4,13,3),p(1,22,3),p(-7,23,2),p(-6,15,2));
   face('#eee4ca',p(4,6,2),p(4,13,3.2),p(1,20,3.2),p(-2,18,2.6),p(-1,9,1.4));
   for(let i=0;i<6;i++){
    let a=1.8-i*1.6,b=27+2*sin(i*.84);
    face('#1d1a28',p(a,19,2.8),p(a+.5-i*.52,b,3.5),p(a-1-i*.52,b-.4,3.3),p(a-2,20,2))
   }
  }
  face('#2e2533',[-5,-1,0],[-11,-3,1],[-11,3,1],[-5,1,0]);
  function body(a,b,h,r,col){
   const ring=(i)=>[a,b*cos(i*PI/4),h+b*sin(i*PI/4)];
   for(let i=0;i<8;i++){
    face(col,ring(i),ring(i+1),[a+r,0,h]);
    face(col,ring(i+1),ring(i),[a-r,0,h])
   }
  }
  body(0,3.1,0,9,'#262333');body(6,2,1,3,'#423344');body(8,1.65,1.4,2.5,'#d57352');body(10,1,1.2,2,'#f5cc92');
  faces.sort((a,b)=>b.d-a.d);
  for(const f of faces)poly(f.col,...f.xy)
 }
 function raft(x,y,k,phase){
  c.save();c.translate(round(x),round(y));c.scale(k,k);c.rotate(.032*sin(phase*3.5));
  oval(-2,4,38,4,'#215352');
  for(let i=0;i<5;i++){
   const dx=-32-mod(i*13+phase*29,51);
   box(dx,1+sin(i*4+phase)*4,12,1,i%2?'#a8dbcb':'#f6ebd2')
  }
  poly('#523334',-36,-7,-26,-3,23,-3,35,-9,32,0,21,5,-24,5,-34,0);
  poly('#ec5a25',-36,-9,-22,-6,20,-6,36,-10,34,-2,24,2,-26,2,-35,-3);
  line('#ffd070',-35,-8,-20,-5,22,-5,34,-9);
  for(let i=-2;i<=2;i++){
   const a=i*10,dx=sin(phase*3+i*.16)*6;
   box(a,-4,2,6,'#77312a');box(a-2,-13,6,8,'#242e3c');box(a,-13,5,7,i%2?'#fbb52c':'#ef5932');
   box(a,-17,4,4,'#985038');oval(a+1,-17,3,2,i===-2?'#f9b31e':'#fff6cb');
   line('#deb28a',a,-12,a+5,-10,a+6,-13);
   if(i%2===0){line('#392c31',a+5,-14,a+10+dx,6);line('#fbd24c',a+8+dx,3,a+11+dx,7,a+12+dx,7)}
  }
  c.restore()
 }
 function stone(x,y,s,dark=false){
  const x0=round(x),y0=round(y),a=max(2,round(s)),b=round(a*.57);
  poly(dark?'#522f37':'#773c35',x0-a,y0,x0-a*.6,y0-b,x0+a*.47,y0-b*.84,x0+a,y0-1,x0+a*.62,y0+2,x0-a*.4,y0+2);
  poly(dark?'#ad5737':'#df8251',x0-a,y0,x0-a*.6,y0-b,x0+a*.47,y0-b*.84,x0+a*.04,y0-2);
  line(dark?'#e59258':'#ffbe78',x0-a*.6,y0-b,x0+a*.42,y0-b*.85)
 }
 function scrub(x,y,k,i){
  line('#654034',x,y,x-2*k,y-7*k,x+6*k,y-10*k);
  for(let j=0;j<11;j++){
   const a=x+(hash(i*31+j)*2-1)*9*k,b=y-(1+hash(i+91*j)*10)*k,r=(1.7+hash(i+13*j)*3.6)*k;
   oval(a,b,r,.7*r,j<4?'#343d36':'#535c35');
   oval(a-1,b-r*.46,r*.89,r*.43,j<6?'#788338':'#aca547')
  }
 }
 function river(){
  const f=1-sm(0,470,z)*.64,k=u*f;
  const y=round(H*.774+z*u*.91*f);
  if(y>H+52*k)return;
  const camera=t*186;
  if(y<H){
   const g=c.createLinearGradient(0,y,0,y+95*k);
   g.addColorStop(0,'#315451');g.addColorStop(.28,'#357e79');g.addColorStop(.71,'#4d9e9d');g.addColorStop(1,'#327f86');
   c.fillStyle=g;c.fillRect(0,y,W,H-y);
   for(let i=0;i<580;i++){
    const d=hash(i*31+5),a=hash(i+36),b=hash(i+582);
    const x=mod(a*(W+68)-(camera*(1+d*.26)+7*t+3*sin(t*2+i))*k,W+68)-34;
    const py=y+(1+d*94+sin(t*2+i)*.81)*k;
    box(x,py,(2+b*24)*k,(d>.74?2:1)*k,d<.2?(b>.5?'#77584a':'#6c7a60'):a<.34?'#7ab5a1':a<.55?'#377370':a<.89?'#60a9a3':'#c5dac0')
   }
  }
  const span=W/k;
  function each(speed,space,margin,offset,fn){
   const left=t*speed-span*.5-offset;
   for(let i=ceil((left-margin)/space);i<=(left+span+margin)/space;i++)fn((i*space-left)*k,i)
  }
  // The bank and its plants share a world coordinate.
  each(186,572,95,40,(x,i)=>{
   oval(x,y+4*k,74*k,10*k,'#ba7c4b');
   oval(x-3*k,y+3*k,71*k,9*k,'#f1bd73');
   for(let j=0;j<35;j++)box(x+(hash(j+1)*2-1)*48*k,y+hash(21+j)*9*k,3*k,1,j%2?'#ffe0a6':'#cb905c')
  });
  each(186,6,58,0,(x,i)=>{
   const b=y+k*(1+sin(i*.14)*2+sin(i*.047)*5);
   box(x-1,b-6*k,7*k,8*k,'#dfa25f');box(x,b,7*k,2*k,'#ffcb85');
   stone(x,b-4*k,(4+hash(i+1)*13)*k);
   if(hash(i+256)>.63)scrub(x,b-8*k,(.38+hash(i+843)*1.33)*k,i);
   if(hash(i+8787)>.55)stone(x+2*k,b,(1+hash(i+72)*6)*k,true)
  });
  each(209,352,104,105,(x,i)=>{
   const py=y+(27+hash(i+822)*35)*k;
   stone(x,py,15*k,true);
   for(let j=0;j<70;j++){
    const q=mod(t*.81+hash(j+i*19),1),px=x+(-14+q*90+hash(j)*10)*k;
    const a=py+(hash(j+77)-.5)*(12+12*q)*k-k*(1-q)*abs(sin(12*q+j))*6;
    box(px,a,(1+hash(j+91)*10)*k,(1+hash(j+21)*2.2)*k,q>.56?'#89c9bc':j%3?'#f7f1d9':'#bddfce')
   }
  });
  each(192,2050,100,418,(x,i)=>raft(x,y+(36+hash(i+38)*13+sin(t*5)*1.6)*k,k*.91,t));
  each(307,965,152,-262,(x,i)=>{
   for(let j=0;j<31;j++){
    const a=(j-15)*8,b=y+(101-cos(a*.012)*33+hash(j+18)*9)*k;
    box(x+(a-6)*k,b-1,13*k,52*k,'#563338');
    stone(x+a*k,b,(13+hash(j+3)*13)*k,true);
    if(j%4===0)scrub(x+a*k,b-10*k,1.45*k,i+j)
   }
  })
 }
 function scene(out,w,h,alt,clock,s){
  if(!ready()||alt>=3050)return;
  W=w;H=h;z=alt;t=clock;u=H/360;
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);
  c.globalAlpha=.65*(1-(s.cover||0))*(1-(s.night||0));
  cloud(W*.19+cos(t*.03)*11,H*.13,u,872);
  cloud(W*.69+sin(t*.02)*21,H*.25,u*.77,73);
  c.globalAlpha=1;
  for(let i=0;i<4;i++)rocks(i);
  river();
  if(z>140&&z<1250&&s.night<.5&&!(s.wet>.1)){
   c.globalAlpha=sm(140,290,z)*(1-sm(1000,1250,z));
   const a=mod(t+1,16);
   c.globalAlpha*=sm(0,.85,a)*(1-sm(15,16,a));
   for(let i=0;i<2;i++){
    const angle=a*.95+2.2*i;
    const x=W*(1.31-a*.13+.21*sin(angle)+i*.28);
    const y=H*(.27+.11*cos(angle)+i*.075);
    condor(c,x,y,u*(i?.55:.84)*(1+.2*cos(angle)),t+i,angle)
   }
   c.globalAlpha=1
  }
  c.save();c.globalCompositeOperation='source-atop';
  function tint(col,amount){if(amount>.003){c.globalAlpha=amount;box(0,0,W,H,col)}}
  tint('#f0cbba',.27*sm(950,2050,z));tint('#423e58',.39*(s.cover||0));
  tint('#f25e22',.28*max(s.dusk||0,s.dawn||0));tint('#091736',.84*(s.night||0));c.restore();
  out.save();out.globalAlpha=1-sm(2030,3050,z);out.drawImage(canvas,0,0);out.restore()
 }
 function update(on,playing,dt,still){
  if(on&&(!active||playing&&!wasGame))tick=0;
  else if(on&&!still)tick+=min(.05,max(0,dt));
  active=on;wasGame=playing
 }
 const close=z=>1-sm(45,980,z);
 function showFlight(out,clock,w,h,s,alt,auto){
  if(!ready())throw Error(sheet.complete?'canyon-pixel.png fehlt oder ist beschädigt':'Grand Canyon wird geladen …');
  const q=mod(clock,34),rise=auto?sm(5,27,q):0;
  if(auto)alt=(rise-sm(29,34,q))*1950;
  const f=close(alt),pulse=sin(PI*rise);
  sky(out,w,h,s,alt);scene(out,w,h,alt,clock,s);
  Kilimanjaro.plane(out,w*.48,h*(.26+.068*f-.05*pulse),clock,f,.015*sin(clock)+.1*pulse,.032*sin(clock*2),.013*cos(clock),.12+.5*pulse,pulse*(1-.83*f),pulse,1+.66*f)
 }
 return {revision:'0.4.15',onError,ready,sky,scene,close,showFlight,update,get time(){return tick},
  plane:(...args)=>Kilimanjaro.plane(...args),framing:(...args)=>Kilimanjaro.framing(...args)}
})();
