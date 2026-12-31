// Bends one seamless drawing (tile.webp, made by tools/tile.html) into a double whirlpool: w = log((z-a)/(z-b)).
// The map keeps every angle, so the architecture stays undistorted up close while it shrinks forever into each centre.
(()=>{
const cv=document.createElement('canvas');cv.id='bg';cv.setAttribute('aria-hidden','true');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});if(!gl)return;  // no fast graphics: keep the still picture
const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 A,B,O,C,P;uniform float H;out vec4 o;
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
float ink(vec2 z){
  vec2 a=z-A,b=z-B;float la=max(length(a),1e-3),lb=max(length(b),1e-3);
  vec2 w=vec2(log(la/lb),atan(a.y,a.x)-atan(b.y,b.x));
  float px=length(A-B)/(la*lb)*length(C)*float(textureSize(T,0).x)/P.x; // texels per pixel
  vec2 t=mul(w,C)/P+O;
  float v=textureLod(T,vec2(t.x,-t.y),log2(px)-.9).r;
  return mix(.09,v,smoothstep(4.,60.,min(la,lb))); // the bottomless middle
}
void main(){vec2 z=vec2(gl_FragCoord.x,gl_FragCoord.y);
  float v=(ink(z+vec2(-.125,-.375))+ink(z+vec2(.375,-.125))+ink(z+vec2(.125,.375))+ink(z+vec2(-.375,.125)))*.25;
  o=vec4(vec3(v),1.);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error('[bg]',gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),uA=U('A'),uB=U('B'),uO=U('O');
// One full turn around a centre must cross a whole number of tiles: 2*pi*i*c = (M*width, N*height).
const PW=48*Math.SQRT2,PH=96/Math.sqrt(6),M=1,N=1,cx=N*PH/(2*Math.PI),cy=-M*PW/(2*Math.PI);
gl.uniform2f(U('C'),cx,cy);gl.uniform2f(U('P'),PW,PH);
let ready=false,off=.13,boost=0,last=0,raf=0,lastDraw=0;
const still=matchMedia('(prefers-reduced-motion:reduce)'),wide=matchMedia('(min-width:760px)');
let paused=false;try{paused=localStorage.getItem('readingvocab.still')==='1'}catch{}
function size(){
  const w=innerWidth,h=wide.matches?innerHeight:Math.max(innerHeight,cv.clientHeight),d=Math.min(devicePixelRatio||1,wide.matches?1.5:2);
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);
  const g=Math.max(0,(w-720)/2),at=(u,x,y)=>gl.uniform2f(u,x*d,(h-y)*d);
  if(wide.matches){at(uA,g*.52,h*.36);at(uB,w-g*.5,h*.62)}else{at(uA,w*.12,h*.2);at(uB,w*.6,h*.76)}
  draw();
}
function draw(){if(!ready)return;gl.uniform2f(uO,(off*cx/PW*4)%1,(off*cy/PH*4)%1);gl.drawArrays(gl.TRIANGLES,0,3)}
// on phones it only drifts while the open view at the end of the page is on screen (saves battery)
const inView=()=>wide.matches||scrollY+innerHeight>document.documentElement.scrollHeight-innerHeight*.45;
const drifting=()=>inView()&&!paused&&!still.matches;
function tick(t){
  raf=0;if(document.hidden||!ready)return;
  if(t-lastDraw>30){const dt=Math.min(.1,(t-(last||t))/1000);last=t;lastDraw=t;off+=dt*((drifting()?.006:0)+boost);boost*=Math.exp(-dt*1.6);if(boost<.002)boost=0;draw()}
  if(drifting()||boost)raf=requestAnimationFrame(tick);else last=0;
}
const wake=()=>{if(!raf&&ready){last=0;raf=requestAnimationFrame(tick)}};
const fig=(id,after)=>{const i=new Image();i.id=id;i.className='fig';i.alt='';i.src=id+'.webp';if(after)i.onload=after;return i};
let herald=null;
function fly(){ // in from the left, above the angel, behind the page, out at the upper right
  if(!herald||herald.isConnected)return;
  const w=innerWidth,h=innerHeight,s=Math.min(380,Math.max(200,w*.24)),p=(x,y,r)=>({transform:`translate(${x}px,${y}px) rotate(${r}deg)`});
  document.body.append(herald);
  const a=herald.animate([p(-s,h*.3,-2),p(w*.06,h*.16,-10),p(w*.4,h*.24,3),p(w*.76,h*.1,-8),p(w+20,-s*.4,-18)],{duration:wide.matches?5200:3800,easing:'linear'});
  a.onfinish=a.oncancel=()=>herald.remove();
}
window.BG={
  surge(){if(!paused&&!still.matches){boost=.3;wake();fly()}},
  get paused(){return paused},
  toggle(){paused=!paused;boost=0;try{localStorage.setItem('readingvocab.still',paused?'1':'0')}catch{}wake()},
};
const im=new Image();im.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  ready=true;document.body.prepend(cv,fig('angel'),fig('devil'));herald=fig('herald');document.documentElement.classList.add('gl');size();wake();
  const b=document.getElementById('still'),name=()=>b.textContent=paused?'Play background':'Pause background';
  if(b){b.hidden=false;name();b.onclick=()=>{BG.toggle();name()}}
};im.src='tile.webp';
addEventListener('resize',size);addEventListener('scroll',()=>{if(!wide.matches&&drifting())wake()},{passive:true});document.addEventListener('visibilitychange',wake);still.addEventListener('change',wake);
cv.addEventListener('webglcontextlost',()=>{ready=false;document.documentElement.classList.remove('gl');herald=null;document.querySelectorAll('.fig').forEach(f=>f.remove());cv.remove()});
})();
