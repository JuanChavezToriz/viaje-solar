import test from 'node:test'
import assert from 'node:assert/strict'
import {placeLabels} from '../src/guides.mjs'

for(const [width,height,top,bottom] of [[320,480,115,236],[390,844,166,538],[568,320,57,172],[844,390,63,202]]){
 test('Referencias sin cruces a '+width+' × '+height+', incluso con planetas alineados',()=>{
  const area={left:6,right:width-30,top,bottom,center:height*.38}
  const planets=[17,32,24,24,24,26,29,24,31].map((halfWidth,i)=>({halfWidth,halfHeight:12,radius:i?5:18}))
  for(let t=0;t<120;t++){
   for(const [i,p] of planets.entries()){
    const angle=t*.05/(i+1)
    p.x=width/2+Math.sin(angle)*i*width*.039
    p.y=area.center+Math.sin(angle*2)*i*height*.009
   }
   placeLabels(planets,area)
   for(const [i,p] of planets.entries()){
    assert(!p.omit)
    const x=p.x+p.dx,y=p.y+p.dy
    assert(x-p.halfWidth>=area.left&&x+p.halfWidth<=area.right)
    assert(y-p.halfHeight>=area.top&&y+p.halfHeight<=area.bottom)
    for(const q of planets.slice(i+1)){
     assert(Math.abs(x-q.x-q.dx)>=p.halfWidth+q.halfWidth||Math.abs(y-q.y-q.dy)>=p.halfHeight+q.halfHeight)
    }
   }
  }
 })
}
