/* Windillion · Santorini, Greece. Low over the caldera, past harbours and the white village.
   Real layout, shortened distances: quay and terraces, layered caldera wall, rim villages,
   vineyards and black beaches, the drowned crater ring with Nea Kameni, the Cyclades, Crete,
   Greece and Asia Minor. Distances in metres, x along the flight path, d across it. */
(()=>{
'use strict';
const K=window.WorldKit,{sat,sm,mix,rand,n,lod,canvas,light,abgr,art}=K,{poly,oval,line,curve,box}=art;
const {floor:F,round:R,ceil:C,min,max,abs,sin,cos,sqrt,atan2,hypot,PI}=Math;
const id='santorini',REVISION='0.4.80',cr=K.speed,diam=K.diameter,mod=(x,m)=>((x%m)+m)%m;

const close=a=>WindWorld.camera.close(a);
const midAt=a=>.25+.165*close(a);
const cameraEye=a=>a+3;

// ================================================================ sprites
const S=K.atlas();
// ---------------------------------------------------------------- architecture, 10 units = 1 m
const ink={
 wl:'f3eee4',w1:'e2dfe1',wm:'d2d1dc',w2:'bfc1d5',w3:'9ca3c2',w4:'7a83a8',w5:'5b678d',
 c0:'ecd6b4',c1:'dcbd92',cm:'cfac82',c2:'bb946c',c3:'93705a',c4:'6d5450',p0:'e8c3b4',p1:'d6a08f',pm:'c8917f',p2:'ac7468',p3:'83595f',
 b0:'a4c0de',b1:'6690c4',b2:'41699f',b3:'30507f',b4:'263f66',g0:'2a3f5e',g1:'3b587c',g2:'7f9fbe',
 m0:'7d3557',m1:'a64a75',m2:'c46a92',m3:'dd9ab6',v0:'2c4638',v1:'46653f',v2:'6c8648',v3:'97a85d',
 t0:'74412f',t1:'9c5a3d',t2:'bf7d4e',t3:'dcae7d',o0:'4a372f',o1:'6d5140',o2:'93704f',o3:'b89268',
 s0:'565664',s1:'757584',s2:'979aa4',s3:'bdbbbb',r1:'a94a3e',r2:'c96f56',y1:'d6b050',k0:'34405a',k1:'4a4654',
 q0:'2f7f9e',q1:'55a7b8',q2:'a5d3d6',l1:'59383a',l2:'7d4840',l3:'9d6350',l4:'ba9270',
 L0:'f09a48',L1:'f7c766',L2:'fdeab4',F0:'7d6a82',F1:'b58f78',Fm:'cba784',F2:'dcbc8c',F3:'f2dcb0',D0:'3a62a8',D1:'5f8fd0',D2:'9cc0ea',
 K0:'1d3a78',K1:'264f9c',K2:'3367bd',K3:'5a8fd8',K4:'a9cdf0',E0:'19377c',E1:'234da6',E2:'3569c9',E3:'5f95e6',E4:'a6cdf8',U0:'183494',U1:'1c48b8',U2:'2a64e2',U3:'528ef8'
};
const keys=Object.keys(ink),AP=keys.map(k=>ink[k]).join(' '),AG=['L0','L1','L2','F0','F1','Fm','F2','F3','D0','D1','D2','E0','E1','E2','E3','E4'].map(k=>keys.indexOf(k)),I={};
for(const k of keys)I[k]='#'+ink[k];
const WHT=[I.wl,I.w1,I.w2,I.w3,I.w4,I.wm],OCH=[I.c0,I.c1,I.c2,I.c3,I.c4,I.cm],PNK=[I.p0,I.p1,I.p2,I.p3,I.w5,I.pm],FLD=[I.F3,I.F2,I.F1,I.F0,I.w5,I.Fm];
// g = canvas, U = units per pixel, NT = 0 day · 1 dusk (lamps on) · 2 night (floodlit), wi = window counter
// SH = shear of the view, height above the object over its distance: roofs and decks open with it.
let G,U,NT=0,wi=0,hs=0,SH=0,REC=null,SB=0;
const SL=[0,.04,.08,.13,.18,.24,.31,.39,.48],shearOf=s=>{let i=0;while(i<8&&s>(SL[i]+SL[i+1])/2)i++;return i};
const QS=()=>[WHT,OCH,PNK,FLD];
const solid=(t,x,y,w,h,q,l)=>{if(REC)REC.push({t,x,y:-y,w,h,q:QS().indexOf(q),b:SB,l:l||max(18,72-SB)});return REC};
const P=(c,p)=>poly(G,c,p),O=(c,x,y,a,b,r)=>oval(G,c,x,y,a,b??a,r),B=(c,x,y,w,h)=>box(G,c,x,y,w,h),L=(c,q,p)=>line(G,c,max(q,U*.55),p),h01=k=>rand(hs*131+k*17+3);
function block(x,y,w,h,q=WHT,l=0){
 if(solid(0,x,y,w,h,q,l))return;
 plaster(x,y,w,h,q);B(q[0],x-1,y-h-1.6,w+2,2.2);B(q[5],x+w*.45,y-h-1.6,w*.55+1,2.2);B(q[2],x,y-h+.8,w,1)
}
// Lime-washed walls: clusters of four close tones, lit from the upper left.
function plaster(x,y,w,h,q,round_=0){
 const cx=U*2,cy=U;for(let j=0;j*cy<h;j++)for(let i=0;i*cx<w;i++){
  const u=i*cx/w,v=j*cy/h,e=round_&&v<round_?abs(u-.5)*2-sqrt(max(0,1-(1-v/round_)**2)):-1;if(e>0)continue;
  const a=.92-.50*u-.24*v-(e>-.16?.16:0)+.40*n(i+hs*31+x*3,j*1.3+hs*17,2.6)+.24*(rand(i*7+j*131+hs*977)-.5);
  B(a>.70?q[0]:a>.44?q[1]:a>.22?q[5]:q[2],x+i*cx,y-h+j*cy,min(cx,w-i*cx)+.05,min(cy,h-j*cy)+.05)
 }
}
function vaultShape(c,x,y,w,h,e=0){G.fillStyle=c;G.beginPath();const r=w/2-e;G.moveTo(x+e,y);G.lineTo(x+e,y-h+w/2);G.ellipse(x+w/2,y-h+w/2,r,r,0,PI,0);G.lineTo(x+w-e,y);G.closePath();G.fill()}
function vault(x,y,w,h,q=WHT){
 if(solid(1,x,y,w,h,q))return;
 vaultShape(q[5],x,y,w,h);G.save();G.beginPath();const r=w/2;G.moveTo(x,y);G.lineTo(x,y-h+r);G.ellipse(x+r,y-h+r,r,r,0,PI,0);G.lineTo(x+w,y);G.closePath();G.clip();plaster(x,y,w,h,q,r/h);G.restore();
 for(let i=0;i<16;i++){const a=PI*(1+i/15),c=i<6?q[0]:i<10?q[1]:q[2];B(c,x+r+cos(a)*(r-U*.8)-U,y-h+r+sin(a)*(r-U*.8)-U*.5,U*2,U*1.2)}
}
const lit=()=>{wi++;return NT&&h01(wi*7)>(NT>1?.28:.5)};
function win(x,y,w,h,c='b2',{arch=0,sh=1,box:bx=0}={}){
 const on=lit(),dk={b2:'b3',b1:'b2',v1:'v0',r1:'t0',o2:'o1',t1:'t0',q1:'q0'}[c]||'b3',hi={b2:'b1',b1:'b0',v1:'v2',r1:'r2',o2:'o3',t1:'t2',q1:'q2'}[c]||'b1';
 if(sh)for(const k of [-1,1]){const sx=k<0?x-w*.55-.6:x+w+.6,sw=w*.55;B(I[dk],sx,y-h,sw,h);B(I[c],sx,y-h,sw-1,h-1);for(let j=1.4;j<h-1;j+=2.4)B(I[k<0?hi:dk],sx+.8,y-h+j,sw-2.2,.9);B(I.w3,sx+(k<0?0:sw),y-h+1,1.1,h)}
 B(I.w3,x-1.2,y-h-1.2,w+2.4,h+1.4);if(arch)O(I.w3,x+w/2,y-h,w/2+1.2,w*.45+1.2);
 B(on?I.L1:I.g0,x,y-h,w,h);if(arch)O(on?I.L1:I.g0,x+w/2,y-h,w/2,w*.42);
 if(on){B(I.L2,x+w*.2,y-h*.75,w*.5,h*.45);B(I.L0,x,y-h*.2,w,h*.2)}
 else{P(I.g1,[x,y,x,y-h*.6,x+w*.8,y-h,x+w,y-h,x+w,y-h*.75,x+w*.3,y]);P(I.g2,[x+w*.1,y-h*.3,x+w*.1,y-h*.6,x+w*.5,y-h*.95,x+w*.72,y-h*.95])}
 B(I[c],x+w/2-.6,y-h,1.2,h);B(I[c],x,y-h*.55,w,1);if(arch)B(I[c],x,y-h-.5,w,1.1);
 B(I.wl,x-1.8,y,w+3.6,1.4);B(I.w4,x-1.6,y+1.4,w+3.2,.9);
 if(bx)for(let i=0;i<5;i++)O([I.m1,I.m2,I.v1,I.m3,I.v2][(i+bx)%5],x+i*w/4,y-.6-(i&1),1.9,1.6)
}
function door(x,y,w,h,c='b2',arch=1){
 const on=lit(),dk={b2:'b4',b1:'b3',v1:'v0',r1:'t0',o2:'o0',t1:'t0',q1:'q0',y1:'t1'}[c]||'b4',hi={b2:'b1',b1:'b0',v1:'v2',r1:'r2',o2:'o3',t1:'t2',q1:'q2',y1:'c0'}[c]||'b1';
 B(I.w3,x-1.4,y-h-1,w+2.8,h+1);if(arch)O(I.w3,x+w/2,y-h,w/2+1.4,w/2+1.2);
 B(I[dk],x,y-h,w,h);if(arch){O(I[dk],x+w/2,y-h,w/2,w/2);O(on?I.L1:I.g1,x+w/2,y-h,w/2-1.1,w/2-1.3);B(I[c],x+w/2-.5,y-h-w/2,1,w/2)}
 B(I[c],x+.9,y-h+1,w-1.8,h-1);for(let i=0;i<2;i++){const px=x+1.6+i*(w/2-.4),pw=w/2-2.2;B(I[hi],px,y-h+2.6,pw,h*.36);B(I[c],px+.8,y-h+3.4,pw,h*.36);B(I[hi],px,y-h*.46,pw,h*.34);B(I[c],px+.8,y-h*.46+.9,pw,h*.34)}
 B(I[dk],x+w/2-.4,y-h,.9,h);B(I.y1,x+w/2+1,y-h*.5,1.1,1.1);B(I.wl,x-2.5,y-1.4,w+5,1.6);B(I.w3,x-2.5,y+.1,w+5,1);
 if(NT){const lx=x+w+3.6;B(I.k0,lx-.6,y-h-3,1.2,2);O(I.L1,lx,y-h,1.7,2.1);O(I.L2,lx,y-h,.9,1.1)}else{B(I.k0,x+w+3,y-h-2,1.2,3.4)}
}
// Warm pool of light painted on a wall around a lamp.
function pool(x,y,a,b){if(!NT)return;O(I.F1,x,y,a,b);O(I.F2,x,y+b*.12,a*.62,b*.62)}
function cross(x,y,s=1){B(I.wl,x-.6*s,y-6*s,1.2*s,6*s);B(I.wl,x-2*s,y-4.6*s,4*s,1.1*s)}
function dome(x,y,r,drum=6,q=WHT){if(REC)REC.push({t:2,x,y:-y,w:0,h:0,r,drum,q:QS().indexOf(q),b:SB,l:max(r+4,min(36,72-SB-r))})}
// A dome seen from any height: base ellipse in front, swelling cap behind.
function paintDome(r,drum,q){
 const x=0,y=0,s=SH,up=sqrt(1+s*s);
 const D=NT>1?[I.E0,I.E1,I.E2,I.E3,I.E4]:NT?[I.U0,I.U1,I.U2,I.U3,I.K4]:[I.K0,I.K1,I.K2,I.K3,I.K4],t=y-drum;
 O(q[3],x+r*.02,y,r*.94,r*.94*s+.6);B(q[1],x-r*.92,t,r*1.84,drum);P(q[0],[x-r*.92,t,x-r*.2,t,x-r*.35,y,x-r*.92,y]);B(q[2],x+r*.35,t,r*.57,drum);B(q[3],x+r*.62,t,r*.30,drum);O(q[2],x+r*.1,y,r*.7,r*.94*s);
 for(let i=0;i<5;i++){const a=(i-2)*.62,wx=x+sin(a)*r*.9,wy=y+cos(a)*r*.92*s;vaultShape(NT&&i&1?I.L1:I.g0,wx-1.3*cos(a),wy-drum*.12,2.8*cos(a),drum*.72)}
 O(q[0],x,t+.8,r*1.03,r*1.03*s+1.2);O(q[2],x+r*.2,t+1.6,r*.8,r*s+.6);
 // Cobalt cap in hard steps, lit by its true surface normal: from the upper left by day, from the drum at night.
 const ribs=r/U>13,ay=t-r;
 for(let py=-46+F((ay-r*.13+46)/U)*U;py<t+r*s;py+=U){let from=0,ink_=null;
  for(let px=-30+F((30-r)/U)*U;px<=r+U;px+=U){
   const a=(px+U*.5)/r,v=(t-py-U*.5)/r,q=1-a*a-v*v/(up*up);let c=null;
   if(q>=0){const c_=sqrt(q),dp=v*s/(up*up)-c_/up,e=v/(up*up)+c_*s/up;
    if(e>-.03){let l=NT>1?.36+.34*(1-e)-.40*a-.16*dp:-.52*a-.36*dp+.66*e;l+=.05*(((px/U+py/U)&1)-.5);
     if(ribs){const w_=(atan2(dp,a)/PI*4+8.5)%1-.5;if(abs(w_)*PI/4*sqrt(max(0,1-e*e))<U*.55/r&&e<.97)l-=.17}
     c=D[l>.86?4:l>.62?3:l>.28?2:l>.0?1:0]}}
   if(c!==ink_){if(ink_)B(ink_,from,py,px-from+.02,U+.02);from=px;ink_=c}
  }
  if(ink_)B(ink_,from,py,r+U-from,U+.02)
 }
 B(q[1],x-2.1,ay-3,4.2,4);B(q[2],x+.6,ay-3,1.5,4);O(D[2],x,ay-3,2.4,1.9);cross(x,ay-4.2,1.15)
}
function bougain(x,y,a,b,s=1,big=0){if(REC)return;if(!big){a*=.62;b*=.62}
 const c=[I.m0,I.v1,I.m1,I.m1,I.m2,I.m3],k=C(9+a*b/9);
 for(let i=0;i<k*.4;i++)O(i&1?I.v0:I.v1,x+(h01(i+s*31)-.5)*2*a,y+(h01(i+s*37)-.35)*2*b,a*.3,b*.3);
 for(let i=0;i<k*1.5;i++){const q=i/(k*1.5),u=(h01(i+s*41)-.5)*2,v=(h01(i+s*43)-.5)*2;if(u*u+v*v>1.15)continue;O(c[min(5,F(q*4.4+(v<-.1?1.4:0)))],x+u*a-q*a*.1,y+v*b-q*b*.14,a*(.27-.13*q)+.5,b*(.24-.1*q)+.5)}
 for(let i=0;i<k*.35;i++)B(I.v2,x+(h01(i+s*51)-.5)*1.7*a,y+(h01(i+s*53)-.5)*1.7*b,1.4,1.1)
}
function pot(x,y,s=1,kind=0){
 P(I.t0,[x-3*s,y-6*s,x+3.4*s,y-6*s,x+2.3*s,y,x-2*s,y]);P(I.t1,[x-3*s,y-6*s,x+1.8*s,y-6*s,x+1*s,y,x-2*s,y]);B(I.t2,x-3.4*s,y-7*s,6.6*s,1.6*s);B(I.t3,x-2.4*s,y-5*s,1*s,3.4*s);
 if(kind===0)for(let i=0;i<7;i++)O([I.v0,I.v1,I.v2,I.r1,I.v2,I.r2,I.v3][i],x+(h01(i+80)-.5)*7*s,y-8.5*s-h01(i+86)*5*s,2*s,1.8*s);
 else if(kind===1)for(let i=0;i<7;i++)L(i&1?I.v1:I.v2,1.3*s,[x,y-7*s,x+(i-3)*2*s,y-(15-abs(i-3)*1.6)*s]);
 else{O(I.v0,x,y-11*s,4.2*s,5*s);O(I.v1,x-.8*s,y-11.6*s,3.2*s,4*s);O(I.v2,x-1.6*s,y-13*s,1.6*s,2*s)}
}
function awning(x,y,w,d,c1,c2){const k=R(w/6);for(let i=0;i<k;i++){const a=x+i*w/k,b=w/k;P(i&1?c2:c1,[a+1.5,y,a+b+1.5,y,a+b,y+d,a,y+d]);O(i&1?c2:c1,a+b/2,y+d,b/2,2)}B(I.w4,x+1.5,y-1,w,1.2)}
function steps(x,y,w,h,k){ // stair rising to the right: parapet in light, treads in shade
 P(I.w3,[x,y,x+w,y-h,x+w,y]);P(I.w1,[x+3,y,x+w,y-h+3,x+w,y]);P(I.w2,[x+w*.3,y,x+w,y-h*.55,x+w,y]);
 for(let i=0;i<k;i++){const a=x+i*w/k,b=y-(i+1)*h/k;B(I.wl,a,b,w/k+.4,1.5);B(I.w4,a,b+1.5,1.1,h/k-1)}
}
function rail(x,y,w,h=7){for(let i=0;i<=w;i+=3)B(I.b2,x+i,y-h,.9,h);B(I.b1,x,y-h,w,1.1);B(I.b3,x,y-1.6,w,1)}
function base(x,w,q=WHT){if(REC)return;P(q[2],[x+2,-1,x+w-2,-1,x+w-2,7,x+2,7]);P(q[3],[x+w*.55,0,x+w-2,0,x+w-2,7,x+w*.45,7])}
const chimney=(x,y,q=WHT)=>{B(q[1],x,y-9,6,9);B(q[3],x+4,y-9,3,9);B(q[0],x-1,y-11,8.6,2.4);B(I.w5,x+1,y-8,3,1.8)};

const HOUSES=[
 ()=>{base(-44,88);block(-44,0,88,36);chimney(20,-37);if(NT)pool(-8,-18,16,16);door(-16,0,11,17,'b2');win(-37,-13,9,12,'b2',{box:1});win(12,-13,9,12,'b2',{box:2});win(30,-14,7,9,'b2',{sh:0});bougain(42,-24,9,15);pot(-22,0,.9,0);pot(4,0,1,1);pot(34,0,.8,2)},
 [26,()=>{block(-40,-32,56,30);chimney(-32,-63);win(-32,-43,9,12,'b1');win(-3,-43,9,12,'b1');if(NT)pool(-18,-46,9,9);door(-19,-33,9,16,'b1')},()=>{base(-48,94);block(-48,0,94,33);rail(-46,-34,92);bougain(30,-36,14,7,2);win(-40,-12,10,12,'b1',{box:1});door(-20,0,12,18,'b1');if(NT)pool(10,-14,14,13);win(4,-12,10,12,'b1',{box:3});win(28,-12,10,12,'b1');pot(20,0,1.1,1);pot(-26,0,.8,0)}],
 ()=>{base(-34,68);block(-46,0,20,20);vault(-32,0,64,52);O(I.w3,0,-39,5.4,5.4);O(NT?I.L1:I.g0,0,-39,4,4);B(I.b2,-.6,-43,1.2,8);B(I.b2,-4,-39.6,8,1.2);if(NT)pool(0,-16,20,15);door(-6,0,12,20,'b2');win(-22,-12,9,11,'b2',{sh:0,arch:1});win(13,-12,9,11,'b2',{sh:0,arch:1});pot(-10,0,.9,1);pot(11,0,.9,0);bougain(-36,-20,11,9,3)},
 ()=>{base(-54,106);for(let i=2;i>=0;i--){const x=-54+i*35;vault(x,0,36,40-(i===1?-5:0));const c=['b2','q1','b1'][i];if(NT)pool(x+18,-14,11,13);door(x+13,0,10,17,c);win(x+14,-29,8,6,c,{sh:0,arch:1})}pot(-19,0,1,0);pot(17,0,1,1);pot(50,0,.8,2)},
 ()=>{base(-46,92);block(-46,0,90,60);win(-38,-39,9,12,'v1',{box:1});door(8,-32,10,18,'v1');win(27,-38,9,12,'v1');vaultShape(I.w4,-40,0,20,22);vaultShape(NT?I.F0:I.g0,-38,0,17,20);if(NT)O(I.L1,-30,-14,2,2);B(I.wl,-6,-32,50,2.6);steps(-14,0,22,31,8);B(I.w1,8,-31,36,31);P(I.wl,[8,-31,34,-31,20,-10,8,-6]);P(I.w2,[44,-31,44,0,16,0,34,-8]);win(20,-10,9,12,'v1');chimney(-28,-60);pot(5,-32,.7,0);pot(38,-32,.8,1);bougain(40,-8,8,11,4)},
 ()=>{const q=hs&1?OCH:PNK;base(-42,84,q);block(-42,0,84,62,q);P(q[2],[-45,-62,0,-77,45,-62]);P(q[0],[-41,-63,0,-75,30,-66,-6,-64.5]);O(I.w1,0,-67,3.6,3.6);O(I.b3,0,-67,2.3,2.3);B(I.wl,-45,-63,90,2.4);B(q[3],-42,-60.6,84,1);B(I.wl,-43,-33,86,2);for(const x of [-43,38]){B(I.wl,x,-60,5,60);B(I.w2,x+3.4,-60,1.6,60)}
  for(const x of [-31,-5,21])win(x,-40,10,16,'b2',{arch:1});P(I.wl,[-13,-32,13,-32,10,-28,-10,-28]);rail(-12,-32,24,8);door(-7,0,14,21,'b2');if(NT)pool(22,-15,9,12);win(-31,-11,10,14,'b2');win(21,-11,10,14,'b2');pot(-14,0,1.1,2);pot(14,0,1.1,2)},
 ()=>{base(-46,90,OCH);block(-46,0,90,38,OCH);win(-38,-14,10,13,'b2',{box:2});if(NT)pool(-8,-17,12,13);door(-14,0,12,18,'b2');win(12,-14,10,13,'b2',{box:1});for(let i=0;i<5;i++)L(I.o1,1.6,[-22+i*14,2,-22+i*14,-27]);L(I.o2,2,[-26,-27,40,-27]);for(let i=0;i<26;i++)O([I.v0,I.v1,I.v2,I.v3][i%4],-25+i*2.6,-29+h01(i)*5-(i%3),3.4,2.4);for(let i=0;i<6;i++){O(I.m0,-20+i*10,-22,1.7,2.6);O(I.w4,-20.5+i*10,-23,.8,1)}B(I.b2,18,-7,11,1.4);B(I.b3,19,-6,1.2,6);B(I.b3,27,-6,1.2,6);pot(36,0,1,0)},
 [24,()=>{block(-48,-28,96,24);for(let i=0;i<4;i++)win(-40+i*24,-35,8,11,['b1','r1','v1','b2'][i],{sh:1})},()=>{base(-54,108);block(-54,0,108,29);B(I.wl,-54,-31,108,2.4);rail(-52,-31,104,6);[['r1','t0','r2'],['b2','b4','b1'],['v1','v0','v2'],['y1','t1','c0']].forEach(([c,k,h],i)=>{const x=-50+i*26.5;vaultShape(I.w3,x-1.4,0,23,26);vaultShape(I[k],x,0,20,24);vaultShape(I[c],x+1,0,18,23);for(let j=0;j<4;j++)B(I[j<2?h:k],x+2+j*4.6,-17,1,16.5);B(I[k],x+9.4,-23,1.2,23);B(I[k],x+1,-9,18,1.2);B(I.k0,x+7,-10,1.6,2)});if(NT)for(let i=0;i<3;i++){O(I.F2,-26.5+i*26.5,-23,3.6,4);O(I.L2,-26.5+i*26.5,-24,1.5,1.5)}}],
 [34,()=>{ // infinity pool on a terrace
  vault(-52,-20,34,36);door(-40,-20,10,16,'b2');vault(-14,-20,34,33);win(-3,-31,10,11,'b2',{arch:1,sh:0});block(24,-20,28,24);win(33,-31,9,10,'b1')},()=>{base(-58,114);block(-58,0,114,20);solid(3,-52,-20,84,0,WHT,26);
  B(NT?I.D2:I.q1,-52,-21,84,1.6);B(NT?I.D1:I.q1,-14,-19,30,15);B(I.q2,-12,-19,2,14);B(I.q2,-2,-19,1.4,14);B(NT?I.D2:I.q2,8,-19,2.4,13);B(I.w3,-15,-4,32,1.6);
  for(const x of [42]){L(I.o2,1.4,[x,-21,x,-38]);P(I.wl,[x-13,-36,x,-43,x+13,-36]);P(I.w3,[x+2,-42,x+13,-36,x+4,-36])}bougain(-55,-14,6,11,5);pot(24,0,1,1)}],
 ()=>{ // taverna with blue awning
  base(-54,106);block(-54,0,106,44);win(-44,-29,9,10,'b2');win(-18,-29,9,10,'b2');win(10,-29,9,10,'b2');win(34,-29,9,10,'b2');B(NT?I.F0:I.k0,-48,-21,94,21);
  if(NT){B(I.F1,-46,-18,90,14);for(let i=0;i<7;i++){O(I.L1,-41+i*13,-15,2,2);O(I.L2,-41+i*13,-15,1,1)}}else for(let i=0;i<9;i++)B(i%3?I.k1:I.o1,-46+i*10,-16+h01(i)*5,6,8);
  B(I.o1,-46,-8,40,8);B(I.o2,-46,-9,40,2);for(let i=0;i<8;i++)B([I.v2,I.y1,I.r1,I.w1][i&3],-44+i*5,-13,1.6,4);for(const x of [-50,-6,42])B(I.b2,x,-21,3,21);
  awning(-54,-25,104,8,I.b2,I.wl);O(I.wl,-1,-38,8,4);P(I.b2,[-7,-38,-1,-41,5,-38,-1,-35.4]);P(I.b2,[4,-38,8,-41,8,-35]);O(I.wl,-4,-38.4,.7,.7);pot(-54,0,1.2,1);pot(50,0,1.2,2)},
 ()=>{ // potter's shop
  base(-46,90,PNK);block(-46,0,90,46,PNK);win(-37,-28,10,12,'b2',{box:2});win(-5,-28,10,12,'b2',{box:1});win(25,-28,10,12,'b2',{box:3});B(NT?I.F1:I.k0,-40,-20,50,20);B(NT?I.F0:I.k1,-40,-5,50,5);for(let r=0;r<2;r++){B(I.o2,-39,-6-r*8,48,1.2);for(let i=0;i<7;i++){const x=-36+i*7;O([I.t1,I.t2,I.b2,I.q1,I.t3][(i*3+r)%5],x,-9-r*8,2.3,2.8);B([I.t0,I.t1,I.b3,I.q0,I.t2][(i*3+r)%5],x-1,-13-r*8,2,1.6)}}
  awning(-43,-24,56,7,I.m2,I.wl);door(20,0,12,19,'b2');B(I.t1,36,-16,7,15);B(I.y1,37,-15,5,2);B(I.b2,37,-11,5,2);B(I.wl,37,-7,5,2);B(I.r1,37,-4,5,2);P(I.t0,[-54,0,-57,-8,-53,-14,-54,-17,-48,-17,-49,-14,-45,-8,-48,0]);P(I.t2,[-53,-1,-55.5,-8,-52,-13.5,-51,-13.5,-51.4,-1])},
 ()=>{ // corner tower with a small dome
  base(-44,92);block(-10,0,56,34);win(2,-12,10,12,'b2',{box:1});if(NT)pool(28,-14,10,12);door(22,0,11,17,'b2');rail(-6,-35,50);bougain(36,-37,10,6,3);solid(0,-44,0,42,44,WHT,42);B(I.w3,-22,-44,20,44);B(I.w1,-44,-44,32,44);P(I.wl,[-44,-44,-28,-44,-30,0,-44,0]);P(I.w2,[-18,-44,-10,-44,-10,0,-16,0]);P(I.w4,[-8,-44,-2,-44,-2,0,-6,0]);B(I.wl,-46,-46,46,3);if(REC)REC.push({t:2,x:-23,y:44,w:0,h:0,r:19,drum:2,q:0,b:0,l:21});win(-32,-24,8,13,'b2',{arch:1,sh:0});vaultShape(NT?I.L1:I.g0,-34,-3,9,13);vaultShape(NT?I.L2:I.b3,-32,-3,5,10)},
 ()=>{ // cave house in the lava
  P(I.l1,[-60,14,-58,-26,-46,-44,-22,-56,4,-52,26,-58,48,-40,60,-18,62,14]);P(I.l2,[-58,8,-54,-26,-42,-42,-20,-53,0,-49,-10,-40,-34,-30,-44,-8,-46,10]);P(I.l3,[-50,-26,-40,-40,-22,-50,-14,-48,-30,-38,-40,-24]);for(let i=0;i<16;i++)O([I.l1,I.l3,I.l2,I.k1][i&3],-40+h01(i)*84,-8-h01(i+20)*30,4+4*h01(i+40),1.5);P(I.l3,[8,-51,26,-56,40,-44,24,-48]);P(I.l2,[44,-36,56,-18,56,10,50,-10]);
  vault(-36,0,38,40);if(NT)pool(-17,-15,12,14);door(-23,0,11,18,'t1');O(NT?I.L1:I.g0,-17,-31,3,3);vault(8,0,34,33);win(19,-12,11,11,'t1',{arch:1});pot(3,0,1.2,1);pot(-40,0,1,0);bougain(-2,-40,12,7,5)},
 [44,()=>{ // stacked terraces
  block(4,-50,40,26);win(12,-60,8,10,'b2');win(29,-60,8,10,'b2');chimney(32,-77)},22,()=>{block(-26,-26,76,25);vaultShape(I.w3,-21,-26,17,20);vaultShape(NT?I.L0:I.g0,-19.5,-26,14,18.5);door(4,-26,10,16,'b2');win(24,-35,10,11,'b2',{box:1});rail(-24,-51,26,6);bougain(-14,-52,9,5,2)},()=>{base(-56,110);block(-56,0,110,27);rail(-54,-27,28,6);for(let i=0;i<3;i++){vaultShape(I.w3,-50+i*22,0,18,22);vaultShape(NT?(i&1?I.L0:I.F1):i&1?I.g0:I.w4,-48.5+i*22,0,15,20.5)}door(22,0,11,18,'b2');win(40,-11,8,11,'b2');pot(18,0,1,2);pot(-40,-27,.8,0)}],
 [22,()=>{ // arcade house
  block(-46,-32,86,28);for(let i=0;i<4;i++)win(-38+i*21,-42,9,12,'v1',{box:i&1?2:0})},()=>{base(-52,102,OCH);block(-52,0,102,33,OCH);for(let i=0;i<4;i++){const x=-48+i*24;vaultShape(I.c0,x-1.6,0,23.5,28);vaultShape(NT?I.F1:I.c4,x,0,20,25.5);vaultShape(NT?I.F0:I.k1,x+4,0,16,23);if(NT){O(I.L1,x+10,-19,2.1,2.4);O(I.L2,x+10,-19,1,1.2)}else P(I.c4,[x+4,0,x+4,-10,x+15,0])}B(I.wl,-54,-34,106,2.6);rail(-52,-34,102,6);pot(-26.5,0,.9,0);pot(21,0,.9,0)}],
 ()=>{ // chapel
  const q=NT>1?FLD:WHT;base(-34,72,q);block(-2,0,42,26,q);dome(19,-26,19,6,q);vault(-36,0,38,34,q);door(-23,0,12,19,'b2');O(I.w3,-17,-27,2.8,2.8);O(I.b3,-17,-27,1.8,1.8);if(REC)solid(0,-28,-32,24,20,q,9);B(q[1],-28,-52,22,20);B(q[3],-8,-52,4,20);P(q[0],[-28,-52,-17,-60,-6,-52]);B(q[0],-29,-53,24,2);vaultShape(NT?I.L0:I.g2,-25,-35,7,14);vaultShape(NT?I.L0:I.g2,-15,-35,7,14);for(const x of [-21.5,-11.5]){P(I.y1,[x-2.2,-39,x-1.2,-44,x+1.2,-44,x+2.2,-39]);B(I.t1,x-.5,-39,1.2,1.4)}cross(-17,-59,1);win(12,-9,7,10,'b2',{sh:0,arch:1});pot(32,0,1.2,2);pot(-38,0,1,0)},
 ()=>{ // two cubes, washing on the roof
  base(-50,98);block(0,0,48,50);win(8,-28,10,12,'q1',{box:1});win(29,-28,10,12,'q1');if(NT)pool(24,-15,12,12);door(16,0,12,18,'q1');win(35,-11,7,9,'q1',{sh:0});block(-50,0,52,30);win(-42,-11,10,11,'q1',{box:2});win(-20,-11,10,11,'q1');L(I.o1,1.4,[-46,-31,-46,-50]);L(I.o1,1.4,[-6,-31,-6,-50]);L(I.w4,.6,[-46,-49,-26,-46.5,-6,-49]);[[I.wl,I.w2],[I.r2,I.r1],[I.b1,I.b2],[I.y1,I.t2],[I.wl,I.w2]].forEach(([a,b],i)=>{B(b,-43+i*7.6,-47.4,5.6,10+(i&1)*2);B(a,-43+i*7.6,-47.4,3.4,9+(i&1)*2)});pot(5,0,1.1,1);pot(-28,0,.9,0)},
 ()=>{ // kafeneion under a vine
  base(-48,94);block(-48,0,94,50);win(-39,-30,10,13,'b2');win(-6,-30,10,13,'b2',{box:3});win(26,-30,10,13,'b2');door(-7,0,13,19,'b2');win(-36,-10,14,12,'b2',{sh:0});win(20,-10,14,12,'b2',{sh:0});L(I.wl,2.2,[-46,1,-46,-25]);L(I.wl,2.2,[0,1,0,-25]);L(I.wl,2.2,[44,1,44,-25]);for(let i=0;i<20;i++)bougainDot(-47+i*4.9,-26-h01(i)*4,i);if(NT)for(let i=0;i<6;i++){O(I.L1,-38+i*15,-19,1.9,1.9);O(I.L2,-38+i*15,-19,1,1)}for(const x of [-32,14,32]){B(I.b2,x,-8,7,1.4);B(I.b3,x+3,-7,1.2,7);B(I.b1,x-4,-11,1.3,11);B(I.b1,x-4,-5.4,4,1.2);B(I.b1,x+9.6,-11,1.3,11)}}
];
function bougainDot(x,y,i){O(I.v0,x,y+1,4,3.2);O(i&1?I.m1:I.v1,x+1,y-1,3.6,3);O(i%3?I.m2:I.m3,x-1,y-2.4,2.6,2);O(I.m3,x+1.6,y-3,1.1,1)}
// A building is painted as one upright front per setback; its volumes are recorded from the same drawing.
// Parts run from the front (setback 0) to the back.
const partsOf=q=>{if(!Array.isArray(q))return [[0,q]];const r=[];for(let i=0;i<q.length-1;i+=2)r.push([q[i],q[i+1]]);r.push([0,q.at(-1)]);return r.reverse()};
const stateful=(list,spec)=>{const parts=list.map(partsOf);return {parts,vol:[],...spec,pal:AP,glow:AG,draw(g,f,u){G=g;U=u;NT=F(f/64)&3;hs=f%64;wi=0;parts[hs][min(f>>8,parts[hs].length-1)][1]()}}};
function volumes(spec,kind,night){
 const key=kind*2+night;if(spec.vol[key])return spec.vol[key];const g0=G,u0=U,n0=NT,h0=hs;G=canvas(1,1).getContext('2d');U=1;NT=night*2;hs=kind;wi=0;
 const out=spec.parts[kind].map(([sb,fn])=>{REC=[];SB=sb;fn();return {sb,v:REC}});REC=null;SB=0;G=g0;U=u0;NT=n0;hs=h0;return spec.vol[key]=out
}
const HOUSE=stateful(HOUSES,{w:132,h:108,ox:64,oy:98,solid:.42});S.define('house',HOUSE);

// Large churches, the skyline of the village.
const CHURCHES=stateful([
 ()=>{const q=NT>1?FLD:WHT;base(-70,140,q);block(-8,0,78,40,q,86);if(REC){SB=12;block(4,-40,54,12,q,60);SB=0;REC.push({t:2,x:30,y:52,w:0,h:0,r:29,drum:9,q:QS().indexOf(q),b:12,l:30})}else block(4,-40,54,12,q);block(-70,0,64,34,q,70);dome(-52,-34,11,5,q);if(REC)solid(0,-46,-34,38,58,q,14);
  for(let i=0;i<3;i++)win(4+i*20,-16,8,14,'b2',{arch:1,sh:0});door(-32,0,14,22,'b2');O(I.w3,-25,-30,4,4);O(I.b2,-25,-30,2.8,2.8);win(-58,-12,8,13,'b2',{arch:1,sh:0});
  // bell wall with six bells in three storeys
  B(q[1],-46,-92,38,60);B(q[2],-13,-92,5,60);P(q[0],[-46,-92,-28,-92,-32,-34,-46,-34]);P(q[1],[-48,-91,-30,-106,-10,-91]);P(q[0],[-47,-91.5,-30,-104,-30,-92]);B(q[0],-48,-93,38,2.4);B(q[2],-46,-63,33,1.4);cross(-30,-104,1.3);
  [[-40,-68,2],[-25,-68,2],[-40,-39,2],[-25,-39,2]].forEach(([x,y])=>{vaultShape(q[2],x-1.6,y,12,21);vaultShape(NT?I.L0:I.g2,x,y,9,18.6);const c=x+4.5;P(I.t1,[c-3.4,y-5,c-1.7,y-12,c+1.7,y-12,c+3.4,y-5]);P(I.y1,[c-2.8,y-5.4,c-1.4,y-11.4,c,y-11.4,c-.8,y-5.4]);B(I.t0,c-.6,y-5,1.4,2)});
  bougain(66,-12,8,13,2);pot(-14,0,1.4,2);pot(-37,0,1.4,2)},
 ()=>{ // three domes in a row
  const q=NT>1?FLD:WHT;base(-66,130,q);block(-66,0,130,36,q,80);dome(-44,-36,17,6,q);dome(42,-36,17,6,q);if(REC){SB=14;block(-22,-36,44,10,q,50);SB=0;REC.push({t:2,x:0,y:46,w:0,h:0,r:26,drum:8,q:QS().indexOf(q),b:14,l:25})}else block(-22,-36,44,10,q);for(let i=0;i<3;i++){vaultShape(q[2],-20+i*14,0,13,26);vaultShape(NT?I.L0:I.w4,-18.6+i*14,0,10,24)}door(-5,0,10,18,'b2');for(const x of [-56,-38,32,50])win(x,-12,8,14,'b2',{arch:1,sh:0});B(q[0],-66,-38,132,2.4);pot(-26,0,1.4,2);pot(26,0,1.4,2);bougain(-64,-14,7,14,4)},
 ()=>{ // ochre cathedral tower beside a white nave
  const q=NT>1?FLD:OCH,w=NT>1?FLD:WHT;base(-62,124,w);block(-20,0,82,38,w,84);dome(24,-38,30,9,w);for(let i=0;i<4;i++)win(-10+i*17,-14,8,15,'b2',{arch:1,sh:0});block(-58,0,38,60,q,38);if(REC)SB=3;block(-55,-60,32,24,q,32);if(REC)SB=6;block(-51,-84,24,16,q,26);if(REC){SB=0;REC.push({t:2,x:-39,y:100,w:0,h:0,r:11,drum:1,q:QS().indexOf(q),b:6,l:13})}for(const y of [-63,-86]){const n_=y<-70?1:2;for(let i=0;i<n_;i++){const x=(n_>1?-51+i*14:-45);vaultShape(NT?I.L0:I.g2,x,y,n_>1?9:11,n_>1?18:12);const c=x+(n_>1?4.5:5.5);P(I.y1,[c-3,y-4,c-1.5,y-9,c+1.5,y-9,c+3,y-4])}}door(-46,0,14,23,'b2');O(I.wl,-39,-44,7,7);O(I.g0,-39,-44,5.4,5.4);L(I.wl,1,[-39,-44,-39,-48]);L(I.wl,1,[-39,-44,-36,-43]);pot(-14,0,1.4,2);bougain(56,-10,9,12,3)},
 ()=>{ // the great blue dome: a calm white cube under one wide cupola, bell gable to the left
  const q=NT>1?FLD:WHT;base(-74,148,q);block(-74,0,148,30,q,92);if(REC){SB=4;block(-50,-30,100,15,q,84);SB=0;REC.push({t:2,x:0,y:45,w:0,h:0,r:45,drum:16,q:QS().indexOf(q),b:4,l:46});solid(0,-73,-30,24,40,q,12)}else block(-50,-30,100,15,q);
  B(q[1],-73,-70,24,40);B(q[2],-54,-70,5,40);P(q[0],[-73,-70,-61,-79,-49,-70]);B(q[0],-74,-71,26,2.2);vaultShape(NT?I.L0:I.g2,-66,-40,10,22);P(I.y1,[-64.5,-46,-62.6,-54,-59.4,-54,-57.5,-46]);B(I.t1,-61.6,-46,1.4,2);cross(-61,-77,1.2);
  if(NT)pool(0,-14,22,14);door(-7,0,14,20,'b2');for(const x of [-58,-34,26,50])win(x,-9,8,13,'b2',{arch:1,sh:0});B(q[0],-75,-32,150,2.4);B(q[3],-74,-29.6,148,1);pot(-18,0,1.4,2);pot(18,0,1.4,2)}
],{w:164,h:142,ox:80,oy:132,solid:.42});S.define('church',CHURCHES);
// frame = 0 plain · 1 without drum, radius 25 units
S.define('dome',{w:60,h:62,ox:30,oy:46,pal:AP,glow:AG,solid:.40,draw(g,f,u){G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=3;wi=0;const q=[WHT,OCH,PNK,FLD][(f>>1)&3];paintDome(25,f&1?1.4:9,q)}});

// Windmill with canvas sails on twelve spokes. frame = state*64 + phase 0..7
S.define('mill',{w:128,h:150,ox:58,oy:136,pal:AP,glow:AG,solid:.36,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=5;wi=0;const a0=((f&7))/8*PI/6,q=NT>1?FLD:WHT;
 O(I.s1,1,2,38,38*SH+4);O(I.s2,1,-3,38,38*SH+3);O(I.w2,1,-4,35,35*SH+2);O(q[3],2,-2,26,26*SH+.5);
 P(q[3],[-24,-2,-19,-64,20,-64,27,-2]);P(q[1],[-24,-2,-19,-64,12,-64,14,-2]);P(q[0],[-24,-2,-19,-64,-4,-64,-7,-2]);P(q[4],[20,-2,15,-64,20,-64,27,-2]);
 O(I.o0,1,-63,25,25*SH+.8);P(I.o0,[-24,-63-9*SH,0,-92,26,-62-9*SH]);O(I.o1,-2,-63,20,23*SH+.5);P(I.o1,[-24,-63,0,-92,10,-63+20*SH]);P(I.o2,[-22,-64,-2,-90,-6,-64+20*SH]);for(let i=0;i<7;i++)L(I.o0,.8,[-20+i*6,-63,-1+i*.6,-88]);
 door(-10,-2,12,19,'b2');win(5,-34,7,9,'b2',{sh:0});win(-14,-44,6,8,'b2',{sh:0});
 const hx=-3,hy=-66;for(let i=0;i<12;i++){const a=a0+i*PI/6,x=hx+cos(a)*50,y=hy+sin(a)*50;L(I.o0,1.3,[hx,hy,x,y]);
  if(i%2===0){const b=a+.40,x1=hx+cos(b)*46,y1=hy+sin(b)*46;P(sin(a)<.1?q[0]:q[2],[hx+cos(a)*12,hy+sin(a)*12,x,y,x1,y1]);P(q[3],[hx+cos(a)*12,hy+sin(a)*12,hx+cos(b)*42,hy+sin(b)*42,x1,y1])}}
 for(let i=0;i<12;i++){const a=a0+i*PI/6,b=a+PI/6;L(I.o1,.7,[hx+cos(a)*49,hy+sin(a)*49,hx+cos(b)*49,hy+sin(b)*49])}O(I.o0,hx,hy,4,4);O(I.o2,hx-1,hy-1,2,2)
}});

// Plants. frame picks the variant.
S.define('plant',{w:80,h:84,ox:40,oy:80,pal:AP,solid:.40,draw(g,f,u){
 G=g;U=u;NT=0;SH=SL[f>>8];hs=(f&255)+7;const k=f%8;
 if(k<3){O(I.v0,3,0,28,28*SH*.8+.4);bougain(0,-22+k*4-6*SH,30-k*5,20-k*2+12*SH,k+1,1);L(I.o1,3,[2,2,0,-14]);bougain(-16+k*8,-34,13,9,k+4,1)}
 else if(k<5){ // olive tree
  O(I.v0,3,1,25,25*SH*.9+.4);curve(G,I.o0,7,[0,2,-5,-14,6,-18,1,-34]);curve(G,I.o1,4.6,[-1,2,-6,-14,4,-18,0,-34]);L(I.o0,3,[1,-22,14,-40]);L(I.o1,2.6,[0,-24,-13,-42]);
  for(let i=0;i<46;i++){const a=h01(i)*PI*2,r=sqrt(h01(i+50)),x=cos(a)*r*28,y=-50+sin(a)*r*(18+9*SH),l=(-x-y-50)/30+h01(i+90)*.7+SH*1.6;O([I.v0,I.v1,I.v1,I.v2,I.v3][max(0,min(4,F(1.8+l*1.9)))],x,y,5.4,3.4,h01(i+99)*3)}
 }else if(k===5){ // cypress
  for(let i=0;i<26;i++){const y=-4-i*2.8,w=11*sin(min(1,(80+y)/38)*PI/2)*.9;O(I.v0,1,y,w,4);O(I.v1,-w*.25,y-1,w*.62,3);if(i%2)O(I.v2,-w*.48,y-1.5,w*.24,2)}
 }else if(k===6){ // prickly pear and agave
  for(const [x,y,a,b,r] of [[-6,-12,9,13,-.2],[6,-22,8,11,.4],[-14,-28,7,10,-.5],[2,-40,7,9,.1],[14,-36,6,8,.7],[-20,-42,5,7,-.3]]){O(I.v0,x+1,y+1,a,b,r);O(I.v1,x,y,a*.9,b*.9,r);O(I.v2,x-a*.25,y-b*.2,a*.5,b*.55,r);O(I.r2,x-a*.3,y-b,1.7,2);O(I.m2,x+a*.3,y-b*.9,1.6,1.8)}
  for(let i=0;i<9;i++)P(i&1?I.v2:I.v1,[22,2,24,-1,22+(i-4)*5,-20+abs(i-4)*3,19,0])
 }else{ // palm
  curve(G,I.o0,6,[2,2,-4,-20,0,-40,4,-58]);curve(G,I.o2,3.6,[1,2,-5,-20,-1,-40,3,-58]);if(SH>.1)for(let i=0;i<6;i++){const a=.3+i*.5,x=4+cos(a)*30,y=-58+sin(a)*30*SH+8;curve(G,I.v1,3.2,[4,-60,4+cos(a)*12,-62,x,y-9,x,y]);curve(G,I.v3,1.3,[4,-61,4+cos(a)*12,-63,x,y-10,x-1,y-1])}for(let i=0;i<9;i++){const a=-PI*.98+i*PI*.12,x=4+cos(a)*32,y=-60+sin(a)*(16+10*SH)+abs(cos(a))*14;curve(G,i%3?I.v1:I.v0,3.4,[4,-59,4+cos(a)*12,-64+sin(a)*14,x-cos(a)*8,y-10,x,y]);curve(G,I.v2,1.5,[4,-60,4+cos(a)*12,-66+sin(a)*14,x-cos(a)*8,y-12,x-1,y-1])}O(I.t2,2,-56,3,2.6)
 }
}});
// Things of the harbour. frame = state*64 + kind
S.define('thing',{w:110,h:90,ox:55,oy:84,pal:AP,glow:AG,solid:.34,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=f%64;const k=hs;
 if(k<4){ // octopus drying on a line, four sway phases; 25 units = 1 m
  const s=[-1.6,0,1.6,0][k];L(I.o1,2.6,[-46,2,-44,-60]);L(I.o1,2.6,[46,2,44,-60]);L(I.o2,1.2,[-46.6,2,-44.6,-60]);L(I.w3,1.1,[-44,-56,0,-53,44,-56]);
  for(let i=0;i<4;i++){const x=-32+i*21,y=-52+(i&1)*1;O(I.p3,x,y+5,5,7);O(I.p1,x-1,y+4,3.8,5.6);O(I.p0,x-2,y+2,1.6,2);for(let j=0;j<6;j++){const e=x+(j-2.5)*3+s*(1+h01(i+j)),t=y+26+h01(i*7+j)*9;curve(G,j&1?I.p3:I.p2,2.6,[x+(j-2.5)*1.3,y+10,x+(j-2.5)*2.2,y+16,e+1,t-8,e,t]);O(I.p1,e,t,1.4,1.4)}}
 }else if(k===4){ // yellow net heap with floats
  O(I.t0,2,-9-14*SH,40,11+14*SH);O(I.y1,0,-11-14*SH,37,10+14*SH);O(I.t2,10,-7,26,6);for(let i=0;i<24;i++)curve(G,[I.t2,I.c0,I.t1][i%3],1,[-34+i*2.8,-3,-32+i*2.8,-12,-26+i*2.4,-22+abs(i-12)*.8,-22+i*2.4,-6]);for(let i=0;i<9;i++){O(I.r1,-30+i*7.4,-14-h01(i)*7,3.2,2.6);O(I.r2,-31+i*7.4,-15-h01(i)*7,1.6,1.2)}
 }else if(k===5){ // table with blue chairs
  const chair=(x,m)=>{B(I.b3,x-m*8,-34,2.6,34);B(I.b1,x-m*8-1,-34,2.2,32);B(I.b3,x+m*7,-16,2.4,16);B(I.b2,x-8,-18,17,3);B(I.o3,x-7,-19,15,2);B(I.b2,x-m*8-1,-33,3,3);B(I.b2,x-m*8-1,-26,3,2)};
  chair(-31,1);chair(31,-1);B(I.b3,-14,-24,3,24);B(I.b3,12,-24,3,24);P(I.wl,[-20,-27,21,-27,21,-17,16,-19,11,-16,-3,-18,-14,-15,-20,-18]);P(I.b1,[-20,-24,21,-24,21,-22,-20,-22]);P(I.wl,[-20,-27,21,-27,18,-27-26*SH,-17,-27-26*SH]);B(I.w2,-20,-28,41,1.8);B(NT?I.L1:I.r1,-9,-34,3,6);if(NT)O(I.L2,-7.5,-35,2.4,2.4);B(I.g2,1,-34,3,6);O(I.t2,9,-29,4,1.8);O(I.v2,9,-30,2.4,1)
 }else if(k===6){ // parasol of straw
  L(I.o0,3,[0,2,0,-70]);O(I.o1,0,-51,37,37*SH+1);P(I.o1,[-36,-50,0,-76,38,-50,20,-54,2,-52,-18,-54]);O(I.o3,-4,-52,31,34*SH+.5);P(I.o3,[-36,-50,0,-76,10,-58,-6,-54,-18,-54]);P(I.c1,[-30,-54,0,-76,-6,-60]);for(let i=0;i<11;i++)L(I.o1,1.2,[-33+i*6.6,-51,-34+i*6.8,-45])
 }else if(k===7){ // crates, lobster pots
  B(I.o0,-30,-18,27,18);for(let i=0;i<3;i++)B(I.o2,-30,-18+i*6,26,4.4);B(I.o3,-30,-18,18,1.6);O(I.g2,-23,-20,6,2.4);O(I.w1,-15,-21,6,2.4);O(I.g2,-9,-20,5,2);O(I.o0,16,-11,15,11);O(I.o3,15,-12,13,9.6);for(let i=0;i<6;i++)curve(G,I.o1,1.4,[4+i*5,-1,2+i*5,-9,5+i*5,-18,8+i*4,-22]);L(I.o1,1.2,[2,-12,30,-12]);O(I.r1,34,-4,4,4);O(I.r2,33,-5,2,2)
 }else if(k===8){ // amphorae
  for(const [x,s] of [[-18,1],[2,1.25],[22,.9]]){G.save();G.translate(x,0);G.scale(s,s);P(I.t0,[-5,0,-11,-16,-8,-28,-3,-33,-4,-38,5,-38,4,-33,10,-27,12,-16,6,0]);P(I.t1,[-4,0,-10,-16,-7,-27,-3,-32,-3,-37,2,-37,2,-20,1,0]);P(I.t2,[-7,-10,-9,-17,-6,-27,-3,-28,-4,-14]);curve(G,I.t0,2,[-4,-35,-12,-35,-11,-28,-8,-25]);curve(G,I.t0,2,[5,-35,13,-35,13,-28,10,-25]);B(I.t3,-9,-20,17,1.4);G.restore()}
 }else if(k===9){ // iron lantern on a post
  L(I.k0,3.4,[0,2,0,-62]);L(I.w5,1.2,[-1,2,-1,-62]);B(I.k0,-5,-3,10,5);P(I.k0,[-7,-64,7,-64,5,-78,-5,-78]);P(NT?I.L1:I.g2,[-5,-65,5,-65,3.6,-76,-3.6,-76]);if(NT)O(I.L2,0,-69,2.8,4);P(I.k0,[-8,-77,0,-84,8,-77])
 }else if(k===10){ // bollard with rope
  O(I.k0,0,-4,11,6);curve(G,I.o3,3.4,[-9,-4,-4,1,6,1,11,-4]);curve(G,I.o3,3,[-8,-8,-3,-4,5,-4,9,-8]);B(I.k0,-6,-20,12,18);O(I.k0,0,-20,9,4.6);O(I.w5,-2,-21,5,2);B(I.w4,-5,-16,2.4,10)
 }else if(k===11){ // sun lounger and towel on the beach
  P(I.o1,[-34,-8,20,-8,38,-26,34,-27,17,-11,-34,-11]);P(I.wl,[-33,-11,17,-11,34,-28,31,-30,14,-15,-33,-15]);P(I.b1,[-20,-15,10,-15,10,-11,-20,-11]);L(I.o1,2.4,[-28,-9,-30,1]);L(I.o1,2.4,[12,-9,14,1])
 }else if(k===12){ // washing line
  L(I.o1,2.4,[-48,2,-48,-60]);L(I.o1,2.4,[48,2,48,-60]);curve(G,I.w4,1.2,[-48,-58,-20,-50,20,-50,48,-58]);[[I.wl,I.w2,18,26],[I.m2,I.m1,12,18],[I.b1,I.b2,14,20],[I.wl,I.w2,16,24],[I.y1,I.t2,12,16]].forEach(([a,b,w,h],i)=>{const x=-43+i*18;P(b,[x,-53,x+w,-53,x+w-1,-53+h,x+1,-55+h]);P(a,[x,-53,x+w*.6,-53,x+w*.55,-55+h,x+1,-56+h])})
 }else{ // painted wooden dinghy ashore
  P(I.o0,[-50,-20,-36,0,34,0,50,-24,30,-18,-30,-16]);P(k&1?I.b2:I.r1,[-48,-19,-35,-3,32,-3,47,-22,30,-15,-30,-13]);P(I.wl,[-49,-21,-30,-16,30,-17,50,-25,50,-21,30,-13,-30,-12,-47,-17]);L(I.o2,2.6,[-20,-20,30,-34])
 }
}});

