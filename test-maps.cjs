// Run with node test-maps.cjs. Exercise the map functions without a canvas or a game clock.
const assert=require('node:assert/strict'),vm=require('node:vm');
const read=file=>require('node:fs').readFileSync(__dirname+'/'+file,'utf8');
const env={window:{}};
vm.runInNewContext(read('worldkit.js'),env);
const K=env.window.WorldKit;
function part(file,start,end){
 const src=read(file+'.js'),i=src.indexOf(start),j=src.indexOf(end,i+1);
 assert(i>=0&&j>i,file+' section missing');
 return src.slice(i,j);
}
const env2={K,...K,cr:K.speed,PI:Math.PI,abs:Math.abs,min:Math.min,max:Math.max,F:Math.floor,C:Math.ceil,
 sin:Math.sin,cos:Math.cos,mod:(x,p)=>(x%p+p)%p,z:0,SEA:0,R:Math.round,wet:0,w:640,h:360,f:615,vis:1,lamp:{night:0},
 edgeRaw:()=>100,real:(_,d)=>d,act(){},vary:()=>0,span:()=>100,wakes:[]};
function sample(code){
 const actors=[];
 const put=(name,frame,x,d)=>actors.push({name,frame,x,d});
 const step=vm.runInNewContext('(t,X)=>{'+code+'\n}',{...env2,put,fly:put});
 return (time,x=time*K.speed)=>{actors.length=0;step(time,x);return actors.slice()};
}
function overtake(run,at,include){
 let last;
 for(let i=-40;i<=40;i++){
  const t=at+i/10,group=run(t).filter(include);
  assert(group.length,'empty encounter at '+t);
  if(last){
   assert.equal(group.length,last.length);
   group.forEach(({name,x},j)=>{
    const speed=(x-last[j].x)*10;
    assert(speed>0&&speed<K.speed,name+' speed '+speed);
   });
  }
  last=group;
 }
}
overtake(sample(part('uyuni',' const cycle=48,q=','\n}\nfunction scenes')),14,()=>true);
overtake(sample(part('iceland','function companions()', 'function landmarks()')+'companions()'),8,()=>true);
overtake(sample(part('ireland',' const cycle=43,q=mod(t-7','\n}\nconst smokes')),20.5,()=>true);
overtake(sample(part('ireland',' const cycle=43,q=mod(t-31',' const P=95,reach=')),42,()=>true);
overtake(sample(part('havana',' const cyc=46,q=mod(t+31',' for(let i=F((X-t*4')),33,()=>true);
const escort=sample(part('greatwall','function escort()', '// Leaves let go')+'escort()');
overtake(escort,22,o=>o.name==='cranefly');
overtake(escort,40,o=>o.name==='duckfly');
overtake(sample(part('santorini','function birds()', 'function ships()')+'birds()'),8,o=>o.name==='gull'&&o.d<59);
overtake(sample(part('santorini',' const no=mod(F((t-5)/18','\n}\nfunction birds()')),5,()=>true);
const eagle=sample(part('plains',' const e=mod(t,5.4)',' // Larks burst'));
overtake(eagle,10,()=>true);
assert(eagle(0)[0].x>30);
const herd=sample(part('plains','function herdAge','function herds()')+
 'beast(1,-6,30,0);beast(2,9,30,0)');
const runners=x=>herd(x/K.speed,x).filter(a=>a.name.startsWith('run'));
assert.equal(runners(-29).length,0);
assert.equal(runners(-10).length,1);
assert.equal(runners(0).length,2);
const cow=sample(part('alps','function cow(x,d,s,vis','function nearMeadow')+
 'cow(0,19,17,1,false);cow(0,26,21,1,false)');
assert.deepEqual(cow(0,-30).map(o=>o.d),[19,26]);
assert(cow(0,0)[0].d<19&&cow(0,0)[1].d>26);
const depths=[Infinity,Infinity,Infinity,Infinity,40,Infinity,Infinity,40,40];
const clip=vm.runInNewContext(part('uyuni','function terrainSprite','const props=[];')+'terrainSprite',
 {...env2,w:3,h:3,terrainDepth:depths});
for(const mirror of [false,true]){
 const drawn=[];
 clip({drawImage(...args){drawn.push(args[4])}},{width:3,height:3},0,0,150,mirror);
 assert.deepEqual(drawn,[3,1,2]);
}
const outlet=vm.runInNewContext(part('iceland','function outlet','function bay')+'outlet',env2);
let centre=0;
for(let d=125;d>=6;d--){
 const inside=[];
 for(let x=-20;x<=20;x++)if(outlet(0,x,d)>0)inside.push(x);
 assert(inside.includes(centre),'dry gap at '+d);
 centre=inside[Math.floor(inside.length/2)];
}
console.log('OK · overtakes, herd alarm, cow sidesteps, terrain occlusion and waterfall outlet');
