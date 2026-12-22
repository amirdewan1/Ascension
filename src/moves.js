export const elements=['Tide','Ember','Volt','Void']
export const colors=['38,142,255','255,47,60','255,189,25','155,68,255']
const recipes={
 '01':['Violet rupture','168,62,255','beam','A focused beam with a spiralling shock front.'],
 '02':['Storm lance','54,248,255','chain','Forked lightning jumps between targets.'],
 '03':['Event horizon','89,86,255','gravity','A gravity well drags targets into its core.'],
 '12':['Solar barrage','255,108,22','burst','A fan of five burning projectiles.'],
 '13':['Crimson rift','255,32,152','slash','Crossed energy blades tear across the stage.'],
 '23':['Starfall','255,216,99','rain','A volley of falling stars strikes from above.']
}
export function recipe(a,b){return recipes[[a,b].sort().join('')]||[elements[a]+' nova',colors[a],'nova','A radial shockwave that hits every target.']}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
export function palm(hand){
 const p=mid(hand[0],hand[9]),size=dist(hand[5],hand[17])
 const extended=[8,12,16,20].filter(i=>dist(hand[i],hand[0])>dist(hand[i-2],hand[0])*1.13).length
 return {...p,size,open:extended>=3,closed:extended===0}
}
export class Moves{
 fused=false;gold=false;hold=0;cool=0;mouth=0
 update(t,dt,face,ps){
 const ratio=face?dist(face[13],face[14])/Math.max(1,dist(face[61],face[291])):0
 this.mouth=ratio>.5?Math.min(.6,this.mouth+dt):0
 if(this.mouth>=.55&&!this.gold)this.gold=true
 if(t<this.cool)return
 if(ps.length===2){
 const [a,b]=ps,s=(a.size+b.size)/2
 if(dist(a,b)<s*2.55&&!this.fused){
 this.hold+=dt
 if(this.hold>.16)this.merge(t,mid(a,b),s)
 }else this.hold=0
 }else this.hold=0
 if(!ps.length){this.fist=false;return}
 this.aim=ps.length===2?mid(...ps):ps[0]
 const p=ps[0]
 if(ps.some(q=>q.closed))this.fist=true
 if(this.fist&&ps.every(q=>q.open))return 'fire'
 if(this.fused&&t-this.start>.42&&ps.length===2&&ps.every(q=>q.open)&&Math.min(p.size,ps[1].size)>this.base*1.28)return 'fire'
 }
 merge(t,p,size){this.fused=true;this.start=t;this.base=size;this.aim=p;this.fist=false;this.hold=0}
 release(t){this.fused=false;this.fist=false;this.cool=t+.9;this.hold=0}
}
