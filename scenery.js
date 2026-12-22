const sceneryBuild2067="0.4.43";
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
 ebf:{amp:[.16,.10,.055,.026],y:[.02,.10,.20,.36],speed:[.13,.32,.62,1],freq:[.005,.012,.016,.025],seed:182,trees:33},
 dnf:{amp:[.17,.09,.05],y:[.05,.19,.37],speed:[.16,.43,1],freq:[.004,.009,.014],seed:96,trees:24},
 dbf:{amp:[.13,.11,.048,.025],y:[.0,.14,.27,.40],speed:[.14,.34,.65,1],freq:[.007,.009,.019,.028],seed:209,trees:23},
 mix:{amp:[.26,.13,.07,.027],y:[.06,.14,.28,.42],speed:[.10,.26,.55,1],freq:[.004,.008,.012,.020],seed:66,trees:23},
 csh:{amp:[.14,.08,.04],y:[.06,.20,.36],speed:[.15,.48,1],freq:[.005,.013,.021],seed:244},
 osh:{amp:[.08,.035,.015],y:[.05,.22,.37],speed:[.14,.48,1],freq:[.003,.008,.015],seed:115},
 wsav:{amp:[.065,.04,.025],y:[.03,.19,.37],speed:[.18,.55,1],freq:[.004,.009,.014],seed:119,trees:13},
 sav:{amp:[.035,.016,.007],y:[.09,.23,.37],speed:[.10,.42,1],freq:[.003,.007,.012],seed:35,trees:9},
 grass:{amp:[.15,.09,.04],y:[.03,.19,.37],speed:[.12,.43,1],freq:[.003,.006,.011],seed:48},
 wet:{amp:[.014,.008,.006],y:[.07,.22,.38],speed:[.15,.45,1],freq:[.003,.01,.015],seed:85},
 snow:{amp:[.27,.15,.06],y:[.05,.22,.39],speed:[.10,.37,1],freq:[.004,.009,.018],seed:183}
};
let v16Light=null,v16ColorCache=new Map(),v16LastLight='',v16Scene={night:0,wet:0,kind:'clear',cloud:0},v16Sky=null,v16CloudBoxes=[],v16Milk=0,v16Puffs=[],v16PuffClock=0;
function v16Shade(c){if(!v16Light||typeof c!=='string'||!/^#[0-9a-f]{6}$|^rgb\(\d+,\d+,\d+\)$/i.test(c))return c;if(c==='#ffdf8b'||c==='#ffb85f'||c==='#ffd998')return c;const old=v16ColorCache.get(c);if(old)return old;const r=c.startsWith('#')?hexRGB(c):c.match(/\d+/g).map(Number),out=rgb(r.map((v,i)=>clamp(Math.round(v*v16Light[i]+v16Light[i+3]),0,255)));v16ColorCache.set(c,out);return out;}
function v16Climate(kind,id){const tropical=['sigiriya','ebf','sav','wsav','osh','water'].includes(id);if(kind==='snow'&&(tropical||id==='csh'))return 'rain';if((kind==='rain'||kind==='storm')&&id==='snow')return 'snow';return kind;}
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
 if(id==='snow'){antarctic69(ground,travel,t);return;}if(id==='mix'){MixedForest.draw(ground,travel,t);return;}if(id==='ebf'){RF.draw(ground,travel,t);return;}if(id==='dbf'){AutumnForest.draw(ground,travel,t);return;}if(id==='barren'){
  const canyon=window.GrandCanyon;
  if(canyon?.ready())canyon.scene(ctx,W,H,depth,canyon.time,v16Scene);
  else v16Canyon(ground,travel,t);
  return;
 }if(id==='water'){v16Islands(ground,travel,t,p);return;}if(id==='urban'){urban10(ground,travel,t,p);return;}if(id==='crop'||id==='mosaic'){farmland13(ground,travel,t,p,id==='mosaic');return;}
 const cfg=V16land[id]||V16land.mix,n=cfg.y.length,forest=['enf','ebf','dnf','dbf','mix'].includes(id),sav=['sav','wsav'].includes(id);
 if(['enf','mix','snow'].includes(id))ridge(ground+H*.12,H*(id==='snow'?.42:.33),cfg.seed,p[0],shadeHex(p[0],1.13),id==='snow'||id==='enf'?'#e2edf0':null,travel*.08);
 for(let k=0;k<n;k++){const f=k/(n-1),d=travel*cfg.speed[k],c=p[Math.min(4,1+Math.round(f*3))],ppm=unit*(.35+1.65*f),surf=v16Surface(ground+H*cfg.y[k],d,H*cfg.amp[k],cfg.seed+k*37,cfg.freq[k],c);if(surf(d)>H+H*.45)continue;
  if(id==='wet'){const a=[],b=[];for(let x=-4;x<=W+4;x+=4){const y=surf(x+d)+H*.045+Math.sin((x+d)*.008+k)*H*.018;a.push([x,y]);b.unshift([x,y+H*(.04+f*.05)]);}poly([...a,...b],'#508a95');line(a,'#a9c9bc',1);worldSlots(d,17+f*8,44+k,(x,i,wx)=>{const y=surf(wx)+H*.043;if(rand(i+4)>.28)for(let j=0;j<3;j++)grass10(x+j*3,y,Math.max(2,ppm*(1.4+rand(i+j))),t,i+j,'#849b61');else rect(x,y+H*.04,8,1,'#b6d3cb')});}
  if(forest){const spacing=(id==='ebf'?12:id==='dnf'?16:id==='dbf'?12:15)*(1+f*.65)*unit;worldSlots(d,Math.max(7,spacing),cfg.seed+k*17,(x,i,wx)=>{const h=ppm*cfg.trees*(.66+rand(i*3+9)*.78),y=surf(wx)+2,typ=id==='enf'?'pine':id==='mix'?(i%3===0?'pine':'mixed'):kind;tree10(x,y,h,typ,t,i,c,k);if(id==='ebf'&&i%7===0){v16Palm(x+5,y,h*.57,i);line([[x-h*.14,y-h*.7],[x-h*.22,y-h*.35],[x-h*.12,y-h*.18]],'#456a3f',1);}if(id==='enf'&&v16Scene.kind==='snow'){line([[x,y-h],[x-h*.15,y-h*.73]],'#dce9e9',1);}});
    if(id==='ebf'&&k===1){worldSlots(d,310*unit,301,(x,i,wx)=>{const y=surf(wx)+H*.08,h=H*.12;poly([[x-16,y-h],[x+12,y-h],[x+9,y],[x-12,y]],'#4c655a');for(let j=0;j<5;j++)rect(x-7+j*3,y-h,2,h,j%2?'#b6d9d7':'#77b8be');pixelOval(x,y,20,4,'#99c5c0');});}
  }else if(sav){worldSlots(d,(id==='sav'?130:70)*unit*(.8+f*.4),cfg.seed+k*13,(x,i,wx)=>{if(rand(i+19)<.83){const h=ppm*cfg.trees*(.7+rand(i)*.8),y=surf(wx)+2;if(id==='wsav'&&i%3===0){const w=h*.22;rect(x-w*.5,y-h*.72,w,h*.72,'#806849');for(let j=-1;j<=1;j++)line([[x,y-h*.6],[x+j*h*.28,y-h*.89]],'#806849',Math.max(1,w*.27));crown10(x,y-h*.93,h*.35,h*.12,i,c,shadeHex(c,1.27),shadeHex(c,.66));}else acacia10(x,y,h,t,i,'#6b7c47');}});}
  if(['csh','osh','grass','sav','wsav'].includes(id)){worldSlots(d,(id==='csh'?11:id==='osh'?28:17)*unit,cfg.seed+k*11,(x,i,wx)=>{const y=surf(wx)+2,r=rand(i+11);if(id==='csh'||id==='osh'&&r>.6){const h=ppm*(1.4+r*2);crown10(x,y-h*.4,h*1.2,h*.65,i,c,shadeHex(c,1.27),shadeHex(c,.72));}else grass10(x,y,Math.max(2,ppm*(.55+r*1.2)),t,i,shadeHex(c,1.28));});if(id==='osh'&&k===0){worldSlots(d,720*unit,81,(x,i,wx)=>{const y=surf(wx),w=75*unit,h=H*.08;poly([[x-w,y],[x-w*.6,y-h*.65],[x-w*.2,y-h],[x+w*.45,y-h*.87],[x+w,y]],'#a66d50');line([[x-w*.6,y-h*.65],[x-w*.2,y-h],[x+w*.45,y-h*.87]],'#d19770',2);});}}
  if(id==='snow'){worldSlots(d,75*unit,cfg.seed+k,(x,i,wx)=>{const y=surf(wx)+8,h=7+rand(i)*H*.065;poly([[x-20,y],[x-9,y-h],[x+9,y-h*.82],[x+20,y]],'#d9e8ed');poly([[x-9,y-h],[x+9,y-h*.82],[x+20,y],[x+4,y]],'#92b4c4');line([[x-24,y+8],[x-4,y+5],[x+12,y+10]],'#769eaf',1);});}
  if(k===n-1){const period=W+180,ax=((W*.76+t*10-d)%period+period)%period-75,ay=surf(ax+d)+H*.032;if(id==='ebf'||id==='wet'){flyingBird(ax,ay-H*.16,Math.max(.07,ppm*.045),t,id==='ebf'?'parrot':'heron');}else if(id==='snow'){for(let j=0;j<3;j++){const xx=ax+j*5,yy=ay+j%2*2;rect(xx,yy-4*ppm,Math.max(1,ppm*1.1),Math.max(2,ppm*2),'#293a49');rect(xx+ppm*.4,yy-3*ppm,Math.max(1,ppm*.55),Math.max(1,ppm*1.5),'#edf2ef');}}else{v16Animal(biomeStyle().animal,ax,ay,ppm,t);if(sav||id==='grass')v16Animal(biomeStyle().animal,ax+30,surf(ax+30+d)+H*.04,ppm,t+.5);}}
  flecks10(surf,d,c,cfg.seed+k*3,Math.max(13,Math.round(19*unit)));v16Feature(id,k,n,surf,d,ppm,t,c);
 }
}
// Near cloud volumes are drawn in two passes, around the actual aircraft plane.
let v164PoseState={until:0,roll:0,pitch:0,yaw:0,heave:0};
function v164Pose(now,still){if(still)return {roll:0,pitch:0,yaw:0,heave:0};const p=v164PoseState;if(now>=p.until){const q=Math.random(),calm=q<.75,strong=q>.95,storm=v16Scene.kind==='storm',r=a=>(Math.random()*2-1)*a;p.until=now+1000*(calm?5+Math.random()*7:2+Math.random()*3);p.roll=r(calm?.012:.025);p.pitch=r(calm?.006:.025);p.yaw=r(calm?.009:.035);p.heave=r(calm?.001:.004);}
 if(!p.bank||now>p.bank+p.span){p.bank=now+8000+Math.random()*22000;p.span=3400+Math.random()*2400;p.angle=(Math.random()<.5?-1:1)*(.16+Math.random()*.09)}
 return {...p,roll:p.roll+.09*Math.sin(now*.00064)+(now<p.bank?0:p.angle*Math.sin(Math.PI*(now-p.bank)/p.span)**2)};}
// Altitude bands are continuous; altitude measured from game ground, not real sea level.
function v17AtmosProfile(h,kind,id){const tropical=['sigiriya','ebf','sav','wsav','water'].includes(id),shift=tropical?1200:id==='snow'?-700:0,storm=kind==='storm',top=(storm?14500:10500)+shift,cloudEnd=(storm?17000:13900)+shift,rainEnd=(storm?5700:3700)+shift*.45,snowEnd=7200+shift*.45;return {top,cloudEnd,rainEnd,snowEnd,cover:1-ease((h-(top-2200))/3000),rain:1-ease((h-(rainEnd-1800))/1800),snow:1-ease((h-(snowEnd-2300))/2300),high:ease((h-7500)/2300)*(1-ease((h-(cloudEnd-2000))/2000))};}
// Game-world cloud base (metres AGL): stylised climate profiles, modified by weather.
function v18611CloudBase(id,kind){const bases={sahara:3100,sigiriya:710,enf:950,ebf:650,dnf:1100,dbf:1100,mix:1000,csh:1800,osh:2000,wsav:1500,sav:1700,grass:1300,wet:550,crop:1100,urban:1100,mosaic:1100,snow:400,barren:2200,water:450};const base=bases[id]??1100;return Math.max(180,Math.round(base*({cloudy:1,overcast:.65,rain:.60,storm:.75,snow:.65,fog:.65,clear:1}[kind]??1)));}

// Fixed clusters in metres. Project individual lobes, far to near.
// All 10 WMO cloud genera (Ci, Cc, Cs, Ac, As, Ns, Sc, St, Cu, Cb) matched to real-world weather & altitude.
const WindClouds=(()=>{
 const {min,max,round,floor,sqrt,abs,sin,cos}=Math;
 const sat=x=>max(0,min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
 function noise(i){i=Math.imul(i^i>>>16,0x7feb352d);i=Math.imul(i^i>>>15,0x846ca68b);return ((i^i>>>16)>>>0)/4294967296}
 function vnoise(x,y,s){
  const ix=floor(x),iy=floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
  const h=(a,b)=>noise(a*374761+b*668265+s*144269);
  const a=h(ix,iy),b=h(ix+1,iy),c=h(ix,iy+1),d=h(ix+1,iy+1);
  return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;
 }
 const tiles=new Map();
 function sprite(spec,n){
  const key=spec.join('/')+'-'+n;
  if(tiles.has(key)){const img=tiles.get(key);tiles.delete(key);tiles.set(key,img);return img;}
  if(tiles.size>=900)tiles.delete(tiles.keys().next().value);
  const c=document.createElement('canvas');c.width=64;c.height=48;
  const g=c.getContext('2d'),p=g.createImageData(64,48);
  const [type,day,warm,wet,view]=spec;
  const facing=view/3,dusk=warm/7,dayF=day/10,wetF=wet/7;
  // Rasterise a small union of ellipsoids once per lighting/view bucket.
  // The exposed normal and neighbouring skylight drive stepped highlights.
  if(type==='cu'||type==='sc'||type==='cbt'||type==='ac'){
   const count=type==='sc'?15:11,vol=[];
   for(let j=0;j<count;j++){
    const seed=n*157+j*31;
    const u=j===0?0:(noise(seed+1)-.5)*1.45;
    const radius=j===0?.55:(.17+.32*noise(seed+4))*(1-.28*abs(u));
    const ry=min(.81,radius*(type==='sc'?1.05:1.46));
    vol.push([u,.46-ry+.18*(noise(seed+7)-.5)+.12*facing,
      .28*(noise(seed+2)-.5),radius,ry]);
   }
   for(let j=0;j<48;j++)for(let i=0;i<64;i++){
    const x=(i-31.5)/32,y=(j-23.5)/24;
    const grain=vnoise(14*x,12*y,17+n)-.5;
    const rumple=.11*(vnoise(5*x,5*y,n+29)-.5)+.045*grain;
    let front=-1,lum=0;
    for(const [cx,cy,cz,r,b] of vol){
     const u=(x-cx+rumple)/r,v=(y-cy+rumple)/b,q=1-u*u-v*v;
     if(q<=0)continue;
     const normal=sqrt(q),surface=cz+normal*r;
     if(surface<=front)continue;
     front=surface;
     lum=.42+.25*normal-.24*u-.31*v-.28*y+.18*facing+.13*grain;
    }
    if(front<-.2)continue;
    const shade=round(sat(lum-.22*wetF)*7)/7,light=(.25+.75*dayF)*(1-.36*wetF);
    const p0=(j*64+i)*4;
    p.data[p0]=(101+166*shade+30*dusk)*light;
    p.data[p0+1]=(131+132*shade-12*dusk)*light;
    p.data[p0+2]=(164+92*shade-33*dusk)*light+16*(1-dayF);
    p.data[p0+3]=front<.02?193:248;
   }
   g.putImageData(p,0,0);tiles.set(key,c);return c
  }
  // Precompute tuft centers for Altocumulus ('ac') flock
  const tufts=type==='ac'?Array.from({length:7},(_,t)=>({
   x:-.64+t*.21+(noise(n*41+t*7)-.5)*.14,
   y:.18*sin(t*1.3+n)+(noise(n*59+t*11)-.5)*.34,
   rx:.18+.09*noise(n*73+t*13),
   ry:.16+.08*noise(n*89+t*17)
  })):null;
  // Precompute lobe offsets for Cumulus ('cu') & Cumulonimbus tower ('cbt')
  const domeOff=(noise(n*31)-.5)*.34;
  for(let j=0;j<48;j++)for(let i=0;i<64;i++){
   const x=(i-31.5)/32,y=(j-23.5)/24,r=noise(n*123+i+64*j),dither=((i+j)&1)===0;
   const tex=vnoise(x*7+n*3.1,y*7+n*1.7,n+17),fine=vnoise(x*16+n*5,y*14,n+53);
   let q=-1,lum=.5,alpha=255,coolTint=0,darkMul=1;
   if(type==='cu'){
    // Flat condensation base + crisp billowing cauliflower domes
    const flat=.52+.04*(tex-.5);
    if(y<=flat){
     const d0=1-((x-domeOff*.4)/.54)**2-((y+.05)/.72)**2;
     const d1=1-((x+.40)/.35)**2-((y-.16)/.45)**2;
     const d2=1-((x-.40)/.37)**2-((y-.12)/.48)**2;
     const d3=1-((x+domeOff*.6)/.31)**2-((y+.46)/.38)**2;
     q=max(d0,d1,d2,d3)+.13*(tex-.5)+.06*(fine-.5);
     if(q>=0){
      const baseSh=smooth((y-.18)/.32);
      lum=.58-.48*y-.18*x+(.18+.30*facing)*sqrt(max(0,q))+.08*r-.30*baseSh;
     }
    }
   }else if(type==='sc'){
    // Wide lumpy rolled banks with darker flat-ish underbelly
    const roll=.12*sin(x*5.2+n*2.1)+.08*(tex-.5);
    const bot=.56+.05*(fine-.5);
    if(y<=bot){
     q=1-(x/.92)**2-((y-.06-roll)/.54)**2+.16*(tex-.5)+.06*(fine-.5);
     if(q>=0){
      const belly=smooth((y-.12)/.36);
      lum=.46-.36*y-.15*x+(.14+.26*facing)*sqrt(max(0,q))+.06*r-.28*belly;
      if(q<.09&&!dither)q=-1;
     }
    }
   }else if(type==='st'){
    // Very flat, layered hazy Stratus / fog sheet
    const env=1-(x/.96)**2-(y/.44)**2;
    const strata=vnoise(x*3.5+n*2,y*14+n,n+9);
    q=env+.18*(strata-.5)+.07*(fine-.5);
    if(q>=0){
     lum=.46-.14*y+.08*(strata-.5)+.04*r;
     alpha=round(sat(q*2.3*(.72+.28*strata))*215);
    }
   }else if(type==='ac'){
    // Mid-level grouped flock of small cloudlets ("Schäfchenwolken")
    let best=-1,bestU=0,bestV=0;
    for(const t of tufts){
     const dx=(x-t.x)/t.rx,dy=(y-t.y)/t.ry,val=1-dx*dx-dy*dy+.14*(fine-.5);
     if(val>best){best=val;bestU=dx;bestV=dy;}
    }
    q=best;
    if(q>=0){
     lum=.62-.34*bestV-.16*bestU+.18*sqrt(max(0,q))+.07*r;
     alpha=q<.08?175:255;
    }
   }else if(type==='as'){
    // Uniform striated grey-blue Altostratus veil
    const streak=vnoise(x*2.8+n,y*15+n*2,n+31);
    q=1-(x/.97)**2-(y/.58)**2+.16*(streak-.5);
    if(q>=0){
     lum=.38-.12*y+.12*(streak-.5)+.04*r;
     alpha=round(sat(q*2.1)*195);
     coolTint=.18;
    }
   }else if(type==='ns'){
    // Dark brooding Nimbostratus with ragged lower pannus & slanted precipitation curtains
    const shearX=x+(y-.18)*.26;
    const fall=vnoise(shearX*22+n*7,y*3.2+n,n+77);
    if(y<.32){
     q=1-(x/.95)**2-((y+.14)/.62)**2+.20*(tex-.5)+.08*(fine-.5);
     if(q>=0){
      lum=.30-.22*y-.12*x+.10*sqrt(max(0,q))+.05*r;
      darkMul=.76;coolTint=.24;
     }
    }else{
     const env=1-(x/.88)**2-((y-.28)/.72)**2;
     const curtain=env+.22*(fall-.5);
     if(curtain>.06&&fall>.36){
      q=curtain;
      const fade=sat(1-(y-.28)/.70);
      lum=.22+.12*fall+.05*r;
      darkMul=.72;coolTint=.28;
      alpha=round(sat(curtain*1.7)*fade*185);
     }
    }
   }else if(type==='ci'){
    // Delicate high-altitude wind-swept ice-crystal feathers & hooked mare's tails
    const curve=.22*sin(x*2.2+n*1.9)+.26*max(0,x-.22)**2*(n%2?1:-1)-.10;
    const dy1=abs(y-curve),dy2=abs(y-(curve+.24-.12*x)),dy3=abs(y-(curve-.21+.09*x));
    const fib=vnoise(x*13+n*4,y*24,n+41);
    const w1=1-dy1/(.11+.07*fib),w2=.82-dy2/(.08+.05*fib),w3=.75-dy3/(.07+.05*fib);
    const mask=max(0,1-(x/.96)**2);
    q=max(w1,w2,w3)*mask-.15+.26*(fib-.45);
    if(q>=0){
     lum=.86+.12*fib+.04*r;
     alpha=round(sat(q*2.4)*225);
     coolTint=-.08;
    }
   }else if(type==='cc'){
    // Crisp high-altitude rippled "Makrelenhimmel" tiny white ice flecks
    const env=1-(x/.92)**2-(y/.72)**2;
    if(env>0){
     const wave=sin(x*17+y*5+tex*3.1)*cos(x*6-y*15+n*2.3);
     q=env*(.42+.58*wave)-.16+.08*(fine-.5);
     if(q>=0){
      lum=.84+.14*sat(wave)+.04*r;
      alpha=round(sat(q*3.2)*230);
      coolTint=-.05;
     }
    }
   }else if(type==='cs'){
    // Wide translucent milky Cirrostratus ice halo veil
    const env=1-(x/.97)**2-(y/.54)**2;
    if(env>0){
     const veilTex=vnoise(x*4+y*7+n,y*13,n+61);
     q=env+.16*(veilTex-.5);
     if(q>=0){
      lum=.86+.10*veilTex;
      alpha=round(sat(q*1.6)*108);
     }
    }
   }else if(type==='cb'){
    // Dark flat stormy Cumulonimbus shelf base + rain shafts underneath
    const shearX=x+(y-.35)*.22,fall=vnoise(shearX*20+n*5,y*3.5,n+91);
    if(y<=.48){
     q=1-(x/.94)**2-((y+.04)/.56)**2+.15*(tex-.5);
     if(q>=0){
      const under=smooth((y-.10)/.30);
      lum=.34-.22*y-.10*x+.09*sqrt(max(0,q))-.18*under+.04*r;
      darkMul=.64;coolTint=.32;
     }
    }else{
     const env=1-(x/.80)**2-((y-.44)/.54)**2;
     if(env>0&&fall>.42){
      q=env;
      lum=.20+.10*fall;
      darkMul=.62;coolTint=.34;
      alpha=round(sat(1-(y-.44)/.54)*sat((fall-.38)*3)*175);
     }
    }
   }else if(type==='cbt'){
    // Towering convective Cumulonimbus cauliflower column (sunlit side, brooding flank)
    const waist=.70+.12*sin(y*3.4+n)+.14*(tex-.5);
    q=1-(x/waist)**2-(y/.92)**2+.18*(tex-.5)+.07*(fine-.5);
    if(q>=0){
     lum=.54-.28*x-.22*y+(.22+.26*facing)*sqrt(max(0,q))+.07*r;
     darkMul=.88;coolTint=.12;
    }
   }else if(type==='cba'){
    // Flared high Cumulonimbus Anvil / Incus with overshooting top & overhang shadow
    const topLim=-.56-.24*max(0,1-(x/.38)**2)+.05*(tex-.5);
    const flare=y<0?.95:.62*(1-y*.65);
    if(y>=topLim){
     q=1-(x/flare)**2-((y+.18)/.66)**2+.14*(tex-.5)+.05*(fine-.5);
     if(q>=0){
      const overhang=smooth((y-.02)/.32);
      lum=.76-.36*y-.14*x+.18*sqrt(max(0,q))+.05*r-.36*overhang;
      coolTint=overhang*.22;
     }
    }
   }
   if(q<0||alpha<=0)continue;
   lum=floor(6*sat(lum))/6;
   const k=4*(64*j+i),v=(.24+.76*dayF)*darkMul*(1-wetF*.032);
   p.data[k]=sat(((119+151*lum+warm*6-coolTint*42)*v)/255)*255;
   p.data[k+1]=sat(((151+115*lum-warm*3-coolTint*16)*v+7*(1-dayF))/255)*255;
   p.data[k+2]=sat(((190+68*lum-warm*9+coolTint*34)*v+22*(1-dayF))/255)*255;
   p.data[k+3]=alpha;
  }
  g.putImageData(p,0,0);tiles.set(key,c);return c
 }
 function cloudSpecs(kind,id,base,pathFloor){
  const tropical=['sigiriya','ebf','sav','wsav','water'].includes(id),polar=id==='snow',dry=['sahara','barren','osh','csh'].includes(id),damp=id==='water'||id==='wet'||id==='enf'||polar;
  const shift=tropical?1200:polar?-700:0;
  const midBase=max(base+1750,min(5200,base+2250+shift*.35));
  const highBase=8900+shift*.75,tropopause=11300+shift*1.05;
  const lowBase=max(pathFloor+180,base+220);
  if(kind==='clear')return [
   ...(polar?[]:[{slot:0,type:'cu',alt:lowBase+30,spreadY:180,prob:dry?.11:tropical?.25:.20,lobes:7,minStep:2400,rScale:.25,rVar:.14,hBase:155,hVar:130,wet:.04,shadow:.88,alpha:.93,maxDist:95000}]),
   {slot:6,type:'ci',alt:highBase+450,spreadY:1300,prob:.24,lobes:5,minStep:5800,rScale:.32,rVar:.24,hBase:145,hVar:105,wet:0,shadow:0,alpha:.76,maxDist:155000},
   {slot:7,type:'cc',alt:highBase-400,spreadY:700,prob:.09,lobes:4,minStep:5600,rScale:.27,rVar:.18,hBase:110,hVar:70,wet:0,shadow:0,alpha:.68,maxDist:140000}
  ];
  if(kind==='cloudy')return [
   {slot:0,type:'cu',alt:lowBase+40,spreadY:220,prob:polar?.13:dry?.27:.41,lobes:8,minStep:2350,rScale:.28,rVar:.17,hBase:185,hVar:155,wet:.16,shadow:.90,alpha:.95,maxDist:125000},
   {slot:1,type:'sc',alt:lowBase+340,spreadY:260,prob:.34,lobes:9,minStep:2600,rScale:.31,rVar:.22,hBase:165,hVar:135,wet:.26,shadow:.65,alpha:.90,maxDist:135000},
   {slot:3,type:'ac',alt:midBase+350,spreadY:650,prob:.38,lobes:7,minStep:3600,rScale:.29,rVar:.20,hBase:150,hVar:105,wet:.14,shadow:.15,alpha:.85,maxDist:155000},
   {slot:6,type:'ci',alt:highBase+500,spreadY:1200,prob:.32,lobes:5,minStep:5800,rScale:.34,rVar:.24,hBase:150,hVar:100,wet:0,shadow:0,alpha:.78,maxDist:155000},
   {slot:7,type:'cc',alt:highBase-350,spreadY:750,prob:.18,lobes:5,minStep:5600,rScale:.29,rVar:.20,hBase:115,hVar:75,wet:0,shadow:0,alpha:.72,maxDist:145000}
  ];
  if(kind==='overcast')return [
   {slot:2,type:'st',alt:max(pathFloor+110,base-40),spreadY:160,prob:damp?.36:.14,lobes:7,minStep:2600,rScale:.35,rVar:.22,hBase:110,hVar:85,wet:.56,shadow:.25,alpha:.82,maxDist:95000},
   {slot:1,type:'sc',alt:lowBase+40,spreadY:240,prob:.88,lobes:10,minStep:2250,rScale:.37,rVar:.24,hBase:200,hVar:150,wet:.62,shadow:.42,alpha:.96,maxDist:145000},
   {slot:3,type:'ac',alt:midBase,spreadY:450,prob:.34,lobes:7,minStep:3500,rScale:.31,rVar:.22,hBase:155,hVar:100,wet:.40,shadow:0,alpha:.82,maxDist:155000},
   {slot:4,type:'as',alt:midBase+1050,spreadY:550,prob:.82,lobes:8,minStep:3900,rScale:.44,rVar:.26,hBase:185,hVar:125,wet:.44,shadow:0,alpha:.88,maxDist:155000},
   {slot:8,type:'cs',alt:highBase+250,spreadY:950,prob:.55,lobes:6,minStep:6000,rScale:.50,rVar:.28,hBase:140,hVar:90,wet:.08,shadow:0,alpha:.68,maxDist:155000}
  ];
  if(kind==='rain'||kind==='snow'){
   const snow=kind==='snow';
   return [
    {slot:2,type:'st',alt:max(pathFloor+100,base-90),spreadY:180,prob:.62,lobes:7,minStep:2400,rScale:.33,rVar:.20,hBase:120,hVar:95,wet:snow?.58:.82,shadow:.22,alpha:.86,maxDist:110000},
    {slot:5,type:'ns',alt:max(pathFloor+280,base+420),spreadY:440,prob:.94,lobes:10,minStep:2450,rScale:.40,rVar:.24,hBase:380,hVar:260,wet:snow?.66:.96,shadow:.34,alpha:.96,maxDist:155000},
    {slot:4,type:'as',alt:midBase+750,spreadY:550,prob:.86,lobes:8,minStep:3900,rScale:.44,rVar:.26,hBase:220,hVar:145,wet:snow?.44:.62,shadow:0,alpha:.90,maxDist:155000},
    {slot:8,type:'cs',alt:highBase+350,spreadY:1050,prob:.58,lobes:6,minStep:6000,rScale:.50,rVar:.28,hBase:140,hVar:90,wet:.08,shadow:0,alpha:.66,maxDist:155000}
   ];
  }
  if(kind==='fog')return [
   {slot:2,type:'st',alt:max(pathFloor+75,min(540,base*.58)),spreadY:140,prob:.92,lobes:9,minStep:2250,rScale:.42,rVar:.25,hBase:140,hVar:110,wet:.42,shadow:.20,alpha:.90,maxDist:115000},
   {slot:1,type:'sc',alt:max(pathFloor+340,base+620),spreadY:220,prob:.74,lobes:8,minStep:2600,rScale:.37,rVar:.22,hBase:165,hVar:115,wet:.32,shadow:.25,alpha:.88,maxDist:130000},
   {slot:6,type:'ci',alt:highBase+500,spreadY:1200,prob:.26,lobes:5,minStep:5800,rScale:.32,rVar:.22,hBase:140,hVar:100,wet:0,shadow:0,alpha:.74,maxDist:155000}
  ];
  // storm: dark scud + Cumulus congestus + Altocumulus castellanus + rain shield + Cumulonimbus vertical supercells (base -> broad shaft -> anvil) + cirrus plumes
  return [
   {slot:2,type:'st',alt:max(pathFloor+90,base-70),spreadY:160,prob:.52,lobes:6,minStep:2500,rScale:.30,rVar:.20,hBase:115,hVar:85,wet:.92,shadow:.28,alpha:.86,maxDist:110000},
   {slot:0,type:'cu',alt:lowBase+200,spreadY:280,prob:.36,lobes:7,minStep:2800,rScale:.29,rVar:.18,hBase:290,hVar:200,wet:.50,shadow:.75,alpha:.94,maxDist:135000},
   {slot:3,type:'ac',alt:midBase+500,spreadY:650,prob:.42,lobes:7,minStep:3600,rScale:.29,rVar:.20,hBase:180,hVar:120,wet:.56,shadow:.14,alpha:.86,maxDist:155000},
   {slot:5,type:'ns',alt:max(pathFloor+360,base+1200),spreadY:700,prob:.65,lobes:8,minStep:3100,rScale:.38,rVar:.22,hBase:310,hVar:210,wet:.94,shadow:.38,alpha:.94,maxDist:155000},
   {slot:9,type:'cbTower',alt:max(pathFloor+240,base+120),topAlt:tropopause,spreadY:650,prob:.46,minStep:8200,rScale:.44,rVar:.20,hBase:440,hVar:210,wet:1.0,shadow:1.05,alpha:.97,maxDist:155000},
   {slot:6,type:'ci',alt:tropopause+450,spreadY:950,prob:.46,lobes:5,minStep:5800,rScale:.38,rVar:.26,hBase:160,hVar:110,wet:.05,shadow:0,alpha:.78,maxDist:155000}
  ];
 }
 let elapsed=0,drift=0,front=0;
 function tick(dt,wind,still){if(!still){elapsed+=dt;drift+=dt*min(90,max(0,Number(wind)||0))*(-Math.sin((weather206?.direction??270)*Math.PI/180))/3.6}}
 function draw(g,w,h,z,s,id,time,wind,viewer=false){
  const extra=window.Horizons043?.[id],plains=id==='grass'&&window.Steppe,sav=id==='sav'&&window.Kilimanjaro,sea=id==='water',prov=id==='crop',city=id==='urban',canyon=id==='barren',enf=id==='enf'&&window.EvergreenForest?.ready();
  const near=sea?Maldives.close(z):prov&&window.Valleys?Valleys.close(z):city&&window.Tokio048?Tokio048.close(z):enf?EvergreenForest.close(z):0;
  const focus=WindWorld.lens(w,h);
  const canyonMid=.534-.26*smooth(z/1750),canyonBlend=smooth((z-800)/1600);
  const mid=extra?h*extra.midAt(z):plains?h*plains.midAt(z):sav?h*sav.midAt(z):canyon?h*(canyonMid+canyonBlend*(.25-canyonMid)):h*(.25+(sea?.30:prov?.22:city?.17:enf?.21:0)*near);
  const eye=extra?extra.cameraEye(z):plains?plains.cameraEye(z):sav?sav.cameraEye(z):enf&&EvergreenForest.cameraEye?EvergreenForest.cameraEye(z,time,viewer):max(1.5,z+1.5),horizon=mid+focus*sqrt(eye/3185500);
  const kind=['clear','cloudy','overcast','rain','storm','fog','snow'].includes(s.kind)?s.kind:'clear';
  const wet=s.cloud??s.cover??0,night=s.night||0,warm=max(s.dawn||0,s.dusk||0);
  const base=v18611CloudBase(id,kind),dayBucket=round((1-night)*10),warmBucket=round(warm*7);
  const travel=(sea||prov||city||canyon||sav||enf||extra||plains?time:elapsed)*100/3.6-(viewer?time*min(90,max(0,Number(wind)||0))*(-Math.sin((weather206?.direction??270)*Math.PI/180))/3.6:drift);
  let fog=0;
  g.save();g.imageSmoothingEnabled=false;
  const high=smooth((z-4200)/15000);
  if(high){
   // One shared limb for the atmosphere and surface, grouped by pixel row.
   const dip=horizon-mid;
   const limb=x=>round(mid+dip*sqrt(1+((x-w/2)/focus)**2));
   const tone=(r,b,c)=>'rgb('+[r,b,c].map(v=>round(v*(1-.82*night))).join(',')+')';
   g.globalAlpha=high;
   for(let x=0,end;x<w;x=end){
    const y=limb(x);
    for(end=x+1;end<w&&limb(end)===y;end++){}
    const sky=g.createLinearGradient(0,y-horizon,0,y);
    sky.addColorStop(0,tone(3,12,37));sky.addColorStop(.66,tone(16,52,113));
    sky.addColorStop(.91,tone(50,136,190));sky.addColorStop(1,tone(162,207,225));
    g.fillStyle=sky;g.fillRect(x,0,end-x,y);
    const earth=g.createLinearGradient(0,y,0,h);
    earth.addColorStop(0,tone(147,193,214));earth.addColorStop(.15,tone(123,174,202));
    earth.addColorStop(1,sea?tone(59,116,158):tone(68,102,134));
    g.fillStyle=earth;if(prov||city||sea||canyon||id==='sav'||enf||extra||plains)g.globalAlpha=high*.14;g.fillRect(x,y,end-x,h-y);g.globalAlpha=high
   }
  }
  const pathFloor=canyon?max(1620,base*.8):enf?max(660,base*.8):max(130,base*.8),wisps=[];
  const marine=sea?smooth((110-z)/80):0;
  const visibility=marine*(.46+.54*wet);
  const arid=id==='sahara',moist=id==='sigiriya';
  const layers=cloudSpecs(arid&&['snow','storm','rain','fog'].includes(kind)?'cloudy':kind,id,base,pathFloor);
  for(const L of layers){
   if(arid)L.prob*=L.type==='cu'?.21:.50;
   if(moist&&L.type==='cu')L.prob=min(1,L.prob*1.35);
   if(L.type==='cu'||L.type==='sc'){
    const gain=L.type==='sc'?1.26:moist?1.88:1.58;
    L.hBase*=gain;L.hVar*=gain;
   }
  }
  const items=[];
  const pushLobe=(type,X,Z,r,b,A,lobeWet,alpha,seedLobe,nVar,thinIce)=>{
   if(Z>sqrt(12742000*eye)+sqrt(12742000*(A+b)))return;
   if(type!=='ci'&&type!=='cc'&&type!=='cs'){
    const q=(X/r)**2+((z-A)/b)**2+(Z/(r*.94))**2;
    const density=smooth((1.22-q)/.85)*smooth((z-pathFloor)/95)*(type==='cba'||type==='cbt'?.95:type==='st'?.82:1);
    fog=max(fog,density);
    if(density>.01)wisps.push({density,seed:seedLobe,u:X/r,v:(z-A)/b,type,wet:lobeWet});
   }else{
    const q=(X/r)**2+((z-A)/b)**2+(Z/(r*.94))**2;
    const density=smooth((1.12-q)/.85)*.34;
    fog=max(fog,density);
    if(density>.01)wisps.push({density,seed:seedLobe,u:X/r,v:(z-A)/b,type,wet:lobeWet});
   }
   if(Z<220)return;
   const scale=focus/Z,cx=w/2+X*scale,cy=mid+scale*(eye-A+Z*Z/12742000);
   const view=(eye-A)/Z;
   const rx=r*scale,ry=scale*Math.hypot(b,r*(thinIce?.45:.68)*min(.68,abs(view)));
   if(abs(view)>h/focus+1.25)return;
   if(cx+rx<0||cx-rx>w||cy+ry<0||cy-ry>h||ry<.35)return;
   // Fade oversized close-up sprites smoothly into WindClouds.veil so pixels never blow up to huge blocks
   const pixelSoft=1-smooth((max(rx,ry)-w*.22)/(w*.26));
   const effAlpha=alpha*smooth((Z-240)/950)*min(1,ry/2)*pixelSoft;
   if(effAlpha<.01)return;
   items.push({type,wetBucket:round(sat(lobeWet)*7),view:round(3*Math.tanh(4*view)),Z,cx,cy,rx,ry,alpha:effAlpha,n:nVar});
  };
  for(const d of [155000,94000,59000,37000,23000,14300,8900,5500,3400,2100,1250,700,350]){
   for(const L of layers){
    if(d>L.maxDist)continue;
    const step=max(L.minStep,d*.22),span=w*.5*d/focus+step*1.4;
    const minAlt=L.alt-L.spreadY*.5,maxAlt=(L.topAlt??L.alt)+L.spreadY*.5+1200;
    const vSpan=d*h/focus+step+1400;
    if(z<minAlt-vSpan||z>maxAlt+vSpan)continue;
    for(let i=floor((travel-span)/step);i<=(travel+span)/step;i++){
     const seed=i*331+L.slot*31337+d*7,N=k=>noise(seed+k);
     if(N(1)>L.prob)continue;
     const x=(i+.12+.74*N(2))*step-travel,D=d*(.91+.18*N(3));
     const radius=step*(L.rScale+N(4)*L.rVar),height=L.hBase+L.hVar*N(5);
     const a=L.alt+(N(6)-.5)*L.spreadY;
     const fade=(1-visibility*smooth((D-4200)/18500))*(1-smooth((D-11500)/165000))*L.alpha;
     if((sea||prov||city||enf||extra||plains)&&L.shadow>0&&z<7000&&D>1000&&night<.8){
      const u=focus/D,y=mid+focus*(eye/D+D/12742000),rx=radius*u,ry=rx*eye/D*.48;
      if(ry>1&&y+ry<h+ry*2&&y-ry>horizon){
       g.fillStyle=sea?'#074761':city?'#172c4d':enf?'#163128':'#263b22';
       g.globalAlpha=min(.30,(sea?.15:.12)*L.shadow*fade*(1-night)*(1-smooth((z-4200)/2800)));
       for(let j=-1;j<=1;j+=.125){const dx=rx*sqrt(1-j*j);g.fillRect(round(w/2+(x+a*.17)*u-dx),round(y+ry*j),round(dx*2),max(1,round(ry*.125)))}
      }
     }
     if(L.type==='cbTower'){
      // Complete vertical Cumulonimbus cell: wide dark shelf base -> broad billowing cauliflower shaft -> wide flared top anvil
      const baseAlt=max(pathFloor+height*.4,a);
      const anvilAlt=L.topAlt+(N(7)-.5)*650;
      const shaftSpan=max(2400,anvilAlt-baseAlt);
      const cellR=max(2200,radius);
      for(let k=0;k<5;k++){
       const p=k*11+13,off=N(p)*2-1,side=N(p+1)*2-1;
       const r=cellR*(.44+.26*N(p+2)),b=height*(.48+.42*N(p+3))*(1-.22*abs(off));
       pushLobe('cb',x+off*cellR*.90,D+side*min(cellR*.55,1400),r,b,max(pathFloor+b,baseAlt+b*.55),1.0,fade,seed+p,k%5,false);
      }
      for(let tier=0;tier<6;tier++){
       const f=(tier+.65)/6.4,altTier=baseAlt+shaftSpan*f;
       for(let m=0;m<2;m++){
        const p=100+tier*23+m*11,off=(m?1:-1)*(.26+.22*N(p))+(N(p+4)-.5)*.30,side=(N(p+1)-.5)*min(cellR*.50,1200);
        const b=shaftSpan*.15*(.90+.28*N(p+3));
        const r=max(b*1.05,cellR*(.42+.18*N(p+2))*(.82+.35*f));
        pushLobe('cbt',x+off*cellR*.75,D+side,r,b,altTier,.46,fade*.96,seed+p,(tier+m+round(N(p+4)*4))%5,false);
       }
      }
      for(let k=0;k<5;k++){
       const p=200+k*13,off=N(p)*2-1,side=N(p+1)*2-1;
       const b=(540+280*N(p+3))*(1-.26*abs(off));
       const r=max(b*2.3,cellR*(.82+.52*N(p+2)));
       pushLobe('cba',x+off*cellR*1.55,D+side*min(cellR*.65,1600),r,b,anvilAlt+(N(p+4)-.4)*300,.14,fade*.95,seed+p,k%5,true);
      }
      continue;
     }
     const ice=L.type==='ci'||L.type==='cc'||L.type==='cs';
     for(let k=0;k<L.lobes;k++){
      const p=k*11+13,off=N(p)*2-1,side=N(p+1)*2-1;
      const X=x+off*radius*.78,Z=D+side*min(radius*.52,1400);
      const b=height*(.36+.65*N(p+3))*(1-.45*abs(off));
      const r=max(L.type==='cu'?b*1.2:0,radius*(ice?.26:.22+.26*N(p+2)));
      const A=max(pathFloor+b,a-height*.38+b*.89);
      pushLobe(L.type,X,Z,r,b,A,L.wet,fade,seed+p,k%5,ice);
     }
    }
   }
  }
  items.sort((a,b)=>b.Z-a.Z);
  const terrain=extra||plains||sav|| (prov?window.Valleys:city?window.Tokio048:enf?window.EvergreenForest:null);
  const relief=terrain?.cloudBand;
  let activeBand=-1;
  for(const c of items){
   if(relief){
    const band=relief(c.Z);
    if(band!==activeBand){
     if(activeBand>=0)g.restore();
     if(band>=0){g.save();terrain.clipClouds(g,w,h,band)}
     activeBand=band
    }
   }
   g.globalAlpha=c.alpha;
   g.drawImage(sprite([c.type,dayBucket,warmBucket,c.wetBucket,c.view],c.n),round(c.cx-c.rx),round(c.cy-c.ry),max(1,round(2*c.rx)),max(1,round(2*c.ry)))
  }
  if(activeBand>=0)g.restore();
  // Atmospheric extinction at shallow viewing angles, behind the lagoon.
  if(marine>0&&wet>0){
   const edge=horizon-h*.025,top=horizon-h*.19;
   const mist=g.createLinearGradient(0,top,0,edge);
   const rgb=[127+warm*37,158,178-warm*32].map(v=>round(v*(1-.81*night)));
   for(const [f,a] of [[0,0],[.34,.15],[.68,.8],[.9,1],[1,1]])
    mist.addColorStop(f,'rgba('+rgb.join(',')+','+a+')');
   g.fillStyle=mist;g.globalAlpha=marine*smooth(wet/.76);
   g.fillRect(0,floor(top),w,Math.ceil(horizon)-floor(top)+1)
  }
  g.restore();
  if(!viewer)front=fog;
  crossing={wisps,dayBucket,warmBucket,travel,mid:mid/h,kind};
  return fog
 }
 let crossing=null;
 function veil(g,w,h,a=front){
  if(!crossing||a<=0)return;
  const {wisps,dayBucket,warmBucket,travel,mid}=crossing;
  const topWisp=wisps.slice().sort((p,q)=>q.density-p.density)[0];
  const wType=topWisp?.type||'cu',wWet=topWisp?.wet??.2;
  const dark=wType==='cb'||wType==='cbt'||wType==='ns';
  const hazeTint=dayBucket<4?'#546980':dark?'#607184':'#c6dae9';
  g.save();g.imageSmoothingEnabled=false;
  g.globalAlpha=(dark?.36:.31)*a;g.fillStyle=hazeTint;g.fillRect(0,0,w,h);
  for(const part of wisps.slice(0,4)){
   for(let j=0;j<5;j++){
    const n=part.seed+j*97,phase=noise(n)-travel/(135+noise(n+1)*140);
    const x=phase-floor(phase),width=.26+.53*noise(n+2);
    const y=mid+part.v*.28+(noise(n+3)-.5)*.51;
    const height=.07+.26*noise(n+4);
    g.globalAlpha=part.density*.39*smooth(min(x,1-x)*6);
    g.drawImage(sprite([part.type||'st',dayBucket,warmBucket,round(sat(part.wet??wWet)*7),0],j),round((x*1.8-.4-width*.5)*w),round((y-height*.5)*h),round(width*w),round(height*h))
   }
  }
  g.restore()
 }
 return {draw,tick,veil,density:()=>front}
})();
function v164CloudFront(){WindClouds.veil(ctx,W,H)}
function v164Density(){return WindClouds.density()}
function v176Crescent(x,y,r){const radius=Math.max(3,Math.round(r)),offset=radius*.48,inner=radius*.94;for(let j=-radius;j<=radius;j++){let outer=Math.sqrt(Math.max(0,radius*radius-j*j)),left=-outer,right=outer,dy=j+radius*.13;if(Math.abs(dy)<inner){const q=Math.sqrt(inner*inner-dy*dy),a=offset-q,b=offset+q;if(a>left)rect(x+left,y+j,Math.min(right,a)-left,1,'#e6e9da');if(b<right)rect(x+Math.max(left,b),y+j,right-Math.max(left,b),1,'#e6e9da');}else if(right>left)rect(x+left,y+j,right-left,1,'#e6e9da');}}
function v16Landscape(t,pitch,dt){const s=v16Atmosphere(dt),shift=pitch*H*.05;v16Light=null;v18611Sky(s,t);const grassView=activeBiome.id==='grass'&&window.Steppe,valley=['crop','mosaic'].includes(activeBiome.id)&&window.Valleys,provView=activeBiome.id==='crop'&&window.Valleys,tokyoView=activeBiome.id==='urban'&&window.Tokio048?.ready(),maldives=activeBiome.id==='water'&&window.Maldives,enfView=activeBiome.id==='enf'&&window.EvergreenForest?.ready();if(activeBiome.id==='barren'||(valley&&activeBiome.id==='mosaic'))window.GrandCanyon?.sky(ctx,W,H,s,depth);if(provView)provView.sky(ctx,W,H,s,depth);if(grassView)grassView.sky(ctx,W,H,s,depth);if(enfView)EvergreenForest.sky(ctx,W,H,s,depth);if(maldives)maldives.sky(ctx,W,H,s,depth);if(activeBiome.id==='sav')window.Kilimanjaro?.sky(ctx,W,H,s,depth);if(tokyoView)window.Tokio048?.sky(ctx,W,H,s,depth);const e=V16env.state(),solar=clamp((e.minute-e.rise)/Math.max(1,e.set-e.rise)),sunY=H*(.48-.92*Math.sin(solar*Math.PI)),sunX=W*(.43+.14*solar),sunWarm=Math.pow(1-Math.sin(solar*Math.PI),1.5),sunColor=rgb(mix([255,250,224],[255,139,43],sunWarm));if(e.minute>=e.rise-8&&e.minute<=e.set+8&&s.day>.04&&s.cover<.82&&sunY+H*.04>0){ctx.save();ctx.globalAlpha=(1-s.cover)*ease((e.minute-e.rise+8)/12)*ease((e.set+8-e.minute)/12);pixelOval(sunX,sunY,H*.035,H*.035,sunColor);ctx.restore();}const star=Math.max(s.night*(1-s.cover),ease((depth-14500)/11500));for(let i=0;i<115&&star>.01;i++){ctx.globalAlpha=star*(.22+rand(i+9)*.65);rect(rand(i+300)*W,rand(i+210)*H*.75,i%17===0?2:1,1,'#dceaff');}ctx.globalAlpha=1;if(s.night>.6&&s.cover<.7){ctx.save();ctx.globalAlpha=s.night*(1-s.cover);v176Crescent(W*.78,H*.15,H*.027);ctx.restore();}
 const ground=H*.59+depth/1500*H*.68+(activeBiome.id==='ebf'?H*.10:activeBiome.id==='dbf'?H*.015:shift);
 if(activeBiome.id==='sav'&&window.Kilimanjaro){const k=window.Kilimanjaro;k.backdrop(ctx,W,H,depth,k.time,s);}
 WindClouds.tick(dt,weather206?.wind,reduce);
 const extra=window.Horizons043?.[activeBiome.id];
 if(extra){extra.scene(ctx,W,H,depth,extra.time,s,weather206||{});return}
 const canyonView=activeBiome.id==='barren'&&window.GrandCanyon?.ready();
 if(canyonView)GrandCanyon.scene(ctx,W,H,depth,GrandCanyon.time,s,weather206||{});
 else if(maldives)maldives.scene(ctx,W,H,depth,maldives.time,s,weather206||{});
 else if(provView)provView.scene(ctx,W,H,'crop',depth,provView.time,s,weather206||{});
 else if(grassView)grassView.scene(ctx,W,H,depth,grassView.time,s,weather206||{});
 else if(enfView)EvergreenForest.scene(ctx,W,H,depth,EvergreenForest.time,s,weather206||{});
 else if(tokyoView)Tokio048.scene(ctx,W,H,depth,s,reduce,weather206?.wind||10);
 else WindClouds.draw(ctx,W,H,depth,s,activeBiome.id,activeBiome.id==='sav'&&window.Kilimanjaro?Kilimanjaro.time:t,weather206?.wind);
 if(!(valley&&activeBiome.id==='mosaic'&&depth<=2000))Objects03.draw(ctx,W,H,depth,dt,s,weather206,!reduce&&document.body.dataset.screen==='game');
 if(valley&&activeBiome.id==='mosaic')valley.scene(ctx,W,H,activeBiome.id,depth,valley.time,s,weather206||{});
 else if(!maldives&&!canyonView&&!grassView&&!provView&&!enfView&&!tokyoView&&(activeBiome.id==='sav'?depth<720:ground-H*(activeBiome.id==='ebf'?.85:.45)<H)){v16GroundLight(s);v16Biome(activeBiome,ground,flightDistance,t);v16Light=null;}if(s.kind==='fog')v18611Fog(s,ground,t);
 Objects03.upper(ctx,W,H,depth,t,s);
 V184Traffic.draw(ctx,W,H,depth,dt,s,!reduce&&document.body.dataset.screen==='game');

}
function v16PlaneEffects(t,x,y,dt,power){const k=Math.min(W*.0032,H*.0057),points=[[x+k*28,y],[x,y],[x-k*29,y-2],[x-k*13,y+k*8],[x+k*13,y-k*8]];const densities=points.map(([xx,yy])=>v164Density(xx,yy)),overlap=Math.max(...densities);v16Milk+=(overlap-v16Milk)*Math.min(1,dt*6);if(reduce)return;
 v16PuffClock+=dt;const lift=flightScore>0&&targetDepth>fromDepth&&diveDuration&&power>.1;if(v16PuffClock>(overlap>.16?.055:.085)&&(overlap>.16||lift)){v16PuffClock=0;for(let j=0;j<points.length;j++){const inCloud=densities[j]>.14;if(!inCloud&&!(lift&&j>=3))continue;const seed=Math.floor(t*1000)+j*17;v16Puffs.push({x:points[j][0],y:points[j][1]+(inCloud?0:5),life:0,ttl:.45+rand(seed)*.65,seed,cloud:inCloud});}}
 for(const p of v16Puffs){p.life+=dt;p.x-=W*(p.cloud?.28:.13)*dt;p.y+=(p.cloud?1:9)*dt;}v16Puffs=v16Puffs.filter(p=>p.life<p.ttl).slice(-90);}
function v164DrawPuffs(){for(const p of v16Puffs){const f=p.life/p.ttl,size=4+f*11;cloud(p.x-size*.5,p.y+size*.3,size*1.8,size*.85,p.seed,(p.cloud?.70:.35)*Math.sin(Math.PI*f));}}
// Brief, fragmented turbulence for invalid answers, no permanent ribbons.
function v164AirEffects(t,x,y,dt,power,down,phase){if(reduce||power<.02)return;const k=Math.min(W*.0032,H*.0057),lift=flightScore>0&&targetDepth>fromDepth&&(diveDuration||aligning),gold=flightScore===100;
 if(!down&&!lift)return;
 if(lift){
  ctx.save();
  const tier=Math.ceil(flightScore/20),level=(flightScore%20||20)/5;
  const tint=toneMeta(flightScore)[1];
  const goldLift=flightScore===100;
  for(let j=0;j<3+tier+level;j++){
   const side=j%2?1:-1,seed=rand(91+j),f=(t*(.42+.035*tier)+seed+j*.13)%1;
   const pts=[];
   for(let i=0;i<=16;i++){
    const u=i/16,h=f-u*.24,a=h*8+t*1.8+j*2.4;
    let dx,dy;
    if(tier===1){dx=.22-h*.43;dy=(seed-.5)*.14+.014*Math.sin(a)-h*.035;}
    else if(tier<=4){dx=side*(.04+.16*(1-h)**2)+.014*Math.sin(a);dy=.23-h*.32;}
    else if(!goldLift){dx=side*(.085+.036*Math.cos(a))+.018*Math.sin(h*9);dy=.29-h*.41;}
    else{dx=(.06+.12*h)*Math.sin(a);dy=.33-h*.48;}
    pts.push([x+W*dx,y+H*dy]);
   }
   const opacity=power*Math.sin(Math.PI*f)*(.36+tier*.085);
   const color=tint;
   ctx.globalAlpha=opacity*.18;line(pts,color,4);
   ctx.globalAlpha=opacity;line(pts.slice(0,8+level*2),color,goldLift?2:1);
   const [px,py]=pts[0];rect(px,py,level,1,tint);
   if(goldLift){rect(px+1,py-2,1,5,'#fff5bd');rect(px-1,py,5,1,'#fff5bd');}
  }
  ctx.restore();
  if(!goldLift)return;
 }
 ctx.save();const count=down?24:Math.round(10+flightScore/5),strength=down?Math.sin(Math.PI*phase):power*(flightScore/100);for(let i=0;i<count;i++){const r=rand(i+41),f=(t*(.55+r*.5)+rand(i+73))%1;let xx,yy,len;if(down){xx=x+k*45+W*.10-f*W*.32;yy=y+(rand(i+17)-.5)*H*.16+Math.sin(f*8+i)*H*.018;len=4+r*13;}else{xx=x+(rand(i+17)-.5)*W*.24-f*W*.065;yy=y+H*.20*(1-f)+k*3;len=3+r*9;}ctx.globalAlpha=strength*Math.sin(Math.PI*f)*(.35+r*.4);const c=toneMeta(flightScore)[1];if(down){line([[xx,yy],[xx-len*.55,yy+2],[xx-len,yy+1]],c,1);if(i%5===0){rect(xx,yy-2,3,2,c);rect(xx-4,yy-3,2,1,c);}}else{line([[xx,yy],[xx-2,yy+len*.5],[xx-4,yy+len]],c,gold?2:1);}}ctx.restore();}
let precipTravel206=[0,0,0];function v16Weather(t,dt){const w=weather206;if(!w)return;
 if(activeBiome.id==='sahara'){dust043(t,dt,w);return}
 const storm=v16Scene.kind==='storm',side=Math.sin(w.direction*Math.PI/180)*(w.wind+Math.max(0,(w.gust||0)-w.wind)*(.5+.5*Math.sin(t*2.4)));
 const vx=45+side*1.7,vy=storm?412:221+w.rain*80;precipTravel206[0]+=dt*vx;precipTravel206[1]+=dt*vy;precipTravel206[2]+=dt*25;ctx.save();for(const snow of [false,true]){const fade=snow?w.snow:w.rain;if(fade<.001)continue;const count=snow?75:storm?285:117;for(let i=0;i<count;i++){const strength=w206clamp(fade*count-i);if(strength<=0)continue;const xx=((rand(i+3)*W-precipTravel206[0]*(snow?.35:1))%W+W)%W,yy=(rand(i+102)*H+precipTravel206[snow?2:1]*(.7+rand(i)*.6))%H;ctx.globalAlpha=strength*fade*(snow?.82:.48);if(snow)rect(xx+Math.sin(t+i)*3,yy,i%7===0?2:1,2,'#edf3f4');else line([[xx,yy],[xx-vx/vy*(storm?16:9),yy+(storm?16:9)]],'#d2e5eb',1);}}ctx.restore();if(v16Scene.kind==='storm'&&!reduce&&w.rain>.08){const cycle=Math.floor(t/12),f=t%12;if(f<.11||f>.27&&f<.35){ctx.fillStyle=`rgba(215,231,255,${.20*w.rain})`;ctx.fillRect(0,0,W,H);if(f<.11)v16Thunder(cycle);}}}
let v16Audio=null,v16LastThunder=-1;addEventListener('pointerdown',()=>{try{if(!v16Audio)v16Audio=new (window.AudioContext||window.webkitAudioContext)();if(v16Audio.state==='suspended')v16Audio.resume().catch(()=>{});}catch{}},{once:true});
function v16Thunder(c){if(!v16Audio||v16Audio.state!=='running'||c===v16LastThunder)return;v16LastThunder=c;try{const a=v16Audio,b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+(Math.random()-.5)*.1)*.98;d[i]=v*Math.sin(Math.PI*i/d.length)*.5;}const src=a.createBufferSource(),g=a.createGain();src.buffer=b;g.gain.value=.18;src.connect(g).connect(a.destination);src.start(a.currentTime+.55);}catch{}}
/* Region-specific ground features, placed on the same world surface as vegetation. */
function v16Feature(id,k,n,surf,d,ppm,t,c){
 const f=k/(n-1),u=Math.max(.65,H/340);if(k===0&&id==='csh'){const y=surf(d)+H*.03;rect(0,y,W,H-y,'#70a0ac');for(let j=0;j<4;j++)worldSlots(d,38+j*11,731+j,(x,i)=>rect(x,y+H*.02+j*5+rand(i+3)*3,10+rand(i)*20,1,'#bad4d5'));}
 if(id==='csh'&&k===n-1){worldSlots(d,84*u,761,(x,i,wx)=>{const y=surf(wx)+H*.035;for(let j=0;j<3;j++){let xx=x+j*12*u;line([[xx,y],[xx,y-ppm*4]],'#716449',1);crown10(xx,y-ppm*4,ppm*2.5,ppm*1.4,i*7+j,'#75885e','#9da878','#4d6449');}const a=[];for(let j=0;j<32;j+=3)a.push([x+j*u,surf(wx+j*u)+H*.085]);line(a,'#a49b7d',2);for(const [xx,yy] of a)rect(xx,yy+1,2,1,'#6c6a54');});}
 if(id==='sav'||id==='wsav'){if(k===0&&id==='sav'){worldSlots(d,300*u,764,(x,i,wx)=>{const y=surf(wx),h=H*.05,w=65*u;for(let j=0;j<4;j++){const xx=x+(j-1.5)*w*.21,hh=h*(.45+rand(i+j)*.55);poly([[xx-w*.18,y],[xx-w*.13,y-hh*.7],[xx+w*.04,y-hh],[xx+w*.15,y-hh*.55],[xx+w*.22,y]],'#a89a82');poly([[xx+w*.04,y-hh],[xx+w*.15,y-hh*.55],[xx+w*.22,y],[xx,y]],'#8d816e');}});}if(k===n-1){worldSlots(d,10*u,337,(x,i,wx)=>{const y=surf(wx)+H*(.015+rand(i*2)*.15);for(let j=0;j<3;j++)grass10(x+j*2,y,Math.max(2,ppm*(.9+rand(i+j))),t,i+j,i%2?'#b7a46a':'#c3ac68');});}}
 if(id==='grass'){if(k===1){const a=[],b=[];for(let x=-6;x<=W+6;x+=3){const yy=surf(x+d)+H*.062+Math.sin((x+d)*.008)*H*.025;a.push([x,yy]);b.unshift([x,yy+H*.018]);}poly([...a,...b],'#79a6a9');line(a,'#b3b88a',1);}if(k===n-1){worldSlots(d,9*u,972,(x,i,wx)=>{const y=surf(wx)+H*(.015+rand(i)*.16);grass10(x,y,Math.max(2,ppm*(.6+rand(i+2)*.7)),t,i,i%4?'#789b60':'#b0b37a');});worldSlots(d,210*u,989,(x,i,wx)=>{if(i%2)return;const y=surf(wx)+H*.065,w=ppm*3.1,h=ppm*2.2;pixelOval(x,y-h*.4,w,h*.55,'#e2dcc6');rect(x-w,y-h*.42,w*2,h*.65,'#d6d0b5');poly([[x-w-1,y-h*.42],[x,y-h*1.35],[x+w+1,y-h*.42]],'#ddd5ba');rect(x-ppm*.35,y-h*.45,ppm*.7,h*.7,'#6c4a36');line([[x-w,y],[x+w,y]],'#7c8270',1);});}}
 if(id==='dnf'&&k===1){worldSlots(d,180*u,681,(x,i,wx)=>{const y=surf(wx)+H*.055;pixelOval(x,y,42*u,6*u,'#78969a');rect(x-20*u,y,36*u,1,'#bcc4ad');});}
 if(id==='dbf'&&k===n-1){worldSlots(d,12*u,675,(x,i,wx)=>{const y=surf(wx)+H*(.014+rand(i)*.13);for(let j=0;j<3;j++)rect(x+j*2,y+rand(i+j)*3,1,1,['#ca8952','#a64e36','#deba67'][j]);});worldSlots(d,270*u,333,(x,i,wx)=>{const y=surf(wx)+H*.05;if(i%3)return;const w=ppm*3,h=ppm*3.8;rect(x-w,y-h,w*.28,h,'#a64b38');rect(x+w*.72,y-h,w*.28,h,'#a64b38');rect(x-w*1.2,y-h,w*2.4,ppm*.4,'#be553c');poly([[x-w*1.35,y-h-ppm*.4],[x-w*.8,y-h-ppm*.7],[x+w*.8,y-h-ppm*.7],[x+w*1.35,y-h-ppm*.4],[x+w*1.12,y-h],[x-w*1.12,y-h]],'#473f3b');});}
 if(id==='mix'&&k===1){worldSlots(d,240*u,538,(x,i,wx)=>{const y=surf(wx)+H*.065;for(let j=0;j<3;j++)barn9(x+j*12*u,y+(j%2)*3,u*.35);});}
 if(id==='ebf'&&k===n-1){worldSlots(d,12*u,842,(x,i,wx)=>{const y=surf(wx)+H*.05;for(let j=0;j<3;j++){const h=ppm*(1.3+rand(i+j)*1.5);poly([[x,y],[x+(j-1)*h,y-h],[x+(j-1)*h*.7,y-h*.4]],j===1?'#548459':'#396b47');}});}
 if(id==='wet'&&k===n-1){worldSlots(d,14*u,849,(x,i,wx)=>{const y=surf(wx)+H*(.03+rand(i)*.105);if(i%3){for(let j=0;j<5;j++){const xx=x+j*1.5,hh=ppm*(1+rand(i+j)*.85);line([[xx,y],[xx-1,y-hh]],'#8ca26a',1);if(j%2)rect(xx-1,y-hh,1,2,'#8c8057');}}else{pixelOval(x,y,5*u,1.5*u,'#669178');rect(x,y-1,1,1,'#d7b8b2');}});}
}

