import {clocks} from './lab.js'
import {closeFrame,cancelClosing,ending} from './closing.js'
import {advance} from './waves.js'
import {openViewer} from './viewer.js'
import {landscape} from './ambience.js'
import {chapters,journey,solarStop,probeStop} from './story.js'
import {createWorld,smooth,clamp,mix} from './world.js'
import {effects} from './effects.js'
import {media} from './media.js'
const $=s=>document.querySelector(s)
const last=chapters.length-1,number=i=>String(i+1).padStart(2,'0')
let bridge=0,active=-1,step=0,p=0,goal=0,fly=null,time=0,prev=0,still=0
let mx=0,my=0,x=0,y=0,on=false,world
const fx=effects($('#fx')),dialog=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const viewer=$('#viewer')
let signalTime=null,manualSignal=false,auto=false,idle=0,boot=true,ready=false,endingIntro=performance.now(),awakeTimer,signalPlayed=false
let sceneAudio
const body=document.body
function automatic(v){
 auto=v;$('#auto').checked=v;idle=0
 body.classList.toggle('cinema',v)
}
function wake(){
 body.classList.add('awake');clearTimeout(awakeTimer)
 awakeTimer=setTimeout(()=>body.classList.remove('awake'),2500)
}
$('#auto').onchange=()=>{automatic($('#auto').checked);dialog.close();wake()}
$('#guides').onchange=()=>body.classList.toggle('guides',$('#guides').checked)
$('#explore').onclick=()=>{dialog.close();automatic(false);go(solarStop,true);openViewer(3)}
$('#send').onclick=()=>{dialog.close();automatic(false);go(probeStop);manualSignal=true;signalPlayed=false}
function transmit(now){
 signalTime=now;signalPlayed=true;manualSignal=false
 $('#signal').hidden=false
}
function radio(now){
 if(active===probeStop&&Math.abs(p-probeStop)<.025&&!signalPlayed&&(!auto||manualSignal)&&!ending())transmit(now)
 if(signalTime===null)return
 const hours=48*clamp((now-signalTime)/9600)
 $('#track b').style.left=(100*(1-Math.abs(hours-24)/24))+'%'
 $('#signal strong').textContent=Math.floor(hours)+' h'
 if(hours>=48)signalTime=null
 $('#signalState').textContent=hours<24?'Ida · Simulación acelerada':hours<48?'Regreso · Respuesta inmediata simulada':'Señal recibida · ≈ 48 h en total'
}
history.scrollRestoration='manual'
scrollTo(0,0)
function resize(){
 let w=innerWidth,h=innerHeight
 step=Math.round(Math.min(1120,Math.max(660,h*.98)))
 $('#space').style.height=(step*last+h)+'px'
 scrollTo(0,Math.round(step*goal))
 fx.resize(w,h);world?.resize(w,h)
}
function paint(n){
 if(n===active)return
 active=n
 $('#signal').hidden=true;signalTime=null;signalPlayed=false
 idle=0
 const [name,title,phrase,kind,value,units]=chapters[n]
 $('#copy').className=n===0?'intro':n===2?'cloud':'sky'
 $('#kicker').textContent=n===0?'Un viaje por el universo':'Capítulo '+number(n)
 $('h1').innerHTML=title
 $('#phrase').textContent=phrase
 $('#measure').textContent=kind;$('#value').innerHTML=value+' <small>'+units+'</small>'
 $('#number').textContent=number(n)
 $('#next span').textContent=n===last?'Volver a la Tierra':n===0?'Desplázate para viajar':'Seguir viajando'
 $('#next').className=n===0?'first':n===last?'restart':''
 $('#next').setAttribute('aria-label',n===last?'Volver a la Tierra':'Siguiente capítulo · '+chapters[n+1][0])
 for(const parent of [$('#rail'),$('#chapters')])Array.from(parent.children).forEach((el,i)=>el.setAttribute('aria-current',i===n?'true':'false'))
}
function go(n,instant=false,fromAuto=false){
 if(!fromAuto)automatic(false)
 cancelClosing();idle=0
 manualSignal=false

 n=Math.min(last,Math.max(0,n))
 if(dialog.open)dialog.close()
 clearTimeout(still)
 if(instant){goal=p=n;fly=null;scrollTo(0,n*step);paint(n);return}
 const delta=Math.abs(n-p)
 fly={from:p,to:n,start:performance.now(),ms:reduce?1:fromAuto?3550:Math.max(580,Math.min(2600,(n<=5&&p<=5?2600:1960)*Math.sqrt(delta)))}
 goal=n
}
for(const parent of [$('#rail'),$('#chapters')]){
 chapters.forEach(([name],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',number(i)+' · '+name)
  b.innerHTML=parent.id==='rail'?'<span>'+name+'</span>':'<span>'+number(i)+'</span>'+name
  b.addEventListener('click',()=>go(i))
  parent.append(b)
 })
}
for(let i=0;i<26;i++)$('#ticks').append(document.createElement('i'))
$('#brand').onclick=()=>{if(active===last)$('#next').click();else go(0)}
$('#next').onclick=()=>{if(active===last){go(last,true);closeFrame(4.8,true)}else go(active+1)}
$('#index').onclick=()=>{dialog.showModal();dialog.scrollTop=0}
$('#targets').addEventListener('click',()=>{if(viewer.open)go(solarStop,true)})
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
function sound(enable){
 on=enable
 if(!sceneAudio)sceneAudio=landscape(()=>{
  sound(false)
  $('#audio').title='No se pudo reproducir la música. Pulsa para reintentar.'
 })
 sceneAudio.frame(p,ending()?.24:1)
 sceneAudio.toggle(on)
 const label=on?'Silenciar':'Activar sonido'
 $('#audio').title=label;$('#audio').setAttribute('aria-label',label)
 $('#audio').setAttribute('aria-pressed',String(on))
}
$('#audio').onclick=()=>sound(!on)
const full=$('#full')
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)full.hidden=true
full.onclick=async()=>{
 const root=document.documentElement
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
 else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
}
function syncFull(){
 let f=!!(document.fullscreenElement||document.webkitFullscreenElement)
 full.classList.toggle('active',f)
 full.title=f?'Salir de pantalla completa':'Pantalla completa'
 full.setAttribute('aria-label',full.title)
}
addEventListener('fullscreenchange',syncFull);addEventListener('webkitfullscreenchange',syncFull)
addEventListener('resize',resize)
addEventListener('pointermove',e=>{
 if(auto)wake()
 if(e.pointerType==='mouse'&&!reduce){mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2}
})
addEventListener('keydown',e=>{
 if(viewer.open||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'){if(ending()){sceneAudio?.restart();go(0,true)}automatic(false);return}
 if(e.key===' '&&auto){e.preventDefault();automatic(false);return}
 if(e.key===' '&&e.target.matches('button'))return
 let k=Math.round(goal)
 if(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key))k++
 else if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))k--
 else if(e.key==='Home')k=0
 else if(e.key==='End')k=last
 else return
 e.preventDefault();if(!e.repeat)go(k)
})
// Native trackpad, wheel and touch scrolling. Finish the motion at a readable scene.
let dir=0
function settle(){
 const dest=dir>0?Math.floor(goal+.86):Math.ceil(goal-.86)
 go(dest)
}
addEventListener('scroll',()=>{
 if(!step||dialog.open||viewer.open||boot||ending())return
 const q=clamp(scrollY/(step*last))*last
 if(Math.abs(goal-q)<.001||fly&&Math.abs(p-q)<.002)return
 automatic(false);dir=Math.sign(q-goal);fly=null;goal=q
 clearTimeout(still);still=setTimeout(settle,260)
},{passive:true})
function interrupt(e){
 if(dialog.open||viewer.open)return
 if(boot){endingIntro=-10000;return}
 if(auto)automatic(false)
 if(ending()&&e.deltaY<0)go(Math.max(0,Math.ceil(p)-1),true)
}
addEventListener('wheel',interrupt,{passive:true})
let finger=0
addEventListener('touchstart',e=>{
 finger=e.touches[0].clientY
 if(auto&&!dialog.open&&!viewer.open)wake()
},{passive:true})
addEventListener('touchmove',e=>{
 if(dialog.open||viewer.open)return
 const dy=e.touches[0].clientY-finger
 if(ending()&&dy>28)go(Math.max(0,Math.ceil(p)-1),true)
 if(auto&&Math.abs(dy)>8)automatic(false)
},{passive:true})
let saved=0
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)saved=performance.now()
 else{if(fly&&saved)fly.start+=performance.now()-saved;if(signalTime!==null&&saved)signalTime+=performance.now()-saved;prev=0}
})
function frame(now){
 if(document.hidden){requestAnimationFrame(frame);return}
 const raw=prev?(now-prev)/1000:0
 if(raw>0&&raw<.014){requestAnimationFrame(frame);return}
 if(boot&&ready&&now-endingIntro>(reduce?70:1890)){
  boot=false;body.classList.remove('boot');scrollTo(0,0)
  setTimeout(()=>$('#intro').hidden=true,950)
 }
 world?.adapt(raw,!!fly)

 const dt=prev?Math.min(.06,(now-prev)/1000):0;prev=now
 time+=dt*(reduce?.18:1)
 advance(dt);if(dialog.open)clocks(dt)
 x=mix(x,mx,1-Math.exp(-dt*3));y=mix(y,my,1-Math.exp(-dt*3))
 bridge=0
 const paused=dialog.open||viewer.open||boot
 const end=closeFrame(paused?0:Math.min(.1,raw),!paused&&!fly&&Math.abs(p-last)<.003&&goal===last)
 if(end){
  p=goal=end.p;bridge=end.fade
  if(end.rewind){sceneAudio?.restart()}
  if(end.end){go(0,true)}
 }else if(fly){
  let u=clamp((now-fly.start)/fly.ms)
  const ease=u*u*(3-2*u)
  if(Math.abs(fly.from-fly.to)>1.18&&Math.max(fly.from,fly.to)>5){
   // A direct jump uses one continuous tunnel between the two chosen scenes.
   const dir=Math.sign(fly.to-fly.from)
   bridge=smooth(.16,.47,u)*(1-smooth(.53,.84,u))
   p=u<.5?fly.from+dir*.52*ease*2:fly.to-dir*.52*(1-ease)*2
  }else p=mix(fly.from,fly.to,ease)
  scrollTo(0,Math.round(p*step))
  if(u>=1){p=fly.to;fly=null}
 }else{
  let v=goal-p;p+=Math.sign(v)*Math.min(Math.abs(v)*(1-Math.exp(-dt*6.4)),dt*1.52)
 }
 if(!end&&!paused&&auto&&!fly&&Math.abs(goal-p)<.003&&goal<last){
  idle+=dt
  if(idle>Math.max(7.2,chapters[Math.round(goal)][2].length*.075))go(Math.round(goal)+1,false,true)
 }
 const n=Math.round(p),dist=Math.abs(p-n)
 const warp=reduce?0:end?end.speed:Math.max(bridge,smooth(.12,.49,dist))
 $('#world').style.opacity=1-bridge
 const hide=Math.max(end?.hide||0,bridge,smooth(.075,.38,dist))
 if(!end||end.p===0)paint(n)
 radio(now)
 $('#copy').style.opacity=1-hide
 $('#copy').style.translate='0 '+(reduce?0:(p-n)*-48)+'px'
 $('#next').style.opacity=1-Math.max(bridge,smooth(.05,.32,dist))
 const tick=Math.round(p/last*25)
 if(!$('#ticks').children[tick].className){
  $('#ticks .lit')?.classList.remove('lit');$('#ticks').children[tick].className='lit'
 }
 const volume=end?.volume??(n===last?.26:1)
 const pos=journey(p)
 if(on)sceneAudio.frame(p,volume)
 world?.render(time,pos,x,y,end?.dawn||0,p)
 if(viewer.open)$('#fx').style.visibility='hidden'
 else{$('#fx').style.visibility='visible';fx.render(time,pos,warp,x,y,!!end,end?.dawn||0,p)}
 requestAnimationFrame(frame)
}
paint(0)
try{world=createWorld($('#world'));world.ready.then(()=>ready=true)}catch(error){
 ready=true
 console.error(error)
 $('#warning').hidden=false
 $('main').style.background='linear-gradient(#0002,#0009),url('+media.calle+') center/cover'
}
resize()
setTimeout(()=>ready=true,8000)
requestAnimationFrame(frame)
