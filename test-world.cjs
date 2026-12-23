// Run with npm test. These checks need no API credentials or browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const load=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const sandbox={window:{}};vm.runInNewContext(load('world036.js'),sandbox);
const w=sandbox.window.WindWorld;
const gains=[0,100,225,375,575,800,1100,1450,1925,2500,3200];
gains.forEach((v,i)=>assert.equal(w.lift(i*10),v));
for(let i=1;i<=100;i++)assert(w.lift(i)>w.lift(i-1));
assert.equal(w.lift(102),3200);assert.equal(w.lift(-1),0);
assert.equal(w.total([{score:100,reason:'api-error'},{score:50}]),800);
const p={results:Array.from({length:10},()=>({score:100}))};
assert.equal(w.rescore(p),32000);
p.results.push({score:80});assert.equal(w.rescore(p),32000);
assert.equal(p.results[10].altitude_delta,0);
p.results[2].score=0;
assert.equal(w.rescore(p),30725);
assert.equal(p.results[10].altitude_delta,1925);
assert.equal(w.total(p.results,true),30725);
assert.equal(p.results[2].altitude_delta,0);
assert(Math.abs(w.horizon(32000)-638548)<10);
for(const eye of [1.5,150,2000,12000,32000]){
 const d=w.horizon(eye)*.48;
 assert(Math.abs(w.range(eye,eye/d+d/w.diameter)-d)<.001);
 const fog=w.atmosphere(eye,{kind:'fog'}),air=w.atmosphere(eye);
 let prev=0;
 for(let depth=100;depth<740000;depth*=1.2){
  assert(air(depth)>=prev&&fog(depth)>=air(depth)&&fog(depth)<1);prev=air(depth)
 }
}
for(const page of ['index.html','solo.html']){
 const html=load(page);
 const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
 let shared=false;
 for(const [,tag,inline] of scripts){
  const src=tag.match(/src="([^"?]+)/)?.[1];
  if(src?.startsWith('https:'))continue;
  const js=src?load(src):inline;
  if(src==='world036.js')shared=true;
  if(js.includes('WindWorld'))assert(shared);
  new vm.Script(js,{filename:src||page});
 }
 assert(shared);
 const fn=html.match(/function altitudeFor\(results\)[^\n]+/)[0];
 assert.equal(vm.runInNewContext(fn+';altitudeFor(results)',{WindWorld:w,results:p.results}),30725);
}
assert(load('online.js').includes('WindWorld.total(p.results)'));
assert(load('online.js').includes('WindWorld.rescore(p)'));
console.log('OK · score curve, late corrections, horizon, atmosphere and both HTML entry points');
// Exercise the host's real result path without opening a relay or calling a model.
const host={WindWorld:w,window:{addEventListener(){}},W19:{record(){}},setInterval(){}};
const coordinator=load('online.js').replace(/\}\)\(\);\s*$/, `
 game.categories=[{category:'test'}];game.limit=20;
 window.addAnswer=result;
})();`);
vm.runInNewContext(coordinator,host);
const pilot={results:[],remaining:10};
for(let i=0;i<11;i++)host.window.addAnswer(pilot,true,100);
assert.equal(pilot.total,32000);
assert.equal(pilot.results[9].altitude_delta,3200);
assert.equal(pilot.results[10].altitude_delta,0);
pilot.results[0].score=0;
w.rescore(pilot);
assert.equal(pilot.result.altitude_delta,3200);
console.log('OK · offline multiplayer host, cap and recalculation');

