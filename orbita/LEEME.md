# Órbita · Una mirada al infinito

Abre **Orbita.html** en un navegador con WebGL 2 y aceleración gráfica. La experiencia, las texturas, los modelos y la música incluida funcionan sin conexión. Solo los enlaces a las fuentes abren sitios externos.

## Cómo viajar

Al aparecer la calle, la primera frase queda sola dos segundos. La pregunta aparece suavemente durante 1.4 segundos. Con movimiento reducido, ambas frases se ven desde el principio.

Tras la apertura animada, desliza hacia arriba en una pantalla táctil o usa la rueda, el panel táctil, las flechas del teclado o los puntos laterales. Cada gesto vertical avanza o retrocede un solo capítulo. La rueda y el panel táctil agrupan los impulsos consecutivos, incluida la inercia. Una vez que termine la transición, vuelve a deslizar para continuar. El índice permite saltar a una escena concreta. El logotipo regresa a la calle.

El icono de cuatro cuadros abajo a la derecha abre **El viaje**. Enciende **Viaje automático** para avanzar sin tocar nada. Para recuperar el control usa Escape, la barra espaciadora o el desplazamiento manual. Mueve el cursor o toca la pantalla para recuperar los controles. La opción **Mostrar referencias** añade los nombres de los astros y líneas que indican su ubicación. También puedes tocar cada nombre para abrir su ficha.

- **01 a 07** · La calle, los tejados, las nubes, el ojo del huracán, la frontera del espacio, la órbita terrestre y la Luna. Al subir, observa los cables y las aves. En el capítulo 02 la cámara sobrevuela la ciudad. En el 04 aparece el huracán. En el 06, pulsa **Ver estaciones en 3D** y alterna entre la Estación Espacial Internacional y Tiangong. Puedes girarlas, acercarte y restablecer la vista. En el 07 el diámetro de la Luna es aproximadamente el 27 % del terrestre, con una separación ilustrativa.
- **08 y 09** · El sistema solar y los anillos de Saturno. En el sistema solar pulsa un planeta o el botón **Explorar el Sol**. También puedes entrar desde **Explorar y comparar**. Arrastra el modelo para girarlo. Usa la rueda, dos dedos o los controles de zoom. Pulsa «Arrastra para girar» para restablecer la vista. Elige una luna en la órbita o por su nombre. Cada ficha enlaza a NASA Science. Escape o la flecha de regreso cierra el visor.
- **10** · Voyager 1. En el viaje manual la señal de ida y vuelta se anima al llegar. Puedes repetirla desde **Explorar y comparar**. El apartado **Voyager y el disco de oro** enlaza a los saludos que conserva la NASA.
- **11 a 14** · Próxima Centauri, Próxima b, la nebulosa de Orión y una supernova. Mueve el cursor sobre el polvo estelar para apartarlo suavemente. Mantén pulsado para atraerlo. Suelta y deja de mover el puntero para que las partículas regresen a sus trayectorias.
- **15 a 19** · El brazo de Orión, Sagitario A*, la Vía Láctea, Andrómeda y la red cósmica.
- **20** · El universo observable. La última frase se muestra durante 6.5 segundos. La flecha permite iniciar antes el regreso a la calle al amanecer. Durante el regreso, los gestos y las flechas no interrumpen la animación. Escape salta al inicio. El viaje queda listo para volver a explorar.

## Buscar tu ciudad

En el capítulo 08, **El sistema solar**, pulsa **Buscar tu ciudad** junto a **Explorar el Sol**. También puedes abrir el buscador desde la ficha de la Tierra en ese capítulo. Busca por nombre, estado de México o país. Se admiten acentos opcionales y abreviaturas como CDMX. Elige un resultado para centrar el globo sobre el lugar. El punto dorado marca su posición aproximada y la hora local se calcula en el dispositivo. Usa **Cambiar ciudad** para probar otro destino o **Giro libre** para regresar al planeta con su Luna.

