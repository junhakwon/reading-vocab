// Bends one seamless drawing (tile.webp, made by tools/tile.html) into a double whirlpool: w = log((z-a)/(z-b)).
// The map keeps every angle, so the architecture stays undistorted up close while it shrinks forever into each centre.
// Each centre is the pupil of an eye: gold on the angel's side, blood red on the devil's. The eyes follow the reader.
(()=>{
const cv=document.createElement('canvas');cv.id='bg';cv.setAttribute('aria-hidden','true');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});if(!gl)return;  // no fast graphics: keep the still picture
const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 A,B,EA,EB,O,C,P;uniform float H,R,L,G,K,Q,F;out vec4 o;
// A,B pupils  EA,EB eye sockets  R eye radius  L lid opening  G clock  K shock age  Q shock strength  F fire height
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ln(float c,float w){float d=max(fwidth(c),1e-4),f=abs(fract(c)-.5)*2.;return clamp((f-(1.-w))/(d*2.)+.5,0.,1.);} // engraved line: 1 on ink
float ink(vec2 z){
  vec2 a=z-A,b=z-B;float la=max(length(a),1e-3),lb=max(length(b),1e-3);
  vec2 w=vec2(log(la/lb),atan(a.y,a.x)-atan(b.y,b.x));
  float px=length(A-B)/(la*lb)*length(C)*float(textureSize(T,0).x)/P.x;
  vec2 t=mul(w,C)/P+O;
  return textureLod(T,vec2(t.x,-t.y),log2(px)-.9).r;
}
// paints an eye over the world. c socket, p pupil, hell 0/1
vec4 eye(vec2 z,vec2 c,vec2 p,float hell){
  vec2 q=(z-c)/R;q.y+=.10*q.x*(hell>.5?1.:-1.); // the brows slant toward the page
  float ax=abs(q.x),arch=1.-pow(min(ax,1.),2.2),up=.60*arch*L,dn=.42*arch*mix(.35,1.,L);
  float lim=q.y>0.?up:dn,e=ax<1.?abs(q.y)/max(lim,.004):9.;
  float d=ax<1.?(abs(q.y)-lim):length(vec2(ax-1.,q.y)); // signed distance-ish to the lid
  float r=length(z-p)/R,an=atan(z.y-p.y,z.x-p.x);
  vec3 lite=hell>.5?vec3(1.,.93,.88):vec3(1.,.985,.94),dark=vec3(.055,.04,.05);
  vec3 hue=hell>.5?vec3(.86,.09,.06):vec3(1.,.74,.22);
  if(d<0.){
    float ir=.43;vec3 col=lite;
    float shade=smoothstep(.55,1.,e)*.75+ax*.25; // the ball turns away at the rim
    col=mix(col,dark,ln(q.y/(.22+.5*arch)*13.,shade*.7));
    float v=ns(vec2(an*5.,r*2.))*.12+an; // veins, thicker in the red eye
    float ve=smoothstep(.965-.02*hell,1.,sin(v*13.+sin(r*16.)*.6))*smoothstep(ir,1.,r);col=mix(col,vec3(.75,.05,.05),ve*mix(.45,.95,hell));
    if(r<ir){
      float pr=hell>.5?length((z-p)/R*vec2(3.1,.95)):r*1.; // round pupil, or a slit
      float rad=ln(an*mix(46.,38.,hell)/6.2831853+ns(vec2(an*8.,r*9.))*.5,.25+.55*smoothstep(.16,ir,r));
      col=mix(hue*(1.15-.5*r/ir),dark,rad*.85);
      col=mix(col,hue*1.35,smoothstep(.09,.0,abs(r-.27+.03*sin(an*24.+G)))*.55);
      col=mix(col,dark,smoothstep(ir-.045,ir-.02,r));
      float pu=mix(.21,.33,hell);
      if(pr<pu){float w=ink(z);col=mix(dark*.5,hue*1.1,smoothstep(.25,.95,w)*smoothstep(.0,.12,pr)*.85);} // the endless world falls into the pupil
      col=mix(col,dark,smoothstep(.02,.0,abs(pr-pu))*.9);
    }
    float gl=length((z-p)/R-vec2(-.13,.16));col=mix(col,vec3(1.),smoothstep(.065,.05,gl));
    col*=mix(.5,1.,smoothstep(.0,-.10,d-(q.y>0.?0.:-.06))); // shadow under the lid
    return vec4(col,1.);
  }
  // engraved lids folding outward, then torn away into the world
  float f=.34+.05*sin(q.x*9.+c.x);float tear=d+ns(q*7.)*.13;
  if(tear<f){vec3 col=mix(lite*mix(vec3(1.,.93,.74),vec3(.9,.36,.3),hell),dark,ln(d*mix(17.,19.,hell)+.5*ns(q*3.),.28+.5*smoothstep(.0,f,d)));
    col=mix(col,dark,smoothstep(.035,.02,d));return vec4(col,smoothstep(f,f-.03,tear));}
  return vec4(0.);
}
void main(){vec2 z=gl_FragCoord.xy;
  // a shock ring runs out of both eyes
  float da=length(z-EA),db=length(z-EB),ra=K*R*7.,wa=(da-ra)/(R*.35),wb=(db-ra)/(R*.35);
  float sa=exp(-wa*wa)*Q,sb=exp(-wb*wb)*Q;vec2 y=z+normalize(z-EA+.01)*sa*R*.22+normalize(z-EB+.01)*sb*R*.22;
  float v=(ink(y+vec2(-.125,-.375))+ink(y+vec2(.375,-.125))+ink(y+vec2(.125,.375))+ink(y+vec2(-.375,.125)))*.25;
  float hell=smoothstep(-.7,.7,log(length(z-EA)/length(z-EB)));
  // heaven: beams of light out of the gold eye
  float an=atan(z.y-EA.y,z.x-EA.x),beam=smoothstep(.25,.9,sin(an*9.+G*.25)*.6+sin(an*5.-G*.17)*.4);
  float hv=(1.-hell)*beam*smoothstep(R*7.,R*.8,da);v=mix(v,max(v,1.-.55*ln(an*60./6.2831853*2.,.35)),hv*.8);
  vec3 heaven=mix(vec3(.10,.07,.03),vec3(1.,.975,.90),v);heaven=mix(heaven,heaven*vec3(1.,.86,.52),hv*.85);heaven+=vec3(.42,.27,.03)*exp(-da/(R*1.1))*(1.-hell)*v;
  vec3 inferno=v<.5?mix(vec3(.05,.0,.01),vec3(.62,.06,.04),v*2.):mix(vec3(.62,.06,.04),vec3(1.,.90,.84),v*2.-1.);
  inferno=mix(inferno,vec3(.75,.05,.03)*(.35+v),exp(-db/(R*2.2))*.75);
  vec3 col=mix(heaven,inferno,hell);
  // hell: engraved tongues of fire climbing from below
  vec2 u=z/R;float t=G*1.1;u.x+=(ns(vec2(u.x*1.3,u.y*1.1-t*.9))-.5)*.55*u.y*.6+sin(u.y*2.3-t*2.+u.x)*.07;
  float n1=ns(vec2(u.x*3.6,u.y*.55-t*.75)),n2=ns(vec2(u.x*8.5+4.,u.y*1.1-t*1.5)),fl=1.-abs(n1*2.-1.)*.75-abs(n2*2.-1.)*.3; // ridges stretched into tongues
  float fi=(fl*1.25-.22-z.y/F*1.25)*hell;
  if(fi>.0&&hell>.02){float s=clamp(fi*1.15,0.,1.);vec3 fc=mix(vec3(.55,.02,.02),mix(vec3(.95,.22,.05),vec3(1.,.80,.32),smoothstep(.35,.9,s)),smoothstep(.02,.4,s));
    fc=mix(fc,vec3(.09,.0,.01),ln(fi*7.,.40-.22*s));fc=mix(vec3(.05,0,0),fc,smoothstep(.0,.03,fi));col=mix(col,fc,smoothstep(.0,.012,fi)*hell);}
  vec4 e=eye(z,EA,A,0.);col=mix(col,e.rgb,e.a);e=eye(z,EB,B,1.);col=mix(col,e.rgb,e.a);
  col+=vec3(1.,.78,.35)*sa*.45*(1.-hell)+vec3(1.,.18,.08)*sb*.5*hell;
  o=vec4(col,1.);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error('[bg]',gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),uA=U('A'),uB=U('B'),uO=U('O'),uEA=U('EA'),uEB=U('EB'),uR=U('R'),uL=U('L'),uG=U('G'),uK=U('K'),uQ=U('Q'),uF=U('F');
// One full turn around a centre must cross a whole number of tiles: 2*pi*i*c = (M*width, N*height).
const PW=48*Math.SQRT2,PH=96/Math.sqrt(6),M=1,N=1,cx=N*PH/(2*Math.PI),cy=-M*PW/(2*Math.PI);
gl.uniform2f(U('C'),cx,cy);gl.uniform2f(U('P'),PW,PH);
let quality=1,slow=0,ready=false,off=.13,boost=0,last=0,raf=0,lastDraw=0,clock=3,shock=9,power=0,lid=1,blinkAt=6,wide_=1,dpr=1;
const eyes={a:[0,0],b:[0,0],r:100},gaze={x:0,y:0,tx:0,ty:0,until:0};
const still=matchMedia('(prefers-reduced-motion:reduce)'),wide=matchMedia('(min-width:760px)');
let paused=false;try{paused=localStorage.getItem('readingvocab.still')==='1'}catch{}
function size(){
  const w=innerWidth,h=wide.matches?innerHeight:Math.max(innerHeight,cv.clientHeight),d=Math.min(devicePixelRatio||1,wide.matches?1.5:2)*quality;
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);
  const g=Math.max(0,(w-720)/2);dpr=d;
  if(wide.matches){eyes.r=Math.max(60,Math.min(170,g*.36));eyes.a=[g*.5,h*.3];eyes.b=[w-g*.5,h*.3]}else{eyes.r=w*.33;eyes.a=[w*.1,h*.16];eyes.b=[w*.5,h*.64]}
  gl.uniform2f(uEA,eyes.a[0]*d,(h-eyes.a[1])*d);gl.uniform2f(uEB,eyes.b[0]*d,(h-eyes.b[1])*d);gl.uniform1f(uR,eyes.r*d);gl.uniform1f(uF,h*d*(wide.matches?.8:.55));
  draw();
}
function draw(){
  if(!ready)return;const h=cv.height/dpr;
  for(const[u,e]of[[uA,eyes.a],[uB,eyes.b]]){ // both pupils aim at the same point
    let x=gaze.x-e[0],y=gaze.y-e[1];const l=Math.hypot(x,y)||1,m=Math.min(1,l/(eyes.r*3));gl.uniform2f(u,(e[0]+x/l*m*eyes.r*.38)*dpr,(h-e[1]-y/l*m*eyes.r*.13)*dpr)}
  gl.uniform1f(uL,lid);gl.uniform1f(uG,clock);gl.uniform1f(uK,shock);gl.uniform1f(uQ,power*Math.max(0,1-shock/1.6));
  gl.uniform2f(uO,(off*cx/PW*4)%1,(off*cy/PH*4)%1);gl.drawArrays(gl.TRIANGLES,0,3);
}
const look=(x,y,ms=2500)=>{gaze.tx=x;gaze.ty=y;gaze.until=performance.now()+ms};
// on phones it only drifts while the open view at the end of the page is on screen (saves battery)
const inView=()=>wide.matches||scrollY+innerHeight>document.documentElement.scrollHeight-innerHeight*.45;
const drifting=()=>inView()&&!paused&&!still.matches;
function tick(t){
  raf=0;if(document.hidden||!ready)return;
  if(t-lastDraw>(boost||shock<1.6?14:30)){
    // a device that cannot keep up gets a lighter picture
    if(last&&t-last>48){if(++slow>20&&quality>.4){quality*=.75;slow=0;size()}}else if(slow)slow-=.5;
    const dt=Math.min(.1,(t-(last||t))/1000);last=t;lastDraw=t;clock=(clock+dt*(1+boost*5))%3600;shock+=dt;
    off+=dt*((drifting()?.009:0)+boost);boost*=Math.exp(-dt*1.5);if(Math.abs(boost)<.002)boost=0;
    if(t>gaze.until){const w=innerWidth,h=innerHeight,k=Math.floor(clock/2.7);gaze.tx=w*(.5+.42*Math.sin(k*2.4));gaze.ty=h*(.5+.4*Math.sin(k*1.7+1))}
    const s=1-Math.exp(-dt*9);gaze.x+=(gaze.tx-gaze.x)*s;gaze.y+=(gaze.ty-gaze.y)*s;
    let b=clock-blinkAt;if(b>.34||b<-20){blinkAt=clock+4+Math.random()*5;b=-1}
    const open=shock<2?1.22:1;lid+=((b>0?Math.abs(b/.17-1):1)*open-lid)*Math.min(1,dt*30);
    draw();
  }
  if(drifting()||boost||shock<2)raf=requestAnimationFrame(tick);else last=0;
}
const wake=()=>{if(!raf&&ready){last=0;raf=requestAnimationFrame(tick)}};
const fig=(id,after)=>{const i=new Image();i.id=id;i.className='fig';i.alt='';i.src=id+'.webp';if(after)i.onload=after;return i};
let herald=null,seraph=null,fiend=null;
function fly(){ // in from the left, above the angel, behind the page, out at the upper right
  if(!herald||herald.isConnected)return;
  const w=innerWidth,h=innerHeight,s=Math.min(380,Math.max(200,w*.24)),p=(x,y,r)=>({transform:`translate(${x}px,${y}px) rotate(${r}deg)`});
  document.body.append(herald);
  const a=herald.animate([p(-s,h*.3,-2),p(w*.06,h*.16,-10),p(w*.4,h*.24,3),p(w*.76,h*.1,-8),p(w+20,-s*.4,-18)],{duration:wide.matches?5200:3800,easing:'linear'});
  a.onfinish=a.oncancel=()=>herald.remove();
}
// the seraph and the fiend charge from both edges and strike the page at the same moment
function battle(){
  if(!herald)return;fly();if(seraph.isConnected)return;
  const w=innerWidth,h=innerHeight,g=(w-720)/2,big=wide.matches&&g>150,s=big?Math.min(620,g*1.25):w*.62,y=big?h*.30:h*.52,reach=big?g+34:w*.56;
  for(const[f,sgn]of[[seraph,1],[fiend,-1]]){
    f.style.width=s+'px';document.body.append(f);
    const x=v=>sgn>0?v-s:w-v,p=(v,yy,r,o)=>({transform:`translate(${x(v)}px,${yy}px) rotate(${r*sgn}deg)`,offset:o,easing:'ease-in-out'});
    const a=f.animate([p(-30,y+h*.28,-24,0),p(reach*.55,y-h*.12,-14,.2),{...p(reach*.42,y-h*.1,-20,.3),easing:'cubic-bezier(.7,0,1,.6)'},p(reach,y,7,.4),p(reach-22,y-6,2,.46),p(reach-4,y+4,5,.52),p(reach-16,y-2,1,.6),p(reach*.7,y-h*.08,-10,.76),p(-30,y-h*.45,-30,1)],{duration:big?4200:3000});
    a.onfinish=a.oncancel=()=>f.remove();
  }
  setTimeout(()=>{if(!seraph)return;shock=0;power=1.5;boost=Math.max(boost,.3);wake();if(big)document.querySelector('.wrap').animate([{transform:'none'},{transform:'translate(3px,1px)'},{transform:'translate(-3px,-1px)'},{transform:'translate(2px,0)'},{transform:'none'}],{duration:260})},big?1680:1200);
}
window.BG={
  surge(){if(!paused&&!still.matches){boost=.42;shock=0;power=1;const r=document.getElementById('q')?.getBoundingClientRect();if(r)look(r.left+r.width/2,r.bottom+140,3200);wake();battle()}},
  get paused(){return paused},
  toggle(){paused=!paused;boost=0;try{localStorage.setItem('readingvocab.still',paused?'1':'0')}catch{}wake()},
};
const im=new Image();im.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  ready=true;document.body.prepend(cv,fig('angel'),fig('devil'));herald=fig('herald');seraph=fig('seraph');fiend=fig('fiend');document.documentElement.classList.add('gl');size();wake();
  const b=document.getElementById('still'),name=()=>b.textContent=paused?'Play background':'Pause background';
  if(b){b.hidden=false;name();b.onclick=()=>{BG.toggle();name()}}
};im.src='tile.webp';
addEventListener('resize',size);
const lively=()=>ready&&!paused&&!still.matches;
addEventListener('pointermove',e=>{if(lively())look(e.clientX,e.clientY)},{passive:true});
// every letter you type makes the world flinch, and the eyes watch the box
document.addEventListener('input',e=>{if(!lively()||e.target.id!=='q')return;const r=e.target.getBoundingClientRect();look(r.left+30+Math.min(r.width-40,e.target.value.length*10),r.top+20);boost=Math.min(.22,boost+.045);if(shock>.5){shock=0;power=.35}wake()});
let sy=scrollY;addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;if(lively()&&wide.matches){boost=Math.max(-.3,Math.min(.3,boost+d*.00035));wake()}},{passive:true});
addEventListener('scroll',()=>{if(!wide.matches&&drifting())wake()},{passive:true});document.addEventListener('visibilitychange',wake);still.addEventListener('change',wake);
cv.addEventListener('webglcontextlost',()=>{ready=false;document.documentElement.classList.remove('gl');herald=seraph=fiend=null;document.querySelectorAll('.fig').forEach(f=>f.remove());cv.remove()});
})();