// Check the evergreen sequence in a headless canvas stub, with no external
// modules. Snapshot only the software-rasterised terrain, before UI overlays.
assert(!/Map Tester/i.test(load('solo.html')));
assert(load('index.html').includes('object=biome-enf'));
for(const html of ['index.html','solo.html']){
 for(const name of ['horizons043','antarctica','steppe-horses','steppe','kilimanjaro','tokio','scenery','viewer03','enf','world036','valleys','canyon','maldives']){
  if(name==='viewer03'&&html==='index.html')continue; // Viewer opens in solo.html.
  const version=name==='steppe-horses'?'0.4.39':['tokio','maldives','valleys'].includes(name)?'0.4.42':name==='antarctica'?'0.4.52':name==='scenery'?'0.4.49':name==='viewer03'?'0.4.49':name==='horizons043'?'0.4.47':'0.4.43';
  assert(load(html).includes(name+'.js?v='+version),html+' · '+name);
 }
}
const forestContext={
 save(){},restore(){},clearRect(){},fillRect(){},drawImage(){},
 createImageData(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)}},
 putImageData(frame){this.last=Buffer.from(frame.data)}
};
const root={document:{createElement:()=>({getContext:()=>forestContext})},WindWorld:w};
root.window=root;
vm.runInNewContext(load('enf.js'),root);
const forest=root.EvergreenForest;
assert.equal(forest.revision,'0.4.43');
for(const file of ['index.html','solo.html','viewer03.js']){
 assert(load(file).replaceAll("'",'"').includes('EvergreenForest?.revision==="'+forest.revision+'"'));
}
function renderForest(z){
 forest.scene(forestContext,384,216,z,forest.time,{kind:'clear'},{wind:9});
 return forestContext.last;
}
forest.update(true,true,0,false);
for(let i=0;i<180;i++)forest.update(true,true,.25,false);
renderForest(0);
assert.equal(forest.cliffX,null);
renderForest(4);
const edge=forest.cliffX;
assert(edge>forest.time*100/3.6);
let eye=forest.cameraEye(4,forest.time);
for(let i=0;i<24;i++){
 forest.update(true,true,.25,false);
 const next=forest.cameraEye(240,forest.time);
 assert(next>=eye&&next-eye<35);
 eye=next;
}
const lake=renderForest(240);
// Read private values only in this test copy. Exercise the same geometry
// functions used to project the rim, free jets, pool and rail traffic.
const testForest={...root};
testForest.window=testForest;
vm.runInNewContext(load('enf.js').replace('revision:REVISION,',
 'revision:REVISION,lip,jetX,jetSpeed,flight,gravity,crestHeight,wagons,route,track,arc,first,'),testForest);
const geom=testForest.EvergreenForest;
for(const d of [-25,0,21,57,74]){
 assert.equal(geom.jetX(d,0),geom.lip(d));
 const advance=geom.jetX(d,geom.flight)-geom.lip(d);
 assert(advance>50&&advance<105);
 assert(Math.abs(geom.crestHeight-.5*geom.gravity*geom.flight**2)<1e-8);
}
assert.deepEqual(Array.from(geom.wagons.slice(0,2),w=>w.kind),[0,0]);
assert.equal(geom.wagons.filter(w=>w.kind===0).length,2);
assert.equal(new Set(geom.wagons.map(w=>w.kind)).size,5);
for(const u of [-50,0,174,442,900])assert.equal(geom.track(geom.arc[u-geom.first]),u);
console.log('OK · airborne cascade, impact and mixed freight consist');
forest.update(true,true,0,true);
assert.deepEqual(renderForest(240),lake);
for(let i=0;i<24;i++)forest.update(true,true,.25,false);
renderForest(1100);
assert.equal(forest.cliffX,edge);
assert(Math.abs(forest.cameraEye(32000,forest.time)-32000)<8);
forest.reset();
assert.equal(forest.time,0);
assert.equal(forest.cliffX,null);
console.log('OK · evergreen approach, one-time drop, pause, climb and renderer versions');
forest.update(true,true,0,true);
forest.seekAltitude(12000);
assert(Math.abs(forest.cameraEye(12000,forest.time)-12000)<8);
forest.seekAltitude(0);
assert.equal(forest.cliffX,null);

