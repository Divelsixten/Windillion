/* Windillion · Swiss Alps. A flower meadow beside a turquoise mountain river.
   Real layout, shortened distances: river meadow, narrow-gauge line on stone arches, villages and
   pass roads, reservoir, S-shaped glacier, the horn, long lakes, midland, Jura, and at the top
   the whole Alpine arc with the Po plain and the Mediterranean behind it. */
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
const def=(name,spec)=>{HEIGHT[name]=spec.h;S.define(name,spec)};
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

// ---------------------------------------------------------------- railway, tenths of a metre
const RAIL='17161c 2c2b34 4a4a54 747680 a4a8ae d8d6cf f7f2e6 fffaf0 6f1218 9c1a20 c8262a e64a40 f58a70 24435e 3f7196 86b6d2 d2ecf4 ffd98a ffb347 fff1c0';
const GLYPH=['1110010000 1110','1001010000 1001','1001011100 1001','1110010010 1110','1010010010 1001','1001010010 1001','1001010010 1110'].map(r=>r.replace(' ',''));
function lettering(g,xc,top,u,ox,oy,ink){
 // xc and top in artwork units; one letter pixel is a whole number of screen pixels
 const q=max(1,R(1.75/u))*u;if(q>3)return;const x0=(R((xc+ox)/u)*u)-ox-7*q,y0=(R((top+oy)/u)*u)-oy;
 GLYPH.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='1')box(g,ink,x0+i*q,y0+j*q,q,q)})
}
const CAR=172,LOCO=164,TRAIN=LOCO+CAR*5;
def('train',{w:TRAIN+16,h:62,ox:TRAIN/2+8,oy:59,pal:RAIL,glow:[17,18,19],solid:.42,draw(g,f,u){
 const N=f>=NIGHT,back=(f&8)>0,ph=(f&3)/4*PI/2,ox=TRAIN/2+8,marks=[];g.save();if(back)g.scale(-1,1);g.translate(-TRAIN/2,0);
 const bogie=x=>{box(g,'#17161c',x-13,-9,26,6);for(const q of [-8,8]){oval(g,'#17161c',x+q,-5,5,5);oval(g,'#747680',x+q,-5,3.2,3.2);line(g,'#17161c',1.4,[x+q-cos(ph)*3,-5-sin(ph)*3,x+q+cos(ph)*3,-5+sin(ph)*3])}};
 const glass=N?'#ffd98a':'#24435e',sheen=N?'#fff1c0':'#86b6d2',mids=N?'#ffb347':'#3f7196';
 for(let i=0;i<5;i++){
  const x=i*CAR,pan=i!==0&&i!==4;
  box(g,'#2c2b34',x+8,-13,CAR-12,5);bogie(x+28);bogie(x+CAR-28);box(g,'#17161c',x-3,-34,8,24);
  poly(g,'#6f1218',[x+3,-11,x+3,-38,x+8,-45,x+CAR-8,-45,x+CAR-3,-38,x+CAR-3,-11]);poly(g,'#c8262a',[x+4,-15,x+4,-38,x+9,-44,x+CAR-9,-44,x+CAR-4,-38,x+CAR-4,-15]);box(g,'#9c1a20',x+4,-16,CAR-8,3.4);
  if(pan){
   // glazing that climbs into the roof
   poly(g,'#2c2b34',[x+9,-24,x+9,-39,x+15,-46,x+CAR-15,-46,x+CAR-9,-39,x+CAR-9,-24]);for(let j=0;j<8;j++){if(j>2&&j<6)continue;const a=x+12+j*18.7;poly(g,glass,[a,-25,a,-39,a+16,-39,a+16,-25]);poly(g,sheen,[a+1,-40.4,a+3,-45,a+15,-45,a+16,-40.4]);poly(g,mids,[a,-31,a,-39,a+9,-39,a+4,-31]);if(!N&&j%3!==1)oval(g,'#17161c',a+10,-27,2.4,3)}
   box(g,'#c8262a',x+66,-46,59,23);box(g,'#e64a40',x+66,-46,59,1.8);box(g,'#e64a40',x+5,-22.6,CAR-10,2);marks.push(x+95)
  }else{
   for(let j=0;j<7;j++){if(j>2&&j<5)continue;const a=x+24+j*18.2;box(g,'#2c2b34',a-1,-39,14,14);box(g,glass,a,-38,12,12);poly(g,sheen,[a,-38,a+8,-38,a,-31])}marks.push(x+94);box(g,'#6f1218',x+9,-40,10,27);box(g,'#e64a40',x+10,-39,8,25);box(g,glass,x+11.4,-37,5,9);box(g,'#6f1218',x+CAR-18,-40,10,27);box(g,'#e64a40',x+CAR-17,-39,8,25);box(g,glass,x+CAR-15.6,-37,5,9);poly(g,'#a4a8ae',[x+8,-44,x+14,-48,x+CAR-14,-48,x+CAR-8,-44]);box(g,'#d8d6cf',x+15,-48,CAR-32,1.6);box(g,'#f58a70',x+9,-43,CAR-18,1.8)
  }
  box(g,'#f7f2e6',x+4,-20,CAR-8,2.2)
 }
 const x=CAR*5;
 box(g,'#2c2b34',x+6,-14,LOCO-10,6);for(const q of [30,80,130])bogie(x+q);box(g,'#17161c',x-3,-32,8,22);
 poly(g,'#6f1218',[x+4,-12,x+4,-42,x+9,-47,x+142,-47,x+152,-41,x+160,-27,x+161,-12]);poly(g,'#c8262a',[x+5,-17,x+5,-42,x+10,-46,x+142,-46,x+151,-41,x+159,-27,x+160,-17]);poly(g,'#e64a40',[x+6,-38,x+10,-45,x+141,-45,x+150,-41,x+152,-38]);line(g,'#f58a70',1.8,[x+11,-45,x+141,-45]);
 poly(g,'#17161c',[x+136,-28,x+138,-41,x+149,-40,x+157,-28]);poly(g,glass,[x+139,-29,x+140,-39,x+148,-38,x+154,-29]);poly(g,sheen,[x+144,-39,x+148,-38,x+152,-32]);box(g,'#17161c',x+118,-40,12,13);box(g,glass,x+119.4,-39,9,11);box(g,'#17161c',x+14,-40,12,13);box(g,glass,x+15.4,-39,9,11);
 for(const j of [0]){box(g,'#747680',x+31+j*22,-39,15,11);for(let i=0;i<4;i++)line(g,'#2c2b34',1.2,[x+32+j*22,-37+i*2.8,x+45+j*22,-37+i*2.8])}marks.push(x+82);
 box(g,'#f7f2e6',x+5,-23,154,3);poly(g,'#f7f2e6',[x+100,-17,x+112,-23,x+124,-23,x+112,-17]);box(g,'#9c1a20',x+5,-17,155,2.6);box(g,'#a4a8ae',x+4,-13,158,2.4);oval(g,N?'#fff1c0':'#f7f2e6',x+157,-20,2.8,2.8);
 box(g,'#4a4a54',x+22,-51,34,5);box(g,'#747680',x+70,-50,46,4);line(g,'#17161c',1.8,[x+84,-50,x+98,-56,x+88,-61]);line(g,'#17161c',2,[x+80,-61,x+98,-61])

 g.restore();for(const m of marks)lettering(g,back?TRAIN/2-m:m-TRAIN/2,-43,u,ox,59,'#fffaf0')
}});
// Eighteen masonry arches, every block drawn. 13 m per bay, rail level 12 m.
const BAY=130,BAYS=18,DECK=120;
def('viaduct',{w:BAY*BAYS+20,h:166,ox:BAY*BAYS/2+10,oy:140,pal:'4c4744 655e59 746c64 777066 918878 aba08c c3b9a2 d9d0b8 ece5d0 6f7a4a 8b9558',solid:.5,draw(g,f,u){
 const W=BAY*BAYS,tone=['#777066','#918878','#918878','#aba08c','#aba08c','#c3b9a2','#c3b9a2'];g.translate(-W/2,0);
 const R0=52,spring=-DECK+66;
 // wall face with arches cut out
 g.save();g.beginPath();g.rect(0,-DECK,W,DECK+26);for(let b=0;b<BAYS;b++){const c=b*BAY+65;g.moveTo(c-R0,30);g.lineTo(c-R0,spring);g.arc(c,spring,R0,PI,0);g.lineTo(c+R0,30);g.closePath()}g.clip('evenodd');
 box(g,'#746c64',0,-DECK,W,DECK+26);
 for(let j=0,y=-DECK;y<26;j++,y+=6.4){let x=-(j&1)*7-rand(j)*5;while(x<W){const l=9+rand(j*311+F(x))*9,q=rand(j*97+F(x)*3),pier=mod(x+13,BAY),sh=y>spring&&pier>17?1:0,m=max(0,min(6,F(q*6.99)-sh*2));box(g,tone[m],x+.8,y+.7,l-1.4,5.2);if(q>.55&&!sh)line(g,'#d9d0b8',1.1,[x+1.4,y+1.4,x+l-1.6,y+1.4]);x+=l}}
 for(let i=0;i<60;i++)oval(g,i&1?'#6f7a4a':'#746c64',rand(i*5)*W,-DECK+10+rand(i*3)*130,4+rand(i)*7,2);
 for(let b=0;b<BAYS;b++){poly(g,'#746c64',[b*BAY+7,spring+12,b*BAY+14,spring+8,b*BAY+14,30,b*BAY+9,30])}
 g.restore();
 // voussoirs, pier caps, cornice, parapet
 for(let b=0;b<BAYS;b++){const c=b*BAY+65;for(let i=0;i<19;i++){const a=PI+PI*(i+.5)/19,p=PI/19*.42,q=rand(b*31+i);const A=R0+.5,B=R0+11;poly(g,'#655e59',[c+cos(a-p*1.2)*A,spring+sin(a-p*1.2)*A,c+cos(a-p*1.2)*B,spring+sin(a-p*1.2)*B,c+cos(a+p*1.2)*B,spring+sin(a+p*1.2)*B,c+cos(a+p*1.2)*A,spring+sin(a+p*1.2)*A]);poly(g,q>.6?'#ece5d0':i>10?'#aba08c':'#d9d0b8',[c+cos(a-p)*A,spring+sin(a-p)*A,c+cos(a-p)*B,spring+sin(a-p)*B,c+cos(a+p)*B,spring+sin(a+p)*B,c+cos(a+p)*A,spring+sin(a+p)*A])}}
 for(let b=0;b<=BAYS;b++){const x=b*BAY;box(g,'#655e59',x-16,spring+5,33,3);box(g,'#d9d0b8',x-16,spring-1,33,5);box(g,'#ece5d0',x-16,spring-1,20,2);for(let y=spring+12;y<22;y+=12.8){box(g,'#d9d0b8',x-13,y,7,5.6);box(g,'#918878',x+7,y+6,6,5.6)}}
 box(g,'#655e59',0,-DECK+7,W,3);box(g,'#ece5d0',0,-DECK+1,W,4);box(g,'#c3b9a2',0,-DECK+4,W,3);for(let x=3;x<W;x+=9)box(g,'#777066',x,-DECK+9,4,3.6);
 box(g,'#918878',0,-DECK-9,W,10);for(let x=0;x<W;x+=16){box(g,'#c3b9a2',x+.8,-DECK-8,14.4,8);box(g,'#655e59',x+15.2,-DECK-8,1.4,8)}box(g,'#ece5d0',0,-DECK-10.4,W,3);
 for(let i=0;i<=BAYS;i++){oval(g,'#6f7a4a',i*BAY-7,1,12,5);oval(g,'#8b9558',i*BAY+5,3,12,5)}
}});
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
HEIGHT.grass2=104;S.define('grass2',{w:150,h:104,ox:75,oy:96,pal:'3f5630 566c34 6b813c 84964a a0a85a b7b46c c9bb7c a88f58',solid:.24,draw(g,f,u){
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
const V=560,HALF=BAY*BAYS/20,gapAt=i=>i*V+30+(i?(rand(i*7+1)-.5)*80:0),TRACK=130;
function hillside(x,d){
 const i=R((x-30)/V),u=abs(x-gapAt(i)),wide=max(0,d-134)*.10,r=5*n(x,d,11)+7*n(x,d,31);
 return sm(HALF-5+wide,HALF+20+wide*1.5,u+r*sm(70,80,abs(d-TRACK)+72))
}
const tunnel=i=>i&1?[gapAt(i)+V*.5-34,gapAt(i)+V*.5+34]:null;
// Two more stretches of the line, deeper in the valley: [depth, rail level, period, scale, offset]
const LINES=[[470,46,1250,1.45,420],[1560,112,2900,2.1,900]],arcAt=(q,i)=>i*q[2]+q[4]+(rand(i*17+q[0])-.5)*q[2]*.16;
function onLine(x,d,e){
 for(const q of LINES){const v=abs(d-q[0]),R1=q[0]<900?95:210;if(v>R1)continue;const c=arcAt(q,R((x-q[4])/q[2])),half=117*q[3],u=abs(x-c)+9*n(x,d,40),s=sm(half-6,half+34*q[3],u);e=mix(mix(q[1]-12.2*q[3]+v*.05,q[1],s),e,max(sm(5*q[3],R1,v+14*n(x,d,60)),sm(half+90,half+330,u)))}
 return e
}
const valley=x=>1070+215*sin(x/205+1.5*n(x,1,1100))+120*n(x,5,700),across=(x,d)=>{const v=valley(x),q=(valley(x+6)-v)/6;return abs(d-v)/sqrt(1+q*q)};
// Trough walls with a waterfall.
const CL=2300,cliffAt=i=>[i*CL+260+(i?(rand(i*11+3)-.5)*700:0),1850+rand(i*13+1)*350,700+rand(i*17)*260,150+rand(i*19+2)*45];
function cliff(x,d){
 if(d<1500||d>3600)return 0;let e=0;const c=R((x-260)/CL);
 for(let i=c-1;i<=c+1;i++){const q=cliffAt(i),u=abs(x-q[0]),face=q[1]+90*n(x,1,310)+34*n(x,3,74)+.00016*u*u*1.2,s=1-sm(q[2]*.62,q[2],u+110*n(x,d,240));if(s>0)e=max(e,s*q[3]*(.62*sm(face,face+26,d+13*n(x,d,34))+.38*sm(face+46,face+78,d+16*n(x+9,d,41)))*(1-sm(2500,3600,d)*.55))}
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
const iceTop=d=>330+(d-8400)*.155;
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
 if(d>5200&&d<9600){const u=abs(x-icePath(iceAt(R((x-8600)/HP)),max(d,8300)));if(u<2600)h=mix(h,h*.38+(d-5200)*.02,sm(2600,700,u)*sm(5200,6800,d))}
 const p=horn(x,d);
 if(p>0){const r=sqrt((x-hornAt(R((x-2150)/HP)))**2+((d-HD)*1.1)**2);h*=.42+.58*sm(1500,4600,r);h=max(h,p+.10*h)}
 if(d>8200&&d<18600){
  const x0=iceAt(R((x-8600)/HP)),gx=icePath(x0,d),w=iceHalf(d),t=abs(x-gx);
  if(t<w+2600){const top=iceTop(d)+26*(1-(t/w)**2)+5*n(x,d,130),wall=max(h,top+(t-w)*.42+120*n(x,d,420));h=t<w?top:mix(wall,h,sm(w+300,w+2600,t));if(d<8600)h=mix(alpine(x,d),h,sm(8200,8600,d))}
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
 const bank=11.3*sm(106,125,d+3.2*n(x,d,7)*(1-k*0))+.7*sm(126.5,128.5,d);
 const roll=.050+.032*n(x,d*.8,900)+.02*n(x+300,d,340)+.008*n(x,d,110);
 const g=(d*roll+4*n(x,d,60)*sm(160,400,d));
 const up=12+max(0,d-136)*(.070+.05*n(x,3,170)+.03*n(x,d,60))+2.2*n(x,d,21)*sm(137,155,d);
 const hill=d<136?bank:min(up,max(12,d*(.088+.022*n(x,d,190))));
 const floor_=.4*sm(60,72,d)+max(0,d-100)*.022*(1+.6*n(x,d,140))+1.4*n(x,d,30)*sm(100,150,d);
 e=d<900?mix(mix(floor_,hill,k),g,sm(300,860,d)):g;
 if(d>111&&d<192){const i=F((x-30)/V),q=tunnel(i);if(q){const u=abs(x-(q[0]+q[1])*.5)+2.4*n(x,d,9);if(u<46)e+=(9.5+3*n(x,d,13))*sm(44,33,u)*sm(114,128,d+2*n(x,d,6))*(1-sm(150,190,d))}}
 // the broad main valley with its river
 if(d>560&&d<2100){const q=across(x,d);e=mix(24+.010*q,e,sm(70,430,q))}
 e+=cliff(x,d);
 if(d>370&&d<1780)e=onLine(x,d,e);
 return max(0,e)
}
function height(x,d){
 if(d<58)return 0;
 if(d<3400)return near(x,d);
 if(d<6400){const f=sm(3400,6400,d+500*n(x,d,900)),q=damAt(R((x-5200)/HP));return f<=0?near(x,d):mix(f<1?near(x,d):0,high(x,d),d>5000&&abs(x-q[0])<2300?max(f,sm(5000,5700,d)):f)}
 if(d<18500)return high(x,d);
 if(d<33500){const l=lakeDist(x,d);let e=forealps(x,d);if(d<21500)e=max(e,high(x,d)*sm(21500,18500,d));e=max(e,rolling(x,d)*sm(27000,33000,d));return l<0?0:e*sm(-60,1500,l)+14*sm(0,60,l)}
 if(d<66000){const l=d>42000&&d<49000?jlake(x,d):9e3;return l<0?0:max(rolling(x,d),jura(x,d))*sm(-60,700,l)}
 return far(x,d)
}
// A ceiling for the ground at every distance: hidden strips are never sampled.
const ceiling=d=>d<58?2:d<1500?24+d*.16+22:d<3600?d*.13+215+24:d<18600?min(2800,d*.23+260):d<33500?1700:d<66000?1250:3900;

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
// Houses in clusters around village centres; returns 0 outside, else a house code.
function village(x,d,size,cellX,cellD,share){
 const i=F(x/size),j=F(d/size);let e=0;
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const s=a*911+b*3571+R(size);if(rand(s)>share)continue;const u=(x-(a+.2+.6*rand(s+1))*size)/size,v=(d-(b+.2+.6*rand(s+2))*size)/size*1.25;e=max(e,1-sqrt(u*u+v*v)*(4.2+2*rand(s+4)))}
 if(e<=0)return 0;
 const cj=F(d/cellD),ox=x+(cj&1)*cellX*.5+cellX*.4*rand(cj*7),ci=F(ox/cellX),s=ci*131+cj*977;if(rand(s)>.25+.95*e)return 0;
 const u=ox/cellX-ci-.16-.2*rand(s+5),v=d/cellD-cj-.14-.2*rand(s+6);if(u<0||u>.56||v<0||v>.56)return 0;
 return 1+(u>.30?1:0)+(v<.10?2:0)+4*F(rand(s+7)*3)+12*(rand(s+F(u*7)+F(v*5)*9)>.52?1:0)
}
const lineNear=d=>max(sm(26,7,abs(d-LINES[0][0])),sm(48,10,abs(d-LINES[1][0])));
function railBed(x,d){for(const q of LINES){const u=abs(x-arcAt(q,R((x-q[4])/q[2])));if(abs(d-q[0])<4*q[3]&&u>112*q[3]&&u<117*q[3]+110)return true}return false}
// Settlements on the valley floor and on the lower slopes: [x, depth, radius]
const TOWN=760,townAt=i=>{const x=i*TOWN+rand(i*23+5)*330,s=rand(i*29+1);return [x,s<.42?valley(x)-190-rand(i*3)*150:s<.8?valley(x)+190+rand(i*5)*110:1720+rand(i*7)*700,105+rand(i*11)*70]};
function town(x,d){let e=0;const c=F(x/TOWN);for(let i=c-1;i<=c+1;i++){const q=townAt(i),r=sqrt((x-q[0])**2+((d-q[1])*1.2)**2)/q[2];e=max(e,sm(1.5,.7,r))}return e}
const out3=[0,7,0];
function surface(x,d,e,gx,gd,dx){
 // material, tone and what stands on the ground (metres)
 const steep=sqrt(gx*gx+gd*gd),lit=-gx*1.45+gd*.55,sun=lit/(.42+abs(lit));let m=M_.meadow1,l=7.4+4.6*sun,up=0;
 const px=d/546;
 if(d<6400){
  const near_=d<5200;const a=n(x,d,240),b=n(x+77,d,62),c=n(x,d,17),k=d<560?hillside(x,d):0,q=d>500&&d<2200?across(x,d):9e3;
  const cellc=R((x-260)/CL),cq=d>1500&&d<3300?cliffAt(cellc):null;
  if(d>5000){const w=basinOf(x,d);const dq=damAt(R((x-5200)/HP)),u=x-dq[0],front=dq[1]+60+.0002*u*u;
   if(abs(u)<300&&d>front-70&&d<front+42){out3[0]=d<front?M_.dam0:M_.dam1;out3[1]=d<front?7+R(2*sin(u*.05))+(u<0?1:-1):10;out3[2]=0;return}
   if(w<1&&e<DAML+3&&d>front){out3[0]=w<.78?M_.lake2:M_.lake3;out3[1]=7+1.4*n(x,d,160)+n(x,d,40);out3[2]=0;return}
  }
  if(q<20+8*a&&d>600&&d<1700){out3[0]=q>16+7*a+3*c?M_.gravel:q<11+6*a?M_.stream0:M_.stream1;out3[1]=7+1.6*c;out3[2]=0;return}
  if(cq&&abs(x-cq[0]-60)<max(5,px*1.3)+6*max(0,b)&&d>valley(x)+20&&d<2350){out3[0]=d>cq[1]-40?M_.fall:M_.lake3;out3[1]=9+3*c;out3[2]=0;return}
  let wall=0,scree=0;if(cq){const u=x-cq[0],fc=cq[1]+90*n(x,1,310)+34*n(x,3,74)+.000192*u*u,s=1-sm(cq[2]*.62,cq[2],abs(u));wall=s>.12?sm(fc-70,fc-15,d)*sm(fc+150,fc+95,d):0;scree=s>.2&&d>fc-150&&d<fc+14?sm(fc-150+60*b,fc-20,d):0}
  if(d<178){
   m=k<.5?(b+.5*c>.18?M_.meadow2:b<-.45?M_.meadow0:M_.meadow1):steep>.62&&d<TRACK?(c+.4*b>-.10?M_.crag1:b>-.2?M_.meadow1:M_.crag0):a>.1?M_.meadow2:M_.meadow1;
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
    const c0=house-1,right=c0&1,front=c0&2;up=front?5:7;
    m=front?(c0>11&&(F(x/2.2)&1)?M_.win0:c0%12>7?M_.wall:M_.timber):[M_.roof0,M_.roof1,M_.roof2][F(c0%12/4)];l=right?4.5:10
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
  if(d>8300&&d<18600){
   const x0=iceAt(R((x-8600)/HP)),gx=icePath(x0,d),w=iceHalf(d),t=(x-gx)/w;
   if(abs(t)<1.03){
    const firn=sm(14600,16400,d+500*a),j=.03*c+.02*b,mo=(abs(t+.30+j)<.042+px*.9/w||abs(t-.24+j)<.052+px*.9/w)&&d<15700+500*b||abs(t)>.95&&d<15000;
    const ogive=sin(d*.026-t*t*7+3*b),crev=c+.5*n(x,d,42);
    m=mo?M_.moraine:firn>.5?(crev<-.62?M_.snow1:M_.snow2):crev+.25*ogive>.42?M_.ice2:crev+.25*ogive>-.34?M_.ice1:M_.ice0;l=(mo?7:8)+2*sun+1.3*c+(firn>.5?1:.9*ogive);out3[0]=m;out3[1]=l;out3[2]=0;return}
   if(abs(t)<1.22&&d<14500){out3[0]=c>0?M_.moraine:M_.rock2;out3[1]=7+4*sun+2*c;out3[2]=0;return}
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
  else{const w=.55*a+.6*b+.3*c+.25*steep;if(w>-.06){m=c>.25?M_.forest1:M_.forest0;l=7+4*sun+2.6*c;up=12+14*max(0,c)}else{m=b>.1?M_.meadow2:M_.meadow1;l=7+4*sun+1.6*c;const h=village(x,d,2600,58,70,.5);if(h){m=h>12?M_.win0:[M_.roof0,M_.roof1,M_.wall][h%3];l=8;up=12}}}
 }else if(d<33500){
  const l0=lakeDist(x,d),a=n(x,d,1900),b=n(x+77,d,560),c=n(x,d,190),alt=e+210*a+130*b+50*c;
  if(l0<0){m=l0>-110?M_.lake2:l0>-420-120*b?M_.lake1:M_.lake0;l=7+1.2*n(x,d,900)+.8*c;out3[0]=m;out3[1]=l;out3[2]=0;return}
  const h=e<330&&l0<2600?village(x,d,3300,150,190,.8):0;
  if(h){m=h>12?M_.win1:[M_.roof0,M_.town1,M_.roof1,M_.wall][h%4];l=8;up=14}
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
function raster(s,queue){
 if(!turf.ready)bakeTone();if(!hornReady)bakeHorn();
 pix.fill(0);edge.fill(min(h,max(0,R(mid+f*eye/58))));
 const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye)+WindWorld.horizon(3600);
 let cut=0,low=h,qi=0,count=0;
 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  const k=f/d,base=mid+eye*k+f*d/diam;
  // Sprites on the hills ask here whether nearer ground hides their feet.
  while(qi<queue.length&&queue[qi].d<=d){const o=queue[qi++],x=max(0,min(w-1,R(o.sx)));o.cut=max(0,R(o.sy-o.lift)-edge[x])}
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
 while(qi<queue.length)queue[qi++].cut=0;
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
// Vault and pier sides behind the painted arches: from the meadow one looks up into them.
function vaults(x0,D,E,s,vis){
 const T_=v=>tone(v,D),d0=D-.1,d1=D+4.6*s,r=5.2*s,sp=E-6.6*s,ft=E-12.6*s,reach=w*.5*D/f+9*s,fine=f/D*s>2.4;
 for(let i=0;i<BAYS;i++){
  const c=x0-HALF*s+(i*13+6.5)*s;if(abs(c-X)>reach)continue;
  if(X>c-r)B3.face(T_('#b3aa96'),[c-r,d0,ft,c-r,d1,ft,c-r,d1,sp,c-r,d0,sp],.92);
  if(X<c+r)B3.face(T_('#8d8474'),[c+r,d0,ft,c+r,d1,ft,c+r,d1,sp,c+r,d0,sp],.90);
  if(eye>E)continue;
  for(let j=0;j<9;j++){const a=PI*j/9,b=PI*(j+1)/9,xa=c-cos(a)*r,xb=c-cos(b)*r,ea=sp+sin(a)*r,eb=sp+sin(b)*r;B3.face(T_(j&1?'#8b8272':'#7f7667'),[xa,d0,ea,xb,d0,eb,xb,d1,eb,xa,d1,ea],.62+.05*j)}
  if(fine)for(let j=1;j<6;j++){const e=ft+(sp-ft)*j/6;if(X>c-r)B3.face(T_('#91887a'),[c-r,d0,e,c-r,d1,e,c-r,d1,e+.22*s,c-r,d0,e+.22*s],.9);else if(X<c+r)B3.face(T_('#776e60'),[c+r,d0,e,c+r,d1,e,c+r,d1,e+.22*s,c+r,d0,e+.22*s],.9)}
 }
}
function backs(o){
 const e=o.lift/o.k,z1=o.px/o.k*UNIT[o.name],s=o.flip?-1:1,x=X+(o.sx-w*.5)/o.k,d=o.d,T_=v=>tone(v,d);if(eye<e+1.4*z1)return;
 if(o.name==='cow'){if((o.frame&31)===12||(o.frame&31)===13)return;const q=COWBACK[F(o.frame/32)];B3.tops(x,d,[-.12*s*z1,1.5*z1,e+1.30*z1,.62*z1,T_(q[0]),(-.35*s)*z1,.5*z1,e+1.31*z1,.6*z1,T_(q[1]),.42*s*z1,.32*z1,e+1.33*z1,.5*z1,T_(q[1])])}
 else if(o.name==='bus'){B3.tops(x,d,[-.4*s,10.8*z1,e+3.5*z1,2.5*z1,T_('#d8b04a'),-.4*s,9.6*z1,e+3.52*z1,2.1*z1,T_('#ece4cc'),-2*s,2*z1,e+3.7*z1,1.6*z1,T_('#b9b5ac')])}
}
function render(c,o){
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
    const zone=n(x+400,dd*1.4,17)+.16*(rand(s+4)-.5),kind=zone<-.26?2:zone<.02?0:zone<.27?1:3;
    put(KINDS[rand(s+7)>.94?F(rand(s+8)*4):kind],F(rand(s+5)*3)*5+sway,x,dd,.44+.14*rand(s+6),{alpha:vis})
   }else put(patch+.5*n(x+900,dd*1.3,11)+.25*(rand(s+9)-.5)<-.12?'grass2':'grass',F(rand(s+5)*4)*5+sway,x,dd,(room<1.4?.86:.50)+.26*rand(s+6)+.12*patch,{alpha:vis})
  }
 }
 // Sedge along the far shore
 over(1.3,48,i=>{const s=i*53+5,x=(i+rand(s))*1.3;if(rand(s+1)<.7)put('grass',F(rand(s+2)*4)*5+1+R(sin(x*.5-gust*1.6)+.3),x,farBank(x)+.35+rand(s+3)*.8,.9+rand(s+4)*.5,{alpha:vis})});
 // Butterflies above the flowers
 if(lamp.night<.4&&!(we.rain>0.02))over(3.4,9,i=>{const s=i*911+3;if(rand(s)<.80)return;const p=rand(s+1)*9,x=i*3.4+1.1*sin(t*.9+p)+.5*sin(t*2.3+p),d=8.4+rand(s+2)*4;put('butterfly',F(rand(s+3)*3)*2+(F(t*9+p)&1),x,d,1,{lift:.75+.25*sin(t*1.7+p)+.12*sin(t*6+p),alpha:vis,flip:cos(t*.9+p)<0})})
}
function cow(x,d,s,vis,calf,herd){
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
 over(58,80,i=>{const s=i*941+19;if(rand(s)<.16)return;const c=i*58+rand(s+1)*20;for(let j=0;j<4+F(rand(s+2)*4);j++){const q=c+rand(s+j*3)*26,d=57+rand(s+j*5)*24;if(rand(s+3)<.86)cow(q,d,s+j*47,vis,j===2,j===1);else put(j<2?'maple':'boulder',j,q,d,j<2?.34+rand(s+j)*.12:1.1,{alpha:vis})}});
 over(P,98,i=>{
  const s=i*719+5,kind=mod(i*3+mod(F(i/7),2)+2,7),x=i*P+60+(rand(s)-.5)*24,at=(name,fr,dx,d1,size,o={},d=d1+FAR)=>(name==='chalet'||name==='stadel'?chalet:put)(name,fr,x+dx,d,size,{alpha:vis,lift:height(x+dx,d),...o});
  const smoke=(dx,d1,hh)=>{const d=d1+FAR,k=f/d,sx=w*.5+(x+dx-X)*k,b=height(x+dx,d);if(sx>-60&&sx<w+60)list.push({d:d-.1,fn(c){for(let j=0;j<12;j++){const u=(t*.16+j/12)%1;c.globalAlpha=vis*.42*(1-u);c.fillStyle=lamp.night>.4?'#56607c':'#f2efe8';const r=max(1,R(k*(.16+.55*u)));c.fillRect(R(sx+(u*u*4.5+.3*sin(u*9+j))*k),R(ground(d)-(b+hh+u*5)*k),r,r)}}})};
  const trees=(...a)=>{for(let j=0;j<a.length;j+=2)at(rand(s+j)>.2?'spruce':'maple',F(rand(s+j*3)*5)+pitch(a[j+1]+FAR),a[j],a[j+1]-2,.58+rand(s+j*7)*.32)};
  if(kind===0){at('chalet',N,-16,60,.84);at('chalet',N+1,9,64,.8,{flip:true});at('woodpile',0,-1.5,58.5,1);at('fountain',F(t*7)&3,-26,57,1.1);at('farmer',F(t*1.4)&3,2,57.2,1,{shade:.4});at('dog',F(t*8)&7,5+sin(t*.4)*3,56.6,1,{flip:cos(t*.4)<0});smoke(-11,60.4,10.6);trees(-32,64,24,66,31,63);for(let j=0;j<3;j++)at('fence',j,18+j*3.28,57,1)}
  else if(kind===1){church(x,92,height(x,92),.8,vis);at('chalet',N+2,-25,62,.7);at('maple',1,19,60,.95);at('maple',0,-12,63,.8);trees(30,66,-38,65);for(let j=0;j<2;j++)at('hiker',8*(j+2)+(F(t*8+j*3)&7),6+j*2+mod(t*1.2,16)-8,57.4,1)}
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
const settle=(a,q)=>{a.push([...q,height(q[2],q[3]),rand(R(q[2]*7))<.5])};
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
 over(TOWN,1900,i=>{for(const o of furniture('t'+i,a=>{
  const [cx,cd,r]=townAt(i),s0=i*773+31;const add=(x,d,o)=>{const e=height(x,d);if(abs(d-valley(x))<34||lineNear(d)>.05)return;a.push({x,d,e,...o})};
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
function railway(vis){
 const N=night?NIGHT:0;
 // stone deck with ballast, rails and rear parapet; the painted front wall follows after the train
 const deck=(xa,xb,D,E,s)=>{const T_=v=>tone(v,D),strip=(c,a,b,e,k)=>B3.face(T_(c),[xa,D+a*s,E+e*s,xb,D+a*s,E+e*s,xb,D+b*s,E+e*s,xa,D+b*s,E+e*s],k);
  if(eye<E)return;strip('#c3b9a2',-.6,4.6,0);strip('#8d8579',.3,3.9,.02);const px=f/D*s;
  if(px>1){const x0=max(xa,X-w*.5*D/f),x1=min(xb,X+w*.5*D/f);if(px*(eye-E)/D>.10)for(let x=C(x0/1.3)*1.3;x<x1;x+=1.3)B3.face(T_('#5e4a3a'),[x,D+1.2*s,E+.04,x+.5,D+1.2*s,E+.04,x+.5,D+3*s,E+.04,x,D+3*s,E+.04])}
  strip('#d6d8da',1.5,1.62,.12);strip('#d6d8da',2.5,2.62,.12);B3.box({x:(xa+xb)/2,d:D+4*s,w:xb-xa,l:.6*s,h:.9*s,e:E,front:T_('#aba08c'),top:T_('#d9d0b8')})};
 const run=(D,E,size,rel,back,clip,far)=>{const x=X+rel,k=f/D;if(abs(rel)>w*.5/k+56*size)return;const o={d:D,sx:w*.5+rel*k,sy:ground(D),lift:E*k,cut:0,h3:4*k*size,fn(cx){
  const sy=ground(D),px=k*size/10,s=S.get('train',N+(back?8:0)+(F(mod(x*1.7,4))&3),HEIGHT.train*px,false,mist(D));
  cx.save();cx.globalAlpha=vis;if(far){cx.beginPath();const i0=R((X-far[4])/far[2]);for(let b=i0-1;b<=i0+1;b++){const m=arcAt(far,b),r=117*far[3]+100;cx.rect(R(w*.5+(m-r-X)*k),0,R(2*r*k),h)}cx.clip()}if(clip){const j=F((x-30)/V);cx.beginPath();let a=-10;for(let b=j-1;b<=j+1;b++){const p=tunnel(b);if(!p)continue;const l=w*.5+(p[0]+4-X)*k,r=w*.5+(p[1]-4-X)*k;if(l>a)cx.rect(a,0,l-a,h);a=max(a,r)}cx.rect(a,0,w+20-a,h);cx.clip()}
  // roofs: silver panels between red shoulders, dark couplings
  if(eye>E+4.4*size){const T_=v=>tone(v,D),dir=back?-1:1;for(let i=0;i<6;i++){const L=(i<5?CAR:LOCO)/10*size,ox=(i*CAR+(i<5?CAR:LOCO)/2-TRAIN/2)/10*size*dir;B3.tops(x+ox,D,[0,L-.8*size,E+4.4*size,2.7*size,T_('#b53a34'),0,L-2*size,E+4.5*size,2.3*size,T_(i<5&&i>0&&i<4?'#6f8796':'#b9bbbd'),i<5?L*.22:-L*.2,L*.18,E+4.75*size,1.5*size,T_('#85888c')])}}
  cx.drawImage(s,R(w*.5+rel*k-s.ax),R(sy-E*k-s.ay));cx.restore();cx.globalAlpha=1
 }};(D>TRACK?queue:list).push(o)};
 over(V,190,i=>{const c=gapAt(i),o=put('viaduct',0,c,TRACK-.6,1,{alpha:vis});if(!o)return;o.cut=R(23*o.px);list.push({d:TRACK+4.8,fn(cx){cx.globalAlpha=vis;deck(c-HALF,c+HALF,TRACK-.6,12,1);vaults(c,TRACK-.6,12,1)}})});
 // Masonry portals where the line dives into the spur
 over(V,170,i=>{const p=tunnel(i);if(!p)return;for(const x of p){const sx=w*.5+(x-X)*f/TRACK;if(sx<-60||sx>w+60)continue;list.push({d:TRACK-3,fn(c){c.globalAlpha=1;const T_=v=>tone(v,TRACK),inn=x===p[0]?4:-4,q=x+inn;B3.box({x:q,d:TRACK-3,w:2.4,l:8,h:6.6,e:11.6,front:T_('#aba08c'),side:T_('#918878'),top:T_('#d9d0b8')});B3.box({x:q,d:TRACK-3.2,w:3.2,l:8,h:.8,e:18,front:T_('#d9d0b8'),side:T_('#aba08c'),top:T_('#ece5d0')});for(let j=0;j<6;j++)B3.face(T_(j&1?'#918878':'#c3b9a2'),[q-1.2+(j&1)*1.1,TRACK-3.01,12+j,q+.1+(j&1)*1.1,TRACK-3.01,12+j,q+.1+(j&1)*1.1,TRACK-3.01,12.8+j,q-1.2+(j&1)*1.1,TRACK-3.01,12.8+j])}})}});
 {const a=vis*(1-sm(26,44,z));if(a>.02)over(34,140,i=>put('mast',0,i*34+4,TRACK+4,.92,{lift:12,alpha:a}))}
 // The red train keeps pace for a while, pulls ahead and comes round again; another one meets it.
 const c=52,q=mod(t+3,c),u=q<18?-17+q*1.1:q<30?2.8+(q-18)**2*.86:q<38?1e4:-190+(1-(1-(q-38)/14)**2)*173;
 if(z<56){run(TRACK,12,1,u,false,true);if(q>30.4&&q<38)run(TRACK,12,1,118-(q-30.4)*41,true,true)}
 LINES.forEach(([D,E,P,s,off],j)=>{
  if(eye*2.3>D+30)return;over(P,D+300,i=>{const c=arcAt(LINES[j],i),o=put('viaduct',0,c,D-.6*s,s,{lift:E-12*s,alpha:vis,seat:true});if(!o)return;o.base=R(23*o.px);queue.push({d:D+4.8*s,sx:o.sx,sy:ground(D),lift:E*f/D,cut:0,h3:1e4,fn(cx){cx.globalAlpha=vis;deck(c-HALF*s,c+HALF*s,D-.6*s,E,s);if(eye<E+40)vaults(c,D-.6*s,E,s)}})});
  const y=mod(t+[21,2][j],[58,64][j]),k=y<30;run(D,E,[1.35,1.9][j],k?-60+y*4.2-(j?40:0):[240,560][j]-(y-30)*[34,46][j],!k,false,LINES[j])
 });
 // Post coaches on the road along the valley river
 if(eye*2.3<1300)over(430,1250,i=>{const v=(i&1?-1:1)*(11+rand(i)*3),x=i*430+mod(t*v+rand(i*3)*430,430),sl=(valley(x+6)-valley(x))/6,d=valley(x)+74*sqrt(1+sl*sl);put('bus',N,x,d,1.7,{flip:v<0,lift:height(x,d),alpha:vis,seat:true})});
 // Post coach on the valley road
 const b=43,p=mod(t-5,b),way=F((t-5)/b)&1,bx=way?98-p*13.4:98-p*39;if(p<14)put('bus',(night?NIGHT:0)+(F(t*16)&3),X+bx,ROAD[0]+1.8,1.02,{flip:!way,alpha:vis,shade:5,lift:height(X+bx,ROAD[0]+1.8)});
 // Cable car from the slope up to the cliffs
 over(1500,700,i=>{const cx=i*1500+520+rand(i*7)*200,A=[cx,300,height(cx,300)+20],B=[cx+420,1500,height(cx+420,1500)+70],P=v=>{const d=mix(A[1],B[1],v),x=mix(A[0],B[0],v),u=v,k=f/d;return [w*.5+(x-X)*k,mid+(eye-mix(A[2],B[2],u)+26*sin(PI*u))*k,k]};
  const a=P(0),e=P(1);if(max(a[0],e[0])<-20||min(a[0],e[0])>w+20)return;put('pylon',0,cx,300,.9,{lift:A[2]-20,alpha:vis,seat:true});
  list.push({d:299,fn(c){c.globalAlpha=vis*.8;c.fillStyle=lamp.night>.5?'#1a2236':'#4a525c';let o=a;for(let j=1;j<=40;j++){const q=P(j/40),m=max(1,abs(R(q[0])-R(o[0])));for(let v=0;v<m;v++)c.fillRect(R(o[0]+(q[0]-o[0])*v/m),R(o[1]+(q[1]-o[1])*v/m),1,1);o=q}
   c.globalAlpha=vis;for(let j=0;j<5;j++){const v=(t*.012+j/5)%1,q=P(v),s=S.get('gondola',(night?NIGHT:0),max(5,60*q[2]/8),false,sat(v*.4));c.drawImage(s,R(q[0]-s.ax),R(q[1]-s.ay))}}})})
}
function flyers(vis){
 // Golden eagle beside the wing
 const a=61,q=mod(t-5,a);if(q<24&&night<.5){const on=sm(0,5,q),off=sm(17,24,q),x=X+mix(-26,9.5,on)+off*22+.8*sin(t*.6),fr=(q%7)<2.1?F(t*11)&7:8+(sin(t*.8)>0?1:0);put('eagle',fr,x,21,1.12,{lift:4.9+.5*sin(t*.7)+off*5,alpha:vis,front:false})}
 // Alpine choughs tumble through
 const b=57,p=mod(t-31,b);if(p<22&&night<.5){const on=sm(0,6,p),off=sm(15,22,p);for(let j=0;j<7;j++){const s=j*71+F((t-31)/b)*13,x=X+mix(-34,-6+rand(s)*22,on)+off*30+1.6*sin(t*.9+j*2),d=17+rand(s+1)*17;put('chough',rand(s+2)<.3&&sin(t+j)>0?9:F((t*3+rand(s+3))*8)&7,x,d,.92,{lift:3.2+rand(s+4)*3.4+.7*sin(t*1.3+j*1.7)+off*4,alpha:vis,front:d<18})}}
}
function gliders(vis){
 over(620,520,i=>{const s=i*389+3;if(rand(s)<.3)return;const d=230+rand(s+1)*420,e=height(i*620,d)+22+rand(s+2)**2*620,q=t*.23+rand(s)*7;put('para',F(rand(s+4)*3),i*620+rand(s+5)*300+38*sin(q),d,1.1,{lift:e+7*sin(q*1.7),flip:cos(q)<0,alpha:vis*(1-lamp.night)*(1-(we.rain>.02?1:0))})})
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
 z=alt;t=time;sky=s;we=weather;resize(W,H);
 eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;paint(s);night=lamp.night>.35;list=[];queue=[];
 const vis=1-sm(700,960,z),low=1-sm(18,48,z),air_=1-sm(700,1500,z);
 B3.begin(layer.getContext('2d'),{w,h,mid,f,eye,X},lamp);
 if(vis>0){hills(1);towns(vis);railway(vis);if(z<50)farBankScenes(1)}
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
 const back=queue.filter(o=>o.fn?o.cut<o.h3*.5:o.cut<HEIGHT[o.name]*o.px).concat(list).sort((a,b)=>b.d-a.d);list=[];
 if(back.length){c.clearRect(0,0,w,h);for(const o of back)render(c,o);flush()}
 if(water)reflections(out,W,H);
 if(low>0){
  nearMeadow(low);flyers(low);sward(low);list.sort((a,b)=>b.d-a.d);
  c.clearRect(0,0,w,h);for(const o of list)if(!o.front){render(c,o);if(o.foam)foam(c,o,low)}flush();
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
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing
}
function waterSurface(W,H){
 return {mid:H*midAt(z),eye:cameraEye(z),f:WindWorld.lens(W,H),X:clock*cr,speedMps:cr,dMin:8.6,dMax:48,yMin:H*midAt(z)+4,fade:1-sm(0,24,z),isWater:(x,d)=>d>nearBank(x)&&d<farBank(x),
  palette:{trough:'#1f7f8c',foam:'#f4fcf8',ring:'#a6dfd2',drop:'#e2f8f2'}}
}
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,waterSurface,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
