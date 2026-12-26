import rows from './ciudades.json'

// GeoNames cities15000, selección para uso sin conexión. Créditos en el índice.
const $=s=>document.querySelector(s)
const picker=$('#cityFinder'),input=$('#cityQuery'),results=$('#cityResults')
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const region=new Intl.DisplayNames(['es-MX'],{type:'region'})
const defaults=['Ciudad de México','Guadalajara','Monterrey','Mérida','Cancún','Bogotá','Buenos Aires','Nueva York','Madrid','Tokio']
let entries,featured,onPick,selected,clock,minute
function prepare(){
 const names=new Map()
 entries=rows.map(([name,code,state,lat,lon,zone,aliases])=>{
  if(!names.has(code))names.set(code,region.of(code))
  const place=[state,names.get(code)].filter(Boolean).join(', ')
  return {name,lat,lon,zone,place,key:fold(name),alias:fold(aliases),full:fold([name,aliases,place,code].join(' '))}
 })
 featured=defaults.map(name=>entries.find(city=>city.name===name)).filter(Boolean)
}
function find(q){
 if(!q)return featured
 const words=q.split(' '),groups=[[],[],[],[],[]]
 for(const c of entries){
  if(!words.every(w=>c.full.includes(w)))continue
  const rank=c.key===q||c.alias===q?0:c.key.startsWith(q)?1:c.key.includes(' '+q)||c.alias.startsWith(q)?2:c.key.includes(q)?3:4
  groups[rank].push(c)
 }
 return groups.flat()
}
function draw(){
 const q=fold(input.value),cities=find(q)
 results.replaceChildren()
 $('#resultCount').textContent=!q?'Para empezar':cities.length===1?'1 coincidencia':cities.length+' coincidencias'
 $('#noCity').hidden=!!cities.length
 let shown=0
 function more(){
  const batch=cities.slice(shown,shown+30)
  for(const city of batch){
   const item=document.createElement('button')
   const name=document.createElement('strong'),region=document.createElement('small')
   name.textContent=city.name;region.textContent=city.place
   item.append(name,region);item.type='button'
   if(city===selected)item.setAttribute('aria-current','true')
   item.onclick=()=>{picker.close();onPick(city)}
   results.append(item)
  }
  shown+=batch.length
  if(shown<cities.length){
   const next=document.createElement('button')
   next.className='moreCities';next.textContent='Mostrar más lugares'
   next.onclick=()=>{next.remove();const start=shown;more();results.children[start].focus({preventScroll:true})}
   results.append(next)
  }
 }
 more();results.scrollTop=0
}
export function searchCities(callback){
 if(!entries)prepare()
 onPick=callback;input.value='';draw()
 picker.showModal();fitKeyboard();input.focus({preventScroll:true})
}
function fitKeyboard(){
 if(!picker.open)return
 const height=window.visualViewport?.height||innerHeight
 picker.style.setProperty('--available',height+'px')
 picker.classList.toggle('keyboard',height<innerHeight*.8)

}
window.visualViewport?.addEventListener('resize',fitKeyboard)
picker.addEventListener('close',()=>picker.style.removeProperty('--available'))
$('#closeCities').onclick=()=>picker.close()
picker.addEventListener('click',e=>{
 if(e.target!==picker)return
 const box=picker.getBoundingClientRect()
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)picker.close()
})
input.oninput=draw
picker.onkeydown=e=>{
 if(e.key==='Enter'&&e.target===input&&!e.isComposing){e.preventDefault();results.firstElementChild?.click();return}
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
 if(e.target!==input&&!results.contains(e.target))return
 e.preventDefault()
 if(e.target===input){if(e.key==='ArrowDown')results.firstElementChild?.focus();return}
 const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||input
 next?.focus()
}
export function showCity(city){
 selected=city
 $('#cityFree').hidden=!city
 $('#cityReadout').hidden=!city
 $('#cityButton').textContent=city?'Cambiar ciudad':'Buscar tu ciudad'
 if(!city)return
 $('#cityName').textContent=city.name
 $('#cityRegion').textContent=city.place
 $('#pinText').textContent=city.name
 minute=-1
 try{clock=new Intl.DateTimeFormat('es-MX',{timeZone:city.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}
 catch{clock=null}
 updateClock()
}
export function updateClock(){
 const now=Date.now(),m=Math.floor(now/60000)
 if(m===minute)return
 minute=m
 $('#cityTime').textContent=clock?clock.format(now)+' · hora local':''
}
