import * as T from 'three'
import {planet,texture,flare,group,smooth,mix,random as R,noise as N} from './world.js'
import {volume} from './deep.js'
const tau=Math.PI*2,{sin,cos,min,max,sqrt,pow}=Math

// Saturn's broad disk dissolves into separate orbiting ice grains as the camera approaches.
function ice(scene){
 const sys=group(scene),sat=planet(sys,'saturn',1.68),tilt=group(sys)
 sat.rotation.z=-.24
 const ring=new T.RingGeometry(1.99,3.9,288,1),uv=ring.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,i<uv.count/2?.001:.999,.5)
 const annulus=new T.Mesh(ring,new T.MeshBasicMaterial({map:texture('2k_ring'),transparent:true,depthWrite:false,side:T.DoubleSide,color:0xf1d8be}))
 annulus.rotation.x=-Math.PI/2;tilt.add(annulus)
 const cloud=volume(tilt,29000,(emit,i)=>{
  const a=R()*tau,r=2+R()*1.92,b=(.18+R()*.58)*(r>3.2&&r<3.36?.06:.84)*(.68+.32*cos(99*r))
  emit(i,r*cos(a),N()*.022,r*sin(a),b,b*.93,b*.81,1.1+R()*1.45)
 })
 const fragments=new T.InstancedMesh(new T.DodecahedronGeometry(.055,0),new T.MeshStandardMaterial({color:0xcec1b6,flatShading:true,transparent:true,roughness:.82}),420)
 fragments.frustumCulled=false;scene.add(fragments)
 const obj=new T.Object3D(),pieces=Array.from({length:fragments.count},()=>[R()*28,N()*.78,R()*10, .17+R()**3*1.2,R()*tau])
 return(t,p,r,x,y,res)=>{
  sys.visible=fragments.visible=p>5.435&&p<6.82
  if(!sys.visible)return
  const a=smooth(5.435,5.94,p),b=smooth(6.07,6.82,p),alpha=smooth(5.435,5.64,p)*(1-smooth(6.3,6.82,p))
  const s=min(1,r*.887)
  sys.scale.setScalar(s*(.32+1.1*a+.9*b))
  sys.position.set(-1.1*s*min(1,max(.14,r-.24))+9*b,1.36+sin(t*.16)*.12,-.9-5*(1-a)+2*b)
  tilt.rotation.set(.26+y*.07+.055*sin(t*.22),.07*t,-.21,'ZXY')
  sat.rotation.y=t*.18
  sat.material.uniforms.opacity.value=alpha
  sat.material.uniforms.lightDir.value.set(-.84,.42,.28)
  annulus.material.opacity=alpha*.92
  cloud(t,.65*alpha,res)
  fragments.material.opacity=alpha*.92
  for(let i=0;i<pieces.length;i++){
   const [u,v,z,h,w]=pieces[i],d=(z+t*.35+4*(p-5))%10
   const X=((u+t*.34+3*p)%28-14)
   obj.position.set(X,v-X*.183-.32+.12*sin(w+t*.17),d-1.05)
   obj.rotation.set(t*.13+w,t*.21-w,w)
   const k=h*smooth(0,1,d)*(1-smooth(8,10,d))
   obj.scale.set(k,k*.68,k*1.2);obj.updateMatrix()
   fragments.setMatrixAt(i,obj.matrix)
  }
  fragments.instanceMatrix.needsUpdate=true
 }
}