// Deck between the near gunwale and the far one, which rises as the view gets steeper.
function deck(p,taper,beam,c,c1,rim){
 if(SH<.02)return;const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i],p[i+1]-beam*SH*taper[i/2]);
 P(c1,p.concat(q));const at=v=>{const a=[];for(let i=0;i<p.length;i+=2)a.push(p[i],p[i+1]-beam*SH*taper[i/2]*v);return a};
 P(c,at(.10).concat((()=>{const a=at(.86),b=[];for(let i=a.length-2;i>=0;i-=2)b.push(a[i],a[i+1]);return b})()));for(const v of [.3,.5,.7])L(c1,.8,at(v));L(rim,2.2,at(1))
}
// ---------------------------------------------------------------- boats, 20 units = 1 m, waterline at 0
const HULL=[['b2','b1','r1','wl'],['r1','r2','b2','wl'],['v1','v2','y1','wl'],['q0','q1','t2','wl'],['t2','y1','b2','wl'],['m1','m2','q1','wl']];
S.define('kaiki',{w:196,h:150,ox:96,oy:138,pal:AP,glow:AG,solid:.38,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=f%64;const [a,b,c]=HULL[hs%6].map(k=>I[k]),dk={b2:I.b3,r1:I.t0,v1:I.v0,q0:I.b3,t2:I.t0,m1:I.m0}[HULL[hs%6][0]];
 deck([-84,-34,-50,-25,-10,-21,34,-24,64,-31,88,-45],[.55,.9,1,1,.7,.05],56,I.o3,I.o1,I.wl);
 // hull: sweeping sheer, high stem to the right
 P(dk,[-80,-20,-74,4,-60,9,56,9,72,2,88,-40,84,-38]);
 P(I.wl,[-84,-34,-78,-8,-70,3,58,3,72,-6,88,-45,64,-31,34,-24,-10,-21,-50,-25]);
 P(I.w2,[-80,-14,-72,3,58,3,72,-6,80,-24,52,-12,0,-7,-50,-8]);P(I.w3,[-76,-5,-70,3,58,3,70,-4,40,-2,-30,-1]);
 for(let i=0;i<70;i++)B(i%3?I.wm:I.w1,-74+h01(i)*136,-12+h01(i+80)*13,4+h01(i+160)*9,1.1);
 P(a,[-83,-34,-81,-25,-50,-16,-10,-12,34,-15,64,-22,84,-37,88,-45,64,-31,34,-24,-10,-21,-50,-25]);P(b,[-83,-34,-82,-30,-50,-21,-10,-17,34,-20,64,-27,87,-42,88,-45,64,-31,34,-24,-10,-21,-50,-25]);
 curve(G,c,2,[-80,-22,-40,-10,30,-9,82,-34]);curve(G,I.o2,3,[-85,-35,-40,-20,30,-19,89,-46]);curve(G,I.o3,1.2,[-85,-36,-40,-21,30,-20,89,-47]);
 P(dk,[-76,2,-72,8,58,8,70,2]);L(I.o1,4,[84,-38,92,-56]);L(I.o3,1.6,[83,-39,91,-56]);
 O(I.wl,70,-26,5,3.4,-.4);O(I.b3,71,-26,2.3,2.3);O(I.k0,71.5,-26,1.1,1.1);for(let i=0;i<4;i++){O(I.s0,-52+i*28,-7,3.4,4);O(I.s1,-53+i*28,-8,2,2.4)}
 // wheelhouse
 G.save();G.translate(0,-12*SH);P(b,[-55,-60,-14,-60,-14,-60-34*SH,-55,-60-34*SH]);if(SH>.03)P(I.wl,[-50,-60-5*SH,-19,-60-5*SH,-19,-60-28*SH,-50,-60-28*SH]);
 B(I.w3,-52,-56,34,34);B(I.wl,-52,-56,24,34);B(I.w1,-34,-56,8,33);B(a,-55,-60,41,5);B(b,-55,-60,30,2);for(const x of [-48,-34]){B(I.w3,x-1,-50,11,14);B(NT?I.L1:I.g0,x,-49,9,12);if(!NT)P(I.g2,[x+1,-39,x+1,-44,x+6,-48,x+8,-48])}B(I.r1,-51,-34,9,9);O(I.wl,-46.5,-29.5,2.4,2.4);
 G.restore();G.save();G.translate(0,-27*SH);
 // mast, rigging, awning of the foredeck and nets
 L(I.o0,4,[2,-22,2,-124]);L(I.o2,1.8,[1,-22,1,-124]);L(I.o1,3,[2,-40,44,-86]);L(I.w5,.8,[2,-122,88,-46]);L(I.w5,.8,[2,-122,-82,-36]);L(I.w5,.8,[44,-86,2,-118]);
 for(let i=0;i<4;i++){const x=-80+i*19,y=-42-i*20;P([I.b2,I.wl,I.r1,I.y1][(i+hs)&3],[x,y,x+8,y-8,x+9,y+2])}
 O(I.t1,34,-27,19,10*SH+2);P(I.t1,[14,-22,18,-34,34,-37,48,-34,54,-26]);O(I.y1,31,-33,12,9*SH+1);P(I.y1,[16,-24,20,-33,34,-36,42,-33,34,-28]);for(let i=0;i<8;i++)O(i&1?I.r2:I.r1,18+i*4.4,-34+abs(i-3.5)*1.6,2.5,2.2);
 G.restore();O(I.r1,-66,-31,7,7);O(I.c0,-66,-31,3.4,3.4);L(I.o2,2,[-14,-24,-6,-44]);if(NT){O(I.L0,2,-100,4,4);O(I.L2,2,-100,2,2);O(I.L1,-20,-52,2.6,2.6)}
}});
S.define('skiff',{w:112,h:60,ox:54,oy:48,pal:AP,glow:AG,solid:.38,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=f%64;const [a,b,c]=HULL[hs%6].map(k=>I[k]);
 deck([-47,-15,-28,-12,0,-11,28,-15,50,-22],[.7,1,1,.85,.05],36,I.o1,I.o0,I.o3);if(SH>.05)for(const x of [-26,-2,20])P(I.o2,[x,-12,x+7,-12,x+7,-13-33*SH,x,-13-33*SH]);
 P(I.w4,[-46,-13,-38,6,30,6,50,-20]);P(a,[-47,-15,-40,3,30,3,50,-22,28,-15,-28,-12]);P(b,[-47,-15,-45,-9,-26,-6,28,-9,48,-19,50,-22,28,-15,-28,-12]);P(I.wl,[-43,-3,-40,3,30,3,36,-3,0,0]);curve(G,c,1.6,[-44,-8,-20,-2,24,-4,46,-15]);P(I.o0,[-42,-15,-28,-12,28,-15,42,-19,20,-13,-26,-10]);curve(G,I.o3,2.4,[-48,-16,-24,-11,22,-12,51,-23]);
 B(I.o2,-18,-14,8,3);B(I.o2,10,-15,8,3);L(I.o1,2.2,[-26,-22,22,-8]);L(I.o3,1.1,[-26,-23,22,-9]);B(I.k0,-52,-24,6,15);B(I.w1,-53,-27,8,6);B(I.w4,-51,-10,3,14);O(I.y1,0,-15,9,3);O(I.t2,3,-14,6,2)
}});
// Sailing boats: 0-1 lateen caique with a red or cream sail, 2 white sloop, 3 catamaran
S.define('sail',{w:210,h:236,ox:100,oy:222,pal:AP,glow:AG,solid:.36,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=f%64;const k=hs&3;
 if(k===3&&SH>.02){P(I.w2,[-84,-22-86*SH,-78,-10-86*SH,62,-10-86*SH,90,-26-86*SH,60,-20-86*SH]);P(I.w3,[-70,-19,30,-19,30,-19-80*SH,-70,-19-80*SH]);P(I.w1,[-60,-20-6*SH,24,-20-6*SH,24,-20-74*SH,-60,-20-74*SH]);for(let i=0;i<5;i++)L(I.w4,.7,[34+i*8,-19,34+i*8,-19-80*SH])}else deck(k<2?[-78,-25,-40,-19,40,-20,88,-33]:[-78,-20,-40,-18,50,-20,86,-26],[.6,1,.95,.05],48,k<2?I.o3:I.w1,k<2?I.o1:I.w3,I.wl);
 G.save();G.translate(0,-(k===3?42:24)*SH);if(k<2){const q=k?[I.c0,I.c1,I.c2,I.c3]:[I.r2,I.r1,I.l2,I.l1];
  L(I.o0,4,[4,-16,8,-150]);L(I.o2,1.8,[3,-16,7,-150]);curve(G,I.o1,3,[-70,-96,-20,-128,30,-168,56,-214]);
  G.fillStyle=q[1];G.beginPath();G.moveTo(-68,-95);G.bezierCurveTo(-20,-126,30,-166,55,-211);G.bezierCurveTo(74,-140,70,-70,64,-30);G.bezierCurveTo(20,-34,-30,-52,-68,-95);G.fill();
  G.fillStyle=q[0];G.beginPath();G.moveTo(-66,-95);G.bezierCurveTo(-20,-124,26,-162,50,-200);G.bezierCurveTo(48,-140,34,-90,20,-44);G.bezierCurveTo(-10,-52,-44,-70,-66,-95);G.fill();
  P(q[2],[64,-30,20,-38,40,-64,60,-120,62,-160,69,-100]);for(let i=0;i<5;i++)curve(G,i<3?q[1]:q[3],1.2,[-44+i*22,-110-i*18,-34+i*22,-90-i*14,-26+i*20,-74-i*4,-22+i*18,-60+i*4]);if(k)for(let i=0;i<3;i++)curve(G,I.b2,4,[-46+i*20,-105-i*16,-30+i*20,-88-i*12,-18+i*20,-70-i*6,-12+i*18,-54]);
  L(I.w5,.9,[64,-30,-66,-20]);
 }else{
  const cx=k===3?0:-4;L(I.w5,3.2,[cx,-18,cx,-216]);L(I.wl,1.4,[cx-1,-18,cx-1,-216]);
  G.fillStyle=I.w1;G.beginPath();G.moveTo(cx-3,-212);G.bezierCurveTo(cx-34,-150,cx-62,-80,cx-74,-34);G.lineTo(cx-3,-30);G.fill();G.fillStyle=I.wl;G.beginPath();G.moveTo(cx-4,-206);G.bezierCurveTo(cx-30,-150,cx-52,-90,cx-62,-40);G.lineTo(cx-28,-36);G.lineTo(cx-4,-120);G.fill();P(I.w2,[cx-3,-30,cx-3,-100,cx-20,-31]);for(let i=0;i<5;i++)L(I.w3,1,[cx-4,-60-i*30,cx-58+i*11,-66-i*28]);L(I.o2,3,[cx,-32,cx-76,-35]);
  G.fillStyle=I.w2;G.beginPath();G.moveTo(cx+3,-196);G.bezierCurveTo(cx+30,-130,cx+54,-70,cx+84,-20);G.lineTo(cx+12,-30);G.fill();G.fillStyle=I.wl;G.beginPath();G.moveTo(cx+4,-190);G.bezierCurveTo(cx+24,-130,cx+36,-80,cx+48,-27);G.lineTo(cx+12,-31);G.fill();P(I.b2,[cx+4,-190,cx+3,-196,cx+84,-20,cx+76,-21]);
 }
 G.restore();if(k===3){if(SH>.02)P(I.wl,[-46,-37,10,-37,6,-37-46*SH,-42,-37-46*SH]);P(I.w4,[-76,-6,-70,8,66,8,86,-14,-70,-16]);P(I.wl,[-86,-22,-80,0,64,0,92,-26,60,-20,-60,-18]);P(I.w2,[-82,-8,-80,0,64,0,78,-13,40,-6]);P(I.b2,[-85,-17,-84,-12,70,-10,82,-17]);P(I.w1,[-52,-18,-46,-36,20,-36,38,-20]);P(I.wl,[-52,-20,-46,-37,10,-37,16,-34,-40,-32]);P(NT?I.L1:I.g0,[-40,-24,-37,-31,14,-31,24,-24]);for(let i=0;i<4;i++)O(I.t2,-70+i*5,-24,2.6,3);B(I.w2,-78,-42,30,3);L(I.w4,1.4,[-76,-20,-76,-42])}
 else if(k===2){P(I.b4,[-68,-8,-60,8,50,8,76,-14]);P(I.wl,[-78,-20,-70,0,52,0,86,-26,50,-20,-40,-18]);P(I.w2,[-74,-8,-70,0,52,0,66,-12,20,-5]);P(I.b2,[-77,-16,-76,-12,68,-13,78,-20]);P(I.w1,[-30,-19,-24,-28,24,-28,34,-20]);B(NT?I.L1:I.g0,-18,-26,9,4);B(NT?I.L1:I.g0,0,-26,9,4);O(I.r1,-52,-24,4,5);O(I.t2,-52,-31,3,3);O(I.wl,-64,-24,4,4)}
 else{P(I.o0,[-70,-10,-60,8,54,8,78,-18]);P(I.b2,[-76,-24,-68,2,56,2,86,-32,52,-24,-40,-20]);P(I.b1,[-76,-24,-74,-18,-40,-14,52,-18,84,-28,86,-32,52,-24,-40,-20]);P(I.b3,[-72,-8,-68,2,56,2,70,-12,20,-6]);curve(G,I.wl,2,[-72,-13,-40,-7,40,-9,78,-22]);curve(G,I.o3,3,[-78,-25,-40,-19,40,-20,88,-33]);O(I.t2,-50,-37,4,4.6);P(I.wl,[-56,-20,-55,-33,-45,-33,-43,-20]);O(I.b3,-50,-41,5,2.2);L(I.t2,3,[-46,-30,-34,-24])}
}});
// Harbour works. 0 timber pier, 1 stone mole with a light, 2 rocks. 20 units = 1 m
S.define('pier',{w:330,h:128,ox:164,oy:108,pal:AP,glow:AG,solid:.40,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];hs=f%64;const k=hs%3;
 if(k===0){if(SH>.02){for(let i=0;i<9;i++)B(I.o0,-155+i*38,-22-46*SH-16,8,18);B(I.o0,-162,-22-46*SH,324,46*SH);for(let i=0;i<54;i++){B([I.o2,I.o3,I.o2,I.c2][F(h01(i)*4)],-162+i*6,-22-45*SH,5.4,45*SH)}}for(let i=0;i<9;i++){const x=-152+i*38;B(I.o0,x-4,-14,10,30);B(I.o1,x-4,-14,6,30);B(I.o2,x-4,-14,2.4,30);B(I.v0,x-4,-2,10,5);if(i<8)L(I.o0,2.6,[x,-10,x+38,6])}
  B(I.o0,-162,-15,324,5);for(let i=0;i<54;i++){B([I.o2,I.o3,I.o2,I.o1][F(h01(i)*4)],-162+i*6,-22,5.4,5);B([I.o1,I.o2][i&1],-162+i*6,-17,5.4,3.4)}B(I.c1,-162,-22,324,.9);for(const x of [-150,-74,2,78,148]){B(I.o0,x-4,-40,9,26);B(I.o2,x-4,-40,5,25);O(I.o3,x,-40,5,2.2);curve(G,I.c2,2.2,[x-6,-26,x-2,-23,x+4,-23,x+7,-26])}
 }else if(k===1){if(SH>.02){P(I.s2,[-163,-26,163,-26,160,-26-66*SH,-160,-26-66*SH]);for(let r=0;r<4;r++)for(let i=0;i<16;i++)B(h01(i*3+r)>.5?I.s3:I.c0,-158+i*20-(r&1)*8,-26-(r+.9)*16*SH,17.6,14*SH);B(I.wl,-160,-27-66*SH,320,1.6)}P(I.s0,[-162,-24,-158,16,160,16,163,-24]);for(let r=0;r<4;r++)for(let i=0;i<17;i++){const x=-161+i*20-(r&1)*9,y=-22+r*10,w=18;if(x+w>162||x<-164)continue;const c=[I.s1,I.s2,I.l2,I.s1,I.s2][F(h01(i*5+r)*5)];B(c,x,y,w,8.4);B(r===0?I.s3:I.s2,x,y,w-4,1.6);if(r===3)B(I.v0,x,y+2,w,6)}P(I.s3,[-163,-28,163,-28,163,-22,-163,-22]);for(let i=0;i<20;i++)B(I.wl,-160+i*16.4,-27.6,13,1.6);
  P(I.w3,[118,-28,122,-76,140,-76,146,-28]);P(I.wl,[118,-28,122,-76,130,-76,129,-28]);B(I.b2,119,-60,26,9);B(I.b1,120,-60,12,9);B(I.k0,118,-79,26,4);B(I.r1,123,-92,16,14);B(NT?I.L1:I.g2,125,-90,12,10);if(NT)O(I.L2,131,-85,4,4);P(I.r1,[120,-92,131,-101,142,-92]);door(125,-28,9,13,'b2')
 }else for(let i=0;i<15;i++){const x=-140+i*20+h01(i)*14,w=13+h01(i+20)*17,h=10+h01(i+40)*20*(1-abs(i-7)/9);P(I.k0,[x-w,12,x-w*.8,-h*.5,x-w*.2,-h,x+w*.5,-h*.8,x+w,12]);P([I.k1,I.l1,I.s0][i%3],[x-w*.9,8,x-w*.74,-h*.5,x-w*.2,-h*.96,x+w*.1,-h*.5,x,8]);P([I.s1,I.l2,I.s1][i%3],[x-w*.72,-h*.45,x-w*.2,-h*.96,x+w*.3,-h*.8,x-w*.1,-h*.6]);O(I.v0,x,5,w*.8,3)}
}});

