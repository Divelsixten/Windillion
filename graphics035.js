/* Shared gameplay drawing functions (singleplayer, multiplayer and object viewer). */
"use strict";
function rect(x,y,w,h,c){ctx.fillStyle=v16Shade(c);ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function poly(points,c){ctx.fillStyle=v16Shade(c);ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill();}
function line(points,c,width=1){ctx.strokeStyle=v16Shade(c);ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.stroke();}
const palettes=[[0,[119,177,189],[226,222,174]],[900,[92,157,188],[205,223,218]],[2800,[67,126,184],[184,216,229]],[5500,[48,94,157],[160,196,225]],[9500,[23,48,103],[114,157,210]],[14000,[9,18,52],[70,106,169]],[22000,[4,10,28],[35,66,127]],[32000,[2,5,17],[18,33,80]],[50000,[1,3,10],[8,15,35]],[85000,[0,1,5],[2,6,15]],[100000,[0,0,3],[1,3,9]]];
function skyColors(a){let i=palettes.findIndex(p=>p[0]>a);if(i<0)i=palettes.length-1;i=Math.max(1,i);const l=palettes[i-1],r=palettes[i],f=ease((a-l[0])/(r[0]-l[0]));return [mix(l[1],r[1],f),mix(l[2],r[2],f)];}
function zone(a){return a<220?activeBiome.label.toUpperCase():a<3000?'UNTERE TROPOSPHÄRE':a<12000?'WOLKENSCHICHT':a<50000?'STRATOSPHÄRE':a<85000?'MESOSPHÄRE':a<100000?'THERMOSPHÄRE':'KÁRMÁN-LINIE';}
function mountain(x,y,w,h,base,light,snow,seed){let top=[];for(let i=0;i<=16;i++){let f=i/16,v=Math.sin(f*Math.PI)**.85*(.65+.22*Math.sin(i*1.74+seed)+.16*rand(i+seed));top.push([x+f*w,y-h*v]);}poly([[x,y],...top,[x+w,y],[x+w,H],[x,H]],base);for(let i=1;i<top.length-1;i+=2){let [px,py]=top[i];poly([[px,py],[px+w*.045,py+h*.16],[px+w*.13,y+h*.1],[px-w*.075,y+h*.09]],light);if(snow){poly([[px,py],[px+w*.026,py+h*.10],[px+w*.04,py+h*.25],[px-w*.012,py+h*.17],[px-w*.04,py+h*.22]],snow);}}}
function ridge(y,h,seed,base,light,snow,travel=0){
 const step=W*.20,first=Math.floor(travel/step)-2,last=Math.ceil((travel+W)/step)+2;
 for(let i=first;i<=last;i++){const x=i*step-travel+(rand(i+seed)-.5)*step*.25;mountain(x,y,W*.31,h*(.75+rand(i+seed)*.45),base,light,snow,seed+i*71);}
}
function pine(x,y,h,c,l){rect(x-1,y-h*.36,2,h*.37,c);for(let k=0;k<4;k++){let yy=y-h+k*h*.17,w=h*(.18+k*.055);poly([[x,yy],[x-w,yy+h*.43],[x+w,yy+h*.43]],c);if(k%2===0)poly([[x,yy],[x-w,yy+h*.43],[x-1,yy+h*.36]],l);}}
function forest(y,seed,c,l,scale,travel=0,t=0){
 const spacing=10,margin=48,first=Math.floor((travel-margin)/spacing),last=Math.ceil((travel+W+margin)/spacing);
 const terrain=wx=>y+Math.sin(wx*.017+seed)*H*.035+Math.sin(wx*.041+seed)*H*.012;
 const path=[[first*spacing-travel,H]];
 for(let i=first;i<=last;i++)path.push([i*spacing-travel,terrain(i*spacing)]);
 path.push([last*spacing-travel,H]);poly(path,c);
 for(let i=first;i<=last;i++){const wx=i*spacing+rand(i+seed)*4;const h=(13+rand(i+seed*8)*20)*scale*(.97+.055*Math.sin(t*2.8+i));pine(wx-travel,terrain(wx)+2,h,c,l);}
}
function cloud(x,y,w,h,seed,alpha=1){if(alpha<.003||w<1||h<1)return;ctx.save();ctx.globalAlpha=alpha;const n=Math.max(12,Math.ceil(w/3)),step=w/n,night=v16Scene.night||0,storm=v16Scene.kind==='storm'?.42:0;const base=rgb(mix([221,235,239],[77,91,114],night*.72+storm*(1-night*.72))),shadow=rgb(mix([159,188,205],[44,57,81],night*.78+storm*(1-night*.78))),mid=rgb(mix([193,216,225],[61,74,99],night*.72+storm*(1-night*.72)));for(let j=0;j<n;j++){const u=(j+.5)/n,env=Math.sin(Math.PI*u)**.55,bump=.68+.14*Math.sin(u*17+seed)+.09*Math.sin(u*31+seed*.7)+.07*Math.sin(u*8+seed*2),hh=Math.max(1,h*env*bump),bot=y-h*.08*Math.sin(Math.PI*u)+h*.045*Math.sin(u*15+seed),top=bot-hh,xx=Math.round(x+j*step),ww=Math.max(1,Math.round(x+(j+1)*step)-xx);rect(xx,top,ww,hh*.46,base);rect(xx,top+hh*.46,ww,hh*.32,mid);rect(xx,top+hh*.78,ww,hh*.22,shadow);}ctx.restore();}

// Seventeen distinct, procedurally illustrated land-cover scenes. Every object
// is anchored to the same height function as its opaque terrain layer.
const WORLD_STYLE={
 enf:{sky:[99,162,185],haze:[199,220,194],land:['#779c99','#476d65','#224d41'],relief:1.0,plants:'pine',animal:'elk'},
 mix:{sky:[106,165,183],haze:[222,231,189],land:['#88a69a','#64815b','#34563c'],relief:.55,plants:'mixed',animal:'fox'},
 osh:{sky:[125,176,199],haze:[246,220,175],land:['#c2b19a','#b49c75','#967d5e'],relief:.14,plants:'scrub',animal:'hare'},
 sav:{sky:[130,184,203],haze:[255,220,159],land:['#c7b28b','#c5a15b','#a98b4b'],relief:.035,plants:'sav',animal:'cheetah'},
 grass:{sky:[104,169,206],haze:[226,237,192],land:['#9bb594','#83a963','#5c883f'],relief:.18,plants:'grass',animal:'horse'},
 crop:{sky:[111,175,205],haze:[246,229,178],land:['#a9b798','#9fa95d','#8a9b4f'],relief:.025,plants:'crop',animal:null},
 urban:{sky:[90,162,216],haze:[244,223,183],land:['#93a4ac','#647784','#465763'],relief:0,plants:'urban',animal:'train'},
 mosaic:{sky:[116,177,198],haze:[236,233,183],land:['#a3b598','#899e60','#65864b'],relief:.05,plants:'mosaic',animal:'cow'},
 snow:{sky:[91,147,188],haze:[230,244,246],land:['#adc8d8','#d2e4eb','#eaf3f5'],relief:.72,plants:'ice',animal:'bear'},
 barren:{sky:[137,173,190],haze:[255,218,170],land:['#c5a383','#c69364','#aa714b'],relief:.4,plants:'desert',animal:'camel'},
 water:{sky:[97,168,202],haze:[211,234,229],land:['#6aa6b9','#408ba6','#246982'],relief:0,plants:'sea',animal:null}
};
function biomeStyle(){return WORLD_STYLE[activeBiome.id]||WORLD_STYLE.enf;}
function worldSlots(travel,spacing,seed,fn){const start=Math.floor((travel-100)/spacing),end=Math.ceil((travel+W+100)/spacing);for(let i=start;i<=end;i++){const wx=i*spacing+rand(i*17+seed)*spacing*.64;fn(wx-travel,i,wx);}}
function terrainLayer(y,travel,amplitude,seed,color){const surface=wx=>y+amplitude*(Math.sin(wx*.008+seed)*.65+Math.sin(wx*.021+seed)*.23+Math.sin(wx*.044+seed)*.12);const p=[[-12,H+10]];for(let x=-12;x<=W+12;x+=4)p.push([x,surface(x+travel)]);p.push([W+12,H+10]);poly(p,color);return surface;}
function shadeTree(x,y,h,kind,t,seed){const sway=Math.sin(t*1.5+seed)*h*.025;const top=x+sway;let leaf='#276747',light='#52975a',dark='#184634',trunk='#604636';if(kind==='autumn'){const colors=[['#b95e35','#e3a353','#78432c'],['#b88b38','#e5c56b','#7e602e'],['#a64435','#da7550','#733733']];[leaf,light,dark]=colors[Math.floor(rand(seed+3)*3)];}if(kind==='larch'){leaf='#bba34e';light='#e1c66a';dark='#847536';}if(kind==='pine'||kind==='larch'){if(kind==='pine'){leaf='#245c45';light='#41815a';dark='#193e36';}rect(x-1,y-h*.72,3,h*.72,trunk);for(let i=0;i<5;i++){const yy=y-h+i*h*.135,w=h*(.12+i*.047);poly([[top,yy],[x-w,yy+h*.35],[x+w,yy+h*.35]],leaf);poly([[top,yy],[x+w,yy+h*.35],[x,yy+h*.30]],dark);poly([[top,yy],[x-w,yy+h*.35],[x-2,yy+h*.25]],light);}return;}
 const spread=kind==='jungle'?h*.43:h*.31;poly([[x-2,y],[x+3,y],[top+2,y-h*.70],[top-2,y-h*.70]],trunk);line([[x,y-h*.35],[top-spread*.55,y-h*.72]],trunk,2);line([[x,y-h*.38],[top+spread*.6,y-h*.72]],trunk,2);
 for(let j=0;j<7;j++){const xx=top+(rand(seed+j*7)-.5)*spread*1.55,yy=y-h*(.68+rand(seed+j+8)*.25),r=spread*(.48+rand(seed+j*13)*.25);pixelOval(xx,yy,r,r*.66,j%3===0?dark:leaf);pixelOval(xx-r*.20,yy-r*.25,r*.63,r*.34,light);} }
function pixelOval(x,y,rx,ry,c){if(rx<=0||ry<=0)return;for(let j=-Math.ceil(ry);j<=ry;j++){const q=Math.sqrt(Math.max(0,1-j*j/(ry*ry)));if(q>0)rect(x-rx*q,y+j,rx*q*2,1,c);}}
function acacia9(x,y,h,t,seed){const sway=Math.sin(t*1.7+seed)*1.4;poly([[x-2,y],[x+2,y],[x+sway+3,y-h*.76],[x+sway-1,y-h*.76]],'#695039');line([[x,y-h*.40],[x-h*.34,y-h*.80]],'#695039',2);line([[x,y-h*.52],[x+h*.35,y-h*.83]],'#695039',2);for(let j=0;j<4;j++){let xx=x+(j-1.5)*h*.24+sway,yy=y-h*(.83+rand(seed+j)*.1);pixelOval(xx,yy,h*.26,h*.11,'#62773c');pixelOval(xx-2,yy-2,h*.22,h*.06,'#96a45b');}}
function scrub9(x,y,h,seed){for(let j=0;j<4;j++){const dx=(j-1.5)*h*.34;pixelOval(x+dx,y-h*.26,h*.32,h*.29,j%2?'#66784c':'#82935d');}line([[x,y],[x-2,y-h*.55]],'#5d6443');}
function grass9(x,y,h,t,i,c){let w=Math.sin(t*2+i)*h*.25;for(let j=-1;j<=1;j++)line([[x+j*2,y],[x+j*3+w,y-h*(j===0?1:.65)]],c,1);}
// V13 wildlife: individual stepped silhouettes, shaded anatomy, animated limbs.
const fauna13={
 cheetah:{c:['#bd904f','#e0bc76','#775638','#e7d1a1'],body:[[-20,-13],[-16,-17],[-6,-17],[0,-15],[9,-16],[15,-13],[14,-8],[5,-7],[-4,-9],[-16,-8],[-20,-10]],head:[[9,-15],[12,-20],[17,-22],[21,-20],[24,-16],[22,-13],[16,-13],[14,-10]],legs:[[-15,-9],[-9,-8],[8,-8],[13,-8]],eye:[20,-19],tail:[[-18,-13],[-25,-16],[-32,-15],[-36,-19]],ears:[[15,-23],[19,-23]]},
 giraffe:{c:['#c39d62','#e1bc7e','#78563c','#e4cba2'],body:[[-16,-28],[-9,-31],[4,-30],[10,-33],[13,-25],[9,-19],[-12,-19],[-17,-23]],head:[[4,-30],[10,-35],[12,-48],[10,-55],[14,-58],[21,-56],[25,-53],[23,-49],[17,-49],[16,-35],[12,-24]],legs:[[-13,-20],[-7,-20],[5,-20],[10,-21]],eye:[20,-54],tail:[[-15,-28],[-21,-20],[-23,-13]],ears:[[13,-61],[18,-61]]},
 bear:{c:['#e5e6d7','#faf5e5','#a0b4b5','#c7d3cd'],body:[[-22,-10],[-22,-18],[-17,-23],[-8,-25],[3,-23],[11,-19],[15,-12],[10,-7],[-17,-7]],head:[[8,-19],[13,-23],[20,-21],[24,-17],[28,-15],[26,-11],[17,-10],[11,-13]],legs:[[-17,-8],[-10,-8],[8,-8],[15,-10]],eye:[22,-18],tail:[[-22,-17],[-25,-15]],ears:[[13,-24],[18,-24]],thick:4},
 camel:{c:['#b68b5a','#dbb581','#78583d','#cfb089'],body:[[-17,-18],[-15,-24],[-10,-29],[-5,-27],[0,-20],[4,-24],[9,-24],[14,-16],[10,-12],[-15,-12]],head:[[8,-19],[11,-31],[14,-41],[20,-43],[25,-39],[24,-35],[19,-35],[16,-23],[14,-15]],legs:[[-13,-13],[-7,-13],[6,-13],[11,-13]],eye:[21,-39],tail:[[-17,-21],[-21,-16],[-21,-12]],ears:[[15,-45]]},
 fox:{c:['#b86c42','#df9f6a','#533c31','#eee1bd'],body:[[-16,-10],[-13,-15],[-7,-16],[4,-15],[10,-12],[9,-7],[-12,-7]],head:[[6,-13],[9,-20],[14,-18],[17,-15],[23,-12],[20,-10],[12,-10],[9,-8]],legs:[[-11,-8],[-6,-8],[5,-8],[10,-8]],eye:[16,-15],tail:[[-14,-11],[-23,-15],[-31,-14],[-35,-10]],ears:[[9,-22],[14,-21]]},
 hare:{c:['#a59980','#cfc1a5','#685b4c','#e1d3b7'],body:[[-12,-6],[-14,-11],[-9,-17],[-3,-17],[5,-12],[8,-7],[2,-4],[-8,-4]],head:[[3,-12],[5,-20],[10,-21],[14,-17],[14,-13],[10,-10],[6,-10]],legs:[[-9,-6],[-5,-5],[6,-6],[9,-6]],eye:[11,-17],tail:[[-13,-11],[-17,-12]],ears:[[5,-29],[10,-31]]},
 boar:{c:['#766653','#9a8268','#463d34','#b6a38b'],body:[[-18,-7],[-19,-14],[-14,-19],[-6,-20],[6,-18],[12,-15],[13,-9],[6,-6],[-14,-6]],head:[[8,-16],[14,-17],[18,-14],[25,-11],[25,-8],[18,-7],[10,-9]],legs:[[-14,-7],[-8,-7],[7,-7],[12,-7]],eye:[17,-14],tail:[[-18,-14],[-22,-18],[-23,-15]],ears:[[12,-21],[16,-20]],thick:3},
 horse:{c:['#986d50','#bc9067','#534337','#c5ad87'],body:[[-18,-17],[-14,-21],[-5,-20],[4,-19],[12,-21],[15,-15],[10,-11],[-13,-11]],head:[[8,-19],[11,-30],[15,-36],[19,-35],[24,-26],[23,-22],[19,-22],[15,-27],[13,-16]],legs:[[-14,-12],[-8,-12],[7,-12],[12,-12]],eye:[19,-30],tail:[[-17,-18],[-23,-13],[-24,-3]],ears:[[14,-39],[18,-39]]},
 cow:{c:['#d8d0ba','#f1e7d1','#63594c','#e1c9ab'],body:[[-19,-13],[-18,-19],[-9,-20],[6,-20],[13,-17],[14,-10],[7,-8],[-16,-8]],head:[[10,-17],[14,-22],[20,-21],[24,-16],[24,-12],[17,-11],[12,-13]],legs:[[-14,-9],[-8,-9],[8,-9],[13,-10]],eye:[20,-18],tail:[[-18,-18],[-22,-14],[-23,-6]],ears:[[13,-24],[20,-24]],thick:3},
 elk:{c:['#82664f','#aa8965','#4d4034','#b59b7d'],body:[[-19,-18],[-17,-23],[-9,-25],[1,-23],[10,-26],[14,-20],[10,-13],[-13,-13]],head:[[7,-24],[10,-33],[15,-37],[21,-34],[26,-28],[24,-25],[16,-26],[12,-20]],legs:[[-15,-14],[-8,-14],[7,-14],[12,-14]],eye:[21,-32],tail:[[-18,-22],[-22,-20]],ears:[[12,-39],[18,-39]]},
 deer:{c:['#987653','#b8966d','#604736','#dfc2a0'],body:[[-15,-13],[-15,-18],[-9,-20],[3,-19],[10,-21],[13,-15],[8,-10],[-12,-10]],head:[[7,-19],[10,-28],[14,-32],[18,-31],[22,-25],[21,-22],[15,-23],[12,-16]],legs:[[-12,-11],[-6,-11],[7,-11],[11,-11]],eye:[18,-28],tail:[[-14,-17],[-19,-19]],ears:[[12,-34],[17,-34]]}
};
function groundedAnimal(type,x,y,s,t){const a=fauna13[type];if(!a)return;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);const [base,light,dark,belly]=a.c;const speed=type==='cheetah'?12:type==='hare'?9:5,phase=t*speed;const jump=type==='cheetah'?Math.max(0,Math.sin(phase))*2:type==='hare'?Math.max(0,Math.sin(phase))*3:0;pixelOval(0,1,19,2,'#39463866');ctx.translate(0,-jump);
 const leg=(j,far)=>{const [lx,ly]=a.legs[j],v=Math.sin(phase+(j===0||j===3?0:Math.PI)),w=a.thick||2;const knee=lx+v*(type==='cheetah'?6:3),foot=lx-v*(type==='cheetah'?8:3),col=far?shadeHex(dark,.82):base;line([[lx,ly],[knee,ly*.45],[foot,0]],col,w);line([[knee,ly*.45],[foot,0]],dark,1);rect(foot-1,-1,w+1,2,dark);};
 leg(0,true);leg(2,true);const tail=a.tail.map(([xx,yy],i)=>[xx,yy+(i?Math.sin(phase*.65+i)*1.8:0)]);line(tail,base,type==='fox'?5:2);if(type==='fox')line(tail.slice(-2),belly,3);else if(type==='cheetah'){line(tail.slice(-2),dark,2);rect(tail.at(-1)[0],tail.at(-1)[1],2,2,belly);}poly(a.body,dark);poly(a.body.map(([xx,yy])=>[xx*.96,yy+1]),base);const top=a.body.slice(0,Math.min(6,a.body.length));line(top,light,2);line(a.body.slice(-4),belly,1);poly(a.head,base);line(a.head.slice(0,Math.min(5,a.head.length)),light,1);for(const [xx,yy] of a.ears){if(type==='hare'){poly([[xx-1,yy+11],[xx-1,yy+2],[xx+1,yy],[xx+3,yy+2],[xx+2,yy+11]],dark);rect(xx,yy+3,1,7,light);}else{poly([[xx-2,yy+4],[xx-1,yy],[xx+2,yy],[xx+3,yy+4]],dark);rect(xx,yy+1,1,2,light);}}
 rect(a.eye[0],a.eye[1],1,1,'#292b27');rect(a.eye[0]-1,a.eye[1]-1,1,1,light);const nose=a.head.reduce((m,q)=>q[0]>m[0]?q:m,a.head[0]);rect(nose[0]-1,nose[1],2,2,dark);
 if(type==='cheetah'){for(let i=0;i<21;i++){const xx=-15+i%7*4,yy=-15+Math.floor(i/7)*2;if(rand(i+6)>.12)rect(xx,yy,1+(i%3===0?1:0),1,dark);}line([[20,-18],[21,-15],[22,-14]],dark,1);}
 if(type==='giraffe'){for(let i=0;i<12;i++){const xx=-13+i%6*4,yy=-28+Math.floor(i/6)*4;rect(xx,yy,2,2,dark);}for(let yy=-48;yy<-29;yy+=4)rect(13+(yy%3),yy,2,2,dark);rect(14,-62,2,3,dark);rect(18,-62,2,3,dark);}
 if(type==='cow'){poly([[-15,-18],[-8,-18],[-5,-15],[-9,-11],[-15,-13]],dark);poly([[2,-19],[7,-18],[9,-13],[4,-11],[1,-15]],dark);rect(17,-13,6,2,'#c39788');rect(-6,-8,5,3,'#c39788');}
 if(type==='horse')line([[12,-32],[10,-27],[8,-23],[8,-20]],dark,3);
 if(type==='boar'){line([[-13,-20],[-4,-21],[4,-19]],dark,2);rect(22,-8,2,2,belly);}
 if(type==='elk'||type==='deer'){const [xx,yy]=a.ears[0];for(const k of [-1,1]){const v=type==='elk'?9:5;line([[xx+3,yy+2],[xx+3+k*v*.5,yy-6],[xx+3+k*v,yy-11]],dark,2);line([[xx+3+k*v*.5,yy-6],[xx+3+k*v,yy-4]],light,1);line([[xx+3+k*v*.7,yy-8],[xx+3+k*v*.55,yy-12]],dark,1);}}
 if(type==='bear')rect(nose[0]-1,nose[1],3,2,'#41565d');leg(1,false);leg(3,false);ctx.restore();}
