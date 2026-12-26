// Run with npm test. These checks need no API credentials or browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const load=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const sandbox={window:{}};vm.runInNewContext(load('world036.js'),sandbox);
const w=sandbox.window.WindWorld;
const gains=[0,150,300,460,630,820,1030,1260,1500,1750,2500];
gains.forEach((v,i)=>assert.equal(w.lift(i*10),v));
for(let i=1;i<=100;i++)assert(w.lift(i)>w.lift(i-1));
assert.equal(w.lift(102),2500);assert.equal(w.lift(-1),0);
assert.equal(w.total([{score:100,reason:'api-error'},{score:50}]),820);
// Stackable streak bonuses: 2x70 (+5%), 2x80 (+10%), 2x90 (+15%), 2x100 (+20% -> 3000m).
assert.equal(w.total([{score:70},{score:70}]),1260+Math.round(1260*1.05));
assert.equal(w.total([{score:80},{score:80}]),1500+Math.round(1500*1.10));
assert.equal(w.total([{score:90},{score:90}]),1750+Math.round(1750*1.15));
assert.equal(w.total([{score:100},{score:100}]),2500+3000);
const p={results:Array.from({length:10},()=>({score:100}))};
assert.equal(w.rescore(p),32000);
p.results.push({score:80});assert.equal(w.rescore(p),32000);
assert.equal(p.results[10].altitude_delta,0);
p.results[2].score=0;
const afterDrop=w.rescore(p);
assert(afterDrop>0&&afterDrop<=32000);
assert.equal(w.total(p.results,true),afterDrop);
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
 assert.equal(vm.runInNewContext(fn+';altitudeFor(results)',{WindWorld:w,results:p.results}),afterDrop);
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
assert.equal(pilot.results[10].altitude_delta,0);
pilot.results[0].score=0;
w.rescore(pilot);
assert(pilot.result.altitude_delta>=0);
console.log('OK · offline multiplayer host, cap and recalculation');