// ---------------------------------------------------------------- living things
// Cats. 100 units = nose to rump, facing right, paws at 0. frame = coat*32 + pose
// 0-7 walk · 8-13 run · 14 sit · 15 look up · 16-19 groom · 20-21 asleep · 22 stretch · 23 leap · 24-25 tail flick
const COAT=[['7d4630','b8683a','d98d4a','eec08a','fff4e2','8a4a2a'],['14141f','2a2a3c','45455e','6e6e8e','2a2a3c','14141f'],['6f7088','b9b5c8','efe9ec','fffaf2','fffaf2','8a8794'],['3a3f4c','6d7482','979eaa','c4c9cf','f2eee8','3f4654'],['5a2f22','b8683a','f3ece2','fffaf2','fffaf2','2a2430']];
S.define('cat',{w:150,h:104,ox:72,oy:98,solid:.38,pal:[...new Set(COAT.flat())].join(' ')+' f28c9c 3fae6a e8c23a 14141f fffaf2',draw(g,f,u){
 const co=F(f/32),p=f%32,[dk,md,lt,hi,be,st]=COAT[co].map(c=>'#'+c),eye=co===1?'#e8c23a':'#3fae6a',W=(w)=>max(w,u*.9);
 const leg=(x,y,kx,ky,fx,fy,c)=>{line(g,c,W(8.5),[x,y,kx,ky,fx,fy]);line(g,co===0||co===3||co===4?be:c,W(7),[fx,fy,fx+4,fy])};
 const head=(x,y,a=0,shut=0)=>{g.save();g.translate(x,y);g.rotate(a);
  poly(g,dk,[-13,-7,-11,-24,-1,-14]);poly(g,md,[2,-14,10,-25,14,-8]);poly(g,'#f28c9c',[4.5,-13,9.4,-20,11,-10]);
  oval(g,md,0,0,16,14);oval(g,lt,-1.5,-3,13.5,10);oval(g,hi,-3,-6,8,5);if(co!==1)oval(g,be,9,5,8,6);else oval(g,lt,9,5,7,5);
  if(co===0||co===3||co===4){line(g,st,W(2),[-7,-13,-6,-7]);line(g,st,W(2),[0,-14,0,-8]);line(g,st,W(2),[-15,0,-9,1])}
  if(shut){line(g,'#14141f',W(1.8),[3,0,8,1])}else{oval(g,eye,6,-1.5,3.4,3.6);oval(g,'#14141f',7,-1.5,1.5,3)}
  oval(g,'#f28c9c',15,2.4,2.4,1.8);g.restore()};
 const patch=(x,y,a,b)=>{if(co===4){oval(g,md,x-12,y-4,a*.42,b*.7);oval(g,st,x+14,y-3,a*.3,b*.6)}else if(co===2)oval(g,md,x-a*.5,y-2,a*.3,b*.5);else if(co!==1)for(let i=0;i<6;i++)line(g,st,W(2.3),[x-a*.75+i*a*.28,y-b*.9,x-a*.82+i*a*.28,y+b*.05])};
 const tail=(q,w=8)=>{curve(g,dk,W(w+1.5),q);curve(g,md,W(w-1),q);const e=q.length;curve(g,lt,W(2.4),q.map((v,i)=>i&1?v-1.6:v-1.2));oval(g,co===2||co===1?md:st,q[e-2],q[e-1],W(w*.55),W(w*.55))};
 if(p<8){const a=p/8*PI*2,s=(o)=>sin(a+o)*13,l=o=>max(0,cos(a+o))*7;
  tail([-42,-44,-62,-48,-58,-74,-66,-84+4*sin(a)]);leg(24,-34,24+s(3.1)*.4,-18,24+s(3.1),-3-l(3.1),dk);leg(-32,-34,-38+s(0)*.4,-18,-32+s(0),-3-l(0),dk);
  oval(g,dk,-4,-41,42,16);oval(g,md,-5,-44,41,14);oval(g,lt,-6,-48,36,9);patch(-6,-46,38,12);oval(g,be,4,-31,26,5);oval(g,md,30,-46,16,14);
  leg(-30,-36,-36+s(3.1)*.4,-18,-30+s(3.1),-3-l(3.1),md);leg(28,-36,27+s(0)*.4,-18,28+s(0),-3-l(0),md);head(48,-59+sin(a*2)*1.4)}
 else if(p<14||p===23){const q=p===23?.05:(p-8)/6,a=q*PI*2,e=sin(a),y=-42-max(0,cos(a))*9-(p===23?-2:0),r=p===23?-.22:-.04*cos(a);g.save();g.translate(0,y);g.rotate(r);
  tail([-42,-4,-60,-12,-74,-8,-84,-14-6*e]);const o=22*cos(a);leg(28,8,38+o*.5,16,34+o*1.25,34-abs(e)*6,dk);leg(-34,6,-40-o*.4,18,-38-o*1.2,34-abs(e)*5,dk);
  oval(g,dk,-2,2,47,14);oval(g,md,-2,-1,46,12);oval(g,lt,-4,-5,40,7);patch(-4,-3,42,10);oval(g,be,4,10,24,4);leg(33,8,45+o*.5,14,42+o*1.2,33,md);leg(-30,6,-38-o*.4,18,-31-o*1.2,35,md);head(54,-10,.08);g.restore()}
 else if(p===20||p===21){const b=p===21?1.6:0;oval(g,dk,0,-15,43,17+b);oval(g,md,-1,-17-b,41,15+b);oval(g,lt,-4,-22-b,33,9);patch(-4,-18-b,36,12);curve(g,dk,W(11),[-38,-10,-34,4,2,3,22,-3]);curve(g,md,W(8),[-38,-11,-34,2,2,1,22,-5]);oval(g,be,20,-4,7,3.5);head(26,-17,.42,1)}
 else if(p===22){tail([-38,-52,-54,-60,-50,-84,-42,-92]);leg(-30,-44,-36,-22,-32,-3,dk);poly(g,dk,[-44,-58,-22,-64,10,-38,40,-16,52,-4,30,-4,-10,-26,-40,-34]);poly(g,md,[-43,-59,-24,-63,8,-39,38,-18,30,-10,-10,-32,-40,-40]);oval(g,lt,-26,-54,16,9);leg(-26,-44,-30,-22,-26,-3,md);line(g,md,W(8),[28,-14,54,-4,66,-3]);line(g,be,W(6),[60,-3,68,-3]);head(42,-22,.05,1)}
 else{ // seated poses
  const gq=p>=16&&p<20,fl=p===24?10:p===25?-8:0;
  curve(g,dk,W(9.5),[-22,-6,-52,-2,-58,-8-fl,-66,-20-fl]);curve(g,md,W(7),[-22,-7,-52,-3,-58,-9-fl,-66,-21-fl]);oval(g,co===1||co===2?md:st,-66,-21-fl,4,4.4);
  poly(g,dk,[-30,0,-32,-22,-16,-48,6,-62,22,-50,24,-20,20,0]);oval(g,dk,-12,-18,24,19);oval(g,md,-13,-20,22,18);poly(g,md,[-28,-22,-13,-48,6,-61,18,-50,20,-4,0,-4]);poly(g,lt,[-26,-24,-12,-47,2,-58,4,-40,-12,-22,-20,-12]);if(co!==1)poly(g,be,[12,-52,20,-46,22,-20,14,-14,10,-32]);patch(-10,-34,17,14);
  line(g,dk,W(8),[8,-34,8,-3]);line(g,md,W(8),[16,-34,17,-3]);line(g,co===1?lt:be,W(6.5),[16,-3,22,-3]);line(g,co===1?md:be,W(6),[-14,-3,2,-3]);
  if(gq){const v=[0,4,7,3][p-16];line(g,md,W(8),[14,-36,30,-40+v,27,-58+v]);oval(g,be,27,-59+v,4.6,4.6);head(13,-66+v*.5,.42,1);oval(g,'#f28c9c',24,-58+v,2.4,1.6)}else head(12,-70,p===15?-.55:0)}
}});
// Donkeys of the old harbour steps. frame = load*8 + step, 100 units = height at the ears
S.define('donkey',{w:124,h:118,ox:58,oy:113,solid:.38,pal:'2a2430 453a42 6b5a58 8f7a70 b8a08c dcc8ae f6ead6 a94a3e c96f56 d6b050 41699f 6690c4 c46a92 6d5140 93704f b89268 6c8648 f3eee4 46653f',draw(g,f,u){
 const k=F((f&255)/8),a=(f&7)/8*PI*2,sh=SL[f>>8],[dk,md,lt,hi]=[['#453a42','#6b5a58','#8f7a70','#b8a08c'],['#6d5140','#8f7a70','#b8a08c','#dcc8ae'],['#2a2430','#453a42','#6b5a58','#8f7a70']][k%3],W=w=>max(w,u*.9);
 const leg=(x,o,far)=>{const s=sin(a+o)*9,l=max(0,cos(a+o))*6;line(g,far?dk:md,W(6.6),[x,-42,x+s*.3+(x<0?-3:1),-21,x+s,-3-l]);if(!far)line(g,lt,W(2),[x-2,-40,x+s*.3-(x<0?5:1),-22]);line(g,'#2a2430',W(6),[x+s,-3-l,x+s+2,-2-l])};
 leg(-24,2.8,1);leg(20,5.9,1);curve(g,dk,W(3.4),[-38,-58,-46,-50,-43,-36,-45,-30]);oval(g,'#2a2430',-45,-28,3,6);
 oval(g,dk,-6,-52,35,17);oval(g,md,-7,-55,34,15);oval(g,lt,-9,-61,28,8);oval(g,'#f6ead6',-2,-39,20,4.5);poly(g,md,[16,-66,34,-86,44,-80,30,-48,20,-46]);poly(g,lt,[16,-66,33,-85,37,-82,24,-58]);line(g,'#2a2430',W(4),[14,-68,31,-90]);
 poly(g,md,[31,-92,44,-90,60,-70,58,-62,48,-64,36,-74]);poly(g,lt,[32,-91,43,-89,52,-78,40,-80]);oval(g,'#f6ead6',56,-66,6,5.4);oval(g,'#2a2430',58.5,-68,1.6,1.4);oval(g,'#f6ead6',45,-82,3.4,3);oval(g,'#2a2430',45.4,-82,1.7,1.9);
 poly(g,dk,[31,-90,22,-110,30,-111,37,-93]);poly(g,md,[37,-91,33,-112,41,-109,43,-90]);poly(g,'#dcc8ae',[38.4,-93,36,-107,39.6,-105,41,-93]);
 line(g,'#a94a3e',W(2.4),[38,-88,50,-64]);line(g,'#d6b050',W(2),[46,-70,56,-74]);for(let i=0;i<5;i++)oval(g,['#41699f','#c46a92','#d6b050'][i%3],20+i*3.3,-52-i*4.8,2.5,2.5);
 oval(g,'#2a2430',0,0,32,20*sh+.3);oval(g,lt,-8,-62-9*sh,29,8+12*sh);if(sh>.03)poly(g,'#c96f56',[-28,-68,10,-69,8,-69-24*sh,-26,-68-24*sh]);
 poly(g,'#a94a3e',[-28,-69,10,-70,12,-48,-30,-46]);poly(g,'#c96f56',[-28,-69,0,-70,0,-52,-29,-50]);for(let i=0;i<3;i++)line(g,['#d6b050','#41699f','#f3eee4'][i],W(2.2),[-29,-65+i*6,12,-66+i*6]);for(let i=0;i<8;i++)line(g,'#d6b050',W(1.6),[-28+i*5.4,-47,-28+i*5.4,-43]);
 if(k%3===0){poly(g,'#6d5140',[-26,-74,-2,-74,-5,-46,-23,-46]);poly(g,'#b89268',[-26,-74,-8,-74,-10,-48,-23,-48]);for(let i=0;i<4;i++)line(g,'#93704f',W(1.6),[-25,-69+i*6,-5,-69+i*6]);for(let i=0;i<8;i++)oval(g,['#c96f56','#d6b050','#6c8648','#a94a3e'][i&3],-25+i*3,-76-(i%3)*2,3.4,3)}
 else if(k%3===1){poly(g,'#6d5140',[-22,-70,8,-70,5,-78,-19,-79]);oval(g,'#93704f',-8,-77,14,3.4)}
 else{for(let i=0;i<9;i++)oval(g,['#46653f','#6c8648'][i&1],-26+i*4,-73-(i%3)*3,6,5);line(g,'#b89268',W(1.8),[-10,-82,-10,-54])}
 leg(-28,0,0);leg(16,3.1,0)
}});
// People. frame = outfit*10 + pose; 0-7 walk, 8 stand and wave, 9 stand. 100 units = height
const SK=['7a4a38','b06f50','d99a72','f3c39c'];
const FIT=[[2,'f3eee4','bfc1d5','41699f','30507f','b89268',1],[1,'a94a3e','74412f','34405a','2a3f5e','4a372f',0],[3,'d6b050','bf7d4e','f3eee4','bfc1d5','d6b050',3],[2,'c46a92','a64a75','c46a92','a64a75','6d5140',2],[1,'4a4654','34405a','4a4654','34405a','34405a',4],[2,'a4c0de','6690c4','b89268','93704f','6d5140',0],[0,'55a7b8','2f7f9e','f3eee4','9ca3c2','34405a',2],[3,'f3eee4','bfc1d5','6c8648','46653f','bf7d4e',1],[1,'f3eee4','bfc1d5','34405a','2a3f5e','34405a',5],[2,'c96f56','a94a3e','30507f','263f66','f3eee4',3]];
S.define('person',{w:62,h:112,ox:30,oy:107,solid:.36,pal:SK.join(' ')+' '+[...new Set(FIT.flatMap(q=>q.slice(1,6)))].join(' ')+' 5a3a2a 979aa4',draw(g,f,u){
 const [sk,a,b,c,d,hr,kind]=FIT[F(f/10)%10].map((v,i)=>i&&i<6?'#'+v:v),p=f%10,skin='#'+SK[sk],sh='#'+SK[max(0,sk-1)],W=w=>max(w,u*.9),t=p<8?p/8*PI*2:0,s=p<8?sin(t)*11:4,l=p<8?cos(t):0;
 const shorts=kind===0||kind===1&&sk>1,leg=(q,lf,far)=>{line(g,shorts?(far?sh:skin):far?d:c,W(6.4),[far?-1.5:1.5,-46,q*.45+(q<0?-1:2.4),-24,q,-4-lf]);if(shorts)line(g,far?d:c,W(8),[far?-1.5:1.5,-48,q*.35,-32]);line(g,'#5a3a2a',W(4.6),[q-1,-2.4-lf,q+5,-2-lf])};
 if(kind===2||kind===3){leg(-s*.7,max(0,l)*3,1);leg(s*.7,max(0,-l)*3,0);poly(g,d,[-7,-58,-13-s*.2,-20,13+s*.2,-20,8,-58]);poly(g,c,[-7,-58,-13-s*.2,-20,3,-20,3,-58]);for(let i=0;i<3;i++)line(g,d,W(1.5),[-5+i*4,-46,-8+i*6,-22])}
 else if(kind===4){leg(-s*.4,0,1);leg(s*.4,0,0);poly(g,d,[-8,-60,-12,-9,12,-9,9,-60]);poly(g,c,[-8,-60,-12,-9,0,-9,2,-60])}
 else{leg(-s,max(0,l)*5,1);leg(s,max(0,-l)*5,0)}
 line(g,b,W(5.6),[3,-76,8+s*.4,-62,10+s*.7,-51]);oval(g,sh,10+s*.7,-49,3,3);
 poly(g,b,[-9,-82,9,-82,9,-46,-8,-46]);poly(g,a,[-9,-82,4,-82,3,-46,-8,-46]);
 if(kind===5){poly(g,'#f3eee4',[-7,-58,8,-58,9,-30,-7,-30]);poly(g,'#bfc1d5',[3,-58,8,-58,9,-30,4,-30]);line(g,a,W(5.6),[-6,-77,2,-64,16,-66]);oval(g,'#979aa4',19,-69,10,2.2);oval(g,'#a94a3e',16,-73,2.4,3.6);oval(g,'#d6b050',22,-73,2.4,3.6)}
 else if(p===8){line(g,a,W(5.6),[-6,-77,-13,-92,-10,-104]);oval(g,skin,-10,-105,3.4,3.4)}
 else{line(g,a,W(5.6),[-6,-77,-8-s*.4,-62,-5-s*.7,-51]);oval(g,skin,-5-s*.7,-49,3,3);if(kind===1){poly(g,'#6d5140'.replace('6d5140','5a3a2a'),[-15,-78,-8,-80,-7,-56,-15,-57]);poly(g,'#bf7d4e',[-15,-78,-11,-79,-11,-58,-15,-58])}}
 B2(g,sh,-3,-86,6,6);oval(g,sh,1,-93,7.4,8.4);oval(g,skin,.4,-93.4,6.6,7.8);oval(g,hr,-2.4,-97,7,5.6);oval(g,hr,-5,-92,3.6,6);if(kind===2)oval(g,hr,-7,-86,3.4,6);
 if(kind===3||kind===1){oval(g,'#b89268',0,-98.4,13,3);oval(g,'#f3eee4',-1,-101,7,4.6);line(g,b,W(1.8),[-7,-99,6,-99])}else if(kind===4){oval(g,a,-1,-97,8,6);oval(g,a,-5,-91,4,8)}
 oval(g,'#34405a',4.6,-93,1.2,1.4)
}});
const B2=(g,c,x,y,w,h)=>box(g,c,x,y,w,h);
// 0-3 mending a net, 4-7 angling, 8-9 couple at the table. 100 units = standing height
S.define('seated',{w:120,h:100,ox:50,oy:92,solid:.36,pal:'7a4a38 b06f50 d99a72 34405a 2a3f5e 30507f 41699f 6690c4 f3eee4 bfc1d5 9ca3c2 a94a3e c96f56 d6b050 bf7d4e 6d5140 93704f b89268 4a372f c46a92 979aa4 757584',draw(g,f,u){
 const W=w=>max(w,u*.9),k=F(f/4),q=[0,3,5,2][f&3];
 if(k===0){poly(g,'#6d5140',[-22,0,-20,-24,6,-24,8,0]);poly(g,'#b89268',[-20,-24,6,-24,6,-20,-20,-20]);line(g,'#2a3f5e',W(9),[-6,-30,16,-28,18,-3]);line(g,'#30507f',W(6),[-6,-32,15,-30,16,-6]);line(g,'#4a372f',W(6),[16,-2,25,-2]);poly(g,'#bfc1d5',[-16,-26,-15,-62,4,-62,6,-26]);poly(g,'#f3eee4',[-16,-26,-15,-62,-2,-62,-3,-26]);for(let i=0;i<4;i++)line(g,'#41699f',W(2),[-15,-56+i*8,4,-56+i*8]);
  poly(g,'#bf7d4e',[8,-30,44,-20,62,0,14,0]);poly(g,'#d6b050',[8,-32,30,-28,50,-8,22,-6]);for(let i=0;i<8;i++)line(g,i&1?'#bf7d4e':'#f3eee4',W(1.1),[10+i*5,-29+i*1.6,18+i*5,-3]);line(g,'#b06f50',W(6),[-6,-56,8,-42,20+q,-40-q]);oval(g,'#d99a72',21+q,-41-q,3.6,3.6);line(g,'#f3eee4',W(1.4),[21+q,-41-q,30,-24]);oval(g,'#7a4a38',-3,-72,8,9);oval(g,'#b06f50',-3.6,-73,7,8);oval(g,'#f3eee4',2,-68,5,4.4);oval(g,'#2a3f5e',-5,-79,9,5);line(g,'#2a3f5e',W(2.6),[0,-77,9,-76])}
 else if(k===1){line(g,'#2a3f5e',W(8),[-8,-10,10,-10,12,10]);line(g,'#b89268',W(5),[-6,-10,9,-10,11,8]);poly(g,'#a94a3e',[-15,-6,-14,-46,5,-46,5,-6]);poly(g,'#c96f56',[-15,-6,-14,-46,-3,-46,-4,-6]);line(g,'#d99a72',W(5.6),[-3,-40,8,-28,18,-30]);line(g,'#4a372f',W(2.2),[8,-26,40,-60-q,62,-74-q*1.6]);line(g,'#9ca3c2',W(.9),[62,-74-q*1.6,66,8]);oval(g,'#7a4a38',-3,-56,8,9);oval(g,'#d99a72',-3.6,-57,7,8);oval(g,'#b89268',-3,-62,15,3.6);oval(g,'#d6b050',-4,-65,8,5)}
 else{for(const [x,m,a,b,h] of [[-32,1,'#c46a92','#a94a3e','#4a372f'],[32,-1,'#6690c4','#41699f','#6d5140']]){line(g,'#30507f',W(2.6),[x-m*9,0,x-m*9,-38]);line(g,'#30507f',W(2.6),[x-m*9,-22,x+m*8,-22,x+m*8,0]);line(g,b,W(7),[x-m*3,-26,x+m*12,-26,x+m*13,-3]);poly(g,b,[x-8,-24,x-7,-56,x+7,-56,x+8,-24]);poly(g,a,[x-8,-24,x-7,-56,x+1,-56,x+1,-24]);line(g,'#d99a72',W(4.6),[x+m*2,-52,x+m*12,-40,x+m*19,-42]);oval(g,'#d99a72',x,-66,7,8);oval(g,h,x-m*2,-70,7.4,5.6);oval(g,h,x-m*5,-65,3.4,6)}
  box(g,'#30507f',-13,-28,2.6,28);box(g,'#30507f',11,-28,2.6,28);poly(g,'#f3eee4',[-19,-32,19,-32,19,-22,12,-24,4,-21,-6,-24,-19,-21]);poly(g,'#6690c4',[-19,-29,19,-29,19,-27,-19,-27]);box(g,'#a94a3e',-7,-39,3,7);box(g,'#9ca3c2',4,-38,3,6);oval(g,'#bf7d4e',0,-34,5,2)}
}});
// Gulls. 0-7 wing beats, 8 gliding, 9 standing. Body at the origin while flying.
S.define('gull',{w:130,h:92,ox:62,oy:48,solid:.34,pal:'34405a 565a94 8f98b4 c3cade eef0f6 f3eee4 d6b050 bf7d4e',draw(g,f,u){
 if(f===9){line(g,'#bf7d4e',max(3,u),[-4,14,-4,40]);line(g,'#bf7d4e',max(3,u),[4,14,4,40]);oval(g,'#c3cade',0,2,26,13,.12);oval(g,'#f3eee4',6,3,21,11);poly(g,'#8f98b4',[-10,-8,14,-4,-16,10,-44,8]);poly(g,'#34405a',[-22,6,-48,10,-26,13]);oval(g,'#f3eee4',24,-14,10,10);poly(g,'#d6b050',[32,-15,46,-11,32,-9]);oval(g,'#34405a',27,-16,1.8,1.8);return}
 const a=f===8?.5:f/8*PI*2,l=f===8?.35:sin(a),c=f===8?.2:cos(a),wing=(far)=>{const o=far?8:0,ex=-4+o-c*4,ey=-l*20,tx=-22+o-c*8,ty=-l*38+c*7;poly(g,far?'#8f98b4':'#c3cade',[14+o,-3,ex+8,ey-1,tx,ty,ex-14,ey+7,-12+o,4]);if(!far)poly(g,'#eef0f6',[13,-3,ex+8,ey-1,ex-3,ey+3,0,1]);poly(g,'#34405a',[tx+7,ty+(ey-ty)*.28,tx,ty,tx-8,ty+(ey-ty)*.4+3])};
 wing(1);poly(g,'#c3cade',[-20,-3,-42,-5,-42,5,-20,5]);oval(g,'#c3cade',0,2,27,8);oval(g,'#f3eee4',2,0,26,7);oval(g,'#f3eee4',27,-4,9,7.6);poly(g,'#d6b050',[34,-6,47,-2,34,.6]);oval(g,'#34405a',30,-5.6,1.7,1.7);wing(0)
}});
// Common dolphin, one leap in ten frames, heading right.
S.define('dolphin',{w:150,h:80,ox:74,oy:44,solid:.38,pal:'1c2440 2f3d62 4b608c 7c93b4 c9d3dc f4f0e6 c8a86a',draw(g,f,u){
 g.rotate(-.72+f/9*1.5);poly(g,'#1c2440',[-46,-2,-68,-18,-62,0,-70,16,-46,5]);g.fillStyle='#2f3d62';g.beginPath();g.moveTo(-54,1);g.bezierCurveTo(-20,-24,26,-24,48,-5);g.lineTo(64,0);g.lineTo(48,6);g.bezierCurveTo(20,16,-16,14,-54,3);g.fill();
 g.fillStyle='#f4f0e6';g.beginPath();g.moveTo(-34,6);g.bezierCurveTo(-10,2,20,4,58,2);g.bezierCurveTo(40,13,4,17,-34,6);g.fill();g.fillStyle='#c8a86a';g.beginPath();g.moveTo(44,1);g.bezierCurveTo(24,-10,4,-6,-6,4);g.bezierCurveTo(14,8,30,8,44,1);g.fill();g.fillStyle='#7c93b4';g.beginPath();g.moveTo(-6,4);g.bezierCurveTo(-22,-4,-36,-2,-48,2);g.bezierCurveTo(-30,8,-16,8,-6,4);g.fill();
 curve(g,'#4b608c',max(3,u),[-30,-9,0,-20,24,-18,42,-8]);poly(g,'#1c2440',[-6,-15,-18,-32,12,-16]);poly(g,'#1c2440',[14,8,2,27,28,11]);oval(g,'#1c2440',42,-1.4,2,2)
}});
// Ferry (0) and cruise ship (1); 100 units = length
S.define('ship',{w:112,h:44,ox:56,oy:38,pal:AP,glow:AG,solid:.36,draw(g,f,u){
 G=g;U=u;NT=F(f/64)&3;SH=SL[f>>8];const k=f&1;
 if(SH>.02){const b=13*SH;P(I.w3,[-49,-13,46,-13,34,-13-b,-46,-13-b]);P(k?I.o3:I.v1,[-46,-14,38,-14,28,-13-b*.9,-43,-13-b*.9]);G.save();G.translate(0,-b*.25);if(k){P(I.wl,[-40,-28,20,-28,17,-28-b*.7,-38,-28-b*.7]);P(I.q1,[-6,-28-b*.15,10,-28-b*.15,9,-28-b*.5,-5,-28-b*.5])}else P(I.w1,[-47,-22,28,-22,25,-22-b*.7,-45,-22-b*.7]);G.restore()}
 if(k){P(I.b4,[-49,-8,-46,2,42,2,52,-11]);P(I.wl,[-50,-14,-48,-5,45,-5,53,-13,46,-14]);P(I.w1,[-46,-14,-44,-24,30,-24,38,-14]);P(I.wl,[-40,-24,-38,-28,20,-28,26,-24]);for(let r=0;r<4;r++)for(let i=0;i<22;i++)B(NT?(h01(i+r*30)>.3?I.L1:I.L0):r&1?I.g2:I.b3,-45+i*3.8,-7-r*4.4,2.3,1.5);P(I.b2,[-28,-28,-26,-34,-18,-34,-17,-28]);P(I.r1,[-27,-32,-26,-34,-18,-34,-18,-32]);B(I.w3,8,-31,6,3)}
 else{P(I.b3,[-49,-12,-47,2,40,2,51,-13]);P(I.r1,[-48,-1,-47,2,40,2,43,-1]);P(I.wl,[-48,-13,-47,-22,28,-22,34,-13]);P(I.w1,[10,-22,12,-27,24,-27,28,-22]);for(let i=0;i<18;i++)B(NT?I.L1:I.g0,-44+i*4,-19,2.6,2);B(I.y1,-49,-12.6,98,1.2);P(I.b2,[-34,-22,-33,-30,-24,-30,-24,-22]);B(I.y1,-33,-28,9,2)}
}});