let v184Impulse=0,v184Target=0,v184Next=0;
function v184Micro(now,dt,still){if(still)return 0;if(now>=v184Next){v184Target=(Math.random()*2-1)*(v16Scene.kind==='storm'?1.8:1);v184Next=now+120+Math.random()*650;}v184Impulse+=(v184Target-v184Impulse)*Math.min(1,dt*18);return v184Impulse;}

function v18611Sky(s,t){const day=s.day,cover=s.cover,high=ease(depth/19000),warm=Math.max(s.dawn,s.dusk)*s.warm,top=mix(mix(s.top,[8,43,99],day*(1-cover)*(.33*(1-high))),[28,44,70],cover*.34*(1-high)),low=mix(s.low,[218,239,249],day*(1-cover)*(.23*(1-warm)*(1-high)));const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,rgb(top));g.addColorStop(.48,rgb(mix(top,low,.36)));g.addColorStop(1,rgb(low));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);const e=V16env.state(),solar=clamp((e.minute-e.rise)/Math.max(1,e.set-e.rise)),cx=W*(.43+.14*solar),cy=H*(.48-.92*Math.sin(solar*Math.PI));if(day>.02&&high<.98){const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.73);glow.addColorStop(0,`rgba(${warm>.2?'255,174,106':'236,248,255'},${day*(1-cover*.8)*(.16+warm*.21)*(1-high)})`);glow.addColorStop(1,'rgba(230,240,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);}if(s.kind==='storm'){const storm=ctx.createRadialGradient(W*.15,H*.12,0,W*.15,H*.12,W*.9);storm.addColorStop(0,'rgba(7,14,31,.38)');storm.addColorStop(1,'rgba(7,14,31,0)');ctx.fillStyle=storm;ctx.fillRect(0,0,W,H);}}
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
const palette195={'#d3dfe4':'#ffc942','#91a7b8':'#c47d19','#fafdf5':'#fff3af','#6e899d':'#895018','#d38257':'#ef9320','#dbe5e9':'#ffda58','#9bafbe':'#b77416','#f1f4ed':'#ffeb84','#ffffff':'#fffcd8','#e8edea':'#ffd343','#a4b8c4':'#cf891a','#fffdf6':'#fff5b4','#566f85':'#87541c'};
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
function weatherTarget206(e,h,id){const v=e.settings,l=e.live||{},manual=v.weatherMode==='manual',tropical=['sigiriya','ebf','sav','wsav','osh','water'].includes(id),cold=id==='snow';if(manual){const q=V16env.policy2068(e,h,id);return {wind:v.wind,gust:Math.max(v.wind,v.gust),direction:v.direction,humidity:v.humidity,rain:q.rain/100*q.coverage,snow:q.snow/100*q.coverage,screen:v.screen};}
 const base={h:0,temp:l.temp??12,wind:l.wind??12,direction:l.direction??270,humidity:l.humidity??65,cloud:l.cloud??0},levels=[base,...(l.profile||[])],i=levels.findIndex(x=>x.h>=h),a=levels[Math.max(0,(i<0?levels.length:i)-1)],b=levels[i<0?levels.length-1:i],f=a===b?0:w206clamp((h-a.h)/(b.h-a.h));const dir=(a.direction+((((b.direction-a.direction)+540)%360)-180)*f+360)%360;
 const wind=levels.length>1?w206mix(a.wind,b.wind,f):Math.min(105,base.wind+h/1000*2),humidity=levels.length>1?w206mix(a.humidity,b.humidity,f):Math.max(10,base.humidity-h/500),shear=Math.abs(b.wind-a.wind)*.18,gust=wind+Math.max(0,(l.gust??base.wind+6)-base.wind)*Math.exp(-h/3500)+shear;
 const temp=V16env.climate2068(h,id,l).temp,ice=w206clamp((2-temp)/4),wet=['rain','storm','snow'].includes(e.kind),top=(e.kind==='storm'?13500:8500)+(tropical?1500:cold?-1400:0),cloud=levels.length>1?w206mix(a.cloud,b.cloud,f):base.cloud;
 const amount=wet?w206clamp(Math.sqrt(Math.max(0,l.precip??.5)*3600/(l.interval||900)/12))*(1-ease((h-(top-2500))/2500))*(h>1800?w206mix(.40,1,w206clamp(Math.max(cloud,humidity*.6)/100)):1):0;
 return {wind,gust,direction:dir,humidity,rain:amount*(1-ice),snow:amount*ice,screen:v.screen};}
let weather206=null,weather206Clock=0;
function updateWeather206(dt){const e=V16env.state(),q=weatherTarget206(e,depth,activeBiome.id);if(e.settings.weatherMode!=='manual'){const f=1-ease((depth-30000)/55000);q.wind*=f;q.gust*=f;q.humidity*=f;}if(activeBiome.id==='sahara'){q.rain=q.snow=0;}if(!weather206)weather206={...q};const f=1-Math.exp(-dt*2);for(const k of ['wind','gust','humidity','rain','snow'])weather206[k]=w206mix(weather206[k],q[k],f);weather206.direction=(weather206.direction+((((q.direction-weather206.direction)+540)%360)-180)*f+360)%360;weather206.screen=q.screen;weather206Clock+=dt;return weather206;}
function gust206(t){const w=weather206||{wind:0,gust:0},amp=w206clamp((w.gust-w.wind)/65+w.wind/260);return amp*(.65*Math.sin(t*1.7)+.25*Math.sin(t*3.3+.7)+.10*Math.sin(t*5.7));}
let trails206=[[],[]],trailTime206=-1,trailW206=0,trailH206=0,trailGold206=0,trailAlpha206=0,trailScreen206='';
function drawTrails206(tips,t,roll,force){if(reduce)return;const screen=document.body.dataset.screen;if(screen!==trailScreen206||W!==trailW206||H!==trailH206||t-trailTime206>.3){trails206=[[],[]];trailTime206=t;trailW206=W;trailH206=H;trailScreen206=screen;}const dt=Math.max(0,Math.min(.05,t-trailTime206));if(dt===0&&trails206[0].length)return;trailTime206=t;const w=weather206||{humidity:60},gold=screen==='game'&&coat195.gold;trailGold206=w206mix(trailGold206,gold?1:0,1-Math.exp(-dt*5));const target=gold?.9:w206clamp((w.humidity-55)/35)*w206clamp(.22+Math.abs(roll)*2.5+force*.65);trailAlpha206=w206mix(trailAlpha206,target,1-Math.exp(-dt*3));
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const rgbc=[255,Math.round(w206mix(255,201,trailGold206)),Math.round(w206mix(255,66,trailGold206))];for(let i=0;i<2;i++){const a=trails206[i];for(const p of a){p.x-=W*.29*dt;p.age+=dt;}while(a.length&&(a[0].age>1.15||a.length>90))a.shift();a.push({x:tips[i][0],y:tips[i][1],age:0});for(let j=1;j<a.length;j++){const p=a[j-1],q=a[j],alpha=trailAlpha206*Math.pow(1-p.age/1.16,1.7);if(alpha<.005)continue;ctx.strokeStyle=`rgba(${rgbc.join(',')},${alpha})`;ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}ctx.restore();}
let drops206=[],dropCredit206=0,dropSize206='';
function screenWeather206(dt){
 const w=weather206;if(!w||reduce)return;
 const id=activeBiome.id,dim=W+'x'+H+id;
 if(dim!==dropSize206){drops206=[];dropCredit206=0;dropSize206=dim}
 const strength=w.screen==='off'?0:w.screen==='low'?.35:1;
 if(!strength||id==='sahara'){drops206=[];dropCredit206=0;return}
 const storm=v16Scene.kind==='storm',rain=w206clamp(w.rain*(storm?1.34:1)),snow=w206clamp(w.snow);
 const speed=(w.wind||0)+Math.max(0,(w.gust||0)-(w.wind||0))*(.5+.5*Math.sin(weather206Clock*2.4));
 const side=-Math.sin((w.direction??270)*Math.PI/180)*speed;
 const unit=Math.max(.7,H/460),cap=storm?175:94;
 dropCredit206=Math.min(12,dropCredit206+dt*(rain*(storm?148:49)+snow*15)*strength);
 while(dropCredit206>=1&&drops206.length<cap){
  dropCredit206--;
  const r=1+Math.random()*(storm?3:2);
  drops206.push({x:Math.random()*W,y:Math.random()*H,r,age:0,life:1.3+Math.random()*2.5,
    delay:(.16+Math.random()*.68)/(1+rain+speed*.024),snow:Math.random()<snow/Math.max(.01,rain+snow)})
 }
 ctx.save();
 for(const d of drops206){
  d.age+=dt;
  const moving=Math.max(0,d.age-d.delay),fall=d.snow?2:Math.min(1,moving*2.9)*(7+rain*23+d.r*4+(storm?24:0));
  const dx=(side*.65-10)*Math.min(1,moving*5);
  d.x+=unit*dx*dt;d.y+=unit*fall*dt;
  const a=strength*Math.max(0,Math.min(1,d.age*9,(d.life-d.age)*2))*(d.snow?.55:.55);
  const size=Math.ceil(d.r*unit),x=Math.round(d.x),y=Math.round(d.y);
  if(!d.snow&&moving>0){
   ctx.fillStyle='#bad9e4';const length=Math.min(14,Math.floor(fall*.21));
   for(let j=1;j<=length;j++){ctx.globalAlpha=a*.44*(1-j/length);ctx.fillRect(Math.round(x-j*unit*dx/fall),Math.round(y-j*unit),Math.max(1,size-1),Math.ceil(unit))}
  }
  ctx.globalAlpha=a;ctx.fillStyle=d.snow?'#e8f4ff':'#16394f';ctx.fillRect(x,y,size,size+1);
  ctx.fillStyle='#9fc9d8';ctx.fillRect(x,y,size,Math.max(1,size-1));
  ctx.fillStyle='#f2fbff';ctx.fillRect(x,y,Math.ceil(size*.48),1);
 }
 ctx.restore();drops206=drops206.filter(d=>d.age<d.life&&d.y<H+6&&d.x>-6&&d.x<W+6)
}
function dust043(t,dt,w){
 const a=Horizons043.sand(v16Scene,w,depth);if(a<.005)return;
 const speed=(w.wind||0)+Math.max(0,(w.gust||0)-(w.wind||0))*(.5+.5*Math.sin(t*1.9));
 const flow=-Math.sin((w.direction??270)*Math.PI/180)*speed-24;
 precipTravel206[0]+=dt*flow*3.2;
 ctx.save();
 const night=v16Scene.night||0;
 ctx.fillStyle=night>.55?'#543233':'#d89955';ctx.globalAlpha=a*.35;ctx.fillRect(0,0,W,H);
 const pixel=Math.max(1,Math.round(H/255));
 for(let x=0;x<W;x+=pixel*3){
  const u=(x-precipTravel206[0]*.09)/H,top=H*(.62-.4*a+.074*Math.sin(4*u)+.033*Math.sin(12*u)+.02*Math.cos(26*u));
  for(let j=0;j<5;j++){
   ctx.globalAlpha=.095*a;ctx.fillStyle=night>.55?'#62413b':j<2?'#ffcc87':'#b76c37';
   ctx.fillRect(x,Math.round(top+j*H*.053),3*pixel,H)
  }
 }
 if(!reduce)for(let i=0;i<700*a;i++){
  const x=((rand(i+21)*W+precipTravel206[0]*(.48+rand(i+814)))%W+W)%W;
  const y=H*rand(i+36)+Math.sin(i+t*3)*H*.021;
  ctx.globalAlpha=a*(.18+.53*rand(i+88));ctx.fillStyle=night>.55?'#b08362':i%3?'#ffe0a3':'#9f5329';
  ctx.fillRect(Math.round(x),Math.round(y),pixel*(1+i%4),pixel)
 }
 ctx.restore()
}


/* Shared object inventory: live catalogs are enumerated on demand; register new standalone scenery renderers here. */
function windillionObjectCatalog(options){
const entries=[];const add=(cat,id,name,fn,info='',scale=1)=>entries.push({cat,id,name,fn,info,scale});
for(const a of Objects03.catalog)add('Flugverkehr / Höhenobjekte',a[0],a[1],(c,t)=>{c.save();if(a[0]==='paraglider'||a[0]==='c130')c.scale(options.dir,1);const tips=Objects03.sprite(c,a[0],t,{door:false,power:true,elevation:0,roll:0});if(options.humid>45&&options.height>=Math.max(9000,a[2])&&options.height<=a[3]&&options.height<25000&&!['x1','x15','rocket'].includes(a[0])){c.save();c.globalAlpha=.65;c.strokeStyle='#e3ecf2';for(const [x,y] of tips){c.beginPath();c.moveTo(x,y);c.lineTo(x-65,y);c.stroke();}c.restore();}c.restore();},`${a[2]}–${a[3]} m · Sprite-Nennbreite ${a[4]} px`);
add('Flugverkehr / Höhenobjekte','drop','C-130 – Absetzereignis',(c,t)=>Special042.c130Event(c,t%52,W,H,options.dir,v16Scene.night,false,3+(Math.floor(t/52)*5+1)%6,0,options.wind/3.6),'Original-Spielereignis · 3–8 Springer',0);
add('Special Events','blue-hornet','Blue Angels – F/A-18E',(c,t)=>BlueAngelsPreview.jet(c,1,0,0,1,0,options.roll*Math.PI/180,0,t,0),'Originalmodell · V6',1);
add('Special Events','blue-show','Blue Angels – Vorführung',(c,t)=>Special042.bluePreview(c,t,W,H,options.humid),'Originalchoreografie · 1× · simulierter Aufstieg',0);
for(const id of Object.keys(V184Traffic.liveries))for(const liv of V184Traffic.liveries[id])add('Airliner / bestehend',id+liv[0],id.toUpperCase()+' · '+liv[0],(c,t)=>{c.save();c.translate(-65,0);V184Traffic.sprite(c,id,liv);c.restore();});
add('Spielerflugzeug','lak','LAK-12',(c,t)=>{paint195(W/2,H/2,t,0,options.roll*Math.PI/180,0,.15,0,false);},'Originalrenderer',0);add('Spielerflugzeug','gold','LAK-12 · Gold',(c,t)=>paint195(W/2,H/2,t,0,options.roll*Math.PI/180,0,.15,0,true),'Originalrenderer',0);
for(const i of RF.macawTypes)add('Tiere','macaw'+i,'Papagei · Variante '+(i+1),(c,t)=>RF.macaw(0,0,2.6,t,i));for(const id of Object.keys(fauna13))add('Tiere',id,id,(c,t)=>groundedAnimal(id,0,15,1.5,t));add('Tiere','heron','Reiher',(c,t)=>flyingBird(0,0,2,t,'heron'));
for(let i=0;i<RF.types.length;i++)add('Vegetation','rf'+i,'Regenwald · '+RF.types[i],(c,t)=>{c.translate(0,70);RF.tree(i,0,0,125,90,7,t,4);});for(const i of AutumnForest.types)add('Vegetation','aut'+i,'Herbstwald · '+(i+1),(c,t)=>AutumnForest.tree(i,0,65,125,90,7,t,4));for(const id of ['pine','larch','mixed','broad','autumn','jungle'])add('Vegetation',id,id,(c,t)=>tree10(0,65,125,id,t,3,'#527b50',3));add('Vegetation','acacia','Akazie',(c,t)=>acacia10(0,65,110,t,3,'#587b43'));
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
add('Vegetation','waterfall','Regenwald · Wasserfall',(c,t)=>RF.waterfall(0,70,.65,7,t), 'Originalrenderer',.65);
return entries;
}
