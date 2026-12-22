import {c,W,H,U,T,white,color,glow,disk,line,lightning,orb,tau} from './art.js'
export function target(p,i){
 c.save();c.translate(p.x,p.y);c.rotate(T+i);glow(0,0,55*U,'255,45,86',.53)
 for(let j=0;j<4;j++){c.rotate(tau/4);c.beginPath();c.arc(0,0,28*U,0,1.23);c.strokeStyle='#ff9eb1';c.lineWidth=3*U;c.stroke()}
 disk(0,0,7*U,'white');c.restore()
}
function ray(a,b,rgb,w){
 for(const [k,alpha] of [[2,.09],[1.5,.2],[1,.64],[.61,1],[.27,1]])
 line(a.x,a.y,b.x,b.y,color(k<.7?white:rgb,alpha),w*k)
 for(let i=0;i<2;i++)lightning(a.x,a.y,b.x,b.y,rgb,w*2)
}
export function attack(s,targets){
 const {p,rgb,kind,power}=s,t=(T-s.t)/1.1,r=U*power
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,(1-t)*4)
 const center={x:W/2,y:H*.18},end=targets[0]||center
 const hits=[]
 function hit(q){if(!hits.includes(q))hits.push(q)}
 function ball(a,b,f,size){
 const q={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
 ray({x:q.x-(b.x-a.x)*.23,y:q.y-(b.y-a.y)*.23},q,rgb,size*.65)
 glow(q.x,q.y,size*2.8,rgb,.95);disk(q.x,q.y,size*.62,'white')
 }
 if(kind==='chain'){
 let a=p
 for(const [i,b] of (targets.length?targets:[center,{x:W*.18,y:H*.3},{x:W*.85,y:H*.46}]).entries()){
 if(t>i*.13){ray(a,b,rgb,12*r);glow(b.x,b.y,120*r,rgb,.95);hit(b)}a=b
 }
 }else if(kind==='gravity'){
 const d=145*r*Math.sin(t*Math.PI)
 orb(center,d,rgb,true)
 for(const q of targets){q.x+=(center.x-q.x)*.13;q.y+=(center.y-q.y)*.13;if(t>.56)hit(q)}
 }else if(kind==='slash'){
 for(const k of [-1,1]){
 const f=Math.min(1,t*4-(k===1?.65:0))
 if(f>0)ray({x:0,y:H*(.5+k*.4)},{x:W*f,y:H*(.5+k*(.4-.8*f))},rgb,28*r)
 }
 if(t>.37)targets.forEach(hit)
 }else if(kind==='burst'||kind==='rain'){
 for(let i=0;i<5;i++){
 const b=targets[i]||{x:W*(i+.5)/5,y:H*(kind==='rain'?.8:.15)}
 const f=(t-i*.065)*2.2
 if(f>0&&f<1.3)ball(kind==='rain'?{x:b.x-W*.15,y:-80}:p,b,f,27*r)
 if(f>=1)hit(b)
 }
 }else if(kind==='nova'){
 orb(p,Math.max(1,t*390*r),rgb)
 targets.forEach(q=>{if(Math.hypot(q.x-p.x,q.y-p.y)<t*W)hit(q)})
 }else{
 const q={x:p.x+(end.x-p.x)*Math.min(1,t*5),y:p.y+(end.y-p.y)*Math.min(1,t*5)}
 const width=(kind==='bolt'?34:91)*r
 ray(p,q,rgb,width)
 orb(q,width*(.7+t*.7),rgb)
 if(t>.2)hit(end)
 }
 for(let i=0;i<64;i++){
 const a=i*2.4,d=((i*.116+t*1.9)%1)*W*.75
 line(p.x+d*Math.cos(a),p.y+d*Math.sin(a),p.x+1.2*d*Math.cos(a),p.y+1.2*d*Math.sin(a),color(rgb,.47),U*2)
 }
 for(const q of hits){
 if(!targets.includes(q))continue
 q.hit=true
 glow(q.x,q.y,95*r,rgb,.65)
 for(let i=0;i<25;i++){
 let a=i*2.4,d=r*(i%7+1)*t*27
 line(q.x+d*Math.cos(a),q.y+d*Math.sin(a),q.x+d*1.19*Math.cos(a),q.y+d*1.19*Math.sin(a),color(white,.9),U*2)
 }
 }
 c.restore()
}