// ================================================================ world layout
// 60-200 m: harbour and white village on a low headland · 300-1240 m: caldera water ·
// 1240-1450 m: the layered wall with the rim village · then vineyards, outer sea, the next craters.
const SEG=170,OFF=60,HARBOUR=0,TAVERN=1,STAIRS=2,CHURCH=3,MILLS=4,CAVES=5,BEACH=6,CAPE=7;
const ORDERS=[[3,0,5,1,2,4,6,7],[1,3,4,0,2,5,6,7],[0,2,1,5,3,6,4,7]];
const kindOf=i=>ORDERS[mod(F(i/8),3)][mod(i,8)],segOf=x=>F((x+OFF)/SEG),segX=i=>(i+.5)*SEG-OFF;
const AMP=[.70,.56,.86,.62,.42,.74,.40,.10],ROCK=[0,0,0,0,1,1,1,1];
const ampAt=x=>{const c=(x+OFF)/SEG-.5,i=F(c),a=AMP[kindOf(i)],b=AMP[kindOf(i+1)];return max(.05,(a===b?a:mix(a,b,sm(.36,.64,c-i)))+.15*n(x,1,47)+.06*n(x,8,15))};
// Every third cape is a channel: the wall opens towards the outer sea.
const GAP=SEG*24,GAP0=SEG*15.5-OFF,gapAt=x=>{const q=abs(x-GAP0-R((x-GAP0)/GAP)*GAP);return sm(260,900,q+60*n(x,2,170))};
const Q0=60,ROW=[68,79,90,102,115,129,144,160,177,195],WALL=ROW.map(d=>d-2.6),CREST=[1.1,3.2,5.4,7.7,10.1,12.5,14.9,17.2,19.3,21];
WALL.shift(); // the first row stands on the quay
function steps_(d){let i=0;while(i<9&&d>=WALL[i])i++;return i?mix(CREST[i-1],CREST[i],min(1,(d-WALL[i-1])/.8)):CREST[0]}
function slope(d){let i=0;while(i<9&&d>=WALL[i])i++;if(!i)return CREST[0];const a=WALL[i-1],b=i<9?WALL[i]:205;return mix(CREST[i-1],CREST[i],min(1,(d-a)/(b-a)))}
const shoreAt=x=>58.6+4*n(x,0,13)+1.7*n(x,5,3.4);
const REACH=[306,306,306,306,306,306,300,122],reachAt=x=>{const c=(x+OFF)/SEG-.5+.10*n(x,6,40),i=F(c);return mix(REACH[kindOf(i)],REACH[kindOf(i+1)],sm(.10,.62,c-i))+15*n(x,3,60)+6*n(x,9,17)};
let shal=0,cliffU=0,ringV=9,young=0,rs=1;
function headland(x,d){
 const A=ampAt(x),i=segOf(x),kind=kindOf(i),L=reachAt(x)+9*n(x+200,d,30),back=sm(L,L*.66,d);
 if(!ROCK[kind]){
  if(d<Q0)return 0;if(d<WALL[0])return 1.1;
  if(d>L*.66)return max(0,(1.1+((d>200?slope(d):steps_(d))-1.1)*A+(1.4*n(x,d,19)+.5*n(x,d,6))*sm(L*.66,L*.74,d)+.8)*back-.8);
  if(kind===STAIRS&&abs(x-segX(i))<4.6)return 1.1+(slope(F(d/1.3)*1.3)-1.1)*A;
  return 1.1+(steps_(d)-1.1)*A
 }
 const v=d-shoreAt(x);if(v<=0)return 0;
 if(kind===BEACH){const b=min(1.2,v*.13)+.05*n(x,d,2.4);return d<WALL[0]?b:max(0,(1.2+(slope(d)-1.1)*A*(1+.14*n(x,d,17))+.8)*back-.8)}
 const h=sm(0,5,v)*(1.6+1.1*n(x,d,9)+.6*n(x,d,3))+(slope(d)-1.1)*A*(1+.22*n(x,d,21)+.08*n(x,d,6));
 return max(0,(h+.8)*back-.8)
}
const rimH=x=>120+44*n(x,11,1500)+17*n(x,5,430)+6*n(x,7,95),footD=x=>1232+48*n(x,21,640)+16*n(x,4,150),rimD=x=>footD(x)+205+46*n(x,6,390);
const coastD=(x,g)=>rimD(x)+(1060+330*n(x,14,1700)+110*n(x,4,430))*(.18+.82*g);
function wallH(x,d){
 const g=gapAt(x);cliffU=0;if(g<.02)return 0;const oc=coastD(x,g),ft=footD(x)-40*(1-g);
 if(d<ft-60||d>oc){shal=d>oc?sm(210,10,d-oc)*g:sm(-46,0,d-ft+60)*.75*g;return 0}
 const H=rimH(x),rd=rimD(x);let e;
 if(d<rd){
  // Buttresses, gullies and ledges break the wall into light and shade.
  const u=sat((d+(58*n(x,d*.4,150)+22*n(x,d*.7,52)+6*n(x,d,17))*sm(rd-2,rd-95,d)-ft)/(rd-ft));cliffU=u;
  e=5*sm(ft-60,ft,d)*(1+.6*n(x,d,30))+(H-6)*sat(u+.030*sin(u*19+n(x,1,200)*3))**.95+sin(u*PI)*5*n(x,d,16)
 }else{
  const v=(d-rd)/(oc-rd),ravine=1-abs(n(x+.2*d,d*.36,290));
  e=H*(1-v)**1.12+sm(0,.25,v)*(1-v)*(40*n(x,d,520)-34*ravine**3+9*n(x,d,120))+sm(1,.93,v)*5*(1+n(x,d,80))
 }
 const sea_=sm(0,.5,g);return max(0,e*sea_-10*(1-sea_))
}
// Drowned craters: a broken ring of cliffs with a young black volcano in the middle.
const RINGS=[{p:12400,x0:1500,d:6000,rx:4500,rd:2950,s:.36,H:215,open:1},{p:38000,x0:6500,d:26000,rx:11800,rd:11300,s:1,H:500,open:0}];
const ringX=(q,x)=>q.x0+R((x-q.x0)/q.p)*q.p;
function ring(q,x,d){
 const cx=ringX(q,x),s=q.s,dx=(x-cx)/q.rx,dz=(d-q.d)/q.rd;ringV=9;let rr=hypot(dx,dz);if(rr>1.32)return 0;rs=s;
 const ang=atan2(dz,dx);rr+=.085*n(x,d,5200*s)+.035*n(x,d,1500*s)+.012*n(x,d,420*s);
 const ri=.62-.08*cos(ang-.25)+.035*n(x,d,2300*s),ro=1.0+.05*cos(ang+.6),v=(rr-ri)/(ro-ri);ringV=v;
 const br=q.open?sm(.62,.98,abs(ang+PI/2)+.16*n(x,d,700)):min(sm(.05,.15,abs(ang-2.62)),sm(.04,.12,abs(ang+2.75)));
 if(v<0){
  let e=0;for(const [ox,oz,a,b,H,k] of [[300,-300,2600,2800,190,1],[-3900,-1700,980,1350,120,2]]){
   const X_=x-cx-ox*s,Z=d-q.d-oz*s*(q.rd/q.rx/s*.38+(s===1?.6:0)),r=1-hypot(X_/(a*s),Z/(b*s*(s===1?1:.62)))+.26*n(x,d,820*s)+.13*n(x,d,300*s)+.05*n(x,d,110*s);
   if(r>-.12)shal=max(shal,sm(-.12,0,r)*.8);if(r>0){const c=hypot(X_-200*s,Z+200*s);e=max(e,H*(s===1?1:.42)*(sm(0,.12,r)*.32+.68*r**.9)-(k===1?70*s*sm(420*s,120*s,c):0));young=k}
  }
  if(!e)shal=max(shal,sm(-.05,0,v)*.7*br);return e
 }
 if(v>=1){shal=max(shal,sm(1.075,1,v)*br);return 0}
 const H=q.H*(1+.26*n(x,d,3900*s)+.10*n(x,d,900*s)),rav=1-abs(n(x*.9,d*.9,1050*s)),c=sat(v/.10),
  pk=q.H*1.25*Math.exp(-(((dx-.56)/.16)**2+((dz+.50)/.14)**2))*(1-.35*abs(n(x,d,700*s)))*(q.open?0:1);
 const e=H*(c<1?c**.75:1)*(1-sm(.08,1,v)*.96*(1-.18*n(x,d,2600*s)))-sm(.12,.4,v)*sm(1,.8,v)*q.H*.26*rav**3+pk+q.H*.02*sm(1,.97,v);
 return max(0,e*br-q.H*.06*(1-br))
}
// Organic islands: elongated, ridged, with bays.
function isle(q,x,d){
 const dx=x-q.x,dz=d-q.d,u=(dx*q.c+dz*q.s)/q.a,v=(dz*q.c-dx*q.s)/q.b,e=u*u+v*v;if(e>2.1)return 0;
 const w=q.a,r=1-sqrt(e)+.34*n(x+q.k,d,w*.62)+.17*n(x-q.k,d,w*.25)+.07*n(x,d+q.k,w*.10)+.03*n(x,d,w*.04);
 if(r<=0){shal=max(shal,sm(-.11,0,r));return 0}
 const rid=1-abs(n(x+q.k,d,w*.34)),fine=1-abs(n(x,d-q.k,w*.125)),cut=abs(n(x,d,w*.055));
 return q.h*(.07*sm(0,.05,r)+sm(.02,.75,r)*(.20+.52*rid*rid+.24*fine*rid-.10*cut))
}
const isletAt=(i,j)=>{const s=i*911+j*3571+17;if(rand(s)>.34)return null;const a=260+rand(s+1)*820,t=rand(s+2)*PI;return {x:(i+.2+.6*rand(s+3))*6200,d:9400+(j+.2+.6*rand(s+4))*2300,a,b:a*(.45+.4*rand(s+5)),c:cos(t),s:sin(t),h:50+rand(s+6)*170,k:s%977*31}};
const LX=34000,LZ=25000,largeAt=(i,j)=>{const s=i*1709+j*4603+5;if(rand(s)>.90)return null;const a=6200+rand(s+1)*9000,t=(rand(s+2)-.5)*2.4;return {x:(i+.18+.64*rand(s+3))*LX,d:43000+(j+.22+.56*rand(s+4))*LZ,a,b:a*(.40+.34*rand(s+5)),c:cos(t),s:sin(t),h:420+rand(s+6)*620,k:s%977*331}};
const memo=new Map(),cached=(key,make)=>{let v=memo.get(key);if(v===undefined){if(memo.size>4000)memo.clear();memo.set(key,v=make())}return v};
function islands(x,d){
 let e=0;
 if(d<14500){const i=F(x/6200),j=F((d-9400)/2300);for(let a=i-1;a<=i+1;a++)for(let b=max(0,j-1);b<=min(1,j+1);b++){const q=cached(a*8+b,()=>isletAt(a,b));if(q)e=max(e,isle(q,x,d))}}
 else if(d>38500&&d<168000){const i=F(x/LX),j=F((d-43000)/LZ);for(let a=i-1;a<=i+1;a++)for(let b=max(0,j-1);b<=min(3,j+1);b++){const q=cached('L'+a+','+b,()=>largeAt(a,b));if(q)e=max(e,isle(q,x,d))}}
 return e
}
// Dozens of small rocks and islets between the large Cyclades.
const smallAt=(i,j)=>{const s=i*2203+j*5011+91;if(rand(s)>.46)return null;const a=1300+rand(s+1)**2*3600,t=(rand(s+2)-.5)*2.6;return {x:(i+.2+.6*rand(s+3))*15500,d:41500+(j+.2+.6*rand(s+4))*12600,a,b:a*(.42+.4*rand(s+5)),c:cos(t),s:sin(t),h:160+rand(s+6)*320,k:s%977*331}};
function islets(x,d){let e=0;const i=F(x/15500),j=F((d-41500)/12600);for(let a=i-1;a<=i+1;a++)for(let b=max(0,j-1);b<=min(9,j+1);b++){const q=cached('S'+a+','+b,()=>smallAt(a,b));if(q)e=max(e,isle(q,x,d))}return e}
// Crete, long and high, snow on its three massifs.
const CP=460000,creteX=x=>x-52000-R((x-52000)/CP)*CP;
function crete(x,d){
 if(d<164000||d>214000)return 0;const u=creteX(x);if(abs(u)>128000)return 0;
 const axis=188000+7000*sin(u/52000)+5200*n(x,2,34000),half=(13800+4200*n(x,9,21000))*sqrt(max(0,1-(u/126000)**2)),r=1-abs(d-axis)/max(1,half)+.22*n(x,d,9000)+.10*n(x,d,3300);
 if(r<=0){shal=max(shal,sm(-.09,0,r));return 0}
 const m=Math.exp(-(((u+76000)/21000)**2))*2350+Math.exp(-(((u+6000)/19000)**2))*2400+Math.exp(-(((u-66000)/18000)**2))*2050+420,rid=1-abs(n(x,d,8200)),f=1-abs(n(x,d,3100));
 return m*sm(0,.95,r)*(.18+.50*rid*rid+.36*f*rid)
}
// Greece to the left, Asia Minor to the right, the open Aegean between them.
function mainland(x,d){
 if(d<202000)return 0;const u=x-24000-R((x-24000)/900000)*900000,s=Math.exp(-((u/112000)**2)),
  cst=236000+215000*s+26000*n(x,3,84000)+15000*n(x,d,38000)+7000*n(x,d,13000),v=d-cst;
 if(v<0){shal=max(shal,sm(-2600,0,v)*.6);return 0}
 const rid=1-abs(n(x,d,41000)),f=1-abs(n(x,d,14500)),q=1-abs(n(x,d,5600));
 return sm(0,5200,v)*60+sm(1500,30000,v)*(2500*max(0,rid*rid*(.38+.44*f+.30*f*q)-.20))
}
function height(x,d){
 shal=0;ringV=9;young=0;cliffU=0;
 if(d<330)return headland(x,d);
 if(d<2950)return wallH(x,d);
 if(d<9350)return ring(RINGS[0],x,d);
 if(d<14500){const e=islands(x,d);return d>13400?max(e,ring(RINGS[1],x,d)):e}
 if(d<39000)return ring(RINGS[1],x,d);
 return d<168000?max(islands(x,d),islets(x,d),crete(x,d)):max(crete(x,d),mainland(x,d))
}
// How densely is this spot of the wall built up? The village hangs over the edge and thins out behind it.
function town(x,d,cu,rd){
 const c=n(x,4,430)+.35*n(x,9,140);if(d<footD(x)+14&&d>footD(x)-40)return n(x,3,330)>.22?.75:0;
 if(cu>.62&&d<rd)return c>-.02?.58*sm(.62,.88,cu+.16*n(x,d,60))*sm(-.45,.1,n(x,d,38)):0;
 if(d<rd-8)return 0;if(d<rd+190+110*n(x,2,250))return c>-.22?.66*sm(-.5,.05,n(x,d,46)):.10;
 return n(x,d,430)>.34?.72:.035
}

