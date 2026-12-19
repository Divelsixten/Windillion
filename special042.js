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


const Hercules=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const normal=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);return l>1e-8?n.map(x=>x/l):null};
 const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 function builder(){const faces=[];
  function tri(a,b,c,mat,hint){let n=normal(a,b,c);if(!n)return;if(hint&&n.reduce((s,x,i)=>s+x*hint[i],0)<0){[b,c]=[c,b];n=n.map(x=>-x)}faces.push({pts:[a,b,c],n,mat});}
  function quad(a,b,c,d,mat,hint){tri(a,b,c,mat,hint);tri(a,c,d,mat,hint)}
  function polygon(pts,mat,hint){for(let i=1;i<pts.length-1;i++)tri(pts[0],pts[i],pts[i+1],mat,hint)}
  // Stations: [x,roof,belly,halfWidth]. Squared cargo cross section or round nacelle.
  function tube(stations,mat,{span=0,power=1,segments=36}={}){const rings=stations.map(([x,top,bottom,w])=>Array.from({length:segments},(_,i)=>{let a=i*2*Math.PI/segments,co=Math.cos(a),si=Math.sin(a);return [x,span+w*Math.sign(co)*Math.abs(co)**power,(top+bottom)/2+(top-bottom)/2*Math.sign(si)*Math.abs(si)**power]}));
   for(let i=0;i<rings.length-1;i++)for(let j=0;j<segments;j++){let k=(j+1)%segments,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][k],d=rings[i][k],th=(j+.5)*Math.PI*2/segments;quad(a,b,c,d,mat,[0,Math.cos(th),Math.sin(th)])}
   for(const [i,s] of [[0,-1],[rings.length-1,1]])polygon(rings[i],mat,[s,0,0]);
  }
  // Closed airfoil volume between span stations [span,leadingX,trailingX,z,thickness].
  function wing(stations,mat){const rings=stations.map(([y,le,te,z,h])=>[[le,y,z],[le+(te-le)*.20,y,z+h],[le+(te-le)*.58,y,z+h*.55],[te,y,z],[le+(te-le)*.55,y,z-h*.45],[le+(te-le)*.20,y,z-h*.7]]);for(let i=0;i<rings.length-1;i++)for(let j=0;j<6;j++){let k=(j+1)%6;quad(rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],mat,[j===0||j===5?1:j===2||j===3?-1:0,0,j<3?1:-1])}for(const i of [0,rings.length-1])polygon(rings[i],mat,[0,i===0?-Math.sign(stations[1][0]-stations[0][0]):Math.sign(stations.at(-1)[0]-stations.at(-2)[0]),0]);}
  function fin(outline,mat,w=.6){for(const s of [-1,1])polygon(outline.map(([x,z])=>[x,s*w,z]),mat,[0,s,0]);for(let i=0;i<outline.length;i++){const [x,z]=outline[i],[xx,zz]=outline[(i+1)%outline.length];quad([x,-w,z],[xx,-w,zz],[xx,w,zz],[x,w,z],mat,[zz-z,0,x-xx])}}
  return {faces,tri,quad,polygon,tube,wing,fin};
 }

 const mat={paint:['#53626b','#c5cdca'],roof:['#66757c','#d0d7d1'],wing:['#495963','#aebdbd'],dark:['#273740','#61737b'],glass:['#142c40','#507990'],shine:['#54798d','#a3c3d0'],panel:['#53636a','#9caaa8'],prop:['#3f4b50','#abb9bd'],tip:['#aa985c','#e2d4a3'],floor:['#39494f','#748583'],cabin:['#273b40','#4a6061'],olive:['#334535','#82936b'],pack:['#28362d','#59684f'],skin:['#806d51','#ccb18c'],boot:['#20292a','#4d5a52']};
 const col=(m,n)=>{let [a,b]=mat[m]||mat.paint;return mix(a,b,Math.round(Math.max(0,Math.min(1,.46+.40*n[2]+.16*n[1]+.10*n[0]))*24)/24)};
 // Body units: 10 per metre, +x nose, +y near side, +z up.
 // Broad constant-section cargo fuselage, blunt nose, high cockpit, raised tail.
 const stations=[[-105,20,-20,19],[-90,22,-22,20],[-65,22,-23,21],[-36,22,-23,21],[0,22,-23,21],[45,22,-23,21],[82,22,-22,20.6],[99,22,-20,19],[111,21,-19,18],[122,17,-17,16],[133,10,-14,13],[141,5,-10,9],[147,0,-5,4],[149,-2,-3,.2]];
 const N=32,pow=.73;
 function ring(st,j){let [x,top,bot,w]=st,a=j*2*Math.PI/N,c=Math.cos(a),d=Math.sin(a);return [x,w*Math.sign(c)*Math.abs(c)**pow,(top+bot)/2+(top-bot)/2*Math.sign(d)*Math.abs(d)**pow]}
 function shell(b,st,cut=false,filter=()=>true){for(let i=0;i<st.length-1;i++)for(let j=0;j<N;j++){let a=(j+.5)*2*Math.PI/N;if(!filter(i,j,a))continue;let x=(st[i][0]+st[i+1][0])/2;if(cut&&x< -35&&Math.cos(a)>.28&&Math.sin(a)<.78&&Math.sin(a)>-.85)continue;b.quad(ring(st[i],j),ring(st[i+1],j),ring(st[i+1],(j+1)%N),ring(st[i],(j+1)%N),Math.sin(a)>.6?'roof':'paint',[0,Math.cos(a),Math.sin(a)]);}}
 function surf(x,z,sign,extra=.4){let i=1;while(i<stations.length-1&&stations[i][0]<x)i++;let a=stations[i-1],d=stations[i],u=(x-a[0])/(d[0]-a[0]),[top,bot,w]=a.slice(1).map((v,j)=>v+(d[j+1]-v)*u),q=Math.max(-.999,Math.min(.999,(z-(top+bot)/2)/((top-bot)/2)));return [x,sign*(w*Math.max(0,1-Math.abs(q)**(2/pow))**(pow/2)+extra),z]}
 function patch(b,outline,sign,m,extra=.5){function tile(a,c,d,n){if(!n){b.tri(...[a,c,d].map(([x,z])=>surf(x,z,sign,extra)),m,[0,sign,0]);return}let mid=(v,w)=>v.map((x,i)=>(x+w[i])/2),ac=mid(a,c),cd=mid(c,d),da=mid(d,a);tile(a,ac,da,n-1);tile(ac,c,cd,n-1);tile(da,cd,d,n-1);tile(ac,cd,da,n-1)}for(let i=1;i<outline.length-1;i++)tile(outline[0],outline[i],outline[i+1],2)}
 const engines=[];for(const sign of [-1,1])for(const [span,x,z] of [[49,42,17],[101,29,18.5]])engines.push({y:span*sign,x,z});
 const rear=[[-149,7,5,.3],[-143,12,1,4],[-135,15,-4,9],[-123,18,-10,14],[-112,19,-16,17],stations[0]];
 function box(b,x0,x1,y0,y1,z0,z1,m){let A=[x0,y0,z0],B=[x1,y0,z0],C=[x1,y1,z0],D=[x0,y1,z0],E=[x0,y0,z1],F=[x1,y0,z1],G=[x1,y1,z1],H=[x0,y1,z1];b.quad(A,B,C,D,m,[0,0,-1]);b.quad(E,F,G,H,m,[0,0,1]);b.quad(A,B,F,E,m,[0,-1,0]);b.quad(D,C,G,H,m,[0,1,0]);b.quad(A,D,H,E,m,[-1,0,0]);b.quad(B,C,G,F,m,[1,0,0])}
 function staticModel(cut){let b=builder();shell(b,stations,cut);b.polygon(Array.from({length:N},(_,j)=>ring(stations.at(-1),j)),'paint',[1,0,0]);
 // Fixed upper tail only. The lower shell is a separate articulated ramp.
 shell(b,rear,false,(i,j,a)=>Math.sin(a)>=0);
 // Cargo compartment: real floor, rear door frame and far wall behind the opening.
 box(b,-105,-35,-16,16,-18,-16,'floor');box(b,-104,-35,-17,-16,-16,13,'cabin');
 for(let x=-101;x<-36;x+=9)box(b,x,x+.8,-16,16,-15.9,-15.6,'panel');
 box(b,-106,-103,-18,-15,-17,12,'dark');box(b,-106,-103,15,18,-17,12,'dark');box(b,-106,-103,-18,18,11,15,'dark');
 // Tall swept fin, horizontal stabilizer attached near the tail base.
 b.fin([[-137,12],[-139,28],[-140,73],[-133,79],[-115,79],[-103,65],[-73,19]],'paint',1.2);
 b.fin([[-138,30],[-139,72],[-133,77],[-130,77],[-128,29]],'panel',1.3);
 for(const sign of [-1,1]){
  b.wing([[0,-83,-143,12,2],[sign*40,-98,-146,12,1.8],[sign*77,-119,-147,14,.8]],'wing');
  b.wing([[0,53,-43,21,4.4],[sign*48,50,-37,21,4],[sign*101,37,-28,22,3],[sign*158,20,-15,24,1.6],[sign*202,8,-7,25,.6]],'wing');
  // restrained main gear fairing (not a detached belly pod)
  b.tube([[-51,-13,-21,.3],[-40,-10,-24,2.5],[-27,-9,-27,4.0],[20,-9,-27,4],[35,-12,-24,2.4],[46,-17,-21,.3]],'paint',{span:sign*17,power:.72,segments:24});
  for(const e of engines.filter(e=>Math.sign(e.y)===sign)){let {x,y,z}=e;b.tube([[x-34,z+1,z-3,.7],[x-26,z+4,z-7,4.2],[x-12,z+5,z-9,6.1],[x+9,z+5,z-9,6.2],[x+21,z+3,z-7,5],[x+27,z+.6,z-4,2.2]],'paint',{span:y,power:.85,segments:24});b.tube([[x+25,z+1,z-5,2.5],[x+29,z+1,z-4,2],[x+33,z-1,z-2,.2]],'panel',{span:y,segments:20});
  // Exhaust port, attached under the nacelle.
  b.tube([[x-25,z-4,z-8,1.6],[x-18,z-3,z-8,2]],'dark',{span:y+sign*4,segments:12});}
  for(const q of [[[96,8],[96,18],[109,18],[111,8]],[[112,8],[111,18],[121,15],[124,8]],[[125,8],[123,14],[131,10],[135,5]]]){patch(b,q,sign,'dark',.65);let cx=q.reduce((a,v)=>a+v[0],0)/4,cz=q.reduce((a,v)=>a+v[1],0)/4;patch(b,q.map(([x,z])=>[cx+(x-cx)*.87,cz+(z-cz)*.78]),sign,'glass',.95)}
  patch(b,[[97,16],[107,16],[108,15],[97,15]],sign,'shine',1.12);
  for(let x of [-75,-43,-10,23,57])if(!(cut&&sign===1&&x< -35)){patch(b,[[x,3],[x,8],[x+5,8],[x+5,3]],sign,'dark',.65);patch(b,[[x+1,4],[x+1,7],[x+4,7],[x+4,4]],sign,'glass',.95);}
  for(let x of [-35,52,88])patch(b,[[x,-16],[x,1],[x+.7,1],[x+.7,-16]],sign,'panel',.4);
  patch(b,[[72,-15],[72,5],[82,5],[82,-15]],sign,'panel',.45);patch(b,[[73,-14],[73,4],[81,4],[81,-14]],sign,'paint',.7);
 }
 return b.faces;}
 const fixed=[staticModel(false),staticModel(true)];
 const lower=builder();shell(lower,rear,false,(i,j,a)=>Math.sin(a)<0);
 // Transform every ramp vertex around the same fuselage hinge.
 const hinge=[-105,0,-16],opening=.54;function rotateRamp(v,r){let dx=v[0]-hinge[0],dz=v[2]-hinge[2],a=opening*r;return [hinge[0]+dx*Math.cos(a)-dz*Math.sin(a),v[1],hinge[2]+dx*Math.sin(a)+dz*Math.cos(a)]}
 // Interior running surface: closed ramp rises towards tail; rotates with shell.
 const floorA=[-105,0,-16],floorB=[-140,0,4];const floor=builder();floor.quad([floorA[0],-15,floorA[2]],[floorB[0],-9,floorB[2]],[floorB[0],9,floorB[2]],[floorA[0],15,floorA[2]],'floor',[0,0,1]);
 for(let j=0;j<8;j++){let u=j/8,v=u+.026,x=floorA[0]+(floorB[0]-floorA[0])*u,z=floorA[2]+(floorB[2]-floorA[2])*u,xx=floorA[0]+(floorB[0]-floorA[0])*v,zz=floorA[2]+(floorB[2]-floorA[2])*v;floor.quad([x,-13+4*u,z+.18],[xx,-13+4*v,zz+.18],[xx,13-4*v,zz+.18],[x,13-4*u,z+.18],'panel',[0,0,1]);}
 const rampFaces=[...lower.faces,...floor.faces];
 function rampFloor(u,r){return rotateRamp(floorA.map((x,i)=>x+(floorB[i]-x)*u),r)}
 function rampMesh(r){const faces=rampFaces.map((f,i)=>{let pts=f.pts.map(v=>{if(i>=lower.faces.length)return rotateRamp(v,r);let u=clamp((-105-v[0])/44),floorZ=-16+20*Math.min(1,u*44/35),target=[-105-35*Math.min(1,u*44/35),v[1]*.85,floorZ-2.6];return rotateRamp(v.map((x,j)=>x+(target[j]-x)*r),r)}),a=opening*r;let [x,y,z]=f.n;return {...f,pts,n:[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]}});const b=builder();box(b,-108,-103,-15,15,-19,-16,'dark');if(r>.01){const A=floorA,B=floorB;for(const sign of [-1,1]){const v0=[A[0],sign*15,A[2]],v1=[B[0],sign*9,B[2]],v2=[B[0],sign*9,B[2]-3.0],v3=[A[0],sign*15,A[2]-3.0];b.quad(...[v0,v1,v2,v3].map(v=>rotateRamp(v,r)),'panel',[0,sign,0]);}b.quad(...[[A[0],-15,A[2]-3],[B[0],-9,B[2]-3],[B[0],9,B[2]-3],[A[0],15,A[2]-3]].map(v=>rotateRamp(v,r)),'dark',[0,0,-1]);}return [...faces,...b.faces]}
 function props(t){let b=builder();for(let [i,e] of engines.entries()){const x=e.x+30,y=e.y,z=e.z-2;for(let j=0;j<4;j++){const a=t*21+i*.71+j*Math.PI/2,co=Math.cos(a),si=Math.sin(a),P=(r,w)=>[x+w*.8,y+r*co-w*si,z+r*si+w*co];b.quad(P(2,-1.8),P(17,-1.7),P(19,1.4),P(4,1.8),'prop',[1,0,0]);b.quad(P(17,-1.3),P(19,-1.3),P(19,1.1),P(17,1.1),'tip',[1,0,0]);}}return b.faces;}
 function limb(b,a,d,w,m){let dx=d[0]-a[0],dz=d[2]-a[2],l=Math.hypot(dx,dz)||1,nx=dz/l*w/2,nz=-dx/l*w/2;let q=(p,s,h)=>[p[0]+s*nx,p[1]+h*w*.43,p[2]+s*nz];let A=q(a,1,-1),B=q(a,-1,-1),C=q(d,-1,-1),D=q(d,1,-1),E=q(a,1,1),F=q(a,-1,1),G=q(d,-1,1),H=q(d,1,1);b.quad(A,B,C,D,m,[0,-1,0]);b.quad(E,F,G,H,m,[0,1,0]);b.quad(A,D,H,E,m,[nx,0,nz]);b.quad(B,C,G,F,m,[-nx,0,-nz]);}
 function person(b,foot,t,id,air=false,open=0){let [x,y,z]=foot,ph=t*13+id*1.9,sw=Math.sin(ph),swing=air?0:sw*3.0,hip=[x+1,y,z+8],shoulder=[x-1,y,z+14],head=[x-2,y,z+16.2];limb(b,hip,shoulder,4.5,'olive');box(b,x+1,x+4,y-2.5,y+2.5,z+8,z+14,'pack');box(b,head[0]-1.8,head[0]+1.8,y-1.8,y+1.8,z+14.8,z+17.5,'skin');box(b,head[0]-2.3,head[0]+2.3,y-2,y+2,z+16.5,z+18.1,'olive');for(let side of [-1,1]){let yy=y+side*1.3,knee=[x+side*swing*.5,yy,z+4.4+(air?2:Math.max(0,side*sw)*1.5)],ank=[x+side*swing,yy,z+(air?2:Math.max(0,side*sw)*1.6)];limb(b,[hip[0],yy,hip[2]],knee,2.2,'olive');limb(b,knee,ank,1.7,'olive');box(b,ank[0]-2,ank[0]+1,yy-.9,yy+.9,ank[2],ank[2]+1.3,'boot');let sh=[shoulder[0],y+side*2.5,shoulder[2]],el=[x+(air?-3:-side*swing*.65),sh[1],z+11],hand=[el[0]-1,sh[1],z+(air?15+open*3:9)];limb(b,sh,el,1.7,'olive');limb(b,el,hand,1.4,'olive');}}
 function render(c,t,px,py,scale,dir,r,people,view=0,cut=false){let b=builder();for(let p of people)person(b,p.foot,t,p.id);let faces=[...fixed[cut?1:0],...rampMesh(r),...props(t),...b.faces].map(f=>({pts:f.pts,shade:col(f.mat,f.n)}));let cs=Math.cos(view),sn=Math.sin(view);const project=(x,y,z)=>[px+dir*scale*(x*cs-y*sn),py-scale*z],depth=(x,y,z)=>x*sn+y*cs;Airframe2067.draw(c,faces,project,depth,s=>s);c.save();for(const e of engines){let a=project(e.x+30,e.y,e.z-2),b=project(e.x+30,e.y,e.z+17),d=project(e.x+30,e.y,e.z-21);c.strokeStyle='rgba(206,220,222,.43)';c.lineWidth=Math.max(.65,scale*1.55);c.beginPath();c.moveTo(...b);c.lineTo(...d);c.stroke();c.fillStyle='#68777d';c.fillRect(Math.round(a[0]-scale),Math.round(a[1]-scale),Math.max(1,2*scale),Math.max(1,2*scale));}c.restore();return project;}
 return {render,rampFloor,person,shade:col,triangles:fixed[0].length,rampMesh,hinge};
})();


