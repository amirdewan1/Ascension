export const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
export let W=1280,H=720,U=1,T=0
export function frame(w,h,t){W=w;H=h;U=Math.min(w,h)/720;T=t;if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}}
const tau=Math.PI*2,dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),project=p=>({x:(1-p.x)*W,y:p.y*H}),mix=(p,q,k)=>({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,size:q.size})
const red='255,32,68',blue='20,124,255',violet='152,49,255',white='255,255,255',color=(rgb,a)=>'rgba('+rgb+','+a+')'
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function glow(x,y,r,rgb,a){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 for(const [k,v] of [[0,1],[.22,.58],[.55,.18],[1,0]])g.addColorStop(k,color(rgb,a*v))
 disk(x,y,r,g)
}
function line(x,y,X,Y,col,width){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function iris(p,preview=false){
 c.save();c.translate(p.x,p.y);c.scale(p.r,p.r)
 disk(0,0,1.06,'#190514');disk(0,0,.94,'#ad002e');glow(0,.32,1.1,red,1)
 c.rotate(T*.92)
 for(let i=0;i<5;i++){
 c.rotate(tau/5);c.fillStyle='#200519';c.beginPath();c.moveTo(.15,0);c.quadraticCurveTo(.52,-.42,.91,.05);c.quadraticCurveTo(.47,-.13,.32,.25);c.fill()
 }
 disk(0,0,.29,'#110518');disk(0,0,.09,'#ff5d79');c.rotate(-T*.92);disk(-.32,-.4,.135,'#ffffffdb');c.restore()
}
function gaze(face){
 for(const [id,lids] of [[468,[33,160,159,158,133,153,145,144]],[473,[362,385,386,387,263,373,374,380]]]){
 const a=lids.map(i=>identity(face[i])),p=identity(face[id]);p.r=dist(identity(face[id+1]),identity(face[id+3]))/2
 if(dist(a[2],a[6])<p.r*.46||p.r<2)continue
 c.save();c.beginPath();a.forEach(q=>c.lineTo(q.x,q.y));c.closePath();c.clip();iris(p);c.restore();glow(p.x,p.y,p.r*3,red,.22)
 }
}
function lightning(x,y,X,Y,rgb,k){
 c.beginPath();c.moveTo(x,y)
 for(let i=1;i<14;i++){let f=i/14,j=Math.sin(f*3.14)*k;c.lineTo(x+(X-x)*f+(Math.random()-.5)*j,y+(Y-y)*f+(Math.random()-.5)*j)}
 c.lineTo(X,Y)
 for(const [w,col] of [[8,color(rgb,.25)],[3,color(rgb,.9)],[1,'#fff']]){c.strokeStyle=col;c.lineWidth=w*U;c.stroke()}
}

const identity=p=>p
export {disk,line,glow,color,lightning,gaze,iris,tau,white}
// Turbulent plasma in polar coordinates. Cache the noise table, sample it at multiple scales.
const noise=Float32Array.from({length:65536},()=>Math.random())
function field(x,y){
 const a=Math.floor(x),b=Math.floor(y),i=(a&255)+((b&255)<<8),j=(i+256)&65535
 x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y)
 return (noise[i]*(1-x)+noise[(i+1)&65535]*x)*(1-y)+(noise[j]*(1-x)+noise[(j+1)&65535]*x)*y
}
const tex=document.createElement('canvas'),g=tex.getContext('2d')
tex.width=tex.height=160
const pix=g.createImageData(160,160),polar=[]
for(let y=-80;y<80;y++)for(let x=-80;x<80;x++)polar.push([Math.hypot(x,y)/53,Math.atan2(y,x)])
export function orb(p,r,rgb,voidCore=false){
 const channels=rgb.split(',').map(Number)
 let i=0
 for(const [d,a] of polar){
 const u=a+T*2+d*3,v=Math.cos(u)*d,w=Math.sin(u)*d
 const f=field(v*4+T,w*4)*.56+field(v*10,w*10-T*3)*.3+field(v*24+T,w*24)*.14
 const rim=Math.abs(d-.77-(f-.5)*.49)
 const power=Math.min(3,.038/(rim+.013)+Math.max(0,1-d)*f*2.7+.025/(Math.abs(f-.55)+.028))
 for(let k=0;k<3;k++)pix.data[i++]=channels[k]*power+Math.max(0,power-1.28)*205
 pix.data[i++]=255*Math.min(1,Math.max(0,(1.32-d)*2.4))*Math.min(1,power)
 }
 g.putImageData(pix,0,0)
 c.save();c.translate(p.x,p.y);c.globalCompositeOperation='lighter'
 glow(0,0,r*3.7,rgb,.65)
 c.drawImage(tex,-1.5*r,-1.5*r,3*r,3*r)
 for(let j=0;j<95;j++){
 const a=j*2.4+T*(1+j%3),d=r*(.8+((j*.163+T*.79)%1)**2*1.53)
 const x=Math.cos(a)*d,y=Math.sin(a)*d
 line(x,y,x-y*.048,y+x*.048,color(j%3?rgb:white,.78),r*.019)
 }
 for(let j=0;j<5;j++){
 c.rotate(1.25);c.beginPath();c.ellipse(0,0,r*(1.14+j*.07),r*(.3+.24*Math.sin(T+j)),T*1.2,T*3,T*3+4.5);c.strokeStyle=color(j%2?white:rgb,.7);c.lineWidth=r*.018;c.stroke()
 }
 if(voidCore){c.globalCompositeOperation='source-over';disk(0,0,r*.56,'#060311')}
 else glow(0,0,r*.62,white,.84)
 c.scale(1,.025);glow(0,0,r*3,white,.8);c.restore()
}
const mask=document.createElement('canvas'),m=mask.getContext('2d')
export function silhouette(data){
 mask.width=data.w;mask.height=data.h
 const img=m.createImageData(data.w,data.h)
 data.p.forEach((v,i)=>{img.data[i*4]=255;img.data[i*4+1]=207;img.data[i*4+2]=32;img.data[i*4+3]=255*Math.min(1,Math.max(0,(v-.32)*3))})
 m.putImageData(img,0,0)
}
export function aura(p,size,hasMask){
 c.save();c.globalCompositeOperation='lighter'
 if(hasMask){
 c.save();c.translate(W,0);c.scale(-1,1)
 for(const blur of [15,52]){
 c.filter='blur('+blur*U+'px)';c.globalAlpha=.51;c.drawImage(mask,0,0,W,H)
 }
 c.restore()
 }
 const gold='255,174,12'
 for(let i=0;i<160;i++){
 let f=(T*(.65+i%7*.05)+i*.618)%1,x=p.x+Math.sin(i*135)*size*(2.3-f),y=H-f*H
 line(x,y,x+Math.sin(i+T*6)*4*U,y-f*f*55*U,color(i%4?gold:white,1-f),U*(i%4+1))
 }
 for(let i=0;i<52;i++){
 const side=i%2?1:-1,x=p.x+side*size*(.72+field(i,T*3)*1.54),y=H-(H-p.y)*i/63,h=size*(.4+field(i*16,T*6)*2)
 const grad=c.createLinearGradient(x,y,x,y-h)
 grad.addColorStop(0,color(gold,0));grad.addColorStop(.57,color(gold,.29));grad.addColorStop(1,color(white,.8))
 c.fillStyle=grad;c.beginPath();c.moveTo(x-size*.27,y);c.quadraticCurveTo(x+size*.11,y-h*.46,x+side*size*.18,y-h);c.lineTo(x+size*.24,y);c.fill()
 }
 if(Math.sin(T*17)>.48)lightning(p.x-size,p.y,p.x-size*1.6,H,'63,191,255',size*.8)
 c.restore()
}
const cut=document.createElement('canvas'),ctx=cut.getContext('2d')
export function foreground(video,p,size){
 if(cut.width!==W||cut.height!==H){cut.width=W;cut.height=H}
 ctx.globalCompositeOperation='source-over';ctx.drawImage(video,0,0,W,H)
 ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0,W,H)
 c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(cut,0,0);c.restore()
 // Crown of tapered flame blades anchored at the forehead.
 if(!p)return
 c.save();c.translate(p.x,p.y);c.scale(size,size)
 c.globalCompositeOperation='lighter'
 for(let i=-6;i<=6;i++){
 const x=i*.105,y=x*x*.7,h=(1.2-Math.abs(x))*(.85+.13*Math.sin(i*12+T*8))
 const grad=c.createLinearGradient(x,y,x,y-h)
 grad.addColorStop(0,'#ff970000');grad.addColorStop(.45,'#ff9700a0');grad.addColorStop(1,'#fffbc4')
 c.fillStyle=grad;c.beginPath();c.moveTo(x-.19,y);c.quadraticCurveTo(x-.04,y-h*.45,x*1.65+.09*Math.sin(i),y-h);c.quadraticCurveTo(x+.22,y-h*.33,x+.16,y);c.fill()
 }
 c.restore()
}
