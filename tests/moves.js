import assert from 'node:assert/strict'
import {Moves,recipe} from '../src/moves.js'
const gestures=new Moves()
const face=[]
face[61]={x:0,y:0};face[291]={x:100,y:0}
face[13]={x:50,y:0};face[14]={x:50,y:65}
for(let i=0;i<12;i++)gestures.update(i*.05,.05,face,[])
assert(gestures.gold)
const hands=[0,150].map(x=>({x,y:20,size:90,open:true}))
for(let i=0;i<5;i++)gestures.update(1+i*.05,.05,null,hands)
assert(gestures.fused)
assert.equal(gestures.update(2,.05,null,hands),undefined)
assert.equal(gestures.update(2.1,.05,null,hands.map(p=>({...p,size:125}))), 'fire')
gestures.release(2.1)
gestures.update(4,.05,null,[{...hands[0],open:false,closed:true}])
assert.equal(gestures.update(4.2,.05,null,hands.slice(0,1)),'fire')
const attacks=new Set()
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 assert.deepEqual(recipe(i,j),recipe(j,i))
 attacks.add(recipe(i,j)[2])
}
assert.equal(attacks.size,7)
console.log('Gesture and fusion checks passed.')