// Steppe software raster check. Revisit one fixed world position after
// weather, altitude, time and aspect changes to catch stale cache entries.
vm.runInNewContext(load('steppe-horses.js'),root);
vm.runInNewContext(load('steppe.js'),root);
const steppe=root.Steppe;
assert.equal(steppe.revision,forest.revision);
for(const page of ['index.html','solo.html']){
 const source=load(page);
 assert(source.includes("id:'grass',label:'Mongolische Steppe'"));
 assert(source.indexOf('steppe-horses.js')<source.indexOf('steppe.js'));
 assert(!source.includes('value="grass">Grasland'));
}
assert(load('viewer03.js').includes("selectObject('biome-grass')"));
function steppeFrame(z,t,kind='clear',wind=11,width=384){
 steppe.scene(forestContext,width,216,z,t,{kind},{wind});
 return forestContext.last;
}
steppe.update(true,true,0,false);
for(let i=0;i<3;i++)steppe.update(true,true,.18,false);
const position=steppe.time;
const bank=steppeFrame(0,position);
steppe.update(true,true,.25,true);
assert.equal(steppe.time,position);
assert(bank.equals(steppeFrame(0,steppe.time)),'paused meadow changed');
assert(!bank.equals(steppeFrame(0,position,'rain')),'wet hollows did not expand');
assert(!bank.equals(steppeFrame(0,position,'clear',45)),'wind had no effect');
assert(!bank.equals(steppeFrame(0,position+1/30)),'flight is stationary');
for(const altitude of [15,110,800,3600,12000,32000]){
 const shot=steppeFrame(altitude,228,'clear',0,440);
 assert(shot.some((c,i)=>c!==0&&i%4===3),'no terrain at '+altitude);
}
assert(bank.equals(steppeFrame(0,position)),'revisited meadow changed');
const poses=new Set();
for(let n=0;n<32;n++)poses.add(root.SteppeHorses.frame(n/32,0).data);
assert.equal(poses.size,32);
assert.equal(steppe.cameraEye(0),2.94);
steppe.reset();assert.equal(steppe.time,0);
console.log('OK · steppe, wind, rain, gallop, pause, altitude and deterministic revisit');

const offsets=Array.from({length:60},(_,i)=>steppe.cameraOffset(0,i/30,10,false).join());
assert(new Set(offsets).size>2,'missing low-level camera movement');
for(let i=0;i<60;i++){
 assert(steppe.cameraOffset(100,i/30,30,false).every(n=>n===0));
 assert(steppe.cameraOffset(0,i/30,30,true).every(n=>n===0));
}
assert(!Buffer.from(root.SteppeHorses.frame(0,3).data).equals(Buffer.from(root.SteppeHorses.frame(.5,3).data)));
vm.runInNewContext(load('kilimanjaro.js'),root);
const sav=root.Kilimanjaro;
assert.equal(sav.revision,steppe.revision);
function plainShot(z){
 sav.backdrop(forestContext,384,216,z,6,{kind:'clear'});
 return forestContext.last;
}
const plain400=plainShot(400);
assert(!plain400.equals(plainShot(0)));
assert(plain400.equals(plainShot(400)),'savanna changed on revisit');
const bay=load('tokio.js');
assert(!bay.includes('const brSpan=920') && bay.includes('function bridge()') && bay.includes('const fwX=cx+580'));
console.log('OK · low flight, reduced motion, grazing, savanna revisit and Odaiba');

