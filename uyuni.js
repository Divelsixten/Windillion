/* Windillion · Salar de Uyuni, Bolivia. A flooded salt flat that mirrors the sky.
   Real layout, shortened distances: flamingos and salt cones in front, cactus islands,
   lithium ponds, Volcán Tunupa on the shore, the red lagoon, the Andes and the Pacific. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,canvas,light,abgr,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,PI}=Math;
const id='salt',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.165*close(a);
const cameraEye=a=>a+2.1;

// ================================================================ sprites
const S=K.atlas();
// Andean flamingo. Units: 100 = standing height, feet at y 0, bird faces +x.
const FL='3a1c26 7d3240 b8505c dd6a6c f08a84 f7aca2 fccdc0 ffe9dc 1b1720 f2d68a c9808a 95505e';
function flamingoHead(g,x,y,a,u){
 g.save();g.translate(x,y);g.rotate(a);
 oval(g,'#dd6a6c',0,0,5.6,4.7);oval(g,'#f7aca2',-.4,-1.2,4.4,2.8);
 poly(g,'#f2d68a',[3.2,-3.4,9,-2.2,11.4,1.6,4.2,3.2]);
 poly(g,'#1b1720',[8.4,-2,12.4,.8,11.6,7.4,8.6,5.6,8.2,2]);
 oval(g,'#1b1720',1.1,-1.1,max(1,u*.45),max(1,u*.45));
 g.restore()
}
function flamingoLeg(g,far,hx,hy,fx,fy,u){
 const c=far?'#95505e':'#dd6a6c',w=max(2.3,u*.95),kx=(hx+fx)/2-5-abs(fx-hx)*.12,ky=(hy+fy)/2+1;
 line(g,c,w,[hx,hy,kx,ky,fx,fy]);oval(g,far?'#7d3240':'#b8505c',kx,ky,w*.72,w*.72);
 line(g,c,w,[fx-1,fy-.6,fx+5,fy-.4])
}
function flamingoBody(g,u,spread=0){
 // tail, belly shade, body, back light, wing coverts and the black sliver of the folded primaries
 poly(g,'#1b1720',[-20,-66,-34,-56,-29,-53,-17,-57]);
 poly(g,'#dd6a6c',[-18,-70,-32,-60,-24,-54,-10,-55]);
 oval(g,'#dd6a6c',-3,-62,21,13,-.16);oval(g,'#f08a84',-3,-64,20,11,-.16);
 oval(g,'#f7aca2',2,-68,15,6.6,-.18);oval(g,'#fccdc0',5,-70.5,9.5,3.2,-.2);
 poly(g,'#dd6a6c',[9,-68,-6,-71,-24,-60-spread,-29,-55,-13,-54,3,-57]);
 poly(g,'#f08a84',[7,-68,-6,-70,-20,-62-spread,-12,-58,2,-60]);
 for(let i=0;i<4;i++)line(g,'#b8505c',max(1,u*.6),[-2-i*6,-66+i*2.4,-9-i*5.4,-57+i*.8])
}
function neckS(g,p){curve(g,'#b8505c',8.6,p);curve(g,'#f08a84',6.6,p);curve(g,'#fccdc0',2.3,p.map((v,i)=>i&1?v-.6:v-1.1))}
S.define('flamingo',{w:96,h:112,ox:48,oy:108,pal:FL,solid:.34,draw(g,f,u){
 // 0-7 walking · 8-11 feeding · 12 alert · 13 preening · 14 resting on one leg
 const walk=f<8,ph=f/8*PI*2,s=walk?12:0;
 const near=[-1+s*cos(ph),-max(0,sin(ph))*9],far=[1-s*cos(ph),-max(0,-sin(ph))*9];
 if(f>=8){near[0]=f===13?-4:-6;far[0]=6}
 if(f===14)flamingoLeg(g,false,-2,-54,0,0,u);
 else{flamingoLeg(g,true,1,-54,far[0],far[1],u);flamingoLeg(g,false,-3,-54,near[0],near[1],u)}
 if(f===14){flamingoBody(g,u);curve(g,'#b8505c',8,[13,-66,24,-70,18,-84,4,-78]);curve(g,'#f7aca2',5.6,[13,-66,24,-70,18,-84,4,-78]);oval(g,'#f08a84',2,-74,5,4);return}
 if(f>=8&&f<12){
  const q=(f-8)%4,sx=[-4,0,4,0][q];
  neckS(g,[14,-64,34,-76,43,-44,31+sx,-13]);flamingoHead(g,29+sx,-9,2.55,u);flamingoBody(g,u);return
 }
 if(f===13){neckS(g,[14,-65,34,-74,24,-98,4,-88,-4,-84,-8,-80,-10,-74]);flamingoHead(g,-11,-73,2.3,u);flamingoBody(g,u);return}
 const bob=walk?sin(ph*2)*1.6:0,up=f===12?5:0;
 neckS(g,[13,-64,31,-60,25,-77,14,-82,3,-87,7,-99-up,18+bob,-98-up]);flamingoHead(g,20+bob,-97-up,.18,u);flamingoBody(g,u)
}});
// Flying: neck and legs stretched, eight wing beats. Origin sits on the body.
S.define('flamfly',{w:132,h:112,ox:66,oy:58,pal:FL,solid:.34,draw(g,f,u){
 const a=f/8*PI*2,lift=sin(a),fold=cos(a);
 const wing=(far)=>{
  const o=far?-4:0,dy=far?-2:0,ex=-6-3*fold,ey=-lift*24,tx=-17-9*fold,ty=-lift*46+fold*7*(lift>0?1:-1);
  const root=[10+o,-3+dy,-15+o,-1+dy];
  poly(g,'#1b1720',[root[0]-3,root[1],ex+7+o,ey+dy,tx+4+o,ty+dy,tx-13+o,ty+4+dy,ex-19+o,ey+6+dy,root[2]-4,root[3]+3]);
  poly(g,far?'#b8505c':'#dd6a6c',[root[0],root[1],ex+9+o,ey+dy,tx+5+o,ty+dy,ex-9+o,ey+3+dy,root[2],root[3]]);
  if(!far)poly(g,'#f7aca2',[root[0]-1,root[1],ex+8,ey,tx+7,ty+3,ex-1,ey+2,root[2]+9,root[3]])
 };
 wing(true);
 line(g,'#b8505c',max(2.2,u*.95),[-20,1,-42,3,-60,4+lift]);line(g,'#dd6a6c',max(2.2,u*.95),[-20,2,-43,5,-61,6+lift]);
 curve(g,'#b8505c',7,[12,-1,24,3,36,-4,50,-3]);curve(g,'#f7aca2',5,[12,-2,24,2,36,-5,50,-4]);flamingoHead(g,53,-3,.12,u);
 oval(g,'#dd6a6c',-3,1,21,8,.04);oval(g,'#f08a84',-2,-1,20,6.4,.04);oval(g,'#fccdc0',2,-3.4,13,2.6,.02);
 wing(false)
}});
// Giant cardón cactus, 100 = height, ribs lit from the left.
S.define('cactus',{w:70,h:114,ox:35,oy:112,pal:'1d2a22 2f4630 47653a 6b8748 95a75a c9c27a f4efe0 8a6a3c',draw(g,f,u){
 const r=i=>rand(f*97+i*13+5);
 const stem=(x,y0,y1,w)=>{
  g.lineCap='round';line(g,'#1d2a22',w+2.4,[x,y0,x,y1]);line(g,'#2f4630',w+.6,[x+.6,y0,x+.6,y1]);line(g,'#47653a',w*.72,[x-w*.12,y0,x-w*.12,y1]);
  line(g,'#6b8748',w*.34,[x-w*.24,y0,x-w*.24,y1]);line(g,'#95a75a',max(u*.7,w*.13),[x-w*.30,y0,x-w*.30,y1+2]);
  for(let y=y0-3;y>y1;y-=5.5)line(g,'#c9c27a',max(.8,u*.45),[x-w*.42,y,x-w*.5-1.6,y-1])
 };
 const top=-86-r(1)*16,w=13+r(2)*3,arms=f%5===0?0:1+F(r(3)*3);
 for(let i=0;i<arms;i++){
  const side=(i+f)&1?1:-1,y=-26-r(5+i)*26,x=side*(13+r(9+i)*8),e=y-22-r(13+i)*30,aw=8.5+r(17+i)*2;
  curve(g,'#1d2a22',aw+2,[0,y+8,x*.6,y+9,x,y+4,x,y-4]);curve(g,'#2f4630',aw,[0,y+8,x*.6,y+9,x,y+4,x,y-4]);curve(g,'#47653a',aw*.55,[0,y+7,x*.6,y+8,x-1,y+3,x-1,y-4]);
  stem(x,y-3,e,aw);if(r(21+i)>.5)oval(g,'#f4efe0',x,e-5,2.6,2.2)
 }
 stem(0,1,top,w);if(r(25)>.35){oval(g,'#f4efe0',-3,top-7,2.8,2.4);oval(g,'#f4efe0',3,top-6,2.3,2)}
 poly(g,'#8a6a3c',[-9,2,-6,-3,7,-3,10,2])
}});
// Harvested salt cone.
S.define('cone',{w:150,h:104,ox:75,oy:100,pal:'5f7f9f 86a3bf adc4d6 cfdfe8 e8f0f2 fbfaf3 ffffff',draw(g,f,u){
 const r=i=>rand(f*61+i*7);
 poly(g,'#86a3bf',[-66,2,-40,-46,-8,-94,4,-98,14,-90,44,-44,68,2]);
 poly(g,'#e8f0f2',[-66,2,-40,-46,-8,-94,4,-98,2,-60,8,-20,4,2]);poly(g,'#fbfaf3',[-58,1,-36,-44,-8,-92,1,-96,-8,-56,-16,-20,-22,1]);
 poly(g,'#5f7f9f',[34,2,28,-36,14,-88,44,-44,68,2]);
 for(let i=0;i<26;i++){const y=-r(i)*88,x=(r(i+40)-.5)*1.3*(100+y)*.62,s=3+r(i+80)*6;oval(g,x<2?(i&1?'#ffffff':'#cfdfe8'):(i&1?'#adc4d6':'#5f7f9f'),x,y,s,s*.45)}
 for(let i=0;i<9;i++)oval(g,i&1?'#fbfaf3':'#adc4d6',-70+i*17.5+r(i+120)*6,0,5+r(i+130)*4,2.4)
}});
// Llama with ear tassels and a woven load. Four coats, eight steps.
const LL='241a18 4a3428 7a563c a97c54 d3ab7c f0dcb8 fff6e4 c22f3c e8a030 2f7f8c 5b2a63 8f8a86';
S.define('llama',{w:112,h:124,ox:56,oy:120,pal:LL,draw(g,f,u){
 const coat=F(f/8),ph=(f&7)/8*PI*2,[dk,md,lt,hi]=[['#a97c54','#d3ab7c','#f0dcb8','#fff6e4'],['#4a3428','#7a563c','#a97c54','#d3ab7c'],['#241a18','#4a3428','#7a563c','#a97c54'],['#7a563c','#a97c54','#d3ab7c','#f0dcb8']][coat];
 const leg=(x,p,far)=>{const s=sin(ph+p)*8,l=max(0,cos(ph+p))*5;line(g,far?dk:md,max(5.4,u),[x,-44,x+s*.35,-22,x+s,-l]);line(g,'#241a18',max(5,u),[x+s,-l-1,x+s+2,-l-1])};
 leg(-24,2.6,true);leg(20,5.7,true);
 poly(g,md,[-38,-66,-46,-58,-43,-48,-36,-52]);
 oval(g,dk,-6,-56,34,19);oval(g,md,-7,-60,33,17);oval(g,lt,-9,-66,28,10);
 for(let i=0;i<9;i++)oval(g,i&1?dk:lt,-32+i*7,-45+(i%3)*3,5,4);
 curve(g,dk,17,[22,-60,34,-62,30,-82,33,-96]);curve(g,md,14.5,[22,-62,33,-64,29,-82,32,-96]);curve(g,lt,7,[19,-66,29,-68,26,-84,29,-96]);
 oval(g,md,37,-100,9.5,7);oval(g,lt,36,-102,8,5);oval(g,hi,44,-98,6,4.2);oval(g,'#241a18',48.5,-99,1.6,1.4);oval(g,'#241a18',38.5,-103,max(1.2,u*.45),max(1.2,u*.45));
 line(g,md,4.6,[31,-104,28,-114]);line(g,lt,4,[35,-105,34,-115]);oval(g,'#c22f3c',27.5,-111,3.2,3.6);oval(g,'#c22f3c',34.5,-112,3,3.4);line(g,'#c22f3c',2.4,[30,-88,38,-86]);
 poly(g,'#5b2a63',[-26,-76,8,-77,12,-50,-29,-49]);
 ['#c22f3c','#e8a030','#2f7f8c','#c22f3c'].forEach((c,i)=>line(g,c,max(3,u*.8),[-27,-71+i*6,11,-72+i*6]));
 oval(g,'#a97c54',-9,-79,16,7);oval(g,'#d3ab7c',-11,-81,12,4.4);line(g,'#4a3428',max(1.6,u*.6),[-9,-87,-9,-74]);
 leg(-28,0,false);leg(16,3.1,false)
}});
// Herder with bowler hat, pollera skirt and carrying cloth.
S.define('cholita',{w:70,h:112,ox:35,oy:108,pal:'241a18 5a3626 a5694a 7b1f4c b52c62 e25a7c 2f7f8c 4db0b0 e8a030 f0dcb8 c22f3c 3a2320',draw(g,f,u){
 const ph=f/8*PI*2,s=sin(ph)*7;
 line(g,'#5a3626',6,[-4,-20,-4+s,-3]);line(g,'#a5694a',6,[4,-20,4-s,-3]);box(g,'#241a18',-7+s,-4,9,4);box(g,'#241a18',1-s,-4,9,4);
 poly(g,'#7b1f4c',[-12,-56,-24,-18,24,-18,13,-56]);poly(g,'#b52c62',[-11,-56,-21,-20,10,-20,8,-56]);
 for(let i=0;i<5;i++)line(g,i&1?'#e25a7c':'#7b1f4c',max(1.8,u*.6),[-8+i*4,-54,-18+i*9,-21]);
 line(g,'#e8a030',max(2.2,u*.7),[-22,-24,23,-24]);
 poly(g,'#2f7f8c',[-13,-84,13,-84,14,-54,-14,-54]);poly(g,'#4db0b0',[-11,-83,5,-83,4,-56,-12,-56]);
 oval(g,'#e8a030',-14,-74,11,13);[['#c22f3c',-80],['#4db0b0',-74],['#b52c62',-68]].forEach(([c,y])=>line(g,c,max(2.4,u*.7),[-23,y,-5,y+2]));
 line(g,'#a5694a',6,[9,-78,17+s*.4,-62]);oval(g,'#a5694a',2,-91,7.5,7.5);line(g,'#3a2320',3.4,[-5,-90,-8,-70]);
 oval(g,'#3a2320',1,-97,12,3);oval(g,'#5a3626',1,-101,7.5,6.4);line(g,'#241a18',2,[-6,-98,8,-98])
}});
// Salt worker with shovel.
S.define('worker',{w:86,h:112,ox:36,oy:108,pal:'241a18 3b4a6b 5a6f9a a5694a d8d2c2 fff6e4 b52c3c e07a3c 8a6a3c 9aa3ac',draw(g,f,u){
 const a=[0,.5,1,.5][f&3];
 line(g,'#3b4a6b',8,[-5,-46,-9,-3]);line(g,'#5a6f9a',8,[4,-46,8,-3]);box(g,'#241a18',-14,-5,10,5);box(g,'#241a18',4,-5,10,5);
 const lean=6+a*10;poly(g,'#b52c3c',[-9,-46,9,-46,lean+11,-82,lean-9,-84]);poly(g,'#e07a3c',[-7,-47,3,-47,lean+3,-82,lean-7,-83]);
 const hx=24+a*8,hy=-52+a*22;line(g,'#8a6a3c',max(3,u*.8),[hx-22,hy-24,hx+18,hy+22]);poly(g,'#9aa3ac',[hx+13,hy+14,hx+27,hy+24,hx+20,hy+34,hx+9,hy+26]);if(a<.6)oval(g,'#fff6e4',hx+19,hy+19,8,4);
 line(g,'#b52c3c',6.5,[lean+4,-77,hx-2,hy]);line(g,'#e07a3c',6,[lean-2,-77,hx-13,hy-14]);
 oval(g,'#a5694a',lean+3,-91,7.4,7.6);oval(g,'#d8d2c2',lean+3,-97,13,3.4);oval(g,'#fff6e4',lean+2,-100,7.5,5)
}});
// Land Cruiser loaded for the crossing, 100 units = vehicle length; four wheel phases.
S.define('jeep',{w:118,h:62,ox:58,oy:58,pal:'15181f 2a3038 4a525c 8fb4c8 d6ecf2 a92f2a d1483a ee7a5a f6e6cf c78a3a 3f7a5a 2f5f8c ffe9a0 7c8894',glow:[12],draw(g,f,u){
 const w=(x)=>{oval(g,'#15181f',x,-10,11.5,11.5);oval(g,'#4a525c',x,-10,6.4,6.4);oval(g,'#7c8894',x,-10,3.6,3.6);for(let i=0;i<4;i++){const a=f/4*PI/2+i*PI/2;line(g,'#15181f',max(1.4,u*.5),[x,-10,x+cos(a)*6,-10+sin(a)*6])}};
 box(g,'#15181f',-48,-14,96,6);
 poly(g,'#a92f2a',[-50,-12,-50,-31,-46,-34,22,-34,46,-29,50,-24,50,-12]);poly(g,'#d1483a',[-50,-20,-49,-31,-45,-34,22,-34,45,-29,49,-24,49,-20]);poly(g,'#ee7a5a',[-48,-30,-45,-33.4,22,-33.4,44,-28.6,30,-29,-46,-29]);
 poly(g,'#a92f2a',[-47,-33,-43,-50,9,-50,23,-33]);poly(g,'#f6e6cf',[-43,-50,9,-50,11,-47.4,-44,-47.4]);
 poly(g,'#2a3038',[-42,-34,-39.5,-46,-24,-46,-24,-34]);poly(g,'#8fb4c8',[-40,-35,-38,-45,-31,-45,-34,-35]);
 poly(g,'#2a3038',[-21,-34,-21,-46,-6,-46,-6,-34]);poly(g,'#8fb4c8',[-19,-35,-19,-45,-12,-45,-15,-35]);
 poly(g,'#2a3038',[-3,-34,-3,-46,8,-46,19,-34]);poly(g,'#d6ecf2',[1,-35,1,-45,7,-45,11,-40,7,-35]);
 box(g,'#ffe9a0',45.5,-27,4.5,5);box(g,'#d1483a',-51,-27,3,6);box(g,'#7c8894',44,-16,9,4);box(g,'#15181f',-54,-30,5,14);
 line(g,'#2a3038',max(1.4,u*.5),[-42,-53,10,-53]);[-40,-24,-8,8].forEach(x=>line(g,'#2a3038',max(1.4,u*.5),[x,-50,x,-54]));
 poly(g,'#2f5f8c',[-41,-54,-40,-60,-20,-61,-19,-54]);poly(g,'#c78a3a',[-18,-54,-17,-59,-6,-59,-5,-54]);poly(g,'#3f7a5a',[-4,-54,-3,-60,8,-59,9,-54]);line(g,'#f6e6cf',max(1.2,u*.4),[-31,-61,-31,-54]);
 w(-31);w(30)
}});
// Rusting steam locomotive from the Uyuni train cemetery. 100 units = 9 m.
S.define('loco',{w:176,h:62,ox:88,oy:58,pal:'16110f 2b1c18 4a2a1f 713a24 9a4f2a c26f38 df9a58 f0c48a 5f6d78 8fa0a8 38606a 2f8fa0 e8e4d6 b8304a',draw(g,f,u){
 const wheel=(x,y,r)=>{oval(g,'#16110f',x,y,r,r);oval(g,'#713a24',x,y,r*.82,r*.82);oval(g,'#2b1c18',x,y,r*.62,r*.62);for(let i=0;i<4;i++)line(g,'#9a4f2a',max(1.4,u*.5),[x-cos(i*PI/4+.3)*r*.7,y-sin(i*PI/4+.3)*r*.7,x+cos(i*PI/4+.3)*r*.7,y+sin(i*PI/4+.3)*r*.7]);oval(g,'#c26f38',x,y,r*.2,r*.2)};
 box(g,'#4a2a1f',-86,-1,172,2.4);for(let x=-84;x<86;x+=8)box(g,'#2b1c18',x,1,5,2);
 // tender
 poly(g,'#4a2a1f',[-84,-14,-84,-38,-48,-38,-48,-14]);poly(g,'#713a24',[-83,-18,-83,-37,-50,-37,-50,-18]);poly(g,'#9a4f2a',[-82,-30,-82,-36,-58,-36,-62,-30]);poly(g,'#16110f',[-80,-38,-72,-43,-60,-41,-51,-38]);
 [-76,-64,-54].forEach(x=>wheel(x,-7,6.4));line(g,'#e8e4d6',max(1.6,u*.5),[-78,-24,-73,-29,-69,-23,-64,-29]);line(g,'#2f8fa0',max(1.6,u*.5),[-61,-22,-56,-28]);
 // frame, cab with empty windows
 box(g,'#2b1c18',-46,-17,124,6);poly(g,'#713a24',[-45,-16,-45,-52,-16,-52,-16,-16]);poly(g,'#9a4f2a',[-44,-32,-44,-51,-18,-51,-18,-46,-36,-44,-38,-32]);poly(g,'#4a2a1f',[-48,-52,-46,-56,-13,-55,-11,-51]);poly(g,'#c26f38',[-46,-54.5,-14,-54,-14,-53,-46,-53]);
 box(g,'#5f6d78',-41,-46,9,11);box(g,'#8fa0a8',-41,-46,9,4);box(g,'#5f6d78',-28,-46,8,11);box(g,'#8fa0a8',-28,-46,8,4);
 line(g,'#b8304a',max(1.8,u*.6),[-42,-25,-36,-30,-31,-23,-26,-29]);
 // boiler with bands, domes and an open smokebox
 poly(g,'#4a2a1f',[-16,-18,-16,-42,62,-42,66,-38,66,-20,62,-17]);poly(g,'#713a24',[-16,-22,-16,-41,62,-41,65,-37,65,-24]);poly(g,'#9a4f2a',[-16,-31,-16,-41,60,-41,62,-37,30,-34]);poly(g,'#c26f38',[-16,-37.5,-16,-40.4,58,-40.4,52,-38]);poly(g,'#df9a58',[-4,-39,-4,-40.4,26,-40.4,20,-39]);
 [-4,12,28,44].forEach(x=>{line(g,'#2b1c18',max(1.4,u*.5),[x,-41,x,-18]);line(g,'#c26f38',max(.9,u*.35),[x+1.4,-40,x+1.4,-26])});
 poly(g,'#2f8fa0',[4,-26,9,-32,13,-25,18,-31,22,-25,20,-22,6,-22]);
 poly(g,'#713a24',[2,-42,3,-50,12,-50,13,-42]);poly(g,'#c26f38',[3.4,-43,4.2,-49,7,-49,6.4,-43]);oval(g,'#713a24',26,-43,5,5.5);oval(g,'#9a4f2a',25,-45,3.2,3);
 poly(g,'#4a2a1f',[48,-41,46,-55,43,-58,60,-58,57,-55,56,-41]);poly(g,'#9a4f2a',[49.6,-42,48,-55,46,-57,51,-57,51.6,-42]);
 oval(g,'#16110f',64,-29,3.8,10.5);oval(g,'#2b1c18',65,-29,2.6,8);
 poly(g,'#4a2a1f',[52,-17,52,-9,70,-8,70,-17]);poly(g,'#713a24',[53,-16,53,-13,69,-13,69,-16]);poly(g,'#2b1c18',[70,-16,84,-2,70,-2]);[73,77,81].forEach((x,i)=>line(g,'#713a24',max(1.2,u*.45),[70,-14+i,x,-2]));
 [-32,-13,6,25].forEach(x=>wheel(x,-8.6,8.8));wheel(43,-5.4,5.4);line(g,'#df9a58',max(1.8,u*.6),[-32,-6,25,-6]);line(g,'#8fa0a8',max(1.4,u*.5),[25,-6,56,-12])
}});
// Flags of the world on the salt.
S.define('flags',{w:120,h:104,ox:60,oy:100,pal:'5a4634 8a6f52 c22f3c e8b030 2f7f4c f4f0e4 2f5fa8 e07a3c 57a8d0 cfdfe8 86a3bf',draw(g,f,u){
 poly(g,'#86a3bf',[-58,2,-44,-8,-18,-13,20,-13,46,-7,58,2]);poly(g,'#cfdfe8',[-54,0,-42,-8,-18,-12,8,-12,0,0]);
 const sets=[['#c22f3c','#e8b030','#2f7f4c'],['#2f5fa8','#f4f0e4','#c22f3c'],['#57a8d0','#f4f0e4','#57a8d0'],['#2f7f4c','#e8b030','#2f5fa8'],['#c22f3c','#f4f0e4','#c22f3c'],['#e07a3c','#f4f0e4','#2f7f4c'],['#f4f0e4','#c22f3c','#f4f0e4']];
 sets.forEach((c,i)=>{const x=-44+i*14.5,top=-64-rand(i*7+3)*32;line(g,'#5a4634',max(1.8,u*.6),[x,-6,x+(rand(i)-.5)*5,top]);
  for(let j=0;j<3;j++){const y=top+1+j*5,p=[],q=[];for(let k=0;k<=4;k++){const v=sin(k*1.2-f*PI/3+i)*1.6*k/4;p.push(x+1-k*5.4,y+v+k*.6);q.unshift(x+1-k*5.4,y+5.2+v+k*.6)}const z=[];for(let k=0;k<q.length;k+=2)z.push(q[k],q[k+1]);poly(g,c[j],p.concat(z))}})
}});

// ================================================================ world layout
const cell=(x,size,fn)=>{const i=F(x/size);for(let k=i-1;k<=i+1;k++)fn(k)};
// Cactus islands: a near chain that frames the low flight and larger ones far out.
const nearIsle=i=>({x:i*1150+rand(i*31+7)*430,d:205+rand(i*17+3)*250,a:78+rand(i*13+1)*62,b:44+rand(i*11+5)*26,h:19+rand(i*7+2)*17,s:i*131});
const farIsle=i=>({x:i*5400+rand(i*37+19)*2400,d:2300+rand(i*23+11)*6800,a:520+rand(i*29+3)*760,b:300+rand(i*41+9)*420,h:52+rand(i*43+2)*82,s:i*977+5});
function isle(q,x,d){
 const u=(x-q.x)/q.a,v=(d-q.d)/q.b,e=u*u+v*v;if(e>1.5)return 0;
 const w=q.a*.42,rough=n(x+q.s,d,w)*.24+n(x-q.s,d,w*.36)*.13,r=1-sqrt(e)+rough*.8;if(r<=0)return 0;
 return q.h*(sm(0,.26,r)*.46+sm(.16,.92,r)*.62)*(1+.32*n(x,d,q.a*.19)+.13*n(x,d,q.a*.07))
}
function islands(x,d){
 let e=0;
 if(d>120&&d<560)cell(x,1150,i=>{e=max(e,isle(nearIsle(i),x,d))});
 else if(d>1500&&d<10500)cell(x,5400,i=>{e=max(e,isle(farIsle(i),x,d))});
 return e
}
const shore=x=>25500+6200*n(x,17,31000)+2100*n(x,41,8200)+420*n(x,9,1500);
// Tunupa stands on the northern shore; more cones follow along the Cordillera.
const volcano=i=>i===0?[7200,33500,9800,1960,1]:[i*41000+7200+(rand(i*13+3)-.5)*15000,35500+rand(i*17+5)*8500,7600+rand(i*19+7)*2600,1350+rand(i*23+9)*620,rand(i*29)>.5?1:0];
function shoreCones(x,d){if(d<21000||d>56000)return 0;let e=0;const c=R((x-7200)/41000);for(let i=c-1;i<=c+1;i++)e=max(e,cone(volcano(i),x,d)/1960);return e}
function cone(q,x,d){
 const wx=x+n(x,d,5200)*q[2]*.16,wd=d+n(x+4100,d,4700)*q[2]*.16,dx=wx-q[0],dz=(wd-q[1])*1.08,l=sqrt(dx*dx+dz*dz),r=l/q[2];if(r>=1)return 0;
 // Gullies run downhill: sample noise on the unit circle, widening with radius.
 const c=dx/(l+1),v=dz/(l+1),gully=abs(n(c*3.4+q[0]*.013,v*3.4+r*.55,1))*.62+abs(n(c*8.5+q[1]*.011,v*8.5+r*1.2,1))*.30;
 const s=sat(1-r),flank=sm(.03,.30,r)*(1-r*.45),crater=q[4]?sm(.085,.012,r)*.15:sm(.05,.01,r)*.06;
 return max(0,q[3]*(.16*s+.88*s**2.5-(.30*gully*flank*s)-crater))
}
function cordillera(x,d){
 let e=0;if(d<56000||d>215000)return 0;
 const size=27000,ci=F(x/size),cj=F(d/size);
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){
  const s=i*911+j*3571,p=rand(s);if(p<.30)continue;
  e=max(e,cone([(i+.2+.6*rand(s+3))*size,(j+.2+.6*rand(s+5))*size,11500+rand(s+7)*9000,1500+rand(s+9)*1700,p>.8?1:0],x,d))
 }
 return e
}
const kinds=['red','green','red','blue'],lagoonAt=i=>[i*35500-9500+(rand(i*31+1)-.5)*9000,47000+rand(i*37+2)*11500,6200+rand(i*41+3)*3400,2900+rand(i*43+4)*900,i===0?'red':kinds[mod(i,4)]];
function lagoon(x,d){
 if(d>88000&&d<168000){
  // Neighbouring salt lakes, the landmarks of the highest flight.
  const c=R((x-21000)/112000);
  for(let i=c-1;i<=c+1;i++){const cx=i*112000+21000+(rand(i*7+5)-.5)*30000,cd=121000+rand(i*11+3)*15000,e=((x-cx+.45*(d-cd))/33000)**2+((d-cd)/(17000+rand(i*3)*7000))**2+.70*n(x,d,17000)+.34*n(x,d,6100)+.12*n(x,d,1900);if(e<1.32)return [e,'salt']}
  return null
 }
 if(d<40000||d>66000)return null;
 const c=R((x+9500)/35500);for(let i=c-1;i<=c+1;i++){const q=lagoonAt(i),e=((x-q[0])/q[2])**2+((d-q[1])/q[3])**2+.62*n(x,d,4300)+.30*n(x,d,1500)+.12*n(x,d,420);if(e<1.32)return [e,q[4]]}
 return null
}
const coast=x=>268000+21000*n(x,3,90000)+6500*n(x,8,24000);
function height(x,d){
 const s=shore(x),v=shoreCones(x,d)*1960;let e=max(islands(x,d),v);
 if(d>s-300){
  const in_=d-s;
  let land=sm(0,2600,in_)*46+sm(2500,30000,in_)*150+sm(300,5200,in_)*(52*n(x,d,4300)+22*n(x,d,1250));
  land=max(land,v+land*.45);
  const c=cordillera(x,d);if(c)land=max(land,c+land*.5);
  // The peaks sit on a folded range, not on a table.
  const fold=sm(50000,72000,d)*(1-sm(190000,226000,d));if(fold){const wx=x+9000*n(x,d,31000),rg=1-abs(n(wx,d*.8+x*.25,17000)),r2=1-abs(n(wx+7000,d,6400));land+=fold*(rg**3*760+r2**3*270+rg*r2*180)}
  const hill=max(0,n(x,d,15500)+.45*n(x,d,5200)-.12);land+=sm(3000,16000,in_)*hill*hill*640;
  const l=lagoon(x,d);if(l)land*=sm(.98,1.32,l[0]);
  const out=coast(x)-d;land*=sm(0,52000,out)*.85+.15*sm(0,3000,out);
  e=max(e,max(0,land))
 }
 return e
}

// Materials ------------------------------------------------------------
const pal=K.hex(
 // 0 salt crust, 1-5 island rock, grass and coral, 6-9 altiplano, 10-14 quinoa fields
 'e9eff0 3c2c30 5f4440 8a6450 a99a72 d8ccb0 9a7650 b98f5e cfae76 7c6a4e b8443c d9762e e6b23e 8e9b4e 6b4a5a '+
 // 15-20 volcano minerals, 21-23 snow, 24-29 lagoons, 30-31 Atacama
 '5c3c40 7e4a44 a85e48 cf8a5a e6bd84 f1dcb8 cfdcea f2f6f8 ffffff 7c1f2a b43a38 dc6a52 2c7f74 5fb6a0 3b7fa6 c79a78 a87a64 '+
 // 32-33 Pacific, 34-39 lithium ponds, 40 wet salt
 '1f5078 2d6d96 4a9a98 86bfb2 b4bf82 dcd6ac 5a8aac dfe9ea b9d3e2'
);
const M=pal.length,lut=new Uint32Array(32*M*16);
let paintKey=-1,lamp=light({});
function paint(sky){
 lamp=light(sky);S.begin(lamp);
 if(lamp.key===paintKey)return;paintKey=lamp.key;
 const {dusk,cover}=lamp,air=[188+48*dusk-22*cover,212-34*dusk-16*cover,230-46*dusk-8*cover];
 for(let f=0;f<32;f++)for(let m=0;m<M;m++)for(let k=0;k<16;k++){
  const v=pal[m],a=f/31,l=k-7;
  const ch=(b,i)=>lamp.channel((b+l*[6.2,6,5.6][i])*(1-a)+air[i]*a,i);
  lut[f*M*16+m*16+k]=abgr(ch(v>>16,0),ch(v>>8&255,1),ch(v&255,2))
 }
}

// ================================================================ terrain strips
const rows=[];
for(let d=125;d<720000;d+=d<600?1.5+d*.004:d<10500?d*.0085:d<24000?d*.013:d<120000?d*.0078:d*.0098)rows.push({d,dx:max(.35,d/446),lo:1,hi:0,peak:0,flat:null});
// Whole strips of open salt need neither samples nor pixels.
function empty(d,x0,x1){
 if(d>17800)return false;
 let hit=false;
 if(d>120&&d<560)for(let i=F(x0/1150)-1;i<=F(x1/1150)+1&&!hit;i++){const q=nearIsle(i);hit=abs(d-q.d)<q.b*1.25&&q.x+q.a*1.25>x0&&q.x-q.a*1.25<x1}
 else if(d>1500&&d<10500)for(let i=F(x0/5400)-1;i<=F(x1/5400)+1&&!hit;i++){const q=farIsle(i);hit=abs(d-q.d)<q.b*1.25&&q.x+q.a*1.25>x0&&q.x-q.a*1.25<x1}
 return !hit
}
function sample(row,i){
 const {d,dx}=row,x=i*dx,p=i&1023,r=rand(i*7+R(d*31));
 const e=height(x,d);let m=0,l=7,prop=0;
 if(e>0||d>17800){
  const st=max(dx,d*.0022),gx=(height(x+st,d)-e)/st,gd=(height(x,d+st*1.4)-e)/(st*1.4);
  const a=K.lod(x,d,.034,30),b=K.lod(x+77,d,.011,9),lit=-gx*1.5+gd*.9;
  l=7.4+5.2*lit/(.34+abs(lit))+1.1*b;
  if(d<11000){
   const q=n(x,d,d<600?5.5:60)+.5*n(x,d,d<600?1.9:19),steep=abs(gx)+abs(gd);
   m=e<(d<600?1.1:5)?5:steep>.85?(q>.2?2:1):q>.34?4:q>-.1?3:2;
   if(d<600){if(e>1.6&&r<(.011+.010*a)*(e>6?1.25:.6))prop=1+F(rand(i*3+R(d))*9);if(m===5)l+=1}
   else if(e>7&&r<.03)prop=1+F(rand(i*3+R(d))*9);
  }else{
   const s=shore(x),in_=d-s,g=lagoon(x,d);
   if(in_<0&&e<2)m=0;
   else if(d>coast(x)){m=n(x,d,16000)>0?32:33;l=7+1.6*a}
   else if(g&&g[0]<1.32){
    const k=g[0]+.05*b;
    m=g[1]==='salt'?(k<.30?29:k<.62?40:k<1.02?0:k<1.14?22:8):g[1]==='red'?(k<.55?24:k<.86?25:k<1.04?26:22):g[1]==='green'?(k<.8?27:k<1.04?28:22):(k<1?29:22);l=8+a+b
   }else{
    const v=shoreCones(x,d);
    const c=v?0:cordillera(x,d),alt=e+190*a+80*b;
    if(v>.16){
     const band=v*9.5+1.15*n(x,d,2300)+.6*b;
     m=v>.70?(b+a>.05?19:18):[16,15,16,17,18,17,19,20,18,17][max(0,min(9,F(band)))];
     if(alt>1450&&a-gd*1.2>-.05)m=lit>0?23:21
    }else if(c>150||e>820){m=alt>1240?(lit>.02?23:lit>-.35?22:21):alt>900?(b>0?16:15):alt>560?(a>.1?17:16):a>.15?18:9;}
    else if(in_<9500&&in_>160&&d<60000){
     // Quinoa terraces between the lake shore and the volcano.
     const lot=rand(F((x+d*.21)/310)*31+F(d/420)*977);
     m=lot>.48&&n(x,d,5200)>-.28?10+F(rand(R(lot*9999))*5):a>.12?7:a>-.25?6:9
    }else if(d>coast(x)-96000){m=a>.2?30:a>-.3?31:18}
    else m=a+.6*b>.35?8:a>.02?7:a>-.38?6:9
   }
  }
 }
 row.height[p]=e;row.mat[p]=m;row.tone[p]=max(0,min(15,R(l)));row.prop[p]=prop;if(e>row.peak)row.peak=e
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024);r.prop=new Uint8Array(1024)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1;r.peak=0}
 for(let i=lo;i<r.lo;i++)sample(r,i);
 for(let i=r.hi+1;i<=hi;i++)sample(r,i);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
}

// ================================================================ salt crust texture
// 1024 texels = 28 m of polygons: 0 = deep crack side, 7 = pan, 15 = lit salt ridge.
const TILE=1024,TM=28,mips=[];
function bakeSalt(){
 const N=17,step=TILE/N,pt=[],t=new Uint8Array(TILE*TILE);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)pt.push((i+.5+(j&1)*.5+(rand(i*53+j*911)-.5)*.62)*step,(j+.5+(rand(i*71+j*331+9)-.5)*.62)*step);
 for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
  const wx=x+5*n(x,y,26)+2*n(x,y,8),wy=y+5*n(x+300,y,26)+2*n(x+99,y,8),cj=F(wy/step),ci=F(wx/step);
  let a=1e9,b=1e9,ax=0;
  for(let j=cj-1;j<=cj+1;j++)for(let i=ci-2;i<=ci+1;i++){
   const jj=mod(j,N),ii=mod(i,N),q=(jj*N+ii)*2,px=pt[q]+(i-ii)*step,py=pt[q+1]+(j-jj)*step,dx=wx-px,dy=wy-py,e=dx*dx+dy*dy;
   if(e<a){b=a;a=e;ax=dx}else if(e<b)b=e
  }
  const edge=sqrt(b)-sqrt(a),g=n(x*1.7,y*1.7,5.5),pan=7+1.3*n(x,y,60)+1.1*g;
  t[y*TILE+x]=max(0,min(15,R(edge<4.6?(ax>0?13.5+g:4.4+g):edge<8?(ax>0?9.6+g:6.2+g):pan)))
 }
 mips.push(t);
 for(let s=TILE;s>32;s>>=1){const p=mips.at(-1),h=s>>1,q=new Uint8Array(h*h);for(let y=0;y<h;y++)for(let x=0;x<h;x++)q[y*h+x]=(p[2*y*s+2*x]+p[2*y*s+2*x+1]+p[(2*y+1)*s+2*x]+p[(2*y+1)*s+2*x+1]+2)>>2;mips.push(q)}
}
// How flooded is this spot? 0 dry crust … 1 mirror.
let rainFill=0;
const wetAt=(x,d)=>sm(-.42,.02,n(x,d*1.7,190)*(1-.55*sm(1500,9000,d))+.42*n(x+500,d*1.4,58)*(1-sm(700,4000,d))+.30*n(x,d,900)+.55*sm(900,6000,d)*n(x,d,3900)+rainFill+.20*sm(700,60,d));
// Evaporation ponds, a bright mosaic seen while climbing: a slanted grid with a ragged outline and salt dams.
const pondMaps=new Map();
function pondMap(i){
 let m=pondMaps.get(i);if(m)return m;m=new Uint8Array(144);
 for(let b=0;b<10;b++)for(let a=0;a<10;a++){
  const p=(a-4.5)/5,q=(b-4.5)/5,r=p*p+q*q;
  if(r<.62+.42*rand(a*17+b*131+i*7)&&rand(a*29+b*7+i*13)>.07)m[(b+1)*12+a+1]=34+F(rand(a*3+b*41+i*19)*4.99)
 }
 pondMaps.set(i,m);return m
}
function pond(x,d,step){
 const i=F(x/16500),ox=i*16500+3800+rand(i*5+77)*4200,od=1500+rand(i*9+3)*900,s=(rand(i*23+9)<.5?-1:1)*.34,u0=x-ox-2150,v0=d-od-1550,u=u0+s*v0+2150,v=v0-s*u0+1550;
 if(u<-60||v<-50||u>4360||v>3150)return 0;
 const m=pondMap(i),a=F(u/430),b=F(v/310),fu=u-a*430,fv=v-b*310,o=(b+1)*12+a+1,c=m[o];
 if(c)return fu<16||step<70&&fv<max(13,step)?39:c;
 // a rough apron of raked salt around the outer basins
 const e=26+22*n(x,d,70);return fu<e&&m[o-1]||fu>430-e&&m[o+1]||fv<e&&m[o-12]||fv>310-e&&m[o+12]?39:0
}

// ================================================================ frame
let w=0,h=0,buf,g,img,pix,edge,mask,maskImg,maskPix,refl,reflImg,reflPix,edgeR,turn,mirror,layer,frontLayer,silhouettes=[];
let z=0,t=0,X=0,sky={},we={},eye=2,mid=0,f=1,clock=0,live=false,wasPlaying=false;
const cuts=[260,560,1500,4200,10500,24000,34000,52000,84000,140000,240000];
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
 refl=make();reflImg=refl.getContext('2d').createImageData(w,h);reflPix=new Uint32Array(reflImg.data.buffer);
 turn=make();mirror=make();layer=make();frontLayer=make();
 edge=new Int32Array(w);edgeR=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
}
const props=[];
function raster(s){
 pix.fill(0);reflPix.fill(0);edge.fill(h);edgeR.fill(0);props.length=0;
 const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye)+WindWorld.horizon(2600);
 const mirrorNear=z<900;let cut=0,flat=0;
 const settle=d=>{const k=f/d,b=mid+eye*k+f*d/diam,lat=d/(diam*f);for(let x=0;x<w;x++){const y=max(0,R(b+lat*(x-w*.5)**2));if(y<edge[x])edge[x]=y}};
 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(cut<cuts.length&&d>=cuts[cut]){if(flat){settle(flat);flat=0}silhouettes[cut++].set(edge)}
  const k=f/d,base=mid+eye*k+f*d/diam,half=w*.5*d/f;
  if(base>h+60&&base-150*k>h)continue;
  if(empty(d,X-half,X+half)){flat=d;continue}
  if(flat){settle(flat);flat=0}
  const dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;load(row,F(start)-2,C(start+w*step)+2);
  const lat=d/(diam*f),ht=row.height,fog=min(31,R(31*sat(air(d)+.05*sm(9000,60000,d))))*M*16;
  if(d<11000&&z<2600)for(let i=C(start);i<start+w*step;i++){
   const v=row.prop[i&1023];if(v){const sx=(i-start)/step;props.push(sx,base-ht[i&1023]*k,k,v-1,d,base+ht[i&1023]*k,ht[i&1023]<9?1:0)}
  }
  const lower=mirrorNear&&d<11000&&row.peak>0;
  for(let x=0;x<w;x++){
   const q=start+x*step,i=F(q),a=q-i,p=R(q)&1023,e0=ht[i&1023],e=e0+(ht[(i+1)&1023]-e0)*a,b=base+lat*(x-w*.5)**2;
   const top=max(0,R(b-e*k)),end=edge[x],m=row.mat[p];
   if(m){
    const o0=fog+m*16;let tone=row.tone[p];
    if(top<end){
     const stop=e>0?min(end,R(b)+1):end,span=stop-top;
     if(span>3&&d<11000){
      // Cliffs get their own rock texture instead of a stretched column.
      const wx=q*dx,scale=d<600?2.4:26;
      for(let y=top,o=y*w+x;y<stop;y++,o+=w){
       const up=(b-y)/k,v=n(wx+up*.7,up*1.7+d*.6,scale)+.7*n(wx,up*2.6+d,scale*.30)+.35*n(wx,up+d,scale*.12);
       pix[o]=lut[o0+max(0,min(15,tone+R(3.4*v)))]
      }
     }else{const ink=lut[o0+tone];for(let y=top,o=y*w+x;y<stop;y++,o+=w)pix[o]=ink}
    }
    if(lower&&e>0){
     const from=max(edgeR[x],R(b)+1),to=min(h,R(b+e*k)+1),ink=lut[o0+max(0,tone-2)];
     for(let y=from,o=y*w+x;y<to;y++,o+=w)reflPix[o]=d<600&&(y&1)?lut[o0+max(0,min(15,tone-2+R(2.6*n(q*dx,(y-b)/k*1.7,2.4))))]:ink;
     if(to>edgeR[x])edgeR[x]=to
    }
   }
   if(top<end)edge[x]=top
  }
 }
 if(flat)settle(flat);
 // Close the seam between the last strip and the painted atmosphere.
 if(z>1500)for(let x=0;x<w;x++)if(edge[x]>0)pix[--edge[x]*w+x]=lut[30*M*16+9];
 while(cut<cuts.length)silhouettes[cut++].set(edge);
 return air
}
// Paint the open salt pan and record how strongly every pixel mirrors the sky.
function pan(air){
 if(!mips.length)bakeSalt();
 maskPix.fill(0);
 const first=max(0,F(mid)-2),wind=sat((we.wind||0)/70),fade=1-sm(1400,8200,z),steep=1-.38*sm(40,900,z);
 const night=lamp.night,wetTone=40*16,waves=z<240;
 for(let y=first;y<h;y++){
  const slope=(y+.5-mid)/f,q=slope*slope-4*eye/diam;if(slope<=0||q<0){for(let x=0,o=y*w;x<w;x++,o++)if(!pix[o]&&y>=edge[x])pix[o]=lut[30*M*16+8];continue}
  const d=2*eye/(slope+sqrt(q)),px=d/f,fd=d*d/(eye*f),fog=min(31,R(31*sat(air(d))))*M*16;
  const texel=TILE/TM,foot=max(px,fd*.30)*texel,L=min(mips.length-1,max(0,F(Math.log2(max(1,foot))+.35))),tile=mips[L],size=TILE>>L,ts=size/TM,row=(F(d*ts)&(size-1))*size;
  const big=mips[min(mips.length-1,max(1,F(Math.log2(max(1,foot/46))+.5)))],bs=sqrt(big.length),bt=bs/(TM*46),brow=(F(d*bt)&(bs-1))*bs,macro=sm(60,900,d)*(1-sm(26000,70000,d)),micro=1-sm(1.5,5.5,Math.log2(max(1,foot)));
  const cells=C(w/8)+1;let w0=wetAt(X+(-w*.5)*px,d),w1=w0,o=y*w;
  const ripple=waves?.5+.5*sin(d*2.1+t*1.3)*sin(d*.63-t*.7):.5;
  const grazing=sat(1.02-slope*.42)*(1-sm(mid*1.3,mid*2.1,y-mid));
  for(let c=0;c<cells;c++){
   const x0=c*8;w0=w1;w1=wetAt(X+(x0+8-w*.5)*px,d);
   for(let x=x0;x<min(w,x0+8);x++){
    const p=o+x;if(pix[p]||y<edge[x])continue;
    const wx=X+(x-w*.5)*px,a=tile[row+(F(wx*ts)&(size-1))],wet=w0+(w1-w0)*(x-x0)/8;
    const relief=(a-7)*micro+(big[brow+(F(wx*bt)&(bs-1))]-7)*macro*.9;
    const pondM=d>700&&d<6400&&z>90?pond(wx,d,d*d/(eye*f)):0;
    if(pondM){pix[p]=lut[fog+pondM*16+max(0,min(15,R(8+relief*.3)))];continue}
    // Dry crust above, the same crust seen through a film of brine below.
    const dry=1-wet,tone=max(0,min(15,R(8.4+relief*(.55+.45*dry)-1.6*wet)));
    pix[p]=lut[fog+(wet>.45?wetTone:0)+tone];
    if(fade>0&&wet>.02){
     const ridge=micro*max(0,a-8.6)*.075;
     const v=wet*steep*grazing*fade*(.95-.18*wind-.08*ripple*wind)-ridge*(1.12-wet*.55);
     if(v>.02)maskPix[p]=R(255*min(.95,v))<<24
    }
   }
  }
 }
 mask.getContext('2d').putImageData(maskImg,0,0)
}

// ---------------------------------------------------------------- objects
// Every object is described once and drawn twice: upright, and upside down in the brine.
let list=[];
const ground=d=>mid+eye*f/d;
function put(name,frame,xw,d,size,{flip=false,lift=0,alpha=1,unit=100,front=false,dx=0}={}){
 const k=f/d,spec=size*k/unit,sx=w*.5+(xw-X)*k+dx;
 if(sx<-170||sx>w+170)return;
 list.push({name,frame,d,xw,size,sx,sy:ground(d),k,px:spec,flip,lift:lift*k,alpha,front})
}
const HEIGHT={flamingo:112,flamfly:112,cactus:114,cone:104,llama:124,cholita:112,worker:112,jeep:62,loco:62,flags:104};
function render(c,o,down){
 const s=S.get(o.name,o.frame,max(2,HEIGHT[o.name]*o.px),o.flip,sat((o.d-60)/900));
 c.globalAlpha=o.alpha*(down?.92:1);
 const x=R(o.sx-s.ax);
 if(!down)c.drawImage(s,x,R(o.sy-o.lift-s.ay));
 else{c.save();c.translate(0,R(o.sy+o.lift+s.ay));c.scale(1,-1);c.drawImage(s,x,0);c.restore()}
}
// Backs, bonnets and roofs that open up while climbing: [x, width, height, depth, colour] in metres.
const V=K.solids(),TOPS={
 jeep:[1.55,1.5,1.46,1.7,'#ee7a5a',-.62,2.75,2.42,1.6,'#f6e6cf',-.9,1.0,2.92,1.2,'#2f5f8c',.05,.55,2.9,1.2,'#c78a3a',.7,.6,2.92,1.2,'#3f7a5a'],
 loco:[-6.1,3.2,3.45,2.5,'#16110f',-2.8,3.2,4.95,2.7,'#9a4f2a',2.2,7.2,3.7,1.7,'#c26f38',4.8,1.0,5.2,.9,'#16110f'],
 llama:[-.18,1.1,1.36,.46,'#c22f3c',.62,.2,1.92,.18,'#d3ab7c'],flamingo:[-.03,.46,1.0,.30,'#f7aca2']};
function crown(c,o){
 const p=TOPS[o.name];if(!p||eye<2.6||o.k<1.2)return;
 const q=o.name==='jeep'?o.size/4.9:o.name==='loco'?o.size/9.2:o.name==='llama'?o.size/1.95:o.size/1.42,m=o.flip?-1:1,e=[];
 for(let i=0;i<p.length;i+=5)e.push(p[i]*q*m,p[i+1]*q,p[i+2]*q,p[i+3]*q,p[i+4]);
 c.globalAlpha=o.alpha;V.begin(c,{w,h,mid,f,eye,X},lamp);V.tops(o.xw,o.d,e)
}
function flamingos(vis){
 // Loose colonies, walking and feeding. Birds close to the flight path run and take off.
 const P=62,reach=w*.5*95/f+20;
 for(let i=F((X-reach)/P)-1;i<=F((X+reach)/P)+1;i++){
  if(i&&rand(i*19+4)<.16)continue;
  const count=7+F(rand(i*23+1)*12),cx=i*P+rand(i*29)*30,cd=24+rand(i*37+6)*48;
  for(let j=0;j<count;j++){
   const s=i*401+j*57,d=max(12.5,cd+(rand(s+1)-.5)*30),size=1.42*(.88+rand(s+2)*.24);
   let x=cx+(rand(s+3)-.5)*54,flip=rand(s+4)<.42,frame,lift=0;
   const mode=rand(s+5),pace=.55+rand(s+6)*.3,near=d<31&&mode<.62,gap=x-X-(9+rand(s+7)*13),age=near?-gap/cr:-1;
   if(age>0){
    const run=min(age,.55),fly=max(0,age-.55);
    x+=run*run*9+fly*(9+min(8,fly*7));lift=fly>0?min(7.5,fly*fly*2.6+fly*.5)+.62*size:0;flip=false;
    frame=fly>0?F((t*3.1+rand(s))*8)&7:F(age*22)&7;
    put(fly>0?'flamfly':'flamingo',frame,x,d,size,{lift,alpha:vis,front:d<16.5});continue
   }
   if(gap<9&&near)frame=12;
   else if(mode<.40){const q=(t*pace+rand(s+8)*9)%9;x+=(flip?-1:1)*(q-4.5)*.42;frame=F(q*2.2*4)&7}
   else if(mode<.74)frame=8+(F(t*2.3+rand(s+9)*4)&3);
   else if(mode<.84)frame=13;else if(mode<.93)frame=14;else frame=12;
   put('flamingo',frame,x,d,size,{flip,alpha:vis,front:d<16.5})
  }
 }
 // The far edge of the lagoon glows pink with resting birds.
 const Q=34,far=w*.5*210/f+20;
 for(let i=F((X-far)/Q);i<=(X+far)/Q;i++)for(let j=0;j<6;j++){
  const s=i*733+j*91;if(n(i*Q,40,260)<-.12||rand(s)<.25)continue;
  put('flamingo',rand(s+1)<.5?8+(F(t*1.7+j)&3):F(rand(s+2)*7),i*Q+rand(s+3)*Q,95+rand(s+4)*150,1.5,{flip:rand(s+5)<.5,alpha:vis})
 }
 // A flock joins the glider for a while, skimming its own reflection.
 const cycle=48,q=mod(t+4,cycle),on=sm(0,7,q)*(1-sm(30,38,q));
 if(on>0){
  const gone=mix(-34,0,sm(0,8,q))+sm(28,38,q)*44;
  for(let j=0;j<11;j++){
   const s=j*83+F((t+4)/cycle)*7,side=j&1?1:-1,rank=C(j/2),d=25+side*rank*2.1+4*rand(s);
   const x=X+gone+7.5-rank*2.5+1.1*sin(t*.5+j)+(d-25)*.10,lift=2.3+.35*rank+.5*sin(t*.8+j*1.7);
   put('flamfly',F((t*2.6+rand(s+1))*8)&7,x,d,1.5,{lift,alpha:vis,front:d<17})
  }
 }
}
function scenes(vis){
 // Human traces on the salt. One set piece per stretch, never the same twice in a row.
 const P=330,reach=w*.5*110/f+60;
 for(let i=F((X-reach)/P)-1;i<=F((X+reach)/P)+1;i++){
  const kind=mod(i*3+F(rand(F(i/4))*2),5),cx=i*P+P*.35+rand(i*13+5)*90,s=i*617;
  if(kind===0||kind===3){
   const d0=46+rand(s)*12;
   for(let a=0;a<3;a++)for(let b=0;b<9;b++)put('cone',(a*9+b)%6,cx-34+b*8.4+a*3+rand(s+a*9+b)*1.4,d0+a*9+rand(s+b)*1.5,2.5*(.86+rand(s+a+b*5)*.3),{alpha:vis});
   put('worker',F(t*1.8)&3,cx-27,d0-2,1.8,{alpha:vis});put('worker',F(t*1.6+2)&3,cx+9,d0+6,1.8,{alpha:vis,flip:true});
   if(kind===3)put('jeep',0,cx+24,d0+5,4.9,{alpha:vis})
  }else if(kind===1){
   const d=41+rand(s)*10,step=t*1.25;put('cholita',F(t*8.5)&7,cx+13+step,d-1,1.75,{alpha:vis});
   for(let j=0;j<8;j++)put('llama',8*F(rand(s+j)*4)+(F(t*8+j*3)&7),cx+9-j*3+step+rand(s+j*3)*.8,d+rand(s+j*7)*3,1.95,{alpha:vis})
  }else if(kind===2)put('loco',0,cx,58,9.2,{alpha:vis});
  else{put('flags',F(t*7)%6,cx,64,6.4,{alpha:vis});put('flags',F(t*7+3)%6,cx+9,71,6,{alpha:vis})}
 }
 // The same work goes on far across the salt and stays in view while the glider climbs.
 const L=190,wide=w*.5*640/f+80;
 for(let i=F((X-wide)/L);i<=F((X+wide)/L);i++){
  const s=i*1217+11,d=150+rand(s)*470,x=i*L+rand(s+1)*L;if(rand(s+2)<.30||abs(x-X)>w*.5*d/f+60)continue;
  if(rand(s+3)<.72){for(let b=0;b<14;b++)put('cone',b%6,x+(b%7)*8.2+rand(s+b)*2,d+F(b/7)*13,2.5,{alpha:vis});if(rand(s+4)>.4)put('jeep',0,x+30,d+6,4.9,{alpha:vis})}
  else for(let b=0;b<4;b++)put('jeep',F(t*14+b)&3,x+t*9-F(t*9/L)*L+b*15,d+b,4.9,{alpha:vis})
 }
 // Touring jeep that keeps the glider company, wheels throwing brine.
 const c=74,q=mod(t-26,c);
 if(q<27){const x=X-52+q*4.3,d=37;put('jeep',F(t*14)&3,x,d,4.9,{alpha:vis});if(q>1)spray.push(x-2.3,d,1.2)}
}
const spray=[];
function drawSpray(c,vis){
 for(let i=0;i<spray.length;i+=3){
  const d=spray[i+1],k=f/d,x=w*.5+(spray[i]-X)*k,y=ground(d);
  for(let j=0;j<34;j++){
   const u=(t*1.9+rand(j*7))%1,r=rand(j*13+3),px=x-u*k*(2+r*4.2),py=y-sin(PI*min(1,u*1.15))*k*(.35+r*1.0);
   c.globalAlpha=vis*(1-u)*.85;c.fillStyle=lamp.night>.5?'#8fa6c8':j%3?'#ffffff':'#c8e4f0';c.fillRect(R(px),R(py),max(1,R(k*.09*(1+r))),max(1,R(k*.07)))
  }
 }
}

// ================================================================ scene
function reflections(out,W,H){
 // Flip the finished sky, clouds and distant Andes about the horizon,
 // add near objects upside down, ripple it, and keep it where brine stands.
 const c=turn.getContext('2d'),m=mirror.getContext('2d'),y0=R(mid);
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);
 // True mirror at the horizon; steeper rays leave the picture, so the image folds back seamlessly.
 const cw=out.canvas.width,scaleY=out.canvas.height/h,top=y0-2;
 for(let y=y0;y<h;y++){const v=y-y0,r=v*(1-.16*sm(0,y0*.8,v)),q=r>top?2*top-r:r;c.drawImage(out.canvas,0,max(0,(y0-q-1)*scaleY),cw,scaleY,0,y,w,1)}
 refl.getContext('2d').putImageData(reflImg,0,0);c.drawImage(refl,0,0);
 for(let i=props.length-7;i>=0;i-=7)if(props[i+4]<600){
  const s=S.get('cactus',props[i+3],max(2,114*props[i+2]*(5.6+props[i+3]*.42)/100),props[i+3]&1,sat((props[i+4]-60)/2400));
  c.save();c.translate(0,R(props[i+5]+s.ay));c.scale(1,-1);c.drawImage(s,R(props[i]-s.ax),0);c.restore()
 }
 for(const o of list)render(c,o,true);
 c.globalAlpha=1;
 m.globalCompositeOperation='copy';m.globalAlpha=1;m.drawImage(turn,0,0);m.globalCompositeOperation='source-over';
 const chop=sat(((we.wind||0)-6)/60)+(we.rain||0)*.5;
 for(let y=y0+2;y<h;y++){
  const u=(y-y0)/(h-y0),a=sin(u*41-t*2.1)+.6*sin(u*97+t*3.3),dx=R(a*(.22+1.9*chop)*(.35+u*1.7));
  if(dx)m.drawImage(turn,0,y,w,1,dx,y,w,1)
 }
 m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0);m.globalCompositeOperation='source-over';
 out.save();out.imageSmoothingEnabled=false;out.drawImage(mirror,0,0,W,H);out.restore()
}
function scene(out,W,H,alt,time,s,weather={}){
 z=alt;t=time;sky=s;we=weather;resize(W,H);
 eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;rainFill=.10+.17*(1-sm(20,140,z))+.35*(we.rain||0)-.62*sm(60,520,z)-.12*sm(2000,9000,z);
 paint(s);list=[];spray.length=0;
 const air=raster(s);pan(air);
 // Cacti stand on the islands at every altitude.
 for(let i=props.length-7;i>=0;i-=7){
  const k=props[i+2],d=props[i+4],px=114*k*(d<600?5.6+props[i+3]*.42:11)/100,x=R(props[i]);if(px<1.6||x<0||x>=w)continue;
  const y=R(props[i+1]);if(y<edge[x]-2||y>=h||!pix[y*w+x])continue;
  if(px<4){const ink=lut[2*M*16+13*16+3];for(let j=0;j<px+1;j++)if(y-j>=0)pix[(y-j)*w+x]=ink}else props[i+6]=2
 }
 g.putImageData(img,0,0);
 for(let i=props.length-7;i>=0;i-=7)if(props[i+6]===2){
  const c=S.get('cactus',props[i+3],114*props[i+2]*(props[i+4]<600?5.6+props[i+3]*.42:11)/100,props[i+3]&1,sat((props[i+4]-60)/2400));
  g.drawImage(c,R(props[i]-c.ax),R(props[i+1]-c.ay)+1)
 }
 out.save();out.imageSmoothingEnabled=false;
 // Dust-free high desert air: a thin bright rim along the horizon.
 const glow=(1-lamp.night)*(1-lamp.cover)*(1-sm(900,7200,z));
 if(glow>.01){
  const y=(mid+2*f*sqrt(eye/diam))*H/h+1,v=out.createLinearGradient(0,y*.35,0,y);
  v.addColorStop(0,'rgba(214,236,250,0)');v.addColorStop(1,lamp.dusk>.2?'rgba(255,206,170,.62)':'rgba(236,247,250,.66)');
  out.globalAlpha=glow;out.fillStyle=v;out.fillRect(0,0,W,C(y));out.globalAlpha=1
 }
 out.drawImage(buf,0,0,W,H);out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 const vis=1-sm(150,300,z);
 if(vis>0){flamingos(1-sm(60,150,z));scenes(vis);list=list.filter(o=>o.alpha>.02).sort((a,b)=>b.d-a.d)}
 if(z<8200)reflections(out,W,H);
 if(vis>0){
  const c=layer.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  for(const o of list)if(!o.front){render(c,o,false);if(!o.lift)crown(c,o)}
  drawSpray(c,vis);c.globalAlpha=1;
  // Rings where birds feed and walk.
  c.fillStyle=lamp.night>.5?'#6f86ac':'#ffffff';
  for(const o of list)if(o.name==='flamingo'&&o.d<48&&o.frame<12){
   const r=o.k*(.25+.55*((t*.8+o.d)%1));c.globalAlpha=.34*vis*(1-((t*.8+o.d)%1));c.fillRect(R(o.sx-r),R(o.sy),max(1,R(r*2)),1)
  }
  c.globalAlpha=1;out.save();out.imageSmoothingEnabled=false;out.drawImage(layer,0,0,W,H);out.restore()
 }
}

// Glider with a true mirror image; birds nearer than the wing pass in front of it.
let craft,echo;
function plane(c,x,y,time,near,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>160){Kilimanjaro.plane(c,x,y,time,near,...args);return}
 if(!craft){craft=canvas(W,H);echo=canvas(1,1)}
 if(craft.width!==W||craft.height!==H){craft.width=W;craft.height=H}
 if(echo.width!==w){echo.width=w;echo.height=h}
 const a=craft.getContext('2d');a.clearRect(0,0,W,H);Kilimanjaro.plane(a,x,y,time,near,...args);
 const depth=18+z*2.1,line_=mid+f*eye/depth,py=y*h/H,e=echo.getContext('2d'),vis=1-sm(60,160,z);
 e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='source-over';e.clearRect(0,0,w,h);e.imageSmoothingEnabled=false;
 const chop=sat(((we.wind||0)-6)/60)+(we.rain||0)*.5,top=max(0,F(py-46)),bottom=min(h,C(py+40));
 for(let v=top;v<bottom;v++){
  const row=R(2*line_-v);if(row<line_-30||row<0||row>=h)continue;
  const u=(row-mid)/(h-mid),dx=R((sin(u*41-t*2.1)+.6*sin(u*97+t*3.3))*(.3+2*chop));
  e.drawImage(craft,0,v*H/h,W,max(1,H/h),dx,row,w,1)
 }
 e.globalCompositeOperation='destination-in';e.drawImage(mask,0,0);
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.86*vis;c.drawImage(echo,0,0,W,H);c.globalAlpha=1;
 if(z<=WindWorld.surface.CURVES.wakeMaxAlt){
  const zoom=args[6]??1;c.save();c.scale(W/w,H/h);
  WindWorld.surface.waterWake(c,{x:w*x/W,surfaceY:line_,alt:z,scale:min(w*.0032,h*.0057)*zoom*.8,time:t,palette:'ice',width:w,height:h,clipTop:C(mid)+1,horizon:mid,focal:f,env:{night:lamp.night,cover:lamp.cover,dusk:lamp.dusk,wind:we.wind||0,rain:we.rain||0}});
  c.restore()
 }
 c.drawImage(craft,0,0);
 const front=list.filter(o=>o.front);
 if(front.length&&vis>0){const q=frontLayer.getContext('2d');q.clearRect(0,0,w,h);for(const o of front)render(q,o,false);q.globalAlpha=1;c.drawImage(frontLayer,0,0,W,H)}
 c.restore()
}
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing
}
function waterSurface(W,H){
 return {mid:H*midAt(z),eye:cameraEye(z),f:WindWorld.lens(W,H),X:clock*cr,speedMps:cr,dMin:5.5,dMax:90,yMin:H*midAt(z)+4,fade:1-sm(0,92,z),isWater:(x,d)=>wetAt(x,d)>.5,
  palette:{trough:'#7fa6bf',foam:'#ffffff',ring:'#d4ecf6',drop:'#e6f6fc'}}
}
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,waterSurface,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
