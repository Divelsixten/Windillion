/* Shared hand-drawn traffic sprites and bounded world-space effects. */
const Objects03=(()=>{
const catalog=[['balloon','Heissluftballon',0,2000,56],['c130','C-130 Hercules',2000,10000,120],['satellite','Entfernter Satellit',85000,100000,35]];
// Until rebuilt, no legacy aircraft or removed high-altitude objects can spawn.
const enabledObjects=new Set(catalog.map(v=>v[0]));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
/* Side-view aircraft geometry. x: nose, y: span, z: up. Orthographic camera tilts with relative elevation. */
const models={
 a400:{body:[[-76,1,2,3],[-63,1,7,7],[-46,0,12,13],[42,0,13,13],[58,1,11,11],[72,0,7,8],[77,-1,.2,.2]],wing:[[25,0,13],[-15,66,14],[-26,66,14],[-25,0,13]],tail:[[-69,4],[-73,35],[-55,35],[-37,4]],stab:[[-54,0,32],[-70,25,32],[-77,25,32],[-74,0,32]],eng:[[5,23,10,19,4.7],[-4,46,11,19,4.4]],glass:[53,71,4,11],cargo:true,colors:['#8b9ca3','#c3d1d6','#4e6470']},
 x15:{body:[[-57,0,3.5,3.5],[-49,0,4.4,4.5],[-25,0,5.6,5.6],[18,0,5.6,5.6],[37,0,4.8,4.9],[48,0,3,3],[56,0,1.3,1.5],[60,0,.1,.1]],wing:[[5,0,0],[-22,26,0],[-33,26,0],[-30,0,0]],tail:[[-54,3],[-56,22],[-42,20],[-24,3]],stab:[[-37,0,0],[-52,18,0],[-59,18,0],[-57,0,0]],glass:[29,43,2,5],colors:['#30363c','#646c72','#171f29'],rocket:true,ventral:true},
 x1:{body:[[-45,0,2,2],[-35,0,5,5],[-12,0,7,7],[18,0,7,7],[35,0,4,4],[45,0,.1,.1]],wing:[[5,0,0],[0,28,0],[-13,28,0],[-18,0,0]],tail:[[-40,3],[-42,19],[-31,19],[-23,3]],stab:[[-29,0,3],[-37,13,3],[-43,13,3],[-42,0,3]],glass:[14,29,2,6],colors:['#be6c2a','#f3b05d','#81421e'],rocket:true},
 mig:{body:[[-57,0,4,4],[-43,0,5,5],[-15,0,5.8,5.8],[23,0,5.8,5.8],[43,0,5,5],[55,0,4.5,4.5]],wing:[[12,0,-1],[-28,34,-1],[-33,34,-1],[-34,0,-1]],tail:[[-50,4],[-53,25],[-40,25],[-12,4]],stab:[[-27,0,1],[-48,16,1],[-54,16,1],[-53,0,1]],glass:[18,34,3,8],colors:['#a9b7bd','#e1e8e8','#617982'],jet:1,intake:true},
 typhoon:{body:[[-55,0,4,5],[-40,0,6,6],[-8,0,6.5,6.5],[20,0,5,6],[37,0,4,4],[54,0,.1,.1]],wing:[[14,0,-1],[-34,34,-1],[-40,34,-1],[-41,0,-1]],tail:[[-49,3],[-52,24],[-39,24],[-10,3]],glass:[21,36,2,7],colors:['#9daeb7','#d1dde0','#576b78'],jet:2,canard:true},
 concorde:{body:[[-90,0,1,1],[-75,0,3.5,3.5],[-40,0,5,5],[50,0,5,5],[66,0,4,4],[80,-1,2,2],[91,-2,.1,.1]],wing:[[49,0,-3],[16,13,-3],[-38,39,-3],[-64,40,-3],[-65,0,-3]],tail:[[-74,3],[-79,25],[-63,25],[-45,3]],glass:[58,72,1,4],colors:['#e0e6e6','#fafbf0','#8296a6'],eng:[[-44,14,-6,20,2.5],[-44,21,-6,20,2.5]],jet:4,windows:true},
 u2:{body:[[-65,0,1,1],[-52,0,3,3],[-20,0,5,5],[29,0,5,5],[49,0,3,3],[64,0,.1,.1]],wing:[[8,0,1],[0,84,0],[-10,84,0],[-16,0,1]],tail:[[-57,2],[-61,19],[-47,19],[-31,2]],stab:[[-42,0,1],[-55,21,1],[-62,21,1],[-60,0,1]],glass:[24,40,2,6],colors:['#414b50','#77828a','#202d35'],jet:1},
 sr71:{body:[[-83,0,1,1],[-65,0,3,4],[-20,0,5,8],[24,0,4,7],[55,0,2.8,5],[81,0,.1,.1]],wing:[[23,0,-1],[-24,42,-1],[-66,42,-1],[-75,0,-1]],tail:[[-66,3],[-70,22],[-56,22],[-36,3]],glass:[34,52,1,4],colors:['#252e37','#555e66','#141c27'],eng:[[-36,24,0,35,5.5]],jet:2,twinfin:true},
 prop:{body:[[-46,0,.4,.5],[-30,0,2,2],[-8,0,5,5],[24,0,6,5],[39,0,4,4],[44,0,2,2]],wing:[[12,0,4],[6,38,4],[-6,38,4],[-9,0,4]],tail:[[-43,1],[-46,18],[-35,18],[-25,1]],stab:[[-32,0,2],[-43,15,2],[-48,15,2],[-47,0,2]],glass:[4,24,1,6],colors:['#d4dcdd','#fff2df','#748f9e'],singleprop:true}
};
function aircraft(c,id,t,opt){const m=models[id];const elevation=0,ce=1,se=0;const roll=0,cr=1,sr=0,tr=([x,y,z])=>[x,y*cr-z*sr,y*sr+z*cr],project=v=>{const [x,y,z]=tr(v);return [x,y*se-z*ce]},depth=v=>{const [,y,z]=tr(v);return y*ce+z*se};const faces=[],exhaust=[];const col=m.colors;const blend=(a,b,f)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);return '#'+[16,8,0].map(k=>Math.round(((A>>k)&255)*(1-f)+((B>>k)&255)*f).toString(16).padStart(2,'0')).join('')};
const face=(v,color,bias=0)=>faces.push({v,color,d:v.reduce((s,p)=>s+depth(p),0)/v.length+bias});
const tube=(stations,y=0,z=0,colors=col,glass=null)=>{const n=24,ring=stations.map(([x,zc,rz,ry])=>Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n;return[x,y+ry*Math.cos(a),z+zc+rz*Math.sin(a)]}));for(let i=0;i<ring.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=(j+.5)*2*Math.PI/n,sz=Math.sin(a),base=sz>0?blend(colors[0],colors[1],.7*sz):blend(colors[0],colors[2],-.85*sz);let color=base;const mid=(stations[i][0]+stations[i+1][0])/2;if(glass&&mid>=glass[0]&&mid<=glass[1]&&sz>.33){color=sz>.88?'#557789':sz>.68?'#91b5c5':'#263e50';if(i%3===0)color=blend(color,'#273943',.25);}face([ring[i][j],ring[i+1][j],ring[i+1][k],ring[i][k]],color);}for(const i of [0,ring.length-1])face(ring[i],colors[2]);};
const slab=(v,th=.7,colors=col)=>{const up=v.map(([x,y,z])=>[x,y,z+th]),dn=v.map(([x,y,z])=>[x,y,z-th]);face(up,colors[1]);face(dn,colors[2]);for(let i=0;i<v.length;i++){let j=(i+1)%v.length;face([up[i],up[j],dn[j],dn[i]],colors[0]);}};
const fin=(outline,y=0)=>{let v=outline.map(([x,z])=>[x,y-.5,z]),q=outline.map(([x,z])=>[x,y+.5,z]);face(v,col[0]);face(q,col[0]);for(let i=0;i<v.length;i++){let j=(i+1)%v.length;face([v[i],v[j],q[j],q[i]],col[2]);}};
for(const s of [-1,1]){slab(m.wing.map(([x,y,z])=>[x,s*y,z]),.65);if(m.stab)slab(m.stab.map(([x,y,z])=>[x,s*y,z]),.42);if(m.canard)slab([[34,0,1],[24,s*15,1],[18,s*15,1],[18,0,1]],.4);if(m.twinfin)fin(m.tail,s*24);}
if(!m.twinfin)fin(m.tail);if(m.ventral)fin([[-54,-3],[-56,-13],[-46,-13],[-29,-3]]);
// Add intermediate rings where glazing begins/ends to keep window edges sharp.
let body=m.body.slice();for(const x of m.glass||[]){if(x<10||body.some(a=>a[0]===x))continue;for(let i=1;i<body.length;i++)if(body[i-1][0]<x&&x<body[i][0]){const a=body[i-1],b=body[i],f=(x-a[0])/(b[0]-a[0]);body.splice(i,0,[x,...a.slice(1).map((v,j)=>v+(b[j+1]-v)*f)]);break;}}
tube(body,0,0,col,m.glass);const propeller=(x,y,z,r)=>{const a=t*38+y;const blades=id==='a400'?8:4;for(let j=0;j<blades;j++){let u=a+j*Math.PI*2/blades;face([[x,y,z],[x,y+Math.cos(u-.05)*r,z+Math.sin(u-.05)*r],[x,y+Math.cos(u+.15)*r,z+Math.sin(u+.15)*r]],'#c0c8c7',.03);}face([[x,y-.8,z-1],[x+1,y,z-1],[x+1,y,z+1],[x,y+.8,z+1]],'#d6c8a6',.1);};
for(const s of [-1,1])for(const [x,y,z,len,r] of m.eng||[]){tube([[x-len*.6,0,r*.8,r*.8],[x-len*.35,0,r,r],[x+len*.4,0,r,r],[x+len*.5,0,r*.6,r*.6]],y*s,z,[col[0],col[1],col[2]]);if(m.cargo)propeller(x+len*.52,y*s,z,r*2.25);else exhaust.push([x-len*.61,y*s,z]);}
if(m.singleprop)propeller(45,0,0,12);if(m.jet&&!m.eng){for(let i=0;i<m.jet;i++)exhaust.push([m.body[0][0],(i-(m.jet-1)/2)*4.4,0]);}if(m.rocket)exhaust.push([m.body[0][0],0,0]);
// Small surface markings on the visible side; depth-sorted with airframe.
for(const s of [-1,1]){if(m.cargo){for(let i=-30;i<40;i+=12)face([[i,s*12.15,2],[i+3,s*12.15,2],[i+3,s*12.15,0],[i,s*12.15,0]],'#394e55',.04);face([[-49,s*10,4],[-40,s*11.8,4],[-40,s*11.8,-6],[-49,s*10,-6]],opt.door?'#263b42':'#788980',.1);}
if(m.windows)for(let i=-35;i<50;i+=5)face([[i,s*5.05,1.5],[i+1.5,s*5.05,1.5],[i+1.5,s*5.05,0],[i,s*5.05,0]],'#36546b',.04);
if(id==='x15'){face([[-48,s*4.2,1],[-39,s*4.8,1],[-39,s*4.8,-.8],[-48,s*4.2,-.8]],'#c9ccc4',.1);}}
if(m.intake){const x=55;face(Array.from({length:20},(_,j)=>[x,4*Math.cos(j*Math.PI/10),4*Math.sin(j*Math.PI/10)]),'#34434b',.1);}
// Thrust rendered behind geometry, separate from condensation.
if(opt.power&&m.rocket){for(const v of exhaust){const [x,y]=project(v),len=id==='x15'?36:23;c.fillStyle='#a86748';c.beginPath();c.moveTo(x,y-2);c.lineTo(x-len*(.9+.1*Math.sin(t*38)),y);c.lineTo(x,y+2);c.fill();c.fillStyle='#ffe2a1';c.fillRect(x-len*.55,y-1,len*.55,2);}}
faces.sort((a,b)=>a.d-b.d);for(const f of faces){c.fillStyle=f.color;c.beginPath();f.v.forEach((v,i)=>{const [x,y]=project(v);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill();}return exhaust.map(project);
}
function transport2D(c,id,t=0,opt={}){const a400=id==='a400',body=a400?'#b4c1c8':'#b9c2bd',light=a400?'#d7e2e7':'#dde5d7',dark=a400?'#627783':'#5d6f73',mid=a400?'#92a3ab':'#8e9b92',wing=a400?'#96a7af':'#8f9995',propBlur='rgba(218,233,238,.38)',propBlade='#6f848c',spinner='#dccca5';const p=(v,col)=>{c.fillStyle=col;c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()},r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const bodyPoly=a400?[[-72,2],[-61,-6],[-35,-10],[38,-10],[58,-8],[78,-2],[82,0],[78,2],[70,6],[57,9],[-9,11],[-46,10],[-64,8],[-72,4]]:[[-73,2],[-60,-6],[-34,-11],[27,-11],[50,-9],[67,-5],[79,-1],[82,0],[78,3],[65,7],[50,10],[12,12],[-33,12],[-56,10],[-70,7],[-73,4]];
 p(bodyPoly,body);p(bodyPoly.map(([x,y])=>[x,y-2]),light);p([[-18,-9],[7,-32],[18,-32],[43,-9],[30,-7],[5,-4],[-12,-5]],wing);p([[-20,8],[5,25],[16,25],[34,8],[20,7],[-4,6]],dark);p(a400?[[-62,-7],[-68,-32],[-53,-32],[-40,-6]]:[[-60,-7],[-67,-35],[-52,-35],[-39,-6]],dark);p(a400?[[-56,-2],[-72,6],[-72,13],[-44,5]]:[[-55,-2],[-71,6],[-71,13],[-43,5]],mid);p(a400?[[-46,6],[-68,16],[-72,16],[-64,8]]:[[-47,5],[-70,15],[-73,15],[-63,8]],wing);p([[38,-9],[49,-13],[66,-12],[71,-9],[67,-6],[50,-6]],'#36546b');for(let x of (a400?[-8,8,25,42]:[-18,-2,14,30]))r(x,0,4,4,dark);r(-58,0,10,9,opt.door?'#243942':'#7e8f88');r(-57,1,8,7,opt.door?'#1d3038':'#90a099');for(let x of (a400?[-2,12,26,40]:[-20,-4,12,28])){c.save();c.globalAlpha=.9;c.strokeStyle=propBlur;c.lineWidth=3;c.beginPath();c.moveTo(x,-20);c.lineTo(x,14);c.stroke();c.restore();r(x-1,-2,2,4,spinner);c.strokeStyle=propBlade;c.lineWidth=1;c.beginPath();c.moveTo(x,-12);c.lineTo(x,8);c.stroke();}
 return [[-12,-14],[-12,16]];
}

// Rasterize at a fixed native pixel resolution before enlarging in the viewer.
function rendererFor(id){if(!enabledObjects.has(id))return 'disabled';if(id==='c130')return 'Hercules R2';return typeof Aircraft040!=='undefined'&&Aircraft040.has(id)?'Aircraft040':id==='c130'?'missing':models[id]?'Legacy mesh':'Canvas sprite';}
let aircraftLayer=null;function sprite(c,id,t=0,opt={}){if(!enabledObjects.has(id))return [];if(id==='c130')return Special042.c130Model(c,t,opt.dir||1);if(rendererFor(id)==='Aircraft040')return Aircraft040.draw(c,id,t,opt);if(id==='c130')throw new Error('C-130: aircraft040.js fehlt');if(models[id]){if(!aircraftLayer){aircraftLayer=document.createElement('canvas');aircraftLayer.width=320;aircraftLayer.height=220;}const ac=aircraftLayer.getContext('2d');ac.setTransform(1,0,0,1,0,0);ac.clearRect(0,0,320,220);ac.translate(160,110);const tips=id==='a400'?transport2D(ac,id,t,opt):aircraft(ac,id,t,opt);c.save();c.imageSmoothingEnabled=false;c.drawImage(aircraftLayer,-160,-110);c.restore();return tips;}const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))},p=(v,col)=>{c.fillStyle=col;c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()},l=(v,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};const out=[];
function prop(x,y,s=1){r(x-9*s,y-3*s,11*s,6*s,'#52656b');r(x-8*s,y-3*s,9*s,2*s,'#aebbb9');r(x-8*s,y+2*s,9*s,s,'#33494f');r(x+2*s,y-2*s,3*s,4*s,'#263a42');c.save();c.globalAlpha*=.35;r(x+4*s,y-10*s,s,20*s,'#dae7e7');c.restore();const a=t*34+x;l([[x+4*s,y-Math.cos(a)*10*s],[x+4*s,y+Math.cos(a)*10*s]],'#c5d4d8');r(x+3*s,y-1*s,3*s,2*s,'#e5d7ad');}
function nozzle(x,y,w=6,h=5){r(x,y-h/2,w,h,'#202b34');r(x+1,y-h/2,w-2,1,'#80919a');r(x,y-1,2,2,'#111a21');out.push([x,y]);}
function flame(x,y,n=25){const a=n*(.9+.1*Math.sin(t*43));p([[x,y-3],[x-a*.7,y-6],[x-a,y],[x-a*.7,y+6],[x,y+3]],'#a86748');p([[x,y-2],[x-a*.75,y],[x,y+2]],'#f5b56e');p([[x,y-1],[x-a*.45,y],[x,y+1]],'#fff3c5');}
function fus(L,top,bot,col,light,dark,nose=9){p([[-L/2,0],[-L/2+8,-top*.55],[-L/2+L*.24,-top],[L/2-nose,-top],[L/2,-1],[L/2-5,bot*.55],[L/2-nose-5,bot],[-L/2+L*.22,bot],[-L/2,3]],col);p([[-L/2,0],[-L/2+L*.24,-top],[L/2-nose,-top],[L/2,-1],[L/2-nose-6,-top*.54],[-L/2+L*.24,-top*.55]],light);p([[-L/2,2],[L/2-5,bot*.55],[L/2-nose-5,bot],[-L/2+L*.22,bot]],dark);}
function cockpit(x,y,w=15,h=5){p([[x,y],[x+4,y-h],[x+w-4,y-h],[x+w,y]],'#304b60');r(x+5,y-h,w-10,1,'#a0c5d5');r(x+w*.55,y-h,1,h,'#536b78');}
function tail(x,y,h,w,col,light){p([[x,y],[x-3,y-h],[x+w*.42,y-h],[x+w,y]],col);p([[x-3,y-h],[x+w*.42,y-h],[x+w*.55,y-h+3],[x-2,y-h+3]],light);l([[x+w*.42,y-h+3],[x+w*.75,y]],'#596a73');}
function wing(v,col,light){p(v,col);l(v.slice(0,3),light);}
if(id==='balloon'){
 // Shaded fabric gores follow the envelope contour, tapering into the burner skirt.
 const widths=[3,10,16,20,24,26,28,28,28,27,26,24,21,18,14,10,7,5];
 const cloth=['#a73834','#d36a42','#e4af52','#f0d18b','#d37c43','#b14838','#773b39'];
 for(let j=0;j<widths.length;j++){const w=widths[j],y=-37+j*3;for(let k=0;k<7;k++){const x0=Math.round(-w+2*w*k/7),x1=Math.round(-w+2*w*(k+1)/7);if(x1>x0)r(x0,y,x1-x0,3,cloth[k]);}if(j%3===0)r(-w+1,y,Math.max(1,w*2-2),1,'rgba(87,46,36,.12)');}
 r(-4,15,8,3,'#543e36');l([[-4,18],[-7,30]],'#74604c');l([[4,18],[7,30]],'#74604c');l([[-2,18],[-2,29]],'#b2a187');l([[2,18],[2,29]],'#b2a187');
 r(-6,28,12,2,'#d3b77c');r(-7,30,14,8,'#9b7348');r(-6,31,12,1,'#d4b27b');r(-6,34,12,1,'#795335');r(-5,36,10,2,'#62472f');for(let x=-5;x<7;x+=3)r(x,32,1,4,'#bb945e');
 if(Math.sin(t*1.1)>.7){p([[-2,28],[0,18],[2,28]],'#f3b75c');r(-1,24,2,4,'#fff0ba');}return out;
}
if(id==='paraglider'){
 // Inflated ram-air canopy, continuous suspension lines, seated harness and bent legs.
 p([[-32,-22],[-29,-28],[-22,-34],[-11,-38],[0,-39],[11,-38],[22,-34],[29,-28],[32,-22],[25,-19],[15,-20],[0,-23],[-15,-20],[-25,-19]],'#ca653e');
 p([[-30,-25],[-23,-32],[-12,-36],[0,-37],[12,-36],[23,-32],[30,-25],[21,-26],[10,-30],[0,-31],[-10,-30],[-21,-26]],'#f2bd65');
 p([[-31,-23],[-25,-20],[-15,-21],[0,-24],[15,-21],[25,-20],[31,-23],[25,-18],[15,-19],[0,-21],[-15,-19],[-25,-18]],'#9e4640');
 for(let i=-24;i<=24;i+=8){const top=-37+Math.abs(i)*.37,bot=-22+Math.abs(i)*.11;l([[i,top],[i*.95,bot]],'#a65c3c',.8);l([[i,bot],[i*.16,2]],'#d4d7c9',.7);}
 // Risers terminate at hands and harness; the whole unit moves as one sprite.
 l([[-5,-1],[-4,7]],'#4b5556');l([[5,-1],[4,7]],'#4b5556');r(-2,-1,5,5,'#d9c5a1');r(-3,-2,6,3,'#536b71');p([[-4,4],[3,4],[6,9],[4,14],[-4,13],[-6,9]],'#476071');p([[-5,10],[5,10],[11,15],[9,18],[-3,16]],'#344852');l([[-4,7],[-7,3],[-5,1]],'#526368',2);l([[3,7],[6,3],[5,1]],'#526368',2);l([[5,15],[10,17],[14,17]],'#34424c',2);r(12,16,4,2,'#25353e');return out;
}
if(id==='weatherballoon'){const hot=id==='balloon',a=hot?23:16,b=hot?30:23;for(let j=0;j<16;j++){let f=j/15,x=Math.sin(Math.PI*f)*a,w=Math.max(2,x*2),y=-b+j*2*b/15;r(-x,y,w,Math.ceil(2*b/15),hot?'#b54c39':'#c4d1d3');for(let i=0;i<7;i++){let x1=-x+w*i/7;r(x1,y,w/7-1,Math.ceil(2*b/15),hot?['#e1ae54','#c66b43','#ead18b','#b64838','#efc467','#a84438','#d8a355'][i]:['#a6b9c5','#d4dfe1','#eaf1e8','#f2f3e9','#dce6e4','#b7c6d0','#8da4b5'][i]);}}l([[-5,b-1],[-4,b+10],[4,b+10],[5,b-1]],'#a8a499');if(hot){r(-6,b+9,12,8,'#7f5633');for(let i=-5;i<6;i+=2)r(i,b+10,1,6,'#b88c53');if(Math.sin(t*2)>.3)p([[-2,b+8],[0,b-1],[2,b+8]],'#ffd17a');}else{r(-4,b+12,8,6,'#c9c7a6');r(-3,b+13,4,2,'#496271');l([[0,b+18],[0,b+23]],'#b7cbd4');}return out;}
if(id==='jumper'){let a=clamp(opt.open??1);c.save();if(a>.01){c.scale(Math.max(.12,a),Math.max(.25,a));p([[-20,-18],[-16,-25],[-8,-29],[0,-30],[8,-29],[16,-25],[20,-18],[10,-21],[0,-20],[-10,-21]],id==='jumper'?'#a3a77a':'#e9aa50');for(let i=-16;i<20;i+=5){l([[i,-24+Math.abs(i)*.28],[i,-20+Math.abs(i)*.1]],'#67775d');l([[i,-20],[0,0]],'#d1d9d0',.6);}}c.restore();r(-3,-4,6,6,'#46545a');r(-2,-6,4,3,'#c3a180');r(-3,2,6,7,'#6d795c');r(-5,1,2,6,'#414d42');r(3,1,2,6,'#414d42');r(-3,9,2,6,'#333d40');r(1,9,2,6,'#333d40');return out;}
if(id==='satellite'){r(-11,-7,22,14,'#a69b79');r(-9,-6,18,3,'#ded5b0');r(-9,4,18,2,'#6f7f83');for(const s of [-1,1]){r(s===1?11:-39,-2,28,4,'#adb9ba');r(s===1?18:-51,-12,33,24,'#39597e');for(let i=0;i<5;i++)for(let j=0;j<3;j++)r((s===1?19:-50)+i*6,-11+j*8,5,7,'#597fa2');}l([[0,-7],[0,-22],[10,-30]],'#cdd7d7');p([[1,-20],[15,-27],[18,-24],[13,-17]],'#d1d5ca');return out;}
if(id==='meteor'){p([[-45,-9],[-22,-6],[6,-2],[12,0],[6,4],[-21,5]],'#b56843');p([[-31,-3],[9,-2],[12,0],[6,3]],'#ffbe7b');r(4,-2,7,4,'#fff0c7');return out;}
if(id==='capsule'){p([[-15,-13],[3,-15],[17,0],[3,15],[-15,13]],'#d1d7d5');p([[-15,-13],[-10,-12],[-10,12],[-15,13]],'#554b41');p([[3,-15],[17,0],[3,15],[7,0]],'#82939d');r(1,-6,6,4,'#253d50');r(-8,-7,2,14,'#acb9b9');return out;}
if(id==='rocket'){p([[-38,-6],[20,-6],[40,0],[20,6],[-38,6]],'#d4d9d8');r(-35,-5,12,10,'#a34b3e');r(-17,-5,3,10,'#53636e');r(11,-5,3,10,'#b44f43');p([[-38,-6],[-45,-17],[-26,-6]],'#9daeb8');p([[-38,6],[-45,17],[-26,6]],'#728892');nozzle(-40,0,4,8);if(opt.power!==false)flame(-40,0,40);return out;}
return out;
}
// Drop event: passengers are created only at the aircraft's cargo door.
// Coordinates are in screen pixels, velocities in screen pixels per second.
function releaseJumper(x,y,v,scale,seed){return {x,y,vx:v,vy:0,age:0,scale,seed,open:0};}
function stepJumper(j,dt,H,wind=0){dt=Math.max(0,dt);j.age+=dt;j.open=clamp((j.age-1.05)/.85);const drift=clamp(wind*.025,-H*.012,H*.012),drag=j.open>0?2.2+3*j.open:1.65;
 const decay=Math.exp(-drag*dt),v0=j.vx;j.vx=drift+(v0-drift)*decay;j.x+=drift*dt+(v0-drift)*(1-decay)/drag;
 const target=H*(.145*(1-j.open)+.030*j.open),d=Math.exp(-dt*(j.open>0?4:2.2)),old=j.vy;j.vy=target+(old-target)*d;j.y+=target*dt+(old-target)*(1-d)/(j.open>0?4:2.2);return j;}