// Materials ------------------------------------------------------------
const MATS=('none:000000 plaster:d9d7de paving:bdb3a8 block:7d7a83 dry:77707a lavaK:4b4650 lavaR:8a4a3e lavaO:ab8261 pumice:cfc5ba ash:80747a rust:69403d '+
 'talus:8b7868 maquis:69734f grass:ab9c6c scree:9d8671 vine:7a8a50 vineD:5d7349 gold:bfa668 soil:9c7a60 terrace:b5a27c road:cdc0a4 '+
 'white:e6e3e4 dome:3367bd sandK:55525a sandR:92523f sandP:cfbf9c shal1:2b7694 shal2:58a5ae foam:cfe2e6 '+
 'neaK:3f3b46 neaB:5d4f54 sulphur:9e9054 lime:aea191 forest:4f6450 olive:7c8259 mount:87807c snow:e4e8ee plain:b8ab7c town:d8cfc6 '+
 'deep:194e78 mid:1d567f open:246388 turq:2f7a92 lagoon:4c98a4 glint:c4dbe4 under:44757f pale:78aca8').split(' ').map(s=>s.split(':'));
const MT={};MATS.forEach(([k],i)=>MT[k]=i);
const {plaster:plasterM,paving,block:blockM,dry,lavaK,lavaR,lavaO,pumice,ash,rust,talus,maquis,grass,scree,vine,vineD,gold,soil,terrace,road,white,dome:domeM,sandK,sandR,sandP,shal1,shal2,foam,neaK,neaB,sulphur,lime,forest,olive,mount,snow,plain,town:townM,deep,mid:midM,open,turq,lagoon,glint,under,pale}=MT;
const pal=MATS.map(m=>parseInt(m[1],16)),M=pal.length,STRATA=250,lut=new Uint32Array(32*M*16),AIR=[0,0,0];
let paintKey=-1,lamp=light({}),ST=0;const tints=new Map();
function paint(sky){
 lamp=light(sky);S.begin(lamp);ST=lamp.night>.35?128:lamp.night>.12||lamp.dusk>.35?64:0;
 if(lamp.key===paintKey)return;paintKey=lamp.key;tints.clear();
 const {dusk,cover}=lamp;AIR[0]=168+62*dusk-10*cover;AIR[1]=194-28*dusk-10*cover;AIR[2]=214-34*dusk-6*cover;
 for(let q=0;q<32;q++)for(let m=0;m<M;m++)for(let k=0;k<16;k++){
  const v=pal[m],a=q/31,s=(k-7.5)/7.5;
  const ch=(b,i)=>lamp.channel((s<0?b*(1+s*.52)-s*[2,5,20][i]:b+([250,240,220][i]-b)*s*.40)*(1-a)+AIR[i]*a,i);
  lut[q*M*16+m*16+k]=abgr(ch(v>>16,0),ch(v>>8&255,1),ch(v&255,2))
 }
}
// Daylight colour (integer) to a pixel in the present light, with haze 0..15.
function tint(c,haze=0,glow=0){
 const key=c*32+haze+glow*16;let v=tints.get(key);if(v)return v;const a=haze/16,q=[c>>16,c>>8&255,c&255].map((b,i)=>R(glow&&ST?b*(1-a*.5)+AIR[i]*lamp.channel(a*.5,i):lamp.channel(b*(1-a)+AIR[i]*a,i)));
 v=abgr(q[0],q[1],q[2]);tints.set(key,v);return v
}
// Layers of the caldera wall by height, from foot (0) to crest (1023).
const layers=new Uint8Array(1024),layerTone=new Int8Array(1024);
{const zones=[[lavaK,ash,rust,lavaK],[rust,lavaR,ash,lavaR,rust,lavaK],[ash,lavaR,lavaO,rust],[lavaO,pumice,ash,pumice]];let k=0;for(let i=0;i<1024;){const t=22+F(rand(k*7+3)**1.4*62),q=zones[min(3,F(i/256))],m=q[k%q.length],b=F(rand(k*5+1)*3)-1;for(let j=0;j<t&&i<1024;j++,i++){layers[i]=m;layerTone[i]=b+(j<5?1:j>t-6?-1:0)}k++}}