// Fixed world anchors, clipped at the front silhouette, including negative X.
{
 const d=w.detail;
 const h=new Float32Array(1024).fill(34),land=new Uint8Array(1024).fill(2);
 function sample(start,front=50){
  const buf=new Uint32Array(320*50),edge=new Int32Array(320).fill(front);
  const draw=d.begin(0,320,50,buf,edge);
  draw(3300,.2,43,0,start,1,h,land,1023,.12);
  return buf;
 }
 const before=sample(-175);
 assert(before.some(Boolean));
 assert(!sample(-175,15).some(Boolean));
 sample(4200);
 assert.deepEqual(sample(-175),before);
 const shift=sample(-171);
 for(let y=0;y<50;y++)assert.deepEqual(shift.slice(320*y+12,320*y+300),before.slice(320*y+16,320*y+304));
 for(let i=0;i<6;i++)d.frame(.05);
 assert.equal(d.quality,1);
 for(let i=0;i<150;i++)d.frame(.038);
 assert(d.quality<.55&&d.quality>=.42);
 for(let i=0;i<650;i++)d.frame(.014);
 assert.equal(d.quality,1);
 assert.deepEqual(sample(-175),before);
 assert(d.coverage(5000,.14)>d.coverage(28000,.02));
 console.log('OK · far props, occlusion, anchored travel, quality recovery and island detail');
}

// An invisible rear shelf must never leave a rock floating in the sky.
{
 const heights=new Uint16Array(4096).fill(1040),kind=new Uint8Array(4096).fill(4);
 const edge=new Int32Array(400).fill(84),surface=new Int32Array(400);
 const pixels=new Uint32Array(400*84),pass=w.detail.begin(4,400,84,pixels,edge);
 const draw=()=>pass(5500,.08,143.2,0,-200,1,heights,kind,4095,.11,0,0,0,surface);
 surface.fill(84);draw();assert(!pixels.some(Boolean));
 surface.fill(60);draw();assert(pixels.some(Boolean));
 assert(!pixels.subarray(60*400).some(Boolean));
 console.log('OK · canyon props require a visible supporting surface');
}

vm.runInNewContext(load('horizons043.js'),root);
const maps43=root.Horizons043;
assert.equal(maps43.sand({kind:'clear'},{wind:4},0),0);
assert(maps43.sand({kind:'storm'},{wind:4},0)>.8);
assert.equal(maps43.sand({kind:'storm'},{wind:80},5000),0);
for(const id of ['sahara','pantanal']){
 const map=maps43[id];map.update(true,true,0,false);map.update(true,true,2,false);map.update(true,true,4,true);
 assert.equal(map.time,2);assert.equal(map.close(0),1);assert.equal(map.close(650),0);
 for(const file of ['index.html','solo.html'])assert(load(file).includes("id:'"+id+"'"));
}

const pantanal46=maps43.pantanal;
pantanal46.season('dry');assert.equal(pantanal46.flooded,false);
pantanal46.season('wet');assert.equal(pantanal46.flooded,true);
for(const file of ['index.html','solo.html','online.js','scenery.js','viewer03.js']){
 assert(!/sigiriya/i.test(load(file)));assert(/pantanal/i.test(load(file)));
}
console.log("OK · Pantanal season and map registration");

vm.runInNewContext(load('antarctica.js'),root);
const snowMap=maps43.snow;
assert(snowMap&&snowMap===root.Antarctica,'Antarctica not wired into Horizons043.snow');
snowMap.update(true,true,0,false);snowMap.update(true,true,2,false);snowMap.update(true,true,4,true);
assert.equal(snowMap.time,2);assert.equal(snowMap.close(0),1);assert.equal(snowMap.close(650),0);
snowMap.season('summer');assert.equal(snowMap.winter,false);
snowMap.season('winter');assert.equal(snowMap.winter,true);
for(const file of ['index.html','solo.html'])assert(load(file).includes("id:'snow'"));
assert(load('viewer03.js').includes("selectObject('biome-snow')"));
console.log("OK · Antarctica season, registration and framing");

