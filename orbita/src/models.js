import {media} from './media.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const cache={}
export function model(key){
 if(!cache[key]){
  cache[key]=new GLTFLoader().loadAsync(media[key]).then(({scene})=>{
   const root=new T.Group()
   const bounds=new T.Box3().setFromObject(scene),size=bounds.getSize(new T.Vector3())
   scene.position.sub(bounds.getCenter(new T.Vector3()))
   scene.traverse(m=>{
    if(!m.isMesh)return
    m.material.metalness=.07
    m.material.roughness=.68
    if(m.material.map)m.material.map.anisotropy=4
    m.material.transparent=true
    m.material.side=T.DoubleSide
   })
   root.add(scene)
   root.scale.setScalar(2/Math.max(size.x,size.y,size.z))
   return root
  })
 }
 return cache[key].then(root=>root.clone())
}