// Check the evergreen sequence in a headless canvas stub, with no external
// modules. Snapshot only the software-rasterised terrain, before UI overlays.
assert(!/Map Tester/i.test(load('solo.html')));
assert(load('index.html').includes('object=biome-enf'));
for(const html of ['index.html','solo.html']){
 for(const name of ['horizons043','antarctica','steppe-horses','steppe','kilimanjaro','tokio','scenery','viewer03','enf','world036','valleys','canyon','maldives','graphics035']){
  if(name==='viewer03'&&html==='index.html')continue; // Viewer opens in solo.html.
  const versions={steppe:'0.4.60.3','steppe-horses':'0.4.39',graphics035:'0.4.61.1',valleys:'0.4.70',tokio:'0.4.70',kilimanjaro:'0.4.70',maldives:'0.4.60.8',enf:'0.4.60.3',world036:'0.4.62',canyon:'0.4.60.4',horizons043:'0.4.60.3',viewer03:'0.4.80',scenery:'0.4.80',antarctica:'0.4.60.7'};
  const version=versions[name]||'0.4.43';
  assert(load(html).includes(name+'.js?v='+version),html+' · '+name);
 }
}
const forestContext={
 save(){},restore(){},clearRect(){},fillRect(){},drawImage(){},translate(){},scale(){},
 createImageData(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)}},
 putImageData(frame){this.last=Buffer.from(frame.data)}
};
const root={document:{createElement:()=>({getContext:()=>forestContext})},WindWorld:w};
root.window=root;
vm.runInNewContext(load('enf.js'),root);
const forest=root.EvergreenForest;
assert.equal(forest.revision,'0.4.57');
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
assert(sav.cameraEye(0)<3&&sav.cameraEye(0)>1.5,'Kilimanjaro should start at ultra-low savanna eye height');
assert.equal(sav.cameraEye(32000)-sav.cameraEye(0),32000);
assert.strictEqual(sav.cheetah(0),sav.cheetah(32),'cheetah frame should wrap deterministically');
const cheetahFrames=new Set(Array.from({length:32},(_,i)=>sav.cheetah(i)));
assert.equal(cheetahFrames.size,32,'cheetah should cache 32 distinct gallop frames');
assert.equal(sav.cheetah(0).width,216);
const cheetahSubframes=new Set(Array.from({length:64},(_,i)=>sav.cheetah(i*.5)));
assert.equal(cheetahSubframes.size,64);
assert.strictEqual(sav.cheetah(-.5),sav.cheetah(31.5));
for(let k=0;k<4;k++)assert(sav.savannaProp(k,0).width>30,'savannaProp '+k);
for(const alt of [0,10,120,800,12000,32000]){
 sav.scene(forestContext,384,216,alt,4.2,{kind:'clear',cover:0,night:0,wet:0},false,12);
}
sav.scene(forestContext,384,216,0,4.2,{kind:'rain',cover:.7,night:.3,wet:.8},true,25);
const bay=load('tokio.js');
assert(!bay.includes('const brSpan=920') && bay.includes('function bridge()') && bay.includes('const fwX=cx+580'));
console.log('OK · low flight, reduced motion, grazing, savanna revisit, racing cheetah and Odaiba');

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
// across all 10 maps including Kilimanjaro's ultra-low savanna flight.
vm.runInNewContext(load('tokio-pixel.js'),root);
vm.runInNewContext(load('tokio.js'),root);
vm.runInNewContext(load('canyon.js'),root);
vm.runInNewContext(load('valleys.js'),root);
vm.runInNewContext(load('maldives.js'),root);
vm.runInNewContext(load('srilanka.js'),root);
const lanka=root.SriLanka;
assert(lanka&&lanka.revision==='0.4.57','SriLanka module missing or revision mismatch');
lanka.update(true,true,0,false);lanka.update(true,true,.04,false);lanka.update(true,true,4,true);
assert.equal(lanka.time,.04);assert.equal(lanka.close(0),1);assert.equal(lanka.close(650),0);
const [bx0,bx1]=lanka.bridgeBounds();
assert(bx0>0&&bx1>bx0+80,'Nine Arch Bridge must be a single finite landmark');
assert(Math.abs(lanka.trackD(bx0)-lanka.trackD((bx0+bx1)/2))>3,'railway must curve smoothly across the bridge');
for(const file of ['index.html','solo.html','online.js','scenery.js','viewer03.js'])assert(load(file).includes('srilanka'),file+' missing srilanka wiring');
forest.reset();
const standardMaps=[
 ['urban',root.Tokio048],['sav',sav],['barren',root.GrandCanyon],['crop',root.Valleys],
 ['water',root.Maldives],['enf',forest],['grass',steppe],
 ['sahara',maps43.sahara],['pantanal',maps43.pantanal],['snow',snowMap],['srilanka',lanka]
];
for(const [id,m] of standardMaps){
 assert.equal(m.close(0),1,id+' close(0)');
 const introFr=m.framing(1,false,1/60),gameFr=m.framing(1,true,1/60);
 assert.equal(introFr.centre,0.50,id+' intro centre');
 assert.equal(introFr.zoom,1.70,id+' intro zoom');
 assert.equal(gameFr.centre,0.50,id+' game centre');
 assert.equal(gameFr.zoom,1.70,id+' game zoom');
}
for(const file of ['index.html','solo.html','viewer03.js']){
 assert(!load(file).includes('valley ? .125')&&!load(file).includes('valley?.125'),file+' still has legacy valley offset');
}
console.log('OK · Option-A uniform start position across all 11 maps (incl. Sri Lanka)');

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

