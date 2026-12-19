/* Windillion · Kilimandscharo 0.4.14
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
 const baked={kibo:[0,0],mawenzi:[1190,0],field0:[0,224],field1:[0,352],
  ridge0:[0,480],ridge1:[0,600],ridge2:[0,720],grass1:[0,918],grass2:[0,996]};
 let sheet=null;
 if(typeof Image!=='undefined'){
  const img=new Image();
  img.onload=()=>{if(img.naturalWidth===1600&&img.naturalHeight===1074)sheet=img};
  img.src='kilimanjaro-pixel.png?v=0.4.13.1'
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
 function profile(xs,x){
  for(let i=2;i<xs.length;i+=2)if(x<=xs[i])return xs[i-1]+(x-xs[i-2])*(xs[i+1]-xs[i-1])/(xs[i]-xs[i-2]);
  return xs[xs.length-1]
 }
 const tab=Float32Array.from({length:8192},(_,i)=>hash(10116+i)*2-1);
 function noise(x,y){
  const i=floor(x),j=floor(y),id=i+j*173;let u=x-i,v=y-j;
  u=u*u*(3-2*u);v=v*v*(3-2*v);
  return (tab[id&8191]*(1-u)+tab[id+1&8191]*u)*(1-v)+(tab[id+173&8191]*(1-u)+tab[id+174&8191]*u)*v
 }
 // Kibo's broken crater lip, shoulders, rock ribs and hanging glaciers.
 function massif(){
  return sprite('kibo',1190,224,({pt,w,h})=>{
   const ridge=[0,209,107,194,175,184,253,158,320,131,392,100,451,70,480,53,499,40,514,36,523,27,538,24,552,16,565,15,576,10,590,12,606,11,614,13,626,12,638,17,651,18,663,25,684,42,697,48,720,67,753,84,774,101,821,121,884,143,916,151,970,169,1060,193,1190,212];
   const rock=palette('4f5878 5a6684 62718e 707e96 8192a6 909ead a9afb6 c5c0bc');
   const ice=palette('91aec6 abc9dc c0d8e4 dae8e8 f0f3eb fff9ea fffdf4');
   const iceEdge=[0,0,485,37,516,52,536,44,559,60,567,37,584,42,601,36,613,43,625,63,635,49,660,53,696,51,710,54,743,63,1190,0];
   for(let x=0;x<w;x++){
    const top=round(profile(ridge,x)+noise(x/8,2)*1.8+noise(x/2.1,33)*1.18+noise(x*.72,22)*.3);
    for(let y=top;y<h;y++){
     const nx=(x-590)/(1+max(0,y-17)*.014),q=y-top;
     const bend=noise(x*.026,y*.04)*2.9+noise(x*.15,y*.134)*1.2;
     const u=nx+bend+.024*y;
     const rav=noise(u*.144,y/47),scar=noise(u*.44,y/10),grain=noise(x*.48,y*.59),bank=noise((u+4)/17,y/32);
     const rim=noise(u*.08,3)+.4*noise(u*.28,49),rib=noise(u*.04,y*.016);
     const sun=(590-x)*.006+noise(u*.031+3.5,y*.008)*1.34;
     const relief=3.05+sun+rav*1.73+scar*.97+bank*1.32+grain*.64+.3*rib;
     const iceLevel=profile(iceEdge,x)+rim*10+rav*6+grain*1.3;
     const fracture=scar+bank*.7+noise(x/19,y/4)*.42;
     const shelf=y<iceLevel&&((q<3.8+noise(x/11,2)*2.6)||y<24+rim*4||fracture>-.62+(y-28)*.032);
     let c;
     if(shelf){
      const gleam=3.7+sun*.88+rav*1.9+scar*1.15+grain*.75+(q<2?2:0)-max(0,(y-16)*.032);
      c=ice[max(0,min(6,floor(gleam)))];
     }else{
      c=rock[max(0,min(7,floor(relief)))];
      if(y<82+rim*6&&q>3&&abs(fracture-.9)<.11&&scar>.22)c=ice[1];
     }
     // A belt of blue foothills and muted bracken at the base.
     const f=sm(83,188,y+12*bank+5*scar);
     if(f>.01)c=mix(c,relief>3.3?'89999c':'72879a',round(f*4)/4);
     pt(x,y,mix(c,'eedbcb',.04+.58*sm(47,201,y)));
    }
   }
  })
 }
 function cloud(seed){
  return sprite('cloud'+seed,278,65,({box,pt,oval})=>{
   const r=rng(132+seed*789),p=palette('c9d3db e2e4e1 f6eddc fff5e2 fffbea');
   for(let k=0;k<3;k++)for(let j=0;j<21;j++){
    const x=27+r()*220,dy=pow(max(0,sin(PI*x/278)),2),a=r()*15+10,b=dy*(5+r()*16)+3,y=48-b*.72;
    if(k===0){oval(x,y,a,b,p[2]);oval(x,y-b*.42,a*.7,b*.7,p[3])}
    if(k===1){oval(x,y+b*.28,a,b*.64,p[1]);oval(x-4,y+.5*b,a*.8,b*.45,p[0])}
    if(k===2)box(x-19,y+b*(.7+r()*.4),25+r()*23,1+floor(3*r()),p[floor(r()*3)])
   }
   for(let j=0;j<45;j++)box(7+r()*238,50+r()*10,2+r()*27,1,p[j%4])
  })
 }
 function ridgeTile(n){
  return sprite('ridge'+n,1184,120,({pt,box,oval,w,h})=>{
   const p=[palette('9f9aaa b0afb2 bdb4af c3beb5 c9b7a6'),palette('77878e 8c9792 a2a393 b2aa90 beac8b'),palette('657360 7e835d 95965e adb069 c6af6c')][n];
   const r=rng(4725+n*984);
   for(let x=0;x<w;x++){
    const a=x/w*PI*2,dy=sin(a*(n+2)+n)*10+sin(a*7+5)*3.5+sin(a*14)*2+noise(x/16,n)*3;
    const y0=round(47+dy*(1-n*.29)+r()*2);
    for(let y=y0;y<96;y++){
     const u=(y-y0)*.16+noise(x/38,y/3)*1.37+.5*r();
     pt(x,y,p[max(0,min(4,floor(u+.9)))])
    }
    box(x,95,1,h-95,p[4]);
    if(n===2&&r()<.35){oval(x,y0,2+r()*5,1+r()*2,p[0]);if(r()<.25){box(x,y0-6,1,7,p[0]);oval(x-1,y0-6,3+r()*3,1+r(),p[0])}}
   }
  })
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
 function field(near){
  const width=1600;
  return sprite('field'+near,width,128,({pt,box,oval,line,w,h})=>{
   const r=rng(473+near),p=near?palette('a95e37 b67439 c7893b d89944 e6ac52 f1be64 f9ce76 e8b458'):palette('998442 ae994b b49f4c c5ac55 d0b65b e1c36c efce77 f4d88a');
   for(let x=0;x<w;x++){
    const q=round(5+noise(x/52,1)*2+r()*3);
    for(let y=q;y<h;y++){
     let k=3.6+1.6*noise(x/124,y/12)+1.7*noise(x/29,y/4)+noise(x/5,y/2)+r()*.9;
     pt(x,y,p[min(7,max(0,floor(k)))])
    }
   }
   for(let i=0;i<5200;i++){const x=r()*w,y=7+r()*121;box(x,y,r()*12+1,1,p[floor(1+r()*7)])}
   if(!near){
    // Tufts share the ground texture and always sit behind the wildlife.
    for(let i=0;i<440;i++){
     const x=r()*w,y=13+r()*108;
     for(let j=-2;j<=2;j++){
      const length=1+r()*2.6;
      line(j<0?p[2]:p[5],x+j*.6,y,x+j*1.5,y-length);
     }
    }
   }
   if(near){
    const sand=palette('ad673d c88048 dd985c e9a967 f2b575 f6c689 f8d49f');
    for(let x=0;x<w;x++){
     const yy=48+track(x);
     for(let y=-11;y<=10;y++){
      const b=abs(y+noise(x/42,8)*.85+noise(x/8,2)*.6);
      let j=(b>8?2:b>6?5:b>4?3:b>2?5:4)+noise(x*.04,y*.83)+r()-.4;
      if(b<9+r()*2)pt(x,yy+y,sand[max(0,min(6,round(j)))])
     }
     if(r()>.35)box(x,yy+r()*17-8,r()*6+1,1,sand[floor(1+r()*6)]);
     if(r()<.13)box(x,yy+6+r()*5,1+r()*3,1,sand[0])
    }
   }
   return
  })
 }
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
 function pool(seed){
  return sprite('pool'+seed,430,49,({box,oval,pt})=>{
   const r=rng(981+seed);
   for(let k=0;k<6;k++)oval(225,23,195-7*k,20-1.1*k,['b38942','998049','869269','84b4b1','79b6bc','80bcc1'][k]);
   for(let i=0;i<570;i++){
    const y=r()*31+6,x=218+sqrt(max(0,1-((y-21)/17)**2))*(r()-.5)*368;
    box(x,y,1+18*r(),1,y<14?(r()>.5?'759b93':'669184'):r()>.67?'f3e5b7':r()>.36?'a3d3c6':'65a5b0')
   }
   for(let i=0;i<98;i++){const x=26+r()*371;box(x,36+r()*8,3+r()*25,2+r()*4,r()>.5?'c5a449':'e1b758')}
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

 // A row's projection uses world positions, never screen-space respawning.
 let tick=0,wasActive=false,wasPlaying=false;
 const close=alt=>1-sm(20,640,alt);
 const surface=cv(1,1),layer=surface.getContext('2d');
 let c,ww,hh,alt,clock,state,unit,horizon,focal,altFade,near,wind;
 // All distances use the same camera displacement. Density is per unit of ground.
 const groundSpeed=109*2.5;
 const density={herds:.75,water:.75,jeeps:.25};
 const distance=t=>groundSpeed*t;
 function project(base,k,offset=0){
  // The pasture is a single terrain plane. k controls sprite size and
  // spacing, not the movement of the earth beneath the herds.
  const scale=unit*k*focal;
  const meadow=base>=9&&base<=72;
  const shift=meadow?round(distance(clock)*unit*.58*focal):base<=120?round(distance(clock)*scale):distance(clock)*scale;
  const camera=shift/scale;
  return {s:scale,camera,base:round(horizon+(base+offset)*hh/360*(1+sm(100,680,alt)*.38)),x:world=>ww*.5+world*scale-shift}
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
  unit=min(h/360,w/405);horizon=h*(.548+.00035*alt+.019*sm(5,360,alt));
  focal=1/(1+alt*.0033);
  altFade=1-sm(1640,2130,alt);
  c=layer;c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h)
 }
 function finish(out,mountain){
  const n=sat(state.night||0),over=sat(state.cover||0),sun=max(state.dusk||0,state.dawn||0)*(1-over);
  c.save();c.globalCompositeOperation='source-atop';
  function tint(col,alpha){if(alpha<.01)return;c.globalAlpha=alpha;c.fillStyle=col;c.fillRect(0,0,ww,hh)}
  tint('#495878',over*.36);tint('#d85929',sun*.23);
  tint(mountain?'#142848':'#091730',n*(mountain?.8:.83));
  if(mountain)tint('#abb4bd',.6*over*(1-n));
  if(!mountain)tint('#bdd5de',.18*sm(180,1050,alt)*(1-n));
  c.restore();
  out.save();out.globalAlpha*=altFade;out.imageSmoothingEnabled=false;out.drawImage(surface,0,0);out.restore()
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
 function backdrop(out,w,h,z,t,s){
  if(z>=2130)return;
  begin(w,h,z,t,s,0);
  const m=massif(),height=h*(.46-.071*sm(0,1550,z)),k=height/202;
  const cx=w*(.64-.085*sm(0,750,z))-.00019*distance(t)*unit;
  // The smaller, jagged flank lies behind the main massif.
  const side=sprite('mawenzi',410,104,({pt,w,h})=>{
   const ridge=[0,92,42,79,87,61,119,45,144,25,151,29,158,21,171,19,177,10,181,13,187,3,190,8,194,5,203,18,211,20,221,36,238,40,265,58,308,67,410,95];
   const p=palette('8f91a7 a0a0b1 a9a9b8 b3b5bc c8bcb3 d8c7b4');
   for(let x=0;x<w;x++)for(let y=max(0,round(profile(ridge,x)+noise(x/4,11)*3));y<h;y++){
    const v=(x-187)/(1+.02*y);
    pt(x,y,p[min(5,max(0,floor(1.33+.045*y+1.25*noise(v/6,y/12)+noise(v*.9,y*.4))))])
   }
  });
  function bank(id,x,y,width,a){const o=cloud(id);c.globalAlpha=a;draw(o,x,y,width,width*o.height/o.width);c.globalAlpha=1}
  bank(0,.10*w-t*.35*unit,horizon-k*188,203*k,.45);
  bank(1,.77*w+t*.11*unit,horizon-k*165,244*k,.64);
  draw(side,cx-445*k,horizon-k*112,443*k,117*k);
  draw(m,cx-590*k,horizon-k*202,m.width*k,m.height*k);
  const drift=sin(t*.029)*13*k;
  bank(2,cx-526*k+drift,horizon-k*117,206*k,.77);
  bank(3,cx-401*k+drift,horizon-k*100,258*k,.73);
  bank(0,cx-111*k-drift,horizon-k*85,135*k,.47);
  bank(1,cx+52*k+drift,horizon-k*107,233*k,.73);
  bank(3,cx+127*k+drift,horizon-k*139,208*k,.69);
  for(let i=0;i<2;i++){
   const sc=unit*(.89-i*.1);
   strip(ridgeTile(i),-distance(t)*(.0037+.0051*i)*sc,horizon-(80-i*24)*sc,sc)
  }
  finish(out,true)
 }
 function stream(row,interval,offset,extra,fn,velocity=0){
  const center=row.camera-clock*velocity-offset,span=ww*.5/row.s+extra;
  for(let i=ceil((center-span)/interval);i<=floor((center+span)/interval);i++){
   const world=i*interval+offset+clock*velocity;fn(world,row.x(world),i)
  }
 }
 function treeLine(y,k,spacing,off,size,seed,n){
  const r=project(y,k);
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
 function herd(y,k,spacing,off,seed,order){
  const row=project(y,k),dir=seed%3===0?-1:1;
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
 function water(){
  const row=project(34,.29);
  stream(row,1730/density.water,-468,730,(wx,x,i)=>{
   if(mod(i,4)===2)return;
   x+=row.s*(hash(i+401)-.5)*350;
   const k=row.s*(1.6+hash(i+43)*.75),y=row.base+round((hash(i+38)-.5)*23*row.s);
   draw(pool(mod(i,2)),x-208*k,y-16*k,430*k,49*k);
   c.fillStyle='#fff1c4';
   for(let j=0;j<28;j++){
    const z=clock*1.55+j*4.8;
    if(sin(z)<.14)continue;
    c.fillRect(round(x+(hash(22+j)*278-132+cos(z)*3)*k),round(y+(hash(90+j)*15-3)*k),max(1,round((3+7*sin(z))*k)),1)
   }
  })
 }
 function jeepTraffic(row){
  const travel=round(distance(clock)*row.s)/row.s;
  for(let lane=0;lane<2;lane++){
   const dir=lane?1:-1,velocity=lane?27:-23,offset=lane?3570:1030;
   const span=.5*ww/row.s+175,step=1440/density.jeeps;
   const shift=offset+velocity*clock-travel;
   for(let i=ceil((-span-shift)/step);i<=floor((span-shift)/step);i++){
    const xx=i*step+shift,x=round(ww*.5+xx*row.s),s=row.s*(lane?1.05:.95);
    const baseline=row.base+round((track(mod(xx+travel+800,1600))+(lane?4:-3))*row.s);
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
    if(state.night>.48){c.fillStyle='#ffe5a3';c.fillRect(round(x+dir*37*s),round(baseline-18*s),max(1,round(s*4)),max(1,round(s*2)))}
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
 function scene(out,w,h,z,t,s,still=false,windSpeed=0){
  if(z>=2130)return;
  begin(w,h,z,t,s,windSpeed);
  if(horizon>hh+80*unit)return;
  c.fillStyle='#cdb067';c.fillRect(0,round(horizon),ww,max(0,hh-round(horizon)));
  strip(ridgeTile(2),-distance(clock)*.019*unit,horizon-48*unit,unit);
  const far=project(9,.12),stretch=hh/360;
  strip(field(0),far.x(-800),far.base-6*stretch,far.s*4.4,stretch*1.4);
  const road=project(98,.93),sc=road.s;
  if(road.base-100*sc<hh){
   // Keep the faster sandy track below the last row of feet.
   c.save();c.beginPath();c.rect(0,road.base-18*sc,ww,hh);c.clip();
   strip(field(1),road.x(-800),road.base-48*sc,sc,sc);c.restore()
  }
  treeLine(15,.12,194,-350,96,127,6);
  treeLine(27,.22,346,97,104,38,6);
  water();
  herd(28,.31,1630,535,326,[3,2,0,3,1]);
  treeLine(45,.41,541,-355,114,429,8);
  herd(53,.58,841,368,778,[1,3,0,2]);
  herd(72,.73,950,-405,434,[0,2,3,1]);
  if(road.base-100*sc<hh)jeepTraffic(road);
  const verge=project(119,1.13);
  strip(grassBand(1),verge.x(-90),verge.base-49*verge.s,verge.s,verge.s);
  treeLine(120,1.13,637,-173,134,2802,10);
  const birdsRow=project(132-15*sm(1,2.2,hh/(360*unit)),1.12);
  birds(birdsRow,still);
  const front=project(163,1.53);
  strip(grassBand(2),front.x(-450),front.base-47*front.s,front.s,front.s);
  finish(out,false)
 }
 function reset(){flocks.clear();prevTime=-1;tick=0}
 function update(active,playing,dt,still){
  if(active&&(!wasActive||playing&&!wasPlaying))reset();
  else if(active&&!still)tick+=min(.05,max(0,dt));
  wasActive=active;wasPlaying=playing
 }
 function framing(f,playing,dt){
  const room=window.Tokio048.framing(f,playing,dt);
  return {zoom:1+(room.zoom-1)*.65,centre:room.centre+.012}
 }
 function plane(out,x,y,t,f,pitch,roll,yaw,force,profile,pulse,zoom){
  const old=ctx;ctx=out;
  try{
   glider(round(x),round(y),t,pitch*(1-.71*f)+(.017+.093*pulse)*f,roll*(1-.83*f),yaw*(1-.91*f)*(1-profile*.85),force,1-(1-profile)*(1-.72*f),zoom,false)
  }finally{ctx=old}
 }
 function showFlight(out,t,w,h,s,z,auto,windSpeed=8){
  const q=auto?mod(t,20):t,up=auto?sm(6,13,q):0;
  if(auto)z=1000*(up-sm(16,20,q));
  const f=close(z),rise=sin(PI*up);
  sky(out,w,h,s,z);backdrop(out,w,h,z,t,s);scene(out,w,h,z,t,s,false,windSpeed);
  plane(out,w*.474,h*(.265+.075*f-.05*rise),t,f,.021*sin(1.36*t)+.11*rise,.029*sin(2.21*t),.02*cos(t),.13+.5*rise,rise*(1-.83*f),rise,1+.66*f)
 }
 return {revision:'0.4.14',sky,backdrop,scene,close,framing,plane,showFlight,update,reset,
  get time(){return tick},get airborne(){return flocks.size},
  jeep,acacia,bird,walker}
})();