// Seamless textures: rock grain, waves with mip levels, and cobbles under water.
const GN=256,grain=new Int8Array(GN*GN),WN=512,waves=[],cob=new Uint8Array(WN*WN);
let baked=false;
function bake(){
 baked=true;
 const tile=(x,y,cx,cy,N,s)=>{const i=F(x/cx),j=F(y/cy),a=N/cx,b=N/cy;let u=x/cx-i,v=y/cy-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const r=(p,q)=>rand(mod(p,a)+mod(q,b)*811+s)*2-1;return (r(i,j)*(1-u)+r(i+1,j)*u)*(1-v)+(r(i,j+1)*(1-u)+r(i+1,j+1)*u)*v};
 for(let y=0;y<GN;y++)for(let x=0;x<GN;x++)grain[y*GN+x]=R(5.6*(.5*tile(x,y,32,16,GN,1)+.75*tile(x,y,16,8,GN,2)+.65*tile(x,y,8,4,GN,3)+.45*tile(x,y,4,2,GN,4)));
 const base=new Uint8Array(WN*WN);
 for(let y=0;y<WN;y++)for(let x=0;x<WN;x++){const a=tile(x,y,64,16,WN,11),b=tile(x,y,32,8,WN,12),c=tile(x,y,16,4,WN,13);base[y*WN+x]=max(0,min(255,R(128+120*(.62*a+.60*(1-2*abs(b))*.8+.34*c-.12))))}
 waves.push(base);for(let s=WN;s>16;s>>=1){const p=waves.at(-1),h=s>>1,q=new Uint8Array(h*h);for(let y=0;y<h;y++)for(let x=0;x<h;x++)q[y*h+x]=(p[2*y*s+2*x]+p[2*y*s+2*x+1]+p[(2*y+1)*s+2*x]+p[(2*y+1)*s+2*x+1]+2)>>2;waves.push(q)}
 const N=32,st=WN/N,pt=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)pt.push((i+.5+(rand(i*53+j*911)-.5)*.8)*st,(j+.5+(rand(i*71+j*331+9)-.5)*.8)*st,F(rand(i*17+j*193)*6));
 for(let y=0;y<WN;y++)for(let x=0;x<WN;x++){const cj=F(y/st),ci=F(x/st);let a=1e9,b=1e9,q=0,ox=0,oy=0;for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){const p=(mod(j,N)*N+mod(i,N))*3,dx=x-pt[p]-(i-mod(i,N))*st,dy=y-pt[p+1]-(j-mod(j,N))*st,e=dx*dx+dy*dy;if(e<a){b=a;a=e;q=pt[p+2];ox=dx;oy=dy}else if(e<b)b=e}
  const g=sqrt(b)-sqrt(a);cob[y*WN+x]=max(0,min(15,R(g<3?1.5:5+q-(ox+oy)*.16+(g<6?-2:0))))}
}


// ================================================================ terrain strips
const rows=[];
for(let d=52;d<700000;d+=d<78?.5:d<205?.62+(d-78)*.006:d<330?2:d<1560?6:d<2950?d*.0062:d<9400?d*.0062:d<13400?d*.0085:d<39000?d*.0052:d<170000?d*.0062:d*.0068){if(d>332&&d<1150)d=1150;rows.push({d,dx:max(.12,d/500),lo:1,hi:0,peak:0})}
for(const v of WALL){const k=rows.findIndex(r=>r.d>=v);rows[k].d=v+.4;rows[k+1].d=max(rows[k+1].d,v+.82)}
rows.find(r=>r.d>=Q0).d=Q0+.02;
for(const r of rows)r.g=r.d<2950?60:r.d<9400?110:r.d<39000?300:1600;
const PN=1200,ceiling=d=>d<330?27:d<2950?215:d<9400?330:d<13400?230:d<39000?1300:d<168000?1150:3000;
function sample(row,i){
 const {d,dx}=row,x=i*dx,p=mod(i,PN),r=rand(i*7+R(d*31));let e=height(x,d),m=0,l=7,sc=1,of=0;
 const near=shal,rv=ringV,yo=young,cu=cliffU,q=rs;
 if(e>0){
  const st=max(dx,d*.0020),e1=height(x+st,d),e2=height(x,d+st*1.4),gx=(e1-e)/st,gd=(e2-e)/(st*1.4);
  const lit=-gx*1.5+gd*.6,steep=hypot(gx,gd);{const v=lit*(d>39000?4.5:d>9000?2:1);l=7.4+5*v/(.45+abs(v))}
  if(d<330){
   const s=segOf(x),k=kindOf(s);
   if(d>200){const a=n(x,d,34)+.5*n(x,d,11);m=a>.35?maquis:a>-.05?grass:a>-.4?talus:STRATA;sc=30;of=150;if(e<.9)m=lavaK;l=8+2*n(x,d,4)+3*lit}
   else if(!ROCK[k]){
    if(d<Q0+.4){m=blockM;l=8}
    else if(k===STAIRS&&d>WALL[0]&&abs(x-segX(s))<4.6){const a=mod(d/1.3,1);m=a<.40||abs(x-segX(s))>4.1?plasterM:paving;l=a<.40?10:6}
    else{m=paving;l=7.5+1.6*n(x,d,4)+.9*n(x,d,1.4);for(let v=0;v<9;v++)if(d>=WALL[v]&&d<WALL[v]+.81){m=rand(F(x/21)*31+v*7)<.42?plasterM:dry;l=m===plasterM?6:7}}
   }else if(k===BEACH&&d<WALL[0]){m=e<.10?foam:n(x,d,5)>.25?dry:sandK;l=8+1.5*n(x,d,1.6)}
   else{sc=42;of=R(130+80*n(x,3,60)+46*n(x,d,13));l=7+4*lit/(.6+abs(lit));if(e<.4){m=lavaK;l=5}else if(steep<.45&&n(x,d,11)>-.05)m=n(x,d,5)>.2?grass:maquis;else m=STRATA}
  }else if(d<2950){
   const rd=rimD(x),oc=coastD(x,gapAt(x)),a=n(x,d,190)+.5*n(x,d,60),b=n(x,d,21),tw=town(x,d,cu,rd);if(d<rd+60){sc=930/rimH(x);of=R(26*n(x,1,310)+70*n(x,8,520)+12*n(x,d,46))}
   if(d<rd&&cu>.02&&cu<.97&&(tw<.3||steep>.9)){const g0=n(x,d*.3,170),fan=n(x+26*cu,d*.4,92)+.22*b+.16*n(x,d,42)>.06+.85*cu-.2*g0;if(fan)m=b>.1?scree:talus;else{m=STRATA;sc=930/rimH(x);of=R(26*n(x,1,310)+70*n(x,8,520)+12*n(x,d,46))}
    const W=(wallH(x+16,d)-wallH(x-16,d))/32,D=(wallH(x,d+14)-e)/14;cliffU=cu;const q_=-W*1.7+D*.35-.12;l=7+5.4*(1-.75*sm(.72,.95,cu))*q_/(.42+abs(q_))}
   else if(tw>.3){m=b>.25?road:b>-.2?paving:townM;l=6.6+1.6*n(x,d,9)}
   else if(d<rd){m=a>.3?maquis:a>-.2?scree:talus}
   else if(oc-d<34+30*n(x,2,240)){m=n(x,1,1300)>.05?sandR:sandK;l=8+b}
   else{
    // Vineyard terraces follow the contour lines of the outer slope.
    const wx=x+70*n(x,d,230),lot=rand(F(wx/170)*31+F((e+13*n(x,d,170))/17)*977),band=mod(e*.30+2.4*n(x,d,110),1);
    m=steep>.55?talus:lot<.30?vine:lot<.42?vineD:lot<.54?soil:lot<.74?terrace:a>.15?maquis:grass;
    if(band<.18){m=terrace;l-=1.4}if(abs(n(x+.4*d,d,760))<.013)m=road;l+=.8*b
   }
  }else if(rv<8){
   const a=n(x,d,900*q)+.5*n(x,d,320*q),b=n(x,d,130*q);
   if(rv<0){m=yo===2?(a>.1?olive:neaB):a+.6*b>.42?neaB:neaK;if(a>.62&&yo===1)m=sulphur;l=6.5+4*lit/(.3+abs(lit))+2*b}
   else if(rv<.115&&e>12*q){m=STRATA;sc=q<1?4.0:1.75;of=R(50*n(x,1,1900*q)+24*b);l=6.8+4.4*lit/(.5+abs(lit))}
   else if(rv<.28&&n(x,d,1500*q)+.4*n(x,d,420*q)>-.10+rv*1.6&&r<.66){m=r<.06?domeM:r<.44?white:paving;l=9+b}
   else if(e<17*q){m=n(x,d,2600*q)>.15?sandR:n(x,d,2600*q)>-.25?sandK:sandP;l=8}
   else{
    const wx=x+330*q*n(x,d,900*q),wd=d+330*q*n(x+7e3,d,900*q),c=430*q,lot=rand(F((wx+wd*.3)/c/1.5)*31+F((wd-wx*.22)/c/1.1)*977),y=n(x,d,2100*q);
    m=steep>.42||e>640?(a>.05?lime:a>-.3?ash:maquis):y>.46&&r<.36?white:lot<.24?vine:lot<.36?vineD:lot<.46?gold:lot<.58?soil:lot<.82?terrace:a>0?olive:grass;
    if(abs(n(x,d,3300*q)-.08)<.018)m=road;l+=b
   }
  }else{
   const a=lod(x,d,.020,60),b=lod(x+5e3,d,.0065,24),c=n(x,d,5200),alt=e+170*a+90*b;
   if(d>=168000){m=alt>1720?snow:alt>1150?(a>.1?lime:mount):alt>560?(a+.4*b>.1?forest:mount):a+.5*b>.35?olive:a>-.05?plain:a>-.4?gold:maquis;if(alt<420&&c>.45&&r<.4)m=townM;l+=1.4*b}
   else{m=steep>.50||alt>600?(b>.1?lime:a>-.1?mount:talus):a+.5*b>.38?olive:a>.10?grass:a>-.18?terrace:a>-.42?soil:maquis;if(e<240&&c+.5*a>.44&&r<.34)m=white;if(e<9&&b>.15)m=sandP;l+=1.3*b}
  }
 }else if(near>.02&&d>330){const b=n(x,d,row.g);m=near+.18*b>.95&&d<30000?foam:near+.22*b>.66?shal2:near+.22*b>.26?shal1:0;l=7+b;if(m)e=0}
 row.height[p]=e;row.mat[p]=m;row.tone[p]=max(0,min(15,R(l)));row.sc[p]=sc;row.of[p]=of;if(e>row.peak)row.peak=e;if(m)row.any=1
}
function load(r,lo,hi){
 if(!r.height){r.height=new Float32Array(PN);r.mat=new Uint8Array(PN);r.tone=new Uint8Array(PN);r.sc=new Float32Array(PN);r.of=new Int16Array(PN)}
 if(hi<r.lo||lo>r.hi){r.lo=lo;r.hi=lo-1;r.peak=0;r.any=0}
 for(let i=lo;i<r.lo;i++)sample(r,i);
 for(let i=r.hi+1;i<=hi;i++)sample(r,i);
 r.lo=min(lo,r.lo);r.hi=max(hi,r.hi);
 if(r.hi-r.lo>=PN){if(lo===r.lo)r.hi=lo+PN-1;else r.lo=hi-PN+1}
}

// Rows of houses on the far shore; each remembers what the terrain in front of it hides.
const FAR=[];for(let d=209;d<296;d+=13)FAR.push({d,sw:12.5,items:new Map(),clip:null});for(let d=1204;d<2700;d+=d<1700?13:d*.013)FAR.push({d,sw:d<1700?12.6:15,items:new Map(),clip:null});
function plot(row,i){
 let q=row.items.get(i);if(q!==undefined)return q;if(row.items.size>1500)row.items.clear();
 const {d,sw}=row,s=i*83+R(d)*1409+7,x=(i+.5)*sw+(rand(s)-.5)*sw*.5;q=null;
 if(d<330){const e=headland(x,d),k=kindOf(segOf(x));if(e>1.6&&k!==CAPE&&rand(s+1)<(k===MILLS||k===BEACH?.25:.62))q={x,e,s,k:F(rand(s+2)*99),t:0}}
 else{const e=wallH(x,d),cu=cliffU,rd=rimD(x);if(e>.6&&gapAt(x)>.45){const p=town(x,d,cu,rd);if(rand(s+1)<p)q={x,e,s,k:F(rand(s+2)*99),t:0,w:7+rand(s+3)*6,h:3.2+rand(s+4)*2.4+(rand(s+5)<.2?3:0),l:7+rand(s+6)*4};else if(d>rd+20&&rand(s+1)<p+.13+.25*sm(.1,.5,n(x,d,260)))q={x,e,s,t:1,w:4+rand(s+3)*3}}}
 row.items.set(i,q);return q
}

// ================================================================ frame
let w=0,h=0,buf,g,img,pix,edge,shoreY,far_,near_,front_,PX,CLIP=null,silhouettes=[];
// Everything built, moored or walking is written straight into pixel layers.
function sheet(){const c=canvas(w,h),q=c.getContext('2d'),im=q.createImageData(w,h);q.imageSmoothingEnabled=false;return {c,px:new Uint32Array(im.data.buffer),put(){q.putImageData(im,0,0);return c}}}
const texels=new WeakMap(),bits=s=>{let v=texels.get(s);if(!v)texels.set(s,v=new Uint32Array(s.getContext('2d').getImageData(0,0,s.width,s.height).data.buffer));return v};
function blit(s,x,y){
 const b=bits(s),W=s.width,x0=max(0,-x),x1=min(W,w-x),y0=max(0,-y),y1=min(s.height,h-y);
 for(let j=y0;j<y1;j++){const Y=y+j;let o=Y*w+x+x0,q=j*W+x0;for(let i=x0;i<x1;i++,o++,q++){const v=b[q];if(v&&(CLIP===null||Y<CLIP[x+i]))PX[o]=v}}
}
function rect(v,x,y,W,H){const a=max(0,x),b=min(w,x+W),c=max(0,y),d=min(h,y+H);for(let j=c;j<d;j++)for(let i=a,o=j*w+a;i<b;i++,o++)if(CLIP===null||j<CLIP[i])PX[o]=v}
// Mirror a sprite about its waterline into the sea, muted and broken by the swell.
const swell=y=>sin(y*1.7+t*1.4+2*sin(y*.31-t*.6)),sway=y=>sin(y*.9-t*2.3)+.7*sin(y*2.1+t*3.1);
function blend(o,v,a){const u=pix[o],i=a*256|0,j=256-i;pix[o]=(0xff000000|(((u&0xff00ff)*j+(v&0xff00ff)*i>>>8)&0xff00ff)|(((u&0xff00)*j+(v&0xff00)*i>>>8)&0xff00))>>>0}
function mirrored(s,x,y,a){
 const b=bits(s),W=s.width,H=s.height;for(let j=0;j<H;j++){const Y=y+H-1-j;if(Y<0||Y>=h||swell(Y)>.45)continue;const u=(Y-mid)/(h-mid),dx=x+R(sway(Y)*(.4+u*1.4));for(let i=max(0,-dx),e=min(W,w-dx);i<e;i++){const v=b[j*W+i];if(v)blend(Y*w+dx+i,v,a)}}
}
let z=0,t=0,X=0,we={},eye=3,mid=0,f=1,clock=0,live=false,wasPlaying=false;
const cuts=[205,1150,1350,1700,2950,5200,8000,14000,24000,39000,62000,110000,200000];
function cloudBand(d){let i=cuts.length-1;while(i>=0&&d<cuts[i])i--;return i}
function clipClouds(c,W,H,k){
 const e=silhouettes[k];if(!e)return;c.beginPath();c.moveTo(0,0);
 for(let x=0,j;x<w;x=j){for(j=x+1;j<w&&e[j]===e[x];j++);c.lineTo(x*W/w,e[x]*H/h);c.lineTo(j*W/w,e[x]*H/h)}c.lineTo(W,0);c.closePath();c.clip()
}
function resize(W,H){
 const nw=min(840,max(1,R(320*W/H)));if(nw===w)return;
 w=nw;h=320;
 buf=canvas(w,h);g=buf.getContext('2d');img=g.createImageData(w,h);pix=new Uint32Array(img.data.buffer);
 far_=sheet();near_=sheet();front_=sheet();
 edge=new Int32Array(w);shoreY=new Int32Array(w);silhouettes=cuts.map(()=>new Int32Array(w));for(const r of FAR)r.clip=new Int32Array(w)
}
function raster(s){
 pix.fill(0);edge.fill(h);shoreY.fill(0);
 const air=WindWorld.atmosphere(eye,s),limit=WindWorld.horizon(eye)+WindWorld.horizon(2600);let cut=0,flat=0,low=h,count=0,vi=0;
 const settle=d=>{const k=f/d,b=mid+eye*k+f*d/diam,lat=d/(diam*f);for(let x=0;x<w;x++){const y=max(0,R(b+lat*(x-w*.5)**2));if(y<edge[x])edge[x]=y}};
 for(const row of rows){
  const d=row.d;if(d>limit)break;
  while(cut<cuts.length&&d>=cuts[cut]){if(flat){settle(flat);flat=0}silhouettes[cut++].set(edge)}
  while(vi<FAR.length&&d>=FAR[vi].d)FAR[vi++].clip.set(edge);
  const k=f/d,base=mid+eye*k+f*d/diam;
  if(base-ceiling(d)*k>h)continue;
  if((count++&7)===0){low=0;for(let x=0;x<w;x++)if(edge[x]>low)low=edge[x]}
  if(base-ceiling(d)*k>low)continue;
  const dx=row.dx,step=1/(dx*k),start=X/dx-w*.5*step;load(row,F(start)-2,C(start+w*step)+2);
  if(!row.any){flat=d;continue}
  if(d>330&&base-(row.peak+1)*k>low)continue;
  if(flat&&d>5000){settle(flat);flat=0}
  const lat=d/(diam*f),ht=row.height,fog=min(31,R(31*sat(air(d))))*M*16,near=d<200,mats=row.mat,tones=row.tone,
   gs=near?6:2**R(Math.log2(k*.8)),cube=1/max(9,1.6/k);
  let pi=mod(F(start),PN),last=F(start);
  for(let x=0;x<w;x++){
   const q=start+x*step,i=F(q),a=q-i;pi+=i-last;last=i;if(pi>=PN)pi-=PN;
   const pj=pi+1===PN?0:pi+1,p=a<.5?pi:pj,e0=ht[pi];let e=near&&abs(ht[pj]-e0)>.8?ht[p]:e0+(ht[pj]-e0)*a;
   const b=base+(d>20000?lat*(x-w*.5)**2:0),m=mats[p];
   if(!m)continue;
   const top=max(0,R(b-e*k)),end=edge[x];if(top>=end&&(e>0||shoreY[x]))continue;
   if(e>0&&!shoreY[x]&&d<330)shoreY[x]=min(h,R(b)+1);
   if(e<=0){if(top<end&&top<h){const ink_=lut[fog+m*16+tones[p]];pix[top*w+x]=ink_;if(top+1<end&&top+1<h)pix[(top+1)*w+x]=ink_;edge[x]=top}continue}
   const stop=min(end,R(b)+1),span=stop-top,tone=tones[p];
   if(m===STRATA||span>4&&row.sc[p]>1.5&&d<1560&&m!==foam){
    // Lava, scoria, tuff and pumice in level courses, broken by horizontal grain.
    const sc=row.sc[p],of=row.of[p],wx=q*dx;
    for(let y=top,o=y*w+x;y<stop;y++,o+=w){
     const up=(b-y)/k,u=max(0,min(1023,F(up*sc+of))),v=grain[(F(wx*gs*.5)&255)+((F((up*2.2+d*.3)*gs)&255)<<8)];
     pix[o]=lut[fog+layers[u]*16+max(0,min(15,tone+layerTone[u]+(v>>1)))]
    }
   }else if(span>2){
    const wx=q*dx,o0=fog+m*16;
    if(near&&(m===blockM||m===dry)){
     // Laid stone: courses with staggered joints, weed at the waterline.
     const ch=m===blockM?.44:.36,cw=m===blockM?1.3:.8;
     for(let y=top,o=y*w+x;y<stop;y++,o+=w){const up=(b-y)/k,c=F(up/ch),fr=up/ch-c,jx=wx/cw+(c&1)*.5+rand(c*7)*.2,ji=F(jx),fx=jx-ji;let v=R((rand(ji*31+c*977)-.5)*4);v=fr<.24||fx<.09?-3:v;const alg=m===blockM&&up<.30;pix[o]=alg?lut[fog+maquis*16+max(0,3+v)]:y===top?lut[fog+paving*16+11]:lut[o0+max(0,min(15,tone+v))]}
    }else if(m===white||m===domeM){for(let y=top,o=y*w+x;y<stop;y++,o+=w){const up=(b-y)/k,v=rand(F(wx*cube)*31+F(up*cube*1.7)*977+7);pix[o]=lut[fog+(v<.62?white:v<.8?paving:lavaK)*16+(v<.3?11:v<.62?8:6)]}}
    else for(let y=top,o=y*w+x;y<stop;y++,o+=w){const up=(b-y)/k,v=grain[(F(wx*gs*.6)&255)+((F((up*2+d*.7)*gs)&255)<<8)];pix[o]=lut[o0+max(0,min(15,tone+(v>>1)))]}
   }else{const v=d<2950?grain[(F(q*dx*gs*.5)&255)+((F(d*gs)&255)<<8)]>>1:0,ink_=lut[fog+m*16+max(0,min(15,tone+v))];for(let y=top,o=y*w+x;y<stop;y++,o+=w)pix[o]=ink_}
   if(top<end)edge[x]=top
  }
 }
 if(flat)settle(flat);
 // Close the seam between the last strip and the painted atmosphere.
 if(z>1500)for(let x=0;x<w;x++)if(edge[x]>0)pix[--edge[x]*w+x]=lut[30*M*16+white*16+4];
 while(cut<cuts.length)silhouettes[cut++].set(edge);while(vi<FAR.length)FAR[vi++].clip.set(edge);
 return air
}
// Calm Aegean blue: one ground tone, short level strokes, clear shallows along the shore.
function sea(air){
 const first=max(0,F(mid)-2),wind=sat((we.wind||0)/60),rain=we.rain||0,A=waves[0],low=z<60;
 for(let y=first;y<h;y++){
  const sl=(y+.5-mid)/f,qq=sl*sl-4*eye/diam;if(sl<=0||qq<0){if(z>1500)for(let x=0,o=y*w;x<w;x++,o++)if(!pix[o]&&y>=edge[x])pix[o]=lut[30*M*16+white*16+4];continue}
  const d=2*eye/(sl+sqrt(qq)),px=d/f,fd=d*d/(eye*f),fog=min(31,R(31*sat(air(d))))*M*16,
   rx=2**F(Math.log2(.30/px)),ry=2**F(Math.log2(1.5/fd)),
   ra=(F(d*ry+t*.9)&(WN-1))*WN,rb=(F(d*ry*.5-t*.7+77)&(WN-1))*WN,ox=t*1.3,oy=-t*1.1+190,
   rg=(F(d*ry*3+t*1.7+211)&(WN-1))*WN,gmin=212-10*wind+20*sm(300,9000,d),fade=1-.45*sm(2000,30000,d),cells=C(w/8)+1,shelf=low&&d<Q0+6,crow=(F((d+.02*sin(d*7+t*2))*20)&(WN-1))*WN;
  let s0=0,s1=0,m0=0,m1=0;const at=x=>{const wx=X+(x-w*.5)*px;s0=s1;m0=m1;
   s1=shelf?max(.72*sm(Q0-9,Q0-1,d)*(.7+.6*n(wx,d,9)),.50*sm(.30,.85,n(wx,d*1.7,17)+.35*n(wx+40,d*2.4,5)+.22*sm(22,9,d))):0;m1=lod(wx,d,.11,14)+.5*lod(wx+9e3,d,.03,6)};
  at(0);
  for(let c=0;c<cells;c++){
   const x0=c*8;at(x0+8);
   for(let x=x0;x<min(w,x0+8);x++){
    const o=y*w+x;if(pix[o]||shelf&&y<edge[x]&&shoreY[x])continue;
    const wx=X+(x-w*.5)*px,fr=(x-x0)/8,ma=m0+(m1-m0)*fr,v=(A[ra+(F(wx*rx+ox)&(WN-1))]+A[rb+(F(wx*rx*.5+oy)&(WN-1))]-256)*fade;
    let m=ma>.34?open:ma>-.20?midM:deep,l=7+(v>58?2:v>30?1:v<-46?-2:v<-20?-1:0)-(rain>.05?1:0);
    if(v>22-14*wind&&A[rg+(F(wx*rx*5+ox*4)&(WN-1))]>gmin){m=glint;l=4+3*(1-lamp.cover)}
    else if(shelf){const sh=s0+(s1-s0)*fr;if(sh>.14){const st=cob[crow+(F(wx*20+.02*v)&(WN-1))],k=sh+.0009*v;m=k>.56?(st>9?turq:under):k>.30?(st>7?turq:open):open;l=6+(st-6)*.30+(v>40?1:0)}}
    pix[o]=lut[fog+m*16+R(l)]
   }
  }
 }
}

