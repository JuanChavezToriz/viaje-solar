import {guideLayer} from './guides.mjs'
import {station} from './stations.js'
import {media} from './media.js'
import {ascent,weatherMap} from './ascent.js'
import {corona} from './detail.js'
import {viewPosition,deepPosition,eventPosition} from './story.js'
import {additions} from './chapters.js'
import {encounters} from './encounters.js'
import {viewerScene,openViewer} from './viewer.js'
import {bodies} from './catalog.js'
import * as T from 'three'
import {deepSpace} from './deep.js'

const pi=Math.PI,tau=pi*2,{sin,cos,pow,max,min}=Math
export const clamp=x=>min(1,max(0,x))
export function smooth(a,b,x){let q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
export const mix=(a,b,t)=>a+(b-a)*t
let seed=24681
export const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const noise=()=>random()+random()+random()-1.5
// La pantalla táctil de un teléfono no necesita subir un mapa de 8192 × 4096
// a la GPU para mostrar la Tierra en el recorrido.
export const mobile=matchMedia('(pointer:coarse) and (max-width: 1024px)').matches
const initial=[],initialMaps=new Set()
let flow
const loader=new T.TextureLoader()
const textures={}
export function texture(key) {
 if(!textures[key]){
  let finish
  if(['calle','nubes','2k_stars_milky_way'].includes(key))initial.push(new Promise(r=>finish=r))
  const map=loader.load(media[key],()=>finish?.(),undefined,()=>finish?.())
  if(finish)initialMaps.add(map)
  map.wrapS=T.RepeatWrapping
  map.anisotropy=4
  textures[key]=map
 }
 return textures[key]
}
function canvasTex(size,draw){
 const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size)
 return new T.CanvasTexture(c)
}
export const halo=canvasTex(256,(c,d)=>{
 let g=c.createRadialGradient(128,128,0,128,128,128)
 for(const [s,v] of [[0,1],[.045,.94],[.15,.53],[.3,.22],[.55,.066],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+v+')')
 c.fillStyle=g;c.fillRect(0,0,d,d)
})
export function flare(parent,r,color,opacity=1,x=0,y=0,z=0){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 parent.add(sprite);sprite.position.set(x,y,z);sprite.scale.setScalar(r);return sprite
}
export function group(parent){
 const g=new T.Group();parent.add(g);return g
}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
const globe=new T.SphereGeometry(1,144,96)
const small=new T.SphereGeometry(1,64,40)
const vert=`
 varying vec2 vUv; varying vec3 N,V;
 void main(){
 vUv=uv;
 vec4 p=modelViewMatrix*vec4(position,1.);
 N=normalize(normalMatrix*normal);V=isOrthographic?vec3(0.,0.,1.):-p.xyz;
 gl_Position=projectionMatrix*p;
 }`
export function planet(parent,key,r){
 const earth=key==='earth',sun=key==='sun'
 const uniforms={
  tex:{value:texture(earth?(mobile?'2k_earth_daymap':'8k_earth_daymap'):'2k_'+key)},
  flow:{value:flow},opacity:{value:1},lightDir:{value:new T.Vector3(.8,.48,.24).normalize()},time:{value:0}
 }
 if(earth)Object.assign(uniforms,{night:{value:texture('2k_earth_nightmap')},clouds:{value:texture('2k_earth_clouds')}})
 let m=mesh(parent,r>.5?globe:small,new T.ShaderMaterial({
  vertexShader:vert,uniforms,
  fragmentShader:`
  varying vec2 vUv;varying vec3 N,V;
  uniform sampler2D tex,night,clouds;
  uniform vec3 lightDir;
  uniform float time,opacity;uniform sampler2D flow;
  void main(){
    vec3 n=normalize(N),v=normalize(V),L=normalize(lightDir);
    float lum=dot(n,L),rim=1.-max(0.,dot(n,v));
    vec2 coord=vUv;
    ${['jupiter','saturn','uranus','neptune','venus_atmosphere'].includes(key)?`
     float belt=sin(coord.y*78.)+.57*cos(coord.y*142.);
     coord.x+=.003*sin(time*.35+coord.y*26.)+.0016*belt;
    ` : ''}
    vec3 base=texture2D(tex,coord).rgb;
    ${['mercury','moon','mars'].includes(key)?`
     vec2 offset=vec2(.00054,.00108);
     vec3 side=texture2D(tex,coord+offset).rgb;
     vec3 edge=texture2D(tex,coord-offset).rgb;
     base+=.41*(base-(side+edge)*.5);
     lum+=clamp((side.g-edge.g)*.74,-.08,.08)*smoothstep(-.13,.08,lum);
    ` : ''}
    float day=smoothstep(-.16,.32,lum);
    vec3 color=base*(.145+1.08*pow(max(0.,lum),.55)) + vec3(.008,.014,.03);
    ${earth?`
     float cover=texture2D(clouds,vUv+vec2(time*.0018,0.)).r;
     float water=smoothstep(.03,.19,base.b-base.r);
     base=mix(base*vec3(.82,.99,1.15),vec3(1.),cover*.96);
     base+=vec3(.95,.88,.75)*water*(1.-cover)*pow(max(dot(reflect(-L,n),v),0.),46.)*.64;
     vec3 city=texture2D(night,vUv).rgb*vec3(1.5,1.02,.72);
     color=base*(.062+1.25*pow(max(lum,0.),.52))+(city+.013)*(1.-day)*.97;
     color+=vec3(.14,.51,1.)*pow(rim,2.5)*(.22+.87*day)+vec3(.4,.66,1.)*pow(rim,9.)*day;
     color+=vec3(.02,.055,.13)*day;
     float latitude=abs(vUv.y-.5);
     float pole=.347+.017*sin(vUv.x*52.+time*.46)+.008*cos(vUv.x*89.-time*.31);
     float aurora=exp(-abs(latitude-pole)*128.)*(.48+.34*sin(vUv.x*88.+time*.84));
     color+=vec3(.08,.86,.62)*aurora*(1.-day);
    `:sun?`
     float convection=texture2D(flow,vUv*vec2(9.,4.5)+vec2(.006*time,0.)).r;
     float granules=texture2D(flow,vUv*vec2(12.,6.)+vec2(.01*convection,.002*time)).g;
     float heat=clamp(.48+(base.g-.55)*1.36+.34*(convection-.5)+.35*(granules-.5),.0,1.);
     color=vec3(1.,.29+heat*.8,.03+heat*.48)*(.92+.15*heat-.28*rim)+vec3(.36,.14,.02)*pow(rim,8.);
    `:`
     color+=vec3(.37,.44,.58)*pow(rim,4.)*(.065+.32*day);
     ${['jupiter','saturn','uranus','neptune','venus_atmosphere'].includes(key)?`
      color+=vec3(.24,.27,.34)*pow(rim,2.55)*day;
      float bands=texture2D(flow,vec2(coord.x*2.,coord.y*24.)).g;
      color*=.96+.08*bands;
     `:''}
    `}
    gl_FragColor=vec4(color,opacity);
  }`
 }))
 m.scale.setScalar(r)
 m.material.transparent=true
 m.renderOrder=-5
 if(sun)corona(m,flow)
 if(earth){
  let atmosphere=mesh(m,globe,new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
   vertexShader:vert,uniforms,fragmentShader:`
   varying vec3 N,V; uniform vec3 lightDir; uniform float opacity;
   void main(){
    vec3 n=normalize(N);
    float f=clamp((abs(dot(n,normalize(V)))-.018)/.402,0.,1.);
    float d=smoothstep(-.25,.4,dot(n,normalize(lightDir)));
    gl_FragColor=vec4(vec3(.16,.53,1.)+vec3(.38,.25,.0)*pow(f,12.),pow(f,6.)*(.25+d)*opacity);
   }`
  }))
  atmosphere.scale.setScalar(1.085)
 }
 return m
}
function satellite(parent){
 const slot=group(parent)
 station('iss').then(model=>slot.add(model))
 return slot
}
function solar(parent,camera){
 const sys=group(parent), disk=group(sys)
 disk.rotation.x=.52;sys.rotation.z=.135
 const sun=planet(disk,'sun',.87)
 flare(disk,7.6,0xff7022,.51);flare(disk,3.7,0xff961f,.63);flare(disk,2.7,0xffd476,.36,0,0,.63)
 const worlds=['mercury','venus_atmosphere','earth','mars','jupiter','saturn','uranus','neptune'].map((name,i)=>{
  const radius=[1.28,1.83,2.47,3.12,4.16,5.24,6.34,7.42][i]
  const size=[.114,.174,.216,.146,.515,.406,.286,.272][i]
  const orbit=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:256},(_,n)=>new T.Vector3(cos(n*tau/256)*radius,0,sin(n*tau/256)*radius))),new T.LineBasicMaterial({color:0xbad4ff,transparent:true,opacity:.27,depthWrite:false}))
  disk.add(orbit)
  const body=group(disk),sphere=planet(body,name,size)
  body.rotation.z=[.01,.05,.41,.44,.05,-.51,1.54,.48][i]
  if(i===5){
   let ring=new T.RingGeometry(size*1.22,size*2.29,200,1)
   let uv=ring.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,j<uv.count/2?0:1,.5)
   mesh(body,ring,new T.MeshBasicMaterial({map:texture('2k_ring'),side:T.DoubleSide,transparent:true,depthWrite:false})).rotation.x=-pi/2
  }
  return {body,sphere,radius}
 })
 const belt=[]
 for(let i=0;i<2800;i++){
  const a=random()*tau,r=3.56+noise()*.24
  belt.push(r*cos(a),noise()*.078,r*sin(a))
 }
 let geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(belt,3))
 const rocks=new T.Points(geometry,new T.PointsMaterial({color:0xdbc1a4,size:.018,opacity:.56,transparent:true}))
 disk.add(rocks)
 const targets=document.querySelector('#targets'),coords=new T.Vector3()
 const markers=[sun,...worlds.map(o=>o.sphere)].map((obj,i)=>{
  const hit=document.createElement('button')
  hit.innerHTML='<i aria-hidden="true"></i><span>'+bodies[i].name+'</span>'
  hit.setAttribute('aria-label','Ver '+bodies[i].name+' de cerca')
  hit.onclick=()=>openViewer(i,Number(hit.dataset.x),Number(hit.dataset.y))
  targets.append(hit)
  return {obj,hit,line:hit.firstElementChild,label:hit.lastElementChild}
 })
 const guides=guideLayer(markers)
 const light=new T.Vector3(),focus=new T.Vector3()
 return (t,p,ratio,x,y)=>{
  targets.hidden=Math.abs(p-4)>.125
  sys.visible=p>3.24&&p<4.55
  if(!sys.visible)return
  const zoom=smooth(4.03,4.55,p)
  const enter=smooth(3.24,3.64,p)*(1-smooth(4.30,4.55,p))
  sys.scale.setScalar(min(1,ratio*.59)*(.955+1.17*(1-smooth(3.42,4,p))**2)*(1+zoom*1.35))
  disk.traverse(o=>{
   if(!o.material)return
   if(o.material.uniforms?.opacity)o.material.uniforms.opacity.value=enter
   else{
    o.userData.maxOpacity??=o.material.opacity
    o.material.opacity=o.userData.maxOpacity*enter
   }
  })
  sys.position.set(0,1.46,-2.2-6*(1-smooth(3.24,3.86,p)))
  disk.rotation.x=.52+.056*sin(t*.17)+y*.073
  disk.rotation.y=.07*sin(t*.12)+x*.11
  sun.material.uniforms.time.value=t;sun.rotation.y=t*.09;rocks.rotation.y=t*.052
  worlds.forEach(({body,sphere,radius:r},i)=>{
   const a=[.96,2.6,5.72,3.51,.51,2.85,4.03,5.87][i]+t*.39/pow(r,1.25)
   body.position.set(cos(a)*r,0,sin(a)*r)
   sphere.rotation.y=1.3+t*(i===1?-.22:.24+i*.022)
   sphere.material.uniforms.time.value=t
   light.copy(body.position).negate().applyEuler(disk.rotation).applyEuler(sys.rotation)
   light.z+=1.6
   sphere.material.uniforms.lightDir.value.copy(light.normalize())
  })
  if(zoom>0){
   // Track Saturn as the orbits recede. Keep the selected planet at a stable depth.
   focus.copy(worlds[5].body.position).applyEuler(disk.rotation).applyEuler(sys.rotation).multiplyScalar(sys.scale.x)
   sys.position.addScaledVector(focus,-zoom)
   sys.position.x-=zoom*.4*min(1,ratio)
  }
  if(!targets.hidden){
   camera.updateMatrixWorld()
   sys.updateMatrixWorld(true)
   for(const m of markers){
    const {obj,hit}=m
    const depth=coords.setFromMatrixPosition(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
    const size=coords.setFromMatrixScale(obj.matrixWorld).x
    const d=max(32,innerHeight*2*size/-depth+9)
    coords.setFromMatrixPosition(obj.matrixWorld).project(camera)
    hit.dataset.x=(coords.x+1)/2;hit.dataset.y=(1-coords.y)/2
    m.x=(coords.x+1)*innerWidth/2;m.y=(1-coords.y)*innerHeight/2
    m.radius=max(4,innerHeight*size/-depth)
    hit.style.transform='translate3d('+(m.x-d/2)+'px,'+(m.y-d/2)+'px,0)'
    hit.style.width=hit.style.height=d+'px'
    hit.style.zIndex=Math.round(800+depth*10)
   }
   guides()
  }
 }
}
function earthViews(scene){
 const earth=planet(scene,'earth',1),moon=planet(scene,'moon',1),sat=satellite(scene)
 earth.rotation.z=.26;moon.rotation.z=-.19
 const sun=flare(scene,7,0xffad65,1,4.7,1.2,-3)
 const glare=flare(scene,2.6,0xffedcc,1,4.7,1.2,-3)
 const lamp=new T.DirectionalLight(0xffe4b9,4)
 lamp.position.set(4,4,2)
 scene.add(lamp,new T.HemisphereLight(0xcfe4ff,0x668cd6,1.4))
 return (t,p,ratio,x,y)=>{
  let active=p>1.25&&p<3.76
  earth.visible=moon.visible=active
  sat.visible=active&&p>1.74&&p<2.68;sun.visible=glare.visible=active&&p<2.5
  if(!active)return
  const a=smooth(1.25,2,p),b=smooth(2,3,p),c=smooth(3,3.76,p),s=min(1,ratio*.95),shrink=1-c*.996
  // Altitude changes the apparent angular size and moves the horizon into frame.
  const reveal=smooth(1.3,1.72,p)
  earth.material.uniforms.opacity.value=reveal
  moon.material.uniforms.opacity.value=smooth(1.58,1.96,p)
  const radius=mix(7.45,2.03*min(1,ratio*1.28),b)*shrink
  earth.position.set((-1.12-b*.67)*s*shrink,mix(-7.12,1.48,b)+sin(t*.19)*.14+2.45*(1-a),-1.4-6*c)
  earth.scale.setScalar(radius*(1+.2*(1-a)))
  earth.rotation.y=t*.047+3.07+.46*b
  earth.material.uniforms.time.value=t
  moon.position.set(mix(5.25*s,2.6*s,b)*shrink,2.46-.94*b+.22*sin(t*.21),mix(-4.,-1.4,b)-7*c)
  moon.scale.setScalar(mix(.155*s,2.03*min(1,ratio*1.28)*.273,b)*shrink);moon.rotation.y=1.6+t*.043
  sat.position.set((sin(t*.24)*.32-.44-9*b+4*(1-a))*s,1.53+.10*cos(t*.19)+3*b,2.2+4.5*b)
  sat.scale.setScalar(min(1.94,ratio*2.24)*(.87+.13*a)*max(.0001,smooth(1.74,1.98,p)))
  sat.rotation.set(.54+.09*sin(t*.17),.24*cos(t*.17)+x*.15,-.22+.07*sin(t*.21))
  sun.position.set(4.7*s,.89+.12*sin(t*.17),-2.4);glare.position.copy(sun.position)
  sun.material.opacity=glare.material.opacity=reveal*(1-smooth(2.05,2.5,p))
 }
}
function background(scene){
 const material=new T.ShaderMaterial({
  uniforms:{dawn:{value:0},street:{value:texture('calle')},sky:{value:texture('nubes')},milky:{value:texture('2k_stars_milky_way')},p:{value:0},aspect:{value:1},time:{value:0},pointer:{value:new T.Vector2()}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`
  varying vec2 vUv;uniform float p,aspect,time,dawn;uniform vec2 pointer;
  uniform sampler2D street,sky,milky;
  void main(){
   vec2 v=vUv-.5;
   vec2 cover=vec2(min(1.,aspect/1.777),min(1.,1.777/aspect));
   vec2 drift=vec2(sin(time*.13),cos(time*.17))*.004+pointer*.006;
   vec3 col=vec3(.007,.014,.042);
   float rise=smoothstep(.0,.79,p),exitCloud=smoothstep(1.,1.85,p);
   if(p<.85){
    vec2 s=v*cover/(1.024+.10*rise)+.5+drift;
    s.y+=.49*rise-.37*(1.-cover.y);
    vec3 road=texture2D(street,s).rgb;
    vec2 a=(s-vec2(.217,.409))*vec2(1.777,1.);
    vec2 b=(s-vec2(.805,.366))*vec2(1.777,1.);
    road+=vec3(1.,.49,.11)*(.12+.025*sin(time*3.)+.014*cos(time*6.5))*(exp(-length(a)*11.)+exp(-length(b)*12.));
    float skyMask=smoothstep(.27,.42,s.y)*smoothstep(.014,.126,road.b);
    vec3 gold=mix(vec3(1.,.57,.31),vec3(.16,.38,.63),smoothstep(.3,.91,s.y));
    vec3 morning=road*vec3(1.17,1.07,1.04)+gold*(.045+.48*skyMask);
    morning+=vec3(1.,.57,.26)*.95*exp(-9.*length((s-vec2(.56,.311))*vec2(1.78,1.)));
    road=mix(road,morning,dawn);
    col=mix(road,vec3(.007,.025,.092),smoothstep(.89,1.,s.y));
   }
   if(p>.15&&p<1.86){
    vec2 s=v*cover/(1.085+.42*(1.-rise)+.32*exitCloud)+.5+drift;
    float depth=1.-smoothstep(.13,.56,s.y);
    s+=vec2((.019+.029*depth)*sin(time*.21),.008*cos(time*.18)*depth);
    s.y+=.23*exitCloud-.085*(1.-rise);
    vec3 clouds=texture2D(sky,s).rgb;
    float layer=smoothstep(.31,.71,p+.19*v.y);
    col=mix(col,clouds,layer);
    float mist=exp(-pow(abs(p-.5)*6.,2.));
    col=mix(col,vec3(.48,.60,.79),.38*mist);
   }
   if(p>1.25){
    vec2 s=v*vec2(aspect,1.)*.31+vec2(.35+time*.00094+p*.055,.47)+drift;
    vec3 dust=texture2D(milky,s).rgb;
    vec3 cosmos=vec3(.008,.016,.044)+dust*vec3(.31,.38,.58)*(1.-.65*smoothstep(5.,6.,p));
    cosmos+=vec3(.025,.04,.08)*exp(-2.8*length(v-vec2(-.31,.24)));
    col=mix(col,cosmos,smoothstep(1.25,1.8,p));
   }
   gl_FragColor=vec4(col,1.);
  }`,depthTest:false,depthWrite:false
 })
 const quad=mesh(scene,new T.PlaneGeometry(2,2),material)
 quad.renderOrder=-200;quad.frustumCulled=false
 const fog=group(scene)
 // Front banks of vapor, each cloudlet at a different distance from the lens.
 const vapor=canvasTex(512,(c,d)=>{
  for(let i=0;i<480;i++){
   let x=256+noise()*156,y=256+noise()*110,r=20+random()*76
   let g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#ffffff22');g.addColorStop(.45,'#ffffff13');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
 })
 for(let i=0;i<24;i++){
  const m=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,depthWrite:false,color:i%3?0xffd3be:0x8aa9e3}))
  m.userData={x:random()*20,y:random()*10,z:random()*6}
  m.scale.set(4+random()*4,1.7+random()*2.4,1);fog.add(m)
 }
 return (t,p,r,x,y,dawn)=>{
  const u=material.uniforms
  u.dawn.value=dawn
  u.p.value=p;u.aspect.value=r;u.time.value=t;u.pointer.value.set(x,y)
  fog.visible=(p>.28&&p<1.13)||(p>1.41&&p<1.73)
  if(fog.visible)fog.children.forEach((m,i)=>{
   const a=m.userData,local=p<1?p:2-p
   m.position.set(((a.x+t*(.13+a.z*.036))%20-10)*max(1,r*.72),a.y-8+(p<1.?5.8:3.2)*sin(local*pi)+.22*sin(i+t*.32),a.z-2+4.5*sin(local*pi))
   m.material.opacity=smooth(.53,.78,p)*smooth(.22,.52,local)*(.18+.52*(1-smooth(.55,1,local)))*(1-smooth(8,10,Math.abs(m.position.x)/max(1,r*.72)))
  })
 }
}
// Distant birds glide above the mountains, with independently hinged wings.
function streetFlight(scene){
 const flock=group(scene)
 const mat=new T.MeshBasicMaterial({color:0x0a1021,transparent:true,side:T.DoubleSide,depthWrite:false})
 for(let i=0;i<8;i++){
  const bird=group(flock)
  bird.userData={offset:noise(),height:noise(),z:-2-random()*4}
  for(let side of [-1,1]){
   const wing=new T.BufferGeometry()
   wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.075*side,.027,0,.035*side,.004,-.024,.075*side,.027,0,.15*side,.006,-.048,.035*side,.004,-.024],3))
   mesh(bird,wing,mat)
  }
 }
 return (t,p,r,x,y)=>{
  flock.visible=p<.34
  if(!flock.visible)return
  const u=((t+1.5)%24)/24
  mat.opacity=.82*(1-smooth(.06,.34,p))*smooth(0,.09,u)*(1-smooth(.84,1,u))
  flock.children.forEach((bird,i)=>{
   let a=bird.userData
   let px=(u-.5)*.82+a.offset*.086-i*.008
   let py=-.127+.041*sin(t*.34+i*.52)+a.height*.045+.23*p
   bird.position.set(px*(10-a.z)*min(r,1.92),py*(10-a.z),a.z)
   bird.scale.setScalar(.45+i*.035)
   const angle=.16+.63*sin(t*8.8+i*2.3)*smooth(-.72,.05,sin(t*1.15+i))
   bird.children[0].rotation.z=-angle;bird.children[1].rotation.z=angle
   bird.rotation.y=.45;bird.rotation.z=.13*sin(i+t)
  })
 }
}
export function createWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53.13,1,.04,240)
 flow=weatherMap()
 const air=ascent(scene,flow)
 const update=[background(scene),streetFlight(scene),earthViews(scene),solar(scene,camera)]
 const queue=Object.values(textures).filter(map=>!initialMaps.has(map))
 function preloadProbe(model){
  // Preparar los materiales de Voyager con la misma luz que tendrá al entrar.
  const lights=new T.Scene()
  for(const o of scene.children)if(o.isLight){
   const light=o.clone();light.visible=true;lights.add(light)
  }
  if(renderer.extensions.has('KHR_parallel_shader_compile')){
   renderer.compileAsync(model,camera,lights).catch(()=>console.warn('Voyager se preparará al entrar'))
  }
  model.traverse(o=>{
   if(o.isMesh)for(const value of Object.values(o.material)){
    if(value?.isTexture&&!queue.includes(value))queue.push(value)
   }
  })
  if(!timer)schedule()
 }
 const cosmos=deepSpace(scene),events=encounters(scene,preloadProbe),inspect=viewerScene(),more=additions(scene)
 const modal=document.querySelector('#viewer')
 let ratio=1,quality=1,frameMs=16,bad=0,good=0,paused=false
 // Preparar una textura cada vez, cuando ya se haya descargado y sin
 // competir con la transición. Voyager también aporta texturas del GLB.
 let timer
 function schedule(){timer=window.setTimeout(prepare,240)}
 function prepare(){
  timer=null
  if(!document.hidden&&!movingNow){
   const index=queue.findIndex(map=>map.image?.width&&map.version>0)
   if(index>=0)renderer.initTexture(queue.splice(index,1)[0])
  }
  if(queue.length&&performance.now()-started<60000)schedule()
 }
 let movingNow=false
 const started=performance.now()
 timer=window.setTimeout(prepare,1100)
 const resize=(w,h)=>{
  // Preserve at least one sample per CSS pixel in the viewer on small displays.
  const cap=min(devicePixelRatio,mobile&&!modal.open?1.5:1.85,Math.sqrt(3080000/(w*h)))
  ratio=min(cap,max(modal.open?1:0,cap*quality))
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 const refreshViewport=()=>resize(innerWidth,innerHeight)
 new MutationObserver(refreshViewport).observe(modal,{attributes:true,attributeFilter:['open']})
 return {
  ready:Promise.all(initial),resize,
  adapt(dt,moving){
   movingNow=moving
   if(dt<=0||dt>.18||document.hidden||paused)return
   frameMs+=(dt*1000-frameMs)*.075
   bad=frameMs>29?bad+1:0;good=frameMs<18?good+1:0
   if((bad>32&&quality>.68)||(good>240&&quality<1&&!moving)){
    quality=bad>32?max(.66,quality-.17):min(1,quality+.17)
    bad=good=0;resize(innerWidth,innerHeight)
    paused=true;setTimeout(()=>paused=false,2600)
   }
  },
  render(t,p,x,y,dawn=0,stop=0){
   camera.position.set(x*.21+.06*sin(t*.16),y*.14,10)
   camera.lookAt(0,0,0)
   const close=modal.open,view=close?4.98:viewPosition(p),aspect=camera.aspect
   update.forEach(f=>f(t,view,aspect,x,y,dawn))
   cosmos(t,close?4.1:deepPosition(p),aspect,x,y,ratio)
   events(t,close?3:eventPosition(p),aspect,x,y)
   more(t,close?0:p,aspect,x,y,ratio)
   air(renderer,t,close?6:stop,aspect,x,y)
   renderer.render(scene,camera)
   if(close)inspect(renderer,t,camera.aspect)
  }
 }
}
