// Run with node test-ella.cjs. Exercise the fallback without a browser.
const assert=require('node:assert/strict');
const read=name=>require('node:fs').readFileSync(__dirname+'/'+name,'utf8');
const pen={
 save(){},restore(){},fillRect(){},drawImage(){},
 createImageData(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)}},
 putImageData(frame){this.frame=Buffer.from(frame.data)}
};
const contexts=[];
const env={document:{createElement:()=>{
 const ctx={...pen};contexts.push(ctx);
 return {getContext:()=>ctx};
}}};
env.window=env;
const vm=require('node:vm');
vm.runInNewContext(read('world036.js'),env);
vm.runInNewContext(read('srilanka.js').replace('get renderer()',`
 probe:{trainGust,wakeAt,animalPen,get pixels(){return rgba},drawGlows,get layer(){return film.data},get depth(){return zbuf},
  get lights(){return glows},get front(){return front},get wet(){return wetness}},
 get renderer()`),env);
const {probe}=env.SriLanka;
function render(time,alt=0,wind=9){
 env.SriLanka.scene(pen,640,360,alt,time,{kind:'clear'},{wind},true);
 assert.equal(env.SriLanka.renderer,'canvas');
 return contexts[0].frame;
}
const trees=render(2.4);
assert(!trees.equals(render(2.4,0,49)),'wind must move the canopy');
assert(!trees.equals(render(9.1)),'the bridge crossing must advance');
const late=render(62);
for(const image of [trees,late,render(5,565),render(5,32000)]){
 for(let x=0;x<640;x++)assert.equal(image[(359*640+x)*4+3],255,'hole below the horizon');
}
assert(trees.equals(render(2.4)),'returning to the same flight position must reproduce the scene');
const front=probe.front,d=env.SriLanka.trackD(front);
assert(probe.trainGust(front+1,d-3,31)>.65);
assert.equal(probe.trainGust(front+12,d-3,31),0);
assert.equal(probe.trainGust(front,d-25,31),0);
assert(probe.wakeAt(2.4*16.5-5,19,34)>probe.wakeAt(2.4*16.5-5,27,34));
env.SriLanka.scene(pen,640,360,0,2.6,{night:1,kind:'rain'},{rain:.75},true);
const lamp=probe.lights.find(l=>l.kind==='headlight');
assert(lamp&&probe.wet>=.75);
const count=()=>probe.layer.filter((v,i)=>i%4===3&&v>0).length;
const draw=()=>{probe.layer.fill(0);probe.drawGlows({night:1},.4);return count()};
assert(draw()>10,'missing light');
probe.depth.fill(1);
assert.equal(draw(),0,'light passed through a foreground obstruction');
probe.depth.fill(Infinity);
probe.depth[lamp.y*640+lamp.x]=1;
assert(draw()>10,'hidden lamp must not erase light on visible track');
assert.equal(probe.layer[4*(lamp.y*640+lamp.x)+3],0);
probe.depth.fill(Infinity);
for(const d of [19.03,19.02,19.01]){
 const bird=probe.animalPen(2.6*16.5,d,40.2,.05);
 bird.spot(0,0,3,3,1);
 bird.spot(0,0,1,1,2);
 assert.equal(probe.pixels[153*640+320],2,'eye hidden behind its own sprite');
}
render(3);
assert(probe.wet>0&&probe.wet<.75,'rain should leave residual moisture');
env.SriLanka.reset();
assert.equal(probe.wet,0);
const passes=[];
env.WindClouds={draw(){passes.push('cloud');return .43}};
const target={...pen,drawImage(){passes.push('valley')}};
assert.equal(env.SriLanka.scene(target,640,360,0,5,{kind:'fog'},{}),.43);
assert.deepEqual(passes,['valley','cloud','valley']);
passes.length=0;
env.SriLanka.scene(target,640,360,500,5,{kind:'fog'},{});
assert.deepEqual(passes,['valley','cloud']);
console.log('OK · Ella fallback, wind, wakes, lighting, rain, coverage and repeatability');
