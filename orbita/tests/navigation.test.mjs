import test from 'node:test'
import assert from 'node:assert/strict'
import {bindChapterGestures} from '../src/navigation.mjs'

function fixture(){
 const handlers={},moves=[]
 let locked=false
 bindChapterGestures({blocked:()=>locked,wake(){},move:d=>moves.push(d)},{
  innerHeight:844,
  addEventListener(name,listener){handlers[name]=listener}
 })
 function emit(type,data){
  let stopped=false
  handlers[type]({cancelable:true,preventDefault(){stopped=true},...data})
  return stopped
 }
 const wheel=(timeStamp,deltaY,deltaMode=0,extra={})=>emit('wheel',{deltaY,deltaMode,deltaX:0,timeStamp,...extra})
 const touch=(type,y,x=100)=>{const pt={identifier:1,clientX:x,clientY:y}
  emit('touch'+type,{touches:type==='end'?[]:[pt],changedTouches:[pt]})}
 return {moves,wheel,touch,emit,block:state=>locked=state}
}

test('una ráfaga prolongada, incluso con rebote, solo avanza un capítulo',()=>{
 const {wheel,moves}=fixture()
 for(let i=0;i<170;i++)wheel(16*i,i<110?7000/(i+1):-1)
 assert.deepEqual(moves,[1])
 wheel(3200,-8000)
 assert.deepEqual(moves,[1,-1])
})
test('rueda por líneas y por página, y gestos pequeños acumulados',()=>{
 const {wheel,moves}=fixture()
 wheel(0,1,1);wheel(500,-1,2)
 for(let i=0;i<20;i++)wheel(1000+10*i,.5)
 assert.deepEqual(moves,[1,-1,1])
})
test('el zoom, el desplazamiento horizontal y los diálogos conservan sus controles',()=>{
 const {wheel,moves,block,touch}=fixture()
 assert.equal(wheel(0,70,0,{ctrlKey:true}),false)
 assert.equal(wheel(600,8,0,{deltaX:80}),false)
 block(true)
 assert.equal(wheel(1200,4200),false)
 touch('start',800);touch('end',70)
 assert.deepEqual(moves,[])
})
test('un gesto largo en cada sentido cuenta una vez al soltar',()=>{
 const {moves,touch}=fixture()
 touch('start',800)
 for(let i=790;i>20;i-=10)touch('move',i)
 assert.deepEqual(moves,[])
 touch('end',10);touch('start',10);touch('end',820)
 assert.deepEqual(moves,[1,-1])
})
test('un toque, una cancelación o un gesto con dos dedos no cambian la escena',()=>{
 const {moves,touch,emit}=fixture()
 touch('start',800);touch('end',780)
 touch('start',800);touch('end',700,440)
 touch('start',800);touch('cancel',450);touch('end',90)
 touch('start',800);emit('touchstart',{touches:[{},{}]});touch('end',30)
 assert.deepEqual(moves,[])
})