// ================================================================ objects
let list=[],glows=[],wakes=[],cupolas=[];
const ground=d=>mid+eye*f/d+f*d/diam;
// name: [sprite height in units, metres per 100 units, has lamps, opens with height]
const KIT={house:[108,10,1,0],church:[142,10,1,0],mill:[150,10,1,1],plant:[84,8,0,1],thing:[90,4,1,1],kaiki:[150,5,1,1],skiff:[60,5,1,1],sail:[236,4,1,1],pier:[128,3.5,1,1],cat:[104,1,0,0],donkey:[118,1.65,0,1],person:[112,1.74,0,0],seated:[100,1.74,0,0],gull:[92,1.3,0,0],dolphin:[80,1.75,0,0]};
function put(name,frame,x,d,{size=1,flip=false,lift=0,front=false}={}){
 const [H,u,lamps,opens]=KIT[name],k=f/d,sx=w*.5+(x-X)*k,sy=ground(d)-lift*k,px=H*u*size*k/100;if(sx<-190||sx>w+190||px<1.5||sy-px>h+4)return;
 list.push({name,frame:frame+(lamps?ST:0)+(opens?256*shearOf((eye-lift)/d):0),x,d,sx,sy,k,px,flip,lift,size,front,kind:frame})
}
const lamp_=(x,d,lift,r,kind=0)=>{if(ST)glows.push({x:w*.5+(x-X)*f/d,y:ground(d)-lift*f/d,r:r*f/d,d,kind})},hazeOf=d=>sat((d-70)/3600);
function render(o,down){
 if((o.name==='house'||o.name==='church')&&!down){building(o);return}
 const s=S.get(o.name,o.frame,max(2,o.px),o.flip,hazeOf(o.d)),x=R(o.sx-s.ax);
 if(down)mirrored(s,x,R(2*ground(o.d)-o.sy+s.ay)-s.height,.30);else blit(s,x,R(o.sy-s.ay))
}
// Hard-edged quadrilateral, one pixel row at a time.
const QX=new Float64Array(4),QY=new Float64Array(4);
function quad(v_,x0,y0,x1,y1,x2,y2,x3,y3){
 QX[0]=x0;QX[1]=x1;QX[2]=x2;QX[3]=x3;QY[0]=y0;QY[1]=y1;QY[2]=y2;QY[3]=y3;
 const lo=min(y0,y1,y2,y3),hi=max(y0,y1,y2,y3),a=max(0,R(lo)),b=min(h,R(hi));if(b<=a)return;
 for(let y=a;y<b;y++){const m=y+.5;let l=1e9,r=-1e9;for(let i=0;i<4;i++){const j=i+1&3,p=QY[i],q=QY[j];if((p>m)!==(q>m)){const v=QX[i]+(QX[j]-QX[i])*(m-p)/(q-p);if(v<l)l=v;if(v>r)r=v}}if(r>l)for(let u=max(0,R(l)),e=min(w,R(r)),o=y*w+u;u<e;u++)PX[o++]=v_}
}
function flank(v_,xa,t0,b0,xb,t1,b1){
 const l=R(min(xa,xb)),r=max(l+1,R(max(xa,xb)));if(abs(xb-xa)<.6||r<=0||l>=w)return;
 for(let x=max(0,l);x<min(w,r);x++){const u=sat((x+.5-xa)/(xb-xa)),t=R(t0+(t1-t0)*u),b=R(b0+(b1-b0)*u);for(let y=max(0,t),e=min(h,b),o=y*w+x;y<e;y++,o+=w)PX[o]=v_}
}
// Roof terraces, vaults and domes of a house, true to the present eye height and position.
const WALLS=[[0xf3eee4,0xe2dfe1,0xbfc1d5,0x9ca3c2],[0xecd6b4,0xdcbd92,0xbb946c,0x93705a],[0xe8c3b4,0xd6a08f,0xac7468,0x83595f],[0xf2dcb0,0xdcbc8c,0xb58f78,0x7d6a82]],FLOORS=[0xd2cfd6,0xc9bfb4,0xdcd6cf,0xc2a48c,0xcfd2de];
function volume(o,part){
 const u=o.size*.1,hz=R(hazeOf(o.d)*16),hx=w*.5,gl=(q,i)=>tint(WALLS[q][i],hz,q===3?1:0),seed=F(o.x*3+o.d);
 for(const v of part.v){
  const xa=o.x+(o.flip?-(v.x+v.w):v.x)*u,xb=xa+v.w*u,e0=o.lift+v.y*u,e1=e0+v.h*u,d0=o.d+v.b*u,d1=d0+v.l*u,k0=f/d0,k1=f/d1;
  const A0=hx+(xa-X)*k0,B0=hx+(xb-X)*k0,A1=hx+(xa-X)*k1,B1=hx+(xb-X)*k1,y=(e,k)=>mid+(eye-e)*k;
  if(v.t===2){ // dome
   const dc=o.d+v.l*u+v.b*u,k=f/dc,x=o.x+(o.flip?-v.x:v.x)*u,px=62*k*u*v.r/25;if(px<2)continue;
   const s=S.get('dome',(v.drum>2?0:1)+2*v.q+ST+256*shearOf((eye-e0)/dc),px,false,hazeOf(dc));const sx=R(hx+(x-X)*k-s.ax),sy=R(y(e0,k)-s.ay);blit(s,sx,sy);if(z<60&&v.r>24&&o.d<95)cupolas.push(sx,sy,s.width,R(s.ay));continue
  }
  if(v.t===3){if(eye>e0){quad(tint(ST===128?0x5f8fd0:0x3f8fa8,hz,1),A0,y(e0,k0),B0,y(e0,k0),B1,y(e0,k1),A1,y(e0,k1));for(let i=0;i<4;i++){const l=mix(k0,k1,.15+i*.22),x=mix(A0,B0,.1+.2*((seed+i*7)%4)),q=y(e0,l);rect(tint(0xa5d3d6,hz),R(x),R(q),max(1,R(1.6*l)),1)}}continue}
  const r=v.t===1?v.w*u/2:0,es=e1-r;
  if(X<xa)flank(gl(v.q,1),A0,y(es,k0),y(e0,k0),A1,y(es,k1),y(e0,k1));
  else if(X>xb)flank(gl(v.q,3),B0,y(es,k0),y(e0,k0),B1,y(es,k1),y(e0,k1));
  if(v.t===1){ // barrel vault
   const cx=(xa+xb)/2;for(let i=0;i<6;i++){const a0=PI*(1-i/6),a1=PI*(1-(i+1)/6),am=(a0+a1)/2;if(cos(am)*(X-cx)+sin(am)*(eye-es-r*.7)<=0)continue;
    const p0=cx+cos(a0)*r,p1=cx+cos(a1)*r,q0=es+sin(a0)*r,q1=es+sin(a1)*r;
    quad(gl(v.q,i<3?0:i<5?1:2),hx+(p0-X)*k0,y(q0,k0),hx+(p1-X)*k0,y(q1,k0),hx+(p1-X)*k1,y(q1,k1),hx+(p0-X)*k1,y(q0,k1))}
  }else if(eye>e1){
   const ya=y(e1,k0),yb=y(e1,k1);quad(gl(v.q,0),A0,ya,B0,ya,B1,yb,A1,yb);
   if(ya-yb>2.6&&v.w>24){ // sunken floor behind the parapet, its left edge in shade
    const m0=(d0+(d1-d0)*.10),m1=(d0+(d1-d0)*.86),p=.45,ka=f/m0,kb=f/m1,L=x=>hx+(x-X)*ka,Q=x=>hx+(x-X)*kb,fl=v.q===3?tint(0xcba784,hz,1):v.q?gl(v.q,1):tint(FLOORS[(seed+v.w)%5],hz);
    quad(fl,L(xa+p),y(e1,ka),L(xb-p),y(e1,ka),Q(xb-p),y(e1,kb),Q(xa+p),y(e1,kb));
    quad(gl(v.q,3),L(xa+p),y(e1,ka),L(xa+p*2.4),y(e1,ka),Q(xa+p*2),y(e1,kb),Q(xa+p),y(e1,kb));
    if(ya-yb>7&&v.t===0&&v.l>40&&seed%3===0){const kc=f/((m0+m1)/2),q=xa+(xb-xa)*(.3+.4*rand(seed)),yy=y(e1,kc);for(const [a,b,cc] of [[0,.8,0x9c5a3d],[.9,.7,0x6c8648],[-1.9,1.1,0x7f9fbe]])rect(tint(cc,hz),R(hx+(q+a-X)*kc),R(yy-b*.5*kc),max(1,R(b*kc)),max(1,R(b*.5*kc)))}
   }
  }
 }
}
function building(o){
 const spec=o.name==='church'?CHURCHES:HOUSE,parts=volumes(spec,o.kind,ST===128?1:0),[H,u]=KIT[o.name];
 const go=i=>{const p=parts[i];volume(o,p);if(i+1<parts.length)go(i+1);const d=o.d+p.sb*.1*o.size,k=f/d,s=S.get(o.name,o.kind+ST+256*i,max(2,H*u*o.size*k/100),o.flip,hazeOf(o.d));blit(s,R(w*.5+(o.x-X)*k-s.ax),R(ground(d)-o.lift*k-s.ay))};go(0)
}
// The big churches on the caldera edge keep their blue cupolas readable from the middle altitudes.
const crown=i=>cached('K'+i,()=>{const x=(i+.5)*150+(rand(i*19+3)-.5)*70,low_=mod(i,4)===1,d=low_?footD(x)+6:rimD(x)+14+30*rand(i*19+4),e=wallH(x,d);return e>3&&gapAt(x)>.6?{x,d,e,r:11+5*rand(i*19+5)}:null});
function rimDomes(row,j,hz,vis){
 const d0=j?FAR[j-1].d:0,half=w*.5*row.d/f+30;
 for(let i=F((X-half)/150)-1;i<=(X+half)/150+1;i++){
  const q=crown(i);if(!q||q.d>row.d||q.d<=max(1000,d0)||vis<.5&&rand(i*19+6)>vis*2)continue;
  const k=f/q.d,W=R(q.r*3.1*k),H=max(2,R(8*k)),L=R(q.r*2.3*k*sat((eye-q.e)/q.d)),x=R(w*.5+(q.x-X)*k),y=R(ground(q.d)-q.e*k)+1,C_=WALLS[ST===128?3:0],T=c=>tint(c,hz,ST===128?1:0);
  if(x<-W||x>w+W||W<3)continue;CLIP=row.clip;rect(T(C_[0]),x-(W>>1),y-H-L,W,L);rect(T(C_[1]),x-(W>>1),y-H,W,H);rect(T(C_[2]),x+(W>>1)-1-(W>9),y-H,1+(W>9),H);
  for(let a=2;a<W-2;a+=3)rect(ST?T(0xf7c766):T(0x3b587c),x-(W>>1)+a,y-H+1,1,1);
  const s=S.get('dome',ST+(ST===128?6:0)+256*shearOf((eye-q.e)/q.d),62*k*q.r/25,false,hazeOf(q.d)*.5);blit(s,R(x-s.ax),R(y-H-(L>>1)-s.ay));CLIP=null
 }
}
// Cubes, domes and olive trees of the caldera rim: front, roof and side are separate even at four pixels.
function rimVillage(){
 if(ground(1190)-215*f/1190>h)return;const vis=1-sm(1500,2900,z);if(vis<=0)return;
 for(let r=FAR.length-1;r>=0;r--){
  const row=FAR[r],d=row.d;if(d<330)break;const k=f/d,y0=ground(d);if(y0-215*k>h||row.sw*k<1.5)continue;
  let lowest=0;for(let x=0;x<w;x+=9)if(row.clip[x]>lowest)lowest=row.clip[x];if(y0-215*k>lowest)continue;
  const hz=R(hazeOf(d)*16),s_=(eye-110)/d,half=w*.5*d/f+12,sw=row.sw,T=(q,g_)=>tint(q,hz,g_);
  if(d>1000)rimDomes(row,r,hz,vis);
  for(let i=F((X-half)/sw);i<=(X+half)/sw;i++){
   const q=plot(row,i);if(!q)continue;const sx=w*.5+(q.x-X)*k,xi=R(sx);if(xi<1||xi>=w-1)continue;const y=R(y0-q.e*k),clip=row.clip[xi];
   if(y>h+8)continue;if(vis<1&&rand(q.s+9)>vis)continue;
   if(q.t){const a=max(2,R(q.w*k)),b=max(1,R(a*.6));if(y-b<clip-1){rect(T(0x3f563f),xi,y-1,a,1);rect(T(0x55704a),xi,y-b,a,b);rect(T(0x86985c),xi,y-b-(s_>.12?1:0),max(1,a>>1),1)}continue}
   const W=max(2,R(q.w*k)),H=max(1,R(q.h*k)),top=y-H;if(top>=clip-1)continue;const cH=min(H,clip-top),x=xi-(W>>1),kd=q.k,wl=kd<8?1:kd<13?2:0,C_=WALLS[wl],L=s_>.03?max(W>2?1:0,R(q.l*k*s_)):0;
   rect(T(C_[1]),x,top,W,cH);if(W>3){rect(T(C_[2]),x+W-1-(W>7),top,1+(W>7),cH)}
   if(L){rect(T(C_[0]),x,top-L,W,L);if(L>2&&W>5){rect(T(FLOORS[kd%5]),x+1,top-L+1,W-2,L-2)}}
   if(W>3&&H>1&&cH>1){const on=ST&&rand(q.s+11)<.62;rect(on?T(0xf7c766,1):T(kd&1?0x3b587c:0x41699f),x+1,top+1,1,max(1,min(2,H-1)));if(W>5)rect(on?T(0xf7c766,1):T(0x3b587c),x+W-3,top+1,1,1)}
   else if(ST&&rand(q.s+11)<.45){rect(T(0xf7c766,1),x,top,1,1)}
   if(kd>84){const a=max(2,R(5.4*k)),b=max(1,R(a*.6)),yy=top-(L>>1)-b;rect(T(0x264f9c,1),x+1,yy,a,b+1);rect(T(0x5a8fd8,1),x+1,yy,max(1,a>>1),max(1,b>>1));if(a>3){rect(T(0x3367bd,1),x+2,yy-1,a-2,1)}}
   if(kd>97&&W>3){rect(T(0xa64a75),x,y-1,2,1)}
  }
 }
}
// Two great domes per stretch, 85 m apart, so that one is nearly always in view.
const GREAT=89,greats=(k,c)=>k===CAPE?[]:k===CHURCH?[c+43]:[c-42,c+43];
const span=(d,extra=0)=>w*.5*d/f+extra;
const SCALE=ROW.map((d,r)=>d/ROW[[0,1,2,3,3,5,5,7,7,7][r]]);
const UP=[0,2,13,1,16,3,8,4,11,2,5,15,0,8,3,6,1,14],FRONT={0:[7,9,7,17,10,1],1:[9,17,10,9,14,1],2:[9,14,1,10,6,17],3:[10,14,17,9,4,1]},CAVE=[12,8,2,13,3,0],pick=(L,i,s)=>L[mod(i*7+s,L.length)];
function houses(){
 for(let r=0;r<ROW.length;r++){
  const d=ROW[r],sw=9.9+r*.13,reach=span(d,9);if(ground(d)-24*f/d>h)continue;
  for(let i=F((X-reach)/sw);i<=(X+reach)/sw;i++){
   const s=i*61+r*977,x=(i+.5)*sw+(rand(s)-.5)*1.8,si=segOf(x),k=kindOf(si),c=segX(si),u=abs(x-c),lift=headland(x,d);
   if(k===CAPE||(k===MILLS&&(r>0&&r<6||i%2))||(k===BEACH&&r<1&&i%3))continue;
   if(k===STAIRS&&u<9.6||k===CHURCH&&r===1&&u<17||k===CHURCH&&r===2&&u<11)continue;
   if((r===1||r===2)&&greats(k,c).some(q=>abs(x-q)<(r===2?13:10.5)))continue;
   if(lift<.8)continue;
   if(rand(s+2)<(r?.12:.09)){const pk=r?[3,5,4,0,3,6][F(rand(s+3)*6)]:[7,3,4][F(rand(s+3)*3)];put('plant',pk+8*F(rand(s+4)*3),x,d+1,{lift,size:.8+.4*rand(s+5)});continue}
   const kind=k===CAVES?pick(CAVE,i,r):r===0?pick(FRONT[k]||UP,i,si):pick(UP,i,r*5+si);
   put('house',kind,x,d,{lift,flip:kind!==9&&kind!==10&&rand(s+6)<.35,size:SCALE[r]});
   if(r<4){lamp_(x-.6,d,lift+2,3);if(kind===9||kind===7||kind===17||kind===14)lamp_(x+2.6,d,lift+1.8,3.4)}
   if(rand(s+7)<.10)put('plant',F(rand(s+8)*3),x+sw*.5,d-.8,{lift,size:.42+.2*rand(s+10)});else if(rand(s+7)<.30)put('plant',[3,4,5][F(rand(s+8)*3)]+8*F(rand(s+9)*3),x+sw*.5,d+4,{lift,size:.7+.3*rand(s+10)});
   if(r<4&&rand(s+11)<.13)cat(x+(rand(s+12)-.5)*5,d+.6,lift+3.6,s+13);
   if(r>0&&r<6&&rand(s+14)<.24)person(x+(rand(s+15)-.5)*7,d-1.6,lift,s+16);
   if(r>0&&r<5&&rand(s+17)<.08)put('thing',12,x+sw*.5,d-1.8,{lift})
  }
 }
 // Domed churches crown the terraces, windmills the bare ridges.
 for(let i=segOf(X-240);i<=segOf(X+240);i++){
  const k=kindOf(i),c=segX(i),church=(q,x,d,size)=>{const e=headland(x,d);if(e<.8)return;put('church',q,x,d,{lift:e,size});lamp_(x,d-1,e+3,7)};
  if(k===CHURCH){church(mod(i,3)===1?2:0,c-2,79,1.06);lamp_(c+5,78,headland(c,79)+2,5)}
  if(k!==CAPE&&k!==MILLS){if(k!==BEACH)church(1,c+44+20*rand(i*11),ROW[6]-1,1);church(mod(i,3),c+10*rand(i),ROW[8]-1,1)}
  for(const x of greats(k,c)){church(3,x,GREAT,1.1);for(const q of [-9.6,9.8])put('plant',[3,6][q>0?1:0],x+q,GREAT-1,{lift:headland(x+q,GREAT-1),size:.8})}
  if(k===MILLS)for(let j=0;j<6;j++){const x=c-62+j*24+7*rand(i*31+j),d=[92,112,86,124,100,116][j],e=headland(x,d);put('mill',F((t*1.2+j*1.7)*8)&7,x,d,{lift:e-.3});lamp_(x,d,e+1.6,4)}
  if(k===CAPE){const x=c-6,e=headland(x,70);put('church',3,x,70,{lift:e-.2,size:.62});lamp_(x,70,e+2,6);for(let j=0;j<8;j++){const q=c-44+j*12+5*rand(i+j*5),dd=64+j%3*3;if(abs(q-x)>7)j%3===1?put('plant',[6,3,4][F(j/3)],q,dd+2,{lift:headland(q,dd+2),size:.75}):person(q,dd,headland(q,dd),i*71+j,1)}for(let j=0;j<4;j++)cat(c-22+j*13,63.4,headland(c-22+j*13,63.4),i*97+j)}
 }
 // Lanes and gardens behind the crest, seen once the glider climbs.
 if(z>8)for(const row of FAR){if(row.d>330)break;const reach=span(row.d,8);for(let i=F((X-reach)/row.sw);i<=(X+reach)/row.sw;i++){const q=plot(row,i);if(!q)continue;const k=f/row.d,xi=R(w*.5+(q.x-X)*k);if(xi>=0&&xi<w&&ground(row.d)-(q.e+7)*k>row.clip[xi])continue;q.k<66?put('house',pick(UP,i,q.k),q.x,row.d,{lift:q.e-.3,flip:q.k&1,size:row.d/240}):put('plant',[3,4,5,0][q.k&3],q.x,row.d,{lift:q.e})}}
}
function cat(x,d,lift,s,front=false){
 // Cats sleep, wash, stroll, stretch, watch the glider and bolt when it comes close.
 const coat=F(rand(s)*5)*32,q=rand(s+1),gap=x-X,flip=rand(s+2)<.5,o={lift,flip,front,size:.95+.2*rand(s+3)};
 if(q<.24)put('cat',coat+20+(F(t*.8+s)&1),x,d,o);
 else if(q<.44)put('cat',coat+16+(F(t*3.4+rand(s)*4)&3),x,d,o);
 else if(q<.58)put('cat',coat+(abs(gap)<9?15:14+(F(t*1.7+s)%5===0?10:0)),x,d,o);
 else if(q<.64)put('cat',coat+22,x,d,o);
 else if(q<.82){const u=(t*.23+rand(s+4))%1,b=u<.5;put('cat',coat+(F(t*9+s)&7),x+(b?u*2-.5:1.5-u*2)*2.4,d,{...o,flip:!b})}
 else{const a=max(0,(8-gap)/cr),r=min(1.4,a);if(a<=0)put('cat',coat+15,x,d,{...o,flip:false});else{const j=r>.5&&r<.95?(r-.5)/.45:-1;put('cat',coat+(j>=0?23:8+F(t*15)%6),x+r*4.2,d,{...o,flip:false,lift:lift+(j>=0?sin(j*PI)*.7:0)})}}
}
function person(x,d,lift,s,still=0,front=false){
 const outfit=F(rand(s)*10)*10,q=rand(s+1),near=abs(x-X)<16;
 if(still||q<.4)put('person',outfit+(near&&rand(s+2)<.55&&(F(t*3+s)&1)?8:9),x,d,{lift,front,flip:rand(s+3)<.5});
 else{const u=(t*.09+rand(s+4))%1,b=u<.5;put('person',outfit+(F(t*8+s)&7),x+(b?u*2-.5:1.5-u*2)*6,d,{lift,front,flip:!b})}
}
function quay(){
 // Life on the waterfront, one dressing per stretch.
 for(let i=F((X-span(62,5))/3.6);i<=(X+span(62,5))/3.6;i++){
  const s=i*173+5,x=(i+.5)*3.6+(rand(s)-.5)*1.8,k=kindOf(segOf(x)),rock=ROCK[k],q=rand(s+1),d=[61.4,63,64.8][mod(i,3)];
  if(k===BEACH){const e=headland(x,67);if(i%4===0){put('thing',6,x,68,{lift:headland(x,68)});put('thing',11,x+1.6,67,{lift:e})}else if(i%4===2)q<.4?put('thing',13+(i&1),x,65,{lift:headland(x,65),size:1.1}):person(x,66,headland(x,66),s+4);if(rand(s+5)<.3)cat(x+1,65,headland(x+1,65),s+6);if(i%9===1)put('plant',7+8*(i%3),x,73,{lift:1.1});continue}
  if(rock){if(k!==CAPE&&rand(s+5)<.34)cat(x,65,headland(x,65),s+6);if(rand(s+7)<.22)put('plant',[6,3,4,3][F(rand(s+8)*4)]+8*(i&1),x,69,{lift:headland(x,69),size:.6});continue}
  if(k===TAVERN){if(i%2===0){put(q<.62?'seated':'thing',q<.62?8:5,x,64,{lift:1.1});if(rand(s+9)<.5)cat(x+1.4,62,1.1,s+6)}else if(q<.4)person(x,65.4,1.1,s+3);else if(q<.6)put('person',80+(F(t*7+i)&7),x+((t*.5+q*9)%3)-1.5,65.6,{lift:1.1})}
  else if(k===HARBOUR){if(q<.17)put('thing',4,x,62.6,{lift:1.1});else if(q<.32)put('seated',F(t*2.2+i)&3,x,63,{lift:1.1});else if(q<.45)put('thing',7,x,62.4,{lift:1.1});else if(q<.56)put('thing',F(t*1.6+i)&3,x,63.4,{lift:1.1});else if(q<.85)person(x,d+.6,1.1,s+3)}
  else{if(q<.6)person(x,d,1.1,s+3);else if(q<.7)put('thing',8,x,63.4,{lift:1.1});else if(q<.78)put('plant',[7,3,4,3][mod(i,4)]+8*mod(i,3),x,66,{lift:1.1,size:.8})}
  if(rand(s+10)<.45)cat(x+.9,60.9,1.1,s+11);
  if(i%3===0)put('thing',10,x-1.2,60.6,{lift:1.1,size:.8});
  if(i%5===1){put('thing',9,x+.4,61.2,{lift:1.1,size:1.2});lamp_(x+.4,61.2,4.3,3.2,1)}
 }
 // Donkeys zigzag up the broad steps with their drivers.
 for(let i=segOf(X-120);i<=segOf(X+120);i++)if(kindOf(i)===STAIRS){const c=segX(i);
  for(let j=0;j<10;j++){const u=(j/10+t*.009+.03)%1,d=mix(77,190,u),a=u*34,x=c+2.7*sin(a),fl=cos(a)<0,e=headland(c,d);put('donkey',mod(j*5+i,3)*8+(F(t*7+j*3)&7),x,d,{lift:e,flip:fl});if(j%3===0)put('person',[30,60,90][F(j/3)%3]+(F(t*8+j)&7),x+(fl?1.7:-1.7),d-.2,{lift:e,flip:fl})}}
}
function water(){
 // Moored boats along the quay, a few piers, wide open water in front.
 for(let i=F((X-34)/14);i<=(X+34)/14;i++){const s=i*211+9,x=(i+.5)*14+(rand(s)-.5)*4,k=kindOf(segOf(x)),bob=.05*sin(t*1.6+i*2);
  if(k===CAPE||rand(s+1)<.22)continue;const q=rand(s+2);if(q<.52){put('kaiki',F(rand(s+3)*6),x,56.5,{lift:bob,flip:rand(s+4)<.4});lamp_(x,56.5,4.6,2.6)}else if(q<.8){put('skiff',F(rand(s+3)*6),x-3,57.4,{lift:bob});put('skiff',F(rand(s+5)*6),x+3,56,{lift:-bob,flip:true})}else put('sail',2+(i&1),x,57,{lift:bob,size:.8})}
 for(let i=F((X-38)/54);i<=(X+38)/54;i++){const s=i*307+21,x=(i+.5)*54+(rand(s)-.5)*12,k=kindOf(segOf(x)),v=ROCK[k]&&k!==BEACH?2:mod(i,3)===1?1:0,L=v===1?.95:.77,d=36;
  put('pier',v,x,d);if(v===2){cat(x-1,d-.1,.72,s+3);put('gull',9,x+1.6,d-.2,{lift:1.2,size:.7});continue}
  if(v===1)lamp_(x+4.6,d-.1,3.3,3.4,2);const mode=mod(i,4);
  if(mode===0){put('thing',F(t*1.6+i)&3,x-2.6,d+.6,{lift:L,size:.95});cat(x+.4,d+.2,L,s+4);cat(x+2.5,d+.3,L,s+44)}
  else if(mode===1){put('seated',4+(F(t*1.2)&3),x+1.2,d+.2,{lift:L});cat(x-.7,d+.3,L,s+6);cat(x-3.4,d+.4,L,s+7);put('thing',7,x-2,d+.8,{lift:L,size:.8})}
  else if(mode===2){put('seated',F(t*2.2)&3,x-1.4,d+.4,{lift:L});put('thing',4,x-3.9,d+.7,{lift:L,size:.8});cat(x+1.6,d+.2,L,s+8);cat(x+3.3,d+.5,L,s+9)}
  else{put('thing',8,x-3.3,d+.6,{lift:L,size:.95});cat(x-1.4,d+.2,L,s+5);person(x+.5,d+.5,L,s+10,1);cat(x+3,d+.3,L,s+12)}
  if(v===0){put('thing',9,x+4.4,d+.6,{lift:L});lamp_(x+4.4,d+.6,3.5,2.8,1)}}
 // Now and then a rowing boat or a gull on a float slides past in front of the wing.
 for(let i=F((X-22)/78);i<=(X+22)/78;i++){const s=i*401+33,x=(i+.5)*78+(rand(s)-.5)*30,q=rand(s+1),bob=.04*sin(t*1.9+i);if(q<.6){put('skiff',F(rand(s+2)*6),x,17,{lift:bob,front:true,flip:rand(s+3)<.4,size:.66});if(q<.4)cat(x-.3,16.98,.42+bob,s+4,true)}else if(q<.9)put('gull',9,x,16,{lift:.35,front:true,size:.6})}
 // Fishing boats and sails out in the caldera, visible once the headland drops away.
 if(z>6)for(let i=F((X-span(800,60))/170);i<=(X+span(800,60))/170;i++){const s=i*503+77,d=360+rand(s)*760,x=i*170+rand(s+1)*120+(rand(s+2)<.5?1:-1)*t*2.2%160;if(abs(x-X)>span(d,20))continue;const xi=max(0,min(w-1,R(w*.5+(x-X)*f/d)));if(ground(d)>silhouettes[1][xi])continue;rand(s+3)<.45?put('kaiki',F(rand(s+4)*6),x,d,{size:1.3}):put('sail',F(rand(s+4)*4),x,d,{size:1.5})}
 // A boat that sails along for a while, then another.
 const c=58,q=mod(t-1,c),no=mod(F((t-1)/c),4);
 if(z<60&&q<50){const off=-27+sm(0,8,q)*13+sm(16,36,q)*27+sm(42,50,q)*16,v=[0,3,1,2][no],x=X+off;put('sail',v,x,43,{lift:.05*sin(t*2),size:.96});wakes.push(x,43,1)}
}
function birds(){
 for(let j=0;j<6;j++){const s=j*83,d=[26,34,40,48,30,52][j],on=sin(t*.11+j*1.3)*.5+.5,x=X+(-17+j*6.6)+3.4*sin(t*.31+j*2)+(j<3?-1:1)*(1-on)*9;put('gull',(t*.4+rand(s))%1<.45?8:F((t*2.1+rand(s))*8)&7,x,d,{lift:[7.6,8.4,11,9,6.4,12.5][j]+.5*sin(t*.7+j)+z*.85})}
 // Gulls burst from the quay as the wing passes.
 if(z<40)for(let i=F((X-34)/61);i<=(X+40)/61;i++)for(let j=0;j<7;j++){const s=i*59+j,x=i*61+10+rand(s)*8,a=(X+16-x)/cr;if(a<0)put('gull',9,x,60.8+rand(s+1)*3,{lift:1.35,size:.7});else if(a<2.6)put('gull',F((t*3.4+rand(s))*8)&7,x+a*(5+rand(s+2)*9),60+rand(s+1)*3,{lift:1.1+a*(4+rand(s+3)*4),size:.9})}
 // Dolphins are a rare surprise.
 const q=mod(t-37,96);if(z<40&&q<13)for(let j=0;j<4;j++){const u=(q*.72+j*.31)%1.35;if(u<1){const x=X-13+q*2.1+j*3.6,d=26+j%2*2.6;put('dolphin',min(9,F(u*10)),x,d,{lift:sin(u*PI)*1.6-.25});if(u<.12||u>.86)wakes.push(x+(u<.5?-.4:.7),d,.45)}}
}
function ships(){
 const hid=(d,px,y)=>{const b=cloudBand(d);return b>=0&&y>silhouettes[b][px]+1};
 const wake=(x,d,L,W,dir)=>{const k=f/d,sx=w*.5+(x-X)*k,sy=ground(d),n_=R(min(200,L*k));if(n_<3||sy>h+4)return;const v=tint(0xb9d3de);
  for(let i=0;i<n_;i++){const u=i/n_,px=R(sx-dir*i);if(px<0||px>=w)continue;const y=R(sy+W*u*k*eye/d),y2=R(sy-W*u*k*eye/d);if(rand(F(i/3)*7+R(d))<u*1.1)continue;if(!hid(d,px,y))rect(v,px,y,1,1);if(y2!==y&&!hid(d,px,y2))rect(v,px,y2,1,1)}};
 const ship=(kind,x,d,len,dir,run)=>{const k=f/d,px=len*k;if(px<3||px>300)return;const sx=w*.5+(x-X)*k;if(sx<-260||sx>w+260||ground(d)-60*k>h)return;if(run)wake(x-dir*len*.42,d,len*(kind?9:12),len*.9,dir);
  if(hid(d,max(0,min(w-1,R(sx))),ground(d)))return;const s=S.get('ship',kind+ST+256*shearOf(eye/d),max(2,44*px/100),dir<0,hazeOf(d*.3));blit(s,R(sx-s.ax),R(ground(d)-s.ay))};
 for(const [d,P,v,kind] of [[1040,2900,0,1],[900,2300,7,0],[3300,6200,9,0],[4700,8600,-8,1],[9900,11000,-10,0],[12100,15000,9,1],[22000,38000,7,0],[23200,38000,0,1],[41000,38000,9,0]]){
  const reach=span(d,1500);for(let i=F((X-reach-v*t)/P);i<=(X+reach-v*t)/P+1;i++)ship(kind,i*P+rand(i*7+d)*P*.6+v*t,d+(d>2000?rand(i*5+d)*.06*d:0),d<1100?(kind?165:70):kind?230:120,v<0?-1:1,v!==0)
 }
 // Steam over the young volcanoes: loose wisps drifting with the wind.
 for(const q of RINGS){const d=q.d-450*q.s,k=f/d,cx=ringX(q,X);if(z<1000*q.s*q.s)continue;for(const o of [cx-q.p,cx,cx+q.p])for(let j=0;j<90;j++){const u=(t*.03+rand(j*13))%1,a=q.s,x=R(w*.5+(o+500*a+u*2300*a+(rand(j*7)-.5)*(160+900*u)*a-X)*k),y=R(ground(d)-(120+900*u**.8+(rand(j*11)-.5)*500*u)*a*k),W=1+F(rand(j*3)*(1+300*a*k*(.4+u)));if(x<0||x>=w||rand(j*17)<u*.55||hid(d,x,y))continue;rect(tint(j%3?0xc2ced9:0xa9b8c8),x-(W>>1),y,W,1)}}
}
const HALO=[[255,170,80],[255,196,110],[255,110,80]];
function shine(far){
 if(!ST||!glows.length)return;const force=ST===128?.46:.20;
 for(const q of glows){if((q.d<59)!==far)continue;const r=max(3,q.r),[cr_,cg,cb]=HALO[q.kind];
  for(let y=max(0,R(q.y-r)),e=min(h,R(q.y+r));y<e;y++)for(let x=max(0,R(q.x-r)),f_=min(w,R(q.x+r));x<f_;x++){
   const v=1-hypot(x-q.x,y-q.y)/r;if(v<=0)continue;const a=F(v**1.7*7+((x+y)&1)*.5)/7*force;if(a<=0)continue;const o=y*w+x,u=PX[o];
   PX[o]=u>>>24===255?abgr(min(255,(u&255)+cr_*a),min(255,(u>>8&255)+cg*a),min(255,(u>>16&255)+cb*a)):max(u>>>24,R(a*255))*16777216+(cb<<16|cg<<8|cr_)}}
}
// Bulbs strung between the lamps of the waterfront.
function bulbs(){
 const P=12.4,d=66;for(let i=F((X-span(d,4))/P);i<=(X+span(d,4))/P;i++){const a=i*P,k=kindOf(segOf(a)),b=kindOf(segOf(a+P));if((k!==TAVERN&&k!==CHURCH&&k!==HARBOUR)||ROCK[b])continue;
  for(let j=0;j<=26;j++){const u=j/26,x=R(w*.5+(a+u*P-X)*f/d),y=R(ground(d)-(5.3-1.0*sin(u*PI))*f/d);if(j&&j<26)rect(tint(0x565664),x,y,R(P/26*f/d)+1,1);if(j%3)continue;rect(ST?tint([0xf8dc98,0xf2b95e,0xe79a78,0xf8dc98][(j/3+i*3&3)],0,1):tint(0xe2dfe1),x,y+1,1,ST?2:1)}}
}

