/* Windillion 0.4.36 · distances and altitude in metres. */
window.WindWorld=(()=>{
 'use strict';
 const maximum=32000, diameter=12742000;
 const gains=Object.freeze([0,50,100,160,225,295,375,465,575,680,800,940,1100,1260,1450,1675,1925,2200,2500,2830,3200]);
 function lift(score){
  const pos=Math.min(20,Math.max(0,(Number(score)||0)/5)), i=Math.floor(pos);
  return Math.round(gains[i]+(gains[Math.ceil(pos)]-gains[i])*(pos-i));
 }
 function total(results,recorded=false,recalculate=false){
  let height=0;
  for(const r of results||[]){
   const gain=r.reason==='api-error'?0:recorded&&Number.isFinite(r.altitude_delta)?r.altitude_delta:lift(r.score);
   const before=height;
   height=Math.max(0,Math.min(maximum,height+gain));
   if(recalculate)r.altitude_delta=height-before;
  }
  return height;
 }
 // Late corrections can free space at the ceiling for subsequent gains.
 function rescore(player){
  player.total=total(player.results,false,true);
  if(player.result&&player.results.length)player.result=player.results.at(-1);
  return player.total;
 }
 const sat=x=>Math.max(0,Math.min(1,x));
 function smooth(a,b,v){const x=sat((v-a)/(b-a));return x*x*(3-2*x)}
 const horizon=eye=>Math.sqrt(diameter*Math.max(0,eye));
 const lens=(w,h)=>Math.min(.96*w,1.71*h);
 // Distance to first sea-level intersection along the projected scanline.
 function range(eye,slope){
  return 2*eye/(slope+Math.sqrt(Math.max(0,slope*slope-4*eye/diameter)));
 }
 // Optical depth per terrain strip. Taper local weather with altitude.
 // A distant ridge loses contrast with range, independently of the map extent.
 function atmosphere(eye,s={}){
  const wet=sat(s.cover||0), low=1-smooth(700,5200,eye);
  const weather=(s.kind==='fog'?.68:s.kind==='storm'?.36:s.kind==='rain'?.22:0)*low+.12*wet;
  const end=145000+7.2*eye;
  return d=>{
   const mist=.095*smooth(100,4600,d)+.125*smooth(2600,18000,d)+.08*smooth(14000,69000,d)
       +.62*smooth(66000,end,d);
   return Math.min(.965,mist+(1-mist)*weather*smooth(90,2000+eye,d));
  };
 }
 return Object.freeze({maximum,lift,total,rescore,diameter,horizon,lens,range,atmosphere});
})();
