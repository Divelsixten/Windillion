/* Shared hand-drawn high-altitude objects and upper-atmosphere limb. */
const Objects03=(()=>{
const catalog=[['satellite','Entfernter Satellit',85000,100000,35]];
const enabledObjects=new Set(catalog.map(v=>v[0]));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function rendererFor(id){if(!enabledObjects.has(id))return 'disabled';return typeof Aircraft040!=='undefined'&&Aircraft040.has(id)?'Aircraft040':'Canvas sprite';}
function sprite(c,id,t=0,opt={}){
 if(!enabledObjects.has(id))return [];
 if(rendererFor(id)==='Aircraft040')return Aircraft040.draw(c,id,t,opt);
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const p=(v,col)=>{c.fillStyle=col;c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()};
 const l=(v,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 if(id==='satellite'){
  r(-11,-7,22,14,'#a69b79');r(-9,-6,18,3,'#ded5b0');r(-9,4,18,2,'#6f7f83');
  for(const s of [-1,1]){
   r(s===1?11:-39,-2,28,4,'#adb9ba');r(s===1?18:-51,-12,33,24,'#39597e');
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)r((s===1?19:-50)+i*6,-11+j*8,5,7,'#597fa2');
  }
  l([[0,-7],[0,-22],[10,-30]],'#cdd7d7');p([[1,-20],[15,-27],[18,-24],[13,-17]],'#d1d5ca');
 }
 return [];
}
const ambientMotion={satellite:{scale:[.11,.16],alpha:.78}};
const rand=(a,b)=>a+Math.random()*(b-a);
function windAlong(wind,direction){return -Math.sin(direction*Math.PI/180)*Math.max(0,wind)/3.6;}
function ambientPosition(a,W,H,h){return H*.16+(h-a.originAlt)*H/35000;}
function createCraft(id,W,H,h,wind=0,direction=270,random=Math.random){
 if(id!=='satellite')return null;
 const m=ambientMotion[id],unit=Math.min(W/720,H/400),r=(lo,hi)=>lo+(hi-lo)*random();
 const a={id,dir:1,x:0,v:0,scale:unit*r(...m.scale),age:0,alt:h+r(400,1200),originAlt:h,alpha:m.alpha,ending:false,fade:0,wind,direction,climbRate:0};
 a.x=random()<.5?-60*a.scale-8:W+60*a.scale+8;
 a.v=(a.x<0?1:-1)*W*.011;
 a.lifetime=r(90,115);
 return a;
}
function moveCraft(a,dt){a.age+=dt;a.x+=a.v*dt;a.alt+=a.climbRate*dt;return a;}
function drawCraft(c,a,W,H,h,t,s){
 const y=ambientPosition(a,W,H,h)+Math.sin(t*.7)*1.6;
 c.save();c.translate(a.x,y);c.scale(a.scale*a.dir,a.scale);c.globalAlpha*=a.alpha*a.fade*(1-(s.night||0)*.45);
 const tips=sprite(c,a.id,t,{});c.restore();
 return {angle:0,elevation:0,y,roll:0,drop:false,tips};
}
let craft=null,wait=12,lastBand='',clock=0;
function eligible(h){return catalog.filter(a=>h>=a[2]&&h<=a[3]);}
function draw(c,W,H,h,dt,s,w,enabled){
 if(!enabled){craft=null;wait=12;lastBand='';return;}
 dt=clamp(dt,0,.05);clock+=dt;
 const list=eligible(h),band=list.map(a=>a[0]).join(',');
 if(band!==lastBand){lastBand=band;if(!craft)wait=rand(9,23);}
 if(!craft&&list.length){
  wait-=dt;
  if(wait<=0){
   const info=list[Math.floor(Math.random()*list.length)];
   if(Math.random()<.34)craft=createCraft(info[0],W,H,h,w?.wind??0,w?.direction??270);
   wait=rand(11,26);
  }
 }
 if(!craft)return;
 const a=craft;moveCraft(a,dt);
 const bound=100*a.scale+18,y=ambientPosition(a,W,H,h);
 const off=(a.v<0?a.x<-bound:a.x>W+bound)||y>H+bound||y<-bound;
 if(!list.some(v=>v[0]===a.id)||a.age>a.lifetime||off)a.ending=true;
 a.fade=a.ending?Math.max(0,a.fade-dt/1.8):Math.min(1,a.fade+dt/1.5);
 if(a.fade>0)drawCraft(c,a,W,H,h,clock,s);
 if(a.ending&&a.fade<=0){craft=null;wait=rand(15,35);}
}
function previewAmbient(c,id,t,{direction=1,wind=15,heading=270,W=800,H=420}={}){
 if(!ambientMotion[id])return;
 const h=92000,a=createCraft(id,W,H,h,wind,heading,()=>.5);
 a.x=direction>0?-60*a.scale-8:W+60*a.scale+8;a.v=direction*W*.011;
 const duration=(W+80)/Math.abs(a.v),age=t%duration;
 moveCraft(a,age);a.fade=Math.min(1,age/1.5);
 drawCraft(c,a,W,H,h,t,{night:0});
}
function upper(c,W,H,h,t,s){if(h<40000)return;const f=clamp((h-40000)/55000),y=H*(.93-.12*f);c.save();const g=c.createLinearGradient(0,y-H*.15,0,H);g.addColorStop(0,'rgba(42,91,150,0)');g.addColorStop(.75,'rgba(84,157,215,.55)');g.addColorStop(1,'rgba(13,40,78,.95)');c.fillStyle=g;c.beginPath();c.moveTo(0,H);c.quadraticCurveTo(W/2,y-H*.26,W,H);c.closePath();c.fill();c.strokeStyle='rgba(130,195,237,.42)';c.stroke();if(h>=70000&&h<=85000&&(s.night||s.dusk||s.dawn)){for(let j=0;j<5;j++){c.strokeStyle='rgba(159,199,236,.16)';c.beginPath();for(let x=0;x<W;x+=5){const yy=H*.64+j*5+Math.sin(x*.026+t*.13+j)*5;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}}c.restore();}
return {version:'0.4.2.1',revision:'0.4.11',catalog,sprite,rendererFor,draw,upper,eligible,previewAmbient,ambientMotion,createCraft,moveCraft,ambientPosition,windAlong};})();
