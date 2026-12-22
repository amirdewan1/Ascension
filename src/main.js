import {foreground,canvas,c,W,H,U,T,frame,orb,gaze,silhouette,aura,glow,disk,line,color,lightning} from './art.js'
import {elements,colors,Moves,palm,mid,dist,recipe} from './moves.js'
import {attack,target} from './combat.js'
import {sfx,toggle} from './audio.js'
const $=s=>document.querySelector(s),video=$('video'),cam=$('#cam'),note=$('#note')
let move=new Moves(),gear=[0,1],ps=[],face,mask=false,shot,targets=[],practice=false,score=0,eyes=true,rec,aim
let worker,stream,live=false,busy=false,last=0,seen=0
const center=()=>({x:W*.5,y:H*.59})
function equip(){
 $('#load').replaceChildren()
 gear.forEach((k,i)=>{
 const b=document.createElement('button');b.style.setProperty('--ink','rgb('+colors[k]+')')
 b.textContent=(i?'R • ':'L • ')+elements[k]+' ↻'
 b.onclick=()=>{gear[i]=(gear[i]+1)%4;equip()};$('#load').append(b)
 })
 const [name,rgb,kind,desc]=recipe(...gear)
 $('h2').textContent=name;$('h2').style.color='rgb('+rgb+')';$('#desc').textContent=desc
}
equip()
function guide(){
 $('#guide').innerHTML=live?'Bring both hands close to merge.<br>Close a fist, then open to fire.<br>Or push both palms after fusion.<br>Open your mouth wide for ½ sec.':'Move mouse to position energy. Click to fire.<br><b>M</b> merge · <b>Space</b> blast · <b>G</b> transform<br>Click each hand above to cycle powers.'
}
guide()
function reset(){score=0;move=new Moves();ps=[];face=null;shot=null;mask=false;targets=[];aim=null;guide()}
function stop(){
 if(rec?.state==='recording')rec.stop()
 worker?.terminate();worker=null;stream?.getTracks().forEach(t=>t.stop());video.srcObject=null
 live=busy=false;cam.disabled=false;cam.textContent='Start camera';note.textContent='Training mode • Camera off';reset()
}
function fail(e){console.error(e);stop();note.textContent=e.name==='NotAllowedError'?'Camera permission denied. Allow access and retry.':'Camera startup failed. Check WebGL and camera availability in desktop Chrome or Edge. '+(e.message||e)}
cam.onclick=async()=>{
 if(worker)return stop()
 try{
 cam.disabled=true;note.textContent='Allow camera access • No microphone needed'
 stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'user'},audio:false})
 video.srcObject=stream;await video.play()
 stream.getVideoTracks()[0].onended=stop
 note.textContent='Loading local hand, face and silhouette models…';cam.disabled=false;cam.textContent='Cancel'
 worker=new Worker(new URL('./tracker.js',import.meta.url))
 worker.onerror=fail
 worker.onmessage=({data:d})=>{
 if(d.error)return fail(d.error)
 if(d==='ready'){live=true;reset();cam.textContent='Stop camera';note.textContent='Keep palms visible and below your face. Keyboard controls also work.';return}
 busy=false
 const project=p=>({x:(1-p.x)*W,y:p.y*H})
 face=d.f?.map(project)
 if(d.mask){silhouette(d.mask);mask=true}
 const hands=d.h.map(a=>palm(a.map(project))).sort((a,b)=>a.x-b.x)
 if(hands.length){
 seen=performance.now()
 ps=hands.map((q,i)=>{const old=ps.length===hands.length&&ps[i];return old?{...q,x:q.x*.68+old.x*.32,y:q.y*.68+old.y*.32}:q})
 }
 }
 worker.postMessage('init')
 }catch(e){fail(e)}
}
window.addEventListener('pagehide',stop)
async function track(){
 if(busy||video.readyState<2)return
 const w=worker;busy=true
 try{
 const frame=await createImageBitmap(video,{resizeWidth:640,resizeHeight:Math.round(video.videoHeight*640/video.videoWidth)})
 if(worker!==w)return frame.close()
 w.postMessage({frame,time:performance.now(),gold:move.gold},[frame])
 }catch(e){if(w===worker)fail(e)}
}
function merge(){
 if(shot)return
 move.merge(T,ps.length===2?mid(...ps):center(),ps[0]?.size||100*U);sfx('merge')
}
function fire(){
 if(shot)return
 const fused=move.fused,p=move.aim||ps[0]||center()
 const [name,rgb,kind]=fused?recipe(...gear):['Pulse',colors[gear[p.x<W/2?0:1]],'bolt']
 shot={name,rgb,kind,p,t:T,power:(move.gold?1.42:1)*(fused?1+Math.min(.5,(T-move.start)*.3):1)}
 move.release(T);sfx('fire')
}
$('#sound').onclick=e=>e.target.textContent=toggle()?'Audio on':'Audio off'
$('#gold').onclick=()=>{move.gold=!move.gold;move.mouth=0;mask=false;if(move.gold)sfx('gold')}
$('#eyes').onclick=e=>e.target.textContent=(eyes=!eyes)?'Eyes on':'Eyes off'
$('#targets').onclick=e=>{practice=!practice;targets=[];score=0;e.target.textContent=practice?'Targets on':'Targets off'}
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#arena').requestFullscreen()
$('#record').onclick=()=>{
 if(rec?.state==='recording')return rec.stop()
 if(!window.MediaRecorder||!MediaRecorder.isTypeSupported('video/webm'))return note.textContent='WebM recording requires Chrome or Edge.'
 const chunks=[],capture=canvas.captureStream(30)
 rec=new MediaRecorder(capture,{mimeType:'video/webm',videoBitsPerSecond:8000000})
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onstop=()=>{
 capture.getTracks().forEach(t=>t.stop())
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));a.download='Ascension.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 $('#record').textContent='● Record'
 }
 rec.start();$('#record').textContent='■ Save clip'
}
onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Space'){e.preventDefault();fire()}
 if(e.code==='KeyM')merge()
 if(e.code==='KeyG')$('#gold').click()
}
canvas.onpointermove=e=>{
 if(live)return
 const b=canvas.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H)
 aim={x:W/2+(e.clientX-b.left-b.width/2)/scale,y:H/2+(e.clientY-b.top-b.height/2)/scale}
}
canvas.onclick=fire
function training(){
 c.fillStyle='#070917';c.fillRect(0,0,W,H)
 glow(W*.52,H*.46,650,'68,45,166',.39)
 for(let i=0;i<260;i++)disk(i*87.69%W,H-(i*231+T*8)%H,1+i%3*.34,'#a4bdff88')
 for(let j=0;j<3;j++){
 c.beginPath();c.moveTo(0,H)
 for(let i=0;i<=80;i++)c.lineTo(i*W/80,H*(.53+j*.086+.075*Math.sin(i*.32+j*12)+.035*Math.sin(i*4+j)))
 c.lineTo(W,H);c.fillStyle=['#242343','#191931','#100f23'][j];c.fill()
 }
 for(let i=-12;i<=12;i++)line(W/2+i*27,H*.72,W/2+i*142,H,'#7965d83d',1)
 for(let i=0;i<12;i++)line(0,H*.72+i*i*1.8,W,H*.72+i*i*1.8,'#7965d83d',1)
 const a=aim||center()
 ps=[-1,1].map(sign=>({x:a.x+sign*W*.21,y:a.y+Math.sin(T*2+sign)*14,size:105}))
 move.aim=a
}
function draw(ms){
 requestAnimationFrame(draw)
 if(ms-last<15)return
 const dt=Math.min(.08,(ms-last)/1000);last=ms
 const w=live?video.videoWidth:1280,h=live?video.videoHeight:720
 if(!w||!h)return
 frame(w,h,ms/1000)
 c.save()
 if(shot&&T-shot.t<.19){c.translate(W/2,H/2);c.scale(1.04,1.04);c.translate(-W/2+Math.sin(T*130)*6,-H/2+Math.sin(T*117)*5)}
 if(live){
 track();c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(video,0,0,W,H);c.restore()
 if(ms-seen>230)ps=[]
 const fused=move.fused,gold=move.gold
 if(move.update(T,dt,face,ps)==='fire')fire()
 if(!fused&&move.fused)sfx('merge')
 if(!gold&&move.gold)sfx('gold')
 }else training()
 if(move.gold){
 const p=face?face[10]:{x:W/2,y:H*.26},size=face?dist(face[234],face[454])*.72:135*U
 aura(p,size,mask)
 if(mask)foreground(video,face?.[10],size)
 }
 if(live&&eyes&&face)gaze(face)
 if(practice&&!targets.length&&!shot)targets=[.5,.2,.8].map((x,i)=>({x:x*W,y:H*(i?.31:.19)}))
 targets.forEach((q,i)=>{if(!q.hit)target(q,i)})
 if(shot){
 if(T-shot.t>=1.1){score+=targets.filter(q=>q.hit).length;targets=targets.filter(q=>!q.hit);shot=null}
 else attack(shot,targets)
 }else if(move.fused){
 const p=move.aim||center(),f=Math.min(1,(T-move.start)*1.75),r=(move.gold?125:94)*U
 if(f<1)for(let i=0;i<2;i++){
 let a=T*8+i*Math.PI
 orb({x:p.x+Math.cos(a)*r*2*(1-f),y:p.y+Math.sin(a)*r*(1-f)},r*(1-f)*.74,colors[gear[i]])
 }
 orb(p,r*(.2+f*.82+.05*Math.sin(T*9)),recipe(...gear)[1],recipe(...gear)[2]==='gravity')
 }else{
 if(ps.length===2&&dist(...ps)<ps[0].size*3.8)lightning(ps[0].x,ps[0].y,ps[1].x,ps[1].y,'182,119,255',50*U)
 ps.forEach((p,i)=>orb(p,Math.max(38*U,Math.min(90*U,p.size*.72))*(move.gold?1.3:1),colors[gear[ps.length===1?+(p.x>W/2):i]]))
 }
 c.restore()
 $('#mode').textContent=(live?'LIVE':'TRAINING')+(move.gold?' / GOLDEN':move.mouth?' / RISING':'')+(practice?' / '+score+' HITS':'')
 $('#readout').textContent=shot?shot.name:move.fused?recipe(...gear)[0]+' • '+Math.min(100,Math.floor((T-move.start)*65))+'%':move.fist?'Open to fire':live&&!ps.length?'Raise your hands':gear.map(k=>elements[k]).join('  +  ')
}
requestAnimationFrame(draw)