// Flight-speed rain slant, airflow-swept lens droplets, and water-impact geometry across all 6 water biomes.
{
 const scSrc=load('scenery.js');
 const weatherCtx=vm.createContext({
  Math,Number,Array,Object,Date,
  W:640,H:360,depth:0,activeBiome:{id:'water'},WindWorld:w,
  ease:v=>Math.max(0,Math.min(1,v)),
  window:root,addEventListener(){},
  document:{body:{dataset:{screen:'game'}},createElement:()=>({getContext:()=>forestContext})}
 });
 vm.runInContext(scSrc,weatherCtx);
 const rainVel=weatherCtx.rainVelocity206;
 const lensStep=weatherCtx.lensDropStep206;
 const waterSurf=weatherCtx.waterSurface206;
 for(const dir of [0,90,180,270]){
  for(const wind of [0,15,40,80]){
   for(const storm of [false,true]){
    const v=rainVel({wind,gust:wind+12,direction:dir,rain:.8,snow:.5},storm,1.2);
    assert(v.vx>v.vy*1.35,`rain too vertical for dir=${dir} wind=${wind} storm=${storm}: vx=${v.vx} vy=${v.vy}`);
    assert(v.slopeX>1.35,`rain slope too steep: ${v.slopeX}`);
    assert(v.snowVx>v.snowVy*2,'snow should sweep strongly backward-left at cruise speed');
   }
  }
 }
 // Lens drops cling briefly, then shear strongly backward-left in the slipstream (not straight down).
 const cling=lensStep({age:.05,delay:.12,r:2,snow:false,seed:1},.8,false,25,25);
 assert.equal(cling.vx,0);assert.equal(cling.vy,0);
 for(const side of [-40,0,40]){
  const move=lensStep({age:.6,delay:.12,r:2,snow:false,seed:1},.8,false,25,side);
  assert(move.vx<0,'lens raindrop must move backward-left');
  assert(Math.abs(move.vx)>Math.abs(move.vy)*2.5,`lens raindrop too vertical: vx=${move.vx} vy=${move.vy}`);
  const snowMove=lensStep({age:.6,delay:.12,r:2,snow:true,seed:1},0,false,25,side);
  assert(snowMove.vx<0&&Math.abs(snowMove.vx)>Math.abs(snowMove.vy)*2,'lens snow should drift backward-left');
 }
 // Maldives horizon alignment (mid = H*(0.25 + 0.25*close(0)) = 0.50*H = 180)
 weatherCtx.activeBiome={id:'water'};
 const malWs=waterSurf(1);
 assert(malWs&&Math.abs(malWs.mid-180)<1e-6,'Maldives water horizon mismatch: '+malWs?.mid);
 // Antarctica clips splashes strictly in front of the coastal ice shelf
 assert.equal(typeof snowMap.shelfEdge,'function','Antarctica must export shelfEdge');
 weatherCtx.activeBiome={id:'snow'};
 const antWs=waterSurf(1);
 assert(antWs&&antWs.isWater(0,20)===true&&antWs.isWater(0,120)===false,'Antarctica water clipping broken');
 // Pantanal water surface and no duplicate stationary screen-space rings in horizons043.js
 weatherCtx.activeBiome={id:'pantanal'};
 const panWs=waterSurf(1);
 assert(panWs&&panWs.dMax>=50,'Pantanal water surface missing');
 assert(!load('horizons043.js').includes('for(let i=0;i<118*rain;i++)'),'stale Pantanal screen-space rings still present');
 // Evergreen Forest river surface matches riverMask and plateau height datum
 forest.reset();
 renderForest(0);
 weatherCtx.activeBiome={id:'enf'};
 const enfWs=waterSurf(1);
 assert(enfWs&&enfWs.eye>5&&typeof enfWs.isWater==='function','Evergreen Forest waterSurface broken');
 // Tokyo Sumida River and Grand Canyon Colorado River export waterSurface
 assert.equal(typeof root.Tokio048.waterSurface,'function','Tokio048 must export waterSurface');
 assert.equal(typeof root.GrandCanyon.waterSurface,'function','GrandCanyon must export waterSurface');

 // Unified rain lifecycle: depth-split rendering, glider contour collision, glider->water splashing, edge-biased glassy lens drops
 for(const file of ['index.html','solo.html','viewer03.js']){
  const src=load(file);
  assert(src.includes('v16WeatherBack(t,dt)')&&src.includes('v16WeatherFront(t,dt)'),file+' missing depth-split weather passes');
  assert(src.indexOf('v16WeatherBack(t,dt)')<src.indexOf('v16WeatherFront(t,dt)'),file+' weather passes out of order');
 }
 const gfxCtx=vm.createContext({Math,Number,Array,Object,window:{}});
 vm.runInContext(load('graphics035.js'),gfxCtx);
 const pr=gfxCtx.window.planeRain206;
 assert(pr&&typeof pr.testHit==='function','planeRain206.testHit missing');
 pr.active=true;pr.minX=250;pr.maxX=390;pr.minY=160;pr.maxY=196;
 pr.segs=[
  {x0:380,y0:178,x1:260,y1:174,r:4,kind:0,yb0:33,yb1:-37,sp0:0,sp1:0,side:1},
  {x0:320,y0:180,x1:300,y1:188,r:3,kind:1,yb0:0,yb1:0,sp0:.1,sp1:.9,side:1}
 ];
 const directHit=pr.testHit(350,150,295,192);
 assert(directHit&&directHit.kind===0&&directHit.y>=170&&directHit.y<=182,'expected fuselage rain hit');
 assert.equal(pr.testHit(100,50,60,90),null,'rain outside AABB must not hit glider');

 // Glider-to-water dripping & splashing API over low-flight Maldives ocean
 weatherCtx.activeBiome={id:'water'};
 weatherCtx.depth=0;
 const api=root.waterRain206Api;
 assert(api&&typeof api.planeWaterY==='function'&&typeof api.triggerSplash==='function','waterRain206Api missing');
 const wyLow=api.planeWaterY(320,180,3.4);
 assert(wyLow&&wyLow>180&&wyLow<360,'expected low-flight water plane below glider, got '+wyLow);
 assert.equal(api.triggerSplash(285,wyLow,true),true,'glider-shed droplet must trigger real water splash');
 assert.equal(api.triggerSplash(310,wyLow+12,false),true,'air raindrop must trigger real water splash');
 weatherCtx.depth=35;
 assert.equal(api.planeWaterY(320,180,1.7),null,'planeWaterY should disable above 24m');

 // Edge-biased glassy camera-lens droplet placement keeps the center aircraft & UI frame clear
 const spawnEdge=weatherCtx.spawnEdgeLensPos206;
 assert.equal(typeof spawnEdge,'function','spawnEdgeLensPos206 missing');
 let seed=12345;
 const detRnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 let edgeHits=0,N=400;
 for(let i=0;i<N;i++){
  const p=spawnEdge(640,360,detRnd);
  if(p.x<640*.22||p.x>640*.76||p.y<360*.23||p.y>360*.76)edgeHits++;
 }
 assert(edgeHits/N>=.90,`lens droplets should strongly favor outer frame edges, got ${(edgeHits/N*100).toFixed(1)}%`);
 // Rivulet steps sweep faster backward-left than clinging specks while staying tightly bounded in vertical meander
 const rivStep=lensStep({age:.7,delay:.15,r:1.6,kind:'rivulet',snow:false,seed:1.2},.8,false,25,0);
 const spkStep=lensStep({age:.7,delay:.15,r:1.0,kind:'speck',snow:false,seed:1.2},.8,false,25,0);
 assert(rivStep.vx<spkStep.vx&&Math.abs(rivStep.vx)>Math.abs(rivStep.vy)*3,'rivulet should streak cleanly backward-left with subtle meander');
 console.log('OK · unified rain lifecycle, aircraft/water hits, glass rivulets and 6 water biomes');
}




