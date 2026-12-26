import {field,glsl} from './waves.js'
import * as T from 'three'
import {random as rand,noise,group,flare,smooth,mix,mobile} from './world.js'
const {sin,cos,sqrt,pow,PI,min,max}=Math,TAU=2*PI

// A single GPU draw per volume. Each particle has its own radius, temperature and phase.
export function volume(parent,n,emit){
 const geometry=new T.BufferGeometry(),pos=new Float32Array(n*3),colors=new Float32Array(n*3),sizes=new Float32Array(n),phase=new Float32Array(n)
 // Conservar todas las estrellas puntuales. En móvil, muestrear solo una
 // fracción del gas difuso y compensar su luz en la mezcla aditiva.
 let count=0
 const push=(_,x,y,z,r,g,b,s)=>{
  const seed=rand()
  const stride=mobile&&s>=10?(s>=30?4:2):1
  if(seed>=1/stride)return
  const i=count++
  r*=stride;g*=stride;b*=stride
  pos.set([x,y,z],i*3);colors.set([r,g,b],i*3);sizes[i]=s;phase[i]=seed*stride*TAU
 }
 for(let i=0;i<n;i++)emit(push,i)
 geometry.setDrawRange(0,count)
 for(let [k,v,size] of [['position',pos,3],['tint',colors,3],['size',sizes,1],['phase',phase,1]])geometry.setAttribute(k,new T.BufferAttribute(v,size))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{field:{value:field},ratio:{value:1},time:{value:0},alpha:{value:1},res:{value:1}},
  vertexShader:`
   ${glsl}
   uniform float time,alpha,res;
   attribute vec3 tint;attribute float phase,size;
   varying vec3 color;
   void main(){
    vec4 view=modelViewMatrix*vec4(position,1.);
    float d=-view.z;
    float s=size*res*10./max(.1,d);
    gl_PointSize=clamp(s,1.,150.);
    gl_Position=projectionMatrix*view;
    if(d>.1)gl_Position.xy+=drift(gl_Position.xy/d,phase)*d;
    color=tint*alpha*(.84+.16*sin(phase+time*(1.+phase*.32)))*smoothstep(.1,2.,d)*min(1.,s);
   }`,
  fragmentShader:`
    varying vec3 color;
    void main(){
     vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);
     if(d>1.)discard;
     gl_FragColor=vec4(color*(exp(-d*5.)+.62*exp(-d*36.)),1.);
    }`
 })
 const stars=new T.Points(geometry,mat)
 stars.frustumCulled=false;parent.add(stars)
 return (t,a,res)=>{mat.uniforms.time.value=t;mat.uniforms.alpha.value=a;mat.uniforms.res.value=res;mat.uniforms.ratio.value=innerWidth/innerHeight}
}
function galaxy(parent,other){
 const disc=group(parent)
 const clusters=Array.from({length:540},()=>[rand(),rand(),noise()])
 const arms=other?2:4
 const disk=volume(disc,other?77000:110000,(emit,i)=>{
  const dust=i%7===0,clustered=i%4===0,bulge=i%11===0
  const cl=clusters[Math.floor(i/4)%clusters.length]
  let u=clustered?cl[0]+noise()*.065:rand()
  const r=bulge?pow(rand(),1.53)*1.95:.23+pow(Math.abs(u),.89)*6
  const width=(.21+.18*r)*(rand()>.72?2.55:1)
  const arm=clustered?Math.floor(cl[1]*arms):Math.floor(rand()*arms)
  let angle=(arm/arms)*TAU+Math.log(1+r)*(other?5.45:4.17)+.12*sin(r*3+arm)
  angle+=clustered?cl[2]*.19+noise()*.07:noise()*width/max(r,.19)
  if(bulge||i%7===1||other&&i%5===0)angle=rand()*TAU
  let x=r*cos(angle),y=noise()*(bulge?.74:.13+.05*r),z=r*sin(angle)
  if(bulge&&!other)x*=1.65
  let warm=bulge?.95:.15+.8*pow(max(0,1-r/5),3)
  if(other)warm+=.13
  let brightness=(.19+pow(rand(),6)*.94)*(1-smooth(4.2,6.35,r)*.95)
  let size=(1+rand()*1.9)
  if(bulge)brightness*=.48
  if(dust){brightness*=.051;size=11+rand()*26}
  if(clustered)brightness*=1.24
  if(i%71===0){size*=1.65;brightness*=1.5}
  if(i%27===0&&!bulge)emit(i,x,y,z,brightness,.24*brightness,.48*brightness,size*1.24)
  else emit(i,x,y,z,brightness*(.38+warm*.92),brightness*(.62+warm*.29),brightness*(1.16-.68*warm),size)
 })
 const center=flare(disc,5.8,0xffb170,.65),core=flare(disc,1.8,0xffe4c0,1),haze=flare(disc,12,0x8479e5,.22)
 const marker=other?null:flare(disc,.75,0xffce78,1,2.78,.06,-.96)
 const spark=other?null:flare(disc,.23,0xffffff,1,2.78,.06,-.96)
 if(other){
  for(const [x,z,y] of [[-3.4,2.1,1.25],[3.5,-1.2,-1.3]]){
   flare(disc,1.5,0xcdd9ff,.57,x,y,z);flare(disc,.37,0xffce9e,.7,x,y,z)
  }
 }
 return (t,a,res,zoom,compactness)=>{
  disc.rotation.y=other?-.6+t*.052:.038*t
  // On narrow views the galaxy fits into fewer pixels and additive stars overlap
  // more. Reduce both their footprint and intensity to resolve the spiral arms.
  const crowding=compactness*(1-zoom)
  const exposure=mix(1,.42,crowding)
  disk(t,a*exposure,res*mix(1,.76,crowding))
  center.material.opacity=.83*a*(1-zoom)*mix(1,.39,crowding)
  core.material.opacity=a*(1-zoom)*mix(1,.55,crowding)
  haze.material.opacity=.24*a*(1-.89*zoom)*mix(1,.38,crowding)
  if(marker){
   marker.material.opacity=spark.material.opacity=a*(.83+.17*sin(3*t))
   marker.scale.setScalar(.84+.17*sin(3*t)+zoom)
  }else for(const o of disc.children.slice(4))o.material.opacity=.68*a*mix(1,.62,crowding)
  return disc
 }
}
function web(parent){
 const dots=[],nodes=[]
 for(let i=0;i<370;i++){
  let u=rand()*TAU,r=pow(rand(),.34)*3.42,v=rand()*2-1
  nodes.push(new T.Vector3(r*sqrt(1-v*v)*cos(u),v*r,r*sqrt(1-v*v)*sin(u)))
 }
 for(let [i,n] of nodes.entries()){
  const closest=nodes.map((m,j)=>[n.distanceToSquared(m),j]).sort((a,b)=>a[0]-b[0]).slice(1,6)
  for(let [,j] of closest){
   if(j<i)continue
   let end=nodes[j],bend=new T.Vector3(noise(),noise(),noise()).multiplyScalar(.13)
   for(let k=0;k<105;k++){
    let t=rand(),q=n.clone().lerp(end,t).addScaledVector(bend,sin(t*PI))
    let w=.022+pow(rand(),4)*.16
    dots.push([q.x+noise()*w,q.y+noise()*w,q.z+noise()*w,0])
   }
  }
  for(let k=0;k<112;k++){
   let w=pow(rand(),2)*.22
   dots.push([n.x+noise()*w,n.y+noise()*w,n.z+noise()*w,1])
  }
 }
 const cloud=volume(parent,dots.length,(emit,i)=>{
  const [x,y,z,center]=dots[i]
  let glow=i%12===0,b=(.25+.75*rand())*(glow?.06:.54)
  let red=center&&i%3!==0
  emit(i,x,y,z,b*(red?1.8:.48),b*(red?.89:.56),b*(red?.43:1.18),glow?16+rand()*20:1+rand()*1.68)
 })
 // Thin Fresnel shell represents the observer's horizon.
 const sphere=new T.Mesh(new T.SphereGeometry(3.52,160,100),new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{a:{value:0}},
  vertexShader:`varying vec3 v,n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 v,n;uniform float a;void main(){float d=1.-abs(dot(normalize(v),normalize(n)));gl_FragColor=vec4(vec3(.34,.56,1.)*pow(d,3.)*.45+vec3(1.,.62,.44)*pow(d,16.),a);}`
 }))
 parent.add(sphere)
 const glow=flare(parent,13,0x695af3,.32),spot=flare(parent,.5,0xffd092,.86)
 return (t,a,res,final)=>{
  cloud(t,a*(1.7-.91*final),res)
  sphere.material.uniforms.a.value=final*a
  glow.material.opacity=.32*a*final;spot.material.opacity=a
 }
}
export function deepSpace(scene){
 const space=group(scene)
 const stars=volume(space,11600,(emit,i)=>{
  const u=rand()*TAU,r=rand()*18+1
  let b=.22+rand()*.84
  emit(i,r*cos(u),r*sin(u),rand()*21-15,b*.78,b*.84,b,1+pow(rand(),4)*2.15)
 })
 const home=group(scene),neighbor=group(scene),universe=group(scene)
 const milky=galaxy(home,false),andromeda=galaxy(neighbor,true),net=web(universe)
 const solarPos=new T.Vector3()
 return (t,p,ratio,x,y,resolution)=>{
  const res=resolution*min(1.5,max(.72,innerHeight/840))
  space.visible=p>1.35
  if(space.visible){
   space.rotation.z=t*.006
   space.position.z=.3*sin(t*.16)-.85*(p-2)
   stars(t,smooth(1.35,1.87,p)*(1-.78*smooth(7.5,8.4,p)),res)
  }
  home.visible=p>4.18&&p<6.91
  neighbor.visible=p>6.2&&p<7.84
  universe.visible=p>7.22
  const fit=min(1,ratio*.65)
  const compactness=1-smooth(.46,1.06,ratio)
  if(p>5.39&&p<5.57)home.visible=false
  if(home.visible){
   let arm=1-smooth(5,6,p),out=smooth(6,6.96,p),alpha=smooth(4.18,4.71,p)*(1-out)
   let disc=milky(t,alpha,res,arm,compactness)
   home.rotation.set(.74-arm*.43+y*.12+.09*sin(t*.13),x*.14,.16+.17*arm+.05*cos(t*.13),'ZXY')
   let scale=mix(.8*fit,3.78,arm)+5*(1-smooth(4.22,5,p))
   home.scale.setScalar(scale*(1-.92*out))
   solarPos.set(2.78,.06,-.96).applyEuler(disc.rotation).applyEuler(home.rotation).multiplyScalar(scale)
   home.position.set(-solarPos.x*arm-5*out,1.31-solarPos.y*arm, -1-solarPos.z*arm-4*out)
  }
  if(neighbor.visible){
   let a=smooth(6.2,7,p),b=smooth(7,7.84,p)
   neighbor.rotation.set(.37+.077*sin(t*.26)+y*.11,x*.18,-.36,'ZXY')
   neighbor.scale.setScalar(fit*(.15+.81*a)*(1-b*.99))
   neighbor.position.set(5.3*(1-a),1.23,-1-3*(1-a)-6*b)
   andromeda(t,smooth(6.2,6.74,p)*(1-b),res,0,compactness)
  }
  if(universe.visible){
   let end=smooth(8,9,p)
   universe.rotation.set(.25*sin(t*.2)+y*.21,t*.047+x*.2,.22)
   universe.position.y=end*1.37
   universe.scale.setScalar(mix(3.03+3*(1-smooth(7.22,8,p)),.75*min(1,ratio*1.45),end))
   net(t,smooth(7.22,7.82,p),res,end)
  }
 }
}
