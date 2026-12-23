/* Windillion V0.4.2.1: approved Blue Angels V6.2 and C-130 R2 meshes. */
const BlueAngelsPreview=(()=>{
 const length=18.31,lakLength=7.23,duration=15,modelLength=183.1;
 const palette={blue:'#1250a4',top:'#226cba',navy:'#112c5d',gold:'#ffd33b',glass:'#4e84ae',windshield:'#79a5c2',metal:'#697580',nozzle:'#343c46',intake:'#101928',panel:'#1b4a83',tire:'#101928'};
 const digits={1:['010','110','010','010','111'],2:['110','001','010','100','111'],3:['110','001','010','001','110'],4:['101','101','111','001','001'],5:['111','100','110','001','110'],6:['011','100','110','101','010']};
 const letters={'B':['110','101','110','101','110'],'L':['100','100','100','100','111'],'E':['111','100','110','100','111'],'G':['111','100','101','101','111'],'U':['101','101','101','101','111'],'S':['111','100','111','001','111'],'N':['101','111','111','111','101'],'A':['010','101','111','101','101'],'V':['101','101','101','101','010'],'Y':['101','101','010','010','010'],'.':['000','000','000','000','010'],' ':['000','000','000','000','000']};
 function mesh(num){const b=Aircraft040.builder();
 // Approximate F/A-18E clean-display airframe, 183.1 units long, 136.8 units span.
 const stations=[[-91.55,2,-5,5],[-85,5,-7,10],[-68,8,-9,12.5],[-42,9,-10,13.3],[-19,10,-10.5,12.7],[2,10.5,-10,10],[20,10,-9,8.5],[38,9.4,-8,7.2],[53,8,-6.5,6],[64,5.6,-4.8,4.8],[75,2.9,-3.3,2.9],[85,1.1,-1.8,1.1],[91.55,-.4,-.45,.05]];
 b.tube(stations,'blue',{power:.78,segments:32});
 // Distinct upper fuselage, swept canopy, windscreen with framing and pointed nose.
 b.tube([[12,10.3,8,.5],[19,14.5,8.8,3.6],[27,17.1,9,5.1],[38,17,9.2,5.3],[47,14.4,8.7,4.5],[56,10.1,7.8,1.8],[59,8.4,7.9,.15]],'glass',{power:.88,segments:32});
 b.tube([[45,14.7,9,4.45],[47,14.4,8.7,4.55],[48.4,13.9,8.6,4.5]],'navy',{segments:32});
 b.tube([[49,13.8,8.4,4.3],[55,10.8,8.0,2.3],[58.7,8.6,7.8,.4]],'windshield',{segments:24});
 for(const s of [-1,1]){
  const y=s*10.5;
  // Independent engine nacelles, flat-sided inlet shoulders, converging rear fuselage.
  const nac=[[-91.55,2.2,-6.8,4.3],[-85,4.6,-8,5.5],[-72,6.5,-9,6.3],[-50,7,-10.5,7.4],[-22,7.2,-11,8.2],[0,6.6,-11,8.2],[16,5.2,-10,7.5],[24,2.8,-8,5.8]];b.tube(nac,'blue',{span:y,power:.54,segments:32});
  // Raked rectangular intake opening in its own recessed face, not a painted oval.
  const q=[[25,s*9.1,2.0],[21,s*20.4,1.8],[17,s*20.4,-9.1],[21,s*9.1,-9.1]];
  const qi=q.map(([x,yy,z],i)=>[x-.65,yy+(i===0||i===3?s*.7:-s*.7),z+(i<2?-.75:.75)]);
  for(let i=0;i<4;i++)b.quad(q[i],q[(i+1)%4],qi[(i+1)%4],qi[i],'panel',[1,s*.3,0]);
  b.quad(...qi,'intake',[1,0,0]);
  // LEX from forward fuselage, main trapezoid wing with dogtooth and tip rail.
  b.wing([[s*6,49,-29,1.7,1.0],[s*12,36,-31,1.5,1.5],[s*23,6,-32,1.0,.65],[s*30,-7,-30,.6,.35]],'blue');
  const wingStart=b.faces.length;b.wing([[s*14,10,-50,0,1.6],[s*28,1,-52,.15,1.3],[s*35,-7,-53,.1,1.15],[s*36,-12,-53,.1,1.1],[s*63,-33,-57,-.1,.48],[s*68.4,-35,-57,-.1,.3]],'blue');const wingFaces=b.faces.slice(wingStart);
  b.wing([[s*66.4,-35,-57,.1,.3],[s*68.4,-35,-57,.1,.3]],'gold');
  b.wing([[s*11,-48,-88,-.6,1.15],[s*25,-57,-89,-.4,.8],[s*42,-70,-90,-.3,.3]],'blue');
  b.wing([[s*40,-69,-90,-.3,.35],[s*42,-70,-90,-.3,.3]],'gold');
  // Twin canted fins, correct swept leading edge and tall nearly straight rear edge.
  const fin=[[-80,4],[-80,14],[-78,39],[-65,39],[-60,35],[-32,6]], fy=(z)=>s*(11.6+(z-4)*.33);
  const F=(x,z,off=0)=>[x,fy(z)+off,z];
  for(const side of [-1,1])b.polygon(fin.map(([x,z])=>F(x,z,side*.48)),'blue',[0,side,0]);
  for(let j=0;j<fin.length;j++){let [x,z]=fin[j],[u,v]=fin[(j+1)%fin.length];b.quad(F(x,z,-.48),F(u,v,-.48),F(u,v,.48),F(x,z,.48),'panel',[v-z,0,x-u]);}
  for(const side of [-1,1]){
   b.polygon([F(-78,39,side*.54),F(-65,39,side*.54),F(-60,35,side*.54),F(-78,35,side*.54)],'gold',[0,side,0]);
   digits[num].forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='1')return;let x=-75+i*2.1+j*.43,z=31-j*2.15; b.quad(F(x,z,side*.6),F(x+1.85,z,side*.6),F(x+1.85,z-1.95,side*.6),F(x,z-1.95,side*.6),'gold',[0,side,0]);}));
  }
  // Engine nozzle rings and hollow dark exit plane, visible in banks.
  const R=(x,r,i)=>[x,y+Math.cos(i*Math.PI/12)*r,-2.4+Math.sin(i*Math.PI/12)*r];
  for(let i=0;i<24;i++){let j=i+1;b.quad(R(-91.55,4.2,i),R(-85.5,5.5,i),R(-85.5,5.5,j),R(-91.55,4.2,j),i%2?'metal':'nozzle',[0,Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)]);b.quad(R(-91.57,4.2,i),R(-91.57,4.2,j),R(-91.4,3.25,j),R(-91.4,3.25,i),'metal',[-1,0,0]);b.tri(R(-91.35,3.25,i),R(-91.35,3.25,j),[-91.35,y,-2.4],'intake',[-1,0,0]);}
  // Conformal livery: every glyph and stripe lies on the 3D airframe surface.
  function at(st,x,z,power,span=0,extra=.16){let i=1;while(i<st.length-1&&st[i][0]<x)i++;let a=st[i-1],d=st[i],f=(x-a[0])/(d[0]-a[0]);let [top,bot,w]=a.slice(1).map((v,j)=>v+(d[j+1]-v)*f),q=Math.max(-.999,Math.min(.999,(z-(top+bot)/2)/((top-bot)/2)));return [x,span+s*(w*Math.pow(Math.max(0,1-Math.pow(Math.abs(q),2/power)),power/2)+extra),z];}
  function decal(text,x0,z0,unit,st,power,span){let tx=x0;for(const ch of text){letters[ch].forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='1')return;let x=tx+i*unit,z=z0-j*unit,sz=unit*.91;let P=(xx,zz)=>at(st,xx,zz,power,span,.20);b.quad(P(x,z),P(x+sz,z),P(x+sz,z-sz),P(x,z-sz),'gold',[0,s,0]);}));tx+=4*unit;}}
  decal('BLUE ANGELS',30,1.5,.70,stations,.78,0);
  // Intersect each decal vertex with the actual lower wing triangles. All glyphs
  // follow the existing airfoil surface, never a floating plate or guessed z.
  function underside(x,y){let low=Infinity;for(const f of wingFaces){const [A,B,C]=f.pts,det=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(det)<1e-7)continue;const u=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/det,v=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/det,w=1-u-v;if(Math.min(u,v,w)>=-1e-7)low=Math.min(low,u*A[2]+v*B[2]+w*C[2]);}return Number.isFinite(low)?[x,y,low-.32]:null;}
  // Split the inscription over the two wings, on the lower skin. The glyphs
  // use sufficiently large pixel cells and follow the swept planform.
  {const unit=2.05;let offset=0;const P=(col,row)=>{const span=s===1?63-col*unit:32+col*unit;const x=-38-row*unit;return underside(x,s*span);};for(const ch of (s===1?'U.S.':'NAVY')){(letters[ch]||letters[' ']).forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='1')return;const u=offset+i,q=1;const pts=[P(u,j),P(u+q,j),P(u+q,j+q),P(u,j+q)];if(pts.every(Boolean))b.quad(...pts,'gold',[0,0,-1]);}));offset+=4;}}
  // Long yellow spine and nose trim. Mapped to the fuselage instead of floating outside it.
  for(let x=-45;x<83;x+=2){const end=x+2;function topAt(xx){let i=1;while(i<stations.length-1&&stations[i][0]<xx)i++;let a=stations[i-1],d=stations[i],f=(xx-a[0])/(d[0]-a[0]);return a[1]+(d[1]-a[1])*f;}let z=topAt(x)-.9,zz=topAt(end)-.9;const P=(xx,z)=>at(stations,xx,z,.78,0,.19);b.quad(P(x,z-1.1),P(end,zz-1.1),P(end,zz),P(x,z),'gold',[0,s,.5]);}
  // Nozzle rim, vent and dark swept intake side panel define the Super Hornet profile.
  b.quad([-91.4,s*14.35,-4.2],[-86.5,s*15.65,-4.4],[-86.5,s*15.65,1.3],[-91.4,s*14.35,1.0],'metal',[0,s,0]);
  b.quad([22,s*17.2,1.8],[17,s*18.2,-8.8],[14,s*18.35,-8.8],[19,s*18.2,1.8],'intake',[0,s,0]);

 }
 return b.faces;
 }
 // True 3D rendering with depth testing and continuous longitudinal roll. Canvas fallback uses the same mesh.
 const meshes=Array.from({length:6},(_,i)=>mesh(i+1));const layer=document.createElement('canvas');layer.width=260;layer.height=180;
 let gl=layer.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});let program,buffers=[];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 if(gl){try{const compile=(type,src)=>{let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,`attribute vec3 pos; attribute vec3 norm; attribute vec3 col; uniform float roll; varying vec3 color; void main(){float c=cos(roll),s=sin(roll);vec3 p=vec3(pos.x,pos.y*c-pos.z*s,pos.y*s+pos.z*c);vec3 n=vec3(norm.x,norm.y*c-norm.z*s,norm.y*s+norm.z*c);float light=0.65+0.40*max(0.0,dot(normalize(n),normalize(vec3(0.2,0.55,0.85))));color=col*light+vec3(0.025)*max(0.0,n.z);gl_Position=vec4(p.x/130.0,p.z/90.0,-p.y/100.0,1.0);}`));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(floor(clamp(color,0.0,1.0)*31.0+0.5)/31.0,1.0);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);for(const faces of meshes){const a=[];for(const f of faces)for(const p of f.pts)a.push(...p,...f.n,...rgb(palette[f.mat]));const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);buffers.push({buffer,count:a.length/9});}}catch(e){console.warn('3D fallback',e);gl=null;}}
 const fallback=document.createElement('canvas');fallback.width=260;fallback.height=180;const fc=fallback.getContext('2d'),cache=new Map();
 const rotate=(v,r)=>[v[0],v[1]*Math.cos(r)-v[2]*Math.sin(r),v[1]*Math.sin(r)+v[2]*Math.cos(r)];
 function image(num,roll){if(gl){gl.viewport(0,0,260,180);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let a=buffers[num-1];gl.bindBuffer(gl.ARRAY_BUFFER,a.buffer);for(const [name,offset] of [['pos',0],['norm',12],['col',24]]){let i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,offset);}gl.uniform1f(gl.getUniformLocation(program,'roll'),roll);gl.drawArrays(gl.TRIANGLES,0,a.count);return layer;}
  const k=((Math.round(roll*180/Math.PI/2)*2%360)+360)%360,key=num+':'+k;if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}let a=document.createElement('canvas');a.width=260;a.height=180;let c=a.getContext('2d'),r=k*Math.PI/180;const f=meshes[num-1].map(q=>{let n=rotate(q.n,r),l=.65+.40*Math.max(0,(.2*n[0]+.55*n[1]+.85*n[2])/1.032);return {pts:q.pts.map(p=>rotate(p,r)),shade:'#'+rgb(palette[q.mat]).map(v=>Math.round(Math.round(Math.min(1,v*l)*31)*255/31).toString(16).padStart(2,'0')).join('')}});Airframe2067.draw(c,f,(x,y,z)=>[130+x,90-z],(x,y,z)=>y,s=>s);if(cache.size>=540)cache.delete(cache.keys().next().value);cache.set(key,a);return a;}
 function flame(c,t,roll,thrust){if(thrust<.01)return;const len=thrust*(24+3*Math.sin(t*43)+2*Math.sin(t*67));for(const span of [-10.5,10.5]){const [x,dep,z]=rotate([-91.5,span,-2.4],roll),y=-z; c.save();c.translate(x,y);c.globalAlpha*=Math.min(1,thrust*2);let g=c.createLinearGradient(-len,0,0,0);g.addColorStop(0,'rgba(141,112,250,0)');g.addColorStop(.30,'rgba(153,139,255,.42)');g.addColorStop(.67,'rgba(105,194,255,.82)');g.addColorStop(1,'#fff3c1');c.fillStyle=g;c.beginPath();c.moveTo(0,-3.2);c.quadraticCurveTo(-len*.5,-5,-len,0);c.quadraticCurveTo(-len*.5,5,0,3.2);c.fill();c.fillStyle='#ffedd1';c.globalAlpha*=.8;for(let j=0;j<3;j++){const xx=-4-j*len*.23;c.beginPath();c.moveTo(xx,-1.5);c.lineTo(xx-3.7,0);c.lineTo(xx,1.5);c.lineTo(xx+2.7,0);c.fill();}c.restore();}}
 // Body coordinates match the geometry exactly: x=forward, y=span, z=up.
 const anchors={tips:[[-36,-68.4,-.1],[-36,68.4,-.1]],lex:[[26,-16,2.0],[26,16,2.0]],exhaust:[[-91.55,-10.5,-2.4],[-91.55,10.5,-2.4]]};
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 function localPoint(v,roll){const [x,,z]=rotate(v,roll);return [x,-z];}
 function worldPoint(p,v){const [x,y]=localPoint(v,p.roll),a=p.angle;return [p.x+p.scale*(x*Math.cos(a)-y*Math.sin(a)),p.y+p.scale*(x*Math.sin(a)+y*Math.cos(a))];}
 // White, tapered LEX sheets. Flow extends aft, not vertically through the fuselage.
 function vapor(c,roll,t,intensity){if(intensity<.025)return;const power=clamp(intensity);c.save();for(const sign of [-1,1]){const root=localPoint([26,sign*16,2.0],roll),mid=localPoint([4,sign*29,2.15],roll),tip=localPoint([-31,sign*46,1.1],roll);const a=.82*power;let g=c.createLinearGradient(root[0],root[1],tip[0],tip[1]);g.addColorStop(0,'rgba(239,249,255,0)');g.addColorStop(.23,`rgba(247,252,255,${a})`);g.addColorStop(.65,`rgba(232,245,252,${a*.52})`);g.addColorStop(1,'rgba(236,247,252,0)');c.fillStyle=g;const w=2.5+5*power;c.beginPath();c.moveTo(...root);c.quadraticCurveTo(mid[0],mid[1]-w,tip[0],tip[1]-1);c.quadraticCurveTo(mid[0]-4,mid[1]+w*.45,root[0],root[1]);c.fill();for(let j=0;j<4;j++){const f=j/4,x=root[0]+(tip[0]-root[0])*f,y=root[1]+(tip[1]-root[1])*f;c.strokeStyle=`rgba(247,252,255,${a*.28*(1-f)})`;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-6,y-1.2*Math.sin(t*6+j),x-14,y+1);c.stroke();}}c.restore();}
 // Rasterize the final pitched silhouette at a coarse, constant screen-pixel grid.
 // Model and roll projection are unchanged. Translation remains continuous;
 // no quantization of the flight path. Vapor and exhaust retain their soft edges.
 const pixelLayer=document.createElement('canvas'),pixelCtx=pixelLayer.getContext('2d');
 const spritePixel=2;
 function pixelAirframe(c,num,x,y,scale,angle,roll){
  const source=image(num,roll),co=Math.abs(Math.cos(angle)),si=Math.abs(Math.sin(angle));
  const halfW=Math.ceil((130*co+90*si)*scale/spritePixel)+2,halfH=Math.ceil((130*si+90*co)*scale/spritePixel)+2;
  const w=2*halfW,h=2*halfH;
  if(pixelLayer.width!==w||pixelLayer.height!==h){pixelLayer.width=w;pixelLayer.height=h;}
  pixelCtx.setTransform(1,0,0,1,0,0);pixelCtx.clearRect(0,0,w,h);pixelCtx.imageSmoothingEnabled=false;
  pixelCtx.translate(halfW,halfH);pixelCtx.rotate(angle);pixelCtx.scale(scale/spritePixel,scale/spritePixel);pixelCtx.drawImage(source,-130,-90);
  c.save();c.imageSmoothingEnabled=false;c.drawImage(pixelLayer,x-halfW*spritePixel,y-halfH*spritePixel,w*spritePixel,h*spritePixel);c.restore();
 }
 function jet(c,num,x,y,scale,angle=0,roll=0,thrust=0,t=0,vaporFx=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);flame(c,t,roll,clamp(thrust));c.restore();pixelAirframe(c,num,x,y,scale,angle,roll);c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);vapor(c,roll,t,vaporFx);c.restore();}
 // Deterministic, fixed-step kinematic model. Controls are continuous; position
 // is integrated from speed and flight-path angle, never independently tweened.
 // Units are player fuselage lengths and show seconds, not a real flight simulator.
 const dt=1/120,base=2.35,simEnd=15.5;
 const smooth=u=>{u=clamp(u);return u*u*u*(u*(u*6-15)+10);};
 function track(t,keys){if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){if(t<=keys[i][0]){let [a,v]=keys[i-1],[b,w]=keys[i];return v+(w-v)*smooth((t-a)/(b-a));}}return keys.at(-1)[1];}
 const rad=d=>d*Math.PI/180;
 const configs=[
  {x:-6.1,y:-.94,d:.43,delay:0,sign:1},
  {x:-4.5,y:-1.32,d:.43,delay:.14,sign:1},
  {x:-2.85,y:-.72,d:.44,delay:.24,sign:1},
  {x:-5.5,y:.95,d:.46,delay:.20,sign:-1},
  {x:-8.4,y:-1.02,d:.43,delay:.45,sign:1,solo:true},
  {x:-10.8,y:1.10,d:.42,delay:1.65,sign:-1,solo:true}
 ];
 function controls(t,i){const q=configs[i],u=t-q.delay,sg=q.sign;let pitch=0,power=0,roll=0,smoke=.12;
  if(q.solo){ // One continuous high-energy pass, no re-spawning or resetting the aircraft.
   power=track(u,[[0,.55],[.7,1],[2.8,1],[4.0,.28],[5.4,.32],[6.2,1],[12,1]]);
   pitch=sg*track(u,[[0,0],[2.2,0],[3.2,rad(-5)],[4.0,rad(7)],[4.8,rad(23)],[5.65,rad(11)],[6.6,rad(-13)],[7.25,rad(-20)],[8.2,rad(0)],[9.5,rad(9)]]);
   roll=sg*track(u,[[0,0],[3.0,0],[3.6,Math.PI*.35],[4.1,Math.PI*1.1],[4.8,Math.PI*2],[6.3,Math.PI*2],[7.35,Math.PI*2.45],[8.2,Math.PI*2]]);
   smoke=track(u,[[0,0],[2.5,.1],[3.5,.78],[6,.65],[8.5,0]]);
  }else{
   // Fast catch-up followed by a low-thrust escort, then staggered energy break.
   power=track(u,[[0,.92],[.65,.98],[1.1,.67],[2.15,.08],[2.8,.0],[4.7,0],[5.3,.20],[6.3,.34],[7.25,.12],[8.55,.10],[9.5,.35],[10.3,1],[15.5,1]]);
   let phase=u-i*.16;
   pitch=sg*track(phase,[[0,0],[3.8,0],[4.5,rad(-3)],[5.15,rad(12)],[6.0,rad(18)],[6.7,rad(3)],[7.2,rad(-12)],[8.0,rad(-15)],[8.75,rad(-5)],[9.3,0],[10.0,rad(5)],[10.65,rad(26+i*3)],[12.0,rad(19+i*3)],[13.2,rad(10)]]);
   if(i===1)roll=track(u,[[0,0],[2.75,0],[3.3,Math.PI],[4.15,Math.PI],[4.85,2*Math.PI],[5.2,2*Math.PI]]);
   else roll=sg*track(phase,[[0,0],[4.6,0],[5.2,.45*Math.PI],[5.65,1.0*Math.PI],[6.45,2*Math.PI],[7.25,2*Math.PI],[8.0,2*Math.PI-.45],[8.8,2*Math.PI],[10.3,2*Math.PI],[11.2,2*Math.PI+.6]]);
   smoke=track(phase,[[0,.16],[4.5,.15],[5.25,.85],[6.7,.75],[8.9,.15],[10.2,.8],[13,.55]]);
  }return {pitch,power,roll,smoke};}
 function buildPath(i){const q=configs[i],path=[];let x=q.x,y=q.y,v=q.solo?4.0:4.25,heading=0,headingRate=0,roll=0,rollRate=0,load=0;for(let n=0;n<=Math.ceil(simEnd/dt);n++){let t=n*dt,u=controls(t,i); // Smooth actuator response, including angular inertia.
  const pa=26*(u.pitch-heading)-10*headingRate,ra=45*(u.roll-roll)-13*rollRate;headingRate+=pa*dt;heading+=headingRate*dt;rollRate+=ra*dt;roll+=rollRate*dt;
  // Thrust fights drag; gravity component removes energy during a climb, restores it descending.
  // Deliberately simplified and tuned for a game camera; not calibrated to an F/A-18 flight envelope.
  const drag=.36*(v*v-base*base)+.12*Math.abs(headingRate)*v+.045*Math.abs(rollRate)*v;
  const acc=4.9*u.power-drag-2.65*Math.sin(heading);v=clamp(v+acc*dt,1.05,6.9);
  const vx=v*Math.cos(heading)-base,vy=-v*Math.sin(heading);
  const target=clamp((Math.abs(headingRate)*.85+Math.abs(rollRate)*.11+Math.abs(Math.sin(heading))*.85)*Math.pow(v/3.1,.65)-.13);load+=(target-load)*(1-Math.exp(-dt*9));
  path.push({x,y,d:q.d,roll,heading,v,vx,vy,thrust:clamp((u.power-.61)/.39),smoke:u.smoke,vapor:load,visible:true,segment:0});x+=vx*dt;y+=vy*dt;
 }return path;}
 const paths=configs.map((_,i)=>buildPath(i));
 function pose(t,i){const path=paths[i],u=clamp(t/dt,0,path.length-1),j=Math.floor(u),f=u-j,a=path[j],b=path[Math.min(j+1,path.length-1)];const p={visible:true,segment:0};for(const key of ['x','y','d','roll','heading','v','vx','vy','thrust','smoke','vapor'])p[key]=a[key]+(b[key]-a[key])*f;return p;}
 function state(t,i,playerAt,body,size=1){const p=pose(t,i),lag=.22+configs[i].delay*.2,at=Math.max(0,t-lag),a=playerAt(at),a0=playerAt(Math.max(0,at-.02)),a1=playerAt(at+.02),av=(a1.y-a0.y)/(at<.02?.02:.04);return {...p,x:a.x+p.x*body,y:a.y+p.y*body,scale:body/lakLength*length/modelLength*p.d*size,angle:Math.atan2(p.vy*body+av,p.v*Math.cos(p.heading)*body)};}
 function trail(c,states,v,kind,body,humidity){let prev=null;for(const {p,age} of states){const [xx,yy]=worldPoint(p,v),x=xx-age*body*base,y=yy+age*body*.013;const strength=kind==='tip'?p.vapor*humidity:p.smoke;const life=kind==='tip'?.80:1.65,fade=clamp(1-age/life);if(prev&&fade>0&&strength>.012){c.strokeStyle=`rgba(242,249,255,${(fade*strength*(kind==='tip'?.91:.52)).toFixed(3)})`;c.lineWidth=(kind==='tip'?(1.4+age*3.1):(1.7+age*2.2))*Math.max(.65,p.scale);c.lineCap='round';c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(x,y);c.stroke();}prev=[x,y];}}
 function render(c,t,playerAt,body,size=1,humidity=.85){const h=clamp((humidity-.15)/.70),all=Array.from({length:6},(_,i)=>({i,...state(t,i,playerAt,body,size)}));for(const p of all){if(p.x<-body*3||p.x>c.canvas.width+body*3||p.y<-body*3||p.y>c.canvas.height+body*3)continue;const history=[];for(let j=40;j>=0;j--){const age=j*.04;if(t>=age)history.push({age,p:state(t-age,p.i,playerAt,body,size)});}for(const v of anchors.exhaust)trail(c,history,v,'smoke',body,h);for(const v of anchors.tips)trail(c,history,v,'tip',body,h);}
 all.sort((a,b)=>a.d-b.d);for(const p of all)if(p.x>-body*1.5&&p.x<c.canvas.width+body*1.5&&p.y>-body*1.5&&p.y<c.canvas.height+body*1.5)jet(c,p.i+1,p.x,p.y,p.scale,p.angle,p.roll,p.thrust,t,p.vapor*h);}
 return {jet,render,pose,state,duration,length,lakLength,modelLength,renderer:gl?'WebGL / 3D depth buffer':'Canvas / 3D depth buffer',triangles:meshes[0].length,version:'V6',anchors,controls};
})();


