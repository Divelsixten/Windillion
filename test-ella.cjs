// Run with node test-ella.cjs. Exercise the fallback without a browser.
const assert=require('node:assert/strict');
const read=name=>require('node:fs').readFileSync(__dirname+'/'+name,'utf8');
const pen={
 save(){},restore(){},fillRect(){},drawImage(){},
 createImageData(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)}},
 putImageData(frame){this.frame=Buffer.from(frame.data)}
};
const env={document:{createElement:()=>({getContext:()=>pen})}};
env.window=env;
for(const file of ['world036.js','srilanka.js'])require('node:vm').runInNewContext(read(file),env);
function render(time,alt=0,wind=9){
 env.SriLanka.scene(pen,640,360,alt,time,{kind:'clear'},{wind},true);
 assert.equal(env.SriLanka.renderer,'canvas');
 return pen.frame;
}
const trees=render(2.4);
assert(!trees.equals(render(2.4,0,49)),'wind must move the canopy');
assert(!trees.equals(render(9.1)),'the bridge crossing must advance');
const late=render(62);
for(const image of [trees,late,render(5,565),render(5,32000)]){
 for(let x=0;x<640;x++)assert.equal(image[(359*640+x)*4+3],255,'hole below the horizon');
}
assert(trees.equals(render(2.4)),'returning to the same flight position must reproduce the scene');
console.log('OK · Ella fallback, wind, travel, coverage and repeatability');
