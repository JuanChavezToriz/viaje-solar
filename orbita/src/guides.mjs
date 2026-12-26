// Anclar cada etiqueta cerca de su planeta. Reutilizar la posición relativa
// mientras siga libre para evitar que salte al moverse las órbitas.
export function placeLabels(planets,area){
 const labels=[]
 for(const p of planets){
  const w=p.halfWidth,h=p.halfHeight
  const fit=(x,y)=>{
   if(x-w<area.left||x+w>area.right||y-h<area.top||y+h>area.bottom)return false
   return !labels.some(q=>Math.abs(x-q.x)<w+q.w+4&&Math.abs(y-q.y)<h+q.h+4)
  }
  const clear=(x,y)=>!planets.some(q=>{
   const dx=Math.max(0,Math.abs(x-q.x)-w),dy=Math.max(0,Math.abs(y-q.y)-h)
   return dx*dx+dy*dy<(q.radius+3)**2
  })
  let x=p.x+p.dx,y=p.y+p.dy
  if(!Number.isFinite(x)||!fit(x,y)||!clear(x,y)){
   let score=Infinity
   const top=Math.max(area.top+h,p.y-200)
   const bottom=Math.min(area.bottom-h,p.y+200)
   const right=Math.min(area.right-w,p.x+200)
   const side=p.y<area.center?-1:1
   for(let cy=top;cy<=bottom;cy+=5){
    for(let cx=Math.max(area.left+w,p.x-200);cx<=right;cx+=5){
     const dx=cx-p.x,dy=cy-p.y
     const distance=dx*dx+dy*dy+(dy*side<0?450:0)
     if(distance>=score||!fit(cx,cy))continue
     const cost=distance+(clear(cx,cy)?0:100000)
     if(cost<score){x=cx;y=cy;score=cost}
    }
   }
   if(!Number.isFinite(score)){p.omit=true;continue}
   p.dx=x-p.x;p.dy=y-p.y
  }
  p.omit=false
  labels.push({x,y,w,h})
 }
}

export function guideLayer(markers){
 const actions=document.querySelector('#journeyActions')
 const copy=document.querySelector('#copy'),rail=document.querySelector('#rail')
 let area
 const reset=()=>{area=null}
 window.addEventListener('resize',reset)
 document.fonts.ready.then(reset)
 return ()=>{
  if(!document.body.classList.contains('guides')||actions.hidden){reset();return}
  if(!area){
   area={left:Math.min(50,document.querySelector('header').getBoundingClientRect().left),right:rail.getBoundingClientRect().left-4,top:actions.getBoundingClientRect().bottom+7,
    bottom:copy.getBoundingClientRect().top-6,center:innerHeight*.38}
   for(const m of markers)m.label.hidden=false
   for(const m of markers){
    m.halfWidth=Math.ceil(m.label.offsetWidth/2)
    m.halfHeight=Math.ceil(m.label.offsetHeight/2)
    m.dx=m.dy=NaN
   }
  }
  placeLabels(markers,area)
  for(const {label,line,dx,dy,radius,omit} of markers){
   label.hidden=line.hidden=omit
   if(omit)continue
   label.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px)'
   line.style.width=Math.max(0,Math.hypot(dx,dy)-radius)+'px'
   line.style.transform='rotate('+Math.atan2(dy,dx)+'rad) translateX('+radius+'px)'
  }
 }
}
