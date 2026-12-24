/* Windillion · American Plains, Dakota and Wyoming. Bison country under a huge sky.
   Real layout, shortened distances: tall honey-coloured grass and scattered bison in front, a gravel road,
   band after band of quiet golden swells, a cottonwood river, section-line farmland,
   pale mesas, small towns, the Black Hills, the Rockies and far beyond them the Great Lakes. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,canvas,light,abgr,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,PI}=Math;
const id='plains',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.155*close(a);
const cameraEye=a=>a+3;

// ================================================================ sprites
const S=K.atlas(),HT={};
const def=(name,spec)=>{HT[name]=spec.h;S.define(name,spec)};
// Closed smooth outline through a list of points: soft bodies, foliage, fur.
function blob(g,c,p){
 g.fillStyle=c;g.beginPath();const m=p.length;
 g.moveTo((p[m-2]+p[0])/2,(p[m-1]+p[1])/2);
 for(let i=0;i<m;i+=2){const j=(i+2)%m;g.quadraticCurveTo(p[i],p[i+1],(p[i]+p[j])/2,(p[i+1]+p[j+1])/2)}
 g.closePath();g.fill()
}
// View pitch steps. The camera looks along the horizon, so depth z of a body shows as a
// shift of z*slope upward; slope = eye height / distance. Frame + 32*step picks the view.
const SLOPES=[0,.11,.22,.33,.44];
// American bison. Units: 100 = hump height, hooves at y 0, animal faces +x.
const BI='2a1a12 322016 3e291b 4d3423 5f422c 775537 a67c4c 2c1c13 382418 462f1f 593d28 6e4d32 886240 b88d58 6b452c 7a5033 8a5c3a 9c6b44 b07d51 c49262 dbb07c 21150f cbb994 85745e';
const COAT=[['#2a1a12','#322016','#3e291b','#4d3423','#5f422c','#775537','#a67c4c'],
            ['#2c1c13','#382418','#462f1f','#593d28','#6e4d32','#886240','#b88d58'],
            ['#6b452c','#7a5033','#8a5c3a','#9c6b44','#b07d51','#c49262','#dbb07c']];
function bisonLeg(g,c,far,front,hx,hy,fx,fy,u){
 const up=far?c[1]:front?c[2]:c[3],lo=far?c[0]:c[1],kx=hx+(fx-hx)*.55+(front?3.5:-6),ky=hy+(fy-hy)*.52;
 g.lineCap='round';
 if(front){line(g,up,13,[hx,hy,kx,ky]);line(g,lo,9.5,[hx+1,hy+4,kx,ky+3])}
 else{poly(g,up,[hx-13,hy-8,hx+13,hy-2,kx+5,ky+2,kx-5,ky]);if(!far)poly(g,c[4],[hx-12,hy-8,hx+1,hy-6,kx-1,ky-2,kx-4,ky-1])}
 line(g,lo,max(6.4,u*1.5),[kx,ky,fx,fy-3]);if(!far)line(g,c[2],max(2.6,u*.8),[kx-1.6,ky,fx-1.6,fy-5]);
 poly(g,'#21150f',[fx-4,fy-5,fx+4,fy-5,fx+6,fy,fx-4.6,fy])
}
function bisonHead(g,x,y,a,c,calf,u){
 g.save();g.translate(x,y);g.rotate(a);if(calf)g.scale(.8,.8);
 if(!calf){ // far horn and the beard
  curve(g,'#85745e',4.2,[8,-19,16,-20,18,-27,14,-32]);
  blob(g,c[0],[-13,6,4,8,13,20,9,33,4,43,-2,32,-9,26,-15,16]);blob(g,c[1],[-11,6,3,9,9,20,5,32,2,38,-3,28,-9,20])
 }
 blob(g,c[0],[-19,-16,-6,-26,12,-21,21,-5,25,13,20,26,8,27,-4,16,-17,6]);
 blob(g,c[1],[-18,-16,-5,-25,11,-20,19,-5,23,12,18,23,8,23,-4,13,-16,4]);
 blob(g,c[2],[-16,-18,-3,-29,11,-23,14,-9,4,-1,-8,-2,-16,-8]);
 blob(g,c[3],[-13,-19,-2,-28,8,-23,4,-12,-8,-11]);for(let i=0;i<7;i++)line(g,c[i&1?4:1],max(1.4,u*.5),[-10+i*3,-21+abs(i-3),-11+i*3.2,-14+(i%3)*2]);
 poly(g,c[3],[11,-9,17,-4,21,10,16,14,10,4]);poly(g,c[4],[13,-7,16,-3,18.6,7,15,9]);
 oval(g,'#21150f',18,19,7,6.4);line(g,'#85745e',max(1.5,u*.5),[14.5,15.6,20.5,14.4]);
 oval(g,'#21150f',9.6,-3,max(2,u*.6),max(2,u*.6));line(g,c[5],max(1,u*.35),[7,-7,12,-6.4]);
 if(calf){oval(g,c[2],-12,-10,8,4,.5);oval(g,c[1],0,-23,3,3)}
 else{
  oval(g,c[1],-15,-6,8.5,4.2,.7);
  curve(g,'#85745e',5,[-3,-14,-12.6,-13.4,-15,-24,-9,-31]);curve(g,'#cbb994',2.4,[-6,-14.6,-13.4,-15,-15.4,-23,-9.6,-30])
 }
 g.restore()
}
function bisonBody(g,c,calf,u,seed){
 blob(g,c[1],[-68,-66,-54,-80,-30,-82,-8,-92,14,-104,34,-101,50,-84,55,-60,46,-34,26,-23,4,-30,-20,-37,-44,-39,-62,-46,-71,-56]);
 blob(g,c[3],[-67,-66,-52,-79,-30,-81,-6,-90,8,-74,2,-46,-22,-41,-46,-43,-63,-50]);
 blob(g,c[4],[-66,-67,-51,-79,-29,-81,-5,-90,-2,-74,-24,-60,-48,-55,-64,-57]);
 blob(g,c[5],[-62,-71,-49,-79.5,-28,-81,-7,-90,-10,-80,-30,-70,-50,-67]);
 blob(g,c[6],[-54,-77,-46,-80,-30,-81.4,-24,-79,-34,-76,-48,-74]);
 // woolly cape over hump and shoulder
 blob(g,c[1],[-6,-88,12,-103,32,-101,49,-85,54,-60,45,-36,27,-24,10,-30,0,-52]);
 blob(g,c[2],[-5,-88,12,-102.6,30,-100,43,-84,44,-60,34,-42,18,-36,4,-46,-4,-66]);
 blob(g,c[3],[-6,-88,11,-102.8,28,-100,36,-84,30,-62,14,-48,0,-54,-5,-72]);
 blob(g,c[4],[-5,-89,10,-102.6,25,-100.6,28,-86,18,-72,4,-66,-4,-78]);
 blob(g,c[5],[-3,-91,10,-102.4,21,-101.2,19,-91,8,-82,-2,-82]);blob(g,c[6],[2,-95,10,-102,17,-101.2,12,-95,5,-91]);
 for(let i=0;i<34;i++){ // curls and hanging locks
  const x=-5+rand(seed+i*3)*50,y=-96+rand(seed+i*3+1)*64+abs(x-18)*.35,q=(x+5)/50*.9+(y+96)/70;
  line(g,q<.42?c[i&1?5:4]:q<.8?c[i&1?4:3]:q<1.15?c[i&1?3:2]:q<1.45?c[3]:c[0],max(1.5,u*.55),[x,y,x-1.5-rand(seed+i)*2,y+5+rand(seed+i*5)*4])
 }
 line(g,c[6],max(2,u*.85),[-62,-72,-54,-78,-42,-81.4,-28,-82.4,-14,-88,-4,-95,8,-102.4,20,-102.4,30,-100]);
 for(let i=0;i<30;i++){const x=-58+rand(seed+i*13+1)*54,y=-72+rand(seed+i*13+2)*26,q=(x+58)/90-(y+72)/40;line(g,q>.15?c[5]:q>-.1?c[4]:c[2],max(1.5,u*.5),[x,y,x-3.5,y+4])}blob(g,c[2],[-58,-50,-40,-47,-18,-43,0,-40,2,-33,-20,-39,-44,-41,-60,-47]);
 for(let i=0;i<9;i++){const x=6+i*5;poly(g,i&1?c[1]:c[2],[x-4,-33+abs(i-4)*1.2,x+4,-34+abs(i-4)*1.2,x-.5,-21+abs(i-4)*2.2])}
 for(let i=0;i<10;i++){const x=-60+rand(seed+i*11)*50;line(g,i&1?c[3]:c[5],max(1.2,u*.45),[x,-76+rand(seed+i*7)*24,x-4,-73+rand(seed+i*7)*24])}
}
function bisonTail(g,c,up,s){
 if(up){curve(g,c[1],3.6,[-67,-70,-76,-78,-80,-90,-86,-94+s]);oval(g,c[0],-88,-94+s,5,3.2,.4)}
 else{curve(g,c[1],3.6,[-68,-68,-76,-62,-73+s,-50,-74+s,-42]);oval(g,c[0],-74+s,-37,3.2,6)}
}
// The broad back: slices from the far flank to the near one, lit along the spine.
function bisonBack(g,c,s,hx,hy,ha){
 if(!s)return;
 const flank=[2,3,4,5,5,4],cape=[1,2,3,4,3,3];
 for(let i=6;i>=1;i--){
  const z=i*7.4,k=i===6?.88:i===5?.95:1;g.save();g.translate(0,-z*s-(1-k)*40);g.scale(1,k);
  if(i===6)blob(g,c[0],[-70,-66,-54,-82,-30,-84,-8,-94,14,-106,36,-103,52,-84,55,-60,30,-40,-44,-44,-72,-56]);
  blob(g,c[flank[6-i]],[-67,-66,-53,-80,-30,-82,-8,-92,14,-104,34,-101,50,-84,52,-60,30,-40,-44,-44,-68,-56]);
  blob(g,c[cape[6-i]],[-5,-90,12,-103.4,32,-101,49,-85,53,-60,40,-44,8,-46,-4,-66]);
  if(i<5){g.translate(hx,hy);g.rotate(ha);blob(g,c[i===4?0:i===3?1:2],[-18,-16,-5,-27,12,-22,20,-5,22,12,0,12,-16,4])}
  g.restore()
 }
}
function bison(g,F_,u,kind){
 const sl=SLOPES[F_>>5],f=F_&31;
 // 0-7 walk · 8-11 graze · 12 alert · 13-14 resting · 15-18 dust bath
 const c=COAT[kind],calf=kind===2,seed=kind*97+5;
 if(calf){g.scale(.62,.62)}
 if(f>=15){
  const q=f-15,s=sin(q/4*PI*2);g.save();g.translate(4,-40);g.rotate(PI+.26*s-.05);g.scale(-1,1);g.translate(0,58);
  for(const [x,y,p] of [[-50,-44,0],[-40,-42,2],[22,-36,1],[34,-38,3]]){const w=sin(q*PI/2+p)*9;line(g,p&1?c[1]:c[2],10,[x,y,x+4+w*.5,y+18]);line(g,c[1],6.6,[x+4+w*.5,y+18,x+w+9,y+33]);oval(g,c[0],x+w+9,y+35,4,3.6)}
  bisonBody(g,c,calf,u,seed);bisonHead(g,64,-50,.1+.2*s,c,calf,u);g.restore();return
 }
 if(f===13||f===14){
  g.save();g.translate(0,29);bisonTail(g,c,false,2);bisonBack(g,c,sl,66,-60,0);bisonBody(g,c,calf,u,seed);bisonHead(g,66,f===13?-62:-59,f===13?-.05:.12,c,calf,u);g.restore();
  line(g,c[1],9,[18,-6,44,-4]);line(g,c[0],8,[42,-4,52,-3]);line(g,c[2],9,[-46,-7,-22,-4]);line(g,c[0],7,[-24,-4,-12,-3]);return
 }
 const walk=f<8,ph=f/8*PI*2,s=walk?13:0,at=(hx,p)=>[hx+s*cos(ph+p),-(walk?max(0,sin(ph+p))*9:0)];
 const [a,b,d,e]=[at(-40,2.4),at(33,.9),at(-50,-.75),at(24,-2.25)];
 g.save();g.translate(0,-30*sl);bisonLeg(g,c,true,false,-42,-46,a[0],a[1],u);bisonLeg(g,c,true,true,32,-36,b[0],b[1],u);g.restore();
 bisonBack(g,c,sl,...(f>=8&&f<12?[64,-27,.5]:f===12?[63,-78,-.34]:[67,-54,.06]));
 bisonTail(g,c,false,walk?sin(ph)*3:[4,0,-4,0][f&3]);
 bisonBody(g,c,calf,u,seed);
 bisonLeg(g,c,false,false,-52,-46,d[0],d[1],u);bisonLeg(g,c,false,true,22,-36,e[0],e[1],u);
 poly(g,c[1],[10,-40,36,-40,31,-18,26,-24,21,-15,16,-23]);
 if(f>=8&&f<12){const q=[0,1.5,0,-1.5][f-8];blob(g,c[1],[30,-88,52,-70,66,-44,60,-22,40,-26]);blob(g,c[2],[30,-86,48,-70,56,-48,44,-40]);bisonHead(g,64+q,-27,.5,c,calf,u)}
 else if(f===12){blob(g,c[1],[26,-98,52,-94,62,-70,44,-46]);bisonHead(g,63,-78,-.34,c,calf,u)}
 else bisonHead(g,67,-54+(walk?sin(ph*2)*1.5:0),.06,c,calf,u)
}
def('bison',{w:200,h:146,ox:92,oy:141,pal:BI,solid:.36,draw(g,f,u){bison(g,f,u,0)}});
def('bisonb',{w:200,h:146,ox:92,oy:141,pal:BI,solid:.36,draw(g,f,u){bison(g,f,u,1)}});
def('calf',{w:124,h:91,ox:57,oy:87,pal:BI,solid:.36,draw(g,f,u){bison(g,f,u,2)}});
// Stampede: a rocking gallop, tail up, head driving forward.
function bisonRun(g,F_,u,kind){
 const s=SLOPES[F_>>5],f=F_&31,c=COAT[kind],calf=kind===2,ph=f/8*PI*2,rock=sin(ph)*.075,lift=max(0,cos(ph))*7;if(calf)g.scale(.62,.62);
 const hind=p=>[-44+30*cos(ph+p),-max(0,sin(ph+p))*17],fore=p=>[34+31*cos(ph+p),-max(0,sin(ph+p))*21];
 const q=[hind(2.5),fore(.35),hind(2.0),fore(-.25)];
 g.save();g.translate(0,-lift);
 g.save();g.translate(0,-30*s);bisonLeg(g,c,true,false,-40,-46,q[0][0],min(0,q[0][1]+lift),u);bisonLeg(g,c,true,true,33,-38,q[1][0],min(0,q[1][1]+lift),u);g.restore();
 g.save();g.translate(-5,-50);g.rotate(rock);g.translate(5,50);bisonTail(g,c,true,sin(ph)*3);bisonBack(g,c,s,70,-58,0);bisonBody(g,c,calf,u,kind*97+5);
 blob(g,c[1],[28,-96,54,-86,66,-66,48,-40]);bisonHead(g,71,-57-sin(ph+.6)*4,-.02+sin(ph)*.09,c,calf,u);g.restore();
 bisonLeg(g,c,false,false,-50,-46,q[2][0],min(0,q[2][1]+lift),u);bisonLeg(g,c,false,true,23,-38,q[3][0],min(0,q[3][1]+lift),u);
 poly(g,c[1],[11,-40,36,-40,30,-22,25,-28,19,-20]);g.restore()
}
def('run',{w:204,h:152,ox:98,oy:142,pal:BI,solid:.36,draw(g,f,u){bisonRun(g,f,u,0)}});
def('runb',{w:204,h:152,ox:98,oy:142,pal:BI,solid:.36,draw(g,f,u){bisonRun(g,f,u,1)}});
def('runc',{w:128,h:95,ox:61,oy:89,pal:BI,solid:.36,draw(g,f,u){bisonRun(g,f,u,2)}});

// Pronghorn, 100 = shoulder height. 0-7 sprint, 8 alert, 9-10 grazing.
def('prong',{w:190,h:176,ox:88,oy:170,pal:'1d1310 463020 6b4a2e 8f6740 ae8453 c9a26c e0c494 eee0c2 c8b594 a08c70',solid:.34,draw(g,F_,u){
 const sl=SLOPES[F_>>5],f=F_&31,run=f<8,ph=f/8*PI*2,w=max(5,u*1.25),leg=(far,front,hx,fx,fy)=>{
  const kx=hx+(fx-hx)*.5+(front?5:-9),ky=-46+(fy+4)*.45;
  if(!front)poly(g,far?'#6b4a2e':'#8f6740',[hx-13,-74,hx+13,-70,kx+4,ky,kx-4,ky]);else line(g,far?'#6b4a2e':'#8f6740',10,[hx,-68,kx,ky]);
  line(g,far?'#6b4a2e':'#ae8453',w,[kx,ky,fx,fy-3]);if(!far)line(g,'#e0c494',max(1.8,u*.6),[kx+1,ky,fx+1,fy-6]);line(g,'#1d1310',w,[fx,fy-2.4,fx+3,fy-1.4])};
 const q=run?[[-38+46*cos(ph+2.3),-max(0,sin(ph+2.3))*26],[30+48*cos(ph+.3),-max(0,sin(ph+.3))*30],[-44+46*cos(ph+1.8),-max(0,sin(ph+1.8))*26],[24+48*cos(ph-.3),-max(0,sin(ph-.3))*30]]:[[-34,0],[32,0],[-44,0],[22,0]];
 const y0=run?-max(0,cos(ph))*9:0;g.save();g.translate(0,y0);const y=v=>min(0,v-y0);
 leg(true,false,-36,q[0][0],y(q[0][1]));leg(true,true,30,q[1][0],y(q[1][1]));
 g.save();g.translate(0,-80);if(run)g.rotate(sin(ph)*.06);g.translate(0,80);
 for(let i=sl?5:0;i>0;i--){g.save();g.translate(0,-i*6.4*sl);blob(g,i>4?'#6b4a2e':i>3?'#8f6740':'#ae8453',[-54,-84,-40,-100,-10,-100,22,-104,40,-90,40,-70,20,-60,-14,-62,-42,-66,-56,-70]);g.restore()}
 blob(g,'#6b4a2e',[-54,-84,-40,-100,-10,-100,22,-104,40,-90,40,-70,20,-56,-14,-58,-42,-62,-56,-70]);
 blob(g,'#ae8453',[-52,-85,-39,-99,-10,-99,22,-103,38,-90,34,-76,8,-70,-30,-72,-50,-74]);
 blob(g,'#c9a26c',[-44,-92,-36,-98.6,-10,-98.6,20,-102.4,26,-96,4,-90,-30,-88]);
 blob(g,'#eee0c2',[-34,-70,-6,-72,20,-72,34,-70,20,-56,-14,-57,-36,-62]);blob(g,'#c8b594',[-24,-62,18,-62,14,-56,-16,-57]);
 blob(g,'#eee0c2',[-58,-82,-46,-94,-40,-84,-44,-68,-55,-68]);
 if(f>=9){
  const s=f===9?0:3;poly(g,'#8f6740',[20,-98,40,-90,62+s,-34,50+s,-26]);poly(g,'#ae8453',[22,-100,38,-92,60+s,-36,54+s,-32]);line(g,'#eee0c2',max(4,u),[34,-70,47,-68]);
  g.save();g.translate(60+s,-22);g.rotate(1.15)
 }else{
  const hx=run?62:48,hy=run?-122:-131;poly(g,'#8f6740',[14,-98,40,-74,hx+6,hy+8,hx-10,hy-4]);poly(g,'#ae8453',[14,-100,28,-88,hx-2,hy+4,hx-10,hy-4]);
  poly(g,'#eee0c2',[36,-90,42,-80,hx+2,hy+20,hx-6,hy+26]);line(g,'#6b4a2e',max(3,u*.8),[30,-98,46,-100]);
  g.save();g.translate(hx+2,hy-2);g.rotate(run?.12:.02);g.scale(1.12,1.12)
 }
 oval(g,'#ae8453',0,-2,11,9);poly(g,'#ae8453',[4,-10,26,0,27,7,4,8]);poly(g,'#eee0c2',[-2,2,12,1,24,6,14,9,-2,8]);poly(g,'#1d1310',[13,-6,27,0,28,6,22,3]);oval(g,'#1d1310',-3,6,4,4);
 oval(g,'#1d1310',6,-4,max(2,u*.6),max(2,u*.6));poly(g,'#8f6740',[-8,-8,-18,-18,-15,-6]);
 curve(g,'#1d1310',max(4.4,u*1.1),[-1,-10,-3,-22,-4,-30,-10,-36]);line(g,'#1d1310',max(3,u*.8),[-2,-24,7,-29]);curve(g,'#463020',max(1.6,u*.5),[-2,-11,-4,-22,-5,-28,-9,-34]);
 g.restore();g.restore();
 leg(false,false,-44,q[2][0],y(q[2][1]));leg(false,true,22,q[3][0],y(q[3][1]));g.restore()
}});
// Prairie dog on its mound. 0 lookout · 1 calling · 2 peeking · 3 burrow only · 4 nibbling
def('pdog',{w:130,h:134,ox:62,oy:124,pal:'3a2415 6d4726 98683a c08f57 dfb67c f3dcae 2a1712 8a5a34 b88450 d7a870',draw(g,f,u){
 blob(g,'#6d4726',[-60,2,-44,-14,-20,-25,14,-26,40,-13,60,2,0,8]);blob(g,'#8a5a34',[-58,1,-43,-14,-19,-24.6,12,-25,26,-14,30,0,0,4]);blob(g,'#b88450',[-52,-2,-40,-14,-18,-24,2,-24,-6,-14,-24,-6]);blob(g,'#d7a870',[-40,-12,-20,-23.6,-6,-23.6,-18,-17]);
 for(let i=0;i<14;i++)oval(g,i&1?'#6d4726':'#d7a870',-46+rand(i*7+f*0+3)*90,-2-rand(i*5)*14,3,1.7);
 oval(g,'#2a1712',4,-22.5,15,4.6);
 if(f===3)return;
 if(f===4){blob(g,'#98683a',[-40,-24,-26,-48,4,-52,26,-44,32,-26,0,-20]);blob(g,'#c08f57',[-36,-28,-24,-47,2,-51,16,-42,2,-32]);blob(g,'#dfb67c',[-26,-40,-14,-48.6,2,-50,-4,-42]);oval(g,'#98683a',28,-46,14,11);oval(g,'#c08f57',26,-49,11,7);oval(g,'#2a1712',33,-49,max(2,u*.6),max(2,u*.6));oval(g,'#2a1712',41,-44,2.4,2);line(g,'#3a2415',5,[-38,-30,-56,-28]);return}
 g.save();if(f===2){g.beginPath();g.rect(-40,-140,90,117);g.clip();g.translate(0,46)}
 blob(g,'#6d4726',[-14,-22,-19,-46,-11,-78,6,-84,20,-70,24,-44,18,-22]);blob(g,'#98683a',[-13,-23,-17,-46,-10,-76,4,-82,13,-68,15,-42,10,-22]);blob(g,'#dfb67c',[2,-26,2,-52,8,-70,17,-66,21,-44,16,-24]);blob(g,'#c08f57',[-13,-30,-16,-48,-9,-74,0,-78,-2,-60,-6,-36]);
 oval(g,'#6d4726',-6,-22,11,5);oval(g,'#98683a',14,-22,10,4.6);
 const up=f===1?-.55:0;line(g,'#98683a',5.6,f===1?[12,-66,24,-78]:[12,-62,21,-54]);line(g,'#6d4726',4,f===1?[4,-66,20,-84]:[14,-54,22,-51]);
 g.save();g.translate(5,-88);g.rotate(up);blob(g,'#6d4726',[-14,-2,-8,-15,8,-16,22,-6,24,3,12,10,-6,10]);blob(g,'#c08f57',[-12,-3,-7,-14,7,-15,19,-6,14,0,-4,4]);blob(g,'#dfb67c',[-7,-10,0,-14,8,-13,4,-8]);blob(g,'#f3dcae',[8,2,22,0,20,6,8,8]);oval(g,'#2a1712',10,-5,max(2.4,u*.6),max(2.4,u*.6));oval(g,'#2a1712',23,-1,2.6,2.2);oval(g,'#6d4726',-8,-9,3.6,4);g.restore();
 g.restore();if(f===2){blob(g,'#8a5a34',[-22,-14,-16,-23,-8,-21,14,-20,24,-23,28,-14]);oval(g,'#b88450',-10,-19,9,2.4)}
}});
// Coyote. 0-7 trot, 8 sitting howl.
def('coyote',{w:178,h:142,ox:84,oy:134,pal:'2a1d16 5a4230 836246 a88660 cdae82 ead6ae fbf0d8 b5713c 3a2a22',draw(g,f,u){
 const w=max(5.4,u*1.2);
 if(f===8){
  poly(g,'#836246',[-34,0,-36,-34,-8,-74,14,-84,22,-60,14,-26,14,0]);blob(g,'#a88660',[-32,-4,-32,-34,-8,-70,8,-78,8,-50,-2,-22,-8,-2]);blob(g,'#ead6ae',[10,-74,20,-66,18,-36,10,-26,8,-50]);line(g,'#cdae82',w,[14,-40,16,-2]);line(g,'#836246',w,[8,-40,9,-2]);
  blob(g,'#5a4230',[-30,-8,-52,-8,-70,-2,-52,4,-28,2]);oval(g,'#2a1d16',-66,-1,7,3.4);g.save();g.translate(14,-88);g.rotate(-1.05);oval(g,'#a88660',0,0,13,11);poly(g,'#cdae82',[4,-8,34,-3,35,1,6,3]);poly(g,'#ead6ae',[4,3,28,6,26,9,4,9]);oval(g,'#2a1d16',35,-1,3,2.6);oval(g,'#2a1d16',9,-3,2,2);poly(g,'#b5713c',[-6,-8,-20,-15,-10,0]);g.restore();return
 }
 const ph=f/8*PI*2,leg=(far,hx,p)=>{const fx=hx+20*cos(ph+p),fy=-max(0,sin(ph+p))*12,kx=(hx+fx)/2+(hx>0?3:-7);line(g,far?'#5a4230':'#a88660',w*1.5,[hx,-62,kx,-34]);line(g,far?'#5a4230':'#cdae82',w,[kx,-34,fx,fy-3,fx+6,fy-2])};
 leg(true,-34,PI);leg(true,32,0);curve(g,'#5a4230',13,[-46,-76,-66,-72,-74,-52,-82,-40]);curve(g,'#a88660',6,[-46,-78,-64,-74,-72,-56,-79,-46]);oval(g,'#2a1d16',-82,-38,6,5);
 blob(g,'#5a4230',[-50,-78,-30,-94,8,-94,36,-98,46,-82,34,-60,4,-58,-30,-60,-48,-66]);blob(g,'#a88660',[-48,-76,-30,-92,8,-92,34,-96,40,-82,16,-74,-24,-70]);blob(g,'#836246',[-40,-86,-28,-93,8,-93,32,-96,20,-90,-20,-86]);blob(g,'#ead6ae',[-22,-66,8,-68,34,-74,32,-62,4,-58,-24,-60]);
 poly(g,'#a88660',[24,-94,42,-72,62,-88,52,-106]);poly(g,'#ead6ae',[40,-76,58,-86,58,-92,44,-86]);oval(g,'#a88660',58,-101,14,11);poly(g,'#cdae82',[62,-109,88,-97,88,-92,60,-92]);poly(g,'#fbf0d8',[60,-94,86,-93,78,-88,60,-88]);oval(g,'#2a1d16',88,-96,3.4,3);oval(g,'#2a1d16',66,-103,max(2,u*.6),max(2,u*.6));poly(g,'#b5713c',[48,-108,46,-126,58,-111]);poly(g,'#836246',[56,-110,58,-127,65,-110]);
 leg(false,-38,0);leg(false,28,PI)
}});
// Bald eagle: long soaring glides with a few deep beats. Origin on the body.
def('eagle',{w:212,h:150,ox:106,oy:84,pal:'150f0e 2c1f1a 4a3428 6b4d38 8f6c4e fffdf2 d9d8d2 f2b632 b77a1c',solid:.34,draw(g,f,u){
 const a=f/8*PI*2,l0=.30+.70*sin(a),l=abs(l0)<.34?(l0<0?-.34:.34):l0,wing=far=>{
  const o=far?12:0,q=far?.86:1,ex=-16+o,ey=-22*l-4,tx=-34+o,ty=-76*l*q-6;
  const p=[16+o,-5,ex+20,ey-6,tx+16,ty,tx+6,ty-5];for(let i=0;i<5;i++)p.push(tx-6-i*7,ty+(l>0?1:-1)*(3+i*7),tx-1-i*6,ty+(l>0?1:-1)*(9+i*7));p.push(ex-26,ey+9,-18+o,3);
  poly(g,far?'#2c1f1a':'#4a3428',p);if(!far){poly(g,'#6b4d38',[14,-6,ex+18,ey-5,tx+14,ty+3,ex-4,ey+2,-6,-1]);poly(g,'#8f6c4e',[12,-7,ex+17,ey-5.4,tx+13,ty+2,ex+8,ey-1])}
  for(let i=0;i<4;i++)line(g,'#150f0e',max(1.3,u*.45),[ex-4-i*6,ey+5+i,tx-2-i*7,ty+(l>0?8:-8)+i*(l>0?6:-6)])
 };
 wing(true);poly(g,'#d9d8d2',[-22,-3,-54,-9,-58,1,-52,8,-22,5]);poly(g,'#fffdf2',[-22,-3,-53,-8,-56,-1,-22,2]);
 blob(g,'#2c1f1a',[-30,0,-12,-9,14,-9,30,-4,28,6,6,11,-16,8]);blob(g,'#4a3428',[-26,-1,-10,-8,14,-8,24,-4,4,2]);
 oval(g,'#d9d8d2',32,-3,12,7.6);oval(g,'#fffdf2',32,-5,11,5.6);poly(g,'#f2b632',[41,-8,52,-4,53,3,49,1,42,1]);oval(g,'#150f0e',37,-5,2.2,2);oval(g,'#f2b632',-4,11,6,2.4);wing(false)
}});
// Abandoned homestead of silver-grey boards. 100 = 7.4 m.
for(const lit of [0,1])def(lit?'houselit':'house',{w:178,h:122,ox:86,oy:116,pal:'1a1614 38302c 564b44 776a5f 9a8c7d b9ac9a d6cbb5 6a4632 8e5f41 b27f55 2b3238 4d5a60 ffcf78 a08a5c',glow:[12],draw(g,f,u){
 const w=max(1.3,u*.5);
 poly(g,'#1a1614',[-62,2,82,2,84,-3,-64,-3]);
 // two-storey block, lean-to behind, sagging porch in front
 poly(g,'#564b44',[24,0,24,-42,74,-38,74,0]);for(let y=-4;y>-38;y-=5)line(g,'#38302c',w,[25,y,74,y]);poly(g,'#6a4632',[20,-41,28,-60,72,-50,80,-36]);for(let i=0;i<6;i++)line(g,i&1?'#8e5f41':'#38302c',w*1.3,[30+i*8,-58+i*1.8,28+i*9,-41+i*.6]);
 poly(g,'#776a5f',[-54,0,-54,-74,26,-74,26,0]);poly(g,'#9a8c7d',[-54,0,-54,-74,-4,-74,-12,0]);poly(g,'#b9ac9a',[-54,-4,-54,-74,-36,-74,-44,-4]);
 for(let y=-4;y>-74;y-=4.6)line(g,rand(F(-y))>.3?'#776a5f':'#564b44',w,[-54,y,-6+rand(F(y*3)&255)*22,y]);for(let y=-6;y>-74;y-=4.6)line(g,'#564b44',w,[2,y,26,y]);
 poly(g,'#9a8c7d',[-54,-74,-15,-105,26,-74]);poly(g,'#b9ac9a',[-52,-74.6,-17,-102,-16,-76]);for(let i=0;i<5;i++)line(g,'#776a5f',w,[-46+i*8,-78-i*5.4,14-i*7,-78-i*5.4]);
 poly(g,'#38302c',[-62,-70,-15,-111,34,-70,26,-70,-15,-102,-54,-70]);poly(g,'#8e5f41',[-62,-71,-15,-111,-15,-106,-56,-70.6]);line(g,'#b27f55',w,[-60,-72,-17,-109]);
 box(g,'#6a4632',3,-116,10,23);box(g,'#b27f55',3,-116,4,20);box(g,'#38302c',1,-118,14,4);
 const win=(x,y,a,b,m)=>{box(g,'#d6cbb5',x-2,y-2,a+4,b+4);m=m&&lit;box(g,m?'#ffcf78':'#2b3238',x,y,a,b);if(!m){poly(g,'#4d5a60',[x,y,x+a*.6,y,x,y+b*.7])}line(g,'#9a8c7d',w,[x+a/2,y,x+a/2,y+b]);line(g,'#9a8c7d',w,[x,y+b/2,x+a,y+b/2])};
 win(-44,-65,13,17,0);win(2,-65,13,17,1);win(-20,-93,10,12,0);win(46,-28,13,13,0);line(g,'#776a5f',4,[1,-60,16,-52]);
 // porch
 poly(g,'#38302c',[-66,-34,-58,-48,30,-45,36,-30]);poly(g,'#6a4632',[-65,-35,-57,-47,28,-44,30,-34]);for(let i=0;i<8;i++)line(g,i%3?'#8e5f41':'#b27f55',w*1.2,[-54+i*10,-46+i*.4,-60+i*11,-36+i*.5]);
 poly(g,'#1a1614',[-54,-34,26,-31,26,-4,-54,-4]);box(g,'#564b44',-24,-28,14,25);box(g,'#38302c',-22,-26,10,22);win(-46,-26,12,13,1);win(4,-25,12,13,0);
 for(const [x,l] of [[-61,0],[-31,1],[1,0],[30,3]]){line(g,'#d6cbb5',3.4,[x,-34+l*.6,x+l,-3]);line(g,'#776a5f',1.6,[x+1.4,-34,x+1.4+l,-3])}
 box(g,'#776a5f',-64,-5,98,4);box(g,'#b9ac9a',-64,-5,60,1.8);for(let i=0;i<12;i++)line(g,i&1?'#a08a5c':'#b27f55',w*1.5,[-68+i*13,2,-66+i*13+rand(i)*4,-6-rand(i*3)*8])
}});
// Gable end of an old gambrel barn, paint long gone. Roof, side and silo are real volumes. 100 = 11.5 m.
for(const lit of [0,1])def(lit?'barnlit':'barn',{w:96,h:114,ox:48,oy:110,pal:'17110d 2e211a 4a352a 66493a 80604c 9b7b62 b59a7e cbb899 3a3a3a ffd07a',glow:[9],draw(g,f,u){
 const w=max(1.4,u*.55);
 poly(g,'#66493a',[-43,0,-43,-50,-27,-84,0,-105,27,-84,43,-50,43,0]);poly(g,'#80604c',[-43,0,-43,-50,-27,-84,0,-105,0,-60,-10,0]);poly(g,'#9b7b62',[-43,-4,-43,-50,-27,-84,-19,-90,-29,-50,-33,-4]);
 for(let x=-40;x<42;x+=4.4){const h=50+max(0,34-abs(x))*1.45;line(g,rand(x+99)>.6?'#4a352a':x<0?'#66493a':'#4a352a',w,[x,-1,x,-h]);if(rand(x+7)>.72)line(g,'#b59a7e',w,[x+1.6,-6-rand(x)*30,x+1.6,-20-rand(x)*34])}
 line(g,'#cbb899',max(2.4,u*.8),[-44,-48,-27,-85,0,-106,27,-85]);line(g,'#9b7b62',max(1.8,u*.6),[27,-85,44,-48]);
 box(g,'#b59a7e',-21,-42,42,42);box(g,'#4a352a',-18,-39,17,39);box(g,'#2e211a',2,-39,16,39);line(g,'#b59a7e',2.4,[-18,-38,-2,-1]);line(g,'#b59a7e',2.4,[-2,-38,-18,-1]);line(g,'#9b7b62',2.2,[2,-38,18,-1]);
 box(g,'#b59a7e',-9,-78,18,18);box(g,lit?'#ffd07a':'#17110d',-7,-76,14,14);line(g,'#9b7b62',2,[0,-76,0,-62]);box(g,'#17110d',-43,-1.6,86,3)
}});
// Steel wind pump with stock tank. 100 = 9.5 m, eight wheel phases.
def('mill',{w:112,h:142,ox:44,oy:134,pal:'2a2824 55524a 7a766c 908f89 aeaca2 c9c4b4 5e4030 86604a 2f5a72 6fa3b4 b8dbe0 7a5636',draw(g,f,u){
 const w=max(2,u*.62);
 for(const [a,b,c] of [[-13,-2.4,'#55524a'],[19,4,'#55524a'],[-19,-4,'#908f89'],[13,2.4,'#7a766c']])line(g,c,w*1.25,[a,0,b,-100]);
 for(let i=0;i<6;i++){const y=-6-i*16,a=19-i*2.6,b=16.4-i*2.6;line(g,'#7a766c',w*.8,[-a,y,a,y]);line(g,i&1?'#908f89':'#55524a',w*.62,[-a,y,b,y-16]);line(g,i&1?'#55524a':'#7a766c',w*.62,[a,y,-b,y-16])}
 line(g,'#2a2824',w*.7,[0,-100,0,-4]);box(g,'#7a5636',-9,-86,18,3);
 // tail vane
 line(g,'#55524a',w,[0,-104,34,-106]);poly(g,'#5e4030',[28,-117,52,-122,52,-92,28,-99]);poly(g,'#86604a',[28,-117,52,-122,52,-110,28,-109]);
 // slightly turned wheel
 g.save();g.translate(-3,-104);g.scale(.80,1);oval(g,'#55524a',0,0,5,5);
 for(let i=0;i<14;i++){const a=(i+f/8)*PI*2/14,c=cos(a),s=sin(a),e=.13,q=[c*9,s*9,cos(a-e)*28,sin(a-e)*28,cos(a+e)*28,sin(a+e)*28];poly(g,c*-.7-s*.7>.35?'#c9c4b4':c*-.7-s*.7>-.35?'#aeaca2':'#7a766c',q)}
 g.strokeStyle='#55524a';g.lineWidth=w*.8;g.beginPath();g.arc(0,0,19,0,PI*2);g.stroke();oval(g,'#2a2824',0,0,3.4,3.4);g.restore();
 line(g,'#2a2824',w,[2,-20,26,-20,26,-15])
}});
// Old farm pickup, 100 = length. Four wheel phases.
def('truck',{w:116,h:58,ox:56,oy:54,pal:'14171c 2b3138 4a525c 7c868e 3b4542 55615b 75807a a3aa9c eaf3e4 7a4a30 a87a4c 8a6238 b98a4e e2bd6c fff0b0 8a4436 d6ecf2 7fa6b8',glow:[14],draw(g,f,u){
 const wheel=x=>{oval(g,'#14171c',x,-9,10,10);oval(g,'#4a525c',x,-9,5.6,5.6);oval(g,'#eaf3e4',x,-9,2.8,2.8);const a=f/4*PI/2;for(let i=0;i<4;i++)line(g,'#14171c',max(1.3,u*.45),[x,-9,x+cos(a+i*PI/2)*5,-9+sin(a+i*PI/2)*5])};
 // hay, stake sides, bed
 poly(g,'#b98a4e',[-46,-28,-46,-43,-10,-44,-9,-28]);poly(g,'#e2bd6c',[-46,-36,-46,-43,-10,-44,-10,-40,-28,-38]);line(g,'#8a6238',max(1.3,u*.5),[-34,-43,-34,-28]);line(g,'#8a6238',max(1.3,u*.5),[-22,-43,-22,-28]);
 for(let i=0;i<3;i++)line(g,'#8a6238',max(2,u*.7),[-49,-30-i*4.4,-8,-30-i*4.4]);
 box(g,'#14171c',-46,-13,90,6);poly(g,'#3b4542',[-51,-11,-51,-28,-7,-28,-7,-11]);poly(g,'#55615b',[-51,-18,-51,-28,-7,-28,-7,-20]);line(g,'#a3aa9c',max(1.4,u*.5),[-51,-27.4,-8,-27.4]);
 // cab and rounded bonnet
 blob(g,'#3b4542',[-8,-10,-8,-46,4,-52,20,-50,27,-34,46,-32,53,-24,53,-10]);blob(g,'#55615b',[-7,-20,-7,-45,4,-51,19,-49,26,-34,45,-31,51,-24,46,-20]);blob(g,'#75807a',[-6,-40,-5,-46,4,-51,17,-49.4,20,-44,2,-44]);poly(g,'#75807a',[24,-33,44,-31,50,-26,28,-28]);line(g,'#a3aa9c',max(1.3,u*.5),[27,-32.6,43,-30.4]);
 poly(g,'#2b3138',[-3,-32,-3,-44,8,-45,8,-32]);poly(g,'#2b3138',[10.5,-32,10.5,-45,16,-44.4,21.6,-32]);poly(g,'#7fa6b8',[-2,-36,-2,-43,5,-44,0,-34]);poly(g,'#d6ecf2',[11.6,-38,11.6,-44,15,-43.6,17,-39]);
 poly(g,'#7a4a30',[-51,-12,-40,-12,-44,-17,-51,-18]);oval(g,'#7a4a30',18,-14,5,2.4);oval(g,'#a87a4c',34,-29,4,1.4);
 oval(g,'#3b4542',-30,-13,13,9);oval(g,'#3b4542',34,-13,13,9);box(g,'#7c868e',49,-13,6,4);box(g,'#7c868e',-54,-13,5,4);oval(g,'#fff0b0',51,-22,2.8,3.4);box(g,'#8a4436',-52.6,-22,2.6,5);
 wheel(-30);wheel(34)
}});
// Plains cottonwood, 100 = 15 m. 0-1 dull green, 2 turning amber; + 8*pitch step.
def('cotton',{w:120,h:128,ox:60,oy:124,pal:'1c1812 3e3226 5e4e3c 7d6c54 23241a 383a24 50502e 6c683a 8d8148 a89a5c 33291a 50401f 71592a 927438 b39250 c9ab68',solid:.42,draw(g,f,u){
 const v=f&7,s=SLOPES[f>>3],r=i=>rand(v*151+i*17+9),c=v>1?['#33291a','#50401f','#71592a','#927438','#b39250','#c9ab68']:['#23241a','#383a24','#50502e','#6c683a','#8d8148','#a89a5c'],lean=(r(1)-.5)*8;
 line(g,'#1c1812',9,[1,1,1+lean*.5,-30]);line(g,'#3e3226',7,[0,1,lean*.5,-30]);line(g,'#7d6c54',2.4,[-2,0,lean*.5-2,-28]);line(g,'#3e3226',4.6,[lean*.5,-26,-18,-54]);line(g,'#1c1812',4.4,[lean*.5,-28,20,-56]);line(g,'#3e3226',4,[lean*.5,-30,2,-70]);
 const bough=[[-22,-56,4,18,14],[18,-58,-4,20,15],[-5,-80,2,22,15],[14,-82,14,14,11],[-30,-72,16,13,10],[29,-72,18,14,11],[0,-62,-16,20,14],[2,-66,24,22,14]],leaf=[];
 bough.forEach((q,b)=>{const x0=q[0]+lean+(r(b+40)-.5)*9,y0=q[1]+(r(b+50)-.5)*8,k=.88+r(b+60)*.26;oval(g,c[0],x0+1,y0-q[2]*s+2,q[3]*k*.9,(q[4]+q[3]*s*.6)*k*.9);
  for(let i=0;i<72;i++){const a=r(b*97+i+90)*PI*2,ny=r(b*89+i+900)*2-1,m=sqrt(1-ny*ny),nx=cos(a)*m,nz=sin(a)*m;leaf.push([x0+nx*q[3]*k,y0+ny*q[4]*k-(q[2]+nz*q[3]*k)*s,q[2]+nz*q[3]*k,-nx*.45-ny*.95+(r(b*83+i+1700)-.5)*.7,r(b*71+i+2500)])}});
 leaf.sort((a,b)=>b[2]-a[2]);for(const [x,y,z,l,q] of leaf)oval(g,c[l>1.05?5:l>.62?4:l>.12?3:l>-.38?2:l>-.8?1:0],x,y,1.9+q*1.5,1.3+q*.8,-.5)
}});
// Broad, low tussock of old grass, drooping to all sides.
def('sage',{w:124,h:50,ox:62,oy:47,pal:'4a4426 635a30 80713a 9c8846 b89f54 d2b868 e6d08a',solid:.30,draw(g,f,u){
 const r=i=>rand(f*77+i*13+3),c=['#4a4426','#635a30','#80713a','#9c8846','#b89f54','#d2b868','#e6d08a'];
 for(let i=0;i<120;i++){const o=i%2?1:-1,q=r(i)*o,x=q*30+(r(i+200)-.5)*8,l=16+r(i+400)*26*(1-abs(q)*.35),b=q*22+(r(i+600)-.5)*12+6,k=max(0,min(5,F(i/26+r(i+800)*1.8+(q<0?.5:-.2))));
  curve(g,c[k],max(1.9,u*.7),[x,2,x+b*.1,-l*.5,x+b*.5,-l*.95,x+b,-l*.80]);if(r(i+900)>.72)oval(g,c[k+1],x+b*.9,-l*.84,2.4,1.5)}
}});
// Round hay bale.
def('bale',{w:112,h:104,ox:56,oy:98,pal:'4a3316 7a5823 a97f34 cfa64c d0b070 e2cc98',draw(g,f,u){
 oval(g,'#4a3316',4,-1,50,5);oval(g,'#7a5823',8,-46,46,46);oval(g,'#a97f34',-2,-47,46,46);oval(g,'#cfa64c',-5,-49,40,41);oval(g,'#d0b070',-14,-58,24,23);
 for(let i=5;i>0;i--){g.strokeStyle=i&1?'#a97f34':'#7a5823';g.lineWidth=max(2.2,u*.6);g.beginPath();g.ellipse(-3,-47,i*7.4,i*7.4,0,.3*i,PI*1.6+.3*i);g.stroke()}
 for(let i=0;i<16;i++){const a=rand(i+f*9)*PI*2;line(g,i&1?'#e2cc98':'#4a3316',max(1.5,u*.5),[-2+cos(a)*42,-47+sin(a)*42,-2+cos(a)*49,-47+sin(a)*48])}
}});
// Telegraph pole with two arms, 100 = 8 m.
def('pole',{w:52,h:106,ox:26,oy:103,pal:'241a15 4a382c 755b46 a08468 8a9a90 c8cfc0',draw(g,f,u){
 const a=(rand(f*7+3)-.5)*5,w=max(3.4,u*1.15);line(g,'#241a15',w,[1,1,a+1,-99]);line(g,'#755b46',w*.62,[-.6,1,a-.6,-99]);line(g,'#a08468',max(1,u*.4),[-1.6,0,a-1.6,-96]);
 for(const [y,l] of [[-92,20],[-79,16]]){line(g,'#241a15',w*.9,[a-l,y+1,a+l,y+1.6]);line(g,'#755b46',w*.6,[a-l,y,a+l,y+.6]);for(const q of [-1,-.55,.55,1]){oval(g,'#8a9a90',a+l*q*.93,y-4,2,3);oval(g,'#c8cfc0',a+l*q*.93-.6,y-5,1,1.3)}}
 line(g,'#4a382c',max(1.4,u*.5),[a-10,-91,a,-83]);line(g,'#4a382c',max(1.4,u*.5),[a+10,-91,a,-83])
}});
// Country elevator (0) and town water tower (1), 100 = 44 m.
def('works',{w:128,h:108,ox:64,oy:104,pal:'3a4048 6c757d 9fa8ac cfd5d3 f4f2e8 6a4a3c 8a6650 59666a 8a9696 ffd890 ff6040',glow:[9,10],draw(g,f,u){
 const w=max(1.4,u*.5);
 if(f===1){for(const x of [-16,-6,6,16])line(g,x<0?'#9fa8ac':'#6c757d',max(2.4,u*.8),[x*1.2,0,x*.8,-60]);line(g,'#6c757d',w,[-18,-20,17,-40]);line(g,'#6c757d',w,[18,-20,-17,-40]);line(g,'#6c757d',max(3,u),[0,0,0,-58]);
  blob(g,'#59666a',[-24,-60,-25,-82,-12,-92,12,-92,25,-82,24,-60,0,-54]);blob(g,'#8a9696',[-23,-62,-24,-82,-12,-91,4,-91,4,-60]);blob(g,'#cfd5d3',[-22,-72,-21,-82,-12,-90,-6,-88,-12,-74]);poly(g,'#6c757d',[-14,-90,0,-102,14,-90]);box(g,'#ff6040',-1.6,-105,3.2,4);return}
 for(let i=0;i<5;i++){const x=-54+i*17;box(g,'#6c757d',x,-66,17,66);box(g,'#cfd5d3',x+1,-66,10,66);box(g,'#f4f2e8',x+2,-66,4.6,66)}
 box(g,'#9fa8ac',-56,-74,88,9);box(g,'#f4f2e8',-56,-74,88,3.4);box(g,'#6c757d',8,-98,22,30);box(g,'#cfd5d3',8,-98,13,30);box(g,'#8a6650',6,-101,26,4);box(g,'#ffd890',12,-90,4,4);
 poly(g,'#6a4a3c',[32,0,32,-34,46,-44,60,-34,60,0]);poly(g,'#8a6650',[32,0,32,-34,46,-44,46,0]);box(g,'#3a4048',42,-14,9,14);line(g,'#3a4048',w,[30,-86,52,-42]);box(g,'#ff6040',17,-106,3.4,4)
}});

// ================================================================ world layout
// The land itself: broad swells one behind the other, each a little higher than the last,
// so that from the grass one sees band after band up to the hazy skyline.
const SWELL=[[185,34,4.8,300],[335,58,11,620],[620,105,24,980],[1130,185,58,1500],[2120,330,124,2700],[4400,700,275,5000],[8200,1250,440,9500]];
let rise=0;
function swells(x,d){
 let e=0;rise=0;
 for(let i=0;i<7;i++){
  const q=SWELL[i],D=q[0]*(1+.17*n(x+i*911,i*97,q[3])+.085*n(x,i*31,q[3]*.30)),v=(d-D)/q[1]*(d<D?.72:.95);if(v<-1.6||v>1.6)continue;
  const b=1-sm(0,1.6,abs(v)),a=q[2]*max(.12,1+.98*n(x+i*300,i*57,q[3]*.62)+.34*n(x,i*83,q[3]*.24)+.10*n(x,d,q[3]*.13));e+=a*b;if(b>rise)rise=b
 }
 return e
}
// Every river is a level line of a warped field, so it meanders, splits and rejoins.
const RIV=[[3350,55,1250,520,1900,240,640],[38000,430,13500,6500,21000,2700,7000],[70000,620,17000,9000,33000,3800,11000]];
let riverHit=9,sideHit=99;
function river(x,d){
 // Distance to the nearest channel in half-widths, 9 = far away.
 let best=9;
 for(let i=0;i<3;i++){
  const q=RIV[i];if(abs(d-q[0])>q[2])continue;
  const v=(a,b)=>b-q[0]+q[3]*n(a+i*771,b,q[4])+q[5]*n(a-i*331,b,q[6])+q[1]*.5*n(a,b,q[6]*.23),g=v(x,d);
  if(abs(g)>q[1]*26)continue;
  const st=q[1]*.5,gx=(v(x+st,d)-g)/st,gd=(v(x,d+st)-g)/st;best=min(best,abs(g)/(q[1]*max(.55,sqrt(gx*gx+gd*gd))))
 }
 const main=best;best=99;
 // Side streams gather in the hills and run down to the main river.
 if(d>3300&&d<16500){const s=5200,i=R(x/s);for(let k=i-1;k<=i+1;k++){const g=x-k*s-(rand(k*17+5)-.5)*2600-900*n(k*999,d,2600)-260*n(k*777,d,620),hw=10+max(0,15000-d)*.0014;if(rand(k*7+1)<.75)best=min(best,abs(g)/hw)}}
 else if(d>38000&&d<180000){const s=31000,i=R(x/s);for(let k=i-1;k<=i+1;k++){const g=x-k*s-(rand(k*19+7)-.5)*15000-15000*n(k*999,d,34000)-4200*n(k*777,d,8600);best=min(best,abs(g)/(130+d*.0017))}}
 sideHit=best;return main
}
// Flat-topped mesas with a cliff above a gullied talus apron.
const mesaAt=i=>({x:i*9800+rand(i*31+4)*4300,d:10800+rand(i*17+9)*4200,a:700+rand(i*23+5)*900,b:480+rand(i*29+3)*480,h:170+rand(i*13+7)*150,s:i*517+11});
function mesa(q,x,d){
 const u=(x-q.x)/q.a,v=(d-q.d)/q.b,e=u*u+v*v;if(e>4.4)return 0;
 const size=q.a*.5,r=sqrt(e)*(1+.22*n(x+q.s,d,size)+.13*n(x-q.s,d,size*.31)),rib=abs(n(x+q.s,d,size*.42))*.30+abs(n(x,d+q.s,size*.17))*.16;
 return q.h*(.40*sm(1.75,.90,r+rib)+.60*sm(.94,.80,r+rib*.35))*(1+.05*n(x,d,size))
}
function mesas(x,d){
 let e=0;if(d<9500||d>16500)return 0;
 const i=F(x/9800);for(let k=i-1;k<=i+1;k++)if(rand(k*59+2)>.45)e=max(e,mesa(mesaAt(k),x,d));return e
}
const regionBad=(x,d)=>d<30000||d>95000?-1:n(x+3100,d*.8,15500)+.34*n(x,d,4700)+.13*n(x,d,1300)-.44;
// Black Hills: a forested dome cut by canyons, granite needles in the core.
const hillsAt=i=>[i*47000+8500+(rand(i*13+3)-.5)*9000,23600+rand(i*17+5)*2600,15500+rand(i*19+7)*5200,6100+rand(i*23+9)*1300];
function blackHills(x,d){
 if(d<13500||d>35000)return 0;
 const c=R((x-8500)/47000);let e=0;
 for(let i=c-1;i<=c+1;i++){
  const q=hillsAt(i),u=(x-q[0])/q[2],v=(d-q[1])/q[3],r=sqrt(u*u+v*v)*(1+.24*n(x,d,6200)+.12*n(x+9,d,1900));if(r>=1)continue;
  const w=x+700*n(x,d,3100),y=d+700*n(x+5000,d,3100),ridge=1-abs(n(w,y,3400))*1.9,fine=1-abs(n(w,y,1250))*1.9,tiny=1-abs(n(x,d,430))*1.9,s=sm(1,.25,r);
  e=max(e,s*(170+430*ridge*ridge*sign(ridge)+190*fine*s+70*tiny+240*s))
 }
 return e
}
const sign=v=>v<0?-.25:1;
// The Rockies: long linked crests that branch into spurs, valleys cut to the plains.
function rockies(x,d){
 if(d<82000||d>172000)return 0;
 const front=100000+9500*n(x,3,52000)+3600*n(x,9,15000),back=157000+9000*n(x,5,60000),env=sm(front-9000,front+17000,d)*sm(back+9000,back-22000,d);if(env<=0)return 0;
 const wx=x+5200*n(x,d,21000)+.35*d,wd=d+5200*n(x+9000,d,21000);
 const a=1-abs(n(wx*.62,wd,19000))*1.75,b=1-abs(n(wx,wd,8200))*1.8,c=1-abs(n(wx,wd,3300))*1.8,e=1-abs(n(x,d,1300))*1.8;
 const pass=.74+.40*n(x,7,38000);
 return max(0,env*pass*(520+2050*max(0,a)**1.4+1120*b*max(.2,a)+470*c*(.3+max(0,a))+190*e+90*n(x,d,560)))
}
function height(x,d){
 if(d<=110)return 0;
 let e=sm(110,150,d)*swells(x,d);const lift=rise;
 if(d>1500){
  if(d>5200)e+=sm(5200,15000,d)*(46+50*n(x,d,6100)+17*n(x,d,1900));
  const m=mesas(x,d);if(m>0)e=max(e,e*.6+m);
  const r=river(x,d);riverHit=min(r,sideHit);if(sideHit<46)e*=.45+.55*sm(1,46,sideHit);if(r<16)e*=.12+.88*sm(1.1,d<20000?13:7,r);if(r<1)e=0;
  const g=regionBad(x,d);if(g>0&&d<62000){const q=1-abs(n(x,d,1500))*1.8;e+=sm(0,.24,g)*(70*sm(.1,.7,q)+30*(1-abs(n(x,d,520))*1.8)+16*n(x,d,240))}
  if(d>13500){
   e+=blackHills(x,d);
   if(d>60000){e+=sm(60000,96000,d)*(190+130*n(x,d,15000))*sm(420000,200000,d);const k=rockies(x,d);if(k){e+=k}}
   if(d>172000)e+=60*max(0,n(x,d,42000)+.3)
  }
 }
 rise=lift;return max(0,e)
}

// Materials ------------------------------------------------------------
const PAL=K.hex(
 // 0-6 prairie (drawn from the ramps below) · 7 bare earth · 8-17 pale sediment
 'c0933f 9c8244 cfab60 8a7a42 b38a42 746a3c a58a48 b08e5a '+
 'd9c092 cba77a b99066 ac8160 cfae7c b0987e c8a062 c2ae8c b39c80 9a785a '+
 // 18-21 water, shallows, sandbar, wet meadow · 22-24 cottonwoods
 '3f6a78 5f8790 cdb488 86803f 8a7538 5d5c34 45472c '+
 // 25-34 crops, only gently apart
 'cfa552 c39d58 957a46 8a8246 7d7a42 cba144 a98548 a28f50 846c42 d2b778 '+
 // 35 gravel, 36 asphalt, 37 spare
 'c8ab78 85807a 8d7d6e '+
 // 38-43 Black Hills
 '3a4434 485138 5d6040 8d8248 978d82 6d6a6c '+
 // 44-50 Rockies: foothill, forest, rock, light rock, cold snow, snow, scree
 '98855a 4c5a52 656a7e 9296a4 bccbdc eef3f6 7c7a86 '+
 // 51-53 lakes, 54-56 far north
 '2c5f80 467f9a bfb58c 6b7450 59664c 98915f '+
 // 57-62 town
 '93695a 8f9092 d3c8b2 958b7c 8d8650 646638'
);
// Prairie ramps, dark hollow to sunlit crest, in hard steps.
const LAND=['4a3f22 5f4f28 776230 8f7437 a8873e bd9846 cda853 dbb866 e8ca80','3d3b22 4f4b29 645d30 7a7038 908242 a4924c b6a259 c7b269 d6c380','584a2a 6f5c33 88703d a28749 b99b56 ccae66 dabe78 e6cd8d f0dca4',
 '34351f 434327 55532d 696436 7e7540 92864a a49757 b5a767 c6b87c','443820 59482500 6f5a2c 876d35 9e803f b2914a c3a158 d2b16a dfc280','2d3020 3a3c26 4a4a2c 5c5935 6f693f 82794a 948a58 a69b69 b8ad7e','4a4024 5d502b 736234 8a763e a18a49 b49b56 c5ac66 d4bd7a e1cd92'].map(s=>K.hex(s.replace('59482500','594825')));
const M=PAL.length,lut=new Uint32Array(32*M*16);
const STRATA=[8,8,12,9,9,10,15,8,9,11,11,10,12,8,13,13,9,10,14,8,8,16,9,11,17,10,12,15,8,9,10,14];
let AMBER=[1,1,1],paintKey=-1,lamp=light({}),airNow=[190,210,226];
const inks=new Map();
function paint(s){
 lamp=light(s);S.begin(lamp);const up=R(sm(5000,24000,z)*8)/8,key=lamp.key+up/16;
 if(key===paintKey)return;paintKey=key;inks.clear();
 const {dusk,cover}=lamp;airNow=[216+(16-60*up)*dusk-44*cover-20*up,206-(28+44*up)*dusk-22*cover+6*up,180-(66-16*up)*dusk+24*cover+42*up];AMBER=[1-.17*dusk,1-.24*dusk,1-.36*dusk*(1-up*.6)].map((v,i)=>v*(1+cover*[-.13,-.07,.05][i]+lamp.night*[-.06,-.02,.24][i]));
 for(let f=0;f<32;f++)for(let m=0;m<M;m++)for(let k=0;k<16;k++){
  const land=m<7,v=land?LAND[m][min(8,F(k*.6))]:PAL[m],a=f/31,l=land?0:k-7,wet=(m===18||m===19||m===51||m===52)?dusk*.42:0,glare=[255,158,96];
  const ch=(b,i)=>lamp.channel((mix(b,glare[i],wet)*(1+l*.045)+l*[2.4,2,1.2][i])*AMBER[i]*(1-a)+airNow[i]*a,i);
  lut[f*M*16+m*16+k]=abgr(ch(v>>16,0),ch(v>>8&255,1),ch(v&255,2))
 }
}
// Lit colour for hand-set pixels; haze 0..1 in eighths.
function ink(v,haze=0,glow=false){
 const q=R(haze*8),key=v*16+q+(glow?8e9:0);let c=inks.get(key);if(c!==undefined)return c;
 const a=q/8,ch=(b,i)=>glow&&lamp.night>.35?b:lamp.channel(b*AMBER[i]*(1-a)+airNow[i]*a,i);
 c=abgr(ch(v>>16,0),ch(v>>8&255,1),ch(v&255,2));inks.set(key,c);return c
}

// ---------------------------------------------------------------- farms and towns
const CROPS=[25,25,26,26,27,28,28,29,30,31,32,32,33,34,25,26];
let lampSpot=0;
// Section-line farmland. The survey grid is real, creeks and hills bend and interrupt it.
function farm(x,d,px,pd){
 const wx=62*n(x,d,2300),wd=62*n(x+4000,d,2300),u=x*.982+d*.19+wx,v=d*.982-x*.19+wd,T=d<34000?820:1640,i=F(u/T),j=F(v/T),fu=u-i*T,fv=v-j*T,s=i*7411+j*3137+(T>1000?99:0),r=rand(s);
 if(d<15000){
  const a=max(9,px*.7),b=max(9,pd*.62);if((i&1)===0&&fu<a||(j&1)===0&&fv<b)return 35;
  if(r>.45&&fu>40&&fu<150&&fv>40&&fv<135){ // farmyard with a shelter belt
   const q=rand(F(fu/17)*31+F(fv/17)*7+s);if(q>.86)lampSpot=1;return fu<60||fv>118?24:q<.16?57:q<.28?58:q<.38?59:61}
 }
 if(r<.30&&T<1000){
  const a=fu-410,b=fv-410,e=sqrt(a*a+b*b);
  if(e<372){const t=Math.atan2(b,a)+rand(s+5)*7,w=rand(s+9)*2.6;return mod(t,PI*2)<w?CROPS[F(rand(s+3)*16)]:rand(s+7)<.55?28:rand(s+7)<.8?29:25}
  return e<392?26:rand(s+11)<.5?2:32
 }
 if(r>.84)return -1;
 // Halves and quarters, some in contour strips.
 const half=rand(s+13)<.5,p=half?fu:fv,w=half?fv:fu,k=rand(s+17)<.30&&d<26000?F((p+46*n(x,d,700))/68):F(p/T*(1+F(rand(s+19)*3))),l=rand(s+23)<.4?F(w/T*2):0;
 return rand(s+17)<.30&&d<26000?(k&1?26+F(rand(s)*2):25+F(rand(s+1)*4)):CROPS[F(rand(s+k*29+l*61)*16)]
}
const townAt=i=>[i*8200+3300+(rand(i*11+3)-.5)*2600,5150+rand(i*13+5)*900,640+rand(i*17+9)*300,330+rand(i*19+1)*130];
const roadAt=x=>4720+230*n(x,5,3600)+60*n(x,8,900);
function town(x,d){
 if(d<4300||d>6700)return 0;
 const i=R((x-3300)/8200),q=townAt(i),u=(x-q[0])/q[2],v=(d-q[1])/q[3],e=u*u+v*v+.45*n(x,d,300)+.2*n(x,d,90);if(e>1)return 0;
 const a=x*.995+d*.1,b=d*.995-x*.1,p=F(a/104),k=F(b/104),fu=a-p*104,fv=b-k*104;
 if(fu<13||fv<15)return 60;
 const lot=F((fu-13)/30.4)+F((fv-15)/44.5)*3,s=p*91+k*577+lot*13,r=rand(s);if(rand(s+3)>.62&&rand(F(x/9)+F(d/14)*71)>.5)lampSpot=1;
 if(e<.16)return r<.3?59:r<.6?58:r<.8?57:60;
 const lu=(fu-13)%30.4,lv=(fv-15)%44.5;return lu>7&&lu<24&&lv>9&&lv<30?(r<.34?57:r<.62?58:r<.8?59:27):r>.55&&lv>30?62:61
}

// ================================================================ terrain strips
const rows=[];
for(let d=110;d<720000;d+=d<700?1.1+(d-110)*.0052:d<16000?d*.0066:d<36000?d*.0072:d<82000?d*.0085:d<195000?d*.0074:d*.0105)rows.push({d,dx:max(.32,d/446),lo:1,hi:0,peak:0});
rows.forEach((r,i)=>{r.gap=(rows[i+1]?.d||r.d*1.01)-r.d});
function sample(row,i){
 const {d,dx,gap}=row,x=i*dx,p=i&1023,r=rand(i*7+R(d*31));
 const e=height(x,d),hit=d>1500?riverHit:9,lift=rise,st=d<9000?max(dx,d*.02):max(dx,d*.0021),hx=height(x+st,d),hd=height(x,d+st*1.35),gx=(hx-e)/st,gd=(hd-e)/(st*1.35);
 let m=0,pr=0,ht=e;
 const a=K.lod(x*.42,d,.034,20),b=K.lod(x*.5+77,d,.0105,3),c=n(x*.55,d,d<3000?520:d<30000?3900:26000),lit=gx*1.6+gd*.35;
 // Short horizontal strokes: neighbouring samples share one hashed dash.
 const dash=rand(F((x+rand(R(d*17))*40)/(dx*(4+F(rand(R(d*13))*9))))*29+R(d*19));
 let l=6.8+4.2*lit/(.30+abs(lit))+1.4*a+.9*b+(dash-.5)*2.6+(d<9000?mix(-3.2,2.3,sm(.10,.85,lift)):0),wild=true;
 const g=c*.9+.42*a+(d<9000?mix(-.42,.16,sm(.05,.6,lift)):0)+.18*(dash-.5);
 // Honey-coloured grass on the crests, olive-brown shade in the hollows.
 m=g>.44?2:g>.06?0:g>-.14?4:g>-.40?1:g>-.66?3:5;
 if(d<1500){
  // Tufts stand up from every strip.
  if(dash>.72){ht+=(.16+.30*r)*(1-sm(420,900,d));l+=r<.5?1.6:-.8}
  if(d>150&&F(x/6)!==F((x-dx)/6)&&F(d/9)!==F((d-gap)/9)&&rand(F(x/6)*13+F(d/9)*917)>.9988)pr=1+F(r*2)
 }else if(d<90000){
  const ms=d>9000&&d<17000?mesas(x,d):0,far=regionBad(x,d),steep=abs(gx)+abs(gd);
  if(hit<14&&d<82000){
      if(hit<1){m=hit>.80&&b>-.2?20:hit>.5?19:18;l=7.4+1.3*b;ht=e;wild=false}
   else if(hit<1.22&&a>-.1){m=20;l=9+b;wild=false}
   else if(hit<4.4+2.6*a){m=b+r*.6>.72?22:b>-.05?23:24;l=6.5+3*(r-.4)+b*2;if(d<9000&&r<.14)pr=1+F(rand(i*3+R(d))*3);wild=false}
   else if(hit<7+3*a)m=b>.1?21:3
  }
  if(wild&&ms>14){m=100;wild=false;l=6.6+3.6*lit/(.7+abs(lit))+.5*b;if(steep<.35&&ms>70&&a+b*.6>-.25)m=a>.05?101:102}
  else if(wild&&ms>5)m=b>.1?6:12;
  else if(wild&&far>0){
   const q=(e*.095+1.4*n(x,d,1500)+.7*b+300);if(far>.07&&b+a>-.1){m=STRATA[F(q*2.1)&31];wild=false}
  }
  const bh=d>13500&&d<35000?blackHills(x,d):0;
  if(bh>26+30*a){
   const w=(bh-90)/210+a*.9+.5*b;
   m=bh>820+150*a&&steep>.12?(lit>0?42:43):w<-.42?m:w<-.12?(b>0?41:40):b+.7*a>.62?41:lit>.10?39:38;l=7+4.6*lit/(.30+abs(lit))+2.4*(r-.5)+b;wild=w<-.42
  }
  if(wild&&d>4100){
   const rd=abs(d-roadAt(x)),tw=town(x,d);
   if(tw){m=tw;l=7.5+(r-.5)*3;wild=false;if(tw>=57&&tw<=59)ht+=6}
   else if(d<6500&&rd<max(9,gap*.55)){m=36;l=9;wild=false;if(lamp&&r>.9)pr=0}
   else{
    const fieldy=n(x+800,d,9200)+.46*n(x,d,2700)+.20*n(x,d,760)+.10*b+.30-steep*.9;
    if(fieldy>0&&d<62000+16000*a){const q=farm(x,d,dx,gap);if(q>=0&&(fieldy>.05||r>.4)){m=q;l=7.4+1.1*b+(r-.5)*1.3+4*lit/(.3+abs(lit))}}
   }
  }
  if(e>0&&d<4200&&wild&&r>.9997)pr=1+F(rand(i)*2)
 }
 if(d>=60000){
  const k=rockies(x,d),mask=sm(60000,86000,d);
  if(k>40){
   const alt=e+230*a+170*b,steep=lit;
   m=alt>2330-330*sm(0,.12,gd)+260*sm(0,.2,-lit)?(steep>-.03?49:48):alt>1700?(steep>.02?47:46):alt>1250?(b>.1?50:46):alt>620+260*c?(a>.45?46:45):n(x,d,8200)>.1?44:n(x,d,8200)>-.35?41:45;
   l=7.4+6.4*lit/(.24+abs(lit))+.2*b
  }else if(d>165000){
   // Beyond the mountains: lake country, broad rivers, forest and farmland in soft drifts.
   const v=lake(x,d);
   if(v>0){m=v>.10?51:52;l=7+.8*a;ht=0}
   else{
    const q=n(x,d,88000)+.5*n(x,d,27000)+.3*a+.12*b+(d-300000)/330000,w=abs(n(x+5000*a,d,52000)+.30*n(x,d,15000));
    m=v>-.05?53:w<.016+.010*a?52:q>.52?55:q>.18?54:q>-.08?56:q>-.38?1:q>-.6?0:4;l=7+1.2*a+.7*b
   }
  }else if(mask>rand(R(b*99)+i)*.9&&hit>2&&d>70000){m=g>.4?44:g>.05?0:g>-.2?4:g>-.5?1:3}
  if(hit<1.05&&d<180000&&k<900){m=18;l=8;ht=min(ht,e)}else if(hit<2.4&&k<500){m=a>0?23:22}
 }
 // Glowing windows: farms, streets and scattered far towns.
 if(lampSpot){pr=20;lampSpot=0}
 else if(d>7000&&d<330000){const q=d<60000?9000:34000,ti=F(x/q),tj=F(d/q),s=ti*771+tj*2903,cx=(ti+.2+.6*rand(s))*q,cd=(tj+.2+.6*rand(s+1))*q,w=q*(.03+.10*rand(s+2)**3),v=((x-cx)**2+(d-cd)**2)/(w*w);if(v<4&&r<.62*Math.exp(-v)&&hit>1&&m!==51)pr=20}
 row.height[p]=ht;row.mat[p]=m;row.tone[p]=max(0,min(15,R(l)));row.prop[p]=pr;if(ht>row.peak)row.peak=ht
}
// Great Lakes: wide connected basins with bays, capes and islands. >0 is water.
function lake(x,d){
 if(d<172000||d>470000)return -1;
 const s=235000,c=F(x/s);let e=-1;
 for(let k=c-1;k<=c+1;k++)for(let j=0;j<3;j++){
  const q=k*37+j*101,cx=(k+.15+j*.30+rand(q)*.18)*s,cd=205000+rand(q+1)*118000,a=36000+rand(q+2)*44000,b=15000+rand(q+3)*15000,t=(rand(q+4)-.5)*1.5,dx=x-cx,dd=d-cd,u=(dx*cos(t)+dd*sin(t))/a,v=(dd*cos(t)-dx*sin(t)+.25*a*sin(u*2.2+q))/b;
  e=max(e,1-sqrt(u*u+v*v))
 }
 return e<-.6?-1:e+.42*n(x,d,31000)+.20*n(x,d,11000)+.10*n(x,d,4200)-.06
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024);r.prop=new Uint8Array(1024)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1;r.peak=0}
 for(let i=lo;i<r.lo;i++)sample(r,i);
 for(let i=r.hi+1;i<=hi;i++)sample(r,i);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
}

// ================================================================ frame
let w=0,h=0,buf,g,img,pix,zb,edge,fore,foreCtx,foreImg,np,own,front,frontImg,fp,layer,silhouettes=[];
let z=0,t=0,X=0,sky={},we={},eye=2,mid=0,f=1,clock=0,live=false,wasPlaying=false,wind=10,wet=0;
let airF=()=>0;
const cuts=[260,470,860,1600,3050,5700,9500,16500,34000,60000,96000,180000,300000];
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
 const make=()=>{const c=canvas(w,h);c.getContext('2d').imageSmoothingEnabled=false;return c};
 buf=make();g=buf.getContext('2d');img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);zb=new Float32Array(w*h);
 fore=make();foreCtx=fore.getContext('2d');foreImg=foreCtx.createImageData(w,h);np=new Uint32Array(foreImg.data.buffer);own=new Uint8Array(w*h);
 front=make();frontImg=front.getContext('2d').createImageData(w,h);fp=new Uint32Array(frontImg.data.buffer);
 layer=make();edge=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
}
// Every swell stands in its own even step of haze.
const BAND=[0,.05,.12,.20,.29,.38,.46,.50,.50,.46,.42,.4,.4,.4];
const props=[],gust=new Float32Array(128),curve_=new Float32Array(1024);
function raster(s){
 pix.fill(0);zb.fill(1e9);edge.fill(h);props.length=0;
 const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye)+WindWorld.horizon(3300);airF=air;
 let cut=0,low=h,skipped=0;const high=sm(7000,28000,z),near_=(1-.85*sm(90,420,z))*(1-sm(700,3500,z))*(1+.3*lamp.dusk);
 const shade=(1-lamp.cover)*(1-lamp.night)*(1-sm(6000,14000,z)),calm=1-sm(200,900,z),far=z<5200,lights=lamp.night>.35;
 // The flat foreground joins the first strip.
 const rim=min(h,max(0,R(mid+eye*f/rows[0].d+f*rows[0].d/diam)));edge.fill(rim);low=rim;
 let count=0,lastY=1e9;const bow=curve_,half=w*.5;for(let x=0;x<w;x++)bow[x]=(x-half)**2;
 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  const k=f/d,base=mid+eye*k+f*d/diam;
  const bound=d<270?10:d<480?26:d<900?62:d<1700?130:d<3300?250:d<13500?900:d<36000?1250:d<82000?330:4600;
  if(base-bound*k>low+1||base>h+90&&base-bound*k>h)continue;
  if(lastY-base<.55&&row.height&&(row.peak*k<1.2||lastY-base<.22)){skipped++;if(skipped<4)continue}
  lastY=base;skipped=0;
  const dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;
  if(!row.height||F(start)-2<row.lo||C(start+w*step)+2>row.hi)load(row,F(start)-2,C(start+w*step)+2);
  if(base-row.peak*k>low+1)continue;
  if((++count&7)===0){low=0;for(let x=0;x<w;x++)if(edge[x]>low)low=edge[x]}
  const lat=d/(diam*f),ht=row.height,mat=row.mat,ton=row.tone,prp=row.prop,fog=min(31,R(31*sat(air(d)+near_*BAND[max(0,cut)]*(1-sm(16000,60000,d))-.20*high*sm(60000,200000,d)*(1-sm(430000,640000,d)))))*M*16,texture=d<16000&&z<1700,scale=max(1.3,d*.0042);
  // Slow cloud shadows on the land, quick wind waves on the grass.
  const cells=(w>>4)+2,gusty=shade>.05&&d>150&&d<46000||d<900&&calm>0,waves=d<900&&calm>0;
  if(shade>.05&&d>150&&d<46000||waves)for(let j=0;j<cells;j++){
   const wx=X+(j*16-w*.5)/k;
   gust[j]=(d>150&&d<46000?-3.4*shade*sm(.10,.42,n(wx-t*9,d*1.3,d<9000?1500:5200))*sm(150,500,d):0)+(waves?calm*2.4*n(wx-t*(4+wind*.12),d*1.5,34):0)
  }
  let last=-1e9;
  for(let x=0;x<w;x++){
   const end=edge[x],q=start+x*step,i=F(q),e0=ht[i&1023],e=e0+(ht[(i+1)&1023]-e0)*(q-i),b=base+lat*bow[x];let top=(b-e*k+.5)|0;
   if(top>=end)continue;if(top<0)top=0;
   const ip=F(q+.5),p=ip&1023,m=mat[p],gi=x>>4,wave=gusty?gust[gi]+(gust[gi+1]-gust[gi])*(x&15)/16:0;
   let tone=ton[p]+wave;
   const pr=prp[p];if(pr&&ip!==last&&(pr<20&&far||pr===20&&lights)){last=ip;props.push(x,top,k,pr,d,fog)}
   if(m>=100||texture&&end-top>3){
    const wx=q*dx,warp=m>=100?5*n(wx,d,240)+2*n(wx,d,60):0;
    for(let y=top,o=y*w+x;y<end;y++,o+=w){zb[o]=d;
     const up=(b-y)/k;let mm=m,tt=tone;
     if(m>100&&e-up<2.4||m>100&&y===top)mm=m-99;else if(m>=100){mm=STRATA[F((up+warp)/(d<4000?3.6:11)+400)&31];tt+=2.4*n(wx,up*.5+d*.2,scale*1.5)+1.1*n(wx+up,up*2.2,scale);if(tt>11)tt=11}
     else tt+=3*n(wx+up*.7,up*1.7+d,scale)+1.3*n(wx,up*2.6+d,scale*.36);
     pix[o]=lut[fog+mm*16+max(0,min(15,R(tt)))]
    }
   }else if(m>=38&&m<=50&&end-top>2){
    // Mountain faces: the snow line, bare rock and forest follow real elevation.
    const wx=q*dx,big=d>80000,s=big?620*(1+1.8*high):75;
    for(let y=top,o=y*w+x;y<end;y++,o+=w){zb[o]=d;
     const up=(b-y)/k,v=n(wx+up*.6,up*1.5+d*.1,s)+.5*n(wx-up,up*2.4,s*.45);let mm=m;
     if(big&&m!==44){const l=up+520*v;mm=l>2350?(tone+2*v>6.4?49:48):l>1450?(tone+3*v>7?47:46):l>900?(v>.3?46:45):45}
     pix[o]=lut[fog+mm*16+max(0,min(15,R(tone+(big?2.2:3.4)*v)))]
    }
   }else{const c=lut[fog+m*16+max(0,min(15,R(tone)))];for(let y=top,o=y*w+x;y<end;y++,o+=w){pix[o]=c;zb[o]=d}}
   edge[x]=top
  }
 }
 // Close the seam between the last strip and the painted atmosphere.
 if(z>2500)for(let x=0;x<w;x++)if(edge[x]>0)pix[--edge[x]*w+x]=lut[30*M*16+9];
 while(cut<cuts.length)silhouettes[cut++].set(edge);
 return air
}
// Near ground: dry grass litter in short horizontal strokes, dusty tan where the bison trod.
function floor_(){
 const rim=min(h,max(0,R(mid+eye*f/rows[0].d)));
 for(let y=rim;y<h;y++){
  const d=f*eye/(y+.5-mid),px=d/f,road=roadZone(d),o=y*w,row=R(Math.log(d)*160),len=max(3,min(26,.5/px))*(.6+rand(row)*1.1),off=rand(row+7)*50,fog=min(31,R(31*sat(airF(d))))*M*16;
  const s0=F(X/(len*px)+off);
  for(let i=s0-C(w*.5/len)-1;;i++){
   const a=max(0,R(((i-off)*len*px-X)/px+w*.5)),b=min(w,R(((i+1-off)*len*px-X)/px+w*.5));if(a>=w)break;if(b<=a)continue;
   const wx=(i-off)*len*px,q=patch(wx,d),r=rand(i*13+row*771);
   let m=q>.34?2:q>-.05?0:q>-.30?4:q>-.55?1:3,l=6.3+q*3.6+(r-.5)*4;
   if(q>.60&&r>.45){m=7;l=6+r*3}
   if(road===2){m=35;l=6+r*3-(abs(d-65.2)<.35||abs(d-63.4)<.35?2:0)}else if(road===1){m=r>.5?7:4;l=5+r*3}
   const c=lut[fog+m*16+max(0,min(15,R(l)))];pix.fill(c,o+a,o+b)
  }
 }
}
const patch=(x,d)=>.72*n(x*.42,d,9)+.42*n(x*.5+50,d,3.2)+.30*n(x*.6,d,31);
const roadZone=d=>d>62.6&&d<66.4?2:d>61.4&&d<67.6?1:0;

// ================================================================ depth-sorted foreground
let list=[],curD=0;
const press={x:0,on:0};
const ground=(d,x)=>mid+(eye-(d>110?height(x,d):0))*f/d+f*d/diam;
const hazeAt=d=>max(sat(airF(d)),min(.62,(.04*sm(60,300,d)+BAND[cloudBand(d)+1]*(1-.85*sm(90,420,z))*sm(200,420,d)+.10*wet*sm(100,900,d))*(1+.4*lamp.dusk)));
const TILTED={bison:1,bisonb:1,calf:1,run:1,runb:1,runc:1,prong:1};
// Which of the five drawn view pitches fits this distance and altitude?
const pitchAt=(d,e=0)=>max(0,min(4,R((eye-e)/d/.11)));
// size = metres per 100 sprite units, lift in metres.
function put(name,frame,x,d,size,{flip=false,lift=0}={}){
 const k=f/d,sx=w*.5+(x-X)*k,u=size*k/100;
 if(sx<-150*u-4||sx>w+150*u+4)return;
 const e=d>110?height(x,d):0,sy=mid+(eye-e)*k+f*d/diam-lift*k;if(sy<-6||sy-HT[name]*u>h)return;
 if(TILTED[name])frame+=32*pitchAt(d,e);else if(name==='cotton')frame+=8*pitchAt(d,e);
 const haze=hazeAt(d);if(haze<.93)list.push({name,frame,x,d,sx,sy,k,u,flip,haze,lift})
}
const act=(d,fn)=>list.push({d,fn});
// Sprites as pixel arrays, toned by the haze of their band.
const pixels=new Map();let pixelKey=null;
function toned(c,haze,beast_=0){
 if(pixelKey!==paintKey||pixels.size>2400){pixels.clear();pixelKey=paintKey}
 let a=pixels.get(c);if(!a){a=[];pixels.set(c,a)}
 const q=R(haze*12)+beast_*20;let s=a[q];if(s)return s;
 s=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);
 const v=(q%20)/12,back=beast_*(.12+.30*lamp.dusk)*(1-lamp.night),glow_=1+beast_*(.12+.38*lamp.dusk+.5*lamp.night),A=airNow.map((b,i)=>lamp.channel(b,i)*v),m=AMBER.map(b=>b*(1-v)),rim=lamp.channel(112,1);
 for(let i=0;i<s.length;i++){const p=s[i];if(p){const l=(p>>8&255)>rim?glow_:1-back;s[i]=abgr(min(255,(p&255)*l*m[0]+A[0]),min(255,(p>>8&255)*l*m[1]+A[1]),min(255,(p>>16&255)*l*m[2]+A[2]))}}
 return a[q]=s
}
function blit(c,x0,y0,mark,d,haze,beast_){
 const s=toned(c,haze,beast_),cw=c.width,a=max(0,-x0),b=min(cw,w-x0),far=d>110,lim=d*.985;if(b<=a)return;
 for(let y=max(0,-y0),e=min(c.height,h-y0);y<e;y++)for(let x=a,i=y*cw+a,o=(y0+y)*w+x0+a;x<b;x++,i++,o++){const v=s[i];if(v&&!(far&&zb[o]<lim)){np[o]=v;own[o]=mark}}
}
const open=o=>curD<=110||zb[o]>=curD*.985;
function dot(x,y,c,mark=0){if(x>=0&&x<w&&y>=0&&y<h){const o=y*w+x;if(open(o)){np[o]=c;own[o]=mark}}}
function wash(o,c,a){
 if(!open(o))return;
 const q=np[o];if(!q){np[o]=(c&0xffffff|R(a*255)<<24)>>>0;return}
 const A=q>>>24,na=min(255,A+R((255-A)*a)),e=32*a|0;
 np[o]=((((q&0xff00ff)*(32-e)+(c&0xff00ff)*e)>>>5&0xff00ff)|(((q&0xff00)*(32-e)+(c&0xff00)*e)>>>5&0xff00)|na<<24)>>>0
}
// Dust and breath: loose clusters of short pixel strokes, thinning to the rim.
function puff(x,y,r,a,c,hi,seed){
 x=R(x);y=R(y);const q=max(1,r),ri=C(q);if(x+ri<0||x-ri>=w)return;
 for(let v=-ri;v<=ri;v++){
  const yy=y+v;if(yy<0||yy>=h)continue;
  for(let u=-ri;u<=ri;u++){
   const xx=x+u;if(xx<0||xx>=w)continue;
   const e=(u*u+v*v*1.6)/(q*q);if(e+rand(((xx+seed)>>2)*7+yy*131+seed*17)*.95>1.12)continue;
   wash(yy*w+xx,u+v*1.4<-q*.35?hi:c,a)
  }
 }
}
function strand(x0,y0,x1,y1,sag,c){
 const m=max(1,abs(R(x1-x0)));if(m>3000)return;
 for(let i=max(0,-R(x0));i<=m;i++){const q=i/m,x=R(x0)+i;if(x>=w)break;dot(x,R(y0+(y1-y0)*q+sag*4*q*(1-q)),c)}
}

// ---------------------------------------------------------------- real volumes
// The worldkit solids paint through this small stand-in context, straight into the sorted picture.
const V=K.solids(),css=new Map();
const VG={fillStyle:'',haze:0,fillRect(x,y,ww){
 const key=this.fillStyle+this.haze;let c=css.get(key);
 if(c===undefined){const q=parseInt(this.fillStyle.slice(1),16),v=this.haze,ch=(b,i)=>min(255,b*AMBER[i]*(1-v)+lamp.channel(airNow[i],i)*v);c=abgr(ch(q>>16,0),ch(q>>8&255,1),ch(q&255,2));css.set(key,c)}
 for(let i=max(0,x),e=min(w,x+ww),o=y*w+i;i<e;i++,o++)if(open(o)){np[o]=c;own[o]=0}
}};
let cssKey=null;
// Weathered sheeting: every roof plane is laid in rows along its depth.
function sheet(x0,e0,x1,e1,d,l,cols,k){
 const rows_=max(2,min(9,R(l*f/d/4)));
 for(let i=rows_-1;i>=0;i--){const a=d+l*i/rows_,b=d+l*(i+1)/rows_;V.face(cols[F(rand(i*7+R(x0*3))*cols.length)],[x0,a,e0,x0,b,e0,x1,b,e1,x1,a,e1],k*(i&1?.95:1.02))}
}
// Extrude a gable outline into the distance: profile=[x,e,…] from the left eave to the right.
function extrude(x,d,l,e,prof,cols,wall,wx){
 const parts=[];for(let i=0;i+3<prof.length;i+=2)parts.push([prof[i],prof[i+1],prof[i+2],prof[i+3]]);
 const side=(q,k)=>V.face(wall,[x+q,d,e,x+q,d+l,e,x+q,d+l,e+prof[q<0?1:prof.length-1],x+q,d,e+prof[q<0?1:prof.length-1]],k);
 V.face(wall,[x+prof[0],d+l,e,x+prof[prof.length-2],d+l,e,x+prof[prof.length-2],d+l,e+prof[prof.length-1],x+prof[0],d+l,e+prof[1]],.6);
 if(X<x-wx)side(-wx,.92);if(X>x+wx)side(wx,.66);
 parts.sort((a,b)=>(X<x?1:-1)*((b[0]+b[2])-(a[0]+a[2])));
 for(const [a,b,c,g_] of parts)sheet(x+a,e+b,x+c,e+g_,d,l,cols,g_>=b?1.04:.72)
}
const homely=()=>lamp.night>.3||lamp.dusk>.75;
const solid=(d,fn)=>hazeAt(d)<.93&&act(d+.02,()=>{VG.haze=R(hazeAt(d)*12)/12;fn()});
const RUST=['#6d5647','#7b6251','#64503f','#86705c'],SHAKE=['#5c5148','#6a5e52','#524840','#75685a'];
function barn(x,d){
 const e=d>110?height(x,d):0,u=.115;if(abs(x-X)>w*.5*d/f+22)return;
 solid(d+24,()=>{V.lathe({x:x+10,d:d+7,r0:2,e,profile:[2,0,2,12,1.8,13,1.1,14,.2,14.4],color:'#98938a',top:'#b3aca0'})});
 solid(d,()=>extrude(x,d,21,e,[-44,-48,-27,-85,0,-106,27,-85,44,-48].map((v,i)=>(i&1?-v:v)*u),RUST,'#5a4234',43*u));put(homely()?'barnlit':'barn',0,x,d,11.5)
}
function house(x,d){
 const e=d>110?height(x,d):0,u=.074;if(abs(x-X)>w*.5*d/f+16)return;
 solid(d+.1,()=>{V.face('#6a5c50',[x+20*u,d,e+41*u,x+28*u,d+3.4,e+60*u,x+72*u,d+3.4,e+50*u,x+80*u,d,e+36*u]);extrude(x-14*u,d,8.5,e,[-48*u,70*u,0,111*u,48*u,70*u],SHAKE,'#5f5348',40*u)});put(homely()?'houselit':'house',0,x,d,7.4)
}
function mill(x,d){
 const e=d>110?height(x,d):0;put('mill',F(t*(3+wind*.25))&7,x,d,9.5);
 solid(d-1.2,()=>{const r=1.7,q=x+4,m=14,c=(h_,k)=>{const p=[];for(let i=0;i<m;i++)p.push(q+cos(i/m*PI*2)*r*k,d-1.2+r-sin(i/m*PI*2)*r*k,e+h_);return p};V.lathe({x:q,d:d-1.2,r0:r,e,profile:[r,0,r,.75],color:'#83827c',top:'#a39f94'});V.face('#4c6468',c(.74,.86))})
}
function truck(x,d,frame){
 const e=d>110?height(x,d):0;
 solid(d,()=>V.tops(x,d,[-1.5,1.95,e+2.3,1.75,'#b89a62',.35,1.35,e+2.72,1.6,'#7d8278',2.05,1.35,e+1.72,1.6,'#6a7068']));put('truck',frame,x,d,5.3)
}
const tree=(x,d,v,size,flip)=>put('cotton',v,x,d,size,{flip});

// ---------------------------------------------------------------- the grass itself
// Bunchgrass as in the wild: separate tufts over dry litter, denser on the swells, gusts travelling through.
const RAMP=[
 [0x5f4a22,0x7d632c,0x9a7c37,0xb79544,0xcfac55,0xe2c36c,0xf0d88c],
 [0x3f3f24,0x56542d,0x706a37,0x8c8242,0xa89a4f,0xc2b063,0xd9c77e]
];
let tufts=[],tuftKey=null;
function grassRow(j){
 const d=1.055**j,k=f/d,yb=mid+eye*k;if(yb-1.0*k>h||yb<mid||roadZone(d))return;
 const step=.27+.0125*d,reach=w*.51/k+1,seed=j*9176,hz=R(hazeAt(d)*12)/12,thin=1-sm(22,60,eye);
 const cols=tufts[R(hz*12)]||(tufts[R(hz*12)]=RAMP.map(r=>r.map(c=>ink(c,hz)))),W1=(wind-8)*.004,pressed=press.on*(1-sm(5,15,abs(d-18)));
 for(let i=F((X-reach)/step),e=C((X+reach)/step);i<=e;i++){
  const a=i+seed,ra=rand(a);if(ra>thin)continue;
  const root=(i+ra*.9)*step,q=patch(root,d),dense=sm(-.80,.20,-abs(q+.10)+.30+.35*n(root,d,4.2));if(rand(a+1)>.36+.64*dense)continue;
  const cx=w*.5+(root-X)*k,pal=cols[q<-.42||q<-.22&&rand(a+7)<.5?1:0],D=.42+.30*rand(a+3)+.16*n(root+90,d,16),blades=d<13?9:d<22?7:d<45?5:d<75?3:2;
  const wave=n(root-t*(3.4+wind*.12),d*1.4+t*.7,11);let bend=.06+W1+.17*wave,low=1;
  if(pressed>.02){const back=X-root,v=pressed*sm(-3,1,back)*(1-sm(5,17,back));bend-=.6*v;low=1-.4*v}
  const tone=wave>.30?1:0,hgt=D*k*low,yy=R(yb+(rand(a+5)-.5)*eye*k*.075),half=max(1,k*(.10+.13*rand(a+6)));
  // Litter shade under the tuft, a flat stroke.
  if(k>7&&yy<h)for(let x=R(cx-half*.9),e_=R(cx+half*1.5);x<=e_;x++)dot(x,yy,pal[0]);
  for(let s=0;s<blades;s++){
   const r=rand(a*11+s*5),o0=(s+.5)/blades*2-1,b=max(1,R(hgt*(.45+.55*r)*(1-.35*o0*o0))),x0=cx+o0*half*.75,le=(bend*D+(o0*.20+(r-.5)*.16))*k;
   for(let v=max(0,yy-h+1);v<b;v++){
    const q_=v/b,xx=R(x0+le*q_*q_),y=yy-v;if(xx<0||xx>=w||y<0)continue;
    const o=y*w+xx;np[o]=pal[max(0,min(6,F(q_*4.2+.8)+tone-(o0>.35?1:0)+(r>.8&&q_>.7?1:0)))];own[o]=0
   }
  }
 }
}
function brush(){
 // A few low, olive sagebrushes; nothing colourful.
 for(let j=20;j<42;j++){
  const d=1.12**j,k=f/d;if(mid+(eye-1.2)*k>h||roadZone(d))continue;const step=2.4+.10*d,reach=w*.52/k+1.5,seed=j*7703+91;
  for(let i=F((X-reach)/step);i<=(X+reach)/step;i++){const a=i+seed,D=d*(1+.06*(rand(a+5)-.5));if(rand(a+3)>.972&&(D<58||D>70))put('sage',F(rand(a+9)*4),(i+rand(a)*.9)*step,D,.62+.3*rand(a+8),{flip:rand(a+4)<.5})}
 }
}

// ---------------------------------------------------------------- bison
const DUST=0xc4a06a,DUSTHI=0xe0c48e,DUSTLO=0xa08050;
function dustAt(x,d,r,a,seed,tone=0){const k=f/d,hz=hazeAt(d);puff(w*.5+(x-X)*k,ground(d,x)-r*k*.7,r*k,a*(1-.7*wet),ink(tone?DUSTLO:DUST,hz),ink(tone?DUST:DUSTHI,hz),seed)}
function breath(x,d,y,dir,seed){
 // White breath in cool light: dawn, night, rain; hardly any by day.
 const cold=.55*max(lamp.night,lamp.dusk,lamp.cover*.8),q=(t*.42+rand(seed))%1;if(q>.62||d>46||cold<.1)return;
 const k=f/d,p=q/.62;for(let i=0;i<3;i++){const a=p-i*.12;if(a>0)puff(w*.5+(x+dir*(.15+a*.9)-X)*k,mid+(eye-y-a*.3)*k,max(1,k*(.05+a*.16)),cold*(1-a)*.8,ink(0xd3d8d4),ink(0xf0f0e8),seed+i)}
}
function beast(s,x,d,runs=true){
 // One grazing animal; behaviour is a pure function of its seed and the clock.
 const since=t-x/cr,m=rand(s+5),bull=rand(s+6)<.34,size=(bull?1.98:1.70)*(.95+.1*rand(s+2)),flip=rand(s+4)<.45,name=bull?'bison':'bisonb';
 let px=x,frame=8+(F(t*1.7+rand(s+9)*4)&3),dir=flip?-1:1;
 if(runs&&d<44&&m<.30&&since>-.55){
  // The shadow startles it: head up, then a short rush.
  const age=since+.55-rand(s+8)*.5;
  if(age>.5){const run=age-.5,at=x+run*run*3.2+run*3;put(bull?'run':'runb',F(t*18+rand(s)*8)&7,at,d,size);act(d-.01,()=>{for(let i=0;i<5;i++){const q=(t*1.6+i/5)%1;dustAt(at-1.2-q*3,d,.25+q*.6,(1-q)*.5,s+i)}});return}
  if(age>0)frame=12
 }else if(m<.30)frame=abs(x-X)<11+rand(s+8)*8?12:frame;
 else if(m<.58){px+=dir*since*.85;frame=F(t*7.5+rand(s)*8)&7}
 else if(m<.70)frame=13+(F(t*.6+rand(s)*2)&1);
 else if(m<.75&&d<90){frame=15+(F(t*5+rand(s)*4)&3);act(d-.02,()=>{for(let i=0;i<9;i++){const q=(t*.7+i/9)%1;dustAt(x+(rand(s+i)-.5)*3+q*wind*.05,d,.3+q*.9,(1-q)*.55,s+i,i%3===0)}})}
 put(name,frame,px,d,size,{flip});
 if(m>.8||frame===12)act(d-.05,()=>breath(px+dir*1.55*size/1.9,d,frame===12?1.25*size/1.9:.35,dir,s));
 if(m>.44&&rand(s+12)<.24){const q=rand(s+13);put('calf',q<.4?F(t*8+q*9)&7:q<.7?8+(F(t*1.7)&3):12,px+(flip?1.4:-1.6),d-.7,size*.98,{flip:q>.55?!flip:flip})}
}
function herds(){
 // Always eight to twenty animals in view, loosely strung over several depths with open grass between them.
 for(const [D,G,N] of [[31,30,2],[48,40,4],[84,52,6]]){
  const reach=w*.5*D*1.3/f+G;
  for(let i=F((X-reach)/G);i<=(X+reach)/G;i++){
   const s0=i*1709+D*7,m=N*(.45+1.1*rand(s0+1)),cx=i*G+G*(.25+.5*rand(s0+2));
   for(let j=0;j<m;j++){const s=s0+j*37,d=max(24.5,D*(1+(rand(s+3)-.5)*.42)),x=cx+(rand(s+4)+rand(s+14)-1)*G*.62;if(d>60&&d<69||abs(x-X)>w*.5*d/f+9)continue;beast(s,x,d)}
  }
 }
 // Portrait screens look closer to the ground.
 if(f<330)for(let i=F((X-14)/11);i<=(X+14)/11;i++){const s=i*613+7;if(rand(s)<.85)beast(s,i*11+rand(s+1)*8,8+rand(s+2)*13,false)}
}
function farHerds(){
 // Scattered over every swell out to three kilometres; with height their backs come into view.
 if(z>1500)return;
 const quiet=1-sm(700,1500,z);
 for(const [D,G,N,W_] of [[142,78,9,22],[205,110,12,34],[310,170,16,52],[470,260,20,80],[700,340,26,110],[890,360,36,120],[1120,460,38,160],[1600,680,40,240],[2400,950,44,340]]){
  const k=f/D;if(mid+(eye-D*.07)*k>h+4||k<.17)continue;const reach=w*.5/k+W_;
  for(let i=F((X-reach)/G);i<=(X+reach)/G;i++){
   const s0=i*2203+F(D);if(rand(s0+3)<.18)continue;const cx=i*G+rand(s0+1)*G,cd=D*(.88+.24*rand(s0+2));
   for(let j=0;j<N*(.4+.8*rand(s0+4));j++){
    const s=s0+j*53;if(rand(s+8)>quiet*(D>450?mix(.42,1,sm(60,260,z)):1))continue;
    const x=cx+(rand(s+1)+rand(s+11)-1)*W_*1.3,d=cd+(rand(s+2)-.5)*W_*.8,kk=f/d;if(d<112||abs(x-X)>w*.5/kk+4)continue;
    const grow=1+(1.4+1.7*sm(110,340,z))*sm(220,900,d),px=1.85*kk*grow;if(px>=2.4){put(rand(s+6)<.35?'bison':'bisonb',rand(s+7)<.3?F(t*6+j)&7:rand(s+7)<.85?8+(F(t*1.6+j)&3):13,x+(rand(s+7)<.3?(t-x/cr)*.7*(rand(s+3)<.45?-1:1):0),d,1.9*grow,{flip:rand(s+3)<.45});continue}
    // Two or three pixels: dark flank, slightly lighter back.
    const e=height(x,d),sx=R(w*.5+(x-X)*kk),sy=R(mid+(eye-e)*kk+f*d/diam),hz=hazeAt(d);if(sy<2||sy>=h)continue;
    act(d,()=>{const c0=ink(0x3e2c1e,hz),c1=ink(0x6b4d33,hz),L=px>1.2?3:2;for(let u=0;u<L;u++){dot(sx+u,sy,c0);if(px>.9)dot(sx+u,sy-1,c1)}})
   }
  }
 }
}
function stampede(q,c){
 // The rare highlight: a herd runs level with the glider.
 const lead=mix(-60,0,sm(0,9,q))+sm(27,37,q)*-60,beasts=[];
 for(let j=0;j<24;j++){
  const s=c*977+j*61+17,lane=rand(s),d=24+lane*lane*52,span=w*.5*d/f;if(d>60&&d<69)continue;
  const x=X+lead*(1+d/70)+(rand(s+1)-.5)*2.3*span+1.6*sin(t*.31+j*1.7),bull=rand(s+2)<.4,calf=j>3&&rand(s+3)<.16;beasts.push([x,d,s]);
  put(calf?'runc':bull?'run':'runb',F(t*(calf?22:18)+rand(s+4)*8)&7,x,d,(bull?2.0:1.74)*(calf?1:.95+.1*rand(s+5)))
 }
 const vis=1-.85*wet;if(vis<.1)return;
 for(const [x,d,s] of beasts){
  act(d+.2,()=>{for(let i=0;i<3;i++){const a=(t*.85+i/3+rand(s+i))%1;dustAt(x-1-a*7,d,.4+a*1.5,(1-a)*.55*vis,s+i*3)}});
  act(d-.1,()=>{for(let i=0;i<3;i++){const a=(t*1.7+i/3+rand(s+i*7))%1;dustAt(x-.6-a*3.2+(i&1)*1.6,d,.15+a*.4,(1-a)*.55*vis,s+i*11,i===1)}})
 }
 act(78,()=>{for(let i=0;i<22;i++){const a=(t*.23+i/22)%1;dustAt(X+lead*1.5+(rand(i*7+c)-.5)*80-a*16,78,1+a*3,(1-a)*sm(0,.12,a)*.55*vis,i*5+c)}})
}
function pronghorns(q,c){
 const lead=mix(-44,2,sm(0,7,q))+sm(20,30,q)*64;
 for(let j=0;j<7;j++){const s=c*433+j*29,d=20+rand(s)*22,x=X+lead+(rand(s+2)-.5)*26+1.3*sin(t*.5+j*2);put('prong',F(t*24+rand(s+1)*8)&7,x,d,.92*(.94+.12*rand(s+3)));act(d-.1,()=>{for(let i=0;i<3;i++){const a=(t*1.8+i/3)%1;dustAt(x-.5-a*2.4,d,.10+a*.3,(1-a)*.45,s+i)}})}
}

// ---------------------------------------------------------------- places along the way
function fence(x0,x1,d,s){
 const k=f/d,posts=[];if(x1<X-w*.5/k||x0>X+w*.5/k)return;
 for(let x=x0,i=0;x<=x1;x+=4.2,i++)posts.push([w*.5+(x+(rand(s+i)-.5)*.4-X)*k,rand(s+i*3)]);
 act(d,()=>{const y=mid+eye*k,wire=ink(0x8a7450),a=ink(0x4e3d2c),b=ink(0x75604a),c=ink(0x98805f),W=max(1,R(k*.08));
  for(let i=0;i<posts.length;i++){const [x,r]=posts[i],H=R((1.12+r*.16)*k);
   if(i&&x>-90&&posts[i-1][0]<w+90)for(const q of [.5,.95])strand(posts[i-1][0],y-q*k,x,y-q*k,r*k*.08,wire);
   if(x<-4||x>w+4)continue;const le=(r-.5)*k*.18;for(let v=0;v<H;v++){const xx=R(x+le*v/H),yy=R(y)-v;for(let u=0;u<=W;u++)dot(xx+u,yy,u===0?(v>H*.75?c:b):a)}}})
}
function poles(x0,m,gap,d,size){
 const k=f/d;let last=null;
 for(let i=0;i<m;i++){const x=x0+i*gap,sx=w*.5+(x-X)*k,y=mid+eye*k;put('pole',i%4,x,d,size);
  if(last&&sx>-9&&last<w+9){const p=last,c=ink(0x7c6a55);act(d+.4,()=>{for(const [a,o] of [[.95,-.18],[.95,.18]])strand(p+o*size*k,y-a*size*k,sx+o*size*k,y-a*size*k,size*k*.10,c)})}last=sx}
}
// Mostly open prairie; now and then one quiet landmark. Never the same one twice running.
const KIND=[2,4,1,6,5,2,3,4,6,1,5,3],kindAt=i=>KIND[mod(i+(rand(F(i/12)*7+3)>.5?6:0),12)];
function scenes(){
 if(z>240)return;
 const P=260;
 for(let i=F((X-w*.5*230/f-150)/P);i<=(X+w*.5*230/f+150)/P;i++){
  if(i<1)continue;
  const kind=kindAt(i),o=i*P,s=i*617,r=j=>rand(s+j*13+1);
  if(kind===1){ // forgotten homestead with its wind pump
   const x=o+95+r(1)*50;house(x,60);mill(x+22,52);tree(x-17,74,2,12.5);fence(x-46,x-13,46,s);put('coyote',F(t*9)&7,x-30+(t-x/cr)*2.6,31,.62)
  }else if(kind===2){ // prairie dog town, everybody watching the sky
   for(let j=0;j<12;j++){
    const x=o+40+r(j)*150,d=15+r(j+20)*24,gap=x-X,q=r(j+40),scared=gap<4+q*7&&gap>-24,cyc=(t*.35+q*3)%3;
    put('pdog',scared?(gap>2+q*4?1:gap>-8-q*6?3:2):cyc<1.6?(q<.25?4:0):cyc<2.1?1:q<.5?2:0,x,d,.46+.05*q,{flip:q>.5})}
   put('coyote',8,o+150+r(7)*60,46,.64);put('eagle',F(t*5)%8,o+120+sin(t*.4)*14,64,2.1,{lift:13+2*sin(t*.3),flip:cos(t*.4)<0})
  }else if(kind===3){ // old farm
   const x=o+110+r(1)*50;barn(x,86);tree(x-24,95,0,13);mill(x-15,78);for(let j=0;j<5;j++)put('bale',j&1,x+22+j*7+r(j+4)*4,73+r(j+30)*13,1.6);fence(x-60,x+44,59.5,s);poles(x-70,4,43,73,8.2)
  }else if(kind===4){ // grazing pronghorn below a single cottonwood
   const x=o+80;tree(x+44,82,r(2)<.5?0:1,14);
   for(let j=0;j<8;j++){const px=x-10+r(j+100)*100,d=24+r(j+120)*30,near=px-X<9&&d<36;put('prong',near&&px-X>-60?(t*20+j)&7:r(j+140)<.35?8:9+(F(t*1.3+j)&1),px+(near?max(0,t-(px-9)/cr)**2*4:0),d,.92,{flip:!near&&r(j+160)<.5})}
  }else if(kind===5){poles(o+20,5,44,72,8.2);fence(o+30,o+210,59.5,s);put('coyote',F(t*9)&7,o+125+(t-(o+125)/cr)*3,30,.62)}
 }
 // The lonely pickup keeps pace for a while and drags a long plume.
 const p=mod(t-34,152);
 if(p<30){
  const x=X-w*.5*64/f-8+p*(w*64/f+30)/30,d=64.4;truck(x,d,F(t*16)&3);
  act(d+.1,()=>{for(let i=0;i<24;i++){const a=(t*.42+i/24)%1;dustAt(x-2.4-a*26,d,.3+a*1.7,(1-a)*.5*(1-wet),i*3)}});
  if(lamp.night>.35)act(d-.1,()=>{const k=f/d,y=R(mid+(eye-.95)*k),x0=R(w*.5+(x+2.7-X)*k);for(let i=0;i<k*7;i+=1)for(let v=-F(i*.13);v<=i*.16;v++){const xx=x0+i,yy=y+v;if(((xx+yy)&1)&&xx>=0&&xx<w&&yy<h)wash(yy*w+xx,ink(0xffe9a8,0,true),.36*(1-i/(k*7)))}})
 }
 const e=mod(t-6,76);
 if(t>6&&e<17&&lamp.night<.5){const beat=e%5.2<1.3?F(e*9)&7:e%2<1?1:2;put('eagle',beat,X-mix(24,7,sm(0,4,e))+sm(12,17,e)*36,31,2.15,{lift:6+.6*sin(e*.9)+sm(12,17,e)*3})}
 // Larks burst out of the grass.
 const flock=F((X-6)/90);for(let i=flock-1;i<=flock+1;i++){const x0=i*90+20,a=(X+9-x0)/cr;if(a<0||a>3||rand(i+77)<.4)continue;for(let j=0;j<6;j++){const s=i*31+j,x=x0+rand(s)*5+a*(8+rand(s+1)*9),d=17+rand(s+2)*17,y=.5+a*(1.7+rand(s+3)*2.4),k=f/d;act(d,()=>{const xx=R(w*.5+(x-X)*k),yy=R(mid+(eye-y)*k),b=R(sin(t*34+j)*k*.10),W=max(1,R(k*.08)),A=ink(0x5a4128),B=ink(0xc9a95c);for(let u=-W;u<=W;u++)dot(xx+u,yy,u>0?B:A);for(let u=1;u<=W+1;u++){dot(xx-u,yy-R(b*u/W)-1,A);dot(xx+u-1,yy-R(b*u/W)-1,A)}})}}
}
function outposts(){
 // The same farms, trees and trucks stand far out on the swells, so the climb shows their roofs.
 if(z>1500)return;
 for(const [D,G] of [[165,380],[260,520],[420,640],[680,820],[1050,1050],[1600,1500],[2400,2100]]){
  const k=f/D;if(mid+(eye-D*.07)*k>h+4)continue;const reach=w*.5/k+60;
  for(let i=F((X-reach)/G);i<=(X+reach)/G;i++){
   const s=i*3313+F(D)*7,q=rand(s),x=(i+.15+.7*rand(s+1))*G,d=D*(.88+.24*rand(s+2));if(rand(s+9)<sm(800,1500,z))continue;
   if(D<300&&q>.42)continue;
   if(q<.16){barn(x,d);tree(x-20,d+9,0,13);tree(x+24,d+16,1,12);for(let j=0;j<4;j++)put('bale',0,x-16+j*6,d-14+rand(s+j)*5,1.7)}
   else if(q<.30){house(x,d);mill(x+20,d-6);tree(x-15,d+10,2,12)}
   else if(q<.72){const m=1+F(rand(s+3)*5);for(let j=0;j<m;j++)tree(x+(j-m/2)*13+rand(s+j*5+20)*8,d+(rand(s+j*7+30)-.5)*40,F(rand(s+j+40)*3),10+rand(s+j+50)*6,rand(s+j+60)<.5)}
   else if(q<.80)truck(x+(t-x/cr)*6,d,F(t*12)&3)
  }
 }
}
function foreground(){
 list=[];np.fill(0);own.fill(0);if(cssKey!==paintKey){css.clear();cssKey=paintKey;tufts=[]}
 V.begin(VG,{w,h,mid,f,eye,X},lamp);press.on=1-sm(.5,7,z);
 const Q=152,q=mod(t-44,Q),c=F((t-44)/Q),r=mod(t-104,Q);
 if(z<120){if(!(t>50&&q>6&&q<30))herds();brush();if(t>44&&q<37)stampede(q,c);if(t>104&&r<30)pronghorns(r,F((t-104)/Q))}
 scenes();outposts();farHerds();
 if(eye<64){const d0=max(1.4,f*max(.4,eye-1)/(h-mid)),L=Math.log(1.055);for(let j=F(Math.log(d0)/L);j<88;j++){const jj=j;list.push({d:1.055**j,fn:()=>grassRow(jj)})}}
 list.sort((a,b)=>b.d-a.d);
 let used=false;
 for(const o of list){
  curD=o.d;if(o.fn){o.fn();continue}
  const s=S.get(o.name,o.frame,max(2,HT[o.name]*o.u),o.flip,0),mark=o.d<16.5&&HT[o.name]>80&&o.name!=='sage'?1:0;if(mark)used=true;
  // Flat contact shade in short strokes.
  if(!o.lift&&o.u>.05&&TILTED[o.name]){const y=R(o.sy),r_=o.u*(o.name==='calf'?44:68),cc=ink(0x4a3a22,o.haze),b=max(0,R(r_*.09));for(let v=-b;v<=b;v++)for(let u=-r_;u<=r_*1.1;u++){const x=R(o.sx+u+r_*.10),yy=y+v;if(x>=0&&x<w&&yy>=0&&yy<h&&(u/r_)**2+(v/(b+.6))**2<1.05-.3*rand((x>>2)+yy*31))wash(yy*w+x,cc,.5)}}
  blit(s,R(o.sx-s.ax),R(o.sy-s.ay),mark,o.d,o.haze,TILTED[o.name]&&o.name!=='prong'?1:0)
 }
 foreCtx.putImageData(foreImg,0,0);
 return used
}

// ================================================================ far weather
// A rotating supercell far beyond the railway: baked once, then only shifted.
const STORM=[0x20262b,0x2c343b,0x3a444c,0x4b575f,0x5f6c74,0x748690,0x93a1a6,0xb3bab8,0xd6d2c4];
let cellArt=null,cellKey='',veil=null,veilKey='';
function bakeCell(){
 const W=460,H=150,c=canvas(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),p=new Uint32Array(im.data.buffer),cols=STORM.map(v=>ink(v));
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=(i-W*.45)/W,v=j/H;let a=0,s=0; // v 0 top, 1 cloud base
  const puffy=n(i,j,30)*.55+n(i+90,j,13)*.3+n(i,j+50,6)*.16;
  const anvil=v<.30?1-sm(.30,.50,abs(u-.06)+v*.45+puffy*.10):0;
  const tower=1-sm(.75,1.05,abs(u+.03*sin(v*7))/(.17+.05*sin(v*9)+.10*v*v)+puffy*.42);
  const shelf=v>.72?1-sm(.75,1,abs(u+.02)/(.40-.10*(1-v)/.28)+puffy*.28):0;
  a=max(anvil,tower,shelf);a-=sm(.86,1,v)*max(0,.75+.8*n(i,7,11)+.4*n(i,9,4)-.55*(1-sm(0,.10,abs(u+.085))));if(a<=.12)continue;
  const wrap=sin((v*34)+u*u*46+puffy*3)*(v>.62?.55:.12); // striated, spinning base
  s=4.6-u*7.5-(v-.35)*4.6+puffy*4.6+wrap;if(v>.70)s-=2.2*sm(.70,.92,v);if(anvil>tower)s+=.8-v*4;
  const e=a>.45?1:(rand((i>>1)*31+(j>>1)*977)<a*2.1?1:0);if(!e)continue;
  p[j*W+i]=cols[max(0,min(8,R(s+(rand(i*7+j*3)-.5)*.5)))]&0xffffff|(a>.6?0xf6:0xb8)<<24
 }
 x.putImageData(im,0,0);return c
}
function bakeVeil(){
 const W=220,H=140,c=canvas(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),p=new Uint32Array(im.data.buffer),a=ink(0x8794a0)&0xffffff,b=ink(0x5f6f7e)&0xffffff;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i+j*.32,e=sm(0,46,u-j*.32)*sm(W,W-60,u-j*.32),s=.5+.5*n(u,3,15)+.35*n(u,j*.05,5),q=max(0,e*s*(.35+.65*sm(0,30,j)));if(q>.05)p[j*W+i]=((F(u)&3)===0?b:a)|R(min(.8,q)*5)/5*190<<24}
 x.putImageData(im,0,0);return c
}
function weather(out,W,H){
 const kind=sky.kind;if(kind!=='storm'&&kind!=='rain'||z>7000)return;
 const c=layer.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,w,h);const fade=1-sm(2600,7000,z);
 if(veilKey!==String(lamp.key)){veilKey=String(lamp.key);veil=bakeVeil()}
 if(kind==='storm'){
  if(cellKey!==String(lamp.key)){cellKey=String(lamp.key);cellArt=bakeCell()}
  const D=12500,k=f/D,G=16000,yb=R(mid+(eye-1750)*k),scale=min(1.15,max(.62,f/546));
  for(let i=F((X-24000)/G);i<=(X+24000)/G;i++){
   const x=w*.5+(i*G+2300+rand(i*7+2)*3500-X)*k,cw=cellArt.width*scale,ch=cellArt.height*scale;if(x<-cw||x>w+cw)continue;
   const slot=F(t*2.6),flash=rand(slot*13+i*7)>.80?1-(t*2.6-slot):0,gnd=mid+eye*k+3;
   // rain core beside the rotating updraft
   c.globalAlpha=.9*fade;c.drawImage(veil,R(x+cw*.03),yb-6,R(cw*.30),max(4,R(gnd-yb)+8));
   c.globalAlpha=fade;c.drawImage(cellArt,R(x-cw*.45),R(yb-ch+5),R(cw),R(ch));
   if(flash>0){
    c.globalAlpha=flash*.55*fade;c.fillStyle='#c9d8ff';const q=rand(slot*5+i);for(let j=0;j<16;j++){const a=rand(j+slot*3)*PI*2,r=rand(j*3+slot)*26*scale;c.fillRect(R(x+(q-.5)*cw*.3+cos(a)*r*1.4),R(yb-ch*.28+sin(a)*r*.6),R(5+rand(j)*9),3)}
    if(q>.32){let bx=x+cw*(.02+.24*rand(slot+9)),by=yb-3;c.globalAlpha=min(1,flash*1.6)*fade;const steps=9,dy=(gnd-by)/steps;for(let j=0;j<steps;j++){const nx=bx+(rand(slot*31+j)-.5)*11*scale;for(let v=0;v<dy;v++){c.fillStyle='#f4f7ff';c.fillRect(R(mix(bx,nx,v/dy)),R(by+v),j<5?2:1,1)}if(rand(slot*17+j)>.70)for(let v=0;v<9;v++){c.fillStyle='#b9c8f4';c.fillRect(R(nx+(rand(slot+j)>.5?v:-v)),R(by+dy+v*.8),1,1)}bx=nx;by+=dy}}
   }
   // distant rope of the tornado and its dust skirt
   const base=x-cw*.085,len=gnd-yb+2,cc=[ink(STORM[1]),ink(STORM[3]),ink(STORM[5])].map(v=>`rgb(${v&255},${v>>8&255},${v>>16&255})`);c.globalAlpha=.94*fade;
   for(let v=-3;v<len;v++){const q=max(0,v/len),wide=max(1.2,(15*(1-q)**1.7+2.4)*scale),cx=base+(sin(q*3.1+t*.35)*7*q+sin(q*9-t*2.3)*1.1)*scale;c.fillStyle=cc[0];c.fillRect(R(cx-wide*.5),R(yb+v),max(1,R(wide)),1);c.fillStyle=cc[1];c.fillRect(R(cx-wide*.5),R(yb+v),max(1,R(wide*.5)),1);if(wide>4){c.fillStyle=cc[2];c.fillRect(R(cx-wide*.5+((v*2+t*30)%max(1,wide*.6))),R(yb+v),max(1,R(wide*.16)),1)}}
   const du=ink(0x8d765c);c.fillStyle=`rgb(${du&255},${du>>8&255},${du>>16&255})`;for(let j=0;j<44;j++){const a=t*4.5+j*2.4,r=(2+rand(j)*9)*scale;c.globalAlpha=.5*fade;c.fillRect(R(base+sin(3.1+t*.35)*7*scale+cos(a)*r),R(gnd-1-rand(j*3)*6*scale-abs(sin(a))),2,1)}
  }
 }
 c.globalAlpha=.42*fade;
 for(let i=F((X-15000)/7200);i<=(X+15000)/7200;i++){if(rand(i*11+4)<.34)continue;const D=9000,k=f/D,x=w*.5+(i*7200+rand(i*5)*3000-X)*k,top=max(0,R(mid+(eye-1300)*k)),bot=R(mid+eye*k+3);c.drawImage(veil,R(x-90),top,R(150+rand(i)*110),max(3,bot-top))}
 c.globalAlpha=1;out.save();out.imageSmoothingEnabled=false;clipClouds(out,W,H,cloudBand(9400));out.drawImage(layer,0,0,W,H);out.restore()
}

// ================================================================ scene
function plants(){
 // Trees and landmarks rooted in the relief, drawn far to near into the terrain picture.
 const night=lamp.night>.35;
 for(let i=props.length-6;i>=0;i-=6){
  const x=props[i],y=props[i+1],k=props[i+2],q=props[i+3],d=props[i+4],hz=hazeAt(d);
  if(q===20){if(night){const o=y*w+x;if(o>0&&o<pix.length){pix[o]=ink(d>60000?0xf0b060:0xffd27a,d>90000?.25:0,true);if(d<9000&&x+1<w)pix[o+1]=ink(0xffb050,0,true)}}continue}
  const H=(9+q*2.5)*k,sl=pitchAt(d,0);
  if(H<1.6){pix[y*w+x]=ink(q===3?0x7a6230:0x474a2c,hz);if(y>0&&H>.8)pix[(y-1)*w+x]=ink(q===3?0xa38642:0x6a683a,hz);continue}
  if(H<5.5){const c=q===3?[0x4c3c20,0x7c6232,0xa88b48]:[0x35381f,0x55562f,0x7d7641],W=max(1,R(H*.5));for(let v=0;v<H;v++)for(let u=-W;u<=W;u++){const yy=y-v,xx=x+u;if(xx<0||xx>=w||yy<0||(v===0||v>=H-1)&&abs(u)===W&&W>1)continue;pix[yy*w+xx]=ink(v>H*(.62-.5*min(.44,eye/d))&&u<=W*.4?c[2]:u>0||v<1?c[0]:c[1],hz)}continue}
  const c=S.get('cotton',q-1+8*sl,max(3,H*1.2),(x&1)===1,0);stamp(c,R(x-c.ax),R(y-c.ay)+1,null,hz)
 }
 // Elevator and water tower rise over every small town.
 if(z<4200)for(let i=F((X-9000-3300)/8200);i<=(X+9000-3300)/8200+1;i++){
  const q=townAt(i);for(const [j,a,b,s] of [[0,.62,-.55,46],[1,-.30,.10,42]]){const x=q[0]+a*q[2],d=q[1]+b*q[3],k=f/d,sx=w*.5+(x-X)*k,sy=R(ground(d,x)),H=s*k*1.08;if(H<2||sx<-20||sx>w+20||sy>=h+H)continue;const xx=max(0,min(w-1,R(sx)));if(z<200&&silhouettes[cloudBand(d)][xx]<sy-H*.8)continue;const c=S.get('works',j,max(3,H),false,0);stamp(c,R(sx-c.ax),R(sy-c.ay),silhouettes[cloudBand(d)],hazeAt(d))}
 }
}
function stamp(c,x0,y0,hide,haze=0){
 const s=toned(c,haze);
 for(let y=max(0,-y0);y<c.height&&y0+y<h;y++)for(let x=max(0,-x0);x<c.width&&x0+x<w;x++){const v=s[y*c.width+x];if(v&&!(hide&&y0+y>hide[x0+x]))pix[(y0+y)*w+x0+x]=v}
}
let hasFront=false,hasFore=false;
function scene(out,W,H,alt,time,s,weath={}){
 z=max(0,alt);t=time;sky=s;we=weath;resize(W,H);wind=min(65,max(0,Number(we.wind)||0));wet=sat(s.kind==='storm'?1:s.kind==='rain'?.8:we.rain||0);
 eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;
 paint(s);raster(s);if(eye<130)floor_();plants();
 g.putImageData(img,0,0);
 out.save();out.imageSmoothingEnabled=false;
 // Dust in the dry air turns the skyline golden.
 const glow=(1-lamp.night)*(1-lamp.cover)*(1-sm(900,7200,z));
 if(glow>.01){
  let deep=0;for(let x=0;x<w;x++)if(edge[x]>deep)deep=edge[x];const y=min(mid+2*f*sqrt(eye/diam),deep+1)*H/h+1,px=H/h,steps=14,b=y*.72/steps;out.fillStyle=lamp.dusk>.2?'rgb(255,190,104)':'rgb(238,230,204)';
  for(let i=0;i<steps;i++){const a=((i+1)/steps)**2,top=y-(steps-i)*b;out.globalAlpha=glow*a*(lamp.dusk>.2?.86:.60);out.fillRect(0,R(top/px)*px,W,R((top+b)/px)*px-R(top/px)*px);
   // broken edge between two steps
   out.globalAlpha=glow*a*.35;for(let j=0;j<w;j+=9)if(rand(j+i*77)<.5)out.fillRect((j+rand(j)*5)*W/w,R(top/px)*px-px*(1+(j&1)),(4+rand(j+3)*12)*W/w,px)}
  out.globalAlpha=1
 }
 out.drawImage(buf,0,0,W,H);out.restore();
 // Fog swallows the animals as well, every other cloud stays behind them.
 const near=()=>{hasFront=foreground();out.save();out.imageSmoothingEnabled=false;out.drawImage(fore,0,0,W,H);out.restore()};
 hasFore=z<1500;hasFront=false;if(hasFore&&s.kind==='fog')near();
 WindClouds.draw(out,W,H,z,s,id,t,wind);
 weather(out,W,H);
 if(hasFore&&s.kind!=='fog')near()
}

// Shadow on the grass, a bow wave of chaff, and near bison passing in front of the wing.
// The glider's shadow lies flat on the grass tops: long body, foreshortened wings,
// edges broken up by the bunches. It slides aside with the sun and softens with height.
function shadow(c,W,H,px,clear,depth){
 const a=.34*(1-lamp.night)*(1-lamp.cover)**1.5*(1-sm(3,38,z));if(a<.02)return;
 const v=window.V16env?.state?.(),sun=v&&Number.isFinite(v.minute)?sat((v.minute-v.rise)/max(1,v.set-v.rise)):.5,slant=cos(PI*sun),k0=f/depth,top=eye-.35,big=min(w*.0032,h*.0057)*36/k0*.95;
 const cx=X+(px*w/W-w*.5)/k0-slant*(1.2+z*.8)+.35,cc=ink(0x241509);c.fillStyle=`rgb(${cc&255},${cc>>8&255},${cc>>16&255})`;c.globalAlpha=a;
 const sx=W/w,sy=H/h,run=(x0,x1,y,s)=>{const q=n(x0*2.3,y*.9+s,1),r=n(x1*2.3,y*.9+s+40,1),k=f*top/(y+.5-mid),p=f/k,l=R(w*.5+(x0+q*.22-X)*p),m=R(w*.5+(x1+r*.22-X)*p);if(m>l)c.fillRect(l*sx,y*sy,(m-l)*sx,sy)};
 const y0=max(C(mid)+2,F(mid+f*top/(depth+3.4*big))),y1=min(h,C(mid+f*top/max(3,depth-3.0*big)));
 for(let y=y0;y<y1;y++){
  const d=f*top/(y+.5-mid),u=(d-depth)/big,s=abs(u),sh=cx-u*(.55+slant*.9)*big;
  const spans=[];if(s<3.4)spans.push([sh-(.62-.12*s)*big,sh+(.62-.10*s)*big]);
  if(s<.42)spans.push([cx-3.5*big*(1-s*.4),cx+3.4*big*sqrt(1-(s/.42)**2)]);
  if(s<1.15)spans.push([cx-3.6*big-u*.5,cx-(3.05-.1*s)*big-u*.5]);
  spans.sort((p,q)=>p[0]-q[0]);let l=1e9,r=-1e9;for(const [p,q] of spans){if(p>r){if(r>l)run(l,r,y,3);l=p;r=q}else r=max(r,q)}if(r>l)run(l,r,y,3)
 }
 c.globalAlpha=1
}
function plane(c,x,y,time,near,...args){
 const W=c.canvas.width,H=c.canvas.height,CV=WindWorld.surface.CURVES;
 if(z>CV.shadowMaxAlt||!w){Kilimanjaro.plane(c,x,y,time,near,...args);return}
 const [pitch=0,roll=0,yaw=0,force=0,profile=0,pulse=0,zoom=1]=args,depth=18+z*2.1,gy=(mid+f*eye/depth)*H/h,k=min(W*.0032,H*.0057)*zoom;
 c.save();c.imageSmoothingEnabled=false;
 shadow(c,W,H,x,(gy-y)/k,depth);
 // Seeds and straw whirled up by the wing.
 const on=(1-sm(1,9,z))*(1-wet*.8);
 if(on>.02){const a=ink(0xf6dea0),b=ink(0xb87a3c),css=v=>`rgb(${v&255},${v>>8&255},${v>>16&255})`,A=css(a),B=css(b),px=max(1,R(H/h));for(let j=0;j<64;j++){const q=(t*(.8+rand(j+5)*.5)+rand(j))%1,d=18+(rand(j+9)-.5)*13,kk=f/d*H/h,xx=x-(q*15-1.5)*kk+sin(q*7+j)*kk*.3,yy=mid*H/h+(eye-.45-sin(q*PI)*(.3+rand(j+3)*1.0))*kk;c.globalAlpha=on*(1-q)*.9;c.fillStyle=j%3?A:B;c.fillRect(R(xx),R(yy),px*(j%4?1:2),px)}c.globalAlpha=1}
 Kilimanjaro.plane(c,x,y,time,near,...args);
 if(hasFront){fp.fill(0);for(let i=0;i<fp.length;i++)if(own[i])fp[i]=np[i];front.getContext('2d').putImageData(frontImg,0,0);c.drawImage(front,0,0,W,H)}
 c.restore()
}
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing
}
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
