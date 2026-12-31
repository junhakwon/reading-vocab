// Sculpts original cherub figures as 3D distance fields and shades them with engraved contour lines. usage: node cherub.mjs angel|devil|herald|seraph|fiend px out
import fs from 'fs';import zlib from 'zlib';import os from 'os';import{Worker,isMainThread,workerData,parentPort}from'worker_threads';
const hy=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c),dist=(a,b)=>{const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2];return Math.sqrt(x*x+y*y+z*z)};
const [,,who,pxs,out]=process.argv,PX=+pxs,fiend=who==='fiend',seraph=who==='seraph',war=fiend||seraph,devil=who==='devil'||fiend,her=who==='herald'||war;
const V=(a,b,f)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hy(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,t)=>a+(b-a)*t;let gid=1,tint=null;const GOLD=[255,205,96],FIRE=[255,176,64],RED=[226,58,44],BLOOD=[196,64,56];const groups=[];let G;
const group=(k,o={})=>{G={k,id:gid++,tone:0,sp:.085,ax:[.25,1,.55],col:tint,...o,p:[]};groups.push(G);return G};
const ell=(c,r)=>{r=typeof r==='number'?[r,r,r]:r;const m=Math.min(...r);G.p.push({b:c,R:Math.max(...r),f:p=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k0=hy(x,y,z),k1=hy(x/r[0],y/r[1],z/r[2]);return k0<1e-4?-m:k0*(k0-1)/k1}})};
const cap=(a,b,r1,r2=r1)=>{const ba=sub(b,a),L=dot(ba,ba);G.p.push({b:V(a,ba,.5),R:Math.sqrt(L)/2+Math.max(r1,r2),f:p=>{const pa=sub(p,a),h=Math.min(1,Math.max(0,dot(pa,ba)/L));return hy(pa[0]-ba[0]*h,pa[1]-ba[1]*h,pa[2]-ba[2]*h)-mix(r1,r2,h)}})};
const curve=(P,r1,r2)=>{for(let i=0;i<P.length-1;i++)cap(P[i],P[i+1],mix(r1,r2,i/(P.length-1)),mix(r1,r2,(i+1)/(P.length-1)))};
const spline=(P,n=6)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n;o.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}o.push(P.at(-1));return o};
// slab: centre, unit axes X,Y (Z derived), half sizes, rounding; "leaf" tapers it to a feather
const slab=(c,X,Y,h,rd=.02,leaf=false)=>{X=nrm(X);const Z=nrm(cross(X,Y));Y=cross(Z,X);G.p.push({b:c,R:hy(...h)+rd,f:p=>{const q=sub(p,c),x=dot(q,X),y=dot(q,Y),z=dot(q,Z);if(leaf){const t=Math.min(1,Math.max(-1,x/h[0])),w=h[1]*Math.sqrt(Math.max(.02,1-Math.pow(Math.max(0,t),3.2)-Math.pow(Math.max(0,-t),6)*.7));const dx=Math.abs(x)-h[0],dy=Math.abs(y)-w,dz=Math.abs(z)-h[2]*(1-.6*(y/h[1])**2);return(hy(Math.max(dx,0),Math.max(dy,0),Math.max(dz,0))+Math.min(0,Math.max(dx,dy,dz)))*.7-rd}
 const dx=Math.abs(x)-h[0],dy=Math.abs(y)-h[1],dz=Math.abs(z)-h[2];return hy(Math.max(dx,0),Math.max(dy,0),Math.max(dz,0))+Math.min(0,Math.max(dx,dy,dz))-rd}})};
