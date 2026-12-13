import * as T from 'three'
import {detail} from './detail.js'
import {bodies} from './catalog.js'
import {group,planet,texture,flare,smooth,mix} from './world.js'
import {model} from './models.js'

const $=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const viewer=$('#viewer'),pad=$('#rotate'),panel=$('#info')
let index=0,moon=-1,current,rotation=0,tilt=0,zoom=1,scale=1,drag=false,momentum=0,entered=0,origin=null
const cache=new Map(),contact=new Map(),position=new T.Vector3()
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
function rings(parent,id){
 const saturn=id==='saturn'
 if(!saturn&&id!=='uranus')return
 if(saturn){
  const shape=new T.RingGeometry(1.19,2.26,384)
  const uv=shape.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,i<uv.count/2?.001:.999,.5)
  const m=new T.Mesh(shape,new T.MeshBasicMaterial({map:texture('2k_ring'),side:T.DoubleSide,transparent:true,depthWrite:false,color:0xe8d8bc}))
  m.rotation.x=-Math.PI/2;parent.add(m)
 }else{
  for(let r of [1.58,1.65,1.68,1.75,1.92,2]){
   let m=new T.Mesh(new T.RingGeometry(r,r+.009,256),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0xaaa7ac,side:T.DoubleSide,depthWrite:false}))
   m.rotation.x=-Math.PI/2;parent.add(m)
  }
 }
}
function createObject(scene,entry){
 const root=group(scene),body=group(root)
 const isRock=['phobos','deimos'].includes(entry.id)
 let surface
 if(isRock)model(entry.id).then(m=>body.add(m))
 else{
  surface=planet(body,entry.id,1)
  surface.material.uniforms.lightDir.value.set(-.72,.48,.63).normalize()
  if(entry.id==='sun'){
   flare(body,6.7,0xff7719,.44);flare(body,4.4,0xffab43,.38)
  }
  rings(body,entry.id)
 }
 const satellites=(entry.moons||[]).map((sat,i)=>{
  const orbit=group(root),pivot=group(orbit)
  orbit.rotation.x=.24+i*.085
  orbit.rotation.z=.06-i*.075
  const rad=(entry.id==='saturn'?2.43:entry.id==='uranus'?2.19:1.39)+i*.207
  const points=Array.from({length:256},(_,n)=>new T.Vector3(rad*Math.cos(n*Math.PI/128),0,rad*Math.sin(n*Math.PI/128)))
  orbit.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({transparent:true,color:0xa0c5ff,opacity:.17,depthWrite:false})))
  pivot.scale.setScalar(sat.id==='moon'?.273:.105)
  if(['phobos','deimos'].includes(sat.id))model(sat.id).then(m=>pivot.add(m))
  else planet(pivot,sat.id,1).material.uniforms.lightDir.value.set(-.8,.4,.6)
  return {pivot,rad}
 })
 const marker=entry.id==='earth'?flare(surface,.36,0xffac39,1):null
 if(marker){
  marker.renderOrder=20
  const dot=new T.Mesh(new T.SphereGeometry(.076,16,12),new T.MeshBasicMaterial({color:0xffdf8b}))
  marker.add(dot)
 }
 return {root,body,surface,satellites,marker}
}
const cities=[['Giro libre',0,0],['Ciudad de México',19.43,-99.13],['Guadalajara',20.67,-103.35],['Monterrey',25.69,-100.32],['Puebla',19.04,-98.2],['Mérida',20.97,-89.62],['Oaxaca',17.06,-96.73],['Tijuana',32.51,-117.04],['Bogotá',4.71,-74.07],['Buenos Aires',-34.6,-58.38],['Lima',-12.05,-77.04],['Santiago',-33.45,-70.67],['Madrid',40.42,-3.7],['Nueva York',40.71,-74.01],['Tokio',35.68,139.69]]
const selector=$('#city'),compare=$('#compare'),rad=Math.PI/180
cities.forEach(([city],i)=>selector.add(new Option(city,i)))
let city=0
selector.onchange=()=>{
 city=Number(selector.value);rotation=tilt=momentum=0;zoom=city?1.19:1
}
compare.onchange=()=>{
 $('#ratioText').hidden=!compare.checked
 const k=width(index)/12756
 $('#ratioText').textContent=bodies[index].name+' a la izquierda, Tierra a la derecha. Diámetro relativo de '+k.toLocaleString('es-MX',{maximumFractionDigits:2})+' Tierras.'
 rotation=tilt=momentum=0;zoom=scale=1;entered=performance.now()
}
function width(k){return k===0?1400000:Number(bodies[k].width.replace(/\s/g,''))}
const hints=['Nuestra estrella','Planeta 01','Planeta 02','Planeta 03','Planeta 04','Planeta 05','Planeta 06','Planeta 07','Planeta 08']
function choose(i,j=-1,initial=false){
 index=(i+bodies.length)%bodies.length;moon=j
 compare.checked=false;$('#ratioText').hidden=true
 $('#compareRow').hidden=j>=0||index===3
 city=0;selector.value='0';$('#geo').hidden=index!==3||j>=0;$('#geo').open=false
 const parent=bodies[index],item=j<0?parent:parent.moons[j]
 if(current)current.root.visible=false
 current=null;rotation=0;tilt=0;zoom=scale=1;momentum=0;entered=performance.now()
 $('#bodyKind').textContent=moon>=0?'Luna de '+parent.name:hints[index]+'  /  '+item.type
 $('#bodyName').textContent=item.name
 $('#diameter').textContent=moon<0?'Diámetro aprox.  ·  '+item.width+' km':'Satélite natural  ·  '+parent.name
 $('#details').textContent=item.info
 $('#source').href=item.url
 $('#source').setAttribute('aria-label','Consultar '+item.name+' en NASA Science')
 $('#moons').replaceChildren()
 $('#satTargets').replaceChildren()
 if(j<0)parent.moons.forEach((sat,k)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','Acercarse a '+sat.name)
  b.innerHTML='<span>'+sat.name+'</span>'
  b.onclick=()=>choose(index,k)
  $('#satTargets').append(b)
 })
 $('#moonTitle').textContent=parent.moons.length?'Explorar lunas':''
 if(!parent.moons.length&&index!==0)$('#moonTitle').textContent='Sin lunas naturales'
 for(const [k,sat] of parent.moons.entries()){
  const b=document.createElement('button')
  b.textContent=sat.name;b.setAttribute('aria-pressed',k===j)
  b.onclick=()=>choose(index,k===j?-1:k)
  $('#moons').append(b)
 }
 $('#parent').hidden=j<0
 $('#parent').textContent='← Volver a '+parent.name
 $('#parent').onclick=()=>choose(index)
 for(const [k,b] of Array.from($('#selector').children).entries())b.setAttribute('aria-current',k===index)
 const choice=$('#selector').children[index]
 $('#selector').scrollLeft=choice.offsetLeft-$('#selector').clientWidth/2+choice.clientWidth/2
 panel.scrollTop=0
 if(!initial&&!reduced)panel.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'none'}],{duration:340})
}
export function openViewer(i,x=.5,y=.36){
 origin={x,y};viewer.showModal();document.documentElement.classList.add('locked')
 choose(i,-1,true)
}
export function closeViewer(){
 viewer.close()
}
viewer.addEventListener('close',()=>{
 document.documentElement.classList.remove('locked')
 detail(null,null);drag=false;contact.clear();origin=null
})
$('#leave').onclick=closeViewer
$('#backPlanet').onclick=()=>choose(index-1)
$('#nextPlanet').onclick=()=>choose(index+1)
for(const [i,b] of bodies.entries()){
 const el=document.createElement('button');el.textContent=b.name;el.onclick=()=>choose(i);$('#selector').append(el)
}
const change=v=>{if(compare.checked)return;zoom=clamp(zoom*v,.64,2.25)}
$('#plus').onclick=()=>change(1.22)
$('#minus').onclick=()=>change(1/1.22)
$('#reset').onclick=()=>{rotation=tilt=momentum=0;zoom=1}
pad.addEventListener('wheel',e=>{e.preventDefault();change(Math.exp(-e.deltaY*.0016))},{passive:false})
let startDist=0
pad.onpointerdown=e=>{
 pad.setPointerCapture(e.pointerId)
 contact.set(e.pointerId,[e.clientX,e.clientY]);drag=true;momentum=0
}
pad.onpointermove=e=>{
 const old=contact.get(e.pointerId);if(!old)return
 contact.set(e.pointerId,[e.clientX,e.clientY])
 if(contact.size===2){
  const [a,b]=[...contact.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])
  if(startDist)change(d/startDist)
  startDist=d
 }else{
  const dx=e.clientX-old[0],dy=e.clientY-old[1]
  rotation+=dx*.011;tilt=clamp(tilt+dy*.009,-1.6,1.6);momentum=clamp(dx*.006,-.12,.12)
 }
}
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{
 contact.delete(e.pointerId);drag=contact.size>0;startDist=0
}
viewer.onkeydown=e=>{
 if(e.target.matches('select,input'))return
 if(e.key==='ArrowRight')choose(index+1)
 else if(e.key==='ArrowLeft')choose(index-1)
 else if(e.key==='+'||e.key==='=')change(1.22)
 else if(e.key==='-')change(1/1.22)
 else return
 e.preventDefault()
}
export function viewerScene(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.04,200)
 const ortho=new T.OrthographicCamera(-1,1,1,-1,.04,200)
 cam.position.z=ortho.position.z=10
 const light=new T.DirectionalLight(0xffecd3,3.15)
 light.position.set(-4,2,4);scene.add(light,new T.HemisphereLight(0xe9f2ff,0x606888,1))
 const reference=planet(scene,'earth',1)
 reference.material.uniforms.lightDir.value.set(-.72,.48,.63)
 const sunlight=new T.Vector3()
 let stamp=0
 return (renderer,t,r)=>{
  const parent=bodies[index],entry=moon<0?parent:parent.moons[moon]
  if(!current){
   if(!cache.has(entry.id))cache.set(entry.id,createObject(scene,entry))
   current=cache.get(entry.id);current.root.visible=true;detail(entry.id,current.surface)
  }
  const {root,body,surface,satellites,marker}=current
  const now=performance.now(),dt=clamp((now-stamp)*.001,0,.06);stamp=now
  const ease=reduced?1:1-(1-clamp((now-entered)/830,0,1))**3
  const wide=innerWidth>800&&r>1.04
  const targetX=wide?.319:.5,targetY=wide?.48:.264
  const radius=entry.id==='saturn'?.155:entry.id==='uranus'?.167:entry.id==='jupiter'?.21:entry.id==='mars'?.246:entry.id==='moon'?.19:entry.id==='earth'||entry.id==='neptune'?.259:.281
  const dim=wide?Math.min(1,r*(satellites.length?.607:.805)):Math.min(.586,r*(satellites.length?.93:1.16))
  const height=20*Math.tan(20*Math.PI/180)
  cam.aspect=r;cam.updateProjectionMatrix()
  scale=mix(scale,zoom,1-Math.exp(-dt*9))
  root.scale.setScalar(height*radius*dim*scale*(.14+.86*ease))
  root.position.set((mix(origin?.x??targetX,targetX,ease)-.5)*height*r,(.5-mix(origin?.y??targetY,targetY,ease))*height,0)
  if(ease===1)origin=null
  if(!drag){rotation+=momentum*dt*55;momentum*=Math.exp(-dt*5)}
  const spin=entry.id==='venus_atmosphere'?-.055:.068
  body.rotation.set(.19+tilt,rotation,entry.id==='saturn'?-.31:entry.id==='uranus'?1.7:.15,'XZY')
  if(!drag&&!city)rotation+=dt*spin*(reduced?.2:1)
  if(surface){surface.rotation.y=entry.id==='earth'?2.65:1.25;surface.material.uniforms.time.value=t}
  if(marker){
   marker.visible=city>0
   marker.scale.setScalar(.34+.05*Math.sin(t*2.8))
   if(city){
    const lat=cities[city][1]*rad,lon=cities[city][2]*rad
    body.rotation.set(lat+tilt,rotation-lon-Math.PI/2,0,'XYZ')
    surface.rotation.y=0
    marker.position.set(Math.cos(lat)*Math.cos(lon),Math.sin(lat),-Math.cos(lat)*Math.sin(lon)).multiplyScalar(1.014)
    const date=new Date(),jd=(date.getTime()-Date.UTC(date.getUTCFullYear(),0,0))/86400000
    const decl=23.44*rad*Math.sin((jd-80)*Math.PI/182.625)
    const theta=Math.PI*(1-2*(jd%1))
    sunlight.set(Math.cos(decl)*Math.cos(theta),Math.sin(decl),-Math.cos(decl)*Math.sin(theta)).applyEuler(body.rotation)
    surface.material.uniforms.lightDir.value.copy(sunlight)
   }else surface.material.uniforms.lightDir.value.set(-.72,.48,.63)
  }
  reference.visible=compare.checked
  if(compare.checked){
   ortho.top=height/2;ortho.bottom=-ortho.top
   ortho.right=height*r/2;ortho.left=-ortho.right;ortho.updateProjectionMatrix()
   const ratio=width(index)/12756,large=height*(wide?Math.min(.158,r*.095):Math.min(.112,r*.149))*(.25+.75*ease)
   const w=large*Math.min(1,ratio),e=large*Math.min(1,1/ratio),gap=large*(index===6?1.26:.43)
   const mid=height*r*(targetX-.5)
   root.position.x=mid-e-gap/2
   root.scale.setScalar(w)
   reference.position.set(mid+w+gap/2,root.position.y,0)
   reference.scale.setScalar(e)
   reference.rotation.y=2.85+t*.022
   reference.material.uniforms.time.value=t
  }
  satellites.forEach(({pivot,rad},k)=>{
   pivot.parent.visible=!compare.checked
   const a=(t*(.21/(k+1))*(entry.id==='neptune'?-1:1)+2.14*k+.5)
   pivot.position.set(rad*Math.cos(a),0,rad*Math.sin(a));pivot.rotation.y=t*.2
  })
  renderer.autoClear=false;renderer.clearDepth()
  renderer.render(scene,compare.checked?ortho:cam)
  renderer.autoClear=true
  if(compare.checked)return
  const hits=$('#satTargets').children
  const eye=cam.position
  for(const [k,{pivot}] of satellites.entries()){
   position.setFromMatrixPosition(pivot.matrixWorld)
   const dx=position.x-eye.x,dy=position.y-eye.y,dz=position.z-eye.z
   const cx=root.position.x-eye.x,cy=root.position.y-eye.y,cz=root.position.z-eye.z
   const a=clamp((cx*dx+cy*dy+cz*dz)/(dx*dx+dy*dy+dz*dz),0,1)
   const occluded=Math.hypot(cx-a*dx,cy-a*dy,cz-a*dz)<root.scale.x*.97
   position.project(cam)
   const hit=hits[k]
   if(!hit||compare.checked)continue
   hit.hidden=occluded||ease<.93||Math.abs(position.x)>1||Math.abs(position.y)>1
   if(!hit.hidden){
    hit.style.left=50*(position.x+1)+'%'
    hit.style.top=50*(1-position.y)+'%'
    hit.style.width=hit.style.height=Math.max(34,root.scale.x*pivot.scale.x*2*innerHeight/height+10)+'px'
   }
  }
 }
}
