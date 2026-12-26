const system=[
['sun','Sol','Estrella','1 392 000','El brillo que rodea al Sol es su corona. Es la parte más externa de su atmósfera y está mucho más caliente que la superficie que vemos.'],
['mercury','Mercurio','Planeta rocoso','4 880','Un año aquí dura 88 días terrestres. Aunque está muy cerca del Sol, hay hielo en cráteres donde nunca llega la luz.'],
['venus_atmosphere','Venus','Planeta rocoso','12 104','Venus tarda más en girar sobre sí mismo que en dar una vuelta al Sol. Su atmósfera atrapa tanto calor que es más caliente que Mercurio.'],
['earth','Tierra','Planeta rocoso','12 756','El azul viene de los océanos. La Tierra gira un poco inclinada. Por eso cambia la luz que recibimos a lo largo del año y tenemos estaciones.'],
['mars','Marte','Planeta rocoso','6 780','¿Ves los surcos bajo el polvo rojo? Hace miles de millones de años, por algunos de esos valles corrían ríos.'],
['jupiter','Júpiter','Gigante gaseoso','139 820','Las franjas son nubes que se mueven en distintas direcciones. Busca la Gran Mancha Roja. Es una tormenta gigantesca.'],
['saturn','Saturno','Gigante gaseoso','120 500','Gira el planeta hasta ver los anillos de canto. Son tan delgados que casi desaparecen.'],
['uranus','Urano','Gigante helado','51 118','Urano gira casi acostado. Durante el invierno, uno de sus polos puede pasar unos 21 años terrestres a oscuras.'],
['neptune','Neptuno','Gigante helado','49 528','Los vientos empujan las nubes a más de 2 000 km/h. Es más del doble de la velocidad de un avión de pasajeros.']
]
const moons={
 earth:[['moon','Luna','La Luna gira sobre sí misma en el mismo tiempo que tarda en rodear la Tierra. Por eso vemos casi siempre la misma cara. Gírala para ver la otra.']],
 mars:[['phobos','Fobos','Fobos da unas tres vueltas a Marte cada día. Busca Stickney, el gran cráter que dejó un choque.'],['deimos','Deimos','Deimos tarda unas 30 horas en rodear Marte. Se ve más lisa que Fobos porque el polvo ha rellenado parte de sus cráteres.']],
 jupiter:[['io','Ío','Cientos de volcanes cambian el paisaje de Ío. Es el mundo con más actividad volcánica del sistema solar.'],['europa','Europa','Mira las grietas que cruzan el hielo. Debajo de esa capa congelada hay señales de un océano de agua salada.'],['ganymede','Ganímedes','Esta luna es más grande que Mercurio. Es la única que conocemos con un campo magnético propio.'],['callisto','Calisto','Cada cráter marca el lugar de un choque. En Calisto se conservan tantas huellas que cuesta encontrar un espacio entre ellas.']],
 saturn:[['titan','Titán','En Titán también llueve y hay ríos y lagos. Hace tanto frío que allí puede llover metano en lugar de agua.'],['enceladus','Encélado','Por las grietas del polo sur salen chorros de vapor y hielo. Son una pista de que hay un océano bajo la superficie.']],
 uranus:[['miranda','Miranda','Busca las franjas de crestas y valles. En esta pequeña luna también hay enormes acantilados.'],['titania','Titania','Es la luna más grande de Urano. Las fotos de la sonda Voyager 2 muestran grietas y valles en el hielo.']],
 neptune:[['triton','Tritón','Tritón rodea a Neptuno en sentido contrario al giro del planeta. Su superficie está cubierta en parte por escarcha de nitrógeno.']]
}
export const nasa='https://science.nasa.gov/'
export const bodies=system.map(([id,name,type,width,info],i)=>{
 const key=i===2?'venus':id
 return {id,name,type,width,info,url:nasa+key+'/facts/',moons:(moons[key]||[]).map(([id,name,info])=>({id,name,info,url:nasa+(id==='moon'?'moon/facts':key+'/moons/'+id)+'/'}))}
})
