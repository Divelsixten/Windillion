/* Windillion · Switzerland, from Bern into the high Alps.
   The flight starts at x = START beside the Aare below the parliament and works its way in: Bern,
   the Mittelland, a lake in the foothills, the old Gotthard line with its tunnel, and from x = -130
   the high Alps with the narrow-gauge line, reservoir, glacier and the horn. Shortened distances.
   Seen from above: long lakes, midland, Jura, the whole Alpine arc and the Mediterranean behind it. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,lod,canvas,light,abgr,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,PI}=Math;
const id='alps',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.165*close(a);
const cameraEye=a=>a+2.2;

// ================================================================ sprites
const S=K.atlas(),HEIGHT={};
const WIDTH={},def=(name,spec)=>{HEIGHT[name]=spec.h;WIDTH[name]=spec.w;S.define(name,spec)};
const path=(g,p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)g.bezierCurveTo(p[i],p[i+1],p[i+2],p[i+3],p[i+4],p[i+5]);g.closePath()};
const clipped=(g,p,fn)=>{g.save();path(g,p);g.clip();fn();g.restore()};
const NIGHT=64; // frames from here on show lit windows

// Cow, 100 units = 1.5 m, feet at y 0, facing +x. Three coats of 32 frames:
// 0-7 walk · 8-11 graze · 12-13 lying · 14 head up · 15 looking round · 16-23 trot.
const COW='1c1a22 3a2a26 5c4032 86624a ad8762 d2b088 f3e6d0 fffdf4 cfccc8 9d9aa4 3b3742 8a3c22 b9603a d88a5c e39aa0 b06a6e d9a32e f7d772 8f6420 b5332e';
const coatsC=[['#5c4032','#86624a','#ad8762','#d2b088'],['#9d9aa4','#cfccc8','#f3e6d0','#fffdf4'],['#9d9aa4','#cfccc8','#f3e6d0','#fffdf4']];
const patchC=[null,['#1c1a22','#3b3742'],['#8a3c22','#b9603a']];
function cowHead(g,x,y,a,coat,u,look){
 const [dk,md,lt,hi]=coatsC[coat],p=patchC[coat];
 g.save();g.translate(x,y);g.rotate(a);
 line(g,'#3a2a26',3.6,[-2,-9,1,-17,6,-20]);line(g,'#f3e6d0',2.4,[-2,-9,1,-17,6,-20]);
 poly(g,dk,[-7,-6,-19,-10,-17,-2,-7,-1]);poly(g,p?p[1]:lt,[-8,-6,-17,-9,-14,-4]);
 poly(g,dk,[-9,-9,3,-11,13,-5,25,-1,27,6,22,10,8,9,-7,7]);
 poly(g,p?p[1]:md,[-8,-8,3,-10,13,-4,22,0,20,5,6,5,-7,4]);poly(g,p?'#fffdf4':lt,[1,-10,10,-6,22,-1,17,2,6,-3]);
 poly(g,'#f3e6d0',[18,-2,26,0,27,6,22,10,16,8]);poly(g,coat?'#e39aa0':'#3a2a26',[22,-1,27,1,27,5,23,5]);oval(g,'#1c1a22',25,2,1.2,1.2);
 line(g,dk,1.8,[17,8,24,7]);oval(g,'#1c1a22',5,-3,max(1.8,u*.5),max(1.8,u*.5));if(look)oval(g,'#fffdf4',4.4,-3.8,.8,.8);
 g.restore()
}
def('cow',{w:178,h:122,ox:82,oy:117,pal:COW,solid:.36,draw(g,f,u){
 const coat=F(f/32),q=f&31,[dk,md,lt,hi]=coatsC[coat],pa=patchC[coat],trot=q>=16,walk=q<8||trot,ph=(q&7)/8*PI*2,lying=q===12||q===13;
 const s0=trot?17:9,up=trot?10:5,dy=lying?30:trot?-abs(sin(ph))*3:0;
 const leg=(x,p,far,back)=>{
  const s=walk?sin(ph+p)*s0:0,l=walk?max(0,cos(ph+p))*up:0,kx=x+s*.35+(back?-3:2),c=far?dk:pa?lt:md;
  line(g,dk,max(8.6,u),[x,-48,kx,-24,x+s,-l-2]);line(g,c,max(6,u),[x-.8,-48,kx-.8,-24,x+s-.6,-l-3]);if(!far)line(g,pa?hi:lt,max(1.8,u*.6),[x-3,-46,kx-2.6,-25]);
  line(g,'#1c1a22',max(6.4,u),[x+s-1,-l-1.5,x+s+2,-l-1.5])
 };
 if(!lying){leg(-36,2.2,true,true);leg(26,5.4,true,false)}
 g.save();g.translate(0,dy);
 const sw=sin(ph+f)*5;curve(g,dk,3.4,[-54,-84,-64,-80,-62,-56,-61+sw,-42]);oval(g,pa?'#cfccc8':'#3a2a26',-61+sw,-39,3.4,6);
 const body=[-56,-82,-50,-92,-20,-86,4,-87,20,-89,34,-94,44,-84,50,-72,46,-52,36,-44,16,-34,-18,-32,-38,-40,-52,-46,-58,-62,-56,-82];
 path(g,body);g.fillStyle=dk;g.fill();
 clipped(g,body,()=>{
  oval(g,md,-6,-68,50,24);oval(g,lt,-10,-76,46,15);oval(g,hi,-14,-84,42,6);
  if(pa){for(const [x,y,a,b,r] of coat===1?[[-34,-76,17,16,.3],[-2,-82,15,12,-.4],[30,-66,15,22,.2],[-14,-46,13,8,0]]:[[-24,-74,30,17,.1],[26,-68,17,24,.2],[-46,-56,11,14,0]]){oval(g,pa[0],x,y,a,b,r);oval(g,pa[1],x-2,y-5,a*.8,b*.55,r)}line(g,pa[1],2,[-50,-88,40,-90])}
  else{oval(g,'#5c4032',38,-54,12,14);line(g,hi,2.4,[-48,-87,-20,-84,10,-85,34,-91])}
  oval(g,md,-40,-60,9,16);oval(g,dk,4,-33,48,6)
 });
 if(!lying){oval(g,'#b06a6e',-30,-36,10,7);oval(g,'#e39aa0',-32,-38,7,5);line(g,'#b06a6e',2.4,[-34,-32,-34,-28])}
 const graze=q>=8&&q<12,bob=walk?sin(ph*2)*2:0,sx=graze?[-3,0,3,0][q-8]:0;
 let hx=64,hy=-88+bob,a=.18,neck;
 if(graze){hx=66+sx;hy=-12;a=1.15}else if(q===14){hx=62;hy=-102;a=-.05}else if(q===15){hx=60;hy=-96;a=.25}else if(lying){hx=62;hy=-92+(q===13?2:0);a=.15}
 neck=graze?[26,-88,44,-80,60,-46,hx+2,hy-8,hx-10,hy+6,46,-24,30,-48,20,-60,20,-80,26,-88]:[22,-90,34,-98,hx-18,hy-12,hx-4,hy-9,hx+2,hy+8,52,-60,40,-50,26,-50,18,-70,22,-90];
 path(g,neck);g.fillStyle=pa?pa[0]:dk;g.fill();
 clipped(g,neck,()=>{if(graze){curve(g,pa?pa[1]:md,16,[26,-82,42,-74,56,-46,hx-4,hy-6]);curve(g,pa?pa[1]:lt,6,[28,-86,46,-76,60,-46,hx,hy-8])}else{curve(g,pa?pa[1]:md,18,[22,-76,36,-78,46,hy+12,hx,hy]);curve(g,pa?pa[1]:lt,7,[22,-86,34,-90,46,hy-6,hx,hy-8])}});
 // leather strap and the big brass bell
 const bx=graze?50:45,by=graze?-36:-56;
 line(g,'#b5332e',4.4,graze?[44,-68,54,-46]:[34,-90,44,-62]);line(g,'#f7d772',1.4,graze?[44,-68,54,-46]:[34,-90,44,-62]);
 g.save();g.translate(bx+1,by+(graze?-4:0));g.rotate(walk?sin(ph+1)*.3:0);poly(g,'#8f6420',[-6,0,6,0,10,16,-10,16]);poly(g,'#d9a32e',[-5,1,4,1,5,15,-8,15]);poly(g,'#f7d772',[-4,1,-1,1,-3,14,-7,14]);oval(g,'#3a2a26',0,17.5,2.6,2.2);g.restore();
 cowHead(g,hx,hy,a,coat,u,q>=14);
 g.restore();
 if(lying){poly(g,dk,[-52,-22,-48,-6,-10,-1,10,-6,4,-16,-30,-24]);poly(g,pa?lt:md,[-48,-22,-44,-9,-14,-5,2,-8,-6,-16]);line(g,dk,8,[24,-14,44,-5,56,-4]);line(g,pa?hi:lt,4.4,[24,-15,43,-7]);line(g,'#1c1a22',6,[55,-4,60,-4]);return}
 leg(-44,0,false,true);leg(33,3.2,false,false)
}});
// Valais blackneck goat: front half black, back half white. cm.
const GOAT='17151c 34313c 55505c 8f8a90 c4bfb8 ece6d8 fffdf2 6a5238 a48a5c d8c48e e0b64a';
def('goat',{w:140,h:116,ox:64,oy:112,pal:GOAT,solid:.34,draw(g,f,u){
 // 0-7 walk · 8-9 graze · 10 alert · 11 hop
 const walk=f<8,ph=f/8*PI*2,hop=f===11;
 const leg=(x,p,c,far)=>{const s=walk?sin(ph+p)*9:hop?(x<0?-14:14):0,l=walk?max(0,cos(ph+p))*5:hop?12:0;line(g,far?'#34313c':c[0],max(6,u),[x,-36,x+s*.4,-18,x+s,-l-2]);if(!far)line(g,c[1],max(2.4,u*.6),[x-1.6,-36,x+s*.4-1.6,-18]);line(g,'#17151c',max(4.6,u*.9),[x+s,-l-1.6,x+s+2,-l-1.6])};
 const wh=['#c4bfb8','#fffdf2'],bk=['#17151c','#34313c'];
 leg(-24,2,wh,true);leg(18,5,bk,true);
 poly(g,'#ece6d8',[-40,-62,-49,-74,-43,-74,-34,-66]);
 const body=[-42,-60,-40,-72,-10,-68,8,-69,28,-74,38,-62,36,-46,30,-30,-4,-28,-34,-30,-44,-42,-42,-60,-42,-60];
 path(g,body);g.fillStyle='#8f8a90';g.fill();
 clipped(g,body,()=>{oval(g,'#c4bfb8',-22,-52,28,17);oval(g,'#ece6d8',-24,-58,26,11);oval(g,'#fffdf2',-24,-64,24,5);poly(g,'#17151c',[2,-90,60,-90,60,-20,4,-20]);oval(g,'#34313c',18,-60,16,8);line(g,'#55505c',2,[6,-66,30,-70])});
 for(let i=0;i<9;i++)line(g,i<5?(i&1?'#fffdf2':'#c4bfb8'):(i&1?'#34313c':'#17151c'),max(3,u*.8),[-38+i*8,-42,-39+i*8,-25-(i%3)*3]);
 const gr=f===8||f===9,hx=gr?46:42,hy=gr?-16+(f-8)*2:f===10?-92:-84,b=walk?sin(ph*2)*1.5:0;
 curve(g,'#17151c',17,gr?[24,-60,36,-52,40,-36,hx-3,hy-2]:[24,-60,32,-66,32,-76,hx-4,hy+b]);curve(g,'#34313c',6,gr?[22,-64,36,-56,42,-38,hx-3,hy-4]:[22,-68,28,-72,28,-80,hx-7,hy+b]);
 g.save();g.translate(hx,hy+b);g.rotate(gr?1:.35);curve(g,'#6a5238',5,[-3,-6,-8,-18,-20,-22,-28,-14]);curve(g,'#a48a5c',2.4,[-3,-7,-8,-19,-20,-23,-28,-15]);
 poly(g,'#17151c',[-8,-7,4,-7,18,-1,18,5,4,8,-7,5]);poly(g,'#34313c',[-6,-6,4,-6,14,-1,4,0]);poly(g,'#17151c',[-6,-2,-18,2,-14,6,-5,3]);oval(g,'#e0b64a',5,-2,max(1.5,u*.42),max(1.5,u*.42));line(g,'#34313c',3.4,[9,7,7,16]);g.restore();
 leg(-30,0,wh);leg(24,3.1,bk)
}});
// Ibex on its lookout rock. cm.
def('ibex',{w:250,h:344,ox:120,oy:338,pal:'2a211e 4a3a30 6e5744 957a5e bd9f7a dcc6a0 5c5a60 6c6a6c 87847f a39f95 b9b5a8 e6e0d0 5f7a3a 86a048 1a1618',solid:.36,draw(g,f,u){
 const nod=[0,1,3,1][f&3];
 poly(g,'#5c5a60',[-112,2,-104,-46,-84,-92,-50,-138,6,-150,58,-136,88,-96,104,-40,116,2]);
 poly(g,'#87847f',[-108,0,-100,-46,-80,-90,-48,-136,4,-148,22,-120,0,-70,-20,-30,-28,0]);poly(g,'#a39f95',[-96,-44,-78,-88,-46,-134,2,-146,-10,-118,-44,-96,-62,-50]);poly(g,'#b9b5a8',[-76,-88,-46,-134,2,-146,-6,-132,-40,-118]);poly(g,'#6c6a6c',[4,-148,58,-136,84,-96,60,-80,36,-104,20,-120]);
 for(let i=0;i<13;i++){const x=-90+rand(i*7)*180,y=-10-rand(i*5+1)*(118-abs(x)*.8);line(g,i&1?'#5c5a60':'#6c6a6c',max(2.4,u*.6),[x,y,x+8+rand(i)*14,y-6-rand(i+3)*12])}
 for(let i=0;i<6;i++)oval(g,i&1?'#5f7a3a':'#86a048',-104+i*40,-1,17,5);oval(g,'#86a048',-60,-116,14,4);
 g.translate(-8,-146);
 for(const [x,far] of [[-22,1],[30,1],[-30,0],[24,0]]){line(g,far?'#2a211e':'#4a3a30',max(8,u),[x,-44,x-2,-22,x,-2]);if(!far)line(g,'#957a5e',max(2.6,u*.6),[x-2.6,-42,x-4,-22]);line(g,'#1a1618',max(6,u),[x,-2,x+3,-2])}
 const b=[-46,-66,-44,-82,-14,-76,4,-78,24,-82,40,-74,42,-58,36,-40,10,-34,-26,-36,-46,-42,-48,-54,-46,-66];
 path(g,b);g.fillStyle='#4a3a30';g.fill();clipped(g,b,()=>{oval(g,'#6e5744',-6,-62,46,16);oval(g,'#957a5e',-8,-70,42,8);line(g,'#bd9f7a',3,[-42,-78,-14,-75,24,-80]);oval(g,'#dcc6a0',-2,-37,30,5)});
 curve(g,'#4a3a30',22,[28,-66,38,-74,38,-92,44,-100+nod]);curve(g,'#957a5e',9,[24,-74,32,-80,32,-94,40,-102+nod]);
 g.translate(46,-103+nod);
 for(const [o,c,l] of [[-4,'#2a211e','#4a3a30'],[0,'#4a3a30','#957a5e']]){curve(g,'#1a1618',11,[-2+o,-6,-6+o,-42,-34+o,-62,-66+o,-44]);curve(g,c,8.6,[-2+o,-6,-6+o,-42,-34+o,-62,-66+o,-44]);if(!o)for(let i=0;i<9;i++){const t=i/9,q=1-t,x=-2*q*q*q-18*q*q*t-102*q*t*t-66*t*t*t,y=-6*q*q*q-126*q*q*t-186*q*t*t-44*t*t*t;line(g,l,max(2,u*.6),[x-3,y-4,x+2,y+3])}}
 poly(g,'#4a3a30',[-9,-8,4,-8,20,0,20,7,4,10,-8,6]);poly(g,'#957a5e',[-7,-7,4,-7,17,0,5,1]);poly(g,'#6e5744',[-7,-3,-20,-2,-14,4]);oval(g,'#1a1618',5,-2,2.2,2.2);line(g,'#2a211e',5,[8,9,6,18])
}});
// Marmot. 0 upright · 1 looking back · 2 whistling · 3-4 on all fours · 5 ducking · 6 burrow only
def('marmot',{w:96,h:76,ox:46,oy:70,pal:'2b2019 4e3826 77573a a37c50 c9a472 e6cf9e 1a1512 6b4c30 8f6a42 5f8a3a 82ae48 f3ead6',solid:.36,draw(g,f,u){
 oval(g,'#4e3826',2,-1,38,7);oval(g,'#6b4c30',-2,-3,32,5);oval(g,'#8f6a42',-10,-4.5,18,2.6);for(let i=0;i<5;i++)line(g,i&1?'#5f8a3a':'#82ae48',max(2.4,u*.7),[-38+i*18,2,-40+i*19,-7]);
 oval(g,'#1a1512',16,-3,12,4);if(f===6)return;
 if(f<3||f===5){
  g.save();if(f===5){g.beginPath();g.rect(-60,-90,140,86);g.clip();g.translate(14,30)}
  poly(g,'#4e3826',[-12,-2,-26,-3,-24,-8,-10,-9]);
  const b=[-13,-2,-18,-20,-12,-38,0,-42,12,-40,16,-20,13,-2,6,1,-6,1,-13,-2];path(g,b);g.fillStyle='#4e3826';g.fill();clipped(g,b,()=>{oval(g,'#77573a',-3,-22,13,24);oval(g,'#a37c50',-6,-26,7,18);oval(g,'#c9a472',6,-20,6,15)});
  line(g,'#4e3826',4.4,[8,-32,14,-24]);line(g,'#a37c50',2.8,[4,-32,11,-25]);oval(g,'#2b2019',-7,-1,6,3);oval(g,'#2b2019',8,-1,6,3);
  g.translate(2,-48-(f===2?2:0));if(f===1)g.scale(-1,1);oval(g,'#4e3826',0,0,11,10);oval(g,'#77573a',-1,-2,9.6,7.6);oval(g,'#a37c50',-2,-4,6,4);poly(g,'#c9a472',[4,-4,14,-1,14,5,4,7]);oval(g,'#1a1512',13.5,-.5,2.2,2);oval(g,'#1a1512',5,-3,1.9,1.9);oval(g,'#4e3826',-7,-7,3,3);
  if(f===2)oval(g,'#1a1512',11,5,3,3);else line(g,'#f3ead6',2,[11,4,11,7]);g.restore();return
 }
 const s=f===4?5:0;for(const x of [-22,-14,10,18])line(g,'#2b2019',5,[x,-12,x+(x&2?s:-s),-3]);
 oval(g,'#4e3826',-4,-17,27,13);oval(g,'#77573a',-6,-20,24,9.6);oval(g,'#a37c50',-9,-24,17,4.6);poly(g,'#4e3826',[-28,-18,-44,-14,-42,-9,-26,-11]);oval(g,'#77573a',24,-22,11,9);oval(g,'#a37c50',22,-26,7,4);oval(g,'#c9a472',32,-19,5,4.4);oval(g,'#1a1512',36,-20,1.8,1.8);oval(g,'#1a1512',27,-24,1.8,1.8)
}});
// Birds share one wing model: near wing towards the viewer, far wing behind.
function bird(g,u,lift,fold,c,span,chord,slot){
 const wing=far=>{
  const s=far?-1:1,o=far?7:0,d=far?.72:1,ey=(far?-1:.35)*abs(1-abs(lift))*span*.13-lift*span*.24,ty=ey*1.5-lift*span*(far?.16:.22)+(far?-1:.6)*(1-abs(lift))*span*.09,ex=-chord*.14-fold*3+o,tx=-chord*.6-fold*8+o;
  poly(g,far?c[0]:c[1],[chord*.42+o,-3,ex+chord*.62,ey,tx+chord*.62,ty,tx-chord*.22,ty+2*s,ex-chord*.52,ey+3,-chord*.52+o,3]);
  poly(g,far?c[1]:c[2],[chord*.40+o,-3.6,ex+chord*.58,ey-.6,tx+chord*.56,ty,tx+chord*.16,ty+1,ex+chord*.05,ey+1,-chord*.1+o,0]);
  if(!far)poly(g,c[3],[chord*.38,-4,ex+chord*.56,ey-1,tx+chord*.5,ty,ex+chord*.36,ey+.6,chord*.12,-1.6]);
  if(slot)for(let i=0;i<5;i++)line(g,far?c[0]:c[1],max(2.4,u*.7)*d,[tx+chord*(.5-i*.17),ty,tx+chord*(.44-i*.27),ty+(ty<0?-1:1)*span*.075*(1-i*.13)]);
 };
 return wing
}
def('eagle',{w:200,h:170,ox:100,oy:92,pal:'1d1411 3a261a 5b3c25 80582f ad7d3e d9ae62 f3d99a e8b22c 2b2320 cdbfa8',solid:.32,draw(g,f,u){
 // 0-7 beat · 8-9 soar
 const a=f/8*PI*2,lift=f>7?(f-8)*.10+.30:sin(a),fold=f>7?0:max(0,cos(a)),w=bird(g,u,lift,fold,['#1d1411','#3a261a','#5b3c25','#80582f'],f>7?165:125,34,1);
 w(true);poly(g,'#1d1411',[-22,-5,-54,-9,-58,1,-54,9,-22,6]);poly(g,'#cdbfa8',[-24,-3,-46,-6,-46,6,-24,4]);poly(g,'#3a261a',[-22,-4,-36,-5,-36,5,-22,4]);
 oval(g,'#1d1411',0,1,27,9.4);oval(g,'#3a261a',0,-1,26,8);oval(g,'#5b3c25',2,-3,22,5);oval(g,'#80582f',14,-4,12,5.4);
 oval(g,'#80582f',28,-5,9.4,7);oval(g,'#ad7d3e',27,-7,8,4.8);oval(g,'#d9ae62',24,-9,6,2.6);poly(g,'#e8b22c',[35,-7,43,-4,43,1,40,3,39,-1,34,0]);poly(g,'#2b2320',[40,-4,43.4,-3,43,1.6,40.4,3]);oval(g,'#1d1411',32,-6,1.9,1.9);line(g,'#e8b22c',2,[-6,8,-14,11]);w(false)
}});
def('chough',{w:120,h:104,ox:60,oy:54,pal:'0c0d14 1b1e2b 2f3547 4c566e e9b52a d8542e',solid:.32,draw(g,f,u){
 const a=f/8*PI*2,lift=f>7?.2:sin(a),w=bird(g,u,lift,f>7?0:max(0,cos(a)),['#0c0d14','#1b1e2b','#1b1e2b','#4c566e'],70,26,1);
 w(true);poly(g,'#0c0d14',[-14,-3,-36,-5,-39,0,-36,5,-14,4]);oval(g,'#0c0d14',0,1,18,6.6);oval(g,'#1b1e2b',2,-1,16,4.6);oval(g,'#1b1e2b',18,-3,7,5.4);oval(g,'#2f3547',17,-5,4.6,2.4);poly(g,'#e9b52a',[23,-5,33,-1,23,1]);line(g,'#d8542e',2,[-6,6,-13,8]);w(false)
}});
// Walkers, 100 units = 1.75 m
const SKIN='#c98d64',FOLK='241b1a 4a3428 c98d64 e8b890 f3e9d8 b9332c e2553c 2f5f9a 4f8fc8 3f6b3a 6f9a48 e0a52e 8a5a34 5a6270 98a0a8 fffdf2 7a3f22';
function legs(g,ph,c1,c2,boot,u,amp=9){for(const [o,c] of [[PI,c2],[0,c1]]){const s=sin(ph+o)*amp,l=max(0,cos(ph+o))*5;line(g,c,max(7,u),[0,-48,s*.5+2,-26,s,-l-6]);line(g,'#f3e9d8',max(4.6,u*.8),[s*.7,-l-13,s,-l-8]);line(g,boot,max(6.4,u),[s-1,-l-3,s+4,-l-3])}}
def('hiker',{w:84,h:114,ox:40,oy:110,pal:FOLK,solid:.34,draw(g,f,u){
 const v=F(f/8),ph=(f&7)/8*PI*2,[a,b,p,q]=[['#b9332c','#e2553c','#2f5f9a','#4f8fc8'],['#2f5f9a','#4f8fc8','#e0a52e','#e0a52e'],['#3f6b3a','#6f9a48','#b9332c','#e2553c'],['#e0a52e','#e0a52e','#3f6b3a','#6f9a48']][v&3];
 line(g,'#98a0a8',max(1.8,u*.5),[16-sin(ph)*8,-54,20-sin(ph)*16,-1]);legs(g,ph,v&1?'#4a3428':'#5a6270','#241b1a','#7a3f22',u);
 poly(g,p,[-24,-88,-9,-90,-8,-54,-23,-52]);poly(g,q,[-22,-87,-12,-88,-13,-66,-22,-64]);line(g,'#8a5a34',max(4,u*.9),[-24,-92,-8,-93]);
 poly(g,a,[-9,-88,9,-88,11,-48,-9,-46]);poly(g,b,[-8,-87,3,-87,3,-50,-8,-50]);line(g,p,2,[-3,-88,-1,-66]);
 line(g,a,max(5.6,u),[2,-82,9-sin(ph)*4,-66,16-sin(ph)*8,-56]);oval(g,SKIN,17-sin(ph)*8,-55,3.2,3.2);
 oval(g,SKIN,3,-98,8,8.4);oval(g,'#e8b890',4,-99,5.6,6);poly(g,'#4a3428',[-6,-101,-6,-91,-2,-94]);oval(g,v===2?'#f3e9d8':'#e0a52e',2,-104,v&1?9:12,2.6);oval(g,v===2?'#fffdf2':v&1?'#b9332c':'#8a5a34',1,-107,7.4,4.6);oval(g,'#241b1a',8,-98,1.2,1.4)
}});
// Three alphorn players would each be one sprite: the horn is 3.4 m long and curls up at the bell.
def('alphorn',{w:268,h:118,ox:34,oy:112,pal:FOLK+' b98a4e dcb676 f4dca6 e39aa0',solid:.34,draw(g,f,u){
 const b=[0,1,2,1][f&3],v=F(f/4);
 line(g,'#241b1a',9,[-6,-46,-9,-4]);line(g,'#241b1a',9,[6,-46,8,-4]);line(g,'#4a3428',4,[4,-44,5,-14]);line(g,'#241b1a',6,[-12,-2,-4,-2]);line(g,'#241b1a',6,[6,-2,14,-2]);
 poly(g,'#f3e9d8',[-13-b*.5,-88,12+b*.5,-88,12,-45,-12,-45]);poly(g,v&1?'#241b1a':'#b9332c',[-13-b*.5,-88,-5,-89,-3,-46,-12,-45]);poly(g,v&1?'#4a3428':'#e2553c',[4,-88,12+b*.5,-87,12,-46,5,-46]);line(g,'#e0a52e',2.2,[-12,-50,12,-50]);
 curve(g,'#4a3428',9.5,[16,-88,90,-56,168,-20,206,-12,222,-9,234,-16,238,-34]);curve(g,'#b98a4e',7.5,[16,-88,90,-56,168,-20,206,-12,222,-9,234,-16,238,-34]);curve(g,'#f4dca6',2.6,[16,-91,90,-59,168,-23,206,-15,220,-12,230,-18,234,-34]);
 poly(g,'#8a5a34',[228,-30,220,-50,254,-50,245,-30]);poly(g,'#dcb676',[230,-32,223,-48,238,-48,237,-32]);oval(g,'#4a3428',237,-50,17,4.4);for(const t of [64,112,160])line(g,'#7a3f22',4,[t,-68+(t-64)*.44,t+3,-60+(t-64)*.44]);
 line(g,'#f3e9d8',8,[8,-80,22,-70,34,-76]);oval(g,SKIN,35,-78,4,4);oval(g,SKIN,4,-98,8.4,9);oval(g,'#e8b890',5,-99,6,6.4);oval(g,'#e39aa0',10,-95,3+b*.6,2.8);oval(g,'#241b1a',9,-100,1.3,1.5);line(g,'#4a3428',4,[-3,-93,3,-89]);
 oval(g,'#241b1a',2,-105,12,2.8);oval(g,v&1?'#4a3428':'#241b1a',1,-108,8,5);line(g,'#e0a52e',1.6,[-6,-106,9,-106])
}});
// Farmer in a blue smock with rake
def('farmer',{w:80,h:116,ox:36,oy:112,pal:FOLK,solid:.34,draw(g,f,u){
 const s=[0,1,2,1][f&3];line(g,'#4a3428',8.6,[-5,-46,-7,-4]);line(g,'#4a3428',8.6,[5,-46,8,-4]);line(g,'#241b1a',6,[-10,-2,-3,-2]);line(g,'#241b1a',6,[6,-2,13,-2]);
 poly(g,'#2f5f9a',[-12,-86,11,-86,13,-40,-13,-40]);poly(g,'#4f8fc8',[-11,-85,1,-85,1,-42,-12,-42]);line(g,'#f3e9d8',1.8,[-6,-84,-5,-62]);
 line(g,'#8a5a34',3.2,[14+s*2,-98,24+s*4,-4]);line(g,'#8a5a34',4,[14+s*4,-3,36+s*4,-6]);line(g,'#2f5f9a',7,[8,-80,18,-72,17+s*2,-62]);oval(g,SKIN,18+s*2,-62,3.6,3.6);
 oval(g,SKIN,1,-96,8,8.6);oval(g,'#e8b890',2,-97,5.8,6);poly(g,'#4a3428',[2,-91,9,-93,8,-87,3,-86]);oval(g,'#241b1a',1,-103,8.6,4.4)
}});
// Bernese mountain dog, 8 steps
def('dog',{w:104,h:80,ox:48,oy:76,pal:'16141a 2e2a32 a8521f d07a34 f3ece0 fffdf6 b5332e',solid:.34,draw(g,f,u){
 const ph=f/8*PI*2,leg=(x,p,far)=>{const s=sin(ph+p)*9,l=max(0,cos(ph+p))*5;line(g,far?'#16141a':'#2e2a32',max(6,u),[x,-32,x+s*.4,-17,x+s,-l-9]);line(g,far?'#a8521f':'#d07a34',max(5.4,u),[x+s*.8,-l-12,x+s,-l-6]);line(g,'#f3ece0',max(5,u),[x+s-1,-l-3,x+s+3,-l-3])};
 leg(-20,2,true);leg(15,5,true);curve(g,'#16141a',8,[-28,-50,-42,-58,-46,-48+sin(ph)*5,-44,-36]);oval(g,'#fffdf6',-44,-35,3,4);
 oval(g,'#16141a',-4,-44,30,15);oval(g,'#2e2a32',-6,-50,26,7);oval(g,'#fffdf6',24,-42,7,11);oval(g,'#16141a',22,-52,12,11);
 oval(g,'#16141a',33,-61,12,10);oval(g,'#2e2a32',31,-65,8,4);oval(g,'#d07a34',38,-57,6,5);poly(g,'#fffdf6',[36,-70,40,-70,48,-58,48,-53,40,-54]);oval(g,'#16141a',48,-57,2.4,2.2);poly(g,'#16141a',[24,-68,20,-52,28,-54]);oval(g,'#16141a',38,-63,1.4,1.4);line(g,'#b5332e',3,[22,-58,28,-48]);poly(g,'#b5332e',[43,-52,45,-46,41,-48]);leg(-26,0);leg(20,3.1)
}});

// ---------------------------------------------------------------- buildings, tenths of a metre
const HOUSE='1b1412 33211a 4f3123 6f4630 93613f b98554 d8ad78 3a3a42 565862 7b7e88 a4a7ac e9e2d2 fffaf0 c9c0b0 b3262e e4484a 2f6b3c 5b9a48 2d4f78 6d9cc0 ffd98a ffb347 8f8576 6e6456 b7ad9a';
const HG=[20,21];
function win(g,x,y,w2,h2,N,shut){
 if(shut){box(g,shut,x-w2*.55,y,w2*.5,h2);box(g,shut,x+w2*1.05,y,w2*.5,h2)}
 box(g,'#fffaf0',x-1,y-1,w2+2,h2+2);box(g,N?'#ffd98a':'#2d4f78',x,y,w2,h2);if(!N)poly(g,'#6d9cc0',[x,y,x+w2*.7,y,x,y+h2*.7]);else box(g,'#ffb347',x,y+h2*.7,w2,h2*.3);
 line(g,'#fffaf0',.9,[x+w2/2,y,x+w2/2,y+h2]);line(g,'#fffaf0',.9,[x,y+h2*.45,x+w2,y+h2*.45])
}
function geranium(g,x0,x1,y,s){for(let x=x0,i=0;x<x1;x+=3.1,i++){oval(g,rand(s+i)>.4?'#2f6b3c':'#5b9a48',x,y+2,2.4,2);oval(g,rand(s+i*3)>.45?'#e4484a':'#b3262e',x+.6,y-.4+rand(s+i*7),2.1,1.8)}}
function planks(g,c,x0,x1,y0,y1,st,u){for(let y=y0;y<y1;y+=st)line(g,c,max(.8,u*.42),[x0,y,x1,y])}
def('chalet',{w:156,h:118,ox:82,oy:112,pal:HOUSE,glow:HG,solid:.42,draw(g,f,u){
 const N=f>=NIGHT,v=f%NIGHT,dark=v&1,W1=dark?'#4f3123':'#6f4630',W2=dark?'#6f4630':'#93613f',W3=dark?'#33211a':'#4f3123',sh=['#2f6b3c','#b3262e','#2d4f78','#2f6b3c'][v&3],low=v>=4?8:0;
 g.translate(0,low*0);
 // stone ground floor
 box(g,'#e9e2d2',-54,-30,100,32);box(g,'#fffaf0',-54,-30,58,30);for(let i=0;i<26;i++)box(g,i&1?'#c9c0b0':'#b7ad9a',-53+rand(i*3+v)*94,-3-rand(i*5+v)*8,6,3);box(g,'#c9c0b0',38,-30,8,32);
 // timber front with gable
 poly(g,W1,[-56,-29,-56,-67,-4,-103,48,-67,48,-29]);poly(g,W2,[-55,-30,-55,-67,-4,-102,-4,-30]);for(let y=-92;y<-31;y+=5.2){const e=y<-66?(y+102)*1.42:51;line(g,W3,max(.8,u*.42),[-4-e,y,-4+e,y])}poly(g,W3,[-56,-64,-4,-98,48,-64,48,-58,-4,-91,-56,-58]);
 for(const x of [-40,-4,32]){line(g,W3,2.4,[x,-60,x,-32])}
 for(const x of [-47,-21,15]){win(g,x,-53,10,12,N,sh)}win(g,-29,-79,9,10,N&&(v&2),sh);win(g,11,-79,9,10,N,sh);
 // door, windows, bench
 poly(g,'#4f3123',[-9,2,-9,-21,5,-21,5,2]);poly(g,'#93613f',[-7,1,-7,-19,-2,-19,-2,1]);win(g,-44,-21,11,11,N,sh);win(g,18,-21,11,11,N,sh);line(g,'#4f3123',2.4,[-49,-5,-28,-5]);line(g,'#4f3123',2,[-47,-4,-47,1]);line(g,'#4f3123',2,[-30,-4,-30,1]);
 // balcony with carved rail and flowers
 box(g,'#1b1412',-62,-31,112,3.4);box(g,W1,-62,-41,112,10);for(let x=-60;x<50;x+=4.4)line(g,W3,max(1,u*.4),[x,-40,x,-32]);line(g,'#b98554',2,[-62,-41.6,50,-41.6]);geranium(g,-61,50,-44,v*31);
 box(g,W1,-26,-68,46,6);line(g,'#b98554',1.6,[-26,-68,20,-68]);geranium(g,-25,20,-70.4,v*57+9);
 // carved barge boards, the front edge of the roof
 poly(g,'#33211a',[-4,-107,-75,-61,-75,-55,-4,-100,67,-55,67,-61]);poly(g,'#7b7e88',[-4,-109,-75,-63,-73,-60,-4,-105.6,65,-60,67,-63]);poly(g,'#93613f',[-4,-105,-72,-60.4,-70,-57.4,-4,-101]);poly(g,'#4f3123',[-4,-105,64,-60.4,62,-57.4,-4,-101])
}});
// Weathered hay barn on mushroom stones
def('stadel',{w:122,h:92,ox:62,oy:88,pal:HOUSE,solid:.42,draw(g,f,u){
 for(const x of [-40,-14,12,38]){poly(g,'#7b7e88',[x-3,2,x-2,-9,x+2,-9,x+3,2]);oval(g,'#a4a7ac',x,-10,7,2.4)}
 poly(g,'#33211a',[-46,-12,-46,-49,-2,-79,42,-49,42,-12]);poly(g,'#4f3123',[-45,-13,-45,-46,-2,-73,18,-60,18,-13]);poly(g,'#6f4630',[-45,-13,-45,-45,-26,-56,-26,-13]);for(let y=-66;y<-14;y+=5.6){const e=y<-48?(y+76)*1.5:43;line(g,'#1b1412',max(.8,u*.42),[-2-e,y,-2+e,y])}
 for(const x of [-46,-2,41])line(g,'#93613f',3,[x,-14,x,-46]);poly(g,'#1b1412',[-14,-14,-14,-38,10,-38,10,-14]);poly(g,'#b98554',[-10,-15,-11,-24,-2,-30,7,-24,6,-15]);line(g,'#d8ad78',1.6,[-9,-20,0,-27,5,-20]);
 poly(g,'#1b1412',[-2,-83,-58,-46,-57,-41,-2,-77,53,-41,54,-46]);poly(g,'#7b7e88',[-2,-84,-59,-47,-57,-44,-2,-80.6,53,-44,55,-47])
}});
// Whitewashed mountain church with a needle spire
def('nave',{w:130,h:98,ox:65,oy:94,pal:HOUSE,glow:HG,solid:.42,draw(g,f,u){
 const N=f>=NIGHT;box(g,'#c9c0b0',-61,-92,122,96);box(g,'#e9e2d2',-61,-92,122,78);poly(g,'#fffaf0',[-44,-90,54,-90,30,-26,-44,-26]);box(g,'#7b7e88',-62,-10,124,14);for(let i=0;i<17;i++)box(g,['#a4a7ac','#565862','#c9c0b0'][i%3],-61+i*7.3,-9+(i%2)*5,5.4,3.6);
 for(const x of [-40,-10,20,44]){poly(g,'#565862',[x-1,-32,x-1,-64,x+5,-73,x+11,-64,x+11,-32]);poly(g,N?'#ffd98a':'#2d4f78',[x+1,-34,x+1,-63,x+5,-69,x+9,-63,x+9,-34]);if(!N)poly(g,'#6d9cc0',[x+1,-50,x+1,-63,x+5,-69]);else box(g,'#ffb347',x+1,-44,8,10)}
 box(g,'#c9c0b0',-22,-92,5,80);box(g,'#c9c0b0',10,-92,5,80);box(g,'#8f8576',-61,-92,122,4)
}});
def('tower',{w:64,h:204,ox:32,oy:200,pal:HOUSE+' e0a52e',glow:HG,solid:.42,draw(g,f,u){
 box(g,'#8f8576',-29,-196,58,200);box(g,'#e9e2d2',-29,-196,48,200);box(g,'#fffaf0',-27,-196,28,199);for(let y=-190;y<0;y+=12){box(g,'#a4a7ac',-29,y,6,6);box(g,'#7b7e88',22,y+5,7,6)}
 poly(g,'#4f3123',[-11,4,-11,-26,-1,-36,9,-26,9,4]);poly(g,'#93613f',[-9,3,-9,-24,-1,-32,-1,3]);
 poly(g,'#1b1412',[-14,-150,-14,-176,-7,-184,0,-176,0,-150]);poly(g,'#1b1412',[4,-150,4,-176,11,-184,18,-176,18,-150]);poly(g,'#e0a52e',[-10,-158,-4,-158,-3,-166,-7,-171,-11,-166]);
 oval(g,'#565862',0,-126,14,14);oval(g,'#fffaf0',0,-126,11.6,11.6);line(g,'#1b1412',2,[0,-126,0,-134]);line(g,'#1b1412',2,[0,-126,6,-123]);box(g,'#565862',-31,-200,62,6)
}});
def('woodpile',{w:64,h:34,ox:32,oy:31,pal:HOUSE,solid:.4,draw(g,f,u){
 box(g,'#33211a',-28,-22,56,24);for(let j=0;j<5;j++)for(let i=0;i<13;i++){const x=-26+i*4.3+(j&1)*2,y=-1-j*4.2,r=rand(i*7+j*31+f);oval(g,'#4f3123',x,y,2.4,2.3);oval(g,r>.6?'#d8ad78':r>.3?'#b98554':'#93613f',x-.3,y-.4,1.7,1.6)}poly(g,'#565862',[-32,-22,-28,-29,30,-29,33,-22]);poly(g,'#7b7e88',[-31,-23,-27,-28,10,-28,8,-23])
}});
def('fountain',{w:60,h:44,ox:26,oy:40,pal:HOUSE+' 8fd8dc d8f6f4',solid:.4,draw(g,f,u){
 poly(g,'#565862',[-20,2,-22,-15,30,-15,28,2]);poly(g,'#a4a7ac',[-19,1,-21,-14,14,-14,12,1]);poly(g,'#c9c0b0',[-23,-14,-22,-17,31,-17,32,-14]);line(g,'#8fd8dc',2.4,[-18,-16.4,27,-16.4]);
 box(g,'#4f3123',-15,-38,6,24);box(g,'#93613f',-15,-38,2.6,24);poly(g,'#33211a',[-17,-37,-12,-42,-7,-37]);line(g,'#7b7e88',2.4,[-9,-30,2,-30]);const s=(f&3)*.5;curve(g,'#d8f6f4',2.4,[2,-30,5+s,-28,5,-22,5,-17]);oval(g,'#d8f6f4',5,-17,3+s,1.2);geranium(g,-20,-14,-18,5);geranium(g,16,28,-18,8)
}});
def('fence',{w:330,h:126,ox:165,oy:120,pal:'2c211b 4e3b2e 75594270 75594 9a7a5a bfa07a dcc6a0 5f8a3a 86b048'.replace('75594270 75594','75593f'),solid:.38,draw(g,f,u){
 const r=i=>(rand(f*37+i)-.5);
 for(const [i,x] of [[0,-150],[1,0],[2,150]])if(x<150){line(g,'#2c211b',15,[x,4,x+r(i)*9,-108]);line(g,'#75593f',11,[x-1,3,x-1+r(i)*9,-106]);line(g,'#bfa07a',4,[x-4,0,x-4+r(i)*9,-104])}
 for(let j=0;j<3;j++){const y=-30-j*32,a=r(j+5)*14,b=r(j+9)*14;for(const [c,w1,o] of [['#2c211b',12,1],['#75593f',9,-.6],['#9a7a5a',5,-2],['#dcc6a0',2.2,-4]])line(g,c,max(w1,u*(w1>8?1:.5)),[-164,y+a+o,0,y+o+r(j)*6,164,y+a+o])}
}});
def('signpost',{w:170,h:250,ox:76,oy:246,pal:'2b2a2e 5c5f68 9aa0a8 d5d9dc a87a10 e8b414 ffd83c fff0a0 1a1a1e c22f2c fffdf4 5f8a3a 86b048',solid:.38,draw(g,f,u){
 line(g,'#2b2a2e',9,[0,2,0,-236]);line(g,'#9aa0a8',6,[-1,2,-1,-236]);line(g,'#d5d9dc',2,[-2.4,0,-2.4,-236]);
 const s=(y,l,d)=>{const e=d*l;poly(g,'#a87a10',[-d*12,y-13,e,y-13,e+d*18,y+1,e,y+15,-d*12,y+15]);poly(g,'#e8b414',[-d*12,y-13,e,y-13,e+d*17,y,e,y+12,-d*12,y+12]);poly(g,'#ffd83c',[-d*12,y-12,e,y-12,e+d*8,y-4,-d*12,y-3]);poly(g,'#fffdf4',[e-d*2,y-13,e+d*2,y-13,e+d*17,y,e+d*2,y+12,e-d*2,y+12]);poly(g,'#c22f2c',[e+d*4,y-7,e+d*13,y,e+d*4,y+7]);
  for(let i=0;i<3;i++)line(g,'#1a1a1e',2.6,[min(e*.12,e*.82),y-5+i*6,min(e*.12,e*.82)+l*(.68-.14*rand(i+f+y)),y-5+i*6])};
 s(-216,60,1);s(-184,54,-1);s(-152,66,1);box(g,'#fffdf4',-9,-246,18,8);oval(g,'#86b048',-8,0,14,5);oval(g,'#5f8a3a',9,1,13,4)
}});
// Conifers: ragged, drooping tiers lit from the left. Tenths of a metre.
const TREE='17302a 20402f 2b523a 3b6845 54804e 769a5a 9db574 3a2a20 5c4430';
def('spruce',{w:92,h:214,ox:46,oy:210,pal:TREE,solid:.34,draw(g,f,u){
 const P=F(f/5),v=f%5,r=i=>rand(v*131+i*7+3),H=(206-(v%3)*8)*(1-P*.035),W=38+(v%4)*2.4+P*2,dip=a=>P*3.4*sqrt(max(0,1-a*a));
 line(g,'#3a2a20',6,[0,2,0,-24]);line(g,'#5c4430',2.4,[-1.4,2,-1.4,-20]);
 poly(g,'#20402f',[-W*.62,-14,-W*.3,-H*.55,0,-H,W*.3,-H*.55,W*.62,-14]);
 for(let i=0;i<19;i++){
  const p=i/18,y=-14-(H-26)*p**.93,w1=(W*(1-p)**.86+2.6)*(.86+.28*r(i));
  const m=7;
  for(let j=0;j<m;j++){const a=j/(m-1)*2-1,x=a*w1,dr=(6+9*(1-p))*(.5+abs(a)*.7),t=r(i*9+j);const v0=dip(a)*(1-p);poly(g,a>.35?(P>1?'#20402f':'#17302a'):a>-.2?(P?'#2b523a':'#20402f'):'#2b523a',[x*.2,y-13,x+3.4,y+dr*.5+t*4+v0,x-1.2,y+dr+t*5+v0,x*.62,y+dr*.42+v0])}
  if(u<4.6||i%3===0)for(let j=0;j<(u<4.6?5+P:2);j++){const a=-.96+j*.33,x=a*w1,y1=dip(a)*(1-p)*.8,dr=(5+8*(1-p))*(.45+abs(a)*.7),t=r(i*11+j+40);line(g,j<2+P?(t>.45-P*.1?'#769a5a':'#54804e'):j<4?(t>.5?'#3b6845':'#54804e'):'#3b6845',max(1.9,u*.6),[x*.30,y-8,x*.72,y-4+dr*.25+y1*.6,x*.96,y+dr*.7+t*3+y1]);if(j===0&&t>.35)line(g,'#9db574',max(1.4,u*.5),[x*.62,y-5+dr*.2,x*.92,y+dr*.55+t*3])}
 }
 line(g,'#3b6845',2.6,[0,-H+14,0,-H-3]);line(g,'#769a5a',1.4,[-1,-H+12,-1,-H-1])
}});
def('maple',{w:140,h:140,ox:70,oy:136,pal:'24402a 365a34 4c7540 68914d 8aab61 aec57e 3a2a20 5c4430 86684a',solid:.36,draw(g,f,u){
 const P=F(f/5),r=i=>rand((f%5)*71+i*13+1);if(P){g.translate(0,-P*3);g.scale(1+P*.04,1-P*.05)}poly(g,'#3a2a20',[-8,2,-5,-50,-20,-76,-14,-78,0,-58,16,-80,22,-76,6,-48,9,2]);poly(g,'#86684a',[-7,1,-4,-50,-1,-50,-1,1]);
 for(let i=0;i<34;i++){const a=r(i)*PI*2,q=sqrt(r(i+50)),x=cos(a)*46*q,y=-84+sin(a)*36*q;oval(g,'#24402a',x+3,y+5,15,12)}
 const bl=[];for(let i=0;i<40;i++){const a=r(i+90)*PI*2,q=sqrt(r(i+140)),x=cos(a)*46*q,y=-86+sin(a)*36*q;bl.push([x,y,(-x*.6-y-86)/60+P*.2])}bl.sort((a,b)=>a[2]-b[2]);
 for(const [x,y,l] of bl){const i=l>.62?4:l>.25?3:l>-.1?2:1,c=['#24402a','#365a34','#4c7540','#68914d','#8aab61','#aec57e'];oval(g,c[i],x,y,12,8.6);oval(g,c[min(5,i+1)],x-3,y-3,6.4,3.6)}
}});

const BAY=130,BAYS=18;
def('mast',{w:40,h:84,ox:12,oy:82,pal:'2c2f36 5a626c 8f98a0',solid:.3,draw(g,f,u){line(g,'#2c2f36',max(2,u*.8),[0,0,0,-78]);line(g,'#8f98a0',max(1,u*.4),[-1,-4,-1,-76]);line(g,'#5a626c',max(1.6,u*.6),[0,-70,24,-66]);line(g,'#5a626c',max(1.4,u*.5),[0,-58,24,-66])}});
// Yellow post coach on the valley road
def('bus',{w:132,h:46,ox:62,oy:42,pal:'17161c 2c2b34 5a5a64 9a9ca4 d8d6cf 9a6a08 d89a10 f5bc18 ffd84a fff0a0 24435e 3f7196 86b6d2 ffd98a fff1c0 c22f2c fffdf4',glow:[13,14],solid:.42,draw(g,f,u){
 const N=f>=NIGHT,gl=N?'#ffd98a':'#24435e',hi=N?'#fff1c0':'#86b6d2';box(g,'#17161c',-56,-8,114,4);
 poly(g,'#9a6a08',[-60,-5,-60,-32,-56,-36,50,-36,60,-28,62,-14,62,-5]);poly(g,'#d89a10',[-59,-8,-59,-31,-55,-35,50,-35,59,-27,61,-14,61,-8]);poly(g,'#f5bc18',[-59,-13,-59,-31,-55,-35,50,-35,59,-27,60,-15,60,-13]);box(g,'#ffd84a',-56,-34.4,106,3);line(g,'#fff0a0',1.4,[-54,-34.6,49,-34.6]);
 for(let i=0;i<7;i++){const x=-55+i*14;box(g,'#17161c',x-.8,-30,13.4,12.4);box(g,gl,x,-29,12,11);poly(g,hi,[x,-29,x+8,-29,x,-21]);if(!N&&i%3)oval(g,'#17161c',x+8,-20,2.2,2.6)}
 poly(g,'#17161c',[44,-31,51,-32,59,-25,60,-14,44,-14]);poly(g,gl,[46,-30,50,-30.6,57.6,-24.4,58.4,-16,46,-16]);poly(g,hi,[50,-30,57,-24,57.4,-20]);box(g,'#fffdf4',-59,-13.6,103,2);box(g,'#c22f2c',-60,-24,2.6,5);box(g,N?'#fff1c0':'#fffdf4',59,-13,3.4,3.6);box(g,'#9a9ca4',-60,-6.4,123,2);
 for(const x of [-36,36]){oval(g,'#17161c',x,-5,8.4,8.4);oval(g,'#5a5a64',x,-5,5,5);oval(g,'#d8d6cf',x,-5,2.6,2.6);const a=(f&3)*PI/8;line(g,'#17161c',1.4,[x-cos(a)*4.4,-5-sin(a)*4.4,x+cos(a)*4.4,-5+sin(a)*4.4])}
}});
def('gondola',{w:44,h:60,ox:22,oy:8,pal:'17161c 2c2b34 5a5a64 9a9ca4 6f1218 c8262a e64a40 f58a70 24435e 3f7196 86b6d2 ffd98a fff1c0 f7f2e6',glow:[11,12],solid:.4,draw(g,f,u){
 const N=f>=NIGHT;box(g,'#2c2b34',-9,-3,18,4);oval(g,'#9a9ca4',-6,-2,2.6,2.6);oval(g,'#9a9ca4',6,-2,2.6,2.6);line(g,'#5a5a64',3,[0,0,3,10,0,20]);
 poly(g,'#6f1218',[-17,22,17,22,20,30,19,50,15,52,-15,52,-19,50,-20,30]);poly(g,'#c8262a',[-16,23,15,23,17,30,16,50,-18,50,-19,30]);poly(g,'#e64a40',[-16,23,12,23,14,27,-18,27]);poly(g,'#17161c',[-18,29,18,29,18,41,-18,41]);
 for(const x of [-17,-5,7]){box(g,N?'#ffd98a':'#24435e',x,30,10.6,10);poly(g,N?'#fff1c0':'#86b6d2',[x,30,x+7,30,x,37])}box(g,'#f7f2e6',-18,43,35,2.4)
}});
def('pylon',{w:70,h:230,ox:35,oy:226,pal:'2c2f36 4a525c 747e88 a4aeb6 d4dade c8262a',solid:.3,draw(g,f,u){
 for(const s of [-1,1]){line(g,'#2c2f36',max(3,u),[s*17,2,s*4,-212]);line(g,s<0?'#a4aeb6':'#4a525c',max(1.6,u*.6),[s*17-1,2,s*4-1,-212])}for(let i=0;i<11;i++){const a=17-i*1.2,b=17-(i+1)*1.2,y=-i*19;line(g,'#747e88',max(1.5,u*.5),[-a,y,b,y-19]);line(g,'#4a525c',max(1.5,u*.5),[a,y,-b,y-19])}
 box(g,'#2c2f36',-30,-218,60,6);box(g,'#a4aeb6',-30,-219,60,2);for(const x of [-24,24])oval(g,'#747e88',x,-221,5,4)
}});
def('flag',{w:60,h:150,ox:10,oy:146,pal:'5c5f68 a4aeb6 fffdf4 9c1a20 d0282c e64a40 e0a52e',solid:.36,draw(g,f,u){
 line(g,'#5c5f68',3.4,[0,2,0,-140]);line(g,'#a4aeb6',1.4,[-.8,0,-.8,-140]);oval(g,'#e0a52e',0,-142,3,3);const v=x=>sin(x*.13-f*PI/3)*2.6*x/40;
 for(let x=2;x<42;x+=1){const y=-136+v(x),s=cos(x*.13-f*PI/3);box(g,s>.4?'#e64a40':s<-.5?'#9c1a20':'#d0282c',x,y,1.3,40);if(x>=9&&x<35)box(g,'#fffdf4',x,y+(x>=17.5&&x<26.5?7:15.5),1.3,x>=17.5&&x<26.5?26:9)}
}});
def('para',{w:110,h:104,ox:55,oy:98,pal:'17161c 2c2b34 5a6270 9c1a20 d0282c f07a50 a87a10 f5bc18 fff0a0 1f4f86 3f8fd0 a8dcf2 fffdf4 c98d64',solid:.32,draw(g,f,u){
 const c=[['#9c1a20','#d0282c','#f07a50'],['#a87a10','#f5bc18','#fff0a0'],['#1f4f86','#3f8fd0','#a8dcf2']][f%3];
 for(const x of [-46,-26,-8,10,28,46])line(g,'#5a6270',max(.7,u*.35),[x,-70-(1-(x/50)**2)*16,0,-16]);
 g.lineCap='butt';for(let i=0;i<10;i++){const a=-50+i*10,b=a+10,y=q=>-68-(1-(q/52)**2)*24,t=6+(1-((a+5)/54)**2)*8;poly(g,i%4===1?'#fffdf4':c[1],[a,y(a),b,y(b),b,y(b)+t,a,y(a)+t]);poly(g,c[2],[a,y(a),b,y(b),b,y(b)+3,a,y(a)+3]);line(g,c[0],max(1,u*.5),[b,y(b),b,y(b)+t])}
 line(g,'#2c2b34',7,[0,-16,-4,-5]);line(g,'#2c2b34',5,[-3,-5,9,-2]);line(g,c[1],6,[1,-16,-1,-8]);oval(g,'#c98d64',2,-19,3.4,3.4);oval(g,'#fffdf4',2,-21,4,3)
}});

// ---------------------------------------------------------------- meadow, 100 units = half a metre
const GRASS='33502f 41612f 547638 6b8a41 869d4e a3b05f c2c47c b09c5c';
def('grass',{w:150,h:104,ox:75,oy:96,pal:GRASS,solid:.24,draw(g,f,u){
 const v=F(f/5),b=((f%5)-1)*9,r=i=>rand(v*53+i*7+11);
 for(let i=0;i<14;i++)line(g,i%3?'#41612f':'#547638',max(5,u),[-66+r(i+60)*118,2-r(i+80)*9,-50+r(i+60)*118,1-r(i+80)*9]);
 for(let i=0;i<34;i++){
  const a=i/34,x=-62+r(i)*124,l=(26+r(i+30)*52)*(.8+.2*a),q=b*l/70+(r(i+60)-.5)*26,c=['#41612f','#547638','#547638','#6b8a41','#869d4e'][min(4,F(a*3.4+r(i+90)*1.6))];
  curve(g,c,max(3.4,u*.9),[x,0,x+q*.1,-l*.45,x+q*.4,-l*.8,x+q,-l]);if(i>24&&r(i+120)>.5)line(g,'#a3b05f',max(2.6,u*.8),[x+q*.7,-l*.86,x+q,-l])
 }
 if(v===3)for(let i=0;i<2;i++){const x=-30+i*44,q=b*1.35,l=86+r(i+150)*8;curve(g,'#869d4e',max(2.4,u*.7),[x,0,x+q*.1,-40,x+q*.5,-70,x+q,-l]);oval(g,'#b09c5c',x+q,-l,3.6,8,.2)}
}});
// The same tufts in a drier, sunnier turf
HEIGHT.grass2=104;WIDTH.grass2=150;S.define('grass2',{w:150,h:104,ox:75,oy:96,pal:'3f5630 566c34 6b813c 84964a a0a85a b7b46c c9bb7c a88f58',solid:.24,draw(g,f,u){
 const v=F(f/5)+4,b=((f%5)-1)*9,r=i=>rand(v*53+i*7+11);
 for(let i=0;i<14;i++)line(g,i%3?'#566c34':'#6b813c',max(5,u),[-66+r(i+60)*118,2-r(i+80)*9,-50+r(i+60)*118,1-r(i+80)*9]);
 for(let i=0;i<32;i++){const a=i/32,x=-62+r(i)*124,l=(24+r(i+30)*48)*(.8+.2*a),q=b*l/70+(r(i+60)-.5)*28;curve(g,['#566c34','#6b813c','#6b813c','#84964a','#a0a85a'][min(4,F(a*3.4+r(i+90)*1.6))],max(3.4,u*.9),[x,0,x+q*.1,-l*.45,x+q*.4,-l*.8,x+q,-l]);if(i>24&&r(i+120)>.5)line(g,'#b7b46c',max(2.6,u*.8),[x+q*.7,-l*.86,x+q,-l])}
}});
const stem=(g,x,y,b,l,u,c='#547638')=>{const q=b*l/72;curve(g,c,max(3,u*.6),[x,0,x+q*.1,-l*.4,x+q*.45,-l*.75,x+q,-l+y]);return [x+q,-l+y]};
const FLOW=(pal,draw,h=104,w=104)=>({w,h,ox:w/2,oy:h-5,pal:'33502f 41612f 547638 6b8a41 869d4e '+pal,solid:.3,draw(g,f,u){draw(g,F(f/5),((f%5)-1)*9,u,i=>rand(f/5*0+F(f/5)*61+i*7+3))}});
const leafy=(g,r,u,n0=6,l=26)=>{for(let i=0;i<n0;i++){const x=-24+r(i+70)*48,q=(r(i+80)-.5)*40;curve(g,i&1?'#41612f':'#6b8a41',max(6,u*.8),[x,0,x+q*.2,-l*.5,x+q*.6,-l*.9,x+q,-l*(.7+r(i+85)*.5)])}};
def('daisy',FLOW('8f98b0 c9d2de fffdf6 ffffff c07a10 f2b81c ffe46a',(g,v,b,u,r)=>{
 leafy(g,r,u);const m=2+v%2;for(let i=0;i<m;i++){const [x,y]=stem(g,-24+i*24+r(i)*8,0,b+i*2,62+r(i+9)*30,u),s=1.15+r(i+14)*.25,t=(r(i+20)-.5)*.5;
  g.save();g.translate(x,y);g.rotate(t);g.scale(s,s);oval(g,'#8f98b0',0,3,15,8);for(let k=0;k<11;k++){const a=k/11*PI*2;oval(g,k>5?'#fffdf6':'#c9d2de',cos(a)*9.6,sin(a)*5.6,6,2.8,a*.8)}for(let k=0;k<11;k++){const a=k/11*PI*2;if(k<7&&k>0)continue;oval(g,'#ffffff',cos(a)*9,sin(a)*5-.6,5,2,a*.8)}oval(g,'#c07a10',0,1.2,5.4,3.8);oval(g,'#f2b81c',0,-.2,5,3.2);oval(g,'#ffe46a',-1.4,-1.2,2.6,1.4);g.restore()}
}));
def('dandelion',FLOW('9a6206 dc9a10 ffc81e ffe45c fff6b0 c9ccc8 fffdf6',(g,v,b,u,r)=>{
 leafy(g,r,u,8,22);const m=2+v%2;for(let i=0;i<m;i++){const [x,y]=stem(g,-26+i*25+r(i)*8,0,b,44+r(i+9)*36,u,'#869d4e'),clock=v===2&&i===0;
  if(clock){oval(g,'#c9ccc8',x,y-2,12,12);for(let k=0;k<14;k++)oval(g,'#fffdf6',x+cos(k)*8.6,y-2+sin(k)*8.6,2.4,2.4);oval(g,'#9a6206',x,y,2.6,2.6);continue}
  poly(g,'#41612f',[x-6,y+3,x+6,y+3,x+2,y+10,x-2,y+10]);oval(g,'#9a6206',x,y+1,14.5,9);oval(g,'#dc9a10',x,y-1,14,8.4);for(let k=0;k<12;k++){const a=k/12*PI*2;line(g,k>5?'#ffe45c':'#ffc81e',2.8,[x+cos(a)*4,y-2+sin(a)*3,x+cos(a)*12.5,y-2+sin(a)*7.4])}oval(g,'#ffc81e',x,y-2.4,6,3.8);oval(g,'#fff6b0',x-2,y-4,3,1.6)}
}));
def('gentian',FLOW('10215e 1b3796 2a57d0 4f86f0 a8ccff fffdf6',(g,v,b,u,r)=>{
 leafy(g,r,u,9,30);for(let i=0;i<4;i++){const x0=-32+i*20+r(i)*8,l=38+r(i+9)*26,[x,y]=stem(g,x0,0,b*.6,l,u),t=(x0/60)+(r(i+3)-.5)*.3;g.save();g.translate(x,y);g.rotate(t);
  poly(g,'#10215e',[-4,17,4,17,9.5,-4,-9.5,-4]);poly(g,'#1b3796',[-4,16,1,16,3,-4,-8.6,-4]);poly(g,'#2a57d0',[-3,14,-1,14,-3,-4,-8,-4]);for(const [px,py,q] of [[-12,-7,-.5],[-5,-13,-.2],[4,-13,.25],[11,-7,.55]])oval(g,'#1b3796',px,py+1,5.4,6.4,q);for(const [px,py,q] of [[-12,-8,-.5],[-5,-13,-.2],[4,-13,.25],[11,-8,.55]]){oval(g,'#2a57d0',px,py,4.4,5.2,q);oval(g,'#4f86f0',px-1,py-1.4,2,3,q)}oval(g,'#10215e',0,-5,7.4,3.4);oval(g,'#a8ccff',0,-5,2.4,1.4);g.restore()}
}));
def('edelweiss',FLOW('7f8c86 b3bdb0 dfe3d2 f8f7ea ffffff a88a2a e6cf5a',(g,v,b,u,r)=>{
 for(let i=0;i<9;i++){const x=-28+r(i+70)*56,q=(r(i+80)-.5)*44;curve(g,i&1?'#7f8c86':'#b3bdb0',max(5,u*.7),[x,0,x+q*.2,-14,x+q*.6,-22,x+q,-26*(.7+r(i+85)*.5)])}
 for(let i=0;i<3;i++){const [x,y]=stem(g,-28+i*25+r(i)*8,0,b*.7,48+r(i+9)*30,u,'#7f8c86');g.save();g.translate(x,y);g.rotate((r(i+5)-.5)*.6);const s=1.2+r(i+2)*.2;g.scale(s,s*.74);for(let k=0;k<8;k++){const a=k/8*PI*2+.2,l=k&1?13:17;oval(g,'#7f8c86',cos(a)*l*.58,sin(a)*l*.58+2.4,l*.52,4.2,a);}for(let k=0;k<8;k++){const a=k/8*PI*2+.2,l=k&1?13:17;oval(g,k>3?'#ffffff':'#dfe3d2',cos(a)*l*.58,sin(a)*l*.58,l*.5,3.6,a);oval(g,'#f8f7ea',cos(a)*l*.5,sin(a)*l*.5-.6,l*.3,1.8,a)}for(const [px,py] of [[0,-3],[-4,0],[4,0],[-2,3.4],[2.4,3.4]]){oval(g,'#a88a2a',px,py+.8,2.7,2.7);oval(g,'#e6cf5a',px,py,2.2,2.1)}g.restore()}
}));
def('alpenrose',{w:170,h:118,ox:85,oy:112,pal:'16301f 24502a 38703a 5c9446 8cb95a 7a1640 b8285a e24a78 f58aa8 ffd0da 4a3428',solid:.32,draw(g,f,u){
 const v=F(f/5),b=((f%5)-1)*1.6,r=i=>rand(v*47+i*11+2);for(let i=0;i<8;i++)line(g,'#4a3428',4,[(r(i)-.5)*30,0,(r(i)-.5)*110,-50]);
 for(let i=0;i<46;i++){const a=r(i)*PI,q=sqrt(r(i+50)),x=cos(a)*66*q,y=-12-sin(a)*64*q;oval(g,y>-34||x>28?'#16301f':'#24502a',x,y,14,9.6)}
 for(let i=0;i<60;i++){const a=r(i+100)*PI,q=sqrt(r(i+160)),x=cos(a)*68*q+b,y=-14-sin(a)*68*q,l=-x*.4-y;oval(g,l>62?'#8cb95a':l>36?'#5c9446':'#38703a',x,y,7,3,(r(i+220)-.5)*2)}
 for(let i=0;i<11;i++){const a=.22+r(i+300)*2.7,q=.45+.55*r(i+320),x=cos(a)*62*q+b*1.6,y=-18-sin(a)*70*q;oval(g,'#7a1640',x+1,y+3,12,9);for(let k=0;k<6;k++)oval(g,k<2?'#b8285a':'#e24a78',x-7+k%3*7,y-3+F(k/3)*6-(k%3===1?3:0),5.4,4.8);oval(g,'#f58aa8',x-5,y-5,4,3.2);oval(g,'#f58aa8',x+3,y-6,3.6,2.8);oval(g,'#ffd0da',x-5,y-6,1.8,1.4)}
}});
def('boulder',{w:150,h:92,ox:75,oy:84,pal:'55565e 63646b 797a7e 93938f aaa9a1 bebcb0 e9e4d6 7c8a3c 5a6e34',solid:.42,draw(g,f,u){
 const r=i=>rand(f*43+i*9+6),a=r(0)*14,b=r(1)*12;poly(g,'#55565e',[-66,4,-60,-28,-40,-56-a,-6,-72-b,34,-60-a,58,-30,68,4]);poly(g,'#797a7e',[-64,2,-58,-28,-39,-54-a,-6,-70-b,14,-40,8,2]);poly(g,'#93938f',[-58,-4,-56,-28,-38,-53-a,-6,-69-b,2,-46,-20,-24,-26,-2]);poly(g,'#aaa9a1',[-52,-28,-37,-52-a,-6,-68-b,-8,-52,-30,-34]);poly(g,'#bebcb0',[-38,-46-a,-34,-54-a,-6,-68-b,-10,-60-b]);poly(g,'#63646b',[-6,-70-b,34,-59-a,56,-30,40,-20,20,-36]);
 for(let i=0;i<9;i++){const x=-44+r(i+10)*88,y=-8-r(i+20)*34;line(g,i&1?'#55565e':'#63646b',max(2,u*.6),[x,y,x+10*r(i+30),y-10])}for(let i=0;i<4;i++)oval(g,i&1?'#7c8a3c':'#5a6e34',-34+r(i+40)*40,-30-r(i+50)*26,7,3);for(let i=0;i<7;i++)oval(g,i&1?'#7c8a3c':'#5a6e34',-62+i*20,2,11,4)
}});
def('butterfly',{w:30,h:26,ox:15,oy:14,pal:'2a1a14 c8501c ff9a2c fff0c0 2a57d0 8cc0ff fffdf6',solid:.3,draw(g,f,u){
 const c=F(f/2),o=f&1,[a,b]=[['#c8501c','#ff9a2c'],['#2a57d0','#8cc0ff'],['#fff0c0','#fffdf6']][c%3];if(o){poly(g,a,[0,0,-9,-10,-12,-2]);poly(g,b,[1,0,8,-12,12,-3]);poly(g,a,[0,1,-7,9,-2,8]);poly(g,b,[1,1,8,8,3,9])}else{poly(g,a,[0,0,-4,-12,4,-11]);poly(g,b,[1,0,1,-12,6,-9])}line(g,'#2a1a14',2.4,[-2,3,3,-3])
}});

// ================================================================ world layout
// d: 0-60 river meadow · 130 railway · 1 km valley river with villages · 1.8 km trough walls and
// waterfalls · 5-18 km high Alps with reservoir, horn and glacier · 19-30 km long lakes ·
// 30-46 km midland · 46-64 km Jura · beyond: plains, the Alpine arc, Po plain, sea.
const RIDGE=(v,s)=>{v=abs(v)*s;return v>1?0:1-v};
const rot=(x,d,l,s)=>n(x*.8+d*.6+s,d*.8-x*.6-s,l);
// near and far shoreline, cached every quarter metre
const bankKey=new Int32Array(8192).fill(-2147483648),bankN=new Float32Array(8192),bankF=new Float32Array(8192);
function bankAt(i){
 const p=i&8191;if(bankKey[p]===i)return p;
 const x=i*.25;bankKey[p]=i;
 bankN[p]=max(10,min(35,25+15*n(x+40,3,92)+3.6*n(x,9,21)+1.1*n(x,5,5.2)+.4*n(x,7,1.7)));
 bankF[p]=min(48.6,44+4.4*n(x,77,60)+1.6*n(x,5,13)+.5*n(x,2,3));
 return p
}
const nearBank=x=>bankN[bankAt(F(x*4))],farBank=x=>bankF[bankAt(F(x*4))];
const ROAD=[98.6,102.8];

// Side valleys, each spanned by a viaduct; hillsides with the open line between them.
const V=560,HALF=BAY*BAYS/20,gapAt=i=>i<-2?-1e7:i===-2?-1250:i*V+30+(i?(rand(i*7+1)-.5)*80:0),TRACK=130;
function hillside(x,d){
 const i=R((x-30)/V),u=abs(x-gapAt(i)),wide=max(0,d-134)*.10,r=5*n(x,d,11)+7*n(x,d,31);
 return sm(HALF-5+wide,HALF+20+wide*1.5,u+r*sm(70,80,abs(d-TRACK)+72))
}
const tunnel=i=>i>0&&i&1?[gapAt(i)+V*.5-34,gapAt(i)+V*.5+34]:null;
// Two more stretches of the line, deeper in the valley: [depth, rail level, period, scale, offset]
const LINES=[[470,46,1250,1.45,420],[1560,112,2900,2.1,900]],arcAt=(q,i)=>i*q[2]+q[4]+(rand(i*17+q[0])-.5)*q[2]*.16;
function onLine(x,d,e){
 for(const q of LINES){const v=abs(d-q[0]),R1=q[0]<900?95:210;if(v>R1)continue;const c=arcAt(q,R((x-q[4])/q[2])),half=117*q[3],u=abs(x-c)+9*n(x,d,40),s=sm(half-6,half+34*q[3],u);e=mix(mix(q[1]-12.2*q[3]+v*.05,q[1],s),e,max(sm(5*q[3],R1,v+14*n(x,d,60)),sm(half+90,half+330,u)))}
 return e
}
const valley=x=>1070+215*sin(x/205+1.5*n(x,1,1100))+120*n(x,5,700),across=(x,d)=>{const v=valley(x),q=(valley(x+6)-v)/6;return abs(d-v)/sqrt(1+q*q)};
// Trough walls with a waterfall.
const CL=2300,cliffAt=i=>i===-1?[-1000,1640,980,340]:[i*CL+260+(i?(rand(i*11+3)-.5)*700:0),1850+rand(i*13+1)*350,700+rand(i*17)*260,150+rand(i*19+2)*45];
function cliff(x,d){
 if(d<1500||d>4400)return 0;let e=0;const c=R((x-260)/CL);
 for(let i=c-1;i<=c+1;i++){const q=cliffAt(i),u=abs(x-q[0]),face=q[1]+90*n(x,1,310)+34*n(x,3,74)+.00016*u*u*1.2,s=1-sm(q[2]*.62,q[2],u+110*n(x,d,240));if(s>0)e=max(e,s*q[3]*(.62*sm(face,face+26,d+13*n(x,d,34))+.38*sm(face+46,face+78,d+16*n(x+9,d,41)))*(1-sm(2500,3600,d)*.55)*sm(4400,3200,d))}
 return e
}
// High Alps -------------------------------------------------------------
const HP=30000,HD=12100;
const hornAt=i=>i*HP+2150+(i?(rand(i*5+3)-.5)*3000:0);
// Four ridges: Furggen (left), Hörnli (towards the viewer), Zmutt (right), Lion (behind).
const RG=[[-.985,.17,1.34],[.34,-.940,1.02],[.97,.24,1.00],[-.10,.995,1.05]];
// Height over scaled distance: a steep crooked head, the shoulder, the great faces, long skirts.
const HQ=[0,1, .025,.975, .065,.90, .13,.79, .20,.73, .34,.555, .50,.385, .70,.255, 1,.145, 1.5,.05, 2.2,0];
const hornProfile=q=>{for(let i=2;i<HQ.length;i+=2)if(q<HQ[i])return HQ[i-1]+(HQ[i+1]-HQ[i-1])*(q-HQ[i-2])/(HQ[i]-HQ[i-2]);return 0};
const hornLean=q=>{const v=max(0,1-q*1.7);return 470*v*v};
// The four faces carry one picture in (x, altitude): ribs and couloirs run down from the summit,
// snow lies on dipping ledges, the edge between the bright east and the dark north face is sharp.
const HX=220,HY=142,hornArt=new Uint8Array(HX*HY);let hornReady=false;
function bakeHorn(){
 hornReady=true;const H=2820;
 for(let j=0;j<HY;j++){
  const al=j*20,z1=al/H;let q=0;while(q<2.2&&hornProfile(q)>z1)q+=.004;
  const lean=hornLean(q),r=q*H,rx=.34*r/1.02-lean+26*n(al,5,170)+14*n(al,9,60),lx=-.985*r/1.34-lean,zx=.97*r/1.0-lean;
  for(let i=0;i<HX;i++){
   const hu=(i-HX/2)*20,east=hu<rx,s=east?(rx-hu)/max(60,rx-lx):(hu-rx)/max(60,zx-rx),slant=east?hu*.30:-hu*.26;
   // s fans out from the summit, so ribs follow the ridges
   const rib=n(s*7.5+3,al*.0016+(east?0:50),1)+.45*n(s*17+9,al*.0034+(east?7:60),1),led=n(hu*.16+90,al+slant,62)+.55*n(hu*.3,al+slant*1.2+500,27),blot=n(hu,al,190);
   let m,l;
   if(east){
    const snow=led*.95+blot*.55-rib*.45-.40+.52*sm(.52,.30,z1)-.30*sm(.72,.95,z1);
    if(s<.05&&n(al,31,46)>-.25){m=M_.snow2;l=9}
    else if(snow>0){m=snow>.12?M_.snow2:M_.snow1;l=8}
    else{m=rib+.4*led>.22?M_.rock2:rib>-.32?M_.rock1:M_.rock0;l=9+1.6*rib}
   }else{
    const snow=led*.55+blot*.45-rib*.95-.42+.42*sm(.46,.26,z1)-.2*sm(.7,.95,z1);
    if(s<.06){m=M_.rock0;l=2}
    else if(snow>0){m=M_.snow0;l=snow>.2?7:5}
    else{m=rib>.30?M_.rock1:M_.rock0;l=rib>-.1?5:3}
   }
   hornArt[j*HX+i]=m<<0;hornTone[j*HX+i]=max(0,min(15,R(l)))
  }
 }
}
const hornTone=new Uint8Array(HX*HY);
let hornFace=0;
function hornDrop(u,v){
 for(let k=0;k<4;k++){const a=RG[k],b=RG[(k+1)&3],q=a[0]*b[1]-a[1]*b[0],s=(u*b[1]-v*b[0])/q,t=(a[0]*v-a[1]*u)/q;if(s>=0&&t>=0){hornFace=k;return s*a[2]+t*b[2]}}
 return 0
}
function horn(x,d){
 const i=R((x-2150)/HP),X0=hornAt(i),H=2820;let u=x-X0,v=d-HD;if(abs(u)>4200||abs(v)>4200)return 0;
 const big=.55*n(x,d,560)+.3*n(x,d,210)+.18*n(x,d,90);
 let q=hornDrop(u,v)/H;u+=hornLean(q); // the crooked tip leans left
 q=hornDrop(u,v)/H;q+=.062*big*sm(.03,.4,q);{const v=sat((q-.10)/.46),c=sin(PI*v)*sat(abs(u)/(abs(d-HD)*.8+200));q+=u>0?-.060*c+.030*sin(PI*2*v)*c:.050*c}
 return H*hornProfile(q)
}
const iceAt=i=>i*HP+8600+(i?(rand(i*9+4)-.5)*4000:0);
const icePath=(x0,d)=>x0+1250*sin((d-8300)/7000*PI*2)*(1-.35*sm(12500,16500,d))+(d-12000)*.10;
const iceHalf=d=>(120+520*sm(8500,9700,d))*(1+2.6*sm(15000,17600,d));
const iceTop=d=>330+(d-8400)*.155+max(0,d-17700)*.09;
// The margin of the ice wanders: iceU is the crooked distance from its middle, iceW half its width.
let iceU=0,iceW=1;
function ice(x,d){
 const x0=iceAt(R((x-8600)/HP));iceW=iceHalf(d);
 iceU=x-icePath(x0,d)+(120*n(x,d,1350)+62*n(x+900,d,460)+26*n(x,d+300,165))*sm(8300,9400,d);return x0
}
// Behind the firn basin stand Jungfrau, the saddle of the Jungfraujoch, Mönch and the darker Eiger.
const JOCH=[[-3000,20900,3760,4300],[850,21000,3560,3300],[4300,21700,3500,3500]];let eiger=false;
function jung(x,d){
 eiger=false;if(d<15000||d>29000)return 0;
 const X0=icePath(iceAt(R((x-8600)/HP)),18500),u0=x-X0;if(u0<-8600||u0>9200)return 0;
 const b=n(x,d,900),c=n(x,d,330),u=u0+260*n(x,d,1700)+90*n(x+9,d,560),v0=d+260*n(x+3e3,d,1700);let e=0;
 const s_=sm(-5600,-3200,u0)*sm(6400,4300,u0),k=abs(v0-20450-.2*max(0,u0));
 e=s_*(2560+80*b+50*c)*max(0,1-k/4200)**1.2; // the ridge that joins them; its lowest point is the Joch
 for(let i=0;i<3;i++){
  const q=JOCH[i],dx=u-q[0],dd=(v0-q[1])*.82,r=sqrt(dx*dx+dd*dd),v=r/q[3]*mix(.90,1.22,sm(-700,700,i===2?-dx:dx));if(v>1.35)continue;
  const rib=.5+.5*cos((i===1?5:6)*Math.atan2(dd,dx)+i*2.1+1.3*b),p=q[2]*(max(0,1-v*.76)**1.10*(.86+.14*rib*sm(.05,.45,v)+.14*sm(.22,0,v))+.075*rib*sm(.12,.28,v)*sm(.7,.40,v))*(.95+.07*b+.05*c);
  if(p>e){e=p;eiger=i===2&&v<.95}
 }
 return e*sm(15000,17200,d)*sm(29000,26000,d)
}
const damAt=i=>[i*HP+5200+(i?(rand(i*3+8)-.5)*3000:0),6350];
const DAML=360;
function basinOf(x,d){const q=damAt(R((x-5200)/HP)),u=(x-q[0])/1750,v=(d-q[1]-620-.00006*(x-q[0])**2)/560;return sqrt(u*u+v*v)*(1+.0)+.16*n(x,d,620)+.07*n(x,d,200)}
function alpine(x,d){
 const wx=x+1300*n(x,d,6100)+260*n(x+77,d,1500),wd=d+1100*n(x+5e3,d,5300)+240*n(x,d+99,1400);
 const a=RIDGE(rot(wx,wd,4700,0),1.75),b=RIDGE(rot(wx,wd,2100,900),1.7),c=RIDGE(rot(wx,wd,860,300),1.6),e=RIDGE(rot(wx,wd,330,70),1.6);
 const env=min(.150*d,2350)*(1-.62*sm(16500,20500,d));
 return env*(.10+.52*a*a+.30*a*b+.19*b*c*(.35+a)+.075*c*e*(.3+a)+.02*e)
}
function high(x,d){
 let h=alpine(x,d);
 if(d>5200&&d<9600){const u=abs(x-icePath(iceAt(R((x-8600)/HP)),max(d,8300)));if(u<2600)h=mix(h,h*.38+(d-5200)*.02,sm(2600,700,u)*sm(5200,6800,d)*sm(9600,8500,d))}
 const p=horn(x,d);
 if(p>0){const r=sqrt((x-hornAt(R((x-2150)/HP)))**2+((d-HD)*1.1)**2);h*=.42+.58*sm(1500,4600,r);h=max(h,p+.10*h)}
 if(d>8200&&d<20200){
  const before=h;ice(x,d);const w=iceW,t=abs(iceU),o=t-w;
  if(o<2600){
   // valley sides with gullies instead of a cut, and a rubble ridge along the ice
   const top=iceTop(d)+26*(1-min(1,t/w)**2)+5*n(x,d,130);
   if(o<0)h=top;else{const steep_=.52+.26*n(x,d,620)+.16*n(x,d,190),side=max(min(h,top+16+o*steep_),top+o*.15);h=mix(side,h,sm(450,2600,o))+sm(15600,14600,d)*(17+12*n(x,d,240))*max(0,1-abs(o-85)/80)}
   h=mix(before,h,sm(8200,8900,d)*sm(20200,19300,d))
  }
 }
 if(d>5000&&d<8600){
  const e=basinOf(x,d);if(e<2.3){
   const q=damAt(R((x-5200)/HP)),u=x-q[0],front=q[1]+60+.00020*u*u;
   if(e<1)h=DAML;else h=mix(max(DAML+(e-1)*430,h*.9),h,sm(1.15,2.3,e));
   if(d<front+330){const v=sm(-420,-150,-abs(u)),low=150+abs(u)*.34;h=mix(h,d<front?min(h,low+max(0,(front-d))*-.05):DAML+4,v)}
  }
 }
 return h
}
// Long lakes among the forealps ------------------------------------------
const LC=25000;
const seg=(x,d,a,b,c,e)=>{const u=c-a,v=e-b,t=sat(((x-a)*u+(d-b)*v)/(u*u+v*v));return sqrt((x-a-u*t)**2+(d-b-v*t)**2)};
const lakesNear=new Map();
function lakeSet(i){let q=lakesNear.get(i);if(!q){const c=i*LC+(i?(rand(i*7+2)-.5)*3500:1500),r=k=>rand(i*31+k);
 q=i&1?[[c-9300,23600+r(1)*1200,c-1500,25400,1050],[c-1500,25400,c+4200,23300,900],[c+300,25200,c+2600,28900,700],[c+4200,23300,c+8600,26300,760]]
 :[[c-9000,24600+r(2)*900,c+1500,22800,1250],[c+1500,22800,c+8200,24800,1000],[c-8200,28400,c-1500,28900,620]];lakesNear.set(i,q)}return q}
function lakeDist(x,d){
 if(d<20500||d>31500)return 9e3;let e=9e3;const c=R((x-1500)/LC);
 for(let i=c-1;i<=c+1;i++)for(const q of lakeSet(i))e=min(e,seg(x,d,q[0],q[1],q[2],q[3])-q[4]);
 return e+330*n(x,d,2300)+130*n(x,d,800)+50*n(x,d,300)
}
function forealps(x,d){
 const wx=x+1700*n(x,d,8000),wd=d+1300*n(x+4e3,d,7000),a=RIDGE(rot(wx,wd,5600,40),1.7),b=RIDGE(rot(wx,wd,2300,500),1.6),c=RIDGE(rot(wx,wd,900,60),1.5);
 return (1500-1000*sm(21000,31500,d))*(.10+.55*a*a+.28*a*b+.12*b*c)*sm(33500,28500,d)
}
// Midland and Jura -------------------------------------------------------
const rolling=(x,d)=>max(0,55+75*n(x,d,3600)+34*n(x,d,1300));
function jura(x,d){
 const q=(d+2300*n(x,9,21000)+800*n(x,d,6000)-47200)/4300;if(q<-.6||q>4.2)return 0;
 const i=F(q),v=q-i,amp=(1020-150*i)*(.62+.55*n(x,i*7,15000))*sm(-.4,.2,q)*sm(4.2,3.1,q),cut=RIDGE(n(x,i*31+3,8200),5.5);
 return max(0,amp*(sin(PI*v)**1.3)*(1-.75*cut)*(1+.10*n(x,d,1500)))
}
const jlake=(x,d)=>{const c=R((x+8000)/52000)*52000-8000;return seg(x,d,c-13500,45300,c+12500,46100)-1500+500*n(x,d,3600)+170*n(x,d,1100)};
// The whole arc ------------------------------------------------------------
const spine=x=>136000+66000*(1-cos((x+75000)/560000*PI*2)),slopeAt=x=>66000/560000*PI*2*sin((x+75000)/560000*PI*2);
const arcQ=(x,d)=>(d-spine(x))/sqrt(1+slopeAt(x)**2);
const coast=x=>272000+24000*n(x,3,130000)+7000*n(x,8,28000)-20000*Math.exp(-(((mod(x+90000,560000)-280000)/60000)**2));
function arc(x,d,q){
 const b=sm(-56000,-17000,q+9000*n(x,d,24000))*sm(43000,15000,q+7000*n(x+9,d,17000));if(b<=0)return 0;
 const wx=x+6000*n(x,d,33000),wd=d+6000*n(x+3e4,d,29000),a=RIDGE(rot(wx,wd,17500,0),1.7),c=RIDGE(rot(wx,wd,7600,4e3),1.6),e=RIDGE(rot(wx,wd,3300,1e3),1.5);
 const trench=1-.72*RIDGE((q+9000+5200*n(x,2,60000))/5200,1)*sm(-.35,.1,n(x,5,90000));
 return b*(300+3300*(.12+.50*a*a+.34*a*c+.16*c*e))*trench
}
const corsica=(x,d)=>{const c=R((x-30000)/430000)*430000+30000,u=(x-c)/27000,v=(d-372000)/46000;return 1-sqrt(u*u+v*v)+.34*n(x,d,22000)+.14*n(x,d,8000)};
function far(x,d){
 if(d>coast(x)){const e=corsica(x,d);return e>0?1900*e*(.4+.8*RIDGE(rot(x,d,14000,5),1.5)):0}
 const q=arcQ(x,d),h=arc(x,d,q),shore=coast(x)-d,ap=sm(0,9000,shore)*sm(42000,16000,shore)*sm(15000,40000,q)*1050*(.25+RIDGE(rot(x,d,15000,77),1.6)*(.4+.6*RIDGE(rot(x,d,6000,7),1.5)));
 return max(h,ap,90+70*n(x,d,9000))*sm(0,5000,shore)
}
// Foothills that stay below the peaks for a low eye ------------------------
function near(x,d){
 const k=hillside(x,d);let e;
 const RL=railE(x),bank=(RL-.7)*sm(106,125,d+3.2*n(x,d,7)*(1-k*0))+.7*sm(126.5,128.5,d);
 const roll=.050+.032*n(x,d*.8,900)+.02*n(x+300,d,340)+.008*n(x,d,110);
 const g=(d*roll+4*n(x,d,60)*sm(160,400,d));
 const up=RL+max(0,d-136)*(.070+.05*n(x,3,170)+.03*n(x,d,60))+2.2*n(x,d,21)*sm(137,155,d);
 const hill=d<136?bank:min(up,max(RL,d*(.088+.022*n(x,d,190))));
 const floor_=.4*sm(60,72,d)+max(0,d-100)*.022*(1+.6*n(x,d,140))+1.4*n(x,d,30)*sm(100,150,d);
 e=d<900?mix(mix(floor_,hill,k),g,sm(300,860,d)):g;
 if(d>111&&d<192){const i=F((x-30)/V),q=tunnel(i);if(q){const u=abs(x-(q[0]+q[1])*.5)+2.4*n(x,d,9);if(u<46)e+=(9.5+3*n(x,d,13))*sm(44,33,u)*sm(114,128,d+2*n(x,d,6))*(1-sm(150,190,d))}}
 // the rock that hides the Gotthard tunnel
 if(d>104&&d<420){const v=abs(x-(ROCK[0]+ROCK[1])*.5)+2.0*n(x,d,9);if(v<106)e+=(15+3*n(x,d,17)+2.5*n(x,d,6))*sm(102,96,v)*sm(110,126,d+3*n(x,d,8))*(1-sm(210,420,d))}
 // the broad main valley with its river
 if(d>560&&d<2100){const q=across(x,d);e=mix(24+.010*q,e,sm(70,430,q))}
 e+=cliff(x,d);
 if(d>370&&d<1780)e=onLine(x,d,e);
 return max(0,e)
}
function alpHeight(x,d){
 if(d<3400)return near(x,plan(x,d));
 if(d<6400){const f=sm(3400,6400,d+500*n(x,d,900)),q=damAt(R((x-5200)/HP));return f<=0?near(x,d):mix(f<1?near(x,d):0,high(x,d),d>5000&&abs(x-q[0])<2300?max(f,sm(5000,5700,d)):f)}
 if(d<18500){const e=high(x,d);return d<16000?e:max(e,forealps(x,d)*sm(16000,18500,d))}
 if(d<33500){const l=lakeDist(x,d);let e=forealps(x,d);if(d<21500)e=max(e,high(x,d)*sm(21500,18500,d));e=max(e,rolling(x,d)*sm(27000,33000,d));return l<0?0:e*sm(-60,1500,l)+14*sm(0,60,l)}
 if(d<66000){const l=d>42000&&d<49000?jlake(x,d):9e3;return l<0?0:max(rolling(x,d),jura(x,d))*sm(-60,700,l)}
 return far(x,d)
}
// A ceiling for the ground at every distance: hidden strips are never sampled.
const ceiling=d=>d<58?2:d<1500?24+d*.16+26:d<4700?d*.13+300:d<15000?min(2800,d*.23+260):d<41000?4100:d<66000?1250:3900;
// ================================================================ the journey
// Old Alps coordinates stay as they are; the flight starts far to the west and works its way in:
// Bern · Mittelland · lake and foothills · Gotthard valley · tunnel rock · high Alps from x = -130.
const START=-6000,LEAD=5.2,ROCK=[-330,-130];
const railD=x=>99+12*sin((x-START)/105+.6)+3*sin((x-START)/61);
// Viaduct spans of the near line between two points.
const spans=(xa,xb)=>{const a=[];for(let i=max(-2,F((xa-30)/V)-1);i<=(xb-30)/V+1;i++){const c=gapAt(i);if(c+HALF>xa&&c-HALF<xb)a.push([c-HALF,c+HALF])}return a};
const railE=x=>{const u=x-START;return 4-2.7*sm(2350,2800,u)*(1-sm(3950,4300,u))+5*sm(4000,4600,u)};
// The valley floor was laid out for a straight line at 130 m; these map real depth to that plan and back.
const plan=(x,d)=>{if(d<=48||d>=640)return d;const T=railD(x);return d<T?48+(d-48)*82/(T-48):d+(130-T)*(1-sm(T,640,d))};
const real=(x,p)=>{if(p<=48||p>=640)return p;const T=railD(x);if(p<130)return 48+(p-48)*(T-48)/82;let d=p-(130-T);for(let i=0;i<4;i++)d=p-(130-T)*(1-sm(T,640,d));return d};
const bernAt=(x,d)=>(1-sm(980,1400,x-START+.12*(d-300)))*(1-sm(1500,2700,d+300*n(x,d,900)));
// Signed distance to the lake shore, negative on the water.
function lakeEdge(x,d){
 const u=x-START;if(u<2300||u>4500||d<100||d>1500)return 999;
 return max(railD(x)+34+9*n(x,9,60)-d,d-(1010+210*n(x,3,720)+60*n(x,8,190)),2640+.10*d+70*n(x,d,240)-u,u-(4010-.12*d+80*n(x,d,260)))
}
const alpW=(x,d)=>{const s=sm(3000,9500,d);return sm(mix(-2060,-3500,s),mix(-1560,-300,s),x+260*n(x,d,700))};
// The Bernese Alps as seen from the lowlands: three white peaks in a long serrated range.
const TRIO=[[-8300,22600,3150,2500],[-6150,23200,3500,2500],[-3900,24200,3750,3300],[-300,25200,3200,3000],[-11600,24500,3000,3200],[-15500,25500,2900,3600]];
function chain(x,d){
 const side=1-sm(4000,15000,x);if(d<15000||d>41000||side<=0)return 0;
 const wx=x+1500*n(x,d,7000),wd=d+1300*n(x+5e3,d,6000),a=RIDGE(rot(wx,wd,5200,11),1.7),b=RIDGE(rot(wx,wd,2300,700),1.65),c=RIDGE(rot(wx,wd,950,90),1.5);
 let e=2500*(.10+.52*a*a+.32*a*b+.16*b*c)*sm(15000,22500,d);
 for(let i=0;i<TRIO.length;i++){
  // broad crooked massifs: ribs run out from the summit, one flank is steeper, shoulders break the line
  const q=TRIO[i],dx=x-q[0]+330*n(x,d,1900)+70*n(x+9,d,700),dd=(d-q[1])*.8+330*n(x+3e3,d,1900),r=sqrt(dx*dx+dd*dd),v=r/q[3]*mix(.88,1.28,sm(-700,700,i&1?dx:-dx));if(v>=1.5)continue;
  const rib=.5+.5*cos((i&1?5:6)*Math.atan2(dd,dx)+i*1.7+1.6*n(x,d,2100)),sh=.10*sm(.12,.24,v)*sm(.52,.34,v);
  e=max(e,q[2]*(max(0,1-v*.74)**1.42*(.80+.20*rib*sm(.05,.45,v)+.20*sm(.30,0,v))+sh*rib)*(.93+.09*b+.05*c)+.18*e)
 }
 return e*sm(41000,32000,d)*side
}
function lowland(x,d){
 const u=x-START,T=railD(x),E=railE(x);
 if(d<T+9)return .4*sm(60,68,d)+(E-.8)*sm(T-13,T-4,d+1.6*n(x,d,7));
 const r=d-T-9,bern=bernAt(x,d);
 let e=E-.4+.014*r+(5*n(x,d,250)+2*n(x,d,80))*sm(15,240,r)+14*max(0,n(x,d,620)+.2)*sm(120,520,r);
 if(bern>0){
  // flat terraces for the old rows; one open slope up to the wall below the parliament
  const rows_=E-.4+(24.6-E)*(.34*sm(150,160,d)+.33*sm(222,233,d)+.33*sm(298,312,d)),lawn=E-.4+8*sm(130,335,d)+(16.6-E+.4)*sm(344,347,d);
  e=mix(e,mix(rows_,lawn,sm(150,186,u)*sm(512,474,u))+7*n(x,d,340)*sm(620,1200,d),bern)
 }
 const g=((x-START-1650)/1700)**2+((d-3500)/1050)**2;if(g<1)e+=250*(1-g)**1.5*(1+.16*n(x,d,420));
 if(d>900){
  const s=sm(900,4200,d),q=.62*n(x+260*n(x,d,900),d,2300)+.30*n(x,d,880)+.10*n(x,d,300);e+=s*min(330,30+.032*d)*max(0,q+.30);
  const fa=sm(2300,4700,u+(d-2500)*.12)*sm(1150,3300,d);
  if(fa>0){const wx=x+500*n(x,d,2500),wd=d+420*n(x+3e3,d,2100),a=RIDGE(rot(wx,wd,3300,21),1.7),b=RIDGE(rot(wx,wd,1450,310),1.65),c=RIDGE(rot(wx,wd,560,70),1.5);e+=fa*min(1150,(d-900)*.21)*(.10+.56*a*a+.28*a*b+.13*b*c)*(1-.6*sm(15000,22000,d))}
 }
 const l=lakeEdge(x,d);if(l<150)e=l<0?.5:mix(.5+.05*l,e,sm(6,150,l));
 return max(e,chain(x,d))
}
const crown=(x,d,cs,T)=>{const i=F(x/cs),j=F(d/cs),s=i*157+j*8111,ox=(i+.5+.28*(rand(s)-.5))*cs-x,od=(j+.5+.28*(rand(s+1)-.5))*cs-d,r=sqrt(ox*ox+od*od*.8)/(cs*.56);
 out3[0]=rand(s+3)>.62?M_.forest2:rand(s+4)>.4?M_.forest1:M_.forest0;out3[1]=6.4+(ox>0?2.6:-2.2)*sm(0,.5,r)+2.6*(1-r)+(rand(s+5)-.5)*2;out3[2]=max(2,T*(.72+.5*rand(s+2))*(1-r))};
function lowSurface(x,d,e,gx,gd){
 const steep=sqrt(gx*gx+gd*gd),lit=-gx*1.45+gd*.55,sun=lit/(.42+abs(lit)),px=d/546,T=railD(x),u=x-START,p=plan(x,d);
 const a=n(x,d,240),b=n(x+77,d,62),c=n(x,d,17);let m=M_.meadow1,l=7.4+4*sun,up=0;const put3=(m_,l_,u_=0)=>{out3[0]=m_;out3[1]=l_;out3[2]=u_};
 if(d<T+10){
  const g1=turf[(R(d*13)&255)*256+(R(x*5.2)&255)],g2=turf[(R(d*2.9)&255)*256+(R(x*1.5)&255)],v=g2+g1*.4;m=v>3.2?M_.meadow3:v>.9?M_.meadow2:v>-2.2?M_.meadow1:M_.meadow0;l=6.4+(g1+g2)*.6;
  if(p>ROAD[0]&&p<ROAD[1])m=p<ROAD[0]+.6||p>ROAD[1]-.6?M_.gravel:M_.road,l=7+c;
  else if(d>T-4)m=M_.gravel,l=7+1.6*c;
  return put3(m,l)
 }
 const w=lakeEdge(x,d);
 if(w<0)return put3(w>-14?M_.lake3:w>-90-40*b?M_.lake2:w>-260-120*a?M_.lake1:M_.lake0,7+1.3*n(x*.4,d,60)+.8*n(x*.3,d,16)+(n(x*.30,d*1.6,4.5)>.52?2.4:0));
 if(w<5+3*b)return put3(M_.gravel,7+2*c);
 const bern=bernAt(x,d);
 if(bern>.45&&e<70){
  if(d<345){
   // the green slope below the parliament: lawns, hedged gardens and winding paths; cobbles between the old houses
   const park=sm(90,140,u)*sm(580,530,u)+.35*b,way=abs(n(x+40*n(x,d,70),d*1.5,120)+.25*n(x,d,40));
   if(steep>.45)return put3(c+b>-.3?M_.dam0:M_.meadow0,7+1.4*c+2*sun);
   if(way<.045)return put3(M_.gravel,8+c);
   if(park>.5||b+.4*a>.05){const cell=rand(F(x/15)*31+F(d/12)*977),bed=park<.5&&cell>.72;if(park>.5){const ci=F(x/9),cj=F(d/9);if(n(ci*9+82,cj*9+4,62)+.7*(rand(ci*31+cj*977)-.5)>.34)return crown(x,d,9,9)}return put3(bed?M_.crop3:c+.5*b>.1?M_.meadow2:M_.meadow1,7+1.3*c+.8*b+2*sun)}
   return put3(M_.town1,6.5+1.3*c+(rand(F(x/2)*17+F(d/2)*31)-.5)*1.4)
  }
  const q=village(x,d,430,20,21,1);
  if(q)return dwelling(q,7,4.6,false,out3);
  if(b+.5*a+.3*c>.18)return crown(x,d,11,13);
  if(abs(mod(x+22*b,74)-37)<2.6||abs(mod(d+26*a,92)-46)<3.2)return put3(M_.gravel,8+c);return put3(c>-.1?M_.meadow2:M_.meadow1,7+1.2*c+.6*b)
 }
 if(d>14500&&e>700||d>19500){
  const a2=n(x,d,1900),b2=n(x+77,d,560),c2=n(x,d,190),alt=e+230*a2+130*b2+60*c2;
  if(alt>1500){const hold=1.34-steep*.80+.62*b2+.72*c2+.34*(alt-1900)/900-.18*(sun<-.1?1:0)-(eiger?.62:0);if(hold>.30)return put3(sun>-.12?M_.snow2:sun>-.5?M_.snow1:M_.snow0,7.6+3.6*sun+.8*c2);return put3(sun>.25?M_.rock3:sun>-.2?M_.rock1:M_.rock0,7+4.4*sun+2*c2)}
  if(alt>1150)return put3(c2>0?M_.rock2:M_.alp0,7+4.6*sun+1.6*c2);
  if(.55*a2+.6*b2+.3*c2+.3*steep>0)return put3(c2>.2?M_.forest1:M_.forest0,7+4*sun+2.2*c2,12);
  return put3(b2>0?M_.meadow1:M_.alp0,7+4*sun+1.6*c2)
 }
 const alt=e+110*a+50*b;
 if(alt>820){
  const hold=alt>1330?.9-steep*.75+.5*b+.5*c:-1;if(hold>.35)return put3(sun>-.2?M_.snow2:M_.snow0,7.5+3.6*sun);
  if(steep>.80+.2*c)return put3(sun>.1?M_.rock3:c>-.2?M_.rock2:M_.rock1,7+4.6*sun+1.6*c);
  return put3(c+b>.1?M_.alp1:M_.alp0,7+4.6*sun+1.5*c)
 }
 const big=n(x+900,d,1100)*.55+n(x,d,300)*.5+.2*b+.12*c+steep*.8+sm(300,900,e)*.25-.34*(1-sm(500,1500,d))-.10*(1-sm(2600,3400,u));
 const h1=e<420&&steep<.4?d>1400?village(x,d,1700,d<4000?31:52,d<4000?30:64,.55):0:0;
 if(h1){const k=d<4000?1:1.7;return dwelling(h1,3.6*k,4.4*k,false,out3)}
 if(big>(d<800?.58:.30)){if(d<5200)return crown(x,d,d<900?9:d<2300?14:26,d<900?17:d<2300?21:24);return put3(n(x,d,105)>.2?M_.forest1:M_.forest0,7+4*sun+2.4*n(x,d,105),16)}
 // farm lanes and warped lots whose grain turns from parish to parish
 const G=d<5200?1:2.4,pi_=F((x+170*n(x,d,900))/(1300*G)),pj=F((d+150*n(x+5e3,d,900))/(1050*G)),ps=pi_*71+pj*1913+G*7,an=(rand(ps)-.5)*1.5,ca=cos(an),sa=sin(an),x0=x-(pi_+.5)*1300*G,d0=d-(pj+.5)*1050*G;
 const xu=(x0*ca+d0*sa+15*b)/G,v=(d0*ca-x0*sa+17*b)/G,rh=100+70*rand(ps+3),row=F(v/rh),fv=v-row*rh,lw=70+130*rand(row*17+ps),lot=F((xu+rand(row+ps)*160)/lw),s=rand(lot*31+row*977+ps);
 if(d<5000&&(fv<max(2.6,px*.9)&&rand(row*7+ps)>.5))return put3(M_.path,8+c);
 if(steep>.42)return put3(b>0?M_.meadow2:M_.meadow1,7+4.6*sun+1.2*c);
 m=s<.40?M_.meadow1:s<.55?M_.meadow2:M_.crop0+F((s-.55)/.45*5.99);
 const furrow=d<700&&s>.55?1.1*(((F(xu/2.6)&1)<<1)-1):0;
 put3(m,7+2.4*(rand(R(s*9999))-.5)+1.0*c+3*sun+furrow+.7*b,s>.55&&d<900?.5:0)
}
function height(x,d){
 if(d<58)return 0;
 if(d>=15000)return max(d<20500?mix(lowland(x,d),alpHeight(x,d),alpW(x,d)):alpHeight(x,d),chain(x,d),jung(x,d));
 const v=alpW(x,d);return v>=1?alpHeight(x,d):v<=0?lowland(x,d):mix(lowland(x,d),alpHeight(x,d),v)
}

// ================================================================ materials
const MAT={},mats=[];const glowing=new Set(),lampSet=new Set();
const material=(names,cols,group)=>names.split(' ').forEach((m,i)=>{MAT[m]=mats.length;mats.push(parseInt(cols.split(' ')[i],16));group?.add(mats.length-1)});
material('none meadow0 meadow1 meadow2 meadow3 alp0 alp1 forest0 forest1 forest2','000000 5d7a42 6c8848 7d944e 919f5a 7f8957 92945f 2c4a3b 385a42 527049');
material('gravel road path soil','aaa691 b3ad9d a8946e 7d6a4c');
material('rock0 rock1 rock2 rock3','505a76 6d768c 8e949f aeaeac',glowing);
material('horn','6d768c');
material('crag0 crag1 crag2','5b5e6b 787a82 97958f');
material('stream0 stream1','2f7180 4b8b92');
material('snow0 snow1 snow2','8ea8c6 cfdcea f6f5f0',glowing);
material('ice0 ice1 ice2 moraine','a4c6dc cfe0ea eef3f4 6d6a6e',glowing);
material('lake0 lake1 lake2 lake3','1f5570 2f6c88 47899a 74aba4');
material('dam0 dam1 fall','b9b5ac dcd8cc eef6f6');
material('roof0 roof1 roof2 wall timber','8f3f30 6f4a3a 5c5c68 ece6d6 5a3a28');
material('crop0 crop1 crop2 crop3 crop4 crop5','bdb27a a9b26c 71925a 94866a b9b678 86a266');
material('town0 town1 town2 plain0 plain1 plain2 po0 po1 po2 med0 med1 med2','9d766a b9b0a6 8d8488 7c9a62 90a56c 688a5c 9aa870 acae78 879e66 1d5a86 2b75a0 4b9cb4');
material('win0 win1','7d6a58 a59a8c',lampSet);
material('bed0 bed1 bed2 bed3 bed4 foam','1f5d6a 2a6d77 3f8286 66988e 94a48c cfe2dd');
const M=mats.length,lut=new Uint32Array(32*M*16);
let paintKey=-1,lamp=light({});
function paint(sky){
 lamp=light(sky);S.begin(lamp);
 if(lamp.key===paintKey)return;paintKey=lamp.key;
 const {dusk,cover,night}=lamp,air=[176+62*dusk-20*cover,204-34*dusk-16*cover,226-40*dusk-10*cover],glow=dusk*(1-cover)*(1-night);
 for(let f=0;f<32;f++)for(let m=0;m<M;m++)for(let k=0;k<16;k++){
  const v=mats[m],a=f/31,l=k-7;let c=[v>>16,v>>8&255,v&255].map((b,i)=>b+l*(m<10?[5.4,5.6,4]:[6,5.9,5.6])[i]*(b<70?.62:1));
  if(glow>.02&&glowing.has(m)){
   // Alpenglow: sunlit faces burn rose and orange, the shaded ones turn violet.
   const y=(c[0]*.3+c[1]*.6+c[2]*.1)/235,t=sm(5,10,k),q=[mix(112,246,t)*(.35+.70*y),mix(100,158,t)*(.35+.70*y),mix(146,132,t)*(.35+.70*y)],w=glow*mix(.45,.66,t);c=c.map((b,i)=>b*(1-w)+q[i]*w)
  }
  const lit=lampSet.has(m)&&night>.35;
  const ch=i=>lit?[255,204,120][i]*(1-a*.55)*(k>7?1:.62):lamp.channel(c[i]*(1-a)+air[i]*a,i);
  lut[f*M*16+m*16+k]=abgr(ch(0),ch(1),ch(2))
 }
}

// ================================================================ terrain strips
const rows=[];
for(let d=58;d<730000;){
 const gap=d<110?.42+d*.0008:d<700?d*.0052:d<10300?d*.0058:d<13400?d*.0036:d<34000?d*.0056:d<120000?d*.0062:d*.0074;
 rows.push({d,gap,no:rows.length,dx:max(.30,d/470),lo:1,hi:0,peak:0});d+=gap
}
const MASK=1023,H1=new Float32Array(2100),H2=new Float32Array(2100);
const M_=MAT;
// Small houses with a pitched roof: half of them turn the gable to the viewer, the others the eaves.
let hU=0,hV=0;
const TILES=()=>[M_.roof1,M_.town0,M_.roof1,M_.roof2,M_.town0,M_.roof1];
let tiles=null;
function dwelling(q,wallH,rise,timber,out){
 tiles||=TILES();const c0=q-1,kind=c0%12>>2,gable=((c0>>2)+(c0>11?1:0))&1,p=gable?1-abs(2*hU-1):1-abs(2*hV-1),roof=tiles[(c0>>2)%6];
 if(hV<(gable?.20:.17)){
  const lit_=(F(hU*5)&1)&&hU>.12&&hU<.88;
  out[0]=lit_&&c0>5?M_.win0:timber&&kind?M_.timber:M_.wall;out[1]=lit_?8:hU<.12?6:8.5;out[2]=wallH+(gable?rise*p*.86:0);return
 }
 out[0]=roof;out[1]=(gable?(hU<.5?9.4:4.4):(hV<.5?8.2:4.2))+(p>.80?1.8:0)-(p<.16?1.6:0);out[2]=wallH+rise*p
}
// Houses in clusters around village centres; returns 0 outside, else a house code.
function village(x,d,size,cellX,cellD,share){
 const i=F(x/size),j=F(d/size);let e=0;
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const s=a*911+b*3571+R(size);if(rand(s)>share)continue;const u=(x-(a+.2+.6*rand(s+1))*size)/size,v=(d-(b+.2+.6*rand(s+2))*size)/size*1.25;e=max(e,1-sqrt(u*u+v*v)*(4.2+2*rand(s+4)))}
 if(e<=0)return 0;
 const cj=F(d/cellD),ox=x+(cj&1)*cellX*.5+cellX*.4*rand(cj*7),ci=F(ox/cellX),s=ci*131+cj*977;if(rand(s)>.25+.95*e)return 0;
 const u=ox/cellX-ci-.16-.2*rand(s+5),v=d/cellD-cj-.14-.2*rand(s+6);if(u<0||u>.56||v<0||v>.56)return 0;
 hU=u/.56;hV=v/.56;return 1+(u>.30?1:0)+(v<.10?2:0)+4*F(rand(s+7)*3)+12*(rand(s+F(u*7)+F(v*5)*9)>.52?1:0)
}
const lineNear=d=>max(sm(26,7,abs(d-LINES[0][0])),sm(48,10,abs(d-LINES[1][0])));
function railBed(x,d){for(const q of LINES){const u=abs(x-arcAt(q,R((x-q[4])/q[2])));if(abs(d-q[0])<4*q[3]&&u>112*q[3]&&u<117*q[3]+110)return true}return false}
// Settlements on the valley floor and on the lower slopes: [x, depth, radius]
const TOWN=760,townAt=i=>{const x=i*TOWN+rand(i*23+5)*330,s=rand(i*29+1);if(i<-2)return [x,300+rand(i*31+2)*330,105+rand(i*11)*60];return [x,s<.42?valley(x)-190-rand(i*3)*150:s<.8?valley(x)+190+rand(i*5)*110:1720+rand(i*7)*700,105+rand(i*11)*70]};
function town(x,d){let e=0;const c=F(x/TOWN);for(let i=c-1;i<=c+1;i++){const q=townAt(i),r=sqrt((x-q[0])**2+((d-q[1])*1.2)**2)/q[2];e=max(e,sm(1.5,.7,r))}return e}
const out3=[0,7,0];
function surface(x,d,e,gx,gd,dx){
 if(d>=15000&&d<29000&&e>700&&jung(x,d)>=e-1){
  // the research station on the saddle, a lit window in the high ice at night
  const u=x-icePath(iceAt(R((x-8600)/HP)),18500);if(abs(u+930)<150&&abs(d+260*n(x+3e3,d,1700)-20400)<130){const q=abs(u+930);out3[0]=q<62?M_.win1:q<105?M_.dam0:M_.crag1;out3[1]=q<62?10:u<-930?10:5;out3[2]=q<105?150+130*max(0,1-q/62):90;return}
  lowSurface(x,d,e,gx,gd);return
 }
 eiger=false;
 if(d>=15000&&d<41000&&e>200&&chain(x,d)>=e-1||d<20500&&alpW(x,d)+.28*n(x,d,60+d*.05)<.5)lowSurface(x,d,e,gx,gd);else alpSurface(x,plan(x,d),e,gx,gd,dx)
}
function alpSurface(x,d,e,gx,gd,dx){
 // material, tone and what stands on the ground (metres)
 const steep=sqrt(gx*gx+gd*gd),lit=-gx*1.45+gd*.55,sun=lit/(.42+abs(lit));let m=M_.meadow1,l=7.4+4.6*sun,up=0;
 const px=d/546;
 if(d<6400){
  const near_=d<5200;const a=n(x,d,240),b=n(x+77,d,62),c=n(x,d,17),k=d<560?hillside(x,d):0,q=d>500&&d<2200?across(x,d):9e3;
  const cellc=x<-300?-1:R((x-260)/CL),cq=d>1500&&d<3300?cliffAt(cellc):null;
  if(d>5000){const w=basinOf(x,d);const dq=damAt(R((x-5200)/HP)),u=x-dq[0],front=dq[1]+60+.0002*u*u;
   if(abs(u)<300&&d>front-70&&d<front+42){out3[0]=d<front?M_.dam0:M_.dam1;out3[1]=d<front?7+R(2*sin(u*.05))+(u<0?1:-1):10;out3[2]=0;return}
   if(w<1&&e<DAML+3&&d>front){out3[0]=w<.78?M_.lake2:M_.lake3;out3[1]=7+1.4*n(x,d,160)+n(x,d,40);out3[2]=0;return}
  }
  if(q<20+8*a&&d>600&&d<1700){out3[0]=q>16+7*a+3*c?M_.gravel:q<11+6*a?M_.stream0:M_.stream1;out3[1]=7+1.6*c;out3[2]=0;return}
  if(cq&&abs(x-cq[0]-60)<max(5,px*1.3)+6*max(0,b)&&d>valley(x)+20&&d<2350){out3[0]=d>cq[1]-40?M_.fall:M_.lake3;out3[1]=9+3*c;out3[2]=0;return}
  let wall=0,scree=0;if(cq){const u=x-cq[0],fc=cq[1]+90*n(x,1,310)+34*n(x,3,74)+.000192*u*u,s=1-sm(cq[2]*.62,cq[2],abs(u));wall=s>.12?sm(fc-70,fc-15,d)*sm(fc+150,fc+95,d):0;scree=s>.2&&d>fc-150&&d<fc+14?sm(fc-150+60*b,fc-20,d):0}
  if(d<178){
   m=k<.5?(b+.5*c>.18?M_.meadow2:b<-.45?M_.meadow0:M_.meadow1):steep>.62&&d<TRACK?(c+.4*b>-.10||x<ROCK[1]+10&&x>ROCK[0]-10?M_.crag1:b>-.2?M_.meadow1:M_.crag0):a>.1?M_.meadow2:M_.meadow1;
   if(steep<.3&&d<126){const g1=turf[(R(d*13)&255)*T+(R(x*5.2)&255)],g2=turf[(R(d*2.9)&255)*T+(R(x*1.5)&255)],v=g2+g1*.4;m=v>3.2?M_.meadow3:v>.9?M_.meadow2:v>-2.2?M_.meadow1:M_.meadow0;l=6.4+(g1+g2)*.6*sm(150,60,d)}
   else l+=0;
   if(d>ROAD[0]&&d<ROAD[1])m=d<ROAD[0]+.6||d>ROAD[1]-.6?M_.gravel:M_.road;
   if(k>.6&&d>127&&d<134)m=M_.gravel;l+=(1.6*c+1.2*b)*sm(70,130,d)
  }else{
   // long soft swathes of pasture, woods, then rock
   const v=.55*n(x*.55+200,d,430)+.42*n(x*.7,d,150)+.22*b+.20*c;
   m=v>.36?M_.meadow3:v>.05?M_.meadow2:v>-.30?M_.meadow1:M_.meadow0;l+=1.1*c+.9*b+.8*n(x*.6,d,34);
   const gapf=d<560?sm(.2,.7,k):1,wood=n(x+900,d,760)*.62+n(x,d,210)*.55+.18*b+.10*c+steep*.35-(q<520?.42*(1-q/520):0)-.9*wall-.5*scree-.5*sm(.75,1.1,steep)-(d<300?.30*(1-(d-178)/122):0)-(d>370&&d<1780?.7*lineNear(d)+.55*town(x,d):0);
   const line_=760+150*a+60*b;
   const road=d>700&&abs(q-74)<max(3.6,px*.6)&&d>valley(x);
   let house=d>2700&&e<line_*.7?village(x,d,980,27,30,.40):0;
   // hairpins climbing the slope
   const pi=R((x-900)/3400),pc=pi*3400+900+(rand(pi*3+5)-.5)*600,pv=(d-1720)/ (150+.05*d);
   if(pv>0&&pv<13&&abs(x-pc)<560&&!cliff(x,d)){const s=pv-2*F(pv/2),tri=s<1?s*2-1:3-2*s,am=430*(1-pv*.045),dd=abs((x-pc-40*sin(pv))/am-tri);if(dd*.5*(150+.05*d)*.92<max(5,px*1.7)&&abs(x-pc)<am+12){out3[0]=M_.path;out3[1]=8;out3[2]=0;return}}
   if(d>370&&d<1780&&lineNear(d)>.86&&steep<.5&&railBed(x,d))m=M_.gravel,l=7+c;
   else if(road)m=M_.road,l=8;
   else if(house){
    dwelling(house,4.4,5.2,true,out3);return
   }
   else if(steep>1.05||wall>.3){m=.6*b+.3*c>.05?M_.crag2:b>-.5?M_.crag1:M_.crag0;l=7.4+(wall?.9:2.4)*sun}
   else if(scree>.1&&scree>.35+.5*c&&steep<.9){m=b+c>.1?M_.crag2:M_.gravel;l=7+1.5*c}
   else if(wood*gapf>.17&&e<line_+90){
    // single crowns, pyramid shaped, catching light on the left
    const cs=d<760?8.5:d<2100?14:27,i=F(x/cs),j=F(d/cs),s=i*157+j*8111,ox=(i+.5+.28*(rand(s)-.5))*cs-x,od=(j+.5+.28*(rand(s+1)-.5))*cs-d,r=sqrt(ox*ox+od*od*.8)/(cs*.56);
    const T=(d<760?17:d<2100?21:25)*(.72+.5*rand(s+2));up=max(2,T*(1-r));m=rand(s+3)>.86?M_.forest2:rand(s+4)>.5?M_.forest1:M_.forest0;l=6.4+(ox>0?2.6:-2.2)*sm(0,.5,r)+2.6*(1-r)+(rand(s+5)-.5)*2+1.5*sun
   }
   else if(e>line_-60){const g=e+130*a+70*b+40*c;m=steep>.85?M_.crag1:g>line_+430?(b>0?M_.crag1:M_.alp0):c+b>.1?M_.alp1:M_.alp0;l=7+4.6*sun+1.6*c+b}
   if(d>178&&d<560&&k<.4&&m<5&&abs(x-gapAt(R((x-30)/V))-14*sin(d*.03))<1.6+px*.4)m=M_.path
  }
 }else if(d<20500){
  const s1=max(24,1),a=n(x,d,1100),b=n(x+77,d,330),c=n(x,d,105),alt=e+230*a+120*b+60*c;
  if(d<8700){const w=basinOf(x,d);if(w<1&&e<DAML+3){out3[0]=w<.78?M_.lake2:M_.lake3;out3[1]=7+1.4*b+c;out3[2]=0;return}
   if(w<1.12){out3[0]=M_.gravel;out3[1]=6+2*c;out3[2]=0;return}}
  if(d>8300&&d<19700){
   ice(x,d);const w=iceW,q=iceU/w,o=abs(iceU)-w,fine=n(x,d,52);
   if(o<0){
    const firn=sm(14600,16400,d+500*a),edge=1-abs(q),rub=c+.6*fine,splay=sm(13300,15700,d);
    // medial moraines come from the side basins, swing, swell, thin out and break up
    const m1=-.27-.45*splay+.060*n(3,d,1600)+.036*n(8,d,520)+.014*n(x*.4,d,170),m2=.21+.52*splay+.055*n(21,d,1450)+.034*n(27,d,460)+.014*n(x*.4+50,d,150);
    const h1=.027+.020*n(5,d,620)+.013*c,h2=.036+.026*n(12,d,700)+.016*c,thin=px*.55/w;
    const medial=(abs(q-m1)<max(.008,h1)+thin||abs(q-m2)<max(.010,h2)+thin)&&rub>-.62&&d<15600+500*b;
    // side moraines: a ragged belt of rubble that eats into the ice, with stones strewn ahead of it
    const belt=(.055+.060*n(x,d,560)+.042*n(x+40,d,185)+.026*c)*sm(16000,14600,d),lateral=edge<belt||edge<belt+.075&&fine>.30&&d<15200;
    const ogive=sin(d*.026-q*q*7+3*b),crev=c+.5*n(x,d,42),mo=medial||lateral;
    m=mo?(lateral&&rub>.42?M_.crag1:rub<-.40?M_.crag0:M_.moraine):firn>.5?(crev<-.62?M_.snow1:M_.snow2):crev+.25*ogive>.42?M_.ice2:crev+.25*ogive>-.34?M_.ice1:M_.ice0;
    l=(mo?7+1.4*fine:8)+2*sun+1.3*c+(firn>.5?1:.9*ogive);out3[0]=m;out3[1]=l;out3[2]=0;return}
   if(d<15400&&o<130+150*n(x,d,430)+75*n(x,d,150)+40*fine){out3[0]=c+.5*fine>.22?M_.gravel:b+.5*fine>-.05?M_.moraine:M_.crag1;out3[1]=7+4*sun+2.2*fine;out3[2]=0;return}
  }
  const hi_=R((x-2150)/HP),hu=x-hornAt(hi_),hv=d-HD;
  if(abs(hu)<2300&&abs(hv)<2400&&e>620&&e>760+150*b&&horn(x,d)>e*.90){
   m=M_.horn;l=max(0,min(15,8+hi_));
   out3[0]=m;out3[1]=l;out3[2]=0;return
  }
  const line_=800+120*b;
  if(alt>1330+300*max(0,steep-.8)-(gd>0?0:160)){
   // Snow lies on ledges, shaded couloirs and gentle slopes; steep faces stay dark.
   const hold=1.18-steep*.78+.55*b+.62*c+.35*(alt-1500)/900;
   if(hold>.30){m=sun>-.12?M_.snow2:sun>-.52?M_.snow1:M_.snow0;l=7.6+3.6*sun+.8*c}
   else{m=sun>.25?M_.rock3:sun>-.2?M_.rock1:M_.rock0;l=7+4.4*sun+2*c}
  }else if(alt>1010||steep>1){m=c+.5*b>.22?M_.rock3:c>-.28?M_.rock2:M_.rock1;l=7+5*sun+1.8*c;if(alt<1230&&steep<.7&&b>-.1)m=M_.alp1}
  else if(alt>line_-40){m=c+b>.05?M_.alp1:M_.alp0;l=7+4.8*sun+1.4*c}
  else{const w=.55*a+.6*b+.3*c+.25*steep;if(w>-.06){m=c>.25?M_.forest1:M_.forest0;l=7+4*sun+2.6*c;up=12+14*max(0,c)}else{m=b>.1?M_.meadow2:M_.meadow1;l=7+4*sun+1.6*c;const h=village(x,d,2600,58,70,.5);if(h){dwelling(h,8,9,false,out3);return}}}
 }else if(d<33500){
  const l0=lakeDist(x,d),a=n(x,d,1900),b=n(x+77,d,560),c=n(x,d,190),alt=e+210*a+130*b+50*c;
  if(l0<0){m=l0>-110?M_.lake2:l0>-420-120*b?M_.lake1:M_.lake0;l=7+1.2*n(x,d,900)+.8*c;out3[0]=m;out3[1]=l;out3[2]=0;return}
  const h=e<330&&l0<2600?village(x,d,3300,150,190,.8):0;
  if(h){dwelling(h,14,16,false,out3);return}
  else if(alt>1230){m=steep<.75+.4*c?(sun>-.15?M_.snow2:M_.snow0):sun>0?M_.rock2:M_.rock0;l=7.4+4*sun+c}
  else if(alt>900){m=steep>.8&&c>-.1?M_.rock2:b+c>0?M_.alp1:M_.alp0;l=7+5*sun+1.5*c}
  else{const w=.6*a+.6*b+.35*c+.4*steep;if(w>.05){m=c>.2?M_.forest1:M_.forest0;l=7+4.6*sun+2.2*c;up=18*max(0,c)}else{m=c>.1?M_.meadow2:b>0?M_.meadow1:M_.meadow3;l=7+4*sun+1.6*c}}
 }else if(d<66000){
  const a=n(x,d,5200),b=n(x+77,d,1500),c=n(x,d,520),w0=d>42000&&d<49000?jlake(x,d):9e3;
  if(w0<0){out3[0]=w0>-240?M_.lake2:w0>-800-300*b?M_.lake1:M_.lake0;out3[1]=7+b+.8*c;out3[2]=0;return}
  if(d>45500&&e>250+110*b){const t=b*.7+.5*c;m=t>.30?M_.alp1:t>.02?M_.forest2:c>0?M_.forest1:M_.forest0;l=7+5.2*sun+1.8*c}
  else{
   const rv=39500+3300*n(x,4,17000)+900*n(x,9,4300),ar=abs(d-rv);
   const T=.75*n(x+4e4,d,8600)+.42*n(x,d,2600)+.22*b,town=T>.50||(w0<1500||ar<900)&&b+.4*a>.30;
   if(ar<150+px){m=M_.lake1;l=8}
   else if(town){const s=rand(F(x/210)*37+F(d/330)*911+R(9*c));m=s<.34?M_.town0:s<.62?M_.town1:s<.78?M_.town2:s<.90?M_.win1:M_.forest1;l=7+rand(F(x/130)*7+F(d/230))*3;up=20}
   else if(.62*n(x,d+9e3,3100)+.45*b+.22*c>.26){m=c>.15?M_.forest1:M_.forest0;l=7+2*c}
   else{
    // fields: warped lots whose grain turns from parish to parish
    const an=2.2*n(x,d,9500),ca=cos(an),sa=sin(an),u=x*ca+d*sa+170*c,v=d*ca-x*sa+150*b,row=F(v/640),s=rand(F((u+rand(row)*500)/880)*31+row*977);
    m=M_.crop0+F(s*5.99);if(s>.80&&s<.9)m=M_.meadow1;l=7+2.6*(rand(R(s*9999))-.5)+1.1*c+2.4*sun
   }
  }
 }else{
  const sh=coast(x)-d,a=n(x,d,16000),b=n(x+77,d,5200),c=n(x,d,2100);
  if(sh<0&&e<=0){m=sh>-2600?M_.med2:sh>-15000-7000*a?M_.med1:M_.med0;l=7+1.1*a+.6*b}
  else{
   const q=arcQ(x,d),mt=e+520*b+260*c;
   if(mt>1650&&abs(q)<60000){const hold=e+700*c-900*steep;m=hold>950?(sun>-.2?M_.snow2:sun>-.55?M_.snow1:M_.snow0):sun>-.1?M_.rock2:M_.rock0;l=7.4+4.4*sun}
   else if(e>520+240*b){m=mt>1250?(c>0?M_.alp0:M_.rock2):b+c>.25?M_.alp0:c>-.1?M_.forest1:M_.forest0;l=7+5.6*sun+c}
   else{
    // lakes along the foot of the mountains, on both sides
    const edge=(abs(q+43000+6000*a)<5200||abs(q-31000+5000*a)<5200)&&RIDGE(rot(x,d*.42,13000,31),4.6)>.52;
    if(edge&&d<250000){m=M_.lake0;l=7}
    else if(q>12000&&e<520){const r=abs(q-70000-9000*n(x,1,42000)-2600*n(x,2,11000));m=r<520+px*.9?M_.lake2:b+.7*c>.28?M_.po1:b>-.18?M_.po0:M_.po2;if(rand(F(x/2600)*31+F(d/4200)*977)>.965)m=M_.win1;l=7+1.8*b+1.6*c}
    else{m=b+.6*c>.30?M_.plain1:a+.6*c>-.12?M_.plain0:M_.plain2;if(rand(F(x/1900)*31+F(d/3300)*977)>.972)m=M_.win1;l=7+2.6*sun+1.7*b+1.6*c}
   }
  }
 }
 out3[0]=m;out3[1]=l;out3[2]=up
}
function fill(row,a,b){
 if(b<a)return;
 const {d,dx}=row,st=max(1.2,d*.0028),c=b-a+1;
 for(let i=0;i<c+2;i++)H1[i]=height((a-1+i)*dx,d);
 for(let i=0;i<c;i++){
  const x=(a+i)*dx,e=H1[i+1],p=(a+i)&MASK;
  const gx=(H1[i+2]-H1[i])/(2*dx),gd=(height(x,d+st)-e)/st;
  surface(x,d,e,gx,gd,dx);
  row.height[p]=e+out3[2];row.mat[p]=out3[0];row.tone[p]=max(0,min(15,R(out3[1])));if(row.height[p]>row.peak)row.peak=row.height[p]
 }
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1;r.peak=0}
 if(lo<r.lo)fill(r,lo,r.lo-1);
 if(hi>r.hi)fill(r,r.hi+1,hi);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
}

// Small tone tables: turf for the flat meadow, rock and grass for steep faces.
const strata=new Float32Array(256);
const T=256,turf=new Int8Array(T*T),rough=new Int8Array(T*T);
function bakeTone(){
 const tn=(x,y,l)=>{const p=T/l,i=F(x/l),j=F(y/l);let u=x/l-i,v=y/l-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>rand(mod(a,p)*131+mod(b,p)*977+R(l*53))*2-1;return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v};
 for(let y=0;y<T;y++)for(let x=0;x<T;x++){turf[y*T+x]=R(1.6*tn(x,y,32)+1.8*tn(x,y,8)+1.8*tn(x,y,4)+1.2*tn(x,y,2));rough[y*T+x]=R(2.4*tn(x,y,32)+2.4*tn(x+y>>0,y,16)+2.6*tn(x,y,8)+1.7*tn(x,y,4))}
 for(let i=0,j=0;i<256;j++){const l=7+R(rand(j*7+3)*15),v=[-3,-1,1,2.4,0,3,-2][F(rand(j*13+5)*6.99)];for(let e=0;e<l&&i<256;e++,i++)strata[i]=v+(e===0?-1.6:e===1?1.2:0)}
 turf.ready=true
}

// ================================================================ frame
let w=0,h=0,buf,g,img,pix,edge,mask,maskImg,maskPix,solid,solidImg,solidPix,turn,mirror,layer,frontLayer,silhouettes=[];
let z=0,t=0,X=0,sky={},we={},eye=2,mid=0,f=1,clock=0,live=false,wasPlaying=false,night=0;
const cuts=[260,560,1500,4200,10500,18500,34000,52000,84000,140000,240000];
function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
function clipClouds(c,W,H,k){
 const e=silhouettes[k];if(!e)return;
 c.beginPath();c.moveTo(0,0);
 for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}
 c.lineTo(W,0);c.closePath();c.clip()
}
function resize(W,H){
 const nw=min(840,max(1,R(320*W/H)));if(nw===w)return;
 w=nw;h=320;
 const make=()=>{const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=false;return c};
 buf=make();g=buf.getContext('2d');img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
 mask=make();maskImg=mask.getContext('2d').createImageData(w,h);maskPix=new Uint32Array(maskImg.data.buffer);
 solid=make();solidImg=solid.getContext('2d').createImageData(w,h);solidPix=new Uint32Array(solidImg.data.buffer);
 turn=make();mirror=make();layer=make();frontLayer=make();
 edge=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
}
// Column by column, so that a passing tree covers a house bit by bit and never makes it vanish.
const GONE=1e9;
function occlude(o){
 o.cut=0;o.clip=null;if(o.h3>=1e4)return;
 const k=f/o.d,r=o.name?WIDTH[o.name]*o.px:(o.reach||60)*k,a=max(0,F(o.sx-r)),b=min(w-1,C(o.sx+r));if(b<a)return;
 const foot=o.sy-o.lift-1,top=foot-(o.name?HEIGHT[o.name]*o.px:o.h3*1.25);let hidden=false,all=true;
 for(let x=a;x<=b;x++){const e=edge[x];if(e<foot)hidden=true;if(e>top)all=false}
 if(all)o.cut=GONE;else if(hidden){o.a=a;o.clip=edge.slice(a,b+1)}
}
function raster(s,queue){
 if(!turf.ready)bakeTone();if(!hornReady)bakeHorn();
 pix.fill(0);edge.fill(min(h,max(0,R(mid+f*eye/58))));
 const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye)+WindWorld.horizon(3600);
 let cut=0,low=h,qi=0,count=0;
 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  const k=f/d,base=mid+eye*k+f*d/diam;
  // Things on the hills remember here which columns nearer ground and trees already cover.
  while(qi<queue.length&&queue[qi].d<=d){occlude(queue[qi++])}
  if(base-ceiling(d)*k>h)continue;
  // On gentle ground strips closer than a third of a pixel add nothing.
  const thin=f*eye/(d*d)*row.gap;if((d<4800||d>19500)&&thin<.34&&(row.no&1)||d>30000&&thin<.16&&(row.no&3))continue;
  if((count++&7)===0){low=0;for(let x=0;x<w;x++)if(edge[x]>low)low=edge[x]}
  if(base-ceiling(d)*k>low+1)continue;
  const dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;load(row,F(start)-2,C(start+w*step)+2);
  if(base-row.peak*k>low+1)continue;
  const lat=d/(diam*f),ht=row.height,mt=row.mat,tn=row.tone,fog=min(31,R(31*sat(air(d)*(.92-.20*sm(90000,200000,d))+.05*sm(9000,60000,d)-.03)))*M*16,high_=d>4000&&d<18600,textured=d<18600;
  const s1=d<260?2.3:d<700?1.05:d<4000?.34:.060,s2=s1*.27,sd=R(d*s1*1.7),sd3=sd*3,up1=s1/k,snowLine=.0003/k,half2=w*.5;
  for(let x=0,q=start;x<w;x++,q+=step){
   const end=edge[x];if(end<=0)continue;
   const i=F(q),a=q-i,h0=ht[i&MASK],e=h0+(ht[(i+1)&MASK]-h0)*a,b=base+lat*(x-half2)*(x-half2);let top=(b-e*k+.5)|0;
   if(top>=end)continue;if(top<0)top=0;
   const p=(a<.5?i:i+1)&MASK,m=mt[p],tone=tn[p],o0=fog+m*16;let o=top*w+x;
   if(m===M_.horn){
    const ix=R((q*dx-hornAt(tone-8))/20+HX/2),c=ix<0?0:ix>=HX?HX-1:ix;
    for(let y=top;y<end;y++,o+=w){const j=((b-y)/k/20+.5)|0,r=(j<0?0:j>=HY?HY-1:j)*HX+c;pix[o]=lut[fog+hornArt[r]*16+hornTone[r]]}
   }else if(textured&&end-top>2){
    // Tall faces carry their own texture instead of a stretched column.
    const rock=m>=M_.rock0&&m<=M_.rock3,rk=m>=M_.crag0&&m<=M_.crag2,peak=high_&&rock&&m!==M_.rock0,wx=q*dx,ux=R(rk?wx*s1*.55:wx*s1),us=R(wx*s2)&255,snowInk=lut[fog+(tone>7?M_.snow2:M_.snow0)*16+8];
    let u=(b-top)*up1;const tones=rk?[fog+M_.crag0*16,fog+M_.crag1*16,fog+M_.crag2*16]:null,layer_=rk?(d<260?15:1)/k:0,dip=wx*(d<260?1.6:.09)+rough[((R(wx*(d<260?.8:.05))&255)<<8)+77]*3;
    for(let y=top;y<end;y++,o+=w,u-=up1){
     const v=rough[(((u*1.35+sd)&255)<<8)+((ux+u*.3)&255)]*.55+rough[(((u*.43+sd3)&255)<<8)+us]*.45;
     if(peak&&v+(b-y)*snowLine>3.3){pix[o]=snowInk;continue}
     const c=(tone+(rk?v*.62+strata[((b-y)*layer_+dip)&255]:v)+.5)|0;pix[o]=lut[(tones?tones[v<-1.3?0:v>1.5?2:1]:o0)+(c<0?0:c>15?15:c)]
    }
   }else{const ink=lut[o0+tone];for(let y=top;y<end;y++,o+=w)pix[o]=ink}
   edge[x]=top
  }
 }
 while(qi<queue.length){const o=queue[qi++];o.cut=0;o.clip=null}
 // Close the seam between the last strip and the painted atmosphere.
 if(z>1500)for(let x=0;x<w;x++)if(edge[x]>0)pix[--edge[x]*w+x]=lut[30*M*16+M_.plain0*16+9];
 while(cut<cuts.length)silhouettes[cut++].set(edge);
 return air
}
// Flower meadow, river and valley road below the eye.
function flat(){
 maskPix.fill(0);solidPix.fill(0);
 const first=max(0,F(mid)+1),last=F(mid+f*eye/6);if(mid+f*eye/58>=h)return false;
 const rain=we.rain||0,wind=sat((we.wind||0)/50);
 for(let y=first;y<h;y++){
  const d=f*eye/(y+.5-mid);if(d>60)continue;
  const px=d/f,o=y*w,td=R(d*13)&255,te=R(d*2.9)&255,wet=y>=0;
  const cols=F((X-w*.5*px)*4),rowf=F(d*(d<16?5:3.2)),flow=t*1.5;
  let lastCell=1e9,wave=0,glint=0;
  for(let x=0;x<w;x++){
   const wx=X+(x-w*.5)*px,q=wx*4,i=F(q),a=q-i,p=bankAt(i),r=bankAt(i+1),nb=bankN[p]+(bankN[r]-bankN[p])*a,fb=bankF[p]+(bankF[r]-bankF[p])*a;
   const tx=R(wx*5.2)&255,g1=turf[td*T+tx],g2=turf[te*T+(R(wx*1.5)&255)];
   if(d<nb||d>fb){
    const e=d<nb?nb-d:d-fb;let m,l=7+g1*.75+g2*.75;
    if(e<.34+.10*g2){m=M_.gravel;l=6+g1}
    else if(e<.72+.16*g2){m=M_.soil;l=5+g1}
    else{const v=g2+g1*.4;m=v>3.2?M_.meadow3:v>.9?M_.meadow2:v>-2.2?M_.meadow1:M_.meadow0;l-=d<22?1.4:.6;
     if(d>12){const s=rand(F(wx*(d<30?7:4))*7919+F(d*(d<30?4:2))*104729);if(s>.994&&e>1.2&&g2>0){pix[o+x]=lut[M_.foam*16+7];continue}}}
    pix[o+x]=lut[m*16+max(0,min(15,R(l)))];continue
   }
   // Clear mountain water: pebble bed near the shores, turquoise depth in between.
   const cell=F(wx*(d<20?6:3.6));
   if(cell!==lastCell){lastCell=cell;const u=(cell+.5)/(d<20?6:3.6);wave=n(u*.42-flow*.5,rowf*.9+t*.5,1.3)*.9+n(u*.30-flow*.3,rowf*.5-t*.8,.8)*.6;glint=rand(cell*31+rowf*7919+F(t*3+rand(cell+rowf*17)*3)*13)}
   const s1=min(d-nb,(fb-d)*1.5),dep=s1+.55*g2*.5+wave*.7;
   let m=dep<.45?M_.bed4:dep<1.5?M_.bed3:dep<3.6?M_.bed2:dep<7.5?M_.bed1:M_.bed0,l=7+wave*1.9;
   if(dep<2.6)l+=g1*.7*(1-dep/2.8);
   const crest=wave>.66-.24*wind-.15*rain;if(crest&&glint>.60){m=glint>.95?M_.foam:M_.bed3;l=7+wave*2}
   if(s1<.16+.1*wave)m=M_.foam,l=8;
   pix[o+x]=lut[m*16+max(0,min(15,R(l)))];
   const gz=sat((60-d)/60);maskPix[o+x]=R(255*min(.78,(.12+.40*sm(12,40,d))*sat(s1*.7)*(1-.38*rain)*(1-.22*crest)))<<24;solidPix[o+x]=0xff000000
  }
 }
 mask.getContext('2d').putImageData(maskImg,0,0);solid.getContext('2d').putImageData(solidImg,0,0);return true
}

// ================================================================ objects
// Units per metre of every sprite. Ground contact is y 0 in the artwork.
const UNIT={cow:66,goat:100,ibex:100,marmot:100,eagle:78,chough:100,hiker:57,alphorn:57,farmer:57,dog:100,chalet:10,stadel:10,nave:10,tower:10,woodpile:14,fountain:14,fence:100,signpost:88,spruce:10,maple:10,train:10,viaduct:10,mast:10,bus:10,gondola:8,pylon:10,flag:18,para:9,grass:176,grass2:176,daisy:190,dandelion:200,gentian:200,edelweiss:200,alpenrose:120,boulder:80,butterfly:150};
let list=[],queue=[];
const mist=d=>sat((d-120)/7000)*.7;
const ground=d=>mid+eye*f/d;
function put(name,frame,xw,d,size=1,{flip=false,lift=0,alpha=1,front=d<16.5,shade=0,cut=0,seat=false}={}){
 const k=f/d,px=size*k/UNIT[name],sx=w*.5+(xw-X)*k,wide=name==='viaduct'?760:name==='train'?330:180;
 if(sx<-wide||sx>w+wide||HEIGHT[name]*px<2)return null;
 const o={name,frame,d,sx,sy:ground(d),k,px,flip,lift:lift*k,alpha,front,shade:shade*k,cut};
 (seat?queue:list).push(o);return o
}
// ---------------------------------------------------------------- solids
// Painted fronts keep their shape for a level camera; roofs, decks, backs and side walls are real
// surfaces and open up as the glider climbs.
const B3=K.solids(),hazed=new Map(),NW=700;
function tone(c,d){
 const q=R(mist(d)*8);if(!q)return c;const k_=c+q;let v=hazed.get(k_);if(v)return v;
 const a=q/8,i=parseInt(c.slice(1),16),m=(b,t_)=>R(b*(1-a)+t_*a);v='#'+((1<<24)|m(i>>16,196)<<16|m(i>>8&255,214)<<8|m(i&255,226)).toString(16).slice(1);hazed.set(k_,v);return v
}
const ROOFS=[['#5d5e68','#6d6f79'],['#66564c','#776559'],['#7c5548','#8d6455']];
// Saddle roof with the ridge running away from us, walls below, optional painted front.
function saddle(c,q){
 const {x,d,e,half,wall,he,hr,l,seed}=q,W=half*2*f/d,[ra,rb]=ROOFS[q.roof||0],d0=d-.8,d1=d+l,T_=v=>tone(v,d),u=eye-e,X_=X-x,dh=hr-he;
 if(q.walls!==false){
  const s=X_<-wall?-1:X_>wall?1:0;if(s){const a=x+s*wall,k=s<0?.80:.62,mid_=he*.45;B3.face(T_(q.base||'#e9e2d2'),[a,d,e,a,d1,e,a,d1,e+mid_,a,d,e+mid_],k);B3.face(T_(q.timber||'#6f4630'),[a,d,e+mid_,a,d1,e+mid_,a,d1,e+he+.6,a,d,e+he+.6],k);
   if(W>34)for(let j=0;j<2;j++){const w0=d+l*(.2+j*.38),b=e+he*.62;B3.face(night?'#ffd98a':T_('#2d4f78'),[a,w0,b,a,w0+l*.17,b,a,w0+l*.17,b+1.1,a,w0,b+1.1],night?1.3:1)}}
 }
 const bands=W>90?7:W>40?4:W>16?2:1;
 for(const s of [-1,1]){
  if(s*X_*dh+(u-hr)*half<=0)continue;
  for(let j=0;j<bands;j++){const a=j/bands,b=(j+1)/bands,xa=x+s*half*(1-a),xb=x+s*half*(1-b),ha=e+he+dh*a,hb=e+he+dh*b;B3.face(T_(j&1?rb:ra),[xa,d0,ha,xb,d0,hb,xb,d1,hb,xa,d1,ha],s<0?1.16:.84)}
  if(W>60){c.fillStyle=B3.shade(T_('#a4a7ac'),s<0?1.1:.8);for(let j=0;j<9;j++){const a=.12+.76*rand(seed+j*3),v=d0+(d1-d0)*rand(seed+j*5+1),y=B3.py(v,e+he+dh*a),X1=B3.px(x+s*half*(1-a),v);c.fillRect(R(X1),R(y),max(1,R(W*.016)),1)}}
 }
 if(q.chim){const cx=x+half*.42,cd=d+l*.55;B3.box({x:cx,d:cd,w:.9,l:.9,h:2.4,e:e+he+dh*.5,front:T_('#e9e2d2'),side:T_('#c9c0b0'),top:T_('#565862')})}
}
function villa(c,o,W){ // small houses beyond the painted ones
 const {x,d,e,half,wall,he,hr}=o,T_=v=>tone(v,d);saddle(c,o);const m=e+he*.45;
 B3.face(T_(o.base),[x-wall,d,e,x+wall,d,e,x+wall,d,m,x-wall,d,m]);B3.face(T_(o.timber),[x-wall,d,m,x+wall,d,m,x+wall,d,e+he+.5,x,d,e+hr,x-wall,d,e+he+.5]);
 if(W>5){const k=f/d,y=R(B3.py(d,e+he*.8)),a=max(1,R(k*(night?1.5:.9)));c.fillStyle=night?'#ffd98a':B3.shade(T_('#3a4a5e'));for(const u of [-.6,-.05,.45])if(!night||rand(o.seed+R(u*9))<.8)c.fillRect(R(B3.px(x+wall*u,d)),y,a,max(1,R(k*1.1)))}
 if(W>9){B3.face(T_('#4a3a32'),[x-half,d-.8,e+he,x,d-.8,e+hr,x,d-.8,e+hr-.7,x-half,d-.8,e+he-.7],1.2);B3.face(T_('#4a3a32'),[x+half,d-.8,e+he,x,d-.8,e+hr,x,d-.8,e+hr-.7,x+half,d-.8,e+he-.7],.9)}
}
// A painted chalet or barn with its body behind it.
function chalet(name,frame,x,d,size,{flip=false,lift=0,alpha=1,seat=false}={}){
 const o=put(name,frame,x,d,size,{flip,lift,alpha,seat});if(!o)return;const v=name==='chalet',c0=(v?-.4:-.2)*size*(flip?-1:1);
 o.body={x:x+c0,d,e:lift,half:(v?7.1:5.6)*size,wall:(v?5.2:4.4)*size,he:(v?6.0:4.4)*size,hr:(v?10.7:8.2)*size,l:(v?11:8.5)*size,roof:frame%NIGHT===2?1:0,seed:R(x*3+d),chim:v,base:v?'#e9e2d2':'#4f3123',timber:v?'#5f3d2b':'#3f281d'};return o
}
function church(x,d,e,size,alpha,seat){
 const N=night?NIGHT:0,o={d,sx:w*.5+(x-X)*f/d,sy:ground(d),lift:e*f/d,cut:0,h3:30*size*f/d,fn(c){
  c.globalAlpha=alpha;const T_=v=>tone(v,d),sp=(name,ax)=>{const k=f/d,s=S.get(name,N,max(2,HEIGHT[name]*size*k/10),false,mist(d));c.drawImage(s,R(B3.px(x+ax,d)-s.ax),R(B3.py(d,e)-s.ay))},z1=size;
  const nx=x+8.6*z1,tw=5.8*z1;
  B3.box({x:nx,d:d+.4,w:12.2*z1,l:10*z1,h:9*z1,e,front:null,side:T_('#d8d0c0'),top:T_('#8a3d2c')});sp('nave',8.6*z1);
  B3.gable({x:nx,d:d+.4,w:12.2*z1,l:10*z1,h:5.4*z1,e:e+9*z1,roof:T_('#93513f'),back:T_('#7c4335'),wall:T_('#d8d0c0'),ridge:T_('#a9685200'.slice(0,7)),eave:.7*z1});
  if(f/d*z1>2)for(let j=1;j<5;j++)B3.face(T_('#7c4335'),[nx-6.6*z1,d+.4-.7*z1+5.7*z1*j/5,e+(9+5.4*j/5)*z1,nx+6.6*z1,d+.4-.7*z1+5.7*z1*j/5,e+(9+5.4*j/5)*z1,nx+6.6*z1,d+.4-.7*z1+5.7*z1*j/5+.1,e+(9.32+5.4*j/5)*z1,nx-6.6*z1,d+.4-.7*z1+5.7*z1*j/5+.1,e+(9.32+5.4*j/5)*z1]);
  B3.box({x,d,w:tw,l:tw,h:19.8*z1,e,front:null,side:T_('#d8d0c0'),top:T_('#5a2a22')});sp('tower',0);
  B3.hip({x,d:d-.4*z1,w:tw+.9*z1,l:tw+.9*z1,h:2.6*z1,r:.52,e:e+19.8*z1,roof:T_('#93513f')});B3.hip({x,d:d+tw*.22,w:(tw+.9*z1)*.54,l:(tw+.9*z1)*.54,h:9.6*z1,r:0,e:e+22.3*z1,roof:T_('#9c5a46')});
  const kx=R(B3.px(x,d+tw/2)),ky=B3.py(d+tw/2,e+33.6*z1),k=f/d*z1;c.fillStyle=B3.shade('#d8a84a');c.fillRect(kx,R(ky),max(1,R(k*.18)),max(1,R(k*1.9)));if(k>1.6)c.fillRect(R(kx-k*.45),R(ky+k*.5),max(2,R(k*1.1)),1)
 }};if(o.sx<-260||o.sx>w+260)return;(seat?queue:list).push(o)
}
// Strips along the back of an animal or the roof of a vehicle, visible from above only.
const COWBACK=[['#ad8762','#c4a07a'],['#e6e2da','#2c2932'],['#e6e2da','#a8583a']];
function backs(o){
 const e=o.lift/o.k,z1=o.px/o.k*UNIT[o.name],s=o.flip?-1:1,x=X+(o.sx-w*.5)/o.k,d=o.d,T_=v=>tone(v,d);if(eye<e+1.4*z1)return;
 if(o.name==='cow'){if((o.frame&31)===12||(o.frame&31)===13)return;const q=COWBACK[F(o.frame/32)];B3.tops(x,d,[-.12*s*z1,1.5*z1,e+1.30*z1,.62*z1,T_(q[0]),(-.35*s)*z1,.5*z1,e+1.31*z1,.6*z1,T_(q[1]),.42*s*z1,.32*z1,e+1.33*z1,.5*z1,T_(q[1])])}
 else if(o.name==='bus'){B3.tops(x,d,[-.4*s,10.8*z1,e+3.5*z1,2.5*z1,T_('#d8b04a'),-.4*s,9.6*z1,e+3.52*z1,2.1*z1,T_('#ece4cc'),-2*s,2*z1,e+3.7*z1,1.6*z1,T_('#b9b5ac')])}
}
function render(c,o){
 const e=o.clip;if(!e){draw(c,o);return}
 c.save();c.beginPath();c.moveTo(0,0);if(o.a>0){c.lineTo(0,h);c.lineTo(o.a,h)}
 for(let i=0,j;i<e.length;i=j){for(j=i+1;j<e.length&&e[j]===e[i];j++);c.lineTo(o.a+i,e[i]);c.lineTo(o.a+j,e[i])}
 const b=o.a+e.length;if(b<w){c.lineTo(b,h);c.lineTo(w,h)}c.lineTo(w,0);c.closePath();c.clip();draw(c,o);c.restore();c.globalAlpha=1
}
function draw(c,o){
 if(o.fn){o.fn(c);return}
 if(o.body){c.globalAlpha=o.alpha;saddle(c,o.body)}else if(o.name==='cow'||o.name==='bus'){c.globalAlpha=o.alpha;backs(o)}
 const s=S.get(o.name,o.frame,max(2,HEIGHT[o.name]*o.px),o.flip,mist(o.d));
 const x=R(o.sx-s.ax),y=R(o.sy-o.lift-s.ay),hh=s.height-o.cut;if(hh<1||y>h||x>w||x+s.width<0)return;
 if(o.shade){c.globalAlpha=o.alpha*.30*(1-lamp.night*.6)*(1-lamp.cover*.5);c.fillStyle='#12301f';const r=o.shade,yy=R(o.sy-o.lift);for(let j=-1;j<=1;j++)c.fillRect(R(o.sx-r*(j?.72:1)),yy+j,R(r*(j?1.5:2.1)),1)}
 c.globalAlpha=o.alpha;
 if(o.cut)c.drawImage(s,0,0,s.width,hh,x,y,s.width,hh);else c.drawImage(s,x,y)
}
// Cells keep their static furniture, including the height of the ground below it.
const cells=new Map();
function furniture(key,build){let a=cells.get(key);if(!a){if(cells.size>900)cells.clear();a=[];build(a);cells.set(key,a)}return a}
const over=(size,d,fn)=>{const r=w*.5*d/f+size*.7;for(let i=F((X-r)/size);i<=F((X+r)/size);i++)fn(i)};

// ---------------------------------------------------------------- meadow in front
const KINDS=['daisy','dandelion','gentian','edelweiss'];
function sward(vis){
 const wind=we.wind||0,gust=t*(1.3+wind*.03);
 // Narrow screens look down more steeply, so their first row starts closer.
 const d0=max(1.3,.85*f*2.2/(h-h*midAt(0)));
 for(let j=0;j<60;j++){
  const d=d0*1.074**j;if(d>35)break;if(ground(d)-.6*f/d>h+4)continue;
  const step=.40+d*.013,r=w*.5*d/f+.6,keep=d<13?1:mix(1,.40,sat((d-13)/18));
  for(let i=F((X-r)/step);i<=C((X+r)/step);i++){
   const s=i*2+j*7919+17,u=rand(s);if(u>keep)continue;
   const x=(i+rand(s+1))*step,dd=d*(.975+.05*rand(s+2)),room=nearBank(x)-dd;if(room<.35)continue;
   // Wind waves run through the grass; the glider presses it down as it passes.
   const wash=(1-sm(0,26,z))*(1-sm(3,8,abs(dd-18)))*sm(-9,-1,x-X)*(1-sm(1,4,x-X));
   const sway=max(0,min(4,R(1.1+1.15*sin(x*.55-gust*1.7+d*.3)+.6*sin(x*.17-gust)+wind*.03+wash*3)));
   const patch=n(x,dd*1.5,6.5)+.35*n(x+50,dd,2),q=rand(s+3);
   if(q<.012+.17*sm(.12,.6,patch)&&room>.6&&dd<27){
    const zone=n(x+400,dd*1.4,17)+.16*(rand(s+4)-.5),kind=zone<-.26?(x<-1700?0:2):zone<.02?0:zone<.27||x<-1700?1:3;
    put(KINDS[rand(s+7)>.94?F(rand(s+8)*(x<-1700?2:4)):kind],F(rand(s+5)*3)*5+sway,x,dd,.44+.14*rand(s+6),{alpha:vis})
   }else put(patch+.5*n(x+900,dd*1.3,11)+.25*(rand(s+9)-.5)<-.12?'grass2':'grass',F(rand(s+5)*4)*5+sway,x,dd,(room<1.4?.86:.50)+.26*rand(s+6)+.12*patch,{alpha:vis})
  }
 }
 // Sedge along the far shore
 over(1.3,48,i=>{const s=i*53+5,x=(i+rand(s))*1.3;if(rand(s+1)<.7)put('grass',F(rand(s+2)*4)*5+1+R(sin(x*.5-gust*1.6)+.3),x,farBank(x)+.35+rand(s+3)*.8,.9+rand(s+4)*.5,{alpha:vis})});
 // Butterflies above the flowers
 if(lamp.night<.4&&!(we.rain>0.02))over(3.4,9,i=>{const s=i*911+3;if(rand(s)<.80)return;const p=rand(s+1)*9,x=i*3.4+1.1*sin(t*.9+p)+.5*sin(t*2.3+p),d=8.4+rand(s+2)*4;put('butterfly',F(rand(s+3)*3)*2+(F(t*9+p)&1),x,d,1,{lift:.75+.25*sin(t*1.7+p)+.12*sin(t*6+p),alpha:vis,flip:cos(t*.9+p)<0})})
}
function cow(x,d,s,vis,calf,herd){
 d=real(x,d);
 const coat=F(rand(s+1)*2.99),gap=x-X,m=rand(s+2),flip=rand(s+3)<.45,size=(calf?.58:1)*(.94+.12*rand(s+4));let fr,xx=x;
 const alert=gap>-4&&gap<8+rand(s+5)*5&&d<46;
 if(calf&&gap<6&&d<46){const a=min(3.2,max(0,(6-gap)/cr));xx+=a*4.6;fr=a<3.2?16+(F(t*13+m*8)&7):14}
 else if(m<.24){fr=alert?13:12}
 else if(m<.50||herd){const q=(t*.30+rand(s+6))%1,v=.55;xx+=(flip?-1:1)*(q-.5)*v/.30;fr=F(t*7+m*8)&7}
 else fr=alert?14+(F(t*.8+m*5)&1):8+(F(t*1.5+m*4)&3);
 put('cow',coat*32+fr,xx,d,size,{flip:flip&&!(calf&&gap<6),alpha:vis,shade:1.05*size,lift:d>58?height(xx,d):0})
}
function nearMeadow(vis){
 const P=37;
 over(P,26,i=>{
  let kind_=mod(i*5+mod(F(i/8),2),8);if(i*P<-1500){if(i*P<START+1100||kind_===2||kind_===3||kind_===5||kind_===7)return}
  const s=i*617+11,x=i*P+8+rand(s)*12,shore=q=>min(nearBank(q-2),nearBank(q),nearBank(q+2))-1.5,nb=min(shore(x-6),shore(x),shore(x+6)),kind=mod(i*5+mod(F(i/8),2),8),at=(q,a,b)=>min(shore(q),a+b);
  if(kind===0||kind===4||kind===7&&nb<=21||kind===1&&rand(s+12)<.5){ // cows, sometimes with a calf
   if(nb<15)return;const c=3+F(rand(s+2)*2.4);for(let j=0;j<c;j++){const q=x-9+j*6.2+rand(s+j)*2;cow(q,at(q,18.5,rand(s+j*3+7)*13),s+j*41,vis,j===1&&rand(s+9)<.7)}
  }else if(kind===2){ // marmot colony
   if(nb<13)return;put('boulder',F(rand(s+30)*4),x+7.4,at(x+7,16,1),.8,{alpha:vis});
   for(let j=0;j<4;j++){const mx=x-5+j*3.1+rand(s+j*5),md=at(mx,13.5,rand(s+j*7)*4),gap=mx-X,dive=gap<4.5+rand(s+j)*3,u=(t*.35+rand(s+j*9))%1;put('marmot',dive?(gap>3.3+rand(s+j)*3?5:6):gap<11+rand(s+j)*3?2:u<.35?0:u<.6?1:u<.8?3+(F(t*5)&1):0,mx,md,1.15,{alpha:vis,flip:rand(s+j*11)<.4})}
  }else if(kind===1){if(nb<16)return;put('signpost',0,x,at(x,20,3),1,{alpha:vis});put('boulder',2,x+2.4,at(x+2,19,3),.7,{alpha:vis})
  }else if(kind===3){ // a few alpine roses between stones
   for(let j=0;j<4;j++){const ax=x-9+j*5+rand(s+j)*3,ad=14+rand(s+j*3)*8,rose=rand(s+j*5)>.4;if(ad<shore(ax))put(rose?'alpenrose':'boulder',rose?F(rand(s+j*7)*3)*5+max(0,min(4,R(1+sin(t*1.4+ax)))):F(rand(s+j)*4),ax,ad,.72+rand(s+j*9)*.3,{alpha:vis})}
  }else if(kind===5){ // goats
   if(nb<17)return;for(let j=0;j<5;j++){const gx=x-7+j*3.3+rand(s+j)*1.5,gd=at(gx,17.5,rand(s+j*3)*8),gap=gx-X,run=gap<5&&rand(s+j*5)<.6,a=run?min(2.4,(5-gap)/cr):0,m=rand(s+j*7);put('goat',run&&a<2.4?((F(t*7+j)&1)?11:F(t*14)&7):m<.4?8+(F(t*2+j)&1):m<.6?10:F(t*7+j*2)&7,gx+a*3.4+(m>=.6&&!run?((t*.25+m)%1-.5)*2.4:0),gd,.95*(j===3?.62:1),{alpha:vis,flip:m<.3&&!run,shade:.55})}
  }else if(kind===6){ // old fence along the shore, a cow behind it
   if(nb<18)return;for(let j=0;j<8;j++){const fx=x-13+j*3.28;put('fence',mod(i+j,5),fx,at(fx,18.5,.6*sin(fx*.12)),.9,{alpha:vis})}if(nb>21)cow(x,at(x,22,4),s+77,vis)
  }else if(nb>20)put('ibex',F(t*.7+rand(s)*4)&3,x,at(x,22,4),.9,{alpha:vis,flip:rand(s+5)<.5})
 });
 // River boulders with foam on the upstream side
 over(9,34,i=>{const s=i*313+77;if(rand(s)<.60)return;const x=i*9+rand(s+1)*8,a=nearBank(x)+1.5,b=farBank(x)-1.5,d=a+rand(s+2)*(b-a);const o=put('boulder',F(rand(s+3)*4),x,d,.45+rand(s+4)*.5,{alpha:vis,lift:-.22,front:false});if(o){o.cut=max(1,R(.26*o.k));o.foam=1}});
}
// ---------------------------------------------------------------- far bank and hillside
const pitch=d=>eye/d<.07?0:eye/d<.18?5:10;
function farBankScenes(vis){
 const P=136,N=night?NIGHT:0,FAR=27;
 over(58,80,i=>{const s=i*941+19;if(rand(s)<.16||i*58<START+1150)return;const c=i*58+rand(s+1)*20;for(let j=0;j<4+F(rand(s+2)*4);j++){const q=c+rand(s+j*3)*26,d=57+rand(s+j*5)*24;if(rand(s+3)<.86)cow(q,d,s+j*47,vis,j===2,j===1);else put(j<2?'maple':'boulder',j,q,d,j<2?.34+rand(s+j)*.12:1.1,{alpha:vis})}});
 over(P,98,i=>{
  if(i*P<-1750||i*P>-560&&i*P<-120)return;const s=i*719+5,kind=mod(i*3+mod(F(i/7),2)+2,7),x=i*P+60+(rand(s)-.5)*24,at=(name,fr,dx,d1,size,o={},d=real(x+dx,d1+FAR))=>(name==='chalet'||name==='stadel'?chalet:put)(name,fr,x+dx,d,size,{alpha:vis,lift:height(x+dx,d),...o});
  const smoke=(dx,d1,hh)=>{const d=real(x+dx,d1+FAR),k=f/d,sx=w*.5+(x+dx-X)*k,b=height(x+dx,d);if(sx>-60&&sx<w+60)list.push({d:d-.1,fn(c){for(let j=0;j<12;j++){const u=(t*.16+j/12)%1;c.globalAlpha=vis*.42*(1-u);c.fillStyle=lamp.night>.4?'#56607c':'#f2efe8';const r=max(1,R(k*(.16+.55*u)));c.fillRect(R(sx+(u*u*4.5+.3*sin(u*9+j))*k),R(ground(d)-(b+hh+u*5)*k),r,r)}}})};
  const trees=(...a)=>{for(let j=0;j<a.length;j+=2)if(rand(s*3+j*7)<.5)at(rand(s+j)>.2?'spruce':'maple',F(rand(s+j*3)*5)+pitch(a[j+1]+FAR),a[j],a[j+1]-2,.44+rand(s+j*7)*.22)};
  if(kind===0){at('chalet',N,-16,60,.84);at('chalet',N+1,9,64,.8,{flip:true});at('woodpile',0,-1.5,58.5,1);at('fountain',F(t*7)&3,-26,57,1.1);at('farmer',F(t*1.4)&3,2,57.2,1,{shade:.4});at('dog',F(t*8)&7,5+sin(t*.4)*3,56.6,1,{flip:cos(t*.4)<0});smoke(-11,60.4,10.6);trees(-32,64,24,66,31,63);for(let j=0;j<3;j++)at('fence',j,18+j*3.28,57,1)}
  else if(kind===1){church(x,real(x,92),height(x,real(x,92)),.8,vis);at('chalet',N+2,-25,62,.7);at('maple',1,19,60,.95);at('maple',0,-12,63,.8);trees(30,66,-38,65);for(let j=0;j<2;j++)at('hiker',8*(j+2)+(F(t*8+j*3)&7),6+j*2+mod(t*1.2,16)-8,57.4,1)}
  else if(kind===2){for(let j=0;j<3;j++)at('alphorn',4*j+(F(t*1.6+j*.7)&3),-9+j*6.4,56.2+j*.5,1.15,{shade:.5});at('flag',F(t*7)%6,-14,58,1.1);at('chalet',N+3,17,63,.82);at('farmer',2,-15.8,57,1);smoke(22,63.4,10.4);trees(-26,63,-34,66,36,64);at('boulder',1,-20,57.5,1.4)}
  else if(kind===3){for(let j=0;j<8;j++)cow(x-24+j*6.6+rand(s+j)*3,56.6+FAR+rand(s+j*5)*9,s+j*43,vis,j%4===2,j>5);at('stadel',0,30,63,.95);at('farmer',F(t)&3,-29,57,1);trees(39,65,-38,66)}
  else if(kind===4){at('stadel',0,-18,60,1);at('stadel',0,-2,65,.9,{flip:true});at('chalet',N+1,20,62,.8);at('woodpile',1,8,58,1);smoke(25,62.4,10.2);for(let j=0;j<4;j++)at('goat',j&1?8+(F(t*2+j)&1):F(t*6+j)&7,-9+j*4,56.8+j*.4,1,{shade:.5});trees(-31,65,32,66)}
  else if(kind===5){trees(-34,60,-29,65,-23,62,-14,66,-8,61,3,66,11,62,19,65,25,60,33,64);at('signpost',0,-3,56.4,1.15);for(let j=0;j<3;j++)at('hiker',8*j+(F(t*8+j*3)&7),mod(t*1.3,20)-10+j*2,56.2,1);at('ibex',F(t*.6)&3,14,58,1.2)}
  else{at('chalet',N+3,-20,63,.74);at('chalet',N,0,60.5,.8);at('chalet',N+2,21,64,.72,{flip:true});at('maple',0,-9,57.6,.62);at('flag',F(t*6)%6,10,58,1);at('fountain',F(t*7)&3,12.5,57,1.1);smoke(5,61,10);for(let j=0;j<2;j++)cow(x+28+j*5,58+FAR+j*2,s+j*17,vis);trees(-34,66,37,65)}
 })
}
const stand=(o,vis,N)=>{
 const [name,fr,x,d,size,e,flip]=o;
 if(name==='church')church(x,d,e,size,vis,true);
 else if(name==='chalet'||name==='stadel')chalet(name,fr+(name==='chalet'?N:0),x,d,size,{lift:e,flip,alpha:vis,seat:true});
 else if(name==='cow')put(name,fr,x,d,size,{lift:e,flip,alpha:vis,seat:true});
 else put(name,fr+pitch(d),x,d,size,{lift:e,flip:name!=='maple'&&flip,alpha:vis,seat:true})
};
const settle=(a,q)=>{if(q[2]<-1700||q[2]>ROCK[0]-25&&q[2]<ROCK[1]+25&&!/spruce/.test(q[0]))return;q[3]=real(q[2],q[3]);a.push([...q,height(q[2],q[3]),rand(R(q[2]*7))<.5])};
function hills(vis){
 // The slope beyond the line, and the side valley seen under and over the arches.
 const N=night?NIGHT:0,gone=d=>eye*2.3>d;
 if(!gone(325))over(38,300,i=>{for(const o of furniture('a'+i,a=>{
  for(let j=0;j<8;j++){
   const s=i*131+j*977+9,x=(i+rand(s))*38,d=141+rand(s+1)*175,k=hillside(x,d),u=abs(x-gapAt(R((x-30)/V)));
   if(k>.35){if(rand(s+2)<.66)settle(a,['spruce',F(rand(s+3)*5),x,d,.60+rand(s+4)*.38]);else if(d>165&&j<5)settle(a,[rand(s+5)<.5?'chalet':'stadel',F(rand(s+6)*4),x,d,.8])}
   else if(j<3&&d>185)settle(a,[rand(s+5)<.62?'maple':'spruce',F(rand(s+6)*5),x,d,.55+rand(s+7)*.4]);
   else if(j===4&&u<90)settle(a,['cow',32*F(rand(s+5)*3)+8+F(rand(s+6)*3),x,146+rand(s+7)*30,1])
  }}))stand(o,vis,N)});
 // A village in every side valley
 if(!gone(360))over(V,340,i=>{for(const o of furniture('v'+i,a=>{
  const c=gapAt(i),s=i*337,cx=c+(rand(s)-.5)*70;settle(a,['church',0,cx,238,.95]);
  for(let j=0;j<13;j++){const d=184+rand(s+j*3)*150,x=c+(rand(s+j*5+1)-.5)*(150+d*.1);if(abs(x-cx-5)<20&&abs(d-238)<26)continue;settle(a,[rand(s+j)<.78?'chalet':'stadel',F(rand(s+j*7)*4),x,d,.8+rand(s+j*9)*.2])}
  for(let j=0;j<11;j++)settle(a,[rand(s+j*2)<.5?'maple':'spruce',F(rand(s+j*4)*5),c+(rand(s+j*6+70)-.5)*190,190+rand(s+j*8+70)*150,.6+rand(s+j)*.3])
 }))stand(o,vis,N)});
 // Farms, herds and groups of trees up to the valley floor
 if(!gone(900))over(150,800,i=>{for(const o of furniture('f'+i,a=>{
  for(let j=0;j<4;j++){const s=i*433+j*71,x=(i+rand(s))*150,d=345+rand(s+1)*560;if(lineNear(d)>.02)continue;if(rand(s+8)<.62){settle(a,[j&1?'stadel':'chalet',F(rand(s+3)*4),x,d,.95]);for(let m=0;m<3;m++)settle(a,[rand(s+m)<.6?'maple':'spruce',F(rand(s+m*3)*5),x-14+m*13+rand(s+m*5)*5,d+6+rand(s+m*7)*14,.7+rand(s+m)*.4])}else for(let m=0;m<7;m++)settle(a,['cow',32*(F(rand(s+9)*3))+8+F(rand(s+m)*3),x+rand(s+m*3)*46,min(d,560)+rand(s+m*5)*30,1.05])}
  for(let j=0;j<3;j++){const s=i*811+j*37,x=(i+rand(s))*150,d=350+rand(s+1)*520;if(lineNear(d)>.02)continue;for(let m=0;m<6;m++)settle(a,['spruce',F(rand(s+m)*5),x+rand(s+m*3)*42,d+rand(s+m*5)*30,.8+rand(s+m*7)*.4])}
 }))stand(o,vis,N)})
}
// Towns of solid houses on the valley floor and the slopes, in sight until about 900 m
function towns(vis){
 over(TOWN,1900,i=>{if(i*TOWN<-1900&&(i*TOWN<START+1200||lakeEdge(townAt(i)[0],townAt(i)[1])<260))return;for(const o of furniture('t'+i,a=>{
  const [cx,cd,r]=townAt(i),s0=i*773+31;const add=(x,d,o)=>{const e=height(x,d);if(x>-1900&&(abs(d-valley(x))<34||lineNear(d)>.05)||d<railD(x)+16)return;if(abs(height(x,d+14)-e)>8||abs(height(x+14,d)-e)>8)return; // nobody builds on a rock face
   a.push({x,d,e,...o})};
  add(cx+6,cd+4,{church:1});
  for(let j=0;j<34;j++){const s=s0+j*19,u=j*2.39996,q=sqrt((j+1.6)/34)*r,x=cx+cos(u)*q*1.25+rand(s)*9,d=cd+sin(u)*q*.85+rand(s+1)*9;if(abs(x-cx-9)<19&&abs(d-cd-4)<17)continue;const big=1.12+rand(s+2)*.55,wd=rand(s+5)<.6;
   add(x,d,{half:6.4*big,wall:5*big,he:5.6*big,hr:(8.8+rand(s+3))*big,l:(10+rand(s+4)*4)*big,roof:F(rand(s+6)*2.7),seed:s,base:'#e4dccc',timber:wd?'#6b4835':'#e4dccc'})}
  for(let j=0;j<16;j++){const s=s0+j*7+900,u=rand(s)*7,q=r*(.3+1.1*rand(s+1));add(cx+cos(u)*q*1.2,cd+sin(u)*q*.9,{tree:rand(s+2)<.6?'maple':'spruce',v:F(rand(s+3)*5),size:.85+rand(s+4)*.4})}
 })){
  const k=f/o.d,sx=w*.5+(o.x-X)*k;if(sx<-40||sx>w+40||ground(o.d)-o.e*k>h+30)continue;
  if(o.church)church(o.x,o.d,o.e,1.35,vis,true);
  else if(o.tree)put(o.tree,o.v+pitch(o.d),o.x,o.d,o.size,{lift:o.e,alpha:vis,seat:true});
  else queue.push({d:o.d,sx,sy:ground(o.d),lift:o.e*k,cut:0,h3:o.hr*k,fn(c){c.globalAlpha=vis;villa(c,o,o.half*2*k)}})
 }})
}
// ================================================================ RAILWAY (train.js)
// Every car is a straight chord on a curved line: painted side in perspective columns, real roof,
// nose and end faces behind it. Artwork in tenths of a metre, rail top at y 0, cars centred on x 0.
const RAIL='17161c 2c2b34 4a4a54 747680 a4a8ae d2d1cb efebe1 fffaf0 6f1218 9c1a20 c8262a e64a40 f58a70 24435e 3f7196 86b6d2 ffd98a ffb347 fff1c0 c98d64 6b4a3a f5bc18 2f6f6a 4b3126 6b4532 8f6244 b3835a 3f5a44 62795a c9b48c';
const RGLOW=[16,17,18];
const GLYPH=['1110010000 1110','1001010000 1001','1001011100 1001','1110010010 1110','1010010010 1001','1001010010 1001','1001010010 1110'].map(r=>r.replace(' ',''));
function lettering(g,xc,top,u,ox,oy,ink){
 // xc and top in artwork units; one letter pixel is a whole number of screen pixels
 const q=max(1,R(1.75/u))*u;if(q>3)return;const x0=(R((xc+ox)/u)*u)-ox-7*q,y0=(R((top+oy)/u)*u)-oy;
 GLYPH.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='1')box(g,ink,x0+i*q,y0+j*q,q,q)})
}
const bogie=(g,x,q=9,r=5.2)=>{
 box(g,'#17161c',x-q-7,-10,q*2+14,5);
 for(const s of [-q,q]){oval(g,'#17161c',x+s,-r,r,r);oval(g,'#747680',x+s,-r,r*.70,r*.70);oval(g,'#4a4a54',x+s,-r,r*.38,r*.38)}
 box(g,'#4a4a54',x-q-5,-9.4,q*2+10,2);box(g,'#a4a8ae',x-2,-8.8,4,2)
};
const under=(g,a,b,seed)=>{box(g,'#2c2b34',a,-12,b-a,4);let x=a+4;for(let i=0;x<b-16;i++){const l=12+rand(seed+i)*16;box(g,i&1?'#4a4a54':'#2c2b34',x,-10,l,5.6);if(i&1)box(g,'#747680',x+1,-9.6,l-2,1.6);x+=l+5+rand(seed+i*3)*8}};
const CLOTHES=['#c8262a','#efebe1','#2f6f6a','#f5bc18','#3f7196'];
// One window with sheen, or lamplight and somebody inside
function pane(g,x,y,a,b,N,s){
 box(g,N?'#ffd98a':'#24435e',x,y,a,b);
 if(N)box(g,'#fff1c0',x,y,a,b*.34);else{poly(g,'#3f7196',[x,y,x+a*.72,y,x+a*.30,y+b,x,y+b]);poly(g,'#86b6d2',[x+a*.10,y,x+a*.46,y,x+a*.10,y+b*.78,x,y+b*.9,x,y+b*.3])}
 if(rand(s)<.66){const c=x+a*(.45+.3*rand(s+1));box(g,N?'#6b4a3a':CLOTHES[F(rand(s+2)*4.99)],c-3.4,y+b-4,6.8,4);oval(g,N?'#4b3126':'#c98d64',c,y+b*.52,2.5,2.9)}
}
function roofLine(g,a,b,top,c='#a4a8ae',hi='#d2d1cb',lo='#747680'){poly(g,lo,[a,top+7,a+3,top+3,a+9,top,b-9,top,b-3,top+3,b,top+7]);poly(g,c,[a+2,top+5,a+4,top+2.6,a+10,top,b-10,top,b-4,top+2.6,b-2,top+5]);box(g,hi,a+9,top,b-a-18,2)}
function pantograph(g,x,y,top){line(g,'#2c2b34',2.2,[x-9,y,x+10,y]);line(g,'#4a4a54',2,[x-6,y,x+8,(y+top)/2]);line(g,'#2c2b34',2,[x+8,(y+top)/2,x-1,top]);line(g,'#17161c',2.2,[x-9,top,x+8,top])}
const carArt=(w_,draw)=>({w:w_+8,h:70,ox:w_/2+4,oy:69,pal:RAIL,glow:RGLOW,solid:.42,draw(g,fr,u){draw(g,fr>=NIGHT,u,fr&15)}});
const door=(g,x,c,hi,N,y=-41)=>{box(g,'#6f1218',x-7.5,y,15,31);box(g,c,x-6.4,y+1,12.8,29);box(g,hi,x-6.4,y+1,12.8,1.8);for(const s of [-4.8,1])box(g,N?'#ffd98a':'#24435e',x+s,y+4,3.8,13);box(g,'#a4a8ae',x-.5,y+2,1,27);box(g,'#a4a8ae',x-8,-10,16,1.8)};

// --- express: white coaches with a dark window band, red dining car, red streamlined engine
const EXL=236;
function coachBody(g,N,s,{first=false}={}){
 const a=-EXL/2,b=EXL/2;under(g,-72,72,s);bogie(g,-90);bogie(g,90);
 roofLine(g,a,b,-50);for(const x of [-70,-18,34,76]){box(g,'#747680',x,-51.6,14,2);box(g,'#efebe1',x,-51.6,14,.9)}
 box(g,'#a4a8ae',a+1,-44,EXL-2,34);box(g,'#d2d1cb',a+1.6,-44,EXL-3.2,32);box(g,'#efebe1',a+2,-43.6,EXL-4,26);box(g,'#fffaf0',a+2,-43.6,EXL-4,1.8);
 box(g,'#c8262a',a+1.6,-18,EXL-3.2,5);box(g,'#9c1a20',a+1.6,-14.4,EXL-3.2,1.6);if(first)box(g,'#f5bc18',-88,-42.4,176,2.2);
 box(g,'#2c2b34',-89,-39.6,178,16);for(let i=0;i<8;i++)pane(g,-86+i*21.8,-38,18.4,12.8,N,s*31+i*7);
 door(g,-101,'#c8262a','#e64a40',N);door(g,101,'#c8262a','#e64a40',N)
}
def('exCoach',carArt(EXL,(g,N,u,v)=>coachBody(g,N,11+v*5,{first:v===1})));
def('exDine',carArt(EXL,(g,N)=>{
 const a=-EXL/2,b=EXL/2;under(g,-72,72,77);bogie(g,-90);bogie(g,90);roofLine(g,a,b,-50);for(let i=0;i<9;i++)box(g,i&1?'#747680':'#d2d1cb',-64+i*7,-52,5,2.4);
 box(g,'#6f1218',a+1,-44,EXL-2,34);box(g,'#c8262a',a+1.6,-44,EXL-3.2,30);box(g,'#e64a40',a+1.6,-44,EXL-3.2,3);box(g,'#9c1a20',a+1.6,-15.6,EXL-3.2,4);box(g,'#efebe1',a+1.6,-20,EXL-3.2,2.4);
 for(let i=0;i<5;i++){const x=-88+i*28;box(g,'#6f1218',x-1.4,-40.4,26.8,18);pane(g,x,-39,24,15.4,N,300+i*7);box(g,'#fffaf0',x+2,-26.4,20,2);box(g,'#f5bc18',x+11,-31,3,4.6)}
 for(let i=0;i<4;i++)box(g,'#6f1218',56+i*7,-38,4,9);door(g,-103,'#9c1a20','#e64a40',N);door(g,103,'#9c1a20','#e64a40',N);
}));
const LKL=188;
def('exLoco',carArt(LKL,(g,N)=>{
 under(g,-34,34,5);bogie(g,-60,12,6);bogie(g,56,12,6);
 const P=[-94,-10,-94,-43,-91,-47,-86,-50,44,-50,58,-48,72,-39,86,-27,93,-20,94,-10];
 poly(g,'#6f1218',P);poly(g,'#c8262a',[-93,-14,-93,-43,-90,-46.6,-86,-49.4,44,-49.4,58,-47.6,71,-39,85,-27,92,-19,93,-14]);
 poly(g,'#e64a40',[-92,-39,-92,-43,-86,-49.4,44,-49.4,58,-47.6,66,-42,50,-40]);box(g,'#f58a70',-85,-49.6,132,1.6);
 poly(g,'#9c1a20',[-93,-10,-93,-15.4,93,-15.4,93.6,-10]);
 // white flash running into the nose
 poly(g,'#efebe1',[-93,-23,30,-23,60,-20,88,-20,92,-17,92,-15.4,-93,-15.4]);poly(g,'#d2d1cb',[-93,-17.6,92,-17.6,92.6,-15.4,-93,-15.4]);
 // cab
 poly(g,'#17161c',[55,-45.6,59,-46.6,71,-38.6,82,-28.6,64,-29]);poly(g,N?'#ffd98a':'#24435e',[58.6,-44,60,-45,70,-38,78,-30.4,66,-30.6]);poly(g,N?'#fff1c0':'#86b6d2',[60,-45,66,-41,69,-34,66,-36]);
 poly(g,'#17161c',[37,-44,51,-44,55,-29,37,-29]);poly(g,N?'#ffd98a':'#24435e',[38.6,-42.6,49.6,-42.6,53,-30.6,38.6,-30.6]);if(!N)poly(g,'#86b6d2',[38.6,-42.6,46,-42.6,38.6,-33]);oval(g,N?'#4b3126':'#c98d64',46,-35,2.6,3);box(g,'#3f7196',43,-32.6,7,2.6);
 box(g,'#6f1218',24,-42,1.2,30);box(g,'#d2d1cb',27.6,-36,1.6,20);
 // grilles and portholes
 for(let k=0;k<3;k++){const x=-86+k*27;box(g,'#4a4a54',x,-43,22,15);for(let j=0;j<5;j++)box(g,j&1?'#a4a8ae':'#747680',x+1,-42.4+j*3,20,1.6)}
 for(const x of [2,13]){oval(g,'#6f1218',x,-36,4.6,4.6);oval(g,N?'#ffd98a':'#24435e',x,-36,3.4,3.4)}
 oval(g,N?'#fff1c0':'#fffaf0',88.6,-19.6,2.8,2.4);box(g,'#a4a8ae',-94,-11.4,188,1.6);poly(g,'#2c2b34',[80,-10,95,-10,92,-3,82,-4]);
 for(const [x,l] of [[-80,26],[-40,18],[18,20]]){box(g,'#4a4a54',x,-53,l,3.6);box(g,'#a4a8ae',x,-53,l,1.4)}pantograph(g,-8,-51,-66);line(g,'#2c2b34',1.6,[-70,-54.6,-52,-55.4])
}));
def('exTail',carArt(EXL,(g,N)=>{
 under(g,-66,72,41);bogie(g,-86);bogie(g,90);const b=EXL/2;
 poly(g,'#747680',[-86,-46,-80,-50,b-9,-50,b-3,-47,b,-43,-90,-43]);box(g,'#a4a8ae',-80,-49.6,b+70,4);box(g,'#d2d1cb',-78,-50,b+68,1.8);
 poly(g,'#6f1218',[-118,-10,-117,-20,-109,-28,-96,-40,-86,-46,-60,-46,-60,-10]);poly(g,'#c8262a',[-117,-14,-116,-19.4,-108,-27.4,-95,-39.4,-85,-45,-60,-45,-60,-14]);poly(g,'#e64a40',[-104,-31,-95,-39.4,-85,-45,-60,-45,-60,-40]);
 poly(g,'#17161c',[-107,-28,-95,-39,-86,-44.6,-80,-44,-88,-29]);poly(g,N?'#ffd98a':'#24435e',[-103,-29.6,-94,-38,-86,-43,-83.4,-42.6,-91,-30.4]);if(!N)poly(g,'#86b6d2',[-94,-38,-86,-43,-92,-32]);
 box(g,'#d2d1cb',-60,-44,b+59,32);box(g,'#efebe1',-60,-43.6,b+58,26);box(g,'#c8262a',-116,-18,b+114.6,5);box(g,'#9c1a20',-117,-14.4,b+115.6,2.4);box(g,'#efebe1',-114,-20.4,54,2.4);
 box(g,'#17161c',-78,-42,12,14);box(g,N?'#ffd98a':'#24435e',-76.6,-40.6,9,11);
 box(g,'#2c2b34',-42,-39.6,131,16);for(let i=0;i<6;i++)pane(g,-39+i*21.4,-38,18.2,12.8,N,500+i*7);door(g,-52,'#c8262a','#e64a40',N);door(g,101,'#c8262a','#e64a40',N);
 oval(g,'#e64a40',-114.6,-19.6,2.4,2.2);box(g,'#a4a8ae',-117,-11.4,235,1.6)
}));

// --- narrow gauge: red carriages with a cream line and the three letters
const RBL=186;
function rhBody(g,N,s,v,u){
 const a=-RBL/2,b=RBL/2,ox=RBL/2+4;under(g,-52,52,s);bogie(g,-68,8,4.8);bogie(g,68,8,4.8);
 if(v===2){ // panorama car: the glass climbs into the roof
  poly(g,'#6f1218',[a+1,-10,a+1,-38,a+6,-46,a+12,-49,b-12,-49,b-6,-46,b-1,-38,b-1,-10]);poly(g,'#c8262a',[a+2,-14,a+2,-38,a+7,-45,a+12,-48,b-12,-48,b-7,-45,b-2,-38,b-2,-14]);
  for(const x0 of [-74,20]){poly(g,'#2c2b34',[x0,-24,x0,-41,x0+5,-49,x0+50,-49,x0+55,-41,x0+55,-24]);for(let i=0;i<3;i++){const x=x0+2.4+i*17;pane(g,x,-39.6,15,14.4,N,700+x0+i*7);poly(g,N?'#ffd98a':'#86b6d2',[x+(i?0:1.4),-41.6,x+(i?0:3.4),-47.4,x+(i>1?12:15),-47.4,x+(i>1?14:15),-41.6])}}
 }else{
  roofLine(g,a+1,b-1,-49);box(g,'#6f1218',a+1,-43,RBL-2,33);box(g,'#c8262a',a+2,-43,RBL-4,29);box(g,'#e64a40',a+2,-43,RBL-4,2.6);
  const m=v===1?[-74,-56,30,48,66]:[-74,-56,-38,24,42,60];for(const x of m){box(g,'#6f1218',x-1.2,-39.6,16.4,15.6);pane(g,x,-38.4,14,13,N,s*13+x)}
  if(v===1){box(g,'#6f1218',-38,-41,20,30);box(g,'#9c1a20',-37,-40,18,28);for(const x of [-35,-26])box(g,N?'#ffd98a':'#24435e',x,-37.6,6.4,8)}
  for(const x of [-60,-8,44])box(g,'#747680',x,-51,16,2.4)
 }
 box(g,'#9c1a20',a+2,-14.6,RBL-4,3.6);box(g,'#efebe1',a+2,-20.4,RBL-4,2.2);
 for(const x of [-84,84]){box(g,'#6f1218',x-5.4,-41,10.8,30);box(g,'#e64a40',x-4.4,-40,8.8,28);box(g,N?'#ffd98a':'#24435e',x-2.6,-37.4,5.2,11)}
 box(g,'#a4a8ae',a+1,-11.4,RBL-2,1.4);lettering(g,v===2?.5:v===1?7:3.6,-41,u,ox,69,'#fffaf0')
}
def('rhCoach',carArt(RBL,(g,N,u,v)=>rhBody(g,N,21+v*9,v,u)));
const RLL=160;
def('rhLoco',carArt(RLL,(g,N,u)=>{
 under(g,-26,26,9);bogie(g,-50,11,5.6);bogie(g,50,11,5.6);
 const P=[-79,-10,-80,-24,-73,-43,-66,-48,66,-48,73,-43,80,-24,79,-10];poly(g,'#6f1218',P);poly(g,'#c8262a',P.map((v,i)=>i&1?(v>-12?-14:v+.8):v*.987));poly(g,'#e64a40',[-72,-40,-71,-43,-65,-47.2,65,-47.2,71,-43,72,-40]);box(g,'#f58a70',-62,-47.4,124,1.6);
 box(g,'#efebe1',-79,-22.4,158,2.8);poly(g,'#efebe1',[-50,-14,-38,-22,-24,-22,-36,-14]);poly(g,'#efebe1',[50,-14,38,-22,24,-22,36,-14]);box(g,'#9c1a20',-79,-15,158,3);
 for(const s of [-1,1]){const q=(...p)=>p.map((v,i)=>i&1?v:v*s);poly(g,'#17161c',q(62,-27,62,-42,71,-41,77.6,-27));poly(g,N?'#ffd98a':'#24435e',q(64,-28.4,64,-40.6,70,-39.8,75.4,-28.4));if(!N)poly(g,'#86b6d2',q(67,-40.2,70,-39.8,73,-33));
  box(g,'#17161c',s>0?45:-57,-42,12,15);box(g,N?'#ffd98a':'#24435e',s>0?46.4:-55.6,-40.6,9.2,12);if(!N)poly(g,'#86b6d2',s>0?[46.4,-40.6,52,-40.6,46.4,-32]:[-55.6,-40.6,-50,-40.6,-55.6,-32]);oval(g,'#fffaf0',s*77,-19.4,2.6,2.4);box(g,'#d2d1cb',s*42-.8,-36,1.6,21)}
 for(const x of [-36,18]){box(g,'#4a4a54',x,-43,18,11);for(let j=0;j<4;j++)box(g,j&1?'#747680':'#a4a8ae',x+1,-42.4+j*2.8,16,1.4)}
 lettering(g,0,-42,u,RLL/2+4,69,'#fffaf0');box(g,'#a4a8ae',-79,-11.4,158,1.6);
 box(g,'#4a4a54',-56,-51,28,3.6);box(g,'#a4a8ae',-56,-51,28,1.3);box(g,'#747680',26,-51,30,3.4);pantograph(g,4,-49,-66)
}));

// --- old Gotthard line: the articulated engine with its long bonnets, and mixed goods wagons
const KRL=206;
def('kroko',carArt(KRL,(g,N)=>{
 for(const s of [-1,1]){
  const X_=v=>v*s,P=(...p)=>p.map((v,i)=>i&1?v:v*s),b=(c,x,y,w_,h_)=>box(g,c,s>0?x:-x-w_,y,w_,h_);
  b('#17161c',30,-14,72,5);for(const x of [44,60,76]){oval(g,'#17161c',X_(x),-7,7.2,7.2);oval(g,'#6f1218',X_(x),-7,5.4,5.4);oval(g,'#a4a8ae',X_(x),-7,2,2)}oval(g,'#17161c',X_(94),-4.4,4.4,4.4);oval(g,'#6f1218',X_(94),-4.4,2.8,2.8);
  poly(g,'#4b3126',P(31,-12,31,-35,38,-37,92,-34,100,-30,102,-12));poly(g,'#6b4532',P(32,-15,32,-34,38,-36,92,-33,99,-29.4,101,-15));poly(g,'#8f6244',P(34,-33,38,-36,92,-33,98,-30));poly(g,'#b3835a',P(38,-36.4,92,-33.6,92,-32.4,38,-35));
  for(let k=0;k<3;k++){b('#4b3126',39+k*17,-30,13,11);for(let j=0;j<3;j++)b(j&1?'#6b4532':'#b3835a',40+k*17,-29+j*3.6,11,1.4)}b('#a4a8ae',31,-37.8,52,1.4);
  b('#17161c',100,-14,4,5);oval(g,N?'#fff1c0':'#efebe1',X_(98),-26,2.8,2.8);b('#a4a8ae',34,-14.6,66,1.4)
 }
 box(g,'#17161c',-28,-13,56,5);box(g,'#4b3126',-31,-47,62,36);box(g,'#6b4532',-30,-46,60,32);box(g,'#8f6244',-30,-46,60,3);
 for(const x of [-27,14]){box(g,'#4b3126',x-1,-42,15,15);pane(g,x,-41,13,13,N,x+90)}box(g,'#4b3126',-8.6,-42,17,30);box(g,'#8f6244',-7.4,-41,14.8,28);box(g,N?'#ffd98a':'#24435e',-4.4,-39,8.8,9);box(g,'#c9b48c',-30,-21.6,60,1.8);
 poly(g,'#4a4a54',[-35,-46,-31,-50,31,-50,35,-46]);box(g,'#a4a8ae',-31,-50.4,62,1.6);
 for(const x of [-17,17]){line(g,'#2c2b34',1.8,[x-8,-51,x-11,-58,x,-65]);line(g,'#2c2b34',1.8,[x+8,-51,x+11,-58,x,-65]);line(g,'#17161c',2.2,[x-8,-66,x+8,-66])}
}));
const WGL=112;
def('wagon',carArt(WGL,(g,N,u,v)=>{
 const a=-WGL/2,b=WGL/2;box(g,'#17161c',a+3,-13,WGL-6,4);for(const x of [-32,32]){oval(g,'#17161c',x,-5.6,5.6,5.6);oval(g,'#747680',x,-5.6,3.8,3.8);oval(g,'#4a4a54',x,-5.6,1.8,1.8);box(g,'#4a4a54',x-9,-12,18,3)}box(g,'#17161c',a-2,-13.6,WGL+4,3);
 if(v===0||v===4){ // boarded van
  const [d1,m1,l1]=v?['#3f5a44','#62795a','#c9b48c']:['#4b3126','#6b4532','#8f6244'];box(g,d1,a+3,-43,WGL-6,31);for(let i=0;i<13;i++)box(g,i%4===2?l1:m1,a+4+i*8.1,-42,6.8,28);poly(g,'#747680',[a+1,-42,a+9,-48,b-9,-48,b-1,-42]);box(g,'#a4a8ae',a+9,-48.4,WGL-18,2);
  box(g,d1,-16,-41,32,28);box(g,m1,-14.6,-39.6,29,25);line(g,l1,1.8,[-14,-16,14,-39]);box(g,'#efebe1',a+9,-32,15,7);box(g,'#2c2b34',a+11,-30,10,1.6);for(const x of [-40,34])box(g,'#2c2b34',x,-39,8,4)
 }else if(v===1){ // tank wagon
  oval(g,'#4a4a54',a+13,-28,10,14);oval(g,'#4a4a54',b-13,-28,10,14);box(g,'#4a4a54',a+13,-42,WGL-26,28);box(g,'#747680',a+10,-41,WGL-20,21);box(g,'#a4a8ae',a+10,-40,WGL-20,11);box(g,'#d2d1cb',a+13,-39,WGL-26,3.4);box(g,'#c8262a',-6,-41.6,12,27);box(g,'#e64a40',-6,-40,12,10);
  box(g,'#4a4a54',-7,-47,14,6);box(g,'#a4a8ae',-7,-47,14,1.8);line(g,'#2c2b34',1.6,[18,-13,18,-44]);line(g,'#2c2b34',1.6,[23,-13,23,-44]);for(const x of [-34,34])box(g,'#2c2b34',x-2,-24,4,12)
 }else if(v===2){ // logs
  for(let j=0;j<4;j++)for(let i=0;i<1;i++){const y=-17-j*7.6,s=j*4;box(g,'#4b3126',a+6+s,y-4,WGL-12-s*2,8);box(g,'#8f6244',a+6+s,y-3.6,WGL-12-s*2,4.6);box(g,'#b3835a',a+8+s,y-3.6,WGL-20-s*2,1.6);oval(g,'#c9b48c',b-6-s,y,3.4,3.8);oval(g,'#8f6244',b-6-s,y,1.4,1.6)}for(const x of [-44,-16,14,42])box(g,'#2c2b34',x,-49,2.4,38)
 }else{ // gravel
  poly(g,'#a4a8ae',[a+8,-33,a+24,-41,-14,-38,6,-43,28,-37,b-22,-40,b-8,-33]);poly(g,'#d2d1cb',[a+24,-41,-14,-38,-4,-40,6,-43,2,-39,-20,-36]);box(g,'#4a4a54',a+3,-34,WGL-6,22);box(g,'#747680',a+4,-33,WGL-8,17);for(let i=0;i<8;i++)box(g,'#4a4a54',a+8+i*13.4,-34,2.4,21);box(g,'#a4a8ae',a+3,-34.6,WGL-6,1.8);poly(g,'#8f6244',[-30,-14,-18,-28,-10,-28,-20,-14])
 }
}));
// Masonry: one bay of 11.7 m per tile, rail level at y 0, arch crown 1.7 m below it. Four variants.
const BAYL=117,ARCR=44,ARCY=61;
def('bay',{w:BAYL,h:152,ox:BAYL/2,oy:12,pal:'4c4744 655e59 746c64 777066 918878 aba08c c3b9a2 d9d0b8 ece5d0 6f7a4a 8b9558',solid:.5,draw(g,fr){
 const W=BAYL,H=W/2,T_=['#777066','#918878','#918878','#aba08c','#aba08c','#c3b9a2','#c3b9a2'],s0=fr*7919;
 const hole=()=>{g.moveTo(-ARCR+4,150);g.lineTo(-ARCR,ARCY);g.arc(0,ARCY,ARCR,PI,0);g.lineTo(ARCR-4,150);g.closePath()};
 g.save();g.beginPath();g.rect(-H,0,W,150);hole();g.clip('evenodd');box(g,'#746c64',-H,0,W,150);
 for(let j=0,y=2;y<150;j++,y+=6.6){let x=-H-(j&1)*5;while(x<H){const l=min(H+9-x,9+rand(s0+j*311+R(x))*9),q=rand(s0+j*97+R(x)*3),sh=y>ARCY&&x>-H+4&&x<0||y>ARCY&&x>H-4?1:0,m=max(0,min(6,F(q*6.99)-sh*2));box(g,T_[m],x+.9,y+.8,l-1.6,5.2);if(q>.58&&!sh)box(g,'#d9d0b8',x+1.4,y+.8,l-2.8,1.4);x+=l}}
 for(let i=0;i<7;i++)oval(g,i&1?'#6f7a4a':'#746c64',(rand(s0+i*5)-.5)*W,6+rand(s0+i*3)*134,3+rand(s0+i)*6,1.8);g.restore();
 for(let i=0;i<17;i++){const a=PI+PI*(i+.5)/17,p=PI/17*.42,q=rand(s0+i),A=ARCR-.5,B=ARCR+9.6,v=(k,c)=>poly(g,c,[cos(a-p*k)*A,ARCY+sin(a-p*k)*A,cos(a-p*k)*B,ARCY+sin(a-p*k)*B,cos(a+p*k)*B,ARCY+sin(a+p*k)*B,cos(a+p*k)*A,ARCY+sin(a+p*k)*A]);v(1.25,'#655e59');v(1,q>.6?'#ece5d0':i>9?'#aba08c':'#d9d0b8')}
 for(const x of [-H,H]){box(g,'#655e59',x-16.5,ARCY+4,33,3);box(g,'#d9d0b8',x-16.5,ARCY-1.6,33,5.4);box(g,'#ece5d0',x-16.5,ARCY-1.6,33,1.8);for(let y=ARCY+12;y<148;y+=13.2){box(g,'#d9d0b8',x-14,y,6.4,5.6);box(g,'#918878',x+7,y+6.6,6,5.6)}}
 box(g,'#655e59',-H,5,W,2.6);box(g,'#c3b9a2',-H,1.8,W,3.6);box(g,'#ece5d0',-H,-.6,W,2.6);for(let i=0;i<13;i++)box(g,'#777066',-H+2+i*9,7,4,3.2);
 box(g,'#918878',-H,-4.6,W,4.2);for(let i=0;i<8;i++)box(g,i%3?'#c3b9a2':'#d9d0b8',-H+.7+i*14.63,-4.2,13.2,3.8);
 // slim iron railing
 box(g,'#777066',-H,-11,W,1.7);for(let i=0;i<6;i++)box(g,'#777066',-H+4+i*19.5,-11,1.6,7)
}});
Object.assign(UNIT,{exLoco:10,exCoach:10,exDine:10,exTail:10,rhLoco:10,rhCoach:10,kroko:10,wagon:10,bay:10});

// ---------------------------------------------------------------- running gear
// Outline seen from the side, front (right) foot over the roof to the rear foot: x, height, colour of the face.
const SHELL=(l,H,c,end,g0)=>[[l,1.1,end],[l,H-.6,c],[l-.6,H,c],[-l+.6,H,c],[-l,H-.6,end],[-l,1.1,null]];
const CARS={
 exLoco:{L:LKL/10,ax:[-7.2,-4.8,4.4,6.8],r:.6,pan:[-.8,6.6],lamp:[9.2,2],shell:[[9.4,1.0,'#9c1a20'],[9.3,2.0,'#c8262a'],[8.6,2.7,'#24435e'],[5.8,4.8,'#c8262a'],[4.4,5,'#8f959c'],[-8.6,5,'#c8262a'],[-9.4,4.3,'#6f1218'],[-9.4,1,null]]},
 exCoach:{L:EXL/10,ax:[-9.9,-8.1,8.1,9.9],r:.52,shell:SHELL(EXL/20,5,'#a4a8ae','#4a4a54')},
 exDine:{L:EXL/10,ax:[-9.9,-8.1,8.1,9.9],r:.52,shell:SHELL(EXL/20,5,'#a4a8ae','#6f1218')},
 exTail:{L:EXL/10,ax:[-9.5,-7.7,8.1,9.9],r:.52,tail:[-11.5,2],shell:[[11.8,1.1,'#4a4a54'],[11.8,4.4,'#a4a8ae'],[11.2,5,'#a4a8ae'],[-8,5,'#c8262a'],[-8.8,4.5,'#24435e'],[-10.7,2.8,'#c8262a'],[-11.7,2,'#9c1a20'],[-11.8,1,null]]},
 rhLoco:{L:RLL/10,ax:[-6.1,-3.9,3.9,6.1],r:.56,pan:[.4,6.6],lamp:[7.8,1.95],shell:[[7.9,1,'#9c1a20'],[8,2.4,'#24435e'],[7.3,4.2,'#c8262a'],[6.6,4.8,'#8f959c'],[-6.6,4.8,'#c8262a'],[-7.3,4.2,'#24435e'],[-8,2.4,'#9c1a20'],[-7.9,1,null]]},
 rhCoach:{L:RBL/10,ax:[-7.6,-6,6,7.6],r:.48,shell:SHELL(RBL/20-.1,4.9,'#a4a8ae','#6f1218')},
 kroko:{L:KRL/10,ax:[-7.6,-6,-4.4,4.4,6,7.6],r:.7,rods:[-6,6],pan:[-1.7,6.6],lamp:[-10,2.6],shell:[[10.2,1.2,'#4b3126'],[10,3,'#8f6244'],[9.2,3.35,'#8f6244'],[3.8,3.7,'#6b4532'],[3.1,4.6,'#4a4a54'],[3.1,5,'#747680'],[-3.1,5,'#4a4a54'],[-3.1,3.7,'#8f6244'],[-9.2,3.35,'#8f6244'],[-10,3,'#6b4532'],[-10.2,1.2,null]]},
 wagon:{L:WGL/10,ax:[-3.2,3.2],r:.56,shells:[SHELL(5.3,4.8,'#8b8e94','#4b3126'),SHELL(5.2,4.1,'#a4a8ae','#747680'),SHELL(4.6,4.6,'#a87a52','#c9b48c'),SHELL(5.3,3.4,'#b9b6ac','#747680'),SHELL(5.3,4.8,'#8b8e94','#3f5a44')]}
};
const EXPRESS=[['exLoco',0],['exCoach',1],['exDine',0],['exCoach',0],['exCoach',2],['exTail',0]];
const RHB=[['rhLoco',0],['rhCoach',2],['rhCoach',0],['rhCoach',1],['rhCoach',2],['rhCoach',0]];
const GOODS=[['kroko',0],['wagon',0],['wagon',1],['wagon',2],['wagon',3],['wagon',4],['wagon',1],['wagon',2],['wagon',0],['wagon',3]];
const consistLength=q=>q.reduce((a,[k])=>a+CARS[k].L+.7,0);
// The lines: depth and rail level along x, scale, tracks, rock around the tunnel.
const TUN0=-330,TUN1=-130;
const NEAR={D:railD,E:railE,s:1,hw:1.75,hole:true},NEAR2={D:x=>railD(x)+4.4,E:railE,s:1,hw:1.75,hole:true};
// Upright picture between two ground points, drawn in runs of whole pixel columns.
function panel(c,s,x0,d0,x1,d1,top,H){
 const a=w*.5+(x0-X)*f/d0,b=w*.5+(x1-X)*f/d1;if(b<0||a>w||b-a<1)return;
 const sw=s.width,sh=s.height,i0=max(0,R(a)),i1=min(w,R(b));let run=i0,col=-9,yy=0,from=0;
 const flush=i=>{if(col>=-1&&i>run)c.drawImage(s,from,0,i-run,sh,run,yy,i-run,sh)};
 for(let i=i0;i<i1;i++){
  const u=(i+.5-a)/(b-a),v=u/d1/((1-u)/d0+u/d1),d=d0+(d1-d0)*v,q=max(0,min(sw-1,F(v*sw))),k=f/d,y=R(mid+(eye-top)*k+(H*k-sh)*.5);
  if(q!==col+1||y!==yy||col<0){flush(i);run=i;from=q;yy=y}col=q
 }
 flush(i1)
}
const nightAt=()=>lamp.night>.35||lamp.dusk>.6;
function halo(c,x,y,r,col,a){c.globalAlpha=a;c.fillStyle=col;for(let j=-r;j<=r;j++){const q=R(sqrt(r*r-j*j));c.fillRect(x-q,y+j,q*2+1,1)}}
// One vehicle; xc is its middle, dir the travelling direction.
function vehicle(c,line_,kind,v,xc,dir,vis,lead){
 const q=CARS[kind],s=line_.s,L=q.L*s,m=L*.36,dA=line_.D(xc-m),dB=line_.D(xc+m),sl=(dB-dA)/(2*m),dc=(dA+dB)/2,E=(line_.E(xc-m)+line_.E(xc+m))/2,es=(line_.E(xc+m)-line_.E(xc-m))/(2*m),hw=line_.hw*s,k=f/dc;
 const T_=col=>tone(col,dc),dl=x=>dc+sl*x-hw,df=x=>dc+sl*x+hw,ex=x=>E+es*x,rx=X-xc;c.globalAlpha=vis;
 // shadow on the ballast
 if(eye>E+.4)B3.face('#2c2f36',[xc-L/2,dl(-L/2)-.5*s,E+.04,xc+L/2,dl(L/2)-.5*s,E+.04,xc+L/2,df(L/2),E+.04,xc-L/2,df(-L/2),E+.04],.8);
 // roof, nose and ends behind the painted side
 const P=q.shells?q.shells[v]:q.shell;
 for(let i=0;i+1<P.length;i++){
  const [x0,h0,col]=P[i],[x1,h1]=P[i+1],a=x0*s,b=x1*s,ea=h0*s+ex(a),eb=h1*s+ex(b),nx=eb-ea,ne=a-b;
  if((rx-a)*nx+(eye-ea)*ne<=0)continue;
  const flat_=abs(nx)<.35*abs(ne),lit=flat_?1.06:nx>0?.86:.78;
  if(flat_&&k*s*(eye-ea)/dc>.5){for(const [u0,u1,g_] of [[0,.24,.98],[.24,.62,1.14],[.62,1,.86]]){const A=y=>[xc+a,dl(a)+hw*2*y,ea],Bq=y=>[xc+b,dl(b)+hw*2*y,eb];B3.face(T_(col),[...A(u0),...Bq(u0),...Bq(u1),...A(u1)],g_)}}
  else B3.face(T_(col),[xc+a,dl(a),ea,xc+b,dl(b),eb,xc+b,df(b),eb,xc+a,df(a),ea],lit);
  // windscreen pillar and lamps on the end walls
  if(!flat_&&col==='#24435e'&&k*s>2.4){const y=.5;B3.face(T_('#9c1a20'),[xc+a,dl(a)+hw*(2*y-.14),ea,xc+b,dl(b)+hw*(2*y-.14),eb,xc+b,dl(b)+hw*(2*y+.14),eb,xc+a,dl(a)+hw*(2*y+.14),ea]);if(night)B3.face('#ffd98a',[xc+a,dl(a)+hw*.2,ea+.1,xc+b,dl(b)+hw*.2,eb-.1,xc+b,dl(b)+hw*.8,eb-.1,xc+a,dl(a)+hw*.8,ea+.1],1.2)}
 }
 // ventilators, resistors and walkways on the roof
 if(eye>E+6*s&&k*s>.9){const H=P.reduce((a,p)=>max(a,p[1]),0)*s+E+.18*s,Rf=(x0,x1,u0,u1,col,g_)=>{const y=(x,u)=>dl(x*s)+hw*2*u;B3.face(T_(col),[xc+x0*s,y(x0,u0),H,xc+x1*s,y(x1,u0),H,xc+x1*s,y(x1,u1),H,xc+x0*s,y(x0,u1),H],g_)};
  if(kind==='wagon'){if(v===2)for(let j=0;j<4;j++)Rf(-4.6,4.6,.12+j*.22,.18+j*.22,'#6b4532',.9);else if(v===1)Rf(-.7,.7,.3,.7,'#4a4a54',1)}
  else if(kind==='rhCoach'&&v===2){for(const a of [-7.4,2])for(let j=0;j<3;j++){Rf(a+j*1.75,a+1.45+j*1.75,.06,.36,'#3f7196',1.1);Rf(a+j*1.75,a+1.45+j*1.75,.66,.94,'#24435e',1.1)}}
  else for(let j=0;j<4;j++){const x=(-.36+j*.24)*q.L;if(kind==='kroko'&&abs(x)>3)continue;Rf(x-.8,x+.8,.34,.66,j&1?'#747680':'#4a4a54',1);Rf(x-.7,x+.7,.38,.46,'#d2d1cb',1)}
 }
 c.globalAlpha=vis;const sp=S.get(kind,(night?NIGHT:0)+v,max(2,HEIGHT[kind]*s*k/10),false,mist(dc)),xl=-(q.L/2+.4)*s,xr=-xl;
 // Only the slope of the line lifts one end; the painted side stays level inside a car.
 panel(c,sp,xc+xl,dl(xl),xc+xr,dl(xr),6.9*s+E,7*s);
 // turning wheels and coupling rods
 if(k*s>3.2&&eye<E+26){
  const ph=xc/(q.r*s),r=q.r*s;c.fillStyle=B3.shade(T_('#d2d1cb'));
  for(const a of q.ax){const x=a*s,kk=f/dl(x),X_=w*.5+(xc+x-X)*kk,Y=mid+(eye-ex(x)-r)*kk;c.fillRect(R(X_+cos(ph)*r*.5*kk),R(Y+sin(ph)*r*.5*kk),1,1);c.fillRect(R(X_-cos(ph)*r*.5*kk),R(Y-sin(ph)*r*.5*kk),1,1)}
  if(q.rods)for(const a of q.rods){const kk=f/dl(a*s),y=R(mid+(eye-E-r-sin(ph)*.36*s)*kk),x=w*.5+(xc+a*s+cos(ph)*.36*s-X)*kk;c.fillRect(R(x-1.8*s*kk),y,R(3.6*s*kk),max(1,R(.2*kk)))}
 }
 // lamps
 const front=lead&&(q.lamp||q.tail);if(front&&k*s>1.1){
  const xx=(q.lamp?q.lamp[0]:q.tail[0])*s*(q.lamp&&dir<0&&q.lamp[0]>0?-1:1),d=dl(xx),kk=f/d,x=R(w*.5+(xc+xx-X)*kk),y=R(mid+(eye-E-2*s)*kk),u=max(1,R(.16*s*kk)),red=lead<0;
  if(!red){c.fillStyle='#fffaf0';c.fillRect(x-(u>>1),y,u,u);const d2=df(xx),k2=f/d2,x2=R(w*.5+(xc+xx-X)*k2),y2=R(mid+(eye-E-2*s)*k2);if((X-xc-xx)*dir>2)c.fillRect(x2,y2,u,u)}
  if(nightAt()){c.globalCompositeOperation='lighter';const r=max(2,R(1.1*s*kk));if(red){halo(c,x,y,max(1,r>>1),'#ff3a28',.30*vis);halo(c,x,y,1,'#ff5a40',.8*vis)}else{halo(c,x,y,r,'#ffdf98',.22*vis);halo(c,x,y,max(1,r>>1),'#ffe9b8',.42*vis);
    c.fillStyle='#ffe9b8';const l=R(17*s*kk);for(let j=0;j<l;j+=2){const v_=j/l,hh=1+v_*3.2*s*kk*.5;c.globalAlpha=.34*(1-v_)**1.4*vis;c.fillRect(dir>0?x+j:x-j-2,R(y-hh*.35),2,R(hh*1.35))}}c.globalCompositeOperation='source-over'}
 }
 // sparks where the wire is touched
 if(q.pan&&night&&k*s>3&&rand(F(t*14)+R(xc/40))>.93){const x=q.pan[0]*s,kk=f/dc;c.globalCompositeOperation='lighter';halo(c,R(w*.5+(xc+x-X)*kk),R(mid+(eye-E-q.pan[1]*s)*kk),R(1.1*kk),'#a8d0ff',.35);c.globalCompositeOperation='source-over'}
 c.globalAlpha=1
}
function bellows(c,line_,x0,x1,vis,col='#23222a'){
 const s=line_.s,E=line_.E(x0),d0=line_.D(x0),d1=line_.D(x1),q=line_.hw*s*.80;c.globalAlpha=vis;const T_=tone(col,d0);
 if(eye>E+4.4*s)B3.face(T_,[x0,d0-q,E+4.4*s,x1,d1-q,E+4.4*s,x1,d1+q,E+4.4*s,x0,d0+q,E+4.4*s],1.5);B3.face(T_,[x0,d0-q,E+1.2*s,x1,d1-q,E+1.2*s,x1,d1-q,E+4.4*s,x0,d0-q,E+4.4*s])
}
// A whole train; x is its leading end. to = where the vehicles are filed (list or queue), range = visible part of the line.
function trainRun(line_,consist,x,dir,vis,to,range=null){
 const s=line_.s,half=w*.5*(line_.D(x)+12)/f+4;let xx=x;
 for(let i=0;i<consist.length;i++){
  const [kind,v]=consist[i],L=CARS[kind].L*s,xc=xx-dir*L/2,xn=xx-dir*(L+.7*s),a=min(xx,xn),b=max(xx,xn),gap0=xx-dir*L,goods=consist===GOODS;xx=xn;
  if(b<X-half||a>X+half||line_.hole&&a>TUN0&&b<TUN1||range&&(b<range[0]||a>range[1]))continue;
  const d=line_.D(xc),cut0=range?range[0]:line_.hole&&b>TUN1&&a<TUN1?TUN1:-1e9,cut1=range?range[1]:line_.hole&&a<TUN0&&b>TUN0?TUN0:1e9,cl=a<cut0||b>cut1,lead=i===0?1:i===consist.length-1&&kind==='exTail'?-1:0;
  const lit=lead>0&&dir<0&&kind==='exLoco'?0:lead;
  to.push({d,sx:w*.5+(xc-X)*f/d,sy:ground(d),lift:line_.E(xc)*f/d,cut:0,h3:5*s*f/d,fn(c){
   if(cl){c.save();c.beginPath();const kk=f/(d-line_.hw*s),p=cut0>-1e8?R(w*.5+(cut0-X)*kk):0,r=cut1<1e8?R(w*.5+(cut1-X)*kk):w;c.rect(p,0,max(0,r-p),h);c.clip()}
   if(i<consist.length-1){if(goods)bellows(c,{...line_,hw:.2},min(gap0,xn),max(gap0,xn),vis);else bellows(c,line_,min(gap0,xn)-.2*s,max(gap0,xn)+.2*s,vis)}
   vehicle(c,line_,kind,v,xc,dir,vis,lit);if(cl)c.restore()}})
 }
}
// ---------------------------------------------------------------- track, wire and masonry
const inRock=x=>x>TUN0&&x<TUN1,twin=x=>x<TUN0;
function spanAt(x,list_){for(const q of list_)if(x>=q[0]&&x<=q[1])return q;return null}
function bed(line_,vis,sp,to){
 const s=line_.s,dm=line_.D(X),half=w*.5*(dm+14)/f+12,P=12*s;
 for(let i=F((X-half)/P);i<=F((X+half)/P);i++){
  let a=i*P,b=a+P;if(line_.range){a=max(a,line_.range[0]);b=min(b,line_.range[1]);if(b<=a)continue}
  if(line_.hole&&b>TUN0&&a<TUN1){if(a<TUN0)b=TUN0;else if(b>TUN1)a=TUN1;else continue}
  const da=line_.D(a),db=line_.D(b),ea=line_.E(a),eb=line_.E(b),two=line_.hole&&twin(a+1),back=(two?6.8:2.4)*s,d=(da+db)/2;
  to.push({d:d+back+.4,sx:w*.5+(a-X)*f/d,sy:ground(d),lift:ea*f/d,cut:0,h3:1e4,fn(c){
   c.globalAlpha=vis;const T_=v=>tone(v,d),strip=(u0,u1,e,col,k)=>B3.face(T_(col),[a,da+u0,ea+e,b,db+u0,eb+e,b,db+u1,eb+e,a,da+u1,ea+e],k);
   const bridge=spanAt((a+b)/2,sp),fr=-2.4*s;
   if(!bridge)B3.face(T_('#8d8579'),[a,da+fr-.7*s,ea-.75*s,b,db+fr-.7*s,eb-.75*s,b,db+fr,eb-.12,a,da+fr,ea-.12],1);
   if(eye<ea)return;
   strip(fr,back,-.10,'#8f877a');strip(fr+.5*s,fr+1.1*s,-.09,'#a39b8d');if(two)strip(1.9*s,2.6*s,-.09,'#7b7468');
   const kk=f/d*s,open=kk*(eye-ea)/d;
   for(const o of two?[0,4.4*s]:[0]){
    if(kk>1.5&&open>.09){const step=1.25*s,n0=C(a/step),far=half-10;for(let j=n0;j*step<b;j++){const x=j*step;if(abs(x-X)>far)continue;const y=line_.D(x)+o;B3.face(T_(j&1?'#5e4a3c':'#6b5647'),[x,y-1.25*s,ea-.06,x+.42*s,y-1.25*s,ea-.06,x+.42*s,y+1.25*s,ea-.06,x,y+1.25*s,ea-.06])}
     // loose stones
     if(kk>4)for(let j=0;j<16;j++){const x=mix(a,b,rand(i*31+j)),y=line_.D(x)+o+(rand(i*17+j*3)-.5)*4.4,k=f/y;c.fillStyle=B3.shade(j&1?'#b3ab9c':'#6f685d');c.fillRect(R(w*.5+(x-X)*k),R(mid+(eye-ea+.1)*k),1,1)}}
    for(const r of [-.75*s,.65*s])strip(o+r,o+r+max(.10*s,.8*d*d/(f*max(4,eye-ea))),.02,'#c9ccd0',1.05)
   }
  }})
 }
}
function wires(line_,vis,sp,to){
 const s=line_.s,P=34,dm=line_.D(X),half=w*.5*(dm+14)/f+P,off=x=>line_.hole&&twin(x)?7.6:3.1;
 for(let i=F((X-half)/P);i<=F((X+half)/P);i++){
  const a=i*P+4,b=a+P;if(inRock(a)&&inRock(b))continue;
  if(!inRock(a)){const d=line_.D(a)+off(a)*s,o=put('mast',0,a,d,.98*s,{lift:line_.E(a)-.3,alpha:vis,seat:to===queue})}
  const x0=inRock(a)?TUN1:a,x1=inRock(b)?TUN0:b;if(x1<=x0)continue;
  for(const o of line_.hole&&twin(x0+1)?[4.4,0]:[0]){const d=line_.D((x0+x1)/2)+o;to.push({d:d-.1,sx:w*.5+(x0-X)*f/d,sy:ground(d),lift:0,cut:0,h3:1e4,fn(c){
   c.fillStyle=lamp.night>.5?'#1b2338':B3.shade(tone('#4c525c',d));let px_=null,py_=0,pz=0;c.globalAlpha=vis*.75;const N=9;
   for(let j=0;j<=N;j++){const u=j/N,x=mix(x0,x1,u),y=line_.D(x)+o,k=f/y,E=line_.E(x),q=w*.5+(x-X)*k,lo=mid+(eye-E-6.62*s)*k,up=mid+(eye-E-(6.95+1.15*(2*u-1)**2)*s)*k;
    if(px_!==null&&q>0&&px_<w){const m=max(1,R(q)-R(px_));c.fillRect(R(px_),R(lo),m,1);const st=max(1,abs(R(up)-R(pz))),l=C(m/st);for(let v=0;v<st;v++)c.fillRect(R(px_)+v*l,R(pz+(up-pz)*(v+.5)/st),l,1);if(j&1)c.fillRect(R(q),R(up),1,max(1,R(lo)-R(up)))}px_=q;py_=lo;pz=up}
  }})}
 }
}
// Curved stone viaduct between x0 and x1: every bay is one chord with its own vault and piers.
const footAt=new Map();
function masonry(line_,x0,x1,vis,to){
 const s=line_.s,N=max(1,R((x1-x0)/(BAYL/10*s))),B=(x1-x0)/N,z1=B/(BAYL/10),half=w*.5*(line_.D(X)+4)/f+B,two=line_.hole&&twin(x0);
 for(let i=0;i<N;i++){
  const a=x0+i*B,b=a+B;if(b<X-half||a>X+half)continue;
  const m=(a+b)/2,fr=-2.6*s,bk=(two?7:2.6)*s,da=line_.D(a)+fr,db=line_.D(b)+fr,E=line_.E(m),d=(da+db)/2,dep=bk-fr,ce=E-ARCY/10*z1,r=ARCR/10*z1;
  const key=R(a*4)+'|'+R(da);let ft=footAt.get(key);if(ft===undefined){ft=max(E-14*z1,min(height(a+1,da),height(b-1,db),height(m,d))-.4);footAt.set(key,ft)}
  const T_=v=>tone(v,d),D_=x=>da+(db-da)*(x-a)/B;
  // behind the train: deck, far parapet, vault and pier sides
  const o={d:d+dep+.6,sx:w*.5+(m-X)*f/d,sy:ground(d),lift:E*f/d,cut:0,h3:1e4,fn(c){
   c.globalAlpha=vis;const k=f/d;
   for(const [x,side] of [[m-r,1],[m+r,-1]]){if((X-x)*side<=0)continue;const y=D_(x),kk=side>0?.94:.80;for(let j=0;j<5;j++){const e0=ft+(ce-ft)*j/5,e1=ft+(ce-ft)*(j+1)/5;B3.face(T_(j&1?'#a39a86':'#8f8675'),[x,y,e0,x,y+dep,e0,x,y+dep,e1,x,y,e1],kk)}}
   if(eye<E-1.7*z1)for(let j=0;j<10;j++){const p=PI*j/10,q=PI*(j+1)/10,xa=m-cos(p)*r,xb=m-cos(q)*r,ea=ce+sin(p)*r,eb=ce+sin(q)*r;B3.face(T_(j&1?'#8b8272':'#7b7264'),[xa,D_(xa),ea,xb,D_(xb),eb,xb,D_(xb)+dep,eb,xa,D_(xa)+dep,ea],.60+.055*(j<5?j:9-j)+(j>4?.12:0))}
   if(eye>E){B3.face(T_('#c3b9a2'),[a,da,E-.1,b,db,E-.1,b,db+dep,E-.1,a,da+dep,E-.1]);B3.face(T_('#aba08c'),[a,da+dep,E-.1,b,db+dep,E-.1,b,db+dep,E+.45*s,a,da+dep,E+.45*s]);B3.face(T_('#d9d0b8'),[a,da+dep,E+.45*s,b,db+dep,E+.45*s,b,db+dep+.4*s,E+.45*s,a,da+dep+.4*s,E+.45*s])}
  }};to.push(o);
  // in front of it: the painted face and the coping
  const o2={...o,d:d-.2,fn(c){
   c.globalAlpha=vis;const k=f/d,H=15.2*z1,sp_=S.get('bay',mod(R(a/B),4),max(2,152*z1*k/10),false,mist(d)),y=R(mid+(eye-ft)*k);
   if(eye>E+.45*s)B3.face(T_('#ece5d0'),[a,da,E+.45*s,b,db,E+.45*s,b,db+.45*s,E+.45*s,a,da+.45*s,E+.45*s]);
   const cl=mid+(eye-E-1.2*z1+H)*k>y+1;if(cl){c.save();c.beginPath();c.rect(0,0,w,y);c.clip()}panel(c,sp_,a,da,b,db,E+1.2*z1,H);if(cl)c.restore()
  }};to.push(o2)
 }
}
// ---------------------------------------------------------------- timetable
const TEX=consistLength(EXPRESS),TGO=consistLength(GOODS),TRH=consistLength(RHB);
// Leading end of the near trains relative to the glider; null while there is none.
const expressRel=t_=>22+21*sin(t_*.082-1.02)+4*sin(t_*.23+.6);
const RH0=213;
function rhRel(t_){
 const v=t_-RH0;if(v<0)return null;const q=mod(v,66);
 if(q<32)return 40-20*sm(0,9,q)+5*sin(q*.32)*sm(6,14,q)*sm(32,26,q);
 if(q<46)return 20+(q-32)**2*.95;
 if(q<50)return null;
 return -62+102*(1-(1-(q-50)/16)**2)
}
// Goods trains come the other way and meet the glider after about 60 and 128 s.
const MEET=[60,128],GV=13; // glider at x -4330 and -2440
function farLine([D,E,P,s,off],j,vis,to){
 if(eye*2.3>D+30)return;
 over(P,D+300,i=>{
  const c=arcAt(LINES[j],i),half=117*s,D_=()=>D,E_=()=>E,line_={D:D_,E:E_,s,hw:1.75,range:[c-half-100,c+half+100]};if(c-half<-1700)return;
  if(abs(c-X)>w*.5*D/f+half+120)return;
  masonry(line_,c-half,c+half,vis,to);if(D/s<900)bed(line_,vis,[[c-half,c+half]],to);
  const y=mod(t+[21,2][j],[58,64][j]),k=y<30,rel=k?-20+y*4.2-(j?40:0):[290,640][j]-(y-30)*[34,46][j];
  trainRun(line_,j?EXPRESS:RHB,X+rel,k?1:-1,vis,to,line_.range)
 })
}
function railway(vis){
 if(mid+f*(eye-12)/118<h){ // until the line has left the picture below
  const half=w*.5*118/f+14,sp=spans(X-half,X+half);
  bed(NEAR,vis,sp,list);wires(NEAR,vis,sp,list);
  for(const q of sp)masonry(NEAR,q[0],q[1],vis,list);
  // the express rides with us as far as the great tunnel
  const xe=X+expressRel(t);if(xe-TEX<TUN0)trainRun(NEAR,EXPRESS,xe,1,vis,list);
  for(const m of MEET){const x=START+m*cr-(t-m)*GV-20;if(x<-500&&x+TGO>-4500)trainRun(NEAR2,GOODS,x,-1,vis,list)}
  const r=rhRel(t);if(r!==null&&X+r>TUN1-2)trainRun(NEAR,RHB,X+r,1,vis,list);
  if(t>RH0+60){const q=mod(t-RH0,66);if(q>39&&q<53)trainRun(NEAR,RHB,X+62-(q-39)*42,-1,vis,list)}
 }
 LINES.forEach((q,j)=>farLine(q,j,vis,queue))
}

function coaches(vis){
 const N=night?NIGHT:0;
 // Post coaches on the road along the valley river
 if(eye*2.3<1300)over(430,1250,i=>{if(i*430<-1500)return;const v=(i&1?-1:1)*(11+rand(i)*3),x=i*430+mod(t*v+rand(i*3)*430,430),sl=(valley(x+6)-valley(x))/6,d=valley(x)+74*sqrt(1+sl*sl);put('bus',N,x,d,1.7,{flip:v<0,lift:height(x,d),alpha:vis,seat:true})});
 // Post coach on the valley road
 const b=43,p=mod(t-5,b),way=F((t-5)/b)&1,bx=way?98-p*13.4:98-p*39,bd=real(X+bx,ROAD[0]+1.8);if(p<14)put('bus',(night?NIGHT:0)+(F(t*16)&3),X+bx,bd,1.02,{flip:!way,alpha:vis,shade:5,lift:height(X+bx,bd)});
 // Cable car from the slope up to the cliffs
 over(1500,700,i=>{if(i<0)return;const cx=i*1500+520+rand(i*7)*200,A=[cx,300,height(cx,300)+20],B=[cx+420,1500,height(cx+420,1500)+70],P=v=>{const d=mix(A[1],B[1],v),x=mix(A[0],B[0],v),u=v,k=f/d;return [w*.5+(x-X)*k,mid+(eye-mix(A[2],B[2],u)+26*sin(PI*u))*k,k]};
  const a=P(0),e=P(1);if(max(a[0],e[0])<-20||min(a[0],e[0])>w+20)return;put('pylon',0,cx,300,.9,{lift:A[2]-20,alpha:vis,seat:true});
  list.push({d:299,fn(c){c.globalAlpha=vis*.8;c.fillStyle=lamp.night>.5?'#1a2236':'#4a525c';let o=a;for(let j=1;j<=40;j++){const q=P(j/40),m=max(1,abs(R(q[0])-R(o[0])));for(let v=0;v<m;v++)c.fillRect(R(o[0]+(q[0]-o[0])*v/m),R(o[1]+(q[1]-o[1])*v/m),1,1);o=q}
   c.globalAlpha=vis;for(let j=0;j<5;j++){const v=(t*.012+j/5)%1,q=P(v),s=S.get('gondola',(night?NIGHT:0),max(5,60*q[2]/8),false,sat(v*.4));c.drawImage(s,R(q[0]-s.ax),R(q[1]-s.ay))}}})})
}
function flyers(vis){
 // Golden eagle beside the wing
 const a=61,q=mod(t-5,a);if(X>-1700&&q<24&&night<.5){const on=sm(0,5,q),off=sm(17,24,q),x=X+mix(-26,9.5,on)+off*22+.8*sin(t*.6),fr=(q%7)<2.1?F(t*11)&7:8+(sin(t*.8)>0?1:0);put('eagle',fr,x,21,1.12,{lift:4.9+.5*sin(t*.7)+off*5,alpha:vis,front:false})}
 // Alpine choughs tumble through
 const b=57,p=mod(t-31,b);if(X>-1700&&p<22&&night<.5){const on=sm(0,6,p),off=sm(15,22,p);for(let j=0;j<7;j++){const s=j*71+F((t-31)/b)*13,x=X+mix(-34,-6+rand(s)*22,on)+off*30+1.6*sin(t*.9+j*2),d=17+rand(s+1)*17;put('chough',rand(s+2)<.3&&sin(t+j)>0?9:F((t*3+rand(s+3))*8)&7,x,d,.92,{lift:3.2+rand(s+4)*3.4+.7*sin(t*1.3+j*1.7)+off*4,alpha:vis,front:d<18})}}
}
function gliders(vis){
 over(620,520,i=>{const s=i*389+3;if(rand(s)<.3)return;const d=230+rand(s+1)*420,e=height(i*620,d)+22+rand(s+2)**2*620,q=t*.23+rand(s)*7;put('para',F(rand(s+4)*3),i*620+rand(s+5)*300+38*sin(q),d,1.1,{lift:e+7*sin(q*1.7),flip:cos(q)<0,alpha:vis*(1-lamp.night)*(1-(we.rain>.02?1:0))})})
}

// ================================================================ Swiss journey · towns, farms, ships, portals
// Artwork in tenths of a metre, y 0 on the ground. Fronts are painted, bodies and roofs are volumes.
const SW_PAL='4a5249 667061 838c79 949c86 a8ae95 bfc2aa d8d9c5 24384a 3f5a6e 7fa0b0 2b554b 3f7768 5f9a88 8fbda8 bfdccb b07f22 e3b443 fff0a8 4a5058 626a72 7f8890 5a3329 7a4637 965c48 b07660 3f5a45 5f7f62 9c1a20 cf3038 f7f2e6 54452f 7a6039 9c7a45 bd9758 d9b877 ffd98a ffb347 fff1c0 ecd59c 3f6f5e 5f9a80 8fc4a4 3a2a22 6b4a34 a9835a c9b79a 1c1f26';
const SW_GLOW=[30,31,32,33,34,35,36,37,38,39,40,41];
const SW_DAY=['#4a5249','#667061','#838c79','#949c86','#a8ae95','#bfc2aa','#d8d9c5'],SW_LIT=['#4a5249','#54452f','#7a6039','#9c7a45','#bd9758','#d9b877','#ecd59c'];
const CU=['#2b554b','#3f7768','#5f9a88','#8fbda8','#bfdccb'],CUN=['#2b554b','#3f6f5e','#5f9a80','#8fc4a4','#8fc4a4'];
// Round-arched window; a is the seed that decides whether somebody is in at night.
function swWin(g,N,x,y,w_,h_,p,a,round=true){
 const r=w_/2,on=N&&rand(a)<.72;box(g,p[1],x-r-3,y-h_-2,w_+6,h_+6);if(round)oval(g,p[1],x,y-h_,r+3,r+4);
 const c=on?'#ffd98a':'#24384a';box(g,c,x-r,y-h_,w_,h_);if(round)oval(g,c,x,y-h_,r,r);
 if(on)box(g,'#ffb347',x-r,y-h_*.35,w_,h_*.35);else{poly(g,'#3f5a6e',[x-r,y-h_-(round?r*.6:0),x+r*.3,y-h_-(round?r*.8:0),x-r*.2,y,x-r,y]);if(rand(a+5)>.6)poly(g,'#7fa0b0',[x-r,y-h_,x,y-h_,x-r,y-h_*.45])}
 box(g,p[5],x-r-4,y,w_+8,4)
}
// Ashlar: soft blocks of light and shade, so no wall is ever a flat colour.
function swStone(g,p,x,y,w_,h_,s,step=13){for(let j=0,yy=y;yy<y+h_-3;yy+=step,j++)for(let i=0;i*30<w_;i++){const q=rand(s+i*7+j*131);if(q>.72)box(g,q>.9?p[4]:p[2],x+i*30+(j&1)*14,yy,min(24,x+w_-x-i*30-(j&1)*14),step*.62)}}
def('bhmid',{w:700,h:480,ox:350,oy:474,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY,q=N?CUN:CU;
 box(g,p[3],-320,-300,640,300);box(g,p[4],-320,-300,430,300);swStone(g,p,-320,-290,640,210,3);
 for(let y=-78;y<0;y+=13)box(g,p[2],-320,y,640,4);for(let x=-306;x<320;x+=34)box(g,p[5],x,-76,16,7);
 // side parts, two storeys
 for(const s of [-1,1])for(let i=0;i<1;i++){const x=s*(212-i*34);for(const [y,h_] of [[-12,34],[-98,56],[-190,58]])swWin(g,N,x,y,20,h_,p,x+y*3)}
 // the curved hall bulges towards the river
 poly(g,p[2],[-190,0,-190,-312,190,-312,190,0]);poly(g,p[4],[-182,0,-182,-312,150,-312,150,0]);poly(g,p[5],[-150,-78,-150,-312,40,-312,40,-78]);swStone(g,p,-182,-300,340,220,17);
 for(let y=-78;y<0;y+=13)box(g,p[2],-182,y,350,4);
 for(let i=-3;i<=3;i++){const a=i/3.7,x=172*sin(a*1.25),w_=(i&&abs(i)===3?17:25);swWin(g,N,x,-14,w_*.9,34,p,i*7+90);swWin(g,N,x,-98,w_,92,p,i*11+31);if(abs(i)<3)swWin(g,N,x,-226,w_*.8,44,p,i*13+57);
  const c=172*sin((i+.5)/3.7*1.25);if(i<3){box(g,p[1],c-1,-292,9,212);box(g,p[6],c-6,-292,8,212);box(g,p[5],c-9,-296,18,7);box(g,p[5],c-9,-86,18,7)}}
 box(g,p[1],-196,-306,392,7);box(g,p[6],-198,-316,396,11);for(let x=-190;x<190;x+=15)box(g,p[5],x,-332,7,16);box(g,p[6],-194,-336,388,6);
 for(const x of [-120,-40,40,120]){box(g,p[3],x-6,-356,12,22);oval(g,p[4],x,-360,6,7)}
 box(g,p[1],-324,-90,648,4);box(g,p[6],-324,-96,648,7);box(g,p[5],-322,-196,140,5);box(g,p[5],182,-196,140,5);box(g,p[1],-324,-292,130,5);box(g,p[1],194,-292,130,5);box(g,p[6],-324,-300,130,9);box(g,p[6],194,-300,130,9);
 // the two towers
 for(const s of [-1,1]){const x=s*284;box(g,p[2],x-42,-404,84,404);box(g,p[4],x-42,-404,62,404);box(g,p[5],x-40,-404,24,404);swStone(g,p,x-42,-390,84,310,s*40+60);for(let y=-78;y<0;y+=13)box(g,p[2],x-42,y,84,4);
  swWin(g,N,x,-12,22,36,p,s+3);swWin(g,N,x,-98,24,66,p,s+13);swWin(g,N,x,-196,24,60,p,s+23);for(const k of [-20,0,20])swWin(g,N,x+k,-326,11,42,p,s+k+33);
  box(g,p[1],x-46,-312,92,4);box(g,p[6],x-48,-320,96,9);box(g,p[1],x-46,-396,92,5);box(g,p[6],x-50,-408,100,13);
  poly(g,q[0],[x-44,-408,x-34,-436,x-14,-450,x+14,-450,x+34,-436,x+44,-408]);poly(g,q[2],[x-42,-409,x-32,-435,x-13,-449,x+4,-449,x+8,-409]);poly(g,q[3],[x-36,-412,x-28,-434,x-14,-446,x-12,-412]);box(g,p[5],x-12,-462,24,14);box(g,'#e3b443',x-3,-474,6,14)}
}});
def('bhdome',{w:300,h:470,ox:150,oy:464,pal:SW_PAL,glow:SW_GLOW,solid:.38,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY,q=N?CUN:CU,gd=N?['#9c7a45','#ffd98a','#fff1c0']:['#b07f22','#e3b443','#fff0a8'];
 box(g,p[2],-132,-92,264,92);box(g,p[4],-132,-92,190,92);box(g,p[5],-126,-92,60,92);for(const x of [-104,-52,0,52,104])swWin(g,N,x,-18,26,42,p,x+400);
 for(const x of [-132,-78,-26,26,78,124])box(g,p[6],x-1,-92,8,90);box(g,p[1],-136,-94,272,6);box(g,p[6],-142,-106,284,13);
 const side=t_=>122*Math.pow(max(0,1-t_*t_*.94),.62);
 for(let i=0;i<44;i++){const a=i/44,b=(i+1)/44,y0=-106-a*176,y1=-106-b*176,r0=side(a),r1=side(b),st=(c,l,r)=>poly(g,c,[l*r0,y0+.6,r*r0,y0+.6,r*r1,y1-.6,l*r1,y1-.6]);st(q[0],-1,1);st(q[1],-1,.72);st(q[2],-1,.36);st(q[3],-.86,-.10);if(a>.25&&a<.9)st(q[4],-.62,-.40);if(i%6===0){st(q[1],-1,.4);st(q[0],.4,1)}}
 for(const k of u>8.5?[-.96]:[-.96,-.62,-.22,.22,.62,.96]){const pt=[];for(let i=0;i<=14;i++){const a=i/14;pt.push(k*side(a),-106-a*176)}line(g,k>.5?gd[0]:gd[1],max(5,u*.8),pt)}
 if(u<8.5)for(const x of [-74,0,74]){oval(g,gd[1],x*.95,-140,15,17);oval(g,N?'#ffd98a':'#24384a',x*.95,-139,9,11)}
 box(g,gd[0],-46,-292,92,12);box(g,gd[1],-46,-294,80,8);box(g,p[2],-32,-338,64,46);for(const x of [-22,0,22]){box(g,N?'#ffd98a':'#24384a',x-7,-332,14,38);box(g,gd[1],x+7,-338,5,46)}box(g,gd[1],-33,-338,6,46);box(g,gd[1],-38,-346,76,9);
 poly(g,gd[0],[-34,-346,-20,-372,0,-392,20,-372,34,-346]);poly(g,gd[1],[-33,-347,-19,-371,0,-391,6,-347]);poly(g,gd[2],[-24,-350,-14,-370,-6,-378,-10,-350]);oval(g,gd[1],0,-396,8,8);box(g,gd[1],-3,-448,7,50);box(g,gd[1],-15,-434,31,7)
}});
def('bhwing',{w:830,h:280,ox:415,oy:274,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY;box(g,p[3],-400,-214,800,214);box(g,p[4],-400,-214,800,130);swStone(g,p,-400,-206,800,130,71);for(let y=-66;y<0;y+=13)box(g,p[2],-400,y,800,4);
 for(let i=0;i<16;i++){const x=-375+i*50;swWin(g,N,x,-10,22,28,p,i+500);swWin(g,N,x,-80,22,42,p,i+520);swWin(g,N,x,-150,20,36,p,i+540);box(g,p[5],x+22,-206,6,140)}
 box(g,p[1],-402,-70,804,3);box(g,p[6],-402,-76,804,7);box(g,p[5],-402,-140,804,5);
 for(const c of [-350,0,350]){const r=c?52:78;box(g,p[2],c-r,-240,r*2,240);box(g,p[5],c-r,-240,r*1.62,240);swStone(g,p,c-r,-230,r*2,150,c+900);for(let y=-66;y<0;y+=13)box(g,p[3],c-r,y,r*2,4);
  for(let k=(c?-.5:-1);k<=(c?.5:1);k++){const x=c+k*48;swWin(g,N,x,-10,24,30,p,c+k*7+600);swWin(g,N,x,-80,24,46,p,c+k*7+630);swWin(g,N,x,-152,22,46,p,c+k*7+660)}
  box(g,p[1],c-r-2,-72,r*2+4,3);box(g,p[6],c-r-3,-78,r*2+6,8);box(g,p[6],c-r-3,-144,r*2+6,5);box(g,p[1],c-r-4,-234,r*2+8,5);box(g,p[6],c-r-6,-246,r*2+12,12)}
 box(g,p[1],-404,-210,808,4);box(g,p[6],-406,-220,808,10);for(const c of [-350,0,350]){const r=c?52:78;box(g,p[6],c-r-6,-246,r*2+12,12);box(g,p[5],c-r,-234,r*1.62,26)}
}});
def('bhlink',{w:220,h:170,ox:110,oy:166,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY;box(g,p[3],-104,-140,208,140);swStone(g,p,-104,-130,208,120,33);for(let i=-1;i<=1;i++){swWin(g,N,i*62,0,36,46,p,i+700);swWin(g,N,i*62,-82,26,30,p,i+720)}box(g,p[6],-106,-76,212,7);box(g,p[6],-108,-146,216,9);for(let x=-100;x<104;x+=13)box(g,p[5],x,-158,6,12);box(g,p[6],-106,-162,212,5)
}});
// Terrace wall: tall blind arcade, balustrade; tiled in pieces of 40 m.
def('bhwall',{w:412,h:150,ox:206,oy:146,pal:SW_PAL,glow:SW_GLOW,solid:.42,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY;box(g,p[2],-206,-126,412,130);swStone(g,p,-206,-120,412,120,5,11);
 for(let i=0;i<5;i++){const x=-164+i*82;box(g,p[4],x-32,-90,64,94);oval(g,p[4],x,-90,32,30);box(g,p[0],x-25,-88,50,92);oval(g,p[0],x,-88,25,24);poly(g,p[1],[x-25,4,x-25,-94,x-12,-108,x-9,-104,x-9,4]);if(N)box(g,'#ffb347',x+4,-30,7,8);else if(rand(i+f)>.4){oval(g,'#5f7f62',x+10,-6,14,12);oval(g,'#3f5a45',x+4,-2,16,9)}box(g,p[5],x+38,-122,7,126)}
 box(g,p[1],-206,-122,412,5);box(g,p[6],-206,-129,412,8);for(let x=-204;x<206;x+=13)box(g,p[5],x,-142,6,14);box(g,p[6],-206,-146,412,5)
}});
// Old town house, nine metres wide: arcade, shuttered windows, geraniums. Eight variants.
const H_W=96,H_H=[138,150,126,144,132,152,140,120];
def('bhouse',{w:H_W+6,h:164,ox:H_W/2+3,oy:160,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){
 const N=f>=NIGHT,v=f&7,H=H_H[v],p=SW_DAY.map((c,i)=>SW_DAY[max(0,min(6,i-(v===1||v===4||v===6?1:0)))]),r=H_W/2,sh=v===2||v===5?'#7a4637':v===3||v===7?null:'#3f5a45',sl=sh==='#7a4637'?'#965c48':'#5f7f62';
 box(g,p[3],-r,-H,H_W,H);box(g,p[4],-r,-H,H_W*.7,H);swStone(g,p,-r,-H+6,H_W,H-44,v*31+7,11);box(g,p[2],r-6,-H,6,H);box(g,p[5],-r,-H,5,H);
 const two=v&1,ar=two?[-24,24]:[0],aw=two?18:32;for(const x of ar){box(g,p[5],x-aw-4,-26,aw*2+8,26);oval(g,p[5],x,-26,aw+4,two?15:14);box(g,N?'#54452f':'#1c1f26',x-aw,-25,aw*2,25);oval(g,N?'#54452f':'#1c1f26',x,-25,aw,two?12:11);if(N){box(g,'#ffd98a',x-aw*.6,-20,aw*.9,15);box(g,'#ffb347',x-aw*.6,-9,aw*.9,5)}else{box(g,'#3f5a6e',x-aw*.6,-19,aw*.9,14);box(g,rand(v+x)>.5?'#965c48':'#5f7f62',x-aw*.6,-22,aw,4)}}
 poly(g,p[2],[r-7,0,r-7,-34,r,-34,r+3,0]);box(g,p[6],-r,-43,H_W,5);
 const rowsH=H>136?4:3,gap=(H-52)/rowsH,cols=v===7||v===2?4:3;
 for(let j=0;j<rowsH;j++)for(let i=0;i<cols;i++){const x=(i-(cols-1)/2)*H_W/(cols+.25),y=-48-j*gap,h_=min(17,gap*.7)*(j===rowsH-1?.8:1),on=N&&rand(v*77+i*7+j*13)<.62;if(sh){box(g,sh,x-10,y-h_-1,20,h_+1);box(g,sl,x-10,y-h_-1,3,h_)}else box(g,p[6],x-7,y-h_-3,14,h_+5);box(g,p[6],x-6,y-h_-2,12,h_+3);box(g,on?'#ffd98a':'#24384a',x-4.6,y-h_,9.2,h_);if(!on)poly(g,'#3f5a6e',[x-4.6,y-h_,x+3,y-h_,x-4.6,y-2]);if(j<2&&rand(v*5+i+j*3)>.35){box(g,'#5f7f62',x-9,y-1,18,4);for(let k=0;k<4;k++)oval(g,k&1?'#cf3038':'#9c1a20',x-7+k*4.6,y-1.6,2.7,2.5)}}
 box(g,p[1],-r,-H-2,H_W,6)
}});
def('zyt',{w:130,h:300,ox:65,oy:296,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY;box(g,p[2],-52,-290,104,294);box(g,p[4],-52,-290,76,294);box(g,p[5],-50,-290,30,294);swStone(g,p,-52,-280,104,270,19);for(let y=-280;y<0;y+=24){box(g,p[6],-54,y,13,13);box(g,p[5],42,y+8,12,13)}
 box(g,p[1],-30,-46,60,50);oval(g,p[1],0,-46,30,22);box(g,'#1c1f26',-24,-44,48,48);oval(g,'#1c1f26',0,-44,24,18);
 box(g,'#cf3038',-42,-224,84,86);box(g,'#9c1a20',22,-224,20,86);oval(g,'#e3b443',0,-181,39,39);oval(g,'#3f5a6e',0,-181,33,33);oval(g,N?'#fff1c0':'#f7f2e6',0,-181,25,25);line(g,'#1c1f26',5,[0,-181,0,-200]);line(g,'#1c1f26',5,[0,-181,13,-175]);for(let i=0;i<12;i++)oval(g,'#e3b443',cos(i*PI/6)*29,-181+sin(i*PI/6)*29,2.7,2.7);
 oval(g,'#e3b443',0,-100,17,17);oval(g,'#24384a',0,-100,12,12);line(g,'#fff0a8',3,[0,-100,8,-109]);for(const x of [-26,26])swWin(g,N,x,-240,15,24,p,x+90);box(g,p[6],-56,-292,112,8);box(g,p[6],-56,-134,112,6)
}});
def('dormer',{w:30,h:34,ox:15,oy:32,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){const N=f>=NIGHT;box(g,'#bfc2aa',-10,-20,20,21);box(g,N&&f&1?'#ffd98a':'#24384a',-6,-17,12,14);if(!(N&&f&1))box(g,'#3f5a6e',-6,-17,5,10);poly(g,'#5a3329',[-14,-18,0,-31,14,-18]);poly(g,'#965c48',[-14,-19,0,-31,1,-19])}});
// Minster: late Gothic nave with buttresses, and the openwork spire.
def('mnave',{w:620,h:260,ox:310,oy:254,pal:SW_PAL,glow:SW_GLOW,solid:.4,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY;box(g,p[2],-300,-210,600,214);box(g,p[3],-300,-210,600,90);box(g,p[4],-300,-120,600,124);swStone(g,p,-300,-205,600,200,8);
 for(let i=0;i<9;i++){const x=-268+i*67,c=N?'#ffb347':'#24384a';poly(g,p[6],[x-21,-14,x-21,-78,x,-108,x+21,-78,x+21,-14]);poly(g,c,[x-15,-16,x-15,-76,x,-98,x+15,-76,x+15,-16]);line(g,p[4],4,[x,-16,x,-92]);if(!N)poly(g,'#3f5a6e',[x-14,-20,x-14,-74,x-3,-88,x-3,-20]);poly(g,c,[x-12,-134,x-12,-178,x,-194,x+12,-178,x+12,-134]);
  const b=x+33;poly(g,p[5],[b-9,4,b-9,-150,b,-214,b+3,-150,b+3,4]);box(g,p[1],b+3,-140,8,144);poly(g,p[6],[b-6,-206,b,-252,b+5,-206])}
 box(g,p[6],-302,-126,604,6);box(g,p[6],-302,-214,604,7)
}});
def('mspire',{w:240,h:1010,ox:120,oy:1004,pal:SW_PAL,glow:SW_GLOW,solid:.36,draw(g,f,u){
 const N=f>=NIGHT,p=N?SW_LIT:SW_DAY,c=N?'#54452f':'#4a5249';box(g,p[1],-92,-470,184,474);box(g,p[4],-92,-470,132,474);box(g,p[5],-88,-470,44,474);swStone(g,p,-92,-460,184,450,29,15);
 for(const x of [-92,-34,28,82]){box(g,p[1],x+8,-470,7,474);box(g,p[6],x-6,-474,14,478);poly(g,p[6],[x-6,-470,x,-530,x+8,-470])}
 poly(g,'#3a2a22',[-26,0,-26,-60,0,-96,26,-60,26,0]);poly(g,'#6b4a34',[-20,0,-20,-56,0,-84,2,0]);for(const [y,h_] of [[-150,86],[-272,84]]){poly(g,p[6],[-26,y,-26,y-h_*.7,0,y-h_-8,26,y-h_*.7,26,y]);poly(g,N?'#ffb347':'#24384a',[-19,y,-19,y-h_*.68,0,y-h_+4,19,y-h_*.68,19,y]);line(g,p[4],5,[0,y,0,y-h_+8])}
 box(g,p[6],-98,-134,196,8);box(g,p[6],-98,-256,196,8);box(g,p[6],-98,-378,196,8);for(const x of [-60,60])for(const y of [-160,-290,-400]){box(g,c,x-8,y-50,14,46)}
 for(const x of [-14,14]){poly(g,c,[x-9,-392,x-9,-446,x,-458,x+9,-446,x+9,-392])}box(g,p[6],-104,-484,208,12);for(let x=-98;x<100;x+=16)box(g,p[5],x,-500,8,18);
 // octagon
 box(g,p[2],-58,-650,116,170);box(g,p[4],-58,-650,80,170);for(const x of [-34,2,38]){poly(g,c,[x-11,-496,x-11,-606,x,-630,x+11,-606,x+11,-496]);box(g,p[6],x-17,-640,6,150)}for(const x of [-72,72]){box(g,p[4],x-10,-590,18,110);poly(g,p[5],[x-12,-588,x,-664,x+10,-588])}box(g,p[6],-66,-658,132,10);
 // openwork helm: ribs and rings with sky between them
 for(const k of [-1,-.42,.18,.72,1])line(g,k>.6?p[2]:k<-.3?p[6]:p[4],max(9,u*1.05),[k*52,-656,k*5,-952]);for(let i=0;i<8;i++){const a=i/8,r=52*(1-a*.9);line(g,i&1?p[3]:p[5],max(7,u*.8),[-r,-664-a*280,r,-664-a*280]);for(const s of [-1,1])poly(g,p[5],[s*r,-664-a*280,s*(r+9),-680-a*280,s*(r-4),-690-a*280])}
 oval(g,p[6],0,-956,9,9);box(g,p[5],-4,-1000,8,46);box(g,p[5],-12,-984,24,7)
}});
def('promlamp',{w:40,h:62,ox:20,oy:60,pal:SW_PAL,glow:SW_GLOW,solid:.34,draw(g,f,u){const N=f>=NIGHT;box(g,'#4a5058',-3,-6,6,7);line(g,'#4a5058',max(1.6,u),[0,0,0,-44]);oval(g,N?'#ffd98a':'#d8d9c5',0,-49,5,6);box(g,'#4a5058',-6,-57,12,3)}});
def('swbench',{w:44,h:26,ox:22,oy:24,pal:SW_PAL,solid:.36,draw(g,f,u){box(g,'#4a5058',-16,-9,3,10);box(g,'#4a5058',13,-9,3,10);box(g,'#9c1a20',-19,-11,38,3);box(g,'#cf3038',-19,-20,38,3);box(g,'#9c1a20',-19,-16,38,2.6)}});

// ---------------------------------------------------------------- Mittelland
// Emmental farmhouse, 25 m across the roof, gable to the river: white arch, galleries, geraniums.
def('emme',{w:290,h:196,ox:145,oy:190,pal:'2a1a14 3f281d 5a3a28 7a5236 9c7048 c29a6a 7a4637 965c48 b07660 5a3329 f7f2e6 d8d0be b5ab98 24384a 3f5a6e 9c1a20 e0404a 3f5a45 5f7f62 ffd98a ffb347 7b7e88 e8dcc0',glow:[19,20],solid:.4,draw(g,f,u){
 const N=f>=NIGHT,gl=N?'#ffd98a':'#24384a';
 poly(g,'#3f281d',[-134,-44,-70,-140,-34,-178,34,-178,70,-140,134,-44,126,-36,-126,-36]);
 box(g,'#d8d0be',-88,-30,176,32);box(g,'#f7f2e6',-88,-30,128,32);box(g,'#7b7e88',-90,-6,180,8);for(const x of [-66,-22,22,66]){box(g,'#3f281d',x-9,-24,18,14);box(g,gl,x-7,-22,14,10)}poly(g,'#5a3a28',[-6,2,-6,-24,8,-24,8,2]);
 for(const [y,W_] of [[-34,100],[-68,84],[-100,62]]){box(g,'#5a3a28',-W_,y-32,W_*2,32);box(g,'#7a5236',-W_,y-32,W_*1.4,32);for(let x=-W_+6;x<W_;x+=13)box(g,'#5a3a28',x,y-32,2.4,32);
  for(let x=-W_+18;x<W_-8;x+=25){box(g,'#5f7f62',x-9.5,y-25,19,16);box(g,'#f7f2e6',x-6,y-25,12,16);box(g,gl,x-4.6,y-24,9.2,14);if(!N)poly(g,'#3f5a6e',[x-4.6,y-24,x+3,y-24,x-4.6,y-12])}
  box(g,'#2a1a14',-W_-6,y-2,W_*2+12,3);box(g,'#9c7048',-W_-6,y-9,W_*2+12,4);for(let x=-W_-4;x<W_+4;x+=6)box(g,'#7a5236',x,y-6,2.6,5);for(let x=-W_;x<W_;x+=9.5){oval(g,'#3f5a45',x+3,y-8,5,3);oval(g,rand(x+y)>.4?'#e0404a':'#9c1a20',x+3,y-10,3.6,2.8)}}
 // the round white arch below the hipped gable
 g.lineCap='butt';g.strokeStyle='#b5ab98';g.lineWidth=17;g.beginPath();g.ellipse(0,-84,86,80,0,PI*1.04,PI*1.96);g.stroke();g.strokeStyle='#f7f2e6';g.lineWidth=12;g.beginPath();g.ellipse(0,-85,86,80,0,PI*1.04,PI*1.96);g.stroke();g.lineCap='round';
 poly(g,'#c29a6a',[-13,-146,0,-158,13,-146,0,-134]);poly(g,'#cf3038',[0,0]);
 poly(g,'#5a3329',[-142,-40,-74,-140,-38,-184,38,-184,74,-140,142,-40,130,-40,66,-134,32,-168,-32,-168,-66,-134,-130,-40]);poly(g,'#965c48',[-142,-41,-75,-141,-38,-185,30,-185,30,-179,-34,-179,-70,-137,-134,-41]);poly(g,'#7a4637',[-38,-168,-44,-184,44,-184,38,-168])
}});
// House with its gable to the viewer. 0 plaster, 1 timber frame, 2 ochre, 3 shingle, 4 field stone, 5 dark wood on white
def('mhouse',{w:140,h:112,ox:70,oy:106,pal:'3a2a22 5a3a28 7a5236 9c7048 b5ab98 cbc2ae e2d9c6 f3ece0 d8c48e ecdcae 6d6a62 8a867a a7a294 c2beb0 24384a 3f5a6e 3f5a45 5f7f62 7a4637 9c1a20 e0404a ffd98a ffb347',glow:[21,22],solid:.4,draw(g,f,u){
 const N=f>=NIGHT,v=f&7,[b,a,c,d_]=v===4?['#8a867a','#a7a294','#c2beb0','#6d6a62']:v===5||v===3?['#5a3a28','#7a5236','#9c7048','#3a2a22']:v===2?['#d8c48e','#ecdcae','#f3ece0','#b5ab98']:['#cbc2ae','#e2d9c6','#f3ece0','#b5ab98'],sh=['#5f7f62','#7a4637','#5f7f62','#9c1a20','#3f5a45','#5f7f62'][v];
 const body=[-52,0,-52,-56,0,-102,52,-56,52,0];poly(g,b,body);poly(g,a,[-52,0,-52,-56,0,-102,18,-86,18,0]);if(v===3||v===5){for(let y=-94;y<-2;y+=7)box(g,d_,-52+max(0,(-56-y))*1.13,y,104-max(0,(-56-y))*2.26,1.8)}else for(let i=0;i<14;i++)box(g,i%3?c:b,-50+rand(i+v*9)*88,-6-rand(i*3+v)*44,v===4?9:14,v===4?5:3);
 if(v===5){box(g,'#cbc2ae',-52,-26,104,26);box(g,'#f3ece0',-52,-26,72,26)}
 if(v===1){for(const x of [-51,-26,-1,24,48])box(g,'#7a5236',x,-56-(abs(x)<30?26:0),3.6,56+(abs(x)<30?26:0));for(const y of [-30,-57])box(g,'#7a5236',-52,y,104,3.6);for(const s of [-1,1]){line(g,'#7a5236',3,[s*50,-30,s*28,-55]);line(g,'#7a5236',3,[s*50,-2,s*28,-28])}}
 const win=(x,y,s)=>{const on=N&&rand(v*31+x*3+y)<.62;box(g,sh,x-11*s,y-15,22*s,16);box(g,'#f3ece0',x-6.4,y-16,12.8,18);box(g,on?'#ffd98a':'#24384a',x-4.8,y-14.6,9.6,14.6);if(!on)poly(g,'#3f5a6e',[x-4.8,y-14.6,x+3,y-14.6,x-4.8,y-3]);if((v+R(x))%2===0){box(g,'#5f7f62',x-9,y+.4,18,3.4);for(let k=0;k<4;k++)oval(g,k&1?'#e0404a':'#9c1a20',x-7+k*4.6,y,2.7,2.3)}};
 for(const x of [-34,-11,13,36])win(x,-34,1);for(const x of [-12,13])win(x,-62,1);for(const x of [-34,36])win(x,-7,1);box(g,'#3a2a22',-8,-22,17,22);box(g,sh,-6,-20,13,20);box(g,'#b5ab98',-10,-2,21,4);
 poly(g,'#3a2a22',[-68,-50,0,-108,68,-50,62,-45,0,-98,-62,-45]);poly(g,'#7a5236',[-68,-51,0,-109,4,-106,0,-101,-64,-48])
}});
def('bale',{w:34,h:32,ox:17,oy:30,pal:'8a6a30 b08a42 d0ac5e e6cc86 6b8a41',solid:.4,draw(g,f,u){oval(g,'#8a6a30',2,-13,14,14);oval(g,'#d0ac5e',-1,-14,13,13);oval(g,'#b08a42',-1,-14,8.6,8.6);oval(g,'#e6cc86',-2,-15,5,5);oval(g,'#b08a42',-1,-14,2,2);box(g,'#6b8a41',-15,-1,30,2.4)}});
def('tractor',{w:176,h:56,ox:88,oy:53,pal:'17161c 3a3a44 7b7e88 2f5a34 4a8048 74a862 b9b5ac 24384a 86b6d2 9c1a20 cf3038 e8b040 8a6a30 b08a42 d0ac5e e6cc86 c98d64 ffd98a fff1c0',glow:[17,18],solid:.4,draw(g,f,u){
 const N=f>=NIGHT,a=(f&3)*PI/8,wh=(x,r,c)=>{oval(g,'#17161c',x,-r,r,r);oval(g,c,x,-r,r*.56,r*.56);line(g,'#3a3a44',1.8,[x-cos(a)*r*.5,-r-sin(a)*r*.5,x+cos(a)*r*.5,-r+sin(a)*r*.5])};
 box(g,'#9c1a20',-84,-17,92,5);box(g,'#cf3038',-84,-19,92,3);for(let j=0;j<3;j++)for(let i=0;i<5;i++){box(g,'#8a6a30',-82+i*17.6,-28-j*9,16.6,8.4);box(g,j===2?'#e6cc86':'#d0ac5e',-82+i*17.6,-28-j*9,16.6,5);box(g,'#b08a42',-74+i*17.6,-28-j*9,1.8,8.4)}wh(-66,8,'#b9b5ac');wh(-12,8,'#b9b5ac');line(g,'#3a3a44',2.4,[6,-14,26,-14]);
 poly(g,'#2f5a34',[42,-14,42,-31,80,-29,84,-14]);poly(g,'#4a8048',[42,-18,42,-31,79,-29,81,-18]);box(g,'#74a862',44,-31,34,2.4);box(g,'#17161c',24,-49,24,3);box(g,'#4a8048',23,-52,26,3.6);poly(g,'#24384a',[27,-46,45,-46,47,-28,27,-28]);poly(g,'#86b6d2',[38,-46,45,-46,46,-34]);oval(g,'#c98d64',35,-39,3.6,4);box(g,'#cf3038',31,-35,8,8);line(g,'#17161c',2,[66,-30,66,-42]);wh(36,14.5,'#e8b040');wh(74,8.6,'#e8b040');box(g,N?'#fff1c0':'#e6cc86',82,-25,3,4)
}});
// ---------------------------------------------------------------- lake
const SHIP='17161c 3a4650 7f8a92 b5bdc2 d8dcd8 f7f2e6 ffffff 9c1a20 cf3038 e3b443 24384a 3f5a6e 86b6d2 c29a6a 8a6240 ffd98a fff1c0 e8b030 f2efe4';
def('steamer',{w:680,h:220,ox:340,oy:206,pal:SHIP,glow:[15,16],solid:.38,draw(g,f,u){
 const N=f>=NIGHT,gl=N?'#ffd98a':'#24384a',v=f&3;
 poly(g,'#3a4650',[-318,-34,-300,4,284,4,330,-40]);poly(g,'#f7f2e6',[-322,-42,-312,-10,298,-10,336,-46,200,-34,-200,-34]);box(g,'#9c1a20',-306,-9,600,5);box(g,'#e3b443',-316,-36,630,3);
 box(g,'#d8dcd8',-250,-72,470,38);box(g,'#f7f2e6',-250,-72,470,24);for(let x=-240;x<212;x+=17)if(abs(x)>56){box(g,gl,x,-66,11,20);if(!N)box(g,'#3f5a6e',x,-66,5,16)}
 box(g,'#8a6240',-270,-76,520,4);box(g,'#ffffff',-270,-90,520,2.4);for(let x=-268;x<252;x+=10)box(g,'#d8dcd8',x,-88,2.2,12);
 box(g,'#d8dcd8',-190,-112,330,24);box(g,'#f7f2e6',-190,-112,330,14);for(let x=-182;x<136;x+=17){box(g,gl,x,-108,11,13)}poly(g,'#f2efe4',[-226,-116,-216,-126,186,-126,196,-116]);box(g,'#b5bdc2',-226,-117,422,3);for(let x=-222;x<196;x+=34)box(g,'#7f8a92',x,-116,2.4,28);
 // paddle box
 oval(g,'#b5bdc2',0,-32,62,48);oval(g,'#f7f2e6',-1,-33,59,46);oval(g,'#e3b443',0,-32,46,36);oval(g,'#f7f2e6',0,-32,42,32);for(let i=0;i<9;i++){const a=PI*(1+i/8);line(g,'#3f5a6e',4,[cos(a)*12,-30+sin(a)*9,cos(a)*38,-30+sin(a)*29])}oval(g,'#cf3038',0,-32,11,10);box(g,'#ffffff',-2,-39,4,14);box(g,'#ffffff',-7,-34,14,4);box(g,'#3a4650',-62,-30,124,8);for(let i=0;i<6;i++)box(g,(i+v)&1?'#9c1a20':'#ffffff',-52+i*18,-23,12,26);
 box(g,'#8a6240',118,-150,40,25);box(g,'#c29a6a',118,-150,40,12);box(g,gl,122,-147,32,9);box(g,'#f7f2e6',112,-155,52,5);
 poly(g,'#7f8a92',[34,-126,40,-202,62,-202,62,-126]);poly(g,'#e8b030',[34,-126,40,-202,54,-202,52,-126]);poly(g,'#17161c',[38,-186,40,-206,63,-206,62,-186]);
 line(g,'#7f8a92',3,[-196,-126,-190,-196]);line(g,'#7f8a92',3,[262,-40,270,-140]);line(g,'#7f8a92',1.6,[270,-138,60,-196,-190,-190,-312,-60]);
 const w1=[0,2,0,-2][v];line(g,'#8a6240',3.4,[-316,-40,-326,-108]);poly(g,'#cf3038',[-326,-108,-292,-104+w1,-290,-72+w1,-322,-76]);box(g,'#ffffff',-311,-100+w1,6,22);box(g,'#ffffff',-319,-92+w1,22,6);
 for(let i=0;i<20;i++){const x=-240+i*24;if(rand(i)>.35){oval(g,'#c29a6a',x,-87,2.8,3);box(g,['#cf3038','#3f5a6e','#e3b443','#ffffff'][i&3],x-3,-85,6,8)}}
}});
def('sail',{w:90,h:130,ox:45,oy:124,pal:SHIP,solid:.36,draw(g,f,u){const s=f&1;poly(g,'#3a4650',[-30,-8,-24,3,26,3,36,-9]);poly(g,s?'#cf3038':'#f7f2e6',[-32,-10,-28,-3,30,-3,38,-11]);line(g,'#8a6240',2.4,[2,-8,2,-122]);poly(g,'#d8dcd8',[0,-14,0,-120,-30,-16]);poly(g,'#ffffff',[-1,-16,-1,-116,-18,-17]);poly(g,'#f7f2e6',[5,-112,36,-16,5,-14]);if(s)poly(g,'#cf3038',[-1,-60,-1,-46,-22,-34,-18,-46]);oval(g,'#c29a6a',-14,-14,3.4,3.6)}});
def('hotel',{w:400,h:240,ox:200,oy:234,pal:'5d5e68 7f8a92 b5ab98 d8d0be f0e9d8 fffaf0 24384a 3f5a6e 86b6d2 9c1a20 cf3038 3f5a45 5f7f62 e3b443 ffd98a ffb347 a4a7ac',glow:[14,15],solid:.4,draw(g,f,u){
 const N=f>=NIGHT;box(g,'#d8d0be',-180,-176,360,178);box(g,'#f0e9d8',-180,-176,280,178);for(const c of [-150,0,150]){const r=c?34:48;box(g,'#d8d0be',c-r,-190,r*2,192);box(g,'#fffaf0',c-r,-190,r*1.5,192)}
 for(let j=0;j<4;j++)for(let i=0;i<13;i++){const x=-162+i*27,y=-14-j*41,on=N&&rand(i*7+j*31)<.66;box(g,'#b5ab98',x-7,y-26,14,28);box(g,on?'#ffd98a':'#24384a',x-5.4,y-24,10.8,24);if(!on)poly(g,'#3f5a6e',[x-5.4,y-24,x+4,y-24,x-5.4,y-6]);if(j>0){box(g,'#b5ab98',x-10,y-2,20,4);box(g,'#7f8a92',x-10,y-9,20,2)}if(j===1&&i%2===0||j===2&&i%3===0){poly(g,'#cf3038',[x-8,y-26,x+8,y-26,x+11,y-17,x-11,y-17])}}
 for(const y of [-48,-130,-172])box(g,'#b5ab98',-182,y,364,3);box(g,'#fffaf0',-184,-180,368,6);poly(g,'#5f7f62',[-190,2,-186,-9,186,-9,190,2]);for(let i=0;i<20;i++)oval(g,i%3?'#5f7f62':'#cf3038',-180+i*19,-9,8,5)
}});
def('swplate',{w:120,h:40,ox:60,oy:38,pal:'565a62 747a82 969a9e b6b8b6 d0d0c8 e8e2d0 2c2f36',solid:.36,draw(g,f,u){box(g,'#565a62',-54,-34,108,34);box(g,'#d0d0c8',-52,-32,104,30);const D=[['010','110','010','010','111'],['111','101','111','101','111'],['111','101','111','101','111'],['111','001','111','100','111']];const q=max(1,R(4.6/u))*u,x0=(R((60-7.5*q)/u)*u)-60,y0=(R((38-17-2.5*q)/u)*u)-38;D.forEach((r,k)=>r.forEach((s,j)=>{for(let i=0;i<3;i++)if(s[i]==='1')box(g,'#2c2f36',x0+(k*4+i)*q,y0+j*q,q,q)}))}});

// ================================================================ placing
Object.assign(UNIT,{promlamp:12,swbench:24,bale:16,tractor:17});
// A painted front in world metres, standing at depth d on height e.
function swFront(c,name,fr,x,d,e,size=1,flip=false){const k=f/d*size,px=HEIGHT[name]*k/10;if(px<2)return;const s=S.get(name,fr,px,flip,mist(d));c.drawImage(s,R(B3.px(x,d)-s.ax),R(B3.py(d,e)-s.ay))}
const swSee=(x,d,r)=>abs(x-X)<w*.5*d/f+r;
const swPush=(x,d,e,hh,fn)=>queue.push({d,sx:w*.5+(x-X)*f/d,sy:ground(d),lift:e*f/d,cut:0,h3:hh>=60?1e6:hh*f/d,fn});
const swN=()=>night?NIGHT:0;

function bundeshaus(vis){
 const cx=START+330,D=392,E=24.6,W0=346,N=swN();if(!swSee(cx,D+30,160))return;
 // Terrace: wall with arcades and a paved deck with trees
 swPush(cx,W0,E-12,90,c=>{
  c.globalAlpha=vis;const T_=v=>tone(v,W0);B3.box({x:cx,d:W0+.1,w:288,l:D-W0,h:14.4,e:E-14.6,front:null,side:T_('#838c79'),top:T_('#b3b39c')});
  if(eye>E+3){for(const s of [-1,1])for(let j=0;j<4;j++)B3.face(T_(j&1?'#7f9465':'#738a5c'),[cx+s*(22+j*30),W0+5,E-.1,cx+s*(46+j*30),W0+5,E-.1,cx+s*(46+j*30),W0+17,E-.1,cx+s*(22+j*30),W0+17,E-.1])}
  for(let i=0;i<7;i++){const x=cx+(i-3)*41.2;if(swSee(x,W0,24))swFront(c,'bhwall',N+(i&3),x,W0,E-13)}
 });
 for(let i=0;i<18;i++){const x=cx-136+i*16,s=i*71+3;if(abs(x-cx)<20)continue;put('maple',F(rand(s)*5)+pitch(W0+9),x,W0+7+rand(s+1)*5,.46+.10*rand(s+2),{lift:E-.4,alpha:vis,seat:true})}
 swPush(cx,D,E,90,c=>{
  c.globalAlpha=vis;const T_=v=>tone(v,D),wall=T_('#8d957f'),deck=T_('#a7ab95'),cu=T_('#6f9b8a'),cuB=T_('#4f7a6b');
  for(const s of [-1,1]){
   const wx=cx+s*92;
   // wing with a court, hipped copper roofs around it
   B3.box({x:wx,d:D+.2,w:80,l:46,h:21,e:E,front:null,side:wall,top:T_('#7e8674')});
   if(eye>E+21){B3.face(T_('#565c50'),[wx-26,D+15,E+21.1,wx+26,D+15,E+21.1,wx+26,D+31,E+21.1,wx-26,D+31,E+21.1]);B3.hip({x:wx,d:D+32,w:80,l:14,h:5,r:.72,e:E+21,roof:cuB,top:cu})}
   swFront(c,'bhwing',N,wx,D,E);
   B3.hip({x:wx,d:D-.5,w:81,l:15,h:5.6,r:.80,e:E+21.6,roof:cu,top:T_('#83ab9a')});
   for(const p of [-35,0,35]){const r=p?11:16.4;B3.hip({x:wx+p,d:D-1.2,w:r,l:12,h:6.4,r:.36,e:E+24.2,roof:T_('#669383'),top:T_('#9cc0ae')});for(const v of [-.24,.24]){const fx=B3.px(wx+p+v*r,D),fy=B3.py(D,E+27);if(eye<E+60){c.fillStyle=night?'#ffd98a':B3.shade('#24384a');c.fillRect(R(fx),R(fy),1,2)}}}
   for(let j=0;j<4;j++)B3.box({x:wx-24+j*16,d:D+9,w:1.6,l:1.6,h:3,e:E+25,front:T_('#a8ae95'),side:wall,top:T_('#5c5f58')});
   B3.box({x:cx+s*42.4,d:D+9,w:20,l:22,h:14.4,e:E,front:null,side:wall,top:deck});swFront(c,'bhlink',N,cx+s*42.4,D+9,E)
  }
  // Parliament: hall, towers, dome
  B3.box({x:cx,d:D-5,w:64,l:58,h:30,e:E,front:null,side:wall,top:deck});
  if(eye>E+31){B3.hip({x:cx,d:D+38,w:58,l:14,h:6,r:.7,e:E+30,roof:cuB,top:cu});for(const s of [-1,1])B3.hip({x:cx+s*23,d:D+8,w:14,l:28,h:5,r:.4,e:E+30,roof:cu,top:T_('#9cc0ae')})}
  if(eye>150){const o={x:cx,d:D+12,r0:13.2,color:T_('#8d957f'),top:deck,profile:[13.2,0,13.2,10.4]};B3.lathe({...o,e:E+30});B3.lathe({...o,e:E+30,color:cu,profile:[12.4,10.4,12,15,10.4,20.5,7.6,25,4.4,28]});B3.lathe({...o,e:E+30,color:'#d8ab44',profile:[4.4,28,3.2,29,3.2,34,2.6,35,.1,40]})}
  else swFront(c,'bhdome',N,cx,D+12,E+30,.9);
  B3.box({x:cx,d:D-5.2,w:39,l:14,h:33,e:E,front:null,side:wall,top:deck});
  for(const s of [-1,1]){B3.box({x:cx+s*28.4,d:D-5,w:8.4,l:9,h:40,e:E,front:null,side:wall,top:cuB});if(eye>E+42)B3.hip({x:cx+s*28.4,d:D-5,w:9,l:9.4,h:5,r:.3,e:E+40.4,roof:cu,top:T_('#9cc0ae')})}
  swFront(c,'bhmid',N,cx,D-5,E);
  for(const [x,e,q] of [[cx-92,E+30.4,1.7],[cx+92,E+30.4,1.7],[cx-28.4,E+45,1.2],[cx+28.4,E+45,1.2]]){const px=HEIGHT.flag*f/D*q/18;if(px>5){const s=S.get('flag',(F(t*7)+R(x))%6,px,false,0);c.drawImage(s,R(B3.px(x,D)-s.ax),R(B3.py(D,e)-s.ay))}}
 })
}
// One joined house: painted front, tiled roof with wide eaves, dormers and chimneys.
const TILE=[['#8a5340','#6f4234'],['#96604a','#7a4a3a'],['#7f4c3c','#673e32'],['#8f5c4c','#75493c']];
function burgher(c,o,vis){
 const {x,d,e,s,v,seed,l}=o,k=f/d,W_=9.6*s,H=H_H[v]/10*s,T_=q=>tone(q,d),[ra,rb]=TILE[seed&3],roofH=(5.2+(seed>>2&3)*.5)*s;
 c.globalAlpha=vis;
 if(o.end||eye>e+H)B3.box({x,d:d+.1,w:W_,l,h:H,e,front:null,side:T_('#8f9682'),top:T_(rb)});
 swFront(c,'bhouse',v+swN(),x,d,e,s);
 B3.gable({x,d,w:W_-.1,l,h:roofH,e:e+H,roof:T_(ra),back:T_(rb),wall:T_('#a8ab97'),eave:1.1*s,ridge:k>1.5?T_('#a3705a'):null});
 if(k*s>1.5){const m=l/2+1.1*s;for(let j=1;j<4;j++){const u=j/4,a=d-1.1*s+m*u,h_=e+H+roofH*u;B3.face(T_(rb),[x-W_/2,a,h_,x+W_/2,a,h_,x+W_/2,a+.05,h_+.34*s,x-W_/2,a+.05,h_+.34*s])}
  if(seed%5<3){const q=seed%2?[-2.2,2.2]:[0];for(const p of q)swFront(c,'dormer',swN()+(seed&1),x+p*s,d+m*.22,e+H+roofH*.24,s*1.05)}}
 if(k>.8&&seed%4)B3.box({x:x+((seed%7)-3)*.9*s,d:d+l*.55,w:1.1*s,l:1*s,h:2.6*s,e:e+H+roofH*.72,front:T_('#b3a893'),side:T_('#8a8070'),top:T_('#4a4640')})
}
// Terraces of the old town: [depth, share of built cells, size]
const TERR=[[136,.52,.62],[206,.80,.90],[262,.86,.98],[338,.92,1.04],[410,.9,1.04],[486,.85,1.0]];
const swFree=(x,d)=>{x-=START;return d<345&&x>118&&x<542||d>=345&&x>178&&x<482};
function oldTown(vis){
 const CW=58;
 for(let r=TERR.length-1;r>=0;r--){const [D,share,size]=TERR[r];if(z>520&&r===0)continue;
  over(CW,D+16,i=>{const x0=i*CW;if(x0<START-620||x0>START+930)return;for(const o of furniture('bt'+r+'_'+i,a=>{
   const s=i*911+r*77+5;if(rand(s)>share||swFree(x0,D)||swFree(x0+50,D))return;
   if(D>400&&x0>START+680&&x0<START+840)return;
   a.push({st:1,x:x0,e:height(x0,D-5),e1:height(x0+CW,D-5)});const cnt=r===0?4+F(rand(s+1)*3):5+(rand(s+1)>.5?1:0);let x=x0+rand(s+2)*3;const bow=(rand(s+3)-.5)*5;
   for(let j=0;j<cnt;j++){const q=s+j*13,sz=size*(.94+.12*rand(q+1)),W_=9.6*sz;x+=W_/2;const d=D+bow*sin(j/cnt*PI)+(rand(s+9)-.5)*8;a.push({x,d,e:min(height(x-4,d),height(x+4,d))-.4,s:sz,v:F(rand(q+3)*7.99),seed:F(rand(q+4)*997),l:12.5*sz,end:j===0||j===cnt-1});x+=W_/2-.05}
  }))if(o.st){if(eye>o.e+2.5&&swSee(o.x+CW/2,D,CW))swPush(o.x,D+.6,o.e,8,c=>{c.globalAlpha=vis;const e=o.e+.15;B3.face(tone('#a59f8e',D),[o.x-2,D-9,e-.2,o.x+CW+2,D-9,o.e1-.05,o.x+CW+2,D+1,o.e1+.15,o.x-2,D+1,e]);B3.face(tone('#8f8a7b',D),[o.x-2,D-6.4,e-.1,o.x+CW+2,D-6.4,o.e1,o.x+CW+2,D-6,o.e1,o.x-2,D-6,e-.1])})}else if(swSee(o.x,o.d,8))swPush(o.x,o.d,o.e,15*o.s,c=>burgher(c,o,vis))})}
 // Trees between the terraces and on the slope down to the river; low ones below the parliament
 over(24,330,i=>{if(i*24<START-620||i*24>START+1010)return;for(const o of furniture('bg'+i,a=>{for(let j=0;j<16;j++){const s=i*571+j*37,x=(i+rand(s))*24,d=(j<7?[118,124,160,182,238,300,318][j]:148+(j-7)*20)+rand(s+1)*9,low=x>START+118&&x<START+542,e=height(x,d);if(!low&&(j>6||j>1&&rand(s+2)>.45))continue;
    const top=(20-2.2)/346*d+2.2-e+3*rand(s+6);const size=low?min(.62,max(0,top/13.6)):.5+rand(s+3)*.35;if(size<.2)continue;a.push([rand(s+4)<.8?'maple':'spruce',F(rand(s+5)*5),x,d,rand(s+4)<.8?size:size*.66,e-.2])}}))if(swSee(o[2],o[3],10))put(o[0],o[1]+pitch(o[3]),o[2],o[3],o[4],{lift:o[5],alpha:vis,seat:true})})
}
function clockTower(vis){
 const x=START-96,d=404,N=swN();if(!swSee(x,d,20))return;const e=height(x,d);
 swPush(x,d,e,70,c=>{c.globalAlpha=vis;const T_=v=>tone(v,d);B3.box({x,d:d+.1,w:10.4,l:10.4,h:29,e,front:null,side:T_('#8d957f'),top:T_('#7a4637')});swFront(c,'zyt',N,x,d,e);
  B3.hip({x,d:d-1,w:13,l:12.6,h:5,r:.62,e:e+28.8,roof:T_('#8a5340')});B3.hip({x,d:d+1.2,w:8.4,l:8.2,h:9,r:.12,e:e+33.6,roof:T_('#7f4c3c')});B3.box({x,d:d+4.4,w:1.8,l:1.8,h:3.4,e:e+42,front:T_('#bfc2aa'),side:T_('#949c86'),top:T_('#3f7768')});B3.hip({x,d:d+4,w:2.4,l:2.4,h:6,r:0,e:e+45.4,roof:T_('#5f9a88')})})
}
function minster(vis){
 const x=START+760,d=560,N=swN();if(!swSee(x,d+20,60))return;const e=min(height(x,d),25)-.5;
 swPush(x,d,e,120,c=>{c.globalAlpha=vis;const T_=v=>tone(v,d),nx=x+38;
  B3.box({x:nx,d:d+4,w:60,l:32,h:20,e,front:null,side:T_('#838c79'),top:T_('#6f4234')});swFront(c,'mnave',N,nx,d+3.8,e);
  B3.gable({x:nx,d:d+9,w:60,l:22,h:15,e:e+20.6,roof:T_('#8a5340'),back:T_('#6f4234'),wall:T_('#8f9682'),eave:.6,ridge:T_('#a3705a')});for(let j=1;j<4;j++){const a=d+8.4+11.6*j/4,h_=e+20.6+15*j/4;B3.face(T_('#774739'),[nx-30,a,h_,nx+30,a,h_,nx+30,a+.05,h_+.6,nx-30,a+.05,h_+.6])}
  B3.box({x:x-2,d:d+1,w:18.4,l:18.4,h:47,e,front:null,side:T_('#838c79'),top:T_('#a8ae95')});swFront(c,'mspire',N,x-2,d,e)})
}
function promenade(vis){
 const N=swN();
 over(23,60,i=>{const x=i*23+5,s=i*331+7;if(x<START-600||x>START+1010)return;put('promlamp',N,x,50.5,1.0,{alpha:vis,lift:height(x,50.5)});
  if(rand(s)<.5)put('swbench',0,x+8,51.5,1,{alpha:vis});if(rand(s+1)<.62&&(x<START+30||x>START+640))put('maple',F(rand(s+2)*5),x+12+rand(s+3)*5,62+rand(s+4)*9,.62+rand(s+5)*.24,{alpha:vis,lift:.2});
  if(i%5===2)put('flag',(F(t*7)+i*2)%6,x+3.4,56,1.25,{alpha:vis});
  if(rand(s+6)<.75)for(let j=0;j<1+F(rand(s+7)*3);j++){const v=rand(s+8)<.5?-1:1;put('hiker',8*F(rand(s+j*3+9)*4)+(F(t*8+j*3)&7),x+rand(s+j)*14+j*1.7+v*mod(t*1.25+rand(s)*20,20)-10,51.4+rand(s+j*5)*4,1.02,{alpha:vis,flip:v<0,shade:.35})}})
}
// Farmhouse with its long tiled roof: the ridge runs away from the river.
function farmhouse(c,x,d,e,size,vis){
 const T_=v=>tone(v,d),z1=size,L=27*z1,k=f/d*z1,eav=e+3.9*z1,rid=e+18.3*z1,half=14*z1,r4=3.8*z1;c.globalAlpha=vis;
 B3.box({x,d:d+.4,w:17.4*z1,l:L-2*z1,h:9*z1,e,front:null,side:T_('#6b4a34'),top:T_('#5a3329')});
 const n_=k>3?6:k>1.4?4:2;for(const s of [-1,1]){if(s*(X-x)*(rid-eav)+(eye-rid)*half<=0)continue;for(let j=0;j<n_;j++){const a=j/n_,b=(j+1)/n_,xa=x+s*(half-(half-r4)*a),xb=x+s*(half-(half-r4)*b),ha=mix(eav,rid,a),hb=mix(eav,rid,b);B3.face(T_(j&1?'#8a5340':'#96604a'),[xa,d-.6,ha,xb,d-.6,hb,xb,d+L,hb,xa,d+L,ha],s<0?1.1:.82)}}
 if(eye>rid){B3.face(T_('#a3705a'),[x-r4,d-.4,rid,x+r4,d-.4,rid,x+r4,d+L,rid,x-r4,d+L,rid]);B3.box({x:x+2*z1,d:d+L*.45,w:1.6*z1,l:1.6*z1,h:2.2*z1,e:rid,front:T_('#e8e2d2'),side:T_('#c9c0b0'),top:T_('#565862')})}
 swFront(c,'emme',swN(),x,d,e,size)
}
const VILL=[[START+1310,250],[START+2050,300]];
function midland(vis){
 const N=swN(),low=z<60;
 // farmyards beside the line
 over(300,340,i=>{const s=i*457+31,x=i*300+70+rand(s)*60;if(x<START+1040||x>START+2580)return;for(const o of furniture('mf'+i,a=>{const d=148+rand(s+1)*36;a.push([0,x,d,height(x,d)-.2,.92+rand(s+2)*.12]);const bx=x+(rand(s+3)<.5?-34:36),bd=d+14;a.push([1,bx,bd,height(bx,bd)-.2,1]);a.push([2,bx+(bx<x?-11:11),bd+4,height(bx,bd)-.2,1]);for(let j=0;j<18;j++){const ox=x-(bx<x?-28:28)+(j%6-2.5)*(bx<x?8:-8),od=d+22+F(j/6)*10;a.push([3,ox,od,height(ox,od)-.1,.30+.06*rand(s+j)])}for(let j=0;j<9;j++){const ox=x-80+j*17+rand(s+j*7)*9,od=124+rand(s+j*5)*12;a.push([4,ox,od,height(ox,od)-.1,1.25])}}))
   {const [k,ox,d,e,q]=o;if(!swSee(ox,d,26))continue;
    if(k===0)swPush(ox,d,e,18,c=>farmhouse(c,ox,d,e,q,vis));
    else if(k===1)swPush(ox,d,e,11,c=>{c.globalAlpha=vis;const T_=v=>tone(v,d);B3.box({x:ox,d,w:17,l:11,h:5.4,e,front:T_('#7a5236'),side:T_('#5a3a28'),top:T_('#5a3329')});if(f/d>1.5)for(let j=-3;j<=3;j++)B3.face(T_(j?'#5f3f2a':'#3f281d'),[ox+j*2.4-(j?.15:2),d-.05,e,ox+j*2.4+(j?.15:2),d-.05,e,ox+j*2.4+(j?.15:2),d-.05,e+(j?5.3:4),ox+j*2.4-(j?.15:2),d-.05,e+(j?5.3:4)]);B3.gable({x:ox,d,w:17,l:11,h:5.4,e:e+5.4,roof:T_('#8a5340'),back:T_('#6f4234'),wall:T_('#5a3a28'),eave:1.2,ridge:T_('#a3705a')})});
    else if(k===2)swPush(ox,d,e,15,c=>{c.globalAlpha=vis;B3.lathe({x:ox,d,r0:2.4,e,color:tone('#9aa4a2',d),profile:[2.4,0,2.4,13,1.6,14.4,.1,15]})});
    else if(k===3)put('maple',mod(F(ox*3.7),5)+pitch(d),ox,d,q,{lift:e,alpha:vis,seat:true});
    else put('bale',0,ox,d,q,{lift:e,alpha:vis,seat:true})}});
 // villages with a church
 for(const [vx,vd] of VILL){if(!swSee(vx,vd+80,110))continue;for(const o of furniture('mv'+vx,a=>{a.push({ch:1,x:vx,d:vd,e:height(vx,vd)-.3});for(let j=0;j<26;j++){const s=vx+j*23,u=j*2.39996,q=sqrt((j+2.2)/26)*92,x=vx+6+cos(u)*q*1.2,d=vd+8+sin(u)*q*.62;if(abs(x-vx-8)<18&&abs(d-vd-5)<15)continue;a.push(mSpec(x,d,s,F(rand(s+5)*3.99),1.0+rand(s+2)*.3))}for(let j=0;j<16;j++){const s=vx+j*7+900,x=vx+(rand(s)-.5)*230,d=vd+(rand(s+1)-.4)*110;a.push({x,d,e:height(x,d)-.2,tree:rand(s+2)<.85?'maple':'spruce',v:F(rand(s+3)*5),size:.55+rand(s+4)*.3})}})){
   if(!swSee(o.x,o.d,16))continue;if(o.ch)church(o.x,o.d,o.e,1.05,vis,true);else if(o.tree)put(o.tree,o.v+pitch(o.d),o.x,o.d,o.size,{lift:o.e,alpha:vis,seat:true});else swPush(o.x,o.d,o.e,o.hr,c=>mHouse(c,o,vis,N))}}
 // tractor and hay wagon on the lane, going our way for a while
 if(z<420)over(380,80,i=>{const x=i*380+mod(t*7.5,380),d=64;if(x<START+1030||x>START+2590)return;put('tractor',N+(F(t*12)&3),x,d,1.05,{lift:height(x,d),alpha:vis,shade:7})});
 if(low)over(31,64,i=>{const x=i*31+9;if(x<START+1030||x>START+2580)return;const s=i*83;if(rand(s)<.4)put('bale',0,x,56+rand(s+1)*5,1.15,{alpha:vis,lift:.1});else if(rand(s)<.62)put('maple',F(rand(s+2)*5),x,70+rand(s+3)*8,.5+rand(s+4)*.2,{alpha:vis,lift:.3})})
}
const LAKE_E=.5;
function lakeside(vis){
 const N=swN(),mirror_=(c,name,fr,x,d,size)=>{ // broken reflection, fading downwards
  const px=HEIGHT[name]*f/d*size/10,s=S.get(name,fr,max(2,px),false,mist(d)),x0=R(B3.px(x,d)-s.ax),y0=R(B3.py(d,LAKE_E)),n_=min(s.height,R(s.ay)),shore=R(B3.py(182,LAKE_E));for(let j=1;j<n_*.7&&y0+j<shore;j++){c.globalAlpha=vis*.34*(1-j/(n_*.7));c.drawImage(s,0,max(0,R(s.ay)-j),s.width,1,x0+R(1.2*sin(j*1.7+t*2.2)),y0+j,s.width,1)}c.globalAlpha=vis};
 const boat=(name,fr,x,d,size,hh,fn)=>{if(swSee(x,d,40*size))swPush(x,d,LAKE_E,1e3,c=>{mirror_(c,name,fr,x,d,size);if(fn)fn(c);swFront(c,name,fr,x,d,LAKE_E,size)})};
 // paddle steamer, a little slower than the glider
 const sx=START+2960+mod(t*5.4,420),D=292,T_=v=>tone(v,D);
 boat('steamer',N+(F(t*6)&3),sx,D,1.12,20,c=>{
  B3.tops(sx,D,[0,60,LAKE_E+4.2,10,T_('#b98f62'),-1,47,LAKE_E+8.3,9,T_('#c9a272'),-2,44,LAKE_E+13.8,8.4,T_('#e4dfd0')]);
  c.fillStyle=B3.shade('#dfeeee');for(let j=0;j<46;j++){const u=(t*.35+j/46)%1,k=f/D,px=B3.px(sx-6-u*66,D),py=B3.py(D-1.5+(j%5)*.8*(1+u*2),LAKE_E);c.globalAlpha=vis*(1-u)*.85;c.fillRect(R(px),R(py),max(1,R(k*(1.2+2*u))),1)}
  // smoke
  for(let j=0;j<16;j++){const u=(t*.12+j/16)%1,k=f/D;c.globalAlpha=vis*.38*(1-u);c.fillStyle=lamp.night>.4?'#56607c':'#dfe2e2';const r=max(1,R(k*(1+4*u)));c.fillRect(R(B3.px(sx+5.6-u*46,D+2)),R(B3.py(D+2,LAKE_E+23+u*13+sin(u*11+j)*1.5)),r,max(1,R(r*.6)))}c.globalAlpha=vis});
 over(150,760,i=>{if(i*150<START+2700||i*150>START+4050)return;const s=i*211+3;for(let j=0;j<2;j++){const d=210+rand(s+j*5)*430,x=i*150+rand(s+j)*150+6*sin(t*.05+i)+t*.5;boat('sail',F(rand(s+j*3)*1.99),x,d,1.1,13)}});
 // hotel at the pier, chapel on the point
 for(const [hx,hd,q] of [[START+2715,150,.82]])if(swSee(hx,hd,24)){const e=height(hx,hd)-.2;swPush(hx,hd,e,24,c=>{c.globalAlpha=vis;const T=v=>tone(v,hd);B3.box({x:hx,d:hd+.1,w:36*q,l:15*q,h:17.8*q,e,front:null,side:T('#c9c0b0'),top:T('#6d6f79')});swFront(c,'hotel',N,hx,hd,e,q);B3.hip({x:hx,d:hd-.4,w:37*q,l:15.6*q,h:4.6*q,r:.82,e:e+17.8*q,roof:T('#6d7078'),top:T('#8a8d92')});for(const p of [-15,0,15]){B3.hip({x:hx+p*q,d:hd-.8,w:(p?7.4:10)*q,l:8*q,h:(p?6:7.6)*q,r:.24,e:e+18.8*q,roof:T('#5d6068'),top:T('#a4a7ac')})}const s=S.get('flag',F(t*7)%6,HEIGHT.flag*f/hd*1.1/18,false,0);c.drawImage(s,R(B3.px(hx,hd)-s.ax),R(B3.py(hd,e+26.2*q)-s.ay))});for(let j=0;j<8;j++)put('maple',j%5+pitch(150),hx-30+j*8.6,hd-9+(j&1)*3,.30+.05*(j%3),{lift:height(hx-30+j*8.6,hd-9)-.1,alpha:vis,seat:true})}
 {const x=START+3890;if(swSee(x,152,20))church(x,152,height(x,152)-.3,.52,vis,true)}
 if(z<700)over(46,170,i=>{const x=i*46+rand(i*7)*30;if(x<START+2600||x>START+4190||abs(x-START-2715)<44||abs(x-START-3890)<16)return;const s=i*97,d=138+rand(s)*18,sp=rand(s+1)<.4+.4*sm(START+3000,START+4100,x);if(rand(s+4)>.72)return;put(sp?'spruce':'maple',F(rand(s+2)*5)+pitch(d),x,d,sp?.5+rand(s+3)*.3:.42+rand(s+3)*.2,{lift:height(x,d)-.2,alpha:vis,seat:true})})
}
const WASSEN=[START+4980,230];
function reuss(vis){
 const N=swN(),[wx,wd]=WASSEN;
 if(swSee(wx,wd+40,90)){
  const e=height(wx,wd)-.3;
  // white baroque church, onion dome
  swPush(wx,wd,e,40,c=>{c.globalAlpha=vis;const T_=v=>tone(v,wd),z1=1.12,nx=wx+9*z1;
   B3.box({x:nx,d:wd+.4,w:12.2*z1,l:11*z1,h:9*z1,e,front:null,side:T_('#d8d0c0'),top:T_('#5d5e68')});swFront(c,'nave',N,nx,wd,e,z1);B3.gable({x:nx,d:wd+.4,w:12.2*z1,l:11*z1,h:6.4*z1,e:e+9*z1,roof:T_('#6d6f79'),back:T_('#565862'),wall:T_('#e4ddcf'),eave:.7*z1,ridge:T_('#8a8d94')});
   B3.box({x:wx,d:wd,w:5.8*z1,l:5.8*z1,h:19.8*z1,e,front:null,side:T_('#d8d0c0'),top:T_('#565862')});swFront(c,'tower',N,wx,wd,e,z1);
   B3.lathe({x:wx,d:wd-.2,r0:3*z1,e:e+19.8*z1,color:T_('#76807f'),profile:[3.4,0,2.4,1.2,3.1,2.2,3.8,3.6,3.4,5,1.7,6.7,1,7.7,1.5,8.8,1.3,10,.5,11.3,.06,14.4].map(v=>v*z1)});const kx=R(B3.px(wx,wd+2.6)),ky=R(B3.py(wd+2.6,e+36.6*z1));c.fillStyle=B3.shade('#d8a84a');c.fillRect(kx,ky,1,max(2,R(f/wd*2.6)));if(f/wd>1.4)c.fillRect(kx-1,ky+1,3,1)});
  for(const o of furniture('ws',a=>{for(let j=0;j<17;j++){const s=j*31+400,x=wx-74+j*9.6+rand(s)*6,d=wd+26*(rand(s+1)-.62)+(abs(x-wx-8)<18?26:0),st=rand(s+3);a.push(mSpec(x,d,s,st<.42?4:st<.75?5:0,.84+rand(s+2)*.28))}}))if(swSee(o.x,o.d,12))swPush(o.x,o.d,o.e,o.hr,c=>mHouse(c,o,vis,N))
 }
 // power line up the valley, with sagging wires
 const PY=165,pd=i=>206+34*sin(i*1.3),r=w*.5*250/f+PY;
 for(let i=max(-10,F((X-r)/PY));i<=min(-3,C((X+r)/PY));i++){const x=i*PY,d=pd(i),e=height(x,d);put('pylon',0,x,d,1.25,{lift:e,alpha:vis,seat:true});if(i<-3){const x1=x+PY,d1=pd(i+1),e1=height(x1,d1);list.push({d:max(d,d1)+.3,fn(c){c.fillStyle=lamp.night>.5?'#1a2236':'#59626b';c.globalAlpha=vis*.6;for(const v of [-3,3]){let ox=null,oy;for(let j=0;j<=26;j++){const q=j/26,dd=mix(d,d1,q),k=f/dd,qx=w*.5+(mix(x,x1,q)+v-X)*k,qy=mid+(eye-mix(e,e1,q)-27.4+9*sin(PI*q))*k;if(ox!==null&&qx>-30&&ox<w+30){const m=max(1,abs(R(qx)-R(ox)));for(let a=0;a<m;a++)c.fillRect(R(ox+(qx-ox)*a/m),R(oy+(qy-oy)*a/m),1,1)}ox=qx;oy=qy}}}})}}
 // chalets and barns up the slopes
 over(120,330,i=>{const x0=i*120;if(x0<START+4260||x0>START+5600)return;for(const o of furniture('rs'+i,a=>{for(let j=0;j<5;j++){const s=i*389+j*53,x=x0+rand(s)*118,d=138+rand(s+1)*180;if(abs(x-wx)<95&&abs(d-wd)<50)continue;if(rand(s+2)<.42)settle(a,[rand(s+3)<.5?'chalet':'stadel',F(rand(s+4)*4),x,d,.78]);else for(let m=0;m<4;m++)settle(a,['spruce',F(rand(s+m)*5),x+m*5+rand(s+m*3)*6,d+rand(s+m*5)*14,.6+rand(s+m*7)*.45])}}))if(swSee(o[2],o[3],14))stand(o,vis,N)})
}
// Granite portals of 1882: the face looks along the line, the wing wall looks at the river.
const PORT_IN=START+5670,PORT_OUT=START+5870;
function portal(px_,dir,vis){
 if(!swSee(px_,112,30)||eye>560)return;
 const D=railD(px_)+2.2,E=railE(px_),d0=D-7.4,d1=D+7.4,H=10.8,L=8.5,xm=px_+dir*L/2,T_=v=>tone(v,D),G=['#8d8c86','#9d9b92','#7e7e7b','#aeaba0'];
 // back part: the portal face with its dark mouth, seen at an angle
 swPush(px_,d1,E,1e3,c=>{c.globalAlpha=vis;const face_=dir>0?X<px_:X>px_;if(!face_)return;const x=px_;
  B3.face(T_('#8f8e87'),[x,d0,E-3,x,d1,E-3,x,d1,E+H,x,d0,E+H],dir>0?1.06:.86);
  for(let j=0;j<11;j++)for(let i=0;i<8;i++){const q=rand(j*17+i*5+dir);if(q<.45)continue;const a=d0+(i+(j&1)*.5)*1.85;B3.face(T_(G[F(q*3.99)]),[x,a,E+j*1.14,x,min(d1,a+1.7),E+j*1.14,x,min(d1,a+1.7),E+j*1.14+.95,x,a,E+j*1.14+.95],dir>0?1.04:.84)}
  const arc_=(r,h_,q)=>{const p=[x,D-r,E-.4,x,D-r,E+h_];for(let i=1;i<10;i++){const a=PI*(1-i/10);p.push(x,D+cos(a)*r,E+h_+sin(a)*r*.92)}p.push(x,D+r,E+h_,x,D+r,E-.4);return p};
  B3.face(T_('#b9b8ae'),arc_(5.3,4.1));for(let i=0;i<13;i+=2){const a=PI*i/13,b=PI*(i+1)/13;B3.face(T_('#8f918f'),[x,D+cos(a)*5.3,E+4.1+sin(a)*4.9,x,D+cos(b)*5.3,E+4.1+sin(b)*4.9,x,D+cos(b)*4.3,E+4.1+sin(b)*4,x,D+cos(a)*4.3,E+4.1+sin(a)*4])}
  B3.face('#14161b',arc_(4.25,4));B3.face(T_('#c6c4b8'),[x,d0-.3,E+H-1.1,x,d1+.3,E+H-1.1,x,d1+.3,E+H,x,d0-.3,E+H],1.05);B3.face(T_('#d8d3c2'),[x,D-2.2,E+9.9,x,D+2.2,E+9.9,x,D+2.2,E+11.2,x,D-2.2,E+11.2])});
 // front part: masonry that hides the train once it is inside
 swPush(xm,d0,E,1e3,c=>{c.globalAlpha=vis;const a0=xm-L/2,a1=xm+L/2;if(eye>E+H)B3.face(T_('#a3a298'),[a0,d0,E+H,a1,d0,E+H,a1,d1,E+H,a0,d1,E+H]);B3.face(T_('#8f8e87'),[a0,d0,E-3,a1,d0,E-3,a1,d0,E+H,a0,d0,E+H]);const k=f/d0;
  for(let j=0;j<13;j++)for(let i=0;i<8;i++){const q=rand(j*31+i*7+dir*3);if(q<.42)continue;const a=xm-L/2+(i+(j&1)*.5)*1.9,y=E-2.6+j*1.15;if(a>xm+L/2-.5||y>E+H-1.2)continue;B3.face(T_(G[F(q*3.99)]),[a,d0-.02,y,min(xm+L/2,a+1.7),d0-.02,y,min(xm+L/2,a+1.7),d0-.02,y+.95,a,d0-.02,y+.95])}
  B3.face(T_('#c6c4b8'),[xm-L/2-.3,d0-.1,E+H-1.1,xm+L/2+.3,d0-.1,E+H-1.1,xm+L/2+.3,d0-.1,E+H,xm-L/2-.3,d0-.1,E+H],1.05);const b=px_+dir*1.1;B3.face(T_('#b9b8ae'),[b-1.1,d0-.12,E-3,b+1.1,d0-.12,E-3,b+1.1,d0-.12,E+H-1,b-1.1,d0-.12,E+H-1]);
  swFront(c,'swplate',0,xm+dir*.6,d0-.1,E+4.6,.62)})
}
const mHouse=(c,o,vis,N)=>{c.globalAlpha=vis;saddle(c,o);swFront(c,'mhouse',o.v+N,o.x,o.d,o.e,o.big)};
const mSpec=(x,d,seed,v,big)=>({x,d,e:height(x,d)-.3,half:6.7*big,wall:5.2*big,he:5*big,hr:10.7*big,l:(11+rand(seed+4)*5)*big,seed,chim:1,v,big,roof:v===4?0:2,base:['#d8d0be','#d8d0be','#dcc995','#6b4a34','#979284','#6b4a34'][v],timber:['#d8d0be','#cbbfa8','#dcc995','#6b4a34','#979284','#6b4a34'][v]});
// ---------------------------------------------------------------- everything along the way
function settlements(vis){
 const q=X-START;if(vis<=.02||q>6500)return;
 if(q<1700){oldTown(vis);bundeshaus(vis);clockTower(vis);minster(vis);if(z<46)promenade(1)}
 if(q>500&&q<3200)midland(vis);
 if(q>2000&&q<4900)lakeside(vis);
 if(q>3700&&q<6100)reuss(vis);
 if(q>5300&&q<6300){portal(PORT_IN,1,vis);portal(PORT_OUT,-1,vis)}
}

// ================================================================ scene
function reflections(out,W,H){
 // The finished far bank, turned over at the shoreline, rippled, kept where the river runs.
 const c=turn.getContext('2d'),m=mirror.getContext('2d'),y0=R(ground(50)),cw=out.canvas.width,sy=out.canvas.height/h,S0=y0*1.5;
 c.globalAlpha=1;c.clearRect(0,0,w,h);
 for(let y=y0;y<h;y++){const v=y-y0,q=S0*(1-Math.exp(-v/S0));c.drawImage(out.canvas,0,max(0,(y0-q-1)*sy),cw,sy,0,y,w,1)}
 m.globalCompositeOperation='copy';m.globalAlpha=1;m.drawImage(turn,0,0);m.globalCompositeOperation='source-over';
 const chop=.5+sat(((we.wind||0)-4)/50)+(we.rain||0)*.6;
 for(let y=y0+1;y<h;y++){const u=(y-y0)/(h-y0),dx=R((sin(y*1.7-t*2.6)+.7*sin(y*.61+t*3.7))*(.45+2.6*u)*chop);if(dx)m.drawImage(turn,0,y,w,1,dx,y,w,1)}
 m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0);m.globalCompositeOperation='source-over';
 out.save();out.imageSmoothingEnabled=false;out.drawImage(mirror,0,0,W,H);out.restore()
}
function foam(c,o,vis){
 const r=o.k*.62*(o.px*o.k?1:1),y=R(o.sy+.2*o.k*0-0);c.fillStyle=lamp.night>.5?'#5f7ba0':'#f4fcf8';
 for(let j=0;j<9;j++){const u=(t*.9+j/9)%1;c.globalAlpha=vis*(1-u)*.9;c.fillRect(R(o.sx+(j&1?1:-1)*r*(.7+u*.8)-u*o.k*.8),y-1+(j%3),max(1,R(o.k*.10)),1)}
}
function scene(out,W,H,alt,time,s,weather={}){
 z=alt;t=time+LEAD;sky=s;const way=time===clock?trip:time*cr;we=weather;resize(W,H);
 eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=START+LEAD*cr+way;paint(s);night=lamp.night>.35;list=[];queue=[];
 const vis=1-sm(1050,1400,z),low=1-sm(18,48,z),air_=1-sm(700,1500,z);
 B3.begin(layer.getContext('2d'),{w,h,mid,f,eye,X},lamp);
 if(vis>0){hills(1);towns(vis);settlements(vis);railway(vis);coaches(vis);if(z<80)farBankScenes(1)}
 queue.sort((a,b)=>a.d-b.d);raster(s,queue);const water=flat();
 g.putImageData(img,0,0);
 if(s.kind==='snow'){g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.15*(1-sm(4000,9000,z));g.fillStyle=lamp.night>.5?'#4a5a7c':'#e2eaf2';g.fillRect(0,0,w,h);g.restore()}
 out.save();out.imageSmoothingEnabled=false;
 const glow=(1-lamp.night)*(1-lamp.cover)*(1-sm(1500,9000,z));
 if(glow>.01){const y=(mid+2*f*sqrt(eye/diam))*H/h+1,v=out.createLinearGradient(0,0,0,y);v.addColorStop(0,'rgba(214,236,250,0)');v.addColorStop(1,lamp.dusk>.2?'rgba(255,190,160,.55)':'rgba(236,246,250,.58)');out.globalAlpha=glow;out.fillStyle=v;out.fillRect(0,0,W,C(y));out.globalAlpha=1}
 out.drawImage(buf,0,0,W,H);out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 if(air_>0)gliders(air_);
 const c=layer.getContext('2d'),flush=()=>{c.globalAlpha=1;out.save();out.imageSmoothingEnabled=false;out.drawImage(layer,0,0,W,H);out.restore()};
 for(const o of queue)if(o.base)o.cut=max(o.cut,o.base);
 const back=queue.filter(o=>o.cut<GONE).concat(list).sort((a,b)=>b.d-a.d);list=[];
 if(back.length){c.clearRect(0,0,w,h);for(const o of back)render(c,o);flush()}
 if(water)reflections(out,W,H);
 if(low>0){
  nearMeadow(low);flyers(low);sward(low);list.sort((a,b)=>b.d-a.d);
  c.clearRect(0,0,w,h);for(const o of list)o.front=o.front&&o.sy-(HEIGHT[o.name]*o.px||0)*.8>h*.50;
  c.globalAlpha=1;for(const o of list)if(!o.front){render(c,o);if(o.foam)foam(c,o,low)}flush();
  list=list.filter(o=>o.front);
  // Without an aircraft on screen the nearest flowers still belong to the picture.
  if(!live||!wasPlaying){c.clearRect(0,0,w,h);for(const o of list)render(c,o);flush()}
 }
}

let craft,echo;
function plane(c,x,y,time,near,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>160||!w){Kilimanjaro.plane(c,x,y,time,near,...args);return}
 if(!craft){craft=canvas(W,H);echo=canvas(1,1)}
 if(craft.width!==W||craft.height!==H){craft.width=W;craft.height=H}
 if(echo.width!==w){echo.width=w;echo.height=h}
 const a=craft.getContext('2d');a.clearRect(0,0,W,H);Kilimanjaro.plane(a,x,y,time,near,...args);
 const depth=18+z*2.1,line_=mid+f*eye/depth,zoom=args[6]??1,k=min(w*.0032,h*.0057)*zoom*.8,env={night:lamp.night,cover:lamp.cover,dusk:lamp.dusk,wind:we.wind||0,rain:we.rain||0};
 // How much of the ground below the wings is river?
 let wet=0;for(let i=-3;i<=3;i++){const p=X+i*1.6;wet+=depth>nearBank(p)&&depth<farBank(p)?1/7:0}
 const [pitch,roll,yaw,force,profile,pulse]=args;
 c.save();c.scale(W/w,H/h);
 WindWorld.surface.shadow(c,{material:wet>.5?'water':'grass',x:x*w/W,surfaceY:line_,aircraftY:y*h/H,alt:z,scale:k,focal:f,horizon:mid,clipTop:C(mid)+1,width:w,height:h,time,f:near,pitch,roll,yaw,force,profile,pulse,env});
 c.restore();
 if(wet>0&&z<22){
  const e=echo.getContext('2d'),py=y*h/H,vis=1-sm(8,22,z);e.globalCompositeOperation='source-over';e.clearRect(0,0,w,h);e.imageSmoothingEnabled=false;
  const chop=.5+sat(((we.wind||0)-4)/50)+(we.rain||0)*.6,hit=line_-py;
  for(let v=max(0,F(py-46));v<min(h,C(py+40));v++){const row=R(line_+hit*.62+(py-v)*.8);if(row<mid+2||row>=h)continue;const dx=R((sin(row*1.7-t*2.6)+.7*sin(row*.61+t*3.7))*1.5*chop);e.drawImage(craft,0,v*H/h,W,max(1,H/h),dx,row,w,1)}
  e.globalCompositeOperation='destination-in';e.drawImage(solid,0,0);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.44*vis*(1-.4*lamp.night);c.drawImage(echo,0,0,W,H);c.restore();
  if(wet>.85&&z<=WindWorld.surface.CURVES.wakeMaxAlt){c.save();c.scale(W/w,H/h);WindWorld.surface.waterWake(c,{x:w*x/W,surfaceY:line_,alt:z,scale:k,time:t,palette:'lagoon',width:w,height:h,clipTop:C(mid)+1,horizon:mid,focal:f,env});c.restore()}
 }
 c.save();c.imageSmoothingEnabled=false;c.drawImage(craft,0,0);
 if(list.length&&z<48){const q=frontLayer.getContext('2d');q.globalAlpha=1;q.clearRect(0,0,w,h);for(const o of list)render(q,o);q.globalAlpha=1;c.drawImage(frontLayer,0,0,W,H)}
 c.restore()
}
// Players spend only the first question near the ground. Higher up the ground covers more distance,
// so that the journey into the Alps goes on while they climb; on screen it still drifts calmly.
let trip=0;
const pace=a=>1+14*sm(90,3500,a);
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=trip=0;else if(on&&!paused){clock+=dt;trip+=dt*cr*pace(z)}
 live=on;wasPlaying=on&&playing
}
function waterSurface(W,H){
 return {mid:H*midAt(z),eye:cameraEye(z),f:WindWorld.lens(W,H),X:START+LEAD*cr+trip,speedMps:cr,dMin:8.6,dMax:48,yMin:H*midAt(z)+4,fade:1-sm(0,24,z),isWater:(x,d)=>d>nearBank(x)&&d<farBank(x),
  palette:{trough:'#1f7f8c',foam:'#f4fcf8',ring:'#a6dfd2',drop:'#e2f8f2'}}
}
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,waterSurface,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
