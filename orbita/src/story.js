// Cada cifra describe una magnitud física, no la escala de representación.
export const chapters=[
 ['La calle','De aquí al <em>infinito</em>','Todo empieza en una calle cualquiera. Mira hacia arriba.','Altitud','0','m'],
 ['Sobre los tejados','La calle desde <em>arriba</em>','Dejamos atrás las voces. En alguna de esas ventanas, alguien más está mirando al cielo.','Altura sobre la calle','350','m'],
 ['Las nubes','Sobre las <em>nubes</em>','Hace un momento, esas luces eran calles. ¿Todavía distingues la tuya?','Altitud','10','km'],
 ['El ojo del huracán','El ojo del <em>huracán</em>','Sobre el océano, las nubes giran en espiral. En el centro de ese movimiento hay un pequeño remanso de calma.','Altitud de la vista','35','km'],
 ['La frontera del espacio','El último <em>azul</em>','Ninguna línea separa el aire del vacío. Aquí, donde trazamos la línea de Kármán, la atmósfera todavía nos acompaña.','Altitud','100','km'],
 ['Órbita terrestre','En <em>órbita</em>','En la Estación Espacial Internacional, un amanecer apenas dura un instante. En un día puedes ver dieciséis.','Altitud','400','km'],
 ['La Luna','La <em>Luna</em>','La luz de la Luna tarda poco más de un segundo en llegar a esa calle. ¿Cuánto tardará la del Sol?','Distancia a la Tierra','384 400','km'],
 ['El sistema solar','El sistema <em>solar</em>','Ocho minutos y veinte segundos. Esa es la edad de la luz que te calienta la cara.','De la Tierra al Sol','149.6','millones de km'],
 ['Los anillos de Saturno','Los anillos de <em>Saturno</em>','Desde lejos parecen una sola superficie. Entre los anillos, cada fragmento de hielo recorre su propia órbita.','Grosor típico','10','m'],
 ['Voyager 1','<em>Voyager</em> 1','Nuestra voz tarda cerca de un día en llegar hasta aquí. En un disco de oro viajan saludos en 55 idiomas.','Distancia a la Tierra','25 900','millones de km'],
 ['Próxima Centauri','Próxima <em>Centauri</em>','Es la estrella más cercana al Sol. Su luz lleva más de cuatro años viajando hacia aquella calle.','Distancia a la Tierra','4.24','años luz'],
 ['Próxima b','Otro <em>mundo</em>','Aquí un año dura apenas once días terrestres. Con una atmósfera adecuada podría haber agua líquida. ¿Tendrá aire este mundo?','Período orbital','11.2','días terrestres'],
 ['La nebulosa de Orión','Nacen las <em>estrellas</em>','En la nebulosa de Orión, la gravedad reúne gas y polvo. En los pliegues más densos se encienden nuevos soles.','Distancia a la Tierra','1 300','años luz'],
 ['La supernova','El último <em>destello</em>','En el año 1054, la luz de una explosión llegó a la Tierra. Hoy vemos sus restos en la nebulosa del Cangrejo.','Distancia a la Tierra','6 500','años luz'],
 ['El brazo de Orión','El brazo de <em>Orión</em>','Encuentra el destello dorado entre el polvo estelar. Ahí está el Sol. Alrededor de él, nuestra casa.','Al centro galáctico','26 000','años luz'],
 ['Sagitario A*','Sagitario <em>A*</em>','En el centro de nuestra galaxia, la gravedad curva la luz. Así podemos ver por encima de la sombra lo que brilla detrás.','Masa aproximada','4','millones de soles'],
 ['La Vía Láctea','La Vía <em>Láctea</em>','Desde la calle parecía una franja de luz. Ahora puedes ver la espiral entera.','Diámetro aproximado','100 000','años luz'],
 ['Andrómeda','<em>Andrómeda</em>','La luz que vemos hoy salió de nuestra vecina hace dos millones y medio de años. Aún no existía nuestra especie.','Distancia a la Tierra','2.5','millones de años luz'],
 ['La red cósmica','La red <em>cósmica</em>','Cada punto representa una galaxia. Juntas trazan filamentos alrededor de enormes regiones casi vacías.','Escala de la vista','500','millones de años luz'],
 ['El universo observable','El universo <em>observable</em>','Hasta aquí podemos observar.','Diámetro aproximado','93 000','millones de años luz']
]
// Se interpolan las coordenadas entre tomas para conservar el viaje en ambos sentidos.
const views=[0,1,1.67,2,3,4,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98,4.98]
const depths=[0,1,1.67,2,3,4,4.1,4.11,4.12,4.13,4.14,4.17,5,5.5,6,7,8,9]
const events=[0,1,1.67,2,3,4,4.12,5,5.96,6,6,6,6,7,8,9,10,11]
const scale=(p,keys)=>{let i=Math.floor(p);return keys[i]+((keys[i+1]??keys[i])-keys[i])*(p-i)}
export const viewPosition=p=>scale(p,views)
export const deepPosition=p=>scale(p,depths)
export const eventPosition=p=>scale(p,events)

export const solarStop=chapters.findIndex(c=>c[0]==='El sistema solar')
export const probeStop=chapters.findIndex(c=>c[0]==='Voyager 1')
// Map the two new atmospheric stops into the original continuous camera path.
export const journey=p=>p<=2?p*.5:p<3?1+(p-2)*.36:p<4?1.36+(p-3)*.64:p-2
