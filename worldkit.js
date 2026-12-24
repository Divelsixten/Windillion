/* Windillion worldkit · shared tools for the worlds that load on demand.
   Noise, lighting, crisp sprite baking, a curved height-field raster and mirror water.
   Distances in metres. x runs along the flight path, d is depth across it. */
window.WorldKit=(()=>{
'use strict';
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,imul,PI}=Math;
const sat=x=>min(1,max(0,x)),sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,f)=>a+(b-a)*f;
const rand=i=>{i=imul(i^i>>>16,0x7feb352d);i=imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296};
const grid=Float32Array.from({length:65536},(_,i)=>rand(i+4211)*2-1);
function n(x,d,l){
 x/=l;d/=l;const i=F(x),j=F(d),a=i+j*373;x-=i;d-=j;
 x=x*x*(3-2*x);d=d*d*(3-2*d);
 return (grid[a&65535]*(1-x)+grid[(a+1)&65535]*x)*(1-d)+(grid[(a+373)&65535]*(1-x)+grid[(a+374)&65535]*x)*d
}
// Noise whose feature size grows with distance. A size of d*c inside n() would cancel d and
// paint vertical stripes, so blend two fixed octaves instead.
function lod(x,d,share,least=1){
 const q=Math.log2(max(least,d*share)),i=F(q),f=sm(.15,.85,q-i),a=2**i,b=a*2;
 return n(x+i*977,d+i*389,a)*(1-f)+n(x+(i+1)*977,d+(i+1)*389,b)*f
}
const hex=s=>s.trim().split(/\s+/).map(h=>parseInt(h,16));
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// ---------------------------------------------------------------- light
// One light model for terrain and sprites, so a bird never glows at night.
function light(sky){
 const night=sky.night||0,cover=sky.cover||0,dusk=max(sky.dusk||0,sky.dawn||0);
 const key=R(night*24)+64*R(cover*14)+4096*R(dusk*24);
 const dim=[1-.80*night,1-.70*night,1-.47*night],warm=[.13,-.05,-.13],gray=1-cover*.20;
 return {key,night,cover,dusk,channel:(v,i)=>min(255,max(0,v*dim[i]*(gray+dusk*warm[i])))}
}
const abgr=(r,g,b)=>(0xff000000|R(b)<<16|R(g)<<8|R(r))>>>0;
function mixInk(a,b,f){
 f=max(0,min(32,R(f*32)));
 return (0xff000000|((((a&0xff00ff)*(32-f)+(b&0xff00ff)*f)>>>5)&0xff00ff)|((((a&0xff00)*(32-f)+(b&0xff00)*f)>>>5)&0xff00))>>>0
}

// ---------------------------------------------------------------- sprites
// Artwork is drawn as flat vector shapes at four times the target size and then
// reduced by majority vote. Every size stays a hard-edged, hand-placed looking sprite.
function atlas(){
 const defs={},shapes=new Map(),lit=new Map();let key=-1,lamp=null;
 const SS=4;
 function define(name,spec){defs[name]=spec}
 function indexed(name,frame,height){
  const id=name+'|'+frame+'|'+height;let s=shapes.get(id);if(s)return s;
  const spec=defs[name],u=spec.h/height,w=max(1,C(spec.w/u)),c=canvas(w*SS,height*SS),g=c.getContext('2d',{willReadFrequently:true});
  g.scale(SS/u,SS/u);g.translate(spec.ox??spec.w/2,spec.oy??spec.h);g.lineCap='round';g.lineJoin='round';
  spec.draw(g,frame,u);
  const src=g.getImageData(0,0,w*SS,height*SS).data,pal=spec.rgb||(spec.rgb=hex(spec.pal)),out=new Uint8Array(w*height);
  const near=new Map(),votes=new Uint8Array(pal.length+1);
  const nearest=(r,gg,b)=>{
   const q=r<<16|gg<<8|b;let best=near.get(q);if(best!==undefined)return best;
   let e=1e9;best=0;
   for(let i=0;i<pal.length;i++){const v=pal[i],x=(v>>16)-r,y=(v>>8&255)-gg,z=(v&255)-b,t=x*x*.9+y*y*1.3+z*z*.8;if(t<e){e=t;best=i}}
   near.set(q,best);return best
  };
  const need=(spec.solid??.40)*SS*SS;
  for(let y=0;y<height;y++)for(let x=0;x<w;x++){
   votes.fill(0);let hit=0;
   for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){
    const p=((y*SS+j)*w*SS+x*SS+i)*4;if(src[p+3]<110)continue;
    hit++;votes[nearest(src[p],src[p+1],src[p+2])]++
   }
   if(hit<need)continue;
   let best=0;for(let i=1;i<pal.length;i++)if(votes[i]>votes[best])best=i;
   out[y*w+x]=best+1
  }
  s={w,h:height,out,pal,ax:(spec.ox??spec.w/2)/u,ay:(spec.oy??spec.h)/u,glow:spec.glow};
  shapes.set(id,s);return s
 }
 function begin(l){lamp=l;if(l.key!==key){key=l.key;lit.clear()}}
 // Returns a tinted canvas; mirrored copies are cached as well.
 function get(name,frame,height,flip=false,haze=0){
  height=max(2,R(height));if(height>14)height=R(height/2)*2;
  const mist=R(haze*8),id=name+'|'+frame+'|'+height+(flip?'<':'>')+mist;let c=lit.get(id);if(c)return c;
  const s=indexed(name,frame,height);c=canvas(s.w,s.h);
  const g=c.getContext('2d'),im=g.createImageData(s.w,s.h),px=new Uint32Array(im.data.buffer);
  const air=[196,214,226],a=mist/8;
  const ink=s.pal.map((v,i)=>{
   if(s.glow?.includes(i)&&lamp.night>.35)return abgr(v>>16,v>>8&255,v&255);
   return abgr(...[v>>16,v>>8&255,v&255].map((q,j)=>lamp.channel(q*(1-a)+air[j]*a,j)))
  });
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const v=s.out[y*s.w+(flip?s.w-1-x:x)];if(v)px[y*s.w+x]=ink[v-1]}
  g.putImageData(im,0,0);c.ax=flip?s.w-s.ax:s.ax;c.ay=s.ay;lit.set(id,c);
  if(lit.size>2600)lit.clear();
  return c
 }
 return {define,begin,get}
}

// Vector helpers for sprite artwork.
const art={
 poly(g,c,p){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath();g.fill()},
 oval(g,c,x,y,a,b,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,max(.01,a),max(.01,b),r,0,PI*2);g.fill()},
 line(g,c,w,p){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.stroke()},
 curve(g,c,w,p){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)g.bezierCurveTo(p[i],p[i+1],p[i+2],p[i+3],p[i+4],p[i+5]);g.stroke()},
 box(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
};

return Object.freeze({sat,sm,mix,rand,n,lod,hex,canvas,light,abgr,mixInk,atlas,art,speed:100/3.6,diameter:12742000});
})();
