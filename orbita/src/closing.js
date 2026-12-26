import {smooth,mix} from './world.js'
const $=s=>document.querySelector(s)
const title=$('#lastWords'),spot=$('#pin'),stage=$('#coda')
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
export const readingTime=6.5
const intro=['Y en algún lugar de esta inmensidad…','estás tú.']
const line='Qué pequeño es nuestro lugar en el universo.<br><em>Y qué extraordinario que podamos comprenderlo.</em>'
const coast=[[0,19],[.13,18],[.23,17],[.33,16],[.44,13.9],[.54,10],[.63,7],[.69,6],[.75,5],[.805,4],[.86,3],[.90,2],[.951,1],[1,0]]
function route(u){
 for(let k=1;k<coast.length;k++){
  const [a,from]=coast[k-1],[b,to]=coast[k]
  if(u<=b)return mix(from,to,(u-a)/(b-a))
 }
 return 0
}
let seconds=0,active=false,message=-1
function word(i,opacity){
 if(i!==message){message=i;title.innerHTML=i===2?line:intro[i]}
 title.style.opacity=opacity
}
export function cancelClosing(){
 seconds=0;active=false;stage.hidden=true;message=-1
 document.body.classList.remove('ending','landing')
}
export function ending(){return active}
export function closeFrame(dt,allow){
 if(!active&&!allow){seconds=0;return null}
 const previous=seconds
 seconds+=dt
 if(seconds<readingTime)return null
 if(!active){stage.hidden=false;document.body.classList.add('ending');active=true}
 const a=seconds-readingTime
 const trip=reduced?1.6:13.6
 const u=Math.min(1,Math.max(0,(a-7.1)/trip)),arrive=a-7.1-trip
 const opacity=smooth(0,.98,a)
 document.body.classList.toggle('landing',arrive>=0)
 spot.style.opacity=smooth(1.9,3.8,a)*(1-smooth(6.8,7.7,a))
 if(a<3.92)word(0,smooth(.6,1.6,a)*(1-smooth(3,3.9,a)))
 else if(arrive<0)word(1,smooth(3.94,4.94,a)*(1-smooth(6.3,7.1,a)))
 else word(2,smooth(.18,1.71,arrive)*(1-smooth(8.4,10.1,arrive)))
 const p=reduced?(u<.5?19:0):route(u)
 // Trigger one rewind in the quiet gap, even if a slow frame skips over the cue.
 const cue=readingTime+7.1+trip+.72
 return {p,rewind:previous<cue&&seconds>=cue,fade:reduced?Math.sin(Math.PI*u):0,dawn:smooth(.87,1,u)*(1-smooth(9.5,13,arrive)),
   hide:opacity*(1-smooth(10,12.4,arrive)),end:arrive>13.05,
   speed:reduced?0:smooth(.04,.32,u)*(1-smooth(.66,.88,u)),volume:mix(.22,1,smooth(.06,.55,u))*(1-smooth(.71,.965,u)) + smooth(.83,8.1,arrive)}
}
