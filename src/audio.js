let ctx
export function toggle(){
 ctx??=new AudioContext()
 if(ctx.state==='running'&&toggle.on){ctx.suspend();toggle.on=false}
 else{ctx.resume();toggle.on=true;sfx('ready')}
 return toggle.on
}
export function sfx(name){
 if(!toggle.on)return
 const t=ctx.currentTime
 const up=name==='merge'||name==='gold',duration=up?1.35:name==='ready'?.17:.81
 for(const i of [1,2,3]){
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=i===1?'sine':'triangle'
 osc.frequency.setValueAtTime((up?52:312)*i,t)
 osc.frequency.exponentialRampToValueAtTime((up?330:31)*i,t+duration)
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.12/i,t+.04)
 gain.gain.exponentialRampToValueAtTime(.001,t+duration)
 osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(t+duration)
 }
 if(name==='fire'||name==='gold'){
 const buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**3
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 src.buffer=buf;filter.frequency.setValueAtTime(2600,t);filter.frequency.exponentialRampToValueAtTime(80,t+.9)
 src.connect(filter).connect(ctx.destination);src.start()
 }
}
