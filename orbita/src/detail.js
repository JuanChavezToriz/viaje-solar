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
  vertexShader:`varying vec3 v,n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=isOrthographic?vec3(0.,0.,1.):-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`
   varying vec3 v,n;uniform float time,opacity;uniform sampler2D flow;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    float d=1.52*length(cross(N,V))-1.;
    vec2 u=normalize(N.xy+vec2(.000001));
    float stream=texture2D(flow,u*.78+vec2(time*.006,d*.6)).r;
    float licks=texture2D(flow,u*4.+d*.64-time*.009).r;
    float h=max(0.,d);
    float rays=exp(-h*(24.-16.*stream))*(.38+1.45*licks*licks);
    // Smooth loops attached to the limb. Keep filaments readable on a small disc.
    float a=atan(u.y,u.x);
    float phase=9.*a+.26*sin(time*.23+4.*a)+.5*sin(a*3.);
    float arcHeight=(.095+.068*sin(a*4.+time*.45)+.036*stream);
    float path=h-arcHeight*(1.-3.1*(1.-cos(phase)));
    float thickness=max(.006,.9*fwidth(path));
    float arch=exp(-abs(path)/thickness)*smoothstep(.01,.06,h);
    float wisps=exp(-abs(d-.15*stream)*68.)*smoothstep(.64,.92,licks);
    vec3 heat=vec3(1.,.32,.05)*(rays+wisps)+vec3(1.,.47,.12)*arch*(.44+.72*licks);
    gl_FragColor=vec4(heat,opacity*(1.-smoothstep(.29,.50,h)));
   }`
 })
 const shell=new T.Mesh(new T.SphereGeometry(1.52,112,64),material)
 shell.renderOrder=1;sun.add(shell)
}
