import {media} from './media.js'
import * as T from 'three'
// Decode only the selected map. Keep at most two recent close-ups resident.
const recent=new Map()
let focus=null,requestId=0
export function detail(key,surface){
 const ticket=++requestId,name='4k_'+key
 if(focus)focus.slot.value=focus.low
 focus=null
 if(!surface||!media[name])return
 const slot=surface.material.uniforms.tex
 focus={slot,low:slot.value}
 if(recent.has(name)){
  const map=recent.get(name)
  recent.delete(name);recent.set(name,map);slot.value=map;return
 }
 setTimeout(()=>{
  if(ticket!==requestId)return
  new T.TextureLoader().load(media[name],map=>{
   if(ticket!==requestId){map.dispose();return}
   map.wrapS=T.RepeatWrapping;map.anisotropy=4
   if(recent.size===2){
    const first=recent.keys().next().value
    recent.get(first).dispose();recent.delete(first)
   }
   recent.set(name,map);slot.value=map
  })
 },430)
}
export function corona(sun,flow){
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
  uniforms:{time:sun.material.uniforms.time,opacity:sun.material.uniforms.opacity,flow:{value:flow}},
  vertexShader:`varying vec3 v,n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`
   varying vec3 v,n;uniform float time,opacity;uniform sampler2D flow;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    float d=1.52*length(cross(N,V))-1.;
    vec2 u=normalize(N.xy);
    float stream=texture2D(flow,u*.78+vec2(time*.006,d*.6)).r;
    float licks=texture2D(flow,u*4.+d*.64-time*.009).r;
    float f=exp(-max(0.,d)*(27.-17.*stream))*(.28+1.25*licks*licks);
    float arc=exp(-abs(d-.16*stream)*74.)*smoothstep(.69,.9,licks);
    gl_FragColor=vec4(vec3(1.,.315,.049)*(f+arc),opacity*(1.-smoothstep(.32,.51,d)));
   }`
 })
 const shell=new T.Mesh(new T.SphereGeometry(1.52,112,64),material)
 shell.renderOrder=1;sun.add(shell)
}
