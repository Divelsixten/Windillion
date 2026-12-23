/* Windillion 0.4.42 · Grand Canyon
   Single, periodic sandstone height field. */
window.GrandCanyon=(()=>{
 'use strict';
 const ready=()=>!!c;
 const {floor,ceil,round,min,max,sin,cos,abs,PI}=Math;
 const clamp=v=>min(1,max(0,v)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const mod=(x,y)=>x-floor(x/y)*y;
 const hash=i=>{i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 let W,H,u,t,z,tick=0,active=false,wasGame=false,lastLight={},lastWind=10;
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
 function sky(out,w,h,s,alt){
  if(!ready()||alt>=13000)return;
  const dawn=max(s.dusk||0,s.dawn||0),night=s.night||0;
  const g=out.createLinearGradient(0,0,0,h*.65);
  ['#3388be','#81c9dc','#fbd7ae'].forEach((v,i)=>g.addColorStop(i/2,v));
  out.save();out.globalAlpha=(1-sm(2400,13000,alt))*(1-night)*(1-dawn)*(1-(s.cover||0));
  out.fillStyle=g;out.fillRect(0,0,w,h);out.restore()
 }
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
   if(i===64)line('#583444',i+3,y-10,i+7,y-12,i+8+3*sin(t*5),y-19);
   if(i===18||i===47){line('#523237',i,y-11,i-3,y-15,i,y-17);box(i-4,y-17,4,2,'#242f37')}
  }
  c.restore()
 }
 // Front-to-back voxel projection. Every ray shares the same world coordinates.
 const waterInk=[42,92,98],forestInk=[106,92,65],sageInk=[158,117,81],desertInk=[191,137,95];
 const limestone=[201,166,130],sandstone=[182,120,91],redBed=[157,87,69],shale=[125,89,84],gorge=[78,62,67];
 const L=4096,N=320,mask=L-1;
 let world,frame,rgba,limit;
 const surface=document.createElement('canvas'),gfx=surface.getContext('2d');
 function* makeWorld(){
  const h=new Float32Array(L*N),light=new Uint8Array(L*N);
  const scale=new Float32Array(N),palette=new Uint32Array(16*32*1600);
  const noise=new Float32Array(65536);
  for(let i=0;i<noise.length;i++)noise[i]=hash(i+482)*2-1;
  function field(x,d,size){
   const a=x/size,b=d*6/size,i=floor(a),j=floor(b),r=(L/size)-1;
   const f=a-i,g=b-j,p=f*f*(3-2*f),q=g*g*(3-2*g);
   const k=(i&r)+j*555,m=((i+1)&r)+j*555;
   return (noise[k&65535]*(1-p)+noise[m&65535]*p)*(1-q)
     +(noise[(k+555)&65535]*(1-p)+noise[(m+555)&65535]*p)*q
  }
  // Successive, irregular rock shelves. Each shelf has a long talus
  // slope, a steep wall and a flat sunlit cap.
  const strata=[0,65,148,285,388,495,670,725,912,1040,1190,1325,1440,1550];
  const table=new Float32Array(1601);
  for(let y=0,i=0;y<=1600;y++){
   if(y>=strata[i+1]&&i<strata.length-2)i++;
   const a=strata[i],b=strata[i+1],q=clamp((y-a)/(b-a));
   table[y]=a+(b-a)*(.08*q+.27*sm(.07,.49,q)+.65*sm(.51,.61,q))
  }
  for(let d=0;d<N;d++){
   if(!(d%6))yield;
   scale[d]=1.02*Math.exp(-d*.0128);
   const rise=sm(0,42,d),base=90+210*sm(0,80,d)+940*sm(55,282,d);
   for(let x=0;x<L;x++){
    const broad=field(x+413,d+17,256),fold=field(x,d,64),crack=field(x+35,d,16);
    const channel=abs(field(x+fold*24+crack*5,d+91,512));
    const ridge=sm(.13,.49,channel);
    const e=base+380*broad+ridge*580-260+fold*81+crack*16;
    const peak=490+960*sm(0,222,d)+58*field(x,d+35,128);
    const raw=rise*max(18,min(peak,e))+8;
    h[d*L+x]=table[raw|0]+(fold*5+crack*3+field(x,d,4)*1.3)*rise
   }
  }
  for(let d=0;d<N;d++){
   if(!(d%10))yield;
   const row=d*L;
   for(let x=0;x<L;x++){
    const j=row+x,dx=h[row+((x+2)&mask)]-h[row+((x-2)&mask)];
    const slope=(h[j]-h[max(0,d-1)*L+x])*scale[d];
    const a=field(x,d,32)*2;
    const side=h[row+((x+12)&mask)]-h[row+((x-12)&mask)];
    light[j]=min(31,max(0,round(14+7*side/(23+abs(side))+10*(1-sm(1,6,slope))+a-3*sm(8,25,slope))))
   }
  }
  // Shared swatches for the shadow, wall, ledge, rim and distant haze.
  const ink=[[83,46,61],[114,51,58],[144,60,52],[170,72,49],[197,89,55],
   [218,113,63],[235,142,78],[247,169,93],[255,206,126]];
  for(let y=0;y<1600;y++){
   const seam=mod(y+round(9*sin(y*.024)),182);
   const stripe=seam<8?2:seam<29?1:seam<34?-1:seam<92?0:seam<108?-1:seam<111?1:seam<156?0:-1;
   for(let fog=0;fog<16;fog++){
    const air=.46*(fog/15)**1.75;
    for(let i=0;i<32;i++){
     const id=clamp((i-2)/29);
     const [r,g,b]=ink[min(8,max(0,round(id*6)+stripe+(y>=1180?1:0)))];
     const ch=(base,sky)=>round(base+(sky-base)*air);
     palette[(fog*32+i)*1600+y]=0xff000000|ch(b,190)<<16|ch(g,175)<<8|ch(r,232)
    }
   }
  }
  // Distant mesa relief. Samples lie on fixed world-space depth slices.
  const rows=492,far=new Uint16Array(rows*L),biome=new Uint8Array(rows*L);
  for(let j=0;j<rows;j++){
   if(!(j%8))yield;
   const dist=3200*Math.exp(j*.0116),v=dist/600;
   // Continuous river axis and tributaries in 100 m cells, periodic in x.
   const axis=101*Math.sin(dist*.000097)+32*Math.sin(dist*.00036)+143*Math.sin(dist*.000024);
   const extent=sm(5000,16000,dist);
   for(let i=0;i<L;i++){
    const m=field(i,v,128),n=field(i,v,32),q=field(i,v,8);
    const warp=i+36*m+7*n+2*q;
    const main=abs(field(warp,v+97,128));
    const fork=abs(field(warp+71,v+7,32));
    const channel=min(main,fork*.88+.095+main*.24);
    const h0=sm(.018,.21,channel);
    const height=125+1110*(.44*h0+.34*sm(.075,.091,channel)+.22*sm(.14,.16,channel))+m*210+n*87+q*26;
    const bend=mod(i-axis+L*.5+14*q+25*n+7*m,L)-L*.5;
    const feeder=abs(bend+210*sin(.0031*bend+.000077*dist)+31*m);
    const water=min(abs(bend),feeder+2.6);
    const valley=sm(1,31,water)*.6+.22*sm(6,9,water)+.18*sm(18,23,water);
    const mesa=height+extent*125*field(i+35,v+940,256);
    const relief=mesa+(min(mesa,85+valley*1450)-mesa)*extent;
    far[j*L+i]=max(65,min(1580,round(relief)));
    // Broad belts of forest and scrub on the rims. Smaller patches
    // follow the local relief, with bare shoulders beside the drainages.
    const moisture=.56*field(i+305,v+110,512)+.24*m+.14*n+.06*q;
    // Juniper stands and weathered outcrops break up the distant mesas.
    const shelf=extent*(1-sm(84000,155000,dist));
    const ribs=q*.61+n*.24+m*.15;
    const block=sm(.12,.31,ribs)*sm(850,1280,relief);
    far[j*L+i]+=round(shelf*(42*block+9*sm(-.32,.05,q))*sm(2,12,water));
    biome[j*L+i]=water<1.65?1:relief>1170&&moisture>.19&&ribs<.12?2:
     relief>1020&&moisture>.04&&ribs<.18?3:relief>980?4:0;
   }
  }
  return {h,light,scale,palette,far,rows,biome}
 }
 const builder=makeWorld();
 function warm(deadline){
  if(world)return;
  do{
   const next=builder.next();
   if(next.done){world=next.value;return}
  }while(!deadline||deadline.timeRemaining()>3);
  window.requestIdleCallback(warm)
 }
 if(window.requestIdleCallback)window.requestIdleCallback(warm);
 function fieldShade(row,i,h){
  const side=h[row+((i+20)&mask)]-h[row+((i-20)&mask)];
  return 6*side/(50+abs(side))
 }
 function noiseChip(a,b){return hash(a+971*b)}
 // Cached height and biome textures. The CPU still owns nearby vegetation
 // and hands over the first unoccupied scanline in every column.
 function createRim(gl,layer){
  const program=gl.createProgram();
  function attach(kind,source){
   const shader=gl.createShader(kind);
   gl.shaderSource(shader,source);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
  void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`);
  attach(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  precision highp int;
  uniform highp usampler2D heights,biomes;
  uniform sampler2D colours,rows,edges;
  uniform vec4 camera;
  uniform float origin;
  uniform int first,last;
  out vec4 result;
  float elev(int i,int j){return float(texelFetch(heights,ivec2(i&4095,j),0).r);}
  float chip(uint i){
   i=(i^(i>>16u))*0x7feb352du;
   i=(i^(i>>15u))*0x846ca68bu;
   return float(i^(i>>16u))/4294967296.;
  }
  void main(){
   result=vec4(0.);
   int x=int(gl_FragCoord.x);
   float dx=float(x)-camera.x*.5,p=camera.y-1.-floor(gl_FragCoord.y);
   float stop=texelFetch(edges,ivec2(x,0),0).r;
   if(p>=stop||p<camera.z-1.||stop<=camera.z)return;
   for(int j=first;j<last;j++){
    vec4 row=texelFetch(rows,ivec2(j,0),0);
    float d=row.x,k=row.y,q=origin+dx*.01/k;
    float base=row.z+dx*dx*d/(12742000.*camera.w);
    if(base-1640.*k>p+3.5)continue;
    int i=int(floor(q)),idx=int(floor(q+.5))&4095;
    float l=elev(i,j),r=elev(i+1,j),e=mix(l,r,fract(q));
    float y=floor(base-e*k+.5);
    if(y>p){stop=min(stop,y);continue;}
    float slope=r-l,side=(e-elev(i,j-1))*11000./d;
    bool cliff=abs(side)>53.&&stop-y>2.;
    float grain=chip(uint((idx>>1)+971*j*7));
    float shade=floor(17.5+7.*slope/(30.+abs(slope))-7.*side/(28.+abs(side))+4.*smoothstep(980.,1320.,e));
    float tone=clamp(shade-(cliff&&p>y?5.:0.)+floor(grain*3.-1.),0.,31.);
    float h=e-(cliff?(p-y)/k:0.);
    vec3 col=texelFetch(colours,ivec2(clamp(floor(h+.5),0.,1599.),tone),0).rgb*255.;
    uint m=texelFetch(biomes,ivec2(idx,j),0).r;
    if(m!=1u&&(abs(slope)>=52.||(cliff&&p>y)))m=0u;
    float strata=mod(h+12.*sin(h*.021),210.);
    float ledge=cliff?(strata<42.?13.:strata<101.?-8.:0.):0.;
    float light=(tone-17.)*2.7+(grain-.5)*(m==2u?17.:9.)+ledge;
    vec3 sw=m==1u?vec3(42,92,98):m==2u?vec3(106,92,65):m==3u?vec3(158,117,81):m==4u?vec3(191,137,95):
     h>1160.?vec3(201,166,130):h>810.?vec3(182,120,91):h>510.?vec3(157,87,69):h>245.?vec3(125,89,84):vec3(78,62,67);
    col=mix(col,sw+light*vec3(1,1,.87),m==1u?.98:m>0u?.76:.66);
    result=vec4(mix(col,vec3(166,192,208),row.w)/255.,1.);
    return;
   }
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=n=>gl.getUniformLocation(program,n);
  function tex(unit,name,format,w,h,layout,type,data){
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST);
   gl.texImage2D(gl.TEXTURE_2D,0,format,w,h,0,layout,type,data);
   gl.uniform1i(loc(name),unit);
  }
  tex(4,'heights',gl.R16UI,L,world.rows,gl.RED_INTEGER,gl.UNSIGNED_SHORT,world.far);
  tex(5,'biomes',gl.R8UI,L,world.rows,gl.RED_INTEGER,gl.UNSIGNED_BYTE,world.biome);
  tex(6,'colours',gl.RGBA8,1600,32,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(world.palette.buffer,0,1600*32*4));
  tex(7,'rows',gl.RGBA32F,world.rows,1,gl.RGBA,gl.FLOAT,null);
  tex(8,'edges',gl.R32F,512,1,gl.RED,gl.FLOAT,null);
  const data=new Float32Array(world.rows*4),edges=new Float32Array(512);
  const u=['camera','origin','first','last'].map(loc);
  return function draw(w,h,centre,focal,x0,first,airAt){
   let last=first;
   const horizon=WindWorld.horizon(z+1550);
   for(;last<world.rows;last++){
    const d=3200*Math.exp(last*.0116),k=focal/d;
    if(d>horizon)break;
    const i=4*last;
    data[i]=d;data[i+1]=k;data[i+2]=centre+k*(z+d*d/WindWorld.diameter);data[i+3]=airAt(d);
   }
   edges.set(limit);
   gl.useProgram(program);
   gl.activeTexture(gl.TEXTURE7);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,world.rows,1,gl.RGBA,gl.FLOAT,data);
   gl.activeTexture(gl.TEXTURE8);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,1,gl.RED,gl.FLOAT,edges);
   gl.uniform4f(u[0],w,h,centre,focal);gl.uniform1f(u[1],mod(x0,L));gl.uniform1i(u[2],first);gl.uniform1i(u[3],last);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('terrain draw failed');
   c.drawImage(layer,0,layer.height-h,w,h,0,0,canvas.width,canvas.height);
  }
 }
 function terrain(s){
  if(!world)warm();
  const {h,light,scale,palette}=world;
  const ratio=min(1,244/canvas.height,490/canvas.width);
  const W=round(canvas.width*ratio),H=round(canvas.height*ratio),u=H/360;
  if(!frame||frame.width!==W||frame.height!==H){
   surface.width=W;surface.height=H;frame=gfx.createImageData(W,H);
   rgba=new Uint32Array(frame.data.buffer);limit=new Int32Array(W)
  }
  rgba.fill(0);limit.fill(H);
  const lift=sm(0,1750,z),horizon=H*(.534-.26*lift);
  const eye=86+z*.68,cam=320+93*t;
  // limit[x] is the first occluded scanline of this ray. Draw each
  // visible pixel once, with strata evaluated at its world elevation.
  let deck;
  const upland=sm(1250,4500,z);
  const ridgeLife=sm(90,310,z);
  const old=new Int32Array(W);
  function plantRow(d,row,origin,step,at,k){
   // Clip the front of every ledge against the nearer walls.
   function dot(x,y,col){
    if(x>=0&&x<W&&y>=0&&y<old[x])rgba[y*W+x]=col
   }
   const pitch=32,lo=floor(origin/pitch),hi=ceil((origin+W*step)/pitch);
   for(let p=lo;p<=hi;p++){
    const seed=213*d+mod(p,128),r=hash(seed);
    const i=(p*pitch+floor(23*r)),j=row+(i&mask);
    if(r<.44||hash(floor(mod(p,128)/5)+d*791)<.26||h[j]<130||abs(h[j]-h[j-L])>9||abs(h[j]-h[row+((i+3)&mask)])>8)continue;
    const x=round((i-origin)/step),y=limit[x];
    if(x<0||x>=W||y>=H||y<2||y>=old[x]||abs(y-round(at-h[j]*k))>1)continue;
    const a=round((12+19*r)*k*ridgeLife);
    if(a<3)continue;
    if(seed%29===0&&a>5){
     const stride=sin(t*6+seed)>0?1:0;
     for(let l=0;l<3;l++){
      const px=x+l*4,py=limit[px];if(px>=W-2||py>=old[px]||abs(py-y)>2)continue;
      for(let dy=1;dy<=5;dy++)for(let dx=0;dx<2;dx++)
       dot(px+dx,py-dy,dy===5?0xff88c9ff:dy<3?0xff463340:[0xff3262ef,0xffd9a33b,0xff43bdfa][l]);
      dot(px+stride,py-6,0xff332537)
     }
     continue
    }
    const dark=0xff343448,leaf=0xff384c4b,sun=0xff578288;
    for(let dx=-2;dx<a;dx++)dot(x+dx,y,dark);
    for(let v=0;v<a;v++)dot(x,y-v,dark);
    for(let b=0;b<4;b++){
     const xx=x+round((hash(seed+b*21)-.5)*a*.84),yy=y-round((.52+.38*hash(seed+b*13))*a);
     const w=round(a*(.15+.2*hash(seed+b*49)));
     for(let l=-w;l<=w;l++){
      const hh=round((w-.42*abs(l))*.62);
      for(let m=-hh;m<=hh;m++)dot(xx+l,yy+m,m<-hh*.42&&l<w*.5?sun:m<hh*.41?leaf:dark)
     }
    }
   }
  }
  for(let d=0;d<195;d++){
   const k=u*scale[d],step=.5/k,origin=cam-W*.5*step+L*100;
   const row=d*L,at=horizon+eye*k,fog=round(12*d/(N-1));
   const plants=ridgeLife>0&&d>31&&d<141&&d%5===0;
   if(plants)old.set(limit);
   if(d===80 && z>800){
    const dx=mod(2476-cam+L/2,L)-L/2;
    const px=W/2+dx/step,py=at-h[row+2476]*k;
    if(px>-90*k&&px<W+90*k&&py>0&&py<H+30*k)
     deck={px,py,k,clip:limit.slice()}
   }
   for(let x=0;x<W;x++){
    const end=limit[x];if(!end)continue;
    const q=origin+x*step,i=q|0,j=row+(i&mask),m=row+((i+1)&mask);
    const a=q-i,ht=h[j]+(h[m]-h[j])*a;
    const y=max(0,(at-ht*k+.5)|0);
    if(y>=end)continue;
    const shade=(light[j]+(light[m]-light[j])*a+.5)|0;
    const face=end-y>2?round(12+fieldShade(row,i,h)):shade;
    for(let v=y;v<end;v++){
     const elev=max(0,min(1599,((at-v)/k+.5)|0));
     const chip=noiseChip((i&mask)>>3,elev>>2);
     const tone=min(31,max(0,face+(chip>.94?5:chip<.055?-4:0)+(v===y&&end-y>6?3:0)));
     if(!rgba[v*W+x]){
      let src=palette[(fog*32+tone)*1600+elev];
      if(upland>0){
       const r=src&255,g=(src>>8)&255,b=src>>16&255;
       const a=.10+.56*upland;
       const exposed=elev>1190&&end-y<=2&&shade>18;
       const tint=exposed?sageInk:elev>1100?limestone:elev>650?sandstone:redBed;
       const light=(tone-17)*2;
       src=0xff000000|round(r+(tint[0]+light-r)*a)|round(g+(tint[1]+light-g)*a)<<8|round(b+(tint[2]+light-b)*a)<<16;
      }
      rgba[v*W+x]=src
     }
    }
    limit[x]=y
   }
   if(plants)plantRow(d,row,origin,step,at,k);
  }
  // Continue behind the nearest visible rim, keeping the same occlusion buffer.
  const focal=WindWorld.lens(W,H),R2=WindWorld.diameter,airAt=WindWorld.atmosphere(z,s);
  const blend=sm(800,2400,z);
  const centre=horizon+blend*(H*.25-horizon);
  const x0=cam*2.1/100;
  const stands=WindWorld.detail.begin(4,W,H,rgba,old);
  for(let j=0;j<world.rows;j++){
   const D=3200*Math.exp(j*.0116),k=focal/D;
   if(D>WindWorld.horizon(z+1550))break;
   const at=centre+k*(z+D*D/R2);
   if(D>=25000&&typeof WindClouds!=='undefined'&&WindClouds.terrain?.(createRim,W,H,centre,focal,x0,j,airAt))break;
   if(at-1600*k>=H+1)continue;
   const step=.01/k,row=j*L;
   const mist=airAt(D),clear=1-mist,regional=sm(4300,16700,D);
   if(D<25000)old.set(limit);
   for(let x=0;x<W;x++){
    const end=limit[x];if(end<=centre)continue;
    const q=x0+(x-W*.5)*step,i=floor(q),a=q-i;
    const l=world.far[row+(i&mask)],r=world.far[row+((i+1)&mask)];
    const elev=l+(r-l)*a;
    const y=max(0,round(at-elev*k+(x-W*.5)**2*D/(R2*focal)));
    if(y>=end)continue;
    const slope=r-l,side=(elev-world.far[max(0,j-1)*L+(i&mask)])*11000/D;
    const shade=round(17+7*slope/(30+abs(slope))-7*side/(28+abs(side))+4*sm(980,1320,elev));
    const land=world.biome[row+(round(q)&mask)];
    // A scanline can cover hundreds of metres. Only exposed cliffs show
    // vertical strata. Flat tops keep their surface colour across the sample.
    const cliff=abs(side)>53&&end-y>2;
    const grain=noiseChip((round(q)&mask)>>1,j*7);
    for(let p=y;p<end;p++){
     if(rgba[p*W+x])continue;
     const tone=min(31,max(0,shade-(cliff&&p>y?5:0)+round(grain*3-1.5)));
     const col=palette[tone*1600+max(0,min(1599,round(elev-(cliff?(p-y)/k:0))))];
     let red=col&255,green=col>>8&255,blue=col>>16&255;
     // Blend from the warm, ground-level wall swatches to natural-colour
     // regional tones. Don't stretch the woodland down an exposed wall.
     if(regional>0){
      const flat=abs(slope)<52&&(!cliff||p===y);
      const type=land===1?1:flat?land:0;
      const h=elev-(cliff?(p-y)/k:0);
      const strata=mod(h+12*sin(h*.021),210);
      const ledge=cliff?(strata<42?13:strata<101?-8:0):0;
      const light=(tone-17)*2.7+(grain-.5)*(type===2?17:9)+ledge;
      const swatch=type===1?waterInk:type===2?forestInk:type===3?sageInk:type===4?desertInk:
        h>1160?limestone:h>810?sandstone:h>510?redBed:h>245?shale:gorge;
      const f=regional*(type===1?.98:type?.76:.66);
      red+=(swatch[0]+light-red)*f;
      green+=(swatch[1]+light-green)*f;
      blue+=(swatch[2]+light*.87-blue)*f;
     }
     rgba[p*W+x]=0xff000000|round(red*clear+166*mist)|round(green*clear+192*mist)<<8|round(blue*clear+208*mist)<<16
    }
    limit[x]=y
   }
   if(D<25000)stands(D,k,at,D/(R2*focal),x0-W*.5*step,step,world.far,world.biome,mask,mist,row,0,0,limit);
  }
  gfx.putImageData(frame,0,0);c.drawImage(surface,0,0,canvas.width,canvas.height);
  if(deck){
   const {px,py,k,clip}=deck;
   c.save();c.scale(canvas.width/W,canvas.height/H);c.beginPath();
   for(let x=max(0,floor(px-52*k));x<min(W,ceil(px+52*k));x++)c.rect(x,0,1,clip[x]);
   c.clip();c.globalAlpha=sm(800,960,z);overlook(px-38*k,py,k);c.restore()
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
 function scene(out,w,h,alt,clock,s,weather={},viewer=false){
  if(!ready())return 0;
  W=w;H=h;z=alt;t=clock;u=H/360;lastLight=s||{};
  const low=alt<1620,wind=Number(weather?.wind)||10;lastWind=wind;
  if(low&&typeof WindClouds!=='undefined')WindClouds.draw(out,w,h,alt,s,'barren',clock,wind,viewer);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);
  terrain(s);
  river();
  // Small flocks traverse independently of the camera, with staggered flaps.
  if(z>350&&z<2070&&(s.night||0)<.52&&(s.wet||0)<.2){
   const rise=sm(350,560,z)*(1-sm(1770,2070,z));
   for(let j=0;j<9;j++){
    const phase=t*8.2+j*2.31;
    const x=W*(1.22-mod(t+5,19)*.091+.035*j),y=H*(.115+.031*sin(t*.64)+.067*hash(j+3))+4*u*sin(phase*.32);
    const k=u*(.63+.47*hash(47*j+13)),tip=k*(1+3*sin(phase));
    c.globalAlpha=rise*sm(3*k,14*k,min(x,W-x,y,H-y));
    if(c.globalAlpha<.005)continue;
    line('#39293c',x-5*k,y-tip,x-2*k,y-1.3*k,x,y,x+2*k,y-1.3*k,x+5*k,y-tip);
    box(x-k,y-k,3*k,k,'#35263b')
   }
   c.globalAlpha=1;
  }
  if(z>140&&z<1250&&(s.night||0)<.5&&!(s.wet>.1)){
   c.globalAlpha=1;
   const a=mod(t+1,16);
   
   for(let i=0;i<2;i++){
    const angle=a*.95+2.2*i;
    const x=W*(1.31-a*.13+.21*sin(angle)+i*.28);
    const y=H*(.122+.047*cos(angle)+i*.042);
    const edge=min(x,W-x,y,H-y);
    c.globalAlpha=sm(140,290,z)*(1-sm(1000,1250,z))*sm(29*u,48*u,min(x,W-x))*sm(14*u,27*u,edge);
    if(c.globalAlpha<.005)continue;
    condor(c,x,y,u*(i?.55:.84)*(1+.2*cos(angle)),t+i,angle)
   }
   c.globalAlpha=1
  }
  c.save();c.globalCompositeOperation='source-atop';
  function tint(col,amount){if(amount>.003){c.globalAlpha=amount;box(0,0,W,H,col)}}
  tint('#f0cbba',.035*sm(2800,9700,z));tint('#423e58',.39*(s.cover||0));
  tint('#f25e22',.28*max(s.dusk||0,s.dawn||0));tint('#091736',.84*(s.night||0));c.restore();
  out.save();out.globalAlpha=1;out.drawImage(canvas,0,0);out.restore();
  return low||typeof WindClouds==='undefined'?0:WindClouds.draw(out,w,h,alt,s,'barren',clock,wind,viewer)
 }
 function update(on,playing,dt,still){
  if(!on||!playing)WindWorld.camera.reset('barren');
  if(on&&(!active||playing&&!wasGame))tick=0;
  else if(on&&!still)tick+=min(.05,max(0,dt));
  active=on;wasGame=playing
 }
 const close=z=>WindWorld.camera.close(z);
 function showFlight(out,clock,w,h,s,alt,auto,wind=10){
  const q=mod(clock,34),rise=auto?sm(5,27,q):0;
  if(auto)alt=(rise-sm(29,34,q))*8000;
  const f=close(alt),pulse=sin(PI*rise);
  sky(out,w,h,s,alt);
  const mist=scene(out,w,h,alt,clock,s,{wind},true);
  Kilimanjaro.plane(out,w*.48,h*(.25+.25*f-.05*pulse),clock,f,.015*sin(clock)+.1*pulse,.032*sin(clock*2),.013*cos(clock),.12+.5*pulse,pulse*(1-.83*f),pulse,1+.70*f);
  if(typeof WindClouds!=='undefined')WindClouds.veil(out,w,h,mist)
 }
 function waterSurface(w,h){
  if(!ready()||z>62)return null;
  const f=1-sm(0,470,z)*.64,uu=h/360,k=uu*f;
  const y=round(h*.774+z*uu*.91*f);
  const yMin=y+11*k,yMax=min(h-2,y+66*k);
  const fade=(1-sm(0,58,z))*sm(8,24,yMax-yMin);
  if(fade<.02)return null;
  return {mode:'band',yMin,yMax,speedPx:186*k,clock:t,fade};
 }
 function plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom=1){
  const cw=out.canvas?.width||W||640,ch=out.canvas?.height||H||360;
  const clearance=86+z*.68;
  if(ready()&&W&&H&&clearance<=WindWorld.surface.CURVES.shadowMaxAlt&&typeof WindWorld!=='undefined'&&WindWorld.surface){
   const k=min(cw*.0032,ch*.0057)*zoom;
   const sy=min(ch-6,y+(15+9*clearance)*k);
   const horizonY=ch*.50,clipTop=max(0,ceil(horizonY)+1);
   const rain=clamp(Number.isFinite(lastLight.rain)?lastLight.rain:lastLight.kind==='storm'?1:lastLight.kind==='rain'?.7:0);
   const surfEnv={night:lastLight.night||0,cover:lastLight.cover||0,dusk:max(lastLight.dusk||0,lastLight.dawn||0),wind:lastWind,rain};
   const surfCam={focal:WindWorld.lens(cw,ch),horizon:horizonY,clipTop,width:cw,height:ch};
   WindWorld.surface.shadow(out,{
    material:'rock',x,surfaceY:sy,aircraftY:y,alt:clearance,scale:k,
    time,f,pitch,roll,yaw,force,profile,pulse,env:surfEnv,...surfCam
   });
   WindWorld.surface.particleWake(out,{
    material:'dust',palette:'dust',x,surfaceY:sy,alt:clearance,scale:k,
    time:t,env:surfEnv,...surfCam
   });
  }
  Kilimanjaro.plane(out,x,y,time,f,pitch,roll,yaw,force,profile,pulse,zoom);
 }
 return {revision:'0.4.43',ready,sky,scene,close,showFlight,update,waterSurface,get time(){return tick},
  plane,framing:(f,playing,dt)=>WindWorld.camera.framing(f,playing,dt,'barren')}
})();