const Special042=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>{u=clamp(u);return u*u*u*(u*(u*6-15)+10)};
 const defaultCount=6,walkTime=2.1,first=10.6,gap=1.15,modelScale=.18;
 const launchAt=i=>first+i*gap;
 const countFor=(random=Math.random)=>3+Math.min(5,Math.floor(random()*6));
 const closeAt=n=>launchAt(n-1)+1.6;
 function rampAt(t,n=defaultCount){return ease((t-5.4)/2.5)*(1-ease((t-closeAt(n))/2.7))}
 function walking(t,i,n=defaultCount){
  if(i>=n)return null;
  const jump=launchAt(i),start=jump-walkTime;if(t<start||t>=jump)return null;
  let u=clamp((t-start)/walkTime),r=rampAt(t,n);
  const foot=u<.52?[-65-40*u/.52,0,-16]:Hercules.rampFloor((u-.52)/.48,r);
  return {id:i,foot};
 }
 // The whole event shares a background depth and a stable world height.
 function planeAt(t,w,h,dir,n=defaultCount,altDelta=0){
  const k=Math.min(w/760,h/430),v=w/760*17.8;
  return {x:dir===1?-44*k+v*t:w+44*k-v*t,y:h*(.205+altDelta*.00010)+1.2*k*Math.sin(t*.58),scale:modelScale*k,dir,r:rampAt(t,n),v};
 }
 function project(P,v){return [P.x+P.dir*P.scale*v[0],P.y-P.scale*v[2]]}
 // Vertical acceleration and canopy drag are continuous; horizontal inertia
 // decays towards local wind minus the speed of the player's aircraft.
 function fallPath(){let a=[],y=0,vy=0,retain=1,carry=0,dt=1/120;
  for(let i=0;i<=28/dt;i++){let t=i*dt,o=ease((t-1.05)/1.6);
   a.push({y,vy,o,carry,retain});
   const terminal=47*(1-o)+5.8*o;
   vy+=9.81*(1-(vy/terminal)**2)*dt;vy=Math.max(0,vy);
   y+=vy*dt;carry+=retain*dt;retain*=Math.exp(-dt*(.55+1.85*o));
  }return a;
 }
 const falls=fallPath();
 function fallAt(age){let u=clamp(age*120,0,falls.length-1),i=Math.floor(u),a=falls[i],b=falls[Math.min(i+1,falls.length-1)],f=u-i;return Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*f]))}
 function airState(t,i,w,h,dir,n=defaultCount,altDelta=0,windAlong=0){
  let age=t-launchAt(i);if(i>=n||age<0||age>=28)return null;
  let P=planeAt(launchAt(i),w,h,dir,n,altDelta),[x,y]=project(P,Hercules.rampFloor(1,P.r)),a=fallAt(age),k=P.scale/modelScale;
  const drift=(-22+windAlong)*w/760;
  const dx=drift*age+(dir*P.v-drift)*a.carry;
  return {x:x+dx,y:y+a.y*k*1.15,scale:P.scale,open:a.o,age,dir};
 }
 function builderForPerson(){const faces=[];return {faces,quad(a,b,c,d,mat,n){faces.push({pts:[a,b,c],mat,n},{pts:[a,c,d],mat,n})}}}
