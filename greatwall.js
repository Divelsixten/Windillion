/* Windillion · Great Wall of China in autumn. A still mountain lake laps at grey brick,
   the wall climbs over burning maple hills and runs on along ridge after ridge.
   Real layout, shortened distances: Huanghuacheng-like lake, Yan mountains, reservoirs,
   the plain with the capital, the Bohai Sea, the Yellow River and the Mongolian Plateau. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,canvas,light,abgr,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,PI}=Math;
const id='wall',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.165*close(a);
const cameraEye=a=>a+2.1;

// ================================================================ sprites
const S=K.atlas(),SPEC={};
const def=(name,spec)=>{SPEC[name]=spec;S.define(name,spec)};
// Bushy foliage: every clump gets a dark core, then leaf dabs from shade to sunlight.
function foliage(g,ramp,blobs,seed,dab=3.2,density=1){
 blobs.forEach(([x,y,a,b],q)=>{
  oval(g,ramp[0],x+a*.05,y+b*.10,a*.97,b*.95);
  const count=R(a*b*.62*density/(dab*.52)**2/2.5),list=[];
  for(let i=0;i<count;i++){
   const s=seed*131+q*1009+i*7,ang=rand(s)*PI*2,rr=sqrt(rand(s+1))*1.06,dx=cos(ang)*rr,dy=sin(ang)*rr;
   const l=-dx*.62-dy*.92+(rand(s+2)-.5)*.95;
   list.push([l,x+dx*a,y+dy*b,dab*(.62+.62*rand(s+3)),rand(s+4)*3])
  }
  list.sort((p,q)=>p[0]-q[0]);
  for(const [l,px,py,r,o] of list){const c=ramp[l<-.98?0:l<-.42?1:l<.22?2:l<.80?3:4];oval(g,c,px,py,r,r*.68,o)}
 })
}
function trunk(g,p,w,c=['#241c1e','#4a3834','#7a6050']){
 curve(g,c[0],w,p);curve(g,c[1],w*.72,p.map((v,i)=>i&1?v:v-w*.10));curve(g,c[2],max(.7,w*.24),p.map((v,i)=>i&1?v:v-w*.26))
}
const WOOD='241c1e 4a3834 7a6050 ';
// Muted late autumn: rust, ochre, olive and pine. ACC is the one bright maple, used sparingly.
const REDS=['#4a3530','#624438','#7c5642','#967054','#b08e70'],CRIM=['#40302a','#5a4234','#765a44','#927658','#ae9472'];
const ORNG=['#54442a','#6a5630','#846c3a','#a0884c','#bca468'],GOLD=['#565030','#6c6230','#8c803e','#a89c52','#c2b66e'];
const PINE=['#1c302e','#28423a','#385648','#4c6a54','#688264'],LIME=['#363e28','#4c5632','#667040','#808a50','#9ea468'];
const ACC=['#62302a','#803a30','#a4503c','#be6c4c','#d08e66'];
const ramps=[REDS,CRIM,ORNG,GOLD,PINE,LIME];
const palOf=r=>r.map(c=>c.slice(1)).join(' ');
// Japanese-maple like tree, broad and layered. Frames: 0 red, 1 crimson, 2 orange, 3 mixed fire.
def('maple',{w:122,h:104,ox:61,oy:100,pal:WOOD+[REDS,CRIM,ORNG,ACC].map(palOf).join(' '),draw(g,f,u){
 const q=[REDS,CRIM,ORNG,ACC][f&3],r=i=>rand(f*77+i*13+3);
 trunk(g,[0,1,-1,-14,5,-26,-2,-40],8.5);trunk(g,[1,-24,8,-36,20,-42,28,-56],5);trunk(g,[-1,-28,-8,-40,-20,-44,-30,-54],4.6);trunk(g,[-1,-36,0,-52,4,-62,2,-76],4.2);
 poly(g,'#241c1e',[-8,1,-4,-5,4,-5,9,1]);
 const b=[[-34,-50,19,12],[34,-52,20,12],[4,-44,17,8],[-20,-66,22,14],[22,-70,22,14],[-44,-42,12,7],[46,-43,12,7],[0,-84,20,13],[-10,-58,18,10],[14,-56,16,9]];
 foliage(g,q,b.map(([x,y,a,c],i)=>[x+(r(i)-.5)*8,y+(r(i+20)-.5)*6,a*(.9+.25*r(i+40)),c*(.95+.25*r(i+60))]),f*3+1,2.7);
}});
// Ginkgo, a tall golden flame.
def('ginkgo',{w:76,h:104,ox:38,oy:101,pal:WOOD+[GOLD,LIME].map(palOf).join(' '),draw(g,f,u){
 const r=i=>rand(f*57+i*11+9);trunk(g,[0,1,-1,-20,2,-40,0,-74],6.4);
 trunk(g,[0,-24,5,-32,12,-36,16,-46],3);trunk(g,[0,-30,-5,-38,-12,-42,-16,-52],3);
 const b=[[0,-24,20,8],[-15,-34,15,10],[16,-36,15,10],[-9,-50,18,12],[12,-54,17,12],[-4,-68,17,12],[7,-76,13,10],[0,-88,10,10]];
 foliage(g,f===2?LIME:GOLD,b.map(([x,y,a,c],i)=>[x+(r(i)-.5)*7,y+(r(i+9)-.5)*4,a*(.92+.2*r(i+30)),c]),f*5+7,2.7);
}});
// Oak: heavy orange dome with a few green-gold patches.
def('oak',{w:116,h:104,ox:58,oy:100,pal:WOOD+[ORNG,LIME,CRIM].map(palOf).join(' '),draw(g,f,u){
 const r=i=>rand(f*37+i*17+2);
 trunk(g,[0,1,1,-14,-3,-24,0,-42],10);trunk(g,[0,-26,10,-34,22,-38,30,-50],5.4);trunk(g,[-1,-28,-9,-36,-22,-38,-29,-48],5.4);poly(g,'#241c1e',[-10,1,-5,-6,5,-6,11,1]);
 const b=[[-32,-42,20,13],[33,-43,20,13],[0,-46,22,12],[-26,-60,22,15],[27,-62,22,15],[0,-68,25,16],[-13,-80,19,13],[14,-82,19,13]];
 foliage(g,ORNG,b.map(([x,y,a,c],i)=>[x+(r(i)-.5)*8,y+(r(i+9)-.5)*6,a,c]),f*7+5,2.9);
 foliage(g,ORNG,[[-30+r(1)*20,-66,11,7],[20+r(2)*14,-48,10,6]],f+40,2.7)
}});
// Old gnarled pine with flat cloud pads, the tree of ink paintings.
def('pine',{w:128,h:106,ox:58,oy:102,pal:WOOD+'a8876a '+palOf(PINE),draw(g,f,u){
 const m=f&1?-1:1,r=i=>rand(f*43+i*19+1);g.save();if(m<0){g.translate(12,0);g.scale(-1,1)}
 trunk(g,[-2,1,-10,-14,10,-26,2,-42,-6,-54,12,-62,8,-84],8.4,['#241c1e','#4a3834','#a8876a']);
 trunk(g,[2,-40,14,-46,28,-42,44,-48],4.4,['#241c1e','#4a3834','#a8876a']);trunk(g,[1,-48,-10,-54,-22,-52,-34,-58],4,['#241c1e','#4a3834','#a8876a']);trunk(g,[8,-66,18,-70,26,-68,32,-73],3.2);
 poly(g,'#241c1e',[-10,2,-5,-6,3,-6,9,2]);
 const pads=[[46,-50,21,6.4],[30,-45,14,4.6],[-36,-61,19,6.2],[-20,-55,11,4],[34,-76,17,6],[-12,-77,17,6],[10,-90,20,7],[4,-70,12,4]];
 foliage(g,PINE,pads.map(([x,y,a,b],i)=>[x+(r(i)-.5)*6,y+(r(i+8)-.5)*4,a*(.94+.24*r(i+20)),b]),f*11+3,2.4,1.15);g.restore()
}});
// Tall straight pine for slopes and crests.
def('fir',{w:62,h:104,ox:31,oy:102,pal:WOOD+palOf(PINE),draw(g,f,u){
 const r=i=>rand(f*23+i*7+6);trunk(g,[0,1,1,-26,-1,-50,1,-94],4.4);
 const b=[];for(let i=0;i<8;i++){const y=-20-i*10.4,a=21-i*2.1;b.push([(i&1?1:-1)*(3+r(i)*4),y,a*(.84+r(i+9)*.3),5.6-i*.16])}b.push([0,-97,4.4,5]);
 foliage(g,PINE,b,f*13+2,2.4,1.1)
}});
// Slender birch or poplar, lemon coloured, pale stem.
def('poplar',{w:50,h:104,ox:25,oy:102,pal:'241c1e 6a625e b4aca0 ece6d6 '+[LIME,GOLD].map(palOf).join(' '),draw(g,f,u){
 const r=i=>rand(f*29+i*7+4);curve(g,'#6a625e',4.2,[0,1,1,-30,-2,-60,0,-94]);curve(g,'#ece6d6',2.6,[-.6,1,.4,-30,-2.6,-60,-.6,-94]);for(let y=-6;y>-40;y-=7)line(g,'#241c1e',1.4,[-1.6,y,1.2,y-.6]);
 const b=[];for(let i=0;i<8;i++)b.push([(r(i)-.5)*13,-30-i*8.6,14-abs(i-2.4)*1.5,8]);
 foliage(g,f&1?GOLD:LIME,b,f*17+4,2.6,.85)
}});
// Persimmon tree: nearly bare, hung with orange fruit.
def('persimmon',{w:108,h:104,ox:54,oy:101,pal:WOOD+'6a3a24 a45a2c c47c40 dcb078 '+palOf(CRIM),draw(g,f,u){
 const r=i=>rand(f*31+i*7+8);trunk(g,[0,1,3,-16,-6,-30,0,-48],7.4);
 const arms=[[0,-40,-14,-54,-26,-56,-42,-66],[0,-44,14,-54,26,-54,42,-62],[0,-46,-4,-62,-12,-74,-18,-90],[0,-46,6,-64,14,-76,20,-92],[-22,-56,-28,-68,-30,-74,-34,-84],[22,-55,30,-66,32,-74,36,-82],[-2,-30,-14,-36,-26,-36,-38,-42],[1,-32,14,-38,28,-38,40,-40]];
 arms.forEach(a=>trunk(g,a,3));
 foliage(g,CRIM,[[-34,-70,8,5],[30,-64,8,5],[8,-78,7,4]],f+9,2.6,.7);
 for(let i=0;i<44;i++){const a=arms[i&7],q=.35+.65*r(i),x=mix(a[0],a[6],q)+(r(i+50)-.5)*9,y=mix(a[1],a[7],q)+(r(i+99)-.4)*9;oval(g,'#6a3a24',x+.5,y+.6,2.9,2.7);oval(g,'#a45a2c',x,y,2.5,2.4);oval(g,'#c47c40',x-.5,y-.5,1.7,1.5);if(i%3===0)oval(g,'#dcb078',x-1,y-1,.9,.8)}
}});
// Willow leaning over the shore, late gold-green curtains.
def('willow',{w:120,h:104,ox:62,oy:101,pal:WOOD+palOf(LIME),draw(g,f,u){
 const r=i=>rand(f*41+i*5+6);trunk(g,[4,1,2,-18,-8,-34,-4,-56],9);trunk(g,[-3,-44,-14,-60,-24,-68,-34,-70],4.4);trunk(g,[-3,-48,8,-64,20,-72,32,-74],4.4);
 foliage(g,LIME,[[-24,-76,24,13],[20,-80,26,14],[-2,-88,24,12]],f+3,2.6);
 for(let i=0;i<34;i++){const x=-52+i*3.1+(r(i)-.5)*3,top=-84+abs(x+2)*.42,len=26+r(i+40)*34,c=LIME[1+F(r(i+80)*4)];curve(g,LIME[0],2.6,[x*.86,top,x-1,top+8,x*1.05+1,top+len*.6,x*1.06+1,top+len]);curve(g,c,1.9,[x*.86-.7,top,x-1.7,top+8,x*1.05,top+len*.6,x*1.06,top+len])}
}});
// Low shrubs for shore and rubble.
def('shrub',{w:100,h:62,ox:50,oy:58,pal:WOOD+ramps.map(palOf).join(' '),draw(g,f,u){
 const q=ramps[f%6],r=i=>rand(f*19+i*7+1);
 foliage(g,q,[[-26,-13,20,13],[24,-14,22,14],[0,-22,22,15],[-14,-30,15,10],[14,-34,15,11]].map(([x,y,a,b],i)=>[x+(r(i)-.5)*8,y,a*(.9+r(i+5)*.25),b*(.8+r(i+9)*.45)]),f*3+2,3.6)
}});
// Round crown for the middle distance.
def('crown',{w:70,h:66,ox:35,oy:62,pal:WOOD+ramps.map(palOf).join(' '),draw(g,f,u){
 const q=ramps[f%6],r=i=>rand(f*13+i*7+1);line(g,'#4a3834',5,[0,2,0,-18]);
 foliage(g,q,[[-14,-22,15,11],[14,-22,16,12],[0,-38,19,15]].map(([x,y,a,b],i)=>[x+(r(i)-.5)*7,y+(r(i+4)-.5)*5,a,b]),f*3+2,5)
}});
// Crowns seen from the air: ragged tufts of leaves piled up, sunlit from above, shade toward the foot.
def('aerial',{w:84,h:80,ox:42,oy:68,pal:WOOD+'28342c '+ramps.map(palOf).join(' '),draw(g,f,u){
 const q=ramps[f%6],v=F(f/6),r=i=>rand(f*15+i*7+1),pine=f%6===4;
 oval(g,'#28342c',5,-5,24,7);line(g,'#4a3834',5,[0,0,0,-16]);
 const tufts=[];for(let i=0;i<9;i++){const a=i/9*PI*2+r(i)*.8,k=i<6?1:.45;tufts.push([cos(a)*17*k+(r(i+20)-.5)*7,-27+sin(a)*11*k-(v?3:0)+(r(i+30)-.5)*6,7.5+r(i+40)*5,5.5+r(i+50)*3.4])}
 tufts.push([(r(3)-.5)*8,-44-r(4)*8,9,7]);tufts.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,a,b] of tufts){ // leaf wedges with ragged tips, no smooth rim
  const list=[];for(let i=0;i<30;i++){const s=f*977+i*13+R(x*7+y*31),an=rand(s)*PI*2,rr=.35+.85*rand(s+1),dx=cos(an)*rr,dy=sin(an)*rr;list.push([-dx*.5-dy*.85+(rand(s+2)-.5)*.7-(y+27)*.028,x+dx*a,y+dy*b,2.6+2.8*rand(s+3)])}
  list.sort((p,q)=>p[0]-q[0]);
  for(const [l,px,py,e] of list){const c=q[l<-.75?0:l<-.18?1:l<.42?2:l<.95?3:4];poly(g,c,pine?[px-e,py+e*.8,px,py-e*1.3,px+e,py+e*.8]:[px-e*1.1,py+e*.2,px-e*.2,py-e*.9,px+e*1.0,py-e*.3,px+e*.5,py+e*.7])}
 }
}});
// Water-worn boulders with moss and fallen leaves.
def('rock',{w:124,h:74,ox:62,oy:68,pal:'23262e 3c424c 5a626c 7e8688 a6aca6 ced0c2 3e4c30 66743c 96a052 a4503c b49c48 1c2a34',draw(g,f,u){
 const r=i=>rand(f*53+i*7+3),W=48+r(1)*8,H=34+r(2)*24,lean=(r(3)-.5)*22;
 poly(g,'#1c2a34',[-W-5,3,-W,-3,W,-3,W+6,3]);
 poly(g,'#3c424c',[-W,2,-W-1,-H*.36,-W*.62,-H*.8,-W*.1+lean,-H,W*.42+lean*.6,-H*.86,W*.86,-H*.44,W,2]);
 poly(g,'#7e8688',[-W+1,-2,-W,-H*.36,-W*.6,-H*.78,-W*.1+lean,-H*.97,W*.2+lean*.5,-H*.88,-W*.02,-H*.5,-W*.24,-H*.16,-W*.3,-1]);
 poly(g,'#a6aca6',[-W*.9,-H*.38,-W*.58,-H*.76,-W*.1+lean,-H*.95,W*.12+lean*.5,-H*.86,-W*.2,-H*.6,-W*.6,-H*.3]);
 poly(g,'#ced0c2',[-W*.6,-H*.7,-W*.1+lean,-H*.95,W*.04+lean*.5,-H*.88,-W*.3,-H*.66]);
 poly(g,'#23262e',[W*.4,2,W*.34,-H*.3,W*.52,-H*.62,W*.86,-H*.42,W,2]);poly(g,'#5a626c',[-W*.02,-H*.5,W*.3+lean*.5,-H*.86,W*.5,-H*.6,W*.32,-H*.3,W*.36,1,-W*.28,1,-W*.2,-H*.16]);
 for(let i=0;i<6;i++){const x=(r(i+10)-.5)*W*1.4,y=-r(i+20)*H*.7;line(g,i&1?'#23262e':'#3c424c',1.6,[x,y,x+4+r(i+30)*7,y+4+r(i+40)*7,x+3+r(i+50)*5,y+11])}
 for(let i=0;i<14;i++){const a=r(i+60)*2-1,x=a*W*.55+lean*.7,y=-H*(.93-abs(a)*.34)+r(i+70)*5;oval(g,['#3e4c30','#66743c','#96a052'][i%3],x,y,4.6,2.2)}
 for(let i=0;i<7;i++){const a=r(i+90)*2-1;oval(g,i&1?'#a4503c':'#b49c48',a*W*.7,-H*(.8-abs(a)*.5)+r(i+95)*8,2.8,1.5,r(i)*3)}
}});
// Reeds with silver plumes, four sway frames for each of three clumps.
def('reed',{w:104,h:106,ox:52,oy:103,pal:'3a3a2a 54523a 726c48 908658 aa9e6c 6e6252 948670 b4a68c ccc0a6',solid:.26,draw(g,f,u){
 const v=F(f/4),sway=[-2,1,3,1][f&3],r=i=>rand(v*97+i*7+5);
 for(let i=0;i<34;i++){const x=(r(i)-.5)*24,h=34+r(i+40)*44,b=(r(i+80)-.5)*44+sway*1.4;curve(g,['#3a3a2a','#54523a','#726c48','#908658'][i&3],2.3,[x,2,x+b*.1,-h*.5,x+b*.4,-h*.85,x+b,-h])}
 for(let i=0;i<9;i++){const x=-12+i*3+(r(i+120)-.5)*4,h=70+r(i+130)*28,b=(r(i+140)-.42)*26+(i-4)*4+sway*2,tx=x+b;
  curve(g,i&1?'#726c48':'#908658',1.8,[x,2,x+b*.1,-h*.4,x+b*.4,-h*.7,tx,-h]);
  for(let j=0;j<9;j++){const y=-h+j*2.1,s=1.2+min(j,9-j)*.62;oval(g,j<2?'#ccc0a6':'#948670',tx+4+j*.1+sway*.4-j*.5,y+1,s*1.5,1.8,.6);oval(g,'#b4a68c',tx+3-j*.5+sway*.4,y,s*1.2,1.4,.6)}
  oval(g,'#ccc0a6',tx+2,-h+3,1.6,2)}
 for(let i=0;i<12;i++){const x=(r(i+200)-.5)*28,h=16+r(i+210)*28,b=(r(i+220)-.5)*30+sway;curve(g,i&1?'#aa9e6c':'#908658',2,[x,2,x,-h*.5,x+b*.4,-h*.9,x+b,-h])}
}});
// Dry lotus and lily pads with a late flower.
def('lily',{w:124,h:34,ox:62,oy:24,pal:'22342a 3c5434 5e7a40 8a9c4c c4b850 b06a2c 8a3a4a e08a9a fcd8d8 f4c848',solid:.36,draw(g,f,u){
 const r=i=>rand(f*61+i*9+2);
 for(let i=0;i<7;i++){const x=(r(i)-.5)*92,y=(r(i+10)-.5)*18,a=11+r(i+20)*9,c=i%3===0?['#8a9c4c','#c4b850']:i%3===1?['#3c5434','#5e7a40']:['#b06a2c','#c4b850'];oval(g,'#22342a',x+1,y+1.6,a,a*.27);oval(g,c[0],x,y,a,a*.26);oval(g,c[1],x-a*.2,y-a*.05,a*.62,a*.14);poly(g,'#22342a',[x,y,x+a*.9,y-a*.12,x+a*.95,y+a*.08])}
 if(f&1){const x=(r(1)-.5)*40;for(let i=-2;i<3;i++){poly(g,'#8a3a4a',[x-1,-2,x+i*5-2,-13+abs(i)*2,x+i*5+3,-10+abs(i)*2,x+2,-2]);poly(g,i<1?'#fcd8d8':'#e08a9a',[x-1,-3,x+i*4.5-1,-12+abs(i)*2,x+i*4.5+2,-9+abs(i)*2,x+1,-3])}oval(g,'#f4c848',x,-5,2,1.6)}
}});
// Pebble bar where cranes rest.
def('bar',{w:240,h:26,ox:120,oy:17,pal:'2a3034 4a4c48 6e6a5c 948c74 b8ae90 d8d0b2 66743c 96a052 a4503c b49c48',draw(g,f,u){
 const r=i=>rand(f*71+i*7+1);oval(g,'#2a3034',2,0,114,7.4);oval(g,'#6e6a5c',0,-2.4,110,6.6);oval(g,'#948c74',-6,-4,98,5);oval(g,'#b8ae90',-16,-5.4,72,3.2);
 for(let i=0;i<70;i++){const a=r(i)*PI*2,q=sqrt(r(i+80));oval(g,['#4a4c48','#d8d0b2','#948c74','#b8ae90'][i&3],cos(a)*q*104,-3+sin(a)*q*4.6,2+r(i+160)*2.6,1.3)}
 for(let i=0;i<16;i++){const x=(r(i+240)-.5)*170;for(let j=-1;j<2;j++)line(g,j?'#66743c':'#96a052',1.6,[x+j,-4,x+j*3.4,-10-r(i+j+260)*7])}
 for(let i=0;i<18;i++)oval(g,i&1?'#a4503c':'#b49c48',(r(i+300)-.5)*190,-3+(r(i+320)-.5)*6,2.2,1.2)
}});
// ---------------------------------------------------------------- masonry
const BR='22242c 3a3c46 545762 6e7078 8a8a8c a8a59c c8c2b0 e6dfca ';
const brickInk=['#22242c','#3a3c46','#545762','#6e7078','#8a8a8c','#a8a59c','#c8c2b0','#e6dfca'];
// Fill a polygon with coursed masonry. tone = average step of brickInk, falls off to the right.
function masonry(g,p,x0,y0,x1,y1,bw,bh,tone,seed,fall=1){
 g.save();g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath();g.clip();
 box(g,brickInk[max(0,tone-2)],x0,y0,x1-x0,y1-y0);
 let j=0;for(let y=y1-bh;y>y0-bh;y-=bh,j++)for(let i=0,x=x0-(j&1)*bw*.5;x<x1;x+=bw,i++){
  const r=rand(seed*991+j*127+i*31),k=max(0,min(7,R(tone+(r-.5)*2.1-fall*((x-x0)/(x1-x0)-.42)*1.5)));
  box(g,brickInk[k],x+.5,y+.6,bw-1,bh-1);if(r>.72)box(g,brickInk[min(7,k+1)],x+.5,y+.6,bw*.5,max(.8,bh*.3))
 }
 g.restore()
}
function arch(g,x,y,a,b,lit){ // arched opening with ring stones; lit = fire inside
 oval(g,'#8a8a8c',x,y-b*.55,a*1.34,b*.62);box(g,'#8a8a8c',x-a*1.34,y-b*.55,a*2.68,b*.55);
 oval(g,'#c8c2b0',x-a*.2,y-b*.62,a*1.14,b*.54);
 oval(g,'#22242c',x,y-b*.52,a,b*.48);box(g,'#22242c',x-a,y-b*.52,a*2,b*.52);
 if(lit){oval(g,'#ffb84a',x+a*.14,y-b*.40,a*.66,b*.33);box(g,'#ffb84a',x-a*.52,y-b*.40,a*1.32,b*.40)}
}
function crenels(g,x0,x1,y,step,hgt,tone){
 for(let x=x0,i=0;x<x1-step*.3;x+=step,i++){const q=min(step*.64,x1-x);box(g,brickInk[max(0,tone-2)],x,y-hgt,q,hgt+1);box(g,brickInk[tone],x,y-hgt,q*.82,hgt);box(g,brickInk[min(7,tone+2)],x-.4,y-hgt,q+.8,hgt*.24);box(g,'#22242c',x+q*.36,y-hgt*.55,q*.22,hgt*.28)}
}
// Tiled roof with upturned eaves. Ridge y, eave y, half widths.
const RT='1c2630 2c3c48 44586a 647c8c 90a6ae c4d0cc 5c2c28 8a4438 ac6850 c0a060 dcc890 ';
function roof(g,x,ridge,eave,rw,ew,lift=5,c=['#1c2630','#2c3c48','#44586a','#647c8c','#90a6ae']){
 const p=[x-rw,ridge,x+rw,ridge];
 g.fillStyle=c[1];g.beginPath();g.moveTo(x-rw,ridge);g.quadraticCurveTo(x-rw*1.05-(ew-rw)*.35,eave-2,x-ew,eave-lift);g.lineTo(x-ew+1.5,eave-lift+2.6);g.quadraticCurveTo(x-ew*.6,eave+1.4,x,eave+1.4);g.quadraticCurveTo(x+ew*.6,eave+1.4,x+ew-1.5,eave-lift+2.6);g.lineTo(x+ew,eave-lift);g.quadraticCurveTo(x+rw*1.05+(ew-rw)*.35,eave-2,x+rw,ridge);g.closePath();g.fill();
 g.save();g.clip();
 for(let i=-14;i<=14;i++){const q=i/14,tx=x+q*rw,bx=x+q*ew;curve(g,i<-3?c[3]:i<6?c[2]:c[1],max(1.1,ew*.048),[tx,ridge,tx+(bx-tx)*.32,mix(ridge,eave,.6),tx+(bx-tx)*.6,eave-1.4,bx,eave+2]);curve(g,c[0],max(.6,ew*.018),[tx+ew*.033,ridge,tx+(bx-tx)*.32+ew*.033,mix(ridge,eave,.6),tx+(bx-tx)*.6+ew*.033,eave-1.4,bx+ew*.033,eave+2])}
 poly(g,c[4],[x-rw,ridge,x-rw*.3,ridge,x-rw*.45-(ew-rw)*.16,mix(ridge,eave,.42),x-rw*1.05-(ew-rw)*.24,mix(ridge,eave,.55)]);
 g.restore();
 curve(g,c[0],1.7,[x-ew+.6,eave-lift+1,x-ew*.6,eave+2.6,x-ew*.2,eave+2.4,x,eave+2.4,x+ew*.2,eave+2.4,x+ew*.6,eave+2.6,x+ew-.6,eave-lift+1]);
 line(g,c[0],3.4,[x-rw-1.5,ridge,x+rw+1.5,ridge]);line(g,c[4],1.6,[x-rw-1,ridge-.9,x+rw*.8,ridge-.9]);
 line(g,c[2],2.4,[x-rw-1,ridge+.4,x-rw-3,ridge-4]);line(g,c[1],2.4,[x+rw+1,ridge+.4,x+rw+3,ridge-4]);
}
function ivy(g,x,y,a,b,seed,ramp=REDS){for(let i=0;i<a*b*.22;i++){const p=(rand(seed+i*3)-.5)*2,q=rand(seed+i*3+1);oval(g,ramp[1+F(rand(seed+i*3+2)*3.6)],x+p*a*(1-q*.45),y-q*b,2.3,1.6,p)}}
const TW=BR+RT+[REDS,GOLD].map(palOf).join(' ')+' ffb84a 3a2420 6c4030';
const glowOf=(pal,...c)=>c.map(v=>pal.trim().split(/\s+/).indexOf(v));
const OFF={'ffb84a':'2c2a30'};
// Watchtowers. 0 intact with a two-tier roof, 1 open battlement, 2 broken and overgrown, 3 beacon tower.
def('tower',{w:132,h:136,ox:66,oy:126,pal:TW,glow:glowOf(TW,'ffb84a'),off:OFF,draw(g,f,u){
 const kind=f&3,W=kind===3?33:37,top=kind===3?-74:-64,q=2.8;
 // Tapered body: sunlit front, narrow shaded flank on the right.
 const L=-W-q,Rr=W+q,s=W*.60;
 const body=[L,9,-W,top,W,top,Rr,9];
 masonry(g,body,L,top-2,Rr,9,6.2,3.1,5,f*7+1);
 masonry(g,[L-.5,9,L+1,-9,Rr-1,-9,Rr+.5,9],L-1,-9,Rr+1,9,9.4,4.6,5,f*7+3);
 box(g,'#22242c',L+1,-9.6,Rr-L-2,1.2);
 for(let i=0;i<7;i++){const x=L+8+rand(f*31+i)*60;line(g,i&1?'#545762':'#6e7078',1.4,[x,top+8,x+.5,top+22+rand(i+f)*18])}
 // window row
 const wy=top+24;[-24,-8,8,24].slice(kind===3?1:0,kind===3?3:4).forEach(x=>arch(g,x,wy,4.6,13,1));
 if(kind!==2)arch(g,-5,-10,6,17,0);
 if(kind===2){ // collapsed crown, breach, bushes and a maple growing out of it
  g.save();g.globalCompositeOperation='destination-out';poly(g,'#000',[-W-6,top-12,-W-6,top+9,-W+6,top+5,-W+11,top+14,-16,top+8,-10,top+3,-2,top+10,6,top+1,13,top+6,20,top-3,28,top+2,W+8,top-4,W+8,top-14]);g.restore();
  line(g,'#e6dfca',1.8,[-W+1,top+8,-W+6,top+5]);line(g,'#e6dfca',1.8,[-16,top+8,-10,top+3]);line(g,'#c8c2b0',1.8,[6,top+1,13,top+6]);line(g,'#e6dfca',1.6,[14,top+5,20,top-3]);
  poly(g,'#22242c',[-20,-22,-15,-40,-10,-36,-6,-44,0,-30,-3,-14,-12,-8]);poly(g,'#3a3c46',[-16,-20,-13,-33,-8,-31,-5,-37,-2,-28,-5,-15]);
  trunk(g,[12,top+8,13,top-4,8,top-10,12,top-20],3.2);foliage(g,REDS,[[2,top-16,13,8],[21,top-20,14,9],[11,top-29,13,8],[26,top-9,9,6]],f+3,2.6);
  foliage(g,GOLD,[[-28,top+8,9,5],[-20,top+4,7,4]],f+6,2.4);ivy(g,-26,6,13,46,f+80);ivy(g,18,8,11,34,f+81);
  for(let i=0;i<9;i++)oval(g,brickInk[2+i%4],-46+rand(i+4)*92,6+rand(i+9)*4,4,2.6);return
 }
 // string course and battlement
 box(g,'#22242c',-W-2.6,top+3,2*W+5.2,1.8);box(g,'#c8c2b0',-W-2.6,top,2*W+4,2.6);
 masonry(g,[-W-1.6,top,-W-1.6,top-6,W+1.6,top-6,W+1.6,top],-W-2,top-6,W+2,top,5,3,5,f+20);
 crenels(g,-W-1.8,W+2,top-6,10.4,7.6,5);
 ivy(g,24,8,9,f&4?42:22,f+50);if(f&4)ivy(g,-30,8,8,30,f+51);
}});
// What stands on the platform: 0 hall with sweeping double roof, 1 banner and guard shed, 2 beacon hearth.
def('crest',{w:110,h:66,ox:55,oy:62,pal:TW,glow:glowOf(TW,'ffb84a'),off:OFF,draw(g,f,u){
 if(f===0){const b=0;box(g,'#5c2c28',-27,b-19,54,20);box(g,'#8a4438',-27,b-19,44,20);
  [-20,-7,6,18].forEach(x=>{box(g,'#3a2420',x-4,b-15,9,12);box(g,'#ffb84a',x-3,b-14,7,10);line(g,'#6c4030',.9,[x+.5,b-14,x+.5,b-4]);line(g,'#6c4030',.9,[x-3,b-9,x+4,b-9])});
  [-26,-13,0,13,25].forEach((x,i)=>{line(g,'#5c2c28',3,[x+.5,b,x+.5,b-19]);line(g,i>3?'#8a4438':'#ac6850',1.6,[x-.3,b,x-.3,b-19])});box(g,'#c0a060',-27,b-20,50,1.6);
  roof(g,0,b-28,b-18,22,42,6);box(g,'#5c2c28',-17,b-33,34,6);box(g,'#ac6850',-17,b-33,22,5);roof(g,0,b-47,b-33,13,33,6)}
 else if(f===1){line(g,'#3a2420',1.8,[-20,0,-20,-46]);poly(g,'#5c2c28',[-19,-46,4,-43,1,-38,5,-33,-19,-34]);poly(g,'#ac6850',[-19,-46,-4,-44,-5,-36,-19,-35]);
  poly(g,'#3a2420',[6,1,6,-13,26,-13,26,1]);poly(g,'#6c4030',[6,1,6,-12,19,-12,19,1]);poly(g,'#545762',[1,-11,9,-22,23,-22,31,-11]);poly(g,'#8a8a8c',[1,-11,9,-22,18,-22,13,-11])}
 else{masonry(g,[-15,1,-12,-15,12,-15,15,1],-15,-15,15,1,5,3,5,9);box(g,'#c8c2b0',-13,-17,26,2.6);for(let i=0;i<6;i++)line(g,i&1?'#6c4030':'#3a2420',2.4,[-9+i*3,-17,-4+i*2.2,-25])}
}});
// Pagoda in the valleys, seven sweeping eaves.
def('pagoda',{w:66,h:140,ox:33,oy:134,pal:TW,glow:glowOf(TW,'ffb84a'),off:OFF,draw(g,f,u){
 masonry(g,[-24,4,-22,-7,22,-7,24,4],-24,-7,24,4,6,3,5,3);
 for(let i=0;i<7;i++){const y=-6-i*15.6,W=17-i*1.35;box(g,'#5c2c28',-W,y-13,W*2,14);box(g,'#8a4438',-W,y-13,W*1.5,14);box(g,'#ac6850',-W,y-13,W*.5,14);
  for(const x of [-W*.55,0,W*.55]){box(g,'#3a2420',x-2.6,y-10,5.2,8.4);box(g,'#ffb84a',x-1.8,y-9.2,3.6,6.8)}box(g,'#c0a060',-W-1,y-1,W*1.8,1.3)}
 for(let i=0;i<7;i++){const y=-6-i*15.6,W=17-i*1.35;roof(g,0,y-18.4,y-11.4,W-2,W+10,3.6)}
 line(g,'#c0a060',2.4,[0,-115,0,-130]);oval(g,'#c0a060',0,-119,3,2.4);oval(g,'#dcc890',0,-124,2,1.8)
}});
// Water gate: long pier with three arches, a gate tower on top.
def('gate',{w:236,h:136,ox:118,oy:120,pal:TW,glow:glowOf(TW,'ffb84a'),off:OFF,draw(g,f,u){
 const top=-46;
 masonry(g,[-112,14,-108,top,108,top,112,14],-112,top,112,14,7,3.4,5,31);
 masonry(g,[-112,14,-111,-8,111,-8,112,14],-112,-8,112,14,11,5,4,32);
 box(g,'#22242c',-110,top+3,220,1.8);box(g,'#c8c2b0',-110,top,206,2.8);crenels(g,-109,110,top-4,11,8,5);masonry(g,[-109,top,-109,top-5,109,top-5,109,top],-109,top-5,109,top,5,2.6,5,33);
 [-70,0,70].forEach((x,i)=>{const a=i===1?23:18,b=i===1?39:31;
  for(let j=0;j<=16;j++){const t=PI*j/16,rx=a+4;poly(g,brickInk[j<7?7:j<11?6:4],[x-cos(t)*(rx-4),14-20-sin(t)*(b-22),x-cos(t)*(rx+2),14-20-sin(t)*(b-15),x-cos(t+.17)*(rx+2),14-20-sin(t+.17)*(b-15),x-cos(t+.17)*(rx-4),14-20-sin(t+.17)*(b-22)])}
  oval(g,'#22242c',x,-6,a,b-22);box(g,'#22242c',x-a,-6,a*2,22);
  g.save();g.globalCompositeOperation='destination-out';oval(g,'#000',x+4,-4,a-6,b-26);box(g,'#000',x-a+10,-4,a*2-16,22);g.restore()});
 [-35,35].forEach(x=>{poly(g,'#545762',[x-10,15,x-6,-2,x+6,-2,x+12,15]);poly(g,'#a8a59c',[x-10,15,x-6,-2,x,-2,x-1,15])});
 // tower
 const b=top-6;masonry(g,[-40,b,-38,b-30,38,b-30,40,b],-40,b-30,40,b,6,3,5,34);
 [-26,-9,9,26].forEach(x=>arch(g,x,b-7,4.2,13,1));box(g,'#c8c2b0',-40,b-32,66,2.6);box(g,'#8a8a8c',26,b-32,14,2.6);
 roof(g,0,b-52,b-30,22,50,7);ivy(g,-92,10,12,40,60);ivy(g,96,10,9,34,61,GOLD)
}});
// Half-drowned stub of old wall; monkeys like to sit on it.
def('ruin',{w:176,h:112,ox:88,oy:98,pal:TW+' 3e4c30 66743c',draw(g,f,u){
 const r=i=>rand(f*83+i*7+2),p=[-78,12,-74,-30-r(1)*20,-58,-38-r(1)*20,-46,-34,-40,-58-r(2)*14,-22,-60-r(2)*12,-20,-70,-4,-72,-2,-60,16,-62,20,-46,38,-48,42,-30,58,-26,64,-10,80,12];
 masonry(g,p,-80,-86,80,12,8.4,4.2,5,f*5+41);
 g.save();g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.clip();for(let i=0;i<5;i++){const x=-60+i*28+r(i+3)*10;poly(g,'#3a3c46',[x,-90,x+5,-90,x+8,12,x+2,12])}box(g,'#3e4c30',-80,4,160,10);for(let i=0;i<26;i++)oval(g,i&1?'#66743c':'#3e4c30',-78+i*6.2,3+r(i+30)*4,5,2.4);g.restore();
 for(let i=2;i<p.length-4;i+=2)if(p[i+3]!==p[i+1]&&abs(p[i+3]-p[i+1])<12)line(g,'#e6dfca',2,[p[i],p[i+1],p[i+2],p[i+3]]);
 box(g,'#22242c',-34,-46,5,8);box(g,'#22242c',4,-46,5,8);ivy(g,-58,4,13,38,f+8);ivy(g,34,6,16,46,f+9,f&1?GOLD:REDS);
 for(let i=0;i<8;i++)oval(g,brickInk[2+i%5],-80+r(i+60)*160,10+r(i+70)*3,5,3)
}});
// Small towers for the walls on far ridges.
def('fort',{w:60,h:64,ox:30,oy:58,pal:TW,glow:glowOf(TW,'ffb84a'),off:OFF,solid:.3,draw(g,f,u){
 const top=f===2?-28:-34;poly(g,'#c8c2b0',[-20,6,-18,top,18,top,20,6]);poly(g,'#a8a59c',[-20,6,-20,-2,20,-2,20,6]);
 for(let i=0;i<5;i++)box(g,'#e6dfca',-19+i*8,top-6,5.4,7);
 [-12,0,12].forEach(x=>{oval(g,'#22242c',x,top+12,3,4);box(g,'#22242c',x-3,top+12,6,5);box(g,'#ffb84a',x-2,top+11,4,5)});
 if(f===0)roof(g,0,top-20,top-6,9,25,4);if(f===2){foliage(g,REDS,[[4,top-6,10,7],[-9,top-2,7,5]],4,3)}
}});
def('fire',{w:44,h:60,ox:22,oy:56,pal:'8a2410 d8481c ff8a2a ffc048 fff0a0',glow:[0,1,2,3,4],solid:.3,draw(g,f,u){
 const r=i=>rand(f*17+i);[['#8a2410',17,40],['#d8481c',14,46],['#ff8a2a',10.5,38],['#ffc048',7,27],['#fff0a0',4,14]].forEach(([c,a,b],q)=>{const s=(r(q)-.5)*9;g.fillStyle=c;g.beginPath();g.moveTo(-a,0);g.bezierCurveTo(-a*1.3,-b*.4,-a*.2+s*.4,-b*.6,s,-b);g.bezierCurveTo(s*.4+a*.5,-b*.6,a*1.3,-b*.4,a,0);g.closePath();g.fill()})
}});

// ---------------------------------------------------------------- lakeside buildings
const PV=RT+'3a1a1c 5c4a3c 8a7458 b8a07a e0cca0 f4ecd6 2c4a48 5e8078 c0442c e0784a ffe6a0 '+BR;
const JADE=['#1c3030','#2a4644','#3e5f5a','#5e8078','#8ea89a'],AMBER=['#46382a','#645038','#846c4a','#a68e64','#c6b288'];
const PV2=PV+[JADE,AMBER].map(palOf).join(' ');
function lantern(g,x,y,s=1){line(g,'#3a1a1c',1,[x,y-7*s,x,y]);oval(g,'#5c2c28',x+.4*s,y+3.4*s,3.7*s,3.8*s);oval(g,'#c0442c',x,y+3.2*s,3.2*s,3.5*s);oval(g,'#e0784a',x-.9*s,y+2.6*s,1.4*s,2*s);box(g,'#c0a060',x-1.8*s,y-.8*s,3.6*s,1.1*s);box(g,'#c0a060',x-1.5*s,y+6.4*s,3*s,1*s);line(g,'#c0a060',.9*s,[x,y+7*s,x+.4,y+11*s])}
// Pavilion on stilts with a double sweeping roof and red lanterns.
def('pavilion',{w:190,h:134,ox:95,oy:122,pal:PV2,glow:glowOf(PV2,'c0442c','e0784a','ffe6a0'),off:{'ffe6a0':'b8a07a'},draw(g,f,u){
 const q=f&1?AMBER:JADE;
 for(const x of [-52,-30,-8,14,36,54]){box(g,'#3a3c46',x,-16,5,26);box(g,'#a8a59c',x,-16,2.4,26)}
 box(g,'#545762',-62,-20,124,6);box(g,'#c8c2b0',-62,-20,112,2.6);
 // causeway to the shore
 for(let x=60;x<95;x+=11){box(g,'#3a3c46',x,-12,4,22);box(g,'#8a8a8c',x,-12,2,22)}box(g,'#6e7078',60,-16,36,5);box(g,'#c8c2b0',60,-16,36,2);
 poly(g,'#5c4a3c',[-44,-20,-44,-62,44,-62,44,-20]);box(g,'#3a1a1c',-40,-60,80,40);
 box(g,'#ffe6a0',-26,-54,16,30);box(g,'#ffe6a0',-6,-54,16,30);box(g,'#ffe6a0',14,-54,14,30);for(const x of [-26,-18,-6,2,14,21])line(g,'#5c4a3c',1.2,[x,-54,x,-24]);for(const y of [-46,-38,-30])line(g,'#5c4a3c',1.1,[-26,y,28,y]);
 oval(g,'#3a1a1c',-2,-30,3.6,4);poly(g,'#3a1a1c',[-9,-20,-6,-30,3,-30,6,-20]);
 for(const [x,c] of [[-48,1],[-31,1],[31,0],[47,0]]){box(g,'#5c2c28',x-2.4,-64,6,44);box(g,c?'#ac6850':'#8a4438',x-2.4,-64,3.2,44)}
 // railing
 for(let x=-58;x<60;x+=8)box(g,x<20?'#ac6850':'#8a4438',x,-31,2,11);box(g,'#8a4438',-59,-32,118,2.4);box(g,'#5c2c28',-59,-26,118,1.4);
 box(g,'#c0a060',-50,-66,92,2.6);box(g,'#2c4a48',-50,-63.6,100,2.4);
 roof(g,0,-82,-64,36,72,9,q);box(g,'#5c2c28',-26,-92,52,11);box(g,'#ac6850',-26,-92,34,10);for(let x=-22;x<24;x+=8)box(g,'#c0a060',x,-90,3.4,5);
 roof(g,0,-114,-91,9,50,9,q);oval(g,'#c0a060',0,-117,3.4,3.6);line(g,'#dcc890',1.8,[0,-119,0,-124]);
 lantern(g,-62,-62,1.3);lantern(g,62,-62,1.3);lantern(g,-38,-60,1.1);lantern(g,38,-60,1.1);lantern(g,86,-28,.9)
}});
// Moon bridge, a full circle together with its reflection.
def('moonbridge',{w:220,h:92,ox:110,oy:80,pal:BR+palOf(REDS)+' 66743c 3e4c30 c0442c e0784a c0a060 3a1a1c 5c2c28',draw(g,f,u){
 const N=40,dk=[],up=[];for(let i=0;i<=N;i++){const q=i/N*2-1,y=-52*(1-q*q)**1.15-8;dk.push(q*106,y);up.push(q*106,y-10)}
 const p=[-106,8,...dk,106,8];masonry(g,p,-106,-64,106,8,8,4,5,71);
 for(let j=0;j<=22;j++){const t=PI*j/22,a=38,b=43;poly(g,brickInk[j<9?7:j<14?6:4],[-cos(t)*a,2-sin(t)*b,-cos(t)*(a+6),2-sin(t)*(b+6),-cos(t+.12)*(a+6),2-sin(t+.12)*(b+6),-cos(t+.12)*a,2-sin(t+.12)*b])}
 g.save();g.globalCompositeOperation='destination-out';oval(g,'#000',0,2,38,43);box(g,'#000',-38,2,76,20);g.restore();
 g.save();g.beginPath();g.ellipse(0,2,38,43,0,0,PI*2);g.clip();g.strokeStyle='#3a3c46';g.lineWidth=9;g.beginPath();g.ellipse(6,3,36,43,0,-PI*.5,.2);g.stroke();g.restore();
 line(g,'#c8c2b0',2.6,dk);for(let i=1;i<N;i+=2){const x=dk[i*2],y=dk[i*2+1];box(g,i<24?'#c8c2b0':'#8a8a8c',x-1.5,y-12,3,12);oval(g,'#e6dfca',x,y-13,2.1,2)}line(g,'#a8a59c',2.2,up);line(g,'#e6dfca',1,up.map((v,i)=>i&1?v-1:v));
 ivy(g,-84,8,14,20,3);ivy(g,86,8,12,18,5);for(let i=0;i<20;i++)oval(g,i&1?'#66743c':'#3e4c30',-104+rand(i)*208*(i&1?.15:1)+(i&1?170:0),6,5,2);
 lantern(g,-92,-34,1.1);lantern(g,92,-34,1.1)
}});
// Courtyard houses: grey tiles, pale plaster, golden corn and red chilli hung to dry.
def('house',{w:150,h:92,ox:75,oy:86,pal:PV2,glow:glowOf(PV2,'c0442c','e0784a','ffe6a0'),off:{'ffe6a0':'3a1a1c'},draw(g,f,u){
 const W=54+(f%3)*7,r=i=>rand(f*47+i*5);
 masonry(g,[-W,4,-W,-8,W,-8,W,4],-W,-8,W,4,8,4,4,f+50);box(g,'#b8a07a',-W,-42,W*2,35);box(g,'#f4ecd6',-W,-42,W*1.55,35);box(g,'#e0cca0',-W,-14,W*1.55,7);box(g,'#8a7458',W*.86,-42,W*.14,35);
 masonry(g,[-W,-7,-W,-42,-W+9,-42,-W+9,-7],-W,-42,-W+9,-7,5,3,4,f+51);
 // door and windows
 box(g,'#3a1a1c',-9,-37,20,32);box(g,'#8a4438',-7,-35,8,30);box(g,'#5c2c28',2,-35,7,30);oval(g,'#c0a060',0,-20,1.2,1.2);oval(g,'#c0a060',3.4,-20,1.2,1.2);
 for(const x of [-W+15,W-31]){box(g,'#5c4a3c',x-1.5,-34,20,17);box(g,'#ffe6a0',x,-32.5,17,14);for(let i=1;i<4;i++)line(g,'#5c4a3c',1.1,[x+i*4.3,-33,x+i*4.3,-18]);line(g,'#5c4a3c',1.1,[x,-25.5,x+17,-25.5])}
 // drying harvest
 for(let i=0;i<7;i++){const x=-W+36+i*3.4;if(x>-12)break;box(g,'#9a5a1a',x-.2,-41,3.2,19+r(i)*5);for(let y=-40;y<-23;y+=3)oval(g,y%2?'#c8a04c':'#dcc890',x+1.2,y,1.6,1.7)}
 for(let i=0;i<5;i++){const x=14+i*4.2;line(g,'#5c2c28',3,[x+.4,-41,x+.4,-26-r(i+9)*5]);line(g,i&1?'#c0442c':'#ac6850',1.9,[x,-41,x,-27-r(i+9)*5])}
 roof(g,0,-66,-41,W*.86,W+13,5);lantern(g,-13,-39,1.05);lantern(g,15,-39,1.05);
 if(f&1){box(g,'#5c4a3c',W*.45,-76,8,12);box(g,'#a8a59c',W*.45,-76,4,12)}
 // round trays of corn and chilli in the yard
 oval(g,'#5c4a3c',-W+12,5,15,3.4);oval(g,'#c8a04c',-W+12,4,13,2.6);oval(g,'#5c4a3c',W-20,5.4,14,3.2);oval(g,'#c0442c',W-20,4.4,12,2.4)
}});
// A handful of roofs for villages in the valleys.
def('hamlet',{w:120,h:52,ox:60,oy:46,pal:PV2+[REDS,GOLD].map(palOf).join(' '),glow:glowOf(PV2,'ffe6a0'),off:{'ffe6a0':'3a1a1c'},solid:.34,draw(g,f,u){
 const r=i=>rand(f*67+i*5+1);for(let i=0;i<7;i++){const x=-46+((i*3)%7)*15+(r(i)-.5)*8,y=-20+i*3.4,W=11+r(i+9)*4;box(g,'#b8a07a',x-W,y-9,W*2,11);box(g,'#f4ecd6',x-W,y-9,W*1.4,11);box(g,'#ffe6a0',x-W*.5,y-6,3.4,4.4);box(g,'#ffe6a0',x+2,y-6,3.4,4.4);poly(g,'#44586a',[x-W-3,y-8,x-W*.6,y-17,x+W*.6,y-17,x+W+3,y-8]);poly(g,'#90a6ae',[x-W-3,y-8,x-W*.6,y-17,x+W*.1,y-17,x-W*.2,y-8]);line(g,'#1c2630',1.4,[x-W-3,y-7.6,x+W+3,y-7.6]);
  if(i%3===1)foliage(g,i&1?GOLD:REDS,[[x+W+4,y-6,6,6]],i+f,3)}
}});
// ---------------------------------------------------------------- animals and people
// Red-crowned crane. 100 = standing height, feet at y 0, faces +x.
const CR='16181e 2e323c 5a626e 9aa8b4 c8d4dc eef2f2 ffffff c4242c ec5a4a 8a8064 3c4048';
function craneHead(g,x,y,a,u){g.save();g.translate(x,y);g.rotate(a);oval(g,'#16181e',0,0,4.3,3.5);oval(g,'#ffffff',-2.6,.2,2.6,2.6);oval(g,'#c4242c',.4,-2.6,3.4,1.9);oval(g,'#ec5a4a',-.2,-3.1,1.8,.9);poly(g,'#8a8064',[3,-1.6,15,1,3,1.8]);g.restore()}
function craneLeg(g,far,hx,hy,fx,fy,u){const c=far?'#2e323c':'#3c4048',w=max(2,u*.95),kx=(hx+fx)/2-3-abs(fx-hx)*.12,ky=(hy+fy)/2;line(g,c,w,[hx,hy,kx,ky,fx,fy]);line(g,c,w,[fx-2,fy,fx+5,fy])}
function craneBody(g,u){
 oval(g,'#9aa8b4',0,-54,20,10,-.18);oval(g,'#c8d4dc',0,-55.5,20,9.4,-.18);oval(g,'#ffffff',1,-58,17.5,6.8,-.2);
 poly(g,'#16181e',[-8,-60,-22,-58,-34,-46,-31,-38,-26,-44,-24,-37,-19,-44,-15,-41,-12,-48]);poly(g,'#2e323c',[-10,-59,-21,-57,-28,-49,-16,-51]);
 for(let i=0;i<3;i++)line(g,'#c8d4dc',max(1,u*.5),[6-i*5,-61+i,0-i*5,-53+i])
}
const neckC=(g,p)=>{curve(g,'#2e323c',6.4,p);curve(g,'#16181e',5,p);curve(g,'#5a626e',1.5,p.map((v,i)=>i&1?v-.4:v-1.2))};
function craneArm(g,a,far){ // raised wing while dancing
 g.save();g.translate(far?5:-2,-60);g.rotate(a);const c=far?'#c8d4dc':'#ffffff';
 poly(g,'#16181e',[0,4,-12,-8,-26,-14,-30,-6,-22,2,-10,10]);poly(g,c,[6,2,2,-14,-6,-34,-16,-50,-20,-40,-24,-34,-22,-24,-24,-16,-12,-8,-4,6]);
 for(let i=0;i<4;i++)line(g,'#9aa8b4',1.4,[-3-i*3,-8-i*6,-14-i*2,-18-i*7]);g.restore()
}
def('crane',{w:104,h:138,ox:52,oy:134,pal:CR,solid:.32,draw(g,f,u){
 // 0-7 walk · 8-10 feed · 11 alert · 12-15 dance · 16 preen
 if(f<8){const ph=f/8*PI*2,s=11;craneLeg(g,true,3,-48,2-s*cos(ph),-max(0,-sin(ph))*9,u);craneLeg(g,false,-2,-48,s*cos(ph),-max(0,sin(ph))*9,u);const b=sin(ph*2)*1.5;neckC(g,[14,-60,28,-62,18,-80,24+b,-97]);craneBody(g,u);craneHead(g,25+b,-99,.1,u);return}
 if(f<11){craneLeg(g,true,3,-48,8,0,u);craneLeg(g,false,-2,-48,-6,0,u);const q=[-3,0,4][f-8];neckC(g,[14,-58,34,-64,38,-36,34+q,-15]);craneBody(g,u);craneHead(g,34+q,-12,1.25,u);return}
 if(f===11){craneLeg(g,true,3,-48,5,0,u);craneLeg(g,false,-2,-48,-3,0,u);neckC(g,[13,-60,24,-68,16,-86,20,-103]);craneBody(g,u);craneHead(g,21,-105,0,u);return}
 if(f===16){craneLeg(g,false,0,-48,0,0,u);line(g,'#2e323c',2,[3,-48,9,-34,1,-30]);neckC(g,[14,-60,30,-70,20,-92,2,-78]);craneBody(g,u);craneHead(g,0,-75,2.3,u);return}
 const q=f-12,hop=[0,10,13,4][q],a=[-.5,.05,.35,-.15][q];g.save();g.translate(0,-hop);
 craneArm(g,a+.25,true);
 craneLeg(g,true,3,-48,[8,14,16,9][q],[hop,-6,-10,hop][q],u);craneLeg(g,false,-2,-48,[-6,-4,-8,-5][q],[hop,-2,0,hop][q],u);
 neckC(g,q&1?[14,-60,28,-70,22,-88,32,-101]:[14,-60,26,-64,16,-84,20,-104]);craneBody(g,u);craneHead(g,q&1?34:21,q&1?-102:-105,q&1?-.75:-.35,u);craneArm(g,a-.15,false);g.restore()
}});
def('cranefly',{w:150,h:116,ox:74,oy:58,pal:CR,solid:.32,draw(g,f,u){
 const a=f/8*PI*2,lift=sin(a),fold=cos(a);
 const wing=far=>{const o=far?6:0,ex=-4-4*fold,ey=-lift*21,tx=-14-10*fold,ty=-lift*46+fold*8*(lift>0?1:-1),c=far?'#c8d4dc':'#ffffff';
  poly(g,'#16181e',[-6+o,0,-24+o,4,ex-22+o,ey+9,ex-14+o,ey+3,ex+o,ey+2]);
  poly(g,c,[13+o,-2,ex+11+o,ey-1,tx+8+o,ty-1,tx-2+o,ty,tx-10+o,ty+4,tx-9+o,ty+8*(lift>0?1:.4),ex-11+o,ey+4,-10+o,1]);
  poly(g,far?'#9aa8b4':'#c8d4dc',[-10+o,1,ex-11+o,ey+4,tx-9+o,ty+7,ex-2+o,ey+2,4+o,1]);
  for(let i=0;i<3;i++)line(g,'#5a626e',1.2,[tx-1-i*3+o,ty+1+i,tx-9-i*2+o,ty+5+i*2])};
 wing(true);line(g,'#16181e',2.4,[-18,1,-44,4,-66,5+lift]);line(g,'#3c4048',2,[-18,3,-44,7,-64,8+lift]);
 oval(g,'#c8d4dc',-2,1.4,20,6.4,.03);oval(g,'#ffffff',-1,-.6,19,5,.03);poly(g,'#c8d4dc',[-18,-3,-30,2,-18,5]);
 neckC(g,[14,-1,28,0,38,-3,52,-3]);craneHead(g,55,-3.4,.02,u);wing(false)
}});
// Mandarin ducks. Frames 0-3 drake, 4-7 hen; 8-15 in flight.
const MD='1e1c24 3a3444 6a5a5c 9a8878 c8b8a0 f6f0e0 e07820 ffa83c b43c20 2c6a5c 2f4f8c 7a3a6c d83030';
def('duck',{w:104,h:70,ox:50,oy:54,pal:MD,solid:.34,draw(g,f,u){
 const hen=f>3,q=f&3,b=[0,-1,0,1][q],hx=[27,29,30,28][q];
 if(hen){oval(g,'#3a3444',-4,-7,33,11);oval(g,'#6a5a5c',-5,-10+b*.3,32,12);oval(g,'#9a8878',-7,-14+b*.3,23,7);poly(g,'#6a5a5c',[-30,-12,-46,-20,-36,-6]);for(let i=0;i<12;i++)oval(g,'#c8b8a0',-20+i*4,-6-(i%3)*3,2,1.4);oval(g,'#f6f0e0',6,-2,14,3);line(g,'#2f4f8c',3,[-20,-9,-10,-8]);
  curve(g,'#6a5a5c',10,[20,-14,26,-20,hx-4,-24,hx-2,-30]);oval(g,'#6a5a5c',hx,-33,10,8.4);oval(g,'#9a8878',hx-3,-36,7,4.4);oval(g,'#f6f0e0',hx+2,-33,3,2.2);oval(g,'#1e1c24',hx+2,-33,1.7,1.7);poly(g,'#3a3444',[hx+8,-34,hx+17,-30,hx+8,-28])}
 else{oval(g,'#3a3444',-4,-7,33,11);oval(g,'#c8b8a0',-5,-8+b*.3,32,10);oval(g,'#f6f0e0',-3,-4,26,5);oval(g,'#7a3a6c',20,-12,12,10);line(g,'#f6f0e0',2.4,[12,-18,15,-5]);line(g,'#1e1c24',2,[9,-18,12,-5]);poly(g,'#1e1c24',[-28,-12,-46,-19,-34,-5]);oval(g,'#2c6a5c',-24,-14,12,5);
  poly(g,'#b43c20',[-22,-14,-20,-30,-8,-37,1,-28,4,-15]);poly(g,'#e07820',[-20,-15,-18,-29,-8,-35,-1,-27,1,-16]);poly(g,'#ffa83c',[-18,-20,-16,-29,-8,-34,-5,-28]);
  curve(g,'#e07820',12,[18,-14,25,-20,hx-6,-22,hx-4,-28]);for(let i=0;i<4;i++)line(g,'#b43c20',1.6,[hx-12+i*2,-24,hx-17+i*3,-13]);
  oval(g,'#b43c20',hx-3,-36,13,8.4);oval(g,'#f6f0e0',hx-1,-34,11,5.6);oval(g,'#2c6a5c',hx-1,-41,10,4.4);poly(g,'#2c6a5c',[hx-9,-42,hx-20,-34,hx-16,-28,hx-8,-37]);oval(g,'#e07820',hx+2,-29,7,4);oval(g,'#1e1c24',hx+4,-35,1.9,1.9);poly(g,'#d83030',[hx+9,-37,hx+20,-33,hx+9,-30])}
}});
def('duckfly',{w:110,h:84,ox:54,oy:44,pal:MD,solid:.34,draw(g,f,u){
 const a=(f&3)/4*PI*2+.6,l=sin(a),hen=f>3,m=hen?'#6a5a5c':'#e07820';
 poly(g,'#3a3444',[8,-4,-2,-l*30,-14,-l*36,-20,-l*22,-16,-2]);oval(g,'#c8b8a0',-2,2,26,9);oval(g,hen?'#9a8878':'#f6f0e0',0,5,22,5);poly(g,'#1e1c24',[-22,0,-42,-2,-24,8]);oval(g,hen?'#6a5a5c':'#7a3a6c',18,0,10,8);curve(g,m,9,[18,-1,26,-4,30,-5,36,-6]);oval(g,hen?'#6a5a5c':'#2c6a5c',39,-9,9,6.4);if(!hen)oval(g,'#f6f0e0',40,-6,7,3.4);poly(g,'#d83030',[46,-9,55,-6,46,-4]);oval(g,'#1e1c24',42,-9,1.6,1.6);
 poly(g,'#1e1c24',[10,0,0,-l*34,-16,-l*42,-24,-l*26,-18,2]);poly(g,'#6a5a5c',[9,-1,1,-l*30,-10,-l*36,-12,-l*18,-8,1]);line(g,'#2f4f8c',3,[-6,-l*9,-17,-l*14]);line(g,'#f6f0e0',1.6,[-5,-l*6,-17,-l*10])
}});
// Golden snub-nosed monkey, blue face. 0-1 sitting, 2 grooming, 3-8 walking.
const MK='2a1a18 5a3018 9a5420 d07c28 f0a840 ffd87c fff0c8 5a88b8 a8cce4 3a3a4c';
def('monkey',{w:116,h:104,ox:54,oy:100,pal:MK,draw(g,f,u){
 const face=(x,y)=>{oval(g,'#9a5420',x-2,y,16,15.5);oval(g,'#d07c28',x-3,y-2,14.5,13.5);oval(g,'#f0a840',x-4,y-6,11,8);poly(g,'#2a1a18',[x-10,y-14,x,y-18,x+7,y-13,x-2,y-11]);oval(g,'#5a88b8',x+4.5,y+1,9,9);oval(g,'#a8cce4',x+4,y,7.4,6.6);oval(g,'#2a1a18',x+1.6,y-1.4,1.7,1.9);oval(g,'#2a1a18',x+8,y-1.4,1.7,1.9);oval(g,'#fff0c8',x+5.4,y+6.6,5,3.4);line(g,'#5a3018',1.3,[x+3,y+6.8,x+8,y+6.4])};
 if(f<3){curve(g,'#5a3018',9,[-20,-6,-50,-2,-44,-34,-34,-40]);curve(g,'#d07c28',6,[-20,-7,-48,-4,-43,-33,-34,-39]);
  oval(g,'#9a5420',-4,-25,25,26);oval(g,'#d07c28',-7,-30,21,22);oval(g,'#f0a840',-12,-36,13,14);for(let i=0;i<9;i++)line(g,i&1?'#ffd87c':'#d07c28',1.5,[-24+i*2.4,-44+(i%4)*3,-27+i*2.7,-22+(i%3)*4]);oval(g,'#fff0c8',9,-24,9,14);
  line(g,'#5a3018',10,[-2,-7,20,-9,26,-2]);line(g,'#d07c28',7,[-2,-9,19,-10,25,-3]);line(g,'#2a1a18',4,[24,-1,32,-1]);
  if(f===2){line(g,'#9a5420',7,[6,-42,24,-32,22,-52]);line(g,'#f0a840',4.6,[5,-43,23,-33,21,-52])}else{line(g,'#9a5420',7.4,[6,-42,18,-24,24,-12]);line(g,'#f0a840',4.6,[5,-43,17,-25,23,-13])}
  face(f===1?9:5,-66);return}
 const ph=(f-3)/6*PI*2,leg=(x,p,far)=>{const s=sin(ph+p)*10,l=max(0,cos(ph+p))*6;line(g,far?'#5a3018':'#9a5420',9,[x,-34,x+s*.3+2,-18,x+s,-3-l]);if(!far)line(g,'#d07c28',5.4,[x-1,-34,x+s*.3+1,-18,x+s-1,-4-l]);line(g,'#2a1a18',4,[x+s,-l-1,x+s+6,-l-1])};
 leg(-20,2.6,true);leg(18,5.8,true);curve(g,'#5a3018',8,[-26,-44,-48,-56,-54,-30,-48,-14]);curve(g,'#d07c28',5,[-26,-45,-47,-56,-53,-30,-48,-16]);
 oval(g,'#9a5420',-2,-40,32,15);oval(g,'#d07c28',-4,-43,30,13);oval(g,'#f0a840',-8,-48,22,8);for(let i=0;i<8;i++)line(g,i&1?'#ffd87c':'#d07c28',1.5,[-26+i*4,-50+(i%3)*2,-30+i*4,-36+(i%3)*3]);leg(-24,0,false);leg(14,3.1,false);face(30,-54)
}});
// Red panda. 0-1 sitting, 2-7 walking.
def('redpanda',{w:140,h:84,ox:74,oy:80,pal:'1e1418 4a1c1a 8c3018 c0501e e87c34 ffb068 fff2dc d8c0a0 2c2024',draw(g,f,u){
 const ph=(f-2)/6*PI*2,sit=f<2;
 // ringed brush
 const tail=[];for(let i=0;i<=9;i++)tail.push([-34-i*(sit?2.4:3.4),(sit?-8:-34)-sin(i*.32)*(sit?26:8)]);tail.forEach(([x,y],i)=>{oval(g,i&1?'#8c3018':'#c0501e',x,y,8.4,8);oval(g,i&1?'#c0501e':'#ffb068',x-1,y-2.6,6,4)});oval(g,'#4a1c1a',tail[9][0]-3,tail[9][1],5.4,5.4);
 const leg=(x,p)=>{const s=sit?0:sin(ph+p)*8,l=sit?0:max(0,cos(ph+p))*5;line(g,'#2c2024',11,[x,-24,x+s*.4,-14,x+s,-4-l]);line(g,'#1e1418',7,[x+s-1,-3-l,x+s+6,-3-l])};
 if(sit){oval(g,'#8c3018',-10,-25,24,25);oval(g,'#c0501e',-13,-29,21,20);oval(g,'#e87c34',-17,-35,13,12);line(g,'#2c2024',12,[4,-30,14,-14,14,-4]);line(g,'#2c2024',11,[-14,-6,6,-4])}
 else{leg(-22,2.6);leg(20,5.8);oval(g,'#4a1c1a',-2,-26,34,12);oval(g,'#8c3018',-2,-32,34,14);oval(g,'#c0501e',-5,-36,31,11);oval(g,'#e87c34',-8,-40,23,6);leg(-26,0);leg(16,3.1)}
 const x=sit?14:38,y=sit?-55+f*2:-44;poly(g,'#fff2dc',[x-18,y-9,x-20,y-25,x-7,y-15]);poly(g,'#fff2dc',[x+8,y-14,x+18,y-23,x+17,y-7]);poly(g,'#8c3018',[x-15,y-11,x-17,y-20,x-9,y-14]);oval(g,'#8c3018',x-1,y,20,16);oval(g,'#e87c34',x-2,y-4,17,11);oval(g,'#ffb068',x-5,y-8,10,5);
 oval(g,'#fff2dc',x-13,y+3,6,5);oval(g,'#fff2dc',x+13,y+3,5,5);oval(g,'#fff2dc',x+3,y+7,9,6);oval(g,'#fff2dc',x-6,y-5,4,2.4);oval(g,'#fff2dc',x+10,y-5,3.6,2.4);poly(g,'#8c3018',[x-9,y+1,x-6,y+13,x-3,y+3]);oval(g,'#1e1418',x-5,y,2.4,2.5);oval(g,'#1e1418',x+9,y,2.3,2.5);oval(g,'#1e1418',x+4,y+4,3.2,2.2)
}});
// Sika deer. 0-7 running, 8 grazing, 9 alert; add 10 for a hind.
def('sika',{w:128,h:128,ox:60,oy:122,pal:'2a2220 523a2c 765238 946c48 b48c62 d4b890 ece2cc 3c2c28 a89070 dcc8a0',draw(g,f,u){
 const hind=f>9,q=f%10,ph=q/8*PI*2,run=q<8;
 const leg=(x,p,far,front)=>{const s=run?sin(ph+p)*21:0,l=run?max(0,cos(ph+p))*13:0,k=run?(front?5:-7):(front?1:-3),c=far?'#523a2c':'#765238';line(g,c,far?5:6,[x,-52,x+k+s*.35,-28-l*.4,x+s,-2-l]);if(!far)line(g,'#946c48',2.6,[x-1,-50,x+k-1+s*.35,-28-l*.4]);line(g,'#2a2220',4,[x+s,-3-l,x+s+2,-1-l])};
 const bob=run?sin(ph*1)*3:0;g.save();g.translate(0,bob);
 leg(-24,2.4,true,false);leg(20,.6,true,true);
 oval(g,'#523a2c',-3,-60,32,15);oval(g,'#765238',-3,-63,32,14);oval(g,'#946c48',-5,-67,29,10);oval(g,'#b48c62',-8,-71,20,5);poly(g,'#ece2cc',[-32,-72,-38,-62,-34,-52,-28,-58]);poly(g,'#2a2220',[-34,-70,-41,-62,-37,-56]);
 for(let i=0;i<17;i++)oval(g,'#ece2cc',-24+(i*7)%42,-72+F(i/6)*6+(i%3),2.3,1.9);oval(g,'#dcc8a0',2,-49,20,4);
 if(q===8){curve(g,'#765238',12,[22,-64,36,-58,42,-40,46,-22]);curve(g,'#946c48',7,[21,-66,34,-60,40,-42,44,-24]);oval(g,'#765238',49,-15,6.4,10,-.5);oval(g,'#b48c62',47,-17,4,7,-.5);oval(g,'#2a2220',54,-7,2.6,2.2);poly(g,'#765238',[43,-24,33,-32,36,-22]);if(!hind){line(g,'#a89070',2.8,[45,-24,56,-34,58,-48]);line(g,'#dcc8a0',2,[52,-31,62,-34])}}
 else{const y=q===9?-6:0;curve(g,'#765238',13,[20,-62,32,-66,32,-80,38,-92+y]);curve(g,'#946c48',8,[18,-65,29,-69,29,-82,36,-93+y]);curve(g,'#d4b890',3,[27,-60,36,-68,36,-78,41,-88+y]);oval(g,'#765238',45,-94+y,11,6.6,.2);oval(g,'#b48c62',43,-96+y,8,4.2,.2);oval(g,'#2a2220',54.5,-92+y,2.4,2.2);oval(g,'#2a2220',45,-96+y,1.8,1.8);poly(g,'#765238',[36,-98+y,25,-105+y,31,-94+y]);poly(g,'#d4b890',[34,-98+y,28,-102+y,31,-96+y]);
  if(!hind){curve(g,'#a89070',3,[38,-99+y,30,-112+y,36,-120+y,46,-122+y]);line(g,'#dcc8a0',2.4,[33,-108+y,42,-112+y]);curve(g,'#a89070',2.6,[42,-100+y,46,-108+y,52,-112+y,58,-112+y])}}
 leg(-28,0,false,false);leg(16,3.3,false,true);g.restore()
}});
// Fisherman on a bamboo raft with cormorants, four poling frames.
def('raft',{w:220,h:104,ox:108,oy:90,pal:'1a1c22 2e3440 4a5668 5e4422 8a6a34 b8944c e0c47c f6e6ae a06a48 d09a70 34506a 5c80a0 90b0c4 c88a30 ff8a2a ffd070 6a5a3c',glow:[14,15],draw(g,f,u){
 const q=[0,1,2,1][f&3],a=q*.5;
 for(let i=0;i<6;i++){const y=5-i*2.1;line(g,'#5e4422',3.4,[-96+i*2,y,86,y-.6,100,y-7]);line(g,i%2?'#b8944c':'#e0c47c',1.8,[-96+i*2,y-.7,86,y-1.3,100,y-7.6])}
 for(let x=-88;x<90;x+=22)line(g,'#5e4422',2.2,[x,7,x+8,-7]);
 const bird=(x,open)=>{line(g,'#1a1c22',2,[x,-7,x,-14]);oval(g,'#1a1c22',x-1,-22,6,10,.35);oval(g,'#2e3440',x-2.4,-24,3.4,7,.35);curve(g,'#1a1c22',4.4,[x+2,-29,x+8,-34,x+1,-38,x+5,-44]);line(g,'#c88a30',2,[x+6,-45,x+15,-43]);oval(g,'#1a1c22',x+5,-45,3,2.6);oval(g,'#f6e6ae',x+6,-42.6,1.6,1.2);if(open){poly(g,'#1a1c22',[x-2,-30,x-15,-42,x-24,-33,x-20,-18,x-12,-20,x-5,-14]);poly(g,'#4a5668',[x-4,-29,x-14,-38,x-20,-32,x-13,-26]);poly(g,'#1a1c22',[x+2,-30,x+15,-28,x+17,-14,x+8,-15])}};
 bird(-78,f===0||f===1);bird(-56,false);bird(74,f>1);
 // basket and lamp
 poly(g,'#5e4422',[-36,-5,-39,-19,-15,-19,-18,-5]);poly(g,'#b8944c',[-34,-6,-37,-18,-24,-18,-25,-6]);for(let y=-16;y<-6;y+=4)line(g,'#5e4422',1.2,[-37,y,-17,y]);oval(g,'#1a1c22',-27,-19,11.6,2.6);
 line(g,'#5e4422',2,[52,-6,52,-34,60,-38]);oval(g,'#ff8a2a',61,-30,4.4,5.4);oval(g,'#ffd070',60.4,-30,2.6,3.4);box(g,'#1a1c22',57.6,-37,6.6,2);
 // man
 const hx=30+a*9,hy=-50+q*7;line(g,'#5e4422',3,[hx-19,hy-46,hx+27,8]);line(g,'#e0c47c',1.4,[hx-19.6,hy-46,hx+26,7]);
 line(g,'#1a1c22',8,[4,-34,-3,-5]);line(g,'#2e3440',8,[10,-34,17,-5]);const l=6+q*4;
 poly(g,'#34506a',[-3,-32,17,-32,l+15,-66,l-6,-67]);poly(g,'#5c80a0',[-2,-33,9,-33,l+6,-66,l-5,-66]);poly(g,'#90b0c4',[0,-46,5,-46,l+1,-64,l-4,-64]);line(g,'#c88a30',2.6,[-2,-35,16,-35]);
 line(g,'#34506a',6,[l+11,-62,hx+2,hy+2]);line(g,'#5c80a0',6,[l-2,-62,hx-8,hy-18]);oval(g,'#d09a70',hx+3,hy+3,3,3);oval(g,'#d09a70',hx-8,hy-19,3,3);
 oval(g,'#a06a48',l+7,-73,7,7);oval(g,'#d09a70',l+8,-73,5.4,5);poly(g,'#f6e6ae',[l+5,-72,l+11,-72,l+8,-64]);poly(g,'#8a6a34',[l-13,-74,l+5,-88,l+25,-73,l+6,-71]);poly(g,'#e0c47c',[l-13,-74,l+5,-88,l+10,-84,l+4,-73]);poly(g,'#f6e6ae',[l-10,-75,l+4,-87,l,-75])
}});
// Hikers, four outfits of eight steps.
def('hiker',{w:60,h:108,ox:28,oy:104,pal:'20202a 3a3c4c 5a6078 c08a68 e8b890 b43028 e8583c 2c6a8c 58a8c8 c88a1c f8c840 3c6a44 78a860 f4ecdc 6a4a34 8a4a6c',draw(g,f,u){
 const [a,b,p]=[['#b43028','#e8583c','#2c6a8c'],['#2c6a8c','#58a8c8','#c88a1c'],['#c88a1c','#f8c840','#8a4a6c'],['#3c6a44','#78a860','#b43028']][F(f/8)&3],ph=(f&7)/8*PI*2,s=sin(ph)*12;
 line(g,'#20202a',7.4,[-1,-46,-3-s*.5,-24,-4-s,-3]);line(g,'#3a3c4c',7.4,[2,-46,4+s*.5,-24,3+s,-3]);box(g,'#6a4a34',-7-s,-4,11,4);box(g,'#6a4a34',0+s,-4,11,4);
 box(g,p,-19,-80,12,28);oval(g,p,-14,-66,8,15);box(g,'#f4ecdc',-18,-70,6,2.4);
 poly(g,a,[-10,-82,10,-82,11,-44,-11,-44]);poly(g,b,[-9,-81,3,-81,2,-46,-10,-46]);line(g,a,6,[6,-77,12+s*.5,-62,20+s*.3,-54]);line(g,'#5a6078',2,[20+s*.3,-58,16+s,-2]);oval(g,'#e8b890',20+s*.3,-54,3,3);
 oval(g,'#c08a68',2,-92,8,8.4);oval(g,'#e8b890',3.4,-92,6.4,6.8);oval(g,p,1,-97,9.4,5.4);line(g,p,3,[2,-97,14,-96]);oval(g,'#20202a',7,-92,1.2,1.4)
}});
// Overhanging branch and floating leaves.
def('leaf',{w:22,h:20,ox:11,oy:11,pal:'6a3428 9a5038 bc7450 8a7434 b8a050 d4c47c',solid:.3,draw(g,f,u){
 const k=f&3;g.rotate(F(f/4)*.8);if(k<2){const c=k?['#9a5038','#bc7450']:['#6a3428','#9a5038'];for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.95;poly(g,c[0],[cos(a+.5)*2.6,sin(a+.5)*2,cos(a)*10,sin(a)*7,cos(a-.5)*2.6,sin(a-.5)*2])}oval(g,c[1],0,-1,3.6,2.4);line(g,c[0],1.4,[0,0,1,8])}
 else{const c=k===2?['#8a7434','#b8a050']:['#b8a050','#d4c47c'];poly(g,c[0],[0,6,-9,-3,-4,-6,0,-3,4,-6,9,-3]);poly(g,c[1],[0,4,-7,-3,-3,-5,0,-2,1,-3]);line(g,c[0],1.4,[0,5,1,9])}
}});

// ================================================================ world layout
// Ten ridges run along the flight path. Each carries a stretch of wall on its crest.
const D=[150,480,1000,1800,3200,5400,9000,15000,25000,37500],CREST=[8,20,50,126,262,470,800,1080,1300,1150],KN=D.length;
const EX=[1,1.35,1.85,2.5,3.7,5.6,8.6,13,21,32]; // far walls are drawn larger than life
const valley=d=>d<300?1:1+.03*min(d-300,3600)+.008*max(0,min(d-3800,20000));
const gapAt=(x,q)=>{const P=560,i=F(x/P),c=(i+.5+.22*(rand(i*7+3)-.5))*P,hw=40+26*rand(i*11+5);q&&(q.i=i,q.x=c,q.hw=hw);return sm(1.35,.55,abs(x-c)/hw)};
const wallD=(k,x)=>k?D[k]*(1+.16*n(x,k*1700+300,D[k]*.85)+.105*n(x,k*3100+90,D[k]*.27)+.022*n(x,k*500+7,D[k]*.10)):150+20*n(x,71,210)+6*n(x,19,60);
const soft=v=>v<3?1+2*Math.exp((v-3)/2):v; // the wall dips to the meadow but never drowns by chance
const crest0=x=>{const g=gapAt(x),sink=rand(F(x/560)*13+1)<.4?-5.4:-1.2;return mix(soft(4.6+9.5*n(x,33,170)+4.6*n(x,88,56)),sink,g)};
const crestK=(k,x)=>k?valley(D[k])+CREST[k]*(.94+.50*n(x,k*700+100,D[k]*.62)+.24*n(x,k*1100+50,D[k]*.21)+.10*(1-2.2*abs(n(x,k*900+20,D[k]*.11)))):crest0(x);
const shoreAt=x=>80+10*n(x,5,74)+3.5*n(x,9,19);
// Results of the last height() call: ridge index, closeness to its crest, spur closeness.
let hK=0,hP=0,hLake=0;
function spurAt(k,x,d){ // cross ridge joining ridge k with k+1; returns closeness 0..1
 const L=1.5*D[k],c=F(x/L),s=c*613+k*97;if(rand(s)<.22)return 0;
 const xs=(c+.32+.36*rand(s+1))*L+.13*D[k]*n(d,s*17,D[k]*.34);return 1-abs(x-xs)/(.20*D[k])
}
function ridges(x,d){
 let k=0;while(k<KN-1&&d>=D[k+1])k++;
 const D0=D[k],V=valley(d);let e=V,best=0;hK=k;
 const rib=1-2.2*abs(n(x+d*.35,d,D0*.17)),rib2=1-2.1*abs(n(x-d*.2,d*1.2,D0*.062)),rib3=d>620?1-2.2*abs(n(x+d*.5,d*.8,D0*.034)):0,er=.60*rib+.31*rib2+.13*rib3;
 for(let j=max(1,k);j<=min(KN-1,k+1);j++){
  const W=wallD(j,x),u=(d-W)/D[j],r=1-(u<0?-u/.30:u/.36);if(r<=0)continue;
  // Spurs and ravines run down from the crest, so the foot is never a clean line.
  const p=sat(r+(1-r)*r*1.55*er),v=V+(crestK(j,x)-V)*p**1.12;
  if(v>e)e=v;if(p>best){best=p;hK=j}
 }
 if(k>=1&&k<KN-1){
  const q=spurAt(k,x,d);
  if(q>0){const a=sat((d-D0)/(D[k+1]-D0)),lv=V+(mix(CREST[k],CREST[k+1],a))*(.78-.42*sin(PI*a))*(1+.25*n(x,d,D0*.3)),p=sat(q+(1-q)*q*1.3*er),v=V+(lv-V)*p**1.15;if(v>e)e=v;if(p*.8>best)best=p*.8}
 }
 hP=best;
 const foot=1-best;e+=foot*foot*(V*.05)*(1+n(x,d,D0*.12));
 return e
}
function near0(x,d){
 const g=gapAt(x),W=wallD(0,x),s=shoreAt(x),c=crest0(x),u=d-W,p=sat(1-(u<0?-u/44:u/58));
 let land=2.7*sm(-4,5,d-s)-1.4;                        // beach and meadow
 if(d>W+14)land-=3*sm(20,50,u)*sm(.1,.5,n(x,41,300)); // quiet water behind the wall
 land-=g*3.4;
 const q=p*p*(3-2*p);let e=land+(c-land)*q+(1-q)*q*2.2*n(x,d,17);
 hK=0;hP=p;
 if(d>200){const r=ridges(x,d),hp=hP;e=mix(e,r,sm(236,272,d+25*n(x,3,95)+8*n(x,8,23)));if(d>280)hP=hp,hK=1;else hP=p,hK=0}
 return e
}
// ---------------------------------------------------------------- beyond the mountains
const sideAt=(x,d)=>x-(34000-56000*sm(46000,88000,d))+17000*n(x,d,52000)+7600*n(x,d,17000)+2600*n(x,d,5200); // <0 mountains and plateau, >0 plain
const crag=(x,d)=>{const a=1-abs(n(x+d*.3,d,14500)*2.1),b=1-abs(n(x,d*1.15,6200)*2.1),c=1-abs(n(x-d*.2,d,2600)*2);return sat(.5*a+.33*b+.17*c)};
function seaAt(x,d){
 if(d<140000)return 0;
 const bay=((x-52000)/118000)**2+((d-222000)/52000)**2+.44*n(x,d,64000)+.17*n(x,d,17000)+.06*n(x,d,5200);
 const outer=(415000+42000*n(x,3,95000)+13000*n(x,8,26000)+4000*n(x,2,8000)-d)/60000+.30;
 return 1-min(bay,outer)                                // >0 water
}
let farKind=0,farVal=0;
function farLand(x,d){
 const q=sideAt(x,d),belt=27000+.07*(d-36000),m=sm(4000,-9000,q)*(1-sm(belt*.8,belt*1.3,-q)),p=sm(belt*.75,belt*1.35,-q);
 const s=seaAt(x,d);
 farKind=0;farVal=q;
 if(s>0){farKind=3;farVal=s;return 0}
 const c=m>.02?crag(x,d):0,coast=sm(0,-.16,s);
 let e=45+m*(150+1500*c*c)*coast+p*(1180+170*n(x,d,21000)+60*n(x,d,6000));
 const jag=.16*n(x,d,2600)+.10*n(x,d,1100);farKind=p+jag>.5?2:m+jag>.34?1:0;if(farKind===1)farVal=c;return e
}
function height(x,d){
 hLake=0;
 if(d<306)return near0(x,d);
 let e=d<58000?ridges(x,d):0;const far=d>36000?sm(38000,50000,d+4200*n(x,d,15000)):0;
 if(d<14000){ // reservoirs flood some of the valley floors
  const lk=hP+.16*n(x,d,D[hK]*.21)-.62*n(x,d*.6+hK*900,D[hK]*1.1)+.24;
  if(lk<.10){hLake=1;const V=valley(d);e=V+(e-V)*.12}else if(lk<.2){const V=valley(d);e=V+(e-V)*sm(.06,.2,lk)}
 }
 if(far>0){const v=farLand(x,d);e=mix(e,v,far);if(far<.5)farKind=-1;else hP=0}else farKind=-1;
 return e
}

// Materials ------------------------------------------------------------ dark / middle / light
const MAT={},ramp=[];
('water 08283a 11485f 5c98a8,crim 3a2c2a 6c5042 a48a6c,maple 3c2a24 74503c ac8662,oak 40331f 7c653e b8a068,gold 464028 867a48 beb27c,lime 2c3626 5a673f 98a26a,pine 162a2c 2f4a42 688668,russ 34302c 645a4c 9c907a,'+
 'grass 3c4028 777a48 b2ae72,litter 42331f 7c6440 b69c68,pebble 4a4a46 8c8674 c8c2aa,rock 303a48 5f6b76 9ca6aa,rock2 403e3e 7c766c bcb4a0,'+
 'brick 363a44 86878a dedac8,brickS 20242e 5c606a a8a69c,block 3a3e46 8c8c88 dad6c6,walk 45444a a49e90 ece6d2,moss 2c3628 5c683e 98a062,'+
 'corn 584c2c 9a8850 ccb980,stub 524833 907e5c c4b28a,green 2c4232 566e4c 8a9e70,plough 3a322c 68594c 9c8a74,road 5a5044 a89a7c dccfae,roof 24303a 566874 9cb0b8,plaster 625a50 c0b8a4 ece6d4,'+
 'lake 123c52 20597a 6496ac,step 565038 968c64 c8be92,ochre 54443a 8c7458 c0a884,dune 7a6848 bca678 e4d4ac,wheat 545038 988e60 c8be90,city 4a5058 90949a d0d2ce,block2 30363e 6a747c acb2b2,park 28402e 4e6a48 86986a,'+
 'sea 0c3048 1b5676 5c94b0,shoal 1c506a 44849c 94bcc0,silt 545440 948c6a c8c09a,river 5c4a34 9c865c ccb88c,lamp 4a5058 90949a d0d2ce,ivy 46302a 74503e a47c5e,dark 1a1e26 2a2e38 444a54,mist 8ca0ac bcccd2 eef2f0,lacq 3c2222 7c4036 b87860'
).split(',').forEach((q,i)=>{const [a,...c]=q.split(' ');MAT[a]=i;ramp.push(c.map(v=>parseInt(v,16)))});
const M=ramp.length,FOG=32,lut=new Uint32Array(FOG*M*16);
const mid3=(q,l,s)=>{const v=l/15*2,i=v<1?0:1,a=ramp[q][i]>>s&255,b=ramp[q][i+1]>>s&255;return a+(b-a)*(v-i)};
let paintKey=-1,lamp=light({});const airInk=[0,0,0];
function paint(sky){
 lamp=light(sky);
 if(lamp.key===paintKey)return;paintKey=lamp.key;inks.clear();
 const {dusk,cover,night}=lamp;airInk[0]=190+44*dusk-22*cover;airInk[1]=208-32*dusk-14*cover;airInk[2]=222-46*dusk-6*cover;
 for(let q=0;q<FOG;q++)for(let m=0;m<M;m++)for(let k=0;k<16;k++){
  const a=q/(FOG-1),ch=(s,i)=>lamp.channel(mid3(m,k,s)*(1-a)+airInk[i]*a,i);
  let c=[ch(16,0),ch(8,1),ch(0,2)];
  if(m===MAT.lamp&&night>.3){const g=sat((night-.3)*2)*(1-a*.75),v=[255,196+k*3,96+k*7];c=c.map((o,i)=>o+(v[i]-o)*g*(k>4?1:.35))}
  lut[q*M*16+m*16+k]=abgr(...c)
 }
}
// Which tree grows where: 16 crown lots per kind of forest.
const lots=s=>s.split(' ').map(q=>MAT[q]);
const FOREST=[ // 64 pine, 65 olive, 66 ochre, 67 rust, 68 old gold, 69 crest, 70 rock, 71 meadow
 'pine pine pine pine pine pine pine lime pine pine pine pine pine pine lime pine',
 'lime lime lime lime lime pine lime lime lime oak lime lime lime lime lime gold',
 'oak oak oak oak oak lime oak oak oak russ oak oak oak gold oak oak',
 'maple maple maple maple oak maple maple crim maple maple maple oak maple maple crim maple',
 'gold gold gold gold gold oak gold gold gold gold lime gold gold gold oak gold',
 'pine russ pine pine russ pine rock pine pine russ pine pine rock pine russ pine',
 'rock rock rock rock rock rock2 rock rock rock rock rock2 rock rock pine rock rock',
 'grass grass grass litter grass grass grass grass litter grass grass grass grass grass litter grass'].map(lots);

// Whole hillsides share one family of colour: dark pine on the crests and in cold hollows,
// olive and ochre on the slopes, rust in a few folds.
function regionOf(x,d,p,b){
 const q=K.lod(x+9000,d*1.15,.62,110)+.16*b,hh=p+.22*K.lod(x-3000,d,.3,60)+.06*b;
 return hh>.80||q<-.34?64:q<.04?65:q<.38?66:q<.58?67:68
}
// ================================================================ canopy texture
// High nibble: crown lot, low nibble: tone. Crowns lit from the upper left.
const TS=512;let canopy=null,bricks=null,courses=null,blocks=null;
function bakeTextures(){
 canopy=new Uint8Array(TS*TS);const cell=4.3,N=F(TS/cell),st=TS/N,pt=[];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)pt.push((i+.5+(rand(i*53+j*911)-.5)*.8)*st,(j+.5+(rand(i*71+j*331+9)-.5)*.8)*st,.8+.45*rand(i*17+j*19+3),F(rand(i*29+j*577+1)*16));
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){
  const cj=F(y/st),ci=F(x/st);let a=1e9,b=1e9,ax=0,ay=0,id_=0;
  for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){
   const q=(mod(j,N)*N+mod(i,N))*4,px=pt[q]+(i-mod(i,N))*st,py=pt[q+1]+(j-mod(j,N))*st,dx=x-px,dy=y-py,e=sqrt(dx*dx+dy*dy)/pt[q+2];
   if(e<a){b=a;a=e;ax=dx;ay=dy;id_=pt[q+3]}else if(e<b)b=e}
  const gap=b-a,r=rand(x*31+y*977),tone=7.9-(ax*1.0+ay*1.2)+(r-.5)*2.2-(gap<.8?2.2:0);
  canopy[y*TS+x]=id_<<4|max(0,min(15,R(tone)))
 }
 // Brickwork 128 x 64 texels, 16 texels per metre of course, plus big foundation blocks.
 bricks=new Int8Array(128*64);courses=new Int8Array(128*64);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const j=y>>1,o=(j&1)*2,i=mod((x+o)>>2,32),q=rand(i*131+j*977+5);courses[y*128+x]=R((q-.5)*(q>.9||q<.08?6:3)+(y&1?0:-1.1)+((x+o)&3?0:-1.3))}blocks=new Int8Array(128*64);
 for(const [t,bw,bh,s] of [[bricks,8,4,7],[blocks,16,8,9]])for(let y=0;y<64;y++)for(let x=0;x<128;x++){
  const j=F(y/bh),o=(j&1)*bw/2,i=mod(F((x+o)/bw),128/bw),r=rand(i*131+j*977+s),u=(x+o)%bw,v=y%bh;
  t[y*128+x]=R((r-.5)*(r>.88||r<.08?6:2.8)+(v===0||u===0?-2.4:0)+(v===bh-1&&r>.5?1.2:0))
 }
}

// ================================================================ terrain strips
const rows=[];
for(let d=52;d<690000;d+=d<306?.9+d*.0046:d<700?d*.0068:d<42000?d*.0082:d*.0098)rows.push({d,dx:max(.3,d/450),lo:1,hi:0,peak:0});
const upper=d=>d<290?24:min(2600,.24*d+60); // nothing rises above this
const N1=1024;
let sTone=0,sMat=0;
function surfaceAt(x,d,e,gx,gd,r){
 // material < 64 plain ramp, >= 64 forest mix
 const a=K.lod(x,d,.30,40),b=K.lod(x+77,d,.055,9),boost=1+.8*sm(300,900,d)+.7*sm(1200,7000,d)+2.4*sm(22000,60000,d),lit=(-gx*1.9+gd*.55)*boost-.10,st=abs(gx)+abs(gd);
 let l=7.4+(d<306?4.4:6.6)*lit/(.42+abs(lit))+.8*b,m;
 if(d<306&&hK===0){
  if(e<=.02)m=MAT.water;
  else if(e<.42+.3*b)m=MAT.pebble;
  else m=n(x,d,33)+.5*n(x+500,d,12)+.35*n(x,d,3.1)>.16?MAT.litter:n(x+90,d,9)+.6*n(x,d,2.4)>.42?MAT.moss:MAT.grass;l+=.9*n(x,d,2.2)+.6
 }else if(farKind<0||farKind===1&&d<46000){
  const p=hP;
  if(hLake){m=MAT.lake;l=7+2*b+1.6*a}
  else{
      const valleyLand=p<.27+.09*b&&d<30000&&d>560+120*a;
   if(valleyLand&&st<.42+.1*b&&K.lod(x-5000,d,.5,80)>-.22+.2*a){
    // terraces follow the contour lines
    const step=max(3.5,d*.006),c=e/step+.45*b,i=F(c),fr=c-i,s=rand(i*37+F(K.lod(x+300,d,.13,18)*3.4)*211);
    m=[MAT.corn,MAT.stub,MAT.green,MAT.corn,MAT.plough,MAT.stub][F(s*6)];l=fr<.22?4.6:8.6+1.4*a+(fr>.85?2:0)
   }else{
    m=d<620+120*a&&p<.24+.08*b?(b+.4*a>.42?MAT.litter:MAT.grass):d>1700&&(p+.12*b+.16*a>1.08-.13*sm(2000,9000,d)||st>2.2+.5*b&&p>.6)?70:p>.95?69:regionOf(x,d,p,b);l+=3*(p-.42)-(d>560&&lit<-.25?1.3:0)
   }
   if(d>300&&d<16000&&abs(p-.30-.03*a)<.009+.004*(d<1500))m=MAT.road,l=9.5
  }
 }else if(farKind===3){
  const s=farVal;m=s<.06+.05*b?MAT.shoal:MAT.sea;l=6.6+1.5*a+.8*b;
  const p=((x-60000)/42000)**2+((d-176000)/17000)**2+.5*a+.25*b;if(p<.8)m=p<.42?MAT.silt:MAT.shoal
 }else if(farKind===1){
  const c=farVal,q=a+.6*b,q0=abs(sideAt(x,d)+12500);m=c>.78+.10*b?70:c>.50+.10*b?69:q<-.10?64:q<.32?65:q<.6?66:67;l+=2.2*(c-.4);if(q0<300+d*.0011&&b>-.55)m=MAT.brick,l=11.5+b
 }else if(farKind===2){
  const q=a+.45*b,o=n(x,d,46000)+.35*a;m=o>.46?MAT.dune:q>.22?MAT.ochre:q>-.5?MAT.step:MAT.russ;l+=.8;
  if(abs(n(x,d,23000)+.2*n(x,d,6000))<.018)m=MAT.lake
 }else{
  // the plain: parcels, towns, the capital with its ring roads, the Yellow River
  const w1=x+2600*n(x,d,9000),w2=d+3600*n(x+900,d,11000),pz=1500+d*.012;
  const ps=2**F(Math.log2(pz)),par=rand(F(w1/ps)*131+F(w2/(ps*1.7))*977),q=a*.5+.35*b+par-.5;
  m=q>.34?MAT.corn:q>.08?MAT.wheat:q>-.10?MAT.green:q>-.34?MAT.stub:MAT.plough;l=8+1.2*b;
  const cx=x-15000,cd=(d-93000)*.86,rr=(cx*cx*cx*cx+cd*cd*cd*cd)**.25,rim=15500+3800*n(x,d,8000)+1500*n(x,d,2600);
  if(rr<rim){
   const k=rr/2600+.10*b,fr=k-F(k);const bl=n(x,d,1500)+.5*n(x,d,520);m=fr<.13?MAT.road:bl<-.52?MAT.park:bl>.02?MAT.city:MAT.block2;l=7+1.6*(r-.5)+2*b;
   if(r>.84&&fr>=.13)m=MAT.lamp;if(abs(cx)<700&&abs(cd)<1900)m=MAT.oak,l=9
  }else{
   const t=n(x+4000,d,17000)+.35*n(x,d,4200);if(t>.60&&r>.35){m=r>.8?MAT.lamp:MAT.city;l=8+3*(r-.6)}
   const rd=166000-(x-40000)*.18+11000*n(x,200,38000)+3500*n(x,40,11000),off=abs(d-rd);
   if(d>120000&&x>30000&&off<1500+d*.004){m=MAT.river;l=9+a}else if(d>120000&&x>30000&&off<6500&&q>-.2)m=MAT.green;
   const rv=n(x*.7+d*.35,d*.5,24000);if(d<175000&&abs(rv)<.012)m=MAT.lake
  }
 }
 if(farKind>=0&&farKind<3&&seaAt(x,d)>-.045&&d>140000)m=MAT.stub,l=9;
 sMat=m;sTone=max(0,min(15,R(l)))
}
let line0=new Float32Array(N1+8);
function fill(row,a,b){
 // heights first, then shading from neighbours
 const {d,dx}=row,st=max(1.2,d*.009);
 let e0=height((a-1)*dx,d),e1=height(a*dx,d),k1=hK,p1=hP,l1=hLake,f1=farKind,v1=farVal;
 for(let i=a;i<=b;i++){
  const x=i*dx,e2=height((i+1)*dx,d),k2=hK,p2=hP,l2=hLake,f2=farKind,v2=farVal;
  const gd=d<140000||f1!==3?(height(x,d+st)-e1)/st:0,gx=d<306?(e2-e0)/(2*dx):(height(x+st,d)-e1)/st;
  hK=k1;hP=p1;hLake=l1;farKind=f1;farVal=v1;const r=rand(i*7+R(d*31));
  surfaceAt(x,d,e1,gx,gd,r);
  const p=i&N1-1;row.height[p]=e1;row.mat[p]=sMat;row.tone[p]=sTone;if(e1>row.peak)row.peak=e1;
  e0=e1;e1=e2;k1=k2;p1=p2;l1=l2;f1=f2;v1=v2
 }
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(N1);r.mat=new Uint8Array(N1);r.tone=new Uint8Array(N1)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1;r.peak=0}
 if(lo<r.lo)fill(r,lo,r.lo-1);if(hi>r.hi)fill(r,r.hi+1,hi);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=N1){if(lo===r.lo)r.hi=lo+N1-1;else r.lo=hi-N1+1}
}

// ================================================================ frame buffers
let w=0,h=0,buf,g,img,pix,zb,edge,edge0,mask,maskPix,maskImg,refl,reflImg,reflPix,reflZ,air_,airPix,airImg,front,frontImg,frontPix,turn,mirror,silhouettes=[];
let z=0,t=0,X=0,sky={},we={},eye=2,mid=0,f=1,clock=0,live=false,wasPlaying=false,air=()=>0,half=0;
const cuts=[310,700,1300,2400,4200,7600,13000,24000,40000,84000,140000,240000];
function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
function clipClouds(c,W,H,k){
 const e=silhouettes[k];if(!e)return;
 c.beginPath();c.moveTo(0,0);
 for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}
 c.lineTo(W,0);c.closePath();c.clip()
}
function resize(W,H){
 const nw=min(840,max(1,R(320*W/H)));if(nw===w)return;
 w=nw;h=320;half=w*.5;
 const make=()=>{const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=false;return c};
 const layer=()=>{const c=make(),i=c.getContext('2d').createImageData(w,h);return [c,i,new Uint32Array(i.data.buffer)]};
 [buf,img,pix]=layer();g=buf.getContext('2d');[mask,maskImg,maskPix]=layer();[refl,reflImg,reflPix]=layer();[air_,airImg,airPix]=layer();[front,frontImg,frontPix]=layer();
 zb=new Float32Array(w*h);reflZ=new Float32Array(w*h);turn=make();mirror=make();
 edge=new Int32Array(w);edge0=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w));cols=[0,1].map(()=>({y:new Float32Array(w),u:new Float32Array(w),k:new Float32Array(w),T:new Float32Array(w),s:new Float32Array(w),o:new Float32Array(w),b:new Float32Array(w)}))
}
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
let mistOn=0,lowAir=0,upAir=0;
// Morning mist: depth of haze added at height e above the valley floor.
function mistAt(x,d){return (.62+.6*n(x-t*1.6,d,max(60,260))+.3*n(x+t*2.2,d*2,90))}
// Autumn haze keeps ridge apart from ridge while we fly low.
const haze=d=>lowAir*(.12*sm(190,900,d)+.23*sm(700,5200,d));
function fogOf(d,e,x=0){const m=mistOn*sm(150,900,d)*max(0,1-max(0,e-valley(d)*.96)/(5+d*.026))*.9*sat(.62+.7*n(x-t*1.6,d,260));return sat(air(d)*.92+haze(d)+.03*sm(9000,60000,d)+upAir*sm(6000,60000,d)+m)}
function raster(s){
 pix.fill(0);zb.fill(1e9);edge.fill(h);
 const limit=WindWorld.horizon(eye)+WindWorld.horizon(2600);let cut=0,maxEdge=h;
 const mistX=new Float32Array((w>>4)+3);
 let ri=0;for(const row of rows){
  const d=row.d;if(d>limit)break;ri++;if(z<260&&d>3600&&ri%(d>7000?4:2))continue; // edge-on, half the strips tell the same story
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  const k=f/d,lat=d/(diam*f),base=mid+eye*k+f*d/diam;
  if(base-upper(d)*k>h+1||base-upper(d)*k>maxEdge)continue;
  const dx=row.dx,step=1/(dx*k),start=X/dx-half*step;load(row,F(start)-2,C(start+w*step)+2);
  if(base-row.peak*k>maxEdge+1)continue;
  const ht=row.height,mt=row.mat,tn=row.tone,fb=31*sat(air(d)*.92+haze(d)+.03*sm(9000,60000,d)+upAir*sm(6000,60000,d));
  const ts=d<306?.17:d<700?.42:1.05*2**F(Math.log2(d/680)+.5+((R(d*7)&3)-1.5)*.10),tv=1/ts,vRow=d*.62*tv,V=valley(d)*.96,mh=31*mistOn*sm(150,900,d)*.9,mk=1/(5+d*.026);
  const misty=mh>.3&&d<26000;if(misty)for(let i=0;i<mistX.length;i++)mistX[i]=sat(.62+.7*n(X+(i*16-half)/k-t*1.6,d,260))*mh;
  const under=d<700&&d>=306?-1:0,rough=d<306?.7:d<1500?.6:d<9000?.42:.30,lush=d<700?.55:d<3000?.42:.30,few=d>1500?0:d>560?7:15;let worst=0;
  const yp=base-(row.peak+ts*4)*k;
  for(let x=0;x<w;x++){
   if(yp>=edge[x]){if(edge[x]>worst)worst=edge[x];continue}
   const q=start+x*step,i=F(q),a=q-i,p=(a>.5?i+1:i)&N1-1,e0=ht[i&N1-1];let e=e0+(ht[(i+1)&N1-1]-e0)*a;
   const m=mt[p],b=base+lat*(x-half)*(x-half);let end=edge[x];
   if(!m){const y=max(0,R(b));if(y<end)edge[x]=end=y;if(end>worst)worst=end;continue}
   const wx=q*dx;
   if(m>63&&d<6000&&d>306){const c=canopy[(F((d*.9)*tv)&TS-1)*TS+(F(wx*tv)&TS-1)]&15;e+=ts*(c-5)*.34} // bushy tree line
   const top=max(0,R(b-e*k));
   if(top<end){
    const tone=tn[p]-7+(m>63?under:0),tx=F(wx*tv)&TS-1,mx=misty?mistX[x>>4]+(mistX[(x>>4)+1]-mistX[x>>4])*((x&15)/16):0,lots=m>63?FOREST[m-64]:null;
    const stop=min(end,h),tall=stop-top>3&&d<30000,bx=F(wx*tv*.21)&TS-1;
    for(let y=top,o=y*w+x;y<stop;y++,o+=w){
     const ey=(b-y)/k,c=canopy[(F(ey*tv+vRow)&TS-1)*TS+tx];
     let fg=fb;if(misty){const v=1-(ey-V)*mk;if(v>0)fg+=mx*(v>1?1:v)}
     const ton=tall?tone+((((canopy[(F((ey*tv+vRow)*.34)&TS-1)*TS+bx]&15)-7)*.6)|0):tone; // steep faces get blotches, never columns
     let fi=(fg+BAY[(y&3)<<2|x&3])|0;if(fi>31)fi=31;
     let v;if(lots){v=ton+7+(((c&15)-7)*lush+.5|0);if(v<0)v=0;else if(v>15)v=15;pix[o]=lut[(fi*M+lots[c>>4&few])*16+v]}
     else{v=(ton+7+((c&15)-7)*rough*.45+.5)|0;if(v<0)v=0;else if(v>15)v=15;pix[o]=lut[(fi*M+m)*16+v]}
     zb[o]=d
    }
    edge[x]=end=top
   }
   if(end>worst)worst=end
  }
  maxEdge=worst
 }
 // Close the seam between the last strip and the painted atmosphere.
 if(z>1500)for(let x=0;x<w;x++)if(edge[x]>0){const o=--edge[x]*w+x;pix[o]=lut[(30*M+MAT.mist)*16+8];zb[o]=6e5}
 while(cut<cuts.length)silhouettes[cut++].set(edge);
 edge0.set(edge)
}

// ================================================================ the wall
// Geometry along the crest: near and far edge of the walkway per screen column.
let cols=null;const HW=3.1,WH=6.4;
const exOf=k=>k<4?EX[k]:1.9+(EX[k]-1.9)*(.42+.58*sm(250,1400,z)); // far walls stay slender while we are low
const hasWall=(k,x)=>k<2||n(x,k*4100+70,D[k]*.9)>-.50;
const wallPts=D.map(()=>({x:new Float64Array(1024).fill(NaN),d:new Float32Array(1024),e:new Float32Array(1024)}));
function wallPoint(k,i,st){
 const q=wallPts[k],p=i&1023,x=i*st;if(q.x[p]!==x){q.x[p]=x;q.d[p]=wallD(k,x);q.e[p]=crestK(k,x)}return p
}
function occlude(x,y,d){for(let k=cuts.length-1;k>=0&&cuts[k]>d;k--)if(silhouettes[k][x]>y)silhouettes[k][x]=max(0,y)}
function drawWall(k){
 const Dk=D[k],E=exOf(k),kk=f/Dk;
 if(mid+eye*kk-(valley(Dk)+CREST[k]*1.75+WH*E*2)*kk>h||WH*E*kk<1.1)return;
 const st=k?Dk/230:.8,reach=half*Dk*1.3/f+Dk*.1+st*3,i0=F((X-reach)/st),i1=C((X+reach)/st),q=wallPts[k];
 for(const c of cols)c.k.fill(0);
 // project both edges into column arrays
 for(let i=i0;i<=i1+1;i++){wallPoint(k,i,st)}
 for(let s=0;s<2;s++){
  const c=cols[s],sg=s?1:-1;let px=-1e9,pk=0,pT=0,pu=0,pb=0,po=0;
  for(let i=i0+1;i<=i1;i++){
   const p=i&1023,a=(i-1)&1023,b=(i+1)&1023,td=q.d[b]-q.d[a],tx=2*st,len=sqrt(td*td+tx*tx),o=td/len;
   const xx=i*st-o*sg*HW*E,dd=q.d[p]+tx/len*sg*HW*E,kd=f/dd,sx=half+(xx-X)*kd,T=q.e[p]+WH*E,slope=(q.e[b]-q.e[a])/tx,bb=mid+eye*kd+dd*f/diam;
   if(px>-1e8&&sx>px&&sx>=0&&px<w)for(let x=max(0,C(px));x<=min(w-1,F(sx));x++){
    const v=(x-px)/(sx-px);c.k[x]=mix(pk,kd,v);c.T[x]=mix(pT,T,v);c.u[x]=(i-1+v)*st;c.s[x]=slope;c.o[x]=o;c.b[x]=mix(pb,bb,v)
   }
   px=sx;pk=kd;pT=T;pu=xx;pb=bb;po=o
  }
 }
 const [N,B]=cols,P=2.15*E,fogB=31*fogOf(Dk,CREST[k]+valley(Dk),X),FG=(FOG-1),fine=k===0;
 const put_=(o,d,mat,tone,fg)=>{if(zb[o]<d)return;pix[o]=lut[(fg*M+mat)*16+(tone<0?0:tone>15?15:tone)];zb[o]=d};
 for(let x=0;x<w;x++){
  const kn=N.k[x];if(!kn||!hasWall(k,N.u[x]))continue;
  const kb=B.k[x]||kn,dn=f/kn,db=f/kb,fgv=k?31*fogOf(dn,N.T[x],N.u[x]):1.6,u=N.u[x],T=N.T[x],b0=N.b[x],or=N.o[x];
  let hi=h;
  // far parapet and paved walkway with its flights of steps
  const Tb=B.T[x],bb=B.b[x],ub=B.u[x],jb=F(ub/P),frb=ub/P-jb,Sb=Tb+B.s[x]*((jb+.5)*P-ub),yT=R(bb-Tb*kb),yF=R(bb-(Sb+(frb<.62?1.85:1.0)*E)*kb),yN=R(b0-T*kn);
  for(let y=max(0,yF);y<=min(h-1,max(yT,yF));y++){const o=y*w+x,fi=min(31,(fgv+BAY[(y&3)<<2|x&3])|0);put_(o,db-.02*E,MAT.brick,(y===yF?12:6)+(fine?bricks[((y*9)&63)*128+(F(ub*9)&127)]*.5|0:0),fi)}
  if(yF<hi)hi=yF;
  if(yN>yT){const sl=abs(N.s[x])>.09;for(let y=max(0,yT+1);y<min(h,yN);y++){const o=y*w+x,a=(y-yT)/(yN-yT),lev=sl?F(mix(Tb,T,a)*2.6+u*0):0,fi=min(31,(fgv+BAY[(y&3)<<2|x&3])|0);put_(o,mix(db,dn,a)-.03*E,MAT.walk,9+(sl&&(F(T*2.4)&1)?-3:0)+(fine&&((F(u*1.4)+F(a*5))&1)?-1:0)+(a<.25?-3:0),fi)}}
  // near parapet: merlons step with the slope, loopholes, string course, brick face, foundation
  const j=F(u/P),fr=u/P-j,mer=fr<.62,S0=T+N.s[x]*((j+.5)*P-u),topE=S0+(mer?1.9:1.02)*E,y0=R(b0-topE*kn),base=T-WH*E,y2=max(y0+1,R(b0-base*kn)),y1=min(h-1,C(b0-(fine?max(0,base-4):base-4*E)*kn)),px1=1/kn;
  if(y0<hi)hi=y0;
  const shade=8.4-5.4*or+(fine?1.1*n(u,3,9):1.4*n(u,k,Dk*.05)),ivyAt=fine?n(u,17,24)*4.4-1.5:-9;
  for(let y=max(0,y0),o=y*w+x;y<=y1;y++,o+=w){
   if(zb[o]<dn)continue;
   const e=(b0-y)/kn,rel=(e-T)/E;let tone=shade,mat=MAT.brick;
   if(fine){
    const st_=rel<-WH+1.5?blocks:courses,sc=st_===blocks?4:3.7;tone+=st_[((F(e*sc)&63)<<7)+(F(u*sc)&127)];
    if(rel>.05){tone+=1;if(mer&&abs(fr-.31)<.055&&rel>1.02&&rel<1.45)tone=0;if(fr>.54&&mer)tone-=3}
    else if(rel>-.22)tone+=4;else if(rel>-.5)tone-=4;
    else if(rel>-1.0&&F(u/P)%3===0&&fr<.12)tone=13;                       // drain spouts
    tone+=1.5*n(u*2.2,e*.35,2.6)-(e-base<1.4?1.4*(1.4-(e-base)):0);        // rain streaks, damp foot
    const iv=e-base-.4-ivyAt+1.5*n(u,e,1.7)+1.1*n(u,e,.6);
    if(ivyAt>.4&&iv<0){const c=canopy[(F(e*8)&TS-1)*TS+(F(u*8)&TS-1)];mat=c>>4&3?MAT.ivy:MAT.lime;tone=(c&15)+(iv>-.5?1.5:-1)}
    else if(e-base<.7+.5*n(u,e,2.2))mat=MAT.moss
   }else{if(rel>-.35&&rel<.1)tone-=2;if(rel<-WH*.55)tone-=1.6;if(kn*E>1.6&&mer&&abs(fr-.31)<.1&&rel>.95&&rel<1.5)tone=2;if(E*kn>1.2)tone+=bricks[((F(e*3)&63)<<7)+(F(u*3)&127)]*.35}
   if(k>4){tone=y<y0+max(1,(y2-y0)*.62)?13.5-3*or:3;if(y>y2+1)break}else if(y===y0)tone=max(tone+4,k>3?13:11.5);
   let fi=(fgv+BAY[(y&3)<<2|x&3])|0;if(fi>31)fi=31;
   tone=R(tone);pix[o]=lut[(fi*M+mat)*16+(tone<0?0:tone>15?15:tone)];zb[o]=dn
  }
  hi=min(hi,h-1);if(hi>=0&&zb[max(0,hi)*w+x]>=dn-1)occlude(x,hi,dn)
 }
}
// Side walls climb the cross ridges into the depth; drawn as a bright cord with a shaded flank.
function drawSpurs(k){
 const L=1.5*D[k],d0=D[k]*1.02,d1=D[k+1]*.99,E=exOf(k)*1.2;if(mid+eye*f/d1>h+50||WH*E*f/d1<.9)return;
 const reach=half*d1/f+L;
 for(let c=F((X-reach)/L);c<=(X+reach)/L;c++){
  const s=c*613+k*97;if(rand(s)<.22||rand(s+9)<.18)continue;
  let px=0,py=0,ok=false;const N=70;
  for(let i=0;i<=N;i++){
   const d=mix(d0,d1,i/N),x=(c+.32+.36*rand(s+1))*L+.13*D[k]*n(d,s*17,D[k]*.34),kk=f/d,a=(d-D[k])/(D[k+1]-D[k]),V=valley(d);
   const e=V+mix(CREST[k],CREST[k+1],a)*(.78-.42*sin(PI*sat(a)))*(1+.25*n(x,d,D[k]*.3)),sx=half+(x-X)*kk,sy=mid+eye*kk+d*f/diam-e*kk;
   if(ok&&(sx>-20||px>-20)&&(sx<w+20||px<w+20)){
    const m=max(1,C(max(abs(sx-px),abs(sy-py)))),H=max(1,R(WH*E*kk*.8)),fi=min(31,R(31*fogOf(d,e,x)));
    if(m<200)for(let j=0;j<m;j++){const xx=R(mix(px,sx,j/m)),yy=R(mix(py,sy,j/m));if(xx<0||xx>=w)continue;for(let v=0;v<=H;v++){const y=yy-v+1,o=y*w+xx;if(y<0||y>=h||zb[o]<d*.985)continue;pix[o]=lut[(fi*M+MAT.brick)*16+(v===H?14:v===0?4:8)];zb[o]=d}}
   }
   ok=true;px=sx;py=sy
  }
  // a tower half way up
  const d=mix(d0,d1,.42+.2*rand(s+5)),x=(c+.32+.36*rand(s+1))*L+.13*D[k]*n(d,s*17,D[k]*.34),a=(d-D[k])/(D[k+1]-D[k]),e=valley(d)+mix(CREST[k],CREST[k+1],a)*(.78-.42*sin(PI*sat(a)))*(1+.25*n(x,d,D[k]*.3));
  put('fort',F(rand(s+6)*3),x,d-2,15*E,{y:e})
 }
}

// ================================================================ sprite stamping
const shapes=new Map(),inks=new Map(),neutral=light({});
const ladder=v=>v<26?max(2,R(v)):v<60?R(v/2)*2:v<120?R(v/4)*4:R(v/8)*8;
function shape(name,frame,height){
 const key=name+frame+'|'+height;let s=shapes.get(key);if(s)return s;
 const spec=SPEC[name];S.begin(neutral);const c=S.get(name,frame,height),W=c.width,H=c.height,px=new Uint32Array(c.getContext('2d').getImageData(0,0,W,H).data.buffer),out=new Uint8Array(W*H),lo=new Int16Array(H),hi=new Int16Array(H),tops=new Int16Array(W).fill(9999);
 const pal=spec.rgb,map=new Map(pal.map((v,i)=>[abgr(v>>16,v>>8&255,v&255),i+1]));
 for(let y=0;y<H;y++){lo[y]=W;hi[y]=-1;for(let x=0;x<W;x++){const v=px[y*W+x];if(!(v>>>24))continue;out[y*W+x]=map.get(v)||1;if(x<lo[y])lo[y]=x;hi[y]=x;if(tops[x]>y)tops[x]=y}}
 s={w:W,h:H,out,lo,hi,tops,ax:spec.ox/spec.h*0+c.ax,ay:c.ay};shapes.set(key,s);if(shapes.size>1500)shapes.clear();return s
}
function inkOf(name,q){
 const key=name+q;let c=inks.get(key);if(c)return c;
 const spec=SPEC[name],a=q/31,on=lamp.night>.35||lamp.dusk>.6;c=new Uint32Array(spec.rgb.length+1);
 spec.rgb.forEach((v,i)=>{
  const lit=spec.glow?.includes(i),hx=v.toString(16).padStart(6,'0');if(lit&&!on&&spec.off?.[hx])v=parseInt(spec.off[hx],16);
  const p=[v>>16,v>>8&255,v&255];c[i+1]=lit&&on?abgr(...p.map((o,j)=>o*(1-a*.5)+airInk[j]*a*.12)):abgr(...p.map((o,j)=>lamp.channel(o*(1-a)+airInk[j]*a,j)))
 });
 inks.set(key,c);return c
}
let list=[],flyers=[],fronts=[],glows=[];
// Unit for each sprite: art units that make up `size` metres.
const UNIT={maple:100,ginkgo:100,oak:100,pine:100,fir:100,poplar:100,persimmon:100,willow:100,shrub:60,crown:60,aerial:66,crest:100,pagoda:130,tower:100,gate:100,fort:60,fire:60,ruin:100,pavilion:120,moonbridge:80,house:80,hamlet:50,bar:100};
function make(name,frame,x,d,size,o={}){
 const k=f/d,sx=half+(x-X)*k,spec=SPEC[name],px=ladder(spec.h*size*k/(UNIT[name]||100));if(px<2)return null;
 const ww=spec.w/spec.h*px;if(sx<-ww||sx>w+ww)return null;
 return {name,frame,d,k,sx,sy:mid+eye*k+d*f/diam-(o.y||0)*k,px,flip:!!o.flip,fog:min(31,R(31*(d>200?fogOf(d,(o.y||0)+size*.4,x):.05*sm(60,200,d)))),bands:o.bands||BANDSOF[name],size,e:o.y||0}
}
function put(name,frame,x,d,size,o){const q=make(name,frame,x,d,size,o);if(q)list.push(q)}
const fly=(name,frame,x,d,size,o)=>{const q=make(name,frame,x,d,size,o);if(q)(d<15.5?fronts:flyers).push(q)};
// Relief of painted fronts: rows from..to (art units above the base) lean back from..to, as a
// fraction of the object's size, so roofs, shells and backs unfold as the eye climbs.
const BANDSOF={
 crest:[[0,18,0,0],[18,29,-.06,.13],[29,34,.08,.08],[34,62,.02,.20]],
 house:[[0,39,0,0],[39,68,-.10,.52],[68,92,.52,.52]],
 pavilion:[[0,62,0,0],[62,84,-.10,.30],[84,92,.22,.22],[92,122,.06,.36]],
 gate:[[0,80,0,0],[80,110,-.06,.22]],
 pagoda:[[0,17,0,0],...[...Array(7)].map((_,i)=>[17+i*15.6,17+i*15.6+15.6,-.05,.055])],
 rock:[[0,74,0,.42]],shrub:[[0,62,0,.35]],crane:[[0,134,0,.10]],sika:[[0,128,0,.16]],monkey:[[0,104,0,.22]],redpanda:[[0,84,0,.25]],duck:[[0,54,0,.30]],hiker:[[0,104,0,.12]]
};
function stamp(o,P,Z){
 const s=shape(o.name,o.frame,o.px),ink=inkOf(o.name,o.fog),ax=o.flip?s.w-s.ax:s.ax,x0=R(o.sx-ax),d=o.d,W=s.w,sil=Z&&o.sy-s.ay<mid+4;
 let kc=cuts.length;if(sil)while(kc>0&&cuts[kc-1]>d)kc--;
 const cover=y0=>{if(!sil)return;const a=max(0,x0),b=min(w,x0+W);for(let c=kc;c<cuts.length;c++){const e=silhouettes[c];for(let x=a;x<b;x++){const y=y0+s.tops[o.flip?W-1-x+x0:x-x0];if(y>=0&&e[x]>y)e[x]=y;else if(y<0)e[x]=0}}}; // clouds stay behind
 const row=(sr,yy,dd)=>{
  const a=s.lo[sr],b=s.hi[sr];if(b<a)return;const q=yy*w,rw=sr*W;let l,r_;
  if(o.flip){l=max(x0+W-1-b,0);r_=min(x0+W-1-a,w-1);for(let x=l;x<=r_;x++){const v=s.out[rw+W-1-(x-x0)];if(v&&(!Z||Z[q+x]>=dd)){P[q+x]=ink[v];if(Z)Z[q+x]=dd}}}
  else{l=max(x0+a,0);r_=min(x0+b,w-1);for(let x=l;x<=r_;x++){const v=s.out[rw+x-x0];if(v&&(!Z||Z[q+x]>=dd)){P[q+x]=ink[v];if(Z)Z[q+x]=dd}}}
 };
 if(o.bands&&Z&&(eye-o.e)/d>.035&&o.px>7){
  const un=s.h/SPEC[o.name].h,m1=o.size/(UNIT[o.name]||100),base=mid+d*f/diam,yOf=(hu,dl)=>base+(eye-o.e-hu*m1)*f/(d+dl*o.size);
  let yTop=1e9;for(const [a,b,da,db] of o.bands){
   const s0=max(0,R(s.ay-b*un)),s1=a?min(s.h,R(s.ay-a*un)):s.h,yt=yOf(b,db),yb=yOf(a,da)+(a?0:s.h-s.ay),lo=max(0,R(yt)),hi_=min(h,R(yb));
   if(hi_<=lo||s1<=s0)continue;if(s1-1>=0&&yt-s0<yTop)yTop=yt-s0;
   for(let y=lo;y<hi_;y++){const v=(y+.5-yt)/(yb-yt);row(min(s1-1,max(s0,F(s0+v*(s1-s0)))),y,d+mix(db,da,v)*o.size-.02)}
  }
  cover(R(yTop));return
 }
 const y0=R(o.sy-s.ay);cover(y0);for(let y=max(0,-y0);y<s.h&&y0+y<h;y++)row(y,y0+y,d)
}

// ================================================================ solid geometry
// World polygons with real depth: P = [x,d,e,u,v, …]. The shader answers mat*16+tone or -1.
const FV=new Float64Array(64);
function face3(P,sh,fg=0){
 const m=P.length/5,V=FV;let lo=1e9,hi=-1e9,xa=1e9,xb=-1e9;
 for(let i=0;i<m;i++){const d=P[i*5+1],q=1/d,sx=half+(P[i*5]-X)*f*q,sy=mid+(eye-P[i*5+2])*f*q+d*f/diam;V[i*5]=sx;V[i*5+1]=sy;V[i*5+2]=q;V[i*5+3]=P[i*5+3]*q;V[i*5+4]=P[i*5+4]*q;lo=min(lo,sy);hi=max(hi,sy);xa=min(xa,sx);xb=max(xb,sx)}
 if(hi<0||lo>h||xb<0||xa>w)return;
 for(let y=max(0,R(lo));y<min(h,max(R(hi),R(lo)+(hi-lo>.45?1:0)));y++){
  const c=min(max(y+.5,lo+1e-3),hi-1e-3);let xl=1e9,xr=-1e9,ql=0,qr=0,ul=0,ur=0,vl=0,vr=0;
  for(let i=0;i<m;i++){const a=i*5,b=(i+1)%m*5,y0=V[a+1],y1=V[b+1];if((y0>c)===(y1>c))continue;const t_=(c-y0)/(y1-y0),x=V[a]+(V[b]-V[a])*t_;
   if(x<xl){xl=x;ql=V[a+2]+(V[b+2]-V[a+2])*t_;ul=V[a+3]+(V[b+3]-V[a+3])*t_;vl=V[a+4]+(V[b+4]-V[a+4])*t_}
   if(x>xr){xr=x;qr=V[a+2]+(V[b+2]-V[a+2])*t_;ur=V[a+3]+(V[b+3]-V[a+3])*t_;vr=V[a+4]+(V[b+4]-V[a+4])*t_}}
  if(xr<xl)continue;const n_=1/max(1e-6,xr-xl);
  for(let x=max(0,R(xl)),e=min(w,max(R(xr),R(xl)+1)),o=y*w+x;x<e;x++,o++){
   const a=sat((x+.5-xl)*n_),d=1/(ql+(qr-ql)*a);if(zb[o]<d-.01)continue;
   const v=sh((ul+(ur-ul)*a)*d,(vl+(vr-vl)*a)*d);if(v<0)continue;pix[o]=lut[fg*M*16+v];zb[o]=d
  }
 }
}
const ink3=(m,v)=>m*16+(v<0?0:v>15?15:v|0);
const shBrick=(b,top=1e9,sc=1,step=1.6)=>(u,v)=>{u*=sc;v*=sc;return v>top&&mod(u,step)>step*.62?-1:ink3(MAT.brick,b+bricks[(F(v*7)&63)<<7|F(u*7)&127]+(v>top-.25&&v<top?-2:v>top+.55?2:0))};
const shPave=(b,sc=1)=>(u,v)=>{u*=sc;v*=sc;return ink3(MAT.walk,b+((F(u*.9)+F(v*.9)&1)?1:-.6)+(mod(u,1.1)<.14?-1.4:0))};
const shTile=(b,E=1)=>(u,v)=>ink3(MAT.roof,b+(mod(u*1.5/E,1)<.34?-2:1)+(mod(v*1.3/E,1)<.2?-1:0));
const wallX=(x,d0,d1,e0,e1,sh,fg)=>face3([x,d0,e0,d0,0,x,d1,e0,d1,0,x,d1,e1,d1,e1-e0,x,d0,e1,d0,e1-e0],sh,fg);
const wallZ=(x0,x1,d,e0,e1,sh,fg)=>face3([x0,d,e0,x0,0,x1,d,e0,x1,0,x1,d,e1,x1,e1-e0,x0,d,e1,x0,e1-e0],sh,fg);
const deck=(x0,x1,d0,d1,e,sh,fg)=>face3([x0,d0,e,x0,d0,x1,d0,e,x1,d0,x1,d1,e,x1,d1,x0,d1,e,x0,d1],sh,fg);
const seen=(x,d,r,e)=>{const k=f/d,sx=half+(x-X)*k;return sx>-r*k-4&&sx<w+r*k+4&&mid+(eye-e)*k<h+4};
const fogAt=(x,d,e)=>min(31,R(31*(d>200?fogOf(d,e,x):.05*sm(60,200,d))));
// A watchtower: painted front, true flanks, paved platform inside its battlement, hall on top.
function tower3(kind,x,d,e,s,frame,name='tower'){
 const far=name==='fort',W=(far?.33:.385)*s,l=.66*s,top=(far?.56:kind===3?.74:.64)*s,sc=15/s,fg=fogAt(x,d,e+s*.4),par=.09*s,mer=.055*s,t0=e+top;
 if(!seen(x,d,W,e+s*1.3))return;const px=s*f/d;
 put(name,frame,x,d,s,{y:e});if(px<6)return;const broke=kind===2&&!far,hi=t0+(broke?0:par+mer),lip=(top+par)*sc;
 if(X<x-W)wallX(x-W,d,d+l,e,hi,shBrick(9,lip,sc),fg);if(X>x+W)wallX(x+W,d,d+l,e,hi,shBrick(4,lip,sc),fg);
 if(eye>t0){
  deck(x-W,x+W,d+.02,d+l,t0,shPave(broke?6:9,sc),fg);
  if(!broke){wallZ(x-W,x+W,d+l,t0,hi,shBrick(6.5,par*sc,sc),fg);if(X>=x-W)wallX(x-W,d,d+l,t0,hi,shBrick(5,par*sc,sc),fg);if(X<=x+W)wallX(x+W,d,d+l,t0,hi,shBrick(9.6,par*sc,sc),fg)}
 }
 if(far)return;
 if(kind===0){
  put('crest',0,x,d+l*.22,s,{y:t0});const hw=.27*s,h1=.19*s,d0=d+l*.22,d1=d+l*.8,red=b=>u=>ink3(MAT.lacq,b+(mod(u*sc,1.9)<.4?3:0));
  if(X<x-hw)wallX(x-hw,d0,d1,t0,t0+h1,red(8),fg);if(X>x+hw)wallX(x+hw,d0,d1,t0,t0+h1,red(4),fg)
 }else if(kind===1)put('crest',1,x,d+l*.4,s,{y:t0});else if(kind===3)put('crest',2,x,d+l*.4,s,{y:t0})
}
// Courtyard house: painted front, plaster gables, roof leaning back to its ridge.
function house3(frame,x,d,size,e){
 put('house',frame,x,d,size,{y:e});const u1=size/80,W=(54+(frame%3)*7)*u1,l=.92*size,fg=fogAt(x,d,e+2);
 for(const sg of [-1,1]){const xs=x+sg*W;if(sg<0?X>=xs:X<=xs)continue;const b=sg<0?10:5;face3([xs,d,e,0,0,xs,d+l,e,l,0,xs,d+l,e+41*u1,l,3,xs,d+l*.56,e+64*u1,l/2,5,xs,d,e+41*u1,0,3],(u,v)=>ink3(v<.6?MAT.brick:MAT.plaster,b+(v<.6?-1:0)+bricks[(F(v*5)&63)<<7|F(u*5)&127]*.4+(abs(u-l/2)<.35&&v>3?-5:0)),fg)}
}
// Plain cottages for every depth between the lake and the horizon.
function cottage(x,d,e,W,l,hh,s){
 if(!seen(x,d,W*1.3,e+hh*2))return;
 const k=f/d,fg=fogAt(x,d,e+3),x0=x-W,x1=x+W,rf=hh*.62,o=W*.12,E=max(1,1.8/k),px=W*2*k,lit=lamp.night>.3&&rand(s)<.75||lamp.dusk>.7&&rand(s)<.5,pale=rand(s+1)<.6?9.6:7;
 wallZ(x0,x1,d,e,e+hh,(u,v)=>{const a=(u-x0)/(2*W),b=v/hh;if(b<.16)return ink3(MAT.brick,6);if(px>7){if(abs(a-.5)<.09&&b<.8)return ink3(MAT.lacq,7);if((abs(a-.2)<.09||abs(a-.8)<.09)&&b>.38&&b<.78)return lit?ink3(MAT.lamp,12):ink3(MAT.dark,10)}return ink3(MAT.plaster,pale+(a<.7?1:-1)+(b>.86?-2.4:0))},fg);
 for(const sg of [-1,1]){const xs=x+sg*W;if(sg<0?X>=xs:X<=xs)continue;face3([xs,d,e,0,0,xs,d+l,e,l,0,xs,d+l,e+hh,l,1,xs,d+l/2,e+hh+rf,l/2,2,xs,d,e+hh,0,1],()=>ink3(MAT.plaster,sg<0?8.4:4),fg)}
 face3([x0-o,d-o,e+hh*.93,x0,0,x1+o,d-o,e+hh*.93,x1,0,x1+o*.6,d+l/2,e+hh+rf,x1,l*.6,x0-o*.6,d+l/2,e+hh+rf,x0,l*.6],shTile(7.4+2*rand(s+2),E),fg);
 if((eye-e-hh-rf)/(d+l/2)>rf/(l/2))face3([x0-o,d+l+o,e+hh*.93,x0,0,x1+o,d+l+o,e+hh*.93,x1,0,x1,d+l/2,e+hh+rf,x1,l*.6,x0,d+l/2,e+hh+rf,x0,l*.6],shTile(5,E),fg);
 if(px>9)wallZ(x0-o*.6,x1+o*.6,d+l/2-.05,e+hh+rf-.02*hh,e+hh+rf+max(.10*hh,.8/k),()=>ink3(MAT.roof,12),fg)
}

// ---------------------------------------------------------------- forest near the lake
const treeCache=new Map();
const BANDS=[[72,230,6.6],[230,420,10],[420,800,15],[800,1900,30]];
const RAMPOF={maple:[0,1,2,0],oak:[2],ginkgo:[3,3,5],pine:[4],fir:[4],poplar:[5,3],persimmon:[2],willow:[5]};
const CROWN=[4,5,2,0,3]; // colour family of a region -> foliage ramp
function tree(b,i,j){
 const key=b*1e9+(i+4e5)*1000+j;let q=treeCache.get(key);if(q!==undefined)return q;
 const [a,,c]=BANDS[b],s=i*7919+j*104729+b*31,x=(i+rand(s))*c,d=a+(j+rand(s+1))*c;q=null;
 const e=height(x,d),near=d<306&&hK===0,W=wallD(0,x),r=rand(s+2),lk=hLake,p=hP;
 let ok=e>.3&&!lk&&d<BANDS[b][1],size=7.4+rand(s+3)*4,name,frame=F(rand(s+4)*8);
 // one family of colour per grove
 const fam=near?(n(x,d,120)+.18*n(x+70,d,17)):0,reg=near?(p>.85||fam<-.34?64:fam<.02?65:fam<.36?66:fam<.56?67:68):regionOf(x,d,p,K.lod(x+77,d,.055,9));
 const clump=n(x,d,40)+.5*n(x+500,d,13);
 if(ok&&near){
  if(abs(d-W)<9)ok=false;
  else if(d<W){const open=clump<.24;if(open){name='shrub';size=1.4+rand(s+5)*1.4;ok=r<.34}else if(r>.66)ok=false;else size*=.84}
  else ok=clump>-.42&&r<.86
 }else if(ok)ok=b===3?r<.34+.5*clump:p>.95?r<.2:clump>-.40&&r<.8;
 if(ok){
  const g_=reg-64;
  if(!name){name=reg===64?(r<.45?'pine':'fir'):reg===65?(r<.5?'oak':r<.75?'poplar':'fir'):reg===66?(r<.75?'oak':'maple'):reg===67?'maple':(r<.7?'ginkgo':'poplar');
   if(near&&e<2&&d<W&&rand(s+7)<.10)name='willow';if(name==='fir')size*=1.15}
  if(b>=2){size=(b===3?12:9)+rand(s+3)*4;name='crown';frame=CROWN[g_]}
  else if(name==='shrub')frame=[5,2,5,0,3][g_];
  else if(name==='maple')frame=near&&d<W&&rand(s+6)<.16?3:reg===67?0:1; // the rare bright maple stands by the water
  else if(name==='oak')frame=0;else if(name==='poplar')frame=reg===68?1:0;else if(name==='ginkgo')frame=0;else frame%=name==='willow'?1:2;
  q={name,frame,x,d,size,e:e-.15,flip:rand(s+8)<.5,r:rand(s+9),c:CROWN[g_]}
 }
 if(treeCache.size>24000)treeCache.clear();treeCache.set(key,q);return q
}
function forest(){
 BANDS.forEach(([a,b,c],n_)=>{
  if(mid+eye*f/b-[45,60,100,260][n_]*f/b>h)return;
  for(let j=C((b-a)/c)-1;j>=0;j--){const dm=a+(j+1)*c,reach=half*dm/f+9;if(mid+(eye-[32,60,90,250][n_])*f/dm>h)continue;
   for(let i=F((X-reach)/c);i<=(X+reach)/c;i++){const q=tree(n_,i,j);if(!q)continue;
     const k=f/q.d,sx=half+(q.x-X)*k,top=mid+(eye-q.e-q.size)*k;if(sx<-q.size*k||sx>w+q.size*k||top>h)continue;
     // skip what the hills in front hide
     if(n_){const e=silhouettes[q.d<700?0:q.d<1300?1:2],x=min(w-1,max(0,R(sx))),v=R(q.size*k*.5);if(top>e[x]&&top>e[max(0,x-v)]&&top>e[min(w-1,x+v)])continue}
     // from above, crowns turn into round domes, tree after tree
     const up=q.name!=='shrub'&&(eye-q.e)/q.d>.09+.13*q.r;
     put(up?'aerial':q.name,up?(q.name==='maple'&&q.frame===3?0:q.c)+(q.r*997&1?6:0):q.frame,q.x,q.d,q.size,{y:q.e,flip:q.flip})}}
 })
}

// ================================================================ towers, people, animals
const roll=(i,m)=>mod(i*3+F(i/m)*2,m);
function fireAt(x,d,e,size,s){if(lamp.night>.35||lamp.dusk>.75){put('fire',F(t*9+s)&7,x,d-.3,size,{y:e});glows.push([x,d,e+size*.4,size*2.6])}}
function towers(){
 const dark=lamp.night>.35;
 // near wall
 const P=112,R0=half*185/f+24;
 if(z<75)for(let i=F((X-R0)/P);i<=(X+R0)/P;i++){
  const x=(i+.5+.22*(rand(i*17)-.5))*P;if(gapAt(x)>.02)continue;
  const kind=[0,2,1,3,0,1,2,3,1][mod(i*4+F(i/9),9)],e=crest0(x)-.6,d=wallD(0,x)-3.8;
  tower3(kind,x,d,e,15,kind+(rand(i*5)<.5?4:0));if(kind===3)fireAt(x,d+4,e+15*.92,3,i);
  if(dark)glows.push([x-1,d,e+(kind===0?12:6.2),kind===0?4.6:3.2])
 }
 if(z<75){const c=F(X/560);for(let i=c-1;i<=c+1;i++){const q={};gapAt((i+.5)*560,q);gate3(q.x,wallD(0,q.x)-3.6);if(dark)glows.push([q.x,wallD(0,q.x)-4,8.6,5])}}
 // far ridges
 for(let k=1;k<KN;k++){
  const Q=D[k]*(k===1?.27:.22),E=exOf(k),px=20*E*f/D[k];if(px<2.4||mid+(eye-valley(D[k])-CREST[k]*1.8)*f/D[k]>h)continue;
  const reach=half*D[k]*1.25/f+Q;
  for(let i=F((X-reach)/Q);i<=(X+reach)/Q;i++){const s=i*31+k*977,x=(i+.2+.6*rand(s))*Q;if(!hasWall(k,x))continue;const e=crestK(k,x)-.5*E,d=wallD(k,x)-3.4*E,big=k<3,kd=[0,1,3,2][mod(i,4)];
   tower3(big?kd:1,x,d,e,(big?19:20)*E,big?kd:F(rand(s+3)*3),big?'tower':'fort');
   if(dark&&k<6)glows.push([x,d,e+(rand(s+4)<.35?18:9)*E*.9,(rand(s+4)<.35?3.6:1.8)*E]);if(rand(s+4)<.35)fireAt(x,d+3*E,e+(big&&kd===0?20:16)*E,3.4*E,s)}
 }
 // hikers on the walkway
 if(z<60){const Q=17,r=half*180/f+8;for(let i=F((X-r)/Q);i<=(X+r)/Q;i++){const s=i*53;if(rand(s)<.5)continue;const dir=rand(s+1)<.5?1:-1,x=(i+rand(s+2))*Q+dir*((t*1.15+rand(s+3)*40)%Q-Q/2);if(gapAt(x)>.9&&crest0(x)<-3)continue;
  put('hiker',8*F(rand(s+4)*4)+(F(t*7+i)&7),x,wallD(0,x)+.6,2.3,{y:crest0(x)+WH,flip:dir<0})}}
 // villages in the valleys: courtyards, a pagoda, further out just huddled roofs
 for(let k=0;k<6;k++){const Q=k?D[k]*.42:130,dm=k?D[k]*1.38:240;if(mid+(eye-valley(dm)-10)*f/dm>h)continue;const reach=half*(k?D[k]*1.5:280)/f+Q;
  for(let i=F((X-reach)/Q);i<=(X+reach)/Q;i++){const v=village(k,i,Q);if(!v)continue;
   if(k<4){for(const c of v.list)cottage(...c);if(v.pagoda)put('pagoda',0,v.x+v.pagoda,v.d+8*v.E,24*v.E,{y:v.e});if(dark)for(const c of v.list)if((c[6]&3)===0)glows.push([c[0],c[1]-.2,c[2]+2,5*v.E])}
   else{put('hamlet',v.f,v.x,v.d,13*EX[k]**.8,{y:v.e});if(dark)glows.push([v.x,v.d,v.e+3,9*EX[k]**.8])}}}
}
const vills=new Map();
function village(k,i,Q){
 const key=k*1e7+i;let v=vills.get(key);if(v!==undefined)return v;
 const s=i*43+k*571,x=(i+rand(s+1))*Q,d=k?D[k]*(1.27+.20*rand(s+2)):212+50*rand(s+2),e=height(x,d);v=null;
 if(rand(s)>.34&&!hLake&&e>.4&&hP<.5){
  const E=[1,1.1,1.35,1.8,1,1][k],list=[];
  if(k<4)for(let j=0;j<12;j++){const q=s*17+j*31,cx=x+((j%4)-1.5)*11.5*E+(rand(q)-.5)*6*E,cd=d+(F(j/4)-1)*13*E+(rand(q+1)-.5)*6*E,ce=height(cx,cd);if(ce<.4||hLake||rand(q+2)<.14)continue;list.push([cx,cd,ce-.3,(3.2+2*rand(q+3))*E,(5+rand(q+4)*2)*E,(2.7+rand(q+5)*.8)*E,q])}
  v={x,d,e,list,E,f:F(rand(s+3)*4),pagoda:rand(s+7)<.34?(rand(s+8)<.5?-1:1)*27*E:0}
 }
 if(vills.size>3000)vills.clear();vills.set(key,v);return v
}
function gate3(x,d){
 put('gate',0,x,d,15.5,{y:.1});const s=.155,W=109*s,t_=46*s+.1,l=7,q=39*s,H=30*s,b=52*s;
 if(X<x-W)wallX(x-W,d,d+l,0,t_+1.9,shBrick(9,t_+.7),1);if(X>x+W)wallX(x+W,d,d+l,0,t_+1.9,shBrick(4,t_+.7),1);
 deck(x-W,x+W,d+.02,d+l,t_,shPave(9),1);wallZ(x-W,x+W,d+l,t_,t_+1.8,shBrick(6.5,.8),1);
 if(X<x-q)wallX(x-q,d+.05,d+5.6,t_,b+H,shBrick(9),1);if(X>x+q)wallX(x+q,d+.05,d+5.6,t_,b+H,shBrick(4),1)
}
// Moon bridge with a paved hump between two railings.
function bridge3(x,d){
 const s=6.2/80,y=q=>(52*max(0,1-q*q)**1.15+8)*s;put('moonbridge',0,x,d,6.2,{y:0});put('moonbridge',0,x,d+3,6.2,{y:0});
 for(let i=0;i<18;i++){const a=i/9-1,b=(i+1)/9-1,xa=x+a*106*s,xb=x+b*106*s;face3([xa,d,y(a),xa,0,xb,d,y(b),xb,0,xb,d+3,y(b),xb,3,xa,d+3,y(a),xa,3],shPave(i<9?10:7),0)}
}
function pavilion3(fr,x,d){
 const s=9.4/120;put('pavilion',fr,x,d,9.4,{y:0});const x0=x-62*s,x1=x+62*s,e=20*s,wood=b=>u=>ink3(MAT.walk,b+(mod(u,.5)<.12?-3:0));
 deck(x0,x1,d-.7,d+6,e,wood(9),0);wallZ(x0,x1,d-.7,e-.35,e,()=>ink3(MAT.block,10),0);if(X<x0)wallX(x0,d-.7,d+6,e-.35,e,()=>ink3(MAT.block,11),0);if(X>x1)wallX(x1,d-.7,d+6,e-.35,e,()=>ink3(MAT.block,4),0);
 const hw=46*s,q=b=>u=>ink3(MAT.lacq,b+(mod(u,1.5)<.3?4:0));if(X<x-hw)wallX(x-hw,d,d+5,e,64*s,q(8),0);if(X>x+hw)wallX(x+hw,d,d+5,e,64*s,q(4),0)
}
// One set piece per stretch of shore, never the same twice in a row.
function scenes(){
 if(z>75)return;
 const P=124,reach=half*100/f+30,dark=lamp.night>.35;
 for(let i=F((X-reach)/P);i<=(X+reach)/P;i++){
  const kind=roll(i,8),s=i*617,cx=(i+.5)*P+(rand(s)-.5)*26,sh=shoreAt(cx),free=gapAt(cx)<.1;
  if(kind===0){ // pavilion over the water
   const d=min(68,sh-9);pavilion3(i&1,cx,d);if(dark){glows.push([cx,d-.5,3.2,4.5]);for(const q of [-4.9,4.9])glows.push([cx+q,d-.6,4.6,1.7])}
   put('hiker',8*(i&3),cx-3.2,d-.5,1.8,{y:1.6});put('hiker',8*(i+2&3),cx+2.4,d-.5,1.75,{y:1.6,flip:true})
  }else if(kind===1){const d=min(64,sh-8);bridge3(cx,d);const q=(t*.9+s)%14-7;put('hiker',8+(F(t*6)&7),cx+q,d+1.2,1.8,{y:6.2/80*(52*max(0,1-(q/8.2)**2)**1.15+8)});put('rock',1,cx-13,d-2,1.3);put('rock',2,cx+12,d-3,1)}
  else if(kind===2)cranes(cx,s,23+rand(s+2)*6,1);
  else if(kind===3){const x=cx-6+(t*.8+rand(s)*20)%14,d=26+rand(s+3)*6,b=.03*sin(t);put('raft',F(t*1.1)&3,x,d,3,{y:b});deck(x-2.7,x+2.5,d,d+1.5,.2+b,(u,v)=>ink3(MAT.wheat,7+(mod(v-d,.25)<.07?-3:1)+(mod(u-x,.66)<.06?-2:0)),0);if(dark)glows.push([x+1.8,d-.1,1.8,2.4])}
  else if(kind===4||kind===7&&free){ // hamlet by the shore
   for(let j=0;j<3;j++){const x=cx-15+j*14.5+rand(s+j)*3,d=max(shoreAt(x)+7,84)+rand(s+j+5)*5,e=height(x,d);if(e<.3)continue;house3(j+i&3,x,d,5.8,e-.1);if(dark)glows.push([x,d-.2,e+2.2,3.2])}
   for(let j=0;j<4;j++){const x=cx-16+j*9+rand(s+j*3)*5,d=max(shoreAt(x)+4,78),e=height(x,d);if(e>.2)put('hiker',8*(j&3)+(j&1?F(t*6+j)&7:0),x+(j&1?(t*.7)%5:0),d,1.8,{y:e,flip:j===2})}
   put('raft',1,cx+4,sh-9,3)
  }else if(kind===5){ // broken stretch of wall in the lake, monkeys and a red panda on it
   const d=44+rand(s)*6,q=5.6/6.4,m=(name,x,y,fr,sz=1.15,fl=false)=>put(name,fr,cx+x*q,d+.3,sz,{y:(y+.4)*q-.4,flip:fl});for(let a=0;a<4;a++)put('ruin',i&1,cx,d+a*.45,5.6,{y:-.4});
   m('monkey',-1.9,3.6,F(t*.5+s)%3);m('monkey',.2,3.35,(F(t*.9)&3)===1?2:0,1.05,true);m('monkey',1.0,3.35,1,.8);m('monkey',-4.3+((t*.5)%1.2),1.85,3+F(t*5)%6,1.0);m('redpanda',3.0,1.45,F(t*.6)&1,.95,true);
   put('rock',0,cx+7,d-2,1)
  }else if(kind===6)deer(cx,s);
  if(kind!==6&&rand(s+40)<.4)deer(cx+P*.5,s+77)
 }
}
function cranes(cx,s,d0,size){
 put('bar',0,cx,d0,3.6,{y:.04});put('rock',s&3,cx+4.4,d0+.6,1.1);
 for(let j=0;j<6;j++){
  const q=s*3+j*57,mode=rand(q+5),d=d0-.7+rand(q+2)*1.4;let x=cx-4+j*1.55+rand(q)*.7,fr,flip=rand(q+4)<.45;
  const gap=x-X-(4+rand(q+7)*7),age=-gap/cr;
  if(j>3&&age>0){const u=max(0,age-.35);x+=u*(10+min(9,u*8));fly('cranefly',F((t*2.2+rand(q))*8)&7,x,d,1.6,{y:min(8,u*u*2.4+u*.8)+.9});continue}
  if(j<2){fr=12+(F(t*2.6+j*2)&3);flip=j===1} // courtship dance, face to face
  else if(gap<7&&j>3)fr=11;else if(mode<.3)fr=8+(F(t*1.9+j)%3);else if(mode<.5)fr=16;else if(mode<.75){fr=F((t*.8+rand(q))*8)&7;x+=(flip?-1:1)*((t*.45+rand(q+6))%1.6-.8)}else fr=11;
  put('crane',fr,x,d,1.62,{y:.12,flip})
 }
}
function deer(cx,s){
 for(let j=0;j<6;j++){
  let x=cx-9+j*3.6+rand(s+j)*2.4;const d=max(shoreAt(x)+2.4+rand(s+j*3)*4,72),hind=rand(s+j*7)<.6?10:0,age=-(x-X-(20+rand(s+j)*14))/cr;let fr=rand(s+j*5)<.55?8:9,flip=rand(s+j*9)<.5;
  if(age>0&&age<9){x+=max(0,age-.2)*9;fr=age<.2?9:F((t*2+rand(s+j))*8)&7;flip=false}
  const e=height(x,d);if(e<.12)continue;put('sika',fr+hind,x,d,2,{y:e+(fr<8?abs(sin(t*6.3+j))*.35:0),flip})
 }
}
function waterside(){
 if(z>26)return;
 const Q=7,R1=half*46/f+4;
 // ducks in small family groups
 for(let i=F((X-R1)/30);i<=(X+R1)/30;i++){const s=i*389;if(rand(s)<.42)continue;const d=14+rand(s+1)*18;
  for(let j=0;j<2+F(rand(s+2)*3);j++){const x=i*30+rand(s+3)*18+j*1.05+(j&1)*.3+.35*sin(t*.5+j),dd=d+(rand(s+j*7)-.5)*2.4,near=x-X<3&&x-X>-26&&rand(s+5)<.35&&dd<26;
   if(near){const u=(3-(x-X))/cr;fly('duckfly',(F(t*11+j)&3)+(j&1?4:0),x+u*16,dd,.8,{y:.3+min(6,u*3.4)})}
   else put('duck',(F(t*2.4+j)&3)+(j&1?4:0),x,dd,.8,{y:.012*sin(t*2+j),flip:rand(s+9)<.4})}}
 // a few stones and lilies; the closest slide past in front of the glider
 for(let i=F((X-R1)/Q);i<=(X+R1)/Q;i++)for(let j=0;j<4;j++){
  const s=i*911+j*77,r=rand(s),dd=[3,6.5,13,24][j]*(1+.5*rand(s+1)),x=(i+rand(s+2))*Q,bed=n(x,j*9,34),o={y:0,flip:rand(s+3)<.5};
  const add=(a,b,c)=>{const q=make(a,b,x,dd,c,o);if(q)(dd<13?fronts:list).push(q)},small=dd<7?.55:1;
  if(r<.09){o.y=-.08;add('rock',F(rand(s+6)*4),(.45+rand(s+7)*.5)*small)}
  else if(bed<-.25&&r<.42)add('lily',F(rand(s+8)*4),(1.0+rand(s+9)*.6)*small)
 }
 // reeds and stones along the shoreline
 for(let i=F((X-R1*2)/3.4);i<=(X+R1*2)/3.4;i++){const s=i*433,x=(i+rand(s))*3.4;if(n(x,61,46)+.5*n(x,7,11)<.30)continue;const d=shoreAt(x)-3.6-rand(s+1)*3;if(rand(s+2)<.6)put('reed',4*F(rand(s+4)*3)+(F(t*1.6+i*.7)&3),x,d+1.6,.7+rand(s+5)*.9,{flip:rand(s+9)<.5});else put('rock',i&3,x,d,.8+rand(s+6)*1.1)}
}
// Drifting leaves: thin rafts of rust and ochre along the current.
function leaves(){
 if(z>16)return;
 for(const [d0,d1,q] of [[1.8,6,1.3],[6,14,1.1],[14,40,2.4]]){
  const reach=half*d1/f+1;if(mid+eye*f/d1>h)continue;const drift=t*.12;
  for(let i=F((X-drift-reach)/q);i<=(X-drift+reach)/q;i++)for(let j=0;j<3;j++){
   const s=i*571+j*97+F(d0*7),d=d0+(d1-d0)*rand(s),x=(i+rand(s+1))*q+drift+.06*sin(t*.8+i);if(n(x,d*2.6,9)+.6*n(x,d,40)<rand(s+2)*.9-.05)continue;
   const k=f/d,sx=R(half+(x-X)*k),sy=R(mid+eye*k),c=rand(s+3);if(sx<0||sx>=w||sy>=h)continue;const wd=max(1,min(3,R(.09*k))),m=c<.5?MAT.oak:c<.8?MAT.gold:MAT.maple,o=sy*w+sx;
   for(let v=0;v<wd&&sx+v<w;v++)if(zb[o+v]>1e8){pix[o+v]=lut[m*16+(v?8:12)];zb[o+v]=d}
   if(wd>2&&sy+1<h&&zb[o+w]>1e8){pix[o+w+(c<.3?0:1)]=lut[m*16+5];zb[o+w+(c<.3?0:1)]=d}
  }
 }
}
// Company: a wedge of cranes for half a minute, later a string of ducks low over the lake.
function escort(){
 if(z>420)return;
 const cy=52,q=mod(t-2,cy),on=q<41;
 if(on){const gone=mix(-30,0,sm(0,7,q))+sm(32,41,q)*46,up=z<6?0:sm(6,120,z)*3;
  for(let j=0;j<7;j++){const s=j*83+F((t-2)/cy)*7,side=j&1?1:-1,rank=C(j/2),d=33+side*rank*3+3*rand(s),x=X+gone+7-rank*2.5+.9*sin(t*.45+j)+(d-25)*.12,y=z+5.8+.55*rank+.45*sin(t*.7+j*1.7)-up;
   fly('cranefly',F((t*1.55+rand(s+1))*8)&7,x,max(20,d),1.65,{y})}}
 const p=mod(t-30,61);
 if(z<30&&p<20)for(let j=0;j<6;j++){const x=X-26+p*2.5-j*1.35+.3*sin(t+j),d=24+j*.9;fly('duckfly',(F(t*10+j*1.3)&3)+(j%3===1?4:0),x,d,1.0,{y:z*.9+.9+.14*sin(t*2+j)+z*.02*j})}
}
// Leaves let go by the wind.
function falling(){
 if(z>90)return;
 for(let i=0;i<26;i++){const s=i*97,d=i<5?7+rand(s)*7:14+rand(s)*42,span=half*2*d/f*1.15,sp=.5+rand(s+1)*.6,life=8.5,u=((t*sp+rand(s+2)*life)%life)/life;
  const x=X-span/2+mod(rand(s+3)*span+t*.9-X,span)+.5*sin(t*1.7+i),y=(1-u)*7.4+.2*sin(t*3+i),k=f/d,sx=R(half+(x-X)*k),sy=R(mid+eye*k-y*k);if(sx<1||sx>=w-2||sy<0||sy>=h-1)continue;
  const P=i<5?frontPix:airPix,m=[MAT.maple,MAT.gold,MAT.oak,MAT.oak][i&3],a=F(t*5+i)&3,o=sy*w+sx,c=lut[m*16+12],b=lut[m*16+7],sz=k*.13;
  if(i>=5&&zb[o]<d)continue;P[o]=c;if(a!==1)P[o+1]=b;if(a&1)P[o+w]=b;if(sz>5){P[o+w+1]=c;P[o-1]=b;if(a!==2)P[o+w-1]=b}}
}
function bloom(){
 // warm halo around fires and lanterns, stepped like dithered light
 const pow=lamp.night>.35?1:0;if(!pow)return;const flick=.92+.08*sin(t*13)*sin(t*7.3);
 for(const [x,d,e,r] of glows){const k=f/d,sx=R(half+(x-X)*k),sy=R(mid+eye*k+d*f/diam-e*k),q=min(30,r*k*1.5)*flick;if(q<1.5||sx<-q||sx>w+q||sy<-q||sy>h+q)continue;
  const a0=R(max(0,sy-q)),a1=min(h-1,sy+q);for(let y=a0;y<=a1;y++)for(let xx=R(max(0,sx-q));xx<=min(w-1,sx+q);xx++){const v=1-((xx-sx)**2+(y-sy)**2)/(q*q);if(v<=0)continue;const o=y*w+xx,c=pix[o];if(!c||zb[o]<d*.93)continue;
   const a=(F(v*v*5+BAY[(y&3)<<2|xx&3])/5)*.52;if(!a)continue;const R_=c&255,G=c>>8&255,B=c>>16&255;pix[o]=abgr(min(255,R_+190*a),min(255,G+104*a),min(255,B+30*a))}}
}

// ================================================================ water
let ripple=null;const RP=256;
function bakeRipple(){
 // Seamless wavelets: value noise on a wrapped lattice.
 ripple=new Float32Array(RP*RP);const at=(i,j,m)=>rand(mod(i,m)*131+mod(j,m)*7919+m)*2-1;
 for(const [m,a] of [[16,1],[64,.55]])for(let y=0;y<RP;y++)for(let x=0;x<RP;x++){let u=x*m/RP,v=y*m/RP;const i=F(u),j=F(v);u-=i;v-=j;u=u*u*(3-2*u);v=v*v*(3-2*v);ripple[y*RP+x]+=a*mix(mix(at(i,j,m),at(i+1,j,m),u),mix(at(i,j+1,m),at(i+1,j+1,m),u),v)}
}
// Dark quiet lake: deep teal drawn in fine horizontal strokes, with only a hint of the shore in it.
function waterPass(){
 maskPix.fill(0);reflPix.fill(0);
 if(z>240)return;if(!ripple)bakeRipple();
 const y0=max(0,F(mid)-1);reflZ.fill(1e9);
 // the upright picture is folded over at each object's own water line
 const last=min(h,F(mid+eye*f/12)+2);let end=y0;
 let sky0=h;for(const v of silhouettes[cuts.length-1])if(v<sky0)sky0=v;
 for(let y=sky0;y<last;y++)for(let x=0,o=y*w;x<w;x++,o++){
  const d=zb[o];if(d>1e8)continue;const yr=2*(mid+eye*f/d+d*f/diam)-y+.5|0;if(yr<=y||yr>=h)continue;const q=yr*w+x;if(reflZ[q]>d){reflZ[q]=d;if(yr>end)end=yr;const c=pix[o],a=c&255,b=c>>8&255,e=c>>16&255,g_=(a*3+b*5+e*2)/10;reflPix[q]=0xff000000|(e+g_)*.48<<16|(b+g_)*.43<<8|(a+g_)*.40}
 }
 for(let y=y0+1;y<min(end+1,h-1);y++)for(let x=0,o=y*w;x<w;x++,o++)if(!reflPix[o]&&reflPix[o-w]&&reflPix[o+w])reflPix[o]=reflPix[o-w];
 const wind=sat((we.wind||0)/60),rain=we.rain||0,fade=1-sm(120,240,z),ds=1+wind*.7+rain*.6;
 for(let y=y0;y<h;y++){
  const slope=(y+.5-mid)/f;if(slope<=0)continue;const d=eye/slope,px=d/f,fg=min(31,R(31*(d>200?fogOf(d,0,X):.05*sm(60,200,d)))),v=(y-mid)/(h-mid);
  // strokes keep their size on screen: long in x, one or two rows high
  const sx=max(.55,24*px**.45*.55)*.5,r0=(F(d*4.2-t*.5)&RP-1)*RP,r1=(F(y*3.7+t*1.1)&RP-1)*RP,dx_=px*5.2/(.6+px*4),sh=(X%1e4+t*.35)*5.2/(.6+px*4),far=sm(24,90,d);
  const strong=(.50-.36*sm(.05,.62,v))*(1-.35*rain)*(1-.3*wind)*(1+.55*lamp.night);
  for(let x=0,o=y*w;x<w;x++,o++){
   if(pix[o]||y<edge0[x])continue;
   const r=(ripple[r0+(F(sh+(x-half)*dx_)&RP-1)]*.75+ripple[r1+(F(sh*1.7+(x-half)*dx_*.6)&RP-1)]*.5)*ds;
   let tone=6.2-4.2*v+far*1.6+r*1.35;if(r>.78)tone+=2.6+2*far;tone=R(tone);
   pix[o]=lut[(fg*M+MAT.water)*16+(tone<0?0:tone>15?15:tone)];
   maskPix[o]=R(255*sat(strong*(r>.62?.35:r<-.55?.7:1))*fade)<<24
  }
 }
}
function reflections(out,W,H){
 const c=turn.getContext('2d'),m=mirror.getContext('2d'),y0=R(mid),[a,b]=[sky.top||[60,120,180],sky.low||[190,210,220]],tint=k=>`rgb(${a.map((v,i)=>R((v*(1-k)+b[i]*k)*.72))})`;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);
 for(let i=0;i<6;i++){c.fillStyle=tint(.75-.13*i);c.fillRect(0,y0+R((h-y0)*i/6),w,C((h-y0)/6)+1)}
 refl.getContext('2d').putImageData(reflImg,0,0);c.drawImage(refl,0,0);
 m.globalCompositeOperation='copy';m.globalAlpha=1;m.drawImage(turn,0,0);m.globalCompositeOperation='source-over';
 const chop=sat(((we.wind||0)-5)/55)+(we.rain||0)*.6;
 for(let y=y0+2;y<h;y++){const u=(y-y0)/(h-y0),q=sin(u*61-t*1.9)+.8*sin(u*173+t*2.9)+.6*sin(u*311-t*4.1),dx=R(q*(.6+2.2*chop)*(.4+u*2));if(dx)m.drawImage(turn,0,y,w,1,dx,y,w,1)}
 mask.getContext('2d').putImageData(maskImg,0,0);
 m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0);m.globalCompositeOperation='source-over';
 out.save();out.imageSmoothingEnabled=false;out.drawImage(mirror,0,0,W,H);out.restore()
}
// The game's fog bank lies over the whole land; whatever stands close still shows through, in hard steps.
let veil=null;
function throughFog(out,W,H){
 if(!veil||veil[0].width!==w){const c=canvas(w,h),i=c.getContext('2d').createImageData(w,h);veil=[c,i,new Uint32Array(i.data.buffer)]}
 const p=veil[2];for(let o=0;o<p.length;o++){const d=zb[o];p[o]=d<430?(pix[o]&0xffffff|R(R(6*(1-sm(70,430,d)))/6*225)<<24)>>>0:0}
 veil[0].getContext('2d').putImageData(veil[1],0,0);out.save();out.imageSmoothingEnabled=false;out.drawImage(veil[0],0,0,W,H);out.restore()
}
function mirrorSprite(o){ // flyers get their image on the lake straight away
 if(z>40)return;const s=shape(o.name,o.frame,o.px),ink=inkOf(o.name,o.fog),line_=mid+eye*f/o.d,x0=R(o.sx-(o.flip?s.w-s.ax:s.ax)),y0=R(o.sy-s.ay);
 for(let y=0;y<s.h;y++){const yy=R(2*line_-(y0+y));if(yy>=h||yy<0)continue;for(let x=max(0,-x0);x<s.w&&x0+x<w;x++){const v=s.out[y*s.w+(o.flip?s.w-1-x:x)],q=yy*w+x0+x;if(v&&reflZ[q]>o.d){reflZ[q]=o.d;reflPix[q]=ink[v]}}}
}

// ================================================================ scene
function scene(out,W,H,alt,time,s,weather={}){
 z=alt;t=time;sky=s;we=weather;resize(W,H);if(!canopy)bakeTextures();
 eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;paint(s);air=WindWorld.atmosphere(eye,s);
 lowAir=1-.75*sm(150,1500,z);upAir=.02*sm(2500,9000,z);mistOn=(1-sm(1500,5200,z))*(.72+.28*lamp.dusk)*(1-.45*lamp.night);
 list=[];flyers=[];fronts=[];glows=[];airPix.fill(0);frontPix.fill(0);
 raster(s);
 for(let k=0;k<KN;k++)drawWall(k);
 for(let k=1;k<KN-1;k++)drawSpurs(k);
 towers();if(z<330)forest();scenes();waterside();escort();
 list.sort((a,b)=>a.d-b.d);for(const o of list)stamp(o,pix,zb);
 leaves();const extra=list.filter(o=>o.name==='leaf');for(const o of extra)stamp(o,pix,zb);
 bloom();waterPass();
 flyers.sort((a,b)=>b.d-a.d);for(const o of flyers){if(z<240)mirrorSprite(o);stamp(o,airPix,null)}
 fronts.sort((a,b)=>b.d-a.d);for(const o of fronts){if(z<40)mirrorSprite(o);stamp(o,frontPix,null)}
 falling();
 g.putImageData(img,0,0);air_.getContext('2d').putImageData(airImg,0,0);front.getContext('2d').putImageData(frontImg,0,0);
 out.save();out.imageSmoothingEnabled=false;
 const glow=(1-lamp.night)*(1-lamp.cover*.8)*(1-sm(900,7200,z));
 if(glow>.01){const y=(mid+2*f*sqrt(eye/diam))*H/h+1,v=out.createLinearGradient(0,y*.3,0,y);v.addColorStop(0,'rgba(222,232,238,0)');v.addColorStop(1,lamp.dusk>.2?'rgba(255,196,150,.60)':'rgba(238,240,236,.62)');out.globalAlpha=glow;out.fillStyle=v;out.fillRect(0,0,W,C(y));out.globalAlpha=1}
 out.drawImage(buf,0,0,W,H);out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 if(s.kind==='fog'&&z<240)throughFog(out,W,H);
 if(z<240)reflections(out,W,H);
 out.save();out.imageSmoothingEnabled=false;out.drawImage(air_,0,0,W,H);out.restore()
}

let craft,echo;
function plane(c,x,y,time,near,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>160){Kilimanjaro.plane(c,x,y,time,near,...args);return}
 if(!craft){craft=canvas(W,H);echo=canvas(1,1)}
 if(craft.width!==W||craft.height!==H){craft.width=W;craft.height=H}
 if(echo.width!==w){echo.width=w;echo.height=h}
 const a=craft.getContext('2d');a.clearRect(0,0,W,H);Kilimanjaro.plane(a,x,y,time,near,...args);
 const depth=18+z*2.1,line_=mid+f*eye/depth,py=y*h/H,e=echo.getContext('2d'),vis=1-sm(30,90,z);
 if(vis>0){
  e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='source-over';e.clearRect(0,0,w,h);e.imageSmoothingEnabled=false;
  const chop=sat(((we.wind||0)-6)/60)+(we.rain||0)*.5,top=max(0,F(py-46)),bottom=min(h,C(py+40));
  for(let v=top;v<bottom;v++){const row=R(2*line_-v);if(row<line_-30||row<0||row>=h)continue;const u=(row-mid)/(h-mid),dx=R((sin(u*41-t*2.1)+.6*sin(u*97+t*3.3))*(.4+2*chop));e.drawImage(craft,0,v*H/h,W,max(1,H/h),dx,row,w,1)}
  e.globalCompositeOperation='destination-in';e.drawImage(mask,0,0);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.78*vis;c.drawImage(echo,0,0,W,H);c.restore()
 }
 c.save();c.imageSmoothingEnabled=false;
 if(z<=WindWorld.surface.CURVES.wakeMaxAlt){
  const zoom=args[6]??1;c.save();c.scale(W/w,H/h);
  WindWorld.surface.waterWake(c,{x:w*x/W,surfaceY:line_,alt:z,scale:min(w*.0032,h*.0057)*zoom*.8,time:t,palette:'lake',width:w,height:h,clipTop:C(mid)+1,horizon:mid,focal:f,env:{night:lamp.night,cover:lamp.cover,dusk:lamp.dusk,wind:we.wind||0,rain:we.rain||0}});
  c.restore()
 }
 c.drawImage(craft,0,0);c.drawImage(front,0,0,W,H);c.restore()
}
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing
}
function waterSurface(W,H){
 return {mid:H*midAt(z),eye:cameraEye(z),f:WindWorld.lens(W,H),X:clock*cr,speedMps:cr,dMin:5.5,dMax:60,yMin:H*midAt(z)+4,fade:1-sm(0,40,z),isWater:(x,d)=>d<shoreAt(x)-3,
  palette:{trough:'#3f6a78',foam:'#f2f6f0',ring:'#c4dcdc',drop:'#e2f0f0'}}
}
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,waterSurface,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