function paintJumper(c,j,t){c.save();c.translate(j.x,j.y);c.rotate(Math.sin(t*2+j.seed)*.09*j.open);c.scale(j.scale,j.scale);sprite(c,'jumper',t,{open:j.open});c.restore();}
function dropPoint(x,y,scale){const [dx,dy]=Aircraft040.anchor('c130');return [x+dx*scale,y+dy*scale];}
// Only the owning aircraft may release and render its jumpers. Require the complete
// C-130 silhouette to be inside the viewport before any new release.
function dropVisible(a,W,H,h,y){const m=85*a.scale+6;return a.id==='c130'&&a.jump&&h>=2000&&h<=5000&&!a.ending&&a.fade>=.99&&a.x>=m&&a.x<=W-m&&y>=43*a.scale+6&&y<=H-20*a.scale-6;}
function dropOpen(a,W,H,h,y){return dropVisible(a,W,H,h,y)&&a.x>=W*.22&&a.x<=W*.65&&a.n<6;}
function advanceDrop(a,W,H,h,y,dt,wind){
 const jumpers=a.jumpers||(a.jumpers=[]);
 if(!dropVisible(a,W,H,h,y)){jumpers.length=0;return jumpers;}
 for(const j of jumpers)stepJumper(j,dt,H,wind);
 a.jumpers=jumpers.filter(j=>j.y<H+30&&j.age<30);
 if(dropOpen(a,W,H,h,y)&&a.age>=a.next){const [x0,y0]=dropPoint(a.x,y,a.scale);a.jumpers.push(releaseJumper(x0,y0,a.v,a.scale*.46,a.n++));a.next=a.age+.85;}
 return a.jumpers;
}
function drawDrop(c,a,W,H,h,y,t,dt,wind,s){const jumpers=advanceDrop(a,W,H,h,y,dt,wind);c.save();c.globalAlpha*=a.alpha*a.fade*(1-(s.night||0)*.45);for(const j of jumpers)paintJumper(c,j,t);c.restore();}
// Reconstruct the same deterministic aircraft-linked drop event for the viewer.
function previewDrop(c,t,{wind=0}={}){const W=320,H=180,h=3000,u=t%21,scale=.8,v=22,a={id:'c130',dir:1,x:-90,v,scale,age:0,next:0,n:0,alt:h,offsetY:-H*.13,rise:0,alpha:1,fade:1,jump:true,ending:false,jumpers:[]};for(let k=0;k<u;){const dt=Math.min(1/60,u-k);moveCraft(a,dt);k+=dt;const y=ambientPosition(a,W,H,h)+Math.sin(k*1.4)*1.6;advanceDrop(a,W,H,h,y,dt,wind);}c.save();c.translate(-W/2,-H/2);const {y}=drawCraft(c,a,W,H,h,u,{night:0});for(const j of a.jumpers)paintJumper(c,j,u);c.restore();}
// Ambient aircraft cross the scene independently of the player's screen-fixed LAK-12.
const ambientMotion={balloon:{scale:[.16,.23],speed:[-.003,.003],rise:[.0025,.004],alpha:.52},paraglider:{scale:[.20,.28],speed:[.009,.016],rise:[-.0008,-.0015],alpha:.62}};
const rand=(a,b)=>a+Math.random()*(b-a);
function ambientPosition(a,W,H,h){const relative=a.alt-h;return clamp(H*.43-relative/2600*H*.26,H*.15,H*.70)+a.offsetY;}
function createCraft(id,W,H,h,wind=0,direction=270){if(!enabledObjects.has(id))return null;const info=catalog.find(a=>a[0]===id),m=ambientMotion[id],unit=Math.min(W/720,H/400),dir=id==='paraglider'?(Math.random()<.5?-1:1):1,alt=clamp(h+rand(-600,1000),info[2],info[3]);const a={id,dir,x:0,v:0,scale:unit*(m?rand(...m.scale):rand(.38,.68)),age:0,next:0,n:0,alt,offsetY:0,alpha:m?.alpha??1,ending:false,fade:1,jumpers:[],jump:id==='c130'&&h>=2000&&h<=5000&&alt<=5000};
 if(id==='balloon'){a.x=W*rand(.14,.86);a.alt=clamp(h+rand(400,1000),info[2],info[3]);a.v=W*clamp(wind*Math.sin(direction*Math.PI/180)*.00013,-.003,.003);a.rise=-H*rand(...m.rise);a.lifetime=rand(35,55);}
 else {const slow=m?rand(...m.speed):['weatherballoon','satellite'].includes(id)? .035:rand(.14,.31);a.v=dir*W*(a.jump?.055:slow);a.x=dir>0?-100*a.scale-12:W+100*a.scale+12;a.rise=m?-H*rand(...m.rise):0;}
 return a;}
