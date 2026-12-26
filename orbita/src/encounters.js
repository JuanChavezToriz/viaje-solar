import * as T from 'three'
import {model} from './models.js'
import {smooth,flare,group,texture} from './world.js'

// The background light bends around the dark silhouette. This is an artistic
// approximation, with separate near, far and secondary images of the disk.
function lens(scene){
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,transparent:true,
  uniforms:{time:{value:0},aspect:{value:1},fade:{value:0},zoom:{value:1},angle:{value:0},milky:{value:texture('2k_stars_milky_way')}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  uniform float time,aspect,fade,zoom,angle;
  uniform sampler2D milky;
  varying vec2 vUv;
  float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
  }
  float snoise(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
  }
  float gas(float r,float az){
   float rot=az-time*1.05/pow(max(.72,r),1.35)+r*1.65;
   vec2 u=vec2(r*7.+.31*sin(rot*2.),sin(rot)*1.65+cos(rot*3.)*.43);
   float n=.44*snoise(u)+.28*snoise(u*2.5)+.16*snoise(u*6.)+.12*snoise(u*16.);
   return (.15+2.5*n*n)*(.7+.3*sin(r*111.+n*4.));
  }
  vec3 tint(float b){
   b=max(0.,b);
   return vec3(1.-exp(-2.5*b),1.-exp(-1.24*b),1.-exp(-.54*b))*(.88+min(.28,b*.23));
  }
  void main(){
   vec2 q=(vUv-vec2(.5,.635))*vec2(aspect,1.)/(zoom*.144*min(1.,aspect*1.21));
   float rot=.124+.043*sin(time*.14);
   vec2 p=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*q;
   float r=max(.001,length(p)), az=atan(p.y,p.x),tilt=.135+.028*sin(.26*time)+angle*.045;
   vec2 uv=p*(1.-.97/(r*r))*.052+vec2(.5+.001*time,.48);
   vec3 sky=texture2D(milky,uv).rgb*vec3(.41,.44,.66)+vec3(.006,.014,.039);
   vec2 cell=uv*510.;
   sky+=pow(hash(floor(cell)),17.)*exp(-length(fract(cell)-.5)*10.)*.9;
   float beam=1.1-.58*p.x/r;
   float e=abs(p.y);
   // Far side wraps above the shadow. The dimmer secondary image curves below.
   float side=p.y>0.?1.:.43;
   float y=e/(.97+tilt*.5);
   float rho=length(vec2(p.x*.83,y));
   float path=1.+(r-1.)*(1.+e/r*(p.y>0.?1.1:3.4));
   float arc=exp(-max(0.,path-1.)*2.55)*smoothstep(.96,1.11,rho)*gas(path,az)*side*2.35;
   float fog=exp(-abs(r-1.)*2.05)*.25;
   float ring=exp(-abs(r-1.)*93.)*1.7+exp(-abs(r-1.)*24.)*.42;
   vec3 back=sky+tint((arc+fog+ring)*beam);
   back*=smoothstep(.974,1.,r);
   float z=(p.y+.057/(.45+sqrt(.13+p.x*p.x)))/tilt;
   float d=length(vec2(p.x,z));
   float nearSide=1.-smoothstep(-.13,.12,p.y);
   float disk=smoothstep(1.25,1.65,d)*exp(-max(0.,d-1.55)*.69)*gas(d,atan(z,p.x));
   float band=exp(-abs(p.y+.09)*10.)*exp(-abs(p.x)*.48);
   float outer=exp(-abs(p.y)*3.4)*exp(-abs(p.x)*.48);
   float front=(disk*1.65*(.12+.88*nearSide)*smoothstep(.8,1.5,abs(p.x)+nearSide*2.)+band*.46+outer*.22);
   vec3 color=back+tint(front*(1.13-.58*p.x/max(1.,d)));
   color+=vec3(1.,.43,.18)*.08*exp(-abs(r-1.)*1.8)*smoothstep(.68,1.,r);
   gl_FragColor=vec4(color,fade);
  }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false;quad.renderOrder=80;scene.add(quad)
 return (t,p,r,y)=>{
  quad.visible=p>6.25&&p<7.83
  if(!quad.visible)return
  const u=material.uniforms
  u.time.value=t;u.aspect.value=r;u.angle.value=y
  u.fade.value=smooth(6.25,6.81,p)*(1-smooth(7.19,7.83,p))
  u.zoom.value=.24+.76*smooth(6.25,7,p)-.94*smooth(7,7.83,p)
 }
}
export function encounters(scene,preloadProbe){
 const probe=group(scene),core=group(probe),hole=lens(scene)
 const rim=new T.DirectionalLight(0x9dc7ff,3.6)
 rim.position.set(-4,3,-2);scene.add(rim)
 const distant=flare(scene,4.3,0xffaa52,.64,-3.8,1.8,-3)
 const sun=flare(scene,.75,0xffe5b1,1,-3.8,1.8,-3)
 model('voyager').then(m=>{
  core.add(m)
  preloadProbe(m)
 })
 return (t,p,r,x,y)=>{
  hole(t,p,r,y)
  probe.visible=rim.visible=sun.visible=distant.visible=p>4.24&&p<5.77
  if(!probe.visible)return
  const a=smooth(4.24,5,p),b=smooth(5,5.77,p),v=smooth(4.24,4.72,p)*(1-smooth(5.22,5.77,p))
  core.traverse(o=>{if(o.material)o.material.opacity=v})
  const s=Math.min(1,r*.95)
  probe.position.set((-7*(1-a)+6*b)*s,1.37+Math.sin(t*.18)*.09,-4*(1-a)-5*b)
  probe.scale.setScalar((.62+2.88*a)*(1-.8*b)*s)
  core.rotation.set(.81+.13*y+.13*Math.sin(t*.22),-.4+x*.19+.26*Math.sin(t*.15),-.24+.075*Math.sin(t*.23),'YXZ')
  sun.position.x=distant.position.x=-5.7*s
  sun.material.opacity=v;distant.material.opacity=v*.7
 }
}