const Special042=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 let blueTime=null,bluePending=false,blueCount=0,blueDelay=0,blueStable=0,history=[],gameKey=null;
 function reset(key=null){gameKey=key;blueTime=null;bluePending=false;blueCount=0;blueDelay=blueStable=0;history=[];}
 function setGame(key){if(gameKey!==key)reset(key);}
 function award(score,h,round=0,random=Math.random){
  if(blueCount||bluePending||blueTime!==null||!Number.isFinite(h)||h<1000||!Number.isFinite(score)||score<60||score>100)return false;
  const probability=score===100?.25:score>=90?.10:score>=80?.05:.03;
  if(random()>=probability)return false;
  blueCount++;bluePending=true;blueDelay=1+2*clamp(random());blueStable=0;history=[];return true;
 }
 function sample(at){if(!history.length)return {x:0,y:0};if(at<=history[0].t)return history[0];for(let i=history.length-1;i>0;i--){const a=history[i-1],b=history[i];if(at>=a.t){let u=clamp((at-a.t)/Math.max(.001,b.t-a.t));return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}}}return history[0];}
 function step(c,w,h,alt,dt,player,body,humidity,night,enabled,settled=false){
  if(!enabled){blueTime=null;bluePending=false;blueStable=0;history=[];return;}
  dt=clamp(dt,0,.05);
  // Count only uninterrupted cruise time after climb + recovery, never during the climb.
  if(bluePending){
   if(alt>=1000&&settled)blueStable+=dt;else blueStable=0;
   if(blueStable>=blueDelay){bluePending=false;blueTime=0;history=[];}
  }
  if(blueTime!==null){blueTime+=dt;history.push({t:blueTime,x:player.x,y:player.y});while(history.length>2&&history[1].t<blueTime-3)history.shift();if(blueTime>=15){blueTime=null;history=[];}}
 }
 function drawBlue(c,body,humidity,night){if(blueTime===null||!history.length)return;c.save();c.globalAlpha*=1-clamp(night)*.35;BlueAngelsPreview.render(c,blueTime,sample,body*.65,1,clamp(humidity/100));c.restore();}
 function bluePreview(c,t,w,h,humidity=85){const body=73*Math.min(w*.0032,h*.0057)*.65;const p=u=>({x:w*.5,y:h*.5-h*.10*Math.sin(Math.PI*clamp((u-1.25)/3.6))});BlueAngelsPreview.render(c,t%15,p,body,1,humidity/100);const a=p(t%15);paint195(a.x,a.y,t,0,0,0,.18,1,false);}
 function status(){return {blueCount,blueTime,bluePending,blueDelay,blueStable};}
 return {version:'0.4.2.1',revision:'0.4.11',setGame,reset,award,step,drawBlue,bluePreview,status};
})();
