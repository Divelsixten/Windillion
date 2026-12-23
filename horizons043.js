/* Windillion 0.4.57 • shared curved-world raster for the Erg and the Pantanal.
   The camera follows x. d is depth across the flight path. All distances in m. */
window.Horizons043=(()=>{
'use strict';
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,imul}=Math;
const sat=x=>min(1,max(0,x)),sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
const rand=i=>{i=imul(i^i>>>16,0x7feb352d);i=imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
const grid=Float32Array.from({length:65536},(_,i)=>rand(i+411)*2-1);
function n(x,d,l){
 x/=l;d/=l;const i=F(x),j=F(d),a=i+j*373;x-=i;d-=j;
 x=x*x*(3-2*x);d=d*d*(3-2*d);
 return (grid[a&65535]*(1-x)+grid[(a+1)&65535]*x)*(1-d)+(grid[(a+373)&65535]*(1-x)+grid[(a+374)&65535]*x)*d
}
const palettes=[
 'efb56f f8cb80 eaa05e d18b56 b66947 925346 ffe6a9 965131 743d30 c16c37 dc9654 8b7942 586b39 318886 86bd9f f5d996 7f4132 b96337 c59063 9d674a 734337 532e2b',
 '122e31 1c4034 305530 527335 869539 afb841 456453 738a54 35585b 724036 996445 d08559 f5cb84 4a2936 6f4933 b54e2f 9fa441 b8a24b 396889 699d9c e7ce80 315779 1b465d 647876 876d31 65405f a84b69 d6bc55 e2db7a e77792 f8acb5 ffd2ce'
].map(s=>s.split(' ').map(h=>parseInt(h,16)));
const cr=100/3.6,diam=12742000;
function create(marsh){
 const id=marsh?'pantanal':'sahara',pal=palettes[+marsh],buf=document.createElement('canvas');
 let g=buf.getContext('2d');
 let wasPlaying=false;
 let w=0,h=0,img,pix,edge,clock=0,live=false,still=false,z=0,weather={},sky={},t=0,cam;
 const close=a=>WindWorld.camera.close(a),midAt=a=>.25+(marsh?.142:.17)*close(a),cameraEye=a=>a+(marsh?1.8:1.62);
 const cuts=[90,230,530,920,1350,1820,3200,6200,10600,18500,34000,72000,125000];
 let silhouettes=[],crownEdge;
 const month=new Date().getUTCMonth();
 const standardFlood=month>=10||month<=3;
 let flooded=standardFlood;
 function season(choice){
  const next=choice==='wet'||(choice!=='dry'&&standardFlood);
  if(next===flooded)return;
  flooded=next;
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
 for(let d=3;d<750000;d+=max(.11,d*(marsh?(d<100?.022:d<900?.013:d<3000?.007:d<44000?.009:.006):(d<60?.016:d<650?.006:d<2900?.005:d<7000?.007:.012)))){
  rows.push({d,size:1+(d*.00038)**.72,bend:520+d**.72,dx:max(.08,d/446),lo:1,hi:0,peak:0})
 }
 function paint(){
  const night=sky.night||0,cloud=sky.cover||0,dusk=max(sky.dusk||0,sky.dawn||0),dust=marsh?0:sand(sky,weather,z);
  const key=R(night*60)+128*R(cloud*40)+8192*R(dusk*54)+524288*R(dust*36);
  if(key===paintKey)return;
  paintKey=key;
  const air=marsh?[161+36*dusk,200,205-42*dusk]:[190+29*dust,182-34*dust,178-78*dust];
  for(let f=0;f<32;f++)for(let m=0;m<pal.length;m++)for(let k=0;k<16;k++){
   const v=pal[m],a=f/31,l=k-7;
   const channel=(base,i)=>R(min(255,max(0,((base+l*(i===0?6:4))*(1-a)+air[i]*a)*(1-[.87,.79,.61][i]*night)*(1-cloud*.26+dusk*[.19,-.09,-.22][i]))));
   lut[f*512+m*16+k]=0xff000000|channel(v>>16,0)|channel(v>>8&255,1)<<8|channel(v&255,2)<<16
  }
 }
 function sample(row,i){
  const {d,dx,size,bend}=row,x=i*dx,p=i&1023,r=rand(i+R(d*43)*79);
  const a=n(x,d,310*size),b=n(x+83,d,77*size),fine=n(x,d,13*size);
  let y=0,c=0,l=7,prop=0,second=0,weight=0,tufts=0;
  if(!marsh){
   // Dune crests are fixed in metres. Each one has a windward apron,
   // a tapering slip face, and a pair of horns bent by the same wind.
   const gain=sm(450,2600,d);
   const mesa=sm(3100,9600,d)*sm(.17,.62,n(x+840,d,3680)+.26*b);
   if(d>68){
    // Non-uniform bands widen smoothly beyond the near erg.
    const q=Math.log(1+(d-68)/230)/.429;
    const band=F(q),u=q-band,scale=1+band*.32;
    const v=(x/scale-34)/(33+band*4.4)+band*3.74+rand(111+band)*2.3+.69*b+.4*a;
    const crosswind=n(x,d,184+56*band),skew=rand(band+88)-.5;
    const curl=sin(v+.39*sin(v*1.7));
    const hollow=.5+.5*cos(v+.25*sin(2*v));
    const crest=.48+.143*curl+.053*sin(.8*v+band)+.147*crosswind;
    const reach=u<crest?u/crest:(1-u)/(1-crest);
    const ridge=sm(0,1,reach)*.33+.67*reach**1.88;
    const peak=(band===0?8:band===1?31:band===2?65:band===3?93:100+gain*61)*(.22+.77*hollow+.13*a);
    y=max(0,peak)*ridge+sm(130,700,d)*(10+8*a)+mesa*(175+97*a+38*b+12*fine);
    const angle=v-.78+.45*skew+.58*crosswind;
    const lee=cos(angle)*(.69+.25*skew)+.18*sin(v*2+band)+.74-1.1*ridge+.58*(1-reach)+.38*crosswind+.25*b;
    c=mesa>.32?b>.15?17:16:ridge>.954?6:u>crest?2:lee<-.57?5:lee<-.28?4:lee<-.11?3:ridge>.45?1:0;
    l=R(5+5*ridge+1.8*curl+1.3*b+fine);
   }
   if(d<92){
    const near=1-sm(12,89,d);
    const streak=n(x,d,3.5),silk=n(x,d,.94);
    const ripple=sin(6.4*d+.98*x+2.3*streak+3*fine+.44*silk);
    y+=near*(.24*fine+.061*streak+.008*ripple);
    c=0;l=8+R(2*fine+near*(1.6*streak+1.2*silk+(ripple>.69?3:ripple<-.71?-4:0)*sm(-.66,.36,streak)));
   }
   // Oases have a flat water table and a damp, irregular rim.
   if(d>430){
    const scale=d<2400?1:d<8000?3:18,px=(x-(d<2400?708:d<8000?-930:4000))/(185*scale);
    const pd=(d-(d<2400?1300:d<8000?4500:16400))/(97*scale);
    const lake=px*px+pd*pd+.17*fine+.24*b;
    if(lake<2.65){
     y=3+max(0,y-3)*sm(.96,2.65,lake);
     c=lake<.69?13:lake<1?14:lake<1.3?12:lake<1.86?11:15;
     if(lake>=1&&lake<1.9&&r<.16)prop=2;
     if(lake>1.86&&lake<2.54&&r<.017)prop=3;
    }
   }
   if(d>1350){
    const blend=sm(1350,5700,d),big=sm(8400,36000,d);
    const swale=n(x+600,d,3930)+.34*a+.12*b;
    const scarp=n(x+d*.47,d,17300)+.28*swale;
    const erg=sm(-.52,.22,swale);
    const line=(d+.37*x)/1700+swale*1.38;
    const crest=1-abs(2*(line-F(line))-1);
    const ridge=sm(.14,.83,crest)*erg;
    const shelf=sm(.04,.25,scarp)*big;
    const rock=sm(.31,.7,swale);
    const height=75+98*swale+ridge*80+rock*(230+114*b)+shelf*(450+461*scarp);
    if(c<7||c>=16){
     y+=blend*(height-y);
     if(blend>.33){
      c=rock>.66?16:rock>.2?17:shelf>.2?18:erg<.34?1:crest>.78?1:crest>.44?0:2;
      if(abs(scarp+.17)<.041)c=15;
      l=6+R(3*a+2*b+1.6*swale+fine)
     }
    }
   }
  }else{
   // The flight corridor is the first open channel of the floodplain.
   const flood=flooded?1:0;
   const bank=101+24*sin(x*.017)+27*b+5*fine+flood*32;
   const bend=sin(d*.0025)+.5*sin(d*.0063+2);
   const channel=abs(x+430+268*bend+92*a+22*b);
   const deep=sm(5200,26000,d),broad=sm(29000,88000,d);
   // Blend fixed spatial fields. Varying the noise wavelength with range
   // used to stretch the floodplain into vertical streaks during climbs.
   let pools=n(x+262,d-122,261)+.39*n(x-40,d+76,114);
   let basin=n(x,d,1100);
   if(deep>0){
    pools+=(n(x+262,d-122,626)+.39*n(x-40,d+76,274)-pools)*deep;
    basin+=(n(x,d,2640)-basin)*deep
   }
   pools+=.12*b+.056*fine;
   const river=abs(x-1730-730*sin(d*.00153)-370*a-80*b-16*fine-4100*deep*sin(d*.000223));
   let open=min((d-bank)/180, (channel-44-flood*22)/185,
     (river-69-flood*28-230*deep)/300,
     (.495-.168*flood-pools+.11*basin));
   if(d>7500){
    // At regional scale river basins replace subpixel patches of reeds.
    const regional=sm(7500,30000,d),mix=sm(33000,105000,d);
    const bendX=x-11100*sin(d/21370)-4840*sin(d/9440)-940*n(x,d,5900);
    const course=abs(bendX-610*sin(d/1650));
    const side=abs(x+24640-8160*sin(d/16600)-2130*sin(d/4120));
    const lowland=n(x+470,d,8270)+.44*n(x+900,d,3350)+.16*n(x,d,1330);
    const floodplain=lowland*(1-mix)+mix*(n(x,d,31400)+.49*n(x,d,10520)+.12*n(x,d,3560));
    const region=min((course-620-flood*405)/5640,(side-442-flood*125)/4980,.65-flood*.19-floodplain);
    open+=regional*(region-open)
   }
   const soil=sm(0,.48,open);
   const sandbar=.059+.022*b;
   const grove=(open<.38&&open>sandbar+.045&&a+.5*b>-.41)||basin+.66*b+.23*fine>.45;
   y=0;
   if(open<=0){
    c=open>-.042?19:open>-.26?18:21;
    l=7+R(a*1.3+b+fine*.55);
   }else{
    y=.2+soil*(2.6+1.3*b+.6*fine+2*basin+deep*13);
    if(open<sandbar)c=flood?7:20;
    else if(grove){
     c=b+.58*fine<-.18?1:b>.27?3:2;
     y+=sm(940,3100,d)*sm(.07,.19,open)*(6+4*b+2*fine);
     if(d<7100&&r<.82-.61*sm(2400,7000,d))
      prop=rand(i+R(d*92))<(flood?.14:.24)+.1*a?4:r<.026?2:1;
    }else c=flood?b>0?4:7:a+b>.6?17:16;
    l=R(7+2.6*b+1.8*fine+2*a);
   }
   // Reeds follow the actual shore distance on both sides of the bank.
   if(d<1050&&open>-.115&&open<sandbar){
    const patch=.62+.48*n(x,d,12)+.24*n(x,d,3.5);
    tufts=R(255*sat(patch)*sm(-.115,-.05,open));
    second=3;weight=sm(-.11,.025,open)*sat(patch)*.56
   }
   if(open>sandbar&&d<6500&&!grove){
    const field=.47+.37*n(x+26,d,44)+.21*fine+.14*n(x,d,4.6)+.14*sm(.32,.065,open);
    const strength=sat(field)*(1-sm(1800,6500,d));
    tufts=R(255*strength);
    // The small blades resolve into patches of the same colour as distance grows.
    second=flood?(field>.6?3:5):(field>.57?4:27);weight=.54*strength;
    l+=R((2.25*n(x,d,6.4)+1.3*n(x,d,1.3)+2.5*fine)*(1-sm(820,5100,d)));
   }
   if(d>8200&&open>.025){
    const plant=n(x,d,5500)+.47*n(x,d,2240)+.3*n(x,d,8700);
    second=open<.19||plant<-.34?2:plant<.04?3:plant<.4?7:flood?4:17;
    weight=sm(8200,28400,d+2450*plant)*sm(.025,.11,open);
    l=R(l+(7+1.6*plant+2.2*n(x,d,1200)+b*.62-l)*weight);
   }
   // Isolated wooded ridge on one margin, open marshes elsewhere.
   if(d>2700&&d<6600){
    const u=(x+915)/2020,v=(d-4380)/1260;
    const hill=sm(1,.12,sqrt(u*u+v*v)+.057*b+.13*a);
    if(hill>.009){
     y+=hill*(322-106*u+35*a+14*b);
     c=hill>.62?6:8;prop=tufts=weight=0;l=R(7+3*a+3*b+fine)
    }
   }
   if(d>30000){
    const fold=n(x+.21*d,d,22700)+.53*n(x,d,7830)+.13*b;
    const plateau=sm(.11,.71,fold)*broad;
    if(plateau>.02){y+=plateau*(470+255*fold+85*b);c=fold>.65?8:6;weight=0}
   }
  }
  if(marsh){row.tint[p]=second;row.mix[p]=R(weight*32);row.tufts[p]=tufts}
  row.height[p]=y;row.peak=max(row.peak,y);row.mat[p]=c;row.tone[p]=max(0,min(15,l));row.prop[p]=prop
 }
 function load(r,lo,hi){
  if(!r.height){if(marsh){r.tint=new Uint8Array(1024);r.mix=new Uint8Array(1024);r.tufts=new Uint8Array(1024)}r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024);r.prop=new Uint8Array(1024)}
  if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1}
  for(let i=lo;i<r.lo;i++)sample(r,i);
  for(let i=r.hi+1;i<=hi;i++)sample(r,i);
  r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
  if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
 }
 // Indexed sprites use the same light and haze lookup as the terrain.
 // Each clump has a shaded underside, a broken sunlit lip and hanging leaflets.
 const atlas=[];
 function tree(seed,palm){
  const data=new Uint8Array(128*96);
  let i=seed*3791;
  function rnd(){return rand(++i)}
  function dot(x,y,c){x=R(x);y=R(y);if(x>=0&&x<128&&y>=0&&y<96)data[y*128+x]=c}
  function line(x,y,u,v,c,width=1){
   const L=C(max(abs(x-u),abs(y-v),1));
   for(let m=0;m<=L;m++)for(let j=0;j<width;j++)dot(x+(u-x)*m/L+j,y+(v-y)*m/L,c)
  }
  if(palm){
   const bend=rnd()*34-17;
   for(let j=0;j<62;j++){
    const x=62+bend*(j/61)**1.6;
    for(let v=-2;v<2;v++)dot(x+v,j+34,v>0?9:j%5===0?11:10)
   }
   // Individually arched rachises. Split leaflets taper along each rib.
   const blades=[[-51,-6,29],[48,-8,33],[-23,-34,9],[32,-30,16],
    [-43,-24,15],[55,-24,15],[-17,4,30],[23,1,42],[-58,-12,22],[38,-14,30],[8,-35,6]];
   for(const [reach,lift,bow] of blades){
    const span=reach*(.76+.32*rnd()),sun=rnd()>.42?1:0;
    let lastX=63,lastY=35;
    for(let j=0;j<=34;j++){
     const v=j/34,x=63+span*v,y=35+lift*v*(2-v)+bow*v*v;
     const len=(.65+.45*rnd())*sin(v*3.14)**.61*(abs(reach)>30?13:9);
     const col=2+sun+R(2.2*(1-v));
     if(rnd()>.13)line(x,y,x+reach*.15*sin(3*v),y+len,col-1);
     if(j%3)line(x,y,x+reach*.093*sin(3*v),y-len*.34,col);
     line(lastX,lastY,x,y,col+1);
     lastX=x;lastY=y
    }
   }
  }else{
   const wide=seed%3===1,skew=rnd()*.44-.22;
   line(62,96,65,30,9,5);
   const groups=[];
   for(let j=0;j<25;j++){
    const v=(j%6-2.5)*.32+rnd()*.18-.09;
    const y=62-j*1.74+v*v*(wide?8:30)+v*skew*62+6*sin(v*6+seed)+rnd()*5;
    const x=64+v*(wide?52:43),r=10+rnd()*11;
    line(64,90,x,y,9,3);
    groups.push({x,y,r})
   }
   for(const {x,y,r} of groups){
    const shade=4.5-y*.049-(x-64)*.019+rnd()*.58;
    for(let k=0;k<19;k++){
     const dx=(rnd()-.5)*r*1.85,dy=rnd()*r*.56-sqrt(1-(dx/r)**2)*r*.52;
     const L=3+rnd()*r*.45,tint=shade-dx/r*.63-dy/r*1.8+rnd()*.42;
     for(let j=-L|0;j<=L;j++){
      const v=j/L,lip=R(L*sqrt(1-v*v)*.62),Y=y+dy-lip+F(rnd()*2),X=x+dx+j;
      const col=min(7,max(1,R(tint-.53*v)));
      for(let b=0;b<=lip*2+1;b++)dot(X,Y+b,max(1,col-(b>lip?2:b>lip*.5?1:0)));
      if(rnd()<.36)line(X,Y,X+2,Y-1,min(8,col+1));
      if(rnd()<.16)line(X,Y+lip,X-2,Y+lip*2+rnd()*3,max(1,col-1))
     }
    }
   }
  }
  return data
 }
 // A clump has fixed roots in metres. Wind only changes the tips.
 function meadow(row,k,start,step,base,lat,fog){
  const {d,dx,tufts,height}=row;
  const pitch=max(1,R((.25+d*.0018)/dx)),seed=R(37*d);
  const gust=windX(),breeze=.04*gust,phase=t*(1.6+abs(gust)*.024)+d*.21;
  const count=d<155?5:d<340?3:1;
  for(let i=C((start-2)/pitch)*pitch;i<start+w*step+2;i+=pitch){
   const p=i&1023,cover=tufts[p];if(!cover)continue;
   const code=i*379+seed,rd=rand(code);
   if(rd>cover/246*(1-sm(440,1060,d)))continue;
   const root=R((i-start+(rd-.27)*pitch*.7)/step),y=R(base-height[p]*k+lat*(root-w/2)**2);
   const reed=row.mat[p]===18||row.mat[p]===19||row.mat[p]===20;
   const length=k*(.6+rand(code+34)*.8+(reed?.39:0));
   if(y-length>h||y<=0)continue;
   const lean=min(.84,max(-.84,breeze*.53+(.13+abs(breeze)*.18)*sin(phase+i*dx*.58)));
   const tone=F(rand(code+11)*4)+5;
   const soil=lut[fog+row.mat[p]*16+row.tone[p]],contrast=reed?.92:.23+.61*(1-sm(90,505,d));
   const hi=lut[fog+(reed?27:flooded?5:27)*16+tone+3];
   const lo=lut[fog+(flooded?3:4)*16+tone-2];
   const stem=lut[fog+(flooded?4:16)*16+tone];
   for(let a=0;a<count;a++){
    const size=R(length*(.65+.35*rand(code+21+a)));
    const delta=(a-count*.5)*.16;
    for(let j=0;j<size;j++){
     const x=root+R(j*(lean*j/size+delta)),v=y-j;
     if(x<0||x>=w||v<0||v>=edge[x])continue;
     const o=v*w+x;
     if(!pix[o]){
      pix[o]=mixInk(soil,j<size*.33?lo:j>=size*.74&&a%2===0?hi:stem,contrast);
      if(reed)crownEdge[x]=min(crownEdge[x],v)
     }
    }
   }
  }
 }

 function canopy(X,Y,k,seed,fog,d,isPalm,bloom){
  const a=isPalm?21+seed%10:seed%21,u=rand(seed+1);
  const H=R(k*(isPalm?10+u*3:5+u*5.4+sm(40,210,d)*(2+u*5)));
  if(H<2||Y-H>=h||Y<0||X<-H||X>=w+H)return;
  // Visibility is per canopy pixel, including trees rooted outside the frame.
  const sheet=atlas[a]||(atlas[a]=tree(a+1,isPalm));
  const W=R(H*(isPalm?1.17:.88+.66*rand(seed+44)));
  const push=(1-sm(0,13,z))*(1-sm(12,37,d))*sm(.58,.41,X/w)*sm(.05,.4,X/w);
  const sway=sin(t*1.8+seed)*min(1,(weather.wind||0)/48)*.036-push*.127;
  const top=Y-H+R(H*.08*push),tone=min(15,max(0,4+F(rand(seed+55)*5)+R(6*n(seed%7+d,seed%41,54))));
  const colors=bloom?[0,25,25,26,29,30,30,31,31,13,14,10]:seed%4===0?[0,0,0,1,2,3,4,5,27,13,14,10]:[0,0,1,2,3,4,5,27,28,13,14,10];
  for(let y=max(0,top);y<min(h,Y);y++){
   const v=(y-top)/(Y-top),left=R(X-W/2+H*sway*(1-v)**2),off=F(v*96)*128;
   const right=min(w,left+W),scale=128/W;
   for(let xx=max(0,left),p=y*w+xx;xx<right;xx++,p++){
    if(pix[p]||y>=edge[xx])continue;
    const c=sheet[off+F((xx-left)*scale)];if(!c)continue;
    const shade=H<10&&!bloom?(c<3?1:c<5?2:3):colors[c];
    crownEdge[xx]=min(y,crownEdge[xx]);pix[p]=lut[fog+shade*16+tone]
   }
  }
 }
 // Layered sunlit leaves. Only the centre of the flight corridor bends.
 function crown(X,Y,k,seed,fog,kind,d){
  const palm=kind===2,house=kind===3,scale=min(1,d/120);
  const H=min(h,R(k*(palm?13:house?7:3.6+rand(seed)*1.4+6*scale)));
  if(H<1||Y-H>h||Y<0||X<0||X>=w||Y-H>=edge[X])return;
  const sway=sin(t*2+seed)*min(1,(weather.wind||0)/46);
  const push=(1-sm(0,13,z))*(1-sm(10,34,d))*sm(.58,.46,X/w)*sm(.03,.45,X/w);
  const top=Y-H+R(push*H*.24),shift=R((sway*.045-push*.17)*H);
  function pixel(x,y,m,l){
   if(x<0||x>=w||y<0||y>=edge[x])return;
   const p=y*w+x;if(!pix[p])pix[p]=lut[fog+m*16+l]
  }
  if(palm){
   for(let j=0;j<H;j++)pixel(X+R(.11*j*j/H),Y-j,marsh?13:7,8);
   for(let j=-H*.5|0;j<=H*.5;j++){
    const y=top+R(j*j/H*.8);
    pixel(X+j+R(H*.11),y,marsh?3:12,9);pixel(X+j+R(H*.11),y+1,marsh?1:11,5)
   }
  }else if(house){
   for(let j=0;j<H;j++)for(let i=-H;i<H;i++)if(j<H*.65||abs(i)<H*2.5-j*2)
    pixel(X+i,Y-j-1,j>H*.64?(marsh?15:17):marsh?20:15,i<0?9:5)
  }
 }
 function scene(out,W,H,alt,time,s,we={}){
  z=alt;t=time;sky=s;weather=we;
  const W0=min(840,max(1,R(320*W/H)));
  if(W0!==w){
   w=buf.width=W0;h=buf.height=320;img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
   edge=new Int32Array(w);crownEdge=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
  }
  paint();pix.fill(0);edge.fill(h);crownEdge.fill(h);
  function capture(index){
   const dst=silhouettes[index];
   for(let i=0;i<w;i++)dst[i]=min(edge[i],crownEdge[i])
  }
  const eye=cameraEye(z),mid=h*midAt(z),f=WindWorld.lens(w,h),X=t*cr;
  cam={eye,mid,f,X};const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye+3300);
  let cut=0,nextTree=15,bottom=h,bandIndex=0;
  // The entire near corridor lies inside the channel, even in the dry season.
  if(marsh){
   const shore=min(h,R(mid+eye*f/43));
   if(shore<h){pix.fill(lut[21*16+7],shore*w);edge.fill(shore);bottom=shore}
  }
  for(const row of rows){
   const d=row.d;if(d>limit)break;
   const layer=d>=nextTree;
   if(layer)nextTree=d+5+min(13,d*.009);
   if(marsh&&d<43)continue;

   while(cut<cuts.length&&d>=cuts[cut])capture(cut++);
   if((bandIndex++&15)===0){
    bottom=0;
    for(let j=0;j<w;j++)bottom=max(bottom,edge[j]);
   }
   const k=f/d,base=mid+eye*k+f*d/diam,dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;
   const cap=marsh?(d<60?21:d<2700?42:d<6600?520:d<30000?72:1450):(d<500?102:d<2800?245:d<21000?720:3200);
   if(base-k*cap>bottom+2)continue;

   // Include at least half a crown and its sway. Stay inside the 1024-sample ring.
   const pad=marsh&&layer&&d<7100?min(155,C((d<136?12:16)/dx)+1):2;
   load(row,F(start)-pad,C(start+w*step)+pad);
   if(base-k*(row.peak+16)>bottom+1)continue;
   const fog=R(31*sat(air(d)+(marsh?.091*sm(69,470,d)+.21*sm(1500,5200,d):.25*sm(125,680,d)+.22*sm(680,5600,d))*(1-sm(600,7200,z))))<<9,lat=d/(diam*f);
   const ht=row.height;
   if(marsh&&d<7100&&layer||!marsh&&d>430&&d<21000){

    const stride=marsh?max(1,R((7.5+min(12,.009*d))/dx)):1;
    for(let i=C((start-pad)/stride)*stride;i<start+w*step+pad;i+=stride){
     const p=i&1023,prop=row.prop[p];if(!prop)continue;
     const x=R((i-start)/step),y=R(base-ht[p]*k+lat*(x-w/2)**2);
     const seed=(i*193+R(d*437))&65535;
     if(marsh){
      canopy(x,y,k,seed,fog,d,prop===2,prop===4)
     }else crown(x,y,k,seed,fog,prop,d)
    }
   }
   if(marsh&&d<1060&&d>42)meadow(row,k,start,step,base,lat,fog);
   for(let x=0;x<w;x++){
    const end=edge[x];if(!end)continue;
    const q=start+x*step,i=F(q),a=q-i,p=R(q)&1023;
    const e=ht[i&1023]+(ht[(i+1)&1023]-ht[i&1023])*a;
    const top=max(0,R(base+lat*(x-w*.5)**2-e*k));if(top>=end)continue;
    const slope=(ht[(p+1)&1023]-ht[(p-1)&1023])/(2*dx),m=row.mat[p];
    const level=min(15,max(0,row.tone[p]+R((d>3300?7:marsh?5:3)*slope/(.41+abs(slope)))));
    let ink=lut[fog+m*16+level];
    if(marsh&&row.mix[p])ink=mixInk(ink,lut[fog+row.tint[p]*16+level],row.mix[p]/32);
    if(!marsh&&d>48&&m<7&&d<23000){
     const mat=m===6&&d>300?1:m;
     ink=lut[fog+mat*16+min(15,max(0,level))];
    }
    for(let y=top,o=y*w+x;y<end;y++,o+=w){
     if(!pix[o])pix[o]=ink
    }
    edge[x]=top;
   }
  }
  while(cut<cuts.length)capture(cut++);
  if(marsh&&z<96)water();
  g.putImageData(img,0,0);
  if(marsh)wetShore();else desert();
  out.save();out.imageSmoothingEnabled=false;
  const glow=(1-(s.night||0))*(1-(s.cover||0))*(1-sm(700,5800,z));
  if(glow>.01){
   const horizon=H*midAt(z);
   const fade=out.createLinearGradient(0,0,0,horizon);
   fade.addColorStop(0,'rgba(255,249,223,0)');
   fade.addColorStop(.52,marsh?'rgba(141,229,228,.28)':'rgba(255,222,182,.27)');
   fade.addColorStop(1,marsh?'rgba(255,248,194,.82)':'rgba(255,225,174,.94)');
   out.globalAlpha=glow;out.fillStyle=fade;out.fillRect(0,0,W,H);out.globalAlpha=1
  }
  out.drawImage(buf,0,0,W,H);out.restore();
  WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 }
 // All close detail is painted at the native pixel resolution. Round at raster time.
 function box(x,y,a,b,color){
  g.fillStyle=color;g.fillRect(R(x),R(y),max(1,R(a)),max(1,R(b)))
 }
 function oval(x,y,rx,ry,color){
  g.fillStyle=color;ry=max(1,R(ry));
  for(let v=-ry;v<=ry;v++){
   const span=R(rx*sqrt(1-v*v/(ry*ry)));
   g.fillRect(R(x)-span,R(y)+v,2*span+1,1)
  }
 }
 function stroke(x,y,u,v,width,color){
  const len=max(1,C(max(abs(u-x),abs(v-y)))),size=max(1,R(width));
  g.fillStyle=color;
  for(let i=0;i<=len;i++)g.fillRect(R(x+(u-x)*i/len)-F(size/2),R(y+(v-y)*i/len)-F(size/2),size,size)
 }
 function shape(x,y,s,points,color,flip=1,tilt=0){
  const verts=[];let lo=h,hi=0;
  for(let i=0;i<points.length;i+=2){
   const yy=R(y+points[i+1]*s+points[i]*s*tilt);
   verts.push([R(x+flip*points[i]*s),yy]);lo=min(lo,yy);hi=max(hi,yy)
  }
  g.fillStyle=color;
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
 const dayInk=()=>1-.81*(sky.night||0)-.13*(sky.cover||0);
 function mixInk(a,b,f){
  f=max(0,min(32,R(f*32)));
  return (0xff000000|((((a&0xff00ff)*(32-f)+(b&0xff00ff)*f)>>5)&0xff00ff)|
     ((((a&0xff00)*(32-f)+(b&0xff00)*f)>>5)&0xff00))
 }
 const windX=()=>-sin((weather.direction??270)*Math.PI/180)*((weather.wind||0)+max(0,(weather.gust||0)-(weather.wind||0))*(.5+.5*sin(t*1.9)));
 // Paint the densely packed leaves into one native-size sprite layer. This
 // avoids issuing individual canvas operations for every vein and rim pixel.
 let leafCanvas,leafSurface,leafData,leafPixels;
 const inks=new Map();
 function beginLeaves(){
  if(!leafCanvas||leafCanvas.width!==w){
   leafCanvas=document.createElement('canvas');leafCanvas.width=w;leafCanvas.height=h;
   leafSurface=leafCanvas.getContext('2d');
   leafData=leafSurface.createImageData(w,h);leafPixels=new Uint32Array(leafData.data.buffer)
  }else leafPixels.fill(0)
 }
 function ink32(color){
  let value=inks.get(color);
  if(value===undefined){
   const rgb=parseInt(color.slice(1),16);
   value=(0xff000000|(rgb&255)<<16|(rgb&65280)|rgb>>>16)>>>0;inks.set(color,value)
  }
  return value
 }
 function plot(x,y,width,height,ink){
  const lo=max(0,x),end=min(w,x+width);
  if(lo>=end||y>=h||y+height<=0)return;
  for(let j=max(0,y);j<min(h,y+height);j++){
   if(end-lo>8)leafPixels.fill(ink,j*w+lo,j*w+end);
   else for(let p=j*w+lo;p<j*w+end;p++)leafPixels[p]=ink
  }
 }
 function leafBox(x,y,a,b,color){
  plot(R(x),R(y),max(1,R(a)),max(1,R(b)),ink32(color))
 }
 function leafOval(x,y,rx,ry,color){
  const ink=ink32(color);ry=max(1,R(ry));
  for(let v=-ry;v<=ry;v++){
   const span=R(rx*sqrt(1-v*v/(ry*ry)));
   plot(R(x)-span,R(y)+v,2*span+1,1,ink)
  }
 }
 function vein(x,y,u,v,width,color){
  const ink=ink32(color),count=max(1,C(max(abs(u-x),abs(v-y))));
  for(let i=0;i<=count;i++)plot(R(x+(u-x)*i/count),R(y+(v-y)*i/count),1,1,ink)
 }

 function water(){
  const {mid,f,eye}=cam,wind=min(1,(weather.wind||0)/64),dark=lut[7],light=lut[19*16+14];
  const shore=mid+f*eye/(flooded?91:60),weight=1-sm(9,86,z);
  if(shore>=h)return;
  for(let y=C(shore);y<h;y++){
   const v=(y-shore)/(h-shore),tide=wind*.56+.24;
   const base=mixInk(lut[18*16+10],dark,.14+.75*v);
   const y0=y*w,softness=sm(0,min(69,4+z*3),y-shore);
   for(let x=0;x<w;x+=3){
    const wave=n(x-35*t,y*7+12*t,23),spark=n(x+9*t,y*3,8);
    const yy=R(2*shore-y+wave*(3+wind*11)*(1+v));
    const refl=yy>0?pix[yy*w+min(w-1,max(0,x+R((wave*9+spark*5)*tide)))]:0;
    const blend=mixInk(base,refl||light,(refl?.67:.28)*(1-v*.84));
    const ink=mixInk(blend,wave>.01?light:dark,abs(wave)*.11+max(0,spark-.62)*.48);
    for(let i=x;i<min(w,x+3);i++)pix[y0+i]=mixInk(pix[y0+i],ink,weight*softness)
   }
  }
 }
 function wetShore(){
  if(z>51)return;
  const {mid}=cam;
  g.save();
  if(sky.kind==='fog'||sky.dawn>.25){
   for(let j=0;j<14;j++){
    g.globalAlpha=.05*(1-sm(5,34,z));oval((rand(j+421)*w+t*3)%w,mid+7+rand(j+113)*15,w*.25,4,'#fff9db')
   }
  }
  g.restore()
 }
 function ring(x,y,r,b,col){
  for(let j=0;j<26;j++){
   const a=j*.242;box(x+r*cos(a),y+b*sin(a),max(1,r*.18),1,col)
  }
 }
 function lily(x,y,r,b,seed,lean){
  const high=max(1,R(r*.086)),sun=rand(seed+94),pad=sun>.45?'#698136':'#416132';
  const vx=R(r*.28*cos(seed)),vy=R(b*.15);
  function curve(u){return sqrt(max(0,1-u*u))}
  leafOval(x+1,y+high+2,r+1,b,'#102f2c');
  leafOval(x,y,r,b,'#7c381f');
  leafOval(x,y-high,r,b,'#d7ac37');
  leafOval(x,y-high+1,r*.94,b*.88,pad);
  if(r>7){
   if(r>19){
    for(let j=0;j<21;j++){
     const u=rand(seed+j*29)*1.74-.87;
     const v=(rand(seed+j*31)-.5)*curve(u)*1.49;
     leafBox(x+u*r,y-high+v*b,r*(.04+rand(j)*.07),1,j%3?(sun>.45?'#788731':'#476d37'):'#35562d')
    }
   }
   for(let j=0;j<14;j++){
    const a=j*.449+seed;
    vein(x+vx,y-high+vy,x+cos(a)*r*.88,y-high+1+sin(a)*b*.77,1,sun>.45?'#819036':'#567536')
   }
   for(let i=-R(r);i<=R(r);i++){
    const lip=b*curve(i/r)+i*lean;
    const q=rand(seed+i);
    const bottom=y+lip-high;
    leafBox(x+i,bottom,1,high+1,q<.21?'#7d381b':i<0?'#d07024':'#a7431f');
    leafBox(x+i,bottom-1,1,1,i<r*.4?'#f5c849':'#e79531');
    leafBox(x+i,y-lip-high,1,1+R(high*.34),i<0?'#ffe064':'#c3b635')
   }
   leafOval(x+vx,y-high+vy,max(1,r*.055),1,'#d2b441')
  }
  if(r>5&&rand(seed+163)<.19)flowers.push([x,y,r,b,high])
 }
 let flowers=[];
 function blossom(x,y,r,b,high){
   const s=max(.49,min(1.86,r/35)),xx=x-r*.18,yy=y-high-b*.64;
   for(const sign of [-1,1]){
    shape(xx,yy,s,[0,0,7,-4,10,-4,8,0,4,2,0,2],'#f3b692',sign);
    shape(xx,yy,s,[0,0,3,-6,7,-8,6,-3,3,1],'#fff6e4',sign)
   }
   for(const sign of [-1,1]){
    shape(xx,yy,s,[0,0,1,-9,4,-11,4,-3,3,1],'#ffebbf',sign);
    shape(xx,yy,s,[0,0,7,-4,10,-2,7,1,2,2],'#fff8ea',sign)
   }
   oval(xx,yy-4*s,2*s,5*s,'#fffef3');oval(xx,yy,3*s,1.7*s,'#ffc14c')
 }
 function pads(){
  if(z>16)return;
  const {mid,f,eye,X}=cam;
  g.save();
  beginLeaves();flowers.length=0;
  g.globalAlpha=dayInk()*(1-sm(9,16,z));
  for(let row=29;row>=0;row--){
   const d=4.6+row*1.45,k=f/d,range=w*.52/k+2;
   for(let i=F((X-range)/1.84);i<=(X+range)/1.84;i++){
    const seed=i*733+row*1469,u=i*1.84+rand(seed+91)*.51;
    const near=abs(d-16);
    const density=n(u,d,6)+.32*n(u,d,2);
    if(rand(seed+14)>(.61+.83*density)*(near<5?.15:1))continue;
    const dd=d+rand(seed+413)*1.23,scale=f/dd;
    const behind=X-u,dist=sqrt((dd-17)**2+behind**2);
    const wash=(1-sm(1,9,z))*(1-sm(3,14,abs(dd-17)))*sm(-2,1,behind)*(1-sm(1,15,behind));
    const rock=sin(t*3+seed)*.012+wash*.08*sin(behind*1.18);
    const x=w/2+(u-X)*scale,y=mid+(eye+.016*sin(t*1.7+seed)+wash*.047*sin(dist*2))*scale;
    const r=(.31+rand(seed+342)*.516)*scale,b=max(1,r*min(.68,eye/dd+.057));
    if(y-b>h+10||x+r<0||x-r>w)continue;

    if(wash>.1)ring(x,y,r*(1.1+wash*.22),b*1.35,'#7cb0a3');
    lily(x,y,r,b,seed,rock)
   }
  }
  leafSurface.putImageData(leafData,0,0);g.drawImage(leafCanvas,0,0);
  for(const item of flowers)blossom(...item);
  g.restore()
 }

 // Macaws launch from specific points on driftwood. Pose and position are
 // functions of approach distance, so paused frames and replays agree.
 function ara(x,y,s,age,index,mirror){
  const flight=sm(0,.19,age),nod=flight*.08+sin(t*3+index)*.028;
  const flap=sin(age*21+index*.37);
  const patch=(v,col)=>shape(x,y,s,v,col,1,nod);
  const q=(u,v,w,h,col)=>oval(x+s*u,y+s*v,s*w,s*h,col);
  const tail=19-flight*11,reach=10+flight*14;
  patch([-3,-1,-reach-1,tail-3,-reach,tail+2,-reach+6,tail-3,1,1],'#081439');
  patch([-4,0,-reach,tail,-reach+4,tail-3,0,1],'#2653c6');
  function wing(far){
   const b=(far?1:-1)*flight,tip=-7+flight*(far?15:-12);
   const elbow=-6-10*flight*(.62+flap*.58),tipY=elbow-flight*(flap*15-1);
   const wrist=-3+b*7;
   patch([-5,-1,wrist,elbow+3,tip-3,tipY+2,tip+3,tipY,4,-2,0,3],far?'#10225c':'#173ea2');
   for(let i=0;i<6;i++){
    const root=1-i*1.62;
    const dx=tip+4-i*1.79,dy=tipY+(i*i*.24)*flight;
    patch([root,0,wrist+3-i,elbow,dx,dy,dx-1.5,dy+2,root-2,2],
      far?'#112e81':i>3?'#10245c':i%2?'#2154bc':'#193993')
   }
   if(!far)patch([-5,-1,-2,-4,wrist+1,elbow,wrist+4,elbow+1,2,-2,2,0],'#4288eb')
  }
  if(flight>0)wing(true);
  q(-1,0,6,4.4,'#081844');q(0,-1,5.2,4,'#173994');
  const hx=4+flight*3,hy=-6+flight*3;
  q(hx,hy,4.7,4.6,'#1b49bc');q(hx-.4,hy-2,3.9,2.3,'#326cda');
  if(flight>.05)wing(false);
  else{
   patch([2,-4,-3,-4,-7,1,-9,8,-4,6,2,0],'#102765');
   patch([2,-4,-3,-3,-6,1,-7,4,-4,3,1,0],'#2362cd');
   stroke(x-s*5,y+s*2,x-s*2,y-s*2,s,'#447fe6');
   for(const u of [-3,1])stroke(x+s*u,y+3*s,x+(u+1)*s,y+5*s,1.6*s,'#3e3543')
  }
  q(hx+1,hy,1.6,1.5,'#ffcd32');q(hx+1,hy,.63,.65,'#121523');
  q(hx+3,hy+3,2.2,1.3,'#ffbf29');
  patch([hx+3,hy-2,hx+6,hy-1,hx+8,hy+2,hx+7,hy+5,hx+6,hy+3,hx+3,hy+2],'#111627');
  if(!mirror)box(x+(hx+4)*s,y+(hy-1)*s,2*s,1,'#536379')
 }
 // Toco toucans travel in loose parties. The tail tilts during the glide
 // and the outer primaries lag the elbow on each downstroke.
 function toucan(x,y,s,phase,glide,bank){
  const strokePhase=sin(phase),lift=strokePhase*(1-glide)+.23*glide;
  const angle=bank*.095-.05*lift;
  const p=(v,c)=>shape(x,y,s,v,c,1,angle);
  const dot=(a,b,r,hue,col)=>oval(x+s*a,y+s*(b+angle*a),s*r,s*hue,col);
  function wing(far){
   const up=far?lift*.62+.28:lift;
   const shoulder=far?0:-1,elbow=-3-up*11;
   const tip=elbow+(-12*up+cos(phase)*3.2*(1-glide)+glide*3);
   const end=far?3+up*2:-16+up*5;
   p([shoulder,1,-7,0,-9,elbow,end,tip,end+4,tip+2,5,elbow+1,4,-1],far?'#222c43':'#101730');
   for(let j=0;j<6;j++){
    const dx=end+4-j*2.36,dy=tip+(j-2)*(j-2)*up*.43;
    p([2-j*1.67,-1,3-j*1.7,elbow,dx,dy,dx-2,dy+2,-1-j*1.7,1],
     far?'#26354a':j%2?'#121b31':'#1c2b40')
   }
   if(!far){
    p([-7,0,-8,elbow+1,-4,elbow-1,2,elbow+1,4,0],'#253951');
    p([-6,0,-6,elbow*.6,-3,elbow*.8,2,-1],'#314967')
   }
  }
  p([-5,0,-17,3+bank,-22,6+bank,-20,7+bank,-9,6,-3,2],'#0b142a');
  p([-6,0,-19,4+bank,-21,4+bank,-10,0],'#243b50');
  p([-6,1,-13,4,-8,5,-3,3],'#ed3f26');
  p([-8,-1,-13,1,-10,2,-6,1],'#f1e5cb');
  wing(true);
  dot(-1,0,8,5,'#0b1424');
  dot(4,-4,5.8,5.8,'#0d1729');
  p([1,-5,6,-7,9,-6,9,-1,6,4,3,5,-1,3],'#d2dce2');
  p([2,-5,6,-6,9,-5,7,0,5,2,1,2],'#fff8dc');
  p([0,2,5,4,4,5,1,5],'#d74126');
  wing(false);
  p([7,-8,12,-9,21,-9,25,-7,27,-4,26,0,24,1,23,-1,11,-1,7,-3],'#381f28');
  p([8,-8,20,-9,24,-7,25,-4,22,-2,10,-2,8,-3],'#ff8c16');
  p([8,-8,19,-9,22,-7,14,-6,8,-4],'#ffc731');
  p([9,-8,18,-9,20,-8,10,-7],'#fff29d');
  p([9,-3,22,-4,19,-2,11,-1],'#d94b1c');
  p([23,-7,26,-6,27,-3,26,0,24,1,24,-2,22,-3],'#161728');
  dot(4.7,-5.3,2.65,2.65,'#feb321');dot(4.7,-5.3,1.8,1.8,'#4798be');
  dot(5,-5,1,1,'#0b1023');
  if(s>1.1)box(x+5*s,y-6*s,1,1,'#faffff')
 }
 function toucans(frontPass){
  if(z>=12)return;
  const {mid,eye,f}=cam,period=518/cr,cycle=R((t-10.8)/period);
  const age=t-10.8-cycle*period;
  if(abs(age)>4.5)return;
  const ink=dayInk()*(1-sm(4,12,z));
  g.save();
  for(let j=0;j<7;j++){
   const seed=cycle*497+j*13;
   const a=age+(j-3)*.146+.08*(rand(seed)-.5);
   const d=[38,31,26,22,14,10,7][j]+.53*sin(a*1.8+j);
   const k=f/d,s=k*(.013+.002*rand(seed+7));
   const x=w/2-a*(10.9+rand(seed+2)*2.7)*k;
   if(x+34*s<0||x-34*s>w)continue;
   const q=age+rand(seed+5)*5,phase=q*19,bank=sin(q*4);
   const glide=sm(.16,.72,cos(q*2.57));
   const high=[4.3,5.64,3.14,4.18,2.67,3.11,2.31][j]+bank*.21+.053*sin(phase)*(1-glide);
   const y=mid+(eye-high)*k;
   if(y-30*s>h||y+30*s<0)continue;
   if(!frontPass&&mid+(eye+high)*k<h+29*s){
    g.save();g.globalAlpha=ink*.23;
    g.translate(R(1.6*sin(t*9+j)),R(2*(mid+eye*k)));g.scale(1,-1);
    toucan(x,y,s,phase,glide,bank);g.restore()
   }
   if((d<17)===frontPass){
    g.globalAlpha=ink;toucan(x,y,s,phase,glide,bank)
   }
  }
  g.restore()
 }

 function macaws(frontPass){
  if(z>=12)return;
  const {X,eye,mid,f}=cam;
  const branch=120+R((X-120)/518)*518,offset=branch-X;
  if(offset>46||offset< -112)return;
  g.save();
  const strength=dayInk()*(1-sm(4,12,z));
  const k=f/24,bx=w/2+offset*k,by=mid+eye*k;
  if(!frontPass&&abs(offset)<26){
   g.globalAlpha=.38*strength;
   shape(bx,by,k,[-2.4,0,-.8,.38,1.8,.1,3,.4,2.9,.12,-2,.01],'#0e2430');
   ring(bx,by+1,2.35*k,.15*k,'#adc6a0');
   g.globalAlpha=strength;
   shape(bx,by,k,[-2.5,0,-2,-.28,-.46,-.42,.12,-1.27,.98,-1.39,2.7,-2,2.04,-1.6,.62,-1.15,-.06,-.3,1,-.28,1.87,.04],'#332630');
   shape(bx,by,k,[-2.45,-.08,-2,-.29,-.41,-.48,.06,-1.31,.9,-1.46,2.82,-2,1.67,-1.48,.31,-1.18,-.2,-.28],'#9b6c40');
   for(const [a,b,u,v] of [[.4,1.28,-1.65,1.7],[1.57,1.58,1.25,2.15],[-1,1.54,-1.9,2.22],[-1.38,.37,-2.03,1.17]]){
    stroke(bx+a*k,by-b*k,bx+u*k,by-v*k,3,'#56392a');
    stroke(bx+a*k,by-b*k-2,bx+u*k,by-v*k-2,1,'#d2ac70')
   }
  }
  for(let j=0;j<4;j++){
   const age=(15-offset)/cr-j*.132;
   const travel=max(0,age),speed=[13.3,17.6,18.1,16.6][j];
   const d=24+(j===1?-13.1:4.2*j)*sm(0,1.14,travel);
   if(frontPass&&d>=17)continue;
   const scale=f/d,u=[-1.46,-.47,.53,1.77][j],height=[1.75,1.5,1.39,1.66][j];
   const x=w/2+(offset+u+speed*(travel-.18*(1-Math.exp(-travel/.18))))*scale;
   const lift=travel*(j===1?.96:3.27+j*.98)+.24*sin(travel*9)+.08*sin(travel*21);
   const y=mid+(eye-height-.19-lift)*scale,axis=mid+eye*scale;
   if(x< -120||x>w+120||y< -150||y>h+100)continue;
   if(!frontPass&&axis<h){
    g.save();g.globalAlpha=.23*strength;g.translate(0,R(2*axis));g.scale(1,-1);
    ara(x,y,scale/24,age,j,true);g.restore()
   }
   if((d<17)===frontPass){g.globalAlpha=strength;ara(x,y,scale/24,age,j,false)}
  }
  g.restore()
 }
 // Occasional quiet encounters along the far shallows.
 function animals(){
  if(z>24)return;
  const {X,mid,f,eye}=cam;
  g.save();
  for(const [type,start,period,d] of [[0,34,204,33],[1,184,298,31],[2,260,362,38],[3,522,1611,49]]){
   const anchor=start+R((X-start)/period)*period;
   if(abs(anchor-X)>60)continue;
   const k=f/d,base=mid+eye*k;
   if(base>h+52)continue;
   g.globalAlpha=dayInk()*(1-sm(10,24,z));
   if(type!==1){
    const x=w/2+(anchor-X)*k;
    oval(x,base,6.6*k,.38*k,'#1e402f');oval(x,base-2,6.3*k,.29*k,'#838630');
    for(let j=-50;j<50;j++){
     const u=x+j*.123*k;
     stroke(u,base-4,u+2,base-5-rand(j+77)*k*.7,1+j%2,'#576524')
    }
   }
   for(let i=0;i<[3,1,4,1][type];i++){
    const x=w/2+(anchor-X+(i-1)*1.82+(type===1?sin(t*.18)*4:0))*k,y=base-(type===1?0:3);
    if(x< -50||x>w+50)continue;
    const s=k/18*(i===2?.77:1),p=(points,c)=>shape(x,y,s,points,c);
    const dot=(u,v,a,b,c)=>oval(x+s*u,y+s*v,a*s,b*s,c);
    const beam=(u,v,a,b,q,c)=>stroke(x+s*u,y+s*v,x+s*a,y+s*b,q*s,c);
    if(type===0){
     dot(0,-6,9,5,'#673a2a');dot(-1,-7,8,4,'#ac6c38');
     dot(7,-9,5,4,'#bf8045');dot(10,-8,3,2,'#54382a');
     dot(8,-10,1,1,'#211421');dot(5,-13,1,1,'#553426');
     for(const j of [-6,4])beam(j,-5,j+1,0,3,'#4f302a')
    }else if(type===1){
     ring(x,y,24*s,2,'#71a19e');
     p([-22,0,-11,-3,-4,-2,5,-4,11,-3,18,-2,19,0],'#203f32');
     for(let a=-14;a<4;a+=4)dot(a,-3,2,1,'#778151');
     dot(7,-4,1,1,'#face56')
    }else if(type===2){
     const v=sin(t*2.1+i)*2;
     for(const a of [-2,1])beam(a,-7,a-1,1,1,'#292530');
     dot(0,-10,6,4,'#e5e6ce');beam(3,-11,4+v,-21,3,i?'#faf8e8':'#25222c');
     dot(4+v,-21,2,2,i?'#faf7ee':'#252025');
     beam(5+v,-21,12+v,-20,1,i?'#ecaf41':'#27262a');
     if(!i)dot(4,-15,2,2,'#ba3a27')
    }else{
     dot(0,-9,12,5,'#d59839');dot(11,-12,4,4,'#dda648');
     for(let j=-9;j<=9;j+=3)dot(j,-8-rand(j)*5,1,1,'#382920');
     for(const a of [-9,-6,6,9])beam(a,-8,a+1,0,2,'#844a25');
     beam(-9,-10,-19,-3,2,'#b47832')
    }
   }
  }
  g.restore()
 }

 // The lead rope, saddle, rider and halter follow the same stride.
 function traveler(x,y,s,phase,walk,blue){
  const bounce=sin(phase*2),wind=windX()*.084+sin(t*4+phase)*1.5;
  const cloth=blue?'#253769':'#8c3430',lit=blue?'#416296':'#c05b36';
  const yy=y-(walk?0:1)*s;
  const p=(v,c)=>shape(x,yy,s,v,c);
  const line=(a,b,u,v,r,c)=>stroke(x+a*s,yy+b*s,x+u*s,yy+v*s,r*s,c);
  if(walk){
   for(const side of [-1,1]){
    const toe=side*sin(phase)*5,foot=17-3*max(0,side*cos(phase));
    line(0,5,toe,foot,3,'#4d3034');line(toe,foot,toe+3,foot,2,'#321f25')
   }
  }
  p([-4,-9,1,-11,5,-8,3,-1,7,walk?11:5,0,walk?13:6,-7,walk?11:3,-4,-1],cloth);
  p([-4,-8,-1,-8,-2,1,-4,8,-6,9],lit);
  p([0,-9,3,-8,2,-3,4,6,1,4,-1,-2],'#635070');
  line(0,-7,4,-1,3,lit);line(4,-1,9,-3+bounce,2,'#d2a065');
  line(-3,0,4,1,1,'#f2ae4b');
  if(!walk){
   line(-1,1,6,4,4,'#e8c28b');line(6,4,4,12,3,'#633c35');line(4,12,7,12,2,'#302637')
  }
  p([-2,-14,-3,-10,-14+wind,-8,-19+wind,-10,-12+wind,-10,-8,-13],'#e9bc7c');
  p([-4,-10,-5,-15,-2,-18,3,-18,5,-15,4,-10,0,-8,-4,-5],'#f4dda4');
  p([-4,-16,-1,-19,3,-18,5,-16,1,-16,-3,-14],'#fff0c6');
  line(1,-14,4,-14,2,'#54323a');line(0,-11,4,-12,2,'#957055');line(-4,-14,-1,-15,1,cloth)
 }
 function dromedary(x,y,s,seed,mode){
  const phase=t*4.62+seed*2.57,bob=sin(phase*2)*.84;
  const coat=['#b56837','#ce8e50','#995135','#ba7442'][seed&3],light=['#e6a058','#f2be75','#c7824c','#ebb677'][seed&3];
  const shade='#753a29',deep='#482631',y0=y+s*bob;
  const p=(v,c)=>shape(x,y0,s,v,c);
  const l=(a,b,u,v,r,c)=>stroke(x+s*a,y0+s*b,x+s*u,y0+s*v,r*s,c);
  // Ipsilateral legs move together. Swing feet lift, support feet stay on sand.
  for(const j of [0,1,2,3]){
   const front=j%2,near=j>=2,root=front?14:-15;
   const angle=phase+(near?Math.PI:0)+front*.31;
   const reach=sin(angle)*8,up=max(0,cos(angle)),toe=root+reach,heel=-bob-up*5;
   const joint=root+reach*.44+(front?2:-4)*up-(front?0:1);
   const color=near?coat:shade;
   l(root,-27,joint,-14-up*2,5,color);
   l(joint,-14-up*2,toe-1,heel-2,3,near?'#a55d33':'#683126');
   l(toe-1,heel-1,toe+2,heel,2,deep);
   if(near)l(root+2,-26,joint+2,-15,1,light);
   if(up<.12)l(toe+1,heel,toe+4,heel,1,'#754330')
  }
  const tail=sin(t*3+seed)*3;
  l(-20,-33,-24+tail,-17,2,shade);l(-24+tail,-17,-26+tail,-12,3,deep);
  p([-22,-28,-21,-34,-16,-37,-10,-38,-5,-46,0,-47,6,-44,12,-36,18,-34,22,-30,20,-23,14,-20,7,-21,2,-19,-12,-20,-18,-18],shade);
  p([-21,-30,-19,-35,-11,-37,-5,-45,1,-46,6,-43,12,-35,18,-34,21,-30,16,-25,9,-24,2,-22,-9,-24,-15,-22,-19,-19],coat);
  p([-21,-30,-19,-35,-11,-37,-5,-45,0,-46,-6,-39,-9,-32,-15,-33,-19,-29],light);
  p([-19,-19,-15,-26,-12,-30,-11,-25,-14,-22,-15,-17],'#8e492c');
  // S-shaped neck and independently nodding head.
  const nod=sin(phase)*1.7;
  p([13,-33,19,-33,21,-37,23,-46+nod,28,-53+nod,32,-51+nod,30,-43+nod,30,-35,27,-27,21,-22,14,-20],shade);
  p([14,-33,20,-34,22,-39,25,-48+nod,29,-53+nod,31,-51+nod,28,-45+nod,28,-36,25,-29,19,-24,16,-26],coat);
  l(18,-32,23,-36,2,light);l(23,-36,26,-47+nod,2,light);
  p([25,-50+nod,24,-56+nod,28,-53+nod,33,-55+nod,36,-52+nod,41,-50+nod,42,-47+nod,37,-46+nod,33,-48+nod,29,-47+nod],coat);
  l(28,-53+nod,34,-53+nod,2,light);l(36,-49+nod,41,-48+nod,3,'#e0a565');
  l(32,-51+nod,33,-51+nod,2,deep);l(40,-49+nod,41,-49+nod,1,deep);l(38,-47+nod,41,-47+nod,1,deep);
  l(28,-53+nod,37,-47+nod,1,'#642634');l(36,-51+nod,36,-46+nod,1,'#c43d25');
  l(35,-46+nod,22,-32+nod,1,'#553036');l(22,-32+nod,10,-38,1,'#553036');
  const rug=mode===1?'#1b495d':'#982f2b';
  p([-13,-39,-7,-45,-4,-48,4,-48,11,-38,10,-25,-13,-26],rug);
  l(-13,-27,10,-26,2,'#f3ae44');l(-12,-37,10,-37,2,'#542b36');
  for(let j=-11;j<10;j+=4){
   l(j,-26,j,-23,1,'#fae197');
   p([j,-32,j+2,-34,j+4,-32,j+2,-30],'#ffce6d')
  }
  if(mode===2){
   for(const j of [-10,1]){
    p([j,-39,j+8,-39,j+10,-32,j+8,-28,j,-28,j-1,-36],'#9c5834');
    l(j,-38,j+7,-38,3,'#e6ab60');l(j+3,-39,j+5,-28,2,'#51322b')
   }
  }else traveler(x-2*s,y0-47*s,s,phase,false,mode===1);
  return [x+37*s,y0+(-47+nod)*s]
 }
 function caravan(){
  if(z>34)return;
  const {mid,X,f,eye}=cam;
  for(const far of [true,false]){
   const speed=far?1.05:1.26,interval=far?262:528;
   const rel=X-speed*t-(far?9:106),id=R(rel/interval),base=interval*id-rel;
   if(abs(base)>(far?100:60))continue;
   const group=far?[[-14,66,2],[-8,65,1],[-4,64,2],[2,63,0],[6,64,2],[12,66,1]]:
    [[-24,24,1],[-18.7,22,2],[-13.1,21,0],[-8.9,20,2],[-5.1,18,1],[4.85,18,0],[8.56,20,2],[12.4,21,1],[17.1,23,2],[22,24,1]];
   let prev;
   for(let j=0;j<=group.length;j++){
    const [u,d,mode]=group[j]||[group[j-1][0]+3.7,group[j-1][1],3];
    const k=f/d,x=w/2+(base+u)*k,s=k/26;
    const ground=(1-sm(12,89,d))*(.24*n(X+base+u,d,13*(1+(d*.00038)**.72))+.061*n(X+base+u,d,3.5));
    const y=mid+(eye-ground)*k;
    if(x< -145||x>w+115||y-79*s>h)continue;
    g.save();const strength=dayInk()*(1-sm(12,34,z))*(far?.79:1);
    g.globalAlpha=strength*.34*(1-.68*(sky.cover||0));
    oval(x+s*11,y+1,(mode===3?15:32)*s,2.1*s,'#754129');
    if(!far){
     for(let i=0;i<12;i++){
      const xx=x-(i*.41+.3)*k;
      g.globalAlpha=.25*strength*(1-i/12);
      box(xx,y+i%2*2,3*s,1,'#975633')
     }
    }
    g.globalAlpha=strength;
    if(prev&&u-prev.u<6){
     const endX=x-s*8,endY=y-(mode===3?20:35)*s;
     let old=prev.pt;
     for(let i=1;i<=14;i++){
      const a=i/14;
      const pt=[prev.pt[0]*(1-a)+endX*a,prev.pt[1]*(1-a)+endY*a+sin(a*Math.PI)*s*8];
      stroke(...old,...pt,1,'#84502c');old=pt
     }
    }
    if(mode===3){traveler(x,y-s*17,s,t*5,true,true)}
    else prev={u,pt:dromedary(x,y,s,j+23*id,mode)};
    g.restore()
   }
  }
 }

 function desert(){
  if(z>620)return;
  const {mid,X,f,eye}=cam,wind=windX(),strength=min(1,sm(0,6,weather.wind||0)*.32+(weather.wind||0)/51);
  const gust=.66+.22*sin(t*1.6)+.12*sin(t*3.7);
  const opacity=dayInk()*(1-sm(74,620,z));
  g.save();
  // Faint heat refraction confined to the distant sand.
  const hot=1-max(sky.cover||0,sky.night||0,sm(12,120,z));
  if(hot>.2){
   for(let j=0;j<15;j++){
    const y=R(mid+1+j*1.9);
    const shift=R(sin(t*2.7+j*.4)*hot);
    if(shift)g.drawImage(buf,1,y,w-2,1,1+shift,y,w-2,1)
   }
  }
  // Wind off the crests and low sheets of grains at different depths.
  for(let i=0;i<33;i++){
   const x=F(rand(i+30)*w),y=edge[x];
   const drift=((t*(.41+strength*.5)+rand(i+67))%1);
   const sign=wind<0?-1:1;
   if(y>mid+6)continue;
   for(let j=0;j<8;j++){
    g.globalAlpha=opacity*strength*gust*.26*sin(drift*Math.PI);
    const dist=(drift*48+j*1.55)*strength;
    box(x+dist*sign,y-2-drift*(j*.8+4)*strength+sin(j+drift),3+dist*.65,1,'#ffe5a5')
   }
  }
  for(let i=0;i<97;i++){
   const d=6+rand(i*27+1)*37,k=f/d,y=mid+eye*k+sin(i+.8*t)*2;
   if(y>h+32)continue;
   const span=w+222;
   const u=rand(i*127+49)*span+t*wind*3*(rand(i+36)*.65+1)-X*k*.27;
   const x=u-F(u/span)*span-108;
   const wave=sin(t*2.2+i*4.5);
   for(let j=0;j<5;j++){
    g.globalAlpha=(strength*.16)*opacity*gust*(1+wave*.37);
    box(x+j*6,y+sin(i+j*.51+t)*2+j-5,12+(3+wave)*k*.43,1,j>3?'#b45526':'#ffefbc')
   }
  }
  g.restore();caravan()
 }
 let washLayer,washImage,washPixels;
 function sandWake(px,ground,low){
  const gust=windX(),warm=sky.dusk||0,a=dayInk()*low;
  const W=218,H=86;
  if(!washLayer){
   washLayer=document.createElement('canvas');washLayer.width=W;washLayer.height=H;
   washImage=washLayer.getContext('2d').createImageData(W,H);
   washPixels=new Uint32Array(washImage.data.buffer)
  }
  const flow=t*(122-gust*.42),dark=sky.night>.45;
  washPixels.fill(0);
  // Paired wakes start close to the aircraft and spread as the grains settle.
  for(let i=0;i<W;i++){
   const age=(W-i)/W,dist=i+flow;
   const onset=sm(.01,.19,age),fade=1-sm(.39,1,age);
   const width=1.6+age*13,wave=n(dist,51,14)*age*6;
   const spread=4+22*age**.74;
   for(const sign of [-1,1]){
    const center=41+sign*spread+wave+.12*gust*age-age*10;
    for(let j=max(0,F(center-width*1.9));j<=min(H-1,C(center+width*1.8));j++){
     const plume=n(dist,j*1.34,11)+.57*n(dist*1.08,j,4.6)+.21*n(dist,j,1.4);
     const q=(j-center)/width+.52*plume;
     const mask=onset*fade*sat(1-abs(q)*.65)*sat(.79+.54*plume);
     const color=q>.49?0x346db0:q<-.31?0xc0efff:plume<-.2?0x77bdf3:0x96deff;
     const opacity=mask*(q>.49?.54:.87);
     if(opacity>.02)washPixels[j*W+i]=(dark?0x67646c:color)|(R(255*opacity)<<24)
    }
   }
  }
  washLayer.getContext('2d').putImageData(washImage,0,0);
  const size=min(1,w/491);
  // Low sweeping pressure fan disturbs the ripple pattern under the wing.
  for(let i=0;i<48;i++){
   const v=(i+.5)/48,dx=(39-188*v)*size;
   const offset=(6+sin(v*1.8)*14)*size;
   for(const dir of [-1,1]){
    g.globalAlpha=a*(1-v)*.19;
    box(px+dx,ground+offset*dir+sin(t*6+i*.5)*1.5,8,2,'#9e4b27');
    g.globalAlpha=a*(1-v)*.39;
    box(px+dx,ground+(offset+3)*dir+sin(t*6+i*.5)*1.5,6,2,'#fff0ac')
   }
  }
  g.globalAlpha=a*(1-.4*warm);
  g.drawImage(washLayer,R(px-size*374),R(ground-82*size),R(W*2*size),R(H*2*size));
  for(let i=0;i<125;i++){
   const age=(t*(1.05+rand(i+622)*.76)+rand(i+37))%1;
   const k=age*(1-age);
   const x=px+size*(33-age*(343+66*rand(i)));
   const y=ground+size*((i%2?1:-1)*(9+age*48)+k*(rand(i+344)*115-70)-age*17);
   g.globalAlpha=k*2.6*a;
   box(x,y,1+rand(i+700)*4,1,i%5?'#ffeab2':'#bb7239')
  }
 }

 let aircraft,front,foreground;
 function plane(c,x,y,time,f,...args){
  const W=c.canvas.width,H=c.canvas.height;
  if(z>100){Kilimanjaro.plane(c,x,y,time,f,...args);return}
  if(!aircraft)aircraft=document.createElement('canvas');
  if(aircraft.width!==W||aircraft.height!==H){aircraft.width=W;aircraft.height=H}
  const ac=aircraft.getContext('2d');ac.clearRect(0,0,W,H);
  Kilimanjaro.plane(ac,x,y,time,f,...args);
  const low=1-sm(.25,10,z),px=w*x/W,py=h*y/H,ground=cam.mid+cam.f*cam.eye/(18+z*2.1);
  c.save();c.imageSmoothingEnabled=false;
  const back=g;
  if(!foreground){foreground=document.createElement("canvas");front=document.createElement("canvas")}
  if(foreground.width!==w||foreground.height!==h){foreground.width=front.width=w;foreground.height=front.height=h}
  g=foreground.getContext("2d");g.clearRect(0,0,w,h);g.save();g.imageSmoothingEnabled=false;
  const [pitch=0,roll=0,yaw=0,force=0,profile=0,pulse=0,zoom=1]=args;
  const k=min(w*.0032,h*.0057)*zoom;
  const clipTop=max(0,C(cam.mid)+1);
  const surfCam={focal:cam.f,horizon:cam.mid,clipTop,width:w,height:h};
  if(marsh){
   if(z<=WindWorld.surface.CURVES.shadowMaxAlt){
    const surfEnv={night:sky.night||0,cover:sky.cover||0,dusk:max(sky.dusk||0,sky.dawn||0),wind:weather.wind||0,rain:weather.rain||0};
    if(flooded){
     WindWorld.surface.reflection(g,aircraft,{
      x:px,surfaceY:ground,aircraftY:py,alt:z,scale:k,time:t,env:surfEnv,...surfCam
     });
     WindWorld.surface.shadow(g,{
      material:'water',x:px,surfaceY:ground,aircraftY:py,alt:z,scale:k,
      time,f,pitch,roll,yaw,force,profile,pulse,env:surfEnv,...surfCam
     });
     WindWorld.surface.waterWake(g,{
      x:px,surfaceY:ground,alt:z,scale:k,time:t,env:surfEnv,palette:'marsh',...surfCam
     });
    }else{
     WindWorld.surface.shadow(g,{
      material:'dust',x:px,surfaceY:ground,aircraftY:py,alt:z,scale:k,
      time,f,pitch,roll,yaw,force,profile,pulse,env:surfEnv,...surfCam
     });
     WindWorld.surface.particleWake(g,{
      material:'dust',palette:'dust',x:px,surfaceY:ground,alt:z,scale:k,
      time:t,env:surfEnv,...surfCam
     });
    }
   }
  }else if(z<=WindWorld.surface.CURVES.shadowMaxAlt){
   const surfEnv={night:sky.night||0,cover:sky.cover||0,dusk:max(sky.dusk||0,sky.dawn||0),wind:windX(),rain:weather.rain||0};
   WindWorld.surface.shadow(g,{
    material:'sand',x:px,surfaceY:ground,aircraftY:py,alt:z,scale:k,
    time,f,pitch,roll,yaw,force,profile,pulse,env:surfEnv,...surfCam
   });
   WindWorld.surface.particleWake(g,{
    material:'sand',palette:'sand',x:px,surfaceY:ground,alt:z,scale:k,
    time:t,env:surfEnv,...surfCam
   });
  }
  g.restore();
  if(marsh){animals();macaws(false);toucans(false);pads()}
  c.drawImage(foreground,0,0,W,H);
  c.drawImage(aircraft,0,0);
  if(marsh&&z<12){
   g=front.getContext("2d");g.clearRect(0,0,w,h);macaws(true);toucans(true);c.drawImage(front,0,0,W,H)
  }
  g=back;c.restore()
 }
 const ownerId=marsh?'pantanal':'sahara';
 function update(on,playing,dt,paused){if(!on||!playing)WindWorld.camera.reset(ownerId);if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;live=on;wasPlaying=on&&playing;still=paused}
 return {season,get flooded(){return flooded},update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,get time(){return clock},framing:(f,playing,dt)=>WindWorld.camera.framing(f,playing,dt,ownerId)}
}
// A distant rolling front hides the sky and erases the horizon. The much
// faster sheet of ground drift crosses the glider in a separate pass.
let drift=0;
const bank=document.createElement('canvas'),veil=document.createElement('canvas');
let bankImg,veilImg,bankPixels,veilPixels;
function storm(out,W,H,s,we,z,dt,frozen){
 const a=sand(s,we,z);if(a<.005)return;
 const w=min(380,max(100,R(150*W/H))),h=150;
 if(bank.width!==w||!bankImg){
  bank.width=veil.width=w;bank.height=veil.height=h;
  bankImg=bank.getContext('2d').createImageData(w,h);
  veilImg=veil.getContext('2d').createImageData(w,h);
  bankPixels=new Uint32Array(bankImg.data.buffer);veilPixels=new Uint32Array(veilImg.data.buffer)
 }
 const speed=max(8,we.wind||0)+max(0,(we.gust||0)-(we.wind||0))*(.54+.46*sin(drift*.07));
 const dir=-sin((we.direction??270)*Math.PI/180);
 if(!frozen)drift+=min(.1,dt||0)*(dir*(speed*.45+16)-10);
 const night=s.night||0;
 const shade=(r,g,b)=>R(r*(1-night*.88))|R(g*(1-night*.82))<<8|R(b*(1-night*.6))<<16;
 // Dust progressively replaces the sky with diffuse light. Its leading
 // edge is cooler and fainter than the load of sand next to the ground.
 const ramp=[],haze=[];
 for(let i=0;i<40;i++){
  const v=i/39;
  ramp.push(shade(117+131*v,82+129*v,63+103*v));
  haze.push(shade(86+144*v,83+105*v,90+63*v))
 }
 const gust=drift*.38,opacity=sm(.12,.96,a);
 for(let x=0;x<w;x++){
  const u=x*1.363-gust,roll=n(u,7,107);
  const head=115-50*a+43*sin(u*.0103-1.54)+15*roll+6*n(u,32,25);
  for(let j=0,p=x;j<h;j++,p+=w){
   const y=j*1.363,warp=n(u,y+gust*.31,37);
   const billow=n(u+warp*11,y+gust*.35,16)+.39*n(u,y,7);
   const v=y-head+billow*8+warp*13,body=sm(-14,14,v);
   const margin=sm(0,92,y);
   const shadeIndex=R(6+22*margin+4*warp+2.3*billow-13*body+6*sm(88,143,y));
   const from=haze[min(39,max(0,shadeIndex))],into=ramp[min(39,max(0,shadeIndex))];
   const amt=R(16*body);
   const tint=((((from&0xff00ff)*(16-amt)+(into&0xff00ff)*amt)>>4)&0xff00ff)|
     ((((from&0xff00)*(16-amt)+(into&0xff00)*amt)>>4)&0xff00);
   const cover=(.98+.02*body)*(1-.71*sm(112+roll*10,176,y));
   bankPixels[p]=tint|(R(255*a*cover)<<24);
   const wind=x*1.363-drift*2.8;
   const sheet=n(wind,y*6+warp*9,87)+.45*n(wind+gust,y*10,39);
   const stream=sm(-.35,.93,sheet+.28*billow);
   const alpha=.11+opacity*(.18+.35*stream)+.14*sm(90,180,y)*stream;
   veilPixels[p]=ramp[min(39,R(16+14*stream+5*warp))]|(R(255*a*alpha)<<24);
  }
 }
 bank.getContext('2d').putImageData(bankImg,0,0);
 veil.getContext('2d').putImageData(veilImg,0,0);
 out.save();out.imageSmoothingEnabled=false;out.drawImage(bank,0,0,W,H);out.restore()
}
function blow(c,W,H,s,we,z){
 const a=sand(s,we,z);if(a<.005||!veilImg)return;
 c.save();c.imageSmoothingEnabled=false;c.drawImage(veil,0,0,W,H);
 c.fillStyle=s.night>.5?'#ac8268':'#ffdc97';
 for(let i=0;i<45*a;i++){
  const x=(rand(i*7)*W+drift*(3+rand(i+43)*4))%W;
  const y=H*(.54+.46*rand(i+56)+.016*sin(drift*.11+i));
  c.globalAlpha=a*(.13+.23*rand(i+74));c.fillRect(R((W+x)%W),R(y),R(H*(.016+.077*rand(i+21))),max(1,R(H/490)))
 }
 c.restore()
}
function sand(s,w,z){
 const gust=max(w.wind||0,w.gust||0);
 return (1-sm(400,3500,z))*sat((s.kind==='storm'?.92:s.kind==='rain'||s.kind==='snow'?.46:s.kind==='fog'?.27:0)+sm(26,83,gust)*.63)
}
return {revision:'0.4.57',storm,blow,sahara:create(false),pantanal:create(true),sand}
})();
