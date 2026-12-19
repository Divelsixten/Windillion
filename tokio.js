/* Windillion 0.4.8 – Sumida. Same camera, pixel art and scene in game and viewer.
 * X follows the river, y is above the water, z measures distance across it.
 * All opaque surfaces share one depth buffer at game resolution. No CSS zoom,
 * vector resampling or video. Only the final integer pixel grid gets enlarged.
 */
window.Tokio048 = (() => {
  'use strict';
  const version = '0.4.8', base = 2.4;
  const {min,max,sin,cos,abs,round,floor,ceil,exp}=Math;
  const mod=(x,n)=>((x%n)+n)%n;
  const sat=x=>min(1,max(0,x));
  function smooth(a,b,x){x=sat((x-a)/(b-a));return x*x*(3-2*x)}
  function random(x,y=0){
    let a=Math.imul(x,392119031)+Math.imul(y,1234567)+163|0;
    a=Math.imul(a^(a>>>15),0x7feb352d);
    a=Math.imul(a^(a>>>13),0x846ca68b);
    return ((a^(a>>>16))&65535)/65536;
  }
  // Only decode the sprite bank if the city is selected. The LZ4 block is
  // local to this build, including the Japanese lettering and walking poses.
  const atlas=Object.create(null);
  let palette=null, failed=false;
  function ready(){
    if(palette)return true;
    if(failed)return false;
    try {
      const src=window.SumidaPixels;
      if(!src || src.version!==version)throw Error('tokio-pixel.js');
      const raw=atob(src.data),dst=new Uint8Array(src.size);
      let i=0,n=0;
      const length=l=>{if(l===15){let t;do{t=raw.charCodeAt(i++);l+=t}while(t===255)}return l};
      while(i<raw.length){
        const token=raw.charCodeAt(i++),l=length(token>>4);
        for(let k=0;k<l;k++)dst[n++]=raw.charCodeAt(i++);
        if(i>=raw.length)break;
        const off=raw.charCodeAt(i++)+256*raw.charCodeAt(i++),m=length(token&15)+4;
        if(off===0||off>n||n+m>dst.length)throw Error('Pixeldaten');
        for(let k=0;k<m;k++,n++)dst[n]=dst[n-off];
      }
      if(n!==src.size)throw Error('Bildgrösse');
      for(const name of Object.keys(src.sprites)){
        let [p,w,h,count]=src.sprites[name],prior;
        for(let j=0;j<count;j++){
          const level={w,h,src:dst.subarray(p,p+w*h),next:null};
          if(prior)prior.next=level;else atlas[name]=level;
          prior=level;p+=w*h;w>>=1;h>>=1;
        }
      }
      palette=src.palette;
      return true;
    } catch(err){
      failed=true;
      const label=document.getElementById('build2067');
      if(label)label.textContent='Tokio · '+err.message+' fehlt oder ist unvollständig';
      console.error('Windillion · Tokio',err);
      return false;
    }
  }
  const channel=v=>min(255,max(0,v+.5))|0;
  const rgba=(r,g,b)=>(0xff000000|(channel(b)<<16)|(channel(g)<<8)|channel(r))>>>0;
  const shadeTables=new Map(),solidCache=new Map();
  let lighting='',sun=1,dark=0,warm=0,cloud=0;
  function light(s){
    const n=round(s.night*24),c=round(s.cover*18),w=round((s.dusk+.58*s.dawn)*s.warm*16);
    const code=n*512+c*24+w;
    if(code===lighting)return;
    lighting=code;dark=n/24;cloud=c/18;sun=(1-dark)*(1-.32*cloud);warm=w/16;
    shadeTables.clear();solidCache.clear();
  }
  function color(hex,lum,fog,lamp=false){
    let r=hex>>16,g=hex>>8&255,b=hex&255;
    const side=1-lum;
    let rr=r*(lum-side*.035)*(.26+.74*sun+.19*warm)+5*dark;
    let gg=g*(lum+side*.09)*(.33+.67*sun-.06*warm)+9*dark;
    let bb=b*(lum+side*.26)*(.52+.48*sun-.17*warm)+16*dark+9*side;
    if(lamp){
      const e=dark*.94+.06*cloud;
      if(b>=r-14&&r<157&&g<181){
        rr+=(174+r*.45-rr)*e;gg+=(108+g*.54-gg)*e;bb+=(45+b*.46-bb)*e;
      }else{
        rr+=(r*1.1-rr)*e;gg+=(g*.95-gg)*e;bb+=(b*.87-bb)*e;
      }
    }
    return rgba(rr+(25+125*sun+64*warm-rr)*fog,gg+(47+147*sun+9*warm-gg)*fog,bb+(77+144*sun-34*warm-bb)*fog);
  }
  function shades(z,lum=1){
    const f=round((1-exp(-.00124*max(0,z-40)))*20),l=round(lum*14),key=f*32+l;
    let t=shadeTables.get(key);
    if(!t){
      t=new Uint32Array(256);
      for(let k=1;k<256;k++)t[k]=color(palette[k],l/14,f/20,k>=202);
      shadeTables.set(key,t);
    }
    return t;
  }
  function solid(hex){
    let c=solidCache.get(hex);
    if(c===undefined){c=color(hex,1,0);solidCache.set(hex,c)}
    return c;
  }
  const surface=document.createElement('canvas');
  const raster=surface.getContext('2d',{alpha:true});
  let width,height,image,px,depthMap,roofline,ox,horizon,F,D,X,Y,clock,range;
  function camera(w,h,alt,t,still=false){
    if(w!==width||h!==height){
      surface.width=width=w;surface.height=height=h;
      image=raster.createImageData(w,h);px=new Uint32Array(image.data.buffer);depthMap=new Float32Array(w*h);roofline=new Int32Array(w);
    }
    px.fill(0);depthMap.fill(0);roofline.fill(height);
    clock=still?0:t;
    const climb=smooth(0,640,alt),pull=smooth(0,350,alt);
    const high=smooth(550,2050,alt);
    // A lens shift keeps vertical edges on the grid. The horizon and the
    // camera move together and never depend on the number of answered rounds.
    // Portrait crops the sides instead of turning the lower third into
    // empty water. The line of pedestrians then sits below the question.
    const unit=min(h/486,max(w/556,h/626));
    ox=w/2; F=(750-70*pull-111*climb)*unit;
    D=11.8+43*pull+31*climb;
    X=20.7*clock+9*(1-cos(.38*clock))+6*smooth(2,5,clock);
    range=width/(2*F);
    Y=10.67+.15*sin(2.08*clock)+10.4*pull+55*smooth(130,640,alt);
    horizon=h*(.427-.066*pull-.055*climb+1.08*high);
    if(w/h<1.14)horizon+=.11*h*(1-climb)*(1-w/h/1.14);
  }
  // Select a whole hand-sized pixel from a smaller sprite at long range.
  // No interpolation between adjacent pixels in the projected view.
  function mip(tex,w,h){
    while(tex.next && (tex.w>w*2.02||tex.h>h*2.02))tex=tex.next;
    return tex;
  }
  function panel(x,y,z,w,h,key,lum=1,flip=false,haze=z){
    const d=D+z;
    if(d<1||x>X+d*range||x+w<X-d*range)return;
    const scale=F/d, left=ox+(x-X)*scale,top=horizon+(Y-y-h)*scale;
    const x0=max(0,round(left)),x1=min(width,round(left+w*scale));
    const y0=max(0,round(top)),y1=min(height,round(top+h*scale));
    if(x0>=x1||y0>=y1)return;
    const inv=1/d;
    if(typeof key==='number'){
      const ink=solid(key);
      for(let j=y0;j<y1;j++){
        let i=j*width+x0,end=j*width+x1;
        for(;i<end;i++)if(depthMap[i]<=inv+1e-8){px[i]=ink;depthMap[i]=inv}
      }
      return;
    }
    const tex=mip(atlas[key],w*scale,h*scale),tab=shades(haze,lum),src=tex.src;
    const du=tex.w/(w*scale)*(flip?-1:1),dv=tex.h/(h*scale),u0=(x0+.5-left)*du+(flip?tex.w:0);
    for(let j=y0;j<y1;j++){
      const row=min(tex.h-1,((j+.5-top)*dv)|0)*tex.w;
      let u=u0,i=j*width+x0,end=j*width+x1;
      for(;i<end;i++,u+=du){
        if(depthMap[i]>inv+1e-8)continue;
        const ink=tab[src[row+(u|0)]];
        if(ink){px[i]=ink;depthMap[i]=inv}
      }
    }
  }
  function ground(x,y,z,w,len,key){
    const back=D+z+len,front=max(1,D+z);
    if(back<=front||x>X+range*back||x+w<X-range*back||Y<=y)return;
    const a=(Y-y)*F;
    const y0=max(0,round(horizon+a/back)),y1=min(height,round(horizon+a/front));
    if(y0>=y1)return;
    const tex=typeof key==='number'?null:mip(atlas[key],F*w/front,max(6,len*F/front));
    const tab=tex?shades(z,1.07):null,ink=tex?0:solid(key);
    for(let j=y0;j<y1;j++){
      const inv=(j+.5-horizon)/a,scale=F*inv,left=ox+(x-X)*scale;
      const x0=max(0,round(left)),x1=min(width,round(left+w*scale));
      if(x1<=x0)continue;
      let i=j*width+x0,end=j*width+x1;
      if(tex){
        const du=tex.w/(w*scale),row=min(tex.h-1,(tex.h*(back-1/inv)/len)|0)*tex.w;
        let u=(x0+.5-left)*du;
        for(;i<end;i++,u+=du)if(depthMap[i]<=inv+1e-8){
          px[i]=tab[tex.src[row+(u|0)]];depthMap[i]=inv;
        }
      }else{
        for(;i<end;i++)if(depthMap[i]<=inv+1e-8){px[i]=ink;depthMap[i]=inv}
      }
    }
  }
  function side(x,y,z,len,h,key,lum){
    const front=D+z,back=front+len,a=(x-X)*F;
    if(front<=0||!a||abs(a)>back*width*.5)return;
    const x0=max(0,round(ox+a/(a>0?back:front))),x1=min(width,round(ox+a/(a>0?front:back)));
    if(x0>=x1)return;
    const tex=typeof key==='number'?null:mip(atlas[key],F*len/front,F*h/front);
    const ink=tex?0:solid(key),tab=tex?shades(z,lum):null;
    for(let i=x0;i<x1;i++){
      const inv=(i+.5-ox)/a,scale=F*inv,top=horizon+(Y-y-h)*scale;
      const y0=max(0,round(top)),y1=min(height,round(top+h*scale));
      if(y0>=y1)continue;
      const u=tex?min(tex.w-1,((1/inv-front)*tex.w/len)|0):0;
      const dv=tex?tex.h/(h*scale):0;let v=(y0+.5-top)*dv,k=y0*width+i;
      for(let j=y0;j<y1;j++,k+=width,v+=dv)if(depthMap[k]<=inv+1e-8){
        px[k]=tex?tab[tex.src[(v|0)*tex.w+u]]:ink;depthMap[k]=inv;
      }
    }
  }
  function box(x,y,z,w,h,len,key,wall=key,roof=0xadb9bc,lum=1){
    if(abs(x+w*.5-X)>w*.5+(D+z+len)*range)return;
    panel(x,y,z,w,h,key,lum);
    if(x>X)side(x,y,z,len,h,wall,lum*.83);
    else if(x+w<X)side(x+w,y,z,len,h,wall,lum*.57);
    if(Y>y+h)ground(x,y+h,z,w,len,roof);
  }
  function building(x,z,w,h,len,id,n,street=false){
    const floorY=street?base+5.4:base,top=floorY+h;
    // Opaque front walls occlude whole blocks behind them. Use the full
    // depth extent and include roof furniture before rejecting a block.
    const near=F/(z+D),far=F/(z+D+len);
    const a=max(0,round(ox+(x-X)*near)),b=min(width,round(ox+(x+w-X)*near));
    if(!street){
      const topY=horizon+(Y-top-max(w*.37+2,h*.14+4))*(Y<top+max(w*.37+2,h*.14+4)?near:far);
      const start=max(0,min(a,round(ox+(x-X)*far))-1),end=min(width,max(b,round(ox+(x+w-X)*far))+1);
      let k=start;
      while(k<end&&roofline[k]<=topY)k++;
      if(k===end)return;
    }
    const outline=round(horizon+(Y-top)*near);
    for(let i=a;i<b;i++)roofline[i]=min(roofline[i],outline);
    const face='f'+id,wall='f'+((id+6)%48),roof='roof'+(n%8);
    const sun=street?1:.82+random(n,4)*.17;
    const stories=z>128&&h>40?min(6,max(2,floor(h/w))):1;
    const step=h/stories;
    for(let j=0;j<stories;j++){
      const cut=n%3===1&&j>0?w*(j===stories-1?.10:j*.012):0;
      box(x+cut,floorY+j*step,z,w-2*cut,step,len,face,wall,roof,sun);
    }
    if(street){
      box(x,base,z-.13,w,5.42,len+.18,0x746859,wall);
      for(let j=0;j<2;j++)panel(x+j*w/2,base,z-.24,w/2,5.38,'shop'+((n+j*5)%18));
      box(x-.1,base+5.32,z-.5,w+.2,.21,len,0xdecfb7);
      if(h>8)box(x+(n%2?w-2.45:.35),base+5.57,z-.88,2.23,min(9.8,h-.5),.98,'sign'+(n%18),0x25465a,0x758897);
    }
    if(z>440||horizon+(Y-top-14)*F/(D+z)>height+36)return;
    const garden=random(n,x)<.23&&z<260;
    const wh=w*(.25+.1*random(n));
    box(x+w*.23,top,z+len*.27,wh,max(1.5,wh*.31),len*.34,0x9faeb3,0x87979d,'roof'+((n+3)%8));
    if(z<205){
      for(let j=0;j<3;j++)box(x+w*.64,top,z+len*(.19+.16*j),w*.17,1.14,2,0xaebac0,0x7e919d,0xe4e8e1);
      if(garden){
        box(x+w*.05,top+.03,z+.6,w*.81,.44,len*.22,0xa9aba0,0x9fa1ac,'garden'+(n%6));
        for(let j=0;j<5;j++){
          const dw=1.6+3*random(j,n);
          panel(x+w*(.1+j*.15)-dw*.22,top+.35,z+1.25,dw,.82*dw,'tree'+(6+(j+n)%5));
        }
      }
    }
    if(n%3===0){
      const k=x+w*.38;
      panel(k,top,z+len*.42,.21,h*.13+3,0x48596a);
      panel(k-1,top+h*.12+2,z+len*.42,2.3,.16,0xb3c8bf);
      panel(k,top+h*.13+2.65,z+len*.42,.33,.45,0xff5135);
    }
    const extra=floor(random(n+floor(x),floor(z))*997);
    if(z<300&&((extra%12===3)||(street&&n===3))){
      panel(x+w*.18,top,z+.32,.26,3.5,0x33465a);
      panel(x+w*.72,top,z+.32,.26,3.5,0x33465a);
      box(x+.11*w,top+1,z+.1,w*.73,w*.36,.46,street&&n===3?'bill2':extra%4?'ad'+(floor(extra/12)%12):'bill',0x2b5369);
    }
  }
  const facade=[[8,0,15],[3,24,7],[12,22,1],[8,18,2]];
  const stores=[[4,11,2],[14,13,15],[12,5,7],[6,1,8]];
  function city(){
    const road=floor((X+1)/68), reach=ceil((D+73)*range/68)+1;
    for(let i=road-reach;i<=road+reach;i++){
      for(let j=0;j<3;j++){
        const k=i*3+j;
        let x=6+i*68+j*18.6,w=17.85,z=47+3*random(k,9);
        if(abs(x+9-X)>9+(D+z+19)*range)continue;
        let h=10+21.5*random(k,2),id=floor(48*random(k,7)),n=floor(600*random(k,6));
        if(i>=0&&i<4){id=facade[i][j];n=stores[i][j]}
        if(i===-1&&j===2){x=-25.45;w=17.6;id=1;h=29;z=47;n=3}
        if(i===-1&&j===1){id=12;h=42;n=2}
        if(!i)h=[24.7,36,16][j];
        if(i===2||i===3||i===5)h*=.69;
        if(i===4||i===6)h*=.5;
        building(x,z,w,h,19,id,n,true);
      }
    }
    // Stable world coordinates generate the next blocks before the camera
    // reaches them. No finite panorama or camera wrap as a round runs long.
    const tower=687+3100*round((X-687)/3100);
    panel(tower-39,0,1250,78,380,'skytree',1,false,325);
    for(let row=0;row<15;row++){
      const z0=row<2?77+row*33:row<12?154+(row-2)*76:1070+(row-12)*320;
      const span=row<2?21:row<5?30:row<12?43:66;
      const reach=(D+z0+span*1.75)*range;
      const offset=random(row,27)*span;
      const first=floor((X-reach-offset)/span)-1,last=ceil((X+reach-offset)/span);
      for(let i=first;i<=last;i++){
        const seed=row*100003+i;
        let x=i*span+offset,z=z0+(random(seed,1)-.5)*span*.38;
        const w=span*(.64+random(seed,2)*.32),len=span*(.68+random(seed,3)*.32);
        const n=1+floor(random(seed,5)*999);
        let h=13+random(seed,6)*27,id=floor(random(seed,11)*48);
        if(row<3&&abs(x)<16)h=10;
        if(row===1&&n%6===0)h*=1.4;
        if(row>=3&&row<12){
          const towers=z>265&&mod(x+1900,285)>130;
          h=(20+44*random(seed,4))*(towers?1.56+random(seed,8)*1.05:.79);
          if(h>80)id=(n%2?0:3)+6*(n%8);
          if(z>265&&abs(x+w/2-(tower-190)*z/1250-190)<58)h*=.53;
        }
        if(row>=12)h=54+random(seed,12)*141;
        building(x,z,w,h,len,id,n);
      }
    }
  }
  function street(){
    const B=base,t=clock;
    if(horizon+(Y-13)*F/(D+72)>height){
      ground(X-5000,2.22,22,10000,3400,0x6c8499);
      return;
    }
    const first=floor((X-range*(D+100))/68)-1,last=ceil((X+range*(D+100))/68)+1;
    for(let i=first;i<=last;i++){
      const x=i*68-1;
      for(let j=0;j<16;j++){
        ground(x-5.5+j*.70,B+.04,43,.39,2.91,0xf8ead8);
        ground(x-6.7,B+.032,30.1+j*.74,3.45,.35,0xf3f2df);
        ground(x+3.4,B+.032,30.1+j*.74,3.45,.35,0xecebdd);
        if(j<11)ground(x,B+.02,47+j*4,.11,2.45,0xf3bc64);
      }
      ground(x-6,B+.01,42,12,49,0x636779);
      for(let j=0;j<10;j++){
        ground(x+7.7+j*5.3,B+.014,33,3.9,.11,0xf8edd9);
        ground(x+7.7+j*5.3,B+.014,39,3.9,.11,0xf8edd9);
      }
      ground(x+7,B+.035,36,54,.11,0xf6ba56);ground(x+7,B+.035,36.2,54,.09,0xc78b3d);
      box(x+7.4,B,30,53,.18,.3,0xd1c9b1);box(x+7.4,B,42,53,.18,.3,0xd1c9b1);
      if(i%2===0){
        panel(x-8.3,B,42.5,5.82,5.95,'signal');
        panel(x+7,B,30.1,5.9,6.02,'signal',1,true);
        panel(x-7.3,B+4.2,42.45,2.5,.83,'top');
      }
      for(let j=0;j<5;j++){
        const z=49+j*5,u=x+(j%2?2.5:-2.7);
        box(u-.85,B+.07,z,1.8,1.22,3.6,0x293c51);
        panel(u-.92,B+.07,z-.02,1.84,1.59,'front'+mod(i+j,4));
        panel(x+(j%2?4.9:-5.5),B,44+6*j,.15,4.95,0x3a4c52);
      }
      for(let j=0;j<4;j++){
        const tx=x+8+15*j;
        panel(tx-4,B,44,8,7.27,'tree'+(6+mod(i+j,5)));
        panel(tx-8,B,68,14,13,'tree'+(6+mod(i-j,5)));
      }
    }
    // Teaming foot traffic, including small groups standing on the terrace.
    const radius=range*(D+53)+12;
    for(let dir=-1;dir<=1;dir+=2){
      const v=dir*(dir>0?1.28:1.07),mx=X-v*t;
      for(let i=floor((mx-radius)/3.42);i<=ceil((mx+radius)/3.42);i++){
        const k=i*2+(dir>0?1:0);
        const x=i*3.42+v*t+4.4*random(k,3)+.52*sin(.44*t+k);
        const z=(k%3===0?43.4:dir>0?24.34:25.6)+1.35*random(k,81);
        const h=(1.57+.28*random(k,45))*(mod(k,19)===1?.73:1);
        const step=floor(t*abs(v)*5.8+random(k,1)*6)%6;
        ground(x-.35,B+.035,z-.24,1.26,.68,0xad9f90);
        panel(x-h*.28,B+.02,z,h*.57,h,'p'+mod(k+800,26)+'_'+step,1,dir<0);
      }
    }
    for(let i=first*2;i<=last*2;i++)for(let j=0;j<9;j++){
      const x=i*34+7.3+(j>3?5:0)+.71*j+sin(i*91+j)*.48;
      const z=j>3?43.12+.43*random(i,j):24+.78*random(i,j);
      const h=1.57+.17*random(j,i);
      panel(x-h*.28,B+.03,z,h*.56,h,'p'+mod(i*9+78+2*j,26)+'_2',1,j%2===1);
    }
    for(let i=floor((X-radius)/12);i<=ceil((X+radius)/12);i++){
      const x=i*12;
      panel(x,0,22,12,B,'bank');panel(x,B,22.05,12,1.12,'rail');
      ground(x,B+.015,22.5,.05,7.35,0x998b85);
      for(let j=0;j<6;j++)ground(x+j*2,B+.022,22.5,.04,7.35,0xcabba9);
      if(i%2===0)panel(x-1.81,B,29.18,3.66,5.725,'lamp');
      if(i%3!==0&&abs(mod(x-203+170,340)-170)>7){
        box(x+.3,B,28.44,8.85,.36,.88,0x9a806f);
        panel(x+.24,B+.36,28.39,8.95,.87,'hedge');
      }
    }
    for(let i=floor((X-radius)/13.8);i<=ceil((X+radius)/13.8);i++){
      let x=i*13.8+2*random(i,301);
      if(i===0||i===1||i%8===5||abs(mod(x-203+170,340)-170)<6)continue;
      if(i===2)x=18.55;
      if(i===-1)x=-16.4;
      const w=7.3+2.8*random(i,55),z=27.3+random(i,34),id=mod(i+36,i%7===3?10:6);
      ground(x-w*.39,B+.034,z-.5,w*.86,1.72,0x9e9588);
      panel(x-w*.5,B+.05,z,w,w*.94,'tree'+id);
      if(id<6)for(let j=0;j<17;j++){
        const v=t*(.6+random(i,j))+.5*j,l=v%5.8;
        const xx=x+l*1.5+5*random(i,j+21)-2.5+.4*sin(v*2.9);
        const size=.1+random(j,i)*.095;
        panel(xx,8.72-l*1.08+.32*cos(1.67*v),21+5*random(i,j+61)-l*.7,size,size*(.55+.25*cos(v*3.3)),'petal');
      }
    }
    drive(t,radius);
    ground(X-700,B+.01,23.6,1400,.35,0xc49b65);
    ground(X-700,B,22,1400,8,0xe8dabe);
    ground(X-700,B,30,1400,12,0x656e7a);
    ground(X-700,B,42,1400,5,0xc0bbad);
    ground(X-700,B-.05,22,1400,150,0x616779);
    ground(X-5000,2.22,22,10000,3400,0x6c8499);
  }
  function vehicle(x,z,w,h,right,key){
    ground(x-w*.54,base+.06,z-.45,w*1.1,2.8,0x464e5c);
    panel(x-w*.5,base+.08,z,w,h,key,1,!right);
    const inset=h>2?.45:.78;
    ground(x-w*.5+inset,base+h-.15,z+.02,w-inset*2,h*.51,0xc3cfd2);
  }
  function drive(t,r){
    for(let dir=-1;dir<=1;dir+=2){
      const dx=dir>0?t*6.83:-t*8.4,mx=X-dx;
      for(let k=floor((mx-r)/37)-1;k<=ceil((mx+r)/37);k++){
        const x=k*37+dx;
        if(dir>0){
          if(k%2===0)vehicle(x-8,38.12,10.9,3.27,true,'bus'+mod(k/2,3));
          else vehicle(x-7,37.4,4.12,1.69,true,'car'+mod(k,8));
          vehicle(x+8.7,37.75,4.3,1.74,true,'car'+mod(k+2,8));
        }else{
          vehicle(x+1.7,32.31,4.55,1.89,false,'car'+mod(k,8));
          if(mod(k,3)===2)vehicle(x+18,32.78,10.6,3.2,false,'bus'+mod(floor(k/3)+1,3));
          else vehicle(x+17.3,32.16,4.35,1.72,false,'car'+mod(k+5,8));
        }
      }
    }
  }
  // Mirror just the visible quay. Ripples are anchored to the river so the
  // highlights move with the water as the camera overtakes a ferry.
  const period=4096/(2*Math.PI),wave=Float32Array.from({length:4096},(_,i)=>sin(i/period));
  function river(){
    const line=horizon+Y*F/(D+22),first=max(1,round(line)),t=clock;
    if(first>=height+height*.24)return;
    const sea=solid(0x24849c),foam=solid(0xe6fff1);
    const r=sea&255,g=sea>>>8&255,b=sea>>>16&255;
    for(let y=first;y<height;y++){
      const inv=(y+.5-horizon)/(Y*F),scale=F*inv,z=1/inv-D;
      const xx=X-ox/scale,da=1.28*period/scale,db=.59*period/scale,dc=2.07*period/scale;
      let a=(xx*1.28+z*5+t*2.6)*period,beta=(xx*.59+z*3.29-t)*period,gamma=(xx*2.07+z*7.2+t*2.07)*period;
      const offset=2*line-y,amp=2+(y-first)*.028;
      for(let x=0;x<width;x++,a+=da,beta+=db,gamma+=dc){
        const i=y*width+x;
        const q=wave[a&4095]+.53*wave[beta&4095]+.48*wave[gamma&4095];
        const sy=max(0,min(first-1,round(offset+amp*q)));
        const col=px[sy*width+min(width-1,max(0,x+round(q*5)))]||sea;
        px[i]=q>1.86?foam:rgba(.57*r+.43*(col&255)+q*10,.57*g+.43*(col>>8&255)+q*13,.57*b+.43*(col>>16&255)+q*14);
        depthMap[i]=inv;
      }
    }
    for(let type=0;type<2;type++){
      const start=type?100+t*4.2:158-t*4.3,z=type?-2.2:11.4;
      const w=type?16.8:21.8,h=w*.20,sign=type?-1:1;
      const spacing=type?253:227,span=(D+z)*range+w+15;
      for(let i=ceil((X-span-start)/spacing);i<=floor((X+span-start)/spacing);i++){
        const x=start+i*spacing;
        panel(x-w*.5,-.073*h+.025*sin(t*2.3+i),z,w,h,'boat'+type,1,!type);
        ground(x-.35*w,h*.61,z,w*.65,.125*w,0xe8e5dd);
        for(let j=0;j<65;j++){
          const u=random(j+8,4),p=x+sign*(w*.4+u*12.8);
          ground(p-.5,.06,z-.2-u*(.34+2.5*random(j,2)),.3+random(j,4)*1.28,.055+.1*abs(sin(j+2.1*t)),j%3?0xb9e8df:0x6bbbcb);
        }
      }
    }
  }
  // The deck runs into the screen along a cross street. Raise the centre
  // above the shipping lane. Draw each side against the same depth buffer.
  function bridge(){
    if(horizon+(Y-11)*F/(D+42)>height)return;
    const r=range*(D+30)+9,w=9.6;
    for(let id=ceil((X-r-203)/340);id<=floor((X+r-203)/340);id++){
      const x=203+340*id;
      const level=z=>z>22?max(2.44,3.9-(z-22)*.185):min(7.7,3.9+(22-z)*.11);
      for(let j=0;j<100;j++){
        const z=28-2*j;if(z+D<1)break;
        const y=level(z);
        if(horizon+(Y-13)*F/(D+z+2)>height)break;
        box(x-w*.5,y-1.2,z,w,1.2,2.03,0x94362c,0xa2392b,0x505967);
        if(j%2===1)ground(x-.07,y+.04,z,.14,1.96,0xffde8b);
        for(let dir=-1;dir<=1;dir+=2){
          const u=x+dir*w*.49;
          box(u-.18,y-.06,z,.36,1,2.03,0xcd492e,0xbc4631,0xffae70);
          ground(u-dir*1.14,y+.035,z,.12,2.01,0xffeed6);
          panel(u-.065,y+.9,z,.13,.54,0x4b2c37);
          side(u,y+1.34,z,2.04,.15,0xab3c2a,1);
          if(j%6===4)panel(u-1,y+1,z,1.95,4.2,'lamp');
        }
        if(j%18===12)box(x-w*.45,0,z,w*.9,y-1.1,2.25,0x96877c);
      }
      box(x-w*.52,0,21.6,w*1.04,3.85,3.8,0x928077);
      for(let dir=-1;dir<=1;dir+=2){
        const lane=x+dir*2,delta=dir*clock*6.1;
        for(let k=floor((-D+1-delta)/21);k<=ceil((31-delta)/21);k++){
          const z=k*21+delta;
          if(z+D<1||z>28)continue;
          const y=level(z),car=mod(k+dir,4);
          box(lane-.86,y+.15,z,1.72,.59,4.25,0x475567);
          box(lane-.81,y+.73,z+.63,1.62,.7,2.65,0x264353,0x264353,[0xe2e4d7,0x308bb0,0xffcd37,0xa5a8a6][car]);
          panel(lane-1,y,z-.02,2,1.66,'front'+car);
        }
      }
    }
  }

  let tick=0,active=false,previousPlay=false,stillKey='';
  function update(urban,playing,dt,still){
    if(!urban){active=false;return}
    if(!active||playing&&!previousPlay)tick=0;
    else if(!still)tick+=min(.05,max(0,dt));
    active=true;previousPlay=playing;
  }
  function render(c,w,h,alt,t,s,still=false){
    if(!ready()||alt>=2050||!w||!h)return false;
    light(s);
    const key=still?[w,h,alt,lighting].join('/'):null;
    if(!key||key!==stillKey){
      camera(w,h,alt,t,still);
      street();city();river();bridge();
      raster.putImageData(image,0,0);
      stillKey=key;
    }
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(surface,0,0);c.restore();
    return true;
  }
  function scene(c,w,h,alt,s,still){return render(c,w,h,alt,tick,s,still)}
  function close(alt){return 1-smooth(0,640,alt)}
  let cardObserver=null,cardTop=.45,currentScale=0;
  function framing(near,playing,dt){
    if(!playing)return {zoom:1+1.37*near,centre:.275};
    if(!cardObserver&&window.ResizeObserver){
      const card=document.querySelector('#game .question-card');
      if(card){
        cardObserver=new ResizeObserver(()=>{
          const r=card.getBoundingClientRect();
          if(r.height&&r.top>0)cardTop=r.top/innerHeight;
        });
        cardObserver.observe(card);
      }
    }
    const top=(max(12,min(36,innerHeight*.04))+68)/innerHeight;
    const gap=max(.08,cardTop-top-.012);
    const fit=max(1,min(2.37,gap/(25*min(W/H*.0032,.0057))));
    currentScale=currentScale?currentScale+(fit-currentScale)*min(1,dt*8):fit;
    const centre=min(.34,max(.25,top+gap*.55));
    return {zoom:1+(currentScale-1)*near,centre};
  }
  function preview(c,t,w,h,s,alt){
    if(!ready())return;
    const sky=c.createLinearGradient(0,0,0,h*.45);
    sky.addColorStop(0,s.night?'#0a172b':s.dusk?'#845674':'#70bde4');
    sky.addColorStop(1,s.night?'#35496d':s.dusk?'#ffbb88':'#fff0cc');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    render(c,w,h,alt,t,s);
  }
  function sky(c,w,h,s,alt){
    const a=s.day*(1-s.cover)*(1-s.dusk)*(1-s.dawn)*(1-smooth(640,1650,alt));
    if(a<.01)return;
    const grad=c.createLinearGradient(0,0,0,h*.43);
    grad.addColorStop(0,'#79c4e9');grad.addColorStop(.52,'#b7e2eb');grad.addColorStop(1,'#ffefd0');
    c.save();c.globalAlpha=a;c.fillStyle=grad;c.fillRect(0,0,w,h);c.restore();
  }

  const planeCanvas=document.createElement('canvas'),edgeCanvas=document.createElement('canvas');
  const pc=planeCanvas.getContext('2d'),ec=edgeCanvas.getContext('2d');
  function plane(c,x,y,t,near,pitch,roll,yaw,force,profile,pulse,zoom=1+1.37*near){
    // Ease into the close-up. In the game, the visible horizon for banking
    // ends at the HUD above and at the question card below.
    const playing=document.body.dataset.screen==='game';
    const closeBank=playing?.039*Math.tanh(5*roll)-.05-.05*pulse:roll*.42-.085-.051*pulse;
    const bank=roll*(1-near)+near*closeBank;
    const nose=pitch+.029*near+.063*pulse*near;
    const angle=yaw*(1-profile*.85)+near*(.36+.08*pulse);
    if(planeCanvas.width!==W||planeCanvas.height!==H){
      planeCanvas.width=edgeCanvas.width=W;planeCanvas.height=edgeCanvas.height=H;
      pc.imageSmoothingEnabled=ec.imageSmoothingEnabled=false;
    }
    const saved=ctx;
    pc.clearRect(0,0,W,H);pc.save();
    try{
      ctx=pc;
      glider(round(x),round(y),t,nose,bank,angle,force,profile,zoom,true);
    }finally{ctx=saved;pc.restore()}
    // One native pixel of outline for the white wings against bright windows.
    ec.clearRect(0,0,W,H);ec.drawImage(planeCanvas,0,0);
    ec.globalCompositeOperation='source-in';ec.fillStyle='#13283b';ec.fillRect(0,0,W,H);
    ec.globalCompositeOperation='source-over';
    c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.84;
    c.drawImage(edgeCanvas,-1,0);c.drawImage(edgeCanvas,1,0);
    c.drawImage(edgeCanvas,0,-1);c.drawImage(edgeCanvas,0,1);
    c.globalAlpha=1;c.drawImage(planeCanvas,0,0);c.restore();
  }
  // The viewer drives the same flight renderer, but without a live question.
  function showFlight(c,t,w,h,s,alt,auto){
    const q=auto?t%18:t;
    if(auto)alt=640*(smooth(2.5,12.5,q)-smooth(14,18,q));
    const near=close(alt),rise=auto?sin(Math.PI*smooth(2.2,12.3,q)):0;
    preview(c,t,w,h,s,alt);
    plane(c,w*(.49-.05*(1-near)),h*(.343+.11*near)-h*.026*rise,t,
          near,.018*sin(1.87*q)+.17*rise,.082*sin(q*1.94)-.085*rise,
          .04*sin(q*1.95),.21+.5*rise,0,rise);
  }
  return {version,update,scene,render,preview,close,framing,ready,sky,plane,showFlight};
})();