function flyingBird(x,y,s,t,kind){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const f=Math.sin(t*(kind==='parrot'?7:4))*12,par=kind==='parrot';const base=par?'#a95946':'#c7d0c8',dark=par?'#355c63':'#637d85',light=par?'#d99c65':'#e7e9df';poly([[-11,0],[-4,-5],[5,-4],[10,-1],[8,3],[-5,3]],base);poly([[-5,-2],[-15,-7-f],[-23,-7-f*.8],[-13,-2-f*.45],[3,2]],dark);poly([[-5,-2],[-15,-7-f],[-10,-5-f*.7],[0,0]],light);for(let j=0;j<4;j++)line([[-13-j*2,-4-f*.6],[-17-j*2,-6-f*.8]],dark,1);poly([[0,0],[-8,7+f],[1,8+f*.6],[8,2]],par?'#a58b4c':'#82989d');if(par){poly([[-8,1],[-24,5],[-17,0]],'#3e7577');rect(8,-3,4,4,'#dfcaa1');rect(10,-2,2,1,'#343e3e');rect(12,-1,3,2,'#9e805c');}else{line([[6,-2],[12,-5],[16,-4]],base,3);rect(15,-5,3,2,light);rect(17,-4,5,1,'#bca06a');line([[-9,2],[-21,4],[-24,3]],dark,1);}ctx.restore();}