const ring=(c,n,R,r)=>{n=nrm(n);G.p.push({b:c,R:R+r,f:p=>{const q=sub(p,c),h=dot(q,n),l=Math.sqrt(Math.max(0,dot(q,q)-h*h))-R;return hy(l,h)-r}})};
const open=(c,n,up,s)=>{ // open book: spine centre, page-facing direction, up
 n=nrm(n);const side=nrm(cross(up,n));for(const e of[-1,1]){const dir=nrm(V([0,0,0].map((_,i)=>side[i]*e),n,.38)),ce=V(c,dir,.5*s);group(0,{tone:.45,sp:.06});slab(V(ce,n,-.06*s),dir,up,[.54*s,.72*s,.025*s]);group(0,{tone:-.12,sp:.07,ax:up});slab(V(ce,n,.03*s),dir,up,[.48*s,.65*s,.05*s])}};
function head(c,fx,look){ // faces fx (-1 left, 1 right); look tilts the face down
 const at=(x,y,z)=>{const co=Math.cos(look),si=Math.sin(look),X=x*co-y*si,Y=x*si+y*co;return[c[0]-X*fx*-1,c[1]+Y,c[2]+z]};const F=(x,y,z)=>at(x,y,z);
 const skin=group(.16,{sp:.075,tone:-.14});ell(c,[1,.98,.92]);ell(F(.5,-.32,.36),.5);ell(F(.5,-.32,-.36),.5);ell(F(.62,-.62,0),.33);ell(F(.62,.12,0),[.42,.4,.6]);
 G=group(.07,{sp:.075,tone:-.14});ell(F(1.06,-.13,0),[.17,.13,.14]);cap(F(.96,.12,0),F(1.05,-.08,0),.08,.11);ell(F(.98,-.42,0),[.12,.07,.2]);ell(F(.93,-.55,0),[.12,.07,.17]);
 for(const z of[.8]){group(.05,{sp:.06});ring(F(-.12,-.12,.86),[.2,0,1],.17,.075);group(0,{tone:.5});ell(F(-.12,-.12,.86),[.13,.14,.06])}
 for(const z of[1,-1]){group(0,{tone:-1});ell(F(.86,.03,.42*z),[.13,.15,.14]);group(0,{tone:2});ell(F(.95,.01,.44*z),[.075,.115,.09]);group(.02,{tone:2});const d=devil||war?-.15:.05;cap(F(1.0,.22+d,.24*z),F(.78,.3,.62*z),devil?.045:.03,.02);cap(F(.96,.14,.3*z),F(.8,.13,.58*z),.03,.02)}
 if(war){group(0,{tone:2});ell(F(.93,-.5,0),[.2,.24,.27]);group(.03,{tone:-.2,sp:.09});for(const z of[-.13,0,.13])ell(F(1.06,-.33,z),[.06,.07,.06])}
 // curls: little spirals over the skull
 const N=150;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*r,z=Math.sin(a)*r;if(x>.42-(y>.62?.75*(y-.62):0)&&y<.7||(x>.1&&y<.12)||y<-.72||(z>.72&&y<.12&&x>-.45))continue;
  group(.03,{tone:devil?.3:.08,sp:.075,curl:1,ax:[Math.sin(i),Math.cos(i*1.7),.5]});const q=F(x*1.0,y*1.0,z*.94);ell(q,.185+.03*Math.sin(i*3));G.c=q}
}
function wing(root,z,back,s,dark,tilt=0){ // feathers hang from a raised arm of bone, longest at the tip
 if(dark)tint=BLOOD;const B=spline([[0,0],[.12,.8],[.5,1.4],[1.05,1.72],[1.55,1.7]].map(([x,y])=>[root[0]+back*(x*Math.cos(tilt)+y*Math.sin(tilt))*s,root[1]+(y*Math.cos(tilt)-x*Math.sin(tilt))*s,root[2]+z*.35*(x+y*.3)*s]),8),at=t=>B[Math.min(B.length-1,Math.round(t*(B.length-1)))];
 [[12,1,.17,0],[11,.6,.16,.1],[10,.33,.15,.19]].forEach(([n,L,w,dz],r)=>{for(let i=0;i<n;i++){const t=i/(n-1),a=mix(-1.32,.5,t**1.15)-tilt,l=L*s*mix(1.0,2.15,t),d=nrm([Math.cos(a)*back,Math.sin(a),.05*z]),st=at(t);
  group(0,{tone:dark?(r===0?.6:r===1?.45:.3):(r===0?.1:.0),sp:.07,ax:V([d[1]*.5,-d[0]*.5,0],d,1)});slab(V(V(st,d,l*.5),[0,0,z],dz+i*.014),d,[-d[1],d[0],0],[l*.5,w*s,.035],.015,true)}});
 group(.1,{tone:dark?.45:-.05,sp:.07});curve(B.map(p=>V(p,[0,0,z],.12)),.17*s,.09*s);tint=null}
