const sceneryBuild2067="0.4.60";
const rarityColors=['#657080','#C5D2DE','#50F5B0','#57B9FF','#FF4055','#A58AFF','#FFD45C'];
function rarityHUD(value){
 const el=document.getElementById('total');
 el.previousElementSibling.textContent=window.gameLanguage?.()==='en'?'RARITY':'SELTENHEIT';
 el.textContent=value==null?'–/100':value+'/100';
 el.style.color=value==null?'#bacddd':toneMeta(value)[1];
}
/* V16 pixel landscape profiles. World coordinates are continuous; near planes move faster. */
const V16land={
 enf:{amp:[.24,.13,.065,.035],y:[.03,.11,.22,.38],speed:[.11,.26,.55,1],freq:[.004,.008,.013,.019],seed:74,trees:28},
 mix:{amp:[.26,.13,.07,.027],y:[.06,.14,.28,.42],speed:[.10,.26,.55,1],freq:[.004,.008,.012,.020],seed:66,trees:23},
 osh:{amp:[.08,.035,.015],y:[.05,.22,.37],speed:[.14,.48,1],freq:[.003,.008,.015],seed:115},
 sav:{amp:[.035,.016,.007],y:[.09,.23,.37],speed:[.10,.42,1],freq:[.003,.007,.012],seed:35,trees:9},
 grass:{amp:[.15,.09,.04],y:[.03,.19,.37],speed:[.12,.43,1],freq:[.003,.006,.011],seed:48},
 snow:{amp:[.27,.15,.06],y:[.05,.22,.39],speed:[.10,.37,1],freq:[.004,.009,.018],seed:183}
};
let v16Light=null,v16ColorCache=new Map(),v16LastLight='',v16Scene={night:0,wet:0,kind:'clear',cloud:0},v16Sky=null,v16CloudBoxes=[],v16Milk=0,v16Puffs=[],v16PuffClock=0;
function v16Shade(c){if(!v16Light||typeof c!=='string'||!/^#[0-9a-f]{6}$|^rgb\(\d+,\d+,\d+\)$/i.test(c))return c;if(c==='#ffdf8b'||c==='#ffb85f'||c==='#ffd998')return c;const old=v16ColorCache.get(c);if(old)return old;const r=c.startsWith('#')?hexRGB(c):c.match(/\d+/g).map(Number),out=rgb(r.map((v,i)=>clamp(Math.round(v*v16Light[i]+v16Light[i+3]),0,255)));v16ColorCache.set(c,out);return out;}
function v16Climate(kind,id){const tropical=['pantanal','sav','osh','water'].includes(id);if(kind==='snow'&&tropical)return 'rain';if((kind==='rain'||kind==='storm')&&id==='snow')return 'snow';return kind;}
function v16Atmosphere(dt){const e=V16env.state(),kind=e.settings.weatherMode==='manual'?V16env.policy2068(e,depth,activeBiome.id).kind: (['rain','snow'].includes(e.kind)?V16env.climate2068(depth,activeBiome.id,e.live).phase:e.kind),minute=e.minute,rise=e.rise,set=e.set;const day=ease((minute-(rise-65))/105)*(1-ease((minute-(set-40))/105)),dawn=Math.max(0,1-Math.abs(minute-rise)/95),dusk=Math.max(0,1-Math.abs(minute-set)/100),cloudiness=({clear:0,cloudy:.35,overcast:.9,rain:1,storm:1,fog:.82,snow:.86})[kind]??0;const profile=v17AtmosProfile(depth,kind,activeBiome.id),cover=cloudiness*profile.cover*(kind==='fog'?1-ease(depth/2200):1),warm=(1-cover*.94),night=1-day;
 const top=mix(mix(mix([9,18,43],[69,147,202],day),[107,81,135],dawn*warm*.65),[117,65,108],dusk*warm*.64),low=mix(mix([32,46,72],[193,220,224],day),[255,129,42],dusk*warm*.98);const sunrise=mix(low,[226,166,204],dawn*warm*.88),gray=mix([25,32,48],[118,134,144],day*(kind==='storm'?.5:1));const style=biomeStyle(),bioBlend=day*(1-cover)*(.22*(1-ease(depth/4500)))*(1-dusk*warm*.85);let a=mix(mix(top,style.sky,bioBlend),gray,cover*.82),b=mix(mix(sunrise,style.haze,bioBlend),mix(gray,[166,178,182],day*.45),cover*.91);const levels=[[0,0,0],[3000,.14,.09],[8000,.48,.33],[12000,.68,.53],[18000,.86,.76],[24000,.95,.90],[32000,.97,.94],[50000,.99,.98],[100000,1,1]],j=Math.max(1,levels.findIndex(l=>l[0]>=depth)===-1?levels.length-1:levels.findIndex(l=>l[0]>=depth)),l=levels[j-1],r=levels[j],f=clamp((depth-l[0])/(r[0]-l[0])),h=l[1]+(r[1]-l[1])*f,hl=l[2]+(r[2]-l[2])*f;a=mix(a,[3,7,20],h);b=mix(b,[15,28,64],hl);const space=ease((depth-32000)/68000);a=mix(a,[0,0,3],space);b=mix(b,[1,3,9],space);
 const goal={top:a,low:b,night,cover,day,warm,dawn,dusk,wet:['rain','storm'].includes(kind)?1:0,kind,cloud:cloudiness};if(!v16Sky)v16Sky=goal;else{const f=Math.min(1,dt*2.3);for(const k of ['top','low'])v16Sky[k]=mix(v16Sky[k],goal[k],f);for(const k of ['night','cover','day','warm','dawn','dusk','wet','cloud'])v16Sky[k]+=(goal[k]-v16Sky[k])*f;v16Sky.kind=kind;}v16Scene=v16Sky;return v16Sky;}
function v16GroundLight(s){const a=s.day*(1-s.cover*.38),warm=s.dusk*s.warm*.22+s.dawn*s.warm*.1;const light=[.27+.73*a+warm,.34+.66*a-warm*.18,.50+.50*a-warm*.58,3*s.night,7*s.night,14*s.night].map(v=>Math.round(v*25)/25);const key=light.join(',');if(key!==v16LastLight){v16ColorCache.clear();v16LastLight=key;}v16Light=light;}
function v16Surface(y,travel,amp,seed,freq,c){const surf=wx=>Math.round(y+amp*(.60*Math.sin(wx*freq+seed)+.27*Math.sin(wx*freq*2.71+seed*.3)+.13*Math.sin(wx*freq*5.3+seed*2)));const pts=[[-8,H+8]];for(let x=-8;x<=W+8;x+=3)pts.push([x,surf(x+travel)]);pts.push([W+8,H+8]);poly(pts,c);return surf;}
function v16Animal(type,x,y,ppm,t){const dims={deer:[1.25,46],elk:[2.4,52],giraffe:[5.4,63],cheetah:[.9,23],bear:[1.6,26],camel:[2.6,45],fox:[.52,22],hare:[.45,31],boar:[.9,22],horse:[1.8,39],cow:[1.6,25]};const d=dims[type];if(d)groundedAnimal(type,x,y,Math.max(.035,d[0]*ppm/d[1]),t);}
function v16Palm(x,y,h,seed){const dx=(rand(seed)-.5)*h*.25;line([[x,y],[x+dx*.5,y-h*.5],[x+dx,y-h]],'#766244',Math.max(1,h*.055));for(let j=0;j<7;j++){const a=j*Math.PI/3.5;const ex=x+dx+Math.cos(a)*h*.35,ey=y-h+Math.sin(a)*h*.13;poly([[x+dx,y-h],[ex,ey-2],[ex+Math.cos(a)*h*.08,ey+h*.13],[x+dx+Math.cos(a)*h*.1,y-h+2]],j%2?'#356d46':'#579650');}rect(x+dx-1,y-h,3,3,'#8d9453');}
function v16Canyon(ground,travel,t){const p=['#c88e64','#b46c4d','#a45438','#743e30'];const unit=Math.max(.65,H/340);for(let k=0;k<3;k++){const d=travel*[.13,.43,1][k],base=ground+H*[.08,.20,.41][k],step=(180+k*75)*unit;const surf=wx=>base+H*.018*Math.sin(wx*.012+k);rect(0,base,W,H-base,p[k]);worldSlots(d,step,93+k*43,(x,i)=>{const w=step*(.48+rand(i+15)*.36),h=H*(.11+rand(i+28)*.14)*(1+k*.16),y=surf(x+d),pts=[[x-w*.56,y],[x-w*.44,y-h*.28],[x-w*.36,y-h*.28],[x-w*.32,y-h*.56],[x-w*.21,y-h*.56],[x-w*.17,y-h],[x+w*.21,y-h],[x+w*.25,y-h*.74],[x+w*.36,y-h*.74],[x+w*.40,y-h*.33],[x+w*.52,y-h*.33],[x+w*.61,y]];ctx.save();ctx.beginPath();pts.forEach(([xx,yy],j)=>j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy));ctx.closePath();ctx.clip();rect(x-w,y-h,w*2,h,p[k]);for(let j=0;j<10;j++){const yy=y-h+j*h/10;rect(x-w,yy,w*2,Math.max(1,h*.045),shadeHex(p[k],j%3===0?1.35:.78));}poly([[x+w*.15,y-h],[x+w*.7,y-h],[x+w*.7,y],[x+w*.34,y],[x+w*.27,y-h*.42]],shadeHex(p[k],.70));for(let j=0;j<28;j++){const xx=x+(rand(i*17+j)-.5)*w;const yy=y-h*rand(i*31+j+5);rect(xx,yy,1+rand(i+j)*4,1,shadeHex(p[k],j%2?1.12:.85));}for(let j=0;j<9;j++){const xx=x+(rand(i*17+j)-.5)*w;line([[xx,y-h*.8],[xx-2,y-h*.45],[xx+2,y]],shadeHex(p[k],.9),1);}ctx.restore();});if(k===1){const a=[],b=[];for(let x=-4;x<=W+4;x+=4){const yy=base+H*.075+Math.sin((x+d)*.007)*H*.027;a.push([x,yy]);b.unshift([x,yy+H*.035]);}poly([...a,...b],'#699692');line(a,'#b6b69a',1);} } }
function v16Islands(ground,travel,t,p){water10(ground,travel,t,p);for(let k=0;k<2;k++){const d=travel*[.23,.66][k],step=W*.75+180,base=ground+H*(.05+k*.20);worldSlots(d,step,193+k*23,(x,i)=>{const w=(95+rand(i+5)*100)*H/340,h=(15+rand(i+8)*12)*H/340;pixelOval(x,base+3,w*.72,h*.70,'#459c9c');pixelOval(x,base,w*.59,h*.52,'#8dc5b1');pixelOval(x,base-4,w*.46,h*.44,'#e1d0a1');pixelOval(x,base-6,w*.35,h*.30,'#678e52');for(let j=0;j<4;j++)v16Palm(x+(j-1.5)*w*.14,base-7,h*(.85+rand(i+j)*.6),i*11+j);});}}
function antarctic69(ground,travel,t){
 const u=H/340,d=travel*.42,edge=x=>ground+H*.012*Math.sin((x+d)*.012/u)+H*.007*Math.sin((x+d)*.037/u),cliff=H*.16,sea=x=>edge(x)+cliff;
 // Ocean is behind the continuous ice shelf, never visible through it.
 const front=[],bottom=[],back=[];for(let x=-8;x<=W+8;x+=3){front.push([x,edge(x)]);bottom.push([x,sea(x)]);back.push([x,edge(x)-H*.024]);}
 ridge(ground-H*.065,H*.25,183,'#9fb8cc','#d7e5ee','#f2f7fa',travel*.09);
 poly([...bottom,[W+8,H+8],[-8,H+8]],'#315e79');
 poly([[-8,ground-H*.065],[W+8,ground-H*.065],...back.slice().reverse()],'#dbe9f1');
 poly([...back,...front.slice().reverse()],'#edf5f8');poly([...front,...bottom.slice().reverse()],'#bad5e4');
 worldSlots(d,18*u,912,(x,i)=>{const y=edge(x),h=cliff*(.55+rand(i+4)*.45);poly([[x,y],[x+5*u,y+2*u],[x+2*u,y+h],[x-3*u,y+h*.8]],i%3?'#93b8cf':'#dcebf2');});line(bottom,'#e0eff4',Math.max(1,u));
 for(let k=0;k<3;k++)worldSlots(travel*(.55+k*.18),45*u,321+k,(x,i)=>{const yy=sea(x)+H*(.04+k*.08)+rand(i+8)*H*.025;ctx.save();ctx.globalAlpha=.20;line([[x,yy],[x+(5+rand(i+18)*13)*u,yy]],'#9bb9c9',Math.max(.5,u*.45));ctx.restore();});
 for(let k=0;k<2;k++){const drift=travel*(.55+k*.24)+t*(1+k)*u;worldSlots(drift,(215+k*75)*u,913+k,(x,i)=>{if(rand(i+85+k)<.24)return;const y=ground+cliff+H*(.075+k*.15)+Math.sin(i*7+t*.4)*1.5*u,w=(12+rand(i+6)*28)*u,h=w*.21;poly([[x-w,y],[x-w*.55,y-h],[x+w*.55,y-h*.8],[x+w,y],[x+w*.4,y+h],[x-w*.6,y+h]],'#9fc4d7');poly([[x-w,y-2*u],[x-w*.55,y-h-2*u],[x+w*.55,y-h*.8-2*u],[x+w,y-2*u],[x+w*.4,y+h*.65],[x-w*.6,y+h*.65]],'#e4f1f6');});}
 const oval=(x,y,rx,ry,c,angle=0)=>{ctx.fillStyle=v16Shade(c);ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fill();};
 const shape=(c,fn)=>{ctx.fillStyle=v16Shade(c);ctx.beginPath();fn(ctx);ctx.closePath();ctx.fill();};
 const peng=(x,y,a,phase)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(u*.60,u*.60);const walk=Math.sin(phase);oval(-.8,-.15,1.15,.38,'#8f8173',walk*.3);oval(.9,-.15,1.15,.38,'#b1a095',-walk*.3);shape('#263945',c=>{c.moveTo(-1.8,-.5);c.bezierCurveTo(-3.2,-3,-2.6,-5.8,-.9,-6.8);c.bezierCurveTo(-1.5,-8.8,1.7,-9.4,2.1,-7.1);c.bezierCurveTo(1.4,-5.6,3.0,-3.1,1.7,-.8);});oval(.65,-3.5,1.55,2.75,'#f1f5f6',-.12);oval(.65,-7.15,.92,.82,'#ecf1f1');oval(-.9,-3.95,.66,2.35,'#344954',.35+walk*.19);shape('#665c52',c=>{c.moveTo(1.55,-7.7);c.lineTo(2.9,-7.25);c.lineTo(1.55,-6.95);});oval(.9,-7.75,.16,.16,'#111b22');ctx.restore();};
 worldSlots(d,245*u,916,(x,i)=>{if(rand(i+160)<.18)return;const n=2+Math.floor(rand(i+23)*3);for(let j=0;j<n;j++){const px=x+j*5*u+Math.sin(t*.9+j)*1.4*u,py=edge(px)-1.5*u-(j%2)*2*u;peng(px,py,.04*Math.sin(t*5+j),t*6+j);}const f=((t+i*3.17)%16+16)%16,px=x+26*u,run=7*u,reach=44*u,offset=H*.125,landing=px+run+reach,water=sea(landing)+offset;if(f<3){const xx=px+f/3*run;peng(xx,edge(xx)-3*u*(1-f/3),0,t*6);}else if(f<4.6){const q=(f-3)/1.6,xx=px+run+q*reach,yy=edge(px+run)+(water-edge(px+run))*q*q-5*u*Math.sin(q*Math.PI);peng(xx,yy,Math.min(2.85,q*3.1),0);}else if(f<6){const q=(f-4.6)/1.4;ctx.save();ctx.globalAlpha=1-q;ctx.strokeStyle=v16Shade('#e6f7ff');ctx.lineWidth=u*.6;ctx.beginPath();ctx.ellipse(landing,water,Math.max(.5,q*11*u),Math.max(.3,q*3*u),0,0,Math.PI*2);ctx.stroke();for(let j=0;j<6;j++)oval(landing+(j-2.5)*q*3*u,water-Math.sin(q*Math.PI)*(4+j%3*3)*u,.45*u,.65*u,'#f2fbff');ctx.restore();}});
 // Side/rear three-quarter petrel: distinct long wings, tapered tail, head and bill. Wings are articulated at the shoulder.
 function bird(x,y,z,white,phase){ctx.save();ctx.translate(x,y);ctx.scale(z,z);const f=Math.sin(phase),c=white?'#f3f6f8':'#72685b',shade=white?'#b8cbd7':'#46423e',edge=white?'#d8e4eb':'#544e47';const wing=(far)=>{const sign=far?-1:1,lift=sign*(1.1+f*.84),tip=sign*(2.1+f*1.35);shape(far?shade:c,p=>{p.moveTo(.4,-.12);p.bezierCurveTo(-.2,lift*.75,-1.65,lift*1.25,-3.9,tip);p.quadraticCurveTo(-3.15,tip*.74,-2.1,lift*.55);p.quadraticCurveTo(-1.0,lift*.33,-.85,.28);});};wing(true);shape(shade,p=>{p.moveTo(-2.0,.12);p.lineTo(-1.0,-.45);p.lineTo(-.3,.4);p.lineTo(-2.15,.48);});oval(0,0,1.25,.43,c);wing(false);oval(.96,-.13,.46,.35,white?'#f9faf9':'#9b8c79');shape(white?'#38424b':'#c2b18d',p=>{p.moveTo(1.25,-.25);p.lineTo(1.95,-.07);p.lineTo(1.27,.13);});oval(1.04,-.20,.09,.09,'#1e2730');ctx.restore();}
 const period=W+270*u,wrap=v=>((v%period)+period)%period-135*u;
 const gx=wrap(-travel*.035+period*.28);bird(gx,ground-H*.19+Math.sin(t*.52)*2*u,1.28*u,false,t*.85);
 const fx=wrap(-travel*.075+period*.78);for(let j=0;j<7;j++){const x=fx+(j%4)*8*u+Math.sin(t*.65+j)*2*u;bird(x,edge(x)+cliff*.26+Math.floor(j/4)*5*u+Math.sin(t*.7+j)*2*u,.76*u,true,t*3+j*1.7);}
}

// Australian open shrubland. All features share the terrain surface of their
// own parallax layer. The next, nearer surface naturally occludes their bases.
function outbackMesa047(x,wx,surf,w,h,seed){
 const base=u=>surf(wx+u)+3;
 const profile=[[-1,0],[-.88,.16],[-.68,.30],[-.55,.67],[-.42,.84],[-.28,.94],[.16,1],[.43,.91],[.59,.67],[.70,.40],[.88,.19],[1,0]];
 const top=profile.map(([u,v])=>[x+u*w,base(u*w)-v*h]);
 const bottom=profile.map(([u])=>[x+u*w,base(u*w)+Math.max(3,h*.10)]).reverse();
 const outline=[...top,...bottom];
 poly(outline,'#ad694d');
 ctx.save();ctx.beginPath();outline.forEach(([xx,yy],i)=>i?ctx.lineTo(Math.round(xx),Math.round(yy)):ctx.moveTo(Math.round(xx),Math.round(yy)));ctx.closePath();ctx.clip();
 poly([[x+w*.13,base(0)-h*1.1],[x+w*1.2,base(0)-h*.55],[x+w*1.2,base(0)+h*.2],[x+w*.18,base(0)+h*.2],[x+w*.34,base(0)-h*.48]],'#88503d');
 poly([[x-w,base(0)-h*.12],[x-w*.55,base(0)-h*.72],[x-w*.26,base(0)-h*.99],[x+w*.15,base(0)-h*1.04],[x+w*.02,base(0)-h*.78],[x-w*.46,base(0)-h*.61]],'#cf8a61');
 for(let j=1;j<=7;j++){
  const yy=base(0)-h*j/8,pts=[];
  for(let k=0;k<=12;k++){const u=k/6-1;pts.push([x+u*w,yy+Math.sin(u*5+seed+j)*h*.024+u*h*.04]);}
  line(pts,j%3===0?'#d29167':'#995c45',Math.max(1,h*.018));
 }
 for(let j=0;j<65;j++){
  const xx=x+(rand(seed+j*7)-.5)*w*2,yy=base(0)-rand(seed+j*19+5)*h;
  rect(xx,yy,1+rand(seed+j*11)*w*.025,1,j%3?'#b87550':'#d28e62');
 }
 ctx.restore();
}
function outbackGum047(x,y,h,t,seed){
 const sway=Math.sin(t*.75+seed)*h*.012,top=x+sway;
 const trunk='#9d8769',shade='#665746',lit='#cfb69a';
 poly([[x-h*.055,y],[x+h*.045,y],[top+h*.025,y-h*.51],[top-h*.03,y-h*.77],[top-h*.065,y-h*.64],[x-h*.01,y-h*.38]],shade);
 poly([[x-h*.038,y],[x+h*.006,y],[top-h*.007,y-h*.52],[top-h*.045,y-h*.70],[x-h*.025,y-h*.37]],lit);
 line([[x,y-h*.38],[top-h*.20,y-h*.58],[top-h*.36,y-h*.75]],trunk,Math.max(1,h*.025));
 line([[x,y-h*.48],[top+h*.20,y-h*.66],[top+h*.32,y-h*.83]],lit,Math.max(1,h*.024));
 line([[top,y-h*.61],[top-h*.04,y-h*.89]],trunk,Math.max(1,h*.023));
 for(let j=0;j<6;j++){
  const xx=top+(j-2.5)*h*.113,yy=y-h*(.78+rand(seed+j*13)*.18),rx=h*(.15+rand(seed+j*3)*.05),ry=h*(.11+rand(seed+j*9)*.035);
  crown10(xx,yy,rx,ry,seed+j*11,'#707d55','#9da477','#495e47');
 }
 line([[x-h*.12,y+1],[x+h*.16,y+1]],'#865237',1);
}
function outbackSpinifex047(x,y,h,t,i){
 for(let j=-3;j<=3;j++){
  const dx=j*h*.24+Math.sin(t*.9+i)*h*.035,hh=h*(1-Math.abs(j)*.13);
  line([[x,y],[x+dx*.5,y-hh*.65],[x+dx,y-hh]],j%2?'#c5ab65':'#a8995d',1);
 }
}
function outback047(ground,travel,t){
 const cfg=V16land.osh,u=Math.max(.65,H/340);
 const colors=['#b57e65','#b16b48','#a95839'];
 for(let k=0;k<3;k++){
  const d=travel*cfg.speed[k],ppm=u*(.35+k*.825);
  const surf=v16Surface(ground+H*cfg.y[k],d,H*cfg.amp[k],cfg.seed+k*37,cfg.freq[k],colors[k]);
  if(k===0){
   worldSlots(d,710*u,81,(x,i,wx)=>{
    const w=(115+rand(i+14)*62)*u,h=H*(.075+rand(i+3)*.046);
    outbackMesa047(x,wx,surf,w,h,i*29+81);
   });
  }
  if(k===1){
   // Dry creek follows the surface continuously across the scrolling world.
   const a=[],b=[];
   for(let x=-8;x<=W+8;x+=3){
    const wx=x+d,y=surf(wx)+H*(.055+.012*Math.sin(wx*.009/u)),w=H*(.012+.006*Math.sin(wx*.017/u));
    a.push([x,y]);b.unshift([x,y+w]);
   }
   poly([...a,...b],'#c38d60');line(a,'#d2a273',1);
   worldSlots(d,15*u,922,(x,i,wx)=>{
    const y=surf(wx)+H*(.055+.012*Math.sin(wx*.009/u));
    rect(x,y+H*.006,2+rand(i)*4*u,1,'#a87550');
   });
  }
  // Trees grow in irregular groups, with a higher density along the creek.
  worldSlots(d,(k===0?160:k===1?112:145)*u,601+k*31,(x,i,wx)=>{
   if(rand(i*13+k*71)<(k===0?.42:.27))return;
   const y=surf(wx)+H*(k===1?.053:.023)+2;
   const h=ppm*(7+rand(i*7+9)*7);
   outbackGum047(x,y,h,t,i*17+k);
   if(k===1&&rand(i+60)>.58)outbackGum047(x+h*.68,y+1,h*.58,t,i*17+4);
  });
  worldSlots(d,(k===0?26:17)*u,821+k*19,(x,i,wx)=>{
   const y=surf(wx)+H*(.014+rand(i+53)*.105);
   if(rand(i+8)<.43){
    const h=ppm*(1.6+rand(i+14)*2.5);
    crown10(x,y-h*.38,h*.92,h*.46,i,'#788054','#a3a170','#586346');
   }else outbackSpinifex047(x,y,Math.max(2,ppm*(1.1+rand(i+4)*1.8)),t,i);
  });
  flecks10(surf,d,colors[k],cfg.seed+k*3,Math.max(13,Math.round(19*u)));
 }
}