function cityBuilding(x,y,w,h,i){const colors=['#4a6478','#647d8d','#54687a','#87969a'];const c=colors[Math.floor(rand(i+13)*4)];rect(x,y-h,w,h,c);rect(x+w*.72,y-h,w*.28,h,'#344d60');rect(x,y-h,w,2,'#b1c4c7');if(i%4===0){rect(x+w*.45,y-h-8,2,8,'#405569');rect(x+w*.45,y-h-8,2,2,'#f1c46d');}for(let yy=y-h+7;yy<y-3;yy+=7)for(let xx=x+3;xx<x+w-4;xx+=5)rect(xx,yy,2,3,rand(i+xx+yy)>.76?'#e3cb8b':'#a4bfc9');}
function barn9(x,y,s){rect(x,y-12*s,23*s,12*s,'#a96a49');poly([[x-2*s,y-12*s],[x+11*s,y-22*s],[x+25*s,y-12*s]],'#65483f');rect(x+9*s,y-8*s,6*s,8*s,'#493d39');rect(x+2*s,y-9*s,4*s,4*s,'#e6d3a8');}
function windmill9(x,y,s,t){poly([[x-4*s,y],[x+4*s,y],[x+2*s,y-23*s],[x-2*s,y-23*s]],'#ddd9c4');const cy=y-23*s;for(let j=0;j<3;j++){let a=t*.8+j*2.094;line([[x,cy],[x+Math.cos(a)*15*s,cy+Math.sin(a)*15*s]],'#ece9dc',2*s);}rect(x-1,cy-1,3,3,'#6f7880');}
// V10: layered, restrained pixel-art scenery. Terrain and props share a world-space surface.
function hexRGB(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function shadeHex(h,f){return rgb(hexRGB(h).map(v=>clamp(Math.round(v*f),0,255)));}
function blendHex(a,b,f){return rgb(mix(hexRGB(a),hexRGB(b),f));}
const ART={
 enf:['#799995','#496e68','#31594f','#21483d','#13382f'],
 mix:['#9aaea1','#718f79','#526f56','#38523f','#243d32'],
 osh:['#c5a389','#bb7853','#a95e40','#944d35','#753d2d'],
 sav:['#dac09a','#c1a77a','#ad9259','#957842','#796039'],
 grass:['#a7bba1','#8ba584','#72965f','#517745','#375b36'],
 crop:['#b1c0a5','#a2ae83','#8f9a60','#727f48','#545f36'],
 urban:['#b7c4ac','#c5b699','#b6a181','#5797ad','#397b96'],
 mosaic:['#b0be9f','#9aaf80','#82945f','#657d48','#445d36'],
 snow:['#b0c5d2','#a0baca','#bfd6df','#9abcca','#779eaf'],
 barren:['#d9b99a','#c59b7a','#b38260','#946849','#76543e'],
 water:['#a0c4ce','#70a6b8','#4b90a8','#347b97','#255e7b']
};
function relief10(x,seed,amplitude){return amplitude*(Math.sin(x*.007+seed)*.58+Math.sin(x*.017+seed*2)*.29+Math.sin(x*.037+seed*.6)*.13);}
function land10(y,travel,amp,seed,c){const surface=wx=>Math.round(y+relief10(wx,seed,amp));const p=[[-8,H+12]];for(let x=-8;x<=W+8;x+=3)p.push([x,surface(x+travel)]);p.push([W+8,H+12]);poly(p,c);return surface;}
function flecks10(surface,travel,col,seed,density=9){worldSlots(travel,density,seed,(x,i,wx)=>{let y=surface(wx)+4+rand(i*9+seed)*H*.27;for(let j=0;j<3;j++){const yy=y+j*H*.055;if(yy>H)continue;rect(x+(j%2)*5,yy,2+rand(i+j+seed)*8,1,shadeHex(col,j%2?.90:1.10));}});}
// Branch masses with stepped, irregular edges and clustered light, not round cartoon crowns.
function crown10(x,y,rx,ry,seed,base,light,dark){for(let j=-Math.ceil(ry);j<=ry;j+=2){const q=Math.sqrt(Math.max(0,1-(j/ry)**2));const rag=(.78+.22*rand(seed+Math.floor(j/2)*17));const w=Math.max(1,rx*q*rag);rect(x-w,y+j,w*2,2,dark);rect(x-w+1,y+j,Math.max(1,w*1.45),2,base);if(j<ry*.32)rect(x-w+2,y+j,Math.max(1,w*.65),1,light);}for(let k=0;k<7;k++){const dx=(rand(seed+k*21)-.5)*rx*1.2,dy=(rand(seed+k*31+8)-.5)*ry*1.2;rect(x+dx,y+dy,2+rand(seed+k)*3,1,k%3?base:light);}}
function tree10(x,y,h,kind,t,i,base,level){const sway=Math.sin(t*1.1+i)*h*.018;const dark=shadeHex(base,.65), mid=shadeHex(base,.93), light=shadeHex(base,1.24);const trunk=level===0?dark:'#524d39';
 if(kind==='pine'||kind==='larch'){const col=kind==='larch'?['#8a8247','#b4a05a','#d7bc72']:null;rect(x-1,y-h*.78,2,h*.78,trunk);for(let j=0;j<7;j++){let yy=y-h+j*h*.115,ww=h*(.07+j*.032);const a=x+sway*(1-j/9);poly([[a,yy],[x-ww,yy+h*.30],[x-ww*.45,yy+h*.275],[x+ww,yy+h*.31]],col?blendHex(col[0],base,level===0?.75:.3):dark);poly([[a,yy],[x-ww,yy+h*.30],[x-ww*.15,yy+h*.22]],col?blendHex(col[1],base,level===0?.75:.35):mid);if(level>0)line([[a,yy+h*.08],[x-ww*.55,yy+h*.24]],col?col[2]:light,1);}return;}
 let c=base;if(kind==='autumn'){const cols=['#c67c42','#b54632','#d5a148','#967d43'];c=cols[Math.floor(rand(i+18)*4)];}if(kind==='jungle')c=level===0?base:'#286048';const cl=shadeHex(c,1.25),cd=shadeHex(c,.65),cm=shadeHex(c,.94);rect(x-1,y-h*.72,3,h*.72,trunk);line([[x,y-h*.38],[x-h*.22,y-h*.69]],trunk,2);line([[x,y-h*.4],[x+h*.25,y-h*.74]],trunk,2);
 const rx=h*(kind==='jungle'?.28:.24);for(let j=0;j<5;j++){const xx=x+sway+(j-2)*rx*.45,yy=y-h*(.65+rand(i*13+j)*.26);crown10(xx,yy,rx*(.7+rand(i+j*7)*.4),h*.17,i*31+j,cm,cl,cd);} }
function acacia10(x,y,h,t,i,base){const trunk='#67513c',dark=shadeHex(base,.62),light=shadeHex(base,1.18);rect(x-1,y-h*.71,3,h*.71,trunk);for(let j=-1;j<=1;j++)line([[x,y-h*.38],[x+j*h*.21,y-h*.69],[x+j*h*.40,y-h*.83]],trunk,Math.max(1,h*.045));for(let j=0;j<5;j++){const xx=x+(j-2)*h*.17,yy=y-h*(.80+rand(i*7+j)*.09);crown10(xx,yy,h*.21,h*.075,i*7+j,base,light,dark);}}
function grass10(x,y,h,t,i,c){const lean=Math.sin(t*1.7+i)*h*.16;line([[x,y],[x-1,y-h*.6],[x-3+lean,y-h]],c,1);line([[x+2,y],[x+3,y-h*.7],[x+5+lean,y-h*.95]],c,1);if(i%3===0)rect(x+5+lean,y-h,2,2,c);}
// The historical urban ID remains wire-compatible with rooms and saved settings.
function urban10(ground,travel,t,p){
 if(window.Tokio048?.scene(ctx,W,H,depth,v16Scene,reduce))return;
 if(depth<2050){
  // A missing art file must not stop the remaining game loop.
  const y=ground+H*.14;
  rect(0,y,W,H,'#397b96');
  worldSlots(travel*.65,38,33,(x,i)=>cityBuilding(x,y,38,37+rand(i)*95,i));
 }
}

function farmland13(ground,travel,t,p,mosaic){
 const unit=Math.max(.65,Math.min(1.4,H/350));
 // Four non-overlapping strips. Rows follow the same surface as the parcel boundary.
 for(let k=0;k<(mosaic?4:3);k++){const d=travel*(mosaic?[.13,.32,.68,1.08]:[.16,.51,1.0])[k], y=ground+H*(mosaic?[-.015,.075,.185,.32]:[.025,.19,.35])[k],amp=H*(mosaic?.055:.075)*(1-k*.13);
 const surface=land10(y,d,amp,21+k*19,p[k+1]);const band=H*(mosaic?[.088,.108,.133,.30]:[.17,.18,.40])[k];const step=(83+k*22)*unit;const first=Math.floor((d-20)/step),last=Math.ceil((d+W+20)/step);
 for(let i=first;i<=last;i++){const a=i*step+2,b=(i+1)*step-2;const color=['#b1a367','#8d9d5a','#a6b477','#bdb279','#728b59'][Math.floor(rand(i*17+k*9)*5)];const c=blendHex(color,p[k+1],.23+(3-k)*.14);const pts=[];for(let wx=a;wx<=b;wx+=3)pts.push([wx-d,surface(wx)+1]);pts.push([b-d,surface(b)+1]);for(let wx=b;wx>=a;wx-=3)pts.push([wx-d,surface(wx)+band]);pts.push([a-d,surface(a)+band]);poly(pts,c);
 for(let r=1;r<6;r++){const row=[];for(let wx=a+2;wx<=b-2;wx+=4)row.push([wx-d,surface(wx)+band*r/6]);line(row,shadeHex(color,.79+(r%2)*.10),1);if(k>=2)for(let wx=a+4;wx<b-3;wx+=7){const yy=surface(wx)+band*r/6;rect(wx-d,yy-1,2,1,shadeHex(color,1.15));}}
 const x=a-d+step*.48,wx=x+d,yy=surface(wx)+band*.72;if(k===2&&i%6===0)barn9(x,yy,.9*unit);if(!mosaic&&i%3===0){for(let j=0;j<3;j++){const cx=x+(j-1)*9*unit,cy=yy;rect(cx,cy-18*unit,1,18*unit,'#64533c');pixelOval(cx,cy-15*unit,2.5*unit,10*unit,'#3f6045');}}if(mosaic&&i%3!==0){for(let j=0;j<5;j++){const xx=a-d+j*5*unit;pixelOval(xx,surface(xx+d)+band*.78,4*unit,2*unit,'#456744');}}if(k===1&&i%7===2)windmill9(x,yy,.8*unit,t);if(mosaic&&i%3===1){for(let j=0;j<3;j++){let xx=x+j*8;tree10(xx,surface(xx+d)+band*.75,(19+rand(i+j)*12)*unit,'mixed',t,i+j,p[k+1],k);}}if(k===3&&mosaic&&i%5===2)v16Animal('cow',x,yy,unit*2,t*.65);
 }
 }
}

function water10(ground,travel,t,p){const y=ground-H*.04;if(y>H)return;for(let j=Math.max(0,Math.floor(y));j<H;j+=2){const f=clamp((j-y)/(H*.45));rect(0,j,W,2,blendHex(p[1],p[4],f));}for(let k=0;k<7;k++){const yy=y+H*(.014+k*.063);worldSlots(travel*(.22+k*.1),24+k*8,39+k*23,(x,i)=>{const dy=rand(i*7+k)*H*.035;const w=4+k*3+rand(i+4)*14;rect(x,yy+dy,w,1,shadeHex(p[Math.min(4,1+Math.floor(k/2))],1.22));if(i%4===0)rect(x+2,yy+dy-1,w*.4,1,'#b6d8dc');});}}
function renderGroundBiome(biome,ground,nearDrift,midDrift,t){const id=biome.id,kind=biomeStyle().plants,p=ART[id]||ART.enf;const travel=nearDrift,unit=Math.max(.65,Math.min(1.45,H/340));
 if(kind==='pine'){
  // The original V1/V6 forest composition, with the corrected continuous world coordinates.
  ridge(ground+H*.075,H*.23,213,'#91aaa4','#a4bcb3',null,travel*.14);
  ridge(ground+H*.16,H*.16,53,'#6f938a','#8ba99d',null,travel*.23);
  forest(ground+H*.025,42,'#315d55','#47776b',.75,travel*.55,t);forest(ground+H*.15,88,'#204a3e','#356b51',1.25,travel,t);forest(ground+H*.26,124,'#143b32','#285b46',1.65,travel*1.35,t);const ex=((W*.65+t*9-travel*1.35)%(W+200)+W+200)%(W+200)-100;groundedAnimal('elk',ex,ground+H*.40,unit*.68,t*.65);return;
 }
 if(kind==='urban'){urban10(ground,travel,t,p);return;}if(kind==='crop'||kind==='mosaic'){farmland13(ground,travel,t,p,kind==='mosaic');return;}if(kind==='sea'){water10(ground,travel,t,p);return;}
 if(kind==='ice'){ridge(ground+H*.13,H*.34,12,'#9bb4c4','#c3d4de','#eef3f3',travel*.12);ridge(ground+H*.20,H*.23,77,'#809eaf','#b0c9d5','#e7eff0',travel*.25);}
 if(kind==='desert'){const y=ground+H*.04;worldSlots(travel*.15,180,28,(x,i)=>{const w=65+rand(i)*52,h=H*(.10+rand(i+7)*.13);poly([[x-w,y],[x-w*.6,y-h*.45],[x-w*.35,y-h],[x+w*.38,y-h],[x+w*.65,y-h*.34],[x+w,y]],p[0]);poly([[x-w*.35,y-h],[x+w*.38,y-h],[x+w*.65,y-h*.34],[x+w*.2,y-h*.29]],p[1]);for(let j=1;j<5;j++)line([[x-w*.5,y-h+j*h*.16],[x+w*.4+j*2,y-h+j*h*.16]],'#bb967b',1);});}
 const forested=['jungle','larch','autumn','mixed'].includes(kind),sav=['sav','woodsav'].includes(kind),scrub=['dense','scrub'].includes(kind);const relief=kind==='wet'?.025:kind==='ice'?.065:kind==='desert'?.085:kind==='sav'?.027:kind==='woodsav'?.044:forested?.073:.06;
 for(let k=0;k<4;k++){const d=travel*[.19,.39,.73,1.14][k],y=ground+H*[-.015,.075,.175,.30][k],c=p[k+1],surf=land10(y,d,H*relief*(.65+k*.32),11+k*24,c),sc=unit*[.44,.68,1,1.24][k];
  flecks10(surf,d,c,45+k*17,k<2?15:10);
  if(forested){const spacing=(kind==='jungle'?12:kind==='larch'?13:17)*(.72+k*.20);worldSlots(d,spacing,67+k*23,(x,i,wx)=>{const typ=kind==='mixed'?(i%3===0?'pine':'mixed'):kind,h=(23+rand(i*3+29)*31)*sc*(kind==='jungle'?1.35:1);tree10(x,surf(wx)+1,h,typ,t,i+17, p[k+1],k);});}
  if(sav){worldSlots(d,(kind==='sav'?139:64)*(.7+k*.23),71+k*9,(x,i,wx)=>{if(rand(i+79)<.86)acacia10(x,surf(wx)+1,(26+rand(i+16)*29)*sc,t,i,kind==='sav'?'#68713f':'#51663f');});}
  if(scrub||sav||kind==='grass'||kind==='desert'){worldSlots(d,(kind==='dense'?9:kind==='scrub'?23:14)*(.72+k*.14),79+k*13,(x,i,wx)=>{const yy=surf(wx)+2;const j=rand(i*7+12);if(scrub){if(j>(kind==='dense'?.04:.5))for(let n=0;n<3;n++)crown10(x+(n-1)*5*sc,yy-(3+j*4)*sc,(5+j*3)*sc,(3+j*3)*sc,i*5+n,c,shadeHex(c,1.25),shadeHex(c,.70));}else if(kind==='desert'){if(j>.83&&k>0){rect(x,yy-16*sc,3*sc,16*sc,'#697c52');line([[x,yy-7*sc],[x-5*sc,yy-7*sc],[x-5*sc,yy-12*sc]],'#697c52',2*sc);}else if(j>.5)poly([[x-4,yy],[x,yy-3*sc],[x+5,yy]],shadeHex(c,.75));}else grass10(x,yy,(4+j*11)*sc,t,i,shadeHex(c,1.27));});}
  if(kind==='crop'||kind==='mosaic'){worldSlots(d,118,66+k*19,(x,i,wx)=>{let yy=surf(wx)+1;const field=['#b7a86a','#829657','#a7b56d','#c2b279'][Math.floor(rand(i+17)*4)];const fw=60+rand(i+21)*54;const depthBand=H*(.05+rand(i+9)*.02);const curve=4+rand(i+15)*6;const x0=x-30;const x1=x0+fw;poly([[x0,yy],[x1,yy],[x1+3,yy+depthBand],[x0-3,yy+depthBand]],blendHex(field,c,.26));for(let j=0;j<4;j++){const rowY=yy+depthBand*(j+1)/5;line([[x0,rowY+Math.sin((x0+d)*.01+j)*curve*.12],[x1,rowY+Math.sin((x1+d)*.01+j)*curve*.12]],shadeHex(c,.84),1);}if(i%5===0)barn9(x,yy,sc*.9);if(i%7===2)windmill9(x+28,surf(wx+28),sc,t);if(kind==='mosaic'&&i%2===0)tree10(x+42,surf(wx+42),28*sc,'mixed',t,i,p[k+1],k);});}
  if(kind==='wet'){const ry=H*(.038+k*.006);const bank=wx=>surf(wx)+H*.038+Math.sin(wx*.013+k*2)*H*.015;const upper=[],lower=[];for(let x=-8;x<=W+8;x+=3){const yy=bank(x+d),width=ry*(.6+.4*Math.sin((x+d)*.019+k)**2);upper.push([x,yy]);lower.unshift([x,yy+width]);}poly([...upper,...lower],'#50848d');line(upper,'#8cafac',1);worldSlots(d,21,65+k*9,(x,i,wx)=>{const yy=bank(wx);if(rand(i+17)>.25){for(let j=0;j<3;j++)grass10(x+j*2,yy+1,(6+rand(i+j)*5)*sc,t,i+j,shadeHex(c,1.32));}else rect(x,yy+ry*.4,7+rand(i)*6,1,'#a1c1c3');});}
  if(kind==='ice'){worldSlots(d,57,78+k*7,(x,i,wx)=>{const yy=surf(wx)+4,hh=4+rand(i+17)*10;poly([[x-25,yy+5],[x-16,yy-hh*.7],[x-7,yy-hh],[x+15,yy-hh*.8],[x+27,yy+4]],'#a8c7d6');poly([[x-25,yy+5],[x-16,yy-hh*.7],[x-7,yy-hh],[x+15,yy-hh*.8],[x+4,yy-2]],'#e2eef1');line([[x-8,yy+12],[x+10,yy+13],[x+16,yy+17],[x+27,yy+18]],'#789eb5');});}
  if(k===3&&(sav||scrub||kind==='grass'||kind==='desert')){worldSlots(d,23,195,(x,i,wx)=>{const yy=surf(wx)+H*(.04+rand(i+12)*.17);const f=rand(i*7);if(f>.58)grass10(x,yy,(4+f*7)*sc,t,i,shadeHex(c,1.20));else if(f<.24)poly([[x-4,yy],[x-2,yy-2],[x+3,yy-3],[x+6,yy]],shadeHex(c,.85));});}
  if(k===2){const period=W+240,ax=((W*.76+(t*(id==='sav'?34:14)-d)%period+period)%period)-120;const ay=surf(ax+d)+H*.045;const a=biomeStyle().animal;if(kind==='jungle'){flyingBird(ax,ay-H*.17,sc*.83,t,'parrot');}else if(kind==='wet'){for(let j=0;j<2;j++)flyingBird(ax-j*25,ay-H*.07-j*6,sc*.65,t+j*.5,'heron');}else if(a){ctx.save();ctx.globalAlpha=.95;groundedAnimal(a,ax,ay,sc*.80,t);if(['grass','woodsav','mosaic'].includes(kind)){groundedAnimal(a,ax-45,surf(ax-45+d)+H*.045,sc*.65,t+.4);}ctx.restore();}}
 }
}

// The camera travels right through fixed world coordinates. Near objects pass faster.
function landscape(t,pitch,wind){
 const style=biomeStyle(),[atop,alow]=skyColors(depth),f=1-ease(depth/3200),top=mix(atop,style.sky,f*.78),low=mix(alow,style.haze,f*.78),shift=pitch*H*.05;
 for(let y=0;y<H;y+=2)rect(0,y,W,2,rgb(mix(top,low,ease(y/H))));
 const sunFade=clamp(1-depth/17000);if(sunFade>0){ctx.save();ctx.globalAlpha=sunFade*.8;pixelOval(W*.84,H*.16,H*.048,H*.048,'#fff0bc');ctx.restore();}
 const starFade=ease((depth-6000)/6500);for(let i=0;i<140;i++){if(starFade<=0)break;ctx.globalAlpha=starFade*(.18+rand(i+9)*.72);rect(rand(i+300)*W,rand(i+210)*H*.86,i%13===0?2:1,1,'#dceaff');}ctx.globalAlpha=1;
 const ground=H*.57+depth/1350*H*.66+shift;
 // Atmospheric clouds are behind opaque ground, never in front of or on it.
 for(let band=0;band<4;band++){
  const a=[500,1800,4800,9800][band],fade=1-ease((Math.abs(depth-a)-500)/2100);if(fade<=0)continue;
  const yy=H*.27+(depth-a)*H/2300+shift,travel=flightDistance*(.34+band*.06),step=W*.38;
  const first=Math.floor((travel-W*.45)/step),last=Math.ceil((travel+W+W*.25)/step);
  for(let i=first;i<=last;i++){const seed=band*197+i*13,wx=i*step+rand(seed+19)*step*.62,x=wx-travel,w=W*(.14+rand(seed+28)*.20),y=yy+(rand(seed+88)-.5)*H*.15;
   if(y>ground-H*.18||x+w*1.3<0||x>W)continue;cloud(x,y,w,H*.065,seed,fade*.85);}
 }
 if(ground-H*.28<H){ctx.globalAlpha=1;renderGroundBiome(activeBiome,ground,flightDistance,flightDistance*.37,t);}
 if(depth>9000){const f=ease((depth-9000)/8500);ctx.globalAlpha=f*.6;for(let y=0;y<14;y++){let yy=H*.88+y*2;poly([[0,yy+H*.09],[W*.3,yy-H*.035],[W*.55,yy-H*.055],[W,yy+H*.07],[W,H],[0,H]],rgb(mix([90,151,217],[13,42,89],y/14)));}ctx.globalAlpha=1;}
}
let puffs=[],previousCloudDepth=0;
function cloudBurst(t,cx,cy,dt){
 if(reduce){previousCloudDepth=depth;return;}
 for(const a of [500,1800,4800,9800])if(previousCloudDepth<a&&depth>=a&&diveDuration){for(let j=0;j<24;j++){puffs.push({x:cx+W*.035+rand(j+91)*20,y:cy+(rand(j+46)-.5)*22,life:0,ttl:.65+rand(j+87)*.7,seed:j+a,vx:-W*(.10+rand(j+112)*.15),vy:(rand(j+15)-.4)*26});}}
 previousCloudDepth=depth;
 for(const p of puffs){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=p.life/p.ttl;if(f<1)cloud(p.x,p.y,12+24*f,6+9*f,p.seed,.38*Math.sin(Math.PI*f));}
 puffs=puffs.filter(p=>p.life<p.ttl);
}

// Side-on flight projection with independent roll, pitch and yaw.
function paint195(cx,cy,t,pitch,roll,yaw,force,profile,gold,zoom=1,city=false,shadow=null){
 const k=zoom*Math.min(W*.0032,H*.0057),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const side=(.075+yaw*.30)*(1-profile),view=Math.sqrt(Math.max(.01,1-side*side));
 const tilt=.045*(1-profile);
 const project=(x,y,z)=>{const xx=x*cr-z*sr,zz=x*sr+z*cr,yy=y*cp-zz*sp,h=y*sp+zz*cp;if(shadow)return shadow.project(xx,yy,h);return [cx+k*(yy*view-xx*side),cy+k*(-h+xx*tilt)];};
 const camera=(x,y,z)=>{const xx=x*cr-z*sr,zz=x*sr+z*cr,yy=y*cp-zz*sp,h=y*sp+zz*cp;return xx*view+yy*side+h*view*tilt;};
 // Shared physically grounded lighting state (applies uniformly across all 10 biomes and the viewer).
 const sc=(typeof v16Scene!=='undefined'&&v16Scene)||{};
 const clamp01=v=>Math.max(0,Math.min(1,v||0));
 const night=clamp01(sc.night);
 const cover=clamp01(sc.cover);
 const warmAmt=sc.warm??1;
 const duskW=clamp01(sc.dusk)*warmAmt,dawnW=clamp01(sc.dawn)*warmAmt;
 const twilight=Math.min(1,duskW*.25+dawnW*.13);
 const wet=clamp01(sc.wet||(sc.kind==='rain'||sc.kind==='storm'?1:0));
 const skyTop=Array.isArray(sc.top)?sc.top:[52,118,184];
 const skyLow=Array.isArray(sc.low)?sc.low:[196,224,238];
 const envActive=(typeof V16env!=='undefined'&&V16env.state)?V16env.state():null;
 const solar=envActive?clamp01((envActive.minute-envActive.rise)/Math.max(1,envActive.set-envActive.rise)):.5;
 const isNightLight=night>.52;
 const lxRaw=isNightLight?.34:.38,lyRaw=isNightLight?-.16:(.48-solar)*1.05,lzRaw=isNightLight?.84:(.24+.74*Math.sin(solar*Math.PI));
 const lLen=Math.hypot(lxRaw,lyRaw,lzRaw)||1;
 const lDir=[lxRaw/lLen,lyRaw/lLen,lzRaw/lLen];
 const vLen=Math.hypot(view,side,view*tilt)||1;
 const vDir=[view/vLen,side/vLen,view*tilt/vLen];
 const hRaw=[lDir[0]+vDir[0],lDir[1]+vDir[1],lDir[2]+vDir[2]],hLen=Math.hypot(...hRaw)||1;
 const hVec=[hRaw[0]/hLen,hRaw[1]/hLen,hRaw[2]/hLen];
 const lightRgb=(base,role='body')=>{
  let r=base[0],g=base[1],b=base[2];
  // Warm dusk/dawn illumination.
  if(twilight>.005){
   const twR=role==='shadow'?168:255,twG=role==='shadow'?128:182,twB=role==='shadow'?148:112;
   r=r*(1-twilight)+twR*twilight;g=g*(1-twilight)+twG*twilight;b=b*(1-twilight)+twB*twilight;
  }
  // Overcast / rain cool desaturation (stops blinding daylight white beneath dark storm clouds).
  const overcast=cover*(.16+.09*wet)*(1-night*.65);
  if(overcast>.005){
   const gr=(r+g+b)/3;
   const sr=gr*.86+94*.14,sg=gr*.90+110*.10,sb=gr*.96+128*.04;
   r=r*(1-overcast)+sr*overcast;g=g*(1-overcast)+sg*overcast;b=b*(1-overcast)+sb*overcast;
   const dim=1-overcast*.28;r*=dim;g*=dim;b*=dim;
  }
  // Physical moonlight night shading: crisp cool moonlit silver-blue (never crushed charcoal black).
  if(night>.005){
   const nMix=gold?.32:(role==='crown'?.32:role==='shadow'?.50:role==='trim'?.48:.38);
   const nMul=gold?.84:(role==='crown'?.84:role==='shadow'?.56:role==='trim'?.58:.74);
   const mt=role==='crown'?[176,200,232]:role==='shadow'?[68,90,128]:role==='trim'?[76,98,134]:[134,160,200];
   const amb=role==='shadow'?.09:role==='trim'?.08:.10;
   const nr=(r*(1-nMix)+mt[0]*nMix)*nMul+amb*mt[0];
   const ng=(g*(1-nMix)+mt[1]*nMix)*nMul+amb*mt[1];
   const nb=(b*(1-nMix)+mt[2]*nMix)*nMul+amb*mt[2];
   r=r*(1-night)+nr*night;g=g*(1-night)+ng*night;b=b*(1-night)+nb*night;
  }
  return rgb([Math.round(Math.max(0,Math.min(255,r))),Math.round(Math.max(0,Math.min(255,g))),Math.round(Math.max(0,Math.min(255,b)))]);
 };
 const lightHex=(c,role='body')=>lightRgb(hexRGB(gold?(palette195[c]||c):c),role);
 const tint=(c,role='body')=>lightHex(c,role);
 const mixColor=(a,b,f,role='body')=>{const aa=hexRGB(gold?(palette195[a]||a):a),bb=hexRGB(gold?(palette195[b]||b):b);return lightRgb(mix(aa,bb,f),role);};
 const shape=(p,c,role='body')=>shadow?shadow.face(p.map(v=>project(...v))):poly(p.map(v=>project(...v)),tint(c,role)),edge=(p,c,w=1,role='crown')=>!shadow&&line(p.map(v=>project(...v)),tint(c,role),w);
 const flex206=s=>2.6+Math.sin(t*2.1+s*.65)*.65+force*1.4;
 if(!shadow)drawTrails206([-1,1].map(s=>project(s*101,-3,flex206(s))),t,roll,force);
 const wing=s=>{const flex=flex206(s);const tip=s*102;
  const leading=[[s*1,5,0],[s*25,4.5,.7],[s*68,2,flex*.5],[tip,-1,flex]],trailing=[[s*101,-3,flex],[s*68,-4.2,flex*.5],[s*25,-6,.7],[s*1,-6,0]];
  shape([...leading,...trailing],'#d3dfe4','body');
  shape([[s*1,-1,.15],[s*25,-1,.8],[s*68,-.6,flex*.5],[tip,-1,flex],...trailing],'#91a7b8','shadow');
  edge(leading,'#fafdf5',1,'crown');
  edge([[s*24,-5.9,.7],[s*68,-4.1,flex*.5],[s*98,-3,flex]],'#6e899d',1,'shadow');
  shape([[s*96,.1,flex],[tip,-1,flex],[s*101,-3,flex],[s*96,-2.7,flex]],'#d38257','body');
 };
 // The T-tail keeps its original outline, with independently lit upper/lower faces.
 const tailHalf=s=>{const end=s<0?-37:-36;const plan=[[0,-33],[s*12,-32],[s*13,end],[0,-38]];
  const upper=plan.map(([x,y])=>[x,y,12.16]),lower=plan.map(([x,y])=>[x,y,11.73]);
  const topFacing=camera(0,0,1)>0,lit=Math.max(0,Math.min(1,.5+camera(0,0,1)*3));
  shape(topFacing?lower:upper,'#6e899d','shadow');
  for(let i=0;i<4;i++){const j=(i+1)%4;shape([upper[i],upper[j],lower[j],lower[i]],'#91a7b8','body');}
  if(!shadow)poly((topFacing?upper:lower).map(v=>project(...v)),mixColor('#6e899d','#f1f4ed',lit,topFacing?'crown':'shadow'));
  edge([upper[0],upper[1]],topFacing?'#ffffff':'#d3dfe4',1,'crown');
  if(!topFacing)edge([lower[1],lower[2],lower[3]],'#6e899d',1,'shadow');
 };
 wing(-1);
 tailHalf(-1);
 shape([[0,-27,1],[0,-34,12],[0,-40,13],[0,-38,1]],'#dbe5e9','body');
 shape([[0,-34,12],[0,-40,13],[0,-38,2],[0,-35,2]],'#9bafbe','shadow');
 if(city&&!gold&&!window.W20?.design?.()){
  const stripe=(a,c)=>shape(a.map(([y,z])=>[0,y,z]),c,'body');
  stripe([[-39.56,10.65],[-32.9,10.48],[-32.43,9.70],[-39.43,9.46]],'#dd4337');
  stripe([[-39.30,9.25],[-32.39,9.56],[-31.80,8.70],[-39.20,8.36]],'#f39748');
  stripe([[-39.15,8.20],[-31.76,8.44],[-31.35,7.69],[-39.09,7.40]],'#234769');
 }
 if(!shadow&&!gold)window.W20?.decal(ctx,project);
 tailHalf(1);
 // Closed smooth fuselage & canopy shell (razor-thin boomTrim & static baked reflection cuts
 // are replaced by a clean pixel-stable trim stripe and live environment canopy reflection).
 const geomData=paint195.geom||(paint195.geom=(()=>{
  const top=[[-39,1],[-26,1.7],[-10,3.3],[8,4],[18,5],[27,4],[34,1]];
  const bottom=[[-39,1],[-28,.1],[-9,-1.7],[8,-3.3],[22,-3.4],[31,-2],[34,1]];
  const seam=[[-39,1],[-10,.5],[10,-.6],[26,-.4],[34,1]];
  const widths=[[-39,0],[-28,.42],[-10,1.25],[8,2.8],[11,3.3],[15,4.1],[18,4.5],[23,4.3],[27,3.5],[29,2.7],[31,1.8],[34,0]];
  const glassTop=[[11,4],[17,7],[23,7.1],[29,4.2]],glassBase=[[11,4],[13,2.7],[29,2.6]];
  const highlightLo=[[15,4.6],[20,5.2],[25,5.9]],highlightHi=[[15,4.6],[18,6.3],[23,6.6],[25,5.9]];
  const interp=(p,y)=>{if(y<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(y<=p[i][0])return p[i-1][1]+(p[i][1]-p[i-1][1])*(y-p[i-1][0])/(p[i][0]-p[i-1][0]);return p[p.length-1][1];};
  const trim=[[-23,1],[-4,1],[10,.5]];
  const stations=[...new Set([...top,...bottom,...seam,...widths,...glassTop,...glassBase,...highlightLo,...highlightHi,...trim].map(p=>p[0]))].sort((a,b)=>a-b);
  const roof=stations.map(y=>[y,Math.max(interp(top,y),y>=11&&y<=29?interp(glassTop,y):-Infinity)]);
  const materials=['paint','boomTrim','paint','rim','glass','reflection','glass','crown'];
  const counts=[2,1,2,1,2,2,2,1],halfN=counts.reduce((a,b)=>a+b,0),lowerN=12,N=halfN*2+lowerN;
  const material=[];for(let i=0;i<counts.length;i++)for(let j=0;j<counts[i];j++)material.push(materials[i]);
  material.push(...material.slice().reverse());for(let j=0;j<lowerN;j++)material.push('belly');
  const rings=stations.map(y=>{
   const mid=interp(seam,y),hi=interp(roof,y),lo=interp(bottom,y),rx=interp(widths,y),yy=Math.max(11,Math.min(29,y));
   const angle=z=>Math.asin(Math.max(0,Math.min(1,(z-mid)/Math.max(.001,hi-mid))));
   const a=angle(interp(glassBase,yy)),rim=Math.max(0,a-.045),l=Math.max(a,angle(interp(highlightLo,Math.max(15,Math.min(25,y))))),h=Math.max(l,angle(interp(highlightHi,Math.max(15,Math.min(25,y)))));
   const trimZ=interp(trim,y),trimLo=Math.min(rim,angle(trimZ-.11)),trimHi=Math.min(rim,angle(trimZ+.11));
   const cuts=[0,trimLo,trimHi,rim,a,l,h,Math.max(h,Math.PI/2-.12),Math.PI/2];
   const angles=[];for(let i=0;i<counts.length;i++)for(let j=0;j<counts[i];j++)angles.push(cuts[i]+(cuts[i+1]-cuts[i])*j/counts[i]);
   const all=[...angles,...[Math.PI/2,...angles.slice(1).reverse().map(a=>Math.PI-a)]];
   for(let j=0;j<lowerN;j++)all.push(Math.PI+Math.PI*j/lowerN);
   return all.map(th=>{const q=Math.sin(th);return [rx*Math.cos(th),y,mid+q*(q>=0?hi-mid:mid-lo)];});
  });
  const normal=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];};
  const geometry=[];
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){
   const m=(j+1)%N,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][m],d=rings[i][m];
   const isCanopy=stations[i]>=11&&stations[i+1]<=29;
   const mat=material[j];
   // Keep fuselage shell smooth (boomTrim drawn stably after Z-buffer) and canopy unified for live Fresnel reflection.
   const style=mat==='belly'?'belly':isCanopy&&mat==='rim'?'rim':isCanopy&&['glass','reflection','crown'].includes(mat)?'glass':mat==='crown'?'crown':'paint';
   for(const pts of [[a,b,c],[a,c,d]]){
    const n=normal(...pts),len=Math.hypot(...n);if(len<1e-7)continue;
    geometry.push({pts,n:n.map(v=>v/len),style});
   }
  }
  return {geometry,top,bottom,seam,widths,glassTop,glassBase,trim,interp};
 })());
 const cachedMesh=geomData.geometry;
 if(shadow){
  const spans=new Map();
  for(const f of cachedMesh)for(const v of f.pts){
   const p=project(...v),a=spans.get(v[1]);
   if(!a)spans.set(v[1],[p,p]);
   else{if(p[1]<a[0][1])a[0]=p;if(p[1]>a[1][1])a[1]=p}
  }
  const rings=[...spans.values()];
  shadow.face([...rings.map(a=>a[0]),...rings.reverse().map(a=>a[1])]);wing(1);return
 }
 // Quantized palette ramps routed through unified night/weather/twilight lighting.
 const styleTable={
  belly:['#8ea5b6','#a7bac6',.46,.54,'shadow'],
  rim:['#4e677d','#6c889f',0,1,'shadow'],
  crown:['#e6ecea','#fffdf6',.52,.48,'crown'],
  paint:['#ccd8de','#e8edf0',.54,.46,'body']
 };
 const shadeTable={};
 for(const [style,[a,b,base,gain,role]] of Object.entries(styleTable)){
  shadeTable[style]=Array.from({length:17},(_,i)=>mixColor(a,b,base+gain*i/16,role));
 }
 const glassBase=rgb(mix([60,92,120],[40,60,92],night).map((v,i)=>Math.round(v*(1-cover*.08)+skyTop[i]*.16)));
 const glassTris=[];
 const faces=Airframe2067.forwardMesh(cachedMesh,roll).filter(f=>camera(...f.n)>-1e-8).map(f=>{
  if(f.style==='glass'){
   const pts=f.pts.map(v=>project(...v));
   glassTris.push(pts);
   return {pts:f.pts,shade:glassBase};
  }
  const [x,y,z]=f.n,xx=x*cr-z*sr,zz=x*sr+z*cr,yy=y*cp-zz*sp,h=y*sp+zz*cp;
  const lit=Math.max(0,Math.min(16,Math.round(8+8*(h*.94+xx*.23+yy*.08))));
  return {pts:f.pts,shade:shadeTable[f.style][lit]};
 });
 Airframe2067.draw(ctx,faces,project,camera,v16Shade);
 // Smooth per-pixel curved bubble-canopy reflection (zero quad seams or rectangles).
 if(glassTris.length&&typeof document!=='undefined'){
  let loX=1e9,loY=1e9,hiX=-1e9,hiY=-1e9;
  for(const tri of glassTris)for(const [px,py] of tri){
   if(px<loX)loX=px;if(px>hiX)hiX=px;if(py<loY)loY=py;if(py>hiY)hiY=py;
  }
  const x0=Math.max(0,Math.floor(loX)),y0=Math.max(0,Math.floor(loY));
  const x1=Math.min(W,Math.ceil(hiX)+1),y1=Math.min(H,Math.ceil(hiY)+1);
  const bw=x1-x0,bh=y1-y0;
  if(bw>1&&bh>1&&bw<=240&&bh<=140){
   let cm=paint195.canopyMask;
   if(!cm){
    const c=document.createElement('canvas');c.width=bw;c.height=bh;
    cm=paint195.canopyMask={c,g:c.getContext('2d',{willReadFrequently:true})};
   }else if(cm.c.width<bw||cm.c.height<bh){
    cm.c.width=Math.max(cm.c.width,bw);cm.c.height=Math.max(cm.c.height,bh);
   }
   const mg=cm.g;
   if(mg){
    mg.setTransform(1,0,0,1,0,0);
    mg.clearRect(0,0,bw,bh);
    mg.fillStyle='#fff';
    for(const tri of glassTris){
     mg.beginPath();
     mg.moveTo(Math.round(tri[0][0])-x0,Math.round(tri[0][1])-y0);
     mg.lineTo(Math.round(tri[1][0])-x0,Math.round(tri[1][1])-y0);
     mg.lineTo(Math.round(tri[2][0])-x0,Math.round(tri[2][1])-y0);
     mg.closePath();mg.fill();
    }
    const mask=mg.getImageData(0,0,bw,bh).data;
    const pA=project(0,11,3.2),pB=project(0,29,3.2),pTop=project(0,20,7.2);
    const ax=pB[0]-pA[0],ay=pB[1]-pA[1],aLen2=ax*ax+ay*ay||1;
    const midX=(pA[0]+pB[0])*.5,midY=(pA[1]+pB[1])*.5;
    const bx=pTop[0]-midX,by=pTop[1]-midY,bLen2=bx*bx+by*by||1;
    const gInt=mix([60,92,120],[40,60,92],night);
    const ambientSky=mix([118,154,186],[58,84,122],night);
    const sunShift=isNightLight?.14:((.5-solar)*.34);
    const specCol=isNightLight?[226,240,255]:twilight>.04?[255,216,166]:[244,252,255];
    ctx.save();
    for(let py=0;py<bh;py++){
     const wy=y0+py;
     for(let px=0;px<bw;px++){
      if(mask[(py*bw+px)*4+3]<110)continue;
      const wx=x0+px;
      const dx=wx-midX,dy=wy-midY;
      // Continuous dome coordinates: u in [-1..1] nose-to-tail, v in [0..1] sill-to-crown.
      const u=Math.max(-1,Math.min(1,(dx*ax+dy*ay)/(aLen2*.5)));
      const v=Math.max(0,Math.min(1,(dx*bx+dy*by)/bLen2));
      const arch=Math.sqrt(Math.max(0,1-u*u*.82));
      const vn=Math.min(1,v/Math.max(.35,arch));
      // Smooth curved dome normal pointing upward and outward toward camera.
      const ny=u*.58,nz=.14+.82*vn,nx=Math.sqrt(Math.max(.04,1-ny*ny*.55-nz*nz*.52));
      const fresnel=Math.pow(1-Math.max(0,nx),1.5);
      const upT=Math.max(0,Math.min(1,vn*.92+.08));
      const rawSky=mix(skyLow,skyTop,upT*.86);
      // Keep a diffused sky bounce floor so storm/night canopies stay glossy blue-slate instead of pitch black.
      const skyRefl=mix(rawSky,ambientSky,.28+.24*cover);
      const reflAmt=Math.max(.30,Math.min(.78,(.28+.38*fresnel+.22*upT)*(1-cover*.16)));
      let gc=mix(gInt,skyRefl,reflAmt);
      // Clean curved handcrafted pixel-art specular highlight band tracking live sun/moon angle.
      const dArc=Math.hypot((u-sunShift)*.92,(vn-.66)*2.1);
      const spec=(1-Math.min(1,dArc/.56))*(1-cover*.42)*(isNightLight?.72:.94);
      if(spec>.42)gc=mix(gc,specCol,.76);
      else if(spec>.16)gc=mix(gc,specCol,.34);
      // Subtle horizon bounce ribbon along the lower canopy sill.
      else if(vn<.18&&Math.abs(u)<.86)gc=mix(gc,mix(skyLow,ambientSky,.35),.24);
      ctx.fillStyle=rgb(gc.map(c=>Math.max(0,Math.min(255,Math.round(c/6)*6))));
      ctx.fillRect(wx,wy,1,1);
     }
    }
    ctx.restore();
   }
  }
 }
 // Solid, flicker-free iconic tail-boom stripe drawn cleanly outside the Z-buffer (occluded by wing(1) below).
 if(camera(1,0,0)>.035){
  const ys=[-23,-18,-12,-6,0,5,10];
  const stripePts=[];
  const extraRoll=Airframe2067.cockpitRoll(roll)-roll;
  for(const y of ys){
   const tz=geomData.interp(geomData.trim,y);
   const mid=geomData.interp(geomData.seam,y);
   const hi=geomData.interp(geomData.top,y);
   const lo=geomData.interp(geomData.bottom,y);
   const rx=geomData.interp(geomData.widths,y);
   const q=tz>=mid?Math.min(1,(tz-mid)/Math.max(.001,hi-mid)):Math.max(-1,(tz-mid)/Math.max(.001,mid-lo));
   let px=rx*Math.sqrt(Math.max(0,1-q*q)),pz=tz;
   if(y>5){
    const u=Math.min(1,(y-5)/6),a=extraRoll*u*u*(3-2*u),ce=Math.cos(a),se=Math.sin(a);
    const nx=px*ce-pz*se,nz=px*se+pz*ce;px=nx;pz=nz;
   }
   stripePts.push(project(px+.03,y,pz));
  }
  ctx.save();
  ctx.strokeStyle=tint('#5c768e','trim');
  ctx.lineWidth=Math.max(1,Math.round(k*.42));
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();
  stripePts.forEach(([px,py],i)=>{const rx=Math.round(px),ry=Math.round(py);if(i)ctx.lineTo(rx,ry);else ctx.moveTo(rx,ry);});
  ctx.stroke();
  if(k>=1.9){
   ctx.globalAlpha=.28*(1-cover*.55);
   ctx.strokeStyle=tint('#b6ccdc','crown');
   ctx.lineWidth=1;
   ctx.beginPath();
   stripePts.forEach(([px,py],i)=>{const rx=Math.round(px),ry=Math.round(py)-1;if(i)ctx.lineTo(rx,ry);else ctx.moveTo(rx,ry);});
   ctx.stroke();
  }
  ctx.restore();
 }
 wing(1);
 airframeWeather206(cx,cy,t,k,pitch,roll,force,project,camera,flex206,geomData);
}

