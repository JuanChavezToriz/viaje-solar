import {field} from './waves.js'
import {random,smooth,clamp} from './world.js'
export function effects(canvas){
 const ctx=canvas.getContext('2d')
 let w,h,d
 const streaks=Array.from({length:480},()=>[random()*Math.PI*2,random(),random(),random()])
 const stars=Array.from({length:850},()=>[random(),random(),random(),random()])
 const sparks=Array.from({length:96},()=>[random(),random(),random(),random()])
 const palette=['163,203,255','255,223,180','138,161,255','222,238,255']
 let clean=false
 function wave(x,y){
   if(!field.z)return [x,y]
   const dx=x-(field.x+1)*w*.5,dy=y-(1-field.y)*h*.5
   const b=Math.max(0,1-28*(dx*dx+dy*dy)/(h*h))
   const a=b*b*field.z*(.12-field.w*.37)
   return [x+dx*a,y+dy*a]
 }
 function glow(x,y,size,a,rgb){
  const g=ctx.createRadialGradient(x,y,0,x,y,size)
  g.addColorStop(0,'rgba('+rgb+','+a+')')
  g.addColorStop(.24,'rgba('+rgb+','+a*.35+')')
  g.addColorStop(1,'rgba('+rgb+',0)')
  ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size)
 }
 return {
  resize(width,height){
   w=width;h=height;d=Math.min(1.65,devicePixelRatio,Math.sqrt(2600000/(w*h)))
   canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  },
  render(t,p,intensity,x,y,back=false,dawn=0,stop=0){
   if(stop>.47&&stop<1.76||stop>2.21&&stop<3.83){if(!clean)ctx.clearRect(0,0,w,h);clean=true;return}
   const meteor=p<12.25||p>13.76&&p<16
   if(p>=1.6&&intensity<.005&&(!meteor||(t+7)%12>=1.55)){
    if(!clean)ctx.clearRect(0,0,w,h)
    clean=true;return
   }
   clean=false
   ctx.clearRect(0,0,w,h)
   if(p<1.6){
    ctx.globalAlpha=1-dawn*.9
    const sky=1-smooth(.07,.7,p),edge=.54+.24*p
    for(const [u,v,s,b] of stars){
     let [px,py]=wave(((u+t*.00093+x*.003)%1)*w,v*h*.64)
     const a=(.52+.45*Math.sin(t*(1+b*2)+u*390))*clamp((edge-v*.64)*8)*(.2+.8*sky)
     if(a<.04)continue
     ctx.fillStyle='rgba(222,239,255,'+a+')'
     ctx.beginPath();ctx.arc(px,py,s*s*1.08+.28,0,6.29);ctx.fill()
     if(s>.966)glow(px,py,8,a*.8,palette[0])
    }
    if(sky>.05){
     for(let [u,v,s,b] of sparks){
      const line=(v+t*(.019+.019*s))%1
      const px=u*w+Math.sin(t*.54+v*43)*14+x*s*18,py=(1.04-line*.56)*h
      let a=sky*Math.sin(line*Math.PI)*(.35+.25*Math.sin(b*42+t*1.56))
      glow(px,py,1.6+5*s,a,palette[1])
      ctx.fillStyle='rgba(255,219,161,'+a+')';ctx.beginPath();ctx.arc(px,py,s*1.21+.4,0,6.29);ctx.fill()
     }
    }
   }
   ctx.globalAlpha=1
   if(meteor&&!back&&dawn<.2){
    const m=(t+7)%12
    if(m<1.55){
     ctx.save();ctx.translate(w*(.86-.24*m),h*(.044+.169*m));ctx.rotate(-.54)
     const a=Math.sin(Math.PI*m/1.55)*.86
     const g=ctx.createLinearGradient(0,0,w*.103,0)
     g.addColorStop(0,'rgba(255,249,231,'+a+')');g.addColorStop(1,'rgba(184,203,255,0)')
     ctx.fillStyle=g;ctx.fillRect(0,0,w*.103,1.35);glow(0,0,7,a,palette[0]);ctx.restore()
    }
   }
   if(intensity<.005)return
   if(p<2){
    if(p>1)glow(.64*w,.54*h,.68*w,intensity*.38,'168,214,255')
    return
   }
   if(p<7||(!back&&((p>=8&&p<11)||(p>=12&&p<=14)))){
    if(p<5)glow(w*.56,h*.39,h*.68,intensity*.23,'255,185,107')
    return
   }
   const strength=back?.74:p<8?.86:p<12?.42:p<15?.58:.79
   intensity*=strength
   const unit=Math.hypot(w,h)*.57
   ctx.save();ctx.translate(w*(.5+.012*x),h*(.395+y*.01))
   ctx.globalCompositeOperation='lighter'
   ctx.rotate(.12*p)
   glow(0,0,unit*.84,intensity*.31,'94,141,244')
   glow(0,0,unit*.22,intensity*.54,'208,228,255')
   for(let i=0;i<streaks.length;i++){
    const [a,z,k,l]=streaks[i]
    const life=(z+t*.28+42-p*1.47)%1
    const r=unit*(.026+life**2.5),end=r*(1+(.1+l*.76)*intensity)
    const dx=Math.cos(a),dy=Math.sin(a)
    const alpha=clamp(Math.sin(life*Math.PI)*intensity*(.22+k*.76))
    ctx.strokeStyle='rgba('+palette[i%4]+','+alpha+')'
    ctx.lineWidth=.28+k*life*1.65
    ctx.beginPath();ctx.moveTo(dx*r,dy*r);ctx.lineTo(dx*end,dy*end);ctx.stroke()
   }
   ctx.restore()
  }
 }
}