const robe=(o={})=>group(.26,{tone:.12,sp:.085,ax:[1,.3,.75],fold:.06,...o});
const band=(c,n,R,r=.055)=>{group(0,{tone:-.15,sp:.09});ring(c,n,R,r)};
if(!her){
 head([-.45,3.35,0],-1,.24);
 robe();ell([.15,1.5,0],[.74,1.15,.76]);ell([.2,.3,0],[.95,.72,1.0]);ell([.5,-.1,0],[.95,.4,1.05]);cap([-.05,2.1,.6],[-.75,1.42,1.0],.42,.4);cap([-.05,2.1,-.6],[-.75,1.42,-1.0],.42,.4);
 cap([.1,.4,.55],[-1.55,1.0,.66],.62,.5);cap([-1.55,1.0,.66],[-1.62,.05,.7],.5,.46);cap([.1,.4,-.55],[-1.75,.9,-.6],.6,.5);cap([-1.75,.9,-.6],[-1.95,-.1,-.62],.5,.44);
 band([-.1,2.42,0],[.25,1,0],.5,.075);band([-.78,1.42,1.0],[-.9,.05,-.5],.4);band([-1.62,.02,.7],[0,1,0],.47);band([-1.95,-.14,-.62],[0,1,0],.45);
 group(.12);cap([-.7,1.42,1.0],[-1.42,1.62,.6],.29,.22);ell([-1.6,1.68,.5],[.25,.21,.2]);for(let i=0;i<4;i++)cap([-1.65,1.6+i*.09,.52],[-1.92,1.62+i*.1,.36],.075,.06);
 group(.12);cap([-.7,1.42,-1.0],[-1.42,1.62,-.6],.29,.22);ell([-1.6,1.68,-.5],[.25,.21,.2]);
 for(const[x,z]of[[-1.62,.7],[-1.95,-.62]]){group(.14);cap([x,.05,z],[x-.02,-.62,z],.31,.23);ell([x-.05,-.75,z],[.28,.2,.22]);cap([x-.05,-.78,z],[x-.55,-.86,z+.03],.2,.14);for(let i=0;i<5;i++)ell([x-.68+i*.012,-.86,z+.17-i*.085],i?.07:.1)}
 open([-2.05,1.95,0],[1,.55,0],[-.5,1,0],1);
 wing([.72,1.75,.4],1,1,1.12,devil);wing([.62,1.8,-.4],-1,1,1.1,devil,-.3);
 // a stack of books for a seat
 [[-.75,1.55,-.75,.3],[-.6,1.7,-1.05,.3]].forEach(([a,b,y,h],i)=>{group(0,{tone:i?.35:.6,sp:.07,ax:[0,1,.1]});for(const e of[-1,1])slab([(a+b)/2,y+e*.12,0],[1,0,0],[0,1,0],[(b-a)/2,.03,1.12]);slab([b-.02,y,0],[1,0,0],[0,1,0],[.04,.14,1.1]);group(0,{tone:-.1,sp:.05,ax:[0,1,0]});slab([(a+b)/2,y,0],[1,0,0],[0,1,0],[(b-a)/2-.07,.09,1.03])});
 if(devil){tint=RED;for(const z of[.42,-.42]){group(.05,{tone:.55,sp:.09,ax:[.2,1,.2]});curve(spline([[-.62,4.12,z],[-.72,4.6,z*1.25],[-.55,5.05,z*1.35],[-.2,5.4,z*1.2]]),.24,.02)}
  group(.05,{tone:.5});curve(spline([[1.2,.1,.4],[2.0,-.25,.6],[2.55,.35,.6],[2.35,1.0,.6],[2.75,1.45,.6]]),.11,.06);group(.02,{tone:.7});cap([2.7,1.4,.6],[2.98,1.8,.6],.24,.01);cap([2.72,1.42,.6],[2.5,1.32,.6],.12,.01);cap([2.72,1.42,.6],[2.9,1.2,.6],.12,.01);
  group(.02,{tone:.45});cap([-2.35,-.95,-1.1],[-3.05,3.55,-1.0],.07);const u=nrm([-.7,4.5,.1]),b=[-3.05,3.55,-1];curve([V(V(b,u,.75),[-.5,-.08,0],1),V(V(b,u,.15),[-.42,-.07,0],1),b,V(V(b,u,.15),[.42,.07,0],1),V(V(b,u,.75),[.5,.08,0],1)],.065,.065);cap(b,V(b,u,.95),.065);for(const o of[-.5,0,.5])cap(V(V(b,u,o?.7:.9),[o,o*.16,0],1),V(V(b,u,o?1.08:1.32),[o,o*.16,0],1),.16,.01)}
 else{tint=GOLD;group(0,{tone:-.1,sp:.09});ring([-.4,4.85,0],[.28,1,.42],.8,.075)}
}else{
 head([.5,2.2,0],1,-.12);
 robe();ell([-.1,.6,0],[.7,1.05,.7]);ell([-.5,-.5,0],[.8,.9,.8]);ell([-.85,-1.5,0],[.95,.42,.95]);cap([-.6,-.5,.4],[-1.0,-1.55,.5],.68,.62);cap([-.6,-.6,-.3],[-.1,-1.6,-.4],.62,.55);ell([-1.35,-1.75,.45],[.55,.3,.5]);
 cap([.25,1.15,.6],[.95,1.05,.78],.4,.36);cap([.25,1.15,-.6],[1.0,1.25,-.7],.4,.36);
 band([.3,1.42,0],[.35,1,0],.5,.075);band([.98,1.05,.78],[1,0,.1],.37);band([1.03,1.25,-.7],[1,.1,-.1],.37);band([-.28,.12,0],[.3,1,0],.78,.06);
 const arms=fiend?[[.72,[1.75,.95,.75]],[-.66,[2.5,1.3,.25]]]:seraph?[[.72,[1.85,.75,.9]],[-.66,[2.15,2.35,-.75]]]:[[.72,[1.9,1.72,.24]],[-.66,[2.45,1.95,-.2]]];
 for(const[z,h]of arms){group(.12);cap([.95,1.1,z],[1.35,1.12,z*.9],.29,.27);cap([1.35,1.12,z*.9],h,.26,.2);ell(h,[.24,.24,.22]);for(let i=0;i<4;i++)cap(V(h,[-.13+i*.1,.1,.0],1),V(h,[-.1+i*.1,.24,z>0?-.05:.05],1),.075,.06)}
 for(const L of[[[-1.05,-1.6,.5],[-1.7,-2.35,.45],[-2.5,-2.5,.4]],[[-.1,-1.6,-.4],[.2,-2.5,-.4],[-.35,-3.2,-.4]]]){group(.15);cap(L[0],L[1],.4,.32);cap(L[1],L[2],.33,.21);const d=nrm(sub(L[2],L[1]));ell(L[2],.23);cap(L[2],V(L[2],[d[0]*.55+.1,d[1]*.5-.28,0],1),.19,.12)}
 if(!war){tint=GOLD;group(.05,{tone:.12,sp:.08,ax:[1,.28,0]});const m=[1.55,1.62,0],d=nrm([1,.34,0]);cap(m,V(m,d,2.6),.08,.12);cap(V(m,d,2.5),V(m,d,3.1),.12,.24);cap(V(m,d,3.1),V(m,d,3.5),.24,.5);group(0,{tone:.75});ell(V(m,d,3.82),[.2,.5,.5]);group(0,{tone:-.1});ring(V(m,d,3.8),d,.6,.07);tint=null}
 if(seraph){ // flaming sword, spiked halo, a book for a shield
  const a=[2.15,2.35,-.75],d=nrm([.72,.69,.1]),n=[-d[1],d[0],0];tint=GOLD;group(.03,{tone:.2});cap(V(a,d,-.5),V(a,d,.35),.11);ell(V(a,d,-.58),.18);cap(V(V(a,d,.4),n,-.62),V(V(a,d,.4),n,.62),.11);tint=null;
  group(0,{tone:-.25,sp:.12,ax:d});slab(V(a,d,2.35),d,n,[1.95,.2,.05],.02,true);tint=FIRE;
  for(let i=0;i<13;i++){const s=i%2?1:-1,t=.75+i*.27,b=V(V(V(a,d,t),n,s*.16),[0,0,1],-.12),L=1.0+.45*Math.sin(i*2.3);group(0,{tone:i%4<2?.02:.2,sp:.085,ax:[.3,1,.3]});const e=nrm([d[0]*.8+n[0]*s*.55,d[1]*.8+n[1]*s*.55+.25,0]);slab(V(b,e,L*.42),e,[-e[1],e[0],0],[L*.55,.2,.06],.015,true);curve(spline([V(b,e,L*.75),V(b,e,L*1.05),V(V(b,e,L*1.3),n,-s*.16)],4),.13,.01)}
  tint=GOLD;  const c=[.35,3.72,0],ax=[-.2,1,.42];group(0,{tone:-.1,sp:.09});ring(c,ax,.85,.08);const Z=nrm(ax),X=nrm(cross(Z,[0,0,1])),Y=cross(Z,X);for(let i=0;i<14;i++){const g=i*Math.PI/7,e=V(V([0,0,0],X,Math.cos(g)),Y,Math.sin(g));group(0,{tone:-.05});cap(V(c,e,.95),V(c,e,i%2?1.25:1.55),.07,.008)}
  tint=null;open([2.35,.8,.75],[-1,.05,-.35],[.1,1,0],1.15)}
 if(fiend){tint=RED; // horns, thrusting trident, whipping tail
  for(const z of[.42,-.42]){group(.05,{tone:.55,sp:.09,ax:[.2,1,.2]});curve(spline([[.62,2.95,z],[.85,3.45,z*1.35],[.7,4.0,z*1.6],[.2,4.4,z*1.4]]),.28,.02)}
  const a=[1.75,.95,.75],d=nrm([.92,.38,-.4]),n=nrm([-.38,.92,.1]);group(.02,{tone:.45});cap(V(a,d,-2.4),V(a,d,3.0),.085);const b=V(a,d,3.0),Q=(x,y)=>V(V(b,d,x),n,y);curve([Q(1,-.66),Q(.2,-.56),b,Q(.2,.56),Q(1,.66)],.085,.085);cap(b,Q(1.25,0),.085);for(const[x,y]of[[.9,-.65],[1.15,0],[.9,.65]])cap(Q(x,y),Q(x+.6,y*1.04),.21,.01);
  group(.05,{tone:.5});curve(spline([[-1.3,-1.0,.4],[-2.3,-.8,.6],[-3.0,-1.5,.6],[-3.7,-.9,.6],[-3.5,-.1,.6]]),.14,.07);group(.02,{tone:.7});cap([-3.52,-.2,.6],[-3.3,.45,.6],.3,.01);tint=null}

 wing([-.75,1.0,.45],1,-1,war?1.5:1.12,fiend,war?.35:.55);wing([-.6,1.1,-.45],-1,-1,war?1.45:1.08,fiend,war?-.15:.2);
 if(!fiend){const rib=spline([[-3.9,-3.4,.7],[-3.1,-2.6,.9],[-3.3,-1.5,.9],[-2.5,-.9,.9],[-1.5,-1.0,1.0],[-.3,-.7,1.05],[.8,-.6,.9],[1.7,-1.1,.5],[2.6,-.5,.3],[3.0,.4,.3]],7);group(.03,{tone:.05,sp:.075,ax:[1,.3,.6]});for(let i=0;i<rib.length-1;i++){const a=rib[i],b=rib[i+1],q=sub(b,a),tw=Math.sin(i*.33)*.9;slab(V(a,q,.5),q,[-q[1],q[0],tw*len(q)*1.4],[len(q)*.56,.3,.025],.02)}}
}
const all=groups;for(const g of all){let c=[0,0,0];g.p.forEach(p=>c=V(c,p.b,1/g.p.length));g.b=c;g.R=Math.max(...g.p.map(p=>len(sub(p.b,c))+p.R))}
let hit,cand=all;function map(p){let best=1e9;hit=null;for(const g of cand){if(dist(p,g.b)-g.R-.1>best)continue;let d=1e9;for(const q of g.p){if(d<1e8&&dist(p,q.b)-q.R>d+g.k)continue;const e=q.f(p);if(g.k&&d<1e8){const h=Math.max(g.k-Math.abs(d-e),0)/g.k;d=Math.min(d,e)-h*h*g.k*.25}else d=Math.min(d,e)}
  if(g.fold&&d<.5)d+=g.fold*Math.sin(Math.atan2(p[2],p[0]-.2)*7+p[1]*2.2+Math.sin(p[0]*3)*.8);if(d<best){best=d;hit=g}}return best}