// The terrain and cloud cover on Proxima b are deliberately speculative.
function nearby(scene){
 const sys=group(scene),star=planet(sys,'sun',1)
 const glow=flare(sys,11,0xff4422,.8),edge=flare(sys,6,0xff6a20,.85)
 star.material.fragmentShader=star.material.fragmentShader.replace('vec3(1.,.29+heat*.8,.03+heat*.48)','vec3(.89+heat*.2,.08+heat*.52,.026+heat*.19)')
 const exo=planet(scene,'mars',1)
 exo.material.uniforms.rock={value:texture('2k_mercury')}
 exo.material.uniforms.air={value:texture('2k_earth_clouds')}
 exo.material.fragmentShader=exo.material.fragmentShader.replace('uniform sampler2D tex,night,clouds;','uniform sampler2D tex,night,clouds,rock,air;').replace('gl_FragColor=vec4(color,opacity);',`
  float rockval=texture2D(rock,vec2(1.-vUv.x,vUv.y)).g;
  vec3 land=mix(vec3(.05,.125,.19),vec3(.81,.52,.37),smoothstep(.34,.47,base.r*.45+rockval*.62));
  float veil=texture2D(air,vec2(vUv.x*2.+time*.002,1.-vUv.y)).r;
  color=mix(land,vec3(.82,.78,.73),veil*.58)*(.047+pow(max(0.,lum),.65)*vec3(1.5,.83,.57));
  color+=pow(rim,4.)*(vec3(.14,.29,.51)*.6+day*vec3(.92,.45,.23));
  gl_FragColor=vec4(color,opacity);`)
 const loops=group(sys)
 for(let i=0;i<62;i++){
  const a=R()*tau,h=.02+.28*R()**2
  const arc=Array.from({length:40},(_,j)=>{
   const f=j/39,th=a+(f-.5)*h*1.6,radius=.96+h*sin(f*Math.PI)
   return new T.Vector3(cos(th)*radius,sin(th)*radius,N()*.03)
  })
  loops.add(new T.Line(new T.BufferGeometry().setFromPoints(arc),new T.LineBasicMaterial({color:0xff7338,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))
 }
 return (t,p,r,x,y)=>{
  sys.visible=exo.visible=p>7.32&&p<9.75
  if(!sys.visible)return
  const a=smooth(7.32,8,p),b=smooth(8,9,p),c=smooth(9,9.75,p),s=min(1,r*1.34)
  const alpha=smooth(7.32,7.8,p)*(1-c)
  sys.position.set((-1.16-b*3.31)*s,1.32+.81*b,-2-2*b)
  sys.scale.setScalar((.06+a*2.23)*(1-b*.85)*s)
  star.material.uniforms.opacity.value=alpha;star.rotation.y=t*.13
  loops.rotation.z=t*.044
  loops.children.forEach((l,i)=>l.material.opacity=(.29+.17*sin(t*1.3+i))*alpha)
  edge.material.opacity=alpha*(.9+.08*sin(t*.77));glow.material.opacity=.74*alpha
  exo.position.set((2.65+.62*sin(t*.24)-b*1.59)*s,1.35+.2*cos(t*.23),-1+.41*b)
  exo.scale.setScalar((.155+2.12*b)*(1-c*.96)*s)
  exo.rotation.set(.17,t*.077+.12*x,-.21)
  const u=exo.material.uniforms;u.time.value=t;u.lightDir.value.set(-.96,.23,-.23+.36*b);u.opacity.value=alpha
 }
}

// A dusty stellar nursery and a separate expanding supernova remnant.
function nurseries(scene){
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const cloud=group(scene),shell=group(scene)
 const filaments=Array.from({length:76},()=>[N()*4.2,N()*2.3,N()*1.6,R()*tau,R()*2.7,R()])
 const gas=volume(cloud,17400,(emit,i)=>{
  const [x,y,z,a,len,w]=filaments[i%filaments.length],u=N()*len,fluff=i%5!==0
  const X=x+u*cos(a)+N()*.77,Y=y+u*sin(a)+.37*sin(2*u+a)+N()*.51,Z=z+N()*.83
  const heat=Math.exp(-.129*(X*X+Y*Y)),v=(fluff?.009+.035*R():.08+R()*.76)
  const blue=w<.46
  emit(i,X,Y,Z,(blue?.33:1.21)*v,(.32+heat*.42)*v,(blue?1.29:.45+heat*.59)*v,fluff?12+R()*50:1+R()*2.4)
 })
 const knots=[]
 for(let i=0;i<52;i++){
  const x=N()*3.6,y=N()*1.9,z=N()*.93
  knots.push(flare(cloud,(i<4?2:1)*(.12+R()*.67),i%3?0xd8ecff:0xffc1aa,.72,x,y,z))
 }
 const heart=flare(cloud,3.6,0xffb589,.94),seed=flare(cloud,.95,0xfffbe0,1)
 const ribs=Array.from({length:224},()=>[R()*tau,R()*2-1,R(),R()*tau])
 const blast=volume(shell,32000,(emit,i)=>{
  const [a,height,f,b]=ribs[i%ribs.length],rad=.51+f*.56+N()*.245
  let u=N()*.63,phi=a+u,lat=height+.11*sin(u*9+b)+N()*.056
  let h=sqrt(max(.003,1-lat*lat)),X=rad*h*cos(phi),Y=rad*lat,Z=rad*h*sin(phi)
  const haze=i%4===0,temp=i%6===1||f<.45
  const intensity=(haze?.046:.67)*(.12+R()*.77)
  emit(i,X*1.24,Y*.95,Z,intensity*(temp?.26:1.09),intensity*(temp?.77:.47),intensity*(temp?1.21:.18),haze?12+R()*25:1+R()*2.22)
 })
 const flash=flare(shell,5.8,0xffc58d,.83),core=flare(shell,1,0xc4f4ff,1),pulse=flare(shell,1.7,0x47a9ff,.57)
 let first=0,was=false
 return (t,p,r,x,y,res)=>{
  const s=min(1,r*1.24)
  cloud.visible=p>9.24&&p<10.77
  if(cloud.visible){
   const a=smooth(9.24,10,p),b=smooth(10,10.77,p),v=smooth(9.24,9.84,p)*(1-b)
   cloud.scale.setScalar(.5+.54*a+1.9*b);cloud.position.set(x*.25,1.34,-3.6*(1-a)+3*b)
   cloud.rotation.set(.1*sin(t*.13),.21*sin(.17*t)+x*.14,.14+.09*sin(t*.11))
   knots.forEach((o,i)=>o.material.opacity=v*(.6+.28*sin(t*1.6+i)))
   seed.material.opacity=v;heart.material.opacity=(.74+.21*sin(.8*t))*v
   gas(t,v*.9,res)
  }
  shell.visible=p>10.3&&p<11.8
  if(!shell.visible){was=false;return}
  if(!was){first=t;was=true}
  const age=reduced?6:t-first
  const v=smooth(10.3,10.86,p)*(1-smooth(11.18,11.8,p)),spread=1-Math.exp(-1.17*age)
  const bright=Math.exp(-age*1.05)
  shell.scale.setScalar(s*(.34+1.73*spread+.043*sin(t*.38))*(1+2*smooth(11,11.8,p)))
  shell.rotation.set(.23+.08*y,t*.052+x*.12,.37)
  shell.position.set(0,1.33,-.73)
  core.material.opacity=v;flash.material.opacity=(.073+bright)*v
  pulse.material.opacity=(.42+.16*sin(t*2.3))*v
  blast(t,v*spread**2,res)
 }
}
export function additions(scene){
 const plays=[ice(scene),nearby(scene),nurseries(scene)]
 return (...args)=>plays.forEach(run=>run(...args))
}
