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