// Check the same renderer entry points as the live map viewer, with no DOM.
{
 const original={};
 let seen,drawTarget;
 root.ctx=original;
 root.glider=(...args)=>{seen=args;drawTarget=root.ctx};
 root.Tokio048.plane(forestContext,160,90,3,1,0,0,0,.14,0,0,1.7);
 assert.equal(drawTarget,forestContext);
 assert.equal(seen[9],false,'Tokyo should use the standard paint pass');
 assert.equal(root.ctx,original);
 for(const mod of [forest,steppe,sav,root.Valleys,root.Tokio048,snowMap,maps43.pantanal,maps43.sahara]){
  assert.equal(typeof mod.cloudEdge,'function');
  assert(Number.isFinite(mod.cloudBand(10000)));
 }
 const sky=load('scenery.js');
 const testSky={WindWorld:w,weather206:{wind:10,direction:270},window:{},document:root.document,ease:x=>Math.max(0,Math.min(1,x))};
 vm.runInNewContext(sky.slice(sky.indexOf('function v18611CloudBase('),sky.indexOf('function v164CloudFront()'))+';this.cloud=WindClouds',testSky);
 function cloud(z,kind){
  const image={save(){},restore(){},fillRect(){},drawImage(){},createLinearGradient(){return {addColorStop(){}}}};
  const c=testSky.cloud;
  c.draw(image,64,64,z,{night:0,kind},'pantanal',4,10);
  return c.density()
 }
 assert.equal(cloud(0,'clear'),0);
 assert(cloud(2500,'storm')>.6,'missing storm core');
 assert.equal(cloud(20000,'storm'),0,'cloud veil stuck above the storm');
 assert.equal(cloud(0,'clear'),0);
 console.log('OK · standard Tokyo aircraft, cloud masks and storm entry/exit');
}