El catálogo sin conexión reúne 3,842 ciudades y localidades, incluidas 642 de México. Es una selección de [GeoNames](https://www.geonames.org/export/) con coordenadas redondeadas, nombres localizados y zonas horarias, bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). No solicita ubicación. La iluminación es aproximada y las nubes son ilustrativas.

En `src/ciudades.json` cada fila contiene nombre, código de país, región, latitud, longitud, zona horaria y nombres alternativos. La búsqueda y el reloj están en `src/cities.js`. El título y la descripción de cada capítulo se editan juntos en `src/story.js`. El epílogo está en `src/closing.js`.

## Para explorar con calma

- **Comparar con la Tierra** usa proyección ortográfica para conservar la proporción entre diámetros. La Tierra aparece a la derecha. Al comparar con el Sol, el punto dentro del círculo indica el tamaño a escala. La vista superior es una lupa de 24 aumentos. La separación entre astros y la actividad de la corona son ilustrativas. En la ficha de la Tierra, elige una ciudad para ver su posición y una aproximación de la luz solar según el reloj del dispositivo. No se solicita ubicación.
- **Explorar y comparar** estima trayectos rectos a velocidad constante en el marco de la Tierra. Cambia entre cinco velocidades. El caso de la luz sirve de referencia. La señal de Voyager comprime unas 48 horas en 9.6 segundos, con una distancia de referencia de 25 900 millones de km en diciembre de 2026 y una respuesta inmediata hipotética.
- **El tiempo junto a un agujero negro** compara dos relojes estacionarios con el modelo de Schwarzschild. El ritmo relativo es √(1 − 1/r), con r en radios del horizonte. Al cambiar la distancia se reinician ambos relojes. Es un ejemplo ideal sin rotación.
- **Sonido** reproduce Sonido_IT.mp3 al 21 % con un fundido suave. La pista se repite al terminar y empieza desde el principio al volver a la calle en el epílogo. Si apagas el sonido, permanece apagado. Pulsa otra vez **Sonido** para silenciarlo.
- El MP3 está integrado en el archivo autónomo. El ambiente de calle (barrio.mp3) se generó con Sound y se mezcla al 6 %. Incluye conversaciones de fondo, pasos, aves y tráfico. Los extremos se mezclan para repetir el ambiente sin cortes. Al subir, el murmullo se desvanece y entra el viento sintetizado.

## Maquetas y pruebas

Las dos estaciones son modelos educativos simplificados. Sus módulos y paneles pueden solaparse en las uniones. Están pensadas para la pantalla, sin tolerancias de fabricación. Las fuentes editables y los pasos de generación se encuentran en [MODELOS.md](MODELOS.md). Para revisar el texto, abre `src/story.js` y `src/catalog.js`. El archivo `src/stations.js` contiene las dos fichas de las estaciones.

La prueba de navegación se ejecuta desde esta carpeta con `node --test tests/navigation.test.mjs`. Verifica los gestos de rueda, la inercia, los deslizamientos, la cancelación y los menús.

## Código editable

En la carpeta descomprimida, usa Node.js con npm. Ejecuta `npm ci` con conexión una vez y luego `npm run build` para generar **Orbita.html**. Puedes elegir otra ruta con `node build.mjs ruta/Orbita.html`.

| Archivo | Función |
|---|---|
| src/story.js | Textos y escalas de los 20 capítulos |
| src/main.js, src/navigation.mjs y src/closing.js | Navegación, señal, entrada y regreso |
| src/world.js y src/chapters.js | Atmósfera, cámara, estación, sistema solar y escenas estelares |
| src/viewer.js, src/catalog.js y src/lab.js | Modelos, comparaciones, fichas, relojes y tiempos |
| src/encounters.js y src/models.js | Voyager, Sagitario A* y modelos GLB |
| src/deep.js, src/waves.js y src/effects.js | Galaxias, red cósmica, polvo y transiciones |
| src/ambience.js | Música, mezcla y ambiente |
| src/ascent.js | Cables, aves, ciudad en 3D y huracán |
| src/detail.js | Mapas de detalle del visor y corona solar |
| src/page.html y src/style.css | Interfaz, apertura y subtítulos |
| assets y build.mjs | Recursos y compilación autónoma |

## Alcance y fuentes

Los tamaños, órbitas, tiempos y distancias del recorrido se adaptan a la pantalla. Las lunas son una selección. Los datos se redondean y no se consulta telemetría en directo. La ciudad y la tormenta son ilustraciones en movimiento. La estación espacial, la superficie de Próxima b, el disco de Sagitario A*, las nebulosas, la red cósmica y el horizonte observable son recreaciones. La calle y las nubes combinan fondos generados con IA y elementos en movimiento. La resolución de renderizado se ajusta al rendimiento. La preferencia de movimiento reducido del sistema atenúa efectos y acorta transiciones.

- [Datos de la Luna](https://science.nasa.gov/moon/facts/). El visor carga bajo demanda mapas de 4096 × 2048 del Sol, Mercurio, Venus, Marte, Júpiter, Saturno y la Luna. Conserva dos de estos mapas en memoria gráfica. La Tierra utiliza un mapa diurno de 8192 × 4096 en escritorio y la versión de 2048 × 1024 del atlas en pantallas táctiles de hasta 1024 píxeles de ancho. En estas pantallas el recorrido también reduce la densidad del gas difuso para mantener la fluidez. Urano y Neptuno emplean los mapas de 2048 × 1024 con iluminación y bandas animadas.
- [Estación Espacial Internacional](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/), [anillos de Saturno](https://science.nasa.gov/resource/translucent-arcs/) y [saludos del disco de oro](https://science.nasa.gov/mission/voyager/golden-record-contents/greetings/).
- [Día luz](https://science.nasa.gov/mission/voyager/voyager-1/voyager-1-what-is-a-light-day/), [Próxima b](https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/), [Orión](https://science.nasa.gov/asset/hubble/orion-nebula-3/) y [nebulosa del Cangrejo](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/).
- [Referencia sobre dilatación gravitacional del tiempo](https://assets.press.princeton.edu/chapters/s4-10772.pdf#page=34).
- [Voyager 1 y la distancia de un día luz](https://science.nasa.gov/blogs/voyager/2026/12/10/nasas-voyager-1-sending-data-to-earth-again/) y [modelo NASA de Michael D. Carbajal](https://science.nasa.gov/3d-resources/voyager-probe-b/).
- [NASA sobre agujeros negros supermasivos](https://science.nasa.gov/universe/black-holes/types/), [sistema solar](https://science.nasa.gov/solar-system/solar-system-facts/), [centro galáctico](https://science.nasa.gov/asset/hubble/milky-way-bulge/), [Andrómeda](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/) y [Universidad de Cincinnati, universo observable](https://www.uc.edu/content/dam/refresh/cont-ed-62/olli/fall22/class-handouts/astrophysics%202%20big%20bang.pdf#page=20).
- Los 21 enlaces de las fichas están en src/catalog.js. Las mallas de Fobos y Deimos y los mapas de nueve lunas exteriores se obtuvieron de modelos de NASA y JPL-Caltech. Se optimizaron la geometría y el formato de las texturas para su uso local. Referencias en MODELOS.md.
- Mapas de planetas, cielo, Luna, anillos y Sol de [Solar System Scope](https://www.solarsystemscope.com/textures/) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), con color e iluminación adaptados en el navegador. Conserva la atribución al publicar.
- Three.js y GLTFLoader usan la licencia MIT. Manrope y Cormorant Garamond usan la licencia SIL Open Font License. Los avisos están en licencias y en el HTML.
