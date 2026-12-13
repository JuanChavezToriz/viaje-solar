import * as T from 'three'
import {smooth} from './world.js'
const {sin,cos,PI,min,max}=Math
let seed=1285
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function mesh(parent,g,m){
 const part=new T.Mesh(g,m);parent.add(part);return part
}
function wires(scene){
 const rig=new T.Group();scene.add(rig)
 const dark=new T.MeshBasicMaterial({color:0x050914,transparent:true})
 const spans=[]
 for(let j=0;j<3;j++){
  const cable=new T.Mesh(new T.CylinderGeometry(1,1,1,6,92,true),dark)
  const pos=cable.geometry.attributes.position,orig=pos.array.slice()
  cable.frustumCulled=false;rig.add(cable)
  spans.push({pos,orig})
 }
 const fixtures=[]
 for(const u of [.24,.25,.254,.78,.795]){
  const joint=mesh(rig,new T.CylinderGeometry(.021,.021,.078,10),dark)
  joint.rotation.z=1.57;fixtures.push([joint,u])
 }
 const birds=[]
 for(const u of [.72,.744]){
  const bird=new T.Group();rig.add(bird)
  const shape=new T.SphereGeometry(1,14,10)
  const body=mesh(bird,shape,dark);body.scale.set(.083,.058,.047);body.rotation.z=.7
  const head=mesh(bird,shape,dark);head.scale.setScalar(.04);head.position.set(.051,.061,0)
  const tail=mesh(bird,new T.ConeGeometry(.031,.119,5),dark);tail.position.set(-.078,-.044,0);tail.rotation.z=2.04
  const beak=mesh(bird,new T.ConeGeometry(.014,.04,6),dark);beak.position.set(.094,.06,0);beak.rotation.z=-1.46
  const wings=[-1,1].map(side=>{
   const wing=mesh(bird,new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-.057,0,0,-.055,.23,side*.11,.096,.154,side*.08,.036,.012,0],3)).setIndex([0,1,2,0,2,3]),dark)
   return wing
  })
  birds.push({bird,head,u,wings})
 }
 dark.side=T.DoubleSide
 return(t,p,r,x,y)=>{
  rig.visible=p<.57
  if(!rig.visible)return
  const lift=smooth(0,.62,p),width=r*10*1.04
  dark.opacity=1-smooth(.31,.55,p)
  const Y=(u,j)=>4.85-(j===2?1-u:u)*.62+.19*j-(j===2?.63:.77)*sin(u*PI)+(.082*sin(t*1.43+j*.25)+.025*sin(t*3.34))*sin(u*PI)-9.2*lift
  const Z=(u,j)=>.08*j+.11*sin(t*1.3+j)*sin(u*PI)
  rig.position.set(-x*.045,-.014*y,0)
  spans.forEach(({pos,orig},j)=>{
   const radius=j===0?.011:.0075
   for(let k=0;k<pos.count;k++){
    const u=orig[3*k+1]+.5
    pos.setXYZ(k,(u-.5)*width,Y(u,j)+orig[3*k]*radius,Z(u,j)+orig[3*k+2]*radius)
   }
   pos.needsUpdate=true
  })
  for(const [obj,u] of fixtures)obj.position.set((u-.5)*width,Y(u,0),Z(u,0))
  birds.forEach(({bird,head,u,wings},i)=>{
   const flight=smooth(.038+i*.044,.49,p)
   bird.position.set((u-.5)*width+(i?2.4:-2.2)*flight,Y(u,0)+.088+6*flight,Z(u,0)-flight*2)
   bird.scale.setScalar(min(1,.58+r*.3)*(1-.44*flight));bird.rotation.y=i?2.95:.24
   head.position.y=.059+.014*sin(3*t+i)*cos(1.44*t)
   wings.forEach((w,k)=>{w.visible=flight>.001;w.rotation.x=(k?1:-1)*(1.43+sin(t*17+i)*.98)})
  })
 }
}
// Seamless multiscale noise. R is a turbulent height map, G/B carry fine grain.
export function weatherMap(){
 const n=512,buf=new Uint8Array(n*n*4)
 const v=new Float32Array(n*n)
 for(let m=4;m<=512;m*=2){
  const cells=Float32Array.from({length:m*m},()=>rand()-.5)
  const weight=.73*(4/m)**.58
  for(let j=0;j<n;j++){
   const y=j*m/n,j0=(y|0)*m,j1=(j0+m)%(m*m);let b=y%1;b*=b*(3-2*b)
   for(let i=0;i<n;i++){
    const x=i*m/n,i0=x|0,i1=(i0+1)%m,k=j*n+i;let a=x%1;a*=a*(3-2*a)
    const h=((1-a)*cells[j0+i0]+a*cells[j0+i1])*(1-b)+((1-a)*cells[j1+i0]+a*cells[j1+i1])*b
    v[k]+=h*weight
    if(m===64)buf[k*4+1]=128+h*250
    if(m===512){buf[k*4]=max(0,min(255,128+v[k]*246));buf[k*4+2]=128+h*250;buf[k*4+3]=255}
   }
  }
 }
 const map=new T.DataTexture(buf,n,n)
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
 return map
}
const vertex='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,1.,1.);}'
function overlay(scene,uniforms,fragmentShader,order){
 const layer=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,transparent:true,depthTest:false,depthWrite:false}))
 layer.frustumCulled=false;layer.renderOrder=order;return layer
}
const streets=`
 float bend(float z){return sin(z*.0057+.82)*75.+sin(z*.011)*16.+sin(z*.0013)*179.;}
 float curve(float x){return cos(x*.0038)*74.+sin(.0091*x)*13.;}
 vec3 terrain(vec3 v){
  v.x+=bend(v.z);v.z+=curve(v.x);
  return v;
 }
 `
