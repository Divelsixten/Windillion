/* Windillion 0.4.43 • shared curved-world raster for the Erg and the Lion Rock.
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
 'edb764 f2c374 e6a253 d78542 b96436 98452d f6cf85 965131 743d30 c16c37 dc9654 8b7942 586b39 318886 86bd9f f5d996 7f4132 b96337 c59063 9d674a 734337 532e2b',
 '194645 205841 306942 468043 699345 8fa649 39665a 65977a 344e4d 84503e ad6948 d79059 e5ac71 503933 693e33 b75d39 88ab4b c7ae64 438f91 72b3a8 d7c995 267f9e 0e567d 465771 735840 869d73 385f72'
].map(s=>s.split(' ').map(h=>parseInt(h,16)));
const cr=100/3.6,diam=12742000;
function create(jungle){
 const id=jungle?'sigiriya':'sahara',pal=palettes[+jungle],buf=document.createElement('canvas'),g=buf.getContext('2d');
 let w=0,h=0,img,pix,edge,clock=0,live=false,still=false,z=0,weather={},sky={},t=0,cam;
 const close=a=>1-sm(4,520,a),midAt=a=>.25+.19*close(a),cameraEye=a=>a+(jungle?23.9:1.85);
 const cuts=[90,230,530,920,1350,1820,3200,6200,10600,18500,34000,72000,125000];
 let silhouettes=[];
 function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
 function clipClouds(c,W,H,k){
  const e=silhouettes[k];if(!e)return;
  c.beginPath();c.moveTo(0,0);
  for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}
  c.lineTo(W,0);c.closePath();c.clip()
 }
 const rows=[],lut=new Uint32Array(32*32*16);
 for(let d=3;d<750000;d+=max(.11,d*(d<100?.022:d<900?.013:d<3000?.007:d<20000?.009:.014))){
  rows.push({d,size:1+(d*.00038)**.72,bend:520+d**.72,dx:max(.08,d/446),lo:1,hi:0,peak:0})
 }
 function paint(){
  const night=sky.night||0,cloud=sky.cover||0,dusk=max(sky.dusk||0,sky.dawn||0),dust=jungle?0:sand(sky,weather,z);
  const air=[151+56*dust+36*dusk,193-30*dust,214-96*dust-42*dusk];
  for(let f=0;f<32;f++)for(let m=0;m<pal.length;m++)for(let k=0;k<16;k++){
   const v=pal[m],a=f/31,l=k-7;
   const channel=(base,i)=>R(min(255,max(0,((base+l*(i===0?6:4))*(1-a)+air[i]*a)*(1-[.87,.79,.61][i]*night)*(1-cloud*.26+dusk*[.19,-.09,-.22][i]))));
   lut[f*512+m*16+k]=0xff000000|channel(v>>16,0)|channel(v>>8&255,1)<<8|channel(v&255,2)<<16
  }
 }
 function sample(row,i){
  const {d,dx,size,bend}=row,x=i*dx,p=i&1023,r=rand(i+R(d*43)*79);
  const a=n(x,d,310*size),b=n(x+83,d,77*size),fine=n(x,d,13*size);
  let y=0,c=0,l=7,prop=0;
  if(!jungle){
   const q=sm(6,120,d),gain=sm(30,1800,d),wavelength=83+min(6000,d)*.034;
   const phase=(x*.48+d+38*b+133*a+4*fine+gain*(d*.038+140)*n(x+250,d,bend))/wavelength;
   const u=phase-F(phase),ridge=u<.77?u/.77:(1-u)/.23;
   const height=(6+36*gain+min(100,d*.00086))*(1+.32*b+.27*a);
   const mesa=sm(2800,9600,d)*sm(.12,.53,n(x+840,d,1300*size)+.22*b);
   y=q*(height*(.21+.79*ridge*ridge)+max(0,24+36*a)*gain)+mesa*(175+97*a+38*b+12*fine);
   c=mesa>.32?b>.15?17:16:u>.77&&u<.989?u<.855?5:4:ridge>.94?6:ridge>.61?1:ridge>.23?0:2;
   l+=R(fine*1.7+a*1.8+b*1.5);
   if(d<62){
    if(c>=4)c=d<46||u>.85?2:1;
    const rip=sin(5.2*d+.87*x+3*n(x,d,6)+1.5*n(x,d,1.55)+2.6*fine);
    const amp=1-sm(9,42,d);
    y+=amp*(.09*fine+.024*rip);
    if(d<38+4*b)c=rip<-.64?2:rip>.86?1:0;
    l+=R(amp*((rip>.55?2:rip<-.66?-3:0)+(r-.5)*2.4));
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
   if(d>1400){
    const smooth=sm(1400,8500,d),swells=n(x+480,d,900*size)+.52*a+.29*b;
    if(c<7){
     y+=smooth*(85+68*swells-.56*y);
     if(swells<-.16||d>18000&&b<.47)c=swells<-.54?18:swells<-.15?2:a>.4?1:0;
    }
   }
   if(d>21000){
    const m=n(x,d,18300)+.31*a+.13*b,f=sm(21000,63000,d);
    y+=f*(480+386*m+550*sm(.22,.7,m));
    if(m>.35)c=m>.6?20:19;
    if(abs(m+.31)<.026)c=18;
   }
  }else{
   const land=sm(70,670,d);
   y=17+min(1,d/95)*3*b+.54*fine+land*(18+18*a+6*b);
   const upland=sm(2000,9100,d),mount=n(x+1640,d,1930*size)+.34*a+.08*fine;
   y+=upland*(185+136*a+540*sm(.01,.9,mount)+150*b+62*fine);
   c=b+.65*a>.35?3:b+.4*fine<-.3?1:2;
   l+=R(2*fine+2*a);
   if(d<13000&&r<(d<65?.14:d<350?.24:.38))prop=1;
   if(d>230){
    const X=x-383,D=d-1460;
    const rr=(X/192)**2+(D/103)**2;
    const rock=sqrt(rr)+.043*fine+.053*b+.029*n(x,d,27);
    const second=sqrt(((x+730)/290)**2+((d-2540)/201)**2)+.09*fine;
    const wall=sm(1.02,.78,rock),back=sm(1.15,.66,second);
    if(abs(X)<548&&D<30&&D>-965){
     const garden=abs(X+.055*D),cross=abs(D+565);
     if(garden<261&&D<-134){
      y=21+sm(192,261,garden)*(y-21);
      const ditch=garden>183&&garden<208||abs(D+877)<14;
      const pool=garden>31&&garden<84&&cross<149&&cross%79<57;
      const path=garden<9||cross<7||abs(garden-109)<5;
      if(ditch||pool||path||garden<158){prop=0;c=ditch||pool?18:path?20:16;y+=pool?-1:0}
      if(!path&&!pool&&abs(garden-119)<7&&r<.3)prop=2;
     }
    }
    if(rock<1.34)y+=32*sm(1.34,.84,rock);
    if(wall>0){
     const plateau=224+7*b+3*fine-12*sm(.3,.76,rock);
     y+=(plateau-y)*wall;
     if(wall>.07){
      prop=0;c=wall<.98?9:16;
      if(wall>=.98){
       const v=X+.33*D;
       if(abs(v)<97&&abs(D)<45){
        const terr=F((v+100)/42),block=abs((v+104)%42-21);
        y+=max(0,4-abs(terr-2))*2;
        c=block>17||abs(D)>39||abs(D)<4?15:20;
        if(c===15)y+=5;
        if(terr===3&&abs(D)<24&&block<12){c=18;y-=3}
       }else if(r<.21)prop=1;
      }
     }
    }
    if(back>0){y+=(174+11*b-y)*back;if(back>.28&&back<.95){c=9;prop=0}}
    if(d>2700&&y<83&&abs(mount+.15)<.23){
     prop=0;c=abs(mount+.15)<.068?18:(F((x+.17*d)/123)+F(d/83))&1?16:17;
     if(c===18)y=30;else if(r<.012)prop=3;
    }
   }
   if(d>11500){
    const k=sm(11500,44000,d),sx=x/1000,sd=d/1000;
    const massif=sm(86000,31000,abs(d-70400)+abs(x-14000)*.63);
    const coast=165+.21*sx-abs(sx)*.52+14*a+6*b-sd;
    y+=k*(1250*massif*(1+.55*mount)-.54*y);
    const basin=n(x+870,d,5400)+.29*a+.17*b;
    if(y>790)c=mount>.28?23:6;
    else c=basin<-.58?7:basin<-.32?3:basin>.34?8:6;
    y*=sm(0,16,coast);
    if(coast<0){c=coast>-5?21:22;y=0;l=7+R(a*1.5)}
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
   for(let j=0;j<H;j++)pixel(X+R(.11*j*j/H),Y-j,jungle?13:7,8);
   for(let j=-H*.5|0;j<=H*.5;j++){
    const y=top+R(j*j/H*.8);
    pixel(X+j+R(H*.11),y,jungle?3:12,9);pixel(X+j+R(H*.11),y+1,jungle?1:11,5)
   }
  }else if(house){
   for(let j=0;j<H;j++)for(let i=-H;i<H;i++)if(j<H*.65||abs(i)<H*2.5-j*2)
    pixel(X+i,Y-j-1,j>H*.64?(jungle?15:17):jungle?20:15,i<0?9:5)
  }else{
   const r=max(1,R(H*(.61+.48*rand(seed+4))));
   for(let i=-r;i<=r;i++){
    const xx=X+i+shift;if(xx<0||xx>=w)continue;
    const v=i/r;
    const rise=R(H*(.32*(1-sqrt(1-v*v))+.083*sin(10*v+seed)+.07*rand(seed+i)));
    const a=max(0,top+rise),b=min(edge[xx],Y);
    for(let j=a,p=a*w+xx;j<b;j++,p+=w){
     if(pix[p])break;
     const u=(j-top)/H,chip=rand(seed+F(i/3)*191+F((j-top)/2)*357);
     const q=.70-u-.29*v+.22*chip+.13*rand(seed+i*43+(j-top)*7);
     pix[p]=lut[fog+(q>.99?5:q>.82?4:q>.65?3:q>.39?2:q>.17?1:0)*16+(j===a?10:chip>.64?9:6)]
    }
   }
  }
 }
 function scene(out,W,H,alt,time,s,we={}){
  z=alt;t=time;sky=s;weather=we;
  const W0=min(840,max(1,R(320*W/H)));
  if(W0!==w){
   w=buf.width=W0;h=buf.height=320;img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
   edge=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
  }
  paint();pix.fill(0);edge.fill(h);
  const eye=cameraEye(z),mid=h*midAt(z),f=WindWorld.lens(w,h),X=t*cr;
  cam={eye,mid,f,X};const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye+3300);
  let cut=0;
  for(const row of rows){
   const d=row.d;if(d>limit)break;
   while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
   const k=f/d,base=mid+eye*k+f*d/diam,dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;
   if(base-k*(d<400?70:d<2800?312:d<10000?1340:3900)>h+2)continue;
   load(row,F(start)-2,C(start+w*step)+2);
   if(base-k*(row.peak+15)>h+1)continue;
   const fog=R(31*sat(air(d)+.09*sm(430,12500,d)))<<9,lat=d/(diam*f);
   const ht=row.height;
   if(jungle&&d<13000||!jungle&&d>430&&d<21000){
    const stride=d<180?max(1,R((jungle?2.9:7)/dx)):1;
    for(let i=C(start/stride)*stride;i<start+w*step;i+=stride){
     const p=i&1023,prop=row.prop[p];if(!prop)continue;
     const x=R((i-start)/step),y=R(base-ht[p]*k+lat*(x-w/2)**2);
     crown(x,y,k,(i*193+R(d*437))&65535,fog,prop,d)
    }
   }
   for(let x=0;x<w;x++){
    const end=edge[x];if(!end)continue;
    const q=start+x*step,i=F(q),a=q-i,p=R(q)&1023;
    const e=ht[i&1023]+(ht[(i+1)&1023]-ht[i&1023])*a;
    const top=max(0,R(base+lat*(x-w*.5)**2-e*k));if(top>=end)continue;
    const slope=(ht[(p+1)&1023]-ht[(p-1)&1023])/(2*dx),m=row.mat[p];
    const level=min(15,max(0,row.tone[p]+R(5*slope/(.41+abs(slope)))));
    const ink=lut[fog+m*16+level];
    const rock=jungle&&m===9,grain=rock?rand((i>>1)*37+F(d*.13)):0;
    for(let y=top,o=y*w+x;y<end;y++,o+=w){
     if(pix[o])continue;
     if(rock){
      const elev=e-(y-top)/k,belt=elev+7*sin(q*.18)+grain*11;
      const band=belt<92?13:belt<128?14:belt<137?10:belt<167?9:belt<195?10:11;
      pix[o]=lut[fog+band*16+min(15,max(0,level+R(grain*5-2)))]
     }else pix[o]=ink
    }
    edge[x]=top;
   }
  }
  while(cut<cuts.length)silhouettes[cut++].set(edge);
  g.putImageData(img,0,0);
  if(!jungle)caravan();
  else fauna();
  out.save();out.imageSmoothingEnabled=false;out.drawImage(buf,0,0,W,H);out.restore();
  WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 }
 function caravan(){
  const {eye,mid,f,X}=cam;
  const row=rows.find(r=>r.d>=231),k=f/row.d;if(z>120||!row.height)return;
  const base=F((X-t*1.1+210)/860)*860;
  g.save();g.globalAlpha=(1-sm(50,120,z))*(1-.78*sky.night);
  for(let j=0;j<10;j++){
   const u=base+128+j*6+t*1.1,x=R(w/2+(u-X)*k);
   if(x<0||x>=w)continue;
   const y=R(mid+(eye-row.height[R(u/row.dx)&1023])*k),s=max(1,R(.62*k));
   if(y>edge[x]+3)continue;
   g.fillStyle='#72402c';
   g.fillRect(x-2*s,y-3*s,4*s,2*s);g.fillRect(x-s,y-4*s,2*s,s);
   g.fillRect(x+2*s,y-4*s,s,2*s);g.fillRect(x+2*s,y-5*s,s*2,s);
   for(const sign of [-1,1])g.fillRect(x+sign*s+R(sign*sin(t*5+j)),y-s,s,s+1);
   g.fillStyle='#bc7240';g.fillRect(x-s,y-3*s,2*s,s);
  }
  g.restore()
 }
 function fauna(){
  if(z>600)return;
  g.save();g.globalAlpha=(1-sm(160,600,z))*(1-.8*(sky.night||0));
  for(let i=0;i<12;i++){
   const a=(t+rand(i)*1.9)%26,x=R(w*(1.2-.13*a)+i*7),y=R(h*(.44-.22*sm(1,7,a)+.07*rand(i+41)));
   const flap=R(2*sin(11*t+i));
   g.fillStyle='#203638';g.fillRect(x,y,3,2);
   for(const s of [-1,1])g.fillRect(x+3*s,y+flap,3,1)
  }
  g.restore()
 }
 function plane(c,x,y,time,f,...args){
  const W=c.canvas.width,H=c.canvas.height,P=max(1,R(H/320)),low=1-sm(1,13,z),wind=weather.wind||0;
  c.save();
  if(low>.001){
   const ground=H*(cam.mid+cam.f*(jungle?4.2:2.35)/26)/h;
   const night=sky.night||0;
   c.fillStyle=jungle?'#102d25':'#7e3620';
   for(let j=-6;j<=6;j++){
    const span=abs(j)<2?.17:.015;
    c.globalAlpha=low*.36*(1-night);
    c.fillRect(R(x-W*span*.9+j*P*1.4),R(ground+j*P),R(span*W*1.8),P)
   }
   if(!jungle){
    for(let i=0;i<75;i++){
     const q=i/75,wave=sin(8*q-5*time);
     c.fillStyle=i%3?'#ffe49d':'#ffce72';c.globalAlpha=.16*low*(1-night)*sin(q*3.14);
     const px=R(x-W*(.06+.50*q)),py=R(ground-H*q*(.06+.022*wave));
     c.fillRect(px,py,R(W*.025),R(P*(3+q*15)))
    }
   }
   const count=jungle?44:590;
   for(let i=0;i<count;i++){
    const q=(time*(.62+.3*rand(i)) +rand(i+62))%1,side=i%2?1:-1;
    const u=x-W*q*(.62+.11*wind/50)+side*W*.035;
    const delta=H*(jungle?.19:.105)*(1+wind/180)*sin(q*2.96)*(.17+rand(i+21));
    const v=ground+side*P*(3+q*10)-delta+P*sin(12*q+i)*2;
    c.globalAlpha=low*(1-night*.7)*sin(q*3.14)*(jungle?.92:.49);
    c.fillStyle=jungle?['#a8bb4b','#679639','#416d32'][i%3]:['#ffe2a1','#fff1ce','#d68240','#f8bd6b'][i%4];
    c.fillRect(R(u/P)*P,R(v/P)*P,P*(jungle?2:1+i%5),P*(jungle?1:1+i%3))
   }
  }
  c.restore();Kilimanjaro.plane(c,x,y,time,f,...args)
 }
 function update(on,playing,dt,paused){if(on&&!live)clock=0;else if(on&&!paused)clock+=dt;live=on;still=paused}
 return {update,close,midAt,cameraEye,cloudBand,clipClouds,scene,plane,get time(){return clock},framing:f=>({centre:.51,zoom:1+.67*f})}
}
function sand(s,w,z){
 const gust=max(w.wind||0,w.gust||0);
 return (1-sm(400,3500,z))*sat((s.kind==='storm'?.92:s.kind==='rain'||s.kind==='snow'?.46:s.kind==='fog'?.27:0)+sm(26,83,gust)*.63)
}
return {sahara:create(false),sigiriya:create(true),sand}
})();