// Standardized Option-A camera: identical aircraft start position (centre=0.50, zoom=1.70)
// on all 9 maps, while Kilimanjaro preserves its own independent framing.
vm.runInNewContext(load('tokio-pixel.js'),root);
vm.runInNewContext(load('tokio.js'),root);
vm.runInNewContext(load('canyon.js'),root);
vm.runInNewContext(load('valleys.js'),root);
vm.runInNewContext(load('maldives.js'),root);
forest.reset();
const standardMaps=[
 ['urban',root.Tokio048],['barren',root.GrandCanyon],['crop',root.Valleys],
 ['water',root.Maldives],['enf',forest],['grass',steppe],
 ['sahara',maps43.sahara],['pantanal',maps43.pantanal],['snow',snowMap]
];
for(const [id,m] of standardMaps){
 assert.equal(m.close(0),1,id+' close(0)');
 const introFr=m.framing(1,false,1/60),gameFr=m.framing(1,true,1/60);
 assert.equal(introFr.centre,0.50,id+' intro centre');
 assert.equal(introFr.zoom,1.70,id+' intro zoom');
 assert.equal(gameFr.centre,0.50,id+' game centre');
 assert.equal(gameFr.zoom,1.70,id+' game zoom');
}
const kiliIntro=sav.framing(1,false,1/60);
assert(Math.abs(kiliIntro.centre-0.322)<1e-6,'Kilimanjaro framing changed unexpectedly');
assert(Math.abs(kiliIntro.zoom-1.6695)<1e-6,'Kilimanjaro zoom changed unexpectedly');
for(const file of ['index.html','solo.html','viewer03.js']){
 assert(!load(file).includes('valley ? .125')&&!load(file).includes('valley?.125'),file+' still has legacy valley offset');
}
console.log('OK · Option-A uniform start position across 9 maps (Kilimanjaro kept independent)');

// Removed ambient traffic: no hot air balloon, no airliners (V184Traffic), no C-130 Hercules.
assert(!fs.existsSync(__dirname+'/traffic.js'),'traffic.js should be deleted');
for(const file of ['index.html','solo.html','scenery.js','viewer03.js']){
 const src=load(file);
 assert(!src.includes('traffic.js')&&!src.includes('V184Traffic'),file+' still references airliner traffic');
 assert(!src.includes('ovc130')&&!src.includes('ovdrop'),file+' still references C-130 viewer buttons');
}
const fxRoot={
 document:{createElement:()=>({width:0,height:0,getContext:()=>({clearRect(){},fillRect(){},save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){}})})},
 Math,Float32Array,Map,Set,Array,Object,Number
};
fxRoot.window=fxRoot;
const fxCtx=vm.createContext(fxRoot);
vm.runInContext(load('airframe2067.js'),fxCtx);
vm.runInContext(load('aircraft040.js'),fxCtx);
vm.runInContext(load('special042.js'),fxCtx);
vm.runInContext(load('objects03.js'),fxCtx);
const {Aircraft040:ac40,Special042:sp42,Objects03:obj03}=vm.runInContext('({Aircraft040,Special042,Objects03})',fxCtx);
assert.equal(ac40.has('c130'),false,'Aircraft040 still has c130');
assert.equal(typeof sp42.c130Event,'undefined','Special042 still exposes c130Event');
assert.equal(typeof sp42.c130Model,'undefined','Special042 still exposes c130Model');
assert(!obj03.catalog.some(v=>v[0]==='balloon'||v[0]==='c130'),'Objects03 catalog still has balloon or c130');
assert.equal(obj03.createCraft('balloon',800,450,500),null);
assert.equal(obj03.createCraft('c130',800,450,3500),null);
for(const alt of [0,500,1500,3000,5000,10000,12000,32000])assert.equal(obj03.eligible(alt).length,0,'unexpected ambient spawn at '+alt);
// Blue Angels reward event remains functional.
sp42.reset('g1');
assert.equal(sp42.award(100,2500,1,()=>0.05),true,'Blue Angels award broken');
assert.equal(sp42.status().bluePending,true);
console.log('OK · hot air balloon, airliners and C-130 removed (Blue Angels preserved)');

