/* Windillion · Ireland, the wild Atlantic coast.
   Shortened geography along the depth axis: clifftop pasture, a bay with stacks and arches,
   a belt of peninsulas with fields, bog and karst, the open sea with islands,
   the ragged west coast, the Irish midlands, the Irish Sea and Great Britain. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,lod,canvas,light,abgr,mixInk,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,hypot,PI}=Math;
const id='ireland',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.165*close(a);
const cameraEye=a=>a+2.1;

// ================================================================ sprites
const S=K.atlas();
// A tapering lock of wool, a blade of thatch or grass: root at x,y, tip hangs at lean,len.
function lock(g,c,x,y,len,lean,w,belly=0){
 g.fillStyle=c;g.beginPath();g.moveTo(x-w/2,y);
 g.quadraticCurveTo(x-w*.6+belly,y+len*.55,x+lean,y+len);g.quadraticCurveTo(x+w*.65+belly,y+len*.5,x+w/2,y);
 g.closePath();g.fill()
}
// Blackface mountain sheep in full fleece. 100 = height at the raised head, feet at y 0, faces +x.
// frame = pose + 32 * look. Poses: 0-3 grazing, 4-7 chewing, 8-15 gallop, 16-23 walking, 24 staring at the glider.
const WOOL=[
 ['5e5048','8f7d6c','bfae94','e2d6b8','fbf4e0'],
 ['4f4a4c','7d7773','a9a298','cfc9ba','efeadb'],
 ['241b1c','3f302d','5f4a40','856a56','ad9074']
].map(r=>r.map(c=>'#'+c));
const DYE=[null,['#34557f','#5a82b4'],['#8a3840','#bc5c60'],['#3a6e4a','#6a9c6c']];
const SHEEP_PAL='15141a 2a2932 4a4853 6e6a74 8d7146 c2a270 ecd6a4 e9c04a c98a86 '+WOOL.flat().concat(DYE.slice(1).flat()).map(c=>c.slice(1)).join(' ');
function horn(g,u,far){
 const p=[-2,-6, -4,-20,-22,-19,-21,-5, -20,5,-7,7,-4,-1];
 curve(g,'#4a4853',far?7:9,p);curve(g,far?'#8d7146':'#c2a270',far?4.6:6.4,p);
 if(!far){curve(g,'#ecd6a4',max(1.6,u*.8),[-3,-8,-5,-20,-20,-20,-21,-8]);
  [[-5,-14],[-10,-17],[-16,-16],[-21,-10],[-19,-1],[-13,3]].forEach(([x,y])=>line(g,'#8d7146',max(1,u*.45),[x-1.5,y-2.4,x+1.2,y+2.2]))}
}
function sheepHead(g,u,x,y,a,jaw,w,horned,ear,stare){
 g.save();g.translate(x,y);g.rotate(a);g.scale(1.14,1.14);
 if(horned)(g.save(),g.translate(4,-1),horn(g,u,true),g.restore());
 poly(g,'#15141a',[-1,-4,-13,-9+ear,-17,-5+ear,-8,1]);
 // long roman-nosed black face, grey bloom along the light side
 poly(g,'#15141a',[-9,-7,0,-10.5,9,-7.5,20,1,23,6,21,10.5+jaw,13,11+jaw,3,9,-7,7]);
 poly(g,'#2a2932',[-6,-7,1,-9.6,9,-6.6,19,1.6,17,5,7,1,-4,0]);
 poly(g,'#4a4853',[1,-8.6,8,-6.2,17,.8,14,1.4,6,-3]);
 poly(g,'#6e6a74',[17,1,21.6,5.4,20,7.4,16.6,4.6]);
 line(g,'#2a2932',max(1,u*.4),[13,8+jaw*.6,21,7.6+jaw*.6]);
 if(stare){oval(g,'#e9c04a',4,-3.6,max(1.9,u*.6),max(1.7,u*.55))}else oval(g,'#e9c04a',5,-3.8,max(1.5,u*.5),max(1.2,u*.45));
 oval(g,'#15141a',5.4,-3.6,max(.7,u*.28),max(.8,u*.3));
 poly(g,'#2a2932',[-3,-6,-14,-13+ear,-19,-9+ear,-9,-1]);line(g,'#c98a86',max(1,u*.4),[-7,-6,-14,-9.6+ear]);
 if(horned)horn(g,u,false);
 // forelock falling over the brow
 for(let i=0;i<6;i++)lock(g,w[[2,1,3,2,4,3][i]],-11+i*2.3,-11-(i%3)*.8,7+(i*5%4)*1.4-(i>3?2:0),1.5+(i%2)*1.4,4);
 g.restore()
}
S.define('sheep',{w:152,h:124,ox:74,oy:116,pal:SHEEP_PAL,solid:.36,draw(g,f,u){
 const look=F(f/32),pose=f&31,w=WOOL[look%3],dye=DYE[F(look/3)%4],horned=F(look/12)%2===1;
 const run=pose>=8&&pose<16,walk=pose>=16&&pose<24,ph=(pose&7)/8*PI*2,c=cos(ph),s=sin(ph);
 const bob=run?-5*max(0,s)-3:walk?-abs(s)*1.4:0,tilt=run?.075*c:0,r=i=>rand(i*17+look*301+9);
 const leg=(x,sw,lift,far)=>{
  const k=far?'#15141a':'#2a2932',fx=x+sw,kx=x+sw*.42+(lift?3:0);
  line(g,k,max(6,u*1.5),[x,-34+bob,kx,-17-lift*.6]);line(g,k,max(4.4,u*1.25),[kx,-17-lift*.6,fx,-2-lift]);
  if(!far)line(g,'#4a4853',max(1,u*.5),[kx-1.4,-17-lift*.6,fx-1.4,-5-lift]);
  line(g,'#15141a',max(4.6,u*1.2),[fx,-1.6-lift,fx+3,-1.4-lift])
 };
 const gait=(p,amp,h)=>[sin(ph+p)*amp,max(0,cos(ph+p))*h];
 if(run){for(const [x,p,far] of [[-28,2.7,1],[24,.5,1],[-24,2.2,0],[29,0,0]]){const q=gait(p,25,17);leg(x,q[0],q[1],far)}}
 else if(walk){for(const [x,p,far] of [[-26,2.6,1],[22,5.7,1],[-23,0,0],[27,3.1,0]]){const q=gait(p,9,6);leg(x,q[0],q[1],far)}}
 else for(const [x,d,far] of [[-29,3,1],[20,3,1],[-22,-2,0],[27,-1,0]])leg(x,d,0,far);
 g.save();g.translate(0,bob);g.rotate(tilt);
 const top=x=>-79+((x+3)/45)**2*15+3*sin(x*.16+look),end=[-47,40];
 // dark hollow of the fleece, then eight overlapping curtains of locks from belly to spine
 oval(g,w[0],-4,-50,44,26);oval(g,w[1],-6,-56,41,22);
 // tail
 for(let i=0;i<4;i++)lock(g,w[[1,2,0,3][i]],-44+i*2,-68+i*2,34-i*3,-6+i*2-(run?12:0),7);
 const sway=x=>run?-9-4*sin(ph+x*.09):walk?-2+2*sin(ph+x*.1):1.4*sin((pose&3)*PI/2+x*.12);
 for(let j=0;j<8;j++){
  const q=j/7;
  for(let i=0;i<17;i++){
   const e=j*37+i,x=mix(end[0],end[1],(i+.5*(j&1)+r(e)*.7)/17.4),edge=1-abs((x+4)/50)**2.6,y=top(x)+(1-q)*43*edge+r(e+90)*3;
   const len=(j<2?25:21)+r(e+50)*9-(j>6?5:0),lean=sway(x)+(r(e+130)-.5)*6+(x+4)*.05;
   const l=.5+q*3.1-(x+4)*.012+(r(e+170)-.5)*1.5,t=max(0,min(4,R(l)));
   const dyed=dye&&j>4&&x>-33&&x<-7&&r(e+210)>.12;
   lock(g,w[max(0,t-2)],x+1.8,y+.8,len+2,lean+1,6.6);
   lock(g,dyed?dye[t>2?1:0]:w[t],x,y,len,lean,4.7,(r(e+230)-.5)*2)
  }
 }
 // parting along the spine
 for(let i=0;i<13;i++){const x=-42+i*6.6;lock(g,w[i%3?4:3],x,top(x)-1.5,11+r(i+400)*5,(i&1?-4:4)+sway(x)*.6,5)}
 // neck and ruff
 const g0=pose<4,chew=pose>=4&&pose<8;
 const hx=g0?57+[0,1,3,1][pose]:run?56:walk?55:pose===24?47:51,hy=g0?-13-[0,1,0,2][pose]:run?-66+c*3:walk?-62:pose===24?-88:-82,ha=g0?1.02+[0,.05,-.06,.03][pose]:run?.12:walk?.45:pose===24?.1:.38;
 const nx=v=>mix(27,hx-9,v),ny=v=>g0?mix(-66,hy-7,v**1.35):mix(-64,hy+1,v);
 for(let i=0;i<9;i++){const v=i/8;oval(g,w[1],nx(v),ny(v)+7,mix(14,8,v),mix(16,9,v))}
 for(let j=0;j<6;j++)for(let i=-2;i<9;i++){const v=i/8,e=540+j*20+i,rad=mix(16,9,v),o=(j/5-.5)*-2*rad,x=nx(v)+(g0?-o*.62:(r(e)-.5)*4)+(r(e+3)-.5)*4,y=ny(v)+(g0?o*.55:o)-4,t=max(0,min(4,R(.7+j*.62+(r(e+9)-.5)*1.9)));
  lock(g,w[max(0,t-1)],x+1.6,y+1,mix(22,13,v),sway(x)+(g0?-4:0),6);lock(g,w[t],x,y,mix(19,11,v)+r(e+5)*6,sway(x)+(r(e+7)-.5)*5+(g0?-5:0),4.6)}
 sheepHead(g,u,hx,hy,ha,chew?[0,2.4,3.4,1][pose&3]:0,w,horned,chew?[0,0,2,0][pose&3]:run?3:0,pose===24);
 g.restore()
}});
// Lamb. 0-7 bouncing, 8 standing, 9 looking up.
S.define('lamb',{w:128,h:140,ox:62,oy:132,pal:'15141a 2a2932 4a4853 e9c04a c98a86 6e5f58 a39482 cfc3a8 eee6cc fffaf0',solid:.36,draw(g,f,u){
 const hop=f<8,ph=(f&7)/8*PI*2,up=hop?max(0,sin(ph))*30:0,a=hop?-cos(ph)*.24:0,st=hop&&up>2;
 g.save();g.translate(0,-up);g.rotate(a);
 const leg=(x,fx,fy,far)=>{line(g,far?'#15141a':'#2a2932',max(6,u*1.3),[x,-40,(x+fx)/2+2,(fy-40)/2,fx,fy-2]);if(!far)line(g,'#4a4853',max(1,u*.4),[(x+fx)/2,(fy-40)/2,fx-1,fy-6])};
 if(st){leg(-20,-34,-4,1);leg(18,33,-12,1);leg(-16,-28,-1,0);leg(22,38,-7,0)}else{leg(-20,-17,0,1);leg(18,21,0,1);leg(-15,-19,0,0);leg(23,24,0,0)}
 for(let i=0;i<5;i++)lock(g,['#6e5f58','#a39482','#cfc3a8','#eee6cc','#cfc3a8'][i],-29-i,-62+i*2,20,-8-i,6);
 oval(g,'#6e5f58',-1,-50,32,20);oval(g,'#a39482',-2,-53,31,18);oval(g,'#cfc3a8',-3,-56,29,15);
 for(let j=0;j<4;j++)for(let i=0;i<10;i++){const e=j*13+i+f*0,x=-29+i*6+(j&1)*3,y=-42-j*8+rand(e)*3-(1-((x)/34)**2)*3;lock(g,['#a39482','#cfc3a8','#eee6cc','#fffaf0'][min(3,max(0,j+(rand(e+40)>.7?-1:0)))],x,y,10+rand(e+9)*5,rand(e+5)*4-2,6)}
 oval(g,'#a39482',25,-66,11,15,-.5);oval(g,'#eee6cc',23,-70,10,13,-.5);
 const hy=f===9?-94:-88;poly(g,'#15141a',[27,hy+2,14,hy-3,10,hy+3,24,hy+9]);
 poly(g,'#15141a',[24,hy-8,36,hy-9,50,hy+5,51,hy+11,42,hy+14,28,hy+10]);poly(g,'#2a2932',[28,hy-7,36,hy-7.6,48,hy+5,40,hy+5]);poly(g,'#4a4853',[35,hy-7,48,hy+4,43,hy+3]);
 oval(g,'#e9c04a',37,hy-1,max(1.6,u*.5),max(1.6,u*.5));oval(g,'#15141a',37.6,hy-1,max(.8,u*.3),max(.9,u*.3));
 poly(g,'#2a2932',[27,hy-3,12,hy-9,7,hy-3,22,hy+4]);line(g,'#c98a86',max(1,u*.4),[23,hy-1,13,hy-4]);
 for(let i=0;i<5;i++)lock(g,i&1?'#fffaf0':'#eee6cc',24+i*3,hy-11,8,2,5);
 g.restore()
}});
// Border collie. 0-5 flat-out run, 6-7 creeping, 8 lying in wait.
S.define('collie',{w:176,h:112,ox:86,oy:106,pal:'0f1016 22242e 3c404d 5d6373 b9b4aa e4dfd3 fffcf2 9a5a34 d8455a e6c25a',solid:.36,draw(g,f,u){
 const run=f<6,ph=(f%6)/6*PI*2,s=sin(ph),c=cos(ph),low=run?0:f===8?24:15,by=(run?-54-5*max(0,s):-48)+low;
 const leg=(x,y,sw,lift,far)=>{const fx=x+sw,k=far?'#0f1016':'#22242e';line(g,k,max(8,u*1.7),[x,y,x+sw*.35,(y-lift)/2]);line(g,far?'#b9b4aa':'#fffcf2',max(5.4,u*1.4),[x+sw*.35,(y-lift)/2,fx,-3-lift,fx+5,-2.6-lift])};
 const L=run?[[-34,sin(ph+2.8)*36,max(0,cos(ph+2.8))*14,1],[30,sin(ph+.5)*36,max(0,cos(ph+.5))*14,1],[-30,sin(ph+2.3)*36,max(0,cos(ph+2.3))*14,0],[34,sin(ph)*36,max(0,cos(ph))*14,0]]:f===8?[[-30,16,0,1],[28,26,0,1],[-26,14,0,0],[32,28,0,0]]:[[-32,f===6?12:-8,0,1],[28,f===6?-8:14,0,1],[-28,f===6?-10:10,0,0],[32,f===6?16:-4,0,0]];
 L.filter(q=>q[3]).forEach(q=>leg(q[0],by+6,q[1],q[2],1));
 // plume of a tail with a white tip
 for(let i=0;i<8;i++){const v=i/7;lock(g,i>5?'#fffcf2':i&1?'#22242e':'#0f1016',-42-v*28,by-9+v*(run?-4:14),14,-9+(i&1)*3,9)}
 oval(g,'#0f1016',-6,by,44,16,run?-.05*c:0);oval(g,'#22242e',-8,by-3,40,12);oval(g,'#3c404d',-12,by-8,30,5);line(g,'#5d6373',max(1.4,u*.6),[-32,by-12,6,by-13]);
 for(let i=0;i<11;i++)lock(g,i%3?'#0f1016':'#22242e',-38+i*6,by+6,15+rand(i)*8,-7,7);
 for(let i=0;i<7;i++)lock(g,i&1?'#e4dfd3':'#fffcf2',20+i*3.6,by-15+i*1.6,25-i*2,-5,7);
 L.filter(q=>!q[3]).forEach(q=>leg(q[0],by+5,q[1],q[2],0));
 const hx=53,hy=by-(run?16:7);
 oval(g,'#fffcf2',42,by-10,10,12,.5);poly(g,'#0f1016',[hx-10,hy-9,hx-9,hy-20,hx-2,hy-12,hx+3,hy-20,hx+6,hy-9]);
 oval(g,'#22242e',hx-1,hy-3,12,10);poly(g,'#fffcf2',[hx+3,hy-9,hx+9,hy-6,hx+23,hy+2,hx+22,hy+7,hx+8,hy+6]);poly(g,'#e4dfd3',[hx+8,hy+3,hx+22,hy+4,hx+21,hy+7,hx+7,hy+7]);
 oval(g,'#0f1016',hx+23,hy+2,2.6,2.4);oval(g,'#9a5a34',hx+6,hy-3,max(1.6,u*.5),max(1.6,u*.5));if(run)poly(g,'#d8455a',[hx+12,hy+7,hx+18,hy+7,hx+13,hy+13]);
}});
// Shaggy donkey: 0-1 grazing, 2 ears up, 3 ears back.
S.define('donkey',{w:146,h:146,ox:66,oy:140,pal:'1c1719 3a3032 5b4e4b 7f7069 a59689 c9bcab efe7d8 c98a86',solid:.36,draw(g,f,u){
 const G=f<2,leg=(x,d,far)=>{line(g,far?'#3a3032':'#5b4e4b',max(8,u*1.7),[x,-46,x-1,-24]);line(g,far?'#3a3032':'#7f7069',max(5.6,u*1.4),[x-1,-24,x+d,-4]);poly(g,'#1c1719',[x+d-4,-6,x+d+4,-6,x+d+6,0,x+d-5,0])};
 leg(-30,2,1);leg(22,2,1);
 curve(g,'#3a3032',4,[-41,-70,-50,-62,-49,-48,-47,-38]);for(let i=0;i<4;i++)lock(g,'#1c1719',-49+i*1.6,-42,18,-2+i,4);
 oval(g,'#5b4e4b',-5,-60,40,21);oval(g,'#7f7069',-6,-64,38,17);oval(g,'#a59689',-10,-70,29,9);oval(g,'#c9bcab',-2,-45,27,6);
 for(let j=0;j<3;j++)for(let i=0;i<14;i++)lock(g,['#5b4e4b','#7f7069','#a59689'][j]+'',-38+i*5.2+j*2,-50-j*10,12+rand(i+j*9)*6,-2+rand(i)*4,5);
 line(g,'#1c1719',max(2,u*.8),[-40,-74,-6,-80,14,-80]);line(g,'#1c1719',max(2.4,u*.8),[13,-80,16,-56]);
 leg(-24,-2,0);leg(28,0,0);
 const hx=G?56:47,hy=G?-18-f*3:-96,a=G?1.05:.55;
 poly(g,'#5b4e4b',[8,-78,24,-82,hx-4,hy-10,hx+4,hy+4,30,-46]);poly(g,'#7f7069',[10,-78,24,-81,hx-5,hy-9,hx-3,hy+1,24,-54]);
 for(let i=0;i<9;i++){const v=i/8;lock(g,i&1?'#1c1719':'#3a3032',mix(12,hx-7,v),mix(-84,hy-13,v),12,-5,5)}
 g.save();g.translate(hx,hy);g.rotate(a);const e=f===3?-.7:f===2?.1:-.2;
 for(const q of [1,0]){g.save();g.translate(-4+q*2,-7);g.rotate(e-.5-q*.22);poly(g,q?'#3a3032':'#5b4e4b',[-4,2,-6,-18,-1,-31,4,-18,4,2]);if(!q)poly(g,'#c9bcab',[-2,0,-3,-17,-.6,-25,1.6,-16,1.6,0]);g.restore()}
 poly(g,'#5b4e4b',[-11,-8,2,-11,13,-7,27,1,28,9,12,12,-6,9]);poly(g,'#7f7069',[-7,-8,2,-10,12,-6,24,1,10,4,-4,1]);poly(g,'#efe7d8',[18,-3,27,1,29,8,24,11,16,9]);oval(g,'#efe7d8',5,-3,4.6,3.6);oval(g,'#1c1719',5.4,-3,max(1.6,u*.5),max(1.7,u*.5));oval(g,'#3a3032',26,4,1.6,1.4);
 for(let i=0;i<4;i++)lock(g,i&1?'#3a3032':'#5b4e4b',-6+i*3,-11,12,3,4.4);g.restore()
}});
// Shepherd with flat cap, waxed coat and crook, eight steps.
S.define('shepherd',{w:86,h:116,ox:38,oy:110,pal:'16171a 2c3322 47523a 66744c 8a9a62 3b332e 5d5348 c98f6c e8b792 b9b4aa ece4d2 6b4a2c a87c48 a93644 7d8792',draw(g,f,u){
 const ph=(f&7)/8*PI*2,s=sin(ph)*9,k=max(8.6,u*1.6);
 line(g,'#3b332e',k,[3,-48,3-s*.5,-26,3-s,-9]);poly(g,'#16171a',[-3-s,-18,9-s,-18,9-s,-4,15-s,-1,15-s,0,-3-s,0]);
 line(g,'#5d5348',k,[-2,-48,-2+s*.5,-26,-2+s,-9]);poly(g,'#2c3322',[-8+s,-18,4+s,-18,4+s,-4,10+s,-1,10+s,0,-8+s,0]);line(g,'#66744c',max(1,u*.5),[-6+s,-16,-6+s,-3]);
 line(g,'#6b4a2c',max(3,u*.9),[27+s*.5,0,24+s*.4,-78]);curve(g,'#a87c48',max(2.6,u*.8),[24+s*.4,-76,23+s*.4,-92,36+s*.4,-92,34+s*.4,-80]);
 poly(g,'#2c3322',[-13,-36,-13,-72,-7,-83,9,-83,14,-72,15,-36,8,-34]);poly(g,'#47523a',[-12,-37,-12,-72,-6,-82,5,-82,7,-70,6,-36]);poly(g,'#66744c',[-11,-44,-11,-71,-6,-80,-1,-80,-3,-68,-4,-42]);line(g,'#8a9a62',max(1,u*.45),[-10,-50,-10,-70,-6,-79]);
 line(g,'#2c3322',max(7,u*1.4),[9,-77,17,-62,24+s*.4,-60]);line(g,'#47523a',max(4.4,u),[8,-77,16,-62,22+s*.4,-60]);oval(g,'#e8b792',25+s*.4,-60,3.4,3.4);
 poly(g,'#a93644',[-5,-84,8,-84,7,-79,-4,-79]);oval(g,'#c98f6c',3,-92,8,9);oval(g,'#e8b792',2,-93,6.6,7);poly(g,'#ece4d2',[1,-90,11,-91,10,-84,4,-82]);oval(g,'#16171a',7,-94,max(.9,u*.3),max(.9,u*.35));
 poly(g,'#3b332e',[-8,-97,-6,-104,4,-106,12,-101,17,-97,8,-97]);poly(g,'#7d8792',[-6,-99,-4,-103.6,4,-105,10,-101,2,-100])
}});
// Vintage tractor with a load of hay; 100 = 3.2 m. Four wheel positions.
S.define('tractor',{w:232,h:104,ox:142,oy:98,pal:'14151a 2b2d34 4a4d56 787d86 7a1f24 a82d30 d4493f f0806a e8e0cc c9a040 e8c868 f8e6a0 9a7430 5d4326 8a653a 3f4e6a 5d7298 e8b792 3b332e ffe9a0',draw(g,f,u){
 const wheel=(x,r,rim)=>{const y=-r;oval(g,'#14151a',x,y,r,r);for(let i=0;i<14;i++){const a=i/14*PI*2+f/4*PI*2/14;line(g,'#2b2d34',max(2,u*.7),[x+cos(a)*r*.84,y+sin(a)*r*.84,x+cos(a+.16)*r*.98,y+sin(a+.16)*r*.98])}oval(g,'#4a4d56',x,y,r*.68,r*.68);oval(g,rim,x,y,r*.58,r*.58);oval(g,'#7a1f24',x+r*.06,y+r*.08,r*.42,r*.42);for(let i=0;i<5;i++){const a=i/5*PI*2+f*.32;line(g,rim,max(2,u*.6),[x,y,x+cos(a)*r*.5,y+sin(a)*r*.5])}oval(g,'#e8e0cc',x,y,r*.12,r*.12)};
 // cart
 line(g,'#2b2d34',4,[-60,-20,-34,-22]);box(g,'#5d4326',-132,-28,76,7);box(g,'#8a653a',-132,-28,76,3);
 poly(g,'#9a7430',[-134,-28,-138,-54,-124,-72,-96,-78,-66,-72,-52,-52,-56,-28]);poly(g,'#c9a040',[-131,-32,-134,-54,-121,-70,-96,-75,-74,-70,-70,-48,-84,-34]);
 for(let i=0;i<46;i++){const x=-132+rand(i)*74,y=-70+rand(i+60)*34+abs(x+96)*.16;lock(g,['#9a7430','#c9a040','#e8c868','#f8e6a0'][F(rand(i+7)*(x<-90?4:3))],x,y,12+rand(i+3)*8,rand(i+5)*12-7,3.4)}
 for(const x of [-130,-108,-84,-60])line(g,'#5d4326',max(2,u*.6),[x,-28,x-1,-48]);
 wheel(-96,15,'#c9a040');
 // tractor
 poly(g,'#2b2d34',[-20,-22,62,-22,66,-32,-20,-36]);
 poly(g,'#7a1f24',[14,-32,14,-58,64,-54,70,-48,70,-28,14,-28]);poly(g,'#a82d30',[14,-38,14,-58,64,-54,69,-48,69,-36]);poly(g,'#d4493f',[14,-48,14,-58,64,-54,68,-49]);line(g,'#f0806a',max(1.4,u*.6),[16,-57,62,-53.4]);
 for(let i=0;i<5;i++)line(g,'#4a4d56',max(1.4,u*.5),[24+i*7,-44,24+i*7,-32]);box(g,'#787d86',66,-50,4,20);oval(g,'#ffe9a0',68,-40,3.2,3.6);
 line(g,'#2b2d34',max(3,u*.9),[44,-54,44,-84]);line(g,'#787d86',max(1.2,u*.5),[43,-56,43,-80]);
 // driver
 line(g,'#3f4e6a',9,[-14,-46,2,-46,6,-32]);poly(g,'#3f4e6a',[-24,-44,-25,-68,-18,-76,-8,-76,-4,-66,-6,-44]);poly(g,'#5d7298',[-23,-46,-23,-67,-17,-74,-12,-74,-14,-60,-14,-46]);line(g,'#5d7298',6,[-9,-70,2,-60,10,-60]);
 oval(g,'#e8b792',-10,-84,6.6,7.4);poly(g,'#3b332e',[-18,-87,-16,-94,-7,-95,-1,-88,2,-86,-8,-87]);
 line(g,'#14151a',max(2,u*.7),[14,-56,8,-64]);line(g,'#14151a',max(2,u*.7),[4,-61,13,-67]);
 poly(g,'#7a1f24',[-46,-34,-42,-50,-26,-58,-8,-52,-2,-34,-10,-36,-20,-46,-32,-46,-40,-34]);poly(g,'#d4493f',[-44,-38,-40,-50,-26,-57,-12,-52,-14,-49,-27,-53,-38,-47]);
 wheel(-22,26,'#e8c868');wheel(56,15,'#e8c868')
}});
// Puffin: 0-1 looking about, 2 wings out.
S.define('puffin',{w:96,h:112,ox:46,oy:108,pal:'101218 262a35 454c5c b9bcc0 e9e8e2 ffffff e8622c ffa53c f4d468 5a6a86',draw(g,f,u){
 line(g,'#e8622c',max(6,u*1.2),[-6,-16,-6,-2,2,-2]);line(g,'#e8622c',max(6,u*1.2),[7,-16,8,-2,16,-2]);
 poly(g,'#101218',[-22,-30,-34,-12,-24,-14,-12,-22]);oval(g,'#101218',-3,-42,20,30,.12);oval(g,'#e9e8e2',7,-40,14,26,.1);oval(g,'#ffffff',5,-42,9,21,.1);
 if(f===2){poly(g,'#101218',[-10,-62,-44,-84,-46,-66,-26,-44,-8,-38]);poly(g,'#262a35',[-10,-60,-40,-79,-30,-56,-10,-44]);poly(g,'#101218',[10,-62,38,-86,44,-68,26,-46,12,-42])}else{poly(g,'#262a35',[-14,-64,-22,-44,-20,-24,-8,-20,-4,-40]);line(g,'#454c5c',max(1.4,u*.5),[-15,-58,-19,-40,-17,-28])}
 oval(g,'#101218',3,-80,17,17);oval(g,'#e9e8e2',7,-79,12,11.5);oval(g,'#b9bcc0',3,-75,7,6);poly(g,'#101218',[-10,-94,6,-98,16,-90,4,-89]);
 const x=f===1?2:0;poly(g,'#5a6a86',[16+x,-90,23+x,-88,22+x,-70,16+x,-70]);poly(g,'#f4d468',[21+x,-89,25+x,-87,24+x,-71,21+x,-70]);poly(g,'#e8622c',[24+x,-88,34+x,-82,37+x,-74,24+x,-71]);line(g,'#ffa53c',max(1.4,u*.5),[27+x,-85,29+x,-74]);oval(g,'#101218',9,-82,max(2.2,u*.6),max(2.4,u*.6));oval(g,'#e8622c',9,-86,3.6,1.6)
}});
// Gannet: eight wing beats, 8 gliding, 9 plunging. 100 = wing span.
S.define('gannet',{w:124,h:112,ox:60,oy:60,pal:'16181f 3a3e4a 8f9aa8 c3ccd4 e8edee ffffff e6b84a f6d67a 7a90a8',solid:.32,draw(g,f,u){
 if(f===9){poly(g,'#ffffff',[-6,-34,6,-34,8,10,0,34,-7,10]);poly(g,'#c3ccd4',[2,-34,6,-34,8,10,0,34]);poly(g,'#e8edee',[-5,-20,-15,-42,-9,-48,2,-26]);poly(g,'#16181f',[-14,-38,-16,-56,-8,-46]);poly(g,'#c3ccd4',[5,-22,14,-42,9,-48,1,-28]);poly(g,'#16181f',[13,-39,15,-56,8,-46]);oval(g,'#f6d67a',0,22,5,8);poly(g,'#7a90a8',[-3,28,3,28,0,42]);return}
 const a=f/8*PI*2,l=f===8?.18:sin(a),k=f===8?.3:cos(a);
 const wing=far=>{const o=far?5:0,ex=-3-4*k+o,ey=-l*17-3,tx=-12-10*k+o,ty=-l*44+4*k;
  poly(g,far?'#8f9aa8':'#e8edee',[9+o,-3,ex+8,ey-1,tx+7,ty,tx-4,ty+3,ex-9,ey+4,-11+o,0]);if(!far)poly(g,'#ffffff',[8,-3,ex+7,ey-1,tx+7,ty+1,ex,ey+1,-3,-1]);
  poly(g,'#16181f',[mix(ex,tx,.55)+7,mix(ey,ty,.55),tx+7,ty-1,tx-11,ty+3,mix(ex,tx,.55)-6,mix(ey,ty,.55)+4]);if(!far)line(g,'#3a3e4a',max(1,u*.4),[mix(ex,tx,.6)+5,mix(ey,ty,.6)+1,tx+3,ty+1])};
 wing(true);poly(g,'#e8edee',[-20,-2,-42,1,-20,5]);poly(g,'#c3ccd4',[-18,2,-40,2,-20,6]);oval(g,'#c3ccd4',0,2,24,6.4);oval(g,'#ffffff',0,0,24,5.6);oval(g,'#e8edee',20,-1,12,4.6);oval(g,'#e6b84a',29,-1,7.4,4.6);oval(g,'#f6d67a',28,-2,6,3);poly(g,'#7a90a8',[34,-4,48,.6,34,2.6]);oval(g,'#16181f',32,-2,max(1,u*.35),max(1,u*.35));wing(false)
}});
// Weathered stone: outline is clipped, then laid in courses of strata with a lit left face.
const STONE=['#23262d','#3a3f48','#565d66','#747b81','#959b9b','#b9bcb3','#dcdcce'];
function strata(g,u,seed,outline,x0,x1,y0,y1,step=5,turf=true){
 const r=i=>rand(i*13+seed*771);
 g.save();g.beginPath();for(let i=0;i<outline.length;i+=2)i?g.lineTo(outline[i],outline[i+1]):g.moveTo(outline[i],outline[i+1]);g.closePath();g.clip('evenodd');
 box(g,STONE[2],x0,y0,x1-x0,y1-y0);
 let y=y1,i=0;
 while(y>y0){
  const hgt=step*(.55+r(i)*.9),shift=(r(i+300)-.5)*8,t=turf?1+F(r(i+100)*4):3+F(r(i+100)*2),w=x1-x0;
  const p=[],q=[];for(let k=0;k<=8;k++){const x=x0+w*k/8,v=sin(k*1.1+seed+i*.13)*step*.35;p.push(x,y+v);q.unshift(x,y-hgt+v)}const z=[];for(let k=0;k<q.length;k+=2)z.push(q[k],q[k+1]);
  poly(g,STONE[t],p.concat(z));
  // broken blocks: lit fronts on the left, shaded returns on the right
  let x=x0+shift;while(x<x1){const b=step*(turf?3+r(i*31+R(x))*8:1.1+r(i*31+R(x))*3.4),s=(x-x0)/w,l=t+(s<.34?1:s>.66?-1:0)+(r(i*17+R(x*3))>.66?1:0);box(g,STONE[max(0,min(6,l))],x,y-hgt,b-.8,hgt*.86);if(s<.6)box(g,STONE[max(0,min(6,l+1))],x,y-hgt,b*(turf?.8:.55),max(.8,u*.4));x+=b}
  line(g,STONE[r(i+500)>.7?1:2],max(.8,u*(r(i+520)>.7?.7:.35)),[x0,y-hgt,x0+w*.5,y-hgt+sin(seed+i)*1.4,x1,y-hgt]);
  y-=hgt;i++
 }
 for(let k=0;k<3;k++){const x=x0+(x1-x0)*(.1+r(k+700)*.85),a=y0+(y1-y0)*r(k+720)*.6,b=a+(y1-y0)*(.2+r(k+740)*.5);line(g,STONE[1],max(1.1,u*(.5+r(k+760)*.7)),[x,a,x+(r(k)-.5)*5,(a+b)/2,x+(r(k+9)-.5)*7,b])}
 g.restore();
 if(turf){for(let k=0;k<outline.length-2;k+=2){const ax=outline[k],ay=outline[k+1],bx=outline[k+2],by=outline[k+3];if(bx<=ax||abs(by-ay)>abs(bx-ax)*1.3||ay>y0+(y1-y0)*.62)continue;const m=max(1,F((bx-ax)/2.6));for(let j=0;j<=m;j++){const v=j/m,x=mix(ax,bx,v);lock(g,['#32502e','#4d7038','#6f9046','#9bb060'][F(r(k*9+j)*4)],x,mix(ay,by,v)-2.4,7+r(k+j*5)*6,r(j)*2-1,4)}}}
}
const ROCKPAL=STONE.map(c=>c.slice(1)).join(' ')+' 32502e 4d7038 6f9046 9bb060 33373f f6f4e8 4a4a2e 6b6a3a e88aa8 1c2a30 c9d8a0';
// Breaks an outline into ledges, notches and overhangs.
function crag(o,seed,amt=3){
 const p=[];
 for(let i=0;i<o.length-2;i+=2){
  const [ax,ay,bx,by]=[o[i],o[i+1],o[i+2],o[i+3]],len=hypot(bx-ax,by-ay),m=max(1,R(len/7)),steep=abs(by-ay)>abs(bx-ax);
  p.push(ax,ay);
  for(let j=1;j<m;j++){const v=j/m,q=(rand(i*31+j*7+seed*131)-.5)*2*amt,x=mix(ax,bx,v),y=mix(ay,by,v);if(steep){const x2=x+q;p.push(x2,y+1.6,x2+(q>0?-1:1)*amt*.7,y-1.6)}else p.push(x-2,y+q,x+1.6,y+q*.2)}
 }
 p.push(o.at(-2),o.at(-1));return p
}
// Faces turned towards and away from the light, split by clefts that run up from the sea.
function facets(g,u,seed,x0,x1,y0,y1,m){
 g.save();g.globalCompositeOperation='source-atop';let x=x0;
 for(let i=0;i<m;i++){
  const v=(i+.5)/m,b=x+(x1-x0)/m*(.6+.8*rand(seed*7+i)),a=[],c=[];for(let k=0;k<=9;k++){const y=mix(y1,y0,k/9);a.push(x+(rand(seed+i*19+k)-.5)*7+k*.7,y);c.unshift(b+(rand(seed+i*19+19+k)-.5)*7+k*.7,y)}
  const q=[];for(let k=0;k<c.length;k+=2)q.push(c[k],c[k+1]);
  g.fillStyle=v<.36?'rgba(244,240,222,.26)':v<.58?(i&1?'rgba(30,34,44,.16)':'rgba(236,232,214,.10)'):'rgba(20,24,36,'+(i&1?.52:.34)+')';
  g.beginPath();const z=a.concat(q);for(let k=0;k<z.length;k+=2)k?g.lineTo(z[k],z[k+1]):g.moveTo(z[k],z[k+1]);g.closePath();g.fill();x=b
 }
 for(let i=0;i<3+m/2;i++){const cx=x0+(x1-x0)*(.12+.8*rand(seed*3+i)),top=mix(y1,y0,.35+.55*rand(seed*5+i)),wd=1.6+rand(seed+i*3)*3.4;poly(g,'#33373f',[cx-wd,y1,cx-wd*.5,mix(y1,top,.5),cx+1.5,top,cx+wd*.7,mix(y1,top,.55),cx+wd,y1]);line(g,'#959b9b',max(.8,u*.4),[cx-wd-1,y1,cx-wd*.5-1,mix(y1,top,.5),cx+.4,top])}
 for(let i=0;i<9;i++){const y=mix(y1,y0,rand(seed*11+i)),a=x0+(x1-x0)*rand(seed*13+i)*.7,l=8+rand(seed*17+i)*22;line(g,'#dcdcce',max(1,u*.5),[a,y,a+l,y-1]);line(g,'#3a3f48',max(1.2,u*.7),[a+1,y+1.8,a+l,y+1.2])}
 g.restore()
}
// Sea stacks, 100 = height, four silhouettes.
S.define('stack',{w:120,h:124,ox:58,oy:116,pal:ROCKPAL,draw(g,f,u){
 const O=[[-30,4,-27,-24,-31,-48,-22,-72,-19,-98,-10,-106,8,-104,15,-92,14,-66,24,-44,22,-20,31,4],[-22,4,-19,-30,-13,-58,-15,-84,-7,-99,3,-96,8,-80,6,-52,16,-26,20,4],[-48,4,-44,-22,-36,-40,-34,-62,-24,-70,-2,-74,16,-68,26,-58,30,-34,42,-18,48,4],[-34,4,-24,-22,-26,-52,-14,-78,-18,-100,-6,-108,2,-88,6,-66,14,-84,22,-80,24,-52,20,-30,34,4]][f&3],w=[31,22,48,34][f&3];
 strata(g,u,f+3,crag(O,f+5,3.4),-56,56,-114,6,4.2);facets(g,u,f*17+3,-w,w,-100,4,f===2?7:5);
 // ledges white with guano and nesting birds
 g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<22;i++){const a=rand(i+f*50),y=-96+rand(i+20+f)*66,x=-18+a*32;if(i%2)line(g,'#f6f4e8',max(1,u*.5),[x,y,x+3+a*5,y]);else line(g,'#f6f4e8',max(.9,u*.4),[x,y,x+.6,y+4+a*6])}
 g.globalCompositeOperation='source-atop';box(g,'#4a4a2e',-60,-8,120,14);box(g,'#1c2a30',-60,-3,120,10);for(let i=0;i<14;i++)lock(g,i&1?'#6b6a3a':'#4a4a2e',-46+i*7,-13,9,1,6);g.restore()
}});
// Natural arch, 100 = height; the opening shows real sea behind.
S.define('arch',{w:236,h:120,ox:118,oy:112,pal:ROCKPAL,draw(g,f,u){
 const O=f&1?[-104,4,-98,-40,-88,-78,-70,-92,-30,-98,10,-90,46,-92,70,-80,78,-50,88,-30,94,4,54,4,50,-22,40,-44,24,-56,6,-52,-6,-34,-10,4]:[-96,4,-92,-26,-80,-46,-76,-74,-52,-88,-12,-86,30,-98,72,-94,92,-74,96,-36,106,4,34,4,30,-26,18,-50,-4,-60,-24,-52,-38,-30,-42,4];
 strata(g,u,f+11,crag(O,f+9,3.2),-112,114,-108,6,4.4);facets(g,u,f*23+7,-100,102,-96,4,11);
 // shaded inner side of the vault
 const V=f&1?[-10,4,-6,-34,6,-52,24,-56,28,-51,12,-46,2,-30,0,4]:[-42,4,-38,-30,-24,-52,-4,-60,0,-55,-18,-46,-29,-28,-31,4];poly(g,'#23262d',V);
 g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<26;i++){const x=-84+rand(i+f*9)*160,y=-84+rand(i+40)*26;line(g,'#f6f4e8',max(.9,u*.45),[x,y,x+(i&1?5:.6),y+(i&1?0:6)])}
 box(g,'#4a4a2e',-120,-8,240,14);box(g,'#1c2a30',-120,-3,240,10);g.restore()
}});
// Ringed high cross with carved panels, 100 = height.
const RUIN=ROCKPAL+' 6d6250 938770 b8ac90 d8ceb2';
S.define('cross',{w:80,h:112,ox:40,oy:106,pal:RUIN,draw(g,f,u){
 const p=max(1,u*.45);
 poly(g,STONE[1],[-20,2,-16,-15,16,-15,20,2]);poly(g,STONE[3],[-19,1,-15,-14,6,-14,8,1]);line(g,STONE[5],p,[-15,-14,14,-14]);
 g.lineWidth=7;g.strokeStyle=STONE[1];g.beginPath();g.ellipse(1.4,-73,19,19,0,0,PI*2);g.stroke();g.lineWidth=5;g.strokeStyle=STONE[3];g.beginPath();g.ellipse(0,-73,19,19,0,0,PI*2);g.stroke();g.lineWidth=max(1.4,u*.5);g.strokeStyle=STONE[5];g.beginPath();g.ellipse(-.6,-73.6,20.6,20.6,0,PI*.8,PI*1.75);g.stroke();
 poly(g,STONE[1],[-9,-14,-7,-62,-28,-64,-28,-82,-8,-82,-9,-96,-4,-102,6,-102,11,-96,10,-82,30,-82,30,-64,9,-62,12,-14]);
 poly(g,STONE[3],[-8,-14,-6,-63,-27,-65,-27,-81,-7,-81,-8,-95,-3,-101,5,-101,7,-95,6,-81,26,-81,26,-65,6,-63,8,-14]);
 poly(g,STONE[4],[-7.6,-16,-5.6,-64,-26.6,-66,-26.6,-80,-6,-80,-7,-95,-3,-100,0,-100,-1,-66,-3,-16]);line(g,STONE[6],p,[-7,-18,-5.6,-62]);line(g,STONE[6],p,[-26,-80,-7,-80]);
 oval(g,STONE[1],0,-73,6,6);oval(g,STONE[5],-.6,-73.6,4.4,4.4);oval(g,STONE[2],0,-73,2.2,2.2);
 for(let i=0;i<5;i++){const y=-22-i*8.4;box(g,STONE[2],-4,y-6,8,6);line(g,STONE[5],p,[-3,y-1,0,y-5,3,y-1])}for(const x of [-20,17]){oval(g,STONE[2],x,-73,4,4);oval(g,STONE[5],x-.4,-73.4,2,2)}
 for(let i=0;i<14;i++)oval(g,i&1?'#c9d8a0':'#d8ceb2',-6+rand(i)*14,-20-rand(i+9)*76,1.6,1.1);for(let i=0;i<14;i++)lock(g,['#32502e','#4d7038','#6f9046','#9bb060'][i&3],-22+i*3.3,-6-rand(i)*5,9,rand(i+3)*4-2,4)
}});
// Portal tomb, 100 = 5 m wide.
S.define('dolmen',{w:130,h:76,ox:64,oy:70,pal:RUIN,draw(g,f,u){
 strata(g,u,61,[-40,2,-37,-34,-28,-36,-24,2],-44,-20,-38,4,4,false);strata(g,u,63,[20,2,22,-38,31,-40,37,2],16,40,-42,4,4,false);strata(g,u,64,[-6,2,-4,-26,6,-28,9,2],-8,12,-30,4,4,false);
 poly(g,'#23262d',[-26,-2,-28,-34,22,-36,21,-2,9,-2,7,-24,-4,-24,-6,-2]);
 strata(g,u,67,[-60,-36,-52,-46,-10,-55,40,-60,60,-52,62,-44,30,-38,-20,-32],-62,64,-62,-30,4.4,false);line(g,STONE[6],max(1,u*.5),[-52,-46,-10,-55,40,-60,58,-52]);
 for(let i=0;i<10;i++)oval(g,i&1?'#c9d8a0':'#d8ceb2',-40+rand(i)*84,-44-rand(i+9)*7,2.4,1.2);
 for(let i=0;i<30;i++)lock(g,['#32502e','#4d7038','#6f9046','#9bb060'][i&3],-56+i*4,-4-rand(i)*3,7,rand(i+4)*4-2,4)
}});
// Fishing boat, 100 = length. Frame bit 1 pitches, bit 2 lights the wheelhouse.
S.define('kutter',{w:128,h:92,ox:62,oy:80,pal:'15181f 2b3340 1f4f7a 2f78ac 5aa6d2 7a2028 b83a38 e07058 cfd6d6 f4f4ea b9893e e4bc62 3a5a4a 2c3a48 9fc4d4 8a9aa4 d8703a ffd27a',glow:[17],draw(g,f,u){
 const lit=f&2;g.rotate(f&1?-.035:.03);
 poly(g,'#7a2028',[-48,-2,-46,-7,46,-9,52,-4,44,5,-42,5]);poly(g,'#1f4f7a',[-52,-20,-48,-3,46,-5,60,-26,40,-20,-10,-17]);poly(g,'#2f78ac',[-51,-19,-49,-9,47,-11,58,-25,40,-19,-10,-16]);line(g,'#f4f4ea',max(1.6,u*.6),[-52,-20,-10,-17,40,-20,60,-27]);line(g,'#5aa6d2',max(1,u*.4),[-48,-14,44,-16]);
 poly(g,'#b83a38',[-46,-18,-44,-24,-20,-23,-20,-17]);
 poly(g,'#cfd6d6',[-14,-18,-14,-44,12,-44,17,-32,17,-19]);poly(g,'#f4f4ea',[-14,-18,-14,-44,-1,-44,-2,-18]);box(g,'#b83a38',-17,-47,33,4);box(g,'#e07058',-17,-47,16,1.8);
 for(const x of [-11,-3,5])box(g,lit?'#ffd27a':'#2c3a48',x,-40,6,8);if(!lit)[-11,-3,5].forEach(x=>poly(g,'#9fc4d4',[x,-40,x+4,-40,x,-35]));box(g,'#8a9aa4',-5,-30,7,12);
 line(g,'#2b3340',max(2,u*.7),[2,-46,0,-76]);line(g,'#2b3340',max(1.4,u*.5),[0,-72,-42,-50]);line(g,'#2b3340',max(1,u*.35),[0,-75,56,-26]);line(g,'#2b3340',max(1,u*.35),[0,-75,-50,-20]);line(g,'#2b3340',max(1.6,u*.6),[-36,-22,-38,-50]);poly(g,'#d8703a',[0,-76,-10,-73,0,-69]);
 poly(g,'#3a5a4a',[-42,-50,-46,-24,-34,-22,-32,-40]);for(let i=0;i<5;i++)oval(g,i&1?'#d8703a':'#e4bc62',-40+i*3,-25-(i%3)*2,2.4,2.2);for(let i=0;i<4;i++)box(g,i&1?'#b9893e':'#e4bc62',22+i*6,-25-(i&1)*3,5.4,5);[-30,6,34].forEach(x=>oval(g,'#15181f',x,-11,3.2,3.2))
}});
// Currach with three rowers, 100 = 7 m, four strokes.
S.define('currach',{w:128,h:52,ox:62,oy:42,pal:'101318 262b33 4a525c 8a6a3c c49a5a e8b792 a93644 3f6a9a e4dfd3 3a4a34 66744c 3b332e',draw(g,f,u){
 const a=[-9,-3,8,2][f&3],b=[0,-4,0,4][f&3];
 [[-26,'#a93644'],[-2,'#e4dfd3'],[22,'#3f6a9a']].forEach(([x,c],i)=>{poly(g,'#3b332e',[x-6,-8,x-5,-13,x+7,-13,x+8,-8]);poly(g,c,[x-5,-11,x-5-a*.4,-25,x+4-a*.4,-26,x+6,-11]);line(g,c,4.4,[x-a*.4,-23,x+9+a*.3,-17]);oval(g,'#e8b792',x-a*.55,-30,3.6,4);poly(g,i&1?'#3b332e':'#66744c',[x-5-a*.55,-32,x-3-a*.55,-36,x+4-a*.55,-35,x+6-a*.55,-32]);
  line(g,'#8a6a3c',max(1.8,u*.7),[x+6+a*.3,-18,x+16+a*1.3,2+b])});
 poly(g,'#101318',[-56,-14,-46,0,30,1,50,-8,60,-22,44,-13,0,-11]);poly(g,'#262b33',[-54,-13,-45,-4,30,-4,48,-10,58,-21,44,-12,0,-10]);line(g,'#c49a5a',max(1.4,u*.6),[-56,-14,0,-11.6,44,-13.6,60,-22]);line(g,'#4a525c',max(1,u*.4),[-46,-6,28,-6]);
}});
// Gorse in bloom, heather, sea pinks, bracken, boulders and wind-shorn hawthorn. 100 = height.
S.define('gorse',{w:176,h:112,ox:88,oy:106,pal:'16281c 27432a 3d6334 5f8640 96691e c4902c e2b83c eed468 f4e8a8',draw(g,f,u){
 const r=i=>rand(i*11+f*517);
 for(let i=0;i<46;i++){const a=r(i)*PI,q=sqrt(r(i+60)),x=cos(a)*72*q,y=-sin(a)*86*q-6;oval(g,['#16281c','#27432a','#27432a','#3d6334'][min(3,F(r(i+120)*4))],x,y,17,14)}
 for(let i=0;i<150;i++){const a=r(i+200)*PI,q=sqrt(r(i+400)),x=cos(a)*78*q,y=-sin(a)*92*q-4,l=(x<8?1:0)+(y<-46?1:0)+r(i+600)*1.8;lock(g,['#27432a','#3d6334','#5f8640','#5f8640'][F(min(3,l))],x,y-7,14,(r(i)-.5)*9,4)}
 for(let i=0;i<170;i++){const a=r(i+800)*PI,q=sqrt(r(i+1000)),x=cos(a)*76*q,y=-sin(a)*92*q-8,l=(x<0?1.4:0)+(y<-44?1.2:0)+r(i+1200)*2;if(n(x+f*200,y,26)<-.22)continue;oval(g,['#96691e','#c4902c','#e2b83c','#eed468','#f4e8a8'][F(min(4,l))],x,y,4.6,3.8)}
}});
S.define('heather',{w:150,h:108,ox:75,oy:102,pal:'2c2430 3b3a34 4f5a38 553353 7a4672 a0608e c088ae dcb4cc',draw(g,f,u){
 const r=i=>rand(i*11+f*317);
 for(let j=0;j<3;j++)for(let i=0;i<34;i++){const e=j*50+i,x=-66+i*4+r(e)*4,h=(92-abs(x)*.62)*(.62+.38*r(e+90))*(1-j*.2),lean=(r(e+5)-.5)*14+x*.12+(f>>2?3:0);line(g,j&1?'#3b3a34':'#4f5a38',max(1.6,u*.6),[x,0,x+lean*.7,-h*.6]);
  for(let k=0;k<5;k++){const v=.45+k*.12,t=min(4,F(k*.55+(x<0?1:0)+r(e*7+k)*1.8));oval(g,['#553353','#7a4672','#a0608e','#c088ae','#dcb4cc'][t],x+lean*v,-h*v,4.2-k*.3,5)}}
}});
S.define('thrift',{w:150,h:104,ox:75,oy:98,pal:'2a4630 42663a 688a48 90ac60 83445e b0607e d88ca6 ecb4c4 f8dce2',draw(g,f,u){
 const v=f&3,sw=(f>>2)*5-3,r=i=>rand(i*11+v*417);
 for(let i=0;i<46;i++)lock(g,['#2a4630','#42663a','#688a48','#90ac60'][F(r(i)*4)],-62+i*2.8,-3-(1-((i-23)/25)**2)*22,20,(r(i+9)-.5)*12,5);
 for(let i=0;i<19;i++){const x=-56+i*6.3+r(i+30)*4,h=(84-abs(x)*.5)*(.6+.45*r(i+50)),tx=x*1.12+sw+r(i)*4;line(g,i&1?'#42663a':'#688a48',max(1.4,u*.5),[x*.7,-14,tx,-h]);const s=8.4+r(i+70)*3.4;
  oval(g,'#83445e',tx+1,-h+1.4,s,s*.8);oval(g,'#b0607e',tx,-h,s,s*.76);oval(g,'#d88ca6',tx-1.4,-h-1.6,s*.76,s*.52);oval(g,i%3?'#ecb4c4':'#f8dce2',tx-2.6,-h-3,s*.42,s*.28)}
}});
S.define('bracken',{w:150,h:108,ox:75,oy:102,pal:'1c3a24 2f5a2c 4d7038 6f9046 9bb060 b08a3a',draw(g,f,u){
 for(let i=0;i<9;i++){const a=-1.25+i*.31+(rand(i+f*9)-.5)*.2+(f>>2?.05:0),L=74+rand(i*3+f)*26,tone=i%3;for(let k=0;k<12;k++){const v=k/12,x=sin(a)*L*v,y=-cos(a*.8)*L*v*(1-.25*v),s=(1-v)*22*sin(PI*min(1,v*1.4+.25));for(const q of [-1,1])lock(g,['#1c3a24','#2f5a2c','#4d7038','#6f9046','#9bb060'][max(0,min(4,tone+(q<0?1:0)+(k>7?1:0)))],x,y,s*.5+3,q*s,8.5)}line(g,'#2f5a2c',max(1.2,u*.4),[0,0,sin(a)*L*.9,-cos(a*.8)*L*.72])}
}});
S.define('boulder',{w:160,h:92,ox:80,oy:86,pal:RUIN,draw(g,f,u){
 const r=i=>rand(i*7+f*91),O=[-64,4,-66,-20-r(1)*14,-44,-46-r(2)*18,-12,-60-r(3)*20,22,-56-r(4)*18,52,-34-r(5)*14,66,4];strata(g,u,f+80,crag(O,f+30,3),-72,72,-88,6,8,false);facets(g,u,f*31+2,-66,66,-70,4,4);
 for(let i=0;i<16;i++)oval(g,['#c9d8a0','#d8ceb2','#9bb060'][i%3],-44+r(i+20)*70,-24-r(i+40)*34,4+r(i)*4,2.2);for(let i=0;i<40;i++)lock(g,['#32502e','#4d7038','#6f9046','#9bb060'][i&3],-74+i*3.7,-9-r(i+9)*8,14,r(i+4)*6-3,5)
}});
S.define('hawthorn',{w:176,h:116,ox:52,oy:112,pal:'241d1c 453630 6d584a 1c3324 2c4a2c 436636 618046 87a058 f2ead6',draw(g,f,u){
 const r=i=>rand(i*11+f*217);
 curve(g,'#241d1c',10,[0,2,-4,-14,4,-20,12,-34]);curve(g,'#453630',6.4,[0,2,-4,-14,4,-20,12,-34]);curve(g,'#6d584a',2.6,[-2,0,-6,-14,2,-20,9,-32]);line(g,'#241d1c',5,[4,-20,34,-40,64,-48]);line(g,'#241d1c',4,[6,-26,-2,-44]);
 for(let i=0;i<230;i++){const v=r(i),x=-22+v*126,rise=sin(PI*min(1,v*.86+.1))**.8,top=-52-46*rise,low=-34-10*v,q=r(i+300),y=mix(low,top,q),l=q*2.6+(x<26?.9:0)+r(i+200)*1.3-.5;lock(g,['#1c3324','#2c4a2c','#436636','#618046','#87a058'][max(0,min(4,F(l)))],x-6,y-4,11+r(i+77)*6,12+r(i+55)*9,9);if(f%2&&r(i+400)>.78)oval(g,'#f2ead6',x,y,2.6,1.8)}
}});

// ---------------------------------------------------------------- textures for real volumes
// Every texture fills its whole canvas; origin top left.
const tex=(name,w,h,pal,draw,more={})=>S.define(name,{w,h,ox:0,oy:0,pal,solid:.5,draw,...more});
const DOORS=[['8e2f34','b8504a'],['2a5078','4d7ca6'],['2f6446','56905e'],['a87a34','cda454']];
const HOUSEPAL='2a2422 4a3d34 5b6068 7d848a a4a9a8 c3ccd2 dfe4e2 f4f3ea ffffff 26313d 48627a 8fb4c8 2f4a26 486832 6f8e46 a04a66 d88aa0 33261c 80642f '+DOORS.flat().join(' ')+' ffcf70 fff0b4';
const LITGLOW=[27,28];
tex('front',101,28,HOUSEPAL,(g,f,u)=>{
 const lit=f&8,[da,db]=DOORS[f&3].map(c=>'#'+c),p=max(1,u*.45),r=i=>rand(i*7+(f&7)*31);g.translate(54,28);
 box(g,'#dfe4e2',-54,-28,101,28);poly(g,'#f4f3ea',[-54,0,-54,-28,30,-28,22,0]);poly(g,'#ffffff',[-54,-6,-54,-24,-22,-24,-30,-6]);box(g,'#a4a9a8',-54,-28,101,2.4);
 for(let i=0;i<22;i++)oval(g,i&1?'#dfe4e2':'#c3ccd2',-50+r(i)*94,-4-r(i+30)*20,2+r(i+9)*3,.9);
 box(g,'#7d848a',-54,-4.4,101,4.4);for(let i=0;i<13;i++)box(g,i%3?'#a4a9a8':'#5b6068',-54+i*7.8,-4+(i&1)*1.4,6,2);
 box(g,'#7d848a',-10,-23,17,23);box(g,da,-8.4,-21.6,13.8,21.6);box(g,db,-7.4,-20.6,8,8.6);box(g,db,-7.4,-10,8,8.6);line(g,'#33261c',p,[-8,-11,5,-11]);oval(g,'#fff0b4',3,-9,1,1);box(g,'#a4a9a8',-11,-1.6,19,2.4);
 for(const x of [-38,22]){box(g,da,x-8,-21.6,16,14);box(g,'#ffffff',x-6.6,-20.4,13.2,11.6);box(g,lit?'#ffcf70':'#26313d',x-5.4,-19.4,10.8,9.6);if(lit)box(g,'#fff0b4',x-4,-17,4.4,6);else{poly(g,'#48627a',[x-5.4,-19.4,x+3,-19.4,x-5.4,-11]);poly(g,'#8fb4c8',[x-5,-19,x-.6,-19,x-5,-15])}line(g,'#ffffff',p,[x,-20,x,-9.4]);line(g,'#ffffff',p,[x-6,-14.6,x+6,-14.6]);
  box(g,'#80642f',x-7.6,-8,15.2,3);for(let i=0;i<7;i++){oval(g,'#486832',x-7+i*2.4,-8.6,1.8,1.6);oval(g,i&1?'#d88aa0':'#a04a66',x-7+i*2.4,-10,1.4,1.2)}}
 for(let i=0;i<22;i++)oval(g,['#2f4a26','#486832','#6f8e46','#486832'][i&3],40+r(i+60)*7,-r(i+61)*24,3.2,2.6);for(let i=0;i<9;i++)oval(g,i&1?'#d88aa0':'#a04a66',39+r(i+80)*8,-2-r(i+81)*22,1.4,1.4);
 for(let i=0;i<30;i++)lock(g,['#2f4a26','#486832','#6f8e46'][i%3],-54+i*3.6,-3-r(i+99)*3,5,1,3)
},{glow:LITGLOW});
tex('back',101,28,HOUSEPAL,(g,f,u)=>{box(g,'#c3ccd2',0,0,101,28);for(let i=0;i<20;i++)oval(g,i&1?'#dfe4e2':'#a4a9a8',rand(i)*100,3+rand(i+30)*20,4,1);box(g,'#5b6068',0,24,101,4);box(g,f&8?'#ffcf70':'#26313d',30,8,8,8);box(g,'#80642f',62,6,9,22)},{glow:LITGLOW});
const GABLE=[.553,.714,.60];
// Gable wall with cut corners; colour = frame & 15, eaves ratio = frame >> 4.
const FRONTS=['c0665a d88a78','cfa850 e4c67c','5f8c9e 8fb6c2','6a8f68 94b28a','b87f8c d0a2ac','e4ded0 f6f2e6','8a83a4 a8a2be','b98352 d4a47a','7d8890 a4acae','8c4a40 aa685a'];
tex('gable',60,50,HOUSEPAL+' '+FRONTS.join(' '),(g,f,u)=>{const e=50*(1-GABLE[f>>4]),[a,b]=FRONTS[(f&15)%10].split(' ').map(c=>'#'+c);poly(g,a,[0,50,0,e,30,0,60,e,60,50]);poly(g,b,[0,50,0,e,30,0,36,50]);box(g,'#5b6068',0,47,60,3);box(g,'#26313d',26,e+2,8,9);line(g,b,max(1,u*.5),[30,e+2,30,e+11])});
const THATCH='4a3d34 6b5630 8e7440 ab9152 c8b072 e0cd94';
tex('thatch',112,46,THATCH,(g,f,u)=>{
 const eave=x=>42.5+1.6*sin(x*.4+f)+rand(R(x/3)+f)*1.8,r=i=>rand(i*7+f*13);g.beginPath();g.moveTo(0,0);g.lineTo(112,0);for(let x=112;x>=0;x-=2)g.lineTo(x,eave(x));g.closePath();g.clip();
 box(g,'#8e7440',0,0,112,46);for(let j=0;j<9;j++)for(let i=0;i<40;i++){const e=j*41+i,t=F(1+r(e+90)*2.6+(j<2?.8:0)-(j>7?1:0)+(n(i*3,j*6,22)>.2?.7:0));lock(g,['#6b5630','#8e7440','#ab9152','#c8b072','#e0cd94'][max(0,min(4,t))],i*2.9+r(e)*3,j*5+r(e+200)*3-2,10,0,2.6)}
 for(let i=0;i<10;i++)line(g,'#6b5630',max(.8,u*.4),[6+i*11.4,0,6+i*11.4,46]);for(const y of [14,29])line(g,'#6b5630',max(.8,u*.4),[0,y,112,y]);
 box(g,'#c8b072',0,0,112,4.4);for(let i=0;i<15;i++)poly(g,'#e0cd94',[i*7.6,4,i*7.6+7.6,4,i*7.6+3.8,8.4]);line(g,'#e0cd94',max(1,u*.5),[0,.8,112,.8]);line(g,'#4a3d34',max(1.2,u*.6),[0,43.6,112,43.6])
});
tex('slate',112,46,'2b323c 3a444f 4a5662 5d6a75 74818a 8d989d 6f8a52',(g,f,u)=>{box(g,'#3a444f',0,0,112,46);for(let j=0;j<10;j++)for(let i=-1;i<19;i++){const v=rand(i*13+j*31+f*7);box(g,['#3a444f','#4a5662','#4a5662','#5d6a75','#74818a'][F(v*4.9)],i*6.2+(j&1)*3.1,j*4.6,5.8,4)}for(let i=0;i<9;i++)oval(g,'#6f8a52',rand(i+f)*112,20+rand(i+f+9)*24,3.4,1.2);box(g,'#8d989d',0,0,112,1.8);line(g,'#2b323c',max(1,u*.5),[0,45,112,45])});
tex('rust',112,46,'4a2a24 6e3a30 8c4a3c a6604c bd8068 5b6068',(g,f,u)=>{box(g,'#8c4a3c',0,0,112,46);for(let i=0;i<38;i++)box(g,['#6e3a30','#8c4a3c','#a6604c'][i%3],i*3,0,1.8,46);for(let i=0;i<14;i++)oval(g,i&1?'#4a2a24':'#bd8068',rand(i+f)*112,rand(i+9)*46,6,2.2);line(g,'#5b6068',max(1,u*.5),[0,1,112,1])});
// Town house front: frame & 7 colour, 8 = lamps lit, 16.. = shop below
tex('facade',44,52,HOUSEPAL+' '+FRONTS.join(' '),(g,f,u)=>{
 const [a,b]=FRONTS[f&7].split(' ').map(c=>'#'+c),lit=f&8,shop=f>>4,p=max(1,u*.5);box(g,a,0,0,44,52);poly(g,b,[0,0,30,0,22,52,0,52]);box(g,'#f4f3ea',0,0,44,2);box(g,'#5b6068',0,49,44,3);
 const win=(x,y,q)=>{box(g,'#f4f3ea',x-1.2,y-1.2,9.4,12.4);box(g,lit&&rand(q*7+f)>.4?'#ffcf70':'#26313d',x,y,7,10);if(!lit)poly(g,'#48627a',[x,y,x+5,y,x,y+7]);line(g,'#f4f3ea',p,[x,y+5,x+7,y+5])};
 win(6,6,1);win(18.5,6,2);win(31,6,3);if(!shop){win(6,29,4);win(31,29,5);box(g,'#f4f3ea',17,26,10.6,24);box(g,'#'+DOORS[f&3][0],18.4,28,7.8,22)}else{box(g,'#'+DOORS[(f+1)&3][0],2,22,40,28);box(g,'#f4f3ea',4,24,36,4);box(g,lit?'#ffcf70':'#26313d',5,30,12,17);box(g,lit?'#ffcf70':'#26313d',29,30,11,17);box(g,'#f4f3ea',19,30,8,20)}
},{glow:LITGLOW});
tex('plain',30,30,HOUSEPAL+' '+FRONTS.join(' '),(g,f)=>{const [a,b]=FRONTS[f%10].split(' ').map(c=>'#'+c);box(g,a,0,0,30,30);box(g,b,0,0,18,30);for(let i=0;i<8;i++)oval(g,a,rand(i+f)*18,rand(i+f+9)*30,2.4,1)});
tex('stackpot',16,20,HOUSEPAL,(g)=>{box(g,'#c3ccd2',0,0,16,20);box(g,'#f4f3ea',0,0,9,20);box(g,'#7d848a',0,0,16,4)});
tex('pottop',16,16,HOUSEPAL,g=>{box(g,'#a4a9a8',0,0,16,16);oval(g,'#80642f',8,8,5,5);oval(g,'#2a2422',8,8,3,3)});
// Ruin masonry; frame 0-3 plain, 4 lancet window, 5 doorway, 6 ivy, 7 two small windows
tex('masonry',60,60,RUIN,(g,f,u)=>{
 strata(g,u,f+90,[0,60,0,0,60,0,60,60],0,60,0,60,4.6,false);const p=max(1,u*.5);
 if(f===4){poly(g,'#23262d',[20,50,20,24,30,10,40,24,40,50]);line(g,'#b9bcb3',p,[18.6,50,18.6,23,30,7.6,41.4,23,41.4,50])}
 if(f===5){poly(g,'#23262d',[19,60,19,30,30,18,41,30,41,60]);line(g,'#b9bcb3',p,[17.6,60,17.6,29,30,15.6,42.4,29,42.4,60])}
 if(f===7)for(const x of [13,38]){box(g,'#23262d',x,16,8,17);line(g,'#b9bcb3',p,[x-1.4,33,x-1.4,14.6,x+9.4,14.6])}
 if(f===6)for(let i=0;i<120;i++)lock(g,['#32502e','#4d7038','#32502e','#6f9046'][i&3],rand(i)*60,rand(i+200)**.7*58-3,7,rand(i+9)*4-2,5);
 else for(let i=0;i<9;i++)oval(g,i&1?'#c9d8a0':'#4d7038',rand(i+f)*60,rand(i+f+40)*60,2.6,1.2)
});
tex('walltop',40,14,RUIN,(g,f,u)=>{box(g,'#959b9b',0,0,40,14);for(let i=0;i<16;i++)box(g,['#747b81','#b9bcb3','#dcdcce','#565d66'][F(rand(i+f*20)*4)],rand(i+50)*38,rand(i+80)*12,5+rand(i)*5,3);for(let i=0;i<10;i++)lock(g,i&1?'#6f9046':'#4d7038',rand(i+f+30)*40,rand(i+60)*10,5,1,4)});
tex('spire',40,60,'2b323c 3a444f 4a5662 5d6a75 8d989d',(g,f,u)=>{g.beginPath();g.moveTo(0,60);g.lineTo(20,0);g.lineTo(40,60);g.clip();box(g,'#3a444f',0,0,40,60);for(let j=0;j<13;j++)for(let i=0;i<8;i++)box(g,['#3a444f','#4a5662','#5d6a75'][F(rand(i+j*9)*3)],i*5.4+(j&1)*2.6,j*4.7,5,4.1);line(g,'#8d989d',max(1,u*.5),[20,0,0,60])});
tex('lamphouse',96,60,'22262e b4bfc6 dfe6e6 f8f8f0 7a2f34 a84a48 c46a62',(g,f,u)=>{box(g,'#dfe6e6',0,0,96,60);box(g,'#f8f8f0',0,0,96,60);for(const [y,q] of [[6,11],[29,11]]){box(g,'#a84a48',0,y,96,q)}for(let i=0;i<8;i++)box(g,'#22262e',i*12+4,22,3.4,5)});
tex('lantern',48,24,'22262e 8fb4c8 d6ecf2 ffe28a fff8d8',(g,f)=>{box(g,f?'#ffe28a':'#8fb4c8',0,0,48,24);for(let i=0;i<6;i++){box(g,f?'#fff8d8':'#d6ecf2',i*8+2,3,3,17);box(g,'#22262e',i*8,0,1.4,24)}box(g,'#22262e',0,21,48,3)},{glow:[3,4]});
// Backs, crowns and decks that open up as the glider climbs.
tex('woolback',96,56,SHEEP_PAL,(g,f,u)=>{const w=WOOL[f%3],dye=DYE[F(f/3)%4],r=i=>rand(i*9+f);oval(g,w[1],48,28,46,26);for(let i=0;i<210;i++){const a=r(i),q=r(i+300),x=6+a*84,y=28+(q-.5)*48*sqrt(max(0,1-((x-48)/46)**2)),dy=(y-28)*.34;const t=max(0,min(4,R(3.4-(y-28)*.045+(r(i+600)-.5)*1.8)));lock(g,dye&&x>18&&x<44&&r(i+900)>.2?dye[t>2?1:0]:w[t],x,y-3,7+abs(dy),(r(i+50)-.5)*7-1,5)}for(let i=0;i<16;i++)lock(g,w[i%3?4:3],8+i*5.2,24,8,(i&1?-3:3),4)});
tex('haytop',96,50,'9a7430 b08c44 c8a862 dcc488 ead8a8',(g,f)=>{oval(g,'#b08c44',48,25,47,24);for(let i=0;i<120;i++)lock(g,['#9a7430','#b08c44','#c8a862','#dcc488','#ead8a8'][F(rand(i)*5)],6+rand(i+9)*84,5+rand(i+200)*34,9,rand(i+4)*12-6,3)});
tex('redtop',60,20,'7a1f24 a82d30 c44a42 e08a78 2b2d34',(g,f,u)=>{box(g,'#a82d30',0,0,60,20);box(g,'#c44a42',0,0,60,9);line(g,'#e08a78',max(1,u*.5),[0,3,60,3]);line(g,'#2b2d34',max(1,u*.4),[0,10,60,10])});
tex('hide',90,40,'3a3032 5b4e4b 7f7069 a59689 1c1719',(g,f,u)=>{oval(g,'#7f7069',45,20,44,19);oval(g,'#a59689',44,16,38,12);line(g,'#1c1719',max(2,u),[6,20,84,20]);line(g,'#1c1719',max(2,u*.8),[66,4,66,36])});
tex('deck',110,36,'2b3340 5d4a38 86694a a88a62 c8ac82 a84a42 f4f4ea 3a5a4a',(g,f,u)=>{const P=[0,18,6,4,60,0,92,4,110,18,92,32,60,36,6,32];poly(g,f?'#2b3340':'#f4f4ea',P);const Q=P.map((v,i)=>i&1?18+(v-18)*.82:55+(v-55)*.95);poly(g,f?'#5d4a38':'#a88a62',Q);g.save();g.beginPath();for(let i=0;i<Q.length;i+=2)g.lineTo(Q[i],Q[i+1]);g.clip();for(let i=0;i<12;i++)box(g,i&1?'#86694a':f?'#5d4a38':'#c8ac82',0,i*3.2,110,1.3);if(!f){box(g,'#5d4a38',74,11,14,13);box(g,'#3a5a4a',10,9,18,17)}else for(const x of [26,50,74])box(g,'#a88a62',x,4,5,28);g.restore()});
tex('crown',120,80,'1c3324 2c4a2c 436636 618046 87a058 a8b872 f2ead6',(g,f,u)=>{for(let i=0;i<260;i++){const a=rand(i+f*7)*PI*2,q=sqrt(rand(i+400)),x=60+cos(a)*52*q,y=40+sin(a)*33*q,t=max(0,min(5,F(1.2+(1-q)*1.6+rand(i+800)*2.6-(y-40)*.03)));lock(g,['#1c3324','#2c4a2c','#436636','#618046','#87a058','#a8b872'][t],x-3,y-4,10,5,9)}});
tex('bloomtop',120,80,'27432a 3d6334 5f8640 96691e c4902c f0c03c f8d868',(g,f,u)=>{for(let i=0;i<240;i++){const a=rand(i+f*7)*PI*2,q=sqrt(rand(i+400)),x=60+cos(a)*52*q,y=40+sin(a)*33*q,c=n(x+f*99,y,24)>-.15;lock(g,(c?['#96691e','#c4902c','#f0c03c','#f8d868']:['#27432a','#3d6334','#5f8640','#5f8640'])[F(rand(i+800)*4)],x,y-4,9,3,8)}});
tex('rocktop',120,70,RUIN,(g,f,u)=>{const O=[];for(let i=0;i<14;i++){const a=i/14*PI*2,q=.82+.18*rand(i+f*9);O.push(60+cos(a)*59*q,35+sin(a)*34*q)}g.beginPath();for(let i=0;i<O.length;i+=2)g.lineTo(O[i],O[i+1]);g.clip();box(g,f>3?'#4d7038':'#959b9b',0,0,120,70);for(let i=0;i<90;i++)if(f>3)lock(g,['#32502e','#4d7038','#6f9046','#9bb060'][F(rand(i+f)*4)],rand(i+3)*120,rand(i+90)*66,8,2,7);else box(g,['#747b81','#b9bcb3','#dcdcce','#959b9b','#4d7038'][F(rand(i+f)*4.3)],rand(i+3)*116,rand(i+90)*68,6+rand(i)*12,3)});

// ================================================================ geography
// Heights are metres above the Atlantic; the clifftop pasture lies at SEA.
const SEA=26;
const nn=(x,l,s)=>n(x/l+s*71.7,s*3.37+.5,1);                       // one-dimensional noise with its own seed
const sceneP=120;
const ORDER=[[2,0,6,3,1,7,5,4,8],[0,7,3,6,4,2,8,1,5],[6,2,1,8,0,5,3,7,4],[3,8,4,7,6,0,2,5,1]];
const kindAt=i=>{const b=F(i/9),o=ORDER[mod(b*b+b,4)];return i===0?0:i===-1?2:o[mod(i,9)]};
// 0 cottage 1 round tower 2 shepherd 3 tractor 4 castle 5 portal tomb 6 puffin cove 7 gorse slope 8 donkey field
const REACH=[88,86,56,60,90,54,36,50,58];
function edgeRaw(x){
 const q=x/sceneP-.5,i=F(q),v=sm(.24,.76,q-i),a=mix(REACH[kindAt(i)],REACH[kindAt(i+1)],v);
 return max(27,a+7*nn(x,61,2)+4*nn(x,17,3)+1.6*nn(x,5,4))
}
const edgeKey=new Int32Array(4096).fill(1<<30),edgeVal=new Float32Array(4096);
function edgeAt(x){const i=R(x*2),p=i&4095;if(edgeKey[p]!==i){edgeKey[p]=i;edgeVal[p]=edgeRaw(i/2)}return edgeVal[p]}
// Pasture that leans towards the bay and breaks off in a ragged cliff.
function meadow(x,d){
 const e=edgeAt(x),s=e-d+1.5*n(x,d,5),q=max(0,d-20);
 let h=SEA+(.40*n(x,d,31)+.17*n(x,d,11))*sm(4,16,d)-q*.085-q*q*.00022;
 if(s<0){const drop=sm(0,9,-s);h=mix(h,2.4*max(0,n(x,d,6)+.25)*(1-sm(8,34,-s)),drop)}
 return max(0,h)
}
const nearShore=x=>max(530,860+330*nn(x,2900,5)+700*max(0,nn(x,9500,7)-.05)+390*nn(x,690,6)+130*nn(x,240,13));
const farShore=x=>31000+6500*nn(x,23000,8)+2200*nn(x,7000,9);
const cliffTop=x=>mix(5,142,sm(-.62,.50,nn(x,4100,11)+.22))*(1+.46*nn(x,780,12)+.20*nn(x,260,14))*(1-.72*sm(.30,.62,nn(x,520,15)));

// Ireland itself: outline by latitude and longitude, half size, west coast towards the viewer.
const geo=(la,lo)=>[(53.3-la)*55500,75000+(lo+10.5)*33000];
const OUT=[55.38,-7.37,55.2,-6.9,55.24,-6.5,55.2,-6.1,54.85,-5.75,54.65,-5.9,54.6,-5.5,54.3,-5.55,54.1,-5.9,54,-6.1,54,-6.4,53.7,-6.2,53.4,-6.05,53.33,-6.2,53.2,-6.05,52.95,-6,52.55,-6.2,52.2,-6.35,52.15,-6.9,52.25,-7,52.05,-7.55,51.85,-8,51.8,-8.3,51.6,-8.6,51.55,-9,51.45,-9.7,51.68,-9.45,51.6,-10.1,51.87,-9.55,51.8,-10.3,52.12,-9.75,52.1,-10.45,52.27,-9.85,52.35,-9.65,52.56,-9.85,52.62,-9,52.63,-9.95,52.95,-9.45,53.15,-9.25,53.2,-8.95,53.25,-9.5,53.4,-10.15,53.6,-10.1,53.6,-9.65,53.75,-9.9,53.87,-9.55,53.93,-9.95,53.97,-10.25,54.2,-10.05,54.3,-9.4,54.2,-9.1,54.28,-8.6,54.45,-8.4,54.64,-8.15,54.62,-8.75,54.8,-8.4,55,-8.45,55.15,-8.25,55.18,-7.8,55,-7.55,55.28,-7.6];
let sdf=null;const GX=2000,GD=1500,GW=170,GH=150,G0=-170000,D0=62000;
function bakeIreland(){
 const p=[];for(let i=0;i<OUT.length;i+=2)p.push(geo(OUT[i],OUT[i+1]));
 sdf=new Float32Array(GW*GH);
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
  const x=G0+i*GX,d=D0+j*GD;let best=1e18,inside=false;
  for(let a=0,b=p.length-1;a<p.length;b=a++){
   const [x1,y1]=p[a],[x2,y2]=p[b],vx=x2-x1,vy=y2-y1,t=sat(((x-x1)*vx+(d-y1)*vy)/(vx*vx+vy*vy)),e=(x-x1-vx*t)**2+(d-y1-vy*t)**2;if(e<best)best=e;
   if((y1>d)!==(y2>d)&&x<(x2-x1)*(d-y1)/(y2-y1)+x1)inside=!inside
  }
  sdf[j*GW+i]=(inside?1:-1)*sqrt(best)
 }
}
function ireland(x,d){
 if(!sdf)bakeIreland();
 x=mod(x+450000,900000)-450000;
 const u=(x-G0)/GX,v=(d-D0)/GD;if(u<0||v<0||u>=GW-1||v>=GH-1)return -60000;
 const i=F(u),j=F(v),a=u-i,b=v-j,q=j*GW+i;
 return (sdf[q]*(1-a)+sdf[q+1]*a)*(1-b)+(sdf[q+GW]*(1-a)+sdf[q+GW+1]*a)*b
}
const britain=(x,d)=>{const q=mod(x+450000,900000)-450000;return d-(292000+20000*nn(q,88000,21)+9000*nn(q,27000,22)-44000*sm(-70000,-150000,q)+14000*sm(-20000,20000,q)*sm(90000,40000,q))};
// Low green isles in the bay: hamlets, walls and sheep that stay in view while the glider climbs.
const ISLE=520,isleAt=i=>rand(i*41+7)<.12&&i!==0?null:{x:i*ISLE+230+rand(i*43+1)*120,d:232+rand(i*47+2)*80,a:118+rand(i*53+3)*80,b:66+rand(i*59+4)*30,h:9+rand(i*61+5)*6,s:i*131+17};
function isles(x,d){
 let s=-1e5;const c=F(x/ISLE);
 for(let i=c-1;i<=c+1;i++){const q=isleAt(i);if(!q)continue;const u=(x-q.x)/q.a,v=(d-q.d)/q.b,e=sqrt(u*u+v*v);if(e<1.6)s=max(s,(1-e)*q.b+21*n(x+q.s,d,64)+12*n(x+q.s,d,27)+5*n(x,d+q.s,11))}
 return s
}
// Positive on land, metres to the shore (roughly).
function shore(x,d){
 let s=-1e5;
 if(d<60000){
  const wide=sm(1200,5000,d);
  s=d-nearShore(x)+(d<7000?125*n(x,d,250)+62*n(x+50,d,92)+17*n(x,d,31):95*n(x,d,270));
  if(d>1500){
   // rias: long inlets that run towards the viewer
   const wx=x+.42*d+1500*n(x,d,5200)+420*n(x,d,1300),v=abs(n(wx,d*.17+900,9800))+.10*n(wx*.7,d*.2,3900);
   s=min(s,(v-.105)*15000*mix(3,1,wide)+(1-wide)*5000);
   s=min(s,farShore(x)-d+2400*n(x,d,5200)+750*n(x,d,1500))
  }else if(d<470)s=max(s,isles(x,d));
  if(d>30000)s=max(s,(n(x+9000,d*1.35,6900)+.30*n(x,d,1900)-.56)*7000)
 }
 if(d>56000&&d<290000)s=max(s,ireland(x,d)+3000*n(x,d,12500)+1900*n(x,d,4300)+620*n(x,d,1400)+300*n(x,d,600));
 if(d>225000)s=max(s,britain(x,d)+4500*n(x,d,16000)+1800*n(x,d,5200));
 return s
}
// Mountain rings along the coast: latitude, longitude, half width, half length, height.
const RANGES=[[52,-9.7,15,20,1450],[52.2,-10.1,7,11,1150],[51.75,-9.5,12,15,900],[53.5,-9.8,13,15,1250],[53.75,-9.6,10,11,1000],[54.05,-9.6,11,13,850],[54.75,-8.1,14,17,1050],[55.05,-7.9,12,13,900],[54.15,-6.05,9,9,1200],[53.05,-6.35,15,12,1250],[52.35,-8.1,10,20,1100],[52.25,-7.5,8,16,900],[54.9,-6.9,13,15,800],[54.35,-8.35,9,10,750],[52.95,-9.1,8,9,420],[52.8,-8.2,9,14,650]].map(([a,b,r,q,h])=>[...geo(a,b),r*1000,q*1000,h]);
const ridge=(x,d,l)=>1-2*abs(n(x,d,l));
function height(x,d,s=shore(x,d)){
 if(s<=0)return 0;
 if(d<470&&d<nearShore(x)-160)return max(.4,(3.4+2.4*n(x,d,60))*sm(0,5,s)+sm(4,60,s)*(8+3*n(x,d,52))+.8*n(x,d,19));
 if(d<60000){
  const home=1-sm(2600,8200,d),ct=mix(9+16*sat(n(x,d,5200)+.4),cliffTop(x),home),run=mix(130,7+ct*.17,home);
  const wx=x+240*n(x,d,900),wd=d+240*n(x+99,d,900);
  // rounded coastal massifs: broad bodies, cut by corries and long spurs
  const m=n(x+151300,d*.9,10500)+.50*n(x+151370,d,3700)+.10*n(x,d,1500),hill=sat((m+.02)*1.25)*sm(300,2700,s)*sm(4200,8200,d)*(d>30000?.8:1);
  let h=ct*sm(0,run,s)+(8*n(x,d,430)+3.4*n(x,d,140))*sm(0,120,s)+22*sm(120,2400,s);
  if(hill>0)h+=hill**1.2*max(60,410+290*ridge(wx,wd,3100)+100*ridge(wx+.4*wd,wd,1500)+18*ridge(wx,wd,520));
  return max(.4,h)
 }
 let h=16*sm(0,900,s)+(26+22*n(x,d,9000)+9*n(x,d,2600))*sm(600,9000,s);
 const q=mod(x+450000,900000)-450000,wx=q+2600*n(x,d,8200),wd=d+2600*n(x+99,d,8200);
 if(d<262000){
  let m=0;for(const r of RANGES){const u=(wx-r[0])/r[2],v=(wd-r[1])/r[3],e=u*u+v*v;if(e<1)m=max(m,1.35*r[4]*(1-e)**1.1)}
  if(m>0)h+=m*sm(0,2600,s)*max(.12,.46+.42*ridge(wx,wd,5200)+.24*ridge(wx,wd,1900)+.10*n(x,d,900))
 }else{
  const m=sat(n(x,d,42000)+.5*n(x,d,17000)+.12);if(m>0)h+=m*sm(0,9000,s)*(620+620*ridge(wx,wd,9000)+260*ridge(wx,wd,3300))
 }
 return max(.4,h)
}
// Loughs of the interior.
const LOUGHS=[[54.62,-6.4,8,9,1],[53.45,-9.25,4,7,2],[52.95,-8.35,2.6,8,3],[53.5,-7.95,3,7,4],[54.4,-7.75,3,8,5],[54,-9.3,4,5,6],[53.9,-8,2.4,5,7],[52,-9.5,2.4,3,8]].map(([a,b,r,q,s])=>[...geo(a,b),r*1000,q*1000,s]);
function lough(x,d){
 x=mod(x+450000,900000)-450000;let k=9;
 for(const q of LOUGHS){const u=(x-q[0])/q[2],v=(d-q[1])/q[3],e=u*u+v*v;if(e<2.6)k=min(k,e+.75*n(x,d,2600)+.3*n(x,d,900))}
 return k
}
const TOWNS=[[53.35,-6.27,9,8],[54.6,-5.93,6,6],[51.9,-8.47,5,5],[52.66,-8.63,4,4],[53.28,-9.05,3.6,3.6],[54.99,-7.32,3.4,3.4],[52.26,-7.1,3,3],[54.27,-8.47,2.6,2.6],[53.72,-6.35,2.6,2.6],[52.84,-8.98,2,2],[53.42,-7.94,2,2],[51.7,-8.52,1.6,1.6],[53.8,-9.52,1.8,1.8]].map(([a,b,r,q])=>[...geo(a,b),r*1000,q*1000]);

// ================================================================ materials
const GREENS=[];
for(let i=0;i<40;i++){
 const a=rand(i*7+3),b=rand(i*11+5),c=rand(i*13+9),r=mix(60,126,a*.75+b*.25),gg=mix(94,142,b*.55+a*.45),bb=mix(44,72,c)*(a<.35?1.12:.92);
 GREENS.push((R(r)<<16|R(gg)<<8|R(bb)).toString(16).padStart(6,'0'))
}
const pal=K.hex('2c6470 '+GREENS.join(' ')+
 // 41 hay 42 plough 43 stubble 44-46 hedges and walls 47-48 cliff 49 sand 50 shingle
 ' b9a662 7d6547 a39a5e 27432b 35562f 848a7c 747a80 4c525c cfc39a 928f86 '+
 // 51-55 bog and lake 56-58 karst 59-62 mountain 63-64 wood 65 road 66-68 town, lamps
 '665239 74703f 74595a 2c4654 6f93a2 b3b8b2 8f9794 5b7848 5f7450 6f7152 6b6d72 979893 22402e 2e5136 b9ae8c c4beae 5a626c ffcf70 '+
 // 69-73 pasture turf 74 wet rock 75 foam
 '4b7236 5a8240 3e6334 75623f 7d9148 3b4148 e6eeec');
const M=pal.length,lut=new Uint32Array(32*M*16),CLIFF=47,ROCKY=61,SAND=49,LAKE=54,WOODY=63,TOWN=66,LAMP=68,TURF=69;
const SEAC=K.hex('173a4a 1a4353 1f4e5d 255a67 2e6871 3b797d 4f8c8a 6aa29a 88b6aa a3c5b6');
const sea=new Uint32Array(32*17*16),foamInk=new Uint32Array(32*4);
const RAMP=[ // four grasses, seven tones from root to tip
 '34502c 3f6030 4d7236 5e853e 749747 93ad58 b8c57c','3d552b 4a6630 5c7836 718b3e 8ca14a abb862 cfd38e','2c4834 35583c 426a44 517c4c 688f55 87a567 abbe88','4b4a2a 65643a 827f45 9d9754 b7ae69 cfc78a e4dfb0'
].map(K.hex);
const ramps=RAMP.map(()=>new Uint32Array(7*4));
let paintKey='',lamp=light({}),airNow=[200,214,222];
function paint(s,z){
 lamp=light(s);S.begin(lamp);
 const {dusk,cover,night}=lamp,near=1-sm(2500,9000,z),low=s.low||[190,214,222],q=low.map(v=>R(v/5)*5),wet=wetness>.3?1:0;
 const key=lamp.key+'|'+q.join()+'|'+R(near*8)+wet;if(key===paintKey)return;paintKey=key;stoneLit=null;
 const air=[190+44*dusk-24*cover,212-32*dusk-16*cover,226-44*dusk-8*cover];
 airNow=air.map((v,i)=>mix(lamp.channel(v,i),low[i],.62*near));
 const put=(out,o,v,l,a)=>{out[o]=abgr(...[v>>16,v>>8&255,v&255].map((b,i)=>lamp.channel(max(0,(b*(1+l*.045)+l*[2.2,2,1.4][i])*(wet?.93:1)),i)*(1-a)+airNow[i]*a))};
 for(let f=0;f<32;f++){
  const a=f/31;
  for(let m=0;m<M;m++)for(let k=0;k<16;k++){
   if(m===LAMP&&night>.35){lut[f*M*16+m*16+k]=abgr(...[255,207,120].map((v,i)=>v*(1-a*.8)+airNow[i]*a*.8));continue}
   put(lut,f*M*16+m*16+k,pal[m],k-7,a)
  }
  // Water carries the colour of the low sky, more so on bright facets.
  for(let c=0;c<17;c++)for(let k=0;k<16;k++){
   const p=min(8.99,c/16*9),i=F(p),e=p-i,va=SEAC[i],vb=SEAC[i+1],l=k-7,sky=(.13+.035*max(0,l)+.10*dusk)*(1-.25*c/16);
   const ch=(sh,j)=>{const b=mix(va>>sh&255,vb>>sh&255,e)*(1-.16*cover)+l*[3.2,4.6,4.8][j];const w0=lamp.channel(max(0,b),j)/(1+dusk*[.13,-.05,-.13][j])*(1+dusk*[.02,-.16,.02][j]);return mix(mix(w0,(low[j]*(1-.4*dusk)+[230,150,150][j]*.4*dusk)*(near*.92+.08)+airNow[j]*(1-near)*.4,sat(sky*(l>2?1+dusk*.25:1-dusk*.45))),airNow[j],a)};
   sea[(f*17+c)*16+k]=abgr(ch(16,0),ch(8,1),ch(0,2))
  }
  ['bcd8dc','d9ebea','f2faf8','ffffff'].forEach((c,k)=>put(foamInk,f*4+k,parseInt(c,16),0,a))
 }
 RAMP.forEach((r,j)=>{for(let k=0;k<7;k++)for(let b=0;b<4;b++)put(ramps[j],b*7+k,r[k],0,b*.12)})
}

// ---------------------------------------------------------------- field mosaic
// Lots with bent boundaries: rows of unequal strips, some halved; returns material, edge distance and seed.
const lot={m:1,e:0,s:0,size:120};
function field(x,d){
 const lim=d*(1+.35*n(x,d,3900)),s=lim<15000?190:lim<46000?480:lim<140000?1300:3000;
 const a=x+s*2.3*n(x,d,s*9)+s*.5*n(x+40,d,s*2.6),b=d+s*2.3*n(x+777,d,s*9)+s*.5*n(x,d+40,s*2.6),hv=s*.78;
 let j=F(b/hv),v=b/hv-j;const wid=s*(.8+rand(j*31+s)*.9),q=a/wid+rand(j*17+3);let i=F(q),u=q-i,seed=i*7919+j*104729+s;
 let e=min(u,1-u)*wid;const r=rand(seed);e=min(e,min(v,1-v)*hv);
 if(r>.62){e=min(e,abs(u-.5)*wid);seed+=u>.5?1:0}else if(r<.22){e=min(e,abs(v-.5)*hv);seed+=v>.5?2:0}
 lot.e=e;lot.s=seed;lot.size=s;
 const t=rand(seed+77),g=sat(.42+.50*n(x,d,s*11)+.30*(t-.5)*2);
 lot.m=t>.965?41:t<.025?42:t>.92?43:1+ORD[min(39,F(g*40))];
 return lot
}
const ORD=[...Array(40).keys()].sort((a,b)=>{const L=i=>{const v=parseInt(GREENS[i],16);return (v>>16)*.6+(v>>8&255)+rand(i)*46};return L(a)-L(b)});

// ================================================================ terrain strips
const rows=[];
for(let d=1.45;d<720000;d+=d<130?d*.02:d*(d<9000?.0055:.0064))rows.push({d,dx:d<130?d/210:d/510,lo:1,hi:0,peak:0,tag:rows.length});
const topOf=d=>d<130?SEA+2:d<3800?260:d<60000?1250:2400;
function sample(row,i){
 const {d,dx}=row,x=i*dx,p=i&1023;let m=0,l=7,e=0;
 if(d<130){
  e=meadow(x,d);const ed=edgeAt(x)-d;
  if(e<=.05){row.height[p]=0;row.mat[p]=0;row.tone[p]=R(63*Math.exp(ed/34));return}
  const st=max(dx,.25),gx=(meadow(x+st,d)-e)/st,a=n(x,d,7)+.5*n(x,d,2.3),b=n(x,d,.8);
  l=7.3+1.3*b+.8*a-gx*9;
  if(ed<0){m=ed>-1.2?72:e<3?74:CLIFF;l=6+2*a}
  else m=a>.46?73:a>-.05?70:a>-.5?69:71;
  // sheep paths wander along the brink
  const path=abs(d-edgeAt(x)+6.5+2.4*nn(x,19,31));if(ed>2&&path<.34+.12*b){m=72;l=8+b}
 }else{
  const s=shore(x,d);
  if(s<=0){row.height[p]=0;row.mat[p]=0;row.tone[p]=max(0,min(63,R(63*Math.exp(s/(26+min(1500,d*.026))))));return}
  e=height(x,d,s);
  const st=max(dx,d*.0026),gx=(height(x+st,d)-e)/st,gd=(height(x,d+st*1.3)-e)/(st*1.3),steep=hypot(gx,gd);
  const relief=d>56000?1.9:d>4800?1.7:1,lit=(-gx*1.5+gd*.95)*relief,b=lod(x,d,.011,6),a=lod(x+77,d,.034,26);
  l=7.4+5.4*lit/(.30+abs(lit))+1.0*b;
  const far=d>56000,alt=e+(far?210:70)*a+(far?90:30)*b,low=cliffTop(x),k=d<60000?sm(2600,8200,d):1;
  if(steep>.82&&s<60&&d<8200){m=CLIFF;l=6.4+2.9*lit/(.7+abs(lit))}
  else if(s<(d<560?16*sat(n(x,d,75)-.12)*1.6:d<9000?9+26*sat(n(x,d,330)+.3):.0045*d*(.55+n(x,d,1900)))&&e<(d<9000?7:30)){m=b>.25?50:SAND;l=8+b}
  else if(d<560&&s<120&&d<nearShore(x)-160){m=a+.5*b>.45?73:a>-.2?70:a>-.5?69:71;l=7.4+2.2*lit/(.3+abs(lit))+1.4*b}
  else{
   const hi=far?430:230,bog=n(x+61000,d,far?17000:7400)+.10*a,karst=n(x+20000,d,far?15000:8300)+.10*a;
   const lk=far?lough(x,d):9;
   const rv=d<54000?abs(n(x+1.1*n(x,d,900)*300+4100,d*.62,7600)+.10*n(x,d,1100)):9,rw=.0036+d*1.5e-7;
   if(rv<rw&&d<46000&&e<hi){m=LAKE;l=8+b;e=max(.4,e-1.5)}
   else if(rv<rw*2.3&&d<20000&&e<hi&&b>-.35){m=b>.3?64:WOODY;if(d<9000)e+=3+2*b;l=7+1.6*b}
   else if(lk<1){m=lk<.93?LAKE:55;l=8+b}
   else if(alt>hi*(far?1.9:2.3)&&(steep>.30||a>.1)){m=a>.25&&steep<.4?62:ROCKY}
   else if(alt>hi){m=a+.35*b>.40?60:a>-.42?59:53}
   else if(alt>hi*.62&&bog>-.3){m=a+.3*b>.25?59:a>-.25?52:58}
   else if(karst>.50&&e>12){const c=((e+3*b)/(far?34:12))%1;m=c<.30?58:c<.55?57:56;l=l*.8+(c<.30?0:c>.9?2:.6)}
   else if(bog<-.50&&steep<.16){
    const w=n(x+900,d,far?2600:620)+.22*n(x,d,far?800:190),v=n(x,d,far?3900:1100)+.25*a;m=w>.42?LAKE:w>.37?55:v>.42?53:v>-.25?52:51;if(w>.42)l=7.5+b;else l=l*.7+2+.6*b
   }else{
    const q=field(x,d),s1=lot.size,wood=n(x+3300,d,s1*5)+.42*n(x,d+4000,s1*1.4)+.14*b;
    const near=d<13500,edge=max(near?2.1:0,min(s1*.075,d*.0013));
    m=q.m;l+=(rand(q.s+5)-.5)*1.4-.8;
    // furrows and mowing lines follow the lot
    if(near&&(m===41||m===42||m===43))l+=((x*.12+d*.05)&1)?1:-1;
    if(wood>.60){m=b>0?WOODY:64;if(d<9000)e+=5+2.5*b;l+=1.5*b-.5}
    else if(q.e<edge){const g=n(x,d,2300)>.05;if(near){const gap=rand(R(x/9)*31+R(d/9)*17)<.34;if(gap&&!g)m=q.m;else{m=g?46:d>4200?45:b>0?45:44;if(d<5200)e+=g?1.3:2.2+2.6*max(0,b+.3);l=g?8+b:6+1.8*b}}else{m=45;l=6.5+b}}
    else if(!near&&q.e<edge*2)l-=1.2;
    if(d<16000&&s>30){const rd=abs(n(x,d*1.1,2100)+.26*n(x,d,620));if(rd<.0036+d*5.5e-7){m=65;l=6.5+b}}
    // villages hug road crossings; the great towns stand where they belong
    const T=far?11500:3100,ti=F(x/T),tj=F(d/T),ts=ti*613+tj*3571,tx=(ti+.2+.6*rand(ts))*T,td=(tj+.2+.6*rand(ts+1))*T,tr=(far?560:120)+rand(ts+2)*(far?900:230);
    let c=rand(ts+3)>.35?hypot(x-tx,(d-td)*.8)/tr:9;
    if(far){const g0=mod(x+450000,900000)-450000;for(const g of TOWNS){const w=hypot(g0-g[0],d-g[1])/g[2];if(w<c)c=w}}
    c+=.55*b+.35*a;
    if(d>1900&&c<1){const v=rand(i*31+row.tag*977);m=v<.07+.08*(1-c)?LAMP:v<.34?TOWN:v<.58?67:v<.64?46:v<.84?45:lot.m||4;l=5+v*5;if(d<9000&&v<.58)e+=5}
   }
  }
 }
 row.height[p]=e;row.mat[p]=m;row.tone[p]=max(0,min(15,R(l)));if(e>row.peak)row.peak=e
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(1024);r.mat=new Uint8Array(1024);r.tone=new Uint8Array(1024)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1;r.peak=0}
 for(let i=lo;i<r.lo;i++)sample(r,i);
 for(let i=r.hi+1;i<=hi;i++)sample(r,i);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=1024){if(lo===r.lo)r.hi=lo+1023;else r.lo=hi-1023}
}

// ---------------------------------------------------------------- baked textures
// Beds of flagstone and shale: tone offset per half metre of rock, dark parting lines between them.
const BEDS=new Int8Array(2048);
for(let i=0,k=0;i<2048;k++){const a=2+F(rand(k*3+11)**2*13),t=R((rand(k*7+5)-.5)*7);for(let j=0;j<a&&i<2048;j++,i++)BEDS[i]=j===0&&rand(k+900)>.25?-6:t+(j===a-1?2:0)}
// Atlantic swell: a tileable sum of travelling directions, 0…15 with 7 as rest.
const swell=[];
function bakeSwell(){
 const N=256,t=new Float32Array(N*N),out=new Uint8Array(N*N),W=[];let lo=1e9,hi=-1e9;
 for(let k=0;k<26;k++){const b=1+F(rand(k*3+71)*(k<9?6:19)),a=R((rand(k*3+72)-.5)*(k<9?7:26));W.push([a,b,rand(k*3+73)*PI*2,1/(1+.55*hypot(a,b))])}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const [a,b,p,m] of W){const q=1-abs(sin((a*x+b*y)*PI/N*1+p*.5+.35*sin((x*2+y*3)*PI*2/N)));v+=m*(q*q-.35)}t[y*N+x]=v;lo=min(lo,v);hi=max(hi,v)}
 let mean=0;for(const v of t)mean+=v;mean/=N*N;
 for(let i=0;i<t.length;i++)out[i]=max(0,min(15,R(7+(t[i]-mean)*(t[i]>mean?8/(hi-mean):9/(mean-lo))*1.25)));
 swell.push(out);
 for(let s=N;s>4;s>>=1){const p=swell.at(-1),h=s>>1,q=new Uint8Array(h*h);for(let y=0;y<h;y++)for(let x=0;x<h;x++)q[y*h+x]=(p[2*y*s+2*x]+p[2*y*s+2*x+1]+p[(2*y+1)*s+2*x]+p[(2*y+1)*s+2*x+1]+2)>>2;swell.push(q)}
}
// Dry-stone wall, 256 texels = 5.6 m by 48 texels = 1.15 m, with gaps of daylight along the coping.
const stoneTile=[];let stoneLit=null;
function bakeStones(){
 const w0=256,h0=48,t=new Uint8Array(w0*h0),nx=20,ny=6,pt=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)pt.push((i+.5+(j&1)*.5+(rand(i*13+j*97)-.5)*.6)*w0/nx,(j+.5+(rand(i*17+j*71+3)-.5)*.5)*h0/ny,rand(i*19+j*53+8));
 for(let y=0;y<h0;y++)for(let x=0;x<w0;x++){
  let a=1e9,b=1e9,bx=0,by=0,br=0;
  for(let q=0;q<pt.length;q+=3){let dx=x-pt[q];if(dx>w0/2)dx-=w0;if(dx<-w0/2)dx+=w0;const dy=(y-pt[q+1])*1.55,e=dx*dx+dy*dy;if(e<a){b=a;a=e;bx=dx;by=dy;br=pt[q+2]}else if(e<b)b=e}
  const edge=sqrt(b)-sqrt(a),g=n(x,y,3);
  let v=edge<1.5?0:2+F(br*2.6)+(by<-2.6||bx<-4?1:0)-(by>3||bx>4.6?1:0)+(g>.55?1:0);
  if(y<7&&br<.45)v=9;else if(y<4&&edge<3)v=9;              // ragged coping
  if(v&&v<9&&n(x+50,y*1.6,17)>.42)v=7+(g>0?1:0);            // moss
  t[y*w0+x]=v
 }
 stoneTile.push({w:w0,h:h0,t})
 for(let k=0;k<3;k++){const p=stoneTile.at(-1),a=p.w>>1,b=p.h>>1,q=new Uint8Array(a*b);for(let y=0;y<b;y++)for(let x=0;x<a;x++){const v=[p.t[2*y*p.w+2*x],p.t[2*y*p.w+2*x+1],p.t[(2*y+1)*p.w+2*x],p.t[(2*y+1)*p.w+2*x+1]].sort((m,o)=>m-o);q[y*a+x]=v[1+((x+y)&1)]}stoneTile.push({w:a,h:b,t:q})}
}
const WALLC=[...STONE.map(c=>c.slice(1)),'4a7a38','74a048'].map(c=>parseInt(c,16));

// ================================================================ frame
const BH=320;
let below,belowD,w=0,h=0,buf,g,img,pix,over,og,oimg,opx,zb,sho,mark,edge,frontLayer,craft,silhouettes=[];
let z=0,t=0,X=0,sky={},we={},eye=2,eyeS=28,mid=0,f=1,clock=0,live=false,wasPlaying=false,wetness=0,wind=10;
const cuts=[260,560,1500,4200,10500,24000,34000,52000,84000,140000,240000];
function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
function clipClouds(c,W,H,k){
 const e=silhouettes[k];if(!e)return;
 c.beginPath();c.moveTo(0,0);
 for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}
 c.lineTo(W,0);c.closePath();c.clip()
}
function resize(W,H){
 const nw=min(900,max(1,R(BH*W/H)));if(nw===w)return;
 w=nw;h=BH;const make=()=>{const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=false;return c};
 buf=make();below=new Float32Array(w);belowD=new Float32Array(w);g=buf.getContext('2d');img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
 over=make();og=over.getContext('2d');oimg=og.createImageData(w,h);opx=new Uint32Array(oimg.data.buffer);
 frontLayer=make();zb=new Float32Array(w*h);sho=new Uint8Array(w*h);mark=new Uint8Array(w*h);
 edge=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w))
}
const fogOf=(air,d)=>min(31,R(31*sat(air(d)+.07*sm(500,5200,d)*(1-sm(2500,9000,z))+.30*sm(4600,12500,d)*(1-sm(1200,5200,z)))));
function raster(s){
 pix.fill(0);sho.fill(0);zb.fill(1e9);edge.fill(h);below.fill(0);belowD.fill(1);
 const air=WindWorld.atmosphere(eyeS,s),limit=WindWorld.horizon(eyeS)+WindWorld.horizon(1300);let cut=0,low=h;
 for(let r=0;r<rows.length;r++){
  const row=rows[r],d=row.d;if(d>limit)break;
  // Strips that fall on the same scanline add nothing: thin them out towards the horizon.
  if(d>150){const q=.55*d/(eyeS*f)/.0058,skip=q<2?1:q<4?2:q<8||d<30000?4:q<16||d<60000?8:16;if(skip>1&&r%skip)continue}
  while(cut<cuts.length&&d>=cuts[cut])silhouettes[cut++].set(edge);
  const k=f/d,base=mid+eyeS*k+f*d/diam;
  if(base-topOf(d)*k>h)continue;
  if((r&31)===0){low=0;for(let x=0;x<w;x++)if(edge[x]>low)low=edge[x]}
  if(base-topOf(d)*k>low)continue;
  const dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;load(row,F(start)-2,C(start+w*step)+2);
  if(base-row.peak*k>low+1)continue;
  const lat=d/(diam*f),ht=row.height,mt=row.mat,tn=row.tone,fog=fogOf(air,d)*M*16;
  for(let x=0;x<w;x++){
   const end=edge[x];if(!end)continue;
   const q=start+x*step,i=F(q),a=q-i,p=R(q)&1023,b=base+lat*(x-w*.5)**2,m=mt[p];
   const e0=ht[i&1023],e=m?max(ht[p]*.5,e0+(ht[(i+1)&1023]-e0)*a):0,top=max(0,R(b-e*k)),was=below[x],rise=e-was,run=d-belowD[x];below[x]=e;belowD[x]=d;if(top>=end)continue;
   if(!m){const v=tn[p]+1;for(let y=top,o=y*w+x;y<end;y++,o+=w){sho[o]=v;zb[o]=d}edge[x]=top;continue}
   const o0=fog+m*16,tone=tn[p],span=end-top,face=m===CLIFF||m===74||(d>130&&d<6400&&was<70&&rise>7&&rise>.62*run);
   if(span>2&&d<60000&&d>90){
    const wx=q*dx;
    if(face){
     // Flagstone and shale beds, buttresses and gullies in world space.
     const dip=11*nn(wx,620,41)+3*nn(wx,140,42),big=d<600?20:70,b1=n(wx,d*.4,big),b2=n(wx+31,d*.4,big*.36),crest=m===CLIFF||m===74?-1:top+max(1,R(1.6*k)),rock=fog+CLIFF*16,rt=7+R((m===CLIFF?tone-7:0)*.75),hall=n(wx,9.5,170),cv=F(wx/83),cr0=5+rand(cv*7+3)*11,cx0=(cv+.25+.5*rand(cv*5+1))*83,cu=1-((wx-cx0)/cr0)**2,cave=was<1&&d>470&&cu>0&&rand(cv*3)>.35?cr0*(1.1+rand(cv))*sqrt(cu):0,green=e-2-10*sat(n(wx,3,23)+.2)**1.6,unit=d<600?.9:3.1,surge=was<1&&d>130?max(0,(d<600?.7:1.2)+(d<600?1.2:3.4)*n(wx+t*2.2,t*3.1,d<600?6:21)+1.4*sin(t*1.15+wx*.03)):0;
     for(let y=top,o=y*w+x;y<end;y++,o+=w){
      const up=(b-y)/k;if(up<surge){pix[o]=foamInk[(fog/(M*16))*4+(up<surge*.6?3:1)];zb[o]=d;continue}
      const bed=(up+dip+1.2*n(wx,up,22))/unit,bi=F(bed),t0=BEDS[(bi*5)&2047],fr=bed-bi;
      // each bed breaks off at its own angle, so shadow blocks step sideways from ledge to ledge
      const side=b1+.55*b2+.34*(rand(bi*7+F(wx/(big*.55)+bi*.37))-.5),block=side>.30?-3:side>.02?-1:side>-.34?1:2;
      let v=block+(hall>.28?-2.2:hall<-.34?1.3:0)+t0*.30+(fr>.72&&(bi&3)===0?2.4:fr<.2&&t0<0?-1.6:0)+.9*n(wx,up*3,d<600?2.6:9);
      if(up<cave)v=-6.5+(up>cave*.8?1.5:0);else if(up<(d<600?1.2:5)+3*b2)v-=3;if(side>.42&&up<9+34*b2)v-=2.4;
      if(y<crest)pix[o]=lut[o0+tone];
      else if(up>green&&n(wx,up*2.2,6)>.05||fr>.6&&(bi&7)===2&&b2>.12)pix[o]=lut[fog+(b2>.2?70:71)*16+max(0,min(15,rt+R(v*.4)))];
      else pix[o]=lut[rock+max(0,min(15,rt+R(v)))];
      zb[o]=d
     }
    }else{
     const sc=d<6000?max(1.2,F(d/900)*3.6):d<20000?52:120,am=e>150&&d>6000?3:2;
     // slopes carry gullies that lean with the fall line
     for(let y=top,o=y*w+x;y<end;y++,o+=w){const up=(b-y)/k;pix[o]=lut[o0+max(0,min(15,tone+R(am*n(wx+up*.7,up*1.9+d*.2,sc)+.6*am*n(wx-up*.5,up*2.6,sc*.4))))];zb[o]=d}
    }
   }else{const ink=lut[o0+tone];for(let y=top,o=y*w+x;y<end;y++,o+=w){pix[o]=ink;zb[o]=d}}
   edge[x]=top
  }
 }
 // Close the seam between the last strip and the painted atmosphere.
 if(z>1500)for(let x=0;x<w;x++)if(edge[x]>0){const o=--edge[x]*w+x;pix[o]=lut[30*M*16+9]}
 while(cut<cuts.length)silhouettes[cut++].set(edge);
 return air
}
// Every water pixel: swell in three sizes, turquoise shallows, breaking surf and whitecaps.
function ocean(air){
 if(!swell.length)bakeSwell();
 const first=max(0,F(mid)-1),gale=sat((wind-8)/38),calm=1-sm(5000,16000,z);
 const layers=[[34,1.7,.62],[260,5.5,.50],[2600,14,.46],[23000,0,.34]].map(([m,v,c])=>({ts:256/m,v:t*v,c}));
 const pulse=t*1.15;
 for(let y=first;y<h;y++){
  const slope=(y+.5-mid)/f,q=slope*slope-4*eyeS/diam;let d=slope>0&&q>0?2*eyeS/(slope+sqrt(q)):0;
  const o=y*w;let any=false;for(let x=0;x<w;x+=3)if(sho[o+x]){any=true;break}if(!any)for(let x=1;x<w;x++)if(sho[o+x]){any=true;break}
  if(!any)continue;
  if(!d)d=WindWorld.horizon(eyeS);
  const px=d/f,fd=d*d/(eyeS*f),fg=fogOf(air,d),foot=max(px*1.25,fd*.4);
  const L=layers.map(a=>{const lv=min(swell.length-1,max(0,R(Math.log2(max(1,foot*a.ts))+.55))),n0=256>>lv,ts=a.ts/(1<<lv);return {t:swell[lv],m:n0-1,row:(F((d-a.v)*ts*1)&(n0-1))*n0,ts,off:a.v*.35,c:a.c*(lv>5?0:1)}});
  const [A,B,Cc,D]=L,x0=X-w*.5*px,sr=fg*17*16;
  for(let x=0;x<w;x++){
   const v=sho[o+x];if(!v||pix[o+x])continue;
   const wx=x0+x*px,a=A.t[A.row+(F((wx+A.off)*A.ts)&A.m)],b=B.t[B.row+(F((wx+B.off)*B.ts)&B.m)],c=Cc.t[Cc.row+(F(wx*Cc.ts)&Cc.m)],e=D.t[D.row+(F(wx*D.ts)&D.m)];
   const s=v-1,wave=(a-7)*A.c+(b-7)*B.c+(c-7)*Cc.c+(e-7)*D.c;
   // surf: bands roll in, collapse on the rocks and leave lace behind
   if(s>25&&d<26000){const thin=.9*sm(7000,22000,d);
    const band=sin(s*.30-pulse+(b-7)*.34),near=s>56?1.2:s>47?.34:0;
    if(near+band*.55+(a-7)*.11+gale*.3-(s<40?.5:.1)-thin>.72){pix[o+x]=foamInk[fg*4+max(0,min(3,1+R(near+(a-7)*.25)))];continue}
   }
   if(d<5200&&wave>7.4-3.6*gale&&a>9){pix[o+x]=foamInk[fg*4+(wave>8.4-3.6*gale?2:0)];continue}
   pix[o+x]=sea[sr+(s>>2)*16+max(0,min(15,R(6.4+wave)))]
  }
 }
}

// ---------------------------------------------------------------- compositing helpers
const texels=new WeakMap();
const px32=c=>{let p=texels.get(c);if(!p){p=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);texels.set(c,p)}return p};
const HEIGHT={sheep:124,lamb:140,collie:112,donkey:146,shepherd:116,tractor:104,puffin:112,gannet:112,stack:124,arch:120,cross:112,dolmen:76,kutter:92,currach:52,gorse:112,heather:108,thrift:104,bracken:108,boulder:92,hawthorn:116};
const NEAR=15.4;
let list=[],airF=null;
const veil=(ink,a)=>((ink&0xffffff)|(R(255*sat(a))<<24))>>>0;
function lay(p,o,ink,a){                                        // blend onto an existing or an empty pixel
 const q=p[o];if(!q)p[o]=veil(ink,a);else if(q>>>24===255)p[o]=mixInk(q,ink,a);else p[o]=veil(ink,max(a,(q>>>24)/255))
}
// far = drawn into the landscape before the clouds, tested against its depth
function blit(o){
 if(o.top)lid(o,...o.top);
 const s=S.get(o.name,o.frame,max(2,HEIGHT[o.name]*o.px),o.flip,o.haze),src=px32(s),W=s.width,H=s.height,x0=R(o.sx-s.ax),y0=R(o.sy-s.ay),far=o.d>130,out=far?pix:opx,a=o.alpha,lim=o.d*.992-.6,flag=o.d<NEAR&&!o.run?1:0;
 for(let y=max(0,-y0);y<H&&y0+y<h;y++){
  let i=y*W+max(0,-x0),p=(y0+y)*w+max(0,x0);
  for(let x=max(0,-x0);x<W&&x0+x<w;x++,i++,p++){
   const c=src[i];if(!c||zb[p]<lim)continue;
   if(a>=.97)out[p]=c;else lay(out,p,c,a);
   mark[p]=flag;
   if(far&&y0+y<edge[x0+x])lift(x0+x,y0+y,o.d)
  }
 }
}
function lift(x,y,d){for(let j=cuts.length-1;j>=0&&cuts[j]>d;j--)if(silhouettes[j][x]>y)silhouettes[j][x]=y}
const groundAt=(x,d)=>d<130?meadow(x,d):once('g'+R(x*2)+'|'+R(d*2),()=>height(x,d));
function put(name,frame,x,d,size,o={}){
 const k=f/d,sx=w*.5+(x-X)*k;if(sx<-260||sx>w+260)return null;
 const e=o.e??groundAt(x,d),q={name,frame,d,sx,sy:mid+(eyeS-e-(o.lift||0))*k+f*d/diam,k,px:HERD[name]?rung(size*k*HEIGHT[name]/100)/HEIGHT[name]:size*k/100,flip:!!o.flip,alpha:o.alpha??1,haze:o.haze??sat((d-90)/2600)*.8+(d>130?mistNow*.35*sm(130,1400,d):0),x,run:o.run};
 if(q.alpha<.03||q.sy<-40||q.sy-HEIGHT[name]*q.px>h)return null;
 if(eyeS>e+.5&&k>1.5&&!(o.lift>0))q.top=[x,d,e,size,!!o.flip];if(o.shade)q.shade=o.shade*k;q.gy=mid+(eyeS-e)*k;
 list.push(q);return q
}
const custom=(d,draw)=>list.push({d,draw});
function shadeUnder(o){
 // soft contact shadow, thrown a little to the right
 const rx=max(1,o.shade),ry=max(1,o.shade*.2),a=.34*(1-lamp.cover*.5)*(1-lamp.night*.6)*o.alpha,cx=o.sx+rx*.18,cy=o.gy;
 for(let y=max(0,F(cy-ry));y<=min(h-1,C(cy+ry));y++){const q=1-((y-cy)/ry)**2;if(q<=0)continue;const r=rx*sqrt(q);for(let x=max(0,R(cx-r));x<min(w,R(cx+r));x++)if((x+y)&1||q>.4)lay(opx,y*w+x,0xff1c2a16,a)}
}

// ---------------------------------------------------------------- real volumes
// Textured parallelograms in world space. Corner O, edges U (right) and V (up), seen from outside.
// The horizontal camera keeps upright fronts true; roofs, decks and backs open while climbing.
const inked=new WeakMap();
function shadeOf(c,k){
 k=R(k*16);let m=inked.get(c);if(!m)inked.set(c,m=new Map());let p=m.get(k);if(p)return p;
 const src=px32(c);if(k===16){m.set(k,src);return src}
 p=new Uint32Array(src.length);const q=k/16;for(let i=0;i<p.length;i++){const v=src[i];if(v)p[i]=(0xff000000|min(255,(v>>16&255)*q)<<16|min(255,(v>>8&255)*q)<<8|min(255,(v&255)*q))>>>0}
 m.set(k,p);return p
}
const LX=-.55,LD=-.42,LE=.72;
function quad(name,frame,ox,od,oe,ux,ud,ue,vx,vd,ve,o={}){
 // facing and light
 const nx=ud*ve-ue*vd,nd=ue*vx-ux*ve,ne=ux*vd-ud*vx,nl=hypot(nx,nd,ne)||1,tx=X-ox,td=-od,te=eyeS-(oe-od*od/diam);
 if(!o.both&&tx*nx+td*nd+te*ne<=0)return;
 const c0=min(od,od+ud,od+vd,od+ud+vd);if(c0<2)return;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 const P=[];for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){const d=od+a*ud+b*vd,k=f/d,x=w*.5+(ox+a*ux+b*vx-X)*k,y=mid+(te-a*ue-b*ve)*k;P.push(x,y);x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
 if(x1<0||x0>=w||y1<0||y0>=h||x1-x0<.5||y1-y0<.35)return;
 const [r0,r1,c1,c2]=o.win||[0,1,0,1],pu=hypot(P[2]-P[0],P[3]-P[1])/(r1-r0),pv=hypot(P[6]-P[0],P[7]-P[1])/(c2-c1),spec=TEXSIZE[name],H=max(pv,min(pu*spec,pv*2.2));
 const far=o.d?o.d>130:od>130,s=S.get(name,frame,max(2,min(150,rung(H*1.08))),false,far?sat((od-90)/2600)*.8+mistNow*.35*sm(130,1400,od):0);
 const lit=o.k??(.70+.40*max(0,(nx*LX+nd*LD+ne*LE)/nl)),src=shadeOf(s,lit),W=s.width,HH=s.height,out=far?pix:opx,flag=od<NEAR?1:0;
 // Moeller-Trumbore with the ray (rx,1,rz); every term is linear along the scanline
 const qx=td*ue-te*ud,qd=te*ux-tx*ue,qe=tx*ud-td*ux,sN=vx*qx+vd*qd+ve*qe,iu=1/f;
 const ya=max(0,F(y0)),yb=min(h-1,C(y1)),xa=max(0,F(x0)),xb=min(w-1,C(x1));
 for(let y=ya;y<=yb;y++){
  const rz=-(y+.5-mid)*iu;let rx=(xa+.5-w*.5)*iu,p=y*w+xa;
  for(let x=xa;x<=xb;x++,p++,rx+=iu){
   const px=ve-rz*vd,pd=rz*vx-rx*ve,pe=rx*vd-vx,det=ux*px+ud*pd+ue*pe;if(det>-1e-9&&det<1e-9)continue;
   const u=(tx*px+td*pd+te*pe)/det;if(u<0||u>=1)continue;const v=(rx*qx+qd+rz*qe)/det;if(v<0||v>=1)continue;
   const D=sN/det;if(zb[p]<D*.99-.6)continue;
   const c=src[F((1-(c1+(c2-c1)*v))*HH*.99999)*W+F((r0+(r1-r0)*u)*W)];if(!c)continue;
   out[p]=c;mark[p]=flag;if(far&&y<edge[x])lift(x,y,D)
  }
 }
}
const TEXSIZE={front:28/101,back:28/101,gable:50/60,thatch:46/112,slate:46/112,rust:46/112,facade:52/44,plain:1,stackpot:20/16,pottop:1,masonry:1,walltop:14/40,spire:60/40,lamphouse:60/96,lantern:.5,woolback:56/96,haytop:50/96,redtop:20/60,hide:40/90,deck:36/110,crown:80/120,bloomtop:80/120,rocktop:70/120};
// Local axes of a turned body: a along its front, b away from the viewer.
function frameOf(x,d,e,turn=0){const c=cos(turn),s=sin(turn);return (a,b,q)=>[x+a*c-b*s,d+a*s+b*c,e+q]}
function side(name,frame,P,Q,H,o){quad(name,frame,P[0],P[1],P[2],Q[0]-P[0],Q[1]-P[1],Q[2]-P[2],0,0,H,o)}
// Box with four walls and a lid. t = textures: front, side, top
function block(x,d,e,W,L,H,turn,t,o={}){
 const p=frameOf(x,d,e,turn),a=W/2,A=p(-a,0,0),B=p(a,0,0),D=p(a,L,0),E=p(-a,L,0),[tf,ff,ts,fs,tt,ft]=t;o={d,...o};
 side(ts,fs,D,E,H,o);side(ts,fs,E,A,H,o);side(ts,fs,B,D,H,o);side(tf,ff,A,B,H,o);
 if(eyeS>e+H){const T=p(-a,0,H),U=p(a,0,H),V=p(-a,L,H);quad(tt,ft,...T,U[0]-T[0],U[1]-T[1],0,V[0]-T[0],V[1]-T[1],0,o)}
}
// House with a pitched roof. g = eaves ratio index of the gable texture
function house(q){
 const {x,d,e,w:W,l:L,h:H,turn=0,front,ff=0,wall=5,g=0,roof,rf=0,over=.35,stacks=2}=q,R0=H/GABLE[g]-H,p=frameOf(x,d,e-.25,turn),a=W/2,o={d},H1=H+.25;
 side('back',ff,p(a,L,0),p(-a,L,0),H1,o);side('gable',wall+16*g,p(-a,L,0),p(-a,0,0),H1+R0,o);side('gable',wall+16*g,p(a,0,0),p(a,L,0),H1+R0,o);side(front,ff,p(-a,0,0),p(a,0,0),H1,o);
 const drop=R0*over/(L/2),A=p(-a-over*.8,-over,H1-drop),B=p(a+over*.8,-over,H1-drop),Z=p(-a-over*.8,L/2,H1+R0),A2=p(a+over*.8,L+over,H1-drop),B2=p(-a-over*.8,L+over,H1-drop),Z2=p(a+over*.8,L/2,H1+R0);
 quad(roof,rf,...A2,B2[0]-A2[0],B2[1]-A2[1],0,Z2[0]-A2[0],Z2[1]-A2[1],Z2[2]-A2[2],o);
 const pots=()=>{for(let i=0;i<stacks;i++){const c=p(i?a*.72:-a*.72,L/2-.35,H1+R0-.35);if(f/d>3)block(c[0],c[1],c[2],.85,.7,1.25,turn,['stackpot',0,'stackpot',0,'pottop',0],o)}};
 quad(roof,rf,...A,B[0]-A[0],B[1]-A[1],0,Z[0]-A[0],Z[1]-A[1],Z[2]-A[2],o);pots()
}
// Round towers from facets; bands = [radius,height,…]
function drum(name,frame,x,d,e,bands,m,o={}){
 for(let i=0;i+3<bands.length;i+=2){
  const [r0,h0,r1,h1]=[bands[i],bands[i+1],bands[i+2],bands[i+3]],rm=max(r0,r1)*1.0;
  for(let j=0;j<m;j++){const a0=PI*2*j/m,a1=PI*2*(j+1.06)/m,x0=x+cos(a0)*r0,d0=d-sin(a0)*-r0,xx=x+cos(a1)*r0,dd=d+sin(a1)*r0,k=r1/r0;
   quad(name,frame,x0,d0,e+h0,xx-x0,dd-d0,0,(x+cos((a0+a1)/2)*r1)-(x+cos((a0+a1)/2)*r0),sin((a0+a1)/2)*(r1-r0),h1-h0,{d,win:[(j%5)/5,(j%5+1)/5,o.v0??0,o.v1??1]})}
 }
}
function pyramid(x,d,e,W,L,H,turn,o={}){
 const p=frameOf(x,d,e,turn),a=W/2,c=[p(-a,0,0),p(a,0,0),p(a,L,0),p(-a,L,0)],t=p(0,L/2,H);
 for(const i of [2,3,1,0]){const A=c[i],B=c[(i+1)%4];quad('spire',0,...A,B[0]-A[0],B[1]-A[1],0,t[0]-(A[0]+B[0])/2,t[1]-(A[1]+B[1])/2,H,{d,...o})}
}
// Upper sides for painted figures: [texture, frame, x offset, height, width, depth, rise] in units of the figure's size
const LID={
 sheep:(s,fr)=>[['woolback',LOOKSET(fr),-.03,.62,.86,.52,.12]],lamb:()=>[['woolback',0,-.02,.55,.62,.34,.08]],collie:()=>[],donkey:()=>[['hide',0,-.06,.62,.80,.40,.10]],
 tractor:()=>[['haytop',0,-.95,.62,.86,.62,.10],['redtop',0,.42,.55,.52,.24,0]],kutter:()=>[['deck',0,.02,.155,1.06,.30,0],['redtop',0,-.005,.455,.33,.17,0]],currach:()=>[['deck',1,.02,.10,1.12,.22,0]],
 gorse:(s,fr)=>[['bloomtop',fr&1,0,.52,1.5,1.1,.28]],hawthorn:(s,fr)=>[['crown',fr&1,.36,.52,1.16,.95,.30]],boulder:(s,fr)=>[['rocktop',fr&3,0,.36,1.2,.80,.16]],
 stack:(s,fr)=>[['rocktop',4,[-.02,0,-.03,-.09][fr&3],[.95,.90,.62,.90][fr&3],[.34,.17,.62,.14][fr&3],[.30,.16,.46,.13][fr&3],.02]],arch:()=>[['rocktop',5,.0,.80,1.7,.34,.05]],dolmen:()=>[['rocktop',1,.02,.46,1.12,.52,.04]]
};
const LOOKSET=fr=>F(fr/32)%12;
function lid(o,x,d,e,size,flip){
 const list_=LID[o.name];if(!list_)return;
 for(const [name,fr,dx,H,W,L,rise] of list_(size,o.frame)){
  const top=e+H*size;if(eyeS<top)continue;const q=flip?-1:1,a=W*size/2;
  quad(name,fr,x+dx*size*q-a*q,d+(o.name==='kutter'||o.name==='currach'?-L*size*.35:0),top,a*2*q,0,0,0,L*size,rise*size,{d,both:1,k:1})
 }
}

// ---------------------------------------------------------------- dry-stone walls
function wallRun(pts,hgt=1.12){
 // Straight runs are cut into short pieces, so grass and sheep sort in front and behind.
 let u=0;
 for(let i=0;i+3<pts.length;i+=2){
  const [x0,d0,x1,d1]=[pts[i],pts[i+1],pts[i+2],pts[i+3]],len=hypot(x1-x0,d1-d0),m=max(1,C(len/3));
  for(let j=0;j<m;j++){const a=j/m,b=(j+1)/m,xa=mix(x0,x1,a),da=mix(d0,d1,a),xb=mix(x0,x1,b),db=mix(d0,d1,b),ua=u+len*a,ub=u+len*b;
   const lim=min(da,db)*w*.52/f+4;if(min(xa,xb)-X>lim*1.2+4||max(xa,xb)-X<-lim*1.2-4)continue;
   custom((da+db)/2,()=>wallPiece(xa,da,xb,db,ua,ub,hgt))}
  u+=len
 }
}
function wallPiece(xa,da,xb,db,ua,ub,hgt){
 if(!stoneTile.length)bakeStones();
 if(!stoneLit)stoneLit=[...WALLC].map(v=>abgr(...[v>>16,v>>8&255,v&255].map((q,i)=>lamp.channel(q,i))));
 let s0=w*.5+(xa-X)*f/da,s1=w*.5+(xb-X)*f/db;if(s0>s1){[xa,xb,da,db,ua,ub,s0,s1]=[xb,xa,db,da,ub,ua,s1,s0]}
 const ea=groundAt(xa,da),eb=groundAt(xb,db),dx=xb-xa,dd=db-da,dark=dd>abs(dx)*.4?1:0,out=da>130?pix:opx;
 for(let sx=max(0,R(s0));sx<min(w,R(s1));sx++){
  const m=(sx+.5-w*.5)/f,den=dx-m*dd,s=den?sat((m*da-(xa-X))/den):0,d=da+dd*s,k=f/d,u=mix(ua,ub,s),e=mix(ea,eb,s);
  const tile=stoneTile[k>42?0:k>21?1:k>10?2:3],ts=tile.w/5.6,tx=F(mod(u,5.6)*ts)%tile.w,tall=hgt*(1+.09*n(u,3,2.6)+(rand(F(u/5.6)*7+3)>.8&&mod(u,5.6)>3.4?-.45*sm(3.4,4.2,mod(u,5.6))*sm(5.6,5,mod(u,5.6)):0));
  const y1=mid+(eyeS-e)*k,y0=y1-tall*k,H=y1-y0,flag=d<NEAR?1:0;
  for(let y=max(0,R(y0));y<min(h,R(y1)+1);y++){const ty=min(tile.h-1,F((y+.5-y0)/H*tile.h));if(ty<0)continue;let v=tile.t[ty*tile.w+tx];if(v>8)continue;if(dark&&v>0&&v<7)v--;const p=y*w+sx;if(zb[p]<d*.99-.4)continue;out[p]=stoneLit[v];mark[p]=flag}
  // coping stones, .55 m deep, seen from above
  const yb=y1-tall*k-(eyeS-e-tall)*(k-f/(d+.55));for(let y=max(0,R(yb));y<min(h,R(y0)+1);y++){const p=y*w+sx;if(zb[p]<d*.99-.4)continue;const v=tile.t[(8>>(tile.w<256?1:0))*tile.w%tile.t.length+(tx+y*5)%tile.w];out[p]=stoneLit[v>6?v-1:min(6,3+(v&3))];mark[p]=flag}
 }
}

// ---------------------------------------------------------------- living grass
const grassRows=[];for(let d=1.5;d<96;d*=1.047)grassRows.push(d);
const LEANS=7,tufts=new Map();
// One tuft = up to a dozen blades, stored as dx,dy,tone triples from root to tip.
function tuft(j,k,v,l){
 const key=((j*8+v)*8+l)*2+(k*10|0)%2;let a=tufts.get(key);if(a&&a.k===k)return a;
 const tall=[.20,.31,.44][v>>1],seed=j*97+v*31,wide=.028*grassRows[j]*(w<300?.7:1)+.03,B=k>62?7:k>30?6:k>14?5:3,cell=new Map(),lean0=-.35+l*.27;
 for(let b=0;b<B;b++){
  const q=rand(seed+b*131),L=max(1,R(tall*k*(.45+.55*q))),bx=(b/B-.5)*k*wide*1.35+(q-.5)*2,ln=(lean0+(q-.5)*.55)*tall*k,wd=k*.017;
  for(let i=0;i<L;i++){const u=i/L,x=R(bx+ln*u*(.35+.65*u)),c=min(6,(k<34?1:0)+F(u*(k<34?3:3.7)+q*1.2)),y=-i,put=(xx,cc)=>cell.set(y*4096+xx,cc);
   if(wd*(1-u)>1.75)put(x-1,max(0,c-1));put(x,c);if(wd*(1-u*.7)>.8)put(x+1,c)}
 }
 a=new Int16Array(cell.size*3);let n0=0,x0=0,x1=0,y0=0;
 for(const [q,c] of cell){const y=R(q/4096),x=q-y*4096;a[n0++]=x;a[n0++]=y;a[n0++]=c;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y}
 a.k=k;a.x0=x0;a.x1=x1;a.y0=y0;tufts.set(key,a);return a
}
function grassRow(d,j){
 const k=f/d;if(mid+(eye-.7)*k>h+4&&eye>.7)return;
 const step=.028*d*(w<300?.7:1)+.03,reach=w*.51/k+.4,seed=j*98317,fade=min(3,F(d/24))*7;
 const gust=t*(1.1+wind*.05),press=(1-sm(.3,6,z))*(1-sm(3.5,9,abs(d-track))),amp=1.0+sat(wind/50)*2.1;
 for(let i=F((X-reach)/step);i<=(X+reach)/step;i++){
  const s=i+seed,r0=rand(s),root=(i+r0*.9)*step,X0=R(w*.5+(root-X)*k);if(X0<-20||X0>w+20)continue;
  const e=edgeAt(root);if(d>e-.6||abs(d-e+6.5+2.4*nn(root,19,31))<.55)continue;
  const Y0=R(mid+(eyeS-meadow(root,d)-(rand(s+5)-.5)*.055*eye)*k);if(Y0<0)continue;
  if(Y0<h&&X0>=0&&X0<w&&zb[Y0*w+X0]<d*.93-.3)continue;
  const lush=n(root,d,6.5)+.45*n(root,d,2.1);let hi=lush>.22?2:lush>-.28?1:0;
  const wave=sin(root*.52-gust*1.25+d*.31)*.6+sin(root*.19-gust*.74-d*.13);let lean=2.0+wave*amp;
  const back=X-root;if(press>0&&back>-2.5){const q=press*sm(-2.5,.5,back)*(1-sm(5,13,back));if(q>.45&&hi)hi--;lean+=q*(3.4+sin(back*3+d))}
  const hue=n(root+90,d,11)+.4*n(root,d,3),ramp=ramps[lush>.72&&hue>.1?3:hue>.28?1:hue<-.36?2:0],bright=fade+(wave>.75?1:0)+(hue>0?1:0),lim=fade+6;
  const a=tuft(j,k,hi*2+(rand(s+13)>.5?1:0),max(0,min(LEANS-1,R(lean)))),base=Y0*w+X0,safe=X0+a.x0>=0&&X0+a.x1<w&&Y0<h&&Y0+a.y0>=0;
  if(safe){for(let q=0;q<a.length;q+=3)opx[base+a[q]+a[q+1]*w]=ramp[min(lim,a[q+2]+bright)]}
  else for(let q=0;q<a.length;q+=3){const x=X0+a[q],y=Y0+a[q+1];if(x<0||x>=w||y<0||y>=h)continue;const p=y*w+x;opx[p]=ramp[min(lim,a[q+2]+bright)]}
  // buttercups, daisies and clover between the blades
  if(k>9){const q=rand(s+41);if(q>.955){const y=Y0+R(a.y0*.85),x=X0,c=bloom[q>.985?0:q>.97?1:2],r1=max(1,R(k*.022));if(y>1&&y<h-9&&x>1&&x<w-9)for(let u=0;u<r1+1;u++)for(let v=0;v<r1;v++)opx[(y+v)*w+x+u]=c[v?1:0]}}
 }
}
let bloom=[];

// ================================================================ inhabitants
const LOOKS=[0,3,6,12,15,1,4,22,9,2,18],vary=s=>32*LOOKS[F(rand(s)*10.99)];
// A ladder of sizes keeps the number of baked poses small.
const rung=v=>{let a=6;while(a*1.18<v)a*=1.18;return a};
const HERD={sheep:1,lamb:1,collie:1};
function flocks(vis){
 // Loose grazing groups along the whole pasture. The bold ones look up, the timid ones bolt.
 const P=18,far=w*.5*62/f+24;
 for(let i=F((X-far)/P)-1;i<=F((X+far)/P)+1;i++){
  if(rand(i*19+4)<.10)continue;
  const kind=kindAt(F((i+.5)*P/sceneP)),count=3+F(rand(i*23+1)*4),band=rand(i*37+6),cd=band<.46?11.5+rand(i*5)*5.5:band<.76?19+rand(i*5)*10:31+rand(i*5)*16,cx=i*P+rand(i*29)*11;
  for(let j=0;j<count;j++){
   const s=i*401+j*57,d=max(9.4,cd+(rand(s+1)-.5)*(8+cd*.2));let x=cx+(rand(s+3)-.5)*19,flip=rand(s+4)<.42;
   if(kind===6&&d<30||d>edgeRaw(x)-3)continue;
   if(abs(x-X)>w*.5*d/f+16)continue;
   const size=1.26*(.9+rand(s+2)*.2),look=vary(s+11),mode=rand(s+5),gap=x-X-(3+rand(s+7)*7);let pose;
   const timid=mode>.60&&d<34&&gap<0;
   if(timid){
    // bolt: accelerate away, then slow to a walk
    const a=-gap/cr,v=7.5+rand(s+8)*3;x+=a<2.2?v*a*a/(a+.35):v*2.2*2.2/2.55+(1-Math.exp(-(a-2.2)*1.2))*v*.7;flip=false;pose=a<3.4?8+(F(a*17+s)&7):16+(F(a*7)&7)
   }else if(gap<13&&mode<.34)pose=24;
   else if(mode<.30){const q=t*.5+rand(s+8)*9;pose=4+(F(t*5+s)&3);if(q%6>4)pose=24}
   else if(mode<.42){const q=(t*(.25+.1*rand(s))+rand(s+8)*9)%9;x+=(flip?-1:1)*(q-4.5)*.5;pose=16+(F(q*13)&7)}
   else pose=F(t*2.1+rand(s+9)*4)%9>5?4+(F(t*5)&3):F(t*1.7+rand(s+9)*4)&3;
   put('sheep',look+pose,x,d,size,{flip,alpha:vis,shade:.72});
   if(j<2&&rand(s+20)<.42){
    // lamb at foot, bouncing for no reason at all
    const q=t*1.5+rand(s+21)*7,hop=q%5<2.6,xx=x+(flip?1:-1)*(1.1+.5*sin(q*.6)+(hop?.4*sin(q*2):0));
    put('lamb',hop?F(q*8)&7:8+(F(q)&1),xx,max(9,d-.8),.66,{flip:rand(s+22)<.5,alpha:vis,shade:.34})
   }
  }
 }
 // The great run: a flock gallops alongside the glider with the dog on its heels.
 const cycle=43,q=mod(t-7,cycle),on=q<27;
 if(on){
  const no=F((t-7)/cycle),slip=(1-sm(0,6,q))*34-sm(19,27,q)*40;                // caught up from ahead, falls behind at the end
  for(let j=0;j<19;j++){
   const s=no*911+j*83,lane=j%5,d=[13.2,17,21.5,27,33][lane]+rand(s)*2.4,x=X+slip+ (F(j/5)-1.5)*(3.7+lane*1.7)+rand(s+1)*2.6+lane*.8+.8*sin(t*.7+j*1.9)-1;
   if(d>edgeRaw(x)-2)continue;
   const lamb=j%6===5,ph=t*(lamb?3.3:2.55)+rand(s+3);
   put(lamb?'lamb':'sheep',(lamb?0:vary(s+5)+8)+(F(ph*8)&7),x,d,(lamb?.72:1.3)*(.93+.14*rand(s+4)),{alpha:vis,shade:lamb?.36:.74,run:1})
  }
  const dx=X+slip-(w*.5*20/f)*.72+2.4*sin(t*.9);put('collie',F(t*15)%6,dx,20+3.5*sin(t*.55),.98,{alpha:vis,shade:.5,run:1})
 }
}
const smokes=[];
const RT=['masonry',0,'masonry',1,'walltop',0],mas=(a,b=1)=>['masonry',a,'masonry',b,'walltop',a&1];
function tower(x,d){
 const e=groundAt(x,d)-.3;drum('masonry',1,x,d+2.6,e,[2.7,0,2.45,6.4],14);drum('masonry',2,x,d+2.6,e,[2.45,6.4,2.25,12.4],14);drum('masonry',3,x,d+2.6,e,[2.25,12.4,2.1,15.4],14);
 drum('masonry',0,x,d+2.6,e,[2.35,15.4,1.7,16.7,1.05,17.8,.35,18.9],14);
 quad('masonry',5,x-.75,d-.18,e+2.6,1.5,0,0,0,.05,2.5);quad('masonry',4,x-.45,d+.16,e+9,.95,0,0,0,.04,1.6)
}
function chapel(x,d){const e=groundAt(x,d)-.3;block(x-4.4,d+5.5,e,9,.8,2.4,0,mas(2));block(x-8.6,d,e,.8,6,2.7,0,mas(3));block(x+3.8,d+1,e,.8,5,1.6,0,mas(6,6));block(x-6.6,d,e,3.4,.8,2.2,0,mas(1));block(x-2.7,d,e,4.4,.8,4.4,0,mas(4));block(x-2.7,d,e+4.4,2.4,.8,1.1,0,mas(0));block(x+1.6,d,e,4.2,.8,1.5,0,mas(6,6))}
function castle(x,d){
 // roofless keep: rear wall, flanks, then the breached front
 const e=groundAt(x,d)-.4,B=(a,b,W,L,H,fr,sd=1)=>block(x+a,d+b,e,W,L,H,0,mas(fr,sd));
 B(-3.4,8.6,5.4,1.3,13,7);B(1.6,8.6,4.6,1.3,9,2);B(-5.6,1.3,1.4,7.4,12.4,1,3);B(3.6,1.3,1.4,3.4,6.2,6,6);B(3.6,4.7,1.4,4,8.4,2,6);
 B(-4.3,0,4,1.3,14.2,7);B(-1,0,2.6,1.3,12.4,4);B(1.3,0,2,1.3,8.8,3);B(3.2,0,1.8,1.3,5.6,6,6);
 for(const [a,H] of [[-5.9,14.2],[-3.9,14.2],[-2,12.4]])block(x+a,d,e+H,.95,1.3,1.1,0,mas(0));
 block(x-10,d+2,e,7,.9,3,0,mas(6,6));block(x-13,d+2,e,.9,7,2.4,0,mas(1));block(x+8,d+1,e,6.4,.9,2.1,0,mas(6,6));quad('masonry',5,x-5.1,d-.05,e,1.7,0,0,0,0,2.9)
}
function church(x,d,e,turn,lit){house({x:x+4,d,e,w:15,l:7,h:4.6,turn,front:'masonry',ff:lit?4:4,wall:8,g:0,roof:'slate',stacks:0});const p=frameOf(x,d,e,turn),q=p(-6,1.2,0);block(q[0],q[1],e-.3,4.6,4.6,12,turn,mas(4,2));pyramid(q[0],q[1],e+11.7,5,4.6,10,turn)}
function lamp3(x,d,e,on){
 drum('lamphouse',0,x,d,e-1,[3.4,0,2.3,19],12);drum('lamphouse',0,x,d,e-1,[2.9,19,2.9,20],12,{v0:.45,v1:.5});drum('lantern',on?1:0,x,d,e-1,[1.8,20,1.8,23.4],10);drum('redtop',0,x,d,e-1,[2.2,23.4,1.5,24.8,.3,26],10);
 house({x:x+11,d:d-1,e,w:10,l:5.5,h:2.8,turn:-.12,front:'front',ff:0+(on?8:0),wall:5,roof:'slate'})
}
function scenes(vis){
 const reach=w*.5*92/f+30;
 for(let i=F((X-reach)/sceneP)-1;i<=F((X+reach)/sceneP)+1;i++){
  const kind=kindAt(i),c=(i+.5)*sceneP,s=i*617,r=q=>rand(s+q),lit=lamp.night>.3||lamp.dusk>.45||lamp.cover>.8;
  const P=(name,fr,x,d,size,o={})=>put(name,fr,c+x,d,size,{alpha:vis,...o});
  if(kind===0){
   const d=60+r(1)*6,door=F(r(2)*4);
   const turn=(r(8)-.5)*.5,e0=meadow(c,d);custom(d,()=>house({x:c,d,e:e0,w:9.6,l:5.4,h:2.7,turn,front:'front',ff:door+(lit?8:0),wall:5,g:0,roof:'thatch',rf:door,over:.5}));smokes.push(c+3.4*cos(turn),d+2.7+3.4*sin(turn),e0+6.1,s);if(r(3)>.4)smokes.push(c-3.4*cos(turn),d+2.7-3.4*sin(turn),e0+6.1,s+9);
   P('hawthorn',r(4)>.5?1:0,-13,d+3,6.2);P('hawthorn',1,17+r(5)*4,d+5,5.2);P('gorse',1,-19,d-6,1.6);P('gorse',2,14,d-9,1.3);
   P('donkey',[0,0,1,1,2,2,3][F(t*1.4+s)%7],9.5,d-13,1.28,{flip:r(6)>.5,shade:.6});
   P('shepherd',0,-5.4,d-4,1.75,{shade:.3});
   wallRun([c-34,d-7,c-14,d-9.5,c-3,d-10.5]);wallRun([c+1.6,d-10.5,c+20,d-9,c+36,d-14]);
   if(r(7)>.45){const xx=c+21,dd=d+9;custom(dd,()=>house({x:xx,d:dd,e:meadow(xx,dd),w:7,l:5,h:2.6,turn:-.5,front:'plain',ff:5,wall:5,g:0,roof:'rust',stacks:0}))}
  }else if(kind===1){
   custom(70,()=>tower(c-5,68));custom(66,()=>chapel(c+11,64));P('cross',0,-13,31,3.6,{shade:.7});P('cross',0,9,46,3.4);P('cross',0,19,24,2.9,{shade:.6});P('boulder',1,13,38,1.2);P('hawthorn',0,20,66,5.4);wallRun([c-40,50,c-20,54,c-7,53]);wallRun([c+3,53,c+24,51,c+44,46])
  }else if(kind===2){
   const step=t*1.1%40-20;P('shepherd',F(t*7)&7,-7+step*.3,29,1.86,{shade:.35});P('collie',6+(F(t*3)&1),-1+step*.3+2*sin(t*.5),25,.95,{shade:.5});P('collie',8,-15,34,.95,{shade:.5});
   for(let j=0;j<9;j++)P('sheep',vary(s+j*7)+16+(F(t*7+j*3)&7),4+j*1.25+step*.3+r(j+40),27+r(j+50)*8,1.26,{shade:.72});
   wallRun([c-50,43,c-20,39,c+12,41,c+48,37]);P('gorse',0,26,46,1.7);P('gorse',3,31,44,1.4)
  }else if(kind===3){
   const x=(t*3.2+r(1)*50)%74-37;P('tractor',F(t*7)&3,x,35,3.1,{shade:2.6});wallRun([c-56,46,c-18,44,c+20,46,c+54,43]);P('hawthorn',1,-26,49,5.6);P('hawthorn',0,24,51,6);custom(54,()=>house({x:c+5,d:52,e:meadow(c+5,52),w:9,l:5,h:2.7,turn:.35,front:'front',ff:1+(lit?8:0),wall:5,roof:'slate'}));
   for(let j=0;j<4;j++)P('boulder',j&1,-30+j*17+r(j+9)*6,24+r(j+11)*14,.55)
  }else if(kind===4){
   custom(74,()=>castle(c,66));P('hawthorn',0,17,66,5);P('boulder',0,-14,60,1.7);P('boulder',1,11,58,1.2);P('gorse',2,-24,58,1.8);P('cross',0,-21,40,2.8);wallRun([c+16,60,c+30,52,c+37,38,c+40,26])
  }else if(kind===5){
   P('dolmen',0,0,33,5.4);for(let j=0;j<11;j++)P('boulder',j&3,-24+j*5+r(j)*3,18+r(j+20)*28,.4+r(j+30)*.9);P('sheep',vary(s+3)+24,-4.4,31,1.3,{shade:.7});P('lamb',F(t*9)&7,3.4,28,.66,{shade:.3});P('hawthorn',1,22,44,4.6)
  }else if(kind===6){
   // a cove bites into the pasture: puffins and sea pinks on the brink
   for(let j=0;j<26;j++){const x=-30+j*2.4+r(j)*1.6,wx=c+x,d=min(edgeRaw(wx)-1.4-r(j+60)*9,30);if(d<9)continue;const q=F(t*1.3+r(j+90)*9)%7;P('puffin',q===3?1:q===5&&F(t*9)&1?2:0,x,d,.44,{flip:r(j+80)<.5,shade:.13})}
  }else if(kind===7){
   for(let j=0;j<13;j++)P('gorse',F(r(j)*4),-44+j*7+r(j+10)*5,17+r(j+20)*28,1.0+r(j+30)*.9,{shade:1.2});wallRun([c-58,30,c-30,33,c+4,29,c+30,34,c+58,40]);P('boulder',2,8,20,1.1)
  }else{
   P('donkey',[0,1,0,1,2,3,2][F(t*1.5+s)%7],-4,22,1.3,{shade:.62});P('donkey',[2,3,2,0,1,0,1][F(t*1.3)%7],2.6,26,1.22,{flip:true,shade:.6});wallRun([c-50,25,c-26,29,c-9,30.5]);wallRun([c+.5,30.8,c+24,33,c+50,28]);P('hawthorn',0,-22,42,5.6);P('cross',0,17,27,3.2,{shade:.6})
  }
 }
 // Cushions of colour everywhere: sea pinks near the brink, heather and bracken inland.
 const Q=2.9,far=w*.5*50/f+4;
 for(let i=F((X-far)/Q);i<=(X+far)/Q;i++)for(let j=0;j<7;j++){
  const s=i*733+j*91,x=i*Q+rand(s+3)*Q,e=edgeRaw(x),shoreSide=j<2,d=shoreSide?e-1-rand(s+4)*(j?16:5):j<5?7.6+rand(s+4)*13:14+rand(s+4)*30;if(d<7.6||d>e-.8||abs(x-X)>w*.5*d/f+2)continue;
  const p=n(x,d,shoreSide?13:17),sw=sin(t*2.1+x*.7+d)>0?4:0;
  if(shoreSide){if(p+rand(s+5)*.6<.05)continue;put('thrift',(s&3)+sw,x,d,.30+rand(s+6)*.16,{alpha:vis})}
  else{if(rand(s+5)>.62)continue;if(p>.36)put('heather',(s&3)+sw,x,d,.26+rand(s+6)*.34,{alpha:vis});else if(p<-.40)put('bracken',(s&3)+sw,x,d,.62+rand(s+6)*.3,{alpha:vis});else if(p>-.12&&p<.10)put('thrift',(s&3)+sw,x,d,.18+rand(s+6)*.20,{alpha:vis});else if(rand(s+8)<.16)put('boulder',s&3,x,d,.35+rand(s+9)*.5,{alpha:vis})}
 }
}
// ---------------------------------------------------------------- the bay
const anchors=new Map();
function once(key,make){let v=anchors.get(key);if(v===undefined){if(anchors.size>9000)anchors.clear();v=make();anchors.set(key,v)}return v}
const spots=[];
function bay(){
 spots.length=0;
 const vis=z<1300?1:0;
 if(vis){
  // Stacks and arches, each in open water with a white collar of surf.
  const P=520,reach=w*.5*900/f+160;
  for(let i=F((X-reach)/P)-1;i<=F((X+reach)/P)+1;i++)for(let j=0;j<3;j++){
   const s=i*617+j*37,o=once('r'+s,()=>{const x=(i+.12+.3*j+.14*rand(s))*P,arch=j===1&&mod(i,3)<2;let d=mix(330,max(360,nearShore(x)-70),rand(s+1)**.7);for(let q=0;q<6&&shore(x,d)>(arch?-34:-14);q++)d-=26;return d>190&&shore(x,d)<-12&&rand(s+2)>.10?{x,d,arch,fr:F(rand(s+3)*4),size:arch?50+rand(s+4)*26:24+rand(s+4)*46}:null});
   if(!o)continue;const q=put(o.arch?'arch':'stack',o.arch?o.fr&1:o.fr,o.x,o.d,o.size,{e:-1.2,alpha:vis});if(!q)continue;
   spots.push(o.x,o.d,o.size,o.arch?1.05:o.fr===2?.5:.34,s);
   custom(o.d-1,()=>{collar(o.x,o.d,o.size*(o.arch?1.06:o.fr===2?.5:.36),s,vis,o.arch);birds(o.x,o.d,o.size,s,vis)})
  }
  // Trawlers, and currachs rowing out.
  const B=430,br=w*.5*420/f+60;
  for(let i=F((X-br)/B)-2;i<=F((X+br)/B)+2;i++){
   const s=i*911+5,kut=i&1,d=(kut?215:178)+rand(s)*110,x=(i+.5)*B+(t*(kut?3.4:1.5)+rand(s+1)*120)%160-80;if(shore(x,d)>-12)continue;
   const roll=sin(t*1.7+s),e=.35*sin(t*1.3+s)-.3;
   if(kut){put('kutter',(roll>0?1:0)+(lamp.night>.3||lamp.dusk>.45?2:0),x,d,17,{e,alpha:vis});custom(d-.5,()=>wake(x-7,d,20,vis,s))}else{put('currach',F(t*3)&3,x,d,9.5,{e,alpha:vis});custom(d-.5,()=>wake(x-4,d,8,vis,s))}
  }
 }
 // Lights and houses on the opposite shore.
 const far=z<2300?1:0;
 if(far){
  const L=2900,lr=w*.5*2600/f+200;
  for(let i=F((X-lr)/L)-1;i<=F((X+lr)/L)+1;i++){
   const o=once('l'+i,()=>{const x=i*L+520+rand(i*7+1)*900;let d=nearShore(x)-120;for(let k=0;k<90&&(shore(x,d)<34);k++)d+=8;return {x,d,e:height(x,d)}});
   const on=lamp.night>.25||lamp.dusk>.3||lamp.cover>.6;custom(o.d,()=>lamp3(o.x,o.d,o.e,on));if(on)custom(o.d-2,()=>beam(o,i))
  }
  // Harbour towns where the cliffs come down to the water.
  const lamps=lamp.night>.3||lamp.dusk>.6?8:0,T=11,tr=w*.5*1900/f+60;
  for(let i=F((X-tr)/T);i<=(X+tr)/T;i++)for(let j=0;j<4;j++){
   const o=once('t'+i+'|'+j,()=>{const x=(i+.5)*T+(j&1)*5;if(cliffTop(x)>27-j*4||rand(F(i/40)*31)<.2||rand(i*5+j)<.10+.17*j)return null;let d=nearShore(x)-140;for(let k=0;k<90&&shore(x,d)<13+j*24;k++)d+=6;const e=height(x,d);return e>34?null:{x,d,e,c:F(rand(i*7+j*3)*8),shop:j===0&&rand(i*3)<.4?16:0,hh:5.4+rand(i*9+j)*2.4,church:j===3&&mod(i,37)===9,turn:(rand(i*11+j)-.5)*.16}});
   if(!o||abs(o.x-X)*f/o.d>w*.5+40)continue;custom(o.d,()=>o.church?church(o.x,o.d,o.e,o.turn,lamps):house({x:o.x,d:o.d,e:o.e,w:10.2,l:8,h:o.hh,turn:o.turn,front:'facade',ff:o.c+lamps+o.shop,wall:o.c,g:1,roof:'slate'}))
  }
  // Farmsteads and wind-shorn trees among the fields.
  const G=150,dmax=min(6200,1500+z*7);
  for(let b=F(560/G);b<dmax/G;b++){const gr=w*.5*(b+1)*G/f+60;if(mid+(eyeS-260)*f/(b*G)>h)continue;
   for(let a=F((X-gr)/G);a<=(X+gr)/G;a++){
    const s=a*733+b*4759,o=once('f'+s,()=>{if(rand(s)<.34)return null;const x=(a+rand(s+1))*G,d=(b+rand(s+2))*G,q=shore(x,d);if(q<46)return null;const e=height(x,d,q);if(e>190||abs(height(x+14,d)-e)>5)return null;return {x,d,e,k:rand(s+3),t:(rand(s+4)-.5)*2.4}});
    if(!o)continue;const px=f/o.d;
    if(o.k<.42){if(px*10>2)custom(o.d,()=>farm(o,s,lamps))}
    else if(px*6>1.6)for(let j=0;j<3;j++)put('hawthorn',(s+j)&1,o.x+j*7*(o.t>0?1:-1),o.d+j*3,5+rand(s+j)*3,{e:o.e})
    else if(px*2>.3)custom(o.d,()=>dot(w*.5+(o.x-X)*px,mid+(eyeS-o.e)*px,o.d,lit3(48,70,46)))
   }
  }
  // Isles: a hamlet round a pier, walled plots, a flock and a cross.
  const ir=w*.5*460/f+220;
  for(let i=F((X-ir)/ISLE)-1;i<=(X+ir)/ISLE;i++){
   const q=isleAt(i);if(!q)continue;const o=once('i'+i,()=>{const a=[];const spot=(x,d,m)=>{const s=shore(x,d);return s>m&&d<nearShore(x)-170?height(x,d,s):0};
    for(let j=0;j<9;j++){const x=q.x+(j-4+rand(q.s+j)*.6)*13,d=q.d-q.b*(.18+.42*rand(q.s+j*3)),e=spot(x,d,9);if(e&&rand(q.s+j*5)>.18)a.push({t:'h',x,d,e,turn:(rand(q.s+j*7)-.5)*1.1,k:rand(q.s+j*11),n:j})}
    for(let j=0;j<36;j++){const x=q.x+(rand(q.s+j+60)-.5)*q.a*1.7,d=q.d+(rand(q.s+j+80)-.52)*q.b*1.6,e=spot(x,d,8);if(e)a.push({t:rand(q.s+j)<.14?'w':rand(q.s+j)<.2?'g':'s',x,d,e,n:j,k:rand(q.s+j*3)})}
    const W=[];for(let j=0;j<4;j++){const x=q.x+(j-1.6)*q.a*.42,run=[];for(let m=0;m<7;m++){const d=q.d-q.b*.34+m*q.b*.2,xx=x+5*n(j*9,m,2);if(spot(xx,d,7))run.push(xx,d)}if(run.length>3)W.push(run)}
    for(let j=0;j<2;j++){const run=[];for(let m=0;m<15;m++){const x=q.x-q.a*.8+m*q.a*.115,d=q.d-q.b*.05+j*q.b*.42+4*n(m,j*7,2);if(spot(x,d,7))run.push(x,d)}if(run.length>3)W.push(run)}
    return {a,W}});
   for(const run of o.W)wallRun(run,1.25);
   for(const b of o.a){
    if(b.t==='h'){custom(b.d,()=>house({x:b.x,d:b.d,e:b.e,w:9+b.k*2,l:5.4,h:2.7,turn:b.turn,front:'front',ff:(b.n&3)+(lamps||lamp.cover>.8?8:0),wall:5,roof:b.k<.6?'thatch':'slate',rf:b.n&3,over:.45}));if(b.k>.3)smokes3.push(b.x,b.d+2,b.e+6,b.n*31+i)}
    else if(b.t==='g')put('gorse',b.n&3,b.x,b.d,2,{e:b.e});
    else if(b.t==='w')put('hawthorn',b.n&1,b.x,b.d,5+b.k*2,{e:b.e});
    else put('sheep',vary(b.n+q.s)+(F(t*1.4+b.k*9)%5>2?F(t*2+b.n)&3:4),b.x+sin(t*.1+b.n)*2,b.d,1.7,{e:b.e,flip:b.k<.5})
   }
  }
 }
}
const smokes3=[];
function farm(o,s,lamps){
 const k=o.k*2.4,far=f/o.d<1.1;house({x:o.x,d:o.d,e:o.e,w:11,l:6,h:3,turn:o.t*.5,front:'front',ff:(s&3)+lamps,wall:5,roof:k<.4?'thatch':'slate',rf:s&3,stacks:far?0:2});
 const p=frameOf(o.x,o.d,o.e,o.t*.5),q=p(13,5,0);house({x:q[0],d:q[1],e:o.e,w:12,l:7,h:3.4,turn:o.t*.5+1.4,front:'plain',ff:k<.7?9:8,wall:k<.7?9:8,roof:'rust',stacks:0});
 if(!far){const c=p(-10,3,0),b=p(20,-2,0);put('hawthorn',0,c[0],c[1],6,{e:o.e});blit(list.pop()||{name:'hawthorn',frame:0,sx:-999,sy:0,px:.1,d:200,alpha:1,haze:0})}
}
function dot(x,y,d,ink,a=1,s=1){x=R(x);y=R(y);for(let j=0;j<s;j++)for(let i=0;i<s;i++){const X1=x+i,Y1=y+j;if(X1<0||X1>=w||Y1<0||Y1>=h)continue;const p=Y1*w+X1;if(zb[p]<d*.985)continue;if(d>130)lay(pix,p,ink,a);else lay(opx,p,ink,a)}}
const lit3=(r,gg,b)=>abgr(lamp.channel(r,0),lamp.channel(gg,1),lamp.channel(b,2));
function collar(x,d,half,s,vis,arch){
 const k=f/d,y=mid+eyeS*k,white=lit3(244,250,250),pale=lit3(178,212,214),W=half*k;
 for(let i=-R(W*1.25);i<=W*1.25;i++){
  const u=i/W,wx=i/k,v=.5+.5*sin(t*1.5+s+wx*.09)+.6*n(wx+s,t*.8,5),ring=sqrt(max(0,1-(u/1.3)**2));
  const hgt=(1+v*2.2*(k>1?1.4:1))*ring;for(let j=0;j<hgt;j++)dot(w*.5+(x-X)*k+i,y+1-j+ring*2*k*.5,d,j>hgt-1.4?pale:white,vis);
  if(rand(R(wx*2)+s)>.35)dot(w*.5+(x-X)*k+i,y+ring*(3+2.4*v)*max(1,k*.8),d,pale,.7*vis)
 }
 // now and then a swell explodes against the rock
 const q=(t*.31+rand(s))%1;if(q<.34){const a=q/.34;for(let i=0;i<34;i++){const r=rand(i+s),u=(rand(i*3+s)-.62)*half*.8,H=half*(.25+.5*r)*(4*a*(1-a));dot(w*.5+(x-X-half*.75+u*.4)*k+(r-.5)*a*half*k*.5,y-H*k,d,i&1?white:pale,(1-a*.7)*vis,k>1.4&&i%3===0?2:1)}}
}
function birds(x,d,size,s,vis){
 const k=f/d,white=lit3(250,252,250),dark=lit3(70,78,92),L=size;
 for(let i=0;i<17;i++){const r=rand(i*7+s),a=t*(.28+.3*r)*(i&1?1:-1)+r*40,X1=w*.5+(x-X+cos(a)*L*(.4+.7*r))*k,Y1=mid+(eyeS-L*(.55+.65*rand(i+s+3))-sin(a*1.7)*4)*k,fl=sin(t*9+i*2)>0?1:0,B=cos(a)>.2?dark:white;dot(X1,Y1,d,B,vis);dot(X1-1,Y1-fl,d,B,vis);dot(X1+1,Y1-fl,d,B,vis);if(k>1.3){dot(X1-2,Y1-fl*2,d,B,vis);dot(X1+2,Y1-fl*2,d,B,vis)}}
}
function wake(x,d,len,vis,s){const k=f/d,y=mid+(eyeS)*k,c=lit3(222,240,240);for(let i=0;i<len*k;i++){const u=i/(len*k);if(rand(R(i+t*9)+s)<.45+.4*u)continue;dot(w*.5+(x-X)*k-i,y+R(u*2.4*k*(i&1?.7:-.1)),d,c,(1-u)*.8*vis)}}
function beam(o,i){
 const k=f/o.d,x=w*.5+(o.x-X)*k,y=mid+(eyeS-o.e-25)*k,a=t*.9+i*2,c=cos(a),strong=lamp.night*.55+.25*lamp.cover+.12;
 for(const q of [1,-1]){const dir=c*q,len=abs(dir)*260+18,W=1-abs(dir);for(let j=2;j<len;j++){const v=j/len,ww=1+j*.055;for(let b=-ww;b<=ww;b++){const X1=R(x+Math.sign(dir)*j),Y1=R(y+b);if(X1<0||X1>=w||Y1<0||Y1>=h)continue;const p=Y1*w+X1;if(zb[p]<o.d*.98)continue;lay(pix,p,0xffb4e4ff,strong*(1-v)*(1-abs(b)/(ww+1))*.8)}}}
 for(let j=-3;j<=3;j++)for(let b=-3;b<=3;b++)if(j*j+b*b<11)dot(x+j,y+b,o.d-9,0xffc8f0ff,.8*sat(1.2-hypot(j,b)/3.4))
}
function gannets(vis){
 // A skein of gannets keeps the glider company over the bay; some fold up and plunge.
 const cycle=43,q=mod(t-31,cycle),slip=-(1-sm(0,6,q))*60+sm(15,22,q)*80;
 if(q<22)for(let j=0;j<7;j++){const s=j*83,rank=C(j/2)*(j&1?1:-1),d=34+rank*2.6,x=X+slip+8-abs(rank)*3.2+1.2*sin(t*.5+j);put('gannet',(t*.6+j*.37)%2<1.2?F((t*2.2+rand(s))*8)&7:8,x,d,1.9,{e:SEA+3.4+.7*abs(rank)+.6*sin(t*.8+j*1.7),alpha:vis,haze:0})}
 const P=95,reach=w*.5*170/f+30;
 for(let i=F((X-reach)/P)-1;i<=(X+reach)/P+1;i++)for(let j=0;j<3;j++){
  const s=i*419+j*61,d=92+rand(s)*75,c=(t*.19+rand(s+1))%1,x=(i+rand(s+2))*P+c*30,H=26+rand(s+3)*16;
  if(c<.72)put('gannet',c%.2<.12?F((t*2+rand(s))*8)&7:8,x,d,2,{e:H+3*sin(c*9),alpha:vis,flip:false,haze:.12});
  else if(c<.80&&d>108)put('gannet',9,x,d,2,{e:mix(H,0,((c-.72)/.08)**1.7),alpha:vis,haze:.12});
 }
}
function smoke(vis,Q=smokes,out=opx){
 for(let i=0;i<Q.length;i+=4){
  const [x,d,e,s]=[Q[i],Q[i+1],Q[i+2],Q[i+3]],k=f/d;
  for(let j=15;j>=0;j--){
   const u=mod(t*.17+j/16,1),drift=u*u*(3+wind*.13)+sin(u*7+t*.7+s)*.4*u,X1=w*.5+(x+drift-X)*k,Y1=mid+(eyeS-e-u*5.2)*k,r=max(1,(.22+u*1.15)*k),a=.60*(1-u)**1.2*vis,ink=j%3?lit3(214,218,222):lit3(176,184,196);
   for(let y=F(Y1-r*.8);y<=Y1+r*.8;y++)for(let xx=F(X1-r);xx<=X1+r;xx++){if(xx<0||xx>=w||y<0||y>=h)continue;const q=((xx-X1)/r)**2+((y-Y1)/(r*.8))**2;if(q<1&&(q<.55||(xx+y)&1))lay(out,y*w+xx,ink,a*(q<.55?.8:.5))}
  }
 }
}

// ================================================================ weather
let mistNow=0,track=18;
function rainCurtains(k){
 // Slanted showers trail across the bay behind the headlands.
 for(let i=0;i<4;i++){
  const cx=mod(i*.31*w*1.5+t*(5+i*2)-X*.02*(1+i*.3)+w*.2,w*1.6)-w*.3,W=w*(.10+.07*rand(i*3)),ink=abgr(airNow[0]*.70,airNow[1]*.74,airNow[2]*.80),d=1500+i*1400;
  for(let y=F(mid*.18);y<mid+12;y++){const sl=(mid-y)*.32,v=(y-mid*.18)/(mid*.82);for(let x=max(0,R(cx-W+sl));x<min(w,cx+W+sl);x++){const u=1-abs((x-cx-sl)/W),st=n(x-sl*1.0-0,i*9+y*.012,3.2);const a=k*.34*sm(0,.6,u)*sm(0,.25,v)*(.75+.6*st);if(a<.03)continue;const p=y*w+x;if(zb[p]<d)continue;lay(pix,p,ink,a)}}
 }
}
const BOW=[[232,84,92],[244,140,72],[250,214,92],[120,204,110],[86,170,226],[108,112,210],[156,96,196]];
function rainbow(a,out=opx){
 if(a<.02)return;
 // The bow stands in the bay: in front of the far cliffs, behind the pasture.
 const S0=min(1,w/560),cx=R(w*.5+w*.10),cy=mid+96*S0,r=(204+0*z)*S0+12,band=2.35*max(.7,S0),x1=min(w,cx+r+40);
 for(let y=max(0,F(cy-r-34*S0-14));y<min(h,mid+70);y++)for(let x=max(0,R(cx-r-40));x<x1;x++){
  const q=hypot(x+.5-cx,y+.5-cy)-r;if(q<-30||q>38*S0+18)continue;
  const p=y*w+x;if(zb[p]<430)continue;const down=1-sm(mid+8,mid+64,y);
  const j=F(6.99-q/band);
  if(q>=0&&j>=0&&j<7){const c=BOW[j];lay(out,p,abgr(c[0],c[1],c[2]),a*down*(j===0||j===6?.40:.58))}
  else if(q<0&&q>-26)lay(out,p,0xfff4f2ea,a*.16*(1+q/26)*down);
  else{const j2=F((q-26*S0-6)/(band*1.1));if(j2>=0&&j2<7){const c=BOW[j2];lay(out,p,abgr(c[0],c[1],c[2]),a*down*.17)}}
 }
}
function mist(a){
 if(a<.05)return;
 // Banks of sea mist: world-anchored, drifting, thickest at the foot of the cliffs.
 const ink=abgr(...airNow.map(v=>min(255,v*1.04+4))),y0=max(0,F(mid-96)),y1=min(h,R(mid+110));
 for(let y=y0;y<y1;y+=2){
  const v=(y-mid)/80,body=sm(-1.2,-.05,v)*(1-sm(.35,1.35,v));if(body<.02)continue;
  let q0=0;for(let cx=0;cx<=w+8;cx+=8){
   const wx=cx+X*.30+t*4,q=a*body*sat(.48+.62*n(wx,y*2.7+t*1.4,86)+.34*n(wx*1.1+t*3,y*3.6,31));
   if(cx)for(let i=0;i<8;i++){const x=cx-8+i;if(x>=w)break;const c=q0+(q-q0)*i/8;if(c<.03)continue;for(let b=0;b<2;b++){const p=(y+b)*w+x,D=zb[p];const m=c*(D>1e8?.75:sm(70,900,D));if(m>.03)lay(pix,p,ink,min(.92,m))}}
   q0=q
  }
 }
}

// Bake the poses of the great run and the grazers while the browser idles.
let warmAt=0,warmF=0,warmList=null;
function warm(deadline){
 if(!warmList||warmF!==f){warmF=f;warmAt=0;const u=new Set();for(const d of [13.6,15.2,17.4,20,23,27,31,35]){const v=rung(1.26*f/d*1.24);for(const l of LOOKS)for(let p=8;p<16;p++)u.add('sheep|'+(l*32+p)+'|'+v)}for(const d of [12,14,17,21,26,33]){const v=rung(1.26*f/d*1.24);for(const l of LOOKS)for(const p of [0,1,2,3,4,5,6,7,24])u.add('sheep|'+(l*32+p)+'|'+v)}warmList=[...u]}
 const stop=performance.now()+7;
 while(warmAt<warmList.length&&performance.now()<stop&&deadline.timeRemaining()>2){const [a,b,c]=warmList[warmAt++].split('|');S.get(a,+b,+c)}
 if(warmAt<warmList.length&&live)window.requestIdleCallback(warm);else warming=false
}
let warming=false;
const warmUp=()=>{if(!warming&&live&&z<40&&(!warmList||warmF!==f||warmAt<warmList.length)&&typeof window.requestIdleCallback==='function'){warming=true;window.requestIdleCallback(warm)}};
// ================================================================ scene
function scene(out,W,H,alt,time,s,weather={}){
 z=alt;t=time;sky=s;we=weather;resize(W,H);wind=min(70,max(0,Number(we.wind)||0));
 wetness=max(Number(we.rain)||0,s.kind==='storm'?.9:s.kind==='rain'?.6:0);
 eye=cameraEye(z);eyeS=eye+SEA;mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;
 paint(s,z);list=[];smokes.length=0;mark.fill(0);
 bloom=[['fffdf0','e6c94c'],['ffd83a','d89a1c'],['f0a0c4','c45a8e']].map(c=>c.map(v=>{const q=parseInt(v,16);return lit3(q>>16,q>>8&255,q&255)}));
 const lowF=1-sm(1600,5200,z);
 mistNow=lowF*max(s.kind==='fog'?1:s.kind==='rain'?.55:s.kind==='storm'?.42:s.kind==='overcast'?.24:s.kind==='snow'?.5:0,.30*lamp.dusk,.16*lamp.night,.07);
 const air=raster(s);ocean(air);
 smokes3.length=0;bay();list.sort((a,b)=>b.d-a.d);for(const o of list)o.draw?o.draw():blit(o);list=[];smoke(1,smokes3,pix);
 if(wetness>.05&&lowF>.05)rainCurtains(lowF*min(1,wetness*1.5));
 // A bow in every soft shower; on unsettled days one comes and goes.
 const day=(1-lamp.night)*(1-.55*lamp.dusk),bow=s.kind==='rain'?.62+.38*sin(t*.11+1):s.kind==='storm'?.22:s.kind==='cloudy'&&wetness>.02?.45:0;
 const arc=bow*day*(1-sm(700,2600,z));
 mist(mistNow);
 g.putImageData(img,0,0);
 out.save();out.imageSmoothingEnabled=false;
 const glow=(1-lamp.night)*(1-lamp.cover)*(1-sm(900,7200,z));
 if(glow>.01){
  const y=(mid+2*f*sqrt(eyeS/diam))*H/h+1,v=out.createLinearGradient(0,y*.35,0,y);v.addColorStop(0,'rgba(214,236,250,0)');v.addColorStop(1,lamp.dusk>.2?'rgba(255,206,170,.50)':'rgba(232,246,248,.60)');
  out.globalAlpha=glow;out.fillStyle=v;out.fillRect(0,0,W,C(y));out.globalAlpha=1
 }
 out.drawImage(buf,0,0,W,H);out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 const vis=z<48?1:0;
 if(vis||arc>.02)opx.fill(0);rainbow(arc);
 if(!vis&&arc>.02){og.putImageData(oimg,0,0);out.save();out.imageSmoothingEnabled=false;out.drawImage(over,0,0,W,H);out.restore()}
 if(vis>0){
  scenes(vis);flocks(vis);gannets(vis);
  list.sort((a,b)=>b.d-a.d);
  let j=grassRows.length-1;const grass=z<30;
  for(const o of list)if(o.shade&&o.d>40)shadeUnder(o);
  for(const o of list){
   if(grass)while(j>=0&&grassRows[j]>o.d){grassRow(grassRows[j],j);j--}
   if(o.shade&&o.d<=40)shadeUnder(o);
   o.draw?o.draw():blit(o);if(o.run)clods(o,vis)
  }
  if(grass)for(;j>=0;j--)grassRow(grassRows[j],j);
  smoke(vis);warmUp();
  og.putImageData(oimg,0,0);out.save();out.imageSmoothingEnabled=false;out.globalAlpha=1;out.drawImage(over,0,0,W,H);out.restore()
 }
}
// Turf and torn grass thrown up by the gallop.
function clods(o,vis){
 const c=[lit3(74,112,48),lit3(122,96,58),lit3(150,196,84)];
 for(let i=0;i<7;i++){const s=R(o.x-X+500)*13+i*31,u=(t*2.6+rand(s))%1,r=rand(s+5),x=o.sx-o.k*(.5+u*(1.1+r)),y=o.gy-sin(PI*u)*o.k*(.18+.32*r);dot(x,y,o.d,c[i%3],vis*(1-u*.5),o.k>34?2:1)}
}

// The glider casts its shadow on the turf; whatever grazes nearer than the wing passes in front.
function plane(c,x,y,time,near,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>40){Kilimanjaro.plane(c,x,y,time,near,...args);return}
 const [pitch=0,roll=0,yaw=0,force=0,profile=0,pulse=0,zoom=1]=args;track=min(18,f*2.1/max(8,y*h/H-mid+15*min(w*.0032,h*.0057)*zoom));const line_=mid+f*(eyeS-meadow(X,track))/track;
 c.save();c.imageSmoothingEnabled=false;
 if(line_<h+50){c.save();c.scale(W/w,H/h);c.translate(0,line_);c.scale(1,.56);c.translate(0,-line_);WindWorld.surface.shadow(c,{material:'grass',x:x*w/W,surfaceY:line_,aircraftY:y*h/H,alt:z,scale:min(w*.0032,h*.0057)*zoom,focal:f,horizon:mid,clipTop:R(mid),width:w,height:h,time,f:near,pitch,roll,yaw,force,profile,pulse,env:{night:lamp.night,cover:lamp.cover,dusk:lamp.dusk,wind,rain:we.rain||0}});c.restore()}
 Kilimanjaro.plane(c,x,y,time,near,...args);
 const y0=max(0,R(y*h/H-52)),y1=min(h,R(y*h/H+42)),fg=frontLayer.getContext('2d'),im=fg.createImageData(w,y1-y0),px=new Uint32Array(im.data.buffer);let any=false;
 for(let o=y0*w,q=0;o<y1*w;o++,q++)if(mark[o]&&opx[o]>>>24===255){px[q]=opx[o];any=true}
 if(any){fg.clearRect(0,0,w,h);fg.putImageData(im,0,y0);c.drawImage(frontLayer,0,0,W,H)}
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