// Physically accurate pixel-art aircraft weather interaction:
// - Rain/Storm: continuous 3D surface water streaks (rivulets) curving with pitch/roll + slender trailing-edge spray filaments
// - Snow: dry crystal deflection over nose/canopy, subtle leading-edge rime/frost & swirling powder wake
// - Sand (Sahara): fast dry abrasive sand streaks, leading-edge grain ricochets & warm dusty wake eddies
const planeWx206={lastT:-1,seed:19,beads:[],shed:[],flakes:[],sand:[],rime:0};
// Shared geometric bridge for unified rain -> aircraft -> water lifecycle (zero per-frame allocations)
const planeRain206={
 active:false,time:-1,cx:0,cy:0,k:1,minX:0,maxX:0,minY:0,maxY:0,
 segs:[],impacts:[],
 // Fast AABB + segment intersection test for falling mid-layer rain streaks (x0,y0 -> x1,y1)
 testHit(x0,y0,x1,y1){
  if(!this.active||!this.segs.length)return null;
  const loX=x0<x1?x0:x1,hiX=x0>x1?x0:x1;
  const loY=y0<y1?y0:y1,hiY=y0>y1?y0:y1;
  if(hiX<this.minX||loX>this.maxX||hiY<this.minY||loY>this.maxY)return null;
  const rdx=x1-x0,rdy=y1-y0,rLen2=rdx*rdx+rdy*rdy||1;
  let best=null,bestT=2;
  for(let i=0;i<this.segs.length;i++){
   const s=this.segs[i];
   const sLoX=(s.x0<s.x1?s.x0:s.x1)-s.r,sHiX=(s.x0>s.x1?s.x0:s.x1)+s.r;
   const sLoY=(s.y0<s.y1?s.y0:s.y1)-s.r,sHiY=(s.y0>s.y1?s.y0:s.y1)+s.r;
   if(hiX<sLoX||loX>sHiX||hiY<sLoY||loY>sHiY)continue;
   const sdx=s.x1-s.x0,sdy=s.y1-s.y0;
   const den=rdx*sdy-rdy*sdx;
   let t=-1,u=-1;
   if(Math.abs(den)>1e-5){
    const qx=s.x0-x0,qy=s.y0-y0;
    t=(qx*sdy-qy*sdx)/den;
    u=(qx*rdy-qy*rdx)/den;
   }
   // Also accept near-tangent hits within the fuselage/wing thickness radius s.r
   if(t<0||t>1||u<0||u>1){
    const mx=(s.x0+s.x1)*.5,my=(s.y0+s.y1)*.5;
    t=Math.max(0,Math.min(1,((mx-x0)*rdx+(my-y0)*rdy)/rLen2));
    const px=x0+rdx*t,py=y0+rdy*t;
    const sLen2=sdx*sdx+sdy*sdy||1;
    u=Math.max(0,Math.min(1,((px-s.x0)*sdx+(py-s.y0)*sdy)/sLen2));
    const cx0=s.x0+sdx*u,cy0=s.y0+sdy*u;
    const d2=(px-cx0)*(px-cx0)+(py-cy0)*(py-cy0);
    if(d2>s.r*s.r)continue;
   }
   if(t>=0&&t<=1&&t<bestT){
    bestT=t;
    best={
     t,x:x0+rdx*t,y:y0+rdy*t,kind:s.kind,
     yb:s.kind===0?s.yb0+(s.yb1-s.yb0)*u:0,
     side:s.side||1,
     sp:s.kind===1?s.sp0+(s.sp1-s.sp0)*u:.4
    };
   }
  }
  return best;
 }
};
if(typeof window!=='undefined')window.planeRain206=planeRain206;

