import fs from 'node:fs'
import {build} from 'esbuild'
const read = path=>fs.readFileSync(path,'utf8')
const src=await build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',minify:true,legalComments:'inline',target:'es2020'})
const media = Object.fromEntries(fs.readdirSync('assets').filter(x=>!x.startsWith('.')).map(name=>{
 const ext=name.split('.').pop()
 return [name.split('.')[0],'data:'+({mp3:'audio/mpeg',wav:'audio/wav',glb:'model/gltf-binary',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'})[ext]+';base64,'+fs.readFileSync('assets/'+name).toString('base64')]
}))
const css=read('src/style.css').replace(/\.\.\/assets\/(serif|italica|sans)\.woff2/g,(_,k)=>media[k])
for(const k of ['serif','italica','sans'])delete media[k]
const licenses=['three','@fontsource-variable/manrope','@fontsource/cormorant-garamond'].map(x=>read('node_modules/'+x+'/LICENSE')).join('\n')
const html=read('src/page.html').replace('/* CSS */',()=>css).replace('/* JS */',()=> 'globalThis.orbitaMedia='+JSON.stringify(media)+';\n'+src.outputFiles[0].text.replaceAll('</script','<\\/script')).replace('<!-- LICENSES -->',()=> '<!--\n'+licenses+'\n-->')
fs.writeFileSync(process.argv[2]||'Orbita.html',html)
