const $=s=>document.querySelector(s)
const year=365.25*24,ly=1079252848.8*year
const places=[['Estación Espacial Internacional · altitud',400],['Luna',384400],['Sol',149600000],['Voyager 1 · diciembre de 2026',25900000000],['Próxima Centauri',4.24*ly],['Nebulosa de Orión',1300*ly],['Nebulosa del Cangrejo',6500*ly],['Centro galáctico',26000*ly],['Andrómeda',2500000*ly]]
const num=new Intl.NumberFormat('es-MX',{maximumSignificantDigits:4})
function calculate(){
 let h=places[Number($('#destination').value)][1]/Number($('#speed').value)
 const [value,u]=h<1/3600?[h*3600000,'ms']:h<1/60?[h*3600,'s']:h<1?[h*60,'min']:h<48?[h,'h']:h<year?[h/24,'días']:[h/year,'años']
 $('#duration').textContent='≈ '+num.format(value)+' '+u
}
places.forEach(([n],i)=>$('#destination').add(new Option(n,i)))
$('#destination').value='1'
$('#speed').onchange=$('#destination').onchange=calculate
calculate()
let elapsed=0,local=0,rate=1
function grav(){
 const r=$('#radius').value/100
 rate=Math.sqrt(1-1/r)
 $('#radii').textContent=r.toFixed(2)+' Rₛ'
 $('#factor').textContent='Por cada minuto lejano, el reloj cercano avanza '+(60*rate).toFixed(1)+' segundos.'
 elapsed=local=0
}
$('#radius').oninput=grav;grav()
export function clocks(dt){
 if(!$('#gravity').open)return
 elapsed+=dt;local+=dt*rate
 $('#far').textContent=elapsed.toFixed(1)+' s'
 $('#near').textContent=local.toFixed(1)+' s'
}
