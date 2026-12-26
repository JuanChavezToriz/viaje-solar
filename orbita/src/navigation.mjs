// Una ráfaga de rueda incluye la cola de inercia del trackpad. Solo se rearma
// tras una pausa, incluso si la transición visual ya terminó.
export function wheelGesture(){
 let last=-Infinity,amount=0,consumed=false
 return (time,delta)=>{
  if(time-last>260||time<last){amount=0;consumed=false}
  last=time
  if(consumed)return 0
  if(amount*delta<0)amount=0
  amount+=delta
  if(Math.abs(amount)<6)return 0
  consumed=true
  return Math.sign(amount)
 }
}

export function bindChapterGestures({blocked,move,wake},target=window){
 const wheel=wheelGesture()
 target.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||blocked()||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  if(e.cancelable)e.preventDefault()
  const unit=e.deltaMode===1?16:e.deltaMode===2?target.innerHeight:1
  const direction=wheel(e.timeStamp,e.deltaY*unit)
  if(direction)move(direction)
 },{passive:false})

 let start=null
 target.addEventListener('touchstart',e=>{
  start=null
  if(blocked()||e.touches.length!==1)return
  const t=e.touches[0]
  start={id:t.identifier,x:t.clientX,y:t.clientY}
  wake()
 },{passive:true})
 target.addEventListener('touchmove',e=>{
  if(!start)return
  if(e.touches.length!==1||blocked()){start=null;return}
  const t=e.touches[0]
  if(Math.abs(t.clientY-start.y)>9&&e.cancelable)e.preventDefault()
 },{passive:false})
 target.addEventListener('touchend',e=>{
  const from=start
  start=null
  if(!from||blocked()||e.touches.length)return
  const t=e.changedTouches[0]
  if(!t||t.identifier!==from.id)return
  const dy=from.y-t.clientY,dx=from.x-t.clientX
  if(Math.abs(dy)<32||Math.abs(dy)<Math.abs(dx)*1.2)return
  if(e.cancelable)e.preventDefault()
  move(Math.sign(dy))
 },{passive:false})
 target.addEventListener('touchcancel',()=>{start=null},{passive:true})
}
