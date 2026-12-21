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
 for(const name of ['enf','canyon','scenery','viewer03']){
  if(name==='viewer03'&&html==='index.html')continue; // Viewer opens in solo.html.
  assert(load(html).includes(name+'.js?v='+JSON.parse(load('package.json')).version));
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
