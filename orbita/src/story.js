// Cada cifra describe una magnitud física, no la escala de representación.
export const chapters=[
 ['La calle','Una mirada al <em>infinito</em>','Hemos visto este cielo tantas veces…\n¿Cuándo dejamos de preguntarnos qué hay allá arriba?','Altitud','0','m'],
 ['La ciudad de noche','Un mar de <em>luces</em>','Hace un momento estabas en una de esas calles. Ahora puedes seguir las avenidas por sus luces.','Altura sobre la calle','350','m'],
 ['A la altura de un avión','Entre las <em>nubes</em>','Ya volamos a la altura de un avión. Por un hueco entre las nubes aún se alcanza a ver la ciudad.','Altitud','10','km'],
 ['El ojo del huracán','El ojo del <em>huracán</em>','Sigue la espiral de nubes hasta el centro. Ahí, en medio de la tormenta, el viento se calma.','Altura sobre el mar','35','km'],
 ['La frontera del espacio','El azul se <em>apaga</em>','El aire se hace cada vez más ligero y el cielo se oscurece. A esta altura solemos decir que empieza el espacio.','Altitud','100','km'],
 ['Órbita terrestre','Estación Espacial <em>Internacional</em>','Esas «alas» son paneles solares. Dan electricidad al laboratorio donde viven y trabajan los astronautas.','Altitud','400','km'],
 ['La Luna','La <em>Luna</em>','La luz del Sol se refleja en la Luna. Desde allí tarda poco más de un segundo en llegar a tu ventana.','Distancia a la Tierra','384 400','km'],
 ['El sistema solar','El sistema <em>solar</em>','El Sol y los ocho planetas que giran a su alrededor forman nuestro vecindario. Toca un planeta para verlo de cerca.','De la Tierra al Sol','149.6','millones de km'],
 ['Los anillos de Saturno','Los anillos de <em>Saturno</em>','De lejos parecen discos sólidos. De cerca, cada trocito de hielo sigue su propio camino alrededor de Saturno.','Grosor típico','10','m'],
 ['Voyager 1','<em>Voyager</em> 1','Mira la señal que viaja hacia la sonda. Aun a la velocidad de la luz, tarda casi un día en llegar y otro en volver.','Distancia a la Tierra','25 900','millones de km'],
 ['Próxima Centauri','Próxima <em>Centauri</em>','Es la estrella más cercana al Sol. Aun así, su luz tarda más de cuatro años en llegar a la Tierra.','Distancia a la Tierra','4.24','años luz'],
 ['Próxima b','Próxima <em>b</em>','Este planeta gira alrededor de Próxima Centauri. Allí celebrarías tu cumpleaños cada once días terrestres.','Duración del año','11.2','días terrestres'],
 ['La nebulosa de Orión','Donde nacen las <em>estrellas</em>','En la nebulosa de Orión, la gravedad reúne gas y polvo. En las partes más densas de la nube nacen nuevas estrellas.','Distancia a la Tierra','1 300','años luz'],
 ['Los restos de una supernova','La nebulosa del <em>Cangrejo</em>','En 1054 llegó a la Tierra la luz de una estrella que explotó. La nube de gas que dejó todavía se expande.','Distancia a la Tierra','6 500','años luz'],
 ['El brazo de Orión','El brazo de <em>Orión</em>','Busca el punto dorado. Es el Sol, una de las estrellas de este pequeño brazo de nuestra galaxia.','Al centro de la galaxia','26 000','años luz'],
 ['Sagitario A*','Sagitario <em>A*</em>','Este agujero negro supermasivo está en el centro de la Vía Láctea. Lo que brilla es el gas caliente que gira a su alrededor.','Masa aproximada','4','millones de soles'],
 ['La Vía Láctea','La Vía <em>Láctea</em>','Al alejarnos de Sagitario A*, vemos la espiral de nuestra galaxia. En el brazo de Orión está nuestro sistema solar.','Diámetro aproximado','100 000','años luz'],
 ['Andrómeda','<em>Andrómeda</em>','La luz de esta galaxia vecina tardó dos millones y medio de años en llegar. Así se veía antes de que existiera nuestra especie.','Distancia a la Tierra','2.5','millones de años luz'],
 ['La red cósmica','La red <em>cósmica</em>','Cada punto es una galaxia. Juntas dibujan largos hilos de luz alrededor de enormes regiones casi vacías.','Escala de la vista','500','millones de años luz'],
 ['El universo observable','El universo <em>observable</em>','Esta esfera muestra hasta dónde podemos ver desde la Tierra.','Diámetro aproximado','93 000','millones de años luz']
]
// Se interpolan las coordenadas entre tomas para conservar el viaje en ambos sentidos.
const views=[0,1,1.67,2,3,4,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98]
const depths=[0,1,1.67,2,3,4,4.1,4.11,4.12,4.13,4.14,4.17,5,5.5,6,7,8,9]
const events=[0,1,1.67,2,3,4,4.12,5,5.96,6,6,6,6,7,8,9,10,11]
const scale=(p,keys)=>{let i=Math.floor(p);return keys[i]+((keys[i+1]??keys[i])-keys[i])*(p-i)}
export const viewPosition=p=>scale(p,views)
export const deepPosition=p=>scale(p,depths)
export const eventPosition=p=>scale(p,events)

export const chapterTitle=i=>chapters[i][1].replace(/<\/?em>/g,'')
export const solarStop=chapters.findIndex(c=>c[0]==='El sistema solar')
export const probeStop=chapters.findIndex(c=>c[0]==='Voyager 1')
// Map the two new atmospheric stops into the original continuous camera path.
export const journey=p=>p<=2?p*.5:p<3?1+(p-2)*.36:p<4?1.36+(p-3)*.64:p-2
