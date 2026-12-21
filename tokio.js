/* Windillion 0.4.32 – Tokyo (Sumida to Greater Tokyo, Tokyo Bay & Mount Fuji).
 * Same camera, pixel art and scene in game and viewer.
 * X follows the Sumida river, y is altitude above water, z measures distance across.
 * Close-up Sumida Z-buffer transitions continuously into curved earth Greater Tokyo,
 * Tokyo Bay, stationary skyline clusters, Kanto mountains & Mount Fuji up to 32,000 m.
 */
window.Tokio048 = (() => {
  'use strict';
  const version = '0.4.8', revision = '0.4.32', base = 2.4, R2 = 12742000;
  const {min,max,sin,cos,abs,round,floor,ceil,exp,sqrt,PI} = Math;
  const mod = (x,n) => ((x%n)+n)%n;
  const sat = x => min(1,max(0,x));
  function smooth(a,b,x){x=sat((x-a)/(b-a));return x*x*(3-2*x)}
  function random(x,y=0){
    let a=Math.imul(x,392119031)+Math.imul(y,1234567)+163|0;
    a=Math.imul(a^(a>>>15),0x7feb352d);
    a=Math.imul(a^(a>>>13),0x846ca68b);
    return ((a^(a>>>16))&65535)/65536;
  }
  // Only decode the sprite bank if the city is selected. The LZ4 block is
  // local to this build, including the Japanese lettering and walking poses.
  const atlas = Object.create(null);
  let palette = null, failed = false;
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
    const n=round((s.night||0)*24),c=round((s.cover||0)*18),w=round(((s.dusk||0)+.58*(s.dawn||0))*(s.warm??1)*16);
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

  // --- Stationary Far World Data (Greater Tokyo Ward Grid, Tokyo Bay, Skyline Clusters, Kanto & Mt. Fuji) ---
  let farWorld=null;
  function buildMips(base,size){
    const mips=[base];
    let cur=base,s=size;
    while(s>64){
      const ns=s>>1,next=new Uint32Array(ns*ns);
      for(let y=0;y<ns;y++)for(let x=0;x<ns;x++){
        const i=(y*2)*s+x*2;
        const c0=cur[i],c1=cur[i+1],c2=cur[i+s],c3=cur[i+s+1];
        const r=((c0&255)+(c1&255)+(c2&255)+(c3&255))>>2;
        const g=(((c0>>8)&255)+((c1>>8)&255)+((c2>>8)&255)+((c3>>8)&255))>>2;
        const b=(((c0>>16)&255)+((c1>>16)&255)+((c2>>16)&255)+((c3>>16)&255))>>2;
        const a=max((c0>>>24),(c1>>>24),(c2>>>24),(c3>>>24)); // preserve emissive night-light tag in alpha byte
        next[y*ns+x]=((a<<24)|(b<<16)|(g<<8)|r)>>>0;
      }
      mips.push(next);cur=next;s=ns;
    }
    return mips;
  }

  function makeFarWorld(){
    const mNoise=new Float32Array(65536);
    for(let i=0;i<65536;i++)mNoise[i]=random(i,719)*2-1;
    function f2(x,y,size){
      const a=x/size,b=y/size,ix=floor(a),iy=floor(b),fx=a-ix,fy=b-iy;
      const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
      const k00=(ix&255)+((iy&255)<<8),k10=((ix+1)&255)+((iy&255)<<8);
      const k01=(ix&255)+(((iy+1)&255)<<8),k11=((ix+1)&255)+(((iy+1)&255)<<8);
      return (mNoise[k00]*(1-ux)+mNoise[k10]*ux)*(1-uy)+(mNoise[k01]*(1-ux)+mNoise[k11]*ux)*uy;
    }

    // 1. Stationary Tokyo Urban Ward Grid (1024x1024, 1 texel = 10 m => 10.24 km tile)
    // Alpha channel stores night-light class: 0=dark/park, 1=residential glow, 2=avenue amber, 3=neon/office bright
    const S=1024,urban=new Uint32Array(S*S);
    const roofPal=[
      [152,158,168],[132,140,152],[168,166,158],[144,136,134],
      [118,128,144],[176,174,166],[124,132,140],[158,148,138]
    ];
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){
      const aveX=(i&63)<3,aveY=(j&63)<3;
      const minorX=(i&15)===0,minorY=(j&15)===0;
      const bx=i>>4,by=j>>4,bid=bx*73+by*311+13;
      // Organic jagged-edged Tokyo parks (Imperial Palace moat, Yoyogi, Ueno)
      const parkNoise=f2(i,j,72)+.45*f2(i+23,j+47,22)+.22*f2(i+7,j+13,8);
      const isPark=parkNoise>.68&&!aveX&&!aveY;
      // Meandering Arakawa / Sumida urban river channel
      const rivX=680+54*sin(j*PI/256+.6)+22*cos(j*PI/128)+14*f2(i,j,32);
      const isRiver=abs(i-rivX)<11;
      let r,g,b,lit=0;
      if(isRiver){
        const edge=abs(i-rivX)>8.5;
        const n=(random(i,j)-.5)*10;
        r=(edge?138:44)+n;g=(edge?144:106)+n;b=(edge?150:136)+n;lit=0;
      }else if(isPark){
        const n=random(i,j)*20;
        r=54+n;g=96+n*1.1;b=56+n*.7;lit=0;
      }else if(aveX||aveY){
        // Major Tokyo arterial avenues with pinpoint sodium streetlamps
        const n=(random(i,j)-.5)*10;
        r=88+n;g=94+n;b=106+n;
        lit=((i+j)&3)===0?2:0;
      }else if(minorX||minorY){
        r=98;g=102;b=112;lit=random(i,j)>.82?1:0;
      }else{
        const rc=roofPal[floor(random(bid,5)*roofPal.length)];
        const n=(random(i,j)-.5)*18;
        const hub=f2(i+19,j+41,64)>0.22;
        r=rc[0]+n+(hub?10:0);g=rc[1]+n+(hub?12:0);b=rc[2]+n+(hub?16:0);
        const lr=random(i*3+7,j*5+11);
        // Sparkling pinpoint city lights (majority dark indigo roofs so night reads like constellations!)
        lit=hub?(lr>.76?3:lr>.52?2:lr>.30?1:0):(lr>.86?2:lr>.62?1:0);
      }
      urban[j*S+i]=((lit<<24)|(channel(b)<<16)|(channel(g)<<8)|channel(r))>>>0;
    }
    const urbanMips=buildMips(urban,S);

    // 2. Stationary Macro Kanto Plain + Tokyo Bay Map (512x512, 1 texel = 250 m => 128 km basin)
    // j = distance away from Sumida corridor (0..128 km), i = along flight direction (X = 0 maps to i = 128)
    const M=512,macro=new Uint32Array(M*M);
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){
      const n0=f2(i,j,40),n1=f2(i+17,j+29,14),n2=f2(i+5,j+53,5);
      // Tokyo Bay clearly visible sweeping right-of-center from 6.5 km to 36 km (j = 26..144)
      const bayCenterX=178+26*sin(j*PI/120+.3);
      const bayWidth=34+36*smooth(20,90,j)*(1-smooth(118,162,j));
      const bayMask=smooth(18,30,j)*(1-smooth(136,162,j))*(1-smooth(bayWidth*.55,bayWidth,abs(i-bayCenterX)+10*n0));
      // Winding Arakawa & Tama rivers draining into Tokyo Bay
      const arakawa=abs(i-(118+22*sin(j*PI/75)+8*n1));
      const tama=abs(j-(46+14*sin(i*PI/128+1.1)+6*n1));
      const isRiver=(arakawa<2.2&&j<105)||(tama<1.8&&i<165);
      // Reclaimed Odaiba / Toyosu rectangular port islands inside Tokyo Bay
      const isOdaiba=bayMask>.52&&j>28&&j<56&&((i&7)>1&&(i&7)<6)&&((j&7)>1&&(j&7)<6)&&random(i>>3,j>>3)>.35;
      // Rainbow Bridge / Tokyo Bay Aqua-Line crossing
      const isBridge=bayMask>.48&&abs(j-62)<1.15&&abs(i-bayCenterX)<bayWidth*.85;

      let r,g,b,lit=0;
      const spark=random(i*17+3,j*29+11);
      if(isBridge){
        r=194;g=200;b=210;lit=2;
      }else if(isOdaiba){
        r=154+n2*12;g=158+n2*12;b=168+n2*12;lit=spark>.45?3:1;
      }else if(bayMask>.52){
        // Deep shimmering Tokyo Bay harbor water
        const depthFade=smooth(.52,.92,bayMask);
        r=30-depthFade*8+n2*5;g=84-depthFade*14+n2*7;b=130-depthFade*10+n2*9;
        if(random(i*13,j*19)>.991){r=202;g=230;b=240;}
        lit=0;
      }else if(isRiver){
        r=44+n2*6;g=104+n2*8;b=138+n2*8;lit=0;
      }else{
        // Urban core fades into suburban Kanto & green mountain foothills beyond j > 155 (~38 km)
        const urbanDensity=1-smooth(92,195,j+24*n0);
        if(urbanDensity>.32){
          const hub=n1>.24;
          r=132+n1*18+n2*10+(hub?16:0);
          g=136+n1*16+n2*10+(hub?14:0);
          b=148+n1*16+n2*10+(hub?16:0);
          // Crisp arterial expressways & pinpoint hub constellations (NO solid cream blobs!)
          const hwy=((i+j)&31)===0||((i-j)&31)===0;
          lit=hwy?(spark>.25?2:1):hub?(spark>.70?3:spark>.46?2:spark>.22?1:0):(spark>.82?2:spark>.58?1:0);
        }else if(urbanDensity>.08){
          r=98+n1*22+n2*9;g=118+n1*18+n2*9;b=104+n1*16+n2*8;
          lit=spark>.78?1:0;
        }else{
          // Lush green Kanto foothills approaching Chichibu / Tanzawa / Fuji
          r=66+n1*16+n2*8;g=102+n1*18+n2*8;b=74+n1*12+n2*6;
          lit=0;
        }
      }
      macro[j*M+i]=((lit<<24)|(channel(b)<<16)|(channel(g)<<8)|channel(r))>>>0;
    }
    const macroMips=buildMips(macro,M);

    // 3. Stationary Distant Skyline Clusters (Shinjuku, Marunouchi, Shiodome, Odaiba + Tokyo Tower)
    const clusterPeriod=14000;
    const clusters=[
      {wx:1650,d:2150,w:960,count:24,maxH:245,tower:false},   // Shinjuku-style dense glass towers
      {wx:4600,d:3450,w:1180,count:28,maxH:220,tower:true},   // Minato / Tokyo Tower landmark!
      {wx:8100,d:2650,w:920,count:22,maxH:205,tower:false},   // Marunouchi / Tokyo Station cluster
      {wx:11500,d:4800,w:1350,count:24,maxH:190,tower:false}, // Shinagawa / Bayfront towers
      {wx:3100,d:7600,w:1750,count:24,maxH:215,tower:false},  // Far Ikebukuro / Shibuya skyline
      {wx:9700,d:10600,w:2100,count:22,maxH:200,tower:false}  // Far Yokohama / Bay horizon hub
    ];

    // 4. Stationary Kanto Mountain Ranges & Iconic Mount Fuji 3D Relief (34 km .. 256 km)
    // 240 smooth logarithmic depth rows evaluated with 100% seamless periodic isotropic world-km noise!
    const RL=2048,RMask=RL-1,RRows=240,periodX=160000;
    const dist=new Float32Array(RRows);
    const elev=new Uint16Array(RRows*RL);
    const mat=new Uint8Array(RRows*RL); // 0=kanto foothills, 1=chichibu/tanzawa ridges, 2=Mount Fuji!
    function f2p(x,y,size){
      const a=x/size,b=y/size,ix=floor(a),iy=floor(b),fx=a-ix,fy=b-iy;
      const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
      const pm=((256/size)|0)-1;
      const x0=ix&pm,x1=(ix+1)&pm,y0=iy&255,y1=(iy+1)&255;
      const k00=x0+(y0<<8),k10=x1+(y0<<8),k01=x0+(y1<<8),k11=x1+(y1<<8);
      return (mNoise[k00]*(1-ux)+mNoise[k10]*ux)*(1-uy)+(mNoise[k01]*(1-ux)+mNoise[k11]*ux)*uy;
    }
    for(let j=0;j<RRows;j++){
      const distM=34000*exp(j*.00845); // 34 km .. 256 km (cleanly behind Tokyo Bay shoreline!)
      dist[j]=distM;
      const zKm=distM*.001;
      const fChichibu=smooth(34000,50000,distM)*(1-smooth(84000,116000,distM));
      const fFarAlps=smooth(78000,118000,distM);
      // Iconic Mount Fuji at stationary distance D = 92 km, framed right-of-center (wx ≈ +10 km)
      const fujiZ=max(0,1-abs(distM-92000)/19500);
      for(let i=0;i<RL;i++){
        const xKm=i*periodX/(RL*1000); // isotropic world km (0..160 km => xKm*1.6 in [0, 256))
        const n0=f2p(xKm*1.6,zKm*1.6,32);      // 20 km broad mountain massifs (100% seamless!)
        const n1=f2p(xKm*1.6+29,zKm*1.6+11,16);// 10 km shoulders
        const n2=f2p(xKm*1.6+7,zKm*1.6+3,8);   // 5 km detail
        const mBroad=.5+.5*n0,mRid=1-abs(n1);
        let h=0,kind=0;
        if(fChichibu>0){
          const ch=max(0,(240+680*mBroad+340*mRid*mBroad+130*n1+35*n2)*fChichibu);
          if(ch>h){h=ch;kind=ch>580?1:0;}
        }
        if(fFarAlps>0){
          const massif=max(0,.42+.58*f2p(xKm*1.6+67,zKm*1.6+23,32));
          const ah=max(0,(440+1360*massif*mRid+420*n0+180*n1+55*n2)*fFarAlps);
          if(ah>h){h=ah;kind=1;}
        }
        if(fujiZ>0){
          // Iconic sweeping concave volcanic silhouette of Mount Fuji (3,776 m)
          let dx=abs(i-128);if(dx>RL*.5)dx=RL-dx;
          const r=sqrt((dx/168)**2+((1-fujiZ)*1.02)**2);
          if(r<1.06){
            const q=sat(1-r/1.06);
            const cone=3776*(q<.83?pow(q/.83,1.48):1-(1-(q-.83)/.17)*.02);
            const gully=(n1*36+n2*16)*(1-q*.72);
            const fh=max(0,cone+gully);
            if(fh>h){h=fh;kind=2;}
          }
        }
        if(h<22)h=0;
        elev[j*RL+i]=min(3900,max(0,round(h)));
        mat[j*RL+i]=kind;
      }
    }
    return {urbanMips,macroMips,clusterPeriod,clusters,RL,RMask,RRows,periodX,dist,elev,mat};
  }
  const pow=Math.pow;
  function getFarWorld(){
    if(!farWorld)farWorld=makeFarWorld();
    return farWorld;
  }

  const surface=document.createElement('canvas');
  const raster=surface.getContext('2d',{alpha:true});
  let width,height,image,px,depthMap,roofline,farOcc,ox,horizon,horizonCurve,F,D,X,Y,clock,range,altCur=0;
  function camera(w,h,alt,t,still=false){
    if(w!==width||h!==height){
      surface.width=width=w;surface.height=height=h;
      image=raster.createImageData(w,h);px=new Uint32Array(image.data.buffer);
      depthMap=new Float32Array(w*h);roofline=new Int32Array(w);farOcc=new Int32Array(w);
    }
    px.fill(0);depthMap.fill(0);roofline.fill(height);farOcc.fill(height);
    clock=still?0:t;
    altCur=max(0,alt);
    const climb=smooth(0,640,altCur),pull=smooth(0,350,altCur);
    const farBlend=smooth(160,960,altCur);
    // Smooth horizontal chase camera: preserves exact Sumida close-up at 0 m,
    // transitions seamlessly into WindClouds' exact earth-curvature camera (mid = .25*h, focus = min(.96*w, 1.71*h)).
    const unit=min(h/486,max(w/556,h/626));
    const vFocus=min(.96*w,1.71*h);
    const fNear=(750-70*pull-111*climb)*unit;
    ox=w/2;
    F=fNear*(1-farBlend)+vFocus*farBlend;
    D=(11.8+5.5*(1-pull)+43*pull+31*climb)*(1-farBlend)+12*farBlend;
    // Stationary world coordinates along the Sumida corridor (metres)
    X=22.5*clock+6*smooth(2,5,clock);
    range=width/(2*F);
    Y=10.67+.15*sin(2.08*clock)*(1-climb)+altCur;
    let midNear=h*(.427-.066*pull-.055*climb);
    if(w/h<1.14)midNear+=.11*h*(1-climb)*(1-w/h/1.14);
    horizon=midNear*(1-farBlend)+h*.25*farBlend;
    const eyeH=max(1.5,Y);
    horizonCurve=horizon+F*2*sqrt(R2*eyeH)/R2;
  }

  // Select a whole hand-sized pixel from a smaller sprite at long range.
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
    const sunL=street?1:.82+random(n,4)*.17;
    const stories=z>128&&h>40?min(6,max(2,floor(h/w))):1;
    const step=h/stories;
    for(let j=0;j<stories;j++){
      const cut=n%3===1&&j>0?w*(j===stories-1?.10:j*.012):0;
      box(x+cut,floorY+j*step,z,w-2*cut,step,len,face,wall,roof,sunL);
    }
    if(street&&altCur<420){
      box(x,base,z-.13,w,5.42,len+.18,0x746859,wall);
      for(let j=0;j<2;j++)panel(x+j*w/2,base,z-.24,w/2,5.38,'shop'+((n+j*5)%18));
      box(x-.1,base+5.32,z-.5,w+.2,.21,len,0xdecfb7);
      if(h>8)box(x+(n%2?w-2.45:.35),base+5.57,z-.88,2.23,min(9.8,h-.5),.98,'sign'+(n%18),0x25465a,0x758897);
    }
    if(z>440||altCur>480||horizon+(Y-top-14)*F/(D+z)>height+36)return;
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
    if(altCur>2400)return;
    const tower=687+3100*round((X-687)/3100);
    // Keep iconic Tokyo Skytree visible well into mid-altitude climb!
    panel(tower-39,0,1250,78,380,'skytree',1,false,325);
    if(altCur>1650)return;
    const road=floor((X+1)/68), reach=ceil((D+73)*range/68)+1;
    if(altCur<900){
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
    }
    const maxRow=altCur>850?12:15;
    for(let row=0;row<maxRow;row++){
      const z0=row<2?77+row*33:row<12?154+(row-2)*76:1070+(row-12)*320;
      const span=row<2?21:row<5?30:row<12?43:66;
      const rSpan=(D+z0+span*1.75)*range;
      const offset=random(row,27)*span;
      const first=floor((X-rSpan-offset)/span)-1,last=ceil((X+rSpan-offset)/span);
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
    if(altCur>680)return;
    const B=base,t=clock;
    if(horizon+(Y-13)*F/(D+72)>height)return;
    const first=floor((X-range*(D+100))/68)-1,last=ceil((X+range*(D+100))/68)+1;
    const micro=altCur<240;
    for(let i=first;i<=last;i++){
      const x=i*68-1;
      if(micro){
        for(let j=0;j<16;j++){
          ground(x-5.5+j*.70,B+.04,43,.39,2.91,0xf8ead8);
          ground(x-6.7,B+.032,30.1+j*.74,3.45,.35,0xf3f2df);
          ground(x+3.4,B+.032,30.1+j*.74,3.45,.35,0xecebdd);
          if(j<11)ground(x,B+.02,47+j*4,.11,2.45,0xf3bc64);
        }
        for(let j=0;j<10;j++){
          ground(x+7.7+j*5.3,B+.014,33,3.9,.11,0xf8edd9);
          ground(x+7.7+j*5.3,B+.014,39,3.9,.11,0xf8edd9);
        }
      }
      ground(x-6,B+.01,42,12,49,0x636779);
      ground(x+7,B+.035,36,54,.11,0xf6ba56);ground(x+7,B+.035,36.2,54,.09,0xc78b3d);
      box(x+7.4,B,30,53,.18,.3,0xd1c9b1);box(x+7.4,B,42,53,.18,.3,0xd1c9b1);
      if(micro&&i%2===0){
        panel(x-8.3,B,42.5,5.82,5.95,'signal');
        panel(x+7,B,30.1,5.9,6.02,'signal',1,true);
        panel(x-7.3,B+4.2,42.45,2.5,.83,'top');
      }
      if(micro){
        for(let j=0;j<5;j++){
          const z=49+j*5,u=x+(j%2?2.5:-2.7);
          box(u-.85,B+.07,z,1.8,1.22,3.6,0x293c51);
          panel(u-.92,B+.07,z-.02,1.84,1.59,'front'+mod(i+j,4));
          panel(x+(j%2?4.9:-5.5),B,44+6*j,.15,4.95,0x3a4c52);
        }
      }
      for(let j=0;j<4;j++){
        const tx=x+8+15*j;
        panel(tx-4,B,44,8,7.27,'tree'+(6+mod(i+j,5)));
        panel(tx-8,B,68,14,13,'tree'+(6+mod(i-j,5)));
      }
    }
    const radius=range*(D+53)+12;
    if(micro){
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
    }
    for(let i=floor((X-radius)/12);i<=ceil((X+radius)/12);i++){
      const x=i*12;
      panel(x,0,22,12,B,'bank');panel(x,B,22.05,12,1.12,'rail');
      if(micro){
        ground(x,B+.015,22.5,.05,7.35,0x998b85);
        for(let j=0;j<6;j++)ground(x+j*2,B+.022,22.5,.04,7.35,0xcabba9);
        if(i%2===0)panel(x-1.81,B,29.18,3.66,5.725,'lamp');
        if(i%3!==0&&abs(mod(x-203+170,340)-170)>7){
          box(x+.3,B,28.44,8.85,.36,.88,0x9a806f);
          panel(x+.24,B+.36,28.39,8.95,.87,'hedge');
        }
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
      if(micro&&id<6)for(let j=0;j<17;j++){
        const v=t*(.6+random(i,j))+.5*j,l=v%5.8;
        const xx=x+l*1.5+5*random(i,j+21)-2.5+.4*sin(v*2.9);
        const size=.1+random(j,i)*.095;
        panel(xx,8.72-l*1.08+.32*cos(1.67*v),21+5*random(i,j+61)-l*.7,size,size*(.55+.25*cos(v*3.3)),'petal');
      }
    }
    if(altCur<360)drive(t,radius);
    ground(X-700,B+.01,23.6,1400,.35,0xc49b65);
    ground(X-700,B,22,1400,8,0xe8dabe);
    ground(X-700,B,30,1400,12,0x656e7a);
    ground(X-700,B,42,1400,5,0xc0bbad);
    ground(X-700,B-.05,22,1400,150,0x616779);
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

  // Sumida River with ripples & reflections (bounded to true Sumida river channel width!)
  const period=4096/(2*PI),wave=Float32Array.from({length:4096},(_,i)=>sin(i/period));
  function river(){
    if(altCur>680)return;
    const lineY=horizon+Y*F/(D+22),first=max(1,round(lineY)),t=clock;
    if(first>=height)return;
    const sea=solid(0x24849c),foam=solid(0xe6fff1);
    const r=sea&255,g=sea>>>8&255,b=sea>>>16&255;
    for(let y=first;y<height;y++){
      const inv=(y+.5-horizon)/(Y*F),scale=F*inv,z=1/inv-D;
      // Only fill the real Sumida river channel (near bank is at z = -150 m)
      if(z<-150)break;
      const xx=X-ox/scale,da=1.28*period/scale,db=.59*period/scale,dc=2.07*period/scale;
      let a=(xx*1.28+z*5+t*2.6)*period,beta=(xx*.59+z*3.29-t)*period,gamma=(xx*2.07+z*7.2+t*2.07)*period;
      const offset=2*lineY-y,amp=2+(y-first)*.028;
      for(let x=0;x<width;x++,a+=da,beta+=db,gamma+=dc){
        const i=y*width+x;
        const q=wave[a&4095]+.53*wave[beta&4095]+.48*wave[gamma&4095];
        const sy=max(0,min(first-1,round(offset+amp*q)));
        const col=px[sy*width+min(width-1,max(0,x+round(q*5)))]||sea;
        px[i]=q>1.86?foam:rgba(.57*r+.43*(col&255)+q*10,.57*g+.43*(col>>8&255)+q*13,.57*b+.43*(col>>16&255)+q*14);
        depthMap[i]=inv;
      }
    }
    if(altCur<380){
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
  }
  function bridge(){
    if(altCur>420)return;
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

  // --- Continuous V0.4.32 Greater Tokyo, Tokyo Bay, Skyline Clusters, Kanto Mountains & Mount Fuji ---
  function farTokyo(){
    const fw=getFarWorld();
    const eyeH=max(1.5,Y);
    const limitDist=sqrt(R2*eyeH);
    const yStart=max(0,floor(horizonCurve));
    const hazeR=25+135*sun+64*warm,hazeG=47+147*sun+12*warm,hazeB=77+144*sun-32*warm;
    const nightGlow=sat((dark-.08)/.65+warm*.28);
    const lightR=.26+.74*sun+.18*warm,lightG=.33+.67*sun-.04*warm,lightB=.50+.50*sun-.14*warm;

    // 1. Stationary Far Skyline Clusters (Shinjuku, Minato/Tokyo Tower, Marunouchi, Bayfront)
    // Drawn into depthMap behind close-up Sumida buildings, occluding the ground & mountains behind them.
    if(altCur<12000){
      const blink=sin(clock*3.4)>0;
      const periodC=fw.clusterPeriod;
      for(const cl of fw.clusters){
        const dM=cl.d+D;
        if(dM>limitDist)continue;
        const k=F/dM;
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        if(baseY-cl.maxH*k>=height||baseY<0)continue;
        const inv=1/dM;
        const fog=smooth(2400,62000+altCur*2.8,dM)*.78;
        const invFog=1-fog;
        const spanX=(width*.5)/k+cl.w;
        const p0=floor((X-spanX-cl.wx)/periodC),p1=ceil((X+spanX-cl.wx)/periodC);
        for(let p=p0;p<=p1;p++){
          const cx=cl.wx+p*periodC;
          for(let b=0;b<cl.count;b++){
            const seed=p*919+b*37+cl.d;
            const off=(b/(cl.count-1)-.5)*cl.w+(random(seed,1)-.5)*28;
            const bw=26+random(seed,2)*46;
            const distFromCore=abs(off)/(cl.w*.55);
            const bh=max(26,cl.maxH*(1-.55*distFromCore*distFromCore)*(.55+.45*random(seed,3)));
            const bx=cx+off;
            const left=ox+(bx-bw*.5-X)*k;
            const x0=max(0,round(left)),x1=min(width,round(left+bw*k));
            if(x0>=x1)continue;
            const latDrop=((x0+x1)*.5-ox)**2*dM/(R2*F);
            const y1=min(height,round(baseY+latDrop));
            const y0=max(0,round(baseY+latDrop-bh*k));
            if(y0>=y1)continue;
            // Stepped pixel building palette (sunlit left face, shaded right face)
            const tone=random(seed,4);
            const baseR=tone>.6?154:tone>.3?126:104;
            const baseG=tone>.6?166:tone>.3?142:120;
            const baseB=tone>.6?180:tone>.3?162:142;
            const litCol=rgba(
              (baseR*lightR+5*dark)*invFog+hazeR*fog,
              (baseG*lightG+9*dark)*invFog+hazeG*fog,
              (baseB*lightB+16*dark)*invFog+hazeB*fog
            );
            const shdCol=rgba(
              (baseR*.74*lightR+4*dark)*invFog+hazeR*fog,
              (baseG*.78*lightG+8*dark)*invFog+hazeG*fog,
              (baseB*.86*lightB+15*dark)*invFog+hazeB*fog
            );
            const winCol=rgba(
              (246*invFog+hazeR*fog),
              (208*invFog+hazeG*fog),
              (132*invFog+hazeB*fog)
            );
            const split=x0+max(1,round((x1-x0)*.62));
            for(let y=y0;y<y1;y++){
              const rowOff=y*width;
              const winRow=nightGlow>.12&&((y-y0)&1)===1&&(y-y0)>1;
              for(let x=x0;x<x1;x++){
                const idx=rowOff+x;
                if(depthMap[idx]>inv)continue;
                if(winRow&&((x-x0)&1)===0&&random(x*7+seed,y*11)>.62){
                  px[idx]=winCol;
                }else{
                  px[idx]=x<split?litCol:shdCol;
                }
                depthMap[idx]=inv;
              }
            }
            // Blinking red aviation beacon atop tall skyscrapers
            if(bh>155&&y0>1&&(blink||(b&1)===0)){
              const mx=(x0+x1)>>1,bi=(y0-1)*width+mx;
              if(mx>=0&&mx<width&&depthMap[bi]<=inv){px[bi]=rgba(255,78,66);depthMap[bi]=inv;}
            }
          }
          // Iconic Tokyo Tower red-and-white lattice spire in the Minato cluster!
          if(cl.tower){
            const tx=ox+(cx-X)*k,th=333*k;
            if(tx>-24&&tx<width+24&&th>4){
              const latDrop=(tx-ox)**2*dM/(R2*F);
              const ty1=min(height,round(baseY+latDrop));
              const ty0=max(0,round(baseY+latDrop-th));
              const red=rgba((214*lightR+24*nightGlow)*invFog+hazeR*fog,(66*lightG+10*nightGlow)*invFog+hazeG*fog,(52*lightB)*invFog+hazeB*fog);
              const wht=rgba((235*lightR+18*nightGlow)*invFog+hazeR*fog,(232*lightG+16*nightGlow)*invFog+hazeG*fog,(226*lightB)*invFog+hazeB*fog);
              for(let y=ty0;y<ty1;y++){
                const u=(y-ty0)/max(1,ty1-ty0);
                const half=max(0,round((.5+pow(u,1.9)*19*k)));
                const x0=max(0,round(tx-half)),x1=min(width-1,round(tx+half));
                const band=((u*7)|0)&1;
                const col=band?wht:red;
                const rowOff=y*width;
                for(let x=x0;x<=x1;x++){
                  if(depthMap[rowOff+x]<=inv){px[rowOff+x]=col;depthMap[rowOff+x]=inv;}
                }
              }
            }
          }
        }
      }
    }

    // 2. Continuous Earth-Curved Greater Tokyo + Tokyo Bay Ground Plane (y = yStart .. height-1)
    // Shares exact spherical earth limb curvature with WindClouds at high altitude and respects Z-buffer!
    const dipPx=horizonCurve-horizon;
    const colLimb=farOcc;
    for(let x=0;x<width;x++){
      const u=(x-ox)/F;
      colLimb[x]=horizon+dipPx*sqrt(1+u*u);
    }
    for(let y=yStart;y<height;y++){
      const q=(y+.5-horizon)/F;
      const disc=q*q-4*eyeH/R2;
      if(disc<0)continue;
      const dM=(q-sqrt(disc))*R2*.5;
      if(dM<1||dM>limitDist+600)continue;
      const step=dM/F; // metres per pixel
      const inv=1/dM;
      // Pick mip level for urban grid (1 texel = 10 m at mip 0)
      const uTexPerPx=step*.1;
      let uMip=0;
      if(uTexPerPx>8)uMip=4;else if(uTexPerPx>4)uMip=3;else if(uTexPerPx>2)uMip=2;else if(uTexPerPx>1)uMip=1;
      const uArr=fw.urbanMips[uMip],uSize=1024>>uMip,uMask=uSize-1,uScale=.1/(1<<uMip);
      // Blend smoothly into macro Kanto + Tokyo Bay map beyond 3.5 km
      const macroMix=smooth(3200,22000,dM);
      const mTexPerPx=step/250;
      let mMip=0;
      if(mTexPerPx>4)mMip=3;else if(mTexPerPx>2)mMip=2;else if(mTexPerPx>1)mMip=1;
      const mArr=fw.macroMips[mMip],mSize=512>>mMip,mMask=mSize-1,mScale=(1/250)/(1<<mMip);

      const uRow=(floor(dM*uScale)&uMask)*uSize;
      const mRow=(floor(dM*mScale)&mMask)*mSize;
      // Distance atmospheric extinction scaled to horizon limit so high-altitude Tokyo Bay & Kanto remain clearly visible!
      const fogFar=max(165000,limitDist*.92);
      const fog=smooth(7500,fogFar,dM)*.66;
      const invFog=1-fog;
      const rowOff=y*width;
      let wx=X-ox*step;
      for(let x=0;x<width;x++,wx+=step){
        if(y<colLimb[x])continue;
        const idx=rowOff+x;
        if(depthMap[idx]>=inv)continue;
        const uc=uArr[uRow+(floor(wx*uScale)&uMask)];
        let r=uc&255,g=(uc>>8)&255,b=(uc>>16)&255,lit=uc>>>24;
        if(macroMix>0){
          const mc=mArr[mRow+(floor((wx+32000)*mScale)&mMask)];
          const u=1-macroMix;
          r=r*u+(mc&255)*macroMix;
          g=g*u+((mc>>8)&255)*macroMix;
          b=b*u+((mc>>16)&255)*macroMix;
          if(macroMix>.42){
            const mLit=mc>>>24;
            // Sub-grid crisp pixel sparkle so macro night zone never looks like 250 m blocks!
            lit=mLit?(mLit===2&&((floor(wx*.02)+floor(dM*.02))&1)===0?2:random(floor(wx*.03),floor(dM*.03))>(mLit===3?.46:.64)?mLit:0):0;
          }
        }
        r=r*lightR+3*dark;
        g=g*lightG+6*dark;
        b=b*lightB+13*dark;
        if(nightGlow>0&&lit>0){
          // Crisp glittering Tokyo pinpoint constellation at night (never washed-out cream blocks!)
          const e=nightGlow*(lit===3?.88:lit===2?.68:.34);
          if(lit===3){
            const neon=((x*3+y*7)&5)===0;
            r+=((neon?255:252)-r)*e;g+=((neon?132:212)-g)*e;b+=((neon?186:128)-b)*e;
          }else if(lit===2){
            r+=(246-r)*e;g+=(174-g)*e;b+=(84-b)*e;
          }else{
            r+=(168-r)*e;g+=(126-g)*e;b+=(82-b)*e;
          }
        }
        px[idx]=rgba(r*invFog+hazeR*fog,g*invFog+hazeG*fog,b*invFog+hazeB*fog);
        depthMap[idx]=inv;
      }
    }

    // 3. Stationary Kanto Mountain Ranges & Iconic Snow-Capped Mount Fuji (24 km .. 250 km)
    // Exact front-to-back earth-curvature heightfield, clipped against closer depthMap pixels!
    farOcc.fill(height);
    const {RL,RMask,RRows,periodX,dist,elev,mat}=fw;
    const maxRange=sqrt(R2*(eyeH+3900))+8000;
    const idxPerM=RL/periodX;
    const palFoot=[[72,96,86],[88,112,96],[108,128,108],[128,144,120],[148,158,132]];
    const palRidge=[[68,86,120],[84,104,138],[104,124,156],[126,144,174],[152,168,194]];
    const palFuji=[[78,96,136],[98,118,156],[124,142,176],[186,198,214],[244,248,252]];
    const pals=[palFoot,palRidge,palFuji];

    for(let j=0;j<RRows;j++){
      const dM=dist[j];
      if(dM>maxRange)break;
      const k=F/dM;
      const baseY=horizon+k*(eyeH+dM*dM/R2);
      if(baseY-3900*k>=height)continue;
      const step=dM/F;
      const row=j*RL,prevRow=max(0,j-1)*RL;
      const fogFarR=max(195000,limitDist*.95);
      const fog=smooth(28000,fogFarR,dM)*.64;
      const invFog=1-fog;
      const latFactor=dM/(R2*F);
      const inv=1/dM;
      for(let x=0;x<width;x++){
        const occ=farOcc[x];
        if(occ<=0)continue;
        const dxPx=x-ox;
        const latDrop=dxPx*dxPx*latFactor;
        const yBase=min(height,round(baseY+latDrop));
        const wx=X+dxPx*step;
        const q=wx*idxPerM;
        const ix=floor(q),frac=q-ix;
        const i0=ix&RMask,i1=(ix+1)&RMask;
        const h0=elev[row+i0],h1=elev[row+i1];
        const h=h0+(h1-h0)*frac;
        if(h<=0){
          if(yBase<occ)farOcc[x]=yBase;
          continue;
        }
        const yTop=max(0,round(baseY+latDrop-h*k));
        const yEnd=min(occ,yBase);
        if(yTop>=yEnd)continue;
        const kind=mat[row+i0];
        const pal=pals[kind];
        const slopeX=elev[row+((i0+3)&RMask)]-elev[row+((i0-3)&RMask)];
        const slopeZ=h-elev[prevRow+i0];
        const lit=2.0+slopeX/(44+abs(slopeX))*1.8-slopeZ/(130+abs(slopeZ))*.6;
        const shadeIdx=min(4,max(0,round(lit)));
        const span=max(1,yBase-yTop);
        // Mount Fuji snowcap reaches down ~34% of its cone with jagged glacier tongues
        const snowLine=kind===2?2320+160*sin(i0*.42)+90*cos(i0*1.1):9999;
        for(let y=yTop;y<yEnd;y++){
          const idx=y*width+x;
          if(depthMap[idx]>inv)continue;
          const elevAtY=h*(1-(y-yTop)/span);
          let r,g,b;
          if(kind===2&&elevAtY>snowLine){
            // Crisp snow-capped Mount Fuji cone with dusk/dawn alpenglow
            const sunFace=shadeIdx>=2;
            r=(sunFace?248:192)*(.32+.68*sun+.24*warm)+14*dark;
            g=(sunFace?250:204)*(.36+.64*sun+.04*warm)+18*dark;
            b=(sunFace?254:224)*(.50+.50*sun-.12*warm)+26*dark;
          }else{
            const col=pal[shadeIdx];
            r=col[0]*lightR+6*dark;
            g=col[1]*lightG+10*dark;
            b=col[2]*lightB+18*dark;
          }
          // Less haze on Mount Fuji's tall upper peak so its iconic snow silhouette reads clearly!
          const effFog=kind===2?fog*.58:fog;
          const effInv=1-effFog;
          px[idx]=rgba(r*effInv+hazeR*effFog,g*effInv+hazeG*effFog,b*effInv+hazeB*effFog);
          depthMap[idx]=inv;
        }
        farOcc[x]=yTop;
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
  function render(c,w,h,alt,t,s,still=false,wind=10,viewer=false){
    if(!ready()||!w||!h)return 0;
    light(s);
    const low=alt<260;
    if(low&&typeof WindClouds!=='undefined')WindClouds.draw(c,w,h,alt,s,'urban',t,wind,viewer);
    const key=still?[w,h,round(alt),lighting].join('/'):null;
    if(!key||key!==stillKey){
      camera(w,h,alt,t,still);
      street();city();river();bridge();
      farTokyo();
      raster.putImageData(image,0,0);
      stillKey=key;
    }
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(surface,0,0);c.restore();
    return low||typeof WindClouds==='undefined'?0:WindClouds.draw(c,w,h,alt,s,'urban',t,wind,viewer);
  }
  function scene(c,w,h,alt,s,still,wind=10,viewer=false){
    return render(c,w,h,alt,tick,s,still,wind,viewer);
  }
  function close(alt){return 1-smooth(0,640,alt)}
  let cardObserver=null,cardTop=.45,currentScale=0;
  function framing(near,playing,dt){
    if(!playing)return {zoom:1+1.03*near,centre:.31};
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
    const fit=max(1,min(2.03,gap/(25*min(W/H*.0032,.0057))));
    currentScale=currentScale?currentScale+(fit-currentScale)*min(1,dt*8):fit;
    const centre=min(.37,max(.25,top+gap*.57));
    return {zoom:1+(currentScale-1)*near,centre};
  }
  function sky(c,w,h,s,alt){
    if(alt>=13000)return;
    const a=s.day*(1-(s.cover||0))*(1-(s.dusk||0))*(1-(s.dawn||0))*(1-smooth(2400,13000,alt));
    if(a<.01)return;
    const grad=c.createLinearGradient(0,0,0,h*.52);
    grad.addColorStop(0,'#58b0de');grad.addColorStop(.52,'#a7dced');grad.addColorStop(1,'#ffefd0');
    c.save();c.globalAlpha=a;c.fillStyle=grad;c.fillRect(0,0,w,h);c.restore();
  }
  function preview(c,t,w,h,s,alt,wind=10){
    if(!ready())return 0;
    const grad=c.createLinearGradient(0,0,0,h*.52);
    grad.addColorStop(0,s.night?'#0a172b':s.dusk?'#845674':'#58b0de');
    grad.addColorStop(1,s.night?'#35496d':s.dusk?'#ffbb88':'#ffefd0');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    return render(c,w,h,alt,t,s,false,wind,true);
  }

  const planeCanvas=document.createElement('canvas'),edgeCanvas=document.createElement('canvas');
  const pc=planeCanvas.getContext('2d'),ec=edgeCanvas.getContext('2d');
  function plane(c,x,y,t,near,pitch,roll,yaw,force,profile,pulse,zoom=1+1.03*near){
    const localProfile=1-(1-profile)*(1-.92*near);
    const bank=roll*(1-.85*near);
    const nose=pitch*(1-.78*near)+near*(.014+.09*pulse);
    const angle=yaw*(1-.90*near)*(1-profile*.85);
    if(planeCanvas.width!==W||planeCanvas.height!==H){
      planeCanvas.width=edgeCanvas.width=W;planeCanvas.height=edgeCanvas.height=H;
      pc.imageSmoothingEnabled=ec.imageSmoothingEnabled=false;
    }
    const saved=ctx;
    pc.clearRect(0,0,W,H);pc.save();
    try{
      ctx=pc;
      glider(round(x),round(y),t,nose,bank,angle,force,localProfile,zoom,true);
    }finally{ctx=saved;pc.restore()}
    ec.clearRect(0,0,W,H);ec.drawImage(planeCanvas,0,0);
    ec.globalCompositeOperation='source-in';ec.fillStyle='#13283b';ec.fillRect(0,0,W,H);
    ec.globalCompositeOperation='source-over';
    c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.84;
    c.drawImage(edgeCanvas,-1,0);c.drawImage(edgeCanvas,1,0);
    c.drawImage(edgeCanvas,0,-1);c.drawImage(edgeCanvas,0,1);
    c.globalAlpha=1;c.drawImage(planeCanvas,0,0);c.restore();
  }
  // The viewer drives the same flight renderer from Sumida low-flight up to 8,000 m.
  function showFlight(c,t,w,h,s,alt,auto,wind=10){
    const q=auto?t%34:t,rise=auto?smooth(5,27,q):0;
    if(auto)alt=8000*(rise-smooth(29,34,q));
    const near=close(alt),pulse=auto?sin(PI*rise):0;
    const haze=preview(c,t,w,h,s,alt,wind);
    plane(c,w*.5,h*(.26+.14*near)-h*.03*pulse,t,
          near,.018*sin(1.87*q)+.14*pulse,.082*sin(q*1.94)-.07*pulse,
          .04*sin(q*1.95),.21+.5*pulse,pulse*(1-.83*near),pulse,1+1.03*near);
    if(typeof WindClouds!=='undefined')WindClouds.veil(c,w,h,haze);
  }
  return {version,revision,update,scene,render,preview,close,framing,ready,sky,plane,showFlight,get time(){return tick}};
})();
