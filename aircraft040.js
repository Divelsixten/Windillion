/* Ambient aircraft mesh toolkit. Uses the original LAK-12 Airframe2067 Z-buffer.
   Model coordinates: +x forward, +y toward viewer, +z up. Fixed orthographic side camera.
   Meshes and rasterized static poses are cached; moving details use the same coordinates. */
const Aircraft040=(()=>{
 const models=new Map(), cache=new Map();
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
 function register(id,definition){if(models.has(id))throw Error('duplicate aircraft '+id);models.set(id,definition);}
 const materials={paint:['#54616a','#c5cdcf'],wing:['#485761','#b4c0c3'],radome:['#505c62','#a5b1b4'],glass:['#102334','#4b728b'],glassLight:['#365a70','#98b6c6'],trim:['#35464e','#87969b'],door:['#15232c','#3c535e'],hub:['#6c7779','#d1d5ce'],tire:['#27343b','#52616a'],panel:['#66767d','#a5b0b3'],white:['#8f9ca1','#e7e9e3']};
 function shade(mat,n){const [lo,hi]=materials[mat]||materials.paint;let v=Math.max(0,Math.min(1,.45+.44*n[2]+.17*n[1]+.11*n[0]));return mix(lo,hi,Math.round(v*24)/24)}

 function staticLayer(id,door){let key=id+':'+Number(door);if(cache.has(key))return cache.get(key);const model=models.get(id),canvas=document.createElement('canvas');canvas.width=320;canvas.height=220;const c=canvas.getContext('2d');const faces=model.mesh(door).filter(f=>f.n[1]>1e-7).map(f=>({pts:f.pts,shade:shade(f.mat,f.n)}));Airframe2067.draw(c,faces,(x,y,z)=>[160+x,110-z],(x,y,z)=>y,s=>s);cache.set(key,canvas);return canvas;}
 function draw(c,id,t,opt={}){const model=models.get(id);if(!model)return null;c.save();c.imageSmoothingEnabled=false;c.drawImage(staticLayer(id,!!opt.door),-160,-110);for(const [i,p] of model.props.entries()){let {x,z,r}=p;const y=-z;c.save();c.globalAlpha*=.25;c.fillStyle='#c7d9dc';c.fillRect(x-.65,y-r,1.3,r*2);c.restore();const phase=t*30+i*.9;for(let j=0;j<2;j++){const v=Math.cos(phase+j*Math.PI/2)*r;c.save();c.globalAlpha*=.65;c.fillStyle=j?'#b5c6ca':'#526570';c.fillRect(Math.round(x-.5),Math.round(y-Math.abs(v)),1,Math.max(1,Math.round(Math.abs(v)*2)));c.restore();}c.fillStyle='#c3c9c4';c.fillRect(Math.round(x-1),Math.round(y-1),3,2);}c.restore();return model.exhaust.map(p=>p.slice());}
 return {has:id=>models.has(id),draw,register,builder,anchor:id=>models.get(id)?.door,version:'0.4.0'};
})();