function rooftops(scene,noise){
 const city=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.15,7200)
 const tex=new T.WebGLRenderTarget(2,2,{depthBuffer:true})
 const uniforms={cloud:{value:noise},tick:{value:0},aspect:{value:1},skyline:{value:.77},pan:{value:0}}
 const sky=overlay(city,uniforms,`
 varying vec2 uv0;
 uniform sampler2D cloud;uniform float tick,aspect,skyline,pan;
 void main(){
  vec2 q=(uv0-vec2(.5,skyline))*vec2(aspect,1.);
  float x=q.x+pan;
  float g=exp(-4.6*length(vec2(x-.13,q.y*2.1)));
  float streak=texture2D(cloud,vec2(.34*x+.002*tick,q.y*3.)).r;
  vec3 c=mix(vec3(.91,.395,.263),vec3(.043,.089,.207),smoothstep(-.081,.22,q.y+.08*streak));
  c+=vec3(.88,.44,.13)*g*.81;
  c+=vec3(.28,.19,.16)*(streak-.5);
  for(int i=0;i<4;i++){
   float l=float(i);float r=texture2D(cloud,vec2(x*.52+.21*l,.34*l)).r+.12*texture2D(cloud,vec2(x*2.,.13*l)).r;
   float y=.043+.118*r-.026*l-.051*g;
   vec3 ridge=mix(vec3(.235,.213,.34),vec3(.044,.073,.145),l*.32)+vec3(.49,.163,.044)*g;
   ridge+=vec3(.063,.058,.082)*smoothstep(.0,.056,y-q.y);
   c=mix(c,ridge,1.-smoothstep(y-.0015,y+.0015,q.y));
  }
  gl_FragColor=vec4(c,1.);
 }`,-5)
 sky.material.transparent=false
 const grid=new T.Group();city.add(grid);grid.rotation.y=.29
 const box=new T.BoxGeometry(),mat=new T.ShaderMaterial({uniforms,
 vertexShader:streets+`
 varying vec3 w,n;varying vec2 st;varying float id,dist;
 void main(){
  vec4 a=instanceMatrix*vec4(position,1.);
  if(a.y>.1||instanceMatrix[3].y>.1)a.xyz=terrain(a.xyz);
  w=a.xyz;
  id=fract(sin(dot(instanceMatrix[3].xz,vec2(12.989,7.275)))*941.12);
  n=normal;
  st=vec2(uv.x*length(instanceMatrix[abs(n.x)>.5?2:0].xyz)/3.,uv.y*length(instanceMatrix[1].xyz)/3.4);
  vec4 eye=modelViewMatrix*a;dist=-eye.z;gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:streets+`
 varying vec3 w,n;varying vec2 st;varying float id,dist;
 uniform sampler2D cloud;
 float hash(vec2 a){return fract(sin(dot(a,vec2(34.31,41.774)))*3546.437);}
 void main(){
  vec2 coord=w.xz;
  coord.y-=curve(coord.x);
  coord.x-=bend(coord.y);
  vec2 f=abs(fract(coord/80.)-.5)*80.;
  float road=min(f.x,f.y);
  float district=texture2D(cloud,w.xz*.00057).r;
  vec3 c=vec3(.064,.078,.13)*(.5+id*.79+.26*n.x);
  vec3 amber=mix(vec3(1.,.38,.115),vec3(.98,.73,.51),id*id);
  if(n.y>.5){
   float grain=texture2D(cloud,w.xz*.012).g;
   c*=.79+grain*.41;
   c+=vec3(.061,.018,.0)*id;
   if(w.y<.1){
    float block=hash(floor(coord/80.+.5));
    float major=max(step(.86,hash(vec2(floor(coord.x/80.+.5),.71))),step(.85,hash(vec2(.57,floor(coord.y/80.+.5)))));
    float local=.036+.41*block*block+.47*major;
    c+=amber*local*(.3+.8*district)*(.75+.25*grain)*exp(-road*.23);
    c*=.7;
   }
  }else{
   float lamp=hash(floor(st)+id);
   vec2 frame=abs(fract(st)-.5);
   float windows=(1.-smoothstep(.19,.39,max(frame.x,frame.y)))*step(.72,lamp);
   c+=amber*(windows*.78+.06)*(.4+id);
  }
  c+=vec3(1.,.34,.045)*.32*exp(-road*.068)*district;
  float haze=smoothstep(200.,3200.+420.*sin(w.x*.006),dist);
  c=mix(c,vec3(.139,.139,.233),haze);
  gl_FragColor=vec4(c,1.);
 }`})
 const houses=new T.InstancedMesh(box,mat,10500),obj=new T.Object3D()
 houses.frustumCulled=false;grid.add(houses)
 let pos=[],colors=[],idx=0
 function building(x,z,w,h,d){
  obj.position.set(x,h*.5,z);obj.scale.set(w,h,d);obj.updateMatrix();houses.setMatrixAt(idx++,obj.matrix)
 }
 building(0,-2030,9800,.015,5560)
 for(let j=-46;j<4;j++)for(let i=-43;i<44;i++){
  const X=i*80,Z=j*80,m=rand(),a=rand()
  if(Math.abs(X)<1650&&j>-30&&m>.08){
   for(let k=0;k<6;k++){
    const rise=1+5*Math.exp(-((X+510)**2+(Z+1240)**2)/95000)
    building(X+(k%3-1)*22+rand()*3,Z+(k<3?-16:16),14+rand()*7,(4+rand()**3*20)*rise,19+rand()*10)
   }
  }
  if(m>.19)for(let k=0;k<9;k++){
   const b=(rand()*.91+.32)*(.28+1.16*m)
   pos.push(X+(k<4?38:rand()*80-40),5,Z+(k<4?rand()*80-40:38))
   colors.push(b*(a>.94?.5:1.4),b*(a>.94?.86:.67),b*(a>.94?1.1:.24))
  }
 }
 houses.count=idx
 function lights(points,shades,car){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('tint',new T.Float32BufferAttribute(shades,3))
  const m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{...uniforms,size:{value:1}},
  vertexShader:streets+`
   uniform float tick,size;attribute vec3 tint;varying vec3 glow;
   void main(){
    vec3 v=position;
    ${car?'v.z=-mod(-position.z+sign(tint.r-1.)*tick*15.,2520.);':''}
    vec4 e=modelViewMatrix*vec4(terrain(v),1.);
    gl_Position=projectionMatrix*e;
    glow=tint*(1.-smoothstep(1170.,2980.,-e.z));
    gl_PointSize=clamp(size*${car?'18.':'15.'}/max(1.,-e.z),2.,33.);
   }
  `,fragmentShader:`varying vec3 glow;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(glow,(.85*exp(-29.*d)+.23*exp(-7.*d))*(1.-smoothstep(.36,.5,d)));}`})
  const dots=new T.Points(g,m);dots.frustumCulled=false;grid.add(dots);return m.uniforms.size
 }
 const lamp=lights(pos,colors,false)
 pos=[];colors=[]
 for(let i=0;i<820;i++){
  const red=i%2===1
  pos.push((Math.floor(rand()*25)-12)*80+40+(red?2:-2),2,-rand()*2520)
  colors.push(...(red?[2.8,.24,.051]:[.98,1.6,2.2]))
 }
 const cars=lights(pos,colors,true)
 const blend={image:{value:tex.texture},opacity:{value:0}}
 const plate=overlay(scene,blend,`
 uniform sampler2D image;uniform float opacity; varying vec2 uv0;
 void main(){
  vec3 c=texture2D(image,uv0).rgb;
  c*=1.-.48*smoothstep(.38,.87,length(uv0-.5));
  gl_FragColor=vec4(c,opacity);
 }`,-45)
 return(renderer,t,p,r,x,y)=>{
  plate.visible=p>.27&&p<1.81
  if(!plate.visible)return
  const height=min(renderer.domElement.height,1200,Math.round(2050/r)),width=Math.round(height*r)
  if(width!==tex.width||height!==tex.height)tex.setSize(width,height)
  lamp.value=cars.value=height
  const u=smooth(.27,1,p),v=smooth(1,1.89,p)
  camera.position.set(x*12+sin(t*.13)*19,65+285*u+1600*v+5*sin(t*.23),99-170*u-115*v+15*cos(t*.18))
  const pitch=.083+.228*u+.63*v+.015*y+.006*cos(t*.22)
  camera.rotation.set(-pitch,-.035*x+.018*sin(t*.096),-.018*sin(t*.075),'YXZ')
  camera.aspect=r;camera.updateProjectionMatrix()
  uniforms.tick.value=t;uniforms.aspect.value=r;uniforms.pan.value=-camera.rotation.y
  uniforms.skyline.value=.5+Math.tan(pitch)*1.072-1.11*camera.position.y/3650
  blend.opacity.value=smooth(.27,.67,p)*(1-smooth(1.09,1.81,p))
  renderer.setRenderTarget(tex);renderer.render(city,camera);renderer.setRenderTarget(null)
 }
}
export function ascent(scene,map){
 const cables=wires(scene),city=rooftops(scene,map),storm=hurricane(scene,map)
 return(renderer,t,p,r,x,y)=>{cables(t,p,r,x,y);city(renderer,t,p,r,x,y);storm(t,p,r,x,y)}
}

// A displaced cloud deck. The eyewall and outer rain bands turn at different rates.
function hurricane(scene,weather){
 const uniforms={fieldMap:{value:weather},tm:{value:0},aspect:{value:1},opacity:{value:0},scaleV:{value:1},pointer:{value:new T.Vector2()}}
 const shape=`
 uniform float tm,aspect,scaleV;uniform vec2 pointer;uniform sampler2D fieldMap;
 mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
 vec2 twist(vec2 q){
  float d=length(q);
  return spin(2.42*log(.10+d)-tm*.037+.16*sin(tm*.21+d*6.)+.08*sin(tm*.36-d*9.))*q;
 }
 float structure(vec2 q){
  float d=length(q);
  vec2 w=twist(q);
  vec2 bend=texture2D(fieldMap,w*.61).rg-.5;
  vec2 k=w+.039*bend+.033*(texture2D(fieldMap,q*1.3).rg-.5);
  float arms=.67*texture2D(fieldMap,k*.54).r+.33*texture2D(fieldMap,1.23*k).r;
  float waves=sin(atan(w.y,w.x)*4.+.82*sin(atan(w.y,w.x)*3.+3.)+2.4*arms);
  float spiral=arms*.68+waves*.123+.54-.85*d+.21*(texture2D(fieldMap,q*1.43+tm*.002).r-.5);
  float core=.74+.21*arms+.044*sin(25.*d);
  return smoothstep(.043,.074,d+.009*bend.x)*mix(core,spiral,smoothstep(.14,.41,d));
 }
 `
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:shape+`
 varying vec2 q,texpos;
 void main(){
  texpos=uv;
  q=(uv-vec2(.5,.616))*vec2(aspect,1.25)*scaleV+.022*pointer;
  float h=structure(q);
  gl_Position=vec4(position.xy*1.012+vec2(.01*pointer.x,.032+.016*pointer.y)*max(h,0.),0.,1.);
 }`,
 fragmentShader:shape+`
 varying vec2 q,texpos;uniform float opacity;
 void main(){
  float r=length(q);vec2 w=twist(q);
  vec2 gust=texture2D(fieldMap,w*1.7+.003*tm).rg-.5;
  float fine=texture2D(fieldMap,w*2.7+.018*gust).r-.5;
  float curls=texture2D(fieldMap,q*7.+.3*gust.x+.08*w+.004*tm).r-.5;
  float f=structure(q);
  vec2 eddy=spin(-tm*.043)*q;
  float clumps=texture2D(fieldMap,eddy*3.+.05*gust).r-.5;
  float h=f+.17*fine+.13*curls+.19*clumps+.07*(texture2D(fieldMap,22.*eddy+.05*w).r-.5);
  float cloud=smoothstep(.19,.62,h);
  vec2 grad=vec2(dFdx(h),dFdy(h))/max(.0004,length(dFdy(q)));
  vec3 N=normalize(vec3(-grad*.035,1.));
  float sun=dot(N,normalize(vec3(-.71,.53,.46)));
  float shadow=structure(q+vec2(-.023,.011));
  float light=clamp(.68*sun+.44*smoothstep(-.14,.16,h-shadow)+.24,0.,1.);
  float deep=texture2D(fieldMap,q*.8+.003*tm).r;
  vec3 sea=mix(vec3(.008,.048,.121),vec3(.06,.26,.39),deep*.69);
  sea*=1.-.55*smoothstep(.28,.56,shadow);
  vec3 bank=mix(vec3(.157,.24,.415),vec3(.97,.91,.84),light);
  bank+=vec3(.21,.095,.028)*max(0.,.31+q.y-q.x);
  bank*=.43+.57*smoothstep(.18,.9,h);
  vec3 c=mix(sea,bank,cloud);
  float cirrus=smoothstep(.49,.86,texture2D(fieldMap,spin(r*.3+.19)*w*.84+.043*gust-.026*clumps+.001*tm).r);
  c+=vec3(.36,.49,.6)*cirrus*smoothstep(.12,.38,r)*.33;
  float lightning=pow(max(0.,cos(tm*.88)),190.)+.46*pow(max(0.,cos(tm*.88+.23)),290.);
  c+=vec3(.33,.55,.86)*lightning*exp(-length(q-spin(tm*.048)*vec2(-.28,.11))*22.);
  c+=vec3(.13,.18,.21)*smoothstep(.18,.51,q.y);
  c*=1.-.74*smoothstep(.14,.46,.54-texpos.y);
  c*=1.-.41*smoothstep(.32,.78,length(texpos-.5));
  gl_FragColor=vec4(c,opacity);
 }`})
 const bank=mesh(scene,new T.PlaneGeometry(2,2,192,144),mat)
 bank.frustumCulled=false;bank.renderOrder=45
 return(t,p,r,x,y)=>{
  bank.visible=p>2.15&&p<3.88
  if(!bank.visible)return
  uniforms.tm.value=t;uniforms.aspect.value=r;uniforms.pointer.value.set(x,y)
  uniforms.scaleV.value=(.24+1.42*smooth(2.15,3,p)+3.65*smooth(3,3.96,p))/min(1,r*1.69)
  uniforms.opacity.value=smooth(2.15,2.78,p)*(1-smooth(3.16,3.88,p))
 }
}
