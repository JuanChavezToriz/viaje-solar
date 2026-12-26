import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {media} from './media.js'

export const stations=[
 {id:'iss',name:'EEI',full:'Estación Espacial Internacional',source:'NASA',url:'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/',
  info:'Los paneles azules convierten la luz del Sol en electricidad. Las placas blancas, más cortas, ayudan a sacar el calor de la estación.'},
 {id:'tiangong',name:'Tiangong',full:'Estación espacial de China',source:'Gobierno de China',url:'https://english.www.gov.cn/news/topnews/202212/10/content_WS63945288c6d0a757729e4521.html',
  info:'Busca la T en el centro. La tripulación vive en el módulo largo, Tianhe. A los lados están los laboratorios Wentian y Mengtian.'}
]
const cache=new Map()
function panels(){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#91a3c5';ctx.fillRect(0,0,256,512)
 for(let i=0;i<8;i++)for(let j=0;j<20;j++){
  ctx.fillStyle='hsl('+(215+((i+j)%3)*5)+',54%,'+(34+(3*i+7*j)%12)+'%)'
  ctx.fillRect(i*32+1,j*25.6+1,31,24.6)
  ctx.fillStyle='#85b2f54d';ctx.fillRect(i*32+16,j*25.6+1,1,24.6)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
// Bake the static transforms once and combine by finish to keep draw calls low.
function prepare({scene}){
 scene.rotation.x=Math.PI/2;scene.updateMatrixWorld(true)
 const result=new T.Group(),batches=new Map()
 scene.traverse(node=>{
  if(!node.isMesh)return
  const mat=node.material,g=node.geometry.clone()
  if(mat.name==='Celulas'){
   g.computeBoundingBox()
   const p=g.attributes.position,uv=[],b=g.boundingBox,size=b.getSize(new T.Vector3())
   for(let i=0;i<p.count;i++)uv.push((p.getX(i)-b.min.x)/size.x,(p.getZ(i)-b.min.z)/size.z)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   if(!mat.map){mat.map=panels();mat.color.set(0xffffff);mat.metalness=.18}
  }
  g.applyMatrix4(node.matrixWorld)
  if(!batches.has(mat))batches.set(mat,[])
  batches.get(mat).push(g)
 })
 for(const [mat,geos] of batches){
  mat.metalness=Math.min(mat.metalness,.39)
  result.add(new T.Mesh(mergeGeometries(geos),mat))
 }
 const bounds=new T.Box3().setFromObject(result)
 const size=bounds.getSize(new T.Vector3()),out=new T.Group()
 result.position.sub(bounds.getCenter(new T.Vector3()))
 out.add(result);out.scale.setScalar(2/Math.max(size.x,size.y,size.z))
 return out
}
export function station(id){
 if(!cache.has(id))cache.set(id,new GLTFLoader().loadAsync(media[id]).then(prepare))
 return cache.get(id).then(group=>group.clone())
}