function parachute(c,a,i){let {x,y,scale,open,age}=a,h=18*scale,side=Math.sin(age*1.8+i)*open*2*scale;const hx=x+side,hy=y-h,cy=hy-30*scale,w=(3+34*open)*scale,depth=(2+15*open)*scale;if(open>.008){let cx=hx+Math.sin(age*1.4+i)*open*3*scale;c.strokeStyle='#d6e0d6';c.lineWidth=Math.max(.55,scale*.7);for(let j=0;j<5;j++){let q=j/4;c.beginPath();c.moveTo(cx+(q-.5)*w,cy);c.lineTo(hx,hy+3*scale);c.stroke()}for(let j=0;j<10;j++){let l=-1+2*j/10,r=-1+2*(j+1)/10,xx=q=>cx+q*w/2,top=q=>cy-depth*Math.sqrt(Math.max(0,1-q*q));c.fillStyle=j%2?'#aab69c':'#d0d6b9';c.beginPath();c.moveTo(xx(l),top(l));c.lineTo(xx(r),top(r));c.lineTo(xx(r),cy+scale*2);c.lineTo(xx(l),cy+scale*2);c.fill()}c.fillStyle='#7d927c';c.fillRect(cx-w/2,cy,w,Math.max(.6,scale*1.3));}
 // The person is the same articulated figure as on the ramp, now in world space.
 let b=builderForPerson();Hercules.person(b,[0,0,0],age,i,true,open);let faces=b.faces.map(f=>({pts:f.pts,shade:Hercules.shade(f.mat,f.n)}));Airframe2067.draw(c,faces,(xx,yy,zz)=>[hx+a.dir*xx*scale,y-zz*scale],(xx,yy,zz)=>yy,s=>s);}

 function c130Event(c,t,w,h,dir=1,night=0,cut=false,n=defaultCount,altDelta=0,windAlong=0){
  const P=planeAt(t,w,h,dir,n,altDelta),people=[];
  c.save();c.globalAlpha*=.88*(1-clamp(night)*.45);
  for(let i=0;i<n;i++){
   const p=walking(t,i,n);if(p)people.push(p);
   const a=airState(t,i,w,h,dir,n,altDelta,windAlong);
   if(a&&a.y<h+20&&a.x>-25&&a.x<w+25){
    c.save();c.globalAlpha*=1-ease((a.age-25)/3);parachute(c,a,i);c.restore();
   }
  }
  if(P.x>-170*P.scale&&P.x<w+170*P.scale&&P.y>-40&&P.y<h+40)Hercules.render(c,t,P.x,P.y,P.scale,dir,P.r,people,0,cut);
  c.restore();
 }
 function c130Model(c,t,dir=1){Hercules.render(c,t,0,0,.49,dir,rampAt(t%32),Array.from({length:defaultCount},(_,i)=>walking(t%32,i)).filter(Boolean),0,false);return [];}
 let blueTime=null,bluePending=false,blueCount=0,blueDelay=0,blueStable=0,pass=null,passes=0,eligibleTime=0,nextAt=16,history=[],gameKey=null;
 function reset(key=null){gameKey=key;blueTime=null;bluePending=false;blueCount=0;blueDelay=blueStable=0;pass=null;passes=0;eligibleTime=0;nextAt=12+Math.random()*18;history=[];}
 function setGame(key){if(gameKey!==key)reset(key);}
 function award(score,h,round=0,random=Math.random){
  if(blueCount||bluePending||blueTime!==null||!Number.isFinite(h)||h<1000||!Number.isFinite(score)||score<60||score>100)return false;
  const probability=score===100?.25:score>=90?.10:score>=80?.05:.03;
  if(random()>=probability)return false;
  blueCount++;bluePending=true;blueDelay=1+2*clamp(random());blueStable=0;history=[];return true;
 }
 function sample(at){if(!history.length)return {x:0,y:0};if(at<=history[0].t)return history[0];for(let i=history.length-1;i>0;i--){const a=history[i-1],b=history[i];if(at>=a.t){let u=clamp((at-a.t)/Math.max(.001,b.t-a.t));return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}}}return history[0];}
 function step(c,w,h,alt,dt,player,body,humidity,night,enabled,settled=false,weather={}){
  if(!enabled){blueTime=null;bluePending=false;blueStable=0;pass=null;history=[];return;}
  dt=clamp(dt,0,.05);
  // Count only uninterrupted cruise time after climb + recovery, never during the climb.
  if(bluePending){
   if(!pass&&alt>=1000&&settled)blueStable+=dt;else blueStable=0;
   if(blueStable>=blueDelay){bluePending=false;blueTime=0;history=[];}
  }
  if(blueTime!==null){blueTime+=dt;history.push({t:blueTime,x:player.x,y:player.y});while(history.length>2&&history[1].t<blueTime-3)history.shift();if(blueTime>=15){blueTime=null;history=[];}return;}
  if(pass){
   pass.t+=dt;const altDelta=alt-pass.alt,p=planeAt(pass.t,w,h,pass.dir,pass.count,altDelta);
   const end=launchAt(pass.count-1)+28,planeOff=p.x>w+170*p.scale||p.x<-170*p.scale;
   if(pass.t>=end&&planeOff){pass=null;nextAt=eligibleTime+18+Math.random()*20;}
   else c130Event(c,pass.t,w,h,pass.dir,night,false,pass.count,altDelta,pass.wind);
   return;
  }
  if(!bluePending&&alt>=2000&&alt<=5000&&passes<2){
   eligibleTime+=dt;
   if(eligibleTime>=nextAt){pass={t:0,dir:Math.random()<.5?-1:1,count:countFor(),alt,wind:-Math.sin((weather?.direction??270)*Math.PI/180)*(weather?.wind??0)/3.6};passes++;}
  }
 }
 function drawBlue(c,body,humidity,night){if(blueTime===null||!history.length)return;c.save();c.globalAlpha*=1-clamp(night)*.35;BlueAngelsPreview.render(c,blueTime,sample,body*.65,1,clamp(humidity/100));c.restore();}
 function bluePreview(c,t,w,h,humidity=85){const body=73*Math.min(w*.0032,h*.0057)*.65;const p=u=>({x:w*.5,y:h*.5-h*.10*Math.sin(Math.PI*clamp((u-1.25)/3.6))});BlueAngelsPreview.render(c,t%15,p,body,1,humidity/100);const a=p(t%15);paint195(a.x,a.y,t,0,0,0,.18,1,false);}
 function status(){return {blueCount,passes,blueTime,bluePending,blueDelay,blueStable,pass:pass?{...pass}:null};}
 return {version:'0.4.2.1',revision:'0.4.10',setGame,reset,award,step,drawBlue,c130Event,c130Model,bluePreview,status,planeAt,walking,airState,rampAt,launchAt,countFor,fallAt};
})();