const box=war?[-7.6,-4.3,7.2,7.2]:her?[-6.6,-4.3,5.6,5.2]:[-4,-1.5,6,6.2],w=Math.round((box[2]-box[0])*PX),h=Math.round((box[3]-box[1])*PX);
const yaw=(her?1:-1)*.4,cy=Math.cos(yaw),sy=Math.sin(yaw),pit=.12,W2=(x,y,z)=>{const Y=y*Math.cos(pit)+z*Math.sin(pit),Z=z*Math.cos(pit)-y*Math.sin(pit);return[x*cy+Z*sy,Y,-x*sy+Z*cy]};
const bufs=isMainThread?{}:workerData.bufs,buf=(n,m)=>bufs[n]??=new SharedArrayBuffer(w*h*4*m);
const D=new Float32Array(buf('D',1)),I=new Int32Array(buf('I',1)),T=new Float32Array(buf('T',1)),K=new Float32Array(buf('K',1)),K2=new Float32Array(buf('K2',1)),SP=new Float32Array(buf('SP',1)),NN=new Float32Array(buf('NN',3));
const dir=W2(0,0,-1),Lt=nrm(W2(-.45*(her?-1:1)*(devil?-1:1)*1,.8,.62));
if(isMainThread){D.fill(99);const n=Math.max(1,Math.min(5,os.cpus().length>>1));await Promise.all(Array.from({length:n},(_,i)=>new Promise((ok,no)=>{const k=new Worker(new URL(import.meta.url),{argv:process.argv.slice(2),workerData:{bufs,i,n}});k.on('exit',ok);k.on('error',no)})))}
else{const perp=(o,c)=>{const q=sub(c,o),a=dot(q,dir);return Math.sqrt(Math.max(0,dot(q,q)-a*a))};
for(let y=workerData.i;y<h;y+=workerData.n)for(let x=0;x<w;x++){let o=W2(box[0]+(x+.5)/PX,box[3]-(y+.5)/PX,6),t=0,d,i=y*w+x;cand=all.filter(g=>perp(o,g.b)<g.R+.06);if(!cand.length)continue;for(let s=0;s<90&&t<12;s++){d=map(V(o,dir,t));if(d<.004)break;t+=d*.8}if(d>.02||t>=12)continue;const p=V(o,dir,t),g=hit||all[0];D[i]=t;I[i]=g.id;const e=.012,b=map(p),n=nrm([map([p[0]+e,p[1],p[2]])-b,map([p[0],p[1]+e,p[2]])-b,map([p[0],p[1],p[2]+e])-b]);NN.set(n,i*3);
 cand=all.filter(g=>dist(p,g.b)<g.R+.5);let ao=0;for(const q of[.15,.4])ao+=Math.max(0,q-map(V(p,n,q)))/q;let sh=0;const lit=dot(n,Lt)>.02;if(lit)cand=all.filter(g=>{const q=sub(g.b,p),a=dot(q,Lt);return a>-g.R&&dot(q,q)-a*a<(g.R+.05)**2});for(let s=.12,k=0;lit&&cand.length&&k<14&&s<4;k++){const q=map(V(V(p,n,.04),Lt,s));if(q<.015){sh=1;break}s+=Math.max(q,.06)}
 T[i]=.74-.8*Math.max(0,dot(n,Lt))*(sh?.25:1)+ao*.2+g.tone;K[i]=g.curl?len(sub(p,V(g.c,[g.ax[0],g.ax[1],0],.12))):dot(p,g.ax);K2[i]=dot(p,[1,-.6,.5]);SP[i]=g.sp}
process.exit(0)}
let cx0=w,cx1=0,cy0=h,cy1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[y*w+x]<99){cx0=Math.min(cx0,x);cx1=Math.max(cx1,x);cy0=Math.min(cy0,y);cy1=Math.max(cy1,y)}const pd=5;cx0=Math.max(0,cx0-pd);cy0=Math.max(0,cy0-pd);cx1=Math.min(w-1,cx1+pd);cy1=Math.min(h-1,cy1+pd);const cw=cx1-cx0+1,ch=cy1-cy0+1;const px=Buffer.alloc((cw*4+1)*ch),line=(c,s,a)=>{const f=Math.abs(((c/s)%1+1)%1-.5)*2;return Math.min(1,Math.max(0,(a-f)*s*PX*.5+.5))};
const rad=Math.max(1,Math.round(PX/42));
for(let y=cy0;y<=cy1;y++)for(let x=cx0;x<=cx1;x++){const i=y*w+x;let a=D[i]<99?1:0,ink=0,e=0;for(let r=1;r<=rad;r++)for(const[dx,dy]of[[r,0],[-r,0],[0,r],[0,-r],[r*.7|0,r*.7|0],[-r*.7|0,r*.7|0]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if((D[j]<99)!==(a===1))e=2;else if(a&&r<=Math.max(1,rad-1)&&(Math.abs(D[j]-D[i])>.13+.1*r/PX*8||(I[j]!==I[i]&&(NN[i*3]*NN[j*3]+NN[i*3+1]*NN[j*3+1]+NN[i*3+2]*NN[j*3+2])<.86)))e=Math.max(e,1)}
 if(a){const t=T[i],s=Math.max(SP[i],4.6/PX);ink=t>1.4?1:t<.2?0:line(K[i],s,Math.min(.93,(t-.12)*.95));if(t>.66&&t<=1.4)ink=Math.max(ink,line(K2[i],s*1.1,Math.min(.9,(t-.6)*1.1)))}
 if(e){ink=1;a=1}const v=Math.round(250-ink*224),o=(y-cy0)*(cw*4+1)+1+(x-cx0)*4;{const cl=D[i]<99&&groups[I[i]-1]?.col||[250,250,250],q=(v-26)/224;px[o]=26+(cl[0]-26)*q;px[o+1]=26+(cl[1]-26)*q;px[o+2]=26+(cl[2]-26)*q}px[o+3]=a*255}
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return~c>>>0},chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c])},hd=Buffer.alloc(13);hd.writeUInt32BE(cw);hd.writeUInt32BE(ch,4);hd[8]=8;hd[9]=6;
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(px)),chunk('IEND',Buffer.alloc(0))]));console.log(who,cw,ch);
