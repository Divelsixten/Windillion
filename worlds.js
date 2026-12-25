/* Windillion · registry of the worlds that load on demand.
   Each stub flies on a plain sky until its script has arrived, then the real world takes its place. */
(()=>{
'use strict';
const VERSION='0.4.81.maps1';
const worlds=[
 ['salt','uyuni.js','Salar de Uyuni – Flamingos','Salar de Uyuni – Flamingos'],
 ['iceland','iceland.js','Island – Feuer und Moos','Iceland – Fire and Moss'],
 ['ireland','ireland.js','Irland – Wilde Atlantikbucht','Ireland – Wild Atlantic Bay'],
 ['plains','plains.js','American Plains – Bisons','American Plains – Bison'],
 ['havana','havana.js','Havanna – Malecón','Havana – Malecón'],
 ['alps','alps.js','Schweiz – Bern bis Alpen','Switzerland – Bern to the Alps'],
 ['santorini','santorini.js','Santorini – Ägäis','Santorini – Aegean'],
 ['wall','greatwall.js','Chinesische Mauer – Herbst','Great Wall – Autumn']
];
const loading=new Map();
function script(src){
 if(!loading.has(src))loading.set(src,new Promise((done,fail)=>{
  const el=document.createElement('script');el.src=src+'?v='+VERSION;el.onload=done;
  el.onerror=()=>{el.remove();setTimeout(()=>loading.delete(src),3000);fail(Error(src))};
  document.head.append(el)
 }));
 return loading.get(src)
}
const load=file=>script('worldkit.js').then(()=>script(file)).catch(e=>console.warn('Windillion · Welt',e.message));
for(const [id,file] of worlds){
 let clock=0;
 window.Horizons043[id]={
  revision:VERSION,stub:true,load:()=>load(file),
  update(on,playing,dt,paused){if(!on)return;load(file);if(!paused)clock+=dt},
  close:a=>WindWorld.camera.close(a),midAt:a=>.25+.165*WindWorld.camera.close(a),cameraEye:a=>a+2.1,
  cloudBand:()=>-1,cloudEdge:()=>null,clipClouds(){},
  scene(out,w,h,z){
   const y=h*this.midAt(z),g=out.createLinearGradient(0,y,0,h);
   g.addColorStop(0,'rgba(190,212,226,.75)');g.addColorStop(1,'rgba(70,104,130,.85)');out.fillStyle=g;out.fillRect(0,y,w,h-y)
  },
  plane(...args){Kilimanjaro.plane(...args)},
  framing:(near,playing,dt)=>WindWorld.camera.framing(near,playing,dt,id),get time(){return clock}
 }
}
window.WindWorlds={version:VERSION,list:worlds.map(([id,file,label,tag])=>({id,label,tag}))};
})();
