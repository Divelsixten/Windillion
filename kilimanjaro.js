/* Windillion · Kilimandscharo 0.4.42
 * All artwork is rasterised locally from paths, palettes and deterministic noise.
 * Distances are in landscape units. The near track travels past a stationary
 * observer in the air, so movement is independent of the frame rate and zoom.
 */
window.Kilimanjaro = (() => {
 'use strict';
 const {sin,cos,abs,floor,ceil,round,min,max,pow,sqrt,PI}=Math;
 const mod=(n,k)=>n-k*floor(n/k),sat=x=>min(1,max(0,x)),sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
 const hash=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return ((n^n>>>16)>>>0)/4294967296};
 const rng=seed=>()=>hash(++seed);
 function cv(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 const colours=new Map();
 function ink(col){
  if(typeof col==='number')return col;
  let n=colours.get(col);if(n!==undefined)return n;
  const a=parseInt(col,16);n=0xff000000|a>>16|a&65280|(a&255)<<16;colours.set(col,n);return n
 }
 const mix=(a,b,v)=>{a=ink(a);b=ink(b);const u=1-v;return (255<<24)|(round((a&255)*u+(b&255)*v))|(round((a>>8&255)*u+(b>>8&255)*v)<<8)|(round((a>>16&255)*u+(b>>16&255)*v)<<16)};
 function palette(s){return s.split(' ').map(ink)}
 // Aliased scan lines, including the sprite outlines, at 1:1 pixel resolution.
 function art(w,h,draw){
  const surface=cv(w,h),d=surface.getContext('2d'),image=d.createImageData(w,h),buf=new Uint32Array(image.data.buffer);
  function pt(x,y,c){x=round(x);y=round(y);if(x>=0&&x<w&&y>=0&&y<h)buf[y*w+x]=ink(c)}
  function box(x,y,dx,dy,c){
   const left=max(0,round(x)),right=min(w,round(x+dx)),end=min(h,round(y+dy));c=ink(c);
   if(left<right)for(let i=max(0,round(y));i<end;i++)buf.fill(c,i*w+left,i*w+right)
  }
  function oval(x,y,rx,ry,c){
   if(ry<=0||rx<=0)return;
   for(let k=ceil(y-ry);k<=floor(y+ry);k++){const q=rx*sqrt(max(0,1-((k-y)/ry)**2));box(ceil(x-q),k,floor(x+q)-ceil(x-q)+1,1,c)}
  }
  function line(c,...a){
   for(let k=2;k<a.length;k+=2){
    const x=a[k-2],y=a[k-1],dx=a[k]-x,dy=a[k+1]-y,n=max(1,ceil(max(abs(dx),abs(dy))));
    for(let j=0;j<=n;j++)pt(x+dx*j/n,y+dy*j/n,c)
   }
  }
  function poly(c,...a){
   let lo=h,hi=-1;
   for(let k=1;k<a.length;k+=2){lo=min(lo,a[k]);hi=max(hi,a[k])}
   for(let y=max(0,ceil(lo-.5));y<min(h,hi);y++){
    const hits=[];let j=a.length-2;
    for(let i=0;i<a.length;i+=2){
     const v=y+.5;
     if((a[j+1]>v)!==(a[i+1]>v))hits.push(a[i]+(v-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1]));
     j=i
    }
    hits.sort((a,b)=>a-b);
    for(let i=1;i<hits.length;i+=2){const x=ceil(hits[i-1]-.5);box(x,y,ceil(hits[i]-.5)-x,1,c)}
   }
  }
  draw({pt,box,oval,line,poly,buf,w,h});d.putImageData(image,0,0);return surface
 }
 const atlas=new Map();
 // A lossless copy of the costliest layers saves the first flight a long
 // drawing pause. Missing or unfinished images use the same drawing code.
 const baked={grass1:[0,918],grass2:[0,996]};
 let sheet=null;
 if(typeof Image!=='undefined'){
  const img=new Image();
  img.onload=()=>{if(img.naturalWidth===1600&&img.naturalHeight===1074)sheet=img};
  // Let the page start first; sprites fall back to their drawing code until then.
  const load=()=>{img.src='kilimanjaro-pixel.png?v=0.4.70'};
  if(document.readyState==='complete')load();else addEventListener('load',load,{once:true})
 }
 function sprite(id,w,h,fn){
  let r=atlas.get(id);
  if(r)return r;
  const xy=baked[id];
  if(xy&&sheet){
   r=cv(w,h);
   r.getContext('2d').drawImage(sheet,xy[0],xy[1],w,h,0,0,w,h)
  }else r=art(w,h,fn);
  atlas.set(id,r);
  return r
 }
 const tab=Float32Array.from({length:8192},(_,i)=>hash(10116+i)*2-1);
 function noise(x,y){
  const i=floor(x),j=floor(y),id=i+j*173;let u=x-i,v=y-j;
  u=u*u*(3-2*u);v=v*v*(3-2*v);
  return (tab[id&8191]*(1-u)+tab[id+1&8191]*u)*(1-v)+(tab[id+173&8191]*(1-u)+tab[id+174&8191]*u)*v
 }
 function acacia(seed){
  return sprite('umbrella'+seed,218,136,({poly,line,oval,box,pt})=>{
   const r=rng(9000+seed*321),lean=round(r()*28)-14;
   const bark=palette('372f31 4e3931 765337 966446 c08a51');
   const leaf=[palette('323f35 3f5136 566538 747c37 918e3c acaa47 c3b954'),palette('2b4033 354d31 485e37 607936 7a913c 9fa747 b5b04b'),palette('313b30 3d482e 5c622f 7d7531 9b8936 bba044 d6b958')][seed%3];
   // Tapered bifurcating limbs. Light catches the left bark edge.
   function branch(x,y,X,Y,d,e){
    const w=Math.hypot(X-x,Y-y)||1,dx=(Y-y)/w,dy=(x-X)/w;
    poly(bark[0],x+dx*d,y+dy*d,X+dx*e,Y+dy*e,X-dx*e,Y-dy*e,x-dx*d,y-dy*d);
    if(d>=1.5){poly(bark[2],x+dx*d*.8,y+dy*d*.8,X+dx*e*.78,Y+dy*e*.78,X,Y,x-dx*d*.2,y-dy*d*.2);line(bark[3],x+dx*d*.6,y+dy*d*.6,X+dx*e*.65,Y+dy*e*.65)}
    else line(bark[0],x,y,X,Y);
    oval(x,y,d*.95,d*.95,bark[1])
   }
   const tx=106+lean,ty=77+round(r()*16),u=110+lean*.38;
   poly(bark[0],96,132,103,123,104,114,116,116,120,128,128,132);
   branch(110,130,u,107,6,4.5);branch(u,107,tx,ty,4.8,3.2);
   line(bark[4],99,130,105,125,106,116,u-3,106,tx-3,ty);
   line(bark[0],111,128,u+2,108,tx+1,ty);
   const bunch=[];
   const span=69+15*r();
   for(let i=-3;i<=3;i++){
    const side=i/3,x=105+side*span+r()*10,y=20+abs(side)*(23+15*r())+r()*10;
    const jx=tx+(x-tx)*(.35+.28*r()),jy=ty-(ty-y)*(.28+.19*r()),jx2=.45*jx+.55*x,jy2=.47*jy+.53*y;
    branch(tx,ty+1,jx,jy,3.5,2.3);branch(jx,jy,jx2,jy2,2.5,1.4);branch(jx2,jy2,x,y,1.5,.65);
    for(let j=0;j<4;j++){
     const xx=x+r()*35-17,yy=y+r()*10-4;
     branch(jx2,jy2,(jx2+xx)/2,yy+6,1.03,.58);branch((jx2+xx)/2,yy+6,xx,yy,.65,.3);
     bunch.push([xx,yy,8+r()*15,4+r()*6])
    }
    if(r()<.8)line(bark[0],jx,jy,jx-9,jy-12,jx-7,jy-17,jx-11,jy-24)
   }
   for(const [x,y,rx,ry] of bunch){
    oval(x,y,rx,ry,leaf[0]);for(let i=0;i<36;i++){const a=r()*6.28,k=sqrt(r());oval(x+cos(a)*rx*k,y+sin(a)*ry*k,1+r()*4,1+r()*2,leaf[r()<.5?0:1])}
   }
   for(const [x,y,rx,ry] of bunch){
    for(let i=0;i<55;i++){
     const a=r()*6.28,k=sqrt(r()),xx=x+cos(a)*rx*k-2,yy=y+sin(a)*ry*k-2;
     const bright=max(1,min(5,floor(3.3-sin(a)*1.3*k-cos(a)*.5+r()*1.6-abs(xx-76)/76)));
     oval(xx,yy,r()*5+.8,r()*2.7+.3,leaf[bright]);if(r()>.6)box(xx-1,yy-1,1+r()*3,1,leaf[bright+1]);
     for(let j=0;j<3;j++)pt(xx+r()*10-5,yy+r()*5-3,leaf[1+floor(r()*5)])
    }
   }
  })
 }

 // Track with two tyre ruts. Each band shares its phase with the contact shadows.
 const track=x=>3.3*sin(x*PI*4/1600+1.1)+1.8*sin(x*PI*12/1600);
 function grassBand(n){
  const close=n===2,sz=close?1:n===1?.48:.23;
  return sprite('grass'+n,1080,78,({line,box,oval,pt,w})=>{
   const r=rng(66552+n*22);
   const pal=close?palette('634027 874c29 a0642e c2812f d69835 edb146 f7c960 ffda7e'):palette('87562e a36e2f b78437 cb9039 dca645 edb755 f9cd68 ffdf88');
   for(let i=0;i<520;i++){
    const x=w*r(),y=40+r()*14,h=sz*(4+11*r()+abs(sin(x/58))*9);
    for(let j=0;j<21;j++){
     const tilt=-.96+r()*1.77,l=h*(.13+.9*r())*(1-abs(tilt)*.35),u=x+l*tilt,v=y-l;
     const k=floor(r()*3+1.8*(1-tilt)+l/h*1.16);
     line(pal[min(6,k)],x+tilt*1.4,y,x+tilt*l*.45,y-l*.65,u,v);
     if(j%3===1)line(pal[min(7,k+1)],u,v,u+tilt*2,v-l*.18)
    }
   }
   for(let i=0;i<(close?129:69);i++){
    const x=r()*w,y=41+13*r(),h=(8+24*r())*sz,lean=(r()-.75)*h*.58;
    line(pal[2],x,y,x+lean*.55,y-h*.7,x+lean,y-h);
    line(pal[7],x+lean,y-h,x+lean*1.27,y-h*1.18);
    box(x+lean-1,y-h*1.05,2,2,pal[6])
   }
   if(close)for(let i=0;i<2400;i++){const x=r()*w,y=51+r()*27;box(x,y,1+7*r(),1,pal[floor(2+r()*4)])}
  })
 }
 function jeep(phase,style){
  return sprite('landcruiser'+phase+':'+style,94,48,({poly,box,line,oval,pt})=>{
   const dark='282b2b',edge='45372e',cab='20383e',paint=style?'9a9a66':'d9b478',lit=style?'c8c185':'ffe0a1',shade=style?'657050':'ae804f',white='fff0c9';
   box(9,32,75,7,dark);box(6,36,83,2,edge);
   // Uprights, open pop-top, folding struts and tourists.
   box(10,4,53,2,edge);box(8,3,57,1,lit);box(10,2,52,1,paint);line(edge,12,15,17,6,22,14);line(edge,53,14,58,6,62,15);
   box(16,12,44,4,cab);
   for(const [x,k] of [[27,'b34c2a'],[41,'36727b'],[53,'db9447']]){
    box(x-3,10,7,4,k);box(x-2,7,4,4,'ad6840');box(x-2,7,3,3,'633e32');box(x-3,6,6,2,'d5a866');box(x-4,7,8,1,lit);
    if(x===41){box(x+2,8,4,2,dark);pt(x+6,8,'91cdce')}
   }
   poly(edge,7,16,10,13,61,13,70,24,84,25,89,29,88,36,8,36);
   poly(paint,9,16,12,14,60,14,69,25,85,26,87,30,87,35,9,35);
   box(9,14,53,2,lit);box(7,16,6,19,shade);
   box(12,16,49,10,cab);poly(cab,57,16,60,16,68,25,57,25);
   for(let x of [13,23,36,48]){box(x,16,2,11,paint);box(x+2,17,x===13?7:10,2,'5d8282');box(x+2,19,4,1,'8ba8a0')}
   poly('749798',60,17,66,24,64,24,60,20);box(55,20,4,4,'a56a47');box(54,19,5,2,dark);box(54,24,6,2,'54776a');
   box(11,26,74,2,lit);box(9,32,78,3,shade);box(28,34,35,1,edge);box(28,37,33,2,'5a4736');
   for(const x of [24,36,48,62]){box(x,26,1,9,shade);box(x+2,28,3,1,edge)}
   box(68,25,15,1,lit);box(76,23,3,2,dark);box(67,21,3,4,edge);box(66,21,3,2,'8baca7');
   box(84,26,3,5,'36332d');box(83,27,3,2,white);box(82,31,8,1,edge);box(83,34,8,3,dark);box(84,34,6,1,'8f9280');box(88,26,1,7,edge);
   box(8,28,2,4,'a73525');box(6,35,6,2,dark);
   for(const x of [20,72]){
    oval(x,37,9,8,dark);oval(x,38,7,7,'1e2226');oval(x,39,5,5,'393c39');oval(x,39,4,4,'a29475');oval(x,39,2,2,'4f4b41');
    for(let i=0;i<5;i++){const a=phase*.39+i*1.257;pt(x+2.8*cos(a),39+2.8*sin(a),dark)}
    line(shade,x-9,35,x-7,30,x-4,29,x+4,29,x+7,30,x+9,35)
   }
   box(3,20,6,13,dark);box(2,21,2,11,'454744');box(3,20,4,1,'766a53');box(5,23,1,7,'58544a');
   box(35,30,22,1,'786f49');box(39,31,15,1,'5b6a4c');box(49,30,6,2,'fff1b9');line('493b2e',13,13,11,1)
  })
 }
 function walker(kind,frame){
  return sprite('walk'+kind+frame,88,94,({pt,box,poly,line,oval})=>{
   const t=frame*PI/6,elephant=kind===0,giraffe=kind===1,zebra=kind===2;
   const dark=elephant?'4e4341':giraffe?'744127':zebra?'333033':'3f3430';
   const fur=elephant?'856f63':giraffe?'edaf5e':zebra?'fbebc5':'775442';
   const lit=elephant?'aa9382':giraffe?'ffcd78':zebra?'fff1d3':'9b7450';
   const mid=elephant?'655651':giraffe?'ba6c35':zebra?'aaa28a':'583f37';
   function foot(x,y,far,front){
    const a=t+(far?PI:0)+(front?1.85:0),stride=elephant?4:5;
    const xx=round(x+stride*cos(a)),yy=90-round(max(0,sin(a))*3),bend=round((x+xx)*.5+(front?-1:1)*sin(a)*2),knee=(y+yy)*.5;
    const k=elephant?4:giraffe?1.6:1.5;
    poly(far?dark:mid,x-k-1,y,x+k+1,y,bend+k,knee,xx+k,yy,xx-k,yy,bend-k,knee);
    if(!far)line(fur,x-k,y,bend-k,knee,xx-k,yy-2);
    box(xx-k,yy-1,2*k+1,2,dark)
   }
   const y=elephant?62:giraffe?52:70;
   const x0=elephant?18:25,x1=elephant?52:51;
   for(const f of [true,false])foot(f?x1-2:x0+4,y,true,f);
   if(elephant){
    const j=round(sin(t)*2);
    line(dark,14,51,9,68,6+j,78,8+j,80);box(6+j,78,3,5,dark);
    oval(34,53,25,18,mid);
    poly(fur,10,55,13,44,20,39,27,37,43,38,57,43,61,52,49,63,33,67,18,63,14,60);
    line(lit,12,46,18,40,27,37,43,38,56,43);line('977f70',16,45,25,40,39,40);
    for(let k=0;k<5;k++)line('715e56',20+k*4,52+k%2*4,21+k*4,60+k%2);
    foot(18,58,false,false);foot(52,60,false,true);
    oval(61,55,12,14,mid);
    poly(fur,55,46,65,42,71,46,74,54,72,59,76,72,79+j,77,82+j,77,84+j,73,85+j,78,82+j,82,76+j,82,72,78,67,65,56,65);
    line(dark,67,62,72,76,77+j,81,81+j,81);
    for(let k=0;k<3;k++)line(mid,71+k,65+3*k,72+k,65+3*k);
    poly('ffebbc',65,61,71,64,79,63,83,60,81,64,76,66,70,66);
    poly(dark,46,42,54,39,63,45,60,58,56,67,48,65,41,56,40,49);
    poly('90796c',47,41,54,40,61,45,58,57,54,64,47,60,42,53,42,47);
    line(lit,44,45,51,41,56,42,59,45);line(mid,53,45,56,52,54,61);line(mid,45,50,47,55,53,59);
    box(67,53,2,2,'28252a');pt(67,53,'fcd49c');line(lit,65,46,69,47,71,51)
   }else if(giraffe){
    line(dark,23,47,19,57,15+sin(t)*2,64);box(14+sin(t)*2,63,3,5,dark);
    foot(25,48,false,false);foot(50,48,false,true);
    poly(fur,21,47,25,41,41,37,50,35,59,10,58,5,66,5,68,10,62,14,57,39,53,52,45,54,26,53);
    poly(lit,60,13,63,11,57,41,52,50,51,44);
    line(dark,43,37,49,33,58,6);line(mid,20,47,24,40,42,37);
    const r=rng(735);
    for(let i=0;i<15;i++){const xx=26+(i%5)*5,yy=43+floor(i/5)*4-.13*(xx-26);oval(xx+r(),yy,1.6+r(),1+r(),'94502b')}
    for(let i=0;i<7;i++)oval(59-i*1.1,14+i*3.4,1.6,1.5,'8e492b');
    poly(fur,57,7,61,4,66,6,73,9,72,12,65,12,59,10);
    line(dark,61,6,60,1);line(dark,64,6,64,1);box(59,1,2,2,dark);box(64,1,2,2,dark);
    line(mid,60,7,54,4,56,7,59,8);pt(65,7,dark);box(70,10,3,2,dark)
   }else{
    line(dark,21,61,15,67,11,76+3*sin(t));box(10,73+3*sin(t),3,6,dark);
    foot(x0,66,false,false);foot(x1,66,false,true);
    oval(37,62,19,10,mid);oval(36,60,17,10,fur);
    poly(fur,41,53,49,49,57,38,63,39,64,47,54,63,47,69);
    poly(dark,43,52,51,40,57,36,61,38,54,45,49,51);
    poly(fur,56,39,63,38,68,41,74,49,71,53,66,51,58,46);
    if(zebra){
     for(let j=0;j<7;j++){let x=24+j*4;line(dark,x,53-2*sin(j/2),x+2*cos(j),60,x+1,68);line(dark,x+1,53,x+1+2*cos(j),60)}
     for(let i=0;i<4;i++)line(dark,49+i*2,50-3*i,54+i*2,54-3*i);
     line(dark,60,43,67,45);line(dark,61,39,58,32,61,34,63,40);line(dark,64,39,65,33)
    }else{
     oval(51,55,9,10,lit);poly(mid,48,51,56,41,67,43,71,56,64,62,59,54,56,66,53,60);
     line(dark,60,45,54,41,52,36,54,35);line(dark,62,44,69,41,70,37,68,35);line(dark,56,43,48,48,41,50);box(63,53,5,7,dark)
    }
    box(69,48,5,4,dark);pt(65,43,dark)
   }
  })
 }
 // Eight wing frames with light underwings, dark primaries and a forked tail.
 function bird(frame,style){
  return sprite('bird'+frame+':'+style,30,27,({pt,box,poly,line,oval})=>{
   const y=13,dark='272838',rib=style?'513c30':'26445b',body=style?'a06139':'368a98',belly=style?'ebbc7a':'f1a848';
   if(frame===8){
    line(dark,14,15,13,20);line(dark,17,16,17,20);
    poly(rib,3,18,14,10,19,10,20,14,16,17,11,16,4,20);
    oval(16,14,4,3,belly);poly(rib,5,17,14,11,18,12,14,15);box(12,12,4,1,body);
   }else{
    const pos=[[-10,-11],[-6,-7],[-2,-2],[4,3],[10,10],[7,6],[0,-1],[-6,-5]][frame],a=pos[0],b=pos[1];
    const end=frame===4?8:frame===0?10:6;
    poly(dark,14,y,18,y,17,y+a*.6,20,y+b,14,y+b*.82,11,y+a*.45);
    poly(dark,1,14,6,12,15,12,20,10,22,13,17,16,10,15,6,14,1,16,3,14);
    box(14,14,5,2,belly);box(11,12,5,1,body);
    poly(rib,11,14,6,y+a*.5,end-5,y+b,13,y+b*.8,18,13);
    line(dark,11,13,7,y+a*.52,end-5,y+b,end,y+b*.7);
    line(body,15,13,11,y+a*.55,end-1,y+b*.8);line('c2d9cb',14,13,12,y+a*.53);
    for(let j=0;j<3;j++)line(dark,8+j,y+a*.49,end-6+j*2,y+b+j*.2);
   }
   oval(20,11,3,2,dark);pt(21,10,'ffdf82');box(23,11,3,1,dark);pt(18,13,body)
  })
 }

 // High-resolution golden red-oat savanna grass tufts for ultra-near low flight.
 function tuft(seed){
  return sprite('tuft'+seed,64,42,({line,box,pt,oval})=>{
   const r=rng(88210+seed*97);
   const pal=palette('52341f 6e4324 8d592b af7631 c98e39 e4ad49 f5cb66 ffe696');
   const sage=palette('4d532c 6a6d36 8a8941');
   oval(32,37,16+r()*7,2.4,pal[0]);
   const n=20+floor(r()*9);
   for(let i=0;i<n;i++){
    const bx=11+r()*42,by=36+r()*3,h=9+r()*21;
    const lean=(r()-.34)*h*.72;
    const mx=bx+lean*.46,my=by-h*.56,tx=bx+lean,ty=by-h;
    const useSage=i%5===0;
    const k=min(6,max(0,floor(1.2+r()*2.5+h/10+(lean>0?.9:0))));
    line(useSage?sage[0]:pal[max(0,k-1)],bx,by,mx,my);
    line(useSage?sage[min(2,floor(r()*2)+1)]:pal[k],mx,my,tx,ty);
    if(i%3===0)pt(tx+(lean>=0?1:-1),ty-1,pal[min(7,k+1)]);
   }
   for(let i=0;i<4+floor(r()*3);i++){
    const bx=15+r()*34,by=37+r()*2,h=22+r()*15,lean=(r()-.28)*h*.46;
    const mx=bx+lean*.5,my=by-h*.6,tx=bx+lean,ty=by-h;
    line(pal[2],bx,by,mx,my);line(pal[5],mx,my,tx,ty);
    box(tx-1,ty-1,2,2,pal[7]);pt(tx+(lean>=0?1:-1),ty-2,pal[6]);
   }
  })
 }
 // Handcrafted savanna ground props: basalt rocks, thorn-scrub, termite mounds, fallen acacia wood.
 function savannaProp(kind,seed){
  const dims=[[44,24],[68,34],[46,48],[58,26]][kind];
  return sprite('sprop'+kind+':'+seed,dims[0],dims[1],({poly,oval,line,box,pt})=>{
   const r=rng(51300+kind*409+seed*67);
   if(kind===0){
    // Weathered Kilimanjaro volcanic basalt boulders nestled in dry golden grass
    const rock=palette('2f292b 453c3b 5f534c 7b6b5d 9a8672 b59e83');
    const grass=palette('6a4425 99662e d0963b f1c462');
    poly(rock[1],8,21,11,12,18,7,28,8,35,14,38,21);
    poly(rock[3],10,20,12,12,18,8,25,10,23,18,14,20);
    poly(rock[4],12,12,18,8,24,10,19,13);
    line(rock[5],13,11,18,8,23,9);
    line(rock[0],25,10,27,15,24,20);line(rock[0],33,14,37,20);
    poly(rock[2],3,21,6,15,12,14,15,21);line(rock[4],6,15,10,14);
    for(let i=0;i<10;i++){const x=5+r()*34,h=4+r()*7,ln=(r()-.4)*4;line(grass[floor(r()*4)],x,22,x+ln,22-h)}
   }else if(kind===1){
    // Low flat-topped savanna thorn-scrub / whistling-thorn bush
    const bark=palette('3c2f2a 5b4335 7d5b42');
    const leaf=palette('2f3e2e 415232 5b6a38 7a823b 989742 b7ae4e d4c35e');
    line(bark[0],34,32,26,22,15,15);line(bark[1],33,32,25,22,16,16);
    line(bark[0],34,32,37,21,49,15);line(bark[1],35,32,46,16);
    line(bark[0],34,32,33,18,28,12);
    const pads=[[16,15,11,5],[29,12,13,6],[45,14,12,5],[55,18,8,4],[23,18,10,4],[38,17,11,5]];
    for(const [x,y,rx,ry] of pads){
     oval(x,y+1,rx,ry,leaf[0]);
     for(let i=0;i<14;i++){const a=r()*6.28,k=sqrt(r());oval(x+cos(a)*rx*k,y+sin(a)*ry*k,1.5+r()*3,1+r()*1.8,leaf[min(6,1+floor(2.6-sin(a)*1.4+r()*1.8))])}
    }
    for(let i=0;i<12;i++){const x=12+r()*44,y=10+r()*11;pt(x,y,leaf[4+floor(r()*3)])}
   }else if(kind===2){
    // Sculpted terracotta-ochre African termite mound chimney
    const clay=palette('5b3222 7a442b 9b5935 ba7242 d48e52 e7aa68');
    const grass=palette('724c28 a46f32 d79e41 f2c868');
    poly(clay[1],7,45,11,33,15,24,18,12,21,6,25,8,27,19,32,23,35,33,39,45);
    poly(clay[3],9,45,12,33,16,24,19,12,21,7,23,14,21,29,18,45);
    poly(clay[4],15,24,19,12,21,7,22,12,19,22);
    line(clay[5],16,23,19,12,21,7);
    line(clay[0],23,11,25,21,28,33,30,44);line(clay[0],18,27,20,38,19,44);
    poly(clay[2],27,24,31,18,34,25,35,42,28,44);line(clay[4],28,23,31,18);
    for(let i=0;i<14;i++){const x=5+r()*36,h=4+r()*8,ln=(r()-.4)*4;line(grass[floor(r()*4)],x,46,x+ln,46-h)}
   }else{
    // Sun-bleached fallen acacia branch nestled in dry red-oat grass
    const wood=palette('443831 6b5a4d 917f6c b8a58e d7c7ad');
    const grass=palette('684124 9c682f d49a3c f5cb66');
    poly(wood[0],8,21,21,16,38,15,49,17,48,20,37,19,21,20,9,23);
    poly(wood[2],9,20,21,16,38,15,47,17,37,17,21,18);
    line(wood[4],11,19,21,16,37,15,45,16);
    line(wood[1],28,16,34,9,39,7);line(wood[3],28,15,34,9);
    line(wood[1],18,17,14,11,11,10);line(wood[3],17,16,14,11);
    for(let i=0;i<12;i++){const x=6+r()*46,h=5+r()*10,ln=(r()-.35)*5;line(grass[floor(r()*4)],x,24,x+ln,24-h)}
   }
  })
 }
 // A stride has two airborne phases and four staggered contacts.
 const CHEETAH_FRAMES=32;
 // [stifleX, stifleY, hockX, hockY, pawX, pawY] relative to hip.
 const cheetahHind=[
  [-15,14, -33,24, -49,26], // 0: extended soaring flight (hind legs stretched far back)
  [-10,16, -24,30, -35,38], // 1: beginning gather
  [  2,17,  -8,31,  -6,38], // 2: sweeping forward
  [ 14,15,   7,26,  21,31], // 3: driving under belly
  [ 21,12,  16,22,  32,27], // 4: deep tucked coil (paws crossing past forelegs!)
  [ 19,14,  13,26,  26,33], // 5: peak collected airborne coil
  [ 13,17,   4,31,  13,42], // 6: descending toward hind strike
  [  4,18,  -7,33,  -3,45], // 7: hind catch / strike
  [ -8,17, -21,31, -24,45], // 8: powerful explosive hind drive (steep straight push-off!)
  [-14,14, -30,27, -39,40], // 9: rear push-off lifting body skyward
  [-18,12, -37,22, -50,31], // 10: launch into soaring extension
  [-18,12, -37,20, -52,24]  // 11: full horizontal extension
 ];
 // [elbowX, elbowY, wristX, wristY, pawX, pawY] relative to shoulder.
 const cheetahFore=[
  [ 14, 9,  32,14,  45,22], // 0: extended flight forward reach
  [ 12,13,  25,25,  31,37], // 1: reaching down toward strike
  [  4,17,   8,31,  10,45], // 2: foreleg strike
  [ -6,17,  -8,31, -13,45], // 3: vaulting back under chest
  [-14,14, -22,26, -34,30], // 4: pulling tightly back under ribs (wrist curled!)
  [-17,12, -25,22, -34,27], // 5: peak collected tuck (crossing near hind paws!)
  [-13,14, -18,26, -24,33], // 6: unfolding slightly
  [ -4,16,   4,26,  -2,33], // 7: elbow back, wrist cocked sharply down (classic cheetah drive!)
  [  6,13,  18,20,  10,29], // 8: bent-wrist forward whip during hind drive!
  [ 12,10,  27,14,  28,23], // 9: wrist whipping open
  [ 15, 8,  32,11,  41,17], // 10: soaring glide reach
  [ 16, 8,  34,12,  46,18]  // 11: peak extended reach
 ];
 // Constant-arc-length flexible cheetah spine [hipX, hipY, chestX, chestY, archOffset, liftOffset].
 // Horizontal span shortens naturally ONLY when the spine arches into a tall rainbow coil
 // and pitches sharply during hind drive (chest rises high!). Actual curved spine length stays ~64-66 px!
 const cheetahSpine=[
  [79,48.5, 144,47.0, -1.6, -7.2], // 0: flat soaring extension (gentle concave swoop!)
  [80,47.5, 142,48.2,  1.2, -4.4], // 1: descending to foreleg reach
  [82,46.0, 140,49.8,  5.0, -0.8], // 2: foreleg strike (slight forward pitch)
  [86,45.5, 138,49.5,  9.2,  0.2], // 3: foreleg vault & gather
  [90,46.5, 136,48.2, 13.0, -2.6], // 4: tight high-arched coil!
  [91,47.5, 136,47.0, 13.8, -5.2], // 5: peak collected airborne coil (rainbow back!)
  [88,48.2, 137,45.6, 10.2, -3.4], // 6: uncoiling toward hind strike
  [83,49.0, 139,43.8,  4.8,  0.0], // 7: hind catch (chest pitches UP!)
  [80,50.2, 141,42.5,  1.0,  0.4], // 8: explosive hind drive (steep athletic launch angle!)
  [78,50.0, 143,43.6, -0.8, -2.2], // 9: launch off rear paws
  [77,49.2, 144,45.4, -1.5, -5.4], // 10: soaring into full extension
  [78,48.8, 144,46.6, -1.8, -7.0]  // 11: full horizontal extension
 ];
 // Irregular coat markings fixed to the moving ribcage.
 const cheetahSpots=(()=>{
  const list=[];
  for(let i=1;i<=310;i++){
   const u=.025+.95*hash(i*23),v=.045+.81*hash(i*23+1);
   if(list.every(([a,b])=>((u-a)*59)**2+((v-b)*15)**2>9.8))
    list.push([u,v,hash(i*23+2)]);
  }
  return list;
 })();
 const cadence=3.04,units=66,stance=.077;
 // Start phase, foot position half-way through support, hind, near side.
 const steps=[[.086,37,false,false],[.176,26,false,true],[.528,-17,true,true],[.618,-31,true,false]];
 function catmull(p0,p1,p2,p3,t){
  const t2=t*t,t3=t2*t;
  return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);
 }
 function sampleCheetah(keys,phase){
  const n=keys.length,v=mod(phase,1)*n,k=floor(v),f=v-k;
  const P0=keys[(k+n-1)%n],P1=keys[k],P2=keys[(k+1)%n],P3=keys[(k+2)%n];
  return [0,1,2,3,4,5].map(i=>catmull(P0[i],P1[i],P2[i],P3[i],f));
 }
 // Shared crisp aliased pixel-art cheetah painter.
 // Uses pure integer scanline rectangles via sink.box(x,y,w,h,col) so there is zero
 // Canvas2D antialiasing, zero downsampling blur, and 100% mock-canvas compatibility.
 function paintCheetah(sink,originX,groundY,sc,p){
  const a=2*PI*p;
  const px=v=>originX+(v-108)*sc;
  const py=v=>groundY+(v-95)*sc;
  // Authentic pale sunlit sand-gold cheetah palette
  const dark='#1d130c',spot='#26180f',mane='#a77f42',maneLit='#c89f5c',
   farDeep='#493027',farMid='#86502e',farLit='#be7c3f',
   shade='#a45b2b',coat='#e59638',gold='#f6b74e',lit='#ffda83',cream='#f7eed3',white='#fffaf0',
   mouth='#b34a46',amber='#f2be35';
  function dot(cx,cy,col){
   sink.box(round(px(cx)),round(py(cy)),1,1,col);
  }
  // Crisp round/small cheetah dot — strictly separated, never bulky blobs or bars
  function speck(cx,cy,col=spot,big=false){
   const X=round(px(cx)),Y=round(py(cy));
   if(big&&sc>=.95){
    sink.box(X,Y,2,1,col);
    sink.box(X,Y+1,1,1,col);
   }else{
    sink.box(X,Y,1,1,col);
   }
  }
  function disk(cx,cy,rx,ry,col){
   const X=round(px(cx)),Y=round(py(cy));
   const RX=max(0,round(rx*sc)),RY=max(0,round(ry*sc));
   if(RX===0&&RY===0){sink.box(X,Y,1,1,col);return}
   for(let dy=-RY;dy<=RY;dy++){
    const span=RX===0?0:round(RX*sqrt(max(0,1-(dy*dy)/max(1,(RY+.35)*(RY+.35)))));
    if(span>=0)sink.box(X-span,Y+dy,span*2+1,1,col);
   }
  }
  function fillPoly(col,pts){
   const sp=new Array(pts.length);
   let lo=1e9,hi=-1e9;
   for(let i=0;i<pts.length;i+=2){
    const x=round(px(pts[i])),y=round(py(pts[i+1]));
    sp[i]=x;sp[i+1]=y;if(y<lo)lo=y;if(y>hi)hi=y;
   }
   const hits=[];
   for(let y=ceil(lo-.5);y<hi;y++){
    hits.length=0;let j=sp.length-2;const v=y+.5;
    for(let i=0;i<sp.length;i+=2){
     if((sp[j+1]>v)!==(sp[i+1]>v))hits.push(sp[i]+(v-sp[i+1])*(sp[j]-sp[i])/(sp[j+1]-sp[i+1]));
     j=i;
    }
    if(hits.length<2)continue;
    hits.sort((u,w)=>u-w);
    for(let i=1;i<hits.length;i+=2){
     const x0=ceil(hits[i-1]-.5),x1=ceil(hits[i]-.5);
     if(x1>x0)sink.box(x0,y,x1-x0,1,col);
    }
   }
  }
  function seg(x0,y0,x1,y1,r0,r1,col){
   const len=Math.hypot(x1-x0,y1-y0)||1,nx=(y1-y0)/len,ny=(x0-x1)/len;
   fillPoly(col,[x0+nx*r0,y0+ny*r0,x1+nx*r1,y1+ny*r1,x1-nx*r1,y1-ny*r1,x0-nx*r0,y0-ny*r0]);
   disk(x0,y0,r0,r0,col);disk(x1,y1,r1,r1,col);
  }
  function stroke(col,pts,w=1.0){
   const r=max(0,(w*sc-1)*.5);
   for(let k=2;k<pts.length;k+=2){
    const x0=px(pts[k-2]),y0=py(pts[k-1]),x1=px(pts[k]),y1=py(pts[k+1]);
    const steps=max(1,ceil(Math.hypot(x1-x0,y1-y0)));
    for(let s=0;s<=steps;s++){
     const cx=round(x0+(x1-x0)*s/steps),cy=round(y0+(y1-y0)*s/steps);
     if(r<.35)sink.box(cx,cy,1,1,col);
     else{
      const R=max(1,round(r));
      for(let dy=-R;dy<=R;dy++){
       const span=floor(sqrt(max(0,R*R-dy*dy+.25)));
       sink.box(cx-span,cy+dy,span*2+1,1,col);
      }
     }
    }
   }
  }
  // Place deterministic well-spaced spots along a limb segment
  function spotSegment(x0,y0,x1,y1,count,spread,col,altStart=0){
   const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1,nx=dy/len,ny=-dx/len;
   for(let i=0;i<count;i++){
    const t=(i+.5)/count;
    const side=((i+altStart)%2?1:-1)*spread*(0.45+0.55*hash(i*53+altStart*17));
    speck(x0+dx*t+nx*side,y0+dy*t+ny*side,col,false);
   }
  }
  const sp=sampleCheetah(cheetahSpine,p);
  const lift=sp[5];
  const hipX=sp[0],hipY=sp[1]+lift,chestX=sp[2],chestY=sp[3]+lift;
  const arch=sp[4],coilNorm=sat((arch+1.8)/15.6);
  const pitch=hipY-chestY;
  const midX=(hipX+chestX)*.5;
  const midY=(hipY+chestY)*.5-arch*1.6;
  const spX=u=>(1-u)*(1-u)*(hipX-5)+2*(1-u)*u*midX+u*u*(chestX+5);
  const spY=u=>(1-u)*(1-u)*(hipY-4.8)+2*(1-u)*u*(midY-6.2)+u*u*(chestY-6.0);
  // Iconic greyhound depth profile: muscular rump -> sharply tucked lean waist -> deep narrow lung chest!
  const torsoDepth=u=>{
   return 12.8+5.7*Math.exp(-((u-.1)**2)/.028)+10.6*Math.exp(-((u-.82)**2)/.052);
  };
  function drawLeg(isHind,isNear){
   const keys=isHind?cheetahHind:cheetahFore;
   const [start,centre]=steps[isHind?(isNear?2:3):(isNear?1:0)];
   const age=mod(p-start+.5,1)-.5;
   const ox=isHind?hipX+(isNear?0:2):chestX+(isNear?0:-2);
   const oy=isHind?hipY+2:chestY+3;
   const k=sampleCheetah(keys,p+(isHind?.624:.206)-start-stance*.5);
   // Sweep the planted paw back at ground speed. Blend the carpus/hock
   // into that trajectory before touchdown and just after toe-off.
   const support=sm(-.065,0,age)*(1-sm(stance,stance+.065,age));
   const travel=cruise*units/cadence;
   const aim=108+centre-(min(stance+.016,max(-.016,age))-stance*.5)*travel;
   const fx=ox+k[4]+(aim-ox-k[4])*support;
   const fy=min(93,oy+k[5])*(1-support)+93*support;
   const dx=fx-ox-k[4],dy=fy-oy-k[5];
   const jx=ox+k[0]+.32*dx,jy=oy+k[1]+.34*dy;
   const kx=ox+k[2]+.76*dx,ky=oy+k[3]+.7*dy;
   const main=isNear?coat:farMid,deep=isNear?shade:farDeep,hi=isNear?gold:farLit,spCol=isNear?spot:dark;
   if(isHind){
    seg(ox,oy,jx,jy,isNear?7.6:5.8,isNear?4.4:3.6,deep);
    seg(ox+.9,oy-.5,jx+.8,jy-.3,isNear?6.1:4.6,isNear?3.4:2.8,main);
    if(isNear)seg(ox+1.6,oy-.9,jx+1.2,jy-.6,3.4,2.0,hi);
   }else{
    seg(ox,oy,jx,jy,isNear?6.0:4.8,isNear?3.6:3.0,deep);
    seg(ox+.8,oy-.4,jx+.6,jy-.2,isNear?4.6:3.6,isNear?2.8:2.3,main);
    if(isNear)seg(ox+1.3,oy-.8,jx+1.0,jy-.5,2.6,1.6,hi);
   }
   seg(jx,jy,kx,ky,isNear?(isHind?3.6:3.1):(isHind?3.0:2.5),2.3,deep);
   seg(jx+.5,jy-.3,kx+.4,ky-.2,isNear?(isHind?2.9:2.5):(isHind?2.4:2.0),1.8,main);
   seg(kx,ky,fx,fy,2.1,1.7,main);
   if(isNear){
    stroke(lit,[jx+1.2,jy-.5,kx+.9,ky-.2,fx+.6,fy-.6],.9);
    stroke(cream,[jx-1.0,jy+1.0,kx-.7,ky+.7],.8);
   }
   // Clean well-spaced cheetah spots down thigh, hock, forearm & ankle
   if(isHind){
    spotSegment(ox-1.5,oy+2.0,jx,jy,isNear?3:2,isNear?2.2:1.4,spCol,isNear?1:3);
    spotSegment(jx,jy,kx,ky,isNear?3:2,1.2,spCol,isNear?2:4);
    spotSegment(kx,ky,fx,fy,isNear?2:1,.8,spCol,isNear?6:8);
   }else{
    spotSegment(ox,oy+2.0,jx,jy,isNear?2:1,1.6,spCol,isNear?1:5);
    spotSegment(jx,jy,kx,ky,isNear?3:2,1.1,spCol,isNear?3:7);
    spotSegment(kx,ky,fx,fy,isNear?2:1,.7,spCol,isNear?4:6);
   }
   disk(fx+1.3,fy-.6,2.7,1.6,main);
   if(isNear)dot(fx+1.8,fy-1.4,lit);
   fillPoly(dark,[fx-1.1,fy+.2,fx+3.7,fy+.2,fx+4.1,fy+1.5,fx-1.2,fy+1.5]);
  }
  // 1. Far-side limbs cleanly behind torso
  drawLeg(true,false);drawLeg(false,false);
  // 2. Long thick flat-rudder tail with crisp dark rings + bright white tip
  const tailLift=5+sin(a-1.9)*7;
  let tx=hipX-4.5,ty=hipY-3.4;
  for(let i=1;i<=18;i++){
   const u=i/18,nx=hipX-4.5-u*60;
   const rudder=pow(u,1.45)*(-tailLift)+sin(a-u*3.1+.3)*(4+4.6*u)+sin(u*PI)*5;
   const ny=hipY-3.4+rudder-u*2.0;
   const r0=2.8-.65*(i-1)/18,r1=i>=17?2.2:2.8-.65*u;
   const isBand=i===10||i===12||i===14||i===16;
   const col=i>=17?cream:isBand?dark:i>=14?cream:coat;
   seg(tx,ty,nx,ny,r0,r1,col);
   if(i<=6){
    stroke(lit,[tx,ty-r0*.68,nx,ny-r1*.68],.85);
    if(i%3===0)speck((tx+nx)*.5,(ty+ny)*.5,spot,false);
   }
   tx=nx;ty=ny;
  }
  // 3. Athletic greyhound cheetah torso
  const topPts=[],botPts=[];
  for(let i=0;i<=16;i++){
   const u=i/16,sx=spX(u),sy=spY(u);
   topPts.push(sx,sy);botPts.unshift(sx,sy+torsoDepth(u));
  }
  fillPoly(coat,[...topPts,...botPts]);
  disk(hipX-1,hipY+2,10,9,coat);
  disk(chestX+2,chestY+2.4,9.8,9.4,coat);
  // Sunlit golden back, warm flank shading, fluffy cream belly fringe
  for(let i=1;i<=16;i++){
   const u=i/16,pu=(i-1)/16,sx=spX(u),sy=spY(u),psx=spX(pu),psy=spY(pu);
   const d=torsoDepth(u),pd=torsoDepth(pu);
   stroke(gold,[psx,psy+2.0,sx,sy+2.0],1.8);
   stroke(lit,[psx,psy+.6,sx,sy+.6],1.2);
   stroke(shade,[psx,psy+pd-2.2,sx,sy+d-2.2],1.6);
   if(u>=.12&&u<=.96)stroke(cream,[psx,psy+pd-.5,sx,sy+d-.5],2.2);
  }
  disk(chestX+5.5,chestY+8.8,5.6,3.0,cream);
  // 4. Near-side limbs blended smoothly under shoulder/haunch caps
  drawLeg(true,true);drawLeg(false,true);
  disk(hipX+.2,hipY+1.4,8.0,6.2,coat);
  disk(hipX+1.0,hipY-.8,5.4,3.8,gold);
  const scapY=chestY-4.2-1.2*max(0,pitch/8);
  disk(chestX+.4,chestY+2.0,7.8,7.6,coat);
  disk(chestX-1.0,scapY+2.2,5.6,3.8,gold);
  for(const [u,v,size] of cheetahSpots){
   const sx=spX(u),sy=spY(u)+torsoDepth(u)*v;
   if(size>.75)disk(sx,sy,1,1,spot);
   else speck(sx,sy,spot,size>.19);
  }
  spotSegment(hipX-8,hipY-1,hipX-6,hipY+9,3,1.2,spot,2);
  // 6. Sleek neck + SUBTLE golden-amber nape ruff (natural cheetah ridge, NO dark-brown mohawk!)
  const headX=chestX+20.5-1.2*coilNorm;
  const headY=38.5+.43*(chestY-43)+.7*sin(a+.5);
  fillPoly(coat,[chestX-2,chestY-7.2,headX-4.6,headY-4.2,headX+.5,headY+4.4,chestX+7.5,chestY+9.4]);
  stroke(lit,[chestX-1,chestY-7.2,headX-4.2,headY-4.3],1.1);
  stroke(cream,[chestX+6.8,chestY+8.6,headX-.5,headY+4.6],1.8);
  stroke(white,[chestX+7.6,chestY+9.0,headX-.8,headY+5.0],.9);
  // Subtle warm-ochre scruffy nape ridge seated directly on neck edge (zero floating dots)
  for(let i=0;i<=6;i++){
   const t=i/6;
   const mx=(chestX-3)+((headX-4.6)-(chestX-3))*t;
   const my=(chestY-6.8)+((headY-4.2)-(chestY-6.8))*t;
   dot(mx,my-.2,i%2?maneLit:mane);
  }
  // Clean well-spaced neck dots
  spotSegment(chestX+4,chestY-2.6,headX-3,headY-.8,3,1.4,spot,1);
  spotSegment(chestX+6,chestY+2.4,headX-2,headY+2.8,2,1.2,spot,3);
  // 7. Compact rounded cheetah head with natural proportions & clean facial markings
  disk(headX-5.5,headY-5.8,3.3,2.8,dark);
  disk(headX-3.6,headY-4.2,1.3,1.4,coat);
  dot(headX-3.3,headY-4.1,cream);
  disk(headX,headY,8.3,6.2,coat);
  disk(headX-1.0,headY-2.3,4.6,2.1,gold);
  stroke(lit,[headX-4.4,headY-3.9,headX+1.2,headY-4.8,headX+4.5,headY-3.2],1.0);
  // Short blunt muzzle + subtle open panting mouth with white chin
  fillPoly(coat,[headX+2.4,headY-2.8,headX+11.2,headY-.6,headX+10.5,headY+2.4,headX+2.0,headY+3.6]);
  fillPoly(dark,[headX+4.8,headY+2.3,headX+10.2,headY+1.8,headX+9.4,headY+4.0,headX+4.0,headY+4.0]);
  dot(headX+7.2,headY+3.0,mouth);
  fillPoly(cream,[headX+2.4,headY+3.8,headX+9.6,headY+3.8,headX+8.6,headY+5.5,headX+1.8,headY+5.2]);
  stroke(white,[headX+3.4,headY+4.9,headX+8.4,headY+4.8],1.0);
  // Compact dark nose pad
  disk(headX+10.0,headY+.3,1.4,1.1,dark);
  // Thin iconic black malar tear-stripe cleanly sweeping from inner eye to mouth corner
  stroke(dark,[headX+3.4,headY-1,headX+3.9,headY+1.4,headX+6.2,headY+3],2.1);
  // Natural sleek feline eye surrounded by golden fur (NO giant cartoon black square!)
  const ex=round(px(headX+2.6)),ey=round(py(headY-1.9));
  sink.box(ex,ey,2,1,dark); // sleek dark brow / upper lash
  sink.box(ex+1,ey+1,1,1,amber); // bright golden-amber eye glint
  sink.box(ex+2,ey+1,1,1,dark); // crisp dark pupil corner
  if(sc>=.95)sink.box(ex,ey+1,1,1,white); // subtle highlight at 1x+ scale
  // Delicate forehead & cheek dots
  speck(headX-1.6,headY+1.0,spot,false);
  speck(headX-3.0,headY-.9,spot,false);
 }
 function cheetah(frame){
  // Half-frames keep the gallery's 32-frame convention.
  const fi=mod(round(frame*2),CHEETAH_FRAMES*2),key='cheetah'+fi;
  if(atlas.has(key))return atlas.get(key);
  const canvas=art(216,104,({box})=>{
   paintCheetah({box:(x,y,a,b,col)=>box(x,y,a,b,col.slice(1))},108,95,1,fi/(CHEETAH_FRAMES*2));
  });
  atlas.set(key,canvas);return canvas;
 }

 // A row's projection uses world positions, never screen-space respawning.
 let tick=0,wasActive=false,wasPlaying=false;
 const close=alt=>WindWorld.camera.close(alt);
 const surface=cv(1,1),layer=surface.getContext('2d');
 let c,ww,hh,alt,clock,state,unit,horizon,near,wind;
 // All distances use the same camera displacement. Density is per unit of ground.
 // Assets use 9.81 design pixels per metre. Depth, feet, soil texture
 // and flight distance use one pinhole projection at every altitude.
 const pxPerM=9.81,cruise=100/3.6,groundSpeed=cruise*pxPerM,cameraEye=z=>1.95+z;
 const density={herds:.75,water:.75,jeeps:.25};
 const distance=t=>groundSpeed*t;
 function project(k){
  const d=615.6/(k*pxPerM),f=WindWorld.lens(ww,hh),scale=f/(d*pxPerM);
  const camera=distance(clock);
  return {s:scale,camera,base:round(horizon+f*(cameraEye(alt)/d+d/earth)),
          x:world=>ww*.5+(world-camera)*scale}
 }
 function draw(img,x,y,width,height,flip=false){
  const x0=round(x),x1=round(x+width),y0=round(y),y1=round(y+height);
  if(x1<=0||x0>=ww||y1<=0||y0>=hh||x1<=x0||y1<=y0)return;
  if(flip){c.save();c.translate(x1,0);c.scale(-1,1);c.drawImage(img,0,y0,x1-x0,y1-y0);c.restore()}
  else c.drawImage(img,x0,y0,x1-x0,y1-y0)
 }
 function strip(img,x0,y,sc,sy=sc){
  const size=sc*img.width;
  for(let i=floor(-x0/size);i<ceil((ww-x0)/size);i++)draw(img,x0+i*size,y,size,img.height*sy)
 }
 function shadow(x,y,rx,ry,opacity=.25){
  if(rx<1)return;
  c.globalAlpha=opacity;c.fillStyle='#4b352a';
  for(let j=-floor(ry);j<=floor(ry);j++){const half=round(rx*sqrt(1-(j/(ry+.4))**2));c.fillRect(round(x)-half,round(y)+j,half*2+1,1)}
  c.globalAlpha=1
 }
 function begin(w,h,z,t,s,speed){
  if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
  ww=w;hh=h;alt=max(0,z);clock=t;state=s;near=close(alt);wind=min(50,speed||0);
  unit=min(h/360,w/405);horizon=h*midAt(alt);
  c=layer;c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h)
 }
 function finish(out,mountain){
  const n=sat(state.night||0),over=sat(state.cover||0),sun=max(state.dusk||0,state.dawn||0)*(1-over);
  c.save();c.globalCompositeOperation='source-atop';
  function tint(col,alpha){if(alpha<.01)return;c.globalAlpha=alpha;c.fillStyle=col;c.fillRect(0,0,ww,hh)}
  tint('#495878',over*.36);tint('#d85929',sun*.23);
  tint(mountain?'#142848':'#091730',n*(mountain?.8:.83));
  if(mountain)tint('#abb4bd',.35*over*(1-n));
  if(!mountain)tint('#bdd5de',.18*sm(180,1050,alt)*(1-n));
  c.restore();
  out.save();out.imageSmoothingEnabled=false;out.drawImage(surface,0,0);out.restore()
 }
 function sky(out,w,h,s,z){
  if(z>=2130)return;
  const g=out.createLinearGradient(0,0,0,h*min(1,.556+.00035*z)),twilight=max(s.dawn||0,s.dusk||0),n=s.night||0;
  const colour=(midday,evening,dark)=>{
   let a=mix(midday,evening,twilight);
   a=mix(a,dark,n*(1-twilight*.6));
   return 'rgb('+(a&255)+','+(a>>8&255)+','+(a>>16&255)+')'
  };
  g.addColorStop(0,colour('448ac0','656698','091530'));g.addColorStop(.46,colour('87c4de','eaa281','183251'));
  g.addColorStop(.83,colour('f1dab0','f99955','314563'));g.addColorStop(1,colour('fbe2ae','ffc36c','4c5065'));
  out.save();out.globalAlpha=(1-sm(1180,2070,z))*(1-.9*(s.cover||0));out.fillStyle=g;out.fillRect(0,0,w,h);out.restore()
 }
 // Amboseli looking south. Heights are relative to the plain, not to sea level.
 // The crater, forest belt, rivers and remote plains use the same ground samples.
 const bands=[720,1800,4300,8900,14500,18700,23000,29000,42000,68000,125000];
 const tiles=[],mask=1023,earth=WindWorld.diameter;
 const view=cv(1,1),pen=view.getContext('2d');
 let frame,pixels,occ,edges=[];
 const midAt=z=>.455-.205*sm(0,2520,z);
 const cloudBand=d=>{let i=bands.length-1;while(i>=0&&bands[i]>d)i--;return i};
 function clipClouds(out,w,h,i){
  const line=edges[i];if(!line)return;
  const dx=w/line.length,dy=h/view.height;
  out.beginPath();out.moveTo(0,0);
  for(let x=0,j;x<line.length;x=j){
   const y=round(line[x]*dy);for(j=x+1;j<line.length&&line[j]===line[x];j++){}
   out.lineTo(round(x*dx),y);out.lineTo(round(j*dx),y)
  }
  out.lineTo(w,0);out.closePath();out.clip()
 }
 // Colour ramps: ochre plain, acacia, montane forest, heath, ash, glacier,
 // cultivated foothills, water and the cooler ranges beyond Moshi.
 const colors=palette('a27b47 bb8d4d ccac5d e3c776 f1d58b 676c39 828445 98984a 444f34 395342 324f49 466b55 68815e 837859 8b7164 69586a 55536a 655f74 837987 a1969b 8fa7bc afc3cf dee5e7 fff9df c4b270 90a35f b28959 9f6d4b 286c74 369697 6bada7 8b9284 4c686b 577877 698581 879384 b4a38a cca483 f3c58d');
 const ramp=new Uint32Array(32*64*16);
 for(let f=0;f<32;f++)for(let i=0;i<colors.length;i++)for(let k=0;k<16;k++){
  const fog=f/32,col=colors[i],l=k-7;
  const shade=(v,light,sky)=>round(min(255,max(0,v+l*light))*(1-fog)+sky*fog);
  ramp[(f<<10)+(i<<4)+k]=0xff000000|shade(col&255,9,166)|shade(col>>8&255,8,192)<<8|shade(col>>16&255,6,208)<<16
 }
 const joinD=820;
 const straw=palette('876a2f a6883e bc9b49 ceae56 dec066 ebcf75 f4dc8c fae7a4');
 const sand=palette('9d5b34 b86e3e cf844b e09c5a eeb66e f6cb84');
 const earthSoil=palette('6f4126 8a522e a46738 bd7c44 d39354 e4ab69');
 const oliveVeldt=palette('5b5e2e 717337 88863f a29b4a bcad56');
 const pebbleInk=ink('544538');
 const spring=palette('516950 829153 a4a35c 537c71 4e9084 62a493 8bb9a0 c8d7b2');
 function plainTone(x,d){
  const dry=noise((x+38*noise(x/70,d/89))/145,d/95),tuft=noise(x/42,d/34),broad=noise(x/530,d/462);
  const p=.52*dry+.32*tuft+.37*broad;
  const col=p<-.56?6:p<-.31?7:p<-.16?24:p>.42?4:p>.02?3:2;
  return 16*col+7+round(1.7*tuft+1.4*broad)
 }
 function plain(W,H,X,Y,F,mid,t,s){
  const first=max(0,round(mid+F*(Y/joinD+joinD/earth)));
  if(first>=H)return;
  const air=WindWorld.atmosphere(Y,s),span=1730/density.water/pxPerM;
  for(let y=first;y<H;y++){
   const slope=(y+.5-mid)/F;
   const d=2*Y/(slope+sqrt(max(0,slope*slope-4*Y/earth)));
   const step=d/F,far=sm(120,625,d),mist=round(31*air(d))<<10;
   const trackOffset=(615.6/(pxPerM*.93*d)-1)*102;
   const fine=1-sm(48,320,d),ultra=1-sm(10,46,d);
   for(let j=0;j<W;j++){
    const x=X+(j+.5-W*.5)*step,off=y*W+j;
    const flock=noise(x*.078,d*.167),macro=noise(x*.026,d*.048);
    const grain=noise(x*.54,d*1.09);
    // Anisotropic dry-grass stubble streaks + fine soil texture in close savanna
    const stubble=fine*noise(x*1.55,d*4.9),micro=ultra*noise(x*4.2,d*7.5);
    const patch=macro*.65+flock*.45+.24*grain;
    let color;
    // Natural meandering dusty red-ochre game trail along the cheetah's sprint corridor
    const trailD=8.8+1.1*sin(x*.032)+.55*cos(x*.079);
    const trailDist=abs(d-trailD+.65*grain);
    const baseGrass=patch<-.36
     ? earthSoil[max(0,min(5,round(2.7+1.2*flock+1.0*grain+.8*stubble+.6*micro)))]
     : patch>.34
     ? oliveVeldt[max(0,min(4,round(2.1+1.0*grain+.8*stubble+.5*micro)))]
     : straw[max(0,min(7,round(3.9+1.2*flock+1.0*grain+.9*stubble+.6*micro)))];
    if(d<22&&trailDist<2.6){
     // Smoothly feathered dusty sprint corridor (no harsh stairstepped brown/yellow horizontal glitch bars!)
     const trailBlend=sm(2.6,0.75,trailDist);
     const soilCol=earthSoil[max(0,min(5,round(3.1+1.0*grain+.7*micro)))];
     color=mix(baseGrass,soilCol,trailBlend*.48);
    }else{
     color=baseGrass;
    }
    // Crisp scattered basalt pebbles & dry shadow flecks on the ultra-near savanna floor
    if(ultra>.22){
     const cell=hash(floor(x*3.4)*379+floor(d*5.2)*911);
     if(cell>.986)color=mix(color,pebbleInk,.28);
     else if(cell<.022)color=mix(color,straw[7],.42);
    }
    if(far)color=mix(color,ramp[mist+plainTone(x,d)],far);
    if(abs(trackOffset)<18){
     const v=abs(trackOffset-track(mod(x*pxPerM+800,1600))+grain+.5*stubble);
     if(v<10+stubble)color=sand[max(0,min(5,round((v>8?1:v>6?4:v>3?2:4)+grain+stubble)))];
    }
    if(d>87&&d<208){
     const id=round((x-114)/span),cx=id*span+114+21*(hash(id+401)-.5);
     const u=x-cx,v=d-146-8*hash(id+13);
     const radius=(u/(26+8*hash(id+35)))**2+(v/37)**2+.12*flock+.044*grain;
     if(mod(id,4)!==2&&radius<1.27){
      const wave=noise(x*.23+t*.54,d*1.4+.37*t);
      color=spring[radius>1.13?2:radius>1?1:radius>.91?0:wave>.64?7:wave>.36?6:wave>0?5:wave>-.46?4:3];
     }
    }
    pixels[off]=color;
   }
  }
 }
 // Sparse groups above the relief. Tiny unresolved foliage becomes the
 // grove colour in the ground raster, never a stretched vertical sample.
 const probe={e:[0],paint:[0],top:0};
 function groves(){
  const f=WindWorld.lens(ww,hh),eye=cameraEye(alt),along=clock*100/3.6;
  for(let row=32;row>=0;row--){
   const base=276*1.064**row;
   if(f*10/base<1.8||horizon+f*(eye-160)/base>hh+20)continue;
   const span=ww*.56*base/f+42;
   for(let i=floor((along-span)/59);i<=ceil((along+span)/59);i++){
    const id=row*9329+i*17,dx=(i+.7*hash(id))*59;
    if(hash(id+73)<.57+.27*noise(dx/163,base/170))continue;
    const d=base*(1+.052*hash(id+64)),k=f/d;
    let h=0;
    if(d>=joinD){
     probe.pitch=dx;probe.d=d;probe.id=round(d);sample(probe,1);h=probe.e[1]
    }
    const x=round(ww*.5+(dx-along)*k),y=round(horizon+(eye-h+(d*d+(dx-along)**2)/earth)*k);
    const hp=round(k*(6+6*hash(id+9)));
    if(y-hp>=hh||x< -hp||x>ww+hp||hp<2)continue;
    const old=c.globalAlpha;c.globalAlpha=.84*(1-sm(1100,2180,d))*.94;
    if(hp>=7){
     shadow(x+hp*.32,y,hp*.57,max(1,hp*.07),.22);
     c.globalAlpha=.85;draw(acacia(floor(6*hash(id+47))),x-hp*.79,y-hp,hp*1.6,hp,hash(id+12)>.5)
    }else{
     const r=max(1,round(.64*hp));
     c.fillStyle='#5d633c';c.fillRect(x-r,y-hp+1,2*r+1,1);c.fillRect(x,y-hp+1,1,hp-1);
     c.fillStyle='#808539';c.fillRect(x-r+1,y-hp,2*r-1,1)
    }
    c.globalAlpha=old
   }
  }
 }
 function init(){
  if(tiles.length)return;
  for(let d=joinD;d<720000;d+=max(6,d*(d<2200?.008:d<5400?.012:d<12000?.015:d<31000?.0037:d<120000?.009:.014))){
   tiles.push({d,pitch:max(2,d*.00235),start:Infinity,end:-Infinity,id:round(d),top:0})
  }
 }
 function sample(row,i){
  const at=i&mask,x=i*row.pitch,d=row.d,g=hash(i+row.id*117);
  const patch=noise(x*.0019,d*.0021),grain=noise(x*.0074,d*.0082);
  const relief=noise(x/12300,d/12700),fold=noise(x/2850,d/3960);
  let h=sm(870,10500,d)*(115+74*fold+62*relief+19*patch+6*grain),c=0,t=7;
  const dx=x-2760,dz=d-21200;
  const range=sqrt(dx*dx+dz*dz),side=sqrt((dx-8540)**2+(dz-700)**2);
  const range2=sqrt((dx+10100)**2+(dz-1150)**2);
  if(range<20800||side<8600||range2<9800){
   // Broken, flattened summit and radial erosion. Angular coordinates are
   // continuous around the crater, avoiding a seam in the rear slope.
   const x1=dx/(range+80),z1=dz/(range+80);
   const u=x1*10+dx*.00022,v=z1*10+dz*.00027;
   const ribs=noise(u,v),cut=noise(3*u+.4*ribs,3*v+.52*ribs),rill=noise(8*u,8*v);
   const radius=range*(1+.066*ribs+.035*cut+.014*rill);
   const apron=sm(0,1,(19000-radius)/17500);
   const ridge=pow(sat((9850-radius)/8550),1.45);
   const kibo=1630*apron+3110*ridge-420*(1-sm(460,1290,radius))
       +sm(0,950,radius)*(1-sm(4800,16000,radius))*(149*ribs+81*cut+54*rill+43*grain);
   const mawenzi=pow(sat(1-side/8490),1.65)*(4080+450*patch+200*grain);
   const shira=pow(sat(1-range2/9550),1.53)*(2690+170*patch+108*grain);
   const saddle=1900*sm(11500,4000,abs(dx))*sm(7800,1800,abs(dz));
   h+=max(kibo,mawenzi,shira,saddle)+min(kibo,mawenzi)*.28;
   const zone=h+95*patch+65*grain+45*cut;
   if(zone>3570+470*ribs+335*cut+250*rill&&range<5600){
    const lit=-x1*1.84+1.5*cut+grain*.73-.7*ribs;
    c=zone>4140?lit>.2?23:lit>-.87?22:21:lit>0?22:20;
    if(zone<4390&&cut+rill<-.66)c=18;
    if(radius<1030+160*cut){c=radius<710?16:18;t=3}
    t=8+round(1.8*lit);
   }else if(zone>2280){
    c=zone>3090?16:zone>2740?15:14;
    if(ribs+cut+grain*.6>.49)c+=2;
    t=7+round(2.2*cut+2*rill+grain-3.4*x1);
   }else if(zone>1680){c=zone>1970?13:12;t=7+round(2*cut+2*patch)}
   else if(zone>760){
    c=9+floor(sat(.47+.28*grain+.21*cut+.22*patch)*2.97);
    h+=8+9*g;t=6+round(2*ribs+2*grain+2*g)
   }else if(zone>310&&dz>0){
    const lot=hash(floor((x+d*.24)/375)+581*floor(d/488));
    c=lot>.84?11:lot>.57?25:lot>.26?24:26;t=round(6+g*3);
    if(lot>.94&&g>.63)c=37;
   }
  }
  if(!c){
   const groups=noise(x/74,d/65),swale=noise(x/1250,d/1640);
   const rise=sm(38400,105000,d);
   const valley=abs(x-9200- (.24*d+6300*sin(d/9600)+1500*fold+186*patch));
   const tributary=abs(x+16400-7600*cos(d/12500)-4100*fold);
   const lake=((x+14800)/9100)**2+((d-71100)/12900)**2+.42*fold+.16*patch+.14*relief;
   const lake2=((x-23700)/15700)**2+((d-166000)/20500)**2+.58*fold+.18*patch+.23*relief;
   const basin=min(lake,lake2);
   const river=min(valley,tributary+61);
   const escarpment=abs(x-26200+22600*sin(d*.000029)+14000*relief+3600*fold);
   const ridge=sm(23000,0,escarpment);
   const wild=(1-abs(noise(x/38000,d/49000)))*(.57+.43*noise(x/19700+4,d/25600));
   const high=sm(.32,.91,wild+.11*fold);
   h+=rise*(ridge*(1220+490*fold+250*swale)+170+110*relief+170*fold+high*(980+390*swale)+95*swale+46*patch);
   h=max(0,h);
   if(d>39000)h*=sm(.93,1.45,basin)*(.08+.92*sm(80,2800,river));
   if(d>39000&&(basin<1||river<210)){h=0;c=basin<.8?28:river<120?29:30}
   else if(d>39000&&basin<1.11){c=24}
   else if(h>760){c=32+floor(sat(.41+.31*fold+.24*grain)*3.99)}
   else{
    const grove=patch*.38+swale*.67+fold*.32+groups*.38+.26*grain+.3*relief+(river<1280?.61:0)+rise*.24;
    c=grove>.69?8:grove>.49?5:grove>.36?6:grove>.21?7:swale+.28*patch+.19*groups<-.53?1:patch+.26*grain+.24*groups<-.05?2:3;
    if(c<=4){
     const sand=.42*swale+.28*patch+.18*groups+.14*grain+.12*fold;
     c=sand<-.54?1:sand<-.22?2:sand<.07?3:24;
     t=round(7+2.1*grain+1.7*groups+1.1*patch);
    }
    if(grove>.34){h+=sm(1400,4800,d)*(2+g*2);t=round(5+4*g)}
    if(d<2550){
     const cover=plainTone(x,d),f=sm(joinD,2550,d);
     if(f<.5+.42*groups){c=cover>>4;t=cover&15}
    }
    // Seasonal pans along a shallow drainage, with grass and a sheltered rim.
    if(d>2280&&d<12200&&h<230){
     const run=x-520*sin(d*.0013)+88*patch;
     const dist=min(((run+510)/176)**2+((d-3520)/256)**2,
       ((run-1540)/315)**2+((d-7430)/329)**2,((run+2220)/352)**2+((d-9220)/487)**2)+.24*grain;
     if(dist<1.62){
      const pool=dist<1?1:1-sm(1,1.62,dist);
      const bed=d<4500?29:d<8100?66:92;
      h+=(bed-h)*pool;c=dist<.69?28:dist<1?29:dist<1.27?24:5;
     }else if(abs(run-320-98*fold)<7+d*.0016)c=26;
    }
    if(d>10000&&abs(x-d*.31-1620*fold)<94&&h<250)c=27;
   }
   t+=round(sm(joinD,2400,d)*(1.3*grain+1.7*fold+patch+g-.5))
  }
  // Break up the dry plain and feather the lower forest edge with scrub.
  if(d>1000&&d<19000&&(c<=11||c===24)){
   const tufts=noise((x+48*grain)/87,(d+41*patch)/66);
   const run=noise((x+.37*d)/311,d/152);
   const belt=sm(1000,2100,d)*(1-sm(13200,19000,d));
   t+=round(belt*(1.5*tufts+1.3*run));
   if(c>=8&&c<=11&&h<1030+225*patch+160*run&&tufts+.7*run>.15)c=tufts>.53?6:8;
   if(c===1&&tufts+run>-.52)c=2;
  }
  row.e[at]=h;row.top=max(row.top,h);row.paint[at]=(c<<4)+max(0,min(15,t));
 }
 function cache(row,lo,hi){
  if(!row.e){row.e=new Float32Array(mask+1);row.paint=new Uint16Array(mask+1)}
  if(lo>row.end||hi<row.start){
   for(let i=lo;i<=hi;i++)sample(row,i);
   row.start=lo;row.end=hi;return
  }
  for(let i=lo;i<row.start;i++)sample(row,i);
  for(let i=row.end+1;i<=hi;i++)sample(row,i);
  if(lo<row.start){row.start=lo;row.end=min(row.end,lo+mask)}
  if(hi>row.end){row.end=hi;row.start=max(row.start,hi-mask)}
 }
 let warmIndex=0;
 function warm(deadline){
  const until=performance.now()+4;
  while(warmIndex<tiles.length&&performance.now()<until&&(deadline.didTimeout||deadline.timeRemaining()>1)){
   const row=tiles[warmIndex++],span=min(480,ceil(.65*row.d/row.pitch)+4);
   if(!row.e)cache(row,-span,span)
  }
  if(warmIndex<tiles.length)window.requestIdleCallback(warm,{timeout:140});
 }
 function backdrop(out,w,h,z,t,s){
  if(!tiles.length){init();if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:140})}
  const ratio=min(1,840/w,455/h),W=max(1,round(w*ratio)),H=max(1,round(h*ratio));
  if(!frame||frame.width!==W||frame.height!==H){
   view.width=W;view.height=H;frame=pen.createImageData(W,H);
   pixels=new Uint32Array(frame.data.buffer);occ=new Int32Array(W);
   edges=bands.map(()=>new Int32Array(W))
  }
  const X=t*100/3.6,Y=cameraEye(z),mid=H*midAt(z),F=WindWorld.lens(W,H);
  const air=WindWorld.atmosphere(Y,s),end=WindWorld.horizon(Y)+WindWorld.horizon(5100);
  pixels.fill(0);
  // End the near field on the same curved scanline as the first slope.
  for(let x=0;x<W;x++){
   const rim=mid+F*(Y/joinD+joinD/earth*(1+((x-W*.5)/F)**2));
   occ[x]=min(H,round(rim));
  }
  const stands=WindWorld.detail.begin(3,W,H,pixels,occ);
  let band=0;
  for(const row of tiles){
   const d=row.d;if(d>end)break;
   while(band<bands.length&&d>bands[band])edges[band++].set(occ);
   const k=F/d,base=mid+Y*k+F*d/earth;
   if(base-k*(d<3200?160:d>42500?4700:5300)>H+1)continue;
   const step=1/(k*row.pitch),start=X/row.pitch+(.5-W*.5)*step;
   const lo=floor(start)-2,hi=ceil(start+W*step)+2;
   if(hi-lo<=mask&&(lo<row.start||hi>row.end))cache(row,lo,hi);
   if(base-k*row.top>=H+.5&&hi-lo<=mask)continue;
   const dust=sm(800,10500,d)*(1-sm(11000,24500,d))*(1-sm(100,2900,z));
   const mist=round(31*min(.96,air(d)+.28*dust))<<10,lat=d/(earth*F);
   if(hi-lo<=mask)stands(d,k,base,lat,start,step,row.e,row.paint,mask,mist/31744);
   for(let x=0;x<W;x++){
    const q=start+x*step,i=floor(q),mix=q-i;
    if(hi-lo>mask&&(i-1<row.start||i+2>row.end))cache(row,i-1,i+mask-1);
    const a=i&mask,b=(i+1)&mask,idx=mix<.5?a:b;
    const elevation=row.e[a]+(row.e[b]-row.e[a])*mix;
    const y=max(0,round(base-elevation*k+lat*(x-W*.5)**2));
    if(y>=occ[x])continue;
    const value=row.paint[idx],slope=(row.e[(idx+1)&mask]-row.e[(idx-1)&mask])/(2*row.pitch);
    const tone=min(15,max(0,(value&15)+round(4.8*slope/(.25+abs(slope)))));
    const color=ramp[mist+(value&~15)+tone];
    for(let p=y,off=p*W+x;p<occ[x];p++,off+=W)if(!pixels[off])pixels[off]=color;
    occ[x]=y
   }
  }
  while(band<bands.length)edges[band++].set(occ);
  plain(W,H,X,Y,F,mid,t,s);
  pen.putImageData(frame,0,0);begin(w,h,z,t,s,0);
  c.drawImage(view,0,0,w,h);finish(out,true)
 }
 function stream(row,interval,offset,extra,fn,velocity=0){
  const center=row.camera-clock*velocity-offset,span=ww*.5/row.s+extra;
  for(let i=ceil((center-span)/interval);i<=floor((center+span)/interval);i++){
   const world=i*interval+offset+clock*velocity;fn(world,row.x(world),i)
  }
 }
 function treeLine(k,spacing,off,size,seed,n){
  const r=project(k);
  if(r.base-r.s*size*1.4>hh)return;
  stream(r,spacing,off,2*size+spacing*.29,(wx,x,i)=>{
   if(mod(i+seed,7)===2||mod(i+seed,7)===3)return;
   const j=seed+i*14,hp=size*(.7+.58*hash(j+2))*r.s,b=round(r.base+r.s*(hash(j-10)*9-4));
   x=round(x+r.s*(hash(j+9)-.5)*spacing*.53);
   if(x+hp<0||x-hp>ww)return;
   shadow(x+hp*.18,b,hp*.56,hp*.044,.24);
   const tex=acacia(floor(hash(j)*n));
   draw(tex,x-.8*hp,b-.976*hp,hp*tex.width/tex.height,hp,hash(j+4)>.5)
  })
 }
 function herd(k,spacing,off,seed,order){
  const row=project(k),dir=seed%3===0?-1:1;
  if(row.base-95*row.s>hh)return;
  stream(row,spacing/density.herds,off,335,(wx,x,i)=>{
   const kind=order[mod(i,order.length)];
   const num=(kind===0?2:kind===1?2:3)+floor(hash(i*13+seed)*3),group=kind===1?41:kind===0?58:47;
   for(let j=0;j<num;j++){
    const a=i*261+17*j+seed,sz=(j===1&&kind<2?.59:.88+hash(a)*.23)*(kind===0?1:kind===1?.91:.69),s=row.s*sz;
    const t=clock*(.64+hash(a+4)*.21)+hash(a)*10;
    const xx=x+((j-(num-1)*.5)*group+8*hash(a+13)+dir*2.4*sin(.53*t))*row.s;
    if(xx+48*s<0||xx-48*s>ww)continue;
    const b=row.base+round((hash(a+22)*9+j*1.8)*row.s);
    shadow(xx+s*3,b,26*s,2.6*s);
    draw(walker(kind,mod(floor(t*12),12)),xx-43*s,b-91*s,88*s,94*s,dir===-1)
   }
  },dir*8.6)
 }
 function jeepTraffic(row){
  const travel=distance(clock);
  for(let lane=0;lane<2;lane++){
   const dir=lane?1:-1,velocity=lane?27:-23,offset=lane?3570:1030;
   const span=.5*ww/row.s+175,step=1440/density.jeeps;
   const shift=offset+velocity*clock-travel;
   for(let i=ceil((-span-shift)/step);i<=floor((span-shift)/step);i++){
    const xx=i*step+shift,x=round(ww*.5+xx*row.s),s=row.s*(lane?1.05:.95);
    const offsetY=track(mod(xx+travel+800,1600))+(lane?4:-3);
    const baseline=round(horizon+(row.base-horizon)*(1+offsetY/102));
    if(baseline-50*s>hh)continue;
    shadow(x,baseline,46*s,4*s,.4);
    if(!(state.wet>.07)&&state.kind!=='fog'){
     c.fillStyle='#ffdfab';
     for(let j=0;j<32;j++){
      const q=mod(clock*(.53+.27*hash(j+55))+hash(97+j),1),drift=q*(56+40*hash(j));
      c.globalAlpha=(1-q)*.44;
      const side=-(34+drift)*dir,size=(1+q*(3+hash(j+60)*13))*s;
      const px=x+s*(side-wind*q*.13),py=baseline-s*(3+q*(1+18*hash(j+360)));
      c.fillRect(round(px),round(py),max(1,round(size*1.7)),max(1,round(size*.56)))
     }
     c.globalAlpha=1
    }
    const bounce=sin(clock*14)*.6+cos(clock*9)*.34;
    draw(jeep(floor(mod(clock*19,4)),mod(i+lane,2)),x-47*s,baseline-(46+bounce)*s,94*s,48*s,dir===-1);
    if(state.night>.48){c.fillStyle='#fff0c5';c.fillRect(round(x+dir*37*s),round(baseline-18*s),max(1,round(s*4)),max(1,round(s*2)))}
   }
  }
 }
 // Each flock starts at a fixed patch of grass. Its launch is latched only
 // while the player is close and low. No belated spawning during a climb.
 const flocks=new Map();
 let prevTime=-1;
 function birds(row,still){
  const continuous=prevTime>=0&&clock>=prevTime&&clock-prevTime<=1;
  if(!continuous)flocks.clear();
  const previous=continuous?prevTime:clock;
  prevTime=clock;
  for(const [i,b] of flocks)if(clock-b.at>5.9)flocks.delete(i);
  const canFly=!still&&state.kind!=='storm'&&state.kind!=='rain'&&state.night<.53;
  stream(row,5050,410,850,(wx,x,i)=>{
   const key=i*1241+87,delta=wx-distance(clock);
   if(x>ww+row.s*155||x<-row.s*830)return;
   const n=16+floor(9*hash(key));
   const reach=min(188,ww*.29/row.s)+hash(key+32)*23;
   const lift=min(2.38,hh/(360*unit));
   if(!flocks.has(i)&&canFly&&alt<=72&&delta<=reach&&wx-distance(previous)>reach){
    flocks.set(i,{at:clock-(reach-delta)/groundSpeed})
   }
   const event=flocks.get(i);
   if(!event&&(!canFly||row.base-20*row.s>hh))return;
   for(let j=0;j<n;j++){
    const id=key+j*29,f=hash(id+72),h0=clock-(event?event.at:clock)-.47*hash(id+2)-j*.01;
    const dt=max(0,h0),v=hash(id+5),bank=hash(id+8),speed=67+v*42;
    const phase=mod(floor((dt*(5.1+1.9*bank)+f)*8),8);
    const yaw=hash(key+444)>.14?1:-1;
    const arc=(1-Math.exp(-dt*1.52))*(113+93*bank)+dt*(17+f*15)+14*sin(dt*2.5+id)*min(1,dt);
    const offset=(hash(id+23)-.5)*122;
    const bx=x+(offset+yaw*speed*(dt-.25*(1-Math.exp(-4*dt)))+sin(dt*3+j)*dt*6)*row.s;
    const by=row.base+row.s*(3+15*f-lift*arc);
    const s=row.s*(.61+.29*f)*max(.43,1-.118*dt);
    if(bx>ww+18||bx<-18||by<-24||by>hh+20)continue;
    c.globalAlpha=1-sm(4.2,5.1,dt);
    draw(bird(dt>0?phase:8,hash(key+6)>.60?1:0),bx-15*s,by-20*s,30*s,27*s,yaw<0);
    c.globalAlpha=1
   }
  })
 }
 // Crisp, spaced near-savanna grass tufts at native pixel density (never stretched).
 function savannaTufts(k,spacing,off,seed,scaleMul=1,densityCut=.28){
  const r=project(k),f=WindWorld.lens(ww,hh),d=615.6/(k*pxPerM);
  const sc=(f/d)/38*scaleMul;
  if(r.base-44*sc>hh||r.base<horizon)return;
  stream(r,spacing,off,96,(wx,x,i)=>{
   const j=seed+i*31;
   if(hash(j+5)<densityCut)return;
   const jitter=(hash(j+9)-.5)*spacing*.52*r.s;
   const xx=x+jitter,sz=sc*(.76+.48*hash(j+17));
   if(xx+42*sz<0||xx-42*sz>ww)return;
   const yy=r.base+round((hash(j+23)-.5)*6*r.s);
   shadow(xx+3*sz,yy,14*sz,max(1,2*sz),.18);
   const img=tuft(mod(floor(hash(j)*8),8));
   draw(img,xx-32*sz,yy-37*sz,img.width*sz,img.height*sz,hash(j+11)>.5);
  })
 }
 // World-anchored savanna floor props (rocks, thorn-scrub, termite mounds, fallen acacia wood).
 function groundProps(k,spacing,off,seed,kinds,scaleMul=1){
  const r=project(k),f=WindWorld.lens(ww,hh),d=615.6/(k*pxPerM);
  const sc=(f/d)/30*scaleMul;
  if(r.base-52*sc>hh||r.base<horizon)return;
  stream(r,spacing,off,110,(wx,x,i)=>{
   const j=seed+i*47;
   if(hash(j+3)<.42)return;
   const kind=kinds[mod(floor(hash(j+7)*kinds.length),kinds.length)];
   const img=savannaProp(kind,mod(floor(hash(j+11)*4),4));
   const sz=sc*(.78+.42*hash(j+19));
   const xx=x+(hash(j+13)-.5)*spacing*.45*r.s;
   if(xx+img.width*sz<0||xx-img.width*sz>ww)return;
   const yy=r.base+round((hash(j+29)-.5)*6*r.s);
   shadow(xx+img.width*.08*sz,yy,img.width*.44*sz,max(1,2.6*sz),.24);
   draw(img,xx-img.width*.5*sz,yy-(img.height-3)*sz,img.width*sz,img.height*sz,hash(j+23)>.5);
  })
 }
 // Unified 3D perspective shadow & subtle rain-muted savanna dust wake under the low-flying glider.
 function gliderShadow(){
  if(alt>WindWorld.surface.CURVES.shadowMaxAlt)return;
  const f=WindWorld.lens(ww,hh),d=18.1;
  const y=round(horizon+f*(cameraEye(alt)/d+d/earth));
  if(y-8>=hh||y<horizon)return;
  const near=close(alt),k=min(ww*.0032,hh*.0057)*(1+.70*near);
  const surfEnv={night:state.night||0,cover:state.cover||0,dusk:max(state.dusk||0,state.dawn||0),wind:typeof wind==='number'?wind:10,rain:state.rain??(state.kind==='storm'?1:state.kind==='rain'?.7:0)};
  const surfCam={focal:f,horizon,clipTop:max(0,Math.ceil(horizon)+1),width:ww,height:hh};
  WindWorld.surface.shadow(c,{
   material:'dust',x:ww*.5,surfaceY:y,aircraftY:hh*(.25+.25*near),alt,scale:k,
   time:tick,f:near,pitch:0,roll:0,yaw:0,force:.13,profile:0,pulse:0,env:surfEnv,...surfCam
  });
  WindWorld.surface.particleWake(c,{
   material:'dust',palette:'dust',x:ww*.5,surfaceY:y,alt,scale:k,
   time:tick,env:surfEnv,...surfCam
  });
 }
 // All particles use the position of the paw at birth, even on a paused
 // frame or after a viewer seek. No persistent particle list.
 function cheetahPos(t){
  return {x:t*cruise+.56+1.05*sin(t*.55+.2)+.38*sin(t*1.22+1.7),
          d:8.55+.36*sin(.48*t+1)+.16*cos(.92*t)};
 }
 function soilCloud(id){
  const key='soil'+mod(id,7);
  if(atlas.has(key))return atlas.get(key);
  const random=rng(881+mod(id,7)*217);
  const lobes=[[27,16,24,10],[19,13,12,9],[37,14,13,10]];
  for(let j=0;j<12;j++)lobes.push([7+random()*42,8+random()*14,4+random()*7,3+random()*6]);
  const img=art(56,32,({pt})=>{
   for(let y=0;y<32;y++)for(let x=0;x<56;x++){
    let d=0;
    for(const [cx,cy,rx,ry] of lobes)d=max(d,1-((x-cx)/rx)**2-((y-cy)/ry)**2);
    if(d<=0)continue;
    const light=y+.15*x+random()*2;
    const colour=ink(light<14?'fff0c5':light<20?'ffda99':light<25?'df9a58':'ae673d');
    const a=round(5*sqrt(d)*(.76+random()*.24))*41;
    pt(x,y,(colour&0xffffff)|(a<<24));
   }
  });
  atlas.set(key,img);return img;
 }
 // Small, world-anchored clumps. All poses share the same roots and seed heads.
 function dryStraw(id,bend){
  return sprite('straw:'+id+':'+bend,64,32,({line,pt,oval})=>{
   const r=rng(14009+id*271),pal=palette(id%3===0?
    '846032 a47638 c29345 d9b05b e8c372 f5d98d ffe7a6':
    '876037 a67940 bb904c cda458 dfba6a efcf83 f9e3a0');
   for(let j=0;j<4;j++){
    const bx=17+r()*29,by=26+r()*4,h=9+r()*14,lean=r()*9-5;
    oval(bx+2,by,5+r()*3,1,pal[0]);
    for(let i=0;i<14;i++){
     const x=bx+r()*7-3,y=by-r()*2,len=h*(.32+r()*.74),s=r()*2-1;
     const dx=lean+s*len*.55,drift=bend*.068*len,tip=x+dx+drift;
     const top=y-len+abs(drift)*.28+abs(s)*2,k=floor(r()*3);
     const mx=x+dx*.48+drift*.22,my=y-(y-top)*.63;
     line(pal[k],x,y,mx,my);
     line(pal[k+2],mx,my,tip,top);
     if(i%4===1){
      line(pal[k+3],tip,top,tip+drift*.18+1,top-2);
      pt(tip+1,top-1,pal[k+4]);
     }
    }
   }
  })
 }
 function dryMeadow(k,id,size,density,still){
  const row=project(k),scale=row.s*size/4;
  if(row.base-36*scale>hh||scale<.13)return;
  const speed=sat(abs(wind)/42),time=still||typeof reduce!=='undefined'&&reduce?0:clock;
  const direction=typeof weather206==='undefined'?270:(weather206?.direction??270);
  const cross=-sin(direction*PI/180);
  stream(row,6+size*2,id*39,32,(wx,x,i)=>{
   const j=i*37+id*113,cover=sin(wx*.027+id)+.54*cos(wx*.072-id);
   if(hash(j+3)>density+.21*cover)return;
   const sz=scale*(.62+.49*hash(j+5)+.16*cover);
   const y=row.base+(hash(j+2)-.5)*row.s*2.1;
   const phase=wx*.105-cross*time*3.1+id*.53;
   const sway=sin(phase)+.39*sin(phase*1.63+hash(j)*.8);
   const bend=round(cross*(.8+speed*3)+sway*(.45+min(1,speed*5)+speed*1.6));
   draw(dryStraw(floor(hash(j+9)*10),bend),x-32*sz,y-28*sz,64*sz,32*sz)
  })
 }
 function racingCheetah(){
  const f=WindWorld.lens(ww,hh),eye=cameraEye(alt);
  const along=clock*cruise,pos=cheetahPos(clock),k=f/pos.d,sc=k/units;
  const py=round(horizon+f*(eye/pos.d+pos.d/earth));
  if(py-100*sc>hh||py<horizon)return;
  const px=ww*.5+(pos.x-along)*k;
  const stride=clock*cadence,p=mod(stride,1);
  const sun=1-.58*sat(state.cover||0);
  const wet=max(sat(state.wet||0),state.kind==='storm'?1:state.kind==='rain'?.8:0);
  const dry=(1-wet*.96)*(state.kind==='fog'?.55:1);
  const air=.5+.5*cos(4*PI*p+.42);
  shadow(px+7*sc,py,(48+8*cos(2*PI*p))*sc,4.2*sc,(.43-.14*air)*sun);
  c.save();
  for(let leg=0;leg<4;leg++){
   const [start,offset,hind]=steps[leg],index=floor(stride-start);
   for(let prev=1;prev>=0;prev--){
    const birth=(index-prev+start)/cadence,age=clock-birth;
    if(age>.63)continue;
    const hit=cheetahPos(birth);
    const x=hit.x+(offset+stance*.5*cruise*units/cadence)/units;
    const scale=f/hit.d,X=ww*.5+(x-along)*scale,Y=horizon+f*(eye/hit.d+hit.d/earth);
    if(X<-scale*2.5||X>ww+scale*2)continue;
    const seed=(index-prev)*271+leg*41;
    if(age<.052)shadow(X,Y,.12*scale,.025*scale,.6*(1-age/.052));
    // Amber wisps grow out of the denser ochre kick. Front paws
    // scuff a smaller volume than the two driving rear paws.
    for(let j=0;j<4&&dry>.06;j++){
     const id=seed+j*13,v=age-j*.009;
     if(v<=0)continue;
     const u=sat(v/.56),strength=hind?1:.66;
     const radius=(.071+sqrt(u)*(.55+.43*hash(id)))*scale*strength;
     const rise=(.015+(1-Math.exp(-v*6))*(.18+.52*hash(id+3)))*scale*strength;
     const drift=((1.7+hash(id+4)*3+wind*.045)*v-1.94*(1-Math.exp(-v*7)))*scale;
     c.globalAlpha=dry*(1-u)**1.6*sm(0,.026,v)*strength*.77;
     draw(soilCloud(id),X-drift-radius*1.4,Y-rise-radius*.72,radius*2.8,radius*1.48);
    }
    for(let j=0;j<(hind?11:6);j++){
     const id=seed+13*j,v=age-.014*hash(id);
     const height=v*((.5+1.7*hash(id+7))*(1-wet*.55)-5.8*v);
     if(v<0||height<=0)continue;
     const dx=X-v*(1.1+hash(id+8)*6)*scale,dy=Y-height*scale;
     c.globalAlpha=.86*(1-sm(.16,.37,v));
     c.fillStyle=j%3===0?'#744027':j%3===1?'#ffe6aa':'#bc733d';
     c.fillRect(round(dx),round(dy),max(1,round(scale*(.012+.028*hash(id+9)))),max(1,round(.018*scale)));
    }
   }
  }
  c.globalAlpha=1;
  const image=cheetah(p*CHEETAH_FRAMES);
  const width=round(image.width*sc),height=round(image.height*sc);
  draw(image,round(px-width/2),py-round(95*height/image.height),width,height);
  c.restore();
 }
 function scene(out,w,h,z,t,s,still=false,windSpeed=0){
  begin(w,h,z,t,s,windSpeed);
  const road=project(.93),sc=road.s;
  // Dispersed trees keep their size and position as the full plain opens up.
  groves();
  if(project(.12).base-155*project(.12).s>hh){finish(out,false);return}
  treeLine(.12,194,-350,96,127,6);
  treeLine(.22,346,97,104,38,6);
  herd(.31,1630,535,326,[3,2,0,3,1]);
  treeLine(.41,541,-355,114,429,8);
  herd(.58,841,368,778,[1,3,0,2]);
  herd(.73,950,-405,434,[0,2,3,1]);
  if(road.base-100*sc<hh)jeepTraffic(road);
  const verge=project(1.13);
  strip(grassBand(1),verge.x(-90),verge.base-15*verge.s,verge.s,verge.s*.30);
  treeLine(1.13,637,-173,134,2802,10);
  const birdsRow=project(1.12);
  birds(birdsRow,still);
  const front=project(1.53);
  strip(grassBand(2),front.x(-450),front.base-10*front.s,front.s,front.s*.21);
  // Rich savanna floor detail: termite mounds, thorn-scrub, volcanic rocks, deadwood & grass clusters
  groundProps(1.72,190,45,310,[1,2,0,1],.95);
  for(let j=0;j<5;j++)dryMeadow(1.8+j*.29,31+j,.93,.76,still);
  savannaTufts(2.28,62,19,410,.96,.24);
  groundProps(2.75,165,-30,520,[0,3,1,0],.92);
  gliderShadow();
  savannaTufts(3.75,88,52,610,.92,.30);
  groundProps(5.35,235,70,830,[0,3],.72);
  savannaTufts(5.85,145,63,720,.76,.46);
  for(let i=0;i<14;i++)dryMeadow(3.32+i*.27,i,.76+.16*sin(i*4),.82,still);
  racingCheetah();
  for(let i=0;i<9;i++)dryMeadow(8+i*.4,20+i,i<2?.36:.72,.68,still);
  // Sparse tiny low foreground grass wisps strictly along bottom edge — never slicing through cheetah's legs!
  savannaTufts(9.2,240,17,950,.48,.66);
  finish(out,false)
 }
 function reset(){flocks.clear();prevTime=-1;tick=0}
 function update(active,playing,dt,still){
  if(active&&(!wasActive||playing&&!wasPlaying))reset();
  else if(active&&!still)tick+=min(.05,max(0,dt));
  wasActive=active;wasPlaying=playing
 }
 function framing(f,playing,dt){
  return WindWorld.camera.framing(f,playing,dt,'sav');
 }
 function plane(out,x,y,t,f,pitch,roll,yaw,force,profile,pulse,zoom){
  const old=ctx;ctx=out;
  try{
   glider(round(x),round(y),t,pitch*(1-.71*f)+(.017+.093*pulse)*f,roll*(1-.83*f),yaw*(1-.91*f)*(1-profile*.85),force,1-(1-profile)*(1-.72*f),zoom,false)
  }finally{ctx=old}
 }
 function showFlight(out,t,w,h,s,z,auto,windSpeed=8){
  const q=auto?mod(t,42):t,up=auto?sm(6,34,q):0;
  if(auto)z=WindWorld.maximum*pow(up-sm(36,42,q),2.2);
  const f=close(z),rise=sin(PI*up);
  sky(out,w,h,s,z);backdrop(out,w,h,z,t,s);
  const mist=WindClouds.draw(out,w,h,z,s,'sav',t,windSpeed,true);
  scene(out,w,h,z,t,s,false,windSpeed);
  plane(out,w*.5,h*(.25*(1-f)+.50*f-.04*rise),t,f,.021*sin(1.36*t)+.11*rise,.029*sin(2.21*t),.02*cos(t),.13+.5*rise,rise*(1-.83*f),rise,1+.70*f);WindClouds.veil(out,w,h,mist)
 }
 return {cloudEdge:b=>({line:edges[b],range:bands[b],height:view.height}),clipClouds,cloudBand,midAt,cameraEye,revision:'0.4.57',sky,backdrop,scene,close,framing,plane,showFlight,update,reset,
  get time(){return tick},get airborne(){return flocks.size},
  jeep,acacia,bird,walker,cheetah,tuft,savannaProp}
})();

