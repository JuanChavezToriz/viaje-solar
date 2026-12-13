const system=[
['sun','Sol','Estrella','1.4 millones','En el núcleo, la fusión de hidrógeno libera la energía que ilumina la Tierra. La corona que rodea al Sol está mucho más caliente que su superficie.'],
['mercury','Mercurio','Planeta rocoso','4 880','Aquí un año dura solo 88 días terrestres. A pesar de su cercanía al Sol, en los cráteres polares que nunca reciben luz se conserva hielo.'],
['venus_atmosphere','Venus','Planeta rocoso','12 104','Venus tarda 243 días terrestres en girar sobre su eje y solo 225 en rodear el Sol. Su atmósfera retiene tanto calor que supera a Mercurio en temperatura.'],
['earth','Tierra','Planeta rocoso','12 756','El azul viene de los océanos. La inclinación de nuestro eje, de unos 23 grados, hace que la luz cambie de ángulo durante el año y da lugar a las estaciones.'],
['mars','Marte','Planeta rocoso','6 780','Bajo el polvo rojizo se conservan antiguos cauces y deltas. Hace miles de millones de años, el agua corría por estos valles.'],
['jupiter','Júpiter','Gigante gaseoso','139 820','Las bandas claras y oscuras son nubes que se mueven en sentidos opuestos. Entre ellas gira la Gran Mancha Roja, una tormenta de cientos de kilómetros de profundidad.'],
['saturn','Saturno','Gigante gaseoso','120 500','Los anillos están hechos de innumerables fragmentos de hielo y roca. Cada fragmento sigue su propia órbita alrededor del planeta.'],
['uranus','Urano','Gigante helado','51 118','Su eje está inclinado casi 98 grados. Mientras Urano gira de lado, uno de sus polos puede pasar cerca de 21 años terrestres sin ver el Sol.'],
['neptune','Neptuno','Gigante helado','49 528','Los vientos más veloces del sistema solar arrastran nubes de metano helado a más de 2 000 kilómetros por hora.']
]
const moons={
 earth:[['moon','Luna','Su rotación tarda lo mismo que su órbita alrededor de la Tierra. Por eso casi siempre vemos la misma cara. Gírala para descubrir la cara oculta.']],
 mars:[['phobos','Fobos','La mayor de las dos lunas de Marte da unas tres vueltas al planeta cada día. Busca la huella del impacto que formó el cráter Stickney.'],['deimos','Deimos','Deimos tarda unas 30 horas en rodear Marte. El material que rellena parte de sus cráteres le da un aspecto más liso que a Fobos.']],
 jupiter:[['io','Ío','Cientos de volcanes renuevan su superficie. Es el mundo con mayor actividad volcánica del sistema solar.'],['europa','Europa','Bajo su corteza de hielo hay indicios sólidos de un océano de agua salada. Las largas grietas que ves atraviesan la cubierta helada.'],['ganymede','Ganímedes','Más grande que Mercurio, es la mayor luna del sistema solar y la única que conocemos con campo magnético propio.'],['callisto','Calisto','Su superficie conserva un extraordinario registro de impactos. Es el cuerpo con más cráteres del sistema solar.']],
 saturn:[['titan','Titán','Bajo su densa atmósfera hay ríos, lagos y mares. En este mundo frío, el ciclo de la lluvia depende de hidrocarburos como el metano.'],['enceladus','Encélado','Por fracturas en el polo sur escapan chorros de vapor y partículas de hielo. Son pistas de un océano salado bajo la superficie.']],
 uranus:[['miranda','Miranda','Su relieve reúne enormes acantilados y tres regiones de crestas y valles que los científicos llaman coronas.'],['titania','Titania','Es la mayor de las lunas de Urano. Al pasar junto a ella, Voyager 2 fotografió huellas de actividad geológica.']],
 neptune:[['triton','Tritón','La mayor luna de Neptuno recorre su órbita en dirección opuesta al giro del planeta. Sobre su corteza se deposita escarcha de nitrógeno.']]
}
export const nasa='https://science.nasa.gov/'
export const bodies=system.map(([id,name,type,width,info],i)=>{
 const key=i===2?'venus':id
 return {id,name,type,width,info,url:nasa+key+'/facts/',moons:(moons[key]||[]).map(([id,name,info])=>({id,name,info,url:nasa+(id==='moon'?'moon/facts':key+'/moons/'+id)+'/'}))}
})