function airframeWeather206(cx,cy,t,k,pitch,roll,force,project,camera,flex206,geom){
 const w=(typeof weather206!=='undefined'&&weather206)?weather206:null;
 if(!w||k<.25){planeRain206.active=false;return;}
 const s0=(typeof v16Scene!=='undefined'&&v16Scene)?v16Scene:{kind:'clear',night:0,dusk:0,dawn:0,warm:0};
 const storm=s0.kind==='storm'?1:0;
 const rain=Math.max(0,Math.min(1,(w.rain||0)*(storm?1.35:1)));
 const snow=Math.max(0,Math.min(1,w.snow||0));
 const bioId=(typeof activeBiome!=='undefined'&&activeBiome)?activeBiome.id:'';
 const curDepth=typeof depth!=='undefined'?depth:0;
 const sand=(bioId==='sahara'&&typeof Horizons043!=='undefined'&&Horizons043.sand)?Math.max(0,Math.min(1,Horizons043.sand(s0,w,curDepth))):0;

 if(rain<.015&&snow<.015&&sand<.02){
  planeRain206.active=false;
  planeRain206.impacts.length=0;
  if(planeWx206.beads.length)planeWx206.beads.length=0;
  if(planeWx206.shed.length)planeWx206.shed.length=0;
  if(planeWx206.flakes.length)planeWx206.flakes.length=0;
  if(planeWx206.sand.length)planeWx206.sand.length=0;
  planeWx206.rime=0;
  planeWx206.lastT=t;
  return;
 }

 const still=(typeof reduce!=='undefined'&&reduce);
 let dt=0;
 if(!still){
  if(planeWx206.lastT<0||t<planeWx206.lastT||t-planeWx206.lastT>.45){
   planeWx206.shed.length=0;
   dt=1/60;
  }else if(t>planeWx206.lastT){
   dt=Math.min(.05,t-planeWx206.lastT);
  }
  planeWx206.lastT=t;
 }
 const nextRnd=()=>{planeWx206.seed=(planeWx206.seed*1664525+1013904223)>>>0;return planeWx206.seed/4294967296;};
 const wind=w.wind||10;
 const extraRoll=(typeof Airframe2067!=='undefined'?Airframe2067.cockpitRoll(roll)-roll:0);
 const {top,bottom,seam,widths,glassTop,glassBase,interp}=geom;

 // Exact 3D point + outward normal on the curved fuselage/canopy shell (matches Airframe2067.forwardMesh).
 function bodySurface(yb,th){
  const clampedY=Math.max(-39,Math.min(34,yb));
  const mid=interp(seam,clampedY);
  const hi=Math.max(interp(top,clampedY),clampedY>=11&&clampedY<=29?interp(glassTop,clampedY):-Infinity);
  const lo=interp(bottom,clampedY);
  const rx=interp(widths,clampedY);
  const q=Math.sin(th),c=Math.cos(th);
  let x0=rx*c,z0=mid+q*(q>=0?hi-mid:mid-lo);
  let nx=c,nz=q;
  if(clampedY>5&&Math.abs(extraRoll)>1e-8){
   const u=Math.min(1,(clampedY-5)/6),a=extraRoll*u*u*(3-2*u),ca=Math.cos(a),sa=Math.sin(a);
   const rx0=x0*ca-z0*sa,rz0=x0*sa+z0*ca;
   const rnx=nx*ca-nz*sa,rnz=nx*sa+nz*ca;
   x0=rx0;z0=rz0;nx=rnx;nz=rnz;
  }
  return {pt:[x0,clampedY,z0],n:[nx,0,nz]};
 }
 function wingSurface(side,sp,u){
  const flex=flex206(side);
  const s=side,a=Math.max(0,Math.min(1,sp)),uu=Math.max(0,Math.min(1,u));
  let x,leY,teY,z;
  if(a<.24){const f=a/.24;x=s*(1+24*f);leY=5-.5*f;teY=-6;z=.7*f;}
  else if(a<.67){const f=(a-.24)/.43;x=s*(25+43*f);leY=4.5-2.5*f;teY=-6+1.8*f;z=.7+(flex*.5-.7)*f;}
  else{const f=(a-.67)/.33;x=s*(68+34*f);leY=2-3*f;teY=-4.2+1.2*f;z=flex*.5+flex*.5*f;}
  return [x,leY+(teY-leY)*uu,z+.18];
 }

 // Lighting-aware crisp pixel palette (day / dusk / night)
 const night=s0.night||0,warm=((s0.dusk||0)*.28+(s0.dawn||0)*.14)*(s0.warm||0);
 const tintPx=hex=>{
  const c0=hexRGB(hex),c1=mix(c0,[255,190,128],warm),c2=mix(c1,[52,74,104],night*.68);
  return rgb(c2);
 };
 const colGlint=tintPx('#f4fcff'),colStream=tintPx('#a7d7ea'),colWet=tintPx('#628da8');
 const colSnow=tintPx('#f0f8fc'),colSnowDim=tintPx('#bed6e5');
 const colSandHi=tintPx('#fae0a6'),colSandMid=tintPx('#d79d5b'),colSandDark=tintPx('#a46a38');
 const px=Math.max(1,Math.round(k*.36));

 // Crisp integer-stepped pixel segment (zero anti-aliased smoothing)
 function pixelRibbon(x0,y0,x1,y1,color,a0,a1){
  const dx=x1-x0,dy=y1-y0;
  const steps=Math.max(1,Math.min(14,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/px)));
  ctx.fillStyle=color;
  for(let s=0;s<=steps;s++){
   const f=s/steps;
   ctx.globalAlpha=a0+(a1-a0)*f;
   ctx.fillRect(Math.round(x0+dx*f),Math.round(y0+dy*f),px,px);
  }
 }

 // Emit a detached pixel water filament from a trailing edge or belly seam with exact 3D pitch/roll velocity
 const waterApi=typeof window!=='undefined'?window.waterRain206Api:null;
 const waterLineY=(rain>=.015&&waterApi?.planeWaterY)?waterApi.planeWaterY(cx,cy,k):null;
 function emitShed(pt3,vel3,bright){
  if(planeWx206.shed.length>=64)return;
  const p0=project(...pt3),p1=project(pt3[0]+vel3[0],pt3[1]+vel3[1],pt3[2]+vel3[2]);
  const overWater=waterLineY!==null&&waterLineY>p0[1]+4;
  planeWx206.shed.push({
   x:p0[0],y:p0[1],
   vx:(p1[0]-p0[0])*(overWater?.82:1.22)+(nextRnd()-.5)*10*k,
   vy:(p1[1]-p0[1])*(overWater?1.15:1.22)+(overWater?5*k:0)+(nextRnd()-.2)*8*k,
   age:0,life:overWater?(.62+nextRnd()*.48):(.16+nextRnd()*.22),
   bright,len:2.4+nextRnd()*2.6,canSplash:overWater
  });
 }

 // ==========================================================================
 // 1) RAIN & STORM: Unified raindrop hit envelope + gleaming pixel water
 //    streaks (Rinnsale) on canopy, fuselage & wings + trailing-edge shedding
 //    that arcs down and splashes into water during low flight
 // ==========================================================================
 if(rain>=.015){
  // Publish exact 2D upper-fuselage & wing hit segments for unified mid-layer rain collisions
  planeRain206.active=true;
  planeRain206.time=t;planeRain206.cx=cx;planeRain206.cy=cy;planeRain206.k=k;
  const segs=planeRain206.segs;segs.length=0;
  let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
  const pushSeg=(p0,p1,r,kind,a0,a1,side=1)=>{
   segs.push({x0:p0[0],y0:p0[1],x1:p1[0],y1:p1[1],r,kind,yb0:a0,yb1:a1,sp0:a0,sp1:a1,side});
   minX=Math.min(minX,p0[0]-r,p1[0]-r);maxX=Math.max(maxX,p0[0]+r,p1[0]+r);
   minY=Math.min(minY,p0[1]-r,p1[1]-r);maxY=Math.max(maxY,p0[1]+r,p1[1]+r);
  };
  const bodyYbs=[33.5,22,12,0,-18,-37.5];
  const bodyR=Math.max(2.2,k*2.4);
  let prevBp=null;
  for(let i=0;i<bodyYbs.length;i++){
   const yb=bodyYbs[i],effR=yb>5?roll+extraRoll:roll;
   const bp=project(...bodySurface(yb,Math.PI*.5-effR*.45).pt);
   if(prevBp)pushSeg(prevBp,bp,bodyR,0,bodyYbs[i-1],yb);
   prevBp=bp;
  }
  const wingR=Math.max(1.8,k*1.7);
  for(const side of [1,-1]){
   const sps=[.06,.50,.97];
   let prevWp=null;
   for(let i=0;i<sps.length;i++){
    const wp=project(...wingSurface(side,sps[i],.28));
    if(prevWp)pushSeg(prevWp,wp,wingR,1,sps[i-1],sps[i],side);
    prevWp=wp;
   }
  }
  planeRain206.minX=minX;planeRain206.maxX=maxX;planeRain206.minY=minY;planeRain206.maxY=maxY;

  const targetStreaks=Math.round(16+rain*24+(storm?10:0));
  // Feed real falling-raindrop collision hits directly into aircraft surface water streaks!
  while(planeRain206.impacts.length){
   const hit=planeRain206.impacts.pop();
   const bead=hit.kind===1?{
    kind:1,side:hit.side||1,
    sp:Math.max(.06,Math.min(.96,hit.sp||.4)),u:.04+nextRnd()*.14,
    speed:.82+nextRnd()*.58,len:.28+nextRnd()*.36,
    phase:nextRnd()*6.28,splash:.11
   }:{
    kind:0,yb:Math.max(-34,Math.min(33,hit.yb||12)),
    th:Math.PI*.5-((hit.yb>5?roll+extraRoll:roll))+(nextRnd()-.5)*.95,
    speed:.80+nextRnd()*.60,len:5.5+nextRnd()*8.5,
    drift:(nextRnd()-.5)*.22,phase:nextRnd()*6.28,splash:.11
   };
   if(planeWx206.beads.length<targetStreaks){
    planeWx206.beads.push(bead);
   }else{
    planeWx206.beads[Math.floor(nextRnd()*planeWx206.beads.length)]=bead;
   }
  }
  const minBase=Math.round(8+rain*12+(storm?6:0));
  while(planeWx206.beads.length<minBase){
   const isWing=nextRnd()<.34;
   if(isWing){
    planeWx206.beads.push({
     kind:1,side:nextRnd()<.65?1:-1,
     sp:.07+nextRnd()*.88,u:nextRnd()*.85,
     speed:.78+nextRnd()*.60,len:.28+nextRnd()*.36,
     phase:nextRnd()*6.28,splash:.07+nextRnd()*.04
    });
   }else{
    const yb=-20+nextRnd()*52;
    const effR=yb>5?roll+extraRoll:roll;
    const upTh=Math.PI*.5-effR+(nextRnd()-.5)*1.45;
    planeWx206.beads.push({
     kind:0,yb,th:upTh,
     speed:.75+nextRnd()*.62,len:5.5+nextRnd()*8.5,
     drift:(nextRnd()-.5)*.22,phase:nextRnd()*6.28,splash:.07+nextRnd()*.04
    });
   }
  }
  if(planeWx206.beads.length>targetStreaks)planeWx206.beads.length=targetStreaks;

  const sinP=Math.sin(pitch),sinR=Math.sin(roll);
  const flowBase=20+rain*24+wind*.36+(storm?14:0);

  ctx.save();
  for(let i=0;i<planeWx206.beads.length;i++){
   const b=planeWx206.beads[i];
   if(dt>0){
    if(b.splash>0)b.splash=Math.max(0,b.splash-dt);
    if(b.kind===0){
     const effR=b.yb>5?roll+extraRoll:roll;
     const dy=Math.max(5,flowBase+sinP*18)*b.speed*dt;
     b.yb-=dy;
     // Bank/roll bends every water streak downhill around the curved canopy & fuselage
     b.th+=(-Math.cos(b.th+effR)*(1.10+rain*.65)+b.drift)*dt;
     if(b.yb<=-38||b.th<-.54||b.th>Math.PI+.54){
      const surf=bodySurface(Math.max(-38.5,b.yb),Math.max(-.55,Math.min(Math.PI+.55,b.th)));
      emitShed(surf.pt,[surf.n[0]*6,-(28+rain*20+sinP*14),-3],b.yb>8);
      const nyb=-10+nextRnd()*43;
      const nEffR=nyb>5?roll+extraRoll:roll;
      b.yb=nyb;b.th=Math.PI*.5-nEffR+(nextRnd()-.5)*1.35;
      b.len=5.5+nextRnd()*8.5;b.splash=.07+nextRnd()*.04;
     }
    }else{
     b.u+=Math.max(.45,1.40+rain*1.25+wind*.016+sinP*.90)*b.speed*dt;
     b.sp+=-b.side*sinR*(.48+rain*.25)*dt;
     if(b.u>=1.12||b.sp>=.99||b.sp<.05){
      const wp=wingSurface(b.side,Math.max(.05,Math.min(.99,b.sp)),1);
      emitShed(wp,[-b.side*sinR*14,-(30+rain*22+sinP*14),-2.5],true);
      b.side=nextRnd()<.65?1:-1;b.sp=.07+nextRnd()*.88;b.u=nextRnd()*.22;
      b.len=.30+nextRnd()*.38;b.splash=.07+nextRnd()*.04;
     }
    }
   }

   // Render gleaming stepped pixel water streak (Rinnsal) hugging the exact 3D curved surface
   if(b.kind===0){
    const effR=b.yb>5?roll+extraRoll:roll;
    const downhill=-Math.cos(b.th+effR);
    const segs=4;
    const streakLen=b.len*(.75+.45*rain);
    let prevP=null,prevVis=false;
    for(let j=0;j<=segs;j++){
     const f=j/segs;
     const syb=b.yb+f*streakLen;
     if(syb>33.8)break;
     // Subtle airflow tremor + roll curvature along the water streak
     const wiggle=Math.sin(t*18+b.phase+f*4.2)*.035;
     const sth=b.th-downhill*f*(.24+.14*rain)+wiggle;
     const surf=bodySurface(syb,sth);
     const vis=camera(...surf.n)>-.05;
     const p=project(...surf.pt);
     const onGlass=syb>=11&&syb<=29&&sth>-.08&&sth<Math.PI+.08&&surf.pt[2]>=interp(glassBase,Math.max(11,Math.min(29,syb)))-.2;
     if(j===0&&vis){
      // Tiny leading-edge impact tick when fresh drop first hits, plus crisp wet bead head
      const sx=Math.round(p[0]),sy=Math.round(p[1]);
      if(b.splash>.01){
       ctx.globalAlpha=Math.min(1,(.55+.40*rain)*(b.splash/.11));
       ctx.fillStyle=colGlint;
       ctx.fillRect(sx,sy-px,px,px);
      }
      ctx.globalAlpha=onGlass?(.78+.20*rain):(.52+.32*rain);
      ctx.fillStyle=onGlass?colGlint:colWet;
      ctx.fillRect(sx,sy,px,px);
      if(!onGlass){ctx.globalAlpha=.55*rain;ctx.fillStyle=colGlint;ctx.fillRect(sx,sy-px,px,px);}
     }else if(vis&&prevVis&&prevP){
      const aHead=(onGlass?.68:.44)*(.42+.58*rain)*(1-f*.62);
      const aTail=aHead*.68;
      pixelRibbon(prevP[0],prevP[1],p[0],p[1],onGlass?(f<.4?colGlint:colStream):(f<.35?colStream:colWet),aHead,aTail);
     }
     prevP=p;prevVis=vis;
    }
   }else{
    if(b.side<0&&camera(0,0,1)<.04)continue;
    const u0=Math.min(1,b.u),u1=Math.max(0,u0-b.len*(.7+.4*rain));
    const sp1=Math.max(.04,Math.min(.99,b.sp+b.side*sinR*.06));
    const pHead=project(...wingSurface(b.side,b.sp,u0));
    const pTail=project(...wingSurface(b.side,sp1,u1));
    pixelRibbon(pHead[0],pHead[1],pTail[0],pTail[1],colStream,.58*(.4+.6*rain),.12);
    ctx.globalAlpha=.72*rain;ctx.fillStyle=colGlint;
    ctx.fillRect(Math.round(pHead[0]),Math.round(pHead[1]),px,px);
   }
  }

  // Continuous slender mist/water filaments shearing off T-tail & wingtip trailing edges in rain/storm
  if(dt>0&&nextRnd()<rain*(storm?1.25:.65)*dt*30){
   const isTip=nextRnd()<.45;
   if(isTip){
    const side=nextRnd()<.65?1:-1;
    const wp=wingSurface(side,.94+nextRnd()*.05,1);
    emitShed(wp,[-side*sinR*12,-(32+rain*22+sinP*12),-2],true);
   }else{
    emitShed([(nextRnd()-.5)*22,-37.6,12],[0,-(30+rain*22+sinP*12),-2.5],true);
   }
  }

  // Update & render slender pixel-art shed spray ribbons curving with pitch, roll, wind & gravity.
  // During low flight over water, shed droplets visibly arc down and trigger real splashes behind the glider!
  for(let i=planeWx206.shed.length-1;i>=0;i--){
   const s=planeWx206.shed[i];
   if(dt>0){
    s.age+=dt;
    if(s.age>=s.life){planeWx206.shed.splice(i,1);continue;}
    s.vx-=(38+wind*1.05)*k*.16*dt;
    s.vy+=(s.canSplash?95:34+storm*12)*k*dt;
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.canSplash&&waterLineY!==null&&s.y>=waterLineY){
     if(waterApi?.triggerSplash)waterApi.triggerSplash(s.x,waterLineY,true);
     planeWx206.shed.splice(i,1);
     continue;
    }
   }
   const f=1-s.age/s.life;
   const spd=Math.hypot(s.vx,s.vy)||1;
   const rLen=s.len*px*Math.min(1.4,.45+f);
   const tx=s.x-s.vx/spd*rLen,ty=s.y-s.vy/spd*rLen;
   pixelRibbon(s.x,s.y,tx,ty,s.bright?colGlint:colStream,f*(.66+.24*rain),f*.08);
  }
  ctx.restore();
 }else{
  planeRain206.active=false;
  planeRain206.impacts.length=0;
  if(planeWx206.beads.length||planeWx206.shed.length){
   planeWx206.beads.length=0;planeWx206.shed.length=0;
  }
 }

 // ==========================================================================
 // 2) SNOW: Dry crystal aerodynamic deflection, subtle leading-edge frost/rime
 //    (NO liquid streaks!) & swirling powder wake behind wings and tail
 // ==========================================================================
 if(snow>=.015){
  if(dt>0)planeWx206.rime=Math.min(1,planeWx206.rime+dt*.32*snow);
  const targetFlakes=Math.round(16+snow*30);
  while(planeWx206.flakes.length<targetFlakes){
   planeWx206.flakes.push({
    dx:-84+nextRnd()*142,dy:-26+nextRnd()*52,
    vy:6+nextRnd()*10,phase:nextRnd()*6.28,big:nextRnd()<.26
   });
  }
  if(planeWx206.flakes.length>targetFlakes)planeWx206.flakes.length=targetFlakes;

  const tanP=Math.tan(Math.max(-.6,Math.min(.6,pitch)));
  const swirlAmp=3.6+Math.abs(roll)*12+force*5;
  ctx.save();
  // Subtle crisp pixel frost/rime strictly on forward-facing leading edges (nose, canopy brow, wing LE, T-tail LE)
  const rimeVis=planeWx206.rime*Math.min(1,snow*1.3);
  if(rimeVis>.08){
   ctx.fillStyle=colSnow;
   // Nose & canopy front brow rime specks
   for(let j=0;j<6;j++){
    const yb=25.5+j*1.45;
    const th=Math.PI*.5-(roll+extraRoll)+(j%2?-.28:.28);
    const surf=bodySurface(yb,th);
    if(camera(...surf.n)<-.04)continue;
    const p=project(...surf.pt);
    ctx.globalAlpha=rimeVis*(.36+.34*(j/5));
    ctx.fillRect(Math.round(p[0]),Math.round(p[1]),px,px);
   }
   // Near wing leading-edge thin frost line
   for(let j=0;j<7;j++){
    const p=project(...wingSurface(1,.12+j*.13,0));
    ctx.globalAlpha=rimeVis*(.32+.25*Math.sin(j*.9+1));
    ctx.fillRect(Math.round(p[0]),Math.round(p[1]),px,px);
   }
  }
  // Dry snow crystals deflecting over the pitched nose/canopy and curling into powder wake vortices
  for(const fl of planeWx206.flakes){
   let vxVis=-(56+wind*.80),vyVis=fl.vy;
   if(dt>0){
    const axisY=-fl.dx*tanP;
    const relY=fl.dy-axisY;
    if(fl.dx>-12&&fl.dx<40&&Math.abs(relY)<13){
     const push=(1-Math.abs(relY)/13)*(relY<=0?-1:1);
     vyVis+=push*(46+wind*.50);
    }
    if(fl.dx<-8&&fl.dx>-84&&Math.abs(relY)<21){
     const wake=Math.exp(-Math.abs(relY)/11);
     vyVis+=Math.sin(t*11+fl.dx*.19+fl.phase)*swirlAmp*wake*6;
    }
    fl.dx+=vxVis*dt;fl.dy+=vyVis*dt;
    if(fl.dx<-88||fl.dy>32||fl.dy<-32){
     fl.dx=44+nextRnd()*22;
     fl.dy=-26+nextRnd()*46;
    }
   }
   const sx=Math.round(cx+fl.dx*k),sy=Math.round(cy+fl.dy*k);
   const edgeFade=Math.min(1,(fl.dx+88)/22,(64-fl.dx)/18);
   if(edgeFade<=.02)continue;
   const a=edgeFade*(.52+.40*snow);
   ctx.fillStyle=fl.big?colSnow:colSnowDim;
   ctx.globalAlpha=a;
   ctx.fillRect(sx,sy,px*(fl.big?2:1),px);
   // Fast-moving deflected crystals near the glider leave a tiny 1px crisp dry slipstream tail
   if(fl.dx>-45&&fl.dx<36){
    ctx.globalAlpha=a*.42;
    ctx.fillRect(sx+px*(fl.big?2:1),sy,px,px);
   }
  }
  ctx.restore();
 }else{
  if(planeWx206.flakes.length)planeWx206.flakes.length=0;
  if(dt>0&&planeWx206.rime>0)planeWx206.rime=Math.max(0,planeWx206.rime-dt*.4);
 }

 // ==========================================================================
 // 3) SAND (SAHARA): Fast dry abrasive sand streaks parting over nose/canopy,
 //    crisp leading-edge grain ricochets & warm dusty eddies behind the tail
 // ==========================================================================
 if(sand>=.02){
  const targetSand=Math.round(18+sand*34);
  while(planeWx206.sand.length<targetSand){
   planeWx206.sand.push({
    dx:-92+nextRnd()*154,dy:-24+nextRnd()*48,
    spd:.8+nextRnd()*.55,len:2.5+nextRnd()*4.5,
    phase:nextRnd()*6.28,tone:nextRnd()
   });
  }
  if(planeWx206.sand.length>targetSand)planeWx206.sand.length=targetSand;

  const tanP=Math.tan(Math.max(-.6,Math.min(.6,pitch)));
  const eddyAmp=4.5+Math.abs(roll)*14+force*5.5;
  ctx.save();
  for(const gr of planeWx206.sand){
   const axisY=-gr.dx*tanP;
   const relY=gr.dy-axisY;
   let vxS=-(88+wind*1.35)*gr.spd;
   let vyS=(3+sand*4);
   let ricochet=false;
   if(gr.dx>-10&&gr.dx<38&&Math.abs(relY)<11){
    const push=(1-Math.abs(relY)/11)*(relY<=0?-1:1);
    vyS+=push*(68+wind*.7);
    if(gr.dx>12&&Math.abs(relY)<5.5)ricochet=true;
   }
   if(gr.dx<-10&&gr.dx>-92&&Math.abs(relY)<22){
    const wake=Math.exp(-Math.abs(relY)/12);
    vyS+=Math.sin(t*14+gr.dx*.22+gr.phase)*eddyAmp*wake*6.5;
   }
   if(dt>0){
    gr.dx+=vxS*dt;gr.dy+=vyS*dt;
    if(gr.dx<-95||gr.dy>30||gr.dy<-30){
     gr.dx=46+nextRnd()*20;
     gr.dy=-22+nextRnd()*44;
    }
   }
   const edgeFade=Math.min(1,(gr.dx+95)/22,(64-gr.dx)/16);
   if(edgeFade<=.02)continue;
   const sx=cx+gr.dx*k,sy=cy+gr.dy*k;
   const spd=Math.hypot(vxS,vyS)||1;
   const slen=gr.len*px*(.7+.5*sand);
   const tx=sx-vxS/spd*slen,ty=sy-vyS/spd*slen;
   const col=ricochet?colSandHi:(gr.tone>.55?colSandHi:gr.tone>.22?colSandMid:colSandDark);
   pixelRibbon(sx,sy,tx,ty,col,edgeFade*(ricochet?.85:.56)*(.45+.55*sand),edgeFade*.08);
  }
  // Occasional crisp dry sand-grain bounce sparks right off the pitched nose & wing leading edge
  if(!still&&sand>.12){
   const nSparks=Math.round(2+sand*5);
   ctx.fillStyle=colSandHi;
   for(let j=0;j<nSparks;j++){
    const f=(t*(7.5+j*1.7)+j*.37)%1;
    if(f>.28)continue;
    const isNose=j%2===0;
    const pt=isNose?bodySurface(26+j*1.2,Math.PI*.48-(roll+extraRoll)).pt:wingSurface(1,.18+j*.14,0);
    const p=project(...pt);
    const bx=Math.round(p[0]-f*22*k),by=Math.round(p[1]-(isNose?1:-1)*Math.sin(f/.28*Math.PI)*3.5*k);
    ctx.globalAlpha=(1-f/.28)*(.55+.40*sand);
    ctx.fillRect(bx,by,px,px);
   }
  }
  ctx.restore();
 }else if(planeWx206.sand.length){
  planeWx206.sand.length=0;
 }
}
// Ambient airflow, flowing from the nose towards the tail; no directional arrows.
paint195.tokio048=true;
