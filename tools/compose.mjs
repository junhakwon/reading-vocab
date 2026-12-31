// Adds a white rim to each figure, saves them as webp, and places them in the seamless tile.
import {spawn} from 'child_process';import fs from 'fs';const S=process.argv[2],zz=ms=>new Promise(r=>setTimeout(r,ms)),b=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(S+'/art/'+f).toString('base64');
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9395','--user-data-dir='+S+'/prof'+Date.now(),'--no-first-run','about:blank'],{stdio:'ignore'});setTimeout(()=>{console.log('TIMEOUT');ch.kill();process.exit(1)},50000);
let t;for(let i=0;i<50&&!t;i++){await zz(200);try{t=(await(await fetch('http://127.0.0.1:9395/json')).json()).find(t=>t.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const P={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)P[d.id](d.result)};const c=(m,p={})=>new Promise(r=>{P[++id]=r;ws.send(JSON.stringify({id,method:m,params:p}))});
const js=`(async()=>{const L=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});const A=await L(${JSON.stringify(b('angelL.png','png'))}),D=await L(${JSON.stringify(b('devilL.png','png'))}),H=await L(${JSON.stringify(b('heraldL.png','png'))}),T=await L(${JSON.stringify(b('tile.webp','webp'))});
const C=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d');g.imageSmoothingQuality='high';return[a,g]};
const rim=(im,r,flip)=>{const[s,q]=C(im.width+r*2,im.height+r*2);q.drawImage(im,r,r);q.globalCompositeOperation='source-in';q.fillStyle='#fafafa';q.fillRect(0,0,9999,9999);const[a,g]=C(s.width,s.height);if(flip){g.translate(a.width,0);g.scale(-1,1)}for(let i=0;i<20;i++)g.drawImage(s,Math.cos(i*Math.PI/10)*r*.8,Math.sin(i*Math.PI/10)*r*.8);g.drawImage(im,r,r);return a};
const a=rim(A,7),d=rim(D,7,true),h=rim(H,7),hf=rim(H,7,true),W=T.width,Q=T.height,[tc,g]=C(W,Q);g.drawImage(T,0,0);
const put=(im,x,y,s,r=0)=>{for(const i of[-W,0,W])for(const j of[-Q,0,Q]){g.save();g.translate(x+i,y+j);g.rotate(r);g.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);g.restore()}};
// the pair, back to back
const s=.44;put(a,1690,545,s);put(d,1690+a.width*s*.5+d.width*s*.5-120,545,s);
put(h,1090,990,.5,-.1);put(hf,1330,120,.36,.15);put(h,330,560,.34,-.35);
const w=(c,q)=>c.toDataURL('image/webp',q);const[pv,pg]=C(1500,866);pg.drawImage(tc,0,0,1500,866);return[w(a,.7),w(d,.7),w(h,.7),w(tc,.6),pv.toDataURL('image/png')]})()`;
const r=(await c('Runtime.evaluate',{expression:js,awaitPromise:true,returnByValue:true}));if(!r.result.value){console.log(JSON.stringify(r).slice(0,500));process.exit(1)}
['angel.webp','devil.webp','herald.webp','tile2.webp','tp2.png'].forEach((f,i)=>{fs.writeFileSync(S+'/art/'+f,Buffer.from(r.result.value[i].split(',')[1],'base64'));console.log(f,fs.statSync(S+'/art/'+f).size)});await c('Browser.close');process.exit(0)
