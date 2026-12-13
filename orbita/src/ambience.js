// Keep the music, the neighborhood and the high-altitude wind on separate buses.
import {media} from './media.js'
import {smooth} from './world.js'
export function landscape(report){
 const ctx=new AudioContext(), bus=(to,g=0)=>{
  const v=ctx.createGain();v.gain.value=g;v.connect(to);return v
 }
 const master=bus(ctx.destination), town=bus(master),air=bus(master)
 const comp=ctx.createDynamicsCompressor()
 comp.threshold.value=-20;comp.ratio.value=3;comp.knee.value=11;comp.attack.value=.025;comp.release.value=.55
 const musicVolume=.21
 const score=bus(master,musicVolume)
 comp.connect(score)
 const player=new Audio()
 player.loop=true
 player.preload='none'
 ctx.createMediaElementSource(player).connect(comp)
 let enabled=false,fadeId,level=1,last='',home=1
 function fade(b,target,time=.24){
  const now=ctx.currentTime
  b.gain.cancelScheduledValues(now);b.gain.setTargetAtTime(target,now,time)
 }
 const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function filter(to,type,f,q){
  const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n
 }
 function pan(to,x){
  const n=ctx.createStereoPanner();n.pan.value=x;n.connect(to);return n
 }
 function breeze(to,f,q){
  const src=ctx.createBufferSource();src.buffer=noise;src.loop=true
  const n=filter(to,'bandpass',f,q)
  src.connect(n);src.start(0,Math.random()*4);return n
 }
 breeze(bus(town,.042),168,1.5)
 breeze(bus(town,.009),1150,1.3)
 const wind=breeze(air,450,.7)
 breeze(bus(air,.43),118,.9)
 const reverb=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*1.35,ctx.sampleRate)
 for(let channel=0;channel<2;channel++){
  const arr=ir.getChannelData(channel)
  for(let i=0;i<arr.length;i++)arr[i]=(Math.random()-.5)*Math.pow(1-i/arr.length,4)*Math.min(1,i/800)
 }
 reverb.buffer=ir;reverb.connect(bus(town,.82))
 const voices={}
 for(const key of ['llamada','eco','juego']){
  fetch(media[key]).then(response=>{
   if(!response.ok)throw new Error('HTTP '+response.status)
   return response.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes))
    .then(buffer=>voices[key]=buffer)
    .catch(()=>console.warn('Ambiente omitido',key))
 }
 function call(key,at,x,rate){
  if(!voices[key])return
  const source=ctx.createBufferSource(),f=filter(pan(bus(town,.082),x),'lowpass',1480,.55)
  source.buffer=voices[key];source.playbackRate.value=rate;source.connect(f)
  f.connect(reverb);source.start(at)
 }
 function pulse(node,time,duration,amp,to){
  const env=bus(to);env.gain.setValueAtTime(.00001,time)
  env.gain.exponentialRampToValueAtTime(amp,time+duration*.2)
  env.gain.exponentialRampToValueAtTime(.00001,time+duration)
  node.connect(env);node.start(time);node.stop(time+duration+.02)
 }
 function walk(at){
  const s=ctx.createBufferSource();s.buffer=noise
  pulse(s,at,.25,.073,filter(town,'lowpass',540,.53))
  const step=ctx.createOscillator();step.frequency.setValueAtTime(112,at);step.frequency.exponentialRampToValueAtTime(51,at+.12)
  pulse(step,at,.17,.016,town)
 }
 let next=0,phrase=0
 function neighborhood(){
  if(!enabled||level<.09||home<.05||ctx.state!=='running')return
  const time=ctx.currentTime
  if(time<next)return
  next=time+2.2+Math.random()*1.25
  const i=phrase++%8
  if(i===0){call('eco',time+.65,-.56,1.03);call('llamada',time+2.05,.46,1.13)}
  if(i===3)call('juego',time+.2,.64,1.09)
  if(i===6)call('llamada',time+1,-.38,1.02)
  if(i===1||i===5)for(let j=0;j<5;j++)walk(time+.58*j)
  if(i===2||i===7){
   const car=ctx.createBufferSource();car.buffer=noise
   const pass=pan(town,-.85);pass.pan.setValueAtTime(-.85,time);pass.pan.linearRampToValueAtTime(.9,time+4.8)
   pulse(car,time,5.5,.07,filter(pass,'bandpass',225,.75))
  }
  const side=pan(town,Math.random()*1.6-.8)
  for(let k=0;k<3;k++)for(let j=0;j<5;j++){
   const chirp=ctx.createOscillator();chirp.frequency.value=4210+Math.random()*100
   pulse(chirp,time+k*.425+j*.037,.032,.0032,side)
  }
 }
 setInterval(neighborhood,220)
 function toggle(active){
  clearTimeout(fadeId);enabled=active
  if(enabled){
   ctx.resume()
   if(!player.hasAttribute('src'))player.src=media.Sonido_IT
   player.play().catch(error=>{
    if(enabled&&error.name!=='AbortError')report()
   })
   fade(master,1,.32);neighborhood()
  }else{
   fade(master,0,.045)
   fadeId=setTimeout(()=>{if(!enabled){player.pause();ctx.suspend()}},280)
  }
 }
 return {toggle,
  restart(){
   phrase=0;next=ctx.currentTime+5.8
   if(!player.hasAttribute('src'))return
   const now=ctx.currentTime
   score.gain.cancelScheduledValues(now);score.gain.setValueAtTime(0,now)
   player.currentTime=0
   last=''
  },
  frame(p,v){
   const k=Math.round(p*64)+'/'+Math.round(50*v)
   if(last===k)return
   last=k;level=v
   home=1-smooth(.12,1.46,p)
   const vortex=smooth(2.13,2.97,p)*(1-smooth(3.07,3.82,p))
   const gust=smooth(.18,1.71,p)*(1-smooth(3.1,4.1,p))
   fade(town,home*v);fade(air,(.037*gust+.065*vortex)*v)
   wind.frequency.setTargetAtTime(560-300*vortex,ctx.currentTime,.3)
   fade(score,musicVolume*v,.36)
  }
 }
}
