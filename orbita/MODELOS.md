# Recursos 3D de NASA Science

- [Voyager](https://science.nasa.gov/3d-resources/voyager-probe-b/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/voyager-probe-(b)/Voyager%20Probe%20(B).glb>)
- [Phobos](https://science.nasa.gov/resource/phobos-mars-moon-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/mars/resources/gltf_files/24878_Phobos_1_1000.glb>)
- [Deimos](https://science.nasa.gov/resource/deimos-mars-moon-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/mars/resources/gltf_files/24879_Deimos_1_1000.glb>)
- [Io](https://science.nasa.gov/resource/io-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/i/Io_1_3643.glb>)
- [Europa](https://science.nasa.gov/resource/europa-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/Europa_1_3138.glb>)
- [Ganymede](https://science.nasa.gov/resource/ganymede-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/g/Ganymede_1_5268.glb>)
- [Callisto](https://science.nasa.gov/resource/callisto-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/c/Callisto_1_4821.glb>)
- [Titan](https://science.nasa.gov/resource/titan-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Titan_1_5150.glb>)
- [Enceladus](https://science.nasa.gov/resource/enceladus-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/Enceladus_1_504.glb>)
- [Miranda](https://science.nasa.gov/resource/miranda-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/m/Miranda_1_472.glb>)
- [Titania](https://science.nasa.gov/resource/titania-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Titania_1_1577.glb>)
- [Triton](https://science.nasa.gov/resource/triton-3d-model/) · [GLB original](<https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Triton_1_2707.glb>)

## Estaciones espaciales originales para Órbita

Las maquetas se inspiraron en la [Estación Espacial Internacional](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/) y en la [estructura básica de tres módulos de Tiangong](https://english.www.gov.cn/news/topnews/202212/10/content_WS63945288c6d0a757729e4521.html). Las proporciones y los acoplamientos son ilustrativos. Se omiten elementos menores. Cada modelo se ajusta al visor por separado.

Los GLB ya vienen incluidos. Para modificar las piezas, edita los archivos de Sculta o cambia los parámetros de `modelos/estaciones.py`. Ejecutar ese script con Python 3 vuelve a generar los dos archivos .sculta. Para exportar los modelos desde la raíz de Órbita con Node.js instalado, usa estos comandos.

```sh
npx -y sculta-3d@0.5.1 eval --strict --scene --out assets/iss.glb modelos/iss.sculta
npx -y sculta-3d@0.5.1 eval --strict --scene --out assets/tiangong.glb modelos/tiangong.sculta
npm run build
```

El visor reúne la geometría por material y aplica una textura de celdas a los paneles. Las dos maquetas se muestran de frente al rotar el eje vertical del GLB a la dirección de la cámara.

## El Sol y la Tierra

La [referencia de NASA](https://pwg.gsfc.nasa.gov/istp/outreach/workshop/bt/5.html) sitúa el diámetro del Sol en unos 1 392 000 km. La comparación usa el diámetro terrestre de la ficha, 12 756 km. La cámara ortográfica conserva la proporción y el material de la corona usa rayos paralelos en esa vista. Las llamaradas son una representación animada.
