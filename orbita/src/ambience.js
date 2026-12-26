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
 let enabled=false,fadeId,last=''
 function fade(b,target,time=.24){
  const now=ctx.currentTime
  b.gain.cancelScheduledValues(now);b.gain.setTargetAtTime(target,now,time)
 }
 const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function filter(to,type,f,q){
  const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n
 }
 function breeze(to,f,q){
  const src=ctx.createBufferSource();src.buffer=noise;src.loop=true
  const n=filter(to,'bandpass',f,q)
  src.connect(n);src.start(0,Math.random()*4);return n
 }
 // El ambiente ya incluye la distancia natural de las voces y el tráfico.
 // Un solo bucle, sin reverberación ni llamadas superpuestas al reactivar.
 const street=bus(town,0)
 fetch(media.barrio).then(response=>{
  if(!response.ok)throw new Error('HTTP '+response.status)
  return response.arrayBuffer()
 }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
  const source=ctx.createBufferSource()
  source.buffer=buffer;source.loop=true;source.connect(street)
  source.start();fade(street,.06,.32)
 }).catch(()=>console.warn('Ambiente de calle no disponible'))
 const wind=breeze(air,450,.7)
 breeze(bus(air,.43),118,.9)
 function toggle(active){
  clearTimeout(fadeId);enabled=active
  if(enabled){
   ctx.resume()
   if(!player.hasAttribute('src'))player.src=media.Sonido_IT
   player.play().catch(error=>{
    if(enabled&&error.name!=='AbortError')report()
   })
   fade(master,1,.32)
  }else{
   fade(master,0,.045)
   fadeId=setTimeout(()=>{if(!enabled){player.pause();ctx.suspend()}},280)
  }
 }
 return {toggle,
  restart(){
   if(!player.hasAttribute('src'))return
   const now=ctx.currentTime
   score.gain.cancelScheduledValues(now);score.gain.setValueAtTime(0,now)
   player.currentTime=0
   last=''
  },
  frame(p,v){
   const k=Math.round(p*64)+'/'+Math.round(50*v)
   if(last===k)return
   last=k
   const home=1-smooth(.08,1,p)
   const vortex=smooth(2.13,2.97,p)*(1-smooth(3.07,3.82,p))
   const gust=smooth(.18,1.71,p)*(1-smooth(3.1,4.1,p))
   fade(town,home*v);fade(air,(.037*gust+.065*vortex)*v)
   wind.frequency.setTargetAtTime(560-300*vortex,ctx.currentTime,.3)
   fade(score,musicVolume*v,.36)
  }
 }
}
