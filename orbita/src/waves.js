import * as T from 'three'
// One low-pass filtered field, no ripple fronts or periodic wave motion.
export const field=new T.Vector4(-4,-4,0,0)
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let x=-4,y=-4,last=0,held=false,age=0,grip=0
function move(e){
 if(reduced||e.target.closest('dialog,button,input,a,select'))return
 const now=performance.now()
 x=e.clientX/innerWidth*2-1;y=1-e.clientY/innerHeight*2
 if(now-last>900&&field.z<.02){field.x=x;field.y=y}
 last=now
}
addEventListener('pointermove',move,{passive:true})
addEventListener('pointerdown',e=>{if(e.button===0&&!e.target.closest('dialog,button,a,input,select')){move(e);held=true;age=0}},{passive:true})
for(const key of ['pointerup','pointercancel','blur'])addEventListener(key,()=>{held=false})
export function advance(dt){
 if(reduced)return
 age+=dt
 const k=1-Math.exp(-dt*7.2)
 field.x+=(x-field.x)*k;field.y+=(y-field.y)*k
 const strength=held?1:Math.exp(-Math.max(0,performance.now()-last-110)*.0038)
 field.z+=(strength-field.z)*(1-Math.exp(-dt*4.2))
 grip+=((held&&age>.28?1:0)-grip)*(1-Math.exp(-dt*4.1))
 field.w=grip
 if(field.z<.0005)field.z=0
}
export const glsl=`
 uniform vec4 field;
 uniform float ratio;
 vec2 drift(vec2 position,float seed){
  if(field.z<.001)return vec2(0.);
  vec2 delta=(position-field.xy)*vec2(ratio,1.);
  float d2=dot(delta,delta);
  float b=max(0.,1.-d2*7.);
  float f=b*b*field.z*(.43+.085*seed);
  return (delta*mix(.175,-.46,field.w)+vec2(-delta.y,delta.x)*.044)*f/vec2(ratio,1.);
 }
`