function moveCraft(a,dt){a.age+=dt;a.x+=a.v*dt;a.offsetY+=a.rise*dt;return a;}
function drawCraft(c,a,W,H,h,t,s){const angle=a.id==='rocket'?-.95:a.id==='meteor'?.55:a.id==='x15'?-.13:0,relative=a.alt-h,elevation=0,y=ambientPosition(a,W,H,h)+Math.sin(t*(ambientMotion[a.id]?.7:1.4))*(a.id==='balloon'?.45:1.6),roll=0,drop=dropOpen(a,W,H,h,y);
 c.save();c.translate(a.x,y);c.rotate(angle);c.scale(a.scale*a.dir,a.scale);c.globalAlpha*=a.alpha*a.fade*(1-(s.night||0)*.45);const tips=sprite(c,a.id,t,{door:drop,power:['rocket','x15','x1'].includes(a.id),elevation,roll});c.restore();return {angle,elevation,y,roll,drop,tips};}
let craft=null,particles=[],wait=2,lastBand='',clock=0;
function eligible(h){return catalog.filter(a=>a[0]!=='c130'&&h>=a[2]&&h<=a[3]);}
function draw(c,W,H,h,dt,s,w,enabled){if(!enabled){craft=null;particles=[];wait=2;lastBand='';return;}dt=clamp(dt,0,.05);clock+=dt;const list=eligible(h),band=list.map(a=>a[0]).join(',');if(band!==lastBand){lastBand=band;if(!craft)wait=1.5;}wait-=dt;const humid=Number(w?.humidity??50),wind=Number(w?.wind??0),direction=Number(w?.direction??270),drift=wind*Math.sin(direction*Math.PI/180);
 if(!craft&&list.length&&wait<=0){const a=list[Math.floor(Math.random()*list.length)];craft=createCraft(a[0],W,H,h,wind,direction);}
 for(const p of particles){p.age+=dt;p.x-=W*.045*dt;p.y+=p.drift*dt;const f=p.age/p.ttl;c.save();c.globalAlpha=(1-f)*.55;c.fillStyle='#dce9ee';c.fillRect(p.x,p.y-f*2,p.len,1+f*4);c.restore();}particles=particles.filter(p=>p.age<p.ttl&&p.x+p.len>0).slice(-400);
 if(craft){const a=craft;moveCraft(a,dt);const bound=100*a.scale+12,off=a.dir>0?a.x>W+bound:a.x<-bound;
  // Low-altitude objects fade out if the flight climbs beyond their actual range.
  if(!list.some(v=>v[0]===a.id)||(a.lifetime&&a.age>a.lifetime)||off)a.ending=true;
  if(a.ending)a.fade=Math.max(0,a.fade-dt/1.8);else if(a.id==='balloon')a.fade=Math.min(1,a.age/1.8);
  const info=drawCraft(c,a,W,H,h,clock,s),{angle,elevation,y,roll,drop,tips}=info;
  if(a.id==='c130')drawDrop(c,a,W,H,h,y,clock,dt,drift,s);
  if(a.alt>=9000&&a.alt<25000&&humid>45&&!['x1','x15','rocket'].includes(a.id)&&a.age>=(a.emit||0)){a.emit=a.age+.1;for(const [x,z] of tips)particles.push({x:a.x+(x*Math.cos(angle)-z*Math.sin(angle))*a.scale-a.v*.1,y:y+(x*Math.sin(angle)+z*Math.cos(angle))*a.scale,age:0,ttl:2+humid*.12,len:a.v*.1+2,drift:wind*.018});}
  if(a.fade<=0){craft=null;wait=rand(8,19);}
 }
}
// Motion preview uses the same simulation step and draw function as gameplay.
function previewAmbient(c,id,t,{direction=1,wind=15,heading=270,W=800,H=420}={}){const m=ambientMotion[id];if(!m||!enabledObjects.has(id))return;const info=catalog.find(a=>a[0]===id),h=(info[2]+info[3])*.5,unit=Math.min(W/720,H/400),v=id==='balloon'?W*clamp(wind*Math.sin(heading*Math.PI/180)*.00013,-.003,.003):direction*W*(m.speed[0]+m.speed[1])*.5,dur=id==='balloon'?44:(W+150)/Math.abs(v),a={id,dir:id==='balloon'?1:direction,scale:unit*(m.scale[0]+m.scale[1])*.5,v,age:0,n:0,alt:h+300,offsetY:0,rise:-H*(m.rise[0]+m.rise[1])*.5,fade:1,alpha:m.alpha};a.x=id==='balloon'?W*.52:direction>0?-75:W+75;moveCraft(a,t%dur);drawCraft(c,a,W,H,h,t,{night:0});}
function upper(c,W,H,h,t,s){if(h<40000)return;const f=clamp((h-40000)/55000),y=H*(.93-.12*f);c.save();const g=c.createLinearGradient(0,y-H*.15,0,H);g.addColorStop(0,'rgba(42,91,150,0)');g.addColorStop(.75,'rgba(84,157,215,.55)');g.addColorStop(1,'rgba(13,40,78,.95)');c.fillStyle=g;c.beginPath();c.moveTo(0,H);c.quadraticCurveTo(W/2,y-H*.26,W,H);c.closePath();c.fill();c.strokeStyle='rgba(130,195,237,.42)';c.stroke();if(h>=70000&&h<=85000&&(s.night||s.dusk||s.dawn)){for(let j=0;j<5;j++){c.strokeStyle='rgba(159,199,236,.16)';c.beginPath();for(let x=0;x<W;x+=5){const yy=H*.64+j*5+Math.sin(x*.026+t*.13+j)*5;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}}c.restore();}
return {version:'0.4.2.1',revision:'0.4.9',catalog,sprite,rendererFor,draw,upper,eligible,models,releaseJumper,stepJumper,previewDrop,previewAmbient,ambientMotion,createCraft,moveCraft,dropVisible,dropOpen,advanceDrop};})();