function v16Biome(b,ground,travel,t){const id=b.id,p=ART[id]||ART.enf,kind=biomeStyle().plants,unit=Math.max(.65,H/340);
 if(id==='sav'&&window.Kilimanjaro){
  const k=window.Kilimanjaro;
  k.scene(ctx,W,H,depth,k.time,v16Scene,reduce,weather206?.wind||0);
  return;
 }
 if(id==='osh'){outback047(ground,travel,t);return;}
 if(id==='snow'){antarctic69(ground,travel,t);return;}if(id==='mix'){MixedForest.draw(ground,travel,t);return;}if(id==='barren'){
  const canyon=window.GrandCanyon;
  if(canyon?.ready())canyon.scene(ctx,W,H,depth,canyon.time,v16Scene);
  else v16Canyon(ground,travel,t);
  return;
 }if(id==='water'){v16Islands(ground,travel,t,p);return;}if(id==='urban'){urban10(ground,travel,t,p);return;}if(id==='crop'||id==='mosaic'){farmland13(ground,travel,t,p,id==='mosaic');return;}
 const cfg=V16land[id]||V16land.mix,n=cfg.y.length,forest=['enf','mix'].includes(id),sav=id==='sav';
 if(['enf','mix','snow'].includes(id))ridge(ground+H*.12,H*(id==='snow'?.42:.33),cfg.seed,p[0],shadeHex(p[0],1.13),id==='snow'||id==='enf'?'#e2edf0':null,travel*.08);
 for(let k=0;k<n;k++){const f=k/(n-1),d=travel*cfg.speed[k],c=p[Math.min(4,1+Math.round(f*3))],ppm=unit*(.35+1.65*f),surf=v16Surface(ground+H*cfg.y[k],d,H*cfg.amp[k],cfg.seed+k*37,cfg.freq[k],c);if(surf(d)>H+H*.45)continue;
  if(forest){const spacing=15*(1+f*.65)*unit;worldSlots(d,Math.max(7,spacing),cfg.seed+k*17,(x,i,wx)=>{const h=ppm*cfg.trees*(.66+rand(i*3+9)*.78),y=surf(wx)+2,typ=id==='enf'?'pine':id==='mix'?(i%3===0?'pine':'mixed'):kind;tree10(x,y,h,typ,t,i,c,k);if(id==='enf'&&v16Scene.kind==='snow'){line([[x,y-h],[x-h*.15,y-h*.73]],'#dce9e9',1);}});
  }else if(sav){worldSlots(d,130*unit*(.8+f*.4),cfg.seed+k*13,(x,i,wx)=>{if(rand(i+19)<.83){const h=ppm*cfg.trees*(.7+rand(i)*.8),y=surf(wx)+2;acacia10(x,y,h,t,i,'#6b7c47');}});}
  if(['osh','grass','sav'].includes(id)){worldSlots(d,(id==='osh'?28:17)*unit,cfg.seed+k*11,(x,i,wx)=>{const y=surf(wx)+2,r=rand(i+11);if(id==='osh'&&r>.6){const h=ppm*(1.4+r*2);crown10(x,y-h*.4,h*1.2,h*.65,i,c,shadeHex(c,1.27),shadeHex(c,.72));}else grass10(x,y,Math.max(2,ppm*(.55+r*1.2)),t,i,shadeHex(c,1.28));});if(id==='osh'&&k===0){worldSlots(d,720*unit,81,(x,i,wx)=>{const y=surf(wx),w=75*unit,h=H*.08;poly([[x-w,y],[x-w*.6,y-h*.65],[x-w*.2,y-h],[x+w*.45,y-h*.87],[x+w,y]],'#a66d50');line([[x-w*.6,y-h*.65],[x-w*.2,y-h],[x+w*.45,y-h*.87]],'#d19770',2);});}}
  if(id==='snow'){worldSlots(d,75*unit,cfg.seed+k,(x,i,wx)=>{const y=surf(wx)+8,h=7+rand(i)*H*.065;poly([[x-20,y],[x-9,y-h],[x+9,y-h*.82],[x+20,y]],'#d9e8ed');poly([[x-9,y-h],[x+9,y-h*.82],[x+20,y],[x+4,y]],'#92b4c4');line([[x-24,y+8],[x-4,y+5],[x+12,y+10]],'#769eaf',1);});}
  if(k===n-1){const period=W+180,ax=((W*.76+t*10-d)%period+period)%period-75,ay=surf(ax+d)+H*.032;if(id==='snow'){for(let j=0;j<3;j++){const xx=ax+j*5,yy=ay+j%2*2;rect(xx,yy-4*ppm,Math.max(1,ppm*1.1),Math.max(2,ppm*2),'#293a49');rect(xx+ppm*.4,yy-3*ppm,Math.max(1,ppm*.55),Math.max(1,ppm*1.5),'#edf2ef');}}else{v16Animal(biomeStyle().animal,ax,ay,ppm,t);if(sav||id==='grass')v16Animal(biomeStyle().animal,ax+30,surf(ax+30+d)+H*.04,ppm,t+.5);}}
  flecks10(surf,d,c,cfg.seed+k*3,Math.max(13,Math.round(19*unit)));v16Feature(id,k,n,surf,d,ppm,t,c);
 }
}
// Near cloud volumes are drawn in two passes, around the actual aircraft plane.
let v164PoseState={until:0,roll:0,pitch:0,yaw:0,heave:0};
function v164Pose(now,still){if(still)return {roll:0,pitch:0,yaw:0,heave:0};const p=v164PoseState;if(now>=p.until){const q=Math.random(),calm=q<.75,strong=q>.95,storm=v16Scene.kind==='storm',r=a=>(Math.random()*2-1)*a;p.until=now+1000*(calm?5+Math.random()*7:2+Math.random()*3);p.roll=r(calm?.012:.025);p.pitch=r(calm?.006:.025);p.yaw=r(calm?.009:.035);p.heave=r(calm?.001:.004);}
 if(!p.bank||now>p.bank+p.span){p.bank=now+8000+Math.random()*22000;p.span=3400+Math.random()*2400;p.angle=(Math.random()<.5?-1:1)*(.16+Math.random()*.09)}
 return {...p,roll:p.roll+.09*Math.sin(now*.00064)+(now<p.bank?0:p.angle*Math.sin(Math.PI*(now-p.bank)/p.span)**2)};}
// Altitude bands are continuous; altitude measured from game ground, not real sea level.
function v17AtmosProfile(h,kind,id){const tropical=['pantanal','sav','water','srilanka'].includes(id),shift=tropical?1200:id==='snow'?-700:0,storm=kind==='storm',top=(storm?14500:10500)+shift,cloudEnd=(storm?17000:13900)+shift,rainEnd=(storm?5700:3700)+shift*.45,snowEnd=7200+shift*.45;return {top,cloudEnd,rainEnd,snowEnd,cover:1-ease((h-(top-2200))/3000),rain:1-ease((h-(rainEnd-1800))/1800),snow:1-ease((h-(snowEnd-2300))/2300),high:ease((h-7500)/2300)*(1-ease((h-(cloudEnd-2000))/2000))};}
// Game-world cloud base (metres AGL): stylised climate profiles, modified by weather.
function v18611CloudBase(id,kind){const bases={sahara:3100,pantanal:710,enf:950,mix:1000,osh:2000,sav:1700,grass:1300,crop:1100,urban:1100,mosaic:1100,snow:400,barren:2200,water:450,srilanka:850,salt:1500,iceland:620,ireland:560,plains:1500,havana:800,alps:2300,santorini:900,wall:1250};const base=bases[id]??1100;return Math.max(180,Math.round(base*({cloudy:1,overcast:.65,rain:.60,storm:.75,snow:.65,fog:.65,clear:1}[kind]??1)));}