// ================================================================ scene
// Evening light on everything upright.
function wash(p){if(lamp.dusk<.05)return;const a=lamp.dusk*.13*256|0,b=256-a;for(let i=0;i<p.length;i++){const u=p[i];if(u>>>24===255)p[i]=(0xff000000|(((u&0xff00ff)*b+0x5000ff*a>>>8)&0xff00ff)|(((u&0xff00)*b+0x8a00*a>>>8)&0xff00))>>>0}}
function reflections(vis){
 // Only a hint of the shore: muted, broken by the strokes of the swell and gone after a few metres.
 const L=78,chop=sat(((we.wind||0)-4)/50)+(we.rain||0)*.5,force=(.40+.16*lamp.night+.10*lamp.dusk)*(1-.4*(we.rain||0))*vis,p=far_.px;let y0=h;
 for(let x=0;x<w;x++)if(shoreY[x]&&shoreY[x]<y0)y0=shoreY[x];
 for(let y=y0;y<min(h,y0+L);y++){const u=(y-y0)/L;if(swell(y)>.62+.4*(1-u))continue;const a=F(force*(1-u)**1.3*16)/16;if(a<=0)continue;const dx=R(sway(y)*(.4+1.4*chop)*(.5+u*2));
  for(let x=0;x<w;x++){const q=x+dx;if(q<0||q>=w)continue;const s=shoreY[q];if(!s||y<shoreY[x])continue;const o=R(s-1-(y-s)*1.15);if(o<0||y<s)continue;const v=p[o*w+q]||pix[o*w+q];if(v)blend(y*w+x,v,a)}}
 // The great domes stand higher than the shore strip and keep a blue patch of their own.
 for(let i=0;i<cupolas.length;i+=4){const [cx,cy,cw,ch]=cupolas.slice(i,i+4),s=shoreY[max(0,min(w-1,cx+(cw>>1)))];if(!s)continue;
  for(let y=R(s+(s-1-cy-ch)/1.15),e=min(h,R(s+(s-1-cy)/1.15));y<e;y++){if(swell(y)>.45)continue;const o=R(s-1-(y-s)*1.15),dx=R(sway(y)*(1.2+1.4*chop));if(o<0||y<s)continue;for(let x=max(0,cx,-dx);x<min(w,cx+cw,w-dx);x++){const v=p[o*w+x];if(v)blend(y*w+x+dx,v,(.24+.10*lamp.night)*vis*(1-.5*chop))}}}
}
// Lamps draw broken golden columns across the harbour.
function lampColumns(vis){
 if(!ST)return;for(const q of glows){if(q.d>92)continue;const x0=R(q.x);if(x0<2||x0>=w-2)continue;const s=shoreY[x0]||R(ground(q.d))+1,L=26+q.r*1.6,[cr_,cg,cb]=HALO[q.kind],v=abgr(cr_,cg,cb);
  for(let y=s;y<min(h,s+L);y++){if(swell(y)>.15)continue;const u=(y-s)/L,a=(ST===128?.50:.22)*(1-u)*vis,W=1+F(u*3+q.r*.12),dx=R(sway(y)*(.6+u*2));for(let x=x0+dx-W;x<=x0+dx+W;x++)if(x>=0&&x<w)blend(y*w+x,v,x===x0+dx?a:a*.5)}}
}
function scene(out,W,H,alt,time,s,weather={}){
 if(!baked)bake();
 z=alt;t=time;we=weather;resize(W,H);eye=cameraEye(z);mid=h*midAt(z);f=WindWorld.lens(w,h);X=t*cr;
 paint(s);list=[];glows=[];wakes=[];cupolas=[];
 const air=raster(s);sea(air);const low=z<130;
 // Far things first; the headland hides the foot of the caldera wall.
 PX=far_.px;PX.fill(0);CLIP=z<330?silhouettes[1]:null;rimVillage();ships();CLIP=null;
 if(low){houses();quay();birds()}if(z<900)water();
 list.sort((a,b)=>b.d-a.d);for(const o of list)if(o.d>=59)render(o,false);
 if(low){bulbs();shine(false)}wash(PX);
 if(z<60){reflections(1-sm(20,60,z));lampColumns(1-sm(20,60,z))}
 if(low){
  PX=near_.px;PX.fill(0);
  for(const o of list)if(o.d<59&&o.name!=='gull'&&o.name!=='dolphin')render(o,true);
  for(let i=0;i<wakes.length;i+=3)foamTrail(wakes[i],wakes[i+1],wakes[i+2]);
  for(const o of list)if(o.d<59&&!o.front)render(o,false);shine(true);wash(PX)
 }
 g.putImageData(img,0,0);
 out.save();out.imageSmoothingEnabled=false;
 const glow=(1-lamp.night)*(1-lamp.cover)*(1-sm(900,7200,z));
 if(glow>.01){const y=(mid+2*f*sqrt(eye/diam))*H/h+1,v=out.createLinearGradient(0,y*.35,0,y);v.addColorStop(0,'rgba(214,236,250,0)');v.addColorStop(1,lamp.dusk>.2?'rgba(255,196,150,.50)':'rgba(226,238,244,.44)');out.globalAlpha=glow;out.fillStyle=v;out.fillRect(0,0,W,C(y));out.globalAlpha=1}
 out.drawImage(buf,0,0,W,H);out.restore();
 WindClouds.draw(out,W,H,z,s,id,t,we.wind||0);
 out.save();out.imageSmoothingEnabled=false;if(z<9000||lamp.night<1)out.drawImage(far_.put(),0,0,W,H);if(low)out.drawImage(near_.put(),0,0,W,H);out.restore()
}
function foamTrail(x,d,a){
 const k=f/d,sx=w*.5+(x-X)*k,sy=ground(d);for(let j=0;j<46;j++){const u=(t*.7+rand(j*7))%1,r=rand(j*13+3);if(rand(j*17+F(t*6))<u)continue;rect(tint(j%3?0xd6e6ec:0x8fbccb),R(sx+(a>=1?1.4*k:0)-u*k*(a>=1?9:1.6)),R(sy+(r-.3)*k*(.10+.4*u)*a),max(1,R(k*.24*(1-u*.5))),1)}
}
// The glider with a faint mirror image, shadow and wake; near things pass in front.
let craft,echo;
function plane(c,x,y,time,near,...args){
 const W=c.canvas.width,H=c.canvas.height;
 if(z>60){Kilimanjaro.plane(c,x,y,time,near,...args);return}
 if(!craft){craft=canvas(W,H);echo=canvas(1,1)}
 if(craft.width!==W||craft.height!==H){craft.width=W;craft.height=H}
 if(echo.width!==w){echo.width=w;echo.height=h}
 const a=craft.getContext('2d');a.clearRect(0,0,W,H);Kilimanjaro.plane(a,x,y,time,near,...args);
 const depth=18+z*2.1,line_=mid+f*eye/depth,py=y*h/H,e=echo.getContext('2d'),vis=1-sm(14,55,z),zoom=args[6]??1,scale=min(W*.0032,H*.0057)*zoom,
  env={night:lamp.night,cover:lamp.cover,dusk:lamp.dusk,wind:we.wind||0,rain:we.rain||0},[pitch,roll,yaw,force,profile,pulse]=args;
 e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='source-over';e.globalAlpha=1;e.clearRect(0,0,w,h);e.imageSmoothingEnabled=false;
 const chop=sat(((we.wind||0)-4)/50)+(we.rain||0)*.5;
 for(let v=max(0,F(py-46)),b=min(h,C(py+40));v<b;v++){const row=R(2*line_-v);if(row<line_-30||row<0||row>=h||swell(row)>.5)continue;e.drawImage(craft,0,v*H/h,W,max(1,H/h),R(sway(row)*(.6+1.8*chop)),row,w,1)}
 e.globalCompositeOperation='destination-out';e.drawImage(near_.c,0,0);for(let i=0;i<w;i+=4)if(shoreY[i])e.fillRect(i,0,4,shoreY[i]);
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.20*vis;c.drawImage(echo,0,0,W,H);c.globalAlpha=1;
 WindWorld.surface.shadow(c,{material:'water',x,surfaceY:line_*H/h,aircraftY:y,alt:z,scale,focal:f*H/h,horizon:mid*H/h,clipTop:C(mid*H/h)+1,width:W,height:H,time:t,f:near,pitch,roll,yaw,force,profile,pulse,env,strength:.8});
 if(z<=WindWorld.surface.CURVES.wakeMaxAlt){c.save();c.scale(W/w,H/h);WindWorld.surface.waterWake(c,{x:w*x/W,surfaceY:line_,alt:z,scale:min(w*.0032,h*.0057)*zoom*.8,time:t,palette:'lake',width:w,height:h,clipTop:C(mid)+1,horizon:mid,focal:f,env});c.restore()}
 c.drawImage(craft,0,0);
 const front=list.filter(o=>o.front);
 if(front.length&&vis>0){PX=front_.px;PX.fill(0);for(const o of front)render(o,false);wash(PX);c.drawImage(front_.put(),0,0,W,H)}
 c.restore()
}
function update(on,playing,dt,paused){
 if(!on||!playing)WindWorld.camera.reset(id);
 if(on&&(!live||playing&&!wasPlaying))clock=0;else if(on&&!paused)clock+=dt;
 live=on;wasPlaying=on&&playing
}
function waterSurface(W,H){
 return {mid:H*midAt(z),eye:cameraEye(z),f:WindWorld.lens(W,H),X:clock*cr,speedMps:cr,dMin:9,dMax:54,yMin:H*midAt(z)+4,fade:1-sm(0,60,z),isWater:(x,d)=>d<56,
  palette:{trough:'#123a5c',foam:'#dcebf0',ring:'#8fb6c8',drop:'#c4dbe4'}}
}
window.Horizons043=window.Horizons043||{};
window.Horizons043[id]={sprites:S,revision:REVISION,update,close,midAt,cameraEye,cloudBand,cloudEdge:b=>({line:silhouettes[b],range:cuts[b],height:h}),clipClouds,scene,plane,waterSurface,
 get time(){return clock},framing:(q,playing,dt)=>WindWorld.camera.framing(q,playing,dt,id)};
})();
