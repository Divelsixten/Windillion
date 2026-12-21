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
      const e=sat(dark*1.08+.10*cloud+warm*.22);
      if(b>=r-14&&r<157&&g<181){
        rr+=(218+r*.32-rr)*e;gg+=(146+g*.48-gg)*e;bb+=(62+b*.40-bb)*e;
      }else{
        rr+=(min(255,r*1.22+14)-rr)*e;gg+=(min(255,g*1.12+8)-gg)*e;bb+=(min(255,b*1.06+6)-bb)*e;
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

  // --- Stationary Far World Data (Organic Greater Tokyo Wards, Tokyo Bay, Haneda, Iconic Districts, Kanto & Mt. Fuji) ---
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
        // True averaged night emission density in alpha byte (0..255) — NEVER max(), preventing night-light blob smearing!
        const a=((c0>>>24)+(c1>>>24)+(c2>>>24)+(c3>>>24))>>2;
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

    // 1. Organic Stationary Tokyo Urban Fabric (1024x1024, 1 texel = 10 m => 10.24 km tile)
    // Alpha byte (0..255) stores true night light intensity:
    //   0 = dark water/park, 40..105 = residential glow, 145..195 = expressway/avenue amber, 210..255 = neon commercial hub
    const S=1024,urban=new Uint32Array(S*S);
    const roofPal=[
      [146,154,166],[122,130,144],[164,162,154],[138,128,126],
      [108,120,138],[172,170,162],[116,124,134],[152,140,130],
      [130,142,158],[158,144,132],[100,112,126],[142,146,152]
    ];
    const wardAngles=[0,0.30,-0.25,0.52];
    const wardCells=[15,19,23];
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){
      const w0=f2(i,j,96),w1=f2(i+37,j+71,36),w2=f2(i+11,j+23,14);
      // Discrete per-ward Japanese street orientation (straight blocks per ward, varied oblique angles across Tokyo — ZERO swirls, ZERO tile grid!)
      const wardX=floor((i+28*w0)/160),wardY=floor((j+28*w1)/160);
      const wardId=wardX*53+wardY*97;
      const wardTilt=wardAngles[mod(wardId,4)];
      const cosT=cos(wardTilt),sinT=sin(wardTilt);
      const uRot=i*cosT-j*sinT;
      const vRot=i*sinT+j*cosT;
      const cellW=wardCells[mod(wardId+1,3)]; // straight 150m..230m Japanese ward blocks
      const inBlockU=mod(uRot,cellW),inBlockV=mod(vRot,cellW);
      const laneU=inBlockU<1.35,laneV=inBlockV<1.35;
      // Sweeping curved Shuto Expressway / Yamanote rail corridors
      const exp1=abs((j-(240+58*sin(i*PI/256+.4)+18*w0)));
      const exp2=abs((i-(420+66*sin(j*PI/256+1.3)+22*w0)));
      const ringDist=sqrt((i-512)**2+(j-512)**2);
      const isYamanote=abs(ringDist-(290+24*w0))<4.2;
      const isExpress=exp1<4.5||exp2<4.5||isYamanote;

      // Imperial Palace East Gardens + dark moat ring at (512, 512)
      const moatR=sqrt(((i-512)*1.08)**2+((j-512)*1.24)**2)+14*w1;
      const isMoat=moatR>=64&&moatR<75;
      const isPalace=moatR<64;
      // Tokyo Dome distinctive bright white oval roof near (612, 390)
      const domeR=sqrt(((i-612)*.9)**2+((j-390)*1.15)**2);
      const isDome=domeR<14;
      // Additional organic parks (Ueno, Yoyogi, Shinjuku Gyoen)
      const parkNoise=f2(i+91,j+13,68)+.42*w1+.20*w2;
      const isPark=isPalace||(parkNoise>.74&&!isExpress);
      // Meandering Sumida & Arakawa rivers with concrete embankments & crossing bridges
      const rivX1=740+62*sin(j*PI/256+.5)+20*cos(j*PI/128)+12*w1;
      const rivX2=168+42*sin(j*PI/256+2.1)+14*w1;
      const dRiv1=abs(i-rivX1),dRiv2=abs(i-rivX2);
      const isRiver=(dRiv1<13||dRiv2<9)&&!isExpress;
      const isRivBridge=(dRiv1<14||dRiv2<10)&&(mod(j+22,96)<3.5||isExpress);

      const bx=floor(uRot/cellW),by=floor(vRot/cellW);
      const bid=bx*137+by*409+19;
      const hub=(w0+.45*w1)>.26;
      const denseHub=(w0+.45*w1)>.48;
      let r,g,b,emit=0;

      if(isRivBridge){
        r=148;g=152;b=162;
        emit=((i+j)&3)===0?190:70;
      }else if(isMoat||isRiver){
        const edge=isRiver&&(dRiv1>10.5||(dRiv2>7&&dRiv2<9));
        const n=(random(i,j)-.5)*10;
        r=(edge?134:34)+n;g=(edge?140:88)+n;b=(edge?148:124)+n;
        emit=0;
      }else if(isDome){
        const shade=1-domeR/18;
        r=214+shade*28;g=218+shade*26;b=226+shade*22;
        emit=domeR>11?210:120;
      }else if(isPark){
        const canopy=random(i,j)*24+w2*16;
        const sakura=random(i*3,j*7)>.94;
        r=(sakura?164:44)+canopy*.9;
        g=(sakura?128:88)+canopy*1.1;
        b=(sakura?138:52)+canopy*.7;
        emit=0;
      }else if(isExpress){
        // Dark elevated asphalt with crisp sodium-amber highway lamps & moving traffic feel
        const n=(random(i,j)-.5)*10;
        r=66+n;g=72+n;b=84+n;
        emit=((i+j)&3)===0?205:((i+j)&1)?110:40;
      }else if(laneU||laneV){
        // Deep shadowed urban canyons between building blocks (adds crisp 3D depth to the city carpet!)
        r=56;g=62;b=74;
        emit=hub?(random(i,j)>.45?175:55):(random(i,j)>.78?95:0);
      }else{
        // Micro-varied Japanese building roofs + cast shadow edge along block SE border for faux-3D height!
        const subX=floor(inBlockU/3.5),subY=floor(inBlockV/3.5);
        const roofId=bid*17+subX*31+subY*53;
        const rc=roofPal[floor(random(roofId,5)*roofPal.length)];
        const castShadow=(inBlockU>cellW-3.0)||(inBlockV>cellW-2.6);
        const hiRim=(inBlockU<2.8&&inBlockV<2.8);
        const sMul=castShadow?.64:hiRim?1.12:1.0;
        const n=(random(i,j)-.5)*14;
        // Occasional traditional blue/terracotta kawara tile roof in older wards
        const oldWard=!hub&&random(roofId,9)>.84;
        const baseR=oldWard?98:rc[0],baseG=oldWard?112:rc[1],baseB=oldWard?132:rc[2];
        r=(baseR+(hub?10:0))*sMul+n;
        g=(baseG+(hub?12:0))*sMul+n;
        b=(baseB+(hub?16:0))*sMul+n;
        const lr=random(i*5+7,j*7+13);
        if(denseHub)emit=lr>.62?245:lr>.34?165:lr>.18?85:0;
        else if(hub)emit=lr>.72?235:lr>.46?145:lr>.24?65:0;
        else emit=lr>.84?160:lr>.58?75:0;
      }
      urban[j*S+i]=((emit<<24)|(channel(b)<<16)|(channel(g)<<8)|channel(r))>>>0;
    }
    const urbanMips=buildMips(urban,S);

    // 2. Stationary Macro Kanto Plain + Tokyo Bay + Haneda Airport + Odaiba (1024x1024, 1 texel = 125 m => 128 km basin, 2x sharper rivers & coasts!)
    const M=1024,macro=new Uint32Array(M*M);
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){
      const n0=f2(i,j,80),n1=f2(i+34,j+58,28),n2=f2(i+10,j+106,10);
      // Tokyo Bay sweeping dramatically right-of-center from 5.5 km to 38 km
      const bayCenterX=356+56*sin(j*PI/232+.32);
      const bayWidth=72+80*smooth(36,176,j)*(1-smooth(236,328,j));
      const bayMask=smooth(32,56,j)*(1-smooth(272,328,j))*(1-smooth(bayWidth*.55,bayWidth,abs(i-bayCenterX)+18*n0));
      // Winding Arakawa, Sumida & Tama rivers draining cleanly into Tokyo Bay
      const arakawa=abs(i-(232+44*sin(j*PI/150)+16*n1));
      const tama=abs(j-(92+28*sin(i*PI/256+1.1)+12*n1));
      const isRiver=(arakawa<3.4&&j<210)||(tama<2.8&&i<330);
      // Reclaimed Odaiba / Toyosu rectangular port islands inside northern Tokyo Bay
      const isOdaiba=bayMask>.50&&j>48&&j<104&&((i&15)>2&&(i&15)<12)&&((j&15)>2&&(j&15)<12)&&random(i>>4,j>>4)>.30;
      // Haneda Airport peninsula & criss-crossing runways jutting into western Tokyo Bay!
      const hdx=i-288,hdy=j-108;
      const isHanedaPad=bayMask>.35&&abs(hdx)<22&&abs(hdy)<18;
      const isRunway=isHanedaPad&&(abs(hdx+hdy*.6)<1.8||abs(hdy-hdx*.55)<1.8||abs(hdx-10)<1.6);
      // Rainbow Bridge (j=68) & Tokyo Bay Aqua-Line (j=148)
      const isRainbow=bayMask>.46&&abs(j-68)<1.6&&abs(i-bayCenterX)<bayWidth*.75;
      const isAquaLine=bayMask>.48&&abs(j-148)<1.6&&abs(i-bayCenterX)<bayWidth*.88;

      let r,g,b,emit=0;
      const spark=random(i*17+3,j*29+11);
      if(isRunway){
        r=182;g=188;b=196;emit=240; // Glowing Haneda Airport runway strobe lines!
      }else if(isHanedaPad){
        r=124+n2*8;g=130+n2*8;b=140+n2*8;emit=spark>.55?140:40;
      }else if(isRainbow||isAquaLine){
        r=200;g=206;b=216;emit=225;
      }else if(isOdaiba){
        r=148+n2*12;g=154+n2*12;b=166+n2*12;emit=spark>.35?220:95;
      }else if(bayMask>.52){
        const depthFade=smooth(.52,.92,bayMask);
        r=26-depthFade*8+n2*5;g=78-depthFade*14+n2*7;b=126-depthFade*10+n2*9;
        if(random(i*13,j*19)>.995){r=198;g=228;b=242;}
        emit=0;
      }else if(isRiver){
        r=38+n2*6;g=94+n2*8;b=130+n2*8;emit=0;
      }else{
        const urbanDensity=1-smooth(184,396,j+44*n0);
        if(urbanDensity>.32){
          const hub=n1>.22;
          r=126+n1*18+n2*10+(hub?16:0);
          g=130+n1*16+n2*10+(hub?14:0);
          b=142+n1*16+n2*10+(hub?16:0);
          // Radiating Shinkansen & Shuto arterial expressways glowing amber
          const dxC=i-256,dyC=j-48;
          const ang=Math.atan2(dyC,dxC);
          const spoke=abs(sin(ang*6))<.048;
          const ring=abs(sqrt(dxC*dxC+dyC*dyC)-68)<2.8||abs(sqrt(dxC*dxC+dyC*dyC)-136)<2.8;
          if(spoke||ring)emit=215;
          else emit=hub?(spark>.55?235:spark>.28?145:55):(spark>.74?150:spark>.48?75:0);
        }else if(urbanDensity>.08){
          r=92+n1*20+n2*9;g=114+n1*18+n2*9;b=100+n1*16+n2*8;
          emit=spark>.76?70:0;
        }else{
          r=62+n1*16+n2*8;g=98+n1*18+n2*8;b=70+n1*12+n2*6;
          emit=0;
        }
      }
      macro[j*M+i]=((emit<<24)|(channel(b)<<16)|(channel(g)<<8)|channel(r))>>>0;
    }
    const macroMips=buildMips(macro,M);

    // 3. Stationary Iconic Tokyo Districts & Landmarks (repeating every 14 km along flight path)
    // Every district renders true 3D extruded buildings (front + 3D side + roof + windows + neon signs)
    const clusterPeriod=14000;
    const clusters=[
      {name:'shibuya',   wx:-1280,d:1460,w:980, depth:460,count:26,maxH:192,neon:1.0, landmark:'shibuya'},    // Left: Shibuya/Akihabara dense neon canyon!
      {name:'shinjuku',  wx:1620, d:2150,w:1180,depth:560,count:30,maxH:252,neon:.92,landmark:'tocho'},      // Right-mid: Shinjuku Twin Tochō + Cocoon Tower!
      {name:'minato',    wx:-440, d:3180,w:1220,depth:560,count:28,maxH:232,neon:.72,landmark:'tokyotower'}, // Center-left: 333m Tokyo Tower + Roppongi Hills!
      {name:'marunouchi',wx:4350, d:2680,w:1120,depth:500,count:26,maxH:218,neon:.65,landmark:'station'},    // Marunouchi / Otemachi glass corporate hub
      {name:'odaiba',    wx:2750, d:4850,w:1620,depth:660,count:22,maxH:182,neon:.88,landmark:'odaiba'},     // Right-far Bay: Rainbow Bridge + Odaiba Ferris Wheel + Fuji Orb!
      {name:'ikebukuro', wx:-3150,d:6200,w:1820,depth:740,count:24,maxH:235,neon:.74,landmark:'sunshine'},   // Far-left Ikebukuro / Sunshine 60 skyline
      {name:'yokohama',  wx:6200, d:8800,w:2200,depth:820,count:24,maxH:248,neon:.78,landmark:'landmark'}    // Far Yokohama Minato Mirai / Bay horizon
    ];

    // 4. Stationary Kanto Mountain Ranges & Iconic Mount Fuji 3D Relief (34 km .. 256 km)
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
        const xKm=i*periodX/(RL*1000);
        const n0=f2p(xKm*1.6,zKm*1.6,32);
        const n1=f2p(xKm*1.6+29,zKm*1.6+11,16);
        const n2=f2p(xKm*1.6+7,zKm*1.6+3,8);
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
    // Clean handoff to volumetric 3D farTokyo() above 680 m (eliminates pale fogged close-up blocks at 750m+)
    if(altCur>680)return;
    const tower=687+3100*round((X-687)/3100);
    // Close-up hand-pixelated Skytree sprite below 680 m (seamless handoff to 634m 3D procedural Skytree at >= 680 m)
    panel(tower-39,0,1250,78,380,'skytree',1,false,325);
    // Iconic Skytree Iki (cyan-white) LED core + Tembo Deck rings + pulsing red tip at dusk & night!
    const glow=sat((dark-.08)/.60+warm*.25);
    if(glow>.06){
      const dM=D+1250,k=F/dM,inv=1/dM;
      const sx=ox+(tower-X)*k,topY=horizon+(Y-380)*k,botY=horizon+Y*k;
      if(sx>-30&&sx<width+30){
        const fog=1-exp(-.00124*325),invF=1-fog;
        const hR=25+125*sun+64*warm,hG=47+147*sun+9*warm,hB=77+144*sun-34*warm;
        const iki=rgba((86*glow+hR*fog)*invF+hR*fog,(238*glow+hG*fog)*invF+hG*fog,(255*glow+hB*fog)*invF+hB*fog);
        const miyabi=rgba(198*invF+hR*fog,124*invF+hG*fog,255*invF+hB*fog);
        const deckCol=rgba(255*invF+hR*fog,246*invF+hG*fog,210*invF+hB*fog);
        const y0=max(0,round(topY)),y1=min(height,round(botY));
        for(let y=y0;y<y1;y++){
          const u=(y-topY)/max(1,botY-topY);
          const col=(abs(u-.38)<.018||abs(u-.24)<.014)?deckCol:u>.38?iki:miyabi;
          const half=(abs(u-.38)<.018)?max(2,round(7*k)):(abs(u-.24)<.014)?max(1,round(4.5*k)):max(0,round((.6+u*1.8)*k));
          const rowOff=y*width;
          for(let x=max(0,round(sx-half));x<=min(width-1,round(sx+half));x++){
            if(depthMap[rowOff+x]<=inv+1e-6){px[rowOff+x]=col;depthMap[rowOff+x]=inv;}
          }
        }
        if(sin(clock*3.4)>-.2&&y0>1){
          const bx=round(sx);
          if(bx>=1&&bx<width-1){
            const red=rgba(255,66,58);
            px[y0*width+bx]=red;px[(y0-1)*width+bx]=red;
          }
        }
      }
    }
    const road=floor((X+1)/68), reach=ceil((D+73)*range/68)+1;
    if(altCur<560){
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
    const maxRow=altCur>520?6:altCur>380?10:15;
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
    // Crisp glowing headlights & ruby taillights on Sumida riverside traffic at dusk & night
    if(dark>.12||warm>.35){
      const d=D+z;
      if(d>1&&abs(x-X)<d*range+w){
        const k=F/d,inv=1/(d-.06);
        const fx=right?x+w*.48:x-w*.48,rx=right?x-w*.48:x+w*.48;
        const headX=round(ox+(fx-X)*k),tailX=round(ox+(rx-X)*k);
        const ly=round(horizon+(Y-(base+.62))*k);
        if(ly>=1&&ly<height-1){
          const headC=rgba(255,244,196),beamC=rgba(255,214,132),tailC=rgba(255,44,44);
          const dir=right?1:-1;
          if(headX>=1&&headX<width-1){
            const idx=ly*width+headX;
            if(depthMap[idx]<=inv+1e-5){px[idx]=headC;depthMap[idx]=inv;}
            for(let b=1;b<=3;b++){
              const bx=headX+dir*b;
              if(bx>=0&&bx<width&&depthMap[(ly+1)*width+bx]<=inv+1e-5)px[(ly+1)*width+bx]=beamC;
            }
          }
          if(tailX>=1&&tailX<width-1){
            const idx=ly*width+tailX;
            if(depthMap[idx]<=inv+1e-5){px[idx]=tailC;depthMap[idx]=inv;}
          }
        }
      }
    }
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

  // Sumida River with ripples & bright nighttime neon/streetlamp reflections
  const period=4096/(2*PI),wave=Float32Array.from({length:4096},(_,i)=>sin(i/period));
  function river(){
    if(altCur>680)return;
    const lineY=horizon+Y*F/(D+22),first=max(1,round(lineY)),t=clock;
    if(first>=height)return;
    const sea=solid(0x24849c),foam=solid(0xe6fff1);
    const r=sea&255,g=sea>>>8&255,b=sea>>>16&255;
    const reflBoost=dark*.32;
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
        const cr=col&255,cg=col>>8&255,cb=col>>16&255;
        // Let vivid neon & warm streetlamps shimmer strongly across dark night ripples!
        const bright=dark>.15&&(cr>145||cg>145||cb>175);
        const wMix=bright?(.55+reflBoost):.43;
        const sMix=1-wMix;
        px[i]=q>1.86?foam:rgba(sMix*r+wMix*cr+q*(bright?14:10),sMix*g+wMix*cg+q*(bright?15:13),sMix*b+wMix*cb+q*(bright?16:14));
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

  // --- Continuous Volumetric 3D Greater Tokyo, Iconic Landmarks, Shinkansen, Tokyo Bay & Mount Fuji ---
  const NEON_PAL=[
    [255,48,136], // Shibuya magenta
    [46,234,255], // Electric cyan
    [255,182,56], // Warm izakaya gold
    [255,62,68],  // Akihabara crimson
    [82,255,164], // Arcade mint
    [194,112,255],// Shinjuku violet
    [255,242,190] // Bright white-gold
  ];

  function farTokyo(){
    const fw=getFarWorld();
    const eyeH=max(1.5,Y);
    const limitDist=sqrt(R2*eyeH);
    const yStart=max(0,floor(horizonCurve));
    const nightGlow=sat((dark-.06)/.62+warm*.30);
    // Subtle authentic warm-indigo metropolis haze glow at night (never flat grey!)
    const hazeR=24+135*sun+66*warm+22*dark*nightGlow;
    const hazeG=44+147*sun+12*warm+10*dark*nightGlow;
    const hazeB=76+144*sun-32*warm+18*dark*nightGlow;
    const lightR=.25+.75*sun+.19*warm,lightG=.32+.68*sun-.04*warm,lightB=.50+.50*sun-.14*warm;
    const blink=sin(clock*3.4)>0;

    // Fast earth-curved Z-buffered pixel helper for procedural landmarks
    const putPx=(x,y,inv,col)=>{
      if(x<0||x>=width||y<0||y>=height)return;
      const idx=y*width+x;
      if(depthMap[idx]<=inv){px[idx]=col;depthMap[idx]=inv;}
    };

    // Volumetric 3D Extruded Building Renderer (front facade + 3D perspective roof + shaded 3D side wall + office windows + Japanese neon signage!)
    function farBox(wx,baseElev,dZ,bw,bh,bLen,seed,neonProb,bStyle=0){
      const dFront=dZ+D,dBack=dFront+bLen;
      if(dFront<80||dFront>limitDist)return;
      const kF=F/dFront;
      const sx0=ox+(wx-X)*kF,sx1=ox+(wx+bw-X)*kF;
      if(sx1<0||sx0>=width||sx1-sx0<.8)return;
      const invF=1/dFront,invB=1/dBack;
      const latF=((sx0+sx1)*.5-ox)**2*dFront/(R2*F);
      const yBotF=horizon+kF*(eyeH-baseElev+dFront*dFront/R2)+latF;
      const yTopF=horizon+kF*(eyeH-(baseElev+bh)+dFront*dFront/R2)+latF;
      if(yTopF>=height||yBotF<0)return;

      const fog=smooth(2200,66000+altCur*2.8,dFront)*.74;
      const invFog=1-fog;

      // Curated Tokyo architectural material palette (glass curtain wall, pale concrete, dark slate, warm travertine)
      const tone=random(seed,4);
      let baseR,baseG,baseB;
      if(bStyle===1){baseR=184;baseG=196;baseB=210;} // bright silver/white landmark glass
      else if(bStyle===2){baseR=84;baseG=104;baseB=134;} // sleek dark corporate curtain-wall
      else if(tone>.72){baseR=166;baseG=176;baseB=190;}
      else if(tone>.46){baseR=136;baseG=148;baseB=166;}
      else if(tone>.22){baseR=154;baseG=146;baseB=138;}
      else{baseR=104;baseG=118;baseB=138;}

      const frontCol=rgba(
        (baseR*lightR+5*dark)*invFog+hazeR*fog,
        (baseG*lightG+9*dark)*invFog+hazeG*fog,
        (baseB*lightB+17*dark)*invFog+hazeB*fog
      );
      const frontAlt=rgba(
        (baseR*.88*lightR+4*dark)*invFog+hazeR*fog,
        (baseG*.90*lightG+8*dark)*invFog+hazeG*fog,
        (baseB*.94*lightB+16*dark)*invFog+hazeB*fog
      );
      const sideCol=rgba(
        (baseR*.64*lightR+3*dark)*invFog+hazeR*fog,
        (baseG*.69*lightG+6*dark)*invFog+hazeG*fog,
        (baseB*.79*lightB+14*dark)*invFog+hazeB*fog
      );
      const roofCol=rgba(
        (min(235,baseR*1.12+10)*lightR+4*dark)*invFog+hazeR*fog,
        (min(235,baseG*1.12+10)*lightG+7*dark)*invFog+hazeG*fog,
        (min(235,baseB*1.10+12)*lightB+13*dark)*invFog+hazeB*fog
      );
      const parapetCol=rgba(
        (min(250,baseR*1.26+18)*lightR+5*dark)*invFog+hazeR*fog,
        (min(250,baseG*1.24+16)*lightG+8*dark)*invFog+hazeG*fog,
        (min(250,baseB*1.20+16)*lightB+14*dark)*invFog+hazeB*fog
      );

      // Nighttime office window palette (warm golden + crisp daylight-white + soft cyan office floors)
      const winWarm=rgba(252*invFog+hazeR*fog,210*invFog+hazeG*fog,124*invFog+hazeB*fog);
      const winCool=rgba(222*invFog+hazeR*fog,238*invFog+hazeG*fog,255*invFog+hazeB*fog);
      const winGold=rgba(255*invFog+hazeR*fog,178*invFog+hazeG*fog,84*invFog+hazeB*fog);
      const winTint=random(seed,8)>.42?winWarm:(random(seed,9)>.45?winCool:winGold);

      // Optional glowing vertical / rooftop Japanese neon sign (vibrant day & blazing at dusk/night!)
      const hasNeon=neonProb>0&&random(seed,11)<neonProb;
      const nRGB=NEON_PAL[floor(random(seed,12)*NEON_PAL.length)];
      const nBoost=nightGlow>.08?(.48+.52*nightGlow):(.34+.56*sun);
      const neonCol=rgba(
        min(255,nRGB[0]*nBoost+(nightGlow>.1?38*nightGlow:0))*invFog+hazeR*fog,
        min(255,nRGB[1]*nBoost+(nightGlow>.1?22*nightGlow:0))*invFog+hazeG*fog,
        min(255,nRGB[2]*nBoost+(nightGlow>.1?28*nightGlow:0))*invFog+hazeB*fog
      );
      const nRGB2=NEON_PAL[floor(random(seed,13)*NEON_PAL.length)];
      const neonCol2=rgba(
        min(255,nRGB2[0]*nBoost+(nightGlow>.1?36*nightGlow:0))*invFog+hazeR*fog,
        min(255,nRGB2[1]*nBoost+(nightGlow>.1?20*nightGlow:0))*invFog+hazeG*fog,
        min(255,nRGB2[2]*nBoost+(nightGlow>.1?26*nightGlow:0))*invFog+hazeB*fog
      );

      // 1) Front Facade
      const x0=max(0,round(sx0)),x1=min(width,round(sx1));
      const y0=max(0,round(yTopF)),y1=min(height,round(yBotF));
      const pw=x1-x0,ph=y1-y0;
      const vSignSide=random(seed,14)>.5;
      const vSignW=pw>=7?max(1,min(2,floor(pw*.18))):0;
      const vSignX=vSignSide?x0+1:x1-1-vSignW;
      const vSignY0=y0+max(1,floor(ph*.18)),vSignY1=y0+floor(ph*.76);
      const crownSign=hasNeon&&ph>=6&&pw>=5&&random(seed,15)>.45;

      for(let y=y0;y<y1;y++){
        const dy=y-y0;
        const rowOff=y*width;
        const isFloorBand=(dy&1)===1&&dy>0&&dy<ph-1;
        const floorLit=isFloorBand&&nightGlow>.10&&random(seed+dy*13,7)>.30;
        const rowTone=isFloorBand&&dark<.5?frontAlt:frontCol;
        const inCrown=crownSign&&dy>=1&&dy<=min(2,ph-2);
        const inVSign=hasNeon&&vSignW>0&&y>=vSignY0&&y<=vSignY1&&((y-vSignY0)%5)!==4;
        for(let x=x0;x<x1;x++){
          const idx=rowOff+x;
          if(depthMap[idx]>invF)continue;
          const dx=x-x0;
          let col=rowTone;
          if(dy===0){
            col=parapetCol;
          }else if(inCrown&&dx>=1&&dx<pw-1){
            col=neonCol2;
          }else if(inVSign&&x>=vSignX&&x<vSignX+vSignW){
            col=neonCol;
          }else if(floorLit&&((dx&1)===1||pw<5)&&dx>0&&dx<pw-1){
            // Clustered architectural office rooms (blocks of 2-3 lit windows, realistic dark offices)
            const roomHash=random(seed+(dx>>1)*19,dy*29);
            if(roomHash>.46)col=roomHash>.84?winCool:winTint;
          }
          px[idx]=col;
          depthMap[idx]=invF;
        }
      }

      // 2) 3D Perspective Roof & Side Wall (computed via back edge at dBack)
      const kB=F/dBack;
      const bx0=ox+(wx-X)*kB,bx1=ox+(wx+bw-X)*kB;
      const latB=((bx0+bx1)*.5-ox)**2*dBack/(R2*F);
      const yRoofBack=horizon+kB*(eyeH-(baseElev+bh)+dBack*dBack/R2)+latB;
      const yBotBack=horizon+kB*(eyeH-baseElev+dBack*dBack/R2)+latB;

      // Top Roof Quad (visible whenever camera altitude > building roof!)
      if(eyeH>baseElev+bh&&yRoofBack<yTopF-.4){
        const ry0=max(0,round(yRoofBack)),ry1=min(height,round(yTopF));
        const rSpan=max(1,yTopF-yRoofBack);
        const hasHelipad=bh>135&&(x1-x0)>=8&&(ry1-ry0)>=4;
        for(let y=ry0;y<ry1;y++){
          const t=sat((y-yRoofBack)/rSpan);
          const lx=bx0+(sx0-bx0)*t,rx=bx1+(sx1-bx1)*t;
          const cx0=max(0,round(lx)),cx1=min(width,round(rx));
          if(cx0>=cx1)continue;
          const invRow=invB+(invF-invB)*t;
          const rowOff=y*width;
          const isBackEdge=y===ry0;
          const midY=hasHelipad&&abs(t-.5)<.18;
          for(let x=cx0;x<cx1;x++){
            const idx=rowOff+x;
            if(depthMap[idx]>invRow)continue;
            let c=isBackEdge?parapetCol:roofCol;
            if(midY&&abs(x-(cx0+cx1)*.5)<1.2)c=nightGlow>.2?winWarm:parapetCol;
            px[idx]=c;
            depthMap[idx]=invRow;
          }
        }
      }

      // Shaded 3D Side Wall (left face if building is right of camera, right face if left of camera)
      const showLeft=wx>X+2,showRight=wx+bw<X-2;
      if(showLeft||showRight){
        const nx=showLeft?sx0:sx1,fx=showLeft?bx0:bx1;
        const cStart=max(0,round(min(nx,fx))),cEnd=min(width,round(max(nx,fx)));
        const spanC=nx-fx;
        if(cEnd>cStart&&abs(spanC)>.5){
          for(let x=cStart;x<cEnd;x++){
            const t=sat((x-fx)/spanC);
            const yt=yRoofBack+(yTopF-yRoofBack)*t;
            const yb=yBotBack+(yBotF-yBotBack)*t;
            const sy0=max(0,round(yt)),sy1=min(height,round(yb));
            if(sy0>=sy1)continue;
            const invCol=invB+(invF-invB)*t;
            for(let y=sy0;y<sy1;y++){
              const idx=y*width+x;
              if(depthMap[idx]>invCol)continue;
              const dy=y-sy0;
              let c=sideCol;
              if(nightGlow>.12&&(dy&1)===1&&dy>1&&((x+seed)&1)===0&&random(seed+x*11,dy*17)>.68){
                c=winTint;
              }
              px[idx]=c;
              depthMap[idx]=invCol;
            }
          }
        }
      }

      // Rooftop red aviation obstruction beacon on skyscrapers > 110 m
      if(bh>110&&y0>1&&(blink||((seed&1)===0))){
        const mx=(x0+x1)>>1;
        putPx(mx,y0-1,invF,rgba(255,64,54));
        if(nightGlow>.3)putPx(mx,y0-2,invF,rgba(255,112,96));
      }
    }

    // 1. Procedural 3D Tokyo Skytree (634 m!) — seamless handoff from close-up sprite at alt >= 680 m up to 14,000 m!
    if(altCur>=680&&altCur<14000){
      const dM=1250+D;
      if(dM<limitDist){
        const k=F/dM,inv=1/dM;
        const spanX=(width*.5)/k+120;
        const t0=floor((X-spanX-687)/3100),t1=ceil((X+spanX-687)/3100);
        const fog=smooth(2400,66000+altCur*2.8,dM)*.62,invFog=1-fog;
        // Smoothly grow from close-up sprite height (380m) at 680m to full iconic 634m spire by 1450m
        const skyH=380+254*smooth(680,1450,altCur);
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        const steelLit=rgba((214*lightR+12*dark)*invFog+hazeR*fog,(224*lightG+16*dark)*invFog+hazeG*fog,(236*lightB+24*dark)*invFog+hazeB*fog);
        const steelShd=rgba((154*lightR+8*dark)*invFog+hazeR*fog,(168*lightG+12*dark)*invFog+hazeG*fog,(188*lightB+20*dark)*invFog+hazeB*fog);
        const ikiGlow=rgba(86*invFog+hazeR*fog,238*invFog+hazeG*fog,255*invFog+hazeB*fog);
        const miyabiGlow=rgba(196*invFog+hazeR*fog,124*invFog+hazeG*fog,255*invFog+hazeB*fog);
        const deckLit=rgba(255*invFog+hazeR*fog,246*invFog+hazeG*fog,216*invFog+hazeB*fog);
        for(let ti=t0;ti<=t1;ti++){
          const twx=687+ti*3100;
          const sx=ox+(twx-X)*k;
          if(sx<-40||sx>width+40)continue;
          const latDrop=(sx-ox)**2*dM/(R2*F);
          const y1=min(height,round(baseY+latDrop));
          const y0=max(0,round(baseY+latDrop-skyH*k));
          const th=max(1,y1-y0);
          for(let y=y0;y<y1;y++){
            const u=(y-y0)/th; // 0 = antenna tip, 1 = tripod base
            const isGalleria=abs(u-.29)<.022;
            const isTembo=abs(u-.44)<.030;
            const halfM=u<.22?1.8+u*10:isGalleria?17:isTembo?24:(8+pow((u-.22)/.78,1.55)*34);
            const halfPx=max(0,round(halfM*k));
            const lx=max(0,round(sx-halfPx)),rx=min(width-1,round(sx+halfPx));
            const rowOff=y*width;
            for(let x=lx;x<=rx;x++){
              if(depthMap[rowOff+x]>inv)continue;
              let col=x<=sx?steelLit:steelShd;
              if(nightGlow>.12){
                if(isTembo||isGalleria)col=deckLit;
                else if(abs(x-sx)<=max(0,halfPx*.42))col=u>.44?ikiGlow:miyabiGlow;
                else if(((y+x)&3)===0&&u>.44)col=ikiGlow;
              }else if(isTembo||isGalleria){
                col=rgba((110*lightR)*invFog+hazeR*fog,(158*lightG)*invFog+hazeG*fog,(196*lightB)*invFog+hazeB*fog);
              }
              px[rowOff+x]=col;
              depthMap[rowOff+x]=inv;
            }
          }
          // Flashing red beacon at antenna tip
          if(y0>1&&(blink||nightGlow>.3)){
            const bx=round(sx);
            putPx(bx,y0-1,inv,rgba(255,62,56));
            putPx(bx,y0-2,inv,rgba(255,96,84));
          }
        }
      }
    }

    // 2. Elevated Shuto Expressway & Animated N700S Shinkansen Viaducts (z = 560 m & z = 1480 m)
    if(altCur>120&&altCur<6500){
      const viaducts=[{z:580,elev:26,h:8,shinkansen:true},{z:1480,elev:24,h:7,shinkansen:false}];
      for(const v of viaducts){
        const dM=v.z+D;
        if(dM>limitDist)continue;
        const k=F/dM,inv=1/dM;
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        const deckY=horizon+k*(eyeH-v.elev+dM*dM/R2);
        if(deckY>=height||baseY<0)continue;
        const fog=smooth(2200,66000+altCur*2.8,dM)*.70,invFog=1-fog;
        const deckCol=rgba((126*lightR+5*dark)*invFog+hazeR*fog,(134*lightG+8*dark)*invFog+hazeG*fog,(146*lightB+15*dark)*invFog+hazeB*fog);
        const pierCol=rgba((96*lightR+4*dark)*invFog+hazeR*fog,(104*lightG+7*dark)*invFog+hazeG*fog,(118*lightB+14*dark)*invFog+hazeB*fog);
        const lampCol=rgba(255*invFog+hazeR*fog,198*invFog+hazeG*fog,104*invFog+hazeB*fog);
        const headCol=rgba(255*invFog+hazeR*fog,246*invFog+hazeG*fog,208*invFog+hazeB*fog);
        const tailCol=rgba(255*invFog+hazeR*fog,54*invFog+hazeG*fog,52*invFog+hazeB*fog);
        const deckH=max(1,round(v.h*k));
        const step=dM/F;
        let wx=X-ox*step;
        for(let x=0;x<width;x++,wx+=step){
          const latDrop=(x-ox)**2*dM/(R2*F);
          const dy0=round(deckY+latDrop),dy1=min(height,dy0+deckH);
          const py1=min(height,round(baseY+latDrop));
          for(let y=max(0,dy0);y<dy1;y++)putPx(x,y,inv,y===dy0&&nightGlow>.18&&(floor(wx*.025)&3)===0?lampCol:deckCol);
          // Supporting concrete viaduct piers every 75 m
          if(mod(wx,75)<7){
            for(let y=max(0,dy1);y<py1;y++)putPx(x,y,inv,pierCol);
          }
          // Streaming expressway traffic lights at dusk & night!
          if(nightGlow>.12&&dy0>1){
            const flowR=mod(wx-clock*34,62),flowL=mod(wx+clock*31,58);
            if(flowR<4.5)putPx(x,dy0-1,inv,headCol);
            else if(flowL<4.5)putPx(x,dy0-1,inv,tailCol);
          }
        }
        // Sleek animated N700S Shinkansen bullet train gliding across Tokyo!
        if(v.shinkansen){
          const trainPeriod=2400;
          const trainX=mod(clock*82,trainPeriod);
          const spanX=(width*.5)/k+420;
          const p0=floor((X-spanX-trainX)/trainPeriod),p1=ceil((X+spanX-trainX)/trainPeriod);
          const bodyCol=rgba((244*lightR+18*nightGlow)*invFog+hazeR*fog,(248*lightG+20*nightGlow)*invFog+hazeG*fog,(254*lightB+22*nightGlow)*invFog+hazeB*fog);
          const stripeCol=rgba((28*lightR+10*nightGlow)*invFog+hazeR*fog,(98*lightG+26*nightGlow)*invFog+hazeG*fog,(206*lightB+48*nightGlow)*invFog+hazeB*fog);
          const winCol=rgba(255*invFog+hazeR*fog,234*invFog+hazeG*fog,166*invFog+hazeB*fog);
          for(let p=p0;p<=p1;p++){
            const tx0=trainX+p*trainPeriod,tLen=210;
            const sx0=max(0,round(ox+(tx0-X)*k)),sx1=min(width,round(ox+(tx0+tLen-X)*k));
            if(sx0>=sx1)continue;
            const tH=max(2,round(4.6*k));
            for(let x=sx0;x<sx1;x++){
              const latDrop=(x-ox)**2*dM/(R2*F);
              const ty1=round(deckY+latDrop),ty0=ty1-tH;
              for(let y=max(0,ty0);y<min(height,ty1);y++){
                const isStripe=y===ty1-1;
                const isWin=nightGlow>.12&&y===ty0+1&&((x-sx0)&1)===0;
                putPx(x,y,inv+1e-7,isStripe?stripeCol:isWin?winCol:bodyCol);
              }
            }
          }
        }
      }
    }

    // 3. Continuous Volumetric 3D Mid-Range Tokyo Urban Carpet (z = 290 m .. 7,200 m)
    // Slim, crisp, vertically-proportioned Japanese towers & mid-rises across all mid/high altitudes (ZERO flat shoeboxes!)
    if(altCur>80&&altCur<7500){
      const bands=[
        {z:290,  span:54,  wMin:22, wMax:38, depth:34, hMin:20, hMax:64,  neon:.70},
        {z:460,  span:62,  wMin:24, wMax:44, depth:38, hMin:24, hMax:82,  neon:.66},
        {z:680,  span:74,  wMin:28, wMax:50, depth:44, hMin:28, hMax:98,  neon:.62},
        {z:960,  span:88,  wMin:30, wMax:56, depth:48, hMin:30, hMax:114, neon:.58},
        {z:1340, span:104, wMin:34, wMax:62, depth:54, hMin:34, hMax:128, neon:.54},
        {z:1820, span:124, wMin:38, wMax:68, depth:60, hMin:36, hMax:138, neon:.50},
        {z:2460, span:148, wMin:44, wMax:78, depth:68, hMin:38, hMax:146, neon:.46},
        {z:3320, span:178, wMin:48, wMax:88, depth:78, hMin:40, hMax:152, neon:.42},
        {z:4520, span:218, wMin:56, wMax:98, depth:88, hMin:42, hMax:158, neon:.38},
        {z:6200, span:268, wMin:64, wMax:112,depth:96, hMin:44, hMax:164, neon:.34}
      ];
      for(let bi=0;bi<bands.length;bi++){
        const B=bands[bi];
        const dM=B.z+D;
        if(dM>limitDist)continue;
        // Hand off cleanly from close-up Sumida city() below 560 m
        if(altCur<560&&bi<2)continue;
        if(altCur<380&&bi<3)continue;
        const k=F/dM;
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        if(baseY-(B.hMax*1.4)*k>=height||baseY<0)continue;
        const rSpan=(width*.5)/k+B.span*2;
        const i0=floor((X-rSpan)/B.span)-1,i1=ceil((X+rSpan)/B.span)+1;
        for(let i=i0;i<=i1;i++){
          const seed=bi*20011+i*97+17;
          const wx=i*B.span+(random(seed,1)-.5)*B.span*.38;
          const rivGap=abs(mod(wx+1800,3400)-1800)<140;
          if(rivGap||random(seed,2)<.14)continue;
          // Slim realistic tower proportions (never stretched into wide warehouse boxes!)
          const bw=B.wMin+(B.wMax-B.wMin)*random(seed,3);
          const bLen=B.depth*(.68+.48*random(seed,5));
          const zJit=(random(seed,6)-.5)*B.depth*1.35;
          const node=abs(sin(wx*.0011+bi*.85))>.72;
          const bh=(B.hMin+(B.hMax-B.hMin)*pow(random(seed,7),node?.52:1.25))*(node?1.36:1);
          farBox(wx,0,B.z+zJit,bw,bh,bLen,seed,node?B.neon*1.32:B.neon*.55,node&&bh>100?2:0);
          // Secondary staggered neighbor building in wider far slots so mid-altitude Tokyo stays richly populated!
          if(bi>=4&&random(seed,19)>.34){
            const s2=seed+503;
            const bw2=B.wMin+(B.wMax-B.wMin)*random(s2,3);
            const bh2=(B.hMin+(B.hMax-B.hMin)*pow(random(s2,7),1.15))*(node?1.18:.95);
            farBox(wx+bw+8+random(s2,1)*22,0,B.z+zJit+(random(s2,6)-.5)*B.depth*1.1,bw2,bh2,bLen*.88,s2,B.neon*.62,0);
          }
        }
      }
    }

    // 4. Stationary Iconic Tokyo Districts & Hand-Crafted Landmarks (Shibuya, Shinjuku, Minato/Tokyo Tower, Marunouchi, Odaiba/Rainbow Bridge, Yokohama)
    if(altCur<12500){
      const periodC=fw.clusterPeriod;
      for(const cl of fw.clusters){
        const dM=cl.d+D;
        if(dM>limitDist)continue;
        const k=F/dM;
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        if(baseY-(cl.maxH+110)*k>=height||baseY<0)continue;
        const inv=1/dM;
        const fog=smooth(2400,66000+altCur*2.8,dM)*.72;
        const invFog=1-fog;
        const spanX=(width*.5)/k+cl.w;
        const p0=floor((X-spanX-cl.wx)/periodC),p1=ceil((X+spanX-cl.wx)/periodC);
        for(let p=p0;p<=p1;p++){
          const cx=cl.wx+p*periodC;

          // Extruded 3D skyscraper massing for each district (sleek Tokyo tower silhouettes)
          for(let b=0;b<cl.count;b++){
            const seed=p*919+b*43+cl.d;
            const off=(b/(cl.count-1)-.5)*cl.w+(random(seed,1)-.5)*34;
            const zOff=(random(seed,16)-.5)*cl.depth;
            const bw=28+random(seed,2)*38;
            const bLen=30+random(seed,17)*38;
            const distFromCore=abs(off)/(cl.w*.56);
            const bh=max(36,cl.maxH*(1-.50*distFromCore*distFromCore)*(.56+.44*random(seed,3)));
            const style=cl.landmark==='station'?2:(random(seed,18)>.72?1:0);
            farBox(cx+off-bw*.5,0,cl.d+zOff,bw,bh,bLen,seed,cl.neon,style);
          }

          // --- ICONIC TOKYO LANDMARK 1: SHINJUKU TWIN TOCHŌ (243 m) + MODE GAKUEN COCOON TOWER (204 m) ---
          if(cl.landmark==='tocho'){
            // Tokyo Metropolitan Government Building (wide stepped podium + unmistakable twin towers!)
            const tx=cx-80,tz=cl.d-90;
            farBox(tx-48,0,tz,96,128,58,p*311+701,.35,1);          // Wide Gothic podium
            farBox(tx-46,128,tz+4,38,116,46,p*311+702,.20,1);      // Left twin tower (North)
            farBox(tx+8,128,tz+4,38,116,46,p*311+703,.20,1);       // Right twin tower (South)
            // Mode Gakuen Cocoon Tower (rounded elliptical white diagrid skyscraper!)
            const cocX=cx+185,cocD=cl.d-130+D,cocK=F/cocD,cocInv=1/cocD;
            const csx=ox+(cocX-X)*cocK,cH=204*cocK;
            if(csx>-30&&csx<width+30&&cH>5){
              const latDrop=(csx-ox)**2*cocD/(R2*F);
              const cy1=min(height,round(horizon+cocK*(eyeH+cocD*cocD/R2)+latDrop));
              const cy0=max(0,round(cy1-cH));
              const cocW=rgba((214*lightR+18*nightGlow)*invFog+hazeR*fog,(226*lightG+24*nightGlow)*invFog+hazeG*fog,(242*lightB+34*nightGlow)*invFog+hazeB*fog);
              const cocG=rgba((86*lightR+42*nightGlow)*invFog+hazeR*fog,(136*lightG+108*nightGlow)*invFog+hazeG*fog,(184*lightB+134*nightGlow)*invFog+hazeB*fog);
              for(let y=cy0;y<cy1;y++){
                const u=(y-cy0)/max(1,cy1-cy0);
                // Iconic tapered cocoon ellipse silhouette!
                const half=max(1,round(sin(PI*(.12+.76*u))*23*cocK));
                const lx=max(0,round(csx-half)),rx=min(width-1,round(csx+half));
                for(let x=lx;x<=rx;x++){
                  const diag=((x+y)%4===0)||((x-y+256)%4===0);
                  putPx(x,y,cocInv,diag?cocW:cocG);
                }
              }
            }
          }

          // --- ICONIC TOKYO LANDMARK 2: TOKYO TOWER (333 m) + ROPPONGI HILLS MORI TOWER ---
          if(cl.landmark==='tokyotower'){
            // Roppongi Hills Mori Tower beside Tokyo Tower
            farBox(cx+230,0,cl.d-120,76,238,68,p*419+801,.40,1);
            // Sculpted 333 m Tokyo Tower (concave Eiffel-style steel lattice, Main Deck 150m, Top Deck 250m, warm orange Landmark Light at night!)
            const tdM=cl.d-160+D,tk=F/tdM,tInv=1/tdM;
            const tx=ox+(cx-X)*tk,th=333*tk;
            if(tx>-40&&tx<width+40&&th>6){
              const latDrop=(tx-ox)**2*tdM/(R2*F);
              const ty1=min(height,round(horizon+tk*(eyeH+tdM*tdM/R2)+latDrop));
              const ty0=max(0,round(ty1-th));
              const spanY=max(1,ty1-ty0);
              const redDay=rgba(222*lightR*invFog+hazeR*fog,64*lightG*invFog+hazeG*fog,46*lightB*invFog+hazeB*fog);
              const whtDay=rgba(242*lightR*invFog+hazeR*fog,238*lightG*invFog+hazeG*fog,232*lightB*invFog+hazeB*fog);
              // Famous warm golden-orange night Landmark illumination!
              const orangeNight=rgba((255*invFog+hazeR*fog),(138*invFog+hazeG*fog),(42*invFog+hazeB*fog));
              const deckNight=rgba((255*invFog+hazeR*fog),(246*invFog+hazeG*fog),(212*invFog+hazeB*fog));
              const redCol=nightGlow>.22?rgba(
                (222*lightR*(1-nightGlow)+255*nightGlow)*invFog+hazeR*fog,
                (64*lightG*(1-nightGlow)+128*nightGlow)*invFog+hazeG*fog,
                (46*lightB*(1-nightGlow)+38*nightGlow)*invFog+hazeB*fog
              ):redDay;
              const whtCol=nightGlow>.22?rgba(
                (242*lightR*(1-nightGlow)+255*nightGlow)*invFog+hazeR*fog,
                (238*lightG*(1-nightGlow)+214*nightGlow)*invFog+hazeG*fog,
                (232*lightB*(1-nightGlow)+146*nightGlow)*invFog+hazeB*fog
              ):whtDay;

              for(let y=ty0;y<ty1;y++){
                const u=(y-ty0)/spanY; // 0 = tip, 1 = ground legs
                const isTopDeck=abs(u-.25)<.025;
                const isMainDeck=abs(u-.54)<.038;
                let halfM=u<.15?1.5+u*8:isTopDeck?11:isMainDeck?19:(4+pow((u-.12)/.88,1.85)*36);
                const half=max(0,round(halfM*tk));
                const lx=max(0,round(tx-half)),rx=min(width-1,round(tx+half));
                const archGap=u>.80?round(half*(u-.80)/.24):0; // Open arched legs at base!
                const band=((u*7)|0)&1;
                const col=(isMainDeck||isTopDeck)&&nightGlow>.18?deckNight:(band?whtCol:redCol);
                const rowOff=y*width;
                for(let x=lx;x<=rx;x++){
                  if(archGap>0&&abs(x-tx)<archGap)continue;
                  // Crisp lattice texture inside lower tower body
                  if(u>.58&&!isMainDeck&&half>=4&&abs(x-tx)<half-1&&((x+y)&1)===0&&nightGlow<.25)continue;
                  if(depthMap[rowOff+x]<=tInv){
                    px[rowOff+x]=nightGlow>.25&&abs(x-tx)<max(1,half*.45)&&!isMainDeck&&!isTopDeck?orangeNight:col;
                    depthMap[rowOff+x]=tInv;
                  }
                }
              }
              if(ty0>1){
                const bx=round(tx);
                putPx(bx,ty0-1,tInv,rgba(255,82,62));
                if(blink)putPx(bx,ty0-2,tInv,rgba(255,220,160));
              }
            }
          }

          // --- ICONIC TOKYO LANDMARK 3: SHIBUYA / AKIHABARA GIANT NEON CANYON ---
          if(cl.landmark==='shibuya'&&nightGlow>.08){
            // Vibrant multi-color giant LED billboard wall along Shibuya Scramble front!
            const sdM=cl.d-180+D,sk=F/sdM,sInv=1/sdM;
            const sBase=horizon+sk*(eyeH+sdM*sdM/R2);
            for(let m=0;m<9;m++){
              const bx=cx+(m-4)*96,sx=ox+(bx-X)*sk;
              if(sx<-25||sx>width+25)continue;
              const latDrop=(sx-ox)**2*sdM/(R2*F);
              const bwPx=max(2,round(28*sk)),bhPx=max(3,round((38+36*random(m,5))*sk));
              const y1=min(height,round(sBase+latDrop-12*sk));
              const y0=max(0,y1-bhPx);
              const nRGB=NEON_PAL[(m+p)%NEON_PAL.length];
              const glowC=rgba(nRGB[0]*invFog+hazeR*fog,nRGB[1]*invFog+hazeG*fog,nRGB[2]*invFog+hazeB*fog);
              const frameC=rgba(255*invFog+hazeR*fog,248*invFog+hazeG*fog,220*invFog+hazeB*fog);
              for(let y=y0;y<y1;y++){
                const rowOff=y*width;
                for(let x=max(0,round(sx-bwPx*.5));x<min(width,round(sx+bwPx*.5));x++){
                  if(depthMap[rowOff+x]>sInv)continue;
                  const stripe=((y-y0)%3)===1&&((x+m)%2)===0;
                  px[rowOff+x]=stripe?frameC:glowC;
                  depthMap[rowOff+x]=sInv;
                }
              }
            }
          }

          // --- ICONIC TOKYO LANDMARK 4: TOKYO BAY RAINBOW BRIDGE + ODAIBA FERRIS WHEEL + FUJI TV ORB + BAY FERRIES ---
          if(cl.landmark==='odaiba'){
            const bdM=cl.d-380+D,bk=F/bdM,bInv=1/bdM;
            const bWaterY=horizon+bk*(eyeH+bdM*bdM/R2);
            // 4a) Rainbow Bridge (twin tall white suspension towers + catenary cables + lit double deck + bay water reflection!)
            const brSpan=920,pL=cx-320,pR=cx+260;
            const sxL=ox+(pL-X)*bk,sxR=ox+(pR-X)*bk;
            if(sxR>-40&&sxL<width+40){
              const pylonCol=rgba((232*lightR+24*nightGlow)*invFog+hazeR*fog,(236*lightG+24*nightGlow)*invFog+hazeG*fog,(244*lightB+20*nightGlow)*invFog+hazeB*fog);
              const cableCol=rgba((210*lightR+42*nightGlow)*invFog+hazeR*fog,(220*lightG+30*nightGlow)*invFog+hazeG*fog,(236*lightB+20*nightGlow)*invFog+hazeB*fog);
              const deckCol=rgba((184*lightR+62*nightGlow)*invFog+hazeR*fog,(190*lightG+42*nightGlow)*invFog+hazeG*fog,(202*lightB+16*nightGlow)*invFog+hazeB*fog);
              // Twin suspension pylons (126 m tall)
              for(const pxW of [pL,pR]){
                const sx=round(ox+(pxW-X)*bk);
                if(sx<-10||sx>width+10)continue;
                const lat=(sx-ox)**2*bdM/(R2*F);
                const py1=min(height,round(bWaterY+lat)),py0=max(0,round(py1-126*bk));
                const pw=max(1,round(11*bk));
                for(let y=py0;y<py1;y++){
                  const u=(y-py0)/max(1,py1-py0);
                  const crossBar=abs(u-.12)<.05||abs(u-.50)<.05;
                  for(let x=max(0,sx-pw);x<=min(width-1,sx+pw);x++){
                    if(!crossBar&&pw>=3&&abs(x-sx)<pw-1)continue;
                    putPx(x,y,bInv,pylonCol);
                  }
                }
                // Night shimmer reflection under bridge tower on Tokyo Bay!
                if(nightGlow>.18){
                  const reflC=rgba(255*invFog+hazeR*fog,216*invFog+hazeG*fog,142*invFog+hazeB*fog);
                  for(let ry=1;ry<=min(16,round(50*bk));ry++){
                    if((ry&1)===0)putPx(sx+round(sin(clock*3+ry)*1.2),py1+ry,bInv,reflC);
                  }
                }
              }
              // Sweeping catenary cables & lit bridge roadway
              const xStart=max(0,round(ox+(cx-brSpan*.55-X)*bk));
              const xEnd=min(width,round(ox+(cx+brSpan*.48-X)*bk));
              const deckH=52;
              for(let x=xStart;x<xEnd;x++){
                const wxCur=X+(x-ox)/bk;
                const lat=(x-ox)**2*bdM/(R2*F);
                const yDeck=round(bWaterY+lat-deckH*bk);
                // Rainbow-accented deck lights at night!
                let dCol=deckCol;
                if(nightGlow>.18&&((x&3)===0)){
                  const nRGB=NEON_PAL[((x>>2)+floor(clock))%NEON_PAL.length];
                  dCol=rgba(nRGB[0]*invFog+hazeR*fog,nRGB[1]*invFog+hazeG*fog,nRGB[2]*invFog+hazeB*fog);
                }
                putPx(x,yDeck,bInv,dCol);
                putPx(x,yDeck+1,bInv,deckCol);
                // Parabolic main suspension cable between towers & anchorages
                let cabH=deckH;
                if(wxCur>=pL&&wxCur<=pR){
                  const u=(wxCur-pL)/(pR-pL)*2-1;
                  cabH=deckH+10+(122-deckH-10)*u*u;
                }else if(wxCur<pL){
                  const u=sat((wxCur-(cx-brSpan*.55))/(pL-(cx-brSpan*.55)));
                  cabH=deckH+(122-deckH)*u*u;
                }else{
                  const u=sat(((cx+brSpan*.48)-wxCur)/((cx+brSpan*.48)-pR));
                  cabH=deckH+(122-deckH)*u*u;
                }
                const yCab=round(bWaterY+lat-cabH*bk);
                putPx(x,yCab,bInv,cableCol);
                // Vertical suspender cables
                if(((x&5)===0)&&yCab<yDeck){
                  for(let sy=yCab+1;sy<yDeck;sy+=2)putPx(x,sy,bInv,cableCol);
                }
              }
            }

            // 4b) Odaiba Giant Ferris Wheel (Daikanransha, 115 m diameter — glowing neon rainbow ring at night!)
            const fwX=cx+580,fsx=ox+(fwX-X)*k;
            const fwR=max(4,round(56*k));
            if(fsx>-fwR-4&&fsx<width+fwR+4&&fwR>=4){
              const lat=(fsx-ox)**2*dM/(R2*F);
              const fcy=round(baseY+lat-66*k);
              const rimDay=rgba(226*lightR*invFog+hazeR*fog,232*lightG*invFog+hazeG*fog,242*lightB*invFog+hazeB*fog);
              const steps=max(24,fwR*6);
              for(let s=0;s<steps;s++){
                const ang=s/steps*2*PI+clock*.18;
                const pxX=round(fsx+cos(ang)*fwR),pxY=round(fcy+sin(ang)*fwR);
                const nRGB=NEON_PAL[floor(mod(ang/(2*PI)*NEON_PAL.length,NEON_PAL.length))];
                const col=nightGlow>.12?rgba(nRGB[0]*invFog+hazeR*fog,nRGB[1]*invFog+hazeG*fog,nRGB[2]*invFog+hazeB*fog):rimDay;
                putPx(pxX,pxY,inv,col);
                // Inner glowing neon spoke every 45 deg
                if(s%max(3,floor(steps/8))===0){
                  for(let rStep=1;rStep<fwR;rStep+=2){
                    putPx(round(fsx+cos(ang)*rStep),round(fcy+sin(ang)*rStep),inv,col);
                  }
                }
              }
              // A-frame support legs
              const legY1=round(baseY+lat);
              for(let y=fcy;y<legY1;y++){
                const t=(y-fcy)/max(1,legY1-fcy);
                putPx(round(fsx-t*fwR*.55),y,inv,rimDay);
                putPx(round(fsx+t*fwR*.55),y,inv,rimDay);
              }
            }

            // 4c) Fuji TV Metallic Sphere Landmark beside Ferris Wheel
            const orbX=cx+390,osx=ox+(orbX-X)*k,orbR=max(2,round(19*k));
            if(osx>-orbR-4&&osx<width+orbR+4&&orbR>=2){
              farBox(orbX-54,0,cl.d,108,118,52,p*733+901,.35,1);
              const lat=(osx-ox)**2*dM/(R2*F);
              const ocy=round(baseY+lat-86*k);
              const orbCol=nightGlow>.18?rgba(128*invFog+hazeR*fog,228*invFog+hazeG*fog,255*invFog+hazeB*fog):rgba(232*lightR*invFog+hazeR*fog,238*lightG*invFog+hazeG*fog,246*lightB*invFog+hazeB*fog);
              for(let dy=-orbR;dy<=orbR;dy++)for(let dx=-orbR;dx<=orbR;dx++){
                if(dx*dx+dy*dy<=orbR*orbR)putPx(round(osx+dx),ocy+dy,inv+1e-7,orbCol);
              }
            }

            // 4d) Animated Tokyo Bay Ferries with wakes & night nav lights
            for(let f=0;f<3;f++){
              const dir=f%2?1:-1;
              const fx=cx+(mod((f*480+dir*clock*14),1600)-800);
              const fsxB=round(ox+(fx-X)*bk);
              if(fsxB<2||fsxB>width-3)continue;
              const lat=(fsxB-ox)**2*bdM/(R2*F);
              const fy=round(bWaterY+lat+2+f*2);
              const hullC=rgba((225*lightR+14*nightGlow)*invFog+hazeR*fog,(230*lightG+14*nightGlow)*invFog+hazeG*fog,(236*lightB+12*nightGlow)*invFog+hazeB*fog);
              const wakeC=rgba((210*lightR)*invFog+hazeR*fog,(232*lightG)*invFog+hazeG*fog,(244*lightB)*invFog+hazeB*fog);
              for(let bx=-2;bx<=2;bx++)putPx(fsxB+bx,fy,bInv,hullC);
              if(nightGlow>.15){
                putPx(fsxB,fy-1,bInv,rgba(255,228,142));
                putPx(fsxB+dir*2,fy-1,bInv,dir>0?rgba(72,255,136):rgba(255,72,64));
              }else{
                for(let wk=3;wk<=7;wk++)putPx(fsxB-dir*wk,fy,bInv,wakeC);
              }
            }
          }
        }
      }
    }

    // 5. Continuous Earth-Curved Greater Tokyo + Tokyo Bay + Haneda Ground Plane (y = yStart .. height-1)
    // Uses true averaged mip night-emission density + crisp world-space high-frequency sparkle (ZERO bathroom tiles, ZERO smeared night blobs!)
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
      const uTexPerPx=step*.1;
      let uMip=0;
      if(uTexPerPx>8)uMip=4;else if(uTexPerPx>4)uMip=3;else if(uTexPerPx>2)uMip=2;else if(uTexPerPx>1)uMip=1;
      const uArr=fw.urbanMips[uMip],uSize=1024>>uMip,uMask=uSize-1,uScale=.1/(1<<uMip);
      const macroMix=smooth(3400,22000,dM);
      const mTexPerPx=step/125;
      let mMip=0;
      if(mTexPerPx>8)mMip=4;else if(mTexPerPx>4)mMip=3;else if(mTexPerPx>2)mMip=2;else if(mTexPerPx>1)mMip=1;
      const mArr=fw.macroMips[mMip],mSize=1024>>mMip,mMask=mSize-1,mScale=(1/125)/(1<<mMip);

      const uRow=(floor(dM*uScale)&uMask)*uSize;
      const mRow=(floor(dM*mScale)&mMask)*mSize;
      const fogFar=max(165000,limitDist*.92);
      const fog=smooth(7500,fogFar,dM)*.64;
      const invFog=1-fog;
      const rowOff=y*width;
      // Power-of-two quantized world-metre sparkle cell so dSpark advances monotonically in true world metres (ZERO vertical barcode streaks!)
      const oct=max(4,floor(Math.log2(max(16,step*1.35))));
      const sparkInv=1/(1<<oct);
      const dSpark=floor(dM*sparkInv);
      let wx=X-ox*step;
      for(let x=0;x<width;x++,wx+=step){
        if(y<colLimb[x])continue;
        const idx=rowOff+x;
        if(depthMap[idx]>=inv)continue;
        const uc=uArr[uRow+(floor(wx*uScale)&uMask)];
        let r=uc&255,g=(uc>>8)&255,b=(uc>>16)&255;
        let emit=(uc>>>24)/255;
        if(macroMix>0){
          const mc=mArr[mRow+(floor((wx+32000)*mScale)&mMask)];
          const u=1-macroMix;
          r=r*u+(mc&255)*macroMix;
          g=g*u+((mc>>8)&255)*macroMix;
          b=b*u+((mc>>16)&255)*macroMix;
          emit=emit*u+((mc>>>24)/255)*macroMix;
        }
        r=r*lightR+3*dark;
        g=g*lightG+5*dark;
        b=b*lightB+13*dark;
        if(nightGlow>0&&emit>.05){
          // Soft ambient urban light pool + crisp pinpoint multi-color jewel sparkle (never washed-out blobs or vertical streaks!)
          const amb=nightGlow*emit*.32;
          r+=(146-r)*amb;g+=(96-g)*amb;b+=(62-b)*amb;
          const xSpark=floor(wx*sparkInv);
          const sp=random(xSpark*3+oct*17+7,dSpark*5+oct*31+11);
          const thresh=1-emit*.82;
          if(sp>thresh){
            const strength=sat((sp-thresh)/(1-thresh+.001));
            const e=nightGlow*(.42+.58*strength);
            if(emit>.68&&sp>.88){
              // Sparkling Tokyo neon & arterial cyan/magenta/gold jewels
              const nc=NEON_PAL[(xSpark+dSpark)&3];
              r+=(nc[0]-r)*e;g+=(nc[1]-g)*e;b+=(nc[2]-b)*e;
            }else if(emit>.52){
              // Warm sodium-amber expressway & avenue threads
              r+=(255-r)*e;g+=(196-g)*e;b+=(98-b)*e;
            }else{
              // Crisp warm-gold residential streetlights
              r+=(238-r)*e*.82;g+=(174-g)*e*.82;b+=(104-b)*e*.82;
            }
          }
        }
        px[idx]=rgba(r*invFog+hazeR*fog,g*invFog+hazeG*fog,b*invFog+hazeB*fog);
        depthMap[idx]=inv;
      }
    }

    // 6. Stationary Kanto Mountain Ranges & Iconic Snow-Capped Mount Fuji (34 km .. 256 km)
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
        const snowLine=kind===2?2320+160*sin(i0*.42)+90*cos(i0*1.1):9999;
        for(let y=yTop;y<yEnd;y++){
          const idx=y*width+x;
          if(depthMap[idx]>inv)continue;
          const elevAtY=h*(1-(y-yTop)/span);
          let r,g,b;
          if(kind===2&&elevAtY>snowLine){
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
    const fade=1-smooth(2400,13000,alt);
    const a=s.day*(1-(s.cover||0))*(1-(s.dusk||0))*(1-(s.dawn||0))*fade;
    if(a>=.01){
      const grad=c.createLinearGradient(0,0,0,h*.52);
      grad.addColorStop(0,'#58b0de');grad.addColorStop(.52,'#a7dced');grad.addColorStop(1,'#ffefd0');
      c.save();c.globalAlpha=a;c.fillStyle=grad;c.fillRect(0,0,w,h);c.restore();
    }
    // Subtle authentic Tokyo urban skyglow band along the horizon at night
    const nGlow=(s.night||0)*fade*.55;
    if(nGlow>=.02){
      const midY=h*(.25+.17*close(alt));
      const grad=c.createLinearGradient(0,midY-h*.22,0,midY+h*.10);
      grad.addColorStop(0,'rgba(22,30,58,0)');
      grad.addColorStop(.68,'rgba(68,48,88,0.45)');
      grad.addColorStop(1,'rgba(118,74,86,0.58)');
      c.save();c.globalAlpha=nGlow;c.fillStyle=grad;c.fillRect(0,0,w,h);c.restore();
    }
  }
  function preview(c,t,w,h,s,alt,wind=10){
    if(!ready())return 0;
    const isTwilight=(s.dusk||0)>.3||(s.dawn||0)>.3;
    const isNight=!isTwilight&&(s.night||0)>.45;
    const grad=c.createLinearGradient(0,0,0,h*.52);
    grad.addColorStop(0,isNight?'#071022':isTwilight?'#6c4268':'#58b0de');
    grad.addColorStop(.62,isNight?'#182648':isTwilight?'#c46d7a':'#a7dced');
    grad.addColorStop(1,isNight?'#3d3358':isTwilight?'#ffbc84':'#ffefd0');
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