// Test the flock independently from other animals, using the actual map clock.
{
 const pixels=[];
 const pen={...forestContext,fillRect(...args){pixels.push([this.fillStyle,...args])}};
 const stage={document:{createElement:()=>({getContext:()=>pen})},WindWorld:w};stage.window=stage;
 const hook='return {probe(t0,z0){t=t0;z=z0;w=569;h=320;cam={mid:125,eye:1.8+z,f:540};toucans(false);toucans(true)},season,get flooded()';
 vm.runInNewContext(load('horizons043.js').replace('return {season,get flooded()',hook),stage);
 function frame(t,z=0){
  pixels.length=0;stage.Horizons043.pantanal.probe(t,z);
  return JSON.stringify(pixels);
 }
 const pass=frame(10.55);
 assert(pass.includes('#ff8c16'));
 assert.notEqual(pass,frame(10.66));
 assert.equal(pass,frame(10.55));
 assert.equal(frame(4),'[]');
 assert.equal(frame(10.55,12),'[]');
 assert(frame(10.55+518*3.6/100).includes('#ff8c16'));
 console.log('OK · recurring Pantanal toucans, animation and altitude cutoff');
}

// Unified surface effects (WindWorld.surface) and Maldives/Sahara reference duo.
{
 const s=w.surface;
 assert(s&&s.CURVES&&typeof s.factors==='function');
 for(const fn of ['shadow','reflection','waterWake','particleWake'])assert.equal(typeof s[fn],'function',fn);
 const {shadowMaxAlt,reflectionMaxAlt,wakeMaxAlt}=s.CURVES;
 // Monotonic altitude fade across all four effects.
 let prevSh=1,prevRf=1,prevWw=1,prevPw=1;
 for(let z=0;z<=shadowMaxAlt+2;z+=2){
  const fw=s.factors(z,{wind:8,rain:0,night:0,cover:0},'water');
  const fs=s.factors(z,{wind:8,rain:0,night:0,cover:0},'sand');
  assert(fw.shadow.alpha<=prevSh+1e-9&&fw.reflection.alpha<=prevRf+1e-9&&fw.waterWake.alpha<=prevWw+1e-9);
  assert(fs.particleWake.alpha<=prevPw+1e-9);
  prevSh=fw.shadow.alpha;prevRf=fw.reflection.alpha;prevWw=fw.waterWake.alpha;prevPw=fs.particleWake.alpha;
 }
 assert.equal(s.factors(shadowMaxAlt,{},'water').shadow.alpha,0);
 assert.equal(s.factors(reflectionMaxAlt,{},'water').reflection.alpha,0);
 assert.equal(s.factors(wakeMaxAlt,{},'water').waterWake.alpha,0);
 assert.equal(s.factors(wakeMaxAlt,{},'sand').particleWake.alpha,0);
 // Weather rules: night/overcast kill shadows; rain suppresses sand/dust, keeps snow, dampens reflections.
 assert.equal(s.factors(2,{night:1},'water').shadow.alpha,0);
 assert.equal(s.factors(2,{cover:1},'sand').shadow.alpha,0);
 assert(s.factors(2,{rain:0},'sand').particleWake.alpha>0);
 assert.equal(s.factors(2,{rain:.8},'sand').particleWake.alpha,0);
 assert.equal(s.factors(2,{rain:.8},'dust').particleWake.alpha,0);
 assert(s.factors(2,{rain:.8},'snow').particleWake.alpha>0);
 const calmRefl=s.factors(2,{wind:0,rain:0},'water').reflection.alpha;
 const gustRefl=s.factors(2,{wind:30,rain:0},'water').reflection.alpha;
 const rainRefl=s.factors(2,{wind:0,rain:.9},'water').reflection.alpha;
 assert(gustRefl<calmRefl&&rainRefl<calmRefl,'wind and rain should dampen water reflection');
 // Non-water materials never emit reflections or water wakes.
 const dry=s.factors(0,{},'sand');
 assert.equal(dry.reflection.alpha,0);assert.equal(dry.waterWake.alpha,0);
 // Reference duo wiring checks (Maldives water + Sahara sand).
 const malSrc=load('maldives.js'),horSrc=load('horizons043.js');
 for(const call of ['WindWorld.surface.shadow','WindWorld.surface.reflection','WindWorld.surface.waterWake']){
  assert(malSrc.includes(call),'maldives.js missing '+call);
 }
 assert(malSrc.includes('WindWorld.surface.CURVES.shadowMaxAlt'),'maldives.js cutoff should use CURVES.shadowMaxAlt');
 assert(malSrc.indexOf('WindWorld.surface.reflection')<malSrc.indexOf('WindWorld.surface.shadow'),'maldives.js should draw reflection before shadow');
 assert(malSrc.includes('clipTop')&&horSrc.includes('clipTop'),'reference biomes must clip surface effects below horizon');
 for(const call of ['WindWorld.surface.shadow','WindWorld.surface.particleWake']){
  assert(horSrc.includes(call),'horizons043.js missing '+call);
 }
 assert(horSrc.includes("palette:'sand'"),'Sahara should use sand palette');
 // Smoke-test all four drawing routines with live perspective projection and clip rects.
 {
  const clips=[];
  const mkCtx=()=>({save(){},restore(){},clearRect(){},fillRect(){},drawImage(){},beginPath(){},rect:(x,y,rw,rh)=>clips.push([y,rh]),clip(){},lineTo(){},closePath(){},fill(){},createImageData:(cw,ch)=>({width:cw,height:ch,data:new Uint8ClampedArray(cw*ch*4)}),putImageData(){},imageSmoothingEnabled:false,globalAlpha:1,fillStyle:''});
  const sb={window:{paint195:(x,y,t,p,r,yw,f,pr,a,b,c,{project,face})=>{face([project(-40,0,0),project(0,30,0),project(40,0,0),project(0,-30,0)])}},document:{createElement:()=>({width:0,height:0,getContext:mkCtx})}};
  vm.runInNewContext(load('world036.js'),sb);
  const surf=sb.window.WindWorld.surface,out=mkCtx(),air={width:640,height:360,getContext:mkCtx};
  const cam={focal:540,horizon:180,clipTop:181,width:640,height:360};
  const env={night:0,cover:0,dusk:0,wind:12,rain:0,sun:.3};
  assert.equal(surf.reflection(out,air,{x:320,surfaceY:232,aircraftY:180,alt:2,scale:3.4,time:1,env,...cam}),true);
  assert.equal(surf.shadow(out,{material:'water',x:320,surfaceY:232,aircraftY:180,alt:2,scale:3.4,env,...cam}),true);
  assert.equal(surf.waterWake(out,{x:320,surfaceY:232,alt:2,scale:3.4,time:1,env,palette:'lagoon',...cam}),true);
  assert.equal(surf.particleWake(out,{material:'sand',palette:'sand',x:320,surfaceY:234,alt:2,scale:3.4,time:1,env,...cam}),true);
  assert.equal(surf.particleWake(out,{material:'sand',palette:'sand',x:320,surfaceY:234,alt:2,scale:3.4,time:1,env:{...env,rain:.8},...cam}),false);
  assert(clips.length>=4&&clips.every(([y])=>y===181),'all surface passes must clip strictly below clipTop');
 }
 for(const file of ['maldives.js','horizons043.js','antarctica.js','steppe.js','enf.js','valleys.js','kilimanjaro.js','tokio.js','canyon.js','srilanka.js']){
  assert(load(file).includes('WindWorld.surface.shadow'),file+' missing WindWorld.surface.shadow');
 }
 // Smoke-test SriLanka scene across low flight (Nine Arch Bridge + train), 6 km highlands and 32,000 m island view.
 for(const [alt,tm] of [[0,0],[0,4.5],[0,14],[600,6],[6000,7],[12000,8],[32000,10]]){
  lanka.scene(root.document.createElement().getContext(),640,360,alt,tm,{night:0,cover:0,dusk:0,dawn:0,kind:'clear'},{wind:12},true);
 }
 {
  const tokioSrc=load('tokio.js'),canyonSrc=load('canyon.js'),scSrc=load('scenery.js'),antSrc=load('antarctica.js');
  assert(!tokioSrc.includes('WindWorld.surface.waterWake'),'tokio.js must not draw lagoon waterWake from high Sumida clearance');
  assert(tokioSrc.includes('alt:clearance')&&tokioSrc.includes('max(altCur,Y)'),'tokio.js must use real Y clearance');
  assert(canyonSrc.includes('const clearance=86+z*.68')&&canyonSrc.includes('alt:clearance'),'canyon.js must use real 86+z*.68 clearance');
  for(const sym of ['drawNightSky206','getMilkyWay206','drawMoon206','lightPoll206','createRadialGradient']){
   assert(scSrc.includes(sym),'scenery.js missing '+sym);
  }
  assert(scSrc.includes("globalCompositeOperation='screen'"),'Milky Way should screen-blend smoothly onto deep night sky');
  assert(antSrc.includes('auroraBayer')&&antSrc.includes('Math.pow(1-v,1.65)'),'antarctica.js should use upgraded 3-layer aurora');
 }
 console.log('OK · unified WindWorld.surface active across all 11 biomes (incl. Sri Lanka)');
}

