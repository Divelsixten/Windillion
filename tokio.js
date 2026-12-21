/* Windillion 0.4.36 – Tokyo (Sumida to Greater Tokyo, Tokyo Bay & Mount Fuji).
 * Same camera, pixel art and scene in game and viewer.
 * X follows the Sumida river, y is altitude above water, z measures distance across.
 * Close-up Sumida Z-buffer transitions continuously into curved earth Greater Tokyo,
 * Tokyo Bay, stationary skyline clusters, Kanto mountains & Mount Fuji up to 32,000 m.
 */
window.Tokio048 = (() => {
  'use strict';
  const version = '0.4.8', revision = '0.4.36', base = 2.4, R2 = WindWorld.diameter;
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
  let airAt;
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
    const f=round((1-exp(-.00067*max(0,z-40)))*20),l=round(lum*14),key=f*32+l;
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

  // Sumida corridor. Coordinates are metres in the same frame as the camera.
  // A single parcel query supplies both the relief and the footprints.
  const pow=Math.pow;
  const clusters=[
    {name:'shibuya',wx:-830,d:1440,w:780,depth:470,count:22,maxH:175,neon:.94,landmark:'shibuya'},
    {name:'shinjuku',wx:1120,d:2480,w:890,depth:690,count:34,maxH:245,neon:.32,landmark:'tocho'},
    {name:'minato',wx:-680,d:3340,w:1160,depth:720,count:25,maxH:204,neon:.29,landmark:'tokyotower'},
    {name:'marunouchi',wx:3280,d:2860,w:940,depth:450,count:24,maxH:170,neon:.12,landmark:'station'},
    {name:'odaiba',wx:2250,d:4850,w:1110,depth:280,count:11,maxH:125,neon:.52,landmark:'odaiba'},
    {name:'ikebukuro',wx:-2430,d:5820,w:1320,depth:820,count:34,maxH:215,neon:.43,landmark:'sunshine'},
    {name:'yokohama',wx:-3890,d:11300,w:2300,depth:1050,count:37,maxH:245,neon:.28,landmark:'landmark'}
  ];
  const clusterPeriod=32000;
  const districtX=x=>x-clusterPeriod*round(x/clusterPeriod);
  function noise(x,y){
    const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
    return ((1-a)*random(i,j)+a*random(i+1,j))*(1-b)+((1-a)*random(i,j+1)+a*random(i+1,j+1))*b;
  }
  function riverAxis(z){
    return -370+240*sin(z*.0026-.6)+z*.17+max(0,z-2240)*.39;
  }
  function bayLeft(z){
    return 1180-2650*smooth(4600,10300,z)+620*sin(z*.00067)+260*sin(z*.00146);
  }
  function bayRight(z){
    return 3250+12000*smooth(4350,20300,z)-7250*smooth(20500,32000,z)+670*sin(z*.0013);
  }
  const EAST=1, GREEN=2, WATER=3, BANK=4, BRIDGE=5, PORT=6, AIR=7, RUNWAY=8, ROAD=9, RAIL=10, TEMPLE=11;
  const westRoad=z=>-560-277*sin(z*.0017+.35)-z*.135;
  const lineZ=x=>2250+470*sin(x*.0012-.21)+x*.18;
  const airX=1610,airZ=11800;
  // The waterway, its banks, traffic corridors and parks reserve ground before
  // buildings are placed. The bay itself is unique, even on long flights.
  function parcel(x,z,n,margin=0){
    const u=districtX(x);
    if(z>4050&&z<31000){
      const dx=x-airX,dz=z-airZ;
      const a=dx+.36*dz,b=dz-.36*dx;
      if(abs(a)<1840&&abs(b)<1230){
        return abs(abs(b)-856)<77||abs(a+800)<75&&abs(b)<866?RUNWAY:AIR;
      }
      // Keep Haneda clear of freight lots. Only the causeway crosses the inlet.
      if(abs(a)<1940&&abs(b)<1315)return GREEN;
      const road=abs(dz-.14*dx);
      if(x<airX&&x>bayLeft(z)-520&&road<1380){
        if(road<70)return ROAD;
        const berm=420+90*sin(.003*x)+220*smooth(-1250,-260,x);
        if(road<berm)return road<berm-54?GREEN:BANK;
        if(x<bayLeft(z)+210)return GREEN;
        if(road<115)return BANK;
        return WATER;
      }
      const west=bayLeft(z),east=bayRight(z);
      const edge=min(x-west,east-x,(z-4270)*2+90*sin(x*.004),(30900-z)*1.3+510*sin(x*.001));
      if(edge>-margin){
        if(abs(x-2250)<640&&z>4620&&z<5190)return EAST;
        if(z>4960&&z<9550&&edge<1400){
          const jetty=floor((z+x*.08)/820);
          if(mod(x+.22*z,845)>162&&mod(z+x*.08,820)>110+275*random(jetty,11)
             &&edge<540+820*random(jetty,12))return PORT;
        }
        // The cross-bay viaduct meets a man-made service island.
        if(((x-5600)/575)**2+((z-14600)/330)**2<1)return AIR;
        
        return WATER;
      }
      if(edge>-260&&z<9550&&z>4800)return PORT;
    }
    const arterial=abs(u-westRoad(z)),express=abs(z-lineZ(u));
    const road=min(arterial,express),rail=abs(z-580);
    if(z<5050){
      const width=42+z*.026;
      const r=abs(u-riverAxis(z))-width;
      const inlet=abs(z-3670-180*sin(u*.002)-u*.18)-61;
      const delta=u<riverAxis(z)?min(r,inlet):r;
      if(delta<margin+21){
        if(road<16||rail<9||abs(mod(z-.13*u,786)-393)<12)return BRIDGE;
        return delta<0?WATER:BANK;
      }
    }
    if(z>6200&&z<37000){
      const tr=abs(x+2550+z*.22-750*sin(z*.00061)-270*cos(z*.0012))-(95+.008*z);
      if(tr<40+margin)return abs(mod(z+.23*x,2000)-1000)<40?BRIDGE:tr<0?WATER:BANK;
    }
    if(rail<11+margin)return RAIL;
    if(road<20+margin&&z<24500)return ROAD;
    if(abs(u+392)<168&&abs(z-1140)<151)return TEMPLE;
    const garden=((u-80)/553)**2+((z-2910)/377)**2+.17*(n-.5);
    if(garden<1.14)return garden>.89?WATER:GREEN;
    const park=((u+740)/297)**2+((z-1770)/249)**2;
    if(park<1+.33*(n-.5)||((u-460)/161)**2+((z-965)/217)**2<1)return GREEN;
    if(n>.712&&z>460)return GREEN;
    return EAST;
  }

  // Indexed daylight paint, with a second ramp for emissive materials.
  const ink=[
    0x8598ab,0xe8ddd0,0xa7b6b9,0xcebcac,0x6496b0,0xb36954,0x687e96,0xc7c3bc,
    0xc6b8ab,0x9e7474,0x526787,0xfbf0d2,0x63718a,0x465773,0xadb7c2,0xf1d9ac,
    0x226790,0x288caf,0x61c6cb,0xb0e8e0,0x315f59,0x487955,0x659550,0x8bb657,
    0xe9a3ab,0xffc9bd,0xdee4da,0xdb6154,0x5b8983,0xbda86b,0x9cb073,0xccbf8c,
    0x264f61,0x426f6c,0x639170,0x8da868,0x204e49,0x306b56,0x51855f,0x85a569,
    0x576e99,0x8295b9,0x9fb1cc,0xe2e8ee,0xfff6de,0xa7c2da,0x277999,0x449aa9
  ];
  let table,tableLight;
  function paints(){
    if(tableLight===lighting)return table;
    tableLight=lighting;
    if(!table)table=new Uint32Array(32*64*32);
    for(let f=0;f<32;f++){
      const mist=f/32;
      for(let m=0;m<ink.length;m++){
        const c=ink[m],R=c>>16,G=c>>8&255,B=c&255;
        for(let i=0;i<32;i++){
          const value=.61+(i&15)*.046;
          const lit=i>=16?max(dark,warm*.24):0;
          const road=m===12||m===15||m===26;
          const gold=road||m%4!==0;
          const r=R*value*(.108+.892*sun+.21*warm)+3*dark;
          const g=G*value*(.158+.842*sun-.045*warm)+6*dark;
          const b=B*value*(.31+.69*sun-.18*warm)+14*dark+(1-value)*25;
          const a=lit*(road?.96:.72+.27*(i&7)/7);
          table[(f<<11)+(m<<5)+i]=rgba(
            (r*(1-a)+(gold?255:141)*a)*(1-mist)+(19+155*sun+65*warm+15*dark)*mist,
            (g*(1-a)+(gold?road?158:204:217)*a)*(1-mist)+(34+170*sun+15*warm)*mist,
            (b*(1-a)+(gold?road?61:127:255)*a)*(1-mist)+(66+162*sun-24*warm)*mist);
        }
      }
    }
    return table
  }
  // Horizon strips use the same world samples on the way up and down. Keep a
  // sliding interval per strip so memory stays bounded during long flights.
  const rows=[],mask=2047;
  function initRows(){
    if(rows.length)return;
    for(let z=152;z<740000;z+=max(2.7,z*(z<14000?.0062:z<110000?.0078:z<239000?.0058:.016))){
      const pitch=max(1.8,z*.00197);
      rows.push({z,pitch,first:Infinity,last:-Infinity,high:0});
    }
  }
  // Compressed panorama of central Honshu. Units below are kilometres.
  // The Fuji near field and the alpine ridges share one depth buffer.
  function honshu(r,i,x,z,n,v){
    const idx=i&mask,u=x*.001,d=z*.001;
    const warp=noise(u/18,d/17)*2-1;
    const fine=noise(u/3+32,d/3.7);
    const arm=62*Math.exp(-(((u+72)/18)**2));
    const coast=202+.27*u+arm+12*sin(u*.068)+5*sin(u*.174)
      +14*warp+4*(fine-.5)+1.7*n-d;
    const island=1-((u-75+.6*(d-288))/13)**2-((d-288)/29)**2+(fine-.5)*.6;
    const inland=max(coast,island*8);
    let h=0,c=16,t=6,e=0;
    if(inland<=0){
      // Offshore shelf, a thin surf edge, then a quieter offshore blue.
      c=inland>-.92?18:inland>-4?17:16;
      t=round(4+1.5*warp+3*smooth(-24,0,inland)+n);
    }else{
      const ridgeAxis=134+.48*u+5*sin(u*.14)+6*warp;
      const belt=Math.exp(-(((d-ridgeAxis)/23)**2));
      const fault=abs(noise(u/10+101,d/13)*2-1);
      const spur=1-abs(fine*2-1);
      const edge=smooth(.1,17,inland);
      const stream=abs(u-7-18*sin(d*.064)-5*warp-2*fine);
      const channel=stream<.56&&d>138&&coast>0;
      const basin=1-smooth(1,9+5*warp,stream);
      const dry=(1-basin*smooth(117,145,d)*.93);
      h=edge*dry*(120+630*(1+warp)+180*spur+1750*belt)*(1-.59*fault)*(.88+.12*spur)+n*24;
      if(channel){c=17;t=9;h*=.5}
      else if(h>2320+290*(fine-.4)+130*(v-.5)){
        c=h>2650+100*v?44:45;t=round(5+4*spur);
      }else if(h>1700){
        c=40+floor(2*spur);t=round(6+3*fine)
      }else if(h<225&&island<0){
        const city=noise(u/6+12,d/8)>.59;
        c=inland<.65?31:city?(v>.44?2:6):n>.55?30:29;
        t=round(5+5*v);e=city&&v>.5?16:0;
      }else{
        c=36+floor(min(3,1.25+warp+spur+n*.61));t=round(5+4*spur+2*n)
      }
    }
    r.h[idx]=h;r.high=max(r.high,h);r.tint[idx]=(c<<5)+t+e;r.wall[idx]=0;
  }
  function sample(r,i){
    const x=r.pitch*i,z=r.z,idx=i&mask;
    const v=random(i,r.id),n=noise(x/497+5,z/601),q=noise(x/128,z/111+9);
    if(z>104000){honshu(r,i,x,z,n,v);return}
    let h=0,c=0,t=8,e=false,wall=0;
    const zone=parcel(x,z,n);
    const hill=z>15100&&zone!==WATER&&zone!==BRIDGE;
    const coast=max(bayLeft(z)-x,x-bayRight(z),z-30200+810*sin(x*.0006));
    const valley=abs(x+2550+z*.22-750*sin(z*.00061)-270*cos(z*.0012));
    const mass=hill?smooth(16300,45500,z+4100*sin(x*.00033)+abs(x)*.29)*
      smooth(680,9200,coast)*max(smooth(650,4700,valley),smooth(32000,47000,z)):0;
    if(mass>.022){
      const a=noise(x/12600,z/11000),b=noise(x/4100+9,z/3640),d=noise(x/1150,z/1630);
      const ridge=1-abs(b*2-1);
      const hills=(120+1370*a+365*ridge+188*d+73*n+33*q)*(.52+.48*ridge);
      const skirts=1-.56*smooth(34000,51000,z)*(1-smooth(67000,82000,z))*smooth(32000,9000,abs(x-16000));
      h=mass*hills*skirts;
      const dx=(x-18200)/15500,dz=(z-85100)/16800;
      const radius=sqrt(dx*dx+dz*dz);
      // Distorted radial ridges. Snow follows gullies and altitude.
      const angle=Math.atan2(dx,dz);
      const fold=noise(angle*4+radius*1.7,11+radius*3);
      const gully=noise(angle*12+fold*2,30+radius*4);
      const ridgeR=radius*(1+.14*(fold-.5)+.06*(gully-.5));
      const cone=3750*pow(sat((1.08-ridgeR)/1.035),1.75);
      const blend=smooth(.14,.57,1-radius);
      h=h*(1-.65*blend)+max(0,cone-h*(1-.65*blend))*.45*blend;
      if(cone>h){
        h+=smooth(0,370,cone-h)*(cone-h);
        h+=blend*(102*(d-.5)+74*(n-.5)+90*(gully-.5));
      }
      if(h>1680&&radius<.6){
        const snow=smooth(2100,3000,h+(fold-.5)*620+(gully-.5)*860+180*(n-.5));
        c=snow>.64?dx+gully*.1<.03?44:45:snow>.34?42:h>2060?41:36+floor(d*2);
        t=6+round(4*d+gully*2);
      }else if(h>80||mass>.3){
        c=(h>820||z>51000?36:32)+floor(min(3,d*2+n+v*.85));
        t=5+round(4*q+3*v);
      }else{c=28+floor(v*4);t=5+round(4*q+3*v)}
    }else if(zone===WATER){
      const sea=z>4400&&x>bayLeft(z);
      c=sea?16:17;t=round(4+n*2+v*1.8+sin(z*.00072));
      if(!sea&&q<.12)t+=2;
      if(v>.986&&q>.58)c=sea?17:18;
      if(sea){
        const shallows=min(x-bayLeft(z),bayRight(z)-x,z-4280,30700-z);
        t+=round(3*(1-smooth(200,2400,shallows+390*n)));
        if(shallows<215+195*n)c=17;
      }
      if(v>.9993&&sea)c=19;
    }else if(zone===BANK||zone===GREEN||zone===TEMPLE){
      const crown=noise(x/19,z/17);
      const cherry=crown>.7&&z<4600||q>.73&&n>.58;
      h=zone===BANK?2.8:4+q*7+crown*7;
      c=cherry?crown>.83?25:24:20+min(3,floor(crown*2.8+q*1.45));
      t=round(4+crown*6+v*2);
      if(zone===GREEN&&n>.864&&q<.61){c=17;h=1}
      else if(zone===GREEN&&z<4200&&crown>.48&&v>.54)wall=2;
    }else if(zone===BRIDGE||zone===ROAD||zone===RAIL){
      c=zone===BRIDGE?14:12;h=zone===BRIDGE?1:2;t=6+round(3*v);e=v>.24;
    }else if(zone===RUNWAY||zone===AIR){
      c=zone===RUNWAY?13:q>.68?14:28;t=round(6+v*4);e=zone===RUNWAY&&v>.53;
      if(zone===AIR&&abs(x-5600)<580){h=21;c=26;e=v>.3}
      if(zone===AIR&&abs(z-airZ)<280&&abs(x-airX)<850){c=26;h=16+v*6;e=v>.65}
    }else if(zone===PORT){
      const dock=mod(x+.22*z,55),freight=random(floor((x+.22*z)/55),floor((z+x*.08)/108));
      const stack=mod(z+x*.08,108);
      c=stack<20?12:dock<13?0:freight>.84?27:freight>.53?14:freight>.31?7:4;
      t=round(4+v*2+(dock>31?3:0));h=stack<20?1:6+q*10;e=v>.89;
    }else{
      // A skew lattice of narrow streets, plots and roof ridges. Roof colours
      // are chosen per address, never per animation frame.
      const lot=z<3900?21:z<8400?32:z<14500?48:93;
      const u=(x+125*sin(z*.0014)+.16*z)/lot;
      const w=(z+.17*x+55*sin(x*.0021))/(lot*1.18);
      const bx=floor(u),bz=floor(w),a=u-bx,b=w-bz;
      const pick=random(bx,bz),ward=noise(x/860,z/840);
      const avenue=(!(bx&7)&&a<.70)||(!(bz&7)&&b<.57);
      const suburb=z>10600&&ward<.5;
      if(avenue||a<.095||b<.1){
        c=avenue?12:13;t=avenue?10:6;e=avenue&&v>.25;h=.5;
      }else if(suburb&&q>.61||n<.213||q>.83){
        c=suburb?28+floor(pick*4):20+floor(pick*4);t=5+round(6*v);h=4+pick*7;
      }else{
        c=pick>.84?ward>.52?5:4:pick>.65?ward>.55?3:2:pick>.41?7:pick>.17?ward>.35?0:8:6;
        t=round((a<.31?4:b>.65?6:8)+q*3);
        h=(6+floor(8*pick)*1.6+(ward>.66?10:0))*(.72+.44*n);
        if(a<.25||b<.2){h*=.61;t=4}
        e=v>(ward>.54?.78:.93);
        wall=1;
      }
    }
    if(z>92400){
      honshu(r,i,x,z,n,v);
      const f=smooth(92400,104000,z);
      h+=(r.h[idx]-h)*f;
      if(v<f){r.h[idx]=h;r.high=max(r.high,h);return}
    }
    if(z>47500&&z<98000){
      // Five lakes and pockets of cultivation in the volcanic foothills.
      const u=x*.001,d=z*.001;
      const lake=14+sin(d*.69)*2.6-u;
      const shore=((u-17.6)/5.6)**2+((d-70+.42*lake)/1.47)**2;
      const bowl=min(shore,((u-9)/3.4)**2+((d-73)/1.52)**2,((u-26)/2.9)**2+((d-72)/1.9)**2);
      if(bowl<2.6){
        h+=(455-h)*(1-smooth(.8,2.6,bowl));
        if(bowl+.22*q<1){c=17;t=7;h=455}
      }else if(h<370&&n>.32){
        c=q>.61?2:n>.6?30:28;t=round(5+4*v);e=q>.61&&v>.74;
      }
    }
    r.h[idx]=h;r.high=max(r.high,h);
    r.tint[idx]=(c<<5)+t+(e?16:0);
    r.wall[idx]=wall;
  }
  function cache(r,start,end){
    if(start>=r.first&&end<=r.last)return;
    if(!r.h){
      r.id=round(12*r.z);
      r.h=new Float32Array(mask+1);r.tint=new Uint16Array(mask+1);r.wall=new Uint8Array(mask+1);
    }
    if(start>r.last||end<r.first){
      for(let i=start;i<=end;i++)sample(r,i);
      r.first=start;r.last=end;
    }else{
      for(let i=start;i<r.first;i++)sample(r,i);
      for(let i=r.last+1;i<=end;i++)sample(r,i);
      if(start<r.first){r.first=start;r.last=min(r.last,start+mask)}
      if(end>r.last){r.last=end;r.first=max(r.first,end-mask)}
    }
  }
  let prep=0;
  function prepare(deadline){
    initRows();
    const stop=performance.now()+5;
    while(prep<rows.length&&performance.now()<stop&&(deadline.didTimeout||deadline.timeRemaining()>.7)){
      const r=rows[prep++],span=ceil(.56*(r.z+60)/r.pitch)+6;
      if(r.z>225000){prep=rows.length;break}
      cache(r,-span,span);
    }
    if(prep<rows.length)deferWarm();
  }
  // Rasterise the nearest exposed surface first. Silhouettes carry the
  // actual depth of the city into the weather pass, including tall towers.
  const bands=[600,1400,2900,5500,12000,26000,54000,98000];
  const limits=bands.map(d=>1/d);
  let outlines=[];
  function cloudBand(z){
    let b=bands.length-1;
    while(b>=0&&z<bands[b])b--;
    return b;
  }
  function clipClouds(c,w,h,b){
    const edge=outlines[b];if(!edge||w!==width||h!==height)return;
    c.beginPath();c.moveTo(0,0);
    for(let x=0,j;x<w;x=j){
      const y=edge[x];for(j=x+1;j<w&&edge[j]===y;j++){}
      c.lineTo(x,y);c.lineTo(j,y);
    }
    c.lineTo(w,0);c.closePath();c.clip();
  }
  function silhouettes(){
    const invs=limits;
    if(outlines[0]?.length!==width)outlines=bands.map(()=>new Int32Array(width));
    for(let x=0;x<width;x++){
      let b=invs.length-1;
      for(let i=x,y=0;y<height&&b>=0;y++,i+=width){
        const inv=depthMap[i];
        while(b>=0&&inv>=invs[b])outlines[b--][x]=y;
      }
      while(b>=0)outlines[b--][x]=height;
    }
  }
  function plain(){
    initRows();
    // The roofs and river already cover most of the frame at takeoff.
    // Avoid building distant terrain while the near city fully hides it.
    if(altCur<16&&depthMap.indexOf(0,max(0,floor(horizon-.067*F))*width)===-1)return;
    const pt=paints(),far=sqrt(R2*Y)+214000;
    farOcc.fill(height);
    let low=height;
    for(let j=0;j<rows.length;j++){
      const r=rows[j],z=r.z,d=z+D,k=F/d;
      if(d>far)break;
      const base=horizon+k*Y+F*d/R2;
      if(base-k*(z>14400?4100:54)>height)continue;
      if(!(j&15)){low=0;for(let x=0;x<width;x++)low=max(low,farOcc[x])}
      const dx=1/(k*r.pitch),start=X/r.pitch-(ox-.5)*dx;
      const left=floor(start)-3,right=ceil(start+width*dx)+3;
      if(right-left<=mask){if(left<r.first||right>r.last)cache(r,left,right)}
      else if(!r.h)cache(r,left,left+mask);
      if(base-k*max(r.high,z>14400?4100:54)>low+.5)continue;
      const lat=d/(F*R2),inv=1/d;
      const fog=round(31*airAt(d));
      const tone=fog<<11;
      const h=r.h,colors=r.tint,wall=r.wall;
      const mountain=z>14900;
      for(let x=0;x<width;x++){
        const end=farOcc[x];
        if(end===0)continue;
        const q=start+x*dx,cell=floor(q);
        if(right-left>mask&&(cell-1<r.first||cell+2>r.last))cache(r,cell-2,cell+mask-2);
        const p=cell&mask,p1=(cell+1)&mask,a=q-cell;
        const idx=a<.5?p:p1;
        const lift=mountain?h[p]+(h[p1]-h[p])*a:h[idx];
        const y=max(0,round(base+lat*(x-ox)**2-lift*k));
        if(y>=end)continue;
        const tint=colors[idx];
        let col=pt[tone+tint];
        if(mountain&&lift>60){
          const slope=(h[(idx+1)&mask]-h[(idx-1)&mask])/(2*r.pitch);
          const level=min(15,max(0,(tint&15)+round(8*slope/(.155+abs(slope)))));
          const f=tint>=40*32?max(0,fog-3):fog;
          col=pt[(f<<11)+(tint&~15)+level];
        }
        let front=col;
        const face=wall[idx]===1&&end>y+1?max(y+1,y+round(r.z*.0062*k*Y/d)):end;
        if(face<end)front=pt[tone+((idx&3)?(2<<5)+4:(13<<5)+6)];
        for(let line=y,off=y*width+x;line<end;line++,off+=width){
          if(depthMap[off]>inv)continue;
          px[off]=line<face?col:line===face+1&&dark>.5&&idx%3?pt[tone+(3<<5)+25]:front;
          depthMap[off]=inv;
        }
        if(wall[idx]===2&&k>.22&&y>1){
          // Group treetops into stepped crowns instead of vertical colour streaks.
          const radius=max(1,round((3.1+(idx%4)*.8)*k)),cy=y-radius;
          const darkLeaf=pt[tone+(tint&~15)+3],rimLeaf=pt[tone+(tint&~15)+13];
          for(let dy=-radius;dy<=radius;dy++){
            if(cy+dy<0)continue;
            const half=round(sqrt(max(0,radius*radius-dy*dy)));
            for(let u=max(-x,-half);u<=min(width-1-x,half);u++){
              const offset=(cy+dy)*width+x+u;
              if(depthMap[offset]>inv)continue;
              px[offset]=dy+u*.6>radius*.45?darkLeaf:dy+u*.45<-.46*radius?rimLeaf:col;
              depthMap[offset]=inv;
            }
          }
        }
        farOcc[x]=y;
      }
    }
  }
  const lots=[];
  for(let z=374,id=0;z<24200;id++){
    const pitch=36+z*.019+max(0,z-3200)*.019;
    lots.push({z,pitch,maxHeight:320,items:[],id});
    z+=pitch*(.91+.42*random(id,717));
  }
  function address(row,i){
    const {pitch,id}=row,seed=(id*57887)^Math.imul(911,i);
    const w=pitch*(.35+.31*random(seed,1)),len=pitch*(.34+.32*random(seed,2));
    const x=pitch*(i+random(id,719)+(.85-w/pitch)*random(seed,3));
    const z=row.z+random(seed,4)*(.84*pitch-len);
    const cx=x+w*.5,cz=z+len*.5,ux=districtX(cx);
    const n=noise(cx/497+5,cz/601);
    if(parcel(cx,cz,n,.49*w)!==EAST||abs(ux-687)<72&&abs(cz-1660)<105||
       abs(ux+680)<100&&abs(cz-3340)<270||abs(ux-1120)<200&&abs(cz-2480)<170)return {i};
    const ward=noise(cx/874+4,cz/710+3);
    const station=noise(cx/424,cz/310);
    const density=smooth(.12,.78,.65*ward+.35*station);
    const amount=(.31+.65*density)*(1-.62*smooth(9200,21300,z));
    if(random(seed,5)>amount)return {i};
    const traditional=abs(ux+390)<520&&cz<1300;
    const hub=smooth(.38,.96,density)*(.36+station*.57);
    const h=(traditional?19+19*random(seed,10):
      17+12*density+random(seed,10)**2*(25+hub*118)+random(seed,67)*hub*26)*(1+.29*smooth(6500,9000,z)-.54*smooth(10800,19000,z));
    const style=traditional?3:hub>.52&&random(seed,12)>.74?2:random(seed,16)>.74?1:0;
    const sign=traditional?0:hub>.5?.19:.032;
    return {i,x,z,w,len,h,seed,style,sign};
  }
  const surface=document.createElement('canvas');
  const raster=surface.getContext('2d',{alpha:true});
  let width,height,image,px,depthMap,roofline,farOcc,ox,horizon,F,D,X,Y,clock,range,altCur=0;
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
    const vFocus=WindWorld.lens(w,h);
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
    if(horizon+(Y-188)*F/(D+560)>height)return;
    const tower=687+clusterPeriod*round((X-687)/clusterPeriod);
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
    const maxRow=6;
    for(let row=0;row<maxRow;row++){
      const z0=row<2?77+row*33:154+(row-2)*76;
      const span=row<2?21:row<5?30:43;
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
        if(row>=3){
          const towers=z>265&&mod(x+1900,285)>130;
          h=(20+44*random(seed,4))*(towers?1.56+random(seed,8)*1.05:.79);
          if(h>80)id=(n%2?0:3)+6*(n%8);
          if(z>265&&abs(x+w/2-(tower-190)*z/1250-190)<58)h*=.53;
        }
        if(z>210&&parcel(x+w*.5,z+len*.5,.5,w*.38)!==EAST)continue;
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
    plain();
    const eyeH=max(1.5,Y);
    const limitDist=sqrt(R2*eyeH)+34000;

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

    // Cast each block's silhouette onto the ground, using depth to keep
    // shadows off roofs and foreground objects. A common light direction
    // anchors whole groups of towers to their neighbourhood.
    function cast(x,z,w,len,h){
      if(dark>.83||h*F/(D+z)<4)return;
      const d=z+D,back=d+len+h*.38;
      const bottom=min(height,round(horizon+F*eyeH/d));
      const begin=max(0,round(horizon+F*eyeH/back));
      const f=.28*sun*(1-.62*cloud);
      for(let y=begin;y<bottom;y++){
        const z0=F*eyeH/(y+.5-horizon);
        const l=max(0,round(ox+(x-X+max(0,z0-d-len)*1.26)*F/z0));
        const r=min(width,round(ox+(x-X+w+min(h*.48,(z0-d)*1.26))*F/z0));
        for(let off=y*width+l,stop=y*width+r;off<stop;off++){
          if(depthMap[off]*(z0-10)>1.02)continue;
          const c=px[off];
          px[off]=rgba((c&255)*(1-f),(c>>8&255)*(1-f*.9),(c>>16&255)*(1-f*.59));
        }
      }
    }
    // Volumetric 3D Extruded Building Renderer (front facade + 3D perspective roof + shaded 3D side wall + office windows + Japanese neon signage!)
    function farBox(wx,baseElev,dZ,bw,bh,bLen,seed,neonProb,bStyle=0){
      const dFront=dZ+D,dBack=dFront+bLen;
      if(dFront<80||dFront>limitDist)return;
      const kF=F/dFront;
      const sx0=ox+(wx-X)*kF,sx1=ox+(wx+bw-X)*kF;
      if(sx1< -width*bLen/dFront||sx0>=width*(1+bLen/dFront)||sx1-sx0<.8)return;
      const invF=1/dFront,invB=1/dBack;
      const latF=((sx0+sx1)*.5-ox)**2*dFront/(R2*F);
      const yBotF=horizon+kF*(eyeH-baseElev+dFront*dFront/R2)+latF;
      const yTopF=horizon+kF*(eyeH-(baseElev+bh)+dFront*dFront/R2)+latF;
      if(yTopF-(Y>bh+baseElev?(Y-bh-baseElev)*kF*bLen/dBack:0)>=height||yBotF<0)return;

      if(!baseElev)cast(wx,dZ,bw,bLen,bh);
      const fog=.14*smooth(100,4200,dFront)+.18*smooth(2400,15500,dFront)+.16*smooth(10000,28000,dFront);
      const invFog=1-fog;

      // Curated Tokyo architectural material palette (glass curtain wall, pale concrete, dark slate, warm travertine)
      const tone=random(seed,4);
      let baseR,baseG,baseB;
      if(bStyle===3){baseR=224;baseG=190;baseB=154;}
      else if(bStyle===1){baseR=195;baseG=196;baseB=210;} // bright silver/white landmark glass
      else if(bStyle===2){baseR=56;baseG=110;baseB=141;} // sleek dark corporate curtain-wall
      else if(tone>.72){baseR=166;baseG=176;baseB=190;}
      else if(tone>.46){baseR=136;baseG=148;baseB=166;}
      else if(tone>.22){baseR=203;baseG=166;baseB=136;}
      else{baseR=115;baseG=144;baseB=155;}

      const frontCol=rgba(
        (baseR*lightR+5*dark)*invFog+hazeR*fog,
        (baseG*lightG+9*dark)*invFog+hazeG*fog,
        (baseB*lightB+17*dark)*invFog+hazeB*fog
      );
      const frontAlt=rgba(
        (baseR*.53*lightR+4*dark)*invFog+hazeR*fog,
        (baseG*.68*lightG+8*dark)*invFog+hazeG*fog,
        (baseB*.81*lightB+16*dark)*invFog+hazeB*fog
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
      const pw=round(sx1)-round(sx0),ph=round(yBotF)-round(yTopF);
      const rhythm=max(2,round(kF*4)),bay=max(2,round(kF*3.8));
      const ribs=(seed&3)===1;
      const glint=rgba(161*lightR,209*lightG,222*lightB);
      const tile=bStyle===3?(seed&1?color(0x426693,1,fog):color(0x894b41,1,fog)):roofCol;
      const roofGarden=(seed&3)===2?color(0x468865,1,fog):0;
      const vSignSide=random(seed,14)>.5;
      const vSignW=pw>=7?max(1,min(2,floor(pw*.18))):0;
      const vSignX=vSignSide?x0+1:x1-1-vSignW;
      const vSignY0=y0+max(1,floor(ph*.18)),vSignY1=y0+floor(ph*.76);
      const crownSign=hasNeon&&ph>=6&&pw>=5&&random(seed,15)>.45;

      for(let y=y0;y<y1;y++){
        const dy=y-round(yTopF);
        const rowOff=y*width;
        const isFloorBand=dy%rhythm!==0&&dy>0&&dy<ph-1;
        const floorLit=isFloorBand&&nightGlow>.10&&random(seed+dy*13,7)>.30;
        const rowTone=isFloorBand&&dark<.5?frontAlt:frontCol;
        const inCrown=crownSign&&dy>=1&&dy<=min(2,ph-2);
        const inVSign=hasNeon&&vSignW>0&&y>=vSignY0&&y<=vSignY1&&((y-vSignY0)%5)!==4;
        for(let x=x0;x<x1;x++){
          const idx=rowOff+x;
          if(depthMap[idx]>invF)continue;
          const dx=x-round(sx0);
          let col=rowTone;
          if(isFloorBand&&pw>4){
            if(dx===0||dx===pw-1||dx%bay===0)col=ribs?parapetCol:frontCol;
            else if(bStyle===2&&mod(dx+(dy>>1)+seed,26)<2)col=glint;
            else if((dy+seed)%13<2)col=sideCol;
          }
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
        const hasHelipad=bh>135&&pw>=8&&rSpan>=4&&(seed&1);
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
            let c=isBackEdge?parapetCol:tile;
            const u=(x-lx)/(rx-lx);
            if(pw>5&&rSpan>2&&!hasHelipad){
              if(u<.12)c=parapetCol;
              else if(u>.79||t>.88)c=frontCol;
              else if(t>.22&&t<.62&&u>.23&&u<.61)c=u>.52||t>.48?sideCol:parapetCol;
              else if(roofGarden&&u>.66&&u<.78&&t<.82)c=roofGarden;
            }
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
              let c=(y-sy0)%rhythm===0&&pw>6?frontAlt:sideCol;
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
      if(bh>110&&x1>x0&&yTopF<height&&y0>1&&(blink||((seed&1)===0))){
        const mx=(x0+x1)>>1;
        putPx(mx,y0-1,invF,rgba(255,64,54));
        if(nightGlow>.3)putPx(mx,y0-2,invF,rgba(255,112,96));
      }
    }

    // Skytree uses one fixed height and a single projected silhouette.
    {
      const dM=1660+D;
      if(dM<limitDist){
        const k=F/dM,inv=1/dM;
        const spanX=(width*.5)/k+120;
        const t0=floor((X-spanX-687)/clusterPeriod),t1=ceil((X+spanX-687)/clusterPeriod);
        const fog=smooth(2400,66000+altCur*2.8,dM)*.62,invFog=1-fog;
        const skyH=634;
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        const steelLit=rgba((214*lightR+12*dark)*invFog+hazeR*fog,(224*lightG+16*dark)*invFog+hazeG*fog,(236*lightB+24*dark)*invFog+hazeB*fog);
        const steelShd=rgba((154*lightR+8*dark)*invFog+hazeR*fog,(168*lightG+12*dark)*invFog+hazeG*fog,(188*lightB+20*dark)*invFog+hazeB*fog);
        const ikiGlow=rgba(86*invFog+hazeR*fog,238*invFog+hazeG*fog,255*invFog+hazeB*fog);
        const miyabiGlow=rgba(196*invFog+hazeR*fog,124*invFog+hazeG*fog,255*invFog+hazeB*fog);
        const deckLit=rgba(255*invFog+hazeR*fog,246*invFog+hazeG*fog,216*invFog+hazeB*fog);
        for(let ti=t0;ti<=t1;ti++){
          const twx=687+ti*clusterPeriod;
          const sx=ox+(twx-X)*k;
          if(sx<-40||sx>width+40)continue;
          const latDrop=(sx-ox)**2*dM/(R2*F);
          const y1=round(baseY+latDrop);
          const y0=round(baseY+latDrop-skyH*k);
          const th=max(1,y1-y0);
          for(let y=max(0,y0);y<min(height,y1);y++){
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
              if(!isTembo&&!isGalleria&&u>.48&&abs(x-sx)<halfPx*.78&&halfPx>=4){
                const truss=abs(mod((x-round(sx))*.5+y*.42,5)-2.5);
                if(truss>1.05&&abs(x-sx)>halfPx*.14)continue;
                col=steelShd;
              }
              if(isTembo||isGalleria){
                const ledge=abs(u-(isTembo?.44:.29))/(isTembo?.030:.022);
                if(ledge>.7){px[rowOff+x]=ledge>.88?steelShd:steelLit;depthMap[rowOff+x]=inv;continue}
              }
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

    // Elevated railway at the reserved 580 m corridor.
    {
      const viaducts=[{z:580,elev:26,h:6,shinkansen:true}];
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
        }
        // Sleek animated N700S Shinkansen bullet train gliding across Tokyo!
        if(v.shinkansen){
          const trainPeriod=1220;
          const trainX=mod(clock*71+930,trainPeriod);
          const spanX=(width*.5)/k+420;
          const p0=floor((X-spanX-trainX)/trainPeriod),p1=ceil((X+spanX-trainX)/trainPeriod);
          const bodyCol=rgba((244*lightR+18*nightGlow)*invFog+hazeR*fog,(248*lightG+20*nightGlow)*invFog+hazeG*fog,(254*lightB+22*nightGlow)*invFog+hazeB*fog);
          const stripeCol=rgba((28*lightR+10*nightGlow)*invFog+hazeR*fog,(98*lightG+26*nightGlow)*invFog+hazeG*fog,(206*lightB+48*nightGlow)*invFog+hazeB*fog);
          const winCol=rgba(255*invFog+hazeR*fog,234*invFog+hazeG*fog,166*invFog+hazeB*fog);
          for(let p=p0;p<=p1;p++){
            const tx0=trainX+p*trainPeriod,tLen=210;
            const sx0=max(0,round(ox+(tx0-X)*k)),sx1=min(width,round(ox+(tx0+tLen-X)*k));
            if(sx0>=sx1)continue;
            const tH=max(3,round(6*k));
            for(let x=sx0;x<sx1;x++){
              const latDrop=(x-ox)**2*dM/(R2*F);
              const ty1=round(deckY+latDrop),ty0=ty1-tH;
              for(let y=max(0,ty0);y<min(height,ty1);y++){
                const isStripe=y===ty1-1;
                const carX=(x-ox)/k+X-tx0;
                if(min(carX,tLen-carX)<10*(ty1-y)/tH)continue;
                const isWin=y===ty0+1&&mod(carX,4)<2.5;
                if(mod(carX,23)<.9)continue;
                putPx(x,y,inv+1e-7,isStripe?stripeCol:isWin?nightGlow>.12?winCol:stripeCol:bodyCol);
              }
            }
          }
        }
      }
    }

    // Apartment blocks, offices and narrow houses. Lots are generated once
    // per neighbourhood, with space left around the shrines and the rivers.
    for(const row of lots){
      const d=row.z+D;
      if(horizon+(Y-row.maxHeight)*F/(d+row.pitch*1.5)>height)continue;
      const reach=(d+row.pitch*1.5)*range+row.pitch;
      const a=floor((X-reach)/row.pitch),b=ceil((X+reach)/row.pitch);
      for(let i=a;i<=b;i++){
        const index=i&127;
        let lot=row.items[index];
        if(!lot||lot.i!==i)lot=row.items[index]=address(row,i);
        if(!lot.w)continue;
        const {x,z,w,len,h,seed,sign,style}=lot;
        farBox(x,0,z,w,h,len,seed,sign,style);
        if(h>74&&w*F/d>5){
          const topH=7+random(seed,6)*h*.13;
          farBox(x+w*.15,h,z+len*.18,w*.67,topH,len*.61,seed+17,0,style);
        }
      }
    }
    // 4. Stationary Iconic Tokyo Districts & Hand-Crafted Landmarks (Shibuya, Shinjuku, Minato/Tokyo Tower, Marunouchi, Odaiba/Rainbow Bridge, Yokohama)
    {
      const periodC=clusterPeriod;
      for(const cl of clusters){
        const dM=cl.d+D;
        if(dM>limitDist)continue;
        const k=F/dM;
        const baseY=horizon+k*(eyeH+dM*dM/R2);
        if(horizon+(eyeH-cl.maxH-120)*F/(dM+cl.depth*.5+95)>=height||baseY<0)continue;
        const inv=1/dM;
        const fog=smooth(800,15500,dM)*.27;
        const invFog=1-fog;
        const spanX=(width*.5)/k+cl.w;
        const p0=ceil((X-spanX-cl.wx)/periodC),p1=floor((X+spanX-cl.wx)/periodC);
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
            if(parcel(cx+off,cl.d+zOff+bLen*.5,.5,bw*.35)!==EAST)continue;
            if(cl.landmark==='tokyotower'&&abs(off)<105)continue;
            farBox(cx+off-bw*.5,0,cl.d+zOff,bw,bh,bLen,seed,cl.neon*.48,style);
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
              const cy1=round(horizon+cocK*(eyeH+cocD*cocD/R2)+latDrop);
              const cy0=max(0,round(cy1-cH));
              const cocW=rgba((214*lightR+18*nightGlow)*invFog+hazeR*fog,(226*lightG+24*nightGlow)*invFog+hazeG*fog,(242*lightB+34*nightGlow)*invFog+hazeB*fog);
              const cocG=rgba((86*lightR+42*nightGlow)*invFog+hazeR*fog,(136*lightG+108*nightGlow)*invFog+hazeG*fog,(184*lightB+134*nightGlow)*invFog+hazeB*fog);
              for(let y=cy0;y<min(height,cy1);y++){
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
              const ty1=round(horizon+tk*(eyeH+tdM*tdM/R2)+latDrop);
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

              for(let y=ty0;y<min(height,ty1);y++){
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
              const y1=round(sBase+latDrop-12*sk);
              const y0=max(0,y1-bhPx);
              const nRGB=NEON_PAL[mod(m+p,NEON_PAL.length)];
              const glowC=rgba(nRGB[0]*invFog+hazeR*fog,nRGB[1]*invFog+hazeG*fog,nRGB[2]*invFog+hazeB*fog);
              const frameC=rgba(255*invFog+hazeR*fog,248*invFog+hazeG*fog,220*invFog+hazeB*fog);
              for(let y=y0;y<min(height,y1);y++){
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
                const py1=round(bWaterY+lat),py0=round(py1-126*bk);
                const pw=max(1,round(11*bk));
                for(let y=max(0,py0);y<min(height,py1);y++){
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

    // All the details use the same projection and depth test as the towers.
    // Crossing a bridge or passing a building hides traffic behind its deck.
    function point(x,z,h){
      const d=D+z,k=F/d;
      return [round(ox+(x-X)*k),round(horizon+k*(Y-h+(d*d+(x-X)**2)/R2)),1/d];
    }
    function stroke(a,b,col,size=1){
      const dx=b[0]-a[0],dy=b[1]-a[1],n=max(1,abs(dx),abs(dy));
      for(let i=0;i<=n;i++){
        const x=round(a[0]+dx*i/n),y=round(a[1]+dy*i/n),inv=a[2]+(b[2]-a[2])*i/n;
        for(let j=0;j<size;j++)putPx(x,y+j,inv+1e-9,col);
      }
    }
    const roadDark=color(0x424966,.9,.12),rail=color(0xf1e2c2,1,.11);
    const portRed=color(0xe1493a,1,.16),teal=color(0x245477,1,.13);
    const head=color(0xfff1c3,1,.03,true),tail=color(0xff5234,1,.01,true);
    const carriage=color(0xe8eded,1,.07);
    const yellow=color(0xeaaa39,1,.06,true);
    const navy=color(0x2e486a,.92,.11),roof=color(0x426370,1,.08);
    function roadLine(z,centre,half,level,arched,traffic){
      const k=F/(D+z);
      if(abs(X-centre)>half+range*(D+z)||horizon+(Y-level-75)*k>height)return;
      const dy=max(1,round(6*k)),left=point(centre-half,z,level),right=point(centre+half,z,level);
      const red=arched?portRed:rail;
      stroke(left,right,roadDark,dy+1);
      stroke(point(centre-half,z-1,level+1),point(centre+half,z-1,level+1),red);
      for(let i=-3;i<=3;i++){
        const u=centre+half*i*.25;
        stroke(point(u,z,level-3),point(u,z,0),navy,max(1,round(k*3)));
      }
      if(arched){
        let prev;
        for(let i=0;i<=22;i++){
          const f=i/11-1,wx=centre+f*half;
          const next=point(wx,z-2,level+(.21*half)*(1-f*f)+1);
          if(prev)stroke(prev,next,red,max(1,round(k*2)));
          if((i%2)===0)stroke(next,point(wx,z-2,level+1),nightGlow>.4?yellow:red);
          prev=next;
        }
      }
      if(traffic){
        for(let dir=-1;dir<=1;dir+=2){
          const spacing=32,shift=mod(clock*dir*18+dir*61,spacing);
          for(let x=centre-half+shift;x<centre+half;x+=spacing){
            const h=level+(dir===1?5:2),p=point(x,z-4,h),col=dir===1?head:tail;
            stroke(p,point(x+5,z-4,h),col,max(1,round(1.8*k)));
          }
        }
      }
    }
    if(Y<5200){
      // Sumida crossings meet the same bank curves used in parcel().
      for(let i=1;i<=5;i++){
        let z=786*i+393;
        for(let j=0;j<5;j++)z=786*i+393+.13*riverAxis(z);
        const x=riverAxis(z),w=88+z*.032;
        roadLine(z,x,w,18,i%2===1,true);
      }
      // A curving elevated road leads the eye into the bay.
      const left=round(X/clusterPeriod)*clusterPeriod;
      const fogLamp=color(0xffb635,1,.04,true);
      let prev=null;
      for(let z=350;z<5300;z+=17){
        const wx=left+westRoad(z);
        if(abs(wx-X)>range*(D+z)+48||horizon+(Y-44)*F/(D+z)>height){prev=null;continue}
        const p=point(wx,z,29),r=max(1,round(11*F/(D+z)));
        if(prev){
          const n=max(1,abs(p[0]-prev[0]),abs(p[1]-prev[1]));
          for(let i=0;i<=n;i++){
            const x=round(prev[0]+(p[0]-prev[0])*i/n),y=round(prev[1]+(p[1]-prev[1])*i/n);
            const inv=prev[2]+(p[2]-prev[2])*i/n;
            for(let j=-r;j<=r;j++)putPx(x+j,y,inv,abs(j)===r?nightGlow>.3?fogLamp:rail:j===0?yellow:roadDark);
          }
        }
        prev=p;
      }
      for(let dir=-1;dir<=1;dir+=2)for(let z=370+mod(clock*dir*24,37);z<5290;z+=37){
        const x=left+westRoad(z)+dir*5;
        const p=point(x,z,31);
        if(p[1]>height||p[0]<0||p[0]>width)continue;
        stroke(p,point(x,z+6,31),dir>0?tail:head,max(1,round(F*1.8/z)));
      }
      // Five-storey pagoda, red gate and broad tiled worship hall in Asakusa.
      const tx=left-392,tz=1140;
      if(abs(tx-X)<(D+tz)*range+210&&horizon+(Y-95)*F/(D+tz+200)<height){
        function eaves(x,z,base,span,high){
          const k=F/(z+D),n=max(2,round(high*k)),size=round(span*k);
          const [cx,cy,inv]=point(x,z,base);
          for(let i=-size;i<=size;i++){
            const f=abs(i)/size,top=cy-round(n*((1-f)**1.6+.18*f**5)),end=cy-round(n*.21*f**4);
            for(let j=top;j<=end;j++)putPx(cx+i,j,inv,j===top?rail:j===end?navy:i>0?teal:roof);
            putPx(cx+i,end+1,inv,portRed);
          }
        }
        const x=tx-76;
        for(let j=0;j<5;j++){
          const y=14+j*9,w=18-j;
          box(x-w*.5,y,tz,w,8,17,0xb62f24,0x882522,0x4b565c);
          panel(x-w*.3,y,tz-1,w*.6,6,0xf9b760);
          eaves(x,tz-2,y+8,w,7);
        }
        stroke(point(x,tz,60),point(x,tz,81),yellow);
        box(tx+1,10,tz+21,83,25,65,0xb32f1f,0x812a20,0x314557);
        for(let i=0;i<8;i++)panel(tx+5+10*i,12,tz+19,5,19,0xf4d09b);
        eaves(tx+42,tz+18,35,54,24);
        for(const dir of [-1,1])box(tx+38+dir*10,6,tz-74,3,18,3,0xe33d1e);
        panel(tx+23,22,tz-75,34,4,0xc03721);
        eaves(tx+40,tz-76,26,21,6);
      }
      // Colourful river buses and a V-shaped wake, following the water.
      for(let j=0;j<5;j++){
        const z=780+mod(663*j+clock*10,3340),x=riverAxis(z)+left-19;
        if(abs(x-X)>range*(D+z)+40||horizon+(Y-12)*F/(D+z+60)>height)continue;
        const pos=point(x,z,4),stern=point(riverAxis(z-24)+left-19,z-24,4);
        for(const d of [-1,1])stroke(stern,point(riverAxis(z-60)+d*12+left-19,z-60,1),rail);
        stroke(pos,stern,navy,max(2,round(7*F/z)));
        stroke(pos,stern,j%2?carriage:yellow,max(1,round(4*F/z)));
      }
    }
    // Edge lights and embankment reflections, coloured by crossing.
    if(nightGlow>.10&&Y<2600){
      for(let i=1;i<5;i++){
        let z=393+i*786;
        for(let j=0;j<5;j++)z=393+i*786+.13*riverAxis(z);
        const axis=riverAxis(z),span=42+z*.026;
        for(let k=-4;k<=4;k++){
          const p=point(axis+k*span/5,z,19);
          const c=i%2?tail:head;
          if(p[0]<0||p[0]>=width||p[1]>=height)continue;
          putPx(p[0],p[1],p[2]+1e-7,c);
          const len=round(46*F/z);
          for(let j=1;j<len;j++){
            const q=point(axis+k*span/5,z-j*1.1,1);
            const x=q[0]+round(sin(clock*2+j*8+k)),y=q[1]+j;
            if(x<0||x>=width||y>=height||y<0)continue;
            const pos=x+y*width;
            if(depthMap[pos]>(1+len/F*1.7)*q[2])continue;
            const m=nightGlow*(1-j/len)*(.25+.5*random(j,k));
            const v=px[pos];
            px[pos]=rgba((v&255)+m*235,(v>>8&255)+m*(i%2?68:160),(v>>16&255)+m*55);
          }
        }
      }
    }
    if(Y<14000){
      // Only the eastern branch of the Aqua-Line is above water.
      // Carry the roadway inland on the east side and descend into Umihotaru.
      const span=x=>14600+.19*(x-5600)+235*sin((x-5600)*.00072);
      let endX=6500;
      while(endX<16500&&endX<bayRight(span(endX))+190)endX+=100;
      const ramp=x=>21+46*smooth(5900,8700,x)*(1-smooth(9300,endX,x));
      for(let x=5860;x<endX;x+=160){
        const z=span(x),next=x+160,p=point(x,z,ramp(x)),q=point(next,span(next),ramp(next));
        if(x%320===100)stroke(point(x,z,0),p,navy,2);
        stroke(p,q,navy,3);stroke(p,q,nightGlow>.3?yellow:rail);
        if((x-5860)%640===0)putPx(p[0],p[1]-1,p[2],head);
      }
      farBox(5250,0,14490,370,52,178,198,0,1);
      farBox(5300,52,14520,132,29,74,203,0,2);
      stroke(point(5570,14600,30),point(5900,span(5900),28),roadDark,3);
      for(let lane=0;lane<2;lane++){
        const u=5900+mod((endX-5900)*.47*lane+clock*(lane?-24:27),endX-5900);
        const p=point(u,span(u),ramp(u)+13);
        stroke(p,point(u+58,span(u+58),ramp(u)+13),lane?portRed:carriage,2);
      }
      // Warehouses, stacks and service lanes on the reclaimed waterfront.
      for(let z=5060;z<10150;z+=172){
        for(const coast of [bayLeft(z),bayRight(z)]){
          if(abs(coast-X)>range*(z+D)+1530)continue;
          for(let x=coast-1060;x<coast+1060;x+=192){
            const id=round(z+71*x),w=76+random(id)*72;
            if(parcel(x,z,.5)!==PORT||parcel(x+w,z+74,.5)!==PORT)continue;
            farBox(x,0,z,w,17+random(id,91)*24,83,id,0,1);
          }
        }
      }
      // Container gantries on the quays. Cargo vessels stay inside the channel.
      for(let j=0;j<14;j++){
        const z=5510+j*319,x=bayLeft(z)-70;
        if(parcel(x,z,.5)!==PORT||abs(x-X)>(D+z)*range+170)continue;
        const size=max(1,round(F*10/z));
        for(let i=-1;i<=1;i+=2){
          stroke(point(x+i*26,z,8),point(x+i*16,z,89),portRed,size);
          stroke(point(x+i*16,z,89),point(x,z,132),rail);
        }
        stroke(point(x-58,z,87),point(x+106,z,87),portRed,size+1);
        stroke(point(x,z,132),point(x+99,z,88),rail);
        stroke(point(x+71,z,88),point(x+71,z,46),navy);
      }
      for(let j=0;j<13;j++){
        const z=6020+j*810+260*sin(2*j);
        const x0=bayLeft(z)+1790,x1=bayRight(z)-1680;
        if(x1-x0<490||abs(z-airZ)<2200)continue;
        const x=x0+mod(741*j+clock*10,x1-x0);
        const stern=point(x-72,z,15),bow=point(x+72,z,15);
        if(stern[0]>width||bow[0]<0)continue;
        for(const dir of [-1,1])stroke(stern,point(x-228,z+dir*72,3),rail);
        stroke(stern,bow,navy,3);stroke(stern,bow,j%3===0?portRed:carriage,2);
        stroke(point(x-55,z,36),point(x-37,z,36),head,2);
      }
      // Symmetric runway markings, taxiways, terminals and approach lights.
      const airport=(a,b,h)=>point(airX+(a-.36*b)/1.1296,airZ+(b+.36*a)/1.1296,h);
      for(const b of [-856,856]){
        stroke(airport(-1750,b,5),airport(1750,b,5),roadDark,3);
        for(let i=-17;i<=17;i++){
          const p=airport(i*96,b,9);
          putPx(p[0],p[1],p[2]+1e-8,abs(i)>15?tail:head);
        }
        stroke(airport(-1510,b*.66,6),airport(1510,b*.66,6),yellow);
      }
      for(let i=-2;i<=2;i++){
        const x=airX+i*268;
        farBox(x-103,0,airZ+i*94,206,48,112,i+151,0,1);
        stroke(airport(i*288,0,26),airport(i*288,-460,22),rail,3);
      }
      const access=x=>point(x,airZ+.14*(x-airX),29);
      for(let x=-2220;x<400;x+=180)stroke(point(x,airZ+.14*(x-airX),0),access(x),navy,2);
      stroke(access(-2350),access(930),roadDark,3);
      stroke(access(-2350),access(930),nightGlow>.25?yellow:rail);
      farBox(690,0,11610,72,105,68,32,0,2);
      farBox(667,105,11590,115,36,105,21,0,1);
      // Low-poly jets in runway coordinates, with inverse depth per pixel.
      function triangle(a,b,c,col){
        const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-uy*vx;
        if(!det)return;
        for(let y=max(0,min(a[1],b[1],c[1]));y<=min(height-1,max(a[1],b[1],c[1]));y++)
          for(let x=max(0,min(a[0],b[0],c[0]));x<=min(width-1,max(a[0],b[0],c[0]));x++){
            const u=((x-a[0])*vy-(y-a[1])*vx)/det,v=((y-a[1])*ux-(x-a[0])*uy)/det;
            if(u>=0&&v>=0&&u+v<=1.0001)putPx(x,y,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]),col);
          }
      }
      function jet(a,b,h,pitch,livery,scale){
        const P=(u,v,w)=>airport(a-u*scale,b+v*scale,h+(w+pitch*u)*scale);
        const nose=P(89,0,1),tailEnd=P(-84,0,6),top=P(8,0,12);
        for(const sign of [1,-1]){
          triangle(P(29,0,0),P(-31,0,1),P(-45,sign*87,10),sign>0?rail:carriage);
          triangle(P(-58,0,6),tailEnd,P(-88,sign*34,11),carriage);
          const edge=P(-16,sign*11,0);
          triangle(edge,nose,top,head);
          triangle(edge,tailEnd,top,carriage);
          triangle(edge,nose,P(-16,0,-8),teal);
        }
        triangle(tailEnd,P(-50,0,6),P(-92,0,56),livery);
        stroke(top,nose,head);
        stroke(P(-82,0,9),P(-92,0,56),livery);
      }
      for(let i=0;i<4;i++)jet(-540+i*342,-504,28,0,i%2?teal:portRed,.72);
      for(let i=0;i<2;i++){
        const t=mod(clock+32+i*49,98),lane=i?856:-856;
        // Approach from the bay, flare, decelerate, then leave the runway.
        const roll=max(0,t-46),remaining=max(0,46-t);
        const a=1120+remaining*85-85*roll+.86*roll*roll;
        const b=lane-(i?1:-1)*smooth(34,52,roll)*600;
        const h=14+4.6*remaining*smooth(-3,4,remaining);
        if(t>=88||t<=0)continue;
        const k=smooth(0,5,t)*(1-smooth(81,88,t));
        stroke(airport(a-70*k,b,3),airport(a+70*k,b,3),navy);
        jet(a,b,h,.08*(1-smooth(0,3,roll)),i?portRed:teal,1.3*k);
      }
    }
    silhouettes();
  }

  let preparing=false;
  function deferWarm(){
    if(window.requestIdleCallback)window.requestIdleCallback(prepare,{timeout:90});
    else setTimeout(()=>prepare({timeRemaining:()=>4}),14)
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
    if(!preparing&&window.setTimeout){preparing=true;deferWarm()}
    light(s);

    const key=still?[w,h,round(alt),lighting,s.kind].join('/'):null;
    if(!key||key!==stillKey){
      camera(w,h,alt,t,still);airAt=WindWorld.atmosphere(Y,s);
      street();city();river();bridge();
      farTokyo();
      raster.putImageData(image,0,0);
      stillKey=key;
    }
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(surface,0,0);c.restore();
    return typeof WindClouds==='undefined'?0:WindClouds.draw(c,w,h,alt,s,'urban',t,wind,viewer);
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
  return {cloudBand,clipClouds,version,revision,update,scene,render,preview,close,framing,ready,sky,plane,showFlight,get time(){return tick}};
})();