// Shared volume pass: intersect the cloud layer, then composite forward mist after the aircraft.
// The same private WebGL context serves the stars, curved atmospheric
// limb, clouds and distant mesas. Units 0..8 belong to clouds and terrain.
function celestialPass(gl,canvas){
 const program=gl.createProgram();
 function attach(kind,code){
  const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s);
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`);
 attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 precision highp int;
 uniform int mode;
 uniform vec2 size;
 uniform vec4 param,light;
 uniform sampler2D atlas;
 out vec4 result;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float cloud(vec2 p){
  float v=0.,a=.52;
  for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.7,1.27,-1.27,1.7)*p+13.;a*=.49;}
  return v;
 }
 void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),uv=p/size;
  if(mode==2){
   float x=(p.x-size.x*.5)/param.z;
   float y=floor(param.x+param.y*sqrt(1.+x*x)+.5);
   float f=p.y/max(1.,y);
   vec3 col=mix(vec3(2,6,23),vec3(13,47,117),smoothstep(.0,.69,f));
   col=mix(col,vec3(36,142,211),smoothstep(.63,.94,f));
   col=mix(col,vec3(177,226,246),smoothstep(.91,1.,f));
   float alpha=param.w*(1.-light.x*.72*(1.-smoothstep(.55,1.,f)));
   if(f>=1.){
    col=mix(vec3(147,193,214),vec3(123,174,202),min(1.,(p.y-y)/(.15*size.y)));
    col=mix(col,light.y>.5?vec3(59,116,158):vec3(68,102,134),smoothstep(.15,1.,(p.y-y)/size.y));
    alpha=param.w*light.z;
   }
   result=vec4(col*(1.-.82*light.x)/255.,alpha);return;
  }
  if(mode==0){
   // Cache the dust rifts and spectral star distribution once per size.
   float x=uv.x,d=uv.y-(.48-.45*x+.054*sin(5.4*x));
   vec2 q=vec2(p.x/size.y,d)*6.;
   float a=cloud(q),b=cloud(q*3.+a*2.),c=cloud(q*7.+b);
   float ridge=d+.13*(a-.5)+.048*(b-.5);
   float core=exp(-19.*(x-.6)*(x-.6));
   float veil=exp(-ridge*ridge*54.)*(.24+.6*core);
   float rift=smoothstep(.002,.037,abs(ridge+.016*sin(19.*x)+.022*(c-.5)));
   float glow=veil*(.1+.9*rift)*pow(max(.0,b*.9+c*.53-.2),2.)*1.9;
   vec3 col=mix(vec3(.27,.51,1.),vec3(.77,.51,.94),smoothstep(.31,.71,a));
   col=mix(col,vec3(1.,.84,.65),core*smoothstep(.38,.75,c));
   float r=hash(p);
   vec3 stars=mix(vec3(.52,.76,1.),vec3(1.,.84,.63),hash(p+17.));
   float lum=smoothstep(.9996-.041*glow,1.,r);
   result=vec4(col*glow+stars*lum*.72,lum);return;
  }
  ivec2 pos=ivec2(floor(gl_FragCoord.xy));
  pos.x+=int(param.z);
  if(pos.x<0||pos.x>=int(size.x)){result=vec4(0);return;}
  vec4 tex=texelFetch(atlas,pos,0);
  float flicker=1.+.16*tex.a*sin(param.w+float(pos.x)*.38);
  result=vec4(tex.rgb*param.x*flicker*(1.-smoothstep(.32,.68,uv.y)),1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const [mode,size,param,light,atlas]=['mode','size','param','light','atlas'].map(n=>gl.getUniformLocation(program,n));
 gl.uniform1i(atlas,9);
 const texture=gl.createTexture();
 gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 let width=0,height=0;
 function run(n){
  gl.uniform1i(mode,n);gl.drawArrays(gl.TRIANGLES,0,3);
  if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Sky pass unavailable');
 }
 return (w,h,target,n,a,b,c,d,night=0,sea=0,ground=0)=>{
  gl.useProgram(program);gl.uniform2f(size,w,h);
  gl.uniform4f(param,a,b,c,d);gl.uniform4f(light,night,sea,ground,0);
  if(n===1&&(w!==width||h!==height)){
   run(0);gl.activeTexture(gl.TEXTURE9);
   gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,w,h,0);
   width=w;height=h;
  }
  run(n);
  target.save();
  try{
   target.globalAlpha=1;
   if(n===1)target.globalCompositeOperation='screen';
   target.drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h);
  }finally{target.restore()}
 };
}

const WindClouds=(()=>{
 const {min,max,round,floor,sqrt,abs,sin,cos}=Math;
 const sat=x=>max(0,min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
 function noise(i){i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296}
 // A periodic 3D field of overlapping, eroded lobes. This is a scalar
 // volume, not a picture. All weather modes sample it in world coordinates.
 // Samples for the sun and the camera use the same extinction function.
 const diameter=12742000;
 let body;
 function bake(){
  const v=new Float32Array(64*64*64);v.fill(-1);
  let seed=4971;
  function rand(){return noise(++seed)}
  for(let j=0;j<1860;j++){
   const x=rand()*64,y=rand()*64,z=rand()*64;
   const r=1.4+4.95*rand()**3,scale=.52/r;
   const reach=1.62*r;
   for(let k=floor(z-reach);k<=z+reach;k++){
    const zz=(z-k)**2;
    for(let a=floor(y-reach);a<=y+reach;a++){
     const yy=zz+(y-a)**2,offset=((k&63)<<12)|((a&63)<<6);
     for(let i=floor(x-reach);i<=x+reach;i++){
      const p=offset+(i&63);
      v[p]=max(v[p],.64-scale*sqrt(yy+(x-i)**2))
     }
    }
   }
  }
  // Duplicate the three boundary planes so trilinear samples need one address.
  body=new Float32Array(65*65*65);
  for(let k=0,p=0;k<=64;k++)for(let j=0;j<=64;j++)for(let i=0;i<=64;i++)
   body[p++]=v[(i&63)+((j&63)<<6)+((k&63)<<12)]-.19
 }
 function puff(x,y,z){
  const i=floor(x),j=floor(y),k=floor(z),p=(i&63)+(j&63)*65+(k&63)*4225;
  const u=x-i,v=y-j,f=z-k,b=body;
  const a=b[p]+u*(b[p+1]-b[p]),d=b[p+65]+u*(b[p+66]-b[p+65]);
  const c=b[p+4225]+u*(b[p+4226]-b[p+4225]),e=b[p+4290]+u*(b[p+4291]-b[p+4290]);
  return (a+v*(d-a))*(1-f)+(c+v*(e-c))*f
 }
 // Small horizontal eddies modulate the coarse field at the boundary.
 const turbulence=Float32Array.from({length:65536},(_,i)=>noise(i+41)-.5);
 function swirl(x,y){
  const i=floor(x),j=floor(y),p=(i+j*323)&65535;
  x-=i;y-=j;
  const q=turbulence;
  return (1-y)*(q[p]*(1-x)+q[(p+1)&65535]*x)+y*(q[(p+323)&65535]*(1-x)+q[(p+324)&65535]*x)
 }
 function cloudSpecs(kind,id,base,pathFloor){
  const tropical=['pantanal','sav','water'].includes(id),polar=id==='snow',dry=['sahara','barren','osh'].includes(id),damp=id==='water'||id==='enf'||polar;
  const shift=tropical?1200:polar?-700:0;
  const midBase=max(base+1750,min(5200,base+2250+shift*.35));
  const highBase=8900+shift*.75,tropopause=11300+shift*1.05;
  const lowBase=max(pathFloor+180,base+220);
  if(kind==='clear')return [
   ...(polar?[]:[{type:'cu',alt:lowBase+30,spreadY:180,prob:dry?.11:tropical?.25:.20,alpha:.93,maxDist:95000}]),
   {type:'ci',alt:highBase+450,spreadY:1300,prob:.24,alpha:.76,maxDist:155000},
   {type:'cc',alt:highBase-400,spreadY:700,prob:.09,alpha:.68,maxDist:140000}
  ];
  if(kind==='cloudy')return [
   {type:'cu',alt:lowBase+40,spreadY:220,prob:polar?.13:dry?.27:.41,alpha:.95,maxDist:125000},
   {type:'sc',alt:lowBase+340,spreadY:260,prob:.34,alpha:.90,maxDist:135000},
   {type:'ac',alt:midBase+350,spreadY:650,prob:.38,alpha:.85,maxDist:155000},
   {type:'ci',alt:highBase+500,spreadY:1200,prob:.32,alpha:.78,maxDist:155000},
   {type:'cc',alt:highBase-350,spreadY:750,prob:.18,alpha:.72,maxDist:145000}
  ];
  if(kind==='overcast')return [
   {type:'st',alt:max(pathFloor+110,base-40),spreadY:160,prob:damp?.36:.14,alpha:.82,maxDist:95000},
   {type:'sc',alt:lowBase+40,spreadY:240,prob:.88,alpha:.96,maxDist:145000},
   {type:'ac',alt:midBase,spreadY:450,prob:.34,alpha:.82,maxDist:155000},
   {type:'as',alt:midBase+1050,spreadY:550,prob:.82,alpha:.88,maxDist:155000},
   {type:'cs',alt:highBase+250,spreadY:950,prob:.55,alpha:.68,maxDist:155000}
  ];
  if(kind==='rain'||kind==='snow'){
   const snow=kind==='snow';
   return [
    {type:'st',alt:max(pathFloor+100,base-90),spreadY:180,prob:.62,alpha:.86,maxDist:110000},
    {type:'ns',alt:max(pathFloor+280,base+420),spreadY:440,prob:.94,alpha:.96,maxDist:155000},
    {type:'as',alt:midBase+750,spreadY:550,prob:.86,alpha:.90,maxDist:155000},
    {type:'cs',alt:highBase+350,spreadY:1050,prob:.58,alpha:.66,maxDist:155000}
   ];
  }
  if(kind==='fog')return [
   {type:'st',alt:max(pathFloor+75,min(540,base*.58)),spreadY:140,prob:.92,alpha:.90,maxDist:115000},
   {type:'sc',alt:max(pathFloor+340,base+620),spreadY:220,prob:.74,alpha:.88,maxDist:130000},
   {type:'ci',alt:highBase+500,spreadY:1200,prob:.26,alpha:.74,maxDist:155000}
  ];
  // storm: dark scud + Cumulus congestus + Altocumulus castellanus + rain shield + Cumulonimbus vertical supercells (base -> broad shaft -> anvil) + cirrus plumes
  return [
   {type:'st',alt:max(pathFloor+90,base-70),spreadY:160,prob:.52,alpha:.86,maxDist:110000},
   {type:'cu',alt:lowBase+200,spreadY:280,prob:.36,alpha:.94,maxDist:135000},
   {type:'ac',alt:midBase+500,spreadY:650,prob:.42,alpha:.86,maxDist:155000},
   {type:'ns',alt:max(pathFloor+360,base+1200),spreadY:700,prob:.65,alpha:.94,maxDist:155000},
   {type:'cbTower',alt:max(pathFloor+240,base+120),topAlt:tropopause,spreadY:650,prob:.46,alpha:.97,maxDist:155000},
   {type:'ci',alt:tropopause+450,spreadY:950,prob:.46,alpha:.78,maxDist:155000}
  ];
 }

 // The weather table supplies the main cloud body and thinner decks. Use
 // angular rays for each distant layer and intersect them in world metres.
 let decks=[],layerMist=0,surface,previousClip,skyPixels,modeKey='';
 function strata(id,kind,base,eye,travel){
  const arid=id==='sahara',mode=arid&&['storm','rain','snow','fog'].includes(kind)?'cloudy':kind;
  const key=id+'/'+mode+'/'+base;
  if(modeKey!==key){
   modeKey=key;
   const floor=id==='barren'?max(1620,base*.8):id==='enf'?max(660,base*.8):max(130,base*.8);
   decks=cloudSpecs(mode,id,base,floor);
   for(const l of decks){
    const k=l.type;
    l.ice=k==='ci'||k==='cc'||k==='cs';
    l.thin=l.ice||k==='ac'||k==='as'||(k==='sc'&&mode==='fog');
    l.span=l.spreadY*(l.ice?.58:1.14);
    l.noise=k==='ci'?.000157:k==='cc'?.00039:k==='ac'?.00032:.00017;
    l.alpha*=k==='ci'?.31:k==='cc'?.38:k==='cs'?.4:k==='as'?.74:.77;
    if(arid)l.alpha*=.38;
   }
  }
  // Low stratus, stratocumulus and nimbostratus coalesce in the same
  // density volume. A thunderhead connects the rain shield to its anvil.
  let low=0,moist=0;
  layerMist=0;
  for(const l of decks){
   if(!l.thin){
    if(l.type==='cbTower')span=max(span,l.topAlt-baseY+1600);
    else low=max(low,l.prob);
    if(l.type==='ns'||l.type==='st')moist+=l.prob;
    continue
   }
   const a=sat(1-abs(eye-l.alt)/l.span);
   if(a>0)layerMist=max(layerMist,a*l.alpha*sheet(l,travel,0));
  }
  if(mode==='clear'&&!low)coverage=-1;
  else if(mode==='clear'||mode==='cloudy')coverage+=(low-(mode==='clear'?.20:.41))*.42;
  else if(!storm&&!foggy)coverage+=.026*(moist-1);
 }
 function sheet(l,X,D){
  const k=l.noise,x=(X+.32*D)*k,z=(D-.32*X)*k;
  const front=swirl(x,z+13.3),knot=swirl(x*2.18+8.34,z*2.18-.36);
  let q=.77*front+.4*knot;
  if(l.type==='ci'){
   const streak=swirl(x*1.7,15*z+2.4*knot);
   q+=.29*streak;
   return smooth(5*(q-.29+.26*l.prob))*(.54+.78*streak)
  }
  if(l.type==='cc'||l.type==='ac'){
   const cell=puff(x*13,z*11,27+front*2);
   q+=cell*.57;
   return smooth(5*(q-.32+.29*l.prob))*sat(.57+cell*1.7)
  }
  return smooth(3.8*(q-.31+.58*l.prob))
 }
 function thinLayers(w,h,mid,f,eye,travel,compatible,repeat,lanes){
  // Store the composite separately: repeated frames must never accumulate
  // another layer of ice cloud over a cached image.
  if(!surface||surface.width!==w||surface.height!==h){
   surface=screen.getContext('2d').createImageData(w,h);
   skyPixels=new Uint32Array(surface.data.buffer);previousClip=new Float32Array(w*h)
  }

  for(let y=0,i=0;y<h;y++){
   const slope=(mid-y-.5)/f;
   for(const l of decks)if(l.thin){
    const dz=l.alt-eye,disc=slope*slope+4*dz/diameter;
    l.ray=disc>0&&(dz>0||slope<0)?(dz>0?2*dz/(slope+sqrt(disc)):2*dz/(slope-sqrt(disc))):-1
   }
   for(let x=0;x<w;x++,i++){
    if(compatible&&!flight.moving&&!refresh[i]&&(repeat||(x+y*3+phase)%lanes!==0)&&previousClip[i]===depthLimit[i])continue;
    previousClip[i]=depthLimit[i];
    const main=rgba[i],A=main>>>24;
    let near=0,far=0,nearTone=0,farTone=0;
    for(const l of decks){
     if(!l.thin)continue;
     const d=l.ray;
     if(!(d>0&&d<l.maxDist&&d<depthLimit[i]&&d<85000+9*eye))continue;
     const closer=eye>l.alt;
     if(A>=250&&(!closer||storm))continue;
     const opacity=(storm?1-A/255:1)*sheet(l,travel+(x+.5-w*.5)*d/f,d)*l.alpha*(1-smooth((d/l.maxDist-.33)*1.5))
       *smooth(d/1600)*smooth(abs(eye-l.alt)/l.span);
     if(opacity<.008)continue;
     const shade=(l.ice?.89:.68)-damp*(closer?.12:.3)+opacity*.20;
     if(closer){nearTone=nearTone*(1-opacity)+opacity*shade;near+=opacity*(1-near)}
     else{farTone=farTone*(1-opacity)+opacity*shade;far+=opacity*(1-far)}
    }
    if(!near&&!far){skyPixels[i]=main;continue}
    const weight=(1-near)*(1-A/255);
    const haze=near+far*weight,opacity=haze+(1-near)*A/255;
    const color=palette[min(127,round(sat((nearTone+farTone*weight)/haze)*24)*5)];
    const u=haze/opacity,v=1-u;
    skyPixels[i]=(round(opacity*255)<<24)|round((color&255)*u+(main&255)*v)|
     (round((color>>8&255)*u+(main>>8&255)*v)<<8)|(round((color>>16&255)*u+(main>>16&255)*v)<<16)
   }
  }
 }

 // Weather-specific vertical profiles. Distances are in metres. The storm
 // core, ragged base and anvil share a light ramp and a single density field.
 // Thickness, feature scale, coverage bias and shading.
 const specs={
  clear:   [1670,640,-.173,.04],
  cloudy:  [3210,810,-.071,.23],
  overcast:[3150,780,.246,.56],
  rain:    [5650,1040,.268,.75],
  storm:   [13100,1570,.18,.87],
  snow:    [4820,930,.258,.59],
  fog:     [395,485,.199,.39]
 };
 let baseY,span,scale,coverage,storm,foggy,damp,windPhase;
 function profile(id,kind,base,t){
  const arid=id==='sahara';
  const mode=arid&&kind!=='clear'?'cloudy':kind;
  storm=mode==='storm';foggy=mode==='fog';
  const p=specs[mode];
  baseY=foggy?-120:base;
  if(id==='barren')baseY=max(foggy?0:1810,baseY);
  if(id==='enf'&&!foggy)baseY=max(685,baseY);
  span=p[0]+(storm?(['pantanal','water','sav'].includes(id)?1550:id==='snow'?-900:0):0);
  scale=1/p[1];coverage=p[2]-(arid?.113:0);
  damp=p[3];windPhase=t*.016;
 }
 function density(x,d,a){
  // Slight directional shear prevents vertical stacks of repeated contours.
  const u=x*scale+.213*d*scale+3.29,v=d*scale-.213*x*scale+4.76;
  const tower=storm?max(0,1-((u-3.8)**2+(v-4.9)**2)*.13):0;
  const p=storm?a*10.7:a*4.35;
  const cell=puff(u+.065*p,v,9+p);
  const cloud=puff(u*2.73+windPhase,v*2.73+7,31+p*2.41);
  const grain=swirl(u*7.1+p*4.1,v*7.1+windPhase*2-p*6.3);
  const rough=cell+.39*cloud+.061*grain;
  const floorEdge=a*(storm?12:5)-.28+.41*cloud+.075*grain;
  const crown=(1-a)*(storm?7:2.9)-.25+.48*cloud+.054*grain;
  let fill=coverage+rough;
  if(storm){
   fill+=.17-.528*smooth((a-.10)*2.9)+.062*smooth((a-.72)*5.7)+tower*.14;
  }else fill-=.34*a*a;
  return min(floorEdge,crown,fill)
 }
 let screen,rgba,depthLimit,volume,mist,veilData,lastLimit,skyCache,phase=0,front=0,elapsed=0,drift=0,pass;
 let prevClock=-1,prevBiome;
 function tick(dt,wind,still){
  if(!still)elapsed+=dt
 }
 function prepare(w,h){
  if(!body)bake();
  if(screen&&screen.width===w&&screen.height===h)return;
  screen=document.createElement('canvas');screen.width=w;screen.height=h;
  volume=screen.getContext('2d').createImageData(w,h);
  rgba=new Uint32Array(volume.data.buffer);depthLimit=new Float32Array(w*h);lastLimit=new Float32Array(w*h);skyCache=null;
  mist=document.createElement('canvas');mist.width=Math.ceil(w*.5);mist.height=Math.ceil(h*.5);
  veilData=mist.getContext('2d').createImageData(mist.width,mist.height)
 }
 // Find the nearest blocking ridge for each ray. Terrain snapshots include
 // tree tops and roofs. They use the dimensions of the map, not of the overlay.
 let clipTop;
 // Send cumulative terrain silhouettes instead of a full depth image.
 // The first ridge above a pixel is its nearest occluder.
 let ridges,nearRidge,ridgeCount;
 function packRidges(terrain,w,h,far){
  const last=terrain?.cloudEdge?terrain.cloudBand(far):-1;
  if(!ridges||ridges.length<w*Math.max(1,last+1)*2)ridges=new Float32Array(w*Math.max(1,last+1)*2);
  if(!nearRidge||nearRidge.length!==w)nearRidge=new Int32Array(w);
  nearRidge.fill(h);ridgeCount=0;
  for(let b=0;b<=last;b++){
   const slice=terrain.cloudEdge(b);
   if(!slice?.line)continue;
   const {line,height,range}=slice,ratio=line.length/w,sy=h/height;
   for(let x=0;x<w;x++){
    const i=(ridgeCount*w+x)*2;
    const top=max(0,floor(line[floor((x+.5)*ratio)]*sy));
    ridges[i]=min(ridgeCount?ridges[i-2*w]:h,top);
    ridges[i+1]=range;
    if(range<4800)nearRidge[x]=ridges[i];
   }
   ridgeCount++;
  }
 }
 function block(terrain,w,h,far){
  depthLimit.fill(Infinity);
  if(!terrain?.cloudEdge)return;
  const last=terrain.cloudBand(far);
  if(!clipTop||clipTop.length!==w)clipTop=new Int32Array(w);
  clipTop.fill(h);
  for(let b=0;b<=last;b++){
   const slice=terrain.cloudEdge(b);
   if(!slice?.line)continue;
   const {line,height,range}=slice;
   const ratio=line.length/w,sy=h/height;
   for(let x=0;x<w;x++){
    const top=max(0,floor(line[floor((x+.5)*ratio)]*sy));
    if(top>=clipTop[x])continue;
    const stop=clipTop[x]*w+x;
    for(let j=top*w+x;j<stop;j+=w)depthLimit[j]=range;
    clipTop[x]=top
   }
  }
 }
 const palette=new Uint32Array(128);
 function lightRamp(night,warm){
  const darkness=damp;
  for(let i=0;i<128;i++){
   const q=i/127;
   const r=79-51*darkness+(203+4*darkness)*q;
   const g=105-68*darkness+(178+21*darkness)*q;
   const b=139-76*darkness+(141+40*darkness)*q;
   const ember=warm*(1-darkness*.78)*(1-night)*Math.sin(q*Math.PI);
   palette[i]=min(255,round((r+warm*58*q+ember*94)*(1-.855*night)))|
    (min(255,round((g-warm*19+ember*17)*(1-.802*night)))<<8)|
    (min(255,round((b-warm*55*q-ember*22)*(1-.7*night)))<<16)
  }
 }
 // History stores original ray hits. Reproject from the last sample,
 // never recursively from a resampled pixel. Only the clouds scale down.
 let hits,history,sourceY,refresh,flight;
 // This canvas is disposable. Never make the game/display canvas a GL surface.
 let gpu,backend='untried';
 function disableGPU(reason){
  if(backend==='cpu')return;
  backend='cpu';gpu=null;skyCache=null;
  console.warn('WindClouds: CPU fallback',reason)
 }
 function ensureGPU(){
    if(backend==='untried'){
     if(new URLSearchParams(location.search).get('clouds')==='cpu')backend='cpu';
     else{if(!body)bake();gpu=newGPU();backend='webgl2'}
    }
 }
 function newGPU(){
  const canvas=document.createElement('canvas');
  canvas.addEventListener('webglcontextlost',()=>disableGPU('context lost'));
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
  if(!gl)throw Error('WebGL2 unavailable');
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  if(info&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))throw Error('software GL');
  const program=gl.createProgram();
  function compile(type,src){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  compile(gl.VERTEX_SHADER,`#version 300 es
  void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`);
  compile(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  precision highp int;
  uniform highp sampler3D field;
  uniform highp sampler2D limits,noiseTex,ramp;
  uniform int ridgesN;
  uniform vec4 cam,weather,air,layer[8];
  uniform vec2 pos;
  uniform int count;
  out vec4 frag;
  const float diam=12742000.;
  float sat(float a){return clamp(a,0.,1.);}
  float sm(float x){return smoothstep(0.,1.,x);}
  float noiseAt(int i){return texelFetch(noiseTex,ivec2(i&255,(i>>8)&255),0).r;}
  float swirl(float x,float y){
   int i=int(floor(x))+323*int(floor(y));
   return mix(mix(noiseAt(i),noiseAt(i+1),fract(x)),mix(noiseAt(i+323),noiseAt(i+324),fract(x)),fract(y));
  }
  float puff(float x,float y,float z){return textureLod(field,(vec3(x,y,z)+.5)/64.,0.).r*2.-1.25;}
  float density(float x,float d,float a){
   float u=(x+.213*d)*weather.z+3.29,v=(d-.213*x)*weather.z+4.76;
   bool storm=air.x>0.;
   float p=a*(storm?10.7:4.35);
   float c=puff(u+.065*p,v,9.+p),b=puff(u*2.73+air.y,v*2.73+7.,31.+p*2.41);
   float g=swirl(u*7.1+p*4.1,v*7.1+2.*air.y-p*6.3);
   float q=weather.w+c+.39*b+.061*g;
   vec2 r=vec2(u-3.8,v-4.9);
   q+=storm?.17-.528*sm((a-.10)*2.9)+.062*sm((a-.72)*5.7)+.14*max(0.,1.-dot(r,r)*.13):-.34*a*a;
   return min(q,min(a*(storm?12.:5.)-.28+.41*b+.075*g,(1.-a)*(storm?7.:2.9)-.25+.48*b+.054*g));
  }
  vec3 colour(float q){return texelFetch(ramp,ivec2(int(round(sat(q)*24.))*5,0),0).rgb;}
  vec4 volume(float m,float s,float endD){
   float eye=pos.x,base=weather.x,span=weather.y,delta=1./weather.z;
   float upper=base+span*1.045,lower=base-span*.035;
   float disc=m*m+4.*(upper-eye)/diam;
   if(disc<=0.||(m>=0.&&eye>=upper)||weather.w<=-1.)return vec4(0.);
   float start=eye>upper?2.*(eye-upper)/(-m+sqrt(disc)):0.;
   if(eye<lower)start=2.*(lower-eye)/(m+sqrt(m*m+4.*(lower-eye)/diam));
   if(m<0.&&m*m>4.*eye/diam)endD=min(endD,2.*eye/(-m+sqrt(m*m-4.*eye/diam)));
   endD=min(endD,min(max(31500.,eye*5.7+27800.),(sqrt(disc)-m)*diam*.5));
   if(start>=endD)return vec4(0.);
   float stepD=max(delta*.41,eye*.026),d=floor(start/stepD)*stepD,curve=(1.+s*s)/diam;
   float light=0.,dist=0.,through=1.;
   for(int i=0;i<320;i++){
    if(d>=endD||through<.028)break;
    float D=d+stepD*.5,h=eye+D*(m+D*curve),a=(h-base)/span,X=pos.y+D*s;
    if((a<-.035&&m+2.*D*curve<0.)||(a>1.045&&m+2.*D*curve>0.))break;
    float q=density(X,D,a);
    if(q>0.){
     float tau=min(1.,q*28.)*min(stepD,endD-d)/(delta*.06);
     float take=through*(tau>3.4?1.:1.-1./(1.+tau+tau*tau*.5));
     float b=density(X-delta*.71,D-delta*.31,a+delta/span*.24);
     float direct=sat(.16+3.45*(q-b)-1.7*max(0.,b));
     float l=.16+.42*sat(a)+.51*direct+.065*sat(1.-4.*q)-.19*air.z
      +.069*swirl((X+.07*D)*.018,(h-.23*D)*.021)
      +air.z*(1.-sm(a*4.))*(.097+.19*swirl((X+.24*D)*.00082,D*.00081));
     light+=take*l;dist+=take*D;through-=take;
    }
    d+=stepD;
   }
   if(through>.997)return vec4(0.);
   float mass=1.-through,fade=sm((dist/mass-5100.)/(23200.+eye*4.));
   float tone=mix(sat(light/mass),.51-.15*air.z,fade*.67);
   return vec4(colour(mix(tone,.254,air.w*.72)),mass*(1.-.96*fade));
  }
  void main(){
   vec2 xy=vec2(gl_FragCoord.x,cam.y-gl_FragCoord.y);
   float m=(cam.z-xy.y)/cam.w,s=(xy.x-cam.x*.5)/cam.w;
   int lo=0,hi=ridgesN;
   ivec2 cell=ivec2(xy);
   while(lo<hi){
    int mid=(lo+hi)/2;
    if(texelFetch(limits,ivec2(cell.x,mid),0).r<=float(cell.y))hi=mid;
    else lo=mid+1;
   }
   float limit=85000.+9.*pos.x;
   if(lo<ridgesN)limit=min(limit,texelFetch(limits,ivec2(cell.x,lo),0).g);
   vec4 result=volume(m,s,limit);
   vec2 fore=vec2(0.),back=vec2(0.);
   for(int i=0;i<4;i++){
    if(i>=count)break;
    vec4 l=layer[i*2],k=layer[i*2+1];
    float dz=l.x-pos.x,disc=m*m+4.*dz/diam;
    if(disc<=0.||(dz<=0.&&m>=0.))continue;
    float d=2.*dz/(m+(dz>0.?1.:-1.)*sqrt(disc));
    if(d<=0.||d>=min(limit,l.w))continue;
    float X=pos.y+s*d,x=(X+.32*d)*k.x,z=(d-.32*X)*k.x;
    float a=swirl(x,z+13.3),b=swirl(x*2.18+8.34,z*2.18-.36),q=.77*a+.4*b;
    if(k.y==1.){
     float r=swirl(x*1.7,15.*z+2.4*b);
     q=sm(5.*(q+.29*r-.29+.26*k.z))*(.54+.78*r);
    }else if(k.y==2.){
     float c=puff(x*13.,z*11.,27.+a*2.);
     q=sm(5.*(q+c*.57-.32+.29*k.z))*sat(.57+c*1.7);
    }else q=sm(3.8*(q-.31+.58*k.z));
    float op=(1.-air.x*result.a)*q*l.z*(1.-sm((d/l.w-.33)*1.5))*sm(d/1600.)*sm(abs(dz)/l.y);
    vec2 ink=vec2(k.w-air.z*(dz<0.?.12:.3)+op*.2,1.);
    if(dz<0.)fore=mix(fore,ink,op);else back=mix(back,ink,op);
   }
   vec2 haze=fore+back*(1.-fore.y)*(1.-result.a);
   float w=result.a*(1.-fore.y);
   frag=vec4((colour(haze.x/max(haze.y,.00001))*haze.y+w*result.rgb)/max(w+haze.y,.00001),w+haze.y);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=name=>gl.getUniformLocation(program,name);
  function texture(n,name,target=gl.TEXTURE_2D){
   gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(target,gl.createTexture());
   for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(target,param,n===0?gl.LINEAR:gl.NEAREST);
   gl.uniform1i(loc(name),n)
  }
  const ridgeLoc=loc('ridgesN');
  const vox=new Uint8Array(64**3);
  for(let i=0;i<vox.length;i++)vox[i]=round((body[(i&63)+65*((i>>6)&63)+4225*(i>>12)]+1.25)*127.5);
  texture(0,'field',gl.TEXTURE_3D);
  gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,vox);
  texture(1,'noiseTex');gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,256,256,0,gl.RED,gl.FLOAT,turbulence);
  texture(2,'ramp');texture(3,'limits');
  const u=['cam','weather','air','pos','count','layer[0]'].map(loc),data=new Float32Array(32);
  // Keep the backing store large enough for both passes without reallocating every frame.
  function viewport(w,h){
   if(canvas.width<w)canvas.width=w;
   if(canvas.height<h)canvas.height=h;
   gl.viewport(0,0,w,h)
  }
  const passes=new Map();
  render.terrain=(factory,w,h,...args)=>{
   if(gl.isContextLost())throw Error('context lost');
   viewport(w,h);
   try{
    if(!passes.has(factory))passes.set(factory,factory(gl,canvas));
    passes.get(factory)(w,h,...args);
    return true
   }finally{gl.useProgram(program)}
  };
  return render;
  function render(w,h,mid,f,eye,travel,immersion){
   if(gl.isContextLost())throw Error('context lost');
   viewport(w,h);gl.useProgram(program)
   gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(palette.buffer));
   gl.activeTexture(gl.TEXTURE3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,w,max(1,ridgeCount),0,gl.RG,gl.FLOAT,ridges);
   gl.uniform1i(ridgeLoc,ridgeCount);
   gl.uniform4f(u[0],w,h,mid,f);gl.uniform4f(u[1],baseY,span,scale,coverage);
   gl.uniform4f(u[2],+storm,windPhase,damp,immersion);gl.uniform2f(u[3],eye,travel);
   let n=0;
   for(const l of decks)if(l.thin&&n<4)data.set([l.alt,l.span,l.alpha,l.maxDist,l.noise,l.type==='ci'?1:['cc','ac'].includes(l.type)?2:0,l.prob,l.ice?.89:.68],8*n++);
   gl.uniform1i(u[4],n);gl.uniform4fv(u[5],data);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL draw failed');
   return canvas
  }
 }
 function march(w,h,mid,f,eye,travel,far,night,warm,id,kind,time){
  // During level flight the far field moves by less than a pixel over
  // several frames. Refresh interleaved rays and all changing silhouettes.
  const cached=skyCache;
  const key=[id,kind,f,round(mid*2),flight.moving,round(warm*20),round(night*20)].join('/');
  const dz=cached?eye-cached.eye:0;
  const compatible=cached&&key===cached.key&&time>=cached.time&&time-cached.time<.15&&abs(travel-cached.x)<8&&abs(dz)<95;
  const repeat=compatible&&cached.time===time&&cached.x===travel&&!dz;
  if(!hits||hits.length!==w*h){
   hits=new Float32Array(w*h);history=new Uint32Array(w*h);
   sourceY=new Float32Array(w*h);refresh=new Uint8Array(w*h)
  }
  const lanes=compatible?(flight.moving?abs(dz)>38?2:4:8):1;
  if(!compatible){rgba.fill(0);history.fill(0);hits.fill(0);phase=0}
  else if(!repeat)phase=(phase+1)&1023;
  skyCache={time,key,x:travel,eye};
  // A changed camera pitch invalidates the old projection.
  const camera=eye;
  refresh.fill(0);
  const y0=baseY-span*.035,y1=baseY+span*1.045;
  const inv=1/span,delta=1/scale,extinction=delta*.06;
  lightRamp(night,warm);
  const maxDepth=max(31500,eye*5.7+27800);
  const width=w*.5,baseStep=max(delta*.41,eye*.026),seaDip=4*eye/diameter;
  // The density sampled at the player drives the near mist and wing wake.
  const layer=(eye-baseY)*inv;
  const here=layer<-.04||layer>1.05?-1:density(travel,0,layer);
  const immersion=smooth((here+.09)*3.04);
  const fringe=max(layerMist,immersion,.64*smooth((here+.24)*4.6),
    foggy?.52*(1-smooth(eye/560)):0);
  for(let y=0;y<h;y++){
   if(compatible&&flight.moving){
    rgba.fill(0,y*w,(y+1)*w);
   }
   const m=(mid-y-.5)/f;
   // Intersect with the curved upper boundary. Skip empty sky and ground.
   const disc=m*m+4*(y1-eye)/diameter;
   if(disc<0||m>=0&&eye>=y1)continue;
   const start=eye>y1?2*(eye-y1)/(-m+sqrt(disc)):0;
   const ground=m<0&&m*m>seaDip?2*eye/(-m+sqrt(m*m-seaDip)):far;
   const end=min(far,ground,maxDepth,(sqrt(disc)-m)*diameter*.5);
   if(start>=end)continue;
   const lo=eye<y0?2*(y0-eye)/(m+sqrt(m*m+4*(y0-eye)/diameter)):0;
   const first=max(0,start,lo);
   if(first>=end)continue;
   for(let x=0,i=y*w;x<w;x++,i++){
    const slope=(x+.5-width)/f,curve=(1+slope*slope)/diameter;
    const finish=min(end,depthLimit[i]);
    if(compatible&&lastLimit[i]===depthLimit[i]&&(repeat||(x+(flight.moving?0:3*y)+phase)%lanes!==0)){
     if(!flight.moving)continue;
     const shift=camera-sourceY[i],range=hits[i]||max(2200,abs(eye-baseY)*2);
     const row=y-round(shift*f/max(1100,range)),p=row*w+x;
     if(row>=0&&row<h&&abs(camera-sourceY[p])<180&&abs(shift)<180&&abs(shift)*f<range*3&&lastLimit[p]===depthLimit[i]&&(!hits[p]||hits[p]<finish)){
      rgba[i]=history[p];continue
     }
    }
    sourceY[i]=camera;history[i]=0;hits[i]=0;refresh[i]=1;
    lastLimit[i]=depthLimit[i];rgba[i]=0;
    if(first>=finish||coverage<=-1)continue;
    let light=0,through=1,rangeSum=0;
    let d=floor(first/baseStep)*baseStep;
    while(d<finish){
     const step=baseStep*(flight.moving&&d>32000?2:flight.moving&&d>16500?1.5:1);
     const segment=min(step,finish-d),D=d+step*.5;
     const altitude=eye+D*(m+D*curve),a=(altitude-baseY)*inv;
     if(a<-.035&&m+D*curve*2<0)break;
     if(a>1.045&&m+D*curve*2>0)break;
     const X=travel+D*slope;
     const q=density(X,D,a);
     if(q>0){
      const depth=min(1,q*28);
      const tau=depth*segment/extinction;
      const take=through*(tau>3.4?1:1-1/(1+tau+tau*tau*.5));
      const above=density(X-delta*.71,D-delta*.31,a+delta*inv*.24);
      const direct=sat(.16+3.45*(q-above)-1.7*max(0,above));
      const rim=sat(1-q*4);
      const high=sat(a);
      const detail=swirl((X+.07*D)*.018,(altitude-.23*D)*.021);
      const under=damp*(1-smooth(high*4));
      const roll=swirl((X+.24*D)*.00082,D*.00081);
      const illumination=.16+.42*high+.51*direct+.065*rim-.19*damp+detail*.069+under*(.097+.19*roll);
      light+=take*illumination;rangeSum+=take*D;
      through-=take;
      if(through<.028)break
     }
     d+=step
    }
    if(through>.997)continue;
    const mass=1-through,range=rangeSum/mass;
    const distance=smooth((range-5100)/(23200+eye*4));
    const brightness=sat(light/mass);
    const tone=brightness+(.51-.15*damp-brightness)*distance*.67;
    const opacity=mass*(1-.96*distance)*(1-smooth((range-far*.54)/(far*.46)));
    const level=tone+(0.254-tone)*immersion*.72;
    const index=max(0,min(126,round(level*24)*5));
    hits[i]=range;history[i]=rgba[i]=palette[index]|(round(255*opacity)<<24)
   }
  }
  thinLayers(w,h,mid,f,eye,travel,compatible,repeat,lanes);
  return fringe
 }
 function draw(g,w,h,z,s,id,time,wind,viewer=false){
  const extra=window.Horizons043?.[id],plains=id==='grass'&&window.Steppe,sav=id==='sav'&&window.Kilimanjaro,sea=id==='water',prov=id==='crop',city=id==='urban',canyon=id==='barren',enf=id==='enf'&&window.EvergreenForest?.ready(),lanka=id==='srilanka'&&window.SriLanka;
  const near=sea?Maldives.close(z):prov&&window.Valleys?Valleys.close(z):city&&window.Tokio048?Tokio048.close(z):enf?EvergreenForest.close(z):0;
  const focus=WindWorld.lens(w,h);
  const canyonMid=.534-.26*smooth(z/1750),canyonBlend=smooth((z-800)/1600);
  const mid=extra?h*extra.midAt(z):plains?h*plains.midAt(z):sav?h*sav.midAt(z):lanka?h*lanka.midAt(z):canyon?h*(canyonMid+canyonBlend*(.25-canyonMid)):h*(.25+(sea?.30:prov?.22:city?.17:enf?.21:0)*near);
  const eye=extra?extra.cameraEye(z):plains?plains.cameraEye(z):sav?sav.cameraEye(z):lanka?lanka.cameraEye(z):enf&&EvergreenForest.cameraEye?EvergreenForest.cameraEye(z,time,viewer):max(1.5,z+1.5),horizon=mid+focus*sqrt(eye/3185500);
  const kind=['clear','cloudy','overcast','rain','storm','fog','snow'].includes(s.kind)?s.kind:'clear';
  const night=s.night||0,warm=max(s.dawn||0,s.dusk||0);
  const base=v18611CloudBase(id,kind);
  const clock=sea||prov||city||canyon||sav||enf||extra||plains||lanka?time:elapsed;
  const windX=-min(90,max(0,Number(wind)||0))*sin((weather206?.direction??270)*Math.PI/180)/3.6;
  if(!viewer){
   if(prevBiome!==id||clock<=0||clock<prevClock||clock-prevClock>.35)drift=clock*windX;
   else drift+=(clock-prevClock)*windX;
   prevClock=clock;prevBiome=id
  }
  const travel=clock*100/3.6-(viewer?clock*windX:drift);

  g.save();g.imageSmoothingEnabled=false;
  const high=smooth((z-4200)/15000);
  if(high){
   // One shared limb for the atmosphere and surface, grouped by pixel row.
   const dip=horizon-mid;
   const limb=x=>round(mid+dip*sqrt(1+((x-w/2)/focus)**2));
   const tone=(r,b,c)=>'rgb('+[r,b,c].map(v=>round(v*(1-.82*night))).join(',')+')';
   const groundOpacity=prov||city||sea||canyon||id==='sav'||enf||extra||plains||lanka?.14:1;
   const hardwareSky=skyPass(w,h,g,2,mid,dip,focus,high,night,+sea,groundOpacity);
   g.globalAlpha=high;
   if(!hardwareSky)for(let x=0,end;x<w;x=end){
    const y=limb(x);
    for(end=x+1;end<w&&limb(end)===y;end++){}
    const sky=g.createLinearGradient(0,y-horizon,0,y);
    sky.addColorStop(0,tone(3,12,37));sky.addColorStop(.66,tone(16,52,113));
    sky.addColorStop(.91,tone(50,136,190));sky.addColorStop(1,tone(162,207,225));
    g.globalAlpha=high*(1-night*.65);g.fillStyle=sky;g.fillRect(x,0,end-x,y);g.globalAlpha=high;
    const earth=g.createLinearGradient(0,y,0,h);
    earth.addColorStop(0,tone(147,193,214));earth.addColorStop(.15,tone(123,174,202));
    earth.addColorStop(1,sea?tone(59,116,158):tone(68,102,134));
    g.fillStyle=earth;if(prov||city||sea||canyon||id==='sav'||enf||extra||plains||lanka)g.globalAlpha=high*.14;g.fillRect(x,y,end-x,h-y);g.globalAlpha=high
   }
  }
  const terrain=extra||plains||sav||lanka||(prov?window.Valleys:city?window.Tokio048:enf?window.EvergreenForest:null);
  profile(id,kind,base,time);
  strata(id,kind,base,eye,travel);
  const far=min(430000,85000+9*eye);
  const delta=flight&&flight.id===id?abs(eye-flight.eye):0;
  const moving=delta>.05&&delta<450;
  const hold=moving?4:flight?.id===id&&delta<450&&time>flight.time?max(0,flight.hold-1):0;
  flight={id,eye,time,hold,moving:hold>0};

  const Hc=180,Wc=max(1,min(480,round(Hc*w/h)));
  prepare(Wc,Hc);
  let packed=false;
  const fy=focus*Hc/h,cy=mid*Hc/h;
  let crossing;
  g.globalAlpha=1;
  if(backend!=='cpu'&&typeof WebGL2RenderingContext!=='undefined'){
   try{
    ensureGPU();
    if(gpu){
     lightRamp(night,warm);
     const a=(eye-baseY)/span,here=a<-.04||a>1.05?-1:density(travel,0,a);
     const immersion=smooth((here+.09)*3.04);
     packRidges(terrain,Wc,Hc,far);
     const image=gpu(Wc,Hc,cy,fy,eye,travel,immersion);
     g.drawImage(image,0,image.height-Hc,Wc,Hc,0,0,w,h);
     packed=true;
     crossing=max(layerMist,immersion,.64*smooth((here+.24)*4.6),foggy?.52*(1-smooth(eye/560)):0)
    }
   }catch(error){disableGPU(error)}
  }
  if(crossing===undefined){
   block(terrain,Wc,Hc,far);
   crossing=march(Wc,Hc,cy,fy,eye,travel,far,night,warm,id,kind,time);
   screen.getContext('2d').putImageData(surface,0,0);
   g.drawImage(screen,0,0,w,h)
  }
  // Wind-slanted distant precipitation belongs below the active cloud deck.
  if((kind==='storm'||kind==='rain'||kind==='snow')&&id!=='sahara'&&eye<baseY+300){
   const alpha=(1-smooth((eye-baseY+60)/360))*(kind==='storm'?.48:.32);
   const lean=-sin((weather206?.direction??270)*Math.PI/180)*min(.57,(wind||0)*.009);
   const Wm=mist.width,Hm=mist.height,buf=veilData.data;
   const baseRow=(mid/h+(eye-baseY)*focus/(h*6100))*Hm;
   const floorRow=(mid/h+eye*focus/(h*6100))*Hm;
   buf.fill(0);
   for(let j=max(0,floor(baseRow-9));j<min(Hm,floorRow+3);j++){
    const end=smooth((j-baseRow+9)/10)*(1-smooth((j-floorRow+3)/6));
    for(let i=0;i<Wm;i++){
     if(packed?min(Hc-1,j*2)>=nearRidge[min(Wc-1,i*2)]:depthLimit[min(Hc-1,j*2)*Wc+min(Wc-1,i*2)]<4800)continue;
     const u=travel*.039+i-(j-floorRow)*lean;
     const q=sat(.32+swirl(u*.034,3)+.27*swirl(u*.34,4+time*.25));
     const p=(j*Wm+i)*4;
     buf[p]=102*(1-night*.8);buf[p+1]=127*(1-night*.78);buf[p+2]=148*(1-night*.74);buf[p+3]=255*q*end*alpha
    }
   }
   mist.getContext('2d').putImageData(veilData,0,0);g.drawImage(mist,0,0,w,h)
  }
  g.restore();
  if(!viewer)front=crossing;
  pass={travel,eye,damp,night,warm};
  return crossing
 }
 function veil(g,w,h,a=front){
  if(!pass||a<=.003)return;
  const {travel,eye,damp,night,warm}=pass;
  const W=mist.width,H=mist.height,buf=veilData.data;
  for(let j=0,o=0;j<H;j++)for(let i=0;i<W;i++,o+=4){
   const u=i/W,v=j/H;
   const n=swirl(3.7*u+travel*.011,v*4+eye*.005)
    +.57*swirl(u*8.4+travel*.028,v*8+eye*.012)+.26*swirl(u*20+travel*.063,v*19);
   const glow=round((n*.6+.4-v*.32)*17)*3;
   buf[o]=(185-95*damp+glow+warm*26)*(1-night*.83);
   buf[o+1]=(209-98*damp+glow)*(1-night*.79);
   buf[o+2]=(226-93*damp+glow-warm*18)*(1-night*.72);
   buf[o+3]=255*a*sat(.44+n*.48)
  }
  mist.getContext('2d').putImageData(veilData,0,0);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(mist,0,0,w,h);g.restore()
 }
 let terrainDisabled=false;
 function terrain(...args){
  if(!gpu||terrainDisabled)return false;
  try{return gpu.terrain(...args)}
  catch(err){
   terrainDisabled=true;
   console.warn('Terrain: Canvas fallback',err);
   return false
  }
 }
 let skyFailed=false;
 function skyPass(...args){
  if(skyFailed||backend==='cpu'||typeof WebGL2RenderingContext==='undefined')return false;
  try{ensureGPU()}catch(err){disableGPU(err);return false}
  try{return gpu?gpu.terrain(celestialPass,...args):false}
  catch(err){skyFailed=true;console.warn('Sky: Canvas fallback',err);return false}
 }
 return {draw,tick,veil,terrain,skyPass,density:()=>front,get backend(){return backend}}
})();
function v164CloudFront(){WindClouds.veil(ctx,W,H)}
function v164Density(){return WindClouds.density()}
function v176Crescent(x,y,r){const radius=Math.max(3,Math.round(r)),offset=radius*.48,inner=radius*.94;for(let j=-radius;j<=radius;j++){let outer=Math.sqrt(Math.max(0,radius*radius-j*j)),left=-outer,right=outer,dy=j+radius*.13;if(Math.abs(dy)<inner){const q=Math.sqrt(inner*inner-dy*dy),a=offset-q,b=offset+q;if(a>left)rect(x+left,y+j,Math.min(right,a)-left,1,'#e6e9da');if(b<right)rect(x+Math.max(left,b),y+j,right-Math.max(left,b),1,'#e6e9da');}else if(right>left)rect(x+left,y+j,right-left,1,'#e6e9da');}}
const lightPoll206={urban:.88,crop:.26,mosaic:.20,mix:.22,water:.09,osh:.05,enf:.07,pantanal:.07,sav:.03,grass:.02,barren:.02,sahara:.01,snow:.01,salt:.01,iceland:.03,ireland:.05,plains:.03,havana:.55,alps:.08,santorini:.18,wall:.04};
const bayer4x4_206=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
let milkyCache206=null,milkyKey206='',starCache206=null;
function hash2d206(x,y,seed=0){
 const h=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453123;
 return h-Math.floor(h);
}
function smoothNoise206(x,y,seed=0){
 const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
 const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 const a=hash2d206(xi,yi,seed),b=hash2d206(xi+1,yi,seed);
 const c=hash2d206(xi,yi+1,seed),d=hash2d206(xi+1,yi+1,seed);
 return (a+(b-a)*u)+(c-a+(a-b-c+d)*u)*v;
}
function fbm206(x,y,seed=0){
 return smoothNoise206(x,y,seed)*.52+smoothNoise206(x*2.07,y*2.07,seed+13)*.28+smoothNoise206(x*4.13,y*4.13,seed+29)*.13+smoothNoise206(x*8.21,y*8.21,seed+47)*.07;
}
function smoothstep206(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
function getMilkyWay206(w,h){
 // Keep exact viewport aspect ratio so every nebula pixel & star cluster stays square.
 const scale=Math.max(1,Math.ceil(Math.max(w/520,h/260)));
 const mw=Math.max(160,Math.round(w*1.08/scale));
 const mh=Math.max(96,Math.round(h*.84/scale));
 const key=mw+'x'+mh;
 if(milkyCache206&&milkyKey206===key)return milkyCache206;
 const cv=document.createElement('canvas');
 cv.width=mw;cv.height=mh;
 const g=cv.getContext('2d'),img=g.createImageData(mw,mh),d=img.data;
 const aspect=mw/Math.max(1,mh);
 for(let y=0;y<mh;y++){
  const v=y/mh;
  for(let x=0;x<mw;x++){
   const u=x/mw;
   // Graceful high galactic arc sweeping across the upper sky vault (never plunges awkwardly out of the horizon).
   const axis=.56-u*.53+.054*Math.sin(5.4*u);
   const sx=u*aspect*.62;
   const sy=v*.62;
   // Gentle domain warp so nebula clouds feel organic and filamentous instead of straight stripes.
   const wx=fbm206(sx*2.8,sy*2.8,5)-.5;
   const wy=fbm206(sx*2.8+4.3,sy*2.8-2.1,17)-.5;
   const dist=(v-axis)+wy*.085;
   const widthEnv=.094+.026*Math.sin(u*5.1+.7);
   const band=Math.exp(-(dist*dist)/(2*widthEnv*widthEnv));
   // Subtle secondary outer star-veil halo.
   const haloEnv=Math.exp(-(dist*dist)/(2*(widthEnv*1.9)*(widthEnv*1.9)))*.45;
   // Soft core brightening subtly off-center-right.
   const coreDist=(u-.64)/0.28;
   const coreBoost=Math.exp(-(coreDist*coreDist))*Math.exp(-(dist*dist)/(2*.085*.085));
   // Multi-scale star-cloud structure (sampled in isotropic coordinates so clouds never stretch horizontally!).
   const clouds=fbm206(sx*5.4+wx*1.6,sy*5.4+wy*1.6,31);
   const wisps=fbm206(sx*10.2-wy*1.2,sy*10.2+wx*1.2,59);
   // Broken dark dust rifts meandering delicately through the galactic plane.
   const riftWave=dist+.018*Math.sin(u*11.5+wx*5.2)-.008;
   const riftMask=Math.exp(-(riftWave*riftWave)/(2*.024*.024));
   const riftBreak=smoothstep206(.34,.74,fbm206(sx*6.8+1.3,sy*6.8-0.9,73));
   const rift2Wave=dist-.032+.014*Math.cos(u*14.0+wy*4.4);
   const rift2Mask=Math.exp(-(rift2Wave*rift2Wave)/(2*.015*.015))*smoothstep206(.45,.82,fbm206(sx*8.1-2.2,sy*8.1+3.1,89));
   const dust=clamp(riftMask*riftBreak*.94+rift2Mask*.52,0,.94);
   // Edge taper near top/bottom/sides so the sky vault never shows hard bounds.
   const edgeFade=smoothstep206(0,.12,v)*smoothstep206(1,.62,v);
   const raw=(band*(.28+.92*clouds*.72+.34*wisps)+haloEnv*.21+coreBoost*.42*(.45+.55*clouds))*(1-dust)*edgeFade;
   const bayer=(bayer4x4_206[(y&3)*4+(x&3)]/16-.5)*.045;
   const val=clamp(raw*.79+bayer,0,1);
   if(val<.075)continue;
   // Cool luminous celestial ramp (deep sapphire -> cerulean -> periwinkle -> lavender -> soft pearl).
   // NO opaque muddy beige!
   let c;
   if(val<.24){const f=smoothstep206(.075,.24,val);c=mix([28,46,104],[54,84,158],f);}
   else if(val<.46){const f=smoothstep206(.24,.46,val);c=mix([54,84,158],[102,134,202],f);}
   else if(val<.70){const f=smoothstep206(.46,.70,val);c=mix([102,134,202],[158,172,222],f);}
   else{const f=smoothstep206(.70,1,val);c=mix([158,172,222],[214,206,226],f);}
   // Whisper of dusty rose-champagne strictly in the subtle core pocket.
   if(coreBoost>.18){
    c=mix(c,[204,182,198],clamp(coreBoost*.59*val,0,.46));
   }
   // Keep alpha delicate & airy so screen-blending illuminates the deep night instead of painting over it.
   const alpha=clamp((val-.13)*.86,0,.74);
   const idx=(y*mw+x)*4;
   d[idx]=Math.round(c[0]);d[idx+1]=Math.round(c[1]);d[idx+2]=Math.round(c[2]);d[idx+3]=Math.round(alpha*255);
  }
 }
 // Sprinkle crisp 1×1 pinpoint star-dust densely inside the galactic band so it sparkles like real starlight.
 const dustCount=Math.min(580,Math.max(220,Math.round(mw*mh*.012)));
 for(let i=0;i<dustCount;i++){
  const u=hash2d206(i,11,103);
  const axis=.56-u*.53+.054*Math.sin(5.4*u);
  // Bell-shaped scatter centered cleanly on the galactic spine.
  const scatter=(hash2d206(i,23,119)+hash2d206(i,37,131)-1)*.18;
  const v=axis+scatter;
  const px=Math.floor(u*mw),py=Math.floor(v*mh);
  if(px<0||px>=mw||py<0||py>=mh)continue;
  const idx=(py*mw+px)*4;
  if(d[idx+3]<12&&i%3!==0)continue;
  const bright=.35+hash2d206(i,53,149)*.65;
  const warm=i%9===0,blue=i%4===0;
  const sr=warm?248:blue?192:228;
  const sg=warm?228:blue?218:238;
  const sb=warm?202:blue?255:255;
  const na=Math.min(255,Math.max(d[idx+3],Math.round(bright*185)));
  d[idx]=sr;d[idx+1]=sg;d[idx+2]=sb;d[idx+3]=na;
 }
 g.putImageData(img,0,0);
 milkyCache206=cv;milkyKey206=key;
 return cv;
}
function getStars206(){
 if(starCache206)return starCache206;
 const palette=['#bad8ff','#d9e8ff','#f2f7ff','#fff4d6','#ffd6a8'];
 const stars=[];
 // Stratified jittered grid so left, center, and right sky sectors stay richly balanced.
 const cols=20,rows=9;
 for(let r=0;r<rows;r++){
  for(let c=0;c<cols;c++){
   const i=r*cols+c;
   const u=(c+.12+hash2d206(c,r,201)*.76)/cols;
   const v=(r+.10+hash2d206(c,r,211)*.80)/rows*.76;
   const pick=hash2d206(c,r,223);
   // Hero stars spread evenly across the whole vault.
   const tier=pick>.88?0:pick>.52?1:2;
   const color=tier===0?palette[Math.floor(hash2d206(c,r,233)*palette.length)]:tier===1?palette[i%4]:(i%3===0?'#a8c4f4':'#d4e2fa');
   stars.push({
    u,v,tier,color,
    lum:tier===0?(.74+hash2d206(c,r,241)*.26):tier===1?(.36+hash2d206(c,r,251)*.40):(.18+hash2d206(c,r,263)*.30),
    phase:hash2d206(c,r,271)*Math.PI*2,
    speed:.32+hash2d206(c,r,281)*.48,
    cross:tier===0&&pick>.94
   });
  }
 }
 // Subtle extra fine background dust stars for velvety depth.
 for(let i=0;i<110;i++){
  stars.push({
   u:hash2d206(i,5,307),
   v:hash2d206(i,9,313)*.74,
   tier:2,
   color:i%3===0?'#9fbef2':'#cadbf8',
   lum:.16+hash2d206(i,17,331)*.28,
   phase:0,speed:0,cross:false
  });
 }
 // Three delicate iconic constellation-like star groupings (left, center-upper, right).
 const groups=[
  [[.14,.16],[.17,.19],[.20,.22],[.12,.25],[.22,.14],[.24,.26]], // Orion-like hourglass
  [[.36,.12],[.39,.15],[.42,.11],[.45,.15],[.48,.11]],           // Cassiopeia-like W
  [[.71,.19],[.74,.18],[.77,.20],[.80,.21],[.83,.20],[.84,.24],[.80,.24]] // Dipper-like arc
 ];
 for(let g=0;g<groups.length;g++){
  for(let k=0;k<groups[g].length;k++){
   const [u,v]=groups[g][k];
   stars.push({
    u,v,tier:0,
    color:(g===0&&k===4)?'#ffd0a6':(g===2&&k===0)?'#c0dcff':'#f0f6ff',
    lum:.86,
    phase:g*1.9+k*.7,
    speed:.42,
    cross:k===0||k===4
   });
  }
 }
 starCache206=stars;
 return stars;
}
function drawMoon206(x,y,r,phase,alpha,halo){
 const radius=Math.max(5,Math.round(r));
 const cx=Math.round(x),cy=Math.round(y);
 // Smooth continuous radial atmospheric glow (NO hard concentric bullseye rings!).
 const glowR=radius*(halo>.22?4.8:3.6);
 const glowAlpha=clamp(alpha*(.20+halo*.28),0,.48);
 if(glowAlpha>.015){
  ctx.save();
  const mg=ctx.createRadialGradient(cx,cy,radius*.7,cx,cy,glowR);
  mg.addColorStop(0,`rgba(202,222,248,${glowAlpha.toFixed(3)})`);
  mg.addColorStop(.32,`rgba(156,188,236,${(glowAlpha*.42).toFixed(3)})`);
  mg.addColorStop(.68,`rgba(104,142,208,${(glowAlpha*.13).toFixed(3)})`);
  mg.addColorStop(1,'rgba(72,110,180,0)');
  ctx.fillStyle=mg;
  ctx.fillRect(cx-glowR,cy-glowR,glowR*2,glowR*2);
  ctx.restore();
 }
 // Crisp pixel-art illuminated sphere with recognizable maria basins, craters & gentle Bayer terminator.
 const ang=(phase-.5)*Math.PI*2;
 const lx=Math.sin(ang),ly=-.14,lz=Math.cos(ang);
 ctx.save();
 for(let j=-radius;j<=radius;j++){
  const maxX=Math.sqrt(Math.max(0,radius*radius-j*j));
  const span=Math.floor(maxX);
  const ny=j/radius;
  for(let i=-span;i<=span;i++){
   const nx=i/radius;
   const nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
   const lit=nx*lx+ny*ly+nz*lz;
   // Lunar maria (subtle dark basalt seas inspired by real near-side distribution).
   const m1=Math.exp(-((nx+.28)*(nx+.28)+(ny+.22)*(ny+.22))/.16);
   const m2=Math.exp(-((nx-.18)*(nx-.18)+(ny+.12)*(ny+.12))/.11);
   const m3=Math.exp(-((nx+.04)*(nx+.04)+(ny-.18)*(ny-.18))/.09);
   const tex=fbm206((nx+1.2)*2.6,(ny+1.2)*2.6,88);
   const mare=clamp((m1*.72+m2*.65+m3*.52)*(.65+.55*tex),0,1);
   const crater=smoothstep206(.76,.92,smoothNoise206((nx+1)*6.5,(ny+1)*6.5,144))*.12;
   const rim=(maxX-Math.abs(i))<.7?.82:1;
   if(lit>-.04){
    const dither=(bayer4x4_206[((cy+j)&3)*4+((cx+i)&3)]/16-.5)*.085;
    const tone=clamp(smoothstep206(-.04,.55,lit)*(.92-.30*mare)+crater+dither,0,1);
    ctx.globalAlpha=alpha*rim;
    if(tone>.78)ctx.fillStyle='#f4f3e6';
    else if(tone>.56)ctx.fillStyle='#dddfd0';
    else if(tone>.36)ctx.fillStyle='#b8c0ca';
    else ctx.fillStyle='#8c98ae';
    ctx.fillRect(cx+i,cy+j,1,1);
   }else{
    // Subtle indigo earthshine keeps the spherical silhouette softly visible.
    ctx.globalAlpha=alpha*.24*rim;
    ctx.fillStyle=mare>.42?'#2c3d64':'#3a4f7c';
    ctx.fillRect(cx+i,cy+j,1,1);
   }
  }
 }
 ctx.restore();
}
function paintTwilight(s,x,y){
 const warm=Math.max(s.dusk,s.dawn),id=activeBiome.id;
 const clear=(1-.91*s.cover)*(1-ease((depth-4800)/16000));
 const blue=ease((s.night-.46)/.5),a=warm*clear;
 if(clear<.005)return;
 ctx.save();
 if(a>.008){
  const dusk=ctx.createLinearGradient(0,0,0,H*.53);
  const shade=(p,c,d)=>dusk.addColorStop(p,rgb(mix(c,d,blue)));
  shade(0,[38,56,124],[9,15,54]);
  shade(.32,[115,100,179],[39,49,119]);
  shade(.58,[225,110,149],[112,65,144]);
  shade(.77,id==='sahara'?[255,102,47]:[255,139,99],[208,85,127]);
  shade(.92,[255,202,117],[249,126,89]);
  shade(1,[255,228,160],[251,167,111]);
  ctx.globalAlpha=Math.min(.96,a*1.15);
  ctx.fillStyle=dusk;ctx.fillRect(0,0,W,H);
 }
 if(s.day>.01){
  const glow=ctx.createRadialGradient(x,y,0,x,y,H*.64);
  glow.addColorStop(0,'#fff4cd');glow.addColorStop(.12,'rgba(255,218,137,.58)');
  glow.addColorStop(.44,'rgba(255,136,82,.23)');glow.addColorStop(1,'rgba(255,106,96,0)');
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=clear*warm*ease(s.day*2);
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 }
 ctx.restore();
}
function drawNightSky206(s,t,e){
 const high=ease((depth-12000)/16000);
 const airglowVis=s.night*(1-s.cover*.82)*(1-high*.85);
 const limbVis=ease((depth-14000)/14000);
 const id=activeBiome?.id||'';
 const lpBase=lightPoll206[id]??.10;
 const lp=lpBase*(1-ease((depth-1800)/13500));
 const clearNight=s.night*(1-s.cover);
 const starBase=Math.max(clearNight,s.night*high);
 // Subtle night horizon airglow rim (biome-aware: warm city glow over Tokyo, polar cyan-teal over Antarctica, crisp sapphire elsewhere).
 if(airglowVis>.02){
  const glowY=H*(.56-.24*ease(depth/1200));
  const ag=ctx.createLinearGradient(0,glowY-H*.28,0,glowY+H*.08);
  ag.addColorStop(0,'rgba(24,48,96,0)');
  if(id==='urban'&&lp>.2){
   ag.addColorStop(.58,`rgba(96,64,98,${(.12*airglowVis*lp).toFixed(3)})`);
   ag.addColorStop(1,`rgba(196,128,96,${(.22*airglowVis*lp).toFixed(3)})`);
  }else if(id==='snow'){
   ag.addColorStop(.60,`rgba(36,96,138,${(.12*airglowVis).toFixed(3)})`);
   ag.addColorStop(1,`rgba(58,136,158,${(.20*airglowVis).toFixed(3)})`);
  }else{
   ag.addColorStop(.62,`rgba(38,78,132,${(.11*airglowVis).toFixed(3)})`);
   ag.addColorStop(1,`rgba(58,112,158,${(.18*airglowVis).toFixed(3)})`);
  }
  ctx.save();ctx.fillStyle=ag;ctx.fillRect(0,Math.max(0,glowY-H*.28),W,H*.36);ctx.restore();
 }
 // Crisp blue atmospheric limb along Earth's curvature at high altitude (14–32 km).
 if(limbVis>.03){
  const ly=H*(.36+.14*limbVis);
  const lg=ctx.createLinearGradient(0,ly-H*.18,0,ly+H*.06);
  lg.addColorStop(0,'rgba(22,64,146,0)');
  lg.addColorStop(.72,`rgba(54,130,218,${(.22*limbVis).toFixed(3)})`);
  lg.addColorStop(.92,`rgba(122,188,244,${(.28*limbVis).toFixed(3)})`);
  lg.addColorStop(1,'rgba(28,74,158,0)');
  ctx.save();ctx.fillStyle=lg;ctx.fillRect(0,Math.max(0,ly-H*.18),W,H*.24);ctx.restore();
 }
 // Square-pixel luminous cool Milky Way arc (screen-blended so deep-navy sky shines cleanly through!).
 const mwAlpha=clamp(starBase*(1-lp*.92)*(1-s.cover*.95)*(.83+.38*high));
 const accelerated=mwAlpha>.015&&WindClouds.skyPass(W,H,ctx,1,mwAlpha,0,Math.round(.025*W*Math.sin((e.minute||0)*Math.PI/720)),reduce?0:t*1.4);
 if(mwAlpha>.015&&!accelerated){
  const mw=getMilkyWay206(W,H);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=mwAlpha;
  const skyShift=(((e.minute||0)/1440)-.5)*.06;
  const dw=Math.ceil(W*1.08);
  const sx=Math.round((W-dw)/2+skyShift*W);
  ctx.drawImage(mw,sx,0,dw,Math.round(H*.84));
  ctx.restore();
 }
 // Evenly stratified spectral starfield + subtle constellation groupings.
 if(starBase>.01){
  const stars=getStars206();
  const faintReveal=clamp((1-lp*.88)*(.42+.58*high)+ease((depth-10000)/16000),0,1);
  const drift=(e.minute||0)*.00006;
  ctx.save();
  for(let i=0;i<stars.length;i++){
   const st=stars[i];
   if(accelerated&&st.tier!==0)continue;
   const hFade=1-smoothstep206(.48,.76,st.v)*.62;
   let a=starBase*st.lum*hFade;
   if(st.tier===1)a*=clamp(1-lp*.52+high*.52,0,1);
   else if(st.tier===2)a*=faintReveal;
   if(st.tier===0&&!reduce)a*=.85+.15*Math.sin(t*st.speed+st.phase);
   if(a<.035)continue;
   const x=Math.round((((st.u+drift)%1)+1)%1*W);
   const y=Math.round(st.v*H);
   ctx.globalAlpha=clamp(a,0,1);
   ctx.fillStyle=st.color;
   ctx.fillRect(x,y,1,1);
   if(st.cross&&a>.46){
    ctx.globalAlpha=a*.30;
    ctx.fillRect(x-1,y,1,1);ctx.fillRect(x+1,y,1,1);
    ctx.fillRect(x,y-1,1,1);ctx.fillRect(x,y+1,1,1);
   }
  }
  ctx.restore();
 }
 // Live moon arcing across the night sky with detailed craters/maria & smooth atmospheric glow.
 if(s.night>.32&&s.cover<.82){
  const m=e.minute??0,rise=e.rise??360,set=e.set??1140;
  const nightSpan=Math.max(1,1440-set+rise);
  const sinceSet=m>=set?m-set:m+1440-set;
  const arc=clamp(sinceSet/nightSpan,0,1);
  const mx=W*(.18+.64*arc);
  const my=H*(.34-.22*Math.sin(arc*Math.PI));
  const phaseSeed=((Math.floor((e.dayOfYear||e.seed||12)+7)%30)+30)%30;
  const moonPhase=clamp(.24+(phaseSeed%15)/24,.20,.82);
  const moonAlpha=clamp(s.night*ease((s.night-.30)/.26)*(1-smoothstep206(.52,.82,s.cover)),0,1);
  const halo=s.cover>.12?smoothstep206(.12,.38,s.cover)*(1-smoothstep206(.62,.82,s.cover)):.16*s.night;
  if(moonAlpha>.02&&my+H*.05>0)drawMoon206(mx,my,Math.max(5,H*.030),moonPhase,moonAlpha,halo);
 }
 // Occasional crisp diagonal shooting star on clear, dark, low-pollution nights.
 if(!reduce&&s.night>.52&&s.cover<.35&&lp<.55){
  const period=16.5,slot=Math.floor(t/period),u=(t%period)/.46;
  if(u>=0&&u<=1){
   const x0=W*(.18+hash2d206(slot,3,401)*.58);
   const y0=H*(.07+hash2d206(slot,7,409)*.20);
   const dir=slot%2?1:-1;
   const dist=H*.18;
   const hx=x0+dir*u*dist,hy=y0+u*dist*.46;
   const tailLen=20;
   const fade=Math.sin(u*Math.PI)*(s.night*(1-s.cover)*(1-lp*.55));
   ctx.save();
   for(let j=0;j<tailLen;j++){
    const f=j/tailLen;
    ctx.globalAlpha=fade*(1-f)*(j<3?1:.62);
    ctx.fillStyle=j<2?'#f4fbff':j<7?'#bce0ff':'#76ace8';
    ctx.fillRect(Math.round(hx-dir*j*1.05),Math.round(hy-j*.48),1,1);
   }
   ctx.restore();
  }
 }
}
function v16Landscape(t,pitch,dt){const s=v16Atmosphere(dt),shift=pitch*H*.05;v16Light=null;v18611Sky(s,t);const grassView=activeBiome.id==='grass'&&window.Steppe,valley=['crop','mosaic'].includes(activeBiome.id)&&window.Valleys,provView=activeBiome.id==='crop'&&window.Valleys,tokyoView=activeBiome.id==='urban'&&window.Tokio048?.ready(),maldives=activeBiome.id==='water'&&window.Maldives,enfView=activeBiome.id==='enf'&&window.EvergreenForest?.ready(),lankaView=activeBiome.id==='srilanka'&&window.SriLanka;if(activeBiome.id==='barren'||(valley&&activeBiome.id==='mosaic'))window.GrandCanyon?.sky(ctx,W,H,s,depth);if(provView)provView.sky(ctx,W,H,s,depth);if(grassView)grassView.sky(ctx,W,H,s,depth);if(enfView)EvergreenForest.sky(ctx,W,H,s,depth);if(maldives)maldives.sky(ctx,W,H,s,depth);if(lankaView)lankaView.sky(ctx,W,H,s,depth);if(activeBiome.id==='sav')window.Kilimanjaro?.sky(ctx,W,H,s,depth);if(tokyoView)window.Tokio048?.sky(ctx,W,H,s,depth);const e=V16env.state(),solar=clamp((e.minute-e.rise)/Math.max(1,e.set-e.rise)),sunY=H*(.48-.92*Math.sin(solar*Math.PI)),sunX=W*(.43+.14*solar),sunWarm=Math.pow(1-Math.sin(solar*Math.PI),1.5),sunColor=rgb(mix([255,250,224],[255,139,43],sunWarm));paintTwilight(s,sunX,sunY);if(e.minute>=e.rise-8&&e.minute<=e.set+8&&s.day>.04&&s.cover<.82&&sunY+H*.04>0){ctx.save();ctx.globalAlpha=(1-s.cover)*ease((e.minute-e.rise+8)/12)*ease((e.set+8-e.minute)/12);pixelOval(sunX,sunY,H*.035,H*.035,sunColor);ctx.restore();}drawNightSky206(s,t,e);ctx.globalAlpha=1;
 const ground=H*.59+depth/1500*H*.68+shift;
 if(activeBiome.id==='sav'&&window.Kilimanjaro){const k=window.Kilimanjaro;k.backdrop(ctx,W,H,depth,k.time,s);}
 WindClouds.tick(dt,weather206?.wind,reduce);
 const extra=window.Horizons043?.[activeBiome.id];
 if(extra){extra.scene(ctx,W,H,depth,extra.time,s,weather206||{});if(activeBiome.id==="sahara")Horizons043.storm(ctx,W,H,s,weather206||{},depth,dt,reduce);return}
 const canyonView=activeBiome.id==='barren'&&window.GrandCanyon?.ready();
 if(canyonView)GrandCanyon.scene(ctx,W,H,depth,GrandCanyon.time,s,weather206||{});
 else if(maldives)maldives.scene(ctx,W,H,depth,maldives.time,s,weather206||{});
 else if(provView)provView.scene(ctx,W,H,'crop',depth,provView.time,s,weather206||{});
 else if(grassView)grassView.scene(ctx,W,H,depth,grassView.time,s,weather206||{});
 else if(enfView)EvergreenForest.scene(ctx,W,H,depth,EvergreenForest.time,s,weather206||{});
 else if(lankaView)lankaView.scene(ctx,W,H,depth,lankaView.time,s,weather206||{});
 else if(tokyoView)Tokio048.scene(ctx,W,H,depth,s,reduce,weather206?.wind||10);
 else WindClouds.draw(ctx,W,H,depth,s,activeBiome.id,activeBiome.id==='sav'&&window.Kilimanjaro?Kilimanjaro.time:t,weather206?.wind);
 if(!(valley&&activeBiome.id==='mosaic'&&depth<=2000))Objects03.draw(ctx,W,H,depth,dt,s,weather206,!reduce&&document.body.dataset.screen==='game');
 if(valley&&activeBiome.id==='mosaic')valley.scene(ctx,W,H,activeBiome.id,depth,valley.time,s,weather206||{});
 else if(!maldives&&!canyonView&&!grassView&&!provView&&!enfView&&!lankaView&&!tokyoView&&(activeBiome.id==='sav'?depth<720:ground-H*.45<H)){v16GroundLight(s);v16Biome(activeBiome,ground,flightDistance,t);v16Light=null;}if(s.kind==='fog')v18611Fog(s,ground,t);
 Objects03.upper(ctx,W,H,depth,t,s);
}
function v16PlaneEffects(t,x,y,dt,power){const k=Math.min(W*.0032,H*.0057),points=[[x+k*28,y],[x,y],[x-k*29,y-2],[x-k*13,y+k*8],[x+k*13,y-k*8]];const densities=points.map(([xx,yy])=>v164Density(xx,yy)),overlap=Math.max(...densities);v16Milk+=(overlap-v16Milk)*Math.min(1,dt*6);if(reduce)return;
 v16PuffClock+=dt;const lift=flightScore>0&&targetDepth>fromDepth&&diveDuration&&power>.1;if(v16PuffClock>(overlap>.16?.055:.085)&&(overlap>.16||lift)){v16PuffClock=0;for(let j=0;j<points.length;j++){const inCloud=densities[j]>.14;if(!inCloud&&!(lift&&j>=3))continue;const seed=Math.floor(t*1000)+j*17;v16Puffs.push({x:points[j][0],y:points[j][1]+(inCloud?0:5),life:0,ttl:.45+rand(seed)*.65,seed,cloud:inCloud});}}
 for(const p of v16Puffs){p.life+=dt;p.x-=W*(p.cloud?.28:.13)*dt;p.y+=(p.cloud?1:9)*dt;}v16Puffs=v16Puffs.filter(p=>p.life<p.ttl).slice(-90);}
function v164DrawPuffs(){
 // Wing condensation belongs to the same light as the surrounding cloud.
 ctx.save();
 const s=v16Scene,grey=s.kind==='storm'||s.kind==='rain';
 ctx.fillStyle=s.night>.4?'#495773':grey?'#a4b4c2':'#e4eff4';
 for(const p of v16Puffs){
  const f=p.life/p.ttl,span=2+f*12;
  ctx.globalAlpha=(p.cloud?.18:.23)*Math.sin(Math.PI*f);
  for(let j=0;j<3;j++)ctx.fillRect(Math.round(p.x-span*(.4+.28*j)),Math.round(p.y+j-1),Math.max(1,Math.round(span*(1.4-j*.35))),1)
 }
 ctx.restore()
}
// 6-tier Aero-Katapult specification — distinct physics, contour-ring count & pixel flair per rarity level.
function aeroTier206(score){
 const s=Math.max(0,Math.min(100,Number(score)||0));
 if(s>=100)return {score:100,col:'#FFD45C',hi:'#fffbe0',sh:'#b87616',pitchDeg:27,rings:7,ringThick:2,ringScale:1.32,shake:1.50,zoomPunch:.10,dur:3900};
 if(s>80)  return {score:95, col:'#A58AFF',hi:'#eee6ff',sh:'#4c3899',pitchDeg:23,rings:6,ringThick:2,ringScale:1.24,shake:1.10,zoomPunch:.075,dur:3600};
 if(s>60)  return {score:80, col:'#FF4055',hi:'#ffd4da',sh:'#941c31',pitchDeg:19,rings:5,ringThick:2,ringScale:1.18,shake:.85, zoomPunch:.05, dur:3400};
 if(s>40)  return {score:60, col:'#57B9FF',hi:'#dcf2ff',sh:'#1e5b9c',pitchDeg:14,rings:4,ringThick:1,ringScale:1.12,shake:.30, zoomPunch:.03, dur:3200};
 if(s>20)  return {score:40, col:'#50F5B0',hi:'#dbfff0',sh:'#1b8562',pitchDeg:9, rings:3,ringThick:1,ringScale:1.06,shake:0,   zoomPunch:.015,dur:3000};
 return           {score:20, col:'#C5D2DE',hi:'#f4f9ff',sh:'#687d91',pitchDeg:5, rings:2,ringThick:1,ringScale:1.00,shake:0,   zoomPunch:0,   dur:2800};
}
const AERO_ENV_RV=[[38,2.2],[33,4.0],[27,7.6],[19,10.6],[10,12.2],[2,16.5],[-6,15.0],[-14,8.2],[-24,5.2],[-30,8.2],[-36,12.8],[-42,9.0],[-52,3.8]];
const AERO_ENV_RZ=[[38,2.2],[33,3.8],[26,6.2],[18,8.2],[9,11.5],[1,20.0],[-5,16.0],[-14,6.8],[-25,4.2],[-32,8.6],[-37,10.0],[-43,6.0],[-52,3.2]];
const AERO_ENV_ZOFF=[[38,.8],[30,1.4],[20,2.4],[8,.6],[0,.2],[-12,.4],[-26,1.2],[-35,5.6],[-42,4.8],[-52,3.0]];
function aeroInterp206(pts,y){
 if(y>=pts[0][0])return pts[0][1];
 for(let i=1;i<pts.length;i++)if(y>=pts[i][0]){const [y0,v0]=pts[i-1],[y1,v1]=pts[i];return v0+(v1-v0)*(y-y0)/(y1-y0);}
 return pts[pts.length-1][1];
}
function aeroDiamond206(x,y,r,hiCol,midCol,alpha){
 if(r<1||alpha<.05)return;
 const rx=Math.round(x),ry=Math.round(y);
 ctx.globalAlpha=Math.min(1,alpha);
 ctx.fillStyle=midCol;
 ctx.fillRect(rx-r,ry,r*2+1,1);ctx.fillRect(rx,ry-r,1,r*2+1);
 if(r>=3)ctx.fillRect(rx-1,ry-1,3,3);
 ctx.fillStyle=hiCol;ctx.fillRect(rx,ry,1,1);
 if(r>=2){ctx.fillRect(rx-1,ry,3,1);ctx.fillRect(rx,ry-1,1,3);}
}
function aeroSeg206(x0,y0,x1,y1,col,thick,alpha){
 if(alpha<.04)return;
 ctx.globalAlpha=Math.min(1,alpha);ctx.fillStyle=col;
 const dx=x1-x0,dy=y1-y0,steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
 for(let s=0;s<=steps;s++)ctx.fillRect(Math.round(x0+dx*(s/steps)),Math.round(y0+dy*(s/steps)),thick,thick);
}
function v164AirEffects(t,x,y,dt,power,down,phase,pass='back',climbU=-1,pitch=0,roll=0,yaw=0,zoom=1,sideProfile=0){
 if(reduce||power<.02)return;
 const k=zoom*Math.min(W*.0032,H*.0057);
 const lift=flightScore>0&&targetDepth>fromDepth&&(diveDuration||aligning||climbU>=0&&climbU<1);
 if(!down&&!lift)return;
 if(down){
  if(pass!=='front')return;
  ctx.save();const count=24,strength=Math.sin(Math.PI*phase),c=toneMeta(flightScore)[1];
  for(let i=0;i<count;i++){
   const r=rand(i+41),f=(t*(.55+r*.5)+rand(i+73))%1;
   const xx=x+k*45+W*.10-f*W*.32,yy=y+(rand(i+17)-.5)*H*.16+Math.sin(f*8+i)*H*.018,len=4+r*13;
   ctx.globalAlpha=strength*Math.sin(Math.PI*f)*(.35+r*.4);
   line([[xx,yy],[xx-len*.55,yy+2],[xx-len,yy+1]],c,1);
   if(i%5===0){rect(xx,yy-2,3,2,c);rect(xx-4,yy-3,2,1,c);}
  }
  ctx.restore();return;
 }
 const tier=aeroTier206(flightScore);
 const u=climbU>=0&&climbU<=1?climbU:Math.max(0,Math.min(1,1-power));
 if(u<=0||u>=1)return;
 // Smoothly accelerate wave progression from gentle spool-up through peak thrust to clean exit.
 const uAccel=u*u*(1.9-0.9*u);
 const ramp=Math.sin(u*Math.PI),rampEnv=ramp*ramp;
 const cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const side=(.075+yaw*.30)*(1-sideProfile),view=Math.sqrt(Math.max(.01,1-side*side)),tilt=.045*(1-sideProfile);
 const proj=(px0,py0,pz0)=>{const xx=px0*cr-pz0*sr,zz=px0*sr+pz0*cr,yy=py0*cp-zz*sp,hh=py0*sp+zz*cp;return [x+k*(yy*view-xx*side),y+k*(-hh+xx*tilt),xx*view+yy*side+hh*view*tilt];};
 const isFrontPass=pass==='front';
 const flowSpeed=tier.score>=95?1.45:tier.score>=60?1.32:1.18;
 ctx.save();
 // Variable 3D aircraft-hugging contour rings: small at nose -> wide over wings -> tight at tail boom -> T-tail bump.
 for(let ri=0;ri<tier.rings;ri++){
  const delay=ri*(.62/Math.max(1,tier.rings));
  const localU=(uAccel*flowSpeed-delay)/.60;
  if(localU<=0||localU>=1)continue;
  const along=38-localU*90;
  const rV=aeroInterp206(AERO_ENV_RV,along)*tier.ringScale;
  const rZ=aeroInterp206(AERO_ENV_RZ,along)*tier.ringScale;
  const zOff=aeroInterp206(AERO_ENV_ZOFF,along);
  const fadeIn=Math.min(1,localU/.20),fadeOut=Math.min(1,(1-localU)/.26);
  const alphaEnv=fadeIn*fadeOut*(.38+.62*Math.max(power,rampEnv));
  const RSTEPS=Math.max(24,Math.round(20+(rV+rZ)*1.25));
  for(let i=0;i<RSTEPS;i++){
   const a=(i/RSTEPS)*Math.PI*2;
   const [px,py,camZ]=proj(Math.sin(a)*rZ,along,zOff+Math.cos(a)*rV);
   if((camZ>0)!==isFrontPass)continue;
   if(tier.score===20&&i%3===0)continue;
   if(localU>.80&&((i+ri)&1))continue;
   const rx=Math.round(px),ry=Math.round(py);
   const onWings=along<16&&along>-18;
   const sz=(isFrontPass&&onWings)?Math.max(tier.ringThick,tier.score>=40?2:1):(tier.score>=80&&isFrontPass?2:1);
   const crest=Math.cos(a)>.55&&(i+ri)%3===0;
   // Saturated colored trail halo behind each ring segment so rarity hue reads unmistakably.
   if(tier.score>=40){
    ctx.globalAlpha=alphaEnv*(isFrontPass?.62:.34);
    ctx.fillStyle=tier.sh;
    ctx.fillRect(rx-(tier.score>=80?2:1),ry,tier.score>=80?2:1,sz);
   }
   // Primary ring stroke in the tier's true rarity color with selective bright crest highlights.
   ctx.globalAlpha=alphaEnv*(isFrontPass?(tier.score===20?.76:.96):(tier.score===20?.36:.56));
   ctx.fillStyle=crest?tier.hi:tier.col;
   ctx.fillRect(rx,ry,sz,sz);
   // Crisp inner specular rim spark on front wing pass for higher tiers.
   if(isFrontPass&&tier.score>=60&&Math.cos(a)>.72&&((i+ri)%4===0)){
    ctx.globalAlpha=alphaEnv*.90;
    ctx.fillStyle='#ffffff';
    ctx.fillRect(rx,ry,1,1);
   }
  }
 }
 // Pitch-aligned directional speed streaks (front pass only).
 if(isFrontPass&&u>.06&&u<.90){
  const se=Math.sin(((u-.06)/.84)*Math.PI),slope=Math.tan(pitch);
  const sCount=tier.score===20?4:tier.score===40?6:tier.score===60?9:tier.score===80?12:tier.score===95?14:16;
  for(let i=0;i<sCount;i++){
   const prog=((t*(1.8+(tier.score/100)*1.6+rand(i*13)*.8)+i*.19)%1);
   const spread=(rand(i*37)-.5)*H*.70;
   const len=10+Math.round(rand(i*11)*(10+(tier.score/100)*22));
   const x0=W*(1.05-prog*1.32),y0=y+spread+(x0-x)*slope*.45;
   const col=i%3===0?tier.col:i%3===1?tier.hi:'#eef7ff';
   aeroSeg206(x0,y0,x0-len,y0+len*slope,col,tier.score>=95&&i%4===0?2:1,se*(.20+.45*rand(i+3)));
  }
 }
 // Tier 40 (Mint): airy buoyant pixels drifting gently around the wings.
 if(tier.score===40&&isFrontPass){
  for(let i=0;i<8;i++){
   const prog=((t*1.15+i*.17)%1);
   const x0=x+k*(14-prog*56)+(rand(i*11)-.5)*18,y0=y+k*(10-prog*18);
   ctx.globalAlpha=power*Math.sin(prog*Math.PI)*.68;ctx.fillStyle=i%2?tier.hi:tier.col;
   ctx.fillRect(Math.round(x0),Math.round(y0),1,1);
  }
 }
 // Tier 80 (Red): hot friction sparks shattering off the wing contour rings.
 if(tier.score===80&&u>.10&&u<.88){
  const se=Math.sin(((u-.10)/.78)*Math.PI);
  for(let i=0;i<20;i++){
   if(((i%2)===0)!==isFrontPass)continue;
   const life=((t*2.2+rand(i*17))%1),ang=(rand(i*29)-.5)*2.2;
   const sx=x+k*(6-life*50)+Math.cos(ang)*life*10,sy=y+Math.sin(ang)*k*(8+life*22)+life*6;
   ctx.globalAlpha=se*(1-life)*.95;ctx.fillStyle=life<.35?'#fff0c8':i%2?tier.col:'#ff8a5c';
   ctx.fillRect(Math.round(sx),Math.round(sy),life<.4?2:1,1);
  }
 }
 // Tier 95 (Violet): curling ionized wake wisps + cool diamond star flashes.
 if(tier.score===95&&u>.08&&u<.92){
  const se=Math.sin(((u-.08)/.84)*Math.PI);
  for(let i=0;i<24;i++){
   if(((i%3)===0)!==isFrontPass)continue;
   const life=((t*1.65+rand(i*23))%1),swirl=Math.sin(life*10+i*2.1)*k*(3+life*8);
   const sx=x+k*(8-life*58),sy=y+(rand(i*19)-.5)*k*28+swirl;
   const tw=.5+.5*Math.sin(t*18+i*7);
   if(i%5===0)aeroDiamond206(sx,sy,tw>.62?2:1,'#ffffff',tier.hi,se*(1-life*.72)*tw);
   else{ctx.globalAlpha=se*(1-life)*.85;ctx.fillStyle=i%2?tier.hi:tier.col;ctx.fillRect(Math.round(sx),Math.round(sy),2,1);}
  }
 }
 // Tier 100 (Gold): 44 twinkling pixel glitters + specular sheen sweep + cockpit star flash.
 if(tier.score===100&&u>.06&&u<.96){
  const se=Math.sin(((u-.06)/.90)*Math.PI);
  for(let i=0;i<44;i++){
   if(((i%3)===0)!==isFrontPass)continue;
   const life=((t*(1.25+rand(i*11)*.85)+rand(i*31))%1);
   const sx=x+k*(18-life*76)+(rand(i*7)-.5)*14;
   const sy=y+(rand(i*17)-.5)*k*(20+life*24)+Math.sin(life*8+i)*3;
   const tw=.5+.5*Math.sin(t*(16+rand(i)*12)+i*5.1);
   if(i%4===0&&tw>.44)aeroDiamond206(sx,sy,tw>.82?3:tw>.60?2:1,'#ffffff',i%8===0?'#fff5b4':tier.col,se*(1-life*.55)*tw);
   else{ctx.globalAlpha=se*(1-life*.7)*(.45+tw*.55);ctx.fillStyle=tw>.72?'#ffffff':i%2?'#fff4b0':tier.col;ctx.fillRect(Math.round(sx),Math.round(sy),tw>.8?2:1,1);}
  }
  if(isFrontPass){
   if(u>.14&&u<.62){
    const spP=(u-.14)/.48,sx=x+k*(-34+spP*70);
    ctx.globalAlpha=Math.sin(spP*Math.PI)*.94;
    for(let dy=-6;dy<=5;dy++){
     ctx.fillStyle=dy%2===0?'#ffffff':'#fff2a8';
     ctx.fillRect(Math.round(sx-dy*.85),Math.round(y+dy*k*.75),dy>-3&&dy<3?2:1,1);
    }
   }
   if(u>.14&&u<.42){
    const fp=(u-.14)/.28,fr=Math.max(1,Math.round(k*5.2*Math.sin(fp*Math.PI)));
    aeroDiamond206(x+k*14,y-k*4.5,fr,'#ffffff','#ffe985',Math.sin(fp*Math.PI));
   }
  }
 }
 ctx.restore();
}
let precipTravel206=[0,0,0,0,0,0],rainDrops206=[],waterSplashes206=[],waterDropSeed206=41,waterDropBiome206='',rainStepStamp206=-1;
// Relative precipitation velocity in the side-view chase camera frame (~100 km/h airspeed rightwards).
// Rain falls at ~7-10 m/s while the glider & camera move ~28 m/s through the air mass,
// so raindrops always sweep sharply from upper-right to lower-left (never vertically).
function rainVelocity206(w,storm,t){
 const wind=w?.wind||0,gust=Math.max(0,(w?.gust||0)-wind)*(.5+.5*Math.sin(t*2.4));
 const windEff=wind+gust;
 const shear=Math.sin(((w?.direction??270)*Math.PI)/180)*windEff*.32;
 const rainAmt=w?.rain||0,snowAmt=w?.snow||0;
 const vx=Math.max(290,(storm?615:485)+windEff*1.45+shear);
 const vy=storm?360:240+rainAmt*65;
 const snowVx=Math.max(155,215+windEff*1.1+shear*.45);
 const snowVy=52+snowAmt*24;
 return {vx,vy,slopeX:vx/vy,snowVx,snowVy};
}
function pixelRain206(x0,y0,dx,dy,color,clipY=1e9,headColor=null){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
 ctx.fillStyle=v16Shade(color);
 let lx=Math.round(x0),ly=Math.round(y0);
 for(let s=0;s<=steps;s++){
  const f=s/steps,py=Math.round(y0+dy*f);
  if(py>clipY)break;
  lx=Math.round(x0+dx*f);ly=py;
  ctx.fillRect(lx,ly,1,1);
 }
 if(headColor&&ly<=clipY){
  ctx.fillStyle=v16Shade(headColor);
  ctx.fillRect(lx,ly,1,1);
 }
}
function waterSurface206(t){
 const id=typeof activeBiome!=='undefined'&&activeBiome?activeBiome.id:null;
 if(!id||typeof depth==='undefined'||depth>96)return null;
 const f=typeof WindWorld!=='undefined'?WindWorld.lens(W,H):H*.65;
 if(id==='water'&&window.Maldives){
  const m=window.Maldives,mid=H*(.25+.25*m.close(depth));
  return {
   id,mid,eye:depth+1.5,f,X:m.time*(100/3.6),speedMps:100/3.6,
   dMin:6,dMax:135,yMin:mid+4,fade:1-ease(depth/92),
   palette:{trough:'#054d69',foam:'#f6feff',ring:'#c8f5ff',drop:'#e2f7ff'}
  };
 }
 if(id==='pantanal'&&window.Horizons043?.pantanal){
  const p=window.Horizons043.pantanal,mid=H*p.midAt(depth);
  return {
   id,mid,eye:p.cameraEye(depth),f,X:p.time*(100/3.6),speedMps:100/3.6,
   dMin:5.5,dMax:p.flooded?75:52,yMin:mid+4,fade:1-ease(depth/78),
   palette:{trough:'#13332e',foam:'#eaf8f3',ring:'#a6d6ce',drop:'#d2eaed'}
  };
 }
 if(id==='snow'&&window.Antarctica){
  const a=window.Antarctica,mid=H*a.midAt(depth);
  return {
   id,mid,eye:a.cameraEye(depth),f,X:a.time*(100/3.6),speedMps:100/3.6,
   dMin:6,dMax:68,yMin:mid+4,fade:1-ease(depth/76),
   isWater:(wx,d)=>d<(a.shelfEdge?a.shelfEdge(wx)-15:52),
   palette:{trough:'#071d36',foam:'#f0f9ff',ring:'#a4d7ee',drop:'#d6edf8'}
  };
 }
 if(id==='urban'&&window.Tokio048?.waterSurface){
  const ws=window.Tokio048.waterSurface(W,H);
  if(!ws)return null;
  return {
   id,...ws,speedMps:22.5,
   palette:{trough:'#0b2a3c',foam:'#edfaff',ring:'#98d3e6',drop:'#d4ebf4'}
  };
 }
 if(id==='enf'&&window.EvergreenForest?.waterSurface){
  const ws=window.EvergreenForest.waterSurface(W,H);
  if(!ws)return null;
  return {
   id,...ws,speedMps:100/3.6,
   palette:{trough:'#0c2f36',foam:'#eefbff',ring:'#9ed6dc',drop:'#d6eef2'}
  };
 }
 if(id==='barren'&&window.GrandCanyon?.waterSurface){
  const ws=window.GrandCanyon.waterSurface(W,H);
  if(!ws)return null;
  return {
   id,...ws,
   palette:{trough:'#1c4747',foam:'#f0f8ef',ring:'#9fd2c6',drop:'#d4ece6'}
  };
 }
 const custom=window.Horizons043?.[id]?.waterSurface?.(W,H);
 return custom?{id,...custom}:null;
}
function nextWaterRand206(){
 waterDropSeed206=(waterDropSeed206*1664525+1013904223)>>>0;
 return waterDropSeed206/4294967296;
}
// Shared water-impact API so BOTH unified air rain AND droplets shed off the glider trigger real world-anchored splashes
const waterRain206Api={
 planeWaterY(planeX,planeY,k){
  const ws=waterSurface206(weather206Clock);
  if(!ws||ws.fade<.05||(typeof depth!=='undefined'&&depth>24))return null;
  const wy=ws.mode==='band'?(planeY+(14+8*(typeof depth!=='undefined'?depth:0))*k):(ws.mid+ws.eye*9.7*k);
  if(ws.mode==='band'){
   if(wy<ws.yMin+2||wy>ws.yMax-1)return null;
   return wy;
  }
  const minY=(ws.yMin??ws.mid+4)+2;
  if(wy<minY||wy>=H-1)return null;
  if(ws.isWater){
   const dEst=Math.max(ws.dMin,Math.min(ws.dMax,ws.f*ws.eye/Math.max(6,wy-ws.mid)));
   const wxEst=ws.X+(planeX-W*.5)*dEst/ws.f;
   if(!ws.isWater(wxEst,dEst,planeX,wy))return null;
  }
  return wy;
 },
 triggerSplash(sx,sy,fromPlane=false){
  const ws=waterSurface206(weather206Clock);
  if(!ws||ws.fade<.02)return false;
  if(waterDropBiome206!==ws.id){waterSplashes206.length=0;waterDropBiome206=ws.id;}
  if(waterSplashes206.length>=140)waterSplashes206.shift();
  const rate=(fromPlane?1.15:1.35)+nextWaterRand206()*.55;
  if(ws.mode==='band'){
   if(sy<ws.yMin||sy>ws.yMax)return false;
   const u=w206clamp((sy-ws.yMin)/Math.max(1,ws.yMax-ws.yMin));
   waterSplashes206.push({
    band:true,sx,sy,p:0,rate,sc:(.78+u*.68)*(fromPlane?1.1:1),big:fromPlane||nextWaterRand206()<.42,fromPlane
   });
   return true;
  }
  if(sy<(ws.yMin??ws.mid+3)||sy>=H+2)return false;
  const d=Math.max(ws.dMin,Math.min(ws.dMax,ws.f*ws.eye/Math.max(4,sy-ws.mid)));
  const wx=ws.X+(sx-W*.5)*d/ws.f;
  if(ws.isWater&&!ws.isWater(wx,d,sx,sy))return false;
  waterSplashes206.push({
   band:false,wx,d,p:0,rate,big:fromPlane||nextWaterRand206()<.42,fromPlane
  });
  return true;
 }
};
if(typeof window!=='undefined')window.waterRain206Api=waterRain206Api;

function drawWaterSplashes206(t,dt,rain,storm){
 const ws=waterSurface206(t);
 if(!ws||rain<.015||ws.fade<.02){waterSplashes206.length=0;return;}
 if(waterDropBiome206!==ws.id){waterSplashes206.length=0;waterDropBiome206=ws.id;}
 const s0=v16Scene||{night:0,dusk:0,dawn:0,warm:0};
 const night=s0.night||0,warm=((s0.dusk||0)*.28+(s0.dawn||0)*.14)*(s0.warm||0);
 const tintW=hex=>rgb(mix(mix(hexRGB(hex),[255,194,138],warm),[34,58,86],night*.74));
 const pal=ws.palette||{trough:'#083b52',foam:'#f2fdff',ring:'#b4eaf7',drop:'#daf4ff'};
 const colFoam=tintW(pal.foam),colRing=tintW(pal.ring),colTrough=tintW(pal.trough);
 const diam=12742000;
 const px=Math.max(1,Math.round(H/360));

 ctx.save();
 for(let i=waterSplashes206.length-1;i>=0;i--){
  const cur=waterSplashes206[i];
  if(!reduce&&dt>0){
   cur.p+=dt*cur.rate;
   if(cur.band)cur.sx-=ws.speedPx*dt;
   if(cur.p>=1){waterSplashes206.splice(i,1);continue;}
  }
  let tx,ty,sc;
  if(cur.band){
   tx=cur.sx;ty=cur.sy;sc=cur.sc*px;
   if(ty<ws.yMin||ty>ws.yMax||tx<-28||tx>W+28){
    if(!reduce&&dt>0&&tx<-28)waterSplashes206.splice(i,1);
    continue;
   }
  }else{
   tx=W*.5+(cur.wx-ws.X)*ws.f/cur.d;
   ty=ws.mid+ws.f*ws.eye/cur.d+ws.f*cur.d/diam;
   if(ty<(ws.yMin??ws.mid+3)||ty>=H+6||tx<-28||tx>W+28){
    if(!reduce&&dt>0&&tx<-28)waterSplashes206.splice(i,1);
    continue;
   }
   if(ws.isWater&&!ws.isWater(cur.wx,cur.d,tx,ty))continue;
   sc=Math.max(.65,Math.min(2.25,20/cur.d))*px;
  }
  const ix=Math.round(tx),iy=Math.round(ty);
  const p=cur.p,dot=Math.max(1,Math.round(px*(sc>1.35?1.15:1)));
  // 1) Impact dimple + crisp pixel splash crown (first 38% of splash lifetime)
  if(p<.38){
   const sp=p/.38,arc=Math.sin(sp*Math.PI);
   const hJet=Math.max(px,Math.round(arc*(cur.big?4.4:3.1)*sc));
   const spread=Math.max(px,Math.round((.9+sp*3.4)*sc));
   const sideH=Math.max(px,Math.round(arc*(cur.big?3.0:2.1)*sc));
   ctx.globalAlpha=ws.fade*(1-sp*.45)*(.58+.28*rain);
   ctx.fillStyle=colTrough;
   ctx.fillRect(ix-spread,iy,spread*2+dot,dot);
   ctx.globalAlpha=ws.fade*(1-sp*.35)*(.80+.18*rain);
   ctx.fillStyle=colFoam;
   ctx.fillRect(ix,iy-hJet,dot,hJet);
   ctx.fillRect(ix-spread,iy-sideH,dot,dot);
   ctx.fillRect(ix+spread,iy-sideH,dot,dot);
   if(cur.big&&sp>.22&&sp<.78){
    ctx.fillRect(ix-Math.round(spread*.55),iy-Math.round(hJet*.75),dot,dot);
    ctx.fillRect(ix+Math.round(spread*.55),iy-Math.round(hJet*.75),dot,dot);
   }
  }
  // 2) Expanding perspective-foreshortened pixel ripple ring anchored in world water coordinates
  const rx=(2.2+p*(cur.big?12.2:8.8))*sc;
  const ry=Math.max(px,rx*.26);
  const ringA=ws.fade*(1-p)*(1-p*.22)*(.74+.24*rain);
  if(ringA>.04){
   const pts=Math.max(10,Math.min(28,Math.round(rx*2.8)));
   ctx.fillStyle=colTrough;
   ctx.globalAlpha=ringA*.52;
   for(let j=0;j<pts;j++){
    const ang=j/pts*Math.PI*2;
    if(Math.sin(ang)<0)continue;
    ctx.fillRect(Math.round(tx+Math.cos(ang)*rx),Math.round(ty+Math.sin(ang)*ry)+dot,dot,dot);
   }
   for(let j=0;j<pts;j++){
    const ang=j/pts*Math.PI*2;
    const px0=Math.round(tx+Math.cos(ang)*rx);
    const py0=Math.round(ty+Math.sin(ang)*ry);
    ctx.globalAlpha=ringA*(Math.sin(ang)>0?1:.72);
    ctx.fillStyle=Math.sin(ang)>0?colFoam:colRing;
    ctx.fillRect(px0,py0,dot,dot);
   }
   if((storm||cur.big)&&p>.24&&p<.86){
    const r2=(p-.24)*6.8*sc,ry2=Math.max(px,r2*.25);
    ctx.globalAlpha=ringA*.65;
    ctx.fillStyle=colRing;
    for(let j=0;j<12;j++){
     const ang=j/12*Math.PI*2;
     ctx.fillRect(Math.round(tx+Math.cos(ang)*r2),Math.round(ty+Math.sin(ang)*ry2),dot,dot);
    }
   }
  }
 }
 ctx.restore();
}

function stepPrecip206(t,dt,w,storm){
 if(t===rainStepStamp206)return rainVelocity206(w,storm,t);
 rainStepStamp206=t;
 const vel=rainVelocity206(w,storm,t);
 if(!reduce&&dt>0){
  precipTravel206[0]+=dt*vel.vx;precipTravel206[1]+=dt*vel.vy;
  precipTravel206[2]+=dt*vel.snowVx;precipTravel206[3]+=dt*vel.snowVy;
 }
 return vel;
}

// Pass 1 (BEHIND glider): Far atmospheric rain & snow layer occluded naturally by the aircraft
function v16WeatherBack(t,dt){
 const w=weather206;if(!w)return;
 if(activeBiome.id==='sahara')return;
 const storm=v16Scene.kind==='storm';
 const vel=stepPrecip206(t,dt,w,storm);
 const {slopeX}=vel;
 const ws=w.rain>=.015?waterSurface206(t):null;
 const farClip=ws&&ws.fade>.1?(ws.yMin??ws.mid+4):1e9;
 ctx.save();
 if(w.rain>=.001){
  const fade=w.rain,n=storm?88:44,spd=.46,len=storm?7.5:5.2;
  for(let i=0;i<n;i++){
   const strength=w206clamp(fade*n-i);
   if(strength<=0)continue;
   const jitter=.82+rand(i)*.36;
   const xx=((rand(i+3)*W-precipTravel206[0]*spd*jitter)%W+W)%W;
   const yy=((rand(i+102)*H+precipTravel206[1]*spd*jitter)%H+H)%H;
   if(yy>farClip)continue;
   const dy=len*(.82+rand(i+19)*.36),dx=-slopeX*dy;
   ctx.globalAlpha=strength*fade*(storm?.24:.20);
   pixelRain206(xx,yy,dx,dy,'#adc6d4',farClip);
  }
 }
 if(w.snow>=.001){
  const fade=w.snow,count=32;
  for(let i=0;i<count;i++){
   const strength=w206clamp(fade*count-i);
   if(strength<=0)continue;
   const jitter=.8+rand(i)*.4;
   const xx=((rand(i+3)*W-precipTravel206[2]*.45*jitter)%W+W)%W;
   const yy=((rand(i+102)*H+precipTravel206[3]*.45*jitter+Math.sin(t*2.4+i)*4)%H+H)%H;
   ctx.globalAlpha=strength*fade*.42;
   rect(xx,yy,1,1,'#dfe9ec');
  }
 }
 ctx.restore();
}

// Spawn a unified mid/near raindrop that can genuinely collide with the glider AND water surfaces
function spawnUnifiedRain206(nearLayer,storm,ws,scatter=false){
 const r1=nextWaterRand206(),r2=nextWaterRand206(),r3=nextWaterRand206();
 const spd=(nearLayer?1.46:.96)*(.84+r1*.32);
 const len=(nearLayer?(storm?18:12.5):(storm?13:9))*(.82+r2*.36);
 let targetY=H+24;
 if(ws&&ws.fade>.05){
  if(ws.mode==='band'){
   targetY=ws.yMin+(ws.yMax-ws.yMin)*(.06+.90*r3);
  }else{
   const u=nearLayer?(r3*.52):(.18+.82*r3);
   const d=ws.dMin+(ws.dMax-ws.dMin)*(u*u);
   targetY=ws.mid+ws.f*ws.eye/d;
  }
 }
 let x,y;
 if(scatter){
  x=nextWaterRand206()*(W+80)-20;
  y=nextWaterRand206()*Math.min(H,targetY);
 }else if(nextWaterRand206()<.58){
  // Enter from top edge (shifted right to compensate for steep backward flight angle)
  x=nextWaterRand206()*(W*1.35);
  y=-len-nextWaterRand206()*18;
 }else{
  // Enter from right edge
  x=W+6+nextWaterRand206()*28;
  y=nextWaterRand206()*Math.min(H*.92,targetY);
 }
 return {x,y,spd,len,near:nearLayer,targetY};
}

// Pass 2 (AIRCRAFT PLANE + FOREGROUND): Unified mid-layer rain (real glider & water hits!),
// near-layer foreground rain, world-anchored water splashes & storm flashes
function v16WeatherFront(t,dt){
 const w=weather206;if(!w)return;
 if(activeBiome.id==='sahara'){dust043(t,dt,w);return}
 const storm=v16Scene.kind==='storm';
 const vel=stepPrecip206(t,dt,w,storm);
 const {vx,vy,slopeX}=vel;
 const rainAmt=w206clamp((w.rain||0)*(storm?1.35:1));
 const ws=rainAmt>=.015?waterSurface206(t):null;

 if(w.rain>=.001){
  const fade=w.rain;
  const midTarget=Math.round((storm?128:66)*fade);
  const nearTarget=Math.round((storm?84:38)*fade);
  const total=midTarget+nearTarget;
  while(rainDrops206.length<total){
   const isNear=rainDrops206.length>=midTarget;
   rainDrops206.push(spawnUnifiedRain206(isNear,storm,ws,true));
  }
  if(rainDrops206.length>total)rainDrops206.length=total;

  const pr=typeof window!=='undefined'?window.planeRain206:null;
  const canHitPlane=!!(pr&&pr.active);
  const pxHit=Math.max(1,Math.round(H/360));

  ctx.save();
  for(let i=0;i<rainDrops206.length;i++){
   const d=rainDrops206[i];
   d.near=i>=midTarget;
   const prevX=d.x,prevY=d.y;
   if(!reduce&&dt>0){
    d.x-=vx*d.spd*dt;
    d.y+=vy*d.spd*dt;
   }
   const dy=d.len,dx=-slopeX*dy;
   const xTail=d.x-dx,yTail=d.y-dy;
   const col=d.near?'#dceef6':'#c4dce8';
   const head=d.near?'#ffffff':'#e2f2fa';
   const alpha=fade*(d.near?(storm?.52:.46):(storm?.38:.34));

   // 1) Real aircraft collision (mid-layer drops hit fuselage, canopy & wings, stopping cleanly on contact!)
   if(!d.near&&canHitPlane){
    const hit=pr.testHit(prevX-dx*.45,prevY-dy*.45,d.x,d.y);
    if(hit){
     // Draw the rain streak terminating precisely on the glider's upper surface
     ctx.globalAlpha=alpha;
     pixelRain206(xTail,yTail,hit.x-xTail,hit.y-yTail,col,hit.y,head);
     // Crisp 1-frame impact micro-splash pixel right on the aircraft skin
     ctx.globalAlpha=Math.min(1,alpha*1.9);
     ctx.fillStyle='#f4fcff';
     ctx.fillRect(Math.round(hit.x),Math.round(hit.y)-pxHit,pxHit,pxHit);
     ctx.fillRect(Math.round(hit.x)-pxHit,Math.round(hit.y)-pxHit,pxHit,pxHit);
     if(pr.impacts.length<18)pr.impacts.push(hit);
     rainDrops206[i]=spawnUnifiedRain206(false,storm,ws,false);
     continue;
    }
   }

   // 2) Real water-surface collision (stops cleanly at water surface & spawns exact splash + ripple!)
   if(ws&&d.targetY<H+4&&d.y>=d.targetY){
    const denom=Math.max(.01,d.y-prevY);
    const frac=w206clamp((d.targetY-prevY)/denom);
    const hitX=prevX+(d.x-prevX)*frac;
    ctx.globalAlpha=alpha;
    pixelRain206(xTail,yTail,hitX-xTail,d.targetY-yTail,col,d.targetY,head);
    if(hitX>=-8&&hitX<=W+8)waterRain206Api.triggerSplash(hitX,d.targetY,false);
    rainDrops206[i]=spawnUnifiedRain206(d.near,storm,ws,false);
    continue;
   }

   if(d.y>H+20||d.x<-30){
    rainDrops206[i]=spawnUnifiedRain206(d.near,storm,ws,false);
    continue;
   }
   ctx.globalAlpha=alpha;
   pixelRain206(xTail,yTail,dx,dy,col,ws?d.targetY:1e9,head);
  }
  ctx.restore();
 }else if(rainDrops206.length){
  rainDrops206.length=0;
 }

 // Draw active world-anchored water splashes & expanding ripples (from BOTH air rain & aircraft shedding!)
 if(rainAmt>=.015)drawWaterSplashes206(t,dt,rainAmt,storm);

 // Mid & near snow layers in front of/around the aircraft
 if(w.snow>=.001){
  ctx.save();
  const fade=w.snow,count=60;
  for(let i=0;i<count;i++){
   const strength=w206clamp(fade*count-i);
   if(strength<=0)continue;
   const near=i%2===1,spd=near?1.48:.92;
   const jitter=.8+rand(i+50)*.4;
   const xx=((rand(i+53)*W-precipTravel206[2]*spd*jitter)%W+W)%W;
   const yy=((rand(i+152)*H+precipTravel206[3]*spd*jitter+Math.sin(t*2.4+i)*4)%H+H)%H;
   ctx.globalAlpha=strength*fade*(near?.86:.68);
   const sz=near&&i%4===1?2:1;
   rect(xx,yy,sz,sz,'#edf3f4');
   if(near&&sz===2){ctx.globalAlpha*=.38;rect(xx+2,yy,2,1,'#d5e6ee');}
  }
  ctx.restore();
 }
 if(v16Scene.kind==='storm'&&!reduce&&w.rain>.08){const cycle=Math.floor(t/12),f=t%12;if(f<.11||f>.27&&f<.35){ctx.fillStyle=`rgba(215,231,255,${.20*w.rain})`;ctx.fillRect(0,0,W,H);if(f<.11)v16Thunder(cycle);}}
}
function v16Weather(t,dt){
 v16WeatherBack(t,dt);
 v16WeatherFront(t,dt);
}
let v16Audio=null,v16LastThunder=-1;addEventListener('pointerdown',()=>{try{if(!v16Audio)v16Audio=new (window.AudioContext||window.webkitAudioContext)();if(v16Audio.state==='suspended')v16Audio.resume().catch(()=>{});}catch{}},{once:true});
function v16Thunder(c){if(!v16Audio||v16Audio.state!=='running'||c===v16LastThunder)return;v16LastThunder=c;try{const a=v16Audio,b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+(Math.random()-.5)*.1)*.98;d[i]=v*Math.sin(Math.PI*i/d.length)*.5;}const src=a.createBufferSource(),g=a.createGain();src.buffer=b;g.gain.value=.18;src.connect(g).connect(a.destination);src.start(a.currentTime+.55);}catch{}}
/* Region-specific ground features, placed on the same world surface as vegetation. */
function v16Feature(id,k,n,surf,d,ppm,t,c){
 const f=k/(n-1),u=Math.max(.65,H/340);
 if(id==='sav'){if(k===0){worldSlots(d,300*u,764,(x,i,wx)=>{const y=surf(wx),h=H*.05,w=65*u;for(let j=0;j<4;j++){const xx=x+(j-1.5)*w*.21,hh=h*(.45+rand(i+j)*.55);poly([[xx-w*.18,y],[xx-w*.13,y-hh*.7],[xx+w*.04,y-hh],[xx+w*.15,y-hh*.55],[xx+w*.22,y]],'#a89a82');poly([[xx+w*.04,y-hh],[xx+w*.15,y-hh*.55],[xx+w*.22,y],[xx,y]],'#8d816e');}});}if(k===n-1){worldSlots(d,10*u,337,(x,i,wx)=>{const y=surf(wx)+H*(.015+rand(i*2)*.15);for(let j=0;j<3;j++)grass10(x+j*2,y,Math.max(2,ppm*(.9+rand(i+j))),t,i+j,i%2?'#b7a46a':'#c3ac68');});}}
 if(id==='grass'){if(k===1){const a=[],b=[];for(let x=-6;x<=W+6;x+=3){const yy=surf(x+d)+H*.062+Math.sin((x+d)*.008)*H*.025;a.push([x,yy]);b.unshift([x,yy+H*.018]);}poly([...a,...b],'#79a6a9');line(a,'#b3b88a',1);}if(k===n-1){worldSlots(d,9*u,972,(x,i,wx)=>{const y=surf(wx)+H*(.015+rand(i)*.16);grass10(x,y,Math.max(2,ppm*(.6+rand(i+2)*.7)),t,i,i%4?'#789b60':'#b0b37a');});worldSlots(d,210*u,989,(x,i,wx)=>{if(i%2)return;const y=surf(wx)+H*.065,w=ppm*3.1,h=ppm*2.2;pixelOval(x,y-h*.4,w,h*.55,'#e2dcc6');rect(x-w,y-h*.42,w*2,h*.65,'#d6d0b5');poly([[x-w-1,y-h*.42],[x,y-h*1.35],[x+w+1,y-h*.42]],'#ddd5ba');rect(x-ppm*.35,y-h*.45,ppm*.7,h*.7,'#6c4a36');line([[x-w,y],[x+w,y]],'#7c8270',1);});}}
 if(id==='mix'&&k===1){worldSlots(d,240*u,538,(x,i,wx)=>{const y=surf(wx)+H*.065;for(let j=0;j<3;j++)barn9(x+j*12*u,y+(j%2)*3,u*.35);});}
}

let v184Impulse=0,v184Target=0,v184Next=0;
function v184Micro(now,dt,still){if(still)return 0;if(now>=v184Next){v184Target=(Math.random()*2-1)*(v16Scene.kind==='storm'?1.8:1);v184Next=now+120+Math.random()*650;}v184Impulse+=(v184Target-v184Impulse)*Math.min(1,dt*18);return v184Impulse;}

function v18611Sky(s,t){const day=s.day,cover=s.cover,high=ease(depth/19000),warm=Math.max(s.dawn,s.dusk)*s.warm,nightLift=s.night*(1-cover*.76)*(1-high),top=mix(mix(mix(s.top,[10,20,52],nightLift*.62),[8,43,99],day*(1-cover)*(.33*(1-high))),[28,44,70],cover*.34*(1-high)),low=mix(mix(s.low,[34,62,108],nightLift*.56),[218,239,249],day*(1-cover)*(.23*(1-warm)*(1-high)));const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,rgb(top));g.addColorStop(.52,rgb(mix(top,low,.40)));g.addColorStop(1,rgb(low));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);const e=V16env.state(),solar=clamp((e.minute-e.rise)/Math.max(1,e.set-e.rise)),cx=W*(.43+.14*solar),cy=H*(.48-.92*Math.sin(solar*Math.PI));if(day>.02&&high<.98){const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.73);glow.addColorStop(0,`rgba(${warm>.2?'255,174,106':'236,248,255'},${day*(1-cover*.8)*(.16+warm*.21)*(1-high)})`);glow.addColorStop(1,'rgba(230,240,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);}if(s.kind==='storm'){const storm=ctx.createRadialGradient(W*.15,H*.12,0,W*.15,H*.12,W*.9);storm.addColorStop(0,'rgba(7,14,31,.38)');storm.addColorStop(1,'rgba(7,14,31,0)');ctx.fillStyle=storm;ctx.fillRect(0,0,W,H);}}
function v18611Fog(s,ground,t){const fade=1-ease(depth/2300);if(fade<.003)return;const color=mix([173,196,207],[77,96,120],s.night*.75).join(',');const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${color},0)`);g.addColorStop(.30,`rgba(${color},${.09*fade})`);g.addColorStop(.70,`rgba(${color},${.53*fade})`);g.addColorStop(1,`rgba(${color},${.62*fade})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let j=0;j<3;j++){const x=((W*(.2+j*.43)-t*4)% (W*1.8)+W*1.8)%(W*1.8)-W*.4,y=H*(.62+j*.12),r=W*.36;ctx.save();ctx.translate(x,y);ctx.scale(1,.30);const mist=ctx.createRadialGradient(0,0,0,0,0,r);mist.addColorStop(0,`rgba(${color},${.14*fade})`);mist.addColorStop(1,`rgba(${color},0)`);ctx.fillStyle=mist;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();}}

function radarNumber(n){
 const canvas=document.getElementById('seconds'),c=canvas.getContext('2d');
 const color=n<=5?'#ff668f':'#ace5ff';
 if(canvas.dataset.number===String(n))return;
 canvas.dataset.number=n;
 c.setTransform(4,0,0,4,0,0);c.clearRect(0,0,50,50);
 c.font='bold 19px monospace';c.fillStyle=color;
 const m=c.measureText(String(n));
 c.fillText(String(n),25+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,25+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
}

let coat195={};
const palette195={
 '#8ea5b6':'#955414','#a7bac6':'#d58e21','#4e677d':'#64370e','#6c889f':'#b06a12',
 '#e6ecea':'#ffe377','#ccd8de':'#e6a123','#e8edf0':'#ffdc61',
 '#5c768e':'#865016','#b6ccdc':'#ffef9a',
 '#d3dfe4':'#ffc942','#91a7b8':'#c47d19','#fafdf5':'#fff3af','#6e899d':'#895018','#d38257':'#ef9320','#dbe5e9':'#ffda58','#9bafbe':'#b77416','#f1f4ed':'#ffeb84','#ffffff':'#fffcd8','#e8edea':'#ffd343','#a4b8c4':'#cf891a','#fffdf6':'#fff5b4','#566f85':'#87541c'};
function award195(score){
 if(score===100){coat195.gold=true;coat195.start=performance.now()}
 else if(coat195.gold){coat195.gold=false;coat195.peel=performance.now()}
}
function glider(x,y,t,pitch,roll,yaw,force,profile,zoom=1,city=false){
 const args=[x,y,t,pitch,roll,yaw,force,profile],k=zoom*Math.min(W*.0032,H*.0057),now=performance.now();
 if(document.body.dataset.screen!=='game')return paint195(...args,false,zoom,city);
 if(coat195.gold){
  paint195(...args,true,zoom,city);
  const f=(now-coat195.start)/1300;
  if(!reduce&&f<1){
   const xx=x+k*(f*65-35),yy=y-k*3,l=k*3*Math.sin(Math.PI*f);
   rect(xx-l,yy,2*l,1,'#fffde4');rect(xx,yy-l,1,2*l,'#fffde4')
  }
  return
 }
 paint195(...args,false,zoom,city);
 const f=(now-coat195.peel)/4000;
 if(reduce||!(f>=0&&f<1))return;
 ctx.save();ctx.beginPath();
 for(let i=-24;i<24;i++)for(let j=-22;j<22;j++){
  const start=.65*(i+24)/48+.31*rand(i*177+j);
  if(start>f)ctx.rect(Math.floor(x+i*k*2),Math.floor(y+j*k*2),Math.ceil(k*2),Math.ceil(k*2))
 }
 ctx.clip();ctx.globalAlpha*=1-f*f;paint195(...args,true,zoom,city);ctx.restore();
 ctx.save();
 for(let i=0;i<95;i++){
  const a=rand(i+540),u=(f-.6*a-.16*rand(i+20))/.24;
  if(u<0||u>1)continue;
  ctx.globalAlpha=Math.sin(u*Math.PI)*.95;
  rect(x+k*(a*66-34-75*u),y+k*((rand(i+170)-.6)*4+u*(rand(i+420)-.5)*27+u*3*Math.sin(13*u+i)),1+rand(i)*2,1+i%2,i%3?'#ffcb40':'#fff3ab')
 }
 ctx.restore()
}

/* V20.6 – continuously interpolated reference weather, independent of scoring. */
const w206clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),w206mix=(a,b,t)=>a+(b-a)*t;
function weatherTarget206(e,h,id){const v=e.settings,l=e.live||{},manual=v.weatherMode==='manual',tropical=['pantanal','sav','osh','water'].includes(id),cold=id==='snow';if(manual){const q=V16env.policy2068(e,h,id);return {wind:v.wind,gust:Math.max(v.wind,v.gust),direction:v.direction,humidity:v.humidity,rain:q.rain/100*q.coverage,snow:q.snow/100*q.coverage,screen:v.screen};}
 const base={h:0,temp:l.temp??12,wind:l.wind??12,direction:l.direction??270,humidity:l.humidity??65,cloud:l.cloud??0},levels=[base,...(l.profile||[])],i=levels.findIndex(x=>x.h>=h),a=levels[Math.max(0,(i<0?levels.length:i)-1)],b=levels[i<0?levels.length-1:i],f=a===b?0:w206clamp((h-a.h)/(b.h-a.h));const dir=(a.direction+((((b.direction-a.direction)+540)%360)-180)*f+360)%360;
 const wind=levels.length>1?w206mix(a.wind,b.wind,f):Math.min(105,base.wind+h/1000*2),humidity=levels.length>1?w206mix(a.humidity,b.humidity,f):Math.max(10,base.humidity-h/500),shear=Math.abs(b.wind-a.wind)*.18,gust=wind+Math.max(0,(l.gust??base.wind+6)-base.wind)*Math.exp(-h/3500)+shear;
 const temp=V16env.climate2068(h,id,l).temp,ice=w206clamp((2-temp)/4),wet=['rain','storm','snow'].includes(e.kind),top=(e.kind==='storm'?13500:8500)+(tropical?1500:cold?-1400:0),cloud=levels.length>1?w206mix(a.cloud,b.cloud,f):base.cloud;
 const amount=wet?w206clamp(Math.sqrt(Math.max(0,l.precip??.5)*3600/(l.interval||900)/12))*(1-ease((h-(top-2500))/2500))*(h>1800?w206mix(.40,1,w206clamp(Math.max(cloud,humidity*.6)/100)):1):0;
 return {wind,gust,direction:dir,humidity,rain:amount*(1-ice),snow:amount*ice,screen:v.screen};}
let weather206=null,weather206Clock=0;
function updateWeather206(dt){const e=V16env.state(),q=weatherTarget206(e,depth,activeBiome.id);if(e.settings.weatherMode!=='manual'){const f=1-ease((depth-30000)/55000);q.wind*=f;q.gust*=f;q.humidity*=f;}if(activeBiome.id==='sahara'){q.rain=q.snow=0;}if(!weather206)weather206={...q};const f=1-Math.exp(-dt*2);for(const k of ['wind','gust','humidity','rain','snow'])weather206[k]=w206mix(weather206[k],q[k],f);weather206.direction=(weather206.direction+((((q.direction-weather206.direction)+540)%360)-180)*f+360)%360;weather206.screen=q.screen;weather206Clock+=dt;return weather206;}
function gust206(t){const w=weather206||{wind:0,gust:0},amp=w206clamp((w.gust-w.wind)/65+w.wind/260);return amp*(.65*Math.sin(t*1.7)+.25*Math.sin(t*3.3+.7)+.10*Math.sin(t*5.7));}
let trails206=[[],[]],trailTime206=-1,trailW206=0,trailH206=0,trailGold206=0,trailAlpha206=0,trailScreen206='',trailTier206=null,trailAfter206=0;
function drawTrails206(tips,t,roll,force){
 if(reduce)return;
 const screen=document.body.dataset.screen;
 if(screen!==trailScreen206||W!==trailW206||H!==trailH206||t-trailTime206>.3){trails206=[[],[]];trailTime206=t;trailW206=W;trailH206=H;trailScreen206=screen;trailTier206=null;trailAfter206=0;}
 const dt=Math.max(0,Math.min(.05,t-trailTime206));if(dt===0&&trails206[0].length)return;trailTime206=t;
 const w=weather206||{humidity:60},inGame=screen==='game';
 const climbing=inGame&&typeof diveDuration!=='undefined'&&diveDuration>0&&targetDepth>fromDepth&&flightScore>0;
 const gold=inGame&&coat195.gold;
 if(climbing){trailTier206=aeroTier206(flightScore);trailAfter206=1;}
 else if(gold){trailTier206=aeroTier206(100);trailAfter206=Math.max(trailAfter206,.92);}
 else if(trailAfter206>0){trailAfter206=Math.max(0,trailAfter206-dt*.32);if(trailAfter206===0)trailTier206=null;}
 const tier=trailTier206;
 trailGold206=w206mix(trailGold206,gold?1:0,1-Math.exp(-dt*2.4));
 const humBase=w206clamp((w.humidity-55)/35)*w206clamp(.22+Math.abs(roll)*2.5+force*.65);
 const climbStrength=tier?(.38+.58*(tier.score/100))*trailAfter206:0;
 const target=gold?.92:Math.max(humBase,climbStrength);
 const fadeRate=target>trailAlpha206?4.0:1.15;
 trailAlpha206=w206mix(trailAlpha206,target,1-Math.exp(-dt*fadeRate));
 const baseCol=depth>12000?'#e6f5ff':'#d8eaf7';
 const spawnMaxAge=tier?(1.8+(tier.score/100)*1.35):1.45;
 const spawnThick=(tier&&tier.score>=80&&trailAfter206>.35)?2:1;
 const vyDrift=(climbing&&tier)?(.65+1.45*(tier.score/100))*14*dt*Math.min(1,force+.25):(trailAfter206>0&&tier?3.5*trailAfter206*dt:0);
 const spawnCol=tier&&trailAfter206>.18?tier.col:baseCol;
 const spawnHi=tier&&trailAfter206>.30&&tier.score>=60?tier.hi:spawnCol;
 const spawnAlpha=Math.max(humBase,climbStrength,gold?.90:0);
 ctx.save();
 for(let i=0;i<2;i++){
  const a=trails206[i];
  for(const p of a){p.x-=W*.28*dt;p.y+=vyDrift;p.age+=dt;}
  while(a.length&&(a[0].age>=a[0].maxAge||a.length>150))a.shift();
  // Always capture emitted point color, alpha & thickness so exiting climb never wipes or recolors old trail!
  a.push({x:tips[i][0],y:tips[i][1],age:0,maxAge:spawnMaxAge,col:spawnCol,hi:spawnHi,thick:spawnThick,alpha:spawnAlpha,gold:gold||(tier&&tier.score===100&&trailAfter206>.4)});
  for(let j=1;j<a.length;j++){
   const p=a[j-1],q=a[j],f=p.age/p.maxAge;
   if(f>=1)continue;
   if(f>.62&&(j+i)%3===0)continue;
   if(f>.82&&(j+i)%2===0)continue;
   const ptAlpha=Math.max(p.alpha,trailAlpha206*.35);
   const al=ptAlpha*Math.pow(1-f,1.45);
   if(al<.025)continue;
   const col=f<.14?p.hi:(f<.72?p.col:baseCol);
   const thick=f<.34?p.thick:1;
   aeroSeg206(p.x,p.y,q.x,q.y,col,thick,al);
   if(p.gold&&j%6===0&&f<.78&&rand(j*17+Math.floor(t*8))>.56){
    ctx.globalAlpha=Math.min(1,al*.95);ctx.fillStyle='#ffffff';
    ctx.fillRect(Math.round(q.x),Math.round(q.y+(i?1:-1)),1,1);
   }
  }
 }
 ctx.restore();
}
let drops206=[],dropCredit206=0,dropSize206='';
// Edge-biased spawn so canopy/lens water frames the outer glass while keeping center glider & UI clear.
function spawnEdgeLensPos206(w,h,rnd=Math.random){
 const zone=rnd();
 if(zone<.36)return {x:w*(.76+rnd()*.22),y:h*(.04+rnd()*.90)};      // Right rim (windward entry for rivulets)
 if(zone<.58)return {x:w*(.04+rnd()*.20),y:h*(.05+rnd()*.88)};      // Left rim
 if(zone<.79)return {x:w*(.10+rnd()*.86),y:h*(.02+rnd()*.20)};      // Top rim & corners
 if(zone<.95)return {x:w*(.10+rnd()*.86),y:h*(.77+rnd()*.20)};      // Bottom rim & corners
 return {x:w*(.22+rnd()*.68),y:h*(.18+rnd()*.64)};                  // Rare mid-outer speck
}
// Stick-slip water-on-glass motion: clings & trembles briefly, then surges backward-left along a gently meandering capillary path.
function lensDropStep206(d,rain,storm,speed,side){
 const moving=Math.max(0,d.age-d.delay);
 const seed=d.seed||0;
 if(moving<=0){
  return {vx:0,vy:0,moving:0,jitterX:Math.sin(d.age*31+seed)*.28,jitterY:Math.cos(d.age*24+seed)*.16};
 }
 const accel=Math.min(1,moving*(d.snow?1.7:(2.6+d.r*.28)));
 // Natural stick-slip pulsation (water catching on glass micro-texture, then surging backward)
 const pulse=.28+.72*Math.pow(.5+.5*Math.sin(moving*(3.2+((seed*7)%2.4))+seed),1.35);
 // Organic capillary meander (glass surface tension bends rivulets subtly up/down as they run)
 const meander=(Math.sin(moving*5.2+seed*2.1)*.65+Math.sin(moving*11.4+seed*4.7)*.35)*(d.kind==='rivulet'?9.5:4.2);
 if(d.snow){
  const vx=-(24+speed*.42+Math.max(0,-side)*.20)*accel*pulse;
  const vy=(4+d.r*.7)*accel+meander*.25;
  return {vx,vy,moving,jitterX:0,jitterY:0};
 }
 const isSpeck=d.kind==='speck';
 const baseSlip=(isSpeck?42:78)+rain*(isSpeck?26:52)+(storm?46:0)+speed*.85;
 const vx=-(baseSlip*(.70+d.r*.16)+Math.max(0,-side)*.25)*accel*pulse;
 // Gentle gravity pull + slight vertical drift/meander, staying strongly swept back by ~100 km/h slipstream
 const grav=(5+rain*6+d.r*1.4+(storm?7:0))*accel*pulse;
 const rawVy=grav+meander*accel;
 const maxVy=Math.abs(vx)*.28;
 const vy=Math.max(-maxVy,Math.min(maxVy,rawVy));
 return {vx,vy,moving,jitterX:0,jitterY:0};
}
// 1px Bresenham capillary segment with paired dark-refraction core + hairline sunlit highlight (exact optical look of water lines on glass)
function drawRivuletSeg206(x0,y0,x1,y1,px,darkCol,hiCol,alphaDark,alphaHi){
 const dx=x1-x0,dy=y1-y0;
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/px));
 for(let s=0;s<=steps;s++){
  const f=s/steps;
  const rx=Math.round(x0+dx*f),ry=Math.round(y0+dy*f);
  if(alphaHi>.02){
   ctx.fillStyle=hiCol;
   ctx.globalAlpha=alphaHi;
   ctx.fillRect(rx,ry-px,px,px);
  }
  ctx.fillStyle=darkCol;
  ctx.globalAlpha=alphaDark;
  ctx.fillRect(rx,ry,px,px);
 }
}
// Subtle natural water speck (stationary clinging droplet) or seamless tapered leading tip for a moving rivulet — no bulky block head!
function drawGlassDrop206(cx,cy,px,alpha,snow,night,isStatic,size){
 const x0=Math.round(cx),y0=Math.round(cy);
 if(snow){
  ctx.fillStyle=night?'#8fa9be':'#e4f2fb';
  ctx.globalAlpha=alpha*.64;
  ctx.fillRect(x0,y0,size>.6?px*2:px,px);
  return;
 }
 const colCore=night?'#081726':'#142e40';
 const colSpec=night?'#7eb8d4':'#e4f6ff';
 if(isStatic){
  // Small stationary water droplet clinging to the glass: organic 1-2px dark refraction speck + subtle 1px catchlight
  const w=size>.62?px*2:px;
  const h=size>.84?px*2:px;
  ctx.fillStyle=colCore;
  ctx.globalAlpha=alpha*.58;
  ctx.fillRect(x0,y0,w,h);
  ctx.fillStyle=colSpec;
  ctx.globalAlpha=alpha*.52;
  ctx.fillRect(x0,y0-px,px,px);
  if(h>=px*2){
   ctx.fillStyle=colCore;
   ctx.globalAlpha=alpha*.28;
   ctx.fillRect(x0+w,y0,px,px);
  }
  return;
 }
 // Moving rivulet: sleek, seamless 1-2px tapered tip at the exact same optical weight as its meandering line (no chunky head!)
 ctx.fillStyle=colCore;
 ctx.globalAlpha=alpha*.60;
 ctx.fillRect(x0,y0,size>.55?px*2:px,px);
 ctx.fillStyle=colSpec;
 ctx.globalAlpha=alpha*.48;
 ctx.fillRect(x0,y0-px,px,px);
}
function screenWeather206(dt){
 const w=weather206;if(!w||reduce)return;
 const id=activeBiome.id,dim=W+'x'+H+id;
 if(dim!==dropSize206){drops206=[];dropCredit206=0;dropSize206=dim}
 const strength=w.screen==='off'?0:w.screen==='low'?.45:1;
 if(!strength||id==='sahara'){drops206=[];dropCredit206=0;return}
 const storm=v16Scene.kind==='storm',rain=w206clamp(w.rain*(storm?1.34:1)),snow=w206clamp(w.snow);
 if(rain<.015&&snow<.015){drops206.length=0;dropCredit206=0;return;}
 const speed=(w.wind||0)+Math.max(0,(w.gust||0)-(w.wind||0))*(.5+.5*Math.sin(weather206Clock*2.4));
 const side=-Math.sin((w.direction??270)*Math.PI/180)*speed;
 const unit=Math.max(.85,H/360);
 const px=Math.max(1,Math.round(H/360));
 // Natural mix: ~48% stationary droplets clinging in place on the glass + ~52% moving meandering rivulets (Wasserfäden)
 const cap=Math.max(12,Math.round((storm?44:28)*strength));
 dropCredit206=Math.min(5,dropCredit206+dt*(rain*(storm?15:8.0)+snow*4.5)*strength);
 while(dropCredit206>=1&&drops206.length<cap){
  dropCredit206--;
  const isSnow=Math.random()<snow/Math.max(.01,rain+snow);
  const isRivulet=!isSnow&&Math.random()<(storm?.58:.48);
  const isStatic=!isSnow&&!isRivulet;
  const pos=spawnEdgeLensPos206(W,H);
  // Moving rivulets prefer entering from right/outer margins so their thin lines glide naturally across the edge
  if(isRivulet&&pos.x<W*.22&&Math.random()<.65)pos.x=W*(.74+Math.random()*.24);
  const life=isStatic?(2.6+Math.random()*3.8):(isRivulet?(2.0+Math.random()*2.6):(1.4+Math.random()*1.8));
  const r=isRivulet?(1.15+Math.random()*(storm?1.25:.95)):(.65+Math.random()*.85);
  drops206.push({
   x:pos.x,y:pos.y,r,size:Math.random(),age:0,life,
   seed:Math.random()*6.28,
   // Stationary droplets stay put for their entire lifetime (delay > life); rivulets briefly cling then streak!
   delay:isStatic?(life+1):(isRivulet?((storm?(.06+Math.random()*.22):(.14+Math.random()*.45))/(1+speed*.01)):(.18+Math.random()*.35)),
   kind:isSnow?'snow':(isRivulet?'rivulet':'static'),
   snow:isSnow,
   trail:[]
  });
 }
 const night=(v16Scene?.night||0)>.45;
 const colThreadDark=night?'#081726':'#142e40';
 const colThreadHi=night?'#6aa2be':'#d8f1fc';
 ctx.save();
 for(const d of drops206){
  d.age+=dt;
  const step=lensDropStep206(d,rain,storm,speed,side);
  d.x+=unit*step.vx*dt;d.y+=unit*step.vy*dt;
  const a=strength*Math.max(0,Math.min(1,d.age*7,(d.life-d.age)*1.15))*(d.snow?.64:.84);
  const isStatic=d.kind==='static';
  // Stationary droplets stay fixed on glass with only micro-tremble from airflow
  const drawX=d.x+(isStatic?step.jitterX*.55:step.jitterX)*unit;
  const drawY=d.y+(isStatic?step.jitterY*.55:step.jitterY)*unit;
  const isMoving=!isStatic&&step.moving>0&&Math.hypot(step.vx,step.vy)>8;

  // Record meandering glass capillary track behind moving rivulets
  if(!d.snow&&isMoving){
   const minStep=Math.max(2,px*2.2);
   const last=d.trail.length?d.trail[d.trail.length-1]:null;
   if(!last||Math.hypot(drawX-last.x,drawY-last.y)>=minStep){
    d.trail.push({x:drawX,y:drawY,age:0,pinch:Math.random()});
    if(d.trail.length>36)d.trail.shift();
   }
  }

  // Draw thin meandering capillary water thread (Wasserfaden) + pinched-off trailing micro-beads
  const trailLife=1.20;
  for(let j=d.trail.length-1;j>=0;j--){
   const tp=d.trail[j];
   tp.age+=dt;
   if(tp.age>=trailLife){d.trail.splice(j,1);continue;}
  }
  if(d.trail.length>=2){
   const nT=d.trail.length;
   for(let j=1;j<nT;j++){
    const p0=d.trail[j-1],p1=d.trail[j];
    const lifeFrac=1-p1.age/trailLife;
    const posFrac=j/nT;
    const tf=lifeFrac*(.32+.68*posFrac);
    if(tf<.05)continue;
    if(lifeFrac<.42&&posFrac<.45){
     if(p1.pinch>.62){
      ctx.fillStyle=colThreadDark;
      ctx.globalAlpha=a*tf*.58;
      ctx.fillRect(Math.round(p1.x),Math.round(p1.y),px,px);
      ctx.fillStyle=colThreadHi;
      ctx.globalAlpha=a*tf*.40;
      ctx.fillRect(Math.round(p1.x),Math.round(p1.y)-px,px,px);
     }
     continue;
    }
    drawRivuletSeg206(p0.x,p0.y,p1.x,p1.y,px,colThreadDark,colThreadHi,a*tf*.58,a*tf*.34);
   }
   const tip=d.trail[nT-1];
   drawRivuletSeg206(tip.x,tip.y,drawX,drawY,px,colThreadDark,colThreadHi,a*.60,a*.36);
  }

  // Draw stationary clinging droplet OR subtle seamless leading tip of a moving rivulet
  drawGlassDrop206(drawX,drawY,px,a,d.snow,night,isStatic||!isMoving,d.size??.5);
 }
 ctx.restore();
 drops206=drops206.filter(d=>d.age<d.life&&d.y<H+24&&d.x>-48&&d.x<W+36);
}
function dust043(t,dt,w){
 Horizons043.blow(ctx,W,H,v16Scene,w,depth);
}


/* Shared object inventory: live catalogs are enumerated on demand; register new standalone scenery renderers here. */
function windillionObjectCatalog(options){
const entries=[];const add=(cat,id,name,fn,info='',scale=1)=>entries.push({cat,id,name,fn,info,scale});
for(const a of Objects03.catalog)add('Flugverkehr / Höhenobjekte',a[0],a[1],(c,t)=>{c.save();Objects03.sprite(c,a[0],t,{});c.restore();},`${a[2]}–${a[3]} m · Sprite-Nennbreite ${a[4]} px`);
add('Special Events','blue-hornet','Blue Angels – F/A-18E',(c,t)=>BlueAngelsPreview.jet(c,1,0,0,1,0,options.roll*Math.PI/180,0,t,0),'Originalmodell · V6',1);
add('Special Events','blue-show','Blue Angels – Vorführung',(c,t)=>Special042.bluePreview(c,t,W,H,options.humid),'Originalchoreografie · 1× · simulierter Aufstieg',0);
add('Spielerflugzeug','lak','LAK-12',(c,t)=>{paint195(W/2,H/2,t,0,options.roll*Math.PI/180,0,.15,0,false);},'Originalrenderer',0);add('Spielerflugzeug','gold','LAK-12 · Gold',(c,t)=>paint195(W/2,H/2,t,0,options.roll*Math.PI/180,0,.15,0,true),'Originalrenderer',0);
for(const id of Object.keys(fauna13))add('Tiere',id,id,(c,t)=>groundedAnimal(id,0,15,1.5,t));add('Tiere','heron','Reiher',(c,t)=>flyingBird(0,0,2,t,'heron'));
for(const id of ['pine','larch','mixed','broad','autumn','jungle'])add('Vegetation',id,id,(c,t)=>tree10(0,65,125,id,t,3,'#527b50',3));add('Vegetation','acacia','Akazie',(c,t)=>acacia10(0,65,110,t,3,'#587b43'));
add('Gebäude / Verkehr','barn','Scheune',(c,t)=>barn9(-35,35,2));add('Gebäude / Verkehr','windmill','Windmühle',(c,t)=>windmill9(0,50,2,t));add('Gebäude / Verkehr','tokio','Tokio · Sumida',(c,t)=>Tokio048.showFlight(c,t,W,H,v16Scene,options.height,false,options.wind),'Höhe in Metern · Seitenflug',0);
add('Gebäude / Verkehr','tokio-flight','Tokio · Aufstieg',(c,t)=>Tokio048.showFlight(c,t,W,H,v16Scene,0,true,options.wind),'Sumida bis 8’000 m · 1×',0);
if(window.Valleys)for(const [id,key,title] of [['crop','provence','Provence']]){
 for(const auto of [false,true])add('Landschaften',key+(auto?'-flight':''),title+(auto?' · Aufstieg':' · Seitenflug'),(c,t)=>Valleys.show(c,t,W,H,v16Scene,id,options.height,auto,options.wind),auto?'Sonnenblumenfeld bis 8’000 m · 1×':'Höhe in Metern',0)
}
if(window.Steppe){
 for(const auto of [false,true])add('Landschaften',auto?'steppe-flight':'steppe',auto?'Mongolische Steppe · Aufstieg':'Mongolische Steppe · Seitenflug',(c,t)=>Steppe.showFlight(c,t,W,H,v16Scene,options.height,auto,options.wind),auto?'Herde und Flusstal bis 32’000 m':'Tiefflug über Gras und Wasserstellen',0);
}
if(window.EvergreenForest){
 const e=window.EvergreenForest;
 add('Landschaften','enf','Immergrüner Nadelwald · Seitenflug',(c,t)=>e.showFlight(c,t,W,H,v16Scene,options.height,false,options.wind),'Höhe in Metern · Flussplateau & 200-m-Klippe',0);
 add('Landschaften','enf-flight','Immergrüner Nadelwald · Aufstieg',(c,t)=>e.showFlight(c,t,W,H,v16Scene,0,true,options.wind),'Flussplateau → Wasserfall und Güterzug am See → 8’000 m · 1×',0);
}
if(window.Maldives){
 for(const auto of [false,true])add('Landschaften','maldives'+(auto?'-flight':''),'Malediven'+(auto?' · Aufstieg':' · Seitenflug'),(c,t)=>Maldives.show(c,t,W,H,v16Scene,options.height,auto,options.wind),auto?'Aufstieg vom Wasser bis auf 3’000 m · 1×':'Höhe in Metern',0)
}
if(window.SriLanka){
 for(const auto of [false,true])add('Landschaften',auto?'srilanka-flight':'srilanka',auto?'Sri Lanka – Ella · Aufstieg':'Sri Lanka – Ella · Seitenflug',(c,t)=>SriLanka.showFlight(c,t,W,H,v16Scene,options.height,auto,options.wind),auto?'Nine Arch Bridge & blauer Zug bis 32’000 m · 1×':'Kurven-Tiefflug neben dem Hochlandzug',0);
}
if(window.GrandCanyon){
 const canyon=window.GrandCanyon;
 add('Landschaften','grand-canyon','Grand Canyon · Seitenflug',(c,t)=>canyon.showFlight(c,t,W,H,v16Scene,options.height,false,options.wind),'Höhe in Metern',0);
 add('Landschaften','grand-canyon-flight','Grand Canyon · Aufstieg',(c,t)=>canyon.showFlight(c,t,W,H,v16Scene,0,true,options.wind),'Colorado River bis 8’000 m · 1×',0);
}
if(window.Kilimanjaro){
 const k=window.Kilimanjaro;
 add('Landschaften','kilimanjaro','Kilimandscharo · Tiefflug',(c,t)=>k.showFlight(c,t,W,H,v16Scene,options.height,false,options.wind),'Höhe in Metern · Seitenflug',0);
 add('Landschaften','kilimanjaro-flight','Kilimandscharo · Aufstieg',(c,t)=>k.showFlight(c,t,W,H,v16Scene,0,true,options.wind),'Tiefflug und Aufstieg bis 32’000 m · 1×',0);
 const detail=(cat,id,name,frame,scale=1)=>add(cat,'kili-'+id,name+' · Kilimandscharo',(c,t)=>{
  c.imageSmoothingEnabled=false;
  const img=frame(t);c.drawImage(img,-img.width/2,-Math.floor(img.height/2))
 },'Originalgrafik',scale);
 ['Elefant','Giraffe','Zebra','Gnu'].forEach((name,i)=>detail('Tiere',['elephant','giraffe','zebra','gnu'][i],name,t=>k.walker(i,Math.floor(t*10)%12)));
 detail('Tiere','bird','Vogel im Flug',t=>k.bird(Math.floor(t*44)%8,0),2);
 detail('Tiere','bird-rest','Vogel im Gras',()=>k.bird(8,1),2);
 detail('Vegetation','acacia','Schirmakazie',()=>k.acacia(3),.75);
 detail('Gebäude / Verkehr','jeep','Safari-Jeep',t=>k.jeep(Math.floor(t*19)%4,0));
}
for(const id of ['rain','snow','screenrain','screensnow'])add('Wettereffekte',id,id,(c,t)=>{weather206={wind:options.wind,direction:270,humidity:options.humid,rain:id.includes('rain')?1:0,snow:id.includes('snow')?1:0,screen:'full'};if(id.startsWith('screen'))screenWeather206(1/60);else v16Weather(t,1/60);},'Originaleffekt',0);

for(const i of MixedForest.treeTypes)add('Vegetation','mixed-tree-'+i,'Mischwald · Variante '+(i+1),(c,t)=>MixedForest.tree(0,65,125,i,7,t,3));
add('Vegetation','palm','Palme',(c,t)=>v16Palm(0,65,110,7));
add('Gebäude / Verkehr','mixed-house','Schweizer Bauernhaus',(c,t)=>MixedForest.house(0,45,2,7));
add('Tiere','mixed-cow','Kuh · Mischwald',(c,t)=>MixedForest.cow(0,15,3,7,t));
return entries;
}
