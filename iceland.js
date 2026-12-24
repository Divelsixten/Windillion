/* Windillion · Iceland, south coast. Black surf at Reynisfjara, organ-pipe basalt, sea stacks,
   puffins and tölting horses. Climbing: pastures, moss hills, braided sandur, an active volcano,
   glacier tongues with their lagoon, the highlands and finally the whole island in the Atlantic. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,lod,canvas,light,abgr,mixInk,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,PI,atan2,exp,log2}=Math;
const id='iceland',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.155*close(a);
const cameraEye=a=>a+2.1;

// ================================================================ sprites
const S=K.atlas();
// ---------------------------------------------------------------- Atlantic puffin, 100 = standing height
const PU='14161f 272c3a 3d4557 5a6478 8b95a4 c3cbd2 e9edec ffffff e2572b f58a3a f7c65a 4d6480 b43a24 b9c9d8';
function puffinHead(g,x,y,a,u,fish){
 g.save();g.translate(x,y);g.rotate(a);
 oval(g,'#14161f',-1,-1,17,15.5);oval(g,'#272c3a',-4,-8,10,6);
 oval(g,'#c3cbd2',4.5,.5,11.5,10);oval(g,'#ffffff',5.5,-1.5,9.5,8);oval(g,'#c3cbd2',-2,5,6,4);
 poly(g,'#4d6480',[12,-10,19,-9,20,8,13,8]);poly(g,'#f7c65a',[17,-10,21,-9,22,8,17.5,8.5]);
 poly(g,'#e2572b',[20,-9.5,29,-7,36,1,34,5,21,8.5]);poly(g,'#f58a3a',[21,-9,28,-7,33,-1,21,0]);line(g,'#b43a24',max(1.3,u*.5),[21,2,35,2]);
 line(g,'#14161f',max(1.6,u*.55),[1,-5,8,-5]);oval(g,'#14161f',6,-2.4,max(2.1,u*.6),max(2.1,u*.6));
 if(fish)for(let i=0;i<4;i++){line(g,i&1?'#b9c9d8':'#8b95a4',max(2.4,u*.8),[23+i*2.6,3,21+i*3.4,13+(i&1)*3]);}
 g.restore()
}
S.define('puffin',{w:92,h:112,ox:42,oy:108,pal:PU,solid:.36,draw(g,f,u){
 // 0-7 waddle · 8 stand · 9 look round · 10 fish · 11,12 wing flap · 13 bow
 const walk=f<8,ph=f/8*PI*2,roll=walk?sin(ph)*.10:0;
 const foot=(x,l)=>{line(g,'#e2572b',max(3.6,u*.9),[x*.8,-16,x,-3-l]);poly(g,'#f58a3a',[x-4,-l,x+11,-l,x+8,-4-l,x-1,-5-l])};
 foot(-6+(walk?sin(ph)*5:0),walk?max(0,cos(ph))*6:0);foot(7-(walk?sin(ph)*5:0),walk?max(0,-cos(ph))*6:0);
 g.save();g.rotate(roll);
 poly(g,'#14161f',[-15,-24,-30,-9,-22,-7,-8,-16]);
 oval(g,'#14161f',-3,-42,21,31,.10);
 oval(g,'#c3cbd2',5,-37,16,25,.05);oval(g,'#e9edec',7,-39,13.5,23,.05);oval(g,'#ffffff',9,-45,9.5,15,.05);
 oval(g,'#14161f',1,-64,17,11);
 const flap=f===11?1:f===12?-.35:0;
 if(flap){poly(g,'#14161f',[-8,-62,-38,-66-flap*32,-46,-54-flap*34,-14,-38]);poly(g,'#3d4557',[-10,-58,-34,-62-flap*28,-36,-57-flap*28,-14,-44]);poly(g,'#272c3a',[12,-60,38,-68-flap*30,44,-58-flap*30,16,-42])}
 else{poly(g,'#14161f',[-15,-62,-3,-60,1,-40,-7,-20,-18,-14,-24,-36]);poly(g,'#272c3a',[-15,-60,-6,-58,-4,-40,-12,-22,-20,-34]);line(g,'#3d4557',max(2,u*.7),[-15,-56,-20,-38,-17,-24]);line(g,'#5a6478',max(1.2,u*.45),[-13,-57,-17,-44])}
 g.restore();
 const hx=5+roll*70;
 if(f===9)poly(g,'#14161f',[-12,-70,14,-70,10,-58,-10,-58]);
 g.save();if(f===9){g.translate(1,-81);g.scale(-1,1);puffinHead(g,0,0,0,u,false)}else puffinHead(g,hx,f===13?-74:-81,f===13?.55:walk?.04:-.05,u,f===10);g.restore()
}});
// Whirring flight, eight beats; 8-15 carry sand eels.
S.define('puffly',{w:140,h:112,ox:68,oy:58,pal:PU,solid:.34,draw(g,f,u){
 const a=(f&7)/8*PI*2,lift=sin(a),fold=cos(a),fish=f>7;
 const wing=far=>{
  const o=far?7:0,ey=-lift*24-2,tx=-10-10*fold,ty=-lift*47;
  poly(g,far?'#3d4557':'#14161f',[13+o,-5,-13+o,-3,tx-17+o,ty+5,tx-10+o,ty-2,tx+4+o,ty-1,15+o,ey*.75]);
  if(!far){poly(g,'#3d4557',[10,-6,-3,-5,tx-3,ty*.86,tx+3,ty*.9,11,ey*.7]);line(g,'#8b95a4',max(1.3,u*.5),[12,-6,12,ey*.72,tx+2,ty*.95])}
 };
 wing(true);
 poly(g,'#e2572b',[-26,2,-47,-3,-52,2,-46,5,-26,8]);poly(g,'#f58a3a',[-40,4,-55,5,-54,10,-38,8]);
 poly(g,'#14161f',[-24,-7,-42,-4,-44,1,-22,5]);
 oval(g,'#14161f',-1,-1,29,12.5,.03);oval(g,'#c3cbd2',1,5,26,8.6,.02);oval(g,'#ffffff',4,3.6,21,6,.02);oval(g,'#14161f',-3,-6,27,7);oval(g,'#272c3a',0,-8,18,3.4);
 oval(g,'#14161f',21,-4,11,10);puffinHead(g,34,-6,.05,u,fish);
 wing(false)
}});
// ---------------------------------------------------------------- Icelandic horse in tölt, five coats
const COATS=[['#5c2c18','#8f4a24','#bd6a32','#dd9450','#f0dca4','#c9a45c'],['#15141a','#2a2830','#45424e','#6a6674','#3a3742','#1b1a20'],['#8a7c70','#c9bfb0','#eee7da','#ffffff','#5c2c18','#3b1f16'],['#6a4a2a','#a67c48','#cfa566','#ecca90','#2a2028','#15141a'],['#54575f','#83878f','#b2b6ba','#dcdedd','#f4f2ea','#b2b6ba']];
S.define('horse',{w:204,h:160,ox:96,oy:154,pal:'0e0d12 5c2c18 8f4a24 bd6a32 dd9450 f0dca4 c9a45c 15141a 2a2830 45424e 6a6674 3a3742 1b1a20 8a7c70 c9bfb0 eee7da ffffff 3b1f16 6a4a2a a67c48 cfa566 ecca90 2a2028 54575f 83878f b2b6ba dcdedd f4f2ea',solid:.36,draw(g,f,u){
 // 0-39 tölt (coat*8+step) · 40-54 grazing (coat*3) · 55-59 standing, head up
 const graze=f>=40&&f<55,stand=f>=55,coat=stand?f-55:graze?F((f-40)/3):F(f/8),step=graze||stand?0:f&7,q=graze?(f-40)%3:0,[dk,md,lt,hi,mane,maneD]=COATS[coat],pinto=coat===2;
 const go=!graze&&!stand,bob=go?sin(step/8*PI*4)*1.4:0;
 const leg=(hx,hy,p,fore,far)=>{
  let s=((p%1)+1)%1,fx,fy,up=0;const c1=far?dk:md,c2=far?dk:pinto?'#c9bfb0':lt;
  if(!go){fx=hx+(p-.5)*8;fy=0}else if(s<.56){fx=hx+(fore?25:20)-(fore?46:42)*(s/.56);fy=0}else{const w=(s-.56)/.44;up=sin(PI*w)*(fore?30:15);fx=hx-(fore?21:22)+(fore?46:42)*w;fy=-up}
  const kx=(hx+fx)/2+(fore?5+up*.62:-7+up*.25),ky=(hy+fy)/2-up*.30+3;
  line(g,c1,fore?12:15,[hx,hy,(hx+kx)/2,(hy+ky)/2]);line(g,c1,9,[hx,hy,kx,ky]);line(g,far?dk:md,6.6,[kx,ky,fx-2,fy-7]);if(!far)line(g,c2,max(2,u*.7),[hx-2,hy,kx-2,ky]);
  line(g,far?dk:maneD,6.4,[fx-3,fy-12,fx-1,fy-6]);poly(g,'#0e0d12',[fx-6,fy,fx-4,fy-7,fx+3,fy-7,fx+7,fy])
 };
 const ph=step/8;leg(-34,-66,ph+.5,false,true);leg(29,-66,ph+.75,true,true);
 const fl=i=>go?sin(step/8*PI*2+i*1.1)*4:sin(q*2+i)*1;
 // tail streams behind
 if(go){poly(g,maneD,[-49,-98,-66,-101+fl(0),-88,-92+fl(1),-100,-74+fl(2),-84,-77+fl(3),-88,-62+fl(4),-68,-74+fl(1),-52,-82]);poly(g,mane,[-49,-97,-66,-98+fl(0),-85,-88+fl(1),-92,-76+fl(2),-72,-82+fl(1),-52,-86])}
 else{poly(g,maneD,[-49,-96,-58,-84,-60,-50,-55,-26,-48,-30,-46,-70]);poly(g,mane,[-49,-94,-56,-80,-57,-52,-52,-46,-48,-74])}
 g.save();g.translate(0,bob);
 oval(g,dk,-2,-76,46,22);oval(g,md,-2,-80,46,20);oval(g,md,-33,-83,20,19);oval(g,md,31,-82,18,20);oval(g,lt,-4,-88,42,11);oval(g,lt,-34,-90,14,9);oval(g,hi,-10,-94,28,4);oval(g,hi,-36,-96,8,3.4);
 if(pinto){oval(g,'#8f4a24',-26,-86,18,14,.3);oval(g,'#bd6a32',-28,-91,12,7);oval(g,'#8f4a24',18,-76,15,12,-.4);oval(g,'#bd6a32',18,-82,9,6)}
 if(graze||stand&&0){
  poly(g,md,[22,-98,44,-92,66,-44,54,-34,30,-66]);poly(g,lt,[26,-98,42,-93,58,-56,50,-54]);
  poly(g,md,[50,-48,66,-46,76,-16+q*2,70,-8+q*2,60,-14+q,50,-34]);poly(g,lt,[56,-46,65,-44,72,-20+q*2,66,-22]);oval(g,'#0e0d12',72,-11+q*2,3,2.4);oval(g,'#0e0d12',61,-34,max(1.5,u*.5),max(1.5,u*.5));
  poly(g,maneD,[20,-103,48,-92,62,-54,52,-58,48,-44,40,-62,34,-58,28,-80]);poly(g,mane,[20,-103,47,-92,58,-60,46,-68,38,-72,28,-84]);poly(g,md,[52,-50,50,-62,59,-52])
 }else{
  poly(g,dk,[14,-92,38,-124,54,-126,58,-104,46,-72,26,-66]);poly(g,md,[14,-95,36,-126,53,-127,55,-106,42,-76,24,-72]);poly(g,lt,[22,-98,38,-122,46,-122,42,-100,30,-84]);
  poly(g,md,[42,-131,56,-132,66,-122,83,-104,82,-96,74,-93,62,-101,50,-106,42,-116]);poly(g,lt,[48,-130,56,-131,66,-120,80,-105,72,-106,58,-116]);oval(g,dk,79,-98,4.6,4);oval(g,'#0e0d12',81,-101,max(1.4,u*.45),max(1.2,u*.4));
  if(pinto)poly(g,'#8f4a24',[42,-131,56,-132,60,-124,50,-108,42,-116]);if(coat===0)poly(g,'#f0dca4',[60,-125,64,-124,79,-106,75,-106]);
  oval(g,'#0e0d12',61,-119,max(1.8,u*.55),max(1.8,u*.55));line(g,'#0e0d12',max(1.1,u*.35),[74,-95,68,-98]);
  poly(g,dk,[44,-130,45,-145,53,-133]);poly(g,md,[48,-130,51,-146,57,-132]);
  if(go){
   poly(g,maneD,[52,-136,34,-138+fl(0),16,-132+fl(1),-4,-122+fl(2),8,-120+fl(3),-10,-106+fl(4),12,-108+fl(2),6,-96,26,-100,44,-118]);
   poly(g,mane,[53,-137,36,-136+fl(0),20,-129+fl(1),4,-120+fl(2),20,-119+fl(3),4,-108+fl(4),24,-109,42,-122]);poly(g,mane,[50,-138,64,-138+fl(1)*.4,68,-128,60,-129])
  }else{poly(g,maneD,[52,-137,34,-126,20,-96,30,-84,36,-102,46,-118]);poly(g,mane,[52,-137,36,-125,24,-100,32,-100,44,-119]);poly(g,mane,[50,-138,60,-134,63,-122,55,-128])}
 }
 g.restore();
 leg(-38,-66,ph,false,false);leg(33,-64,ph+.25,true,false)
}});
// ---------------------------------------------------------------- sheep: white, black-faced, brown
S.define('sheep',{w:120,h:96,ox:56,oy:92,pal:'1a1718 3a3230 5d4a40 8a7768 a9a294 cdc7b8 e8e3d6 fbf8ef d8b98c f0dcb8 6a4430 936448',draw(g,f,u){
 // 0-3 walking · 4-5 grazing · 6 looking up, times three fleeces
 const kind=F(f/7),q=f%7,[d,m,l,h,face]=[['#a9a294','#cdc7b8','#e8e3d6','#fbf8ef','#fbf8ef'],['#a9a294','#cdc7b8','#e8e3d6','#fbf8ef','#1a1718'],['#3a3230','#6a4430','#936448','#a9806a','#3a3230']][kind];
 const s=q<4?sin(q/4*PI*2)*7:0,leg=(x,a)=>{line(g,face==='#fbf8ef'?'#8a7768':'#1a1718',5.4,[x,-28,x+a,-3]);line(g,'#1a1718',5,[x+a,-2,x+a+2,-2])};
 leg(-22,-s);leg(18,s);
 for(const [x,y,a,b] of [[-28,-46,18,18],[-8,-44,26,21],[14,-46,20,19]])oval(g,d,x,y+3,a,b);
 for(const [x,y,a,b] of [[-28,-50,17,16],[-8,-49,25,19],[14,-50,19,17]])oval(g,m,x,y,a,b);
 for(let i=0;i<7;i++)oval(g,l,-34+i*9,-55-3*sin(i*1.9),7.5,7);for(let i=0;i<5;i++)oval(g,h,-32+i*9,-61-2*sin(i*2.3),5,3.6);
 for(let i=0;i<6;i++)oval(g,d,-30+i*9,-35+(i&1)*4,3.6,2.6);
 const hx=q>3&&q<6?36:39,hy=q>3&&q<6?-20+(q-4)*3:q===6?-70:-62,a=q>3&&q<6?.95:.18;
 oval(g,m,29,(hy-46)/2,13,15);
 g.save();g.translate(hx,hy);g.rotate(a);oval(g,'#5d4a40',3,1,13,7.6);oval(g,face,3,0,12,6.8);oval(g,l,-6,-4,7.5,5.4);
 curve(g,'#8a7768',4,[-3,-5,-14,-15,-20,-2,-10,1]);curve(g,'#d8b98c',2.4,[-3,-6,-13,-15,-19,-3,-11,0]);
 oval(g,'#1a1718',5,-2,max(1.4,u*.5),max(1.4,u*.5));oval(g,face==='#1a1718'?'#5d4a40':'#d8b98c',14,1.4,2.4,2);line(g,face,4,[-2,-3,-9,1]);g.restore();
 leg(-27,s);leg(23,-s)
}});
// ---------------------------------------------------------------- painted fronts; roofs and walls behind them are solids
const WOOD=[['#6a2226','#9c2f2c','#c94a3a','#e57058'],['#8a6420','#c8922e','#e9bd4e','#f6db86'],['#27486c','#3a6c96','#5b95bd','#8fbdd4'],['#a9a9a4','#d2d2ca','#efeee6','#ffffff'],['#1b1d26','#39323a','#5b5f68','#7d828a'],['#26352a','#3d5a44','#5c8460','#86ad7c'],['#6a2226','#9c2f2c','#c94a3a','#e57058'],['#a9a9a4','#d2d2ca','#efeee6','#ffffff']];
const HP='1b1d26 39323a 6a2226 9c2f2c c94a3a e57058 8a6420 c8922e e9bd4e f6db86 27486c 3a6c96 5b95bd 8fbdd4 a9a9a4 d2d2ca efeee6 ffffff 26352a 3d5a44 5c8460 86ad7c 4a3a2c 5b5f68 7d828a ffdf86 ffb84a 2c3f52 6f93ab cc4138 3a2c22 5d4630 8a6a48';
const pane=(g,u,night,x,y,a=11,b=14)=>{box(g,'#efeee6',x-1.8,y-1.8,a+3.6,b+3.6);box(g,night?'#ffdf86':'#2c3f52',x,y,a,b);if(!night)poly(g,'#6f93ab',[x,y,x+a*.6,y,x,y+b*.6]);else box(g,'#ffb84a',x,y+b*.62,a,b*.38);line(g,'#efeee6',max(1.3,u*.5),[x+a/2,y,x+a/2,y+b])};
S.define('facade',{w:104,h:108,ox:52,oy:104,pal:HP,glow:[25,26],draw(g,f,u){
 const night=f>7,v=f&7,[d,m,l,h]=WOOD[v];
 poly(g,'#39323a',[-43,3,-43,-7,43,-7,43,3]);poly(g,'#7d828a',[-43,-2,-43,-7,30,-7,30,-3]);
 poly(g,m,[-42,-6,-42,-52,0,-98,42,-52,42,-6]);poly(g,l,[-41,-7,-41,-52,-1,-95,8,-86,4,-7]);poly(g,h,[-41,-8,-41,-52,-20,-75,-27,-8]);poly(g,d,[30,-7,30,-62,42,-51,42,-7]);
 for(let x=-36;x<42;x+=6.5)line(g,x<4?m:d,max(.9,u*.32),[x,-8,x,-50-max(0,42-abs(x))*1.02]);
 pane(g,u,night,-30,-42);pane(g,u,night,18,-42);pane(g,u,night,-6,-74,11,13);
 box(g,'#efeee6',-8,-35,15,29);box(g,v===3||v===7?'#9c2f2c':'#3a6c96',-5.5,-32,10,26);oval(g,'#e9bd4e',2,-18,1.4,1.4);
 line(g,'#ffffff',max(3.4,u),[-45,-48,0,-97,45,-48]);line(g,'#efeee6',max(2,u*.6),[-41,-8,-41,-50]);line(g,'#a9a9a4',max(2,u*.6),[41,-8,41,-50])
}});
S.define('longwall',{w:156,h:60,ox:78,oy:56,pal:HP,glow:[25,26],draw(g,f,u){
 const night=f>7,v=f&7,[d,m,l,h]=WOOD[v];
 poly(g,'#39323a',[-75,3,-75,-7,75,-7,75,3]);poly(g,'#7d828a',[-75,-2,-75,-7,60,-7,60,-3]);
 box(g,m,-74,-53,148,47);box(g,l,-74,-46,92,39);box(g,h,-74,-40,30,32);box(g,d,-74,-53,148,6);for(let x=-68;x<74;x+=6.5)line(g,x<18?m:d,max(.9,u*.32),[x,-8,x,-47]);
 [-62,-36,18,44].forEach(x=>pane(g,u,night,x,-38,13,16));box(g,'#efeee6',-10,-38,17,32);box(g,v===3||v===7?'#9c2f2c':'#3a6c96',-7,-35,11,29);line(g,'#efeee6',max(2,u*.6),[-73,-8,-73,-50]);line(g,'#a9a9a4',max(2,u*.6),[73,-8,73,-50])
}});
S.define('turfront',{w:74,h:92,ox:37,oy:88,pal:HP+' 2f4a22 4a7030 6d9640 97bb58 bcd67c',glow:[25,26],draw(g,f,u){
 poly(g,'#1b1d26',[-33,2,-33,-40,0,-82,33,-40,33,2]);poly(g,'#d2d2ca',[-27,0,-27,-41,0,-75,27,-41,27,0]);poly(g,'#ffffff',[-27,0,-27,-41,-1,-73,4,-70,2,0]);for(let k=-22;k<27;k+=7)line(g,'#a9a9a4',max(.9,u*.3),[k,-2,k,-40]);
 box(g,'#5d4630',-7,-31,14,31);box(g,'#8a6a48',-6,-30,6,30);pane(g,u,f,-23,-30,10,12);pane(g,u,f,13,-30,10,12);pane(g,u,f,-5,-56,10,11);
 line(g,'#4a7030',10,[-34,-37,0,-81,34,-37]);line(g,'#97bb58',max(2.6,u*.8),[-35,-41,0,-86]);line(g,'#5b5f68',8,[-32,-32,-32,0]);line(g,'#39323a',8,[32,-32,32,0]);for(let y=-28;y<0;y+=7)line(g,'#1b1d26',max(1.4,u*.4),[-36,y,-28,y])
}});
S.define('chapel',{w:84,h:98,ox:42,oy:94,pal:HP+' b7bfc4 dfe3e2 8d97a0',glow:[25,26],draw(g,f,u){
 const win=(x,y)=>{poly(g,'#8d97a0',[x-6,y+20,x-6,y,x,y-9,x+6,y,x+6,y+20]);poly(g,f?'#ffdf86':'#2c3f52',[x-4,y+18,x-4,y+1,x,y-5,x+4,y+1,x+4,y+18]);if(f)box(g,'#ffb84a',x-4,y+12,8,6);else poly(g,'#6f93ab',[x-4,y+8,x-4,y+1,x,y-5,x+1,y])};
 poly(g,'#5b5f68',[-36,2,-36,-6,36,-6,36,2]);poly(g,'#dfe3e2',[-34,-6,-34,-50,0,-86,34,-50,34,-6]);poly(g,'#ffffff',[-33,-7,-33,-50,-1,-84,6,-78,2,-7]);for(let x=-28;x<34;x+=7)line(g,'#b7bfc4',max(.8,u*.3),[x,-8,x,-48]);
 win(-22,-32);win(22,-32);poly(g,'#6a2226',[-9,-6,-9,-28,0,-37,9,-28,9,-6]);poly(g,'#cc4138',[-7,-6,-7,-27,-1,-34,-1,-6]);line(g,'#9c2f2c',5,[-37,-47,0,-87,37,-47])
}});
// ---------------------------------------------------------------- harbour seal
S.define('seal',{w:170,h:78,ox:84,oy:72,pal:'14151b 2f323c 4c515e 6d7480 939aa3 b9bfc4 dadedd f4f5f0 1a1a20',draw(g,f,u){
 // coat*4: 0 resting · 1 head up · 2 yawning · 3 scratching
 const c=F(f/4),q=f&3,[d,m,l,h]=[['#2f323c','#4c515e','#6d7480','#939aa3'],['#6d7480','#939aa3','#b9bfc4','#dadedd']][c];
 poly(g,d,[-52,-14,-74,-30,-82,-26,-74,-18,-84,-12,-68,-8,-48,-6]);
 poly(g,d,[-60,-12,-44,-28,-12,-40,20,-38,42,-26,50,-6,30,1,-40,1]);poly(g,m,[-58,-12,-42,-28,-12,-39,20,-37,40,-26,44,-12,10,-6,-40,-5]);poly(g,l,[-46,-24,-14,-37,16,-35,30,-28,4,-24,-26,-20]);poly(g,h,[-30,-31,-12,-36,10,-34.5,0,-31]);
 for(let i=0;i<22;i++)oval(g,i%3?d:h,-44+rand(i*3+c)*78,-9-rand(i*5+c)*20,2.2,1.6);
 const up=q===1||q===2,hx=up?52:56,hy=up?-46:-17;
 if(up){poly(g,m,[18,-36,40,-56,60,-46,52,-12,30,-4]);poly(g,l,[24,-36,40,-54,48,-50,40,-28])}
 oval(g,d,hx,hy+1,16,12.5);oval(g,m,hx-1,hy-1,15,11.5);oval(g,l,hx-3,hy-5,10,6);oval(g,h,hx+11,hy+3,6.4,5);oval(g,'#14151b',hx+15.5,hy+.5,2.6,2);oval(g,'#14151b',hx+4,hy-2.5,max(2.5,u*.7),max(2.5,u*.7));
 if(q===2){poly(g,'#14151b',[hx+8,hy+4,hx+18,hy+3,hx+13,hy+11])}
 for(let i=0;i<3;i++)line(g,'#f4f5f0',max(.7,u*.22),[hx+12,hy+3+i,hx+20,hy+4+i*3]);
 poly(g,d,q===3?[20,-14,34,-30,42,-26,30,-8]:[14,-10,30,-8,40,2,24,3,10,-2]);line(g,'#14151b',max(1.2,u*.4),[-40,1,36,1])
}});
// ---------------------------------------------------------------- rocks, ice, plants, people
function shards(g,out,seed,count,cols,box4,slant=.3){
 g.save();g.beginPath();for(let i=0;i<out.length;i+=2)i?g.lineTo(out[i],out[i+1]):g.moveTo(out[i],out[i+1]);g.closePath();g.clip();
 const [x0,y0,x1,y1]=box4;
 for(let i=0;i<count;i++){
  const a=rand(seed+i*7),b=rand(seed+i*7+1),c=rand(seed+i*7+2),x=x0+(x1-x0)*a,y=y0+(y1-y0)*b,s=(x1-x0)*(.03+.07*c),t=(y1-y0)*(.06+.16*rand(seed+i*7+3));
  const lit=1-a+.22*(rand(seed+i*7+4)-.5),k=max(0,min(cols.length-1,F(lit*cols.length)));poly(g,cols[k],[x-s,y+t,x-s*.7+slant*t*.4,y-t*.7,x+slant*t*.7,y-t,x+s*.8,y-t*.2,x+s,y+t*.9])
 }
 g.restore()
}
// Reynisdrangar: basalt needles, 100 = height
const STACKS=[
 [-30,2,-27,-14,-23,-30,-21,-44,-16,-56,-13,-70,-9,-78,-7,-92,-3,-100,1,-96,3,-84,7,-74,9,-62,14,-52,15,-38,21,-24,24,-10,29,2],
 [-52,2,-49,-14,-42,-26,-40,-40,-34,-48,-31,-62,-26,-66,-21,-60,-18,-48,-12,-40,-7,-44,-3,-60,1,-76,5,-94,9,-100,13,-90,15,-74,21,-62,23,-46,30,-34,34,-18,41,-8,44,2],
 [-60,2,-56,-22,-50,-38,-47,-56,-38,-66,-26,-70,-14,-66,-4,-71,8,-69,20,-72,33,-64,42,-52,48,-34,52,-16,58,2,32,2,29,-14,22,-27,12,-31,3,-26,-3,-12,-5,2],
 [-24,2,-22,-20,-17,-36,-18,-52,-13,-66,-11,-82,-6,-88,-2,-82,1,-66,2,-46,6,-34,9,-40,12,-54,16,-52,18,-36,24,-22,27,2],
 [-70,2,-66,-16,-54,-28,-46,-24,-38,-34,-26,-30,-14,-38,-2,-33,12,-40,26,-28,40,-31,52,-18,66,-12,72,2]
];
S.define('stack',{w:156,h:108,ox:78,oy:102,pal:'0f1118 1b1f2a 2a303c 3c4450 535c66 6f7880 96a09f 3f5333 5a7040 e4e9e6 ffffff',draw(g,f,u){
 const o=STACKS[f%5],xs=o.filter((_,i)=>!(i&1)),x0=min(...xs),x1=max(...xs),ys=o.filter((_,i)=>i&1),y0=min(...ys);
 poly(g,'#1b1f2a',o);shards(g,o,f*991+3,170,['#0f1118','#1b1f2a','#1b1f2a','#2a303c','#3c4450','#535c66','#6f7880'],[x0,y0,x1,2]);
 g.save();g.beginPath();for(let i=0;i<o.length;i+=2)i?g.lineTo(o[i],o[i+1]):g.moveTo(o[i],o[i+1]);g.closePath();g.clip();
 for(let i=0;i<16;i++){const x=x0+rand(f*31+i)*(x1-x0),y=y0+rand(f*37+i)*90;line(g,'#0f1118',max(1,u*.45),[x,y,x+3,y+9+rand(i)*18])}
 for(let i=2;i<o.length-2;i+=2){const x=o[i],y=o[i+1];if(y>-24)continue;if(rand(f*13+i*5)<.30||y<-88){oval(g,'#3f5333',x+1,y+2,4.4,2.2);oval(g,'#5a7040',x,y+1,3.2,1.5)}else oval(g,'#535c66',x-1,y+2,3,1.4);if(rand(f*7+i)>.45)line(g,'#e4e9e6',max(1,u*.4),[x+2,y+4,x+3,y+10+rand(i)*9])}
 box(g,'#0f1118',x0,-5,x1-x0,8);g.restore();
 for(let x=x0-5;x<x1+5;x+=4){oval(g,'#e4e9e6',x,1.6+rand(x+f)*1.6,3.4,1.5+rand(x*3+f)*2);if(rand(x*7+f)>.5)oval(g,'#ffffff',x,0-rand(x)*4,2,1.6)}
}});
S.define('skerry',{w:170,h:52,ox:84,oy:46,pal:'0f1118 1b1f2a 2a303c 3c4450 535c66 6f7880 5f7f38 8a6a34 e4e9e6 ffffff',draw(g,f,u){
 const o=[-78,3];for(let i=0;i<=12;i++)o.push(-74+i*12.2,-8-24*sin(i/12*PI)**.7*(.6+.6*rand(f*17+i)));o.push(80,3);
 poly(g,'#1b1f2a',o);shards(g,o,f*577+9,80,['#0f1118','#1b1f2a','#2a303c','#3c4450','#535c66','#6f7880'],[-78,-36,80,3],.6);
 for(let i=0;i<14;i++)oval(g,i&1?'#8a6a34':'#5f7f38',-66+rand(f*5+i)*130,-4-rand(i*3+f)*6,5,1.8);
 for(let x=-82;x<84;x+=5){oval(g,'#e4e9e6',x,2+rand(x+f),4,1.6+rand(x*3+f)*1.7);if(rand(x*7+f)>.6)oval(g,'#ffffff',x,-1-rand(x)*3,2.4,1.6)}
}});
// Glassy ice from the lagoon, stranded on black sand
S.define('ice',{w:150,h:104,ox:74,oy:98,pal:'1f5878 3a86a8 66b2c8 93d2dc bfe8ea e2f7f4 ffffff 7a8f9c',draw(g,f,u){
 const o=[[-60,3,-66,-22,-48,-50,-30,-58,-16,-84,4,-92,18,-70,36,-64,54,-36,64,-20,60,3],[-50,3,-58,-30,-44,-46,-22,-44,-6,-60,20,-56,30,-38,52,-30,58,3],[-34,3,-38,-34,-26,-66,-12,-96,2,-88,10,-60,28,-46,34,-18,30,3],[-66,3,-70,-16,-46,-30,-20,-26,6,-38,34,-30,62,-22,68,3]][f%4];
 poly(g,'#66b2c8',o);shards(g,o,f*313+77,70,['#1f5878','#3a86a8','#66b2c8','#93d2dc','#bfe8ea','#e2f7f4','#ffffff'],[-68,-92,66,2],.5);
 for(let i=2;i<o.length/2-1;i++)line(g,i<o.length/4?'#ffffff':'#bfe8ea',max(2,u*.7),[o[i*2]+2,o[i*2+1]+2,o[i*2+2]+1,o[i*2+3]+2]);
 for(let i=0;i<7;i++){const x=-40+rand(f*3+i)*80,y=-12-rand(f*5+i)*34;line(g,i&1?'#ffffff':'#3a86a8',max(1.2,u*.4),[x,y,x+8+rand(i)*8,y-9])}
 line(g,'#1f5878',max(2,u*.7),[-58,1,58,1])
}});
S.define('tuft',{w:70,h:62,ox:34,oy:58,pal:'26391f 3c5a28 577d34 7ba246 a5c662 d3dc8e f4f5ee ffffff 5a4aa0 8a78cf b9a9ea',draw(g,f,u){
 // 0-2 grass · 3-4 cotton grass · 5-6 lupins
 const kind=f<3?0:f<5?1:2;
 for(let i=0;i<20;i++){const x=(rand(f*41+i)-.5)*40,h=(kind?22:28)+rand(f*43+i)*22,b=(rand(f*47+i)-.35)*20;curve(g,['#26391f','#3c5a28','#577d34','#7ba246','#a5c662'][i%5],max(2.2,u*.8),[x,1,x,-h*.5,x+b*.4,-h*.8,x+b,-h])}
 if(kind===1)for(let i=0;i<7;i++){const x=(rand(f*51+i)-.5)*46,y=-34-rand(f*53+i)*20;line(g,'#577d34',max(1.4,u*.5),[x*.7,-4,x,y]);oval(g,'#f4f5ee',x+3,y+2,5,4);oval(g,'#ffffff',x+1.6,y+.4,3.4,2.4)}
 if(kind===2)for(let i=0;i<6;i++){const x=-24+i*9+rand(f*51+i)*5,y=-30-rand(f*57+i)*22;line(g,'#3c5a28',max(2,u*.6),[x*.8,-4,x,y+8]);for(let k=0;k<5;k++)oval(g,['#5a4aa0','#8a78cf','#8a78cf','#b9a9ea','#b9a9ea'][k],x-(k&1),y+12-k*4.2,4.6-k*.7,3)}
}});
S.define('hiker',{w:64,h:112,ox:30,oy:108,pal:'1b1d26 2f3b52 46587a c8871c efb42a ffd95e f0c39a a86a44 b8323a 7d828a',draw(g,f,u){
 const c=F(f/8),s=sin((f&7)/8*PI*2)*10,[d,m,l]=c?['#7d2028','#b8323a','#d8535a']:['#c8871c','#efb42a','#ffd95e'];
 line(g,'#1b1d26',7.4,[2,-46,2-s*.5,-24,2-s,-3]);line(g,'#2f3b52',7.4,[-2,-46,-2+s*.6,-25,-2+s,-3]);line(g,'#1b1d26',6,[-3+s,-2,3+s,-2]);line(g,'#1b1d26',6,[1-s,-2,7-s,-2]);
 poly(g,'#1b1d26',[-19,-80,-9,-84,-8,-52,-18,-54]);poly(g,'#46587a',[-18,-79,-11,-82,-11,-62,-18,-62]);
 poly(g,d,[-10,-84,10,-84,14,-42,-12,-42]);poly(g,m,[-9,-84,6,-84,8,-43,-11,-43]);poly(g,l,[-8,-83,0,-83,-1,-50,-9,-50]);
 line(g,m,6,[5,-78,9+s*.5,-62,13+s*.7,-50]);oval(g,'#f0c39a',13+s*.7,-48,2.8,2.8);
 oval(g,m,1,-93,9.5,10);oval(g,l,-1,-96,7,6);oval(g,'#f0c39a',5.5,-92,5.6,6.6);oval(g,'#1b1d26',8,-93,max(1,u*.35),max(1,u*.35))
}});
S.define('boat',{w:150,h:104,ox:74,oy:90,pal:'1b1d26 6a1f22 a92c2a d8493a f0795c efeee6 b7bfc4 8d97a0 2c3f52 6f93ab ffdf86 e9bd4e 2a5a78 ffffff',glow:[10],draw(g,f,u){
 poly(g,'#6a1f22',[-62,-28,-52,4,46,4,68,-34,40,-26]);poly(g,'#d8493a',[-62,-28,-56,-12,54,-14,68,-34,40,-26]);poly(g,'#f0795c',[-62,-28,-60,-23,48,-22,68,-34,40,-26]);line(g,'#ffffff',max(2,u*.6),[-54,-8,52,-10]);
 poly(g,'#b7bfc4',[-26,-28,-26,-58,14,-58,18,-28]);poly(g,'#efeee6',[-26,-28,-26,-58,-2,-58,-2,-28]);poly(g,'#a92c2a',[-31,-57,-29,-63,17,-63,19,-57]);
 [-22,-8,5].forEach(x=>{box(g,f?'#ffdf86':'#2c3f52',x,-52,9,11);if(!f)poly(g,'#6f93ab',[x,-52,x+6,-52,x,-46])});
 line(g,'#1b1d26',max(2,u*.6),[-8,-62,-8,-94]);line(g,'#8d97a0',max(1.3,u*.4),[-8,-90,56,-34]);line(g,'#8d97a0',max(1.3,u*.4),[-8,-90,-56,-30]);line(g,'#e9bd4e',max(1.8,u*.6),[-8,-74,-40,-52]);oval(g,'#ffdf86',-8,-95,2.6,2.6);
 [-44,-36].forEach(x=>oval(g,'#e9bd4e',x,-30,4,4));for(let x=-64;x<62;x+=5)oval(g,'#ffffff',x,4+rand(x+9),4,1.8)
}});
S.define('bale',{w:60,h:46,ox:30,oy:42,pal:'7d8a90 a9b6b8 d6dfdd f6faf6 ffffff d77c98 f0a9bc ffd2dc 8fbfa8 b7dcc6',draw(g,f){
 const [d,m,l]=[['#7d8a90','#d6dfdd','#ffffff'],['#d77c98','#f0a9bc','#ffd2dc'],['#8fbfa8','#b7dcc6','#f6faf6']][f%3];
 oval(g,d,2,-18,24,19);oval(g,m,-1,-20,22,17);oval(g,l,-7,-26,11,7);line(g,d,1.6,[6,-37,12,-20,6,-3]);line(g,d,1.4,[-22,-18,20,-18])
}});
S.define('tern',{w:120,h:70,ox:58,oy:38,pal:'14161f 8b95a4 b9c3cc e3e9ec ffffff c63a34',solid:.3,draw(g,f,u){
 const l=sin(f/6*PI*2);line(g,'#b9c3cc',max(3,u),[-18,1,-42,-3]);line(g,'#b9c3cc',max(3,u),[-18,2,-40,6]);
 poly(g,'#8b95a4',[10,-1,-6,-1,-20,-l*24-2,-34,-l*20+6,-16,-l*30-4,4,-l*20]);oval(g,'#e3e9ec',0,1,20,6.4);oval(g,'#ffffff',2,2.6,16,4);oval(g,'#14161f',18,-2.6,7,3.6);oval(g,'#ffffff',19,1,6.4,3);line(g,'#c63a34',max(2.4,u*.8),[24,0,34,2]);
 poly(g,'#b9c3cc',[12,0,-8,0,-14,-l*27,-30,-l*25+5,-8,-l*34-2,8,-l*20]);line(g,'#ffffff',max(1.4,u*.5),[10,-1,5,-l*20,-8,-l*32])
}});
const V=K.solids(),inkOf=new Map();let vClip=null,vA=0;
// The solids draw through this adapter straight into the frame, clipped by nearer ground.
const G={c:0,set fillStyle(v){let q=inkOf.get(v);if(q===undefined){const p=parseInt(v.slice(1),16);q=abgr(p>>16,p>>8&255,p&255);inkOf.set(v,q)}this.c=q},
 fillRect(x,y,a,b){const x1=min(w,x+a);for(let xx=max(0,x);xx<x1;xx++){const lim=vClip?(xx>=vA&&xx<vA+vClip.length?vClip[xx-vA]:0):h;for(let yy=max(0,y),e=min(h,y+b,lim);yy<e;yy++)pix[yy*w+xx]=this.c}}};
function solid(d,x,reach,fn){const k=f/d,sx=w*.5+(x-X)*k,q=reach*k+3;if(sx+q<0||sx-q>w)return;list.push({d,x0:sx-q,x1:sx+q,fn:o=>{vClip=o.clip;vA=o.a;fn();vClip=null}})}
const TURF=['#37502f','#456036','#54703c','#6f8a4a'],TIN=['#7d3030','#933a35','#a8463d','#bb5a4c'],SLATE=['#4a505a','#59606b','#69717c','#7b838d'];
// A roof slope from eave (a0,a1) to ridge (b0,b1) with rows of turf, tin or slate.
function slope(a0,a1,b1,b0,cols,seed,kx,bright){
 const P=(u,v)=>[0,1,2].map(i=>(a0[i]*(1-u)+a1[i]*u)*(1-v)+(b0[i]*(1-u)+b1[i]*u)*v),nv=kx>7?5:kx>3?3:1,nu=kx>7?9:kx>3?4:1;
 if(nv===1){V.face(cols[2],[...a0,...a1,...b1,...b0],bright);return}
 for(let j=0;j<nv;j++){V.face(cols[1+(j&1)],[...P(0,j/nv),...P(1,j/nv),...P(1,(j+1)/nv),...P(0,(j+1)/nv)],bright);for(let i=0;i<nu;i++){const q=rand(seed+i*7+j*31);if(q>.45)continue;const u=i/nu,u1=min(1,u+.5/nu+q*.12);V.face(cols[q<.18?3:q<.32?0:2],[...P(u,j/nv),...P(u1,j/nv),...P(u1,(j+.8)/nv),...P(u,(j+.8)/nv)],bright)}}
}
// Gable towards us, ridge running away; or the long side towards us.
function house(x,d,e,s,v,lit,long,seed){
 const H=7.2*s,wd=6.1*s,l=(long?10.4:8.6)*s,wall=H*.52,kx=f/d*s,[,m,li]=WOOD[v],roof=v===0||v===2?TURF:v===3||v===4?SLATE:TIN,ov=.35*s;
 solid(d,x,long?l*.6+2:wd+2,()=>{
  if(eye>e+4){const q=long?l/2:wd/2,b=long?wd:l;V.face('#36502f',[x+q,d,e+.1,x+q+2.6*s,d+.8*s,e+.1,x+q+2.6*s,d+b+.8*s,e+.1,x+q,d+b,e+.1])}
  if(long){
   const w2=l/2+ov,dm=d+wd/2,d1=d+wd+ov,d0=d-ov;V.box({x,d,w:l,l:wd,h:wall,e,front:null,side:m,top:roof[0]});
   if((eye-e-H)/dm>(H-wall)/(wd/2))slope([x+w2,d1,e+wall],[x-w2,d1,e+wall],[x-w2,dm,e+H],[x+w2,dm,e+H],roof,seed+5,kx,.80);
   if(X<x-l/2)V.face(li,[x-l/2,d,e+wall,x-l/2,d+wd,e+wall,x-l/2,dm,e+H],.86);if(X>x+l/2)V.face(li,[x+l/2,d,e+wall,x+l/2,d+wd,e+wall,x+l/2,dm,e+H],.74);
   put2('longwall',v+(lit?8:0),x,d,H,e);slope([x-w2,d0,e+wall-.1],[x+w2,d0,e+wall-.1],[x+w2,dm,e+H],[x-w2,dm,e+H],roof,seed,kx,1.02);
   V.box({x:x+l*.2,d:dm,w:.8*s,l:.8*s,h:1.3*s,e:e+H-.35*s,front:'#6d7480',side:'#59606b',top:'#8b929c'})
  }else{
   const w2=wd/2+ov,d1=d+l,ew=e+wall-.12*s,left=(X-x+w2)*-(H-wall)+(eye-ew)*w2,right=(X-x-w2)*(H-wall)+(eye-ew)*w2;V.box({x,d,w:wd,l,h:wall,e,front:null,side:m,top:roof[0]});
   if(right>0)slope([x+w2,d,ew],[x+w2,d1,ew],[x,d1,e+H],[x,d,e+H],roof,seed,kx,.80);if(left>0)slope([x-w2,d,ew],[x-w2,d1,ew],[x,d1,e+H],[x,d,e+H],roof,seed+9,kx,1.04);
   V.box({x,d:d+l*.55,w:.8*s,l:.8*s,h:1.4*s,e:e+H-.5*s,front:'#6d7480',side:'#59606b',top:'#8b929c'});put2('facade',v+(lit?8:0),x,d,H,e)
  }
 })
}
const put2=(name,fr,x,d,size,e)=>{const k=f/d,H=HEIGHT[name]*size*k/100;if(H<2)return;blit({name,frame:fr,d,sx:w*.5+(x-X)*k,sy:ground(d)-e*k,H,flip:false,k,lift:e,alpha:1,clip:vClip,a:vA},false)};
function turfFarm(x,d,e,s,lit){
 solid(d,x,14*s,()=>{const kx=f/d*s,H=5.2*s,wd=4.4*s,l=8.5*s;for(const q of (X>x?[-1,0,1]:[1,0,-1])){const c=x+q*(wd+.75*s),ew=e+H*.5,w2=wd/2+.55*s;
  V.box({x:c,d,w:wd+.9*s,l,h:H*.5,e,front:'#5b6048',side:'#56773f',top:'#46663a'});slope([c+w2,d,ew],[c+w2,d+l,ew],[c,d+l,e+H],[c,d,e+H],TURF,q*7+3,kx,.82);slope([c-w2,d,ew],[c-w2,d+l,ew],[c,d+l,e+H],[c,d,e+H],TURF,q*7+11,kx,1.04);put2('turfront',lit?1:0,c,d,H,e)}})
}
function church(x,d,e,s,lit){
 solid(d,x,9*s,()=>{const kx=f/d*s,H=7.6*s,wd=6.4*s,l=12*s,wall=H*.56,w2=wd/2+.3*s,ew=e+wall-.1*s;
  V.box({x,d,w:wd,l,h:wall,e,front:null,side:'#d3d8d9',top:'#8b3a34'});if(X>x+wd/2||X<x-wd/2){const q=X<x?-1:1;for(let j=0;j<3;j++){const a=d+l*(.22+j*.25);V.face(lit?'#ffcf74':'#3d5164',[x+q*wd/2,a,e+wall*.3,x+q*wd/2,a+l*.1,e+wall*.3,x+q*wd/2,a+l*.1,e+wall*.8,x+q*wd/2,a,e+wall*.8],lit&&lamp.night>.4?2.6:1)}}
  slope([x+w2,d,ew],[x+w2,d+l,ew],[x,d+l,e+H],[x,d,e+H],TIN,3,kx,.80);slope([x-w2,d,ew],[x-w2,d+l,ew],[x,d+l,e+H],[x,d,e+H],TIN,8,kx,1.05);put2('chapel',lit?1:0,x,d,H,e);
  const tw=2.1*s,te=e+H*.80;V.box({x,d:d+.3*s,w:tw,l:tw,h:H*.52,e:te,front:'#eceeec',side:'#d3d8d9',top:'#8b3a34'});V.face('#4d5663',[x-.45*s,d+.3*s,te+H*.16,x+.45*s,d+.3*s,te+H*.16,x+.45*s,d+.3*s,te+H*.38,x-.45*s,d+.3*s,te+H*.38]);
  V.hip({x,d:d-.05*s,w:tw*1.35,l:tw*1.35,h:H*.44,e:te+H*.52,roof:'#a8463d'});const ce=te+H*.96;V.face('#d9b45c',[x-.09*s,d+1.2*s,ce,x+.09*s,d+1.2*s,ce,x+.09*s,d+1.2*s,ce+1.3*s,x-.09*s,d+1.2*s,ce+1.3*s]);V.face('#d9b45c',[x-.4*s,d+1.2*s,ce+.75*s,x+.4*s,d+1.2*s,ce+.75*s,x+.4*s,d+1.2*s,ce+.95*s,x-.4*s,d+1.2*s,ce+.95*s])})
}
function lighthouse(x,d,e,s){
 solid(d,x,6*s,()=>{const L=(r0,h0,r1,h1,color,top)=>V.lathe({x,d,r0:2.2*s,e,profile:[r0*s,h0*s,r1*s,h1*s],color,top});
  L(2.5,0,2.4,.6,'#7d838b','#8b929c');L(2.05,.6,1.86,2.9,'#e8ebe9');L(1.86,2.9,1.74,4.4,'#b04438');L(1.74,4.4,1.58,6.5,'#e8ebe9');L(1.58,6.5,1.47,8,'#b04438');L(1.47,8,1.42,8.6,'#e8ebe9');L(2.0,8.6,2.0,8.85,'#59606b','#7b838d');
  L(1.0,8.85,1.0,10.3,lamp.night>.4?'#ffffff':'#a9c0cc');if(lamp.night>.3||lamp.dusk>.5){const c=lut[47*16+13],sx=R(w*.5+(x-X)*f/(d+1.2*s)),q=max(1,R(.8*s*f/d));for(let yy=R(V.py(d+1.2*s,e+10.1*s));yy<V.py(d+1.2*s,e+9*s);yy++)for(let xx=sx-q;xx<=sx+q;xx++)if(xx>=0&&xx<w&&yy>=0&&yy<h&&vClip&&xx>=vA&&xx<vA+vClip.length&&yy<vClip[xx-vA])pix[yy*w+xx]=c}
  L(1.25,10.3,.12,11.6,'#a8463d')})
}
// Needles, skerries and stranded ice are rounded bodies: thinner slices behind the painted front.
function body(name,frame,x,d,size,o={}){
 const len=(o.len||.5)*size,rise=eye*len*f/(d*d),N=rise<1.2?0:min(16,C(rise/1.6));
 for(let j=N;j>0;j--){const v=j/(N+1),q=sqrt(1-v*v*.92);put(name,frame,x,d+len*v,size*(name==='stack'?(.30+.70*q):(.42+.58*q)),{...o,still:true})}
 put(name,frame,x,d,size,o)
}
const BACK={horse:{w:.62,h:.99,l:.42},sheep:{w:.56,h:.66,l:.40},boat:{w:1.0,h:.29,l:.42},seal:{w:.6,h:.33,l:.3}};
const HEIGHT={puffin:112,puffly:112,horse:160,sheep:96,facade:108,longwall:60,turfront:92,chapel:98,seal:78,stack:108,skerry:52,ice:104,tuft:62,hiker:112,boat:104,bale:46,tern:70};

// ================================================================ coast scenes
const P=230,C0=38,BEACH=44,SEQ=[[0,1,2,3,4,5,6,7],[0,5,2,1,4,3,6,7],[4,1,6,3,0,7,2,5]];
// 0 tall columns with a cave · 1 bay with needles · 2 farm · 3 waterfall · 4 puffin terraces and lighthouse · 5 ice beach · 6 church · 7 bay with arch and boat
const kindAt=i=>SEQ[i>=-8&&i<8?0:mod(F(i/8)*2+1,3)][mod(i,8)];
const sceneAt=x=>R((x-C0)/P),cxOf=i=>i*P+C0+(i>-2&&i<1?0:(rand(i*13+5)-.5)*50);
const heads=new Map();
function head(i){
 let q=heads.get(i);if(q!==undefined)return q;
 const k=kindAt(i),s=i*617;q=k===0?{cx:cxOf(i),a:58+rand(s)*10,H:13+rand(s+1)*2.4,f0:72+rand(s+2)*4,s:s+71,cave:cxOf(i)+(rand(s+3)-.6)*26,i}:k===4?{cx:cxOf(i),a:66+rand(s)*12,H:7+rand(s+1)*1.8,f0:62+rand(s+2)*4,s:s+71,cave:1e9,i}:null;
 heads.set(i,q);if(heads.size>400)heads.clear();return q
}
const frontOf=(q,x)=>{const u=(x-q.cx)/q.a;return q.f0+5*n(x,q.s,23)+2.4*n(x,q.s+9,8)+26*u*u*u*u};
const topOf=(q,x)=>{const u=abs(x-q.cx)/q.a;return q.H*(1-.42*u*u*u)*(.88+.30*n(x,q.s+3,17))*sm(1,.80,u)};
// Height of one hexagonal prism. Broken steps in front, then the organ-pipe wall.
function column(x,d,r,r2){
 const q=head(sceneAt(x));if(!q)return 0;const u=abs(x-q.cx)/q.a;if(u>=1)return 0;
 const g=d-frontOf(q,x);if(g<-15||g>15)return 0;const T=topOf(q,x);
 if(g<0){const p=(g+15)/15,cave=sm(12,6,abs(x-q.cave)),lump=sat(.52+1.25*n(x,d*1.6,5.2));if(r2<.75-.9*p*lump+cave||lump<.12)return 0;return min(T,(.25+p*p*(q.H>12?6.4:3.4)*lump*(.45+.75*r))*sm(1,.8,u))}
 return max(0,min(T+(r-.5)*1.1,(q.H>12?9:3.2)+g*(q.H>12?3.4:.75)+2.2*r))
}
// Moss wall with the waterfall
const fallsAt=i=>kindAt(i)===3?{cx:cxOf(i),a:104,d:122+rand(i*7)*10,H:25+rand(i*11)*5,w:4.4+rand(i*17)*1.6,s:i*331}:null;
const fallFront=(q,x)=>{const v=(x-q.cx)/q.a;return q.d+7*exp(-(((x-q.cx)/13)**2))-26*v*v+4*n(x,q.s,19)+1.6*n(x,q.s+5,6)};
function bay(x,d){
 // >0 inside the water behind the beach bar
 let b=-1;const c=sceneAt(x);
 for(let i=c-1;i<=c+1;i++){const k=kindAt(i);if(k!==1&&k!==7&&k!==5)continue;const u=(x-cxOf(i))/(k===5?100:138),top=k===5?330:760,v=d<200?(200-d)/210:(d-200)/top;b=max(b,1-u*u*(1+.0*d)-v*v*(d<200?.75:1)+.34*n(x,d,70)+.16*n(x,d,21))}
 return b
}

// ================================================================ geography
const ridge=(x,d,s)=>{const wx=x+s*.35*n(x+s*3,d,s*1.7),wd=d+s*.35*n(x,d+s*5,s*1.7),a=max(0,1-2.1*abs(n(wx,wd,s))),b=max(0,1-2.1*abs(n(wx+s,wd,s*.47))),c=1-2*abs(n(wx,wd+s,s*.21));return max(0,a*a*.64+b*a*.34+c*(.02+.07*a))};
const river=i=>({x:i===0?350:i*9400+(rand(i*13+1)-.5)*3200,k:i===0?.26:(rand(i*17+5)-.5)*.5,s:i*771});
const riverX=(q,d)=>q.x+q.k*d+520*n(d,q.s,3600)*sm(1500,5000,d)+90*n(d,q.s+7,900)+30*n(d,q.s+11,210)*sm(50,300,d);
let rvD=0,rvW=1,rvS=0,rvU=0;
function nearRiver(x,d){
 rvD=1e9;const c=R((x)/9400);
 for(let i=c-1;i<=c+1;i++){const q=river(i),e=x-riverX(q,d);if(abs(e)<rvD){rvD=abs(e);rvU=e;rvS=q.s}}
 rvW=190+.050*d+150*n(d,rvS+3,2600)
}
const caps=i=>({x:i*27000+1500+(i?(rand(i*7+1)-.5)*6000:0),d:29500+(i?rand(i*11)*4000:0),a:10800+rand(i*5+3)*2600,b:8300+rand(i*3+9)*1400,H:1480+rand(i*9)*260,s:i*37+4});
const volc=i=>({x:i*21500+4900+(i?(rand(i*19+2)-.5)*5000:0),d:15400+(i?rand(i*23)*3000:0),R:3900+rand(i*3)*700,H:1420+rand(i*31+8)*260,s:i*29+3});
const lagoon=i=>{const c=caps(i);return {x:c.x-5400,d:c.d-c.b*1.44,a:2900,b:1500,s:i*91}};
// Glacier cap: dome, tongues in the valleys, dark ridges between them. Result in ice/rock.
let iceE=0,rockE=0;
function glacier(x,d,cx,cd,a,b,H,s,rk,lead=9){
 const u=(x-cx)/a,v=(d-cd)/b,r=sqrt(u*u+v*v);iceE=rockE=0;if(r>1.75)return;
 const e=max(.001,r),cu=u/e,cv=v/e;let tg=n(cu*2.7+s*3,cv*2.7+s,1)+.5*n(cu*6+s,cv*6,1);
 if(lead<9){const q=cu*cos(lead)+cv*sin(lead);tg+=1.1*sm(.955,.995,q)-.25*sm(.86,.95,q)*sm(.985,.95,q)}
 const q=max(0,r/(1+.42*max(-.35,tg))+.045*n(x,d,a*.16));
 if(q<1)iceE=H*(1-q**1.9)*(.95+.05*n(x,d,a*.22));
 const band=sm(.36,.78,r)*sm(1.62,1.02,r);if(band>0)rockE=band*rk*ridge(x,d,a*.30)*(1-.80*sm(.02,.40,tg)*sm(1.35,.9,r))
}
let volG=0,volR=9;
function volcano(q,x,d){
 // volG: >0 glowing, <0 fresh lava field
 volG=0;volR=9;const dx=x-q.x,dz=d-q.d,r=sqrt(dx*dx+dz*dz);if(r>q.R*2.1)return 0;
 const cu=dx/(r+1),cv=dz/(r+1),foot=q.R*(1+.24*n(cu*1.6+q.s,cv*1.6,1)+.10*n(cu*4,cv*4+q.s,1)),p=1-r/foot;volR=r/q.R;let e=0;
 if(p>0){
  const rib=(n(cu*6+q.s,cv*6,1)+.55*n(cu*14,cv*14+q.s,1))*sm(0,.30,p)*sm(1,.72,p);
  e=q.H*(.26*p+.76*p**1.9)*(1+.16*rib)+30*p*n(x,d,360);
  if(r<560){const lip=230*(1-.30*sm(-.4,-.95,cv));e-=sm(lip*1.25,lip*.35,r)*190+sm(-.80,-.98,cv)*sm(620,190,r)*55;if(r<lip*.86)volG=1}
 }
 if(!volG&&cv<.35){
  const an=atan2(dz,dx);
  for(let k=0;k<2;k++){
   const reach=q.R*[1.05,1.55][k];if(r>reach)continue;
   const c=-PI/2+[-.34,.30][k]+.24*n(r,q.s+k*50,880)+.07*n(r,q.s+k*31,250),lat=abs(an-c)*r,wd=(13+30*sm(0,q.R*1.5,r))*(1+.7*n(r,k*9,340));
   if(lat<wd){volG=max(volG,1-.93*r/reach);}else if(lat<wd*5+90&&!volG)volG=-1
  }
 }
 if(!volG&&r<q.R*1.9&&n(x,d,1300)+.4*n(x,d,420)>.05+.5*sm(.9,1.9,volR)&&d<q.d+900)volG=-1;
 return e
}
// Real outline of Iceland, lon/lat, squeezed to the view.
const OUT='-19,63.36 -20.1,63.52 -20.9,63.76 -21.4,63.84 -22.1,63.82 -22.72,63.8 -22.72,64.08 -22.3,64 -21.9,64.15 -21.7,64.3 -22.1,64.32 -21.75,64.55 -22.4,64.6 -22.9,64.79 -23.6,64.74 -24.05,64.87 -23.7,64.91 -22.7,65.09 -21.8,65.04 -21.9,65.26 -22.45,65.36 -21.75,65.47 -22.4,65.45 -22.9,65.58 -23.3,65.52 -24.5,65.5 -23.9,65.62 -24.3,65.72 -23.4,65.72 -23.9,65.88 -23.3,65.9 -23.8,66.02 -23.2,66.2 -22.4,65.9 -22.6,66.17 -23.05,66.33 -22.4,66.47 -21.9,66.27 -21.5,66 -21.4,65.8 -21.8,65.7 -21.3,65.58 -21.1,65.15 -20.9,65.52 -20.85,65.36 -20.6,65.7 -20.3,65.5 -20.3,66.08 -20,66.12 -19.6,65.74 -19.4,66.06 -18.9,66.19 -18.45,66.13 -18.1,65.68 -18.15,66.18 -17.6,65.97 -17.1,66.21 -16.6,66.12 -16.3,66.52 -15.9,66.5 -15.5,66.2 -14.55,66.38 -15.1,66.04 -14.8,65.74 -14.4,65.76 -13.7,65.52 -14,65.27 -13.55,65.2 -14.2,65.02 -13.75,64.9 -14.5,64.76 -14.2,64.6 -15,64.25 -16,64.08 -16.6,63.8 -17.8,63.7 -18.7,63.4';
const LX=v=>(v+19)*17400,LD=v=>(v-63.4)*94000;
const GS=2000,GW=160,GH=170,sdGrid=new Float32Array(GW*GH);let sdReady=false;
function bakeOutline(){
 sdReady=true;const p=OUT.split(' ').map(q=>q.split(',').map(Number)).map(([a,b])=>[LX(a),LD(b)]);
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
  const x=(i-GW/2)*GS,y=(j-3)*GS;let best=1e18,inn=false;
  for(let a=0,b=p.length-1;a<p.length;b=a++){
   const [x0,y0]=p[a],[x1,y1]=p[b],ex=x1-x0,ey=y1-y0,q=sat(((x-x0)*ex+(y-y0)*ey)/(ex*ex+ey*ey)),dx=x-x0-ex*q,dy=y-y0-ey*q;best=min(best,dx*dx+dy*dy);
   if((y0>y)!==(y1>y)&&x<(x1-x0)*(y-y0)/(y1-y0)+x0)inn=!inn
  }
  sdGrid[j*GW+i]=(inn?1:-1)*sqrt(best)
 }
}
const wrap=x=>mod(x+330000,660000)-330000;
function shoreDist(x,d){
 x=wrap(x);let u=x/GS+GW/2,v=d/GS+3;const o=max(0,max(1-u,u-GW+2,1-v,v-GH+2));u=max(0,min(GW-1.01,u));v=max(0,min(GH-1.01,v));
 const i=F(u),j=F(v),p=j*GW+i;u-=i;v-=j;return (sdGrid[p]*(1-u)+sdGrid[p+1]*u)*(1-v)+(sdGrid[p+GW]*(1-u)+sdGrid[p+GW+1]*u)*v-o*GS
}
const ICE=[[-16.9,64.42,30000,34000,1650,11],[-18.8,64.8,10500,13500,1250,12],[-20.25,64.68,8200,19500,1150,13],[-22.2,66.12,4600,7000,640,14],[-23.78,64.8,4200,5200,1300,15],[-20.6,64.55,3600,5200,900,16]].map(q=>[LX(q[0]),LD(q[1]),...q.slice(2)]);
const TOWNS=[[-21.75,64.13,5200],[-18.12,65.62,3000],[-23.1,66.05,2000],[-14.4,65.25,2600],[-15.2,64.32,2000],[-17.3,66,2200]].map(q=>[LX(q[0]),LD(q[1]),q[2]]);
// Crater lakes: a ring wall with a round eye of water.
let lakeK=0;
function craters(x,d,size,seed,need){
 lakeK=0;let e=0;const ci=F(x/size),cj=F(d/size);
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){
  const s=i*911+j*3571+seed;if(rand(s)<need)continue;
  const r0=size*(.055+.085*rand(s+1)**2),dx=x-(i+.5+.6*(rand(s+2)-.5))*size,dz=d-(j+.5+.6*(rand(s+3)-.5))*size,r=sqrt(dx*dx+dz*dz);if(r>r0*3.2)continue;
  const cu=dx/(r+1),cv=dz/(r+1),q=r/(r0*(1+.22*n(cu*2+s,cv*2,1)+.09*n(cu*6,cv*6+s,1)));
  if(q<1){lakeK=rand(s+4)>.45?1:2;e=max(e,.001)}else if(q<2.9)e=max(e,r0*.24*sm(2.9,1.25,q)*sm(.9,1.28,q)*(1+.4*n(cu*9+s,cv*9,1)))
 }
 return e
}
// Everything the terrain rows need for a point: gE height, gM class.
let gE=0,gM=0,gX=0;
const SEA=0,PASTURE=1,MOSS=2,SANDUR=3,LAVA=4,VOLC=5,ICEK=6,ROCK=7,LAGOON=8,WALL=9,HIGH=10,LAKE=11,WATER=12,GLOW=13,FJORD=14,BLACK=15;
function geo(x,d){
 gE=0;gM=SEA;gX=0;
 if(d<BEACH+1.5)return 0;
 if(d>=42000){upland(x,d);return gE}
 let e,b=-1;
 if(d<1500){
  e=sm(44,66,d)*(1.5+.8*n(x,d,31)+.25*n(x,d,7))+sm(70,560,d)*(6+5*n(x,d,210)+1.7*n(x,d,60));gM=PASTURE;
  const i=sceneAt(x),q=d<240?head(i):null;
  if(q&&abs(x-q.cx)<q.a){const g=d-frontOf(q,x);if(g>12)e=max(e,topOf(q,x)*(1-.5*sm(60,170,g))+2.2*n(x,d,9)*sm(12,30,g));else{e=g>-1.5?0:.10+.12*sat(n(x,d,4));gM=BLACK}}
  if(d<330)for(let j=i-1;j<=i+1;j++){const w=fallsAt(j);if(!w||abs(x-w.cx)>w.a)continue;const g=d-fallFront(w,x),u=abs(x-w.cx)/w.a;if(g>0){const T=w.H*(1-.55*u*u)*(1+.16*n(x,w.s,24)+.05*n(x,w.s,7))*sm(1,.86,u)*(1-.85*sm(70,190,g)),h=T*sm(0,5.5,g+1.3*n(x,d,4));if(h>e){e=h;if(g<9)gM=WALL}if(g>8&&abs(x-w.cx-2.5*n(d,w.s,17)*sm(5,16,g))<w.w*.72){gM=WATER;e-=.35}}else if(abs(x-w.cx-3*n(d,w.s,14))<(1.6+3.4*sm(20,0,-g))&&d>50){gM=WATER;e=.6}}
  if(d<1050){b=bay(x,d);if(b>.0){gE=0;gM=SEA;return 0}if(b>-.5){const h=sm(0,-.5,b);e*=h*h*.9+.1*h;if(h<.14)gM=BLACK}}
 }else{e=10+n(x,d,210)*4;gM=PASTURE}
 nearRiver(x,d);const brook=8+5*n(d,rvS,60);
 if(d<2600&&gM===PASTURE&&rvD<brook+16&&e<26){if(rvD<brook){gM=WATER;e=max(.3,e-1.4)}else if(rvD<brook+4+6*(.5+n(x,d,7))){gM=BLACK;e=max(.4,e-.5)}}
 if(d>900){
  const gap=sm(rvW*1.05,rvW*1.05+900,rvD),flat=8+.0016*d;
  e=mix(e,flat+2*n(x,d,240),sm(1000,1700,d));
  const esc=1480+380*n(x,5,1900)+130*n(x,6,430)+34*n(x,d,60),g=d-esc;
  if(g>0){
   const hi=gap*sm(8200,5600,d+1500*n(x,3,2600)),rim=(74+34*n(x,8,700))*(1+.10*n(x,d,46))*sm(0,64,g),r=ridge(x,d,1750);
   const h=hi*(rim+sm(120,1900,g)*(250*r+70*r*r+46+40*n(x,d,900)));
   if(h>3){e+=h;gM=g<80&&h>14?WALL:MOSS}
  }
  if(d>5200&&gM!==WALL){
   const c=R((x-4900)/21500);let ve=0,vg=0;
   for(let i=c-1;i<=c+1;i++){const q=volc(i);if(abs(x-q.x)>q.R*2.1||abs(d-q.d)>q.R*2.1)continue;const h=volcano(q,x,d);if(h>ve)ve=h;if(volG&&(volG>0||vg<=0))vg=volG;if(volR<1.02&&h>40)gM=VOLC}
   e+=ve+sm(13000,24000,d)*130;
   if(vg>0){gM=GLOW;gX=vg}else if(vg<0&&gM!==MOSS){gM=LAVA;gX=1;e+=10+9*n(x,d,70)}
   if(gM===PASTURE&&d>5600)gM=SANDUR
  }
  if(gM===PASTURE||gM===SANDUR){
   if(d>1900&&d<9500&&n(x,d,2300)+.35*n(x,d,640)>.10&&rvD>rvW){gM=LAVA;gX=0;e+=5+6*n(x,d,64)}
   const w=rvW*sm(1120+260*n(x,4,420)+90*n(x,5,90),2700,d+240*n(x,d,330))+1,u=rvD/w;if(w>9&&u<1.15+.25*n(x,d,w*.5+20)&&d<21500){
    if(gM!==LAVA)gM=SANDUR;const env=sqrt(max(0,1.15-u))*sm(1150,2000,d),wx=x+w*.20*n(x+900,d,w*.9);
    if(abs(n(wx,d*.36+rvS,w*.46))<.075*env||abs(n(wx+3000,d*.42,w*.21))<.085*env||abs(n(wx+9000,d*.5,w*.10))<.07*env){gM=WATER;e-=1}
   }
  }
  if(d>7000&&gM!==GLOW&&gM!==VOLC&&gM!==WATER){const h=craters(x,d,7600,71,.62);if(lakeK){gM=LAKE;gX=lakeK;e=max(e,30)}else if(h>4){e+=h;if(gM!==MOSS)gM=LAVA,gX=2}}
  if(d>13000){
   const c=R((x-1500)/27000);
   for(let i=c-1;i<=c+1;i++){
    const l=lagoon(i),q=((x-l.x)/l.a)**2+((d-l.d)/l.b)**2+.42*n(x,d,1300)+.16*n(x,d,380);
    if(q<1){gE=20;gM=LAGOON;gX=(d-l.d)/l.b;return gE}
    const k=caps(i);glacier(x,d,k.x,k.d,k.a,k.b,k.H,k.s,900,atan2(l.d+l.b-k.d,l.x-k.x));
    const base=e;if(rockE>8&&base+rockE>e){e=base+rockE;gM=rockE>60?ROCK:gM===GLOW?GLOW:SANDUR}
    if(iceE>0&&base+iceE>e){e=base+iceE;gM=ICEK}
   }
  }
  if(d>36000&&gM!==ICEK){const h=e;upland(x,d);const f=sm(36000,42000,d+2600*n(x,d,3000));gE=mix(h,gE,f);if(f<.5)gM=gM===SEA?SANDUR:gM;return gE}
 }
 gE=max(.05,e);return gE
}
function upland(x,d){
 gE=0;gM=SEA;gX=0;if(d>345000)return;
 const wx=wrap(x),rough=sm(70000,190000,d)+.25;
 let s=max(shoreDist(x,d),47000-d)+rough*(3600*n(x,d,11000)+1700*n(x,d,4300)+700*n(x,d,1500));gX=s;if(s<=0)return;
 const inl=sm(1500,30000,s),fj=sm(120000,175000,d+22000*sat(abs(wx)/90000))*sm(42000,16000,s);
 const r=ridge(x,d,10500);
 let e=12+sm(0,3000,s)*30+inl*(430+170*n(x,d,24000)+60*n(x,d,6000))+fj*sm(500,3600,s)*(330+560*r)+(1-fj)*inl*ridge(x,d,16000)**1.6*720;
 gM=fj>.45&&e>70?FJORD:s<1100+500*n(x,d,3000)?BLACK:s<17000&&e<240?PASTURE:HIGH;gX=e;
 for(const q of ICE){if(abs(wx-q[0])>q[2]*1.75||abs(d-q[1])>q[3]*1.75)continue;glacier(wx,d,q[0],q[1],q[2],q[3],q[4],q[5],560);const base=e;if(rockE>30){e=base+rockE;gM=ROCK}if(iceE>0&&base+iceE>e){e=base+iceE;gM=ICEK}}
 if(gM===HIGH||gM===PASTURE){
  const h=craters(x,d,15500,517,.50);if(lakeK){gM=LAKE;gX=lakeK}else if(h>6)e+=h*.8;
  if(gM!==LAKE){const w=abs(n(x+2600*n(x,d,8000),d*.55,15000)),l=n(x+500,d,8200)+.3*n(x,d,2400);if(w<.012+.010*n(x,d,5200))gM=WATER;else if(l>.60&&e<760){gM=LAKE;gX=2}}
 }
 gE=max(1,e)
}

// ================================================================ materials
const pal=K.hex(
 // 0 sea, 1-3 sand, 4-7 basalt, 8-10 pasture, 11-15 moss, 16-18 hay
 '1b4a60 2a2c33 1a1c23 3d4048 232833 38404c 4f5966 625e56 4d7239 5f8343 3f6137 3b5334 4d6838 607a3f 798c4b 38492f 87925a a09a68 66844d '+
 // 19-21 sandur, 22-23 rivers, 24-26 lava, 27-31 ice, 32-34 lagoon and bergs
 '3b3e46 4a4d54 5d5b55 9db4bf 7b9cac 262831 3a4432 4b4247 e4ecf0 c9d8e2 a9c3d4 7ea3bb 959da4 437f8e 5c9ba3 eef4f5 '+
 // 35-40 highlands, 41-43 lakes, 44 road, 45-48 glow, 49 cave, 50 lichen, 51 guano, 52 foam
 '57534f 69635b 47464b 94755a 9d8576 6d7552 265f80 3f8a94 2a5169 807d74 6e2018 b8421e ea7a2c ffc865 12141b 8d7b4a bfc4c0 dfe9ea '+
 // 53 swash, 54 deep swash, 55-57 smoke, 58 russet slope, 59 snow, 60 town, 61 far sea, 62 shelf, 63 steep moss
 '2c4f5c 194454 cfd4d8 9b9fa8 62616a 6a5a48 edf2f4 8f8c86 1b465f 24596d 4b6338'
);
const M=pal.length,lut=new Uint32Array(33*M*16),GLOWM=[45,46,47,48];
let paintKey=-1,lamp=light({}),inks=new Map();
function paint(sky){
 lamp=light(sky);S.begin(lamp);if(lamp.key===paintKey)return;paintKey=lamp.key;inks.clear();
 const {dusk,cover,night}=lamp,air=[178+58*dusk-20*cover,203-26*dusk-20*cover,220-40*dusk-20*cover];
 for(let f=0;f<33;f++)for(let m=0;m<M;m++)for(let k=0;k<16;k++){
  const v=pal[m],a=f/32,l=k-7,glow=GLOWM.includes(m),town=m===60&&night>.4&&k>9;
  const c=[v>>16,v>>8&255,v&255],s=m<8||m>23&&m<27||m===49?[4.7,4.9,5.3]:[6.4,6.3,5.9];
  if(glow)lut[f*M*16+m*16+k]=abgr(...c.map((b,i)=>min(255,max(0,(b+l*[7,8,4][i])*(1-a*.55)+lamp.channel(air[i],i)*a*.55))));
  else if(town)lut[f*M*16+m*16+k]=abgr(255-20*a,196-30*a,110+20*a);
  else lut[f*M*16+m*16+k]=abgr(...c.map((b,i)=>lamp.channel((b+l*s[i])*(1-a)+air[i]*a,i)))
 }
}
function ink(h,glow){const q=h+(glow?'g':'');let v=inks.get(q);if(v===undefined){const p=parseInt(h,16);v=glow?abgr(p>>16,p>>8&255,p&255):abgr(lamp.channel(p>>16,0),lamp.channel(p>>8&255,1),lamp.channel(p&255,2));inks.set(q,v)}return v}

// ================================================================ terrain strips
let rows=[],hexS=0;
function buildRows(size){
 hexS=size;rows=[];let k=0;
 for(let d=BEACH+2;d<720000;d+=d<170?d*.0085:d<150000?d*.0060:d*.0078)rows.push({d,dx:max(.10,d/500),lo:1,hi:0,i:k++,hex:false,peak:0});
 const s=size*.87;for(let j=0;j*s<74;j++)rows.push({d:BEACH+1+j*s,j,lo:1,hi:0,peak:0,hex:true});
 ZONES.forEach((q,zone)=>{for(let j=0;q.d0+j*q.s*.87<q.d1;j++)rows.push({d:q.d0+j*q.s*.87,j,lo:1,hi:0,peak:0,hex:true,zone:zone+1,s:q.s})});
 rows.sort((a,b)=>a.d-b.d);rows.forEach((r,i)=>r.gap=(rows[i+1]?.d??r.d*1.008)-r.d)
}
const hA=new Float32Array(1100),hB=new Float32Array(1100),cA=new Uint8Array(1100),xA=new Float32Array(1100);
function fill(row,lo,hi){
 // heights along the row and just behind it give the light; class and texture give the ink
 const {d,dx}=row,st=max(dx*1.3,d*.0021),cnt=hi-lo+2;
 for(let c=0;c<cnt;c++){const x=(lo+c)*dx;hB[c]=geo(x,d+st);hA[c]=geo(x,d);cA[c]=gM;xA[c]=gX}
 for(let c=0;c<cnt-1;c++){
  const i=lo+c,p=i&1023,x=i*dx,e=hA[c],k=cA[c];
  row.height[p]=e;if(e>row.peak)row.peak=e;if(k===SEA){row.mat[p]=0;row.tone[p]=7;continue}
  const gx=(hA[c+1]-e)/dx,gd=(hB[c]-e)/st,lit=-gx*1.45+gd*.85,steep=abs(gx)+abs(gd);
  const a=lod(x,d,.040,24),b=lod(x+777,d,.013,5),r=rand(i*7+R(d*31));
  let m=0,l=7.4+4.8*lit/(.34+abs(lit))+.8*b;
  switch(k){
   case PASTURE:{
    // hay lots with ditches, set at a slant; wild grass between them
    const u=(x+.31*d+30*n(x,d,260)),v=(d-.22*x+20*n(x,d,190)),lu=u/128,lv=v/86,q=rand(F(lu)*31+F(lv)*977),lots=d>170&&d<4200&&n(x,d,760)>-.18&&q>.30&&steep<.30;
    m=a+.7*b>.42?9:a>-.25?8:10;if(d>9000)m=a>.2?12:a>-.2?13:8;
    if(lots){const fu=(lu-F(lu))*128,fv=(lv-F(lv))*86;if(fu<max(3,dx)||fv<max(3,row.gap))m=10,l-=2;else{m=q>.80?17:q>.62?16:q>.46?18:9;l+=((F(fv/max(7,row.gap*2))&1)?.7:-.5)}}
    if(d>800&&d<1500&&abs(d-1130-150*n(x,77,1300)-30*n(x,78,300))<max(5,row.gap*.6)){m=44;l=8+b}break}
   case BLACK:m=1;l+=.8*b;break;
   case MOSS:{
    const alt=e+90*a;m=steep>1.7?5:steep>.72+.3*b?63:alt>330?(a>.1?12:13):a+.6*b>.34?14:a>-.05?13:a>-.34?12:11;l-=1.1;if(steep>.62&&b>.28)m=7;break}
   case WALL:m=5;l=6.8+3.2*lit/(.5+abs(lit))+1.1*b;break;
   case SANDUR:m=a>.22?20:a>-.22?19:b>0?1:3;if(d<21000&&a+.5*b<-.42)m=15;l=7+.5*(l-7)+.7*b;break;
   case LAVA:{
    const fresh=xA[c]===1,lump=lod(x+99,d,.0065,3);m=fresh?(a+.5*b>.5?26:24):xA[c]===2?(b>.15?26:7):a+.7*lump>.12?13:a+.7*lump>-.18?25:24;l+=2.6*lump;break}
   case VOLC:{const alt=e+130*a;m=alt>1130&&lit>-1.1?59:alt>820?(a>.18?26:4):alt>420?(b>.2?26:a>-.1?24:7):a>.05?25:24;break}
   case GLOW:{const q=xA[c];const hot=q+.22*b;m=q>=1?(b>-.2?48:47):hot>.86?47:hot>.52?46:hot>.2||b>.25?45:24;l=7+3*b;break}
   case ICEK:{
    // crevasses run across the flow, moraine bands along it
    const cre=n(x*.55+d*.2,d*2.1,max(70,2**F(log2(d*.0075)))),q=lod(x+3000,d,.020,60);m=lit>.05?27:lit>-.30?28:29;if(e<700&&d<60000){if(cre>.50)m=b>0?29:30;else if(n(x,d*.22,300)>.52)m=31}else if(cre>.56)m=29;l=8.2+3.6*lit/(.22+abs(lit))+.9*b+.5*q;break}
   case ROCK:{const alt=e+160*a+90*b;m=alt>820&&lit>-.30?59:alt>640?5:alt>330?(a>.1?6:7):a>.05?12:11;break}
   case LAGOON:{const q=xA[c],s=rand(F(x/95)*53+F(d/120)*911),t_=n(x,d,120)+.7*n(x,d,48);m=t_>.62-.50*sm(-.6,1,q)?(s>.45?34:27):a>0?33:32;l=m===34||m===27?9+3*b+(s-.5)*4:7+a;break}
   case LAKE:m=xA[c]===2?43:b>.1?41:42;l=7+.8*a;break;
   case WATER:m=b+a*.4>0?22:23;l=8+1.6*b;break;
   case HIGH:{
    // green lowlands fade into ash deserts; rhyolite colours only one district
    const alt=e+170*a+60*b,q=.60*n(x,d,19000)+.45*n(x+500,d,5200)+.42*a+.22*b,low=sm(560,150,e),gr=q+low*.85-.30,rh=n(x+9000,d,30000)+.5*n(x,d,4100)+.35*b;
    m=alt>1010&&lit>-.5?59:rh>.62?(a>0?38:39):gr>.46?12:gr>.30?13:gr>.18?40:q>.24?36:q>-.06?35:q>-.36?37:19;l+=.7*b;break}
   case FJORD:{const alt=e+130*a;m=alt>640&&lit>-.35?59:alt>430?(b>0?58:6):alt>190?(a>0?12:58):a>-.1?8:13;break}
  }
  if(d>42000&&(m===8||m===9||m===12)){const wx=wrap(x);for(const q of TOWNS){const e2=((wx-q[0])**2+(d-q[1])**2)/(q[2]*q[2]);if(e2<1&&r>.25+.6*e2){m=60;l=rand(i*13+R(d))*16}}}
  if(d<700&&k!==WATER)l+=(1.7*n(x*.7,d,1.0)+1.2*n(x,d*1.3,3.1))*sm(700,250,d);
  row.mat[p]=m;row.tone[p]=max(0,min(15,R(l)));
 }
}
// Basalt plateaus farther out keep their hexagon mosaics in view while the glider climbs.
const ZONES=[{d0:212,d1:322,s:2.5,at:i=>[0,1,4,5,7].includes(kindAt(i))?{x:cxOf(i)-62+rand(i*7+2)*124,d:266,a:26+rand(i*3)*12,b:30+rand(i*5)*14,H:9+rand(i*9)*7,s:i*51}:null,P},
 {d0:415,d1:790,s:4.9,at:i=>rand(i*11+3)<.82?{x:i*330+rand(i*13)*200,d:530+rand(i*17)*140,a:52+rand(i*3+1)*34,b:60+rand(i*5+1)*32,H:17+rand(i*9+1)*17,s:i*67}:null,P:330},
 {d0:880,d1:1420,s:9,at:i=>rand(i*19+5)<.72?{x:i*640+rand(i*23)*380,d:1130+rand(i*29)*110,a:112+rand(i*3+2)*70,b:120+rand(i*5+2)*60,H:36+rand(i*9+2)*30,s:i*79}:null,P:640}];
function plateau(zone,x,d,q1,q2){
 const Z=ZONES[zone-1];let e=0;const c=R(x/Z.P);
 for(let i=c-1;i<=c+1;i++){const q=Z.at(i);if(!q)continue;const u=(x-q.x)/q.a,v=(d-q.d)/q.b,rr=sqrt(u*u+v*v)*(1+.42*n(x+q.s,d,q.a*.55)+.16*n(x,d,q.a*.2));if(rr>1)continue;
  const lump=.72+.5*n(x,d+q.s,q.a*.5),T=q.H*lump,h=min(T,T*(1-rr)*2.3)*(.82+.28*q1)+(q1-.5)*q.H*.09;if(rr>.72&&q2<(rr-.62)*2)continue;e=max(e,h)}
 if(e<=0)return 0;const b=geo(x,d);return e>b+.5?e:0
}
function hexField(row){
 const {d,j,s}=row,k=f/d,half=w*.5/k,off=.5*(j&1),lo=F((X-half)/s-off)-1,hi=C((X+half)/s-off)+1;load(row,lo,hi);if(!row.peak)return;
 const fog=fogAt(d),hw=s*.5*k,kb=f/(d+s*.87),cu=f*d/diam,back=mid+eye*kb+cu;
 for(let i=lo;i<=hi;i++){
  const e=row.height[i&1023];if(e<=0)continue;const sx=w*.5+((i+off)*s-X)*k,x0=max(0,C(sx-hw)),x1=min(w-1,C(sx+hw)-1),rr=row.tone[i&1023]/255,lift=(rr-.5)*3,green=row.mat[i&1023]&&rr>.22,jh=s*(.5+rr*.7);
  for(let x=x0;x<=x1;x++){
   const u=(x+.5-sx)/hw,v=max(0,abs(u)-.5),kk=f/(d+v*s*.86),k2=f/(d+(1.0-v)*s*.86),b=mid+eye*kk+cu,end=edge[x],tf=R(b-e*kk),tb=eye>e?R(mid+(eye-e)*k2+cu):tf,top=max(0,min(tf,tb));if(top>=end)continue;
   const stop=min(end,R(b)+1),face=u<-.5?3.4:u<.5?.4:-3.2,seam=x===x0&&hw>1.6;let y=top,o=y*w+x;
   for(;y<min(tf,stop);y++,o+=w){const rim=y===tb&&tf-tb>2||seam;pix[o]=lut[fog+(green?rr>.7?14:13:6)*16+max(0,min(15,R((green?8:10)+lift*.7-u*1.6-(rim?4:0)+1.3*n(x,y,2))))]}
   for(;y<stop;y++,o+=w){const up=(b-y)/kk,q=((up+rr*9)%jh)*kk;let l=6.6+face+lift*.8+(seam?-3.4:q<1&&jh*kk>3?-2.6:0)+.8*n(x*3,y,2);if(up<e*.16)l-=1.4;let m=green&&e-up<e*.07+.6?12:5;pix[o]=lut[fog+m*16+max(0,min(15,R(m===12?8+face*.5:l)))]}
   if(!foot[x])foot[x]=R(b);if(top<end)edge[x]=top;was[x]=0
  }
 }
}
function fillHex(row,lo,hi){
 if(row.zone){const {d,j,s,zone}=row;for(let i=lo;i<=hi;i++){const p=i&1023,x=(i+.5*(j&1))*s,q=rand(i*131+j*977+zone*7),e=plateau(zone,x,d,q,rand(i*37+j*611));row.height[p]=e;row.tone[p]=F(q*255);row.mat[p]=n(x,d,s*7)>(zone>1?.06:.0)&&e>4?1:0;if(e>row.peak)row.peak=e}return}
 const {d,j}=row;for(let i=lo;i<=hi;i++){const p=i&1023,x=(i+.5*(j&1))*hexS,r=rand(i*131+j*977),e=column(x,d,r,rand(i*37+j*611));row.height[p]=e;row.tone[p]=F(r*255);if(e>row.peak)row.peak=e}
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024)}
 const work=r.hex?fillHex:fill;
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=hi;r.peak=0;work(r,lo,hi);return}
 if(lo<r.lo){work(r,lo,r.lo-1);r.lo=lo}
 if(hi>r.hi){work(r,r.hi+1,hi);r.hi=hi}
 if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
}

// ================================================================ beach textures
const TS=512,TM=10;let sandT,pebT,laceT;
function bakeBeach(){
 sandT=new Uint8Array(TS*TS);pebT=new Uint8Array(TS*TS);laceT=new Uint8Array(TS*TS);
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++)sandT[y*TS+x]=max(0,min(15,R(6.6+1.5*(rand(x+y*TS)-.5)*2+1.6*n(x*.9,y*1.4,5))));
 // pebbles: lit upper left, dark lower rim; value 16+tone, priority by order
 for(let q=0;q<3000;q++){
  const cx=rand(q*5)*TS,cy=rand(q*5+1)*TS,r=1.5+5.6*rand(q*5+2)**3.2,ra=r*(1.1+.5*rand(q*5+3)),tone=rand(q*5+4)*4-1,cls=q%5;
  for(let j=-C(r)-1;j<=r+1;j++)for(let i=-C(ra)-1;i<=ra+1;i++){const e=(i/ra)**2+(j/r)**2;if(e>1.2)continue;const p=mod(F(cy+j),TS)*TS+mod(F(cx+i),TS);pebT[p]=e>1?1:16*(1+cls)+max(1,min(15,R(8+tone-3.4*(i/ra)*.6-4.2*(-j/r)*-.9*-1+(e<.12?1.5:0))))}
 }
 const N=26,step=TS/N,pt=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)pt.push((i+.15+.7*rand(i*53+j*911))*step,(j+.15+.7*rand(i*71+j*331+9))*step);
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){
  const wx=x+8*n(x,y,32)+3*n(x,y,11),wy=y+8*n(x+300,y,32)+3*n(x+99,y,11),ci=F(wx/step),cj=F(wy/step);let a=1e9,b=1e9;
  for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){const q=(mod(j,N)*N+mod(i,N))*2,px=pt[q]+(i-mod(i,N))*step,py=pt[q+1]+(j-mod(j,N))*step,e=(wx-px)**2+(wy-py)**2;if(e<a){b=a;a=e}else if(e<b)b=e}
  laceT[y*TS+x]=R(255*sat(1-(sqrt(b)-sqrt(a))/13+.16*n(x,y,6)))
 }
}
const shoreBase=x=>12.5+6*n(x+60,1,210)+2.4*n(x,3,41);
const WG=.2,F0=new Float32Array(700),F1=new Float32Array(700),FW=new Float32Array(700);let wx0=0,foam0=0,foam1=0;const [nA,nB,nC,nD,nE,nF]=[0,0,0,0,0,0].map(()=>new Float32Array(230));
function waves(){
 const half=w*.5*50/f+2;wx0=X-half;const cnt=min(699,C(half*2/WG)+2),T=8.6;
 const q=[0,1].map(j=>{const ph=t/T+j*.5+.3,i=F(ph),u=ph-i,run=u<.40?sin(u/.40*PI/2)**.85:1-((u-.40)/.60)**1.55;return {run,s:i*2+j,hi:1.5+4.5*rand(i*2+j+77),foam:sm(0,.10,u)*(1-.86*sm(.40,.97,u))}});
 foam0=q[0].foam;foam1=q[1].foam;
 for(let i=0;i<cnt;i++){
  const x=wx0+i*WG,b=shoreBase(x),c=.55*n(x,0,2.1);
  const lobe=s=>{const v=n(x,s*17,15)+.40*n(x,s*23,5.4);return 1.0-2.7*v*v+.55*n(x,s*29,27)};
  F0[i]=b-9+q[0].run*(5+(4+q[0].hi)*lobe(q[0].s))+c*.6;F1[i]=b-9+q[1].run*(5+(4+q[1].hi)*lobe(q[1].s))-c*.6;FW[i]=b+4.2+1.4*n(x,5,9)
 }
}

// ================================================================ frame
let w=0,h=0,buf,g,img,pix,edge,foot,was,mask,maskImg,maskPix,turn,mirror,silhouettes=[];
let z=0,t=0,X=0,sky={},we={},eye=2,mid=0,f=1,clock=0,live=false,wasPlaying=false,aer=()=>0;
const cuts=[260,560,1500,4200,10500,24000,34000,52000,84000,140000,240000];
function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
function clipClouds(c,W,H,k){
 const e=silhouettes[k];if(!e)return;c.beginPath();c.moveTo(0,0);
 for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}
 c.lineTo(W,0);c.closePath();c.clip()
}
function resize(W,H){
 const nw=min(840,max(1,R(320*W/H)));if(nw!==w){
  w=nw;h=320;const make=()=>{const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=false;return c};
  buf=make();g=buf.getContext('2d');img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
  mask=make();maskImg=mask.getContext('2d').createImageData(w,h);maskPix=new Uint32Array(maskImg.data.buffer);
  turn=make();mirror=make();edge=new Int32Array(w);foot=new Int32Array(w);was=new Uint8Array(w);silhouettes=cuts.map(()=>new Int32Array(w));
 }
 const F_=WindWorld.lens(w,h),size=F_<260?2.3:F_<400?1.7:1.36;if(size!==hexS)buildRows(size)
}
const fogAt=d=>min(32,R(32*sat(aer(d))))*M*16;
// Basalt prisms, three lit faces each, nearest first.
function hexRow(row){
 const {d,j}=row,k=f/d,half=w*.5/k,off=.5*(j&1);load(row,F((X-half)/hexS-off)-1,C((X+half)/hexS-off)+1);if(!row.peak)return;
 const lo=F((X-half)/hexS-off)-1,hi=C((X+half)/hexS-off)+1,fog=fogAt(d),hw=hexS*.5*k,kb=f/(d+hexS*.86),back=mid+eye*kb;
 for(let i=lo;i<=hi;i++){
  const e=row.height[i&1023];if(e<=0)continue;
  const xc=(i+off)*hexS,sx=w*.5+(xc-X)*k,x0=max(0,C(sx-hw)),x1=min(w-1,C(sx+hw)-1);if(x1<x0)continue;
  const r=row.tone[i&1023]/255,q=head(sceneAt(xc)),T=topOf(q,xc),front=d-frontOf(q,xc),tall=e>T-1.6&&front>0;
  const jh=.75+r*1.2,js=rand(i*17+j*7)*jh,lift=(r-.5)*3.2,ent=q.H>12?T*.60+1.4*n(xc,q.s,7):1e9,cv=(xc-q.cave)/8.5,arch=front>=0&&abs(cv)<1?7.6*sqrt(1-cv*cv)+(r-.5)*1.5:0;
  for(let x=x0;x<=x1;x++){
   const u=(x+.5-sx)/hw,v=max(0,abs(u)-.5),kk=f/(d+v*hexS*.86),b=mid+eye*kk,end=edge[x],tf=R(b-e*kk),tb=eye>e?R(mid+(eye-e)*f/(d+(1-v)*hexS*.86)):tf,top=max(0,min(tf,tb));
   if(top>=end)continue;
   const face=u<-.5?3.1:u<.5?.2:-3.4,seam=x===x0&&hw>2.4,stop=min(end,R(b)+1);
   let y=top,o=y*w+x;
   for(;y<min(tf,stop);y++,o+=w){const rim=y===tb&&tf-tb>2||x===x0;pix[o]=lut[fog+(tall&&r>.25?r>.7?14:13:6)*16+max(0,min(15,R((tall?8.4:10.4)+lift*.7-u*1.7-(rim?4.6:0)+1.2*n(x,y,2.4))))]}
   for(;y<stop;y++,o+=w){
    const up=(b-y)/kk;let m=5,l=(front<0?8.2:6.7)+face+lift;
    if(up<arch){const c=(arch-up)*.55;pix[o]=lut[fog+49*16+max(1,min(9,R(6.6-c*1.7+face*.35)))];continue}
    if(up>ent){
     // entablature: thin, twisted, chaotic columns above the regular ones
     const a=xc+u*hexS*.5,tw=a*1.9+up*(1.1*n(a,up,5.5)),fz=tw-F(tw),bk=n(a*1.3,up*2.4,1.1);m=bk>.34?6:bk<-.42?4:5;l=6.6+(fz<.22?-2.9:fz<.55?1.9:.2)+2.2*bk+lift*.3
    }else{
     const p=((up+js)%jh)*kk;if(p<1)l-=3.2;else if(p<2&&hw>3)l+=1.5;if(seam)l=1.4;else l+=.8*n(xc*9+up,up*3,1.7);
     if(up<1.1)l-=1.5*(1.1-up)
    }
    if(tall&&e-up<.45+.75*rand(i*7+x*3)+.6*n(xc,j,3)){m=e-up<.35?14:up*7%2<1?13:12;l=8+face*.5+lift*.3}
    else if(m!==4&&front<0&&e-up<.26)l=12.5+face*.6;else if(m!==4&&e-up<.18&&!seam)l+=2.6;
    else if(r>.80&&up>e*.3&&n(xc*4+u*2.4,up*3.1,1)>.58)m=50,l-=1;else if(r<.12&&front>0&&abs(u+.1)<.22&&e-up<1.1+r*9&&rand(F(up*5)+i*7)>.25)m=51,l=5+face*.7;
    pix[o]=lut[fog+m*16+max(0,min(15,R(l)))]
   }
   if(!foot[x]&&stop-top>2)foot[x]=R(b);
   if(top<end)edge[x]=top;was[x]=0
  }
 }
}
function snap(o){const a=max(0,F(o.x0)),b=min(w-1,C(o.x1));o.a=a;o.clip=b>=a?edge.slice(a,b+1):null}
function raster(items){
 pix.fill(0);edge.fill(h);foot.fill(0);was.fill(0);
 const limit=WindWorld.horizon(eye)+WindWorld.horizon(1900);let cut=0,ptr=0,low=h,tick=0;
 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(ptr<items.length&&items[ptr].d<=d)snap(items[ptr++]);
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  const k=f/d,base=mid+eye*k+f*d/diam;
  if(row.hex){if(row.zone){if(mid+(eye-60)*k<h)hexField(row)}else if(mid+(eye-24)*k<h)hexRow(row);continue}
  // Dense rows only where they are seen from above.
  const gap=f*eye/(d*d)*row.gap;if(z>900&&d>42000?gap<.30&&row.i&1:d<=260?d>95&&gap<.13&&row.i&1:(d<1350||d>7000&&d<11000||d>21000?gap<.42&&row.i&1||gap<.20&&row.i&2:gap<.30&&row.i&1))continue;
  if(base-(d<1500?75:d<9000?430:1700)*k>h)continue;
  if((tick++&7)===0){low=0;for(let x=0;x<w;x++)if(edge[x]>low)low=edge[x]}
  const dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step,lat=d/(diam*f);if(row.height&&F(start)-2>=row.lo&&C(start+w*step)+2<=row.hi&&base-row.peak*k>low+1)continue;load(row,F(start)-2,C(start+w*step)+2);
  const ht=row.height,fog=fogAt(d),rough=d<190000,sc=d<400?1.5:2**R(log2(2.6*d/f));
  for(let x=0;x<w;x++){
   const q=start+x*step,i=F(q),a=q-i,p=R(q)&1023,m=row.mat[p],e0=ht[i&1023],e=e0+(ht[(i+1)&1023]-e0)*a,b=base+lat*(x-w*.5)**2,end=edge[x];
   if(!m){const y=max(0,R(b));if(y<end)edge[x]=y;was[x]=0;continue}
   const top=max(0,R(b-e*k));if(top>=end){was[x]=1;continue}
   const stop=was[x]?end:min(end,R(b)+1),span=stop-top,tone=row.tone[p];
   if(span>2&&rough&&m!==22&&m!==23){
    const wx=q*dx,wall=(m===5||m===63)&&d<16000,lush=m===63?.42:0;
    for(let y=top,o=y*w+x;y<stop;y++,o+=w){
     const up=(b-y)/k;
     if(wall){
      // rock bands with hanging moss
      const sw=up+sc*.8*n(wx,d*.3,sc*7),ay=up*1.25-wx*.4+d*.3,s=n(wx*.7+9,sw*2.1,sc*1.1)+.5*n(ay+99,wx,sc*.6),v=.95*n(wx*.10,sw,sc*1.25)+.5*n(wx*.55+up*.4,ay*.8,sc*1.7)+.28*n(wx*.8,sw*1.5+40,sc*.7)+.55*sm(.72,1,up/max(1,e))+lush;
      if(v>(d<400?-.02:.10))pix[o]=lut[fog+(d<400?v>.62?13:v>.28?12:11:v>.46?14:v>.24?13:12)*16+max(0,min(15,R(tone+(d<400?1.2:.6)+1.6*s)))];else pix[o]=lut[fog+(d>900?s>.1?7:6:s>.2?6:5)*16+max(0,min(15,R(tone+(d<400?.6:-.4)+2.5*s)))]
     }else if(m===59||m===5||m===6){const ax=wx*.83+up*.95,ay=up*1.25-wx*.5+d*.3,v=n(ax,ay*1.4,sc*1.3)+.5*n(ay+99,ax,sc*.6),hi=(up-e*.62)/(e*.30+1)+1.7*v;pix[o]=lut[fog+(m===59&&hi>-.1||m!==59&&hi>.95&&e>600?59:v>.15?6:5)*16+max(0,min(15,R(tone+2.2*v)))]
     }else if((m===7||m>10&&m<15)&&d>900){const v=n(wx*.7+up*.5,up*1.6-wx*.3+d*.2,sc*3.2)+.6*n(wx+up*.4,up*2.2+d*.3,sc*1.1),k_=max(0,min(4,R(2.1+2.3*v)));pix[o]=lut[fog+(m===7&&v<-.30?7:k_<1?11:k_<3?12:k_<4?13:14)*16+max(0,min(15,R(tone+1.3*v)))]
     }else{const v=n(wx*.6+up*.3,up*1.9+d*.13,sc)+.4*n(wx*.7,up*2.8,sc*.45);pix[o]=lut[fog+m*16+max(0,min(15,tone+R(1.7*v)))]}
    }
   }else{let tn=tone;if(m>44&&m<49)tn=max(0,min(15,tone+R(2*sin(t*2.4+i*.9+d*.01))));const c=lut[fog+m*16+tn];for(let y=top,o=y*w+x;y<stop;y++,o+=w)pix[o]=c}
   if(!foot[x]&&span>2&&d<900)foot[x]=R(b);
   edge[x]=top;was[x]=1
  }
 }
 const seam=lut[30*M*16+61*16+9];if(z>1500)for(let x=0;x<w;x++)if(edge[x]>0)pix[--edge[x]*w+x]=seam;
 while(ptr<items.length)snap(items[ptr++]);while(cut<cuts.length)silhouettes[cut++].set(edge)
}
// Surf, wet black sand and open sea; also notes how much sky every pixel mirrors.
function water(){
 if(!sandT)bakeBeach();maskPix.fill(0);waves();
 const first=max(0,F(mid)-1),wind=sat((we.wind||0)/60),rain=we.rain||0,fade=1-sm(900,5200,z),far=z>700;
 const ts=TS/TM,FOAM=52*16,near_=1-sm(14,48,z),moonlit=lamp.night*(1-.7*lamp.cover);
 for(let y=first;y<h;y++){
  const slope=(y+.5-mid)/f,q=slope*slope-4*eye/diam;if(slope<=0||q<0)continue;
  const d=2*eye/(slope+sqrt(q)),px=d/f,fd=d*d/(eye*f),fog=fogAt(d),o=y*w;
  if(d<BEACH+8){
   const near=d<BEACH+3,trow=(F(d*ts)&TS-1)*TS,lrow=(F((d+t*.35)*ts*.55)&TS-1)*TS,tw=max(.16,fd*1.1),fine=sat(1.6-fd*ts*.18);
   const cw_=C(w/4)+2,hw_=w*.5;for(let c=0;c<cw_;c++){const xx=X+(c*4-hw_)*px;nA[c]=n(xx,d*1.7-t*.5,3.4);nB[c]=1.8*n(xx,3,9);nC[c]=n(xx,F((d+t*2.1)*.13)*7,6);nD[c]=n(xx,d,6.5)+.6*n(xx+50,d,2.3);nE[c]=1.5*n(xx*.5,d*1.4,1.5);nF[c]=n(xx*.55+t*.8,d*3.1+t*.9,.9+px*5)}
   const sd9=sin(d*9+t*2),sl5=.6*sin(t*.5+d),lp=(A,x)=>{const c=x>>2,q=(x&3)*.25;return A[c]+(A[c+1]-A[c])*q};
   for(let x=0;x<w;x++){
    const p=o+x;if(pix[p]||y<edge[x])continue;
    const wx=X+(x-w*.5)*px,gi=max(0,min(697,(wx-wx0)/WG)),i=F(gi),a=gi-i,f0=F0[i]+(F0[i+1]-F0[i])*a,f1=F1[i]+(F1[i+1]-F1[i])*a,lim=FW[i],front=f0>f1?f0:f1;
    const tx=F(wx*ts)&TS-1;let c,mir=0;
    if(d<front){
     const deep=front-d,la=laceT[lrow+(F((wx+sl5)*ts*.55)&TS-1)]/255,rip=lp(nF,x),bit=n(wx*1.5-t*.5,d*8+t*1.3,.42+px*4),chip=bit>.30?1.5:bit<-.30?-1.4:0;
     const a0=f0-d,a1=f1-d,patch=lp(nA,x)*1.25;
     // bright lip, a torn veil just behind it, then clear water over sand
     let fo=0;if(a0>0)fo=a0<tw*(.8+.8*foam0)&&a1<1.2?2:foam0*(1.05-a0/(1.3+1.6*foam0))+.30*patch;if(a1>0)fo=max(fo,a1<tw*(.8+.8*foam1)&&a0<1.2?2:foam1*(1.05-a1/(1.3+1.6*foam1))+.30*patch);
     // breakers farther out, rolling in as broken lines
     const ro=deep<3.5?0:sin((d+t*2.1+lp(nB,x))*.82),crest=sm(3.5,8,deep)*sm(.62,.97,ro)*(.62+1.3*lp(nC,x)),face=sm(3.5,8,deep)*sm(.1,.62,ro)*(1-sm(.62,.97,ro));fo=max(fo,min(.80,crest*sm(2.2,7,d)));if(fo<1.5)fo*=.30+.70*sm(7,15,d);
     if(fo>1.5||fo>.36&&la>1.10-fo*.84){c=lut[fog+FOAM+(fo>1.5?(bit>.1?12:10):bit+.6*rip>.30?11:bit+.6*rip>-.12?8:bit<-.42?3:5)];mir=.06}
     else{const m=deep>5?54:deep<1.5&&rip>.1?3:53;c=lut[fog+m*16+max(0,min(15,R(7+(rip>.30?1.5:rip<-.25?-1.3:0)+chip-1.5*face+crest*2+(rip>.46&&bit>.1?2:0)+moonlit*(3.6+(rip>.12?1.8:0)+(bit>.26?3:0)))))];mir=(.24-.08*wind-.05*rain)*(1-.5*face)}
    }else{
     const wet=d<lim?1:sm(lim+2.2,lim,d),peb=pebT[trow+tx],dens=lp(nD,x)+.25*sm(lim-2,lim+5,d),cls=(peb>>4)-1;let l=sandT[trow+tx],m=wet>.5?2:1;
     if(peb===1&&dens>.0&&fine>.3)l=4;else if(cls>=0&&dens>cls*.16-.12&&fine>.1){m=cls===1?6:cls===3?7:5;l=mix(7,peb&15,fine)+(wet>.5?.6:0)}
     else{l=7+(l-7)*.6+lp(nE,x)+(wet>.5?.6:0);mir=.34*wet*(1-.25*rain)}
     if(d-front<tw*.8)l-=3;
     const rim=lim-d+.4*n(wx,9,1.3);if(rim>0&&rim<tw*1.5&&n(wx,4,3)+.8*n(wx,d*3,.5)>.18)c=lut[fog+FOAM+(rand(F(wx*9))>.5?5:2)];else c=lut[fog+m*16+max(0,min(15,R(l+moonlit*3.6)))]
    }
    if(!near){ // the back of the bar meets the bay
     const be=BEACH+4+1.6*n(wx,8,9);if(d>be){const la=laceT[lrow+(F(wx*ts*.5)&TS-1)]/255;c=la+.5*n(wx,d,.8)>.60+.2*(d-be)?lut[fog+FOAM+9]:lut[fog+54*16+8];mir=.4}
    }
    // cliffs stand upside down in the film of water
    if(mir>.05&&foot[x]){const wob=R((sd9+1.6*lp(nF,x))*(.6+1.6*wind)),ys=2*foot[x]-y,xs=max(0,min(w-1,x+wob));if(ys>=0){const src=pix[ys*w+xs];if(src){c=mixInk(c,src,mir*1.15);mir*=.15}}}
    pix[p]=c;if(fade>0&&mir>.02)maskPix[p]=R(255*min(.95,mir*fade*(1.05-slope*.55)))<<24
   }
  }else{
   // open water: world-fixed ripples, stretched by the view, white horses, paler shelf
   const Lx=2**C(log2(max(1.3,px*7))),Ld=2**C(log2(max(.9,fd*1.6))),cells=C(w/8)+1;let s0=0,s1=0,calm=(.34-.16*wind)*fade*sat(1.05-slope*1.15);
   const shelf=xx=>d>42000?sm(-26000,-1500,shoreDist(xx,d)+2500*n(xx,d,9000)):.75;
   s1=shelf(X-w*.5*px);
   for(let c=0;c<cells;c++){
    s0=s1;s1=shelf(X+((c+1)*8-w*.5)*px);
    for(let x=c*8;x<min(w,c*8+8);x++){
     const p=o+x;if(pix[p]||y<edge[x])continue;
     const wx=X+(x-w*.5)*px,a=n(wx+t*(far?0:1.4),d-t*(far?0:.7),1.0*1)*0+n((wx+t*(far?0:1.4))/Lx,(d-t*(far?0:1.1))/Ld,1),b=n(wx/(Lx*5),d/(Ld*4)+9,1),s=s0+(s1-s0)*(x-c*8)/8;
     let m=s+.25*b>.62?62:s+.2*b>.25?0:61,l=7+1.5*a+1.0*b+(a>.58?1.6:0);
     const chip=n((wx+t*.9)/(Lx*.45),(d-t*.6)/(Ld*.6)+31,1);if(chip>.34)l+=1.3;else if(chip<-.34)l-=1.3;if(a+.45*b>1.0-.46*wind&&z<900){m=52;l=5+3*b}
     else if(d>395000&&n(x*0+wx,d*2.2,26000)+.5*n(wx,d*2,7000)>.36){m=59;l=8+2*a}
     let k=lut[fog+m*16+max(0,min(15,R(l)))],mir=m===52?0:calm*(.8+.35*a);
     if(foot[x]&&mir>.04&&near_>.02){const ys=2*foot[x]-y+R(2.2*a);if(ys>=0&&ys<foot[x]){const src=pix[ys*w+x];if(src){k=mixInk(k,src,mir*.9*near_);mir*=1-.8*near_}}}
     pix[p]=k;if(mir>.02)maskPix[p]=R(255*min(.9,mir))<<24
    }
   }
  }
 }
 mask.getContext('2d').putImageData(maskImg,0,0)
}

// ================================================================ objects
let list=[],fronts=[],near=[];
const ground=d=>mid+eye*f/d+f*d/diam;
function put(name,frame,xw,d,size,{flip=false,lift=0,alpha=1,front=false,still=false}={}){
 // Puffins sleep at night and mostly stay ashore in a storm.
 if(name==='puffly'&&(lamp.night>.5||(we.rain||0)>.7&&R(d*10)&1))return;
 const k=f/d,px=size*k/100,sx=w*.5+(xw-X)*k,H=HEIGHT[name]*px,sy=ground(d)-lift*k;
 if(sx<-H*1.8-4||sx>w+H*1.8+4||sy<-4||sy-H>h||H<1.3)return;
 const o={name,frame,d,sx,sy,H,flip,k,lift,alpha:alpha*sat((H-1.1)/1.4),x0:sx-H*1.7,x1:sx+H*1.7,still};
 (front&&z<30?fronts:d<BEACH?near:list).push(o)
}
// The gallop is the one from the steppe: 32 authored phases, sampled on whole pixels.
const GALLOP=[0,3,2,5,4,1,3];
function gallop(o,phase,coat){
 const P=window.SteppeHorses,q=o.H/97,W=max(1,R(P.width*q)),Hh=max(1,R(100*q)),{data}=P.frame(phase,phase%7<3?1:0),px=new Uint32Array(W*Hh);
 const ink=P.colours[coat].map(c=>{const v=parseInt(c,16);return abgr(lamp.channel(v>>16,0),lamp.channel(v>>8&255,1),lamp.channel(v&255,2))}),glint=abgr(lamp.channel(244,0),lamp.channel(225,1),lamp.channel(187,2));
 for(let j=0;j<Hh;j++){const row=min(P.height-1,F(j/q))*P.width;for(let i=0;i<W;i++){const b=data[row+min(P.width-1,F(i/q))];if(b)px[j*W+i]=b===7?glint:ink[b-1]||ink[0]}}
 return {width:W,height:Hh,ax:R(76*q),ay:R(98*q),px}
}
const sprite=o=>o.run||S.get(o.name,o.frame,max(2,o.H),o.flip,sat((o.d-90)/2600)*.55);
function pixels(c){return c.px||(c.px=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer))}
function blit(o,down){
 const c=sprite(o),p=pixels(c),cw=c.width,ch=c.height,x0=R(o.sx-c.ax),al=o.alpha;
 if(down){ // reflection in the wet beach
  const y0=R(o.sy+2*o.lift*o.k+c.ay)-1;for(let j=0;j<ch;j++){const y=y0-j;if(y<0||y>=h)continue;const wob=R(sin(y*.9+t*3)*.8);for(let i=0;i<cw;i++){const v=p[j*cw+i];if(!v)continue;const x=x0+i+wob;if(x<0||x>=w)continue;const q=y*w+x,s=(maskPix[q]>>>24)/255;if(s>.12&&pix[q]){pix[q]=mixInk(pix[q],v,min(.85,s*1.5));maskPix[q]=R(s*70)<<24}}}
  return
 }
 const y0=R(o.sy-c.ay);
 for(let i=max(0,-x0);i<cw&&x0+i<w;i++){
  const x=x0+i,lim=o.clip?(x-o.a>=0&&x-o.a<o.clip.length?o.clip[x-o.a]:0):h;
  for(let j=max(0,-y0),y=y0+j;j<ch&&y<lim&&y<h;j++,y++){const v=p[j*cw+i];if(v){const q=y*w+x;pix[q]=al>=.98?v:pix[q]?mixInk(pix[q],v,al):al>.5?v:0;if(!o.clip)maskPix[q]=0}}
 }
}
// Backs of animals and the deck of the boat, opening up as we climb.
function back(o){
 const b=BACK[o.name];if(!b||o.H<4||eye<5)return;const S_=o.H/o.k*100/HEIGHT[o.name],x=X+(o.sx-w*.5)/o.k,e=o.lift+b.h*S_,c=o.name==='horse'?COATS[o.frame<40?F(o.frame/8):o.frame<55?F((o.frame-40)/3):o.frame-55][2]:o.name==='sheep'?(o.frame<14?'#d8d3c6':'#7a5240'):o.name==='boat'?'#a9a08c':'#6d7480';
 vClip=o.clip;vA=o.a;V.face(c,[x-b.w/2*S_,o.d,e,x+b.w/2*S_,o.d,e,x+b.w*.42*S_,o.d+b.l*S_,e*1-.03,x-b.w*.42*S_,o.d+b.l*S_,e-.03],1.06);vClip=null
}
const groundH=(x,d)=>d<BEACH+2?0:geo(x,d);
// Follow the prism a bird stands on.
function perch(x,d){const s=hexS*.87,j=R((d-BEACH-1)/s),i=R(x/hexS-.5*(j&1));return {x:(i+.5*(j&1))*hexS,d:BEACH+1+j*s,e:column((i+.5*(j&1))*hexS,BEACH+1+j*s,rand(i*131+j*977),rand(i*37+j*611))}}
function puffinAt(s,x,d,size,lift,nearPath){
 const mode=rand(s+5),flip=rand(s+4)<.45,gap=x-X-(7+rand(s+7)*12),age=nearPath&&mode<.6?-gap/cr:-1;
 if(age>0&&age<14){
  const run=min(age,.35),fly=max(0,age-.35);x+=run*3+fly*(6+min(13,fly*8));const up=lift+(fly>0?min(9,fly*fly*3+fly*1.4)+.3*size:0);
  put(fly>0?'puffly':'puffin',fly>0?F(t*30+s)&7:F(age*26)&7,x,d-min(6,fly*1.5),size,{lift:up,front:d<15});return
 }
 if(age>=14)return;
 let fr=8;const q=(t*.32+rand(s+8))%1;
 if(gap<10&&nearPath)fr=age>-.2?11+(F(t*12)&1):9;else if(mode<.30){const g=(t*.55+rand(s+9)*9)%8;x+=(flip?-1:1)*(g-4)*.30;fr=F(g*9)&7}else if(mode<.46)fr=10;else if(q<.18)fr=9;else if(q>.93)fr=11+(F(t*11)&1);else if(q>.80)fr=13;
 put('puffin',fr,x,d,size,{lift,flip,front:d<11.5})
}
function wildlife(){
 // Colonies on the open sand, on the broken prisms and on the rim.
 const G=46,reach=w*.5*40/f+16;
 for(let i=F((X-reach)/G)-1;i<=F((X+reach)/G)+1;i++){
  if(rand(i*19+4)<.22)continue;const cnt=3+F(rand(i*23+1)*7),cx=i*G+rand(i*29)*G,cd=max(shoreBase(cx)+6,19)+rand(i*37+6)*13;
  for(let j=0;j<cnt;j++){const s=i*401+j*57;puffinAt(s,cx+(rand(s+3)-.5)*15,min(42,max(12,cd+(rand(s+1)-.5)*8)),.92*(.88+rand(s+2)*.22),0,true)}
 }
 const c=sceneAt(X),span=C(w*.5*70/f/P)+1;
 for(let i=c-span;i<=c+span;i++){
  const q=head(i);if(!q)continue;const many=q.H<12?64:34;
  for(let j=0;j<many;j++){
   const s=q.s*7+j*41,x=q.cx+(rand(s)-.5)*1.86*q.a,p=perch(x,frontOf(q,x)+(j%3?-7+rand(s+1)*8:rand(s+1)*9));if(p.e<.35)continue;
   puffinAt(s+9,p.x,p.d,1.02,p.e,false)
  }
  for(let j=0;j<9;j++){const s=q.s+j*77,a=t*(.42+.2*rand(s))+rand(s+1)*6.3,r=16+22*rand(s+2);put('puffly',(F(t*28+j*3)&7)+(j&1?8:0),q.cx+cos(a)*r*1.4,q.f0-9+sin(a)*7,.95,{lift:q.H*.45+4*rand(s+3)+1.5*sin(a*2),flip:sin(a)>0})}
 }
 // Seals and stranded ice, hikers with bright coats.
 for(let i=c-span;i<=c+span;i++){
  const k=kindAt(i),cx=cxOf(i),s=i*733;
  if(k===5)for(let j=0;j<12;j++){const x=cx+(rand(s+j)-.5)*170,d=15+rand(s+j*3)**1.2*27;put('ice',j%4,x,d,.45+rand(s+j*5)*(d>24?1.5:.6),{flip:rand(s+j*7)>.5,still:true})}
  if(k===5||k===1||k===7)for(let j=0;j<5;j++){const x=cx-40+j*17+rand(s+j*11)*9,d=25+rand(s+j*13)*13,up=abs(x-X-6)<14;put('seal',4*(j&1)+(up?1+(F(t*.8+j)&1):(F(t*.35+rand(s+j)*7)%5===0?3:0)),x,d,1.55,{flip:rand(s+j*17)>.5})}
  if(k===0||k===3||k===6)for(let j=0;j<2+(i&1);j++)put('hiker',(j&1)*8+(F(t*8+j*3)&7),cx-24+j*2.1+t%40*.9*(j<2?1:-1),(k===0?40:38)+j*1.3,1.8,{flip:j>1})
 }
 // Arctic terns over the surf
 for(let i=F((X-40)/26)-1;i<(X+40)/26+1;i++){const s=i*97;if(rand(s)<.45)continue;put('tern',F(t*7+rand(s)*6)%6,i*26+rand(s+1)*20+5*sin(t*.5+s),16+rand(s+2)*24,.75,{lift:2.6+3.8*rand(s+3)+.6*sin(t*1.3+s),flip:cos(t*.5+s)<0})}
}
function companions(){
 // Horses tölt through the shallows beside the glider, then a squad of puffins takes over.
 const cyc=96,q=mod(t-1,cyc),turnNo=F((t-1)/cyc);
 const horses=sm(0,4,q)*(1-sm(37,44,q));
 if(horses>0&&q<44){
  const gone=mix(-26,0,sm(0,5,q))+sm(36,44,q)*46;
  for(let j=0;j<7;j++){const s=j*83+turnNo*7,d=25.5+j%3*4.2+2.2*rand(s),x=X+gone-9+j*4.1-(j%3)*1.4+1.3*sin(t*.33+j*2);put('horse',8*mod(j+turnNo,5)+(F(t*17+j*3)&7),x,d,1.34*(.95+.1*rand(s+2)),{});const o=near.at(-1)?.name==='horse'?near.at(-1):fronts.at(-1);if(o?.name==='horse'&&!o.run&&window.SteppeHorses)o.run=gallop(o,t*(1.92+.17*rand(s+5))+rand(s+4),GALLOP[mod(j+turnNo,7)]);splash.push(x-.4,d,1)}
 }
 const p=mod(t-20,cyc),puf=sm(0,6,p)*(1-sm(58,66,p));
 if(puf>0&&p<66){
  const gone=mix(-30,0,sm(0,7,p))+sm(57,66,p)*40,nr=F((t-20)/cyc);
  for(let j=0;j<9;j++){const s=j*61+nr*17,rank=C(j/2),side=j&1?1:-1,d=j===5?13.5:19+side*rank*1.35+3*rand(s),x=X+gone+7.5-rank*1.75+1.2*sin(t*.6+j*1.9);put('puffly',(F(t*27+rand(s)*8)&7)+(j%4===1?8:0),x,d,.98,{lift:2.5+.42*rank*side*.5+.45*sin(t*1.1+j*1.7)+(j===5?.6:0),front:d<15.5})}
 }
}
const splash=[];
function landmarks(){
 // Everything that stands on the coast, near and far, so the climb always has roofs and backs below.
 const lampOn=lamp.night>.35||lamp.dusk>.75&&lamp.cover>.3?1:0,reach=w*.5*820/f+140;
 const site=(x,d)=>{const e=groundH(x,d);return gM===PASTURE&&e>0?e-.12:-1};
 if(z<420)for(let i=sceneAt(X-reach)-1;i<=sceneAt(X+reach)+1;i++){
  const k=kindAt(i),cx=cxOf(i),s=i*617,on=(name,fr,x,d,size,o={})=>{const e=site(x,d);if(e>=0)put(name,fr,x,d,size,{...o,lift:e+(o.lift||0)})},home=(x,d,sc,v,long)=>{const e=site(x,d);if(e>=0)house(x,d,e,sc,v,lampOn,long,s+R(x))};
  if(k===1||k===7){
   const set=k===1?[[-26,268,38,0],[8,300,50,1],[52,345,34,3],[-72,392,30,1],[88,300,15,4],[-10,560,46,2],[70,690,52,0],[-60,790,44,3]]:[[-34,300,34,2],[30,255,27,3],[62,372,44,0],[-88,350,17,4],[20,600,50,1],[-50,720,44,0],[90,780,30,4]];
   set.forEach((q,j)=>{if(bay(cx+q[0],q[1])>.02)body('stack',q[3],cx+q[0]+(rand(s+j)-.5)*12,q[1],q[2]*(.9+.2*rand(s+j*3)),{flip:rand(s+j*7)>.5,lift:.1,len:.55})});
   for(let j=0;j<3;j++){const x=cx-46+j*42+rand(s+j)*12,d=84+rand(s+j*3)*50;if(bay(x,d)<.05)continue;body('skerry',j,x,d,4.0,{flip:j&1,len:.8});for(let q=0;q<3;q++)put('seal',4*(q&1)+(F(t*.4+q+j)%3===0?1:0),x-3.2+q*3,d-.2,1.6,{lift:.7+(q===1?.5:.1),flip:q&1})}
   if(k===7){const x=cx-20+3*sin(t*.12);put('boat',lampOn,x,178,8,{lift:.25*sin(t*1.1)-.2});for(let j=0;j<5;j++)put('tern',F(t*7+j)%6,x-8+3*j+4*sin(t*.7+j),176,1.6,{lift:7+3*sin(t*.9+j*2)})}
  }
  if(k===2){
   home(cx-22,82,1,0,false);home(cx+6,98,1.05,1,true);home(cx+33,86,.95,i&1?3:2,false);{const e=site(cx+62,96);if(e>=0)turfFarm(cx+62,96,e,1,lampOn)}home(cx-54,112,1,4,true);
   for(let j=0;j<7;j++)on('bale',(j+i)%3,cx-46+j*5.2+rand(s+j)*2,68+rand(s+j*3)*4,1.7);
   for(let j=0;j<6;j++)on('horse',j<4?40+3*mod(j+i,5)+(F(t*.7+rand(s+j)*3)%3):55+mod(j,5),cx+10+j*5.4+rand(s+j*5)*3,60+rand(s+j*7)*9,1.4,{flip:rand(s+j*9)>.5})
  }
  if(k===6){const x=cx+8,e=site(x,92);if(e>=0)church(x,92,e,1.12,lampOn);home(x-28,104,1,7,true);home(x+34,112,1,6,false);for(let j=0;j<3;j++)home(x-60+j*62,136+j*17,1.05,(j*2+1)&7,j&1)}
  if(k===4){const q=head(i),x=q.cx+q.a*.28,d=q.f0+22,e=geo(x,d);lighthouse(x,d,e-.2,.92);beam.push(x,d,e+8.9)}
  if(k!==0)for(let j=0;j<9;j++){const x=cx+(rand(s+j*31)-.5)*200,d=56+rand(s+j*37)*rand(s+j*41)*150,m=rand(s+j*43),fr=m<.35?F(t*4+j)&3:m<.85?4+(F(t*1.1+j)&1):6;on('sheep',7*F(rand(s+j*47)*3)+fr,x+(m<.35?((t*.5+j*7)%14-7)*.5:0),d,rand(s+j*53)>.75?.8:1.15,{flip:m<.35?false:rand(s+j*59)>.5})}
  if(z<26)for(let j=0;j<40;j++){const x=cx+(rand(s+j*61)-.5)*P,d=50.5+rand(s+j*67)**1.8*62,q=rand(s+j*71);on('tuft',q<.72?j%3:q<.88?3+(j&1):5+(j&1),x,d,.75+rand(s+j*73)*.6,{flip:j&1})}
 }
 // Farms, hamlets and grazing herds in depth, up to the foot of the hills and into the valleys.
 if(z<1500){
  const near_=max(175,.82*f*eye/(h-mid)),end=z<20?1500:min(4200,near_*4.5+500);
  for(let row_=0,d0=185;d0<end;row_++){
   const gd=130+d0*.10,L=190+d0*.06;if(d0+gd>near_){
    const far=w*.5*(d0+gd)/f+L;
    for(let i=F((X-far)/L);i<=(X+far)/L;i++){
     const s=i*1277+row_*7919,cx=(i+.2+.6*rand(s))*L,cd=d0+rand(s+1)*gd*.8,town=n(cx,cd+300,900)>.22,q=rand(s+2);
     if(d0<330&&kindAt(sceneAt(cx))===2)continue;const cnt=town?6+F(rand(s+3)*5):q<.50?1+F(rand(s+3)*3):0;
     for(let j=0;j<cnt;j++){const x=cx+(town?(j%4-1.5)*26+(rand(s+j*7)-.5)*13:(j-1)*17+(rand(s+j*7)-.5)*6),d=cd+(town?F(j/4)*31+(rand(s+j*11)-.5)*12:(rand(s+j*11)-.5)*16),e=site(x,d);if(e<1||d<near_*.9)continue;
      const sc=1+.35*sm(300,1500,d);if(town&&j===1)church(x,d,e,sc*1.15,lampOn);else if(!town&&j===0&&q<.07)turfFarm(x,d,e,sc,lampOn);else house(x,d,e,sc*(.88+.24*rand(s+j*17)),F(rand(s+j*13)*8),lampOn,rand(s+j*19)>.5,s+j)}
     if(d0<950)for(let j=0;j<8;j++){const x=cx+(rand(s+j*23)-.5)*L*.8,d=cd+(rand(s+j*29)-.5)*gd*.9,horse=q>.86;if(q<.42&&j>3)break;const e=site(x,d);if(e<1)continue;put(horse?'horse':'sheep',horse?40+3*(j%5)+(F(t*.7+j)%3):7*(rand(s+j)*3|0)+4+(F(t+j)&1),x,d,(horse?1.45:1.2)*(1+.4*sm(300,900,d)),{lift:e,flip:j&1})}
    }}
   d0+=gd
  }
 }
}
const beam=[];

// ---------------------------------------------------------------- effects written straight into the frame
const blend=(x,y,c,a)=>{if(x<0||x>=w||y<0||y>=h)return;const q=y*w+x,v=pix[q];if(v)pix[q]=mixInk(v,c,a);else if(a>.42)pix[q]=c};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
function cascade(q,x,d,e,wide,o){
 // falling sheets, spray at the foot, a rainbow while the sun shines
 const k=f/d,sx=w*.5+(x-X)*k,b=ground(d),hw=wide*k,clip=xx=>o.clip&&xx>=o.a&&xx<o.a+o.clip.length?o.clip[xx-o.a]:0,fog=fogAt(d);if(sx+hw<-60||sx-hw>w+60)return;
 const y0=max(0,R(mid+(eye-e)*f/(d+(d<400?5.4:46))+f*d/diam)),y1=R(b);
 for(let xx=max(0,F(sx-hw));xx<=min(w-1,C(sx+hw));xx++){
  const u=(xx+.5-sx)/hw,lim=min(clip(xx),y1);
  for(let y=y0;y<lim;y++){
   const v=(y-y0)/max(1,y1-y0),spread=.72+.30*v;if(abs(u)>spread+.16*n(xx*3,y*.5-t*26,5))continue;
   const s=n(xx*2.3/max(1,k*.35),y*.22/max(.5,k*.22)-t*(3.4+1.6*v),1.25)+.5*n(xx,y*.35-t*13,2.6),rim=abs(u)/spread;
   pix[y*w+xx]=lut[fog+(s<-.30-.2*(1-rim)?30:s<.0?29:s<.22?28:52)*16+max(0,min(15,R(8+3*s-2.2*rim*(u>0?1:0))))]
  }
 }
 const mist=min(70,F(26+k*9));for(let j=0;j<mist;j++){
  const a=(t*(.26+.25*rand(j*3))+rand(j*7))%1,r=max(1,(.7+2.4*a)*k*(.4+rand(j*5)*.5)*min(1,wide/4)),px=sx+(rand(j*11)-.5)*hw*(2+3.2*a),py=b-(.4+a*(e*.20)*(.4+rand(j*13)))*k,c=lut[fog+52*16+8+(j&3)];
  for(let yy=R(py-r);yy<=py+r;yy++)for(let xx=R(px-r*1.3);xx<=px+r*1.3;xx++){const m=((xx-px)/(r*1.3))**2+((yy-py)/r)**2;if(m<1&&yy<clip(xx)&&(1-m)*(1-a)>.30+.34*n(xx+j*19,yy,2.2))blend(xx,yy,c,m<.4?.62:.38)}
 }
 const sun=(1-lamp.night)*(1-lamp.cover)*(d<400?1:.6);
 if(sun>.25&&k>.8){const cx=sx+hw*1.1,rad=e*.62*k,th=max(1.2,.42*k),col=['8a5ad0','3a7ae0','38c0a0','8fd84a','ffe04a','ff9a3a','f0503a'];
  for(let j=0;j<7;j++){const c=ink(col[j]),r0=rad+j*th;for(let xx=max(0,F(cx-r0-th));xx<min(w,cx+r0+th);xx++){const o0=r0*r0-(xx-cx)**2;if(o0<0)continue;const o1=(r0+th)**2-(xx-cx)**2;for(let y=R(b-sqrt(o1));y<b-sqrt(o0);y++)if(y>=0&&y<clip(xx)&&pix[y*w+xx])blend(xx,y,c,sun*(.29-.15*(b-y)/r0))}}}
}
const eruption=i=>{const q=mod(t+rand(i*7)*60+72,170);return sm(0,5,q)*(1-sm(26,40,q))};
const seen=new Map();
function plume(q,i,o){
 {const k=f/q.d,sx=R(w*.5+(q.x-X)*k),sy=mid+(eye-1400)*k+f*q.d/diam;let v=0;for(let j=-4;j<=4;j++){const xx=sx+j*3-o.a;if(xx>=0&&xx<o.clip.length&&sy<o.clip[xx]+2)v+=1/9}seen.set(i,sx<0||sx>=w?1:v)}
 const e=geo(q.x-300,q.d),d=q.d,k=f/d,er=eruption(i),fog=fogAt(d),wind=.7+(we.wind||10)/28,clip=xx=>xx>=o.a&&xx<o.a+o.clip.length?o.clip[xx-o.a]:0,top=1430,N=46,night=lamp.night;
 for(let j=0;j<N;j++){
  const s=((t/52+j/N)%1),a=1-((N-1-j)/N+F(t/52*N)/N-t/52+1)%1,ag=1-(j+1-((t/52*N)%1))/N,no=F(t/52*N)-j+N*0,rs=no*53+i*999; // stable identity for every puff
  const age=1-((j+((t/52*N)%1))/N),id2=F(t/52*N)-(N-1-j),A=(t/52*N-id2)/N;if(A<0||A>1)continue;
  const r=(110+500*A**.8)*(1+.6*er)*(.75+.5*rand(id2*5+i)),xx=q.x+(A*2700+900*A*A)*wind+(rand(id2*7+i)-.5)*420*A,yy=top+(980+900*er)*A**.62+(rand(id2*11+i)-.5)*260*A;
  const sx=w*.5+(xx-X)*k,sy=mid+(eye-yy)*k+f*d/diam,R0=max(1,r*k);if(sx+R0*1.3<0||sx-R0*1.3>w)continue;
  const glow=night*sm(.26,0,A)+er*.8*sm(.20,0,A),dark=er>.4&&A<.6?1:0,body=R0*(1-.35*sm(.72,1,A)),al=A<.55?1:A<.70?.82:A<.82?.60:A<.92?.40:.20,rt=max(2,R0*.40);
  const tones=dark?[lut[fog+57*16+3],lut[fog+57*16+6],lut[fog+57*16+9],lut[fog+57*16+12],lut[fog+56*16+8]]:[lut[fog+56*16+4],lut[fog+56*16+7],lut[fog+56*16+10],lut[fog+55*16+6],lut[fog+55*16+9]],hot=[lut[fog+45*16+7],lut[fog+45*16+11],lut[fog+46*16+8]];
  for(let y=max(0,R(sy-R0));y<=min(h-1,sy+R0);y++)for(let x=max(0,R(sx-R0*1.2));x<=min(w-1,sx+R0*1.2);x++){
   const u=(x-sx)/(body*1.2),v=(y-sy)/body,q1=n(x-sx+id2*31,y-sy,rt),m2=u*u+v*v+.55*q1+.22*n(x-sx+id2*17,y-sy,rt*.45);if(m2>=.86||y>=clip(x))continue;
   const li=-u*.55-v*.95+1.1*q1+.10,tn=li>.72?4:li>.30?3:li>-.12?2:li>-.52?1:0;let c=tones[tn];
   if(glow>.12&&v+.35*q1>.15){const hh=(v+.2)*glow;c=hh>.62?hot[2]:hh>.36?hot[1]:hh>.18?hot[0]:c}
   const p=y*w+x,o0=pix[p],a0=o0>>>24;
   if(al>.98)pix[p]=c;else if(!a0)pix[p]=((c&0xffffff)|R(al*255)<<24)>>>0;else{const mx=mixInk(o0,c,al);pix[p]=a0===255?mx:((mx&0xffffff)|R(255*min(1,a0/255+al*(1-a0/255)))<<24)>>>0}
  }
 }
 // fountain
 if(er>.05)for(let j=0;j<150;j++){const a=(t*(.17+.1*rand(j))+rand(j*3+i))%1,vx=(rand(j*5)-.5)*620*er,vy=(700+900*rand(j*7))*er,xx=q.x+vx*a*1.6,yy=1360+vy*a*3.1-vy*3.0*a*a;const x=R(w*.5+(xx-X)*k),y=R(mid+(eye-yy)*k+f*d/diam);if(x<0||x>=w||y<0||y>=h||y>=clip(x))continue;const c=lut[fog+(a<.3?48:a<.6?47:46)*16+9];pix[y*w+x]=c;if(j&1&&y>0&&x<w-1){pix[y*w+x+1]=c}}
}
function effects(){
 const c=sceneAt(X);
 for(let i=c-3;i<=c+3;i++){const q=fallsAt(i);if(!q)continue;const d=fallFront(q,q.cx)+.4,e=geo(q.cx,d+6);if(z<60)list.push({d,x0:-1e3,x1:w+1e3,fn:o=>cascade(q,q.cx,d,e*.97,q.w,o)})}
 if(z<1500){const G=820,far=w*.5*1700/f+G;for(let i=F((X-far)/G);i<=(X+far)/G;i++){
  if(rand(i*37+3)<.38)continue;const x=i*G+rand(i*41)*G;nearRiver(x,1500);const esc=1480+380*n(x,5,1900)+130*n(x,6,430);if(rvD<rvW+900)continue;const e=geo(x,esc+90);if(e<45)continue;const e0=e,wide=5+rand(i*7)*5;list.push({d:esc-6,x0:-1e3,x1:w+1e3,fn:o=>cascade(null,x,esc-6,e0*.92,wide,o)})}}
 if(z<30000){const v=R((X-4900)/21500);for(let i=v-1;i<=v+1;i++){const q=volc(i);if(abs(q.x-X)<w*.5*q.d/f+9000)list.push({d:q.d-10,x0:-1e3,x1:w+1e3,fn:o=>plume(q,i,o)})}}
}
function drawSplash(){
 const c=ink('ffffff'),c2=ink('b9d3da');
 for(let i=0;i<splash.length;i+=3){const x=splash[i],d=splash[i+1],k=f/d,y0=ground(d),wet=d<shoreBase(x)+6;if(!wet)continue;
  for(let j=0;j<22;j++){const a=(t*2.1+rand(j*7+R(d*10)))%1,r=rand(j*13+3),px=R(w*.5+(x-X+(rand(j*5)-.5)*1.7)*k-a*k*(.5+1.4*r)),py=R(y0-sin(PI*a)*k*(.16+r*.55));const s=max(1,R(k*.045*(1+r)));for(let q=0;q<s;q++)for(let p=0;p<s;p++)blend(px+p,py+q,j%3?c:c2,.9*(1-a*.6))}}
}

// ================================================================ sky extras
let auC,auI,auP;
function aurora(out,W,H){
 // Three calm curtains; each column is one ray with a bright lower hem.
 const a0=sm(.35,.85,lamp.night)*(1-.92*lamp.cover)*(.62+.38*sm(4000,20000,z));if(a0<.03)return;
 const cw=R(w/2),chh=R(h*.36);if(!auC||auC.width!==cw){auC=canvas(cw,chh);auI=auC.getContext('2d').createImageData(cw,chh);auP=new Uint32Array(auI.data.buffer)}
 auP.fill(0);const P0=t*.05;
 for(let b=0;b<3;b++)for(let x=0;x<cw;x++){
  const u=x/w*2*1.6+b*7.3,wv=n(u+P0*(1+b*.4),b*11,.62)+.5*n(u-P0*.7,b*13,.23),fold=sat(.46+1.15*n(u-P0*.6,b*17+t*.012,.50));if(fold<.05)continue;
  const ray=.55+.45*n(u*9+wv*3,t*.22+b*5,.34)+.28*n(u*31,t*.5,.5),hem=chh*(.60+.13*b+.24*wv),len=chh*(.34+.36*fold)*(.75+.4*ray),amp=a0*fold*(.35+.65*ray)*[.40,.62,.78][b];
  for(let y=max(0,F(hem-len));y<min(chh,hem);y++){
   const v=(hem-y)/len,a=amp*sm(0,.07,v)*(1-v)**1.7;if(a<.02)continue;const q=y*cw+x,o=auP[q]>>>24;if(a*255<=o)continue;
   const r=v<.07&&b===2?170:mix(60,120,sm(.45,1,v)),gr=mix(236,96,sm(.30,.95,v)),bl=mix(150,190,sm(.1,.8,v));auP[q]=((R(a*235)<<24)|(R(bl)<<16)|(R(gr)<<8)|R(r))>>>0
  }
 }
 auC.getContext('2d').putImageData(auI,0,0);out.save();out.globalCompositeOperation='screen';out.imageSmoothingEnabled=false;out.drawImage(auC,0,0,W,H*.36*(z<650?1:.80));out.restore()
}
function lights(out,W,H){
 // volcano glow in the night sky and the sweep of the lighthouse
 const dark=sat(lamp.night+lamp.dusk*.35);if(dark<.15)return;out.save();out.globalCompositeOperation='screen';out.scale(W/w,H/h);
 if(z<30000){const v=R((X-4900)/21500);for(let i=v-1;i<=v+1;i++){const q=volc(i),k=f/q.d,sx=w*.5+(q.x-X)*k,sy=mid+(eye-1450)*k+f*q.d/diam,r=(1500+1500*eruption(i))*k*(1+.05*sin(t*3)+.04*sin(t*7.3));const vis=seen.get(i)??0;if(sx<-r||sx>w+r||vis<.1)continue;const gr=out.createRadialGradient(sx,sy,0,sx,sy,r);gr.addColorStop(0,'rgba(255,120,40,.75)');gr.addColorStop(.35,'rgba(220,60,20,.32)');gr.addColorStop(1,'rgba(120,20,10,0)');out.globalAlpha=vis*dark*(.62+.38*eruption(i));out.fillStyle=gr;out.beginPath();out.rect(sx-r,max(0,sy-r),r*2,r*1.5);out.fill()}}
 if(z<40&&lamp.night>.4)for(let i=0;i<beam.length;i+=3){
  const k=f/beam[i+1],sx=w*.5+(beam[i]-X)*k,sy=ground(beam[i+1])-beam[i+2]*k;for(const q of [0,PI]){const a=t*.8+q,c=cos(a),len=w*.9*abs(c),wd=5+26*abs(c);if(sin(a)>.2&&abs(c)<.3)continue;const gr=out.createLinearGradient(sx,0,sx+c*w*.9,0);gr.addColorStop(0,'rgba(255,240,190,.60)');gr.addColorStop(1,'rgba(255,240,190,0)');out.globalAlpha=.55*lamp.night;out.fillStyle=gr;out.beginPath();out.moveTo(sx,sy-1);out.lineTo(sx+Math.sign(c)*len,sy-wd);out.lineTo(sx+Math.sign(c)*len,sy+wd*.5);out.lineTo(sx,sy+1.5);out.fill()}
 }
 out.restore()
}

// ================================================================ scene
function reflect(out,W,H){
 const y0=R(mid),c=turn.getContext('2d'),m=mirror.getContext('2d'),cw=out.canvas.width,sy=out.canvas.height/h;
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.save();c.translate(0,y0*2.19);c.scale(1,-1);c.drawImage(out.canvas,0,0,cw,y0*sy,0,0,w,y0*1.19);c.restore();c.globalCompositeOperation='source-over';
 // steep rays run out of picture: the sky is mirrored a little stretched and folds back seamlessly
 if(h>y0*2.19)c.drawImage(out.canvas,0,0,cw,(h-y0*2.19)/1.19*sy,0,y0*2.19,w,h-y0*2.19);
 m.globalCompositeOperation='copy';m.drawImage(turn,0,0);m.globalCompositeOperation='source-over';
 const chop=sat(((we.wind||0)-4)/60)+(we.rain||0)*.4;for(let y=y0+2;y<h;y+=2){const u=(y-y0)/(h-y0),dx=R((sin(u*47-t*2.1)+.7*sin(u*113+t*3.3))*(.5+2.2*chop)*(.3+u*2));if(dx)m.drawImage(turn,0,y,w,2,dx,y,w,2)}
 m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0);m.globalCompositeOperation='source-over';
 out.save();out.imageSmoothingEnabled=false;out.drawImage(mirror,0,0,W,H);out.restore()
}
function scene(out,W,H,alt,time,s,weather={}){
 z=alt;t=time;sky=s;we=weather;if(!sdReady)bakeOutline();resize(W,H);
 eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;aer=WindWorld.atmosphere(eye,s);
 paint(s);list=[];fronts=[];near=[];splash.length=0;beam.length=0;seen.clear();
 if(z<45){wildlife();companions()}
 V.begin(G,{w,h,mid,f,eye,X},lamp);landmarks();
 effects();list.sort((a,b)=>a.d-b.d);
 raster(list);
 for(let i=list.length-1;i>=0;i--){const o=list[i];if(!o.clip)continue;if(o.fn)o.fn(o);else{back(o);blit(o,false)}}
 water();
 if(near.length){near.sort((a,b)=>b.d-a.d);for(const o of near)if(o.lift<6)blit(o,true);for(const o of near){if(o.lift<.3&&o.name!=='tern'){const wd=o.H*(o.name==='horse'?.42:.26),c=lut[2*16+3],y=R(o.sy);for(let q=0;q<max(1,o.H*.045);q++)for(let x=R(o.sx-wd+q);x<o.sx+wd-q;x++)blend(x,y+q-1,c,.42)}blit(o,false)}drawSplash();mask.getContext('2d').putImageData(maskImg,0,0)}
 g.putImageData(img,0,0);
 aurora(out,W,H);
 out.save();out.imageSmoothingEnabled=false;
 const glow=(1-lamp.night)*(1-lamp.cover)*(1-sm(900,7200,z));
 if(glow>.01){const y=(mid+2*f*sqrt(eye/diam))*H/h+1,v=out.createLinearGradient(0,y*.45,0,y);v.addColorStop(0,'rgba(214,234,240,0)');v.addColorStop(1,lamp.dusk>.2?'rgba(255,196,160,.55)':'rgba(228,240,240,.58)');out.globalAlpha=glow;out.fillStyle=v;out.fillRect(0,0,W,C(y));out.globalAlpha=1}
 out.drawImage(buf,0,0,W,H);out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 lights(out,W,H);
 if(z<5200)reflect(out,W,H)
}

// Glider: shadow, mirror image and wake on the film of water; near birds pass in front.
let craft,layer,wakeC;
function plane(c,x,y,time,near_,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>60){Kilimanjaro.plane(c,x,y,time,near_,...args);return}
 if(!craft){craft=canvas(W,H);layer=canvas(1,1);wakeC=canvas(1,1)}
 if(craft.width!==W||craft.height!==H){craft.width=W;craft.height=H}
 if(layer.width!==w){layer.width=wakeC.width=w;layer.height=wakeC.height=h}
 const a=craft.getContext('2d');a.clearRect(0,0,W,H);Kilimanjaro.plane(a,x,y,time,near_,...args);
 const [pitch=0,roll=0,yaw=0,force=0,profile=0,pulse=0,zoom=1]=args,d=17+z*2.1,gy=mid+f*eye/d,px=w*x/W,py=h*y/H,k=min(w*.0032,h*.0057)*zoom;
 const env={night:lamp.night,cover:lamp.cover,dusk:lamp.dusk,wind:we.wind||0,rain:we.rain||0},cam={focal:f,horizon:mid,clipTop:C(mid)+1,width:w,height:h},SF=WindWorld.surface;
 const l=layer.getContext('2d');l.setTransform(1,0,0,1,0,0);l.clearRect(0,0,w,h);l.imageSmoothingEnabled=false;
 let wet=0;for(let i=-3;i<=3;i++){const q=max(0,min(698,R((X+i*1.6-wx0)/WG)));wet+=sm(-1.5,1.5,max(F0[q],F1[q])-d)/7}
 if(z<=SF.CURVES.shadowMaxAlt){
  SF.reflection(l,craft,{x:px,surfaceY:gy,aircraftY:py,alt:z,scale:k,time:t,env,...cam});
  SF.shadow(l,{material:'rock',strength:.75,x:px,surfaceY:gy,aircraftY:py,alt:z,scale:k,time,f:near_,pitch,roll,yaw,force,profile,pulse,env,...cam});
  if(wet>.03&&z<=SF.CURVES.wakeMaxAlt){const q=wakeC.getContext('2d');q.clearRect(0,0,w,h);SF.waterWake(q,{x:px,surfaceY:gy,alt:z,scale:k,time:t,palette:'ice',env,...cam});l.globalAlpha=wet;l.drawImage(wakeC,0,0);l.globalAlpha=1}
 }
 c.save();c.imageSmoothingEnabled=false;c.drawImage(layer,0,0,W,H);c.drawImage(craft,0,0);
 if(fronts.length&&z<30){l.clearRect(0,0,w,h);fronts.sort((p,q)=>q.d-p.d);for(const o of fronts){const s=sprite(o);l.globalAlpha=o.alpha;l.drawImage(s,R(o.sx-s.ax),R(o.sy-s.ay))}l.globalAlpha=1;c.drawImage(layer,0,0,W,H)}
 c.restore()
}
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing
}
function waterSurface(W,H){
 return {mid:H*midAt(z),eye:cameraEye(z),f:WindWorld.lens(W,H),X:clock*cr,speedMps:cr,dMin:5.5,dMax:90,yMin:H*midAt(z)+4,fade:1-sm(0,92,z),
  isWater:(x,d)=>d<shoreBase(x)-1||d>BEACH+5&&bay(x,d)>0,palette:{trough:'#35525e',foam:'#ffffff',ring:'#b4d2dc',drop:'#e0f0f4'}}
}
window.Horizons043=window.Horizons043||{};
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,waterSurface,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
