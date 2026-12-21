/* Windillion · steppe ponies. Pixel masks are shared by all coats.
   Ground line 98, 46 design units per metre. Faces right. */
window.SteppeHorses=(()=>{
 'use strict';
 const {sin,cos,PI,round:R,floor:F,min,max,abs,sqrt}=Math;
 const width=166,height=110,frames=32,poses=new Map();
 // Stifle/elbow, hock/knee, fetlock and toe from first contact through
 // push-off, suspension, collection and extension. Near side leads.
 const hind=[
  [12,14, 3,29, 19,47,23,52],[7,16,-9,30,3,47,7,52],
  [-3,15,-21,31,-15,47,-11,52],[-9,12,-26,25,-33,42,-30,48],
  [-11,10,-29,17,-43,28,-44,35],[-6,12,-25,17,-38,26,-40,32],
  [5,14,-14,21,-21,33,-22,40],[14,11,-4,23,-1,38,0,43],
  [16,10,6,25,18,37,18,43],[16,11,10,26,25,42,29,47]
 ];
 const fore=[
  [-7,16,6,31,16,48,20,53],[-9,16,-4,33,-2,49,2,53],
  [-11,15,-14,33,-20,48,-17,53],[-13,12,-19,27,-33,39,-31,45],
  [-12,11,-15,27,-33,28,-36,34],[-8,14,0,29,-16,30,-19,36],
  [0,14,15,24,3,33,0,39],[6,13,24,19,20,35,23,40],
  [8,13,23,23,40,29,46,32],[4,14,17,27,30,41,35,45]
 ];
 function art(phase,style){
  const key=phase+frames*style;
  if(poses.has(key))return poses.get(key);
  const data=new Uint8Array(width*height);
  function row(y,l,r,c){
   if(y>=0&&y<height)data.fill(c,y*width+max(0,min(width,F(l))),y*width+max(0,min(width,R(r)+1)));
  }
  function egg(x,y,a,b,c){
   for(let i=-F(b);i<=b;i++){
    const e=a*sqrt(max(0,1-i*i/(b*b)));
    row(R(y)+i,x-e,x+e,c);
   }
  }
  function poly(col,...p){
   let top=height,bottom=0;
   for(let i=1;i<p.length;i+=2){top=min(top,p[i]);bottom=max(bottom,p[i])}
   const cuts=[];
   for(let y=Math.ceil(top);y<bottom;y++){
    cuts.length=0;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
     if((p[i+1]>y)!==(p[j+1]>y))cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i+1<cuts.length;i+=2)row(y,cuts[i],cuts[i+1],col);
   }
  }
  function shaft(x,y,X,Y,r,q,c){
   const n=Math.hypot(Y-y,X-x)||1,a=(Y-y)/n,b=(x-X)/n;
   poly(c,x+r*a,y+r*b,X+q*a,Y+q*b,X-q*a,Y-q*b,x-r*a,y-r*b);
   egg(x,y,r,r,c);egg(X,Y,q,q,c);
  }
  const p=phase/frames,angle=2*PI*p;
  if(style===3){
   // One slow head lift, a bite and a tail flick. Feet stay planted.
   const lift=max(0,cos(angle))**4,neck=R(75-43*lift+1.5*sin(2*angle));
   const muzzle=R(131+7*lift+2*cos(angle)),tail=R(9*sin(angle*2)+4*cos(angle*5));
   for(const [x,dx] of [[54,4],[91,8],[46,-8],[100,-2]]){
    const knee=x+(x<69?-4:1),toe=x+dx,far=x===54||x===91;
    shaft(x,54,knee,76,6,2.8,far?1:3);shaft(knee,76,toe,95,2.7,1.8,far?1:2);
    row(97,toe-2,toe+5,1);row(98,toe-2,toe+6,1)
   }
   shaft(38,41,30,67,5,4,1);shaft(30,66,23+tail,88,5,2,1);
   egg(72,49,35,16,3);egg(49,46,17,17,4);egg(92,47,17,16,4);
   poly(4,48,33,72,36,96,31,99,48,82,55,50,50);
   poly(5,34,41,42,31,51,29,68,36,47,34);
   poly(3,86,33,103,34,124,neck-6,122,neck+8,95,56);
   poly(4,94,34,103,35,124,neck-6,120,neck+3,102,51);
   shaft(99,33,124,neck-4,3.6,3,1);
   egg(124,neck+1,8,9,4);shaft(124,neck,muzzle,neck+14,7,4,4);
   egg(muzzle,neck+15,6,4,2);egg(128,neck+1,2,2,1);
   poly(1,119,neck-4,119,neck-13,125,neck-7,129,neck-13,129,neck-4);
   const asset={data,feet:[]};poses.set(key,asset);return asset
  }
  const lift=R(4.3*cos(angle-4.7)),hip=45+lift-R(2*sin(angle)),chest=44+lift+R(2*sin(angle));
  const feet=[];
  function leg(back,near){
   const a=back?hind:fore,v=((p+1-(back?0:.31)-(near?.135:0))%1)*a.length;
   const k=F(v),A=a[k],B=a[(k+1)%a.length];
   const x=back?50:96,y=back?hip:chest;
   const j=i=>R(A[i]+(B[i]-A[i])*(v-k))+(i%2?y:x);
   const X=j(0),Y=j(1),K=j(2),L=j(3);
   const foot=v<2.5?98:min(98,j(7));
   const toe=j(6),ankle=j(4),ay=j(5)+foot-j(7);
   if(foot===98)feet.push(toe);
   const dark=near?3:2,light=near?4:2;
   shaft(x,y,X,Y,back?10:7,5,dark);
   shaft(X,Y,K,L,5,2.4,dark);
   shaft(K,L,ankle,ay,2.3,1.55,near?2:1);
   if(near)shaft(X+2,Y-1,K+1,L-2,2,1,light);
   shaft(ankle,ay,toe-1,foot-2,2.2,1.8,near&&style===1?7:2);
   poly(1,toe-4,foot-4,toe,foot-4,toe+3,foot,toe-4,foot);
  }
  leg(true,false);leg(false,false);
  for(let j=0;j<7;j++){
   let x=40,y=hip-6+j;
   for(let k=1;k<=6;k++){
    const u=k/6,X=40-u*(31+4*sin(j)),Y=hip-6+j+u*(14+1.5*j+6*sin(angle-2*u+j*.4))+6*sin(PI*u);
    shaft(x,y,X,Y,2.1-u,1.7-1.2*u,j===1?2:1);x=X;y=Y;
   }
  }
  egg(72,hip*.44+chest*.56+2,31,14,3);
  egg(51,hip,17,16,3);egg(92,chest+2,15,16,3);
  poly(4,36,hip-6,46,hip-15,62,hip-14,74,chest-11,100,chest-16,100,chest+4,79,chest+8,59,hip+2,42,hip+5);
  egg(53,hip-5,14,9,4);
  poly(5,39,hip-9,50,hip-15,61,hip-12,54,hip-10,47,hip-11);
  poly(2,61,hip+11,82,chest+13,95,chest+7,96,chest+13,82,chest+17,66,hip+15);
  if(style===2){egg(73,chest-1,8,10,7);egg(67,chest-6,6,6,7);egg(82,chest+4,4,5,7)}
  leg(true,true);leg(false,true);
  egg(50,hip,12,12,4);
  poly(3,39,hip+1,49,hip+6,60,hip+9,62,hip+14,49,hip+12,41,hip+8);
  egg(92,chest+2,9,12,4);
  poly(5,86,chest+3,89,chest-6,96,chest-9,92,chest-1);
  const h=chest-21+R(2.6*sin(angle+1)),n=118+R(2*cos(angle));
  poly(3,80,chest-9,100,h-1,n,h-5,n+2,h+8,104,chest+6,95,chest+12);
  poly(4,82,chest-9,103,h-2,n,h-3,n-2,h+8,97,chest+1);
  poly(5,95,chest-10,105,h-2,n-2,h-3,n-10,h+1);
  for(let i=0;i<12;i++){
   const x=n-3*i,y=h-5+R(i*i*.113),w=R(sin(angle-i*.82)*2);
   poly(1,x+2,y+4,x,y-3,x-5,y-1,x-14,y+1+w,x-4,y+2,x-9,y+6+w);
  }
  poly(1,n-2,h,n-5,h-12,n+2,h-7,n+3,h-1);
  poly(3,n+3,h-2,n+7,h-11,n+7,h);
  egg(n+1,h+3,8,9,4);
  poly(4,n,h-5,n+7,h-4,n+18,h+10,n+15,h+15,n+2,h+10);
  poly(style===1?7:5,n+4,h-4,n+7,h-4,n+17,h+9,n+13,h+9);
  egg(n+15,h+12,5,4,2);
  egg(n+17,h+11,1,1,1);egg(n+5,h+2,1.7,1.4,1);row(h+1,n+5,n+5,7);
  const asset={data,feet};poses.set(key,asset);return asset;
 }
 // Mane, stockings, belly, coat and sunlit planes.
 const colours=[
  ['211c24','43242a','753629','ab5432','e5894a'],
  ['181722','27202a','472928','713631','aa5b3a'],
  ['362830','654538','9d6542','d2995b','f2c787'],
  ['272532','60535a','a6988b','e0d6b8','fff3d8'],
  ['181923','252233','343044','4a4351','75606a'],
  ['422126','703433','a2442a','c96134','fa9952']
 ];
 return {width,height,colours,frame:(p,style)=>art((R(p*frames)%frames+frames)%frames,style)};
})();
